import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Language } from "../types";
import {
  isPWAUpdateAvailable,
  subscribeToPWAUpdate,
  triggerPWAUpdateReload,
} from "../utils/pwaUpdater";

interface PWAUpdateBannerProps {
  language: Language;
  isInActiveGame: boolean;
}

const AUTO_RELOAD_SECONDS = 3;

const COPY: Record<
  Language,
  {
    title: string;
    reloadingIn: (s: number) => string;
    reloadingNow: string;
    afterMatch: string;
    updateNow: string;
  }
> = {
  it: {
    title: "Nuova versione disponibile!",
    reloadingIn: (s) => `Aggiornamento automatico tra ${s}s...`,
    reloadingNow: "Aggiornamento in corso...",
    afterMatch: "Pronta — si aggiornerà a fine partita",
    updateNow: "Aggiorna ora",
  },
  en: {
    title: "New version available!",
    reloadingIn: (s) => `Auto-updating in ${s}s...`,
    reloadingNow: "Updating now...",
    afterMatch: "Ready — will update after this match",
    updateNow: "Update now",
  },
  fr: {
    title: "Nouvelle version disponible !",
    reloadingIn: (s) => `Mise à jour auto dans ${s}s...`,
    reloadingNow: "Mise à jour en cours...",
    afterMatch: "Prête — mise à jour après la partie",
    updateNow: "Mettre à jour",
  },
  de: {
    title: "Neue Version verfügbar!",
    reloadingIn: (s) => `Automatisches Update in ${s}s...`,
    reloadingNow: "Wird aktualisiert...",
    afterMatch: "Bereit — Update nach dem Spiel",
    updateNow: "Jetzt updaten",
  },
  es: {
    title: "¡Nueva versión disponible!",
    reloadingIn: (s) => `Actualizando automáticamente en ${s}s...`,
    reloadingNow: "Actualizando...",
    afterMatch: "Lista — se actualizará al terminar la partida",
    updateNow: "Actualizar",
  },
};

export const PWAUpdateBanner: React.FC<PWAUpdateBannerProps> = ({
  language,
  isInActiveGame,
}) => {
  const [updateReady, setUpdateReady] = useState<boolean>(() =>
    isPWAUpdateAvailable(),
  );
  const [countdown, setCountdown] = useState<number>(AUTO_RELOAD_SECONDS);
  const [reloadingNow, setReloadingNow] = useState<boolean>(false);

  useEffect(() => {
    return subscribeToPWAUpdate(() => {
      setUpdateReady(true);
    });
  }, []);

  useEffect(() => {
    if (!updateReady) return;

    // Do not interrupt an active match — wait until the player finishes or exits to menu
    if (isInActiveGame) {
      setCountdown(AUTO_RELOAD_SECONDS);
      return;
    }

    if (countdown <= 0) {
      setReloadingNow(true);
      triggerPWAUpdateReload();
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [updateReady, isInActiveGame, countdown]);

  if (!updateReady) return null;

  const t = COPY[language] || COPY.en;

  const handleManualReload = () => {
    setReloadingNow(true);
    triggerPWAUpdateReload();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[3500] w-[calc(100%-1.5rem)] max-w-md pointer-events-auto"
    >
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 border border-cyan-400/50 shadow-[0_12px_40px_rgba(6,182,212,0.3)] backdrop-blur-xl text-white">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
          <RefreshCw
            className={`w-4 h-4 ${reloadingNow || !isInActiveGame ? "animate-spin" : ""}`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-xs font-black uppercase tracking-wide text-cyan-300 truncate">
            {t.title}
          </div>
          <div className="text-[11px] font-semibold text-slate-300 truncate">
            {reloadingNow
              ? t.reloadingNow
              : isInActiveGame
                ? t.afterMatch
                : t.reloadingIn(countdown)}
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualReload}
          disabled={reloadingNow}
          className="shrink-0 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-black text-[11px] uppercase tracking-wider transition-colors active:scale-95"
        >
          {t.updateNow}
        </button>
      </div>
    </div>
  );
};
