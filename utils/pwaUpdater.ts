import { Capacitor } from "@capacitor/core";

const RELOAD_COOLDOWN_KEY = "wallgo_pwa_last_reload_at";
const RELOAD_COOLDOWN_MS = 15_000;
const AUTO_CHECK_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const MIN_CHECK_GAP_MS = 30_000; // throttle rapid visibility/focus triggers

type UpdateListener = () => void;

let initialized = false;
let swRegistration: ServiceWorkerRegistration | null = null;
let updateAvailable = false;
let hadInitialController = false;
let isReloading = false;
let lastCheckAt = 0;

const listeners = new Set<UpdateListener>();

function isWithinReloadCooldown(): boolean {
  try {
    const raw = sessionStorage.getItem(RELOAD_COOLDOWN_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < RELOAD_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function markUpdateAvailable(): void {
  if (isWithinReloadCooldown()) return;
  if (!updateAvailable) {
    updateAvailable = true;
    listeners.forEach((cb) => {
      try {
        cb();
      } catch {
        // Ignore subscriber errors
      }
    });
  }
}

function attachRegistrationListeners(reg: ServiceWorkerRegistration): void {
  swRegistration = reg;

  if (reg.waiting && navigator.serviceWorker.controller) {
    markUpdateAvailable();
  }

  reg.addEventListener("updatefound", () => {
    const installing = reg.installing;
    if (!installing) return;

    installing.addEventListener("statechange", () => {
      if (
        installing.state === "installed" &&
        (navigator.serviceWorker.controller || hadInitialController)
      ) {
        markUpdateAvailable();
      }
    });
  });
}

async function runSilentUpdateCheck(force = false): Promise<void> {
  if (!swRegistration) return;
  const now = Date.now();
  if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) return;
  lastCheckAt = now;
  try {
    await swRegistration.update();
  } catch {
    // Offline or network transient error — ignore silently
  }
}

export function initPWAUpdater(): void {
  if (initialized || typeof window === "undefined") return;
  if (Capacitor.isNativePlatform() || !("serviceWorker" in navigator)) return;
  initialized = true;

  hadInitialController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadInitialController) {
      markUpdateAvailable();
    } else {
      // First-ever SW activation on this client; future changes should notify
      hadInitialController = true;
    }
  });

  const registerServiceWorker = async () => {
    try {
      const reg = await navigator.serviceWorker.register("./sw.js", {
        scope: "./",
      });
      attachRegistrationListeners(reg);
      // Immediately check for a newer published build on startup
      runSilentUpdateCheck(true);
    } catch {
      // Ignore registration failures (e.g., dev preview without sw.js)
    }
  };

  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, { once: true });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      runSilentUpdateCheck(false);
    }
  });

  window.addEventListener("online", () => {
    runSilentUpdateCheck(false);
  });

  window.setInterval(() => {
    if (document.visibilityState === "visible") {
      runSilentUpdateCheck(true);
    }
  }, AUTO_CHECK_INTERVAL_MS);
}

export function isPWAUpdateAvailable(): boolean {
  return updateAvailable;
}

export function subscribeToPWAUpdate(listener: UpdateListener): () => void {
  listeners.add(listener);
  if (updateAvailable) {
    listener();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function triggerPWAUpdateReload(): void {
  if (isReloading || typeof window === "undefined") return;
  isReloading = true;

  try {
    sessionStorage.setItem(RELOAD_COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }

  const waiting = swRegistration?.waiting;
  if (waiting) {
    try {
      waiting.postMessage({ type: "SKIP_WAITING" });
    } catch {
      // Ignore postMessage failure
    }
    window.setTimeout(() => {
      window.location.reload();
    }, 150);
    return;
  }

  window.location.reload();
}

export async function checkForPWAUpdate(): Promise<
  "updating" | "up-to-date" | "unsupported"
> {
  if (
    typeof window === "undefined" ||
    Capacitor.isNativePlatform() ||
    !("serviceWorker" in navigator)
  ) {
    return "unsupported";
  }

  if (updateAvailable) {
    return "updating";
  }

  try {
    let reg = swRegistration;
    if (!reg) {
      reg =
        (await navigator.serviceWorker.getRegistration("./")) ||
        (await navigator.serviceWorker.getRegistration()) ||
        null;
      if (reg) {
        attachRegistrationListeners(reg);
      }
    }

    if (!reg) {
      return "up-to-date";
    }

    lastCheckAt = Date.now();
    await reg.update();

    if (updateAvailable || reg.waiting) {
      markUpdateAvailable();
      return "updating";
    }

    // If a new SW just began installing, wait briefly for it to finish installing
    const installing = reg.installing;
    if (installing) {
      await new Promise<void>((resolve) => {
        const timeout = window.setTimeout(resolve, 2500);
        const onState = () => {
          if (
            installing.state === "installed" ||
            installing.state === "activated" ||
            installing.state === "redundant"
          ) {
            window.clearTimeout(timeout);
            installing.removeEventListener("statechange", onState);
            resolve();
          }
        };
        installing.addEventListener("statechange", onState);
      });

      if (updateAvailable || reg.waiting || installing.state === "activated") {
        markUpdateAvailable();
        return "updating";
      }
    }

    return "up-to-date";
  } catch {
    return "up-to-date";
  }
}
