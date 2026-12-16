import * as THREE from "three";
import { HexCoord } from "../../utils/encircleLogic";

/** Shared 3D geometry constants for the Encircle RTS battlefield */
export const HEX_RADIUS_3D = 1.05;
export const SQRT3 = Math.sqrt(3);
export const PLINTH_HEIGHT = 0.24;
export const STACK_STEP_Y = 0.72;

/** Convert axial hex coordinates (q, r) to world (x, z) on the flat central plateau */
export function hexToWorld3D(c: HexCoord): { x: number; z: number } {
  return {
    x: HEX_RADIUS_3D * SQRT3 * (c.q + c.r / 2),
    z: HEX_RADIUS_3D * 1.5 * c.r,
  };
}

/** Deterministic pseudo-noise helper for organic Age-of-Empires terrain relief */
function hash2(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbmNoise(x: number, z: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    value += amp * smoothNoise(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

/**
 * Winding river center X coordinate as a function of Z on the eastern flank of the valley.
 * Keeps the river gracefully outside the central playable plateau.
 */
export function riverCenterX(z: number): number {
  return 21.5 + Math.sin(z * 0.085) * 4.2 + Math.cos(z * 0.04) * 2.1;
}

/**
 * Terrain elevation at world (x, z).
 * - Central playable battlefield (r <= 14.2) is flat y = 0 so hexes and stacks align crisply.
 * - Outer perimeter transitions smoothly into rolling sunlit AoE hills, ridges, and a carved river channel.
 */
export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);

  // Carved winding river valley along eastern flank (outside plateau)
  const rCenter = riverCenterX(z);
  const distToRiver = Math.abs(x - rCenter);
  const riverWidth = 4.6;
  let riverCarve = 0;
  if (dist > 14.5 && distToRiver < riverWidth + 4.5) {
    const t = Math.max(0, 1 - distToRiver / (riverWidth + 4.5));
    const smoothT = t * t * (3 - 2 * t);
    riverCarve = -1.65 * smoothT;
  }

  if (dist <= 13.8) {
    return 0;
  }

  // Smooth ramp from flat battlefield edge into rolling hills
  const ramp = THREE.MathUtils.smoothstep(dist, 13.8, 25.0);
  const outerRidges = THREE.MathUtils.smoothstep(dist, 24.0, 52.0);

  const n1 = fbmNoise(x * 0.065 + 7.3, z * 0.065 - 4.1);
  const n2 = fbmNoise(x * 0.14 - 3.2, z * 0.14 + 9.4);

  const rollingHills = (n1 * 3.8 + n2 * 1.15 - 0.5) * ramp;
  const farPeaks = (Math.pow(n1, 1.5) * 6.5 + 1.4) * outerRidges;

  // Suppress hill height right inside the river channel so water flows naturally through a valley
  const riverSuppress =
    distToRiver < riverWidth + 3.5
      ? THREE.MathUtils.smoothstep(distToRiver, riverWidth * 0.7, riverWidth + 4.2)
      : 1;

  const h = (rollingHills + farPeaks) * riverSuppress + riverCarve;
  return h;
}

/** Procedural canvas texture for the Age of Empires meadow, dirt trails, and tactical hex terrain */
export function createTerrainAlbedoTexture(
  boardStyle: "classic" | "neon",
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  if (boardStyle === "neon") {
    // Deep cyber-tactical slate ground with subtle micro-grid & circuit noise
    ctx.fillStyle = "#0e1726";
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 6500; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      const r = 1 + Math.random() * 4;
      ctx.fillStyle =
        Math.random() > 0.5 ? "rgba(56, 189, 248, 0.045)" : "rgba(15, 23, 42, 0.22)";
      ctx.fillRect(px, py, r, r);
    }

    ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
    ctx.lineWidth = 1;
    const step = 32;
    for (let g = 0; g <= size; g += step) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(size, g);
      ctx.stroke();
    }
  } else {
    // Classic Age of Empires II / IV painterly lush grass meadow & dappled soil grain
    ctx.fillStyle = "#5c7a3d";
    ctx.fillRect(0, 0, size, size);

    // Broad organic meadow & sunlit turf patches
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 18 + Math.random() * 58;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      const pick = Math.random();
      if (pick < 0.36) {
        g.addColorStop(0, "rgba(116, 149, 64, 0.28)");
        g.addColorStop(1, "rgba(116, 149, 64, 0)");
      } else if (pick < 0.68) {
        g.addColorStop(0, "rgba(62, 92, 42, 0.26)");
        g.addColorStop(1, "rgba(62, 92, 42, 0)");
      } else if (pick < 0.88) {
        g.addColorStop(0, "rgba(148, 128, 76, 0.20)");
        g.addColorStop(1, "rgba(148, 128, 76, 0)");
      } else {
        g.addColorStop(0, "rgba(130, 108, 66, 0.16)");
        g.addColorStop(1, "rgba(130, 108, 66, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine grass blades & pebbled soil flecks for close-up RTS detail
    for (let i = 0; i < 16000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 2 + Math.random() * 4.5;
      ctx.strokeStyle =
        Math.random() > 0.45
          ? "rgba(155, 184, 88, 0.22)"
          : "rgba(44, 66, 30, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 2.5, y - len);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = Math.min(8, maxAnisotropy || 4);
  tex.needsUpdate = true;
  return tex;
}

/** Procedural soft radial shadow texture for grounded contact shadows under every unit */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.62)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.28)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural brushed armor/stone micro-grain bump texture */
export function createArmorBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const v = 105 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 6, 1 + Math.random() * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}
