import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Language, PlayerId } from '../types';
import {
  PylosCoord,
  PylosLevel,
  PylosState,
  PYLOS_LEVEL_SIZES,
  getFreeSpheres,
  getValidPlacementSlots,
  getValidRaiseDestinations,
  sameCoord,
} from '../utils/pylosLogic';

export type PylosBoardStyle = 'neon' | 'classic';
export type PylosViewMode = '3d' | '2d';

interface PylosBoardProps {
  pylosState: PylosState;
  currentPlayerId: PlayerId;
  onPlaceSphere: (to: PylosCoord) => void;
  onRaiseSphere: (from: PylosCoord, to: PylosCoord) => void;
  onRecoverSphere: (coord: PylosCoord) => void;
  onFinishRecovery: () => void;
  isUserTurn: boolean;
  isAIThinking: boolean;
  player1Name: string;
  player2Name: string;
  language: Language;
  boardStyle?: PylosBoardStyle;
  viewMode?: PylosViewMode;
  onChangeViewMode?: (mode: PylosViewMode) => void;
}

const DARK_PALETTE = {
  highlight: '#684a3d',
  lit: '#382017',
  mid: '#1d0e09',
  dark: '#0e0502',
  coreShadow: '#040100',
  rimStroke: '#382218',
};

const LIGHT_PALETTE = {
  highlight: '#fcf4e3',
  lit: '#ead1a3',
  mid: '#c9a369',
  dark: '#947039',
  coreShadow: '#5b3f19',
  rimStroke: '#8d6c3a',
};

const NEON_RED_PALETTE = {
  highlight: '#fecaca',
  lit: '#f87171',
  mid: '#ef4444',
  dark: '#991b1b',
  coreShadow: '#450a0a',
  rimStroke: '#fca5a5',
};

const NEON_BLUE_PALETTE = {
  highlight: '#dbeafe',
  lit: '#60a5fa',
  mid: '#3b82f6',
  dark: '#1d4ed8',
  coreShadow: '#172554',
  rimStroke: '#93c5fd',
};

const PylosSphereSharedDefs: React.FC<{ prefix: string; boardStyle?: PylosBoardStyle }> = ({
  prefix,
  boardStyle = 'classic',
}) => {
  const isNeon = boardStyle === 'neon';
  const p1 = isNeon ? NEON_BLUE_PALETTE : LIGHT_PALETTE;
  const p2 = isNeon ? NEON_RED_PALETTE : DARK_PALETTE;
  return (
    <>
      <radialGradient id={`${prefix}-light`} cx="35%" cy="30%" r="72%" fx="28%" fy="23%">
        <stop offset="0%" stopColor={p1.highlight} />
        <stop offset="26%" stopColor={p1.lit} />
        <stop offset="58%" stopColor={p1.mid} />
        <stop offset="86%" stopColor={p1.dark} />
        <stop offset="100%" stopColor={p1.coreShadow} />
      </radialGradient>
      <radialGradient id={`${prefix}-dark`} cx="34%" cy="29%" r="72%" fx="27%" fy="23%">
        <stop offset="0%" stopColor={p2.highlight} />
        <stop offset="24%" stopColor={p2.lit} />
        <stop offset="56%" stopColor={p2.mid} />
        <stop offset="86%" stopColor={p2.dark} />
        <stop offset="100%" stopColor={p2.coreShadow} />
      </radialGradient>
      <radialGradient id={`${prefix}-bounce-light`} cx="76%" cy="78%" r="54%">
        <stop offset="0%" stopColor={isNeon ? 'rgba(147, 197, 253, 0.34)' : 'rgba(255, 232, 188, 0.24)'} />
        <stop offset="52%" stopColor={isNeon ? 'rgba(59, 130, 246, 0.14)' : 'rgba(220, 180, 120, 0.08)'} />
        <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
      </radialGradient>
      <radialGradient id={`${prefix}-bounce-dark`} cx="76%" cy="78%" r="54%">
        <stop offset="0%" stopColor={isNeon ? 'rgba(252, 165, 165, 0.32)' : 'rgba(108, 66, 46, 0.26)'} />
        <stop offset="55%" stopColor={isNeon ? 'rgba(239, 68, 68, 0.12)' : 'rgba(62, 36, 24, 0.08)'} />
        <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
      </radialGradient>
      <radialGradient id={`${prefix}-spec-light`} cx="31%" cy="27%" r="34%">
        <stop offset="0%" stopColor={isNeon ? 'rgba(255, 255, 255, 0.68)' : 'rgba(255, 253, 246, 0.46)'} />
        <stop offset="46%" stopColor={isNeon ? 'rgba(219, 234, 254, 0.24)' : 'rgba(255, 250, 235, 0.16)'} />
        <stop offset="100%" stopColor="rgba(255, 250, 235, 0)" />
      </radialGradient>
      <radialGradient id={`${prefix}-spec-dark`} cx="30%" cy="27%" r="34%">
        <stop offset="0%" stopColor={isNeon ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 248, 242, 0.62)'} />
        <stop offset="40%" stopColor={isNeon ? 'rgba(254, 202, 202, 0.26)' : 'rgba(214, 182, 165, 0.20)'} />
        <stop offset="100%" stopColor="rgba(214, 182, 165, 0)" />
      </radialGradient>
    </>
  );
};

export const PylosBoard: React.FC<PylosBoardProps> = ({
  pylosState,
  currentPlayerId,
  onPlaceSphere,
  onRaiseSphere,
  onRecoverSphere,
  onFinishRecovery,
  isUserTurn,
  isAIThinking,
  player1Name,
  player2Name,
  language,
  boardStyle = 'classic',
  viewMode,
  onChangeViewMode,
}) => {
  const isNeon = boardStyle === 'neon';
  const [internalViewMode, setInternalViewMode] = useState<PylosViewMode>(() => {
    try {
      const saved = localStorage.getItem('wallgo_pylos_view_mode');
      return saved === '3d' ? '3d' : '2d';
    } catch {
      return '2d';
    }
  });
  const activeViewMode: PylosViewMode = viewMode ?? internalViewMode;
  const is2D = activeViewMode === '2d';

  const handleToggleViewMode = () => {
    const next: PylosViewMode = is2D ? '3d' : '2d';
    dragCleanupRef.current?.();
    dragCleanupRef.current = null;
    dragStateRef.current.active = false;
    dragStateRef.current.wasDragged = false;
    setIsDragging3D(false);
    setHoveredCoord(null);
    if (onChangeViewMode) {
      onChangeViewMode(next);
    } else {
      setInternalViewMode(next);
      try {
        localStorage.setItem('wallgo_pylos_view_mode', next);
      } catch {}
    }
  };

  // Orbital 3D camera controls matching the desired starting orientation and inclination
  const [boardYaw, setBoardYaw] = useState<number>(-0.30);
  const [boardPitch, setBoardPitch] = useState<number>(0.70);
  const [isDragging3D, setIsDragging3D] = useState<boolean>(false);
  const [selectedRaiseFrom, setSelectedRaiseFrom] = useState<PylosCoord | null>(null);
  const [hoveredCoord, setHoveredCoord] = useState<PylosCoord | null>(null);
  const [winDropProgress, setWinDropProgress] = useState<number>(1);
  const [selectLiftProgress, setSelectLiftProgress] = useState<number>(0);
  const [activeAnim, setActiveAnim] = useState<{
    kind: 'place' | 'raise';
    from?: PylosCoord;
    to: PylosCoord;
    progress: number;
    isWinningApex: boolean;
  } | null>(null);

  type RecoverFlyAnim = {
    id: number;
    playerId: PlayerId;
    targetIdx: number;
    startX: number;
    startY: number;
    startRadius: number;
    endX: number;
    endY: number;
    endRadius: number;
    startTime: number;
    durationMs: number;
    progress: number;
  };
  const [recoverAnims, setRecoverAnims] = useState<RecoverFlyAnim[]>([]);
  const recoverIdRef = useRef<number>(0);

  const boardSvgRef = useRef<SVGSVGElement | null>(null);
  const reserveSlotRefs = useRef<Record<number, (SVGSVGElement | null)[]>>({
    1: Array(15).fill(null),
    2: Array(15).fill(null),
  });
  const getPyramidPointRef = useRef<
    ((level: PylosLevel, r: number, c: number) => { x: number; y: number; radius: number }) | null
  >(null);

  const lastAnimMoveRef = useRef<PylosState['lastMove']>(pylosState.lastMove);
  const hasMountedRef = useRef<boolean>(false);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
    totalDist: number;
    wasDragged: boolean;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    totalDist: 0,
    wasDragged: false,
  });

  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  // Clear local selection whenever phase, turn, or state changes
  useEffect(() => {
    setSelectedRaiseFrom(null);
    setHoveredCoord(null);
  }, [currentPlayerId, pylosState.phase, pylosState.reserve[1], pylosState.reserve[2]]);

  // Smooth lift animation when selecting an owned sphere on the board to raise/move
  useEffect(() => {
    if (!selectedRaiseFrom) {
      setSelectLiftProgress(0);
      return;
    }
    setSelectLiftProgress(0);
    let rafId = 0;
    const startTime = performance.now();
    const durationMs = 210;
    const tick = (now: number) => {
      const linear = Math.min(1, Math.max(0, (now - startTime) / durationMs));
      const eased = 1 - Math.pow(1 - linear, 3);
      setSelectLiftProgress(eased);
      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedRaiseFrom]);

  // Smooth drop-from-above (place), parabolic lift-and-drop (raise), and board-to-tray recovery flight animations
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastAnimMoveRef.current = pylosState.lastMove;
      return;
    }

    const prevMove = lastAnimMoveRef.current;
    const move = pylosState.lastMove;
    if (!move || move === prevMove) return;
    lastAnimMoveRef.current = move;

    // 1. Check if one or more spheres were just recovered to the player's reserve tray
    const recoveredList = move.recovered;
    if (recoveredList && recoveredList.length > 0) {
      const prevLen =
        prevMove?.recovered && prevMove.playerId === move.playerId
          ? prevMove.recovered.length
          : 0;
      const newlyRecovered = recoveredList.slice(prevLen);
      const recoverPlayerId = move.playerId;

      if (newlyRecovered.length > 0 && boardSvgRef.current && getPyramidPointRef.current) {
        const ctm = boardSvgRef.current.getScreenCTM();
        if (ctm) {
          const scaleFactor = Math.hypot(ctm.a, ctm.b);
          const nowTs = performance.now();
          const currentReserve = pylosState.reserve[recoverPlayerId];
          const newFlyItems: RecoverFlyAnim[] = [];

          newlyRecovered.forEach((coord, idxOffset) => {
            const pt = getPyramidPointRef.current!(coord.level, coord.r, coord.c);
            const startX = ctm.a * pt.x + ctm.c * pt.y + ctm.e;
            const startY = ctm.b * pt.x + ctm.d * pt.y + ctm.f;
            const startRadius = Math.max(8, pt.radius * scaleFactor);

            const targetIdx = Math.max(
              0,
              Math.min(14, currentReserve - 1 - (newlyRecovered.length - 1 - idxOffset))
            );
            const trayEl = reserveSlotRefs.current[recoverPlayerId]?.[targetIdx];
            const rect = trayEl?.getBoundingClientRect();

            const endX = rect && rect.width > 0 ? rect.left + rect.width * 0.5 : startX;
            const endY =
              rect && rect.height > 0
                ? rect.top + rect.height * (11.5 / 24)
                : typeof window !== 'undefined'
                  ? window.innerHeight - 90
                  : startY + 220;
            const endRadius = rect && rect.width > 0 ? Math.max(4.5, rect.width * (8.8 / 24)) : 6.5;

            if (Number.isFinite(startX) && Number.isFinite(startY) && Number.isFinite(endX) && Number.isFinite(endY)) {
              recoverIdRef.current += 1;
              newFlyItems.push({
                id: recoverIdRef.current,
                playerId: recoverPlayerId,
                targetIdx,
                startX,
                startY,
                startRadius,
                endX,
                endY,
                endRadius,
                startTime: nowTs + idxOffset * 110,
                durationMs: 700,
                progress: 0,
              });
            }
          });

          if (newFlyItems.length > 0) {
            setRecoverAnims((prev) => [...prev, ...newFlyItems]);
          }
        }
      }
      return;
    }

    if ((move.type === 'place' || move.type === 'raise') && move.to) {
      const toCoord = move.to;
      const isWinningApex =
        !!pylosState.winner &&
        pylosState.winReason === 'apex' &&
        toCoord.level === 3;

      const kind = move.type;
      const fromCoord = move.from;
      const durationMs = isWinningApex ? 1550 : kind === 'raise' ? 460 : 380;

      if (isWinningApex) setWinDropProgress(0);
      setActiveAnim({
        kind,
        from: fromCoord,
        to: toCoord,
        progress: 0,
        isWinningApex,
      });

      let rafId = 0;
      const startTime = performance.now();
      const tick = (now: number) => {
        const linear = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        if (isWinningApex) {
          setWinDropProgress(1 - Math.pow(1 - linear, 3));
        }
        if (linear < 1) {
          setActiveAnim({
            kind,
            from: fromCoord,
            to: toCoord,
            progress: linear,
            isWinningApex,
          });
          rafId = requestAnimationFrame(tick);
        } else {
          setActiveAnim(null);
          if (isWinningApex) setWinDropProgress(1);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }
  }, [pylosState.lastMove, pylosState.winner, pylosState.winReason, pylosState.reserve]);

  // Shared 60fps driver for spheres flying from board into reserve tray
  const hasRecoverAnims = recoverAnims.length > 0;
  useEffect(() => {
    if (!hasRecoverAnims) return;
    let rafId = 0;
    let cancelled = false;
    const tick = (now: number) => {
      if (cancelled) return;
      setRecoverAnims((prev) => {
        if (prev.length === 0) return prev;
        const next: RecoverFlyAnim[] = [];
        for (const item of prev) {
          const p = Math.min(1, Math.max(0, (now - item.startTime) / item.durationMs));
          if (p < 1) {
            next.push({ ...item, progress: p });
          }
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [hasRecoverAnims]);

  const canActMove =
    isUserTurn &&
    !isAIThinking &&
    !pylosState.winner &&
    pylosState.phase === 'move';

  const canActRecover =
    isUserTurn &&
    !isAIThinking &&
    !pylosState.winner &&
    pylosState.phase === 'recover';

  const validPlacementSlots = useMemo(() => {
    if (!canActMove || pylosState.reserve[currentPlayerId] <= 0) return [];
    return getValidPlacementSlots(pylosState.levels);
  }, [canActMove, pylosState.levels, pylosState.reserve, currentPlayerId]);

  const freeOwnedSpheres = useMemo(() => {
    if (!canActMove && !canActRecover) return [];
    return getFreeSpheres(pylosState.levels, currentPlayerId);
  }, [canActMove, canActRecover, pylosState.levels, currentPlayerId]);

  // Precompute which free owned spheres actually have a higher valid destination
  const raisableOwnedSpheres = useMemo(() => {
    if (!canActMove) return [];
    return freeOwnedSpheres.filter(
      (c) => getValidRaiseDestinations(pylosState.levels, c).length > 0
    );
  }, [canActMove, freeOwnedSpheres, pylosState.levels]);

  const validRaiseDestinations = useMemo(() => {
    if (!canActMove || !selectedRaiseFrom) return [];
    return getValidRaiseDestinations(pylosState.levels, selectedRaiseFrom);
  }, [canActMove, selectedRaiseFrom, pylosState.levels]);

  // Dynamic 3D perspective projection matching QuartoBoard width/proportions
  const SVG_WIDTH = 460;
  const TARGET_BOARD_WIDTH = 456;

  const { boardGeometry, slotsByLevel, allSlots, getPyramid3DPoint } = useMemo(() => {
    const B = 2.28;
    const R = 0.30;
    const arcSteps = 8;
    const cosA = Math.cos(boardYaw);
    const sinA = Math.sin(boardYaw);
    const perspK = 0.074;

    const projectRaw = (dc: number, dr: number) => {
      const rdc = dc * cosA - dr * sinA;
      const rdr = dc * sinA + dr * cosA;
      const camX = rdc - rdr;
      const depth = rdc + rdr;
      const perspScale = 1 / (1 - depth * perspK);
      const rx = camX * perspScale;
      const ry = depth * boardPitch * perspScale;
      return { rx, ry, depth, perspScale };
    };

    const corners3D = [
      { cx: -B + R, cy: -B + R, startAngle: Math.PI, endAngle: 1.5 * Math.PI },
      { cx: B - R, cy: -B + R, startAngle: 1.5 * Math.PI, endAngle: 2 * Math.PI },
      { cx: B - R, cy: B - R, startAngle: 0, endAngle: 0.5 * Math.PI },
      { cx: -B + R, cy: B - R, startAngle: 0.5 * Math.PI, endAngle: Math.PI },
    ];

    const rawPerimeter: { rx: number; ry: number; depth: number; perspScale: number }[] = [];
    corners3D.forEach((corner) => {
      for (let s = 0; s <= arcSteps; s++) {
        const angle = corner.startAngle + ((corner.endAngle - corner.startAngle) * s) / arcSteps;
        const dc = corner.cx + R * Math.cos(angle);
        const dr = corner.cy + R * Math.sin(angle);
        rawPerimeter.push(projectRaw(dc, dr));
      }
    });

    let minRx = Infinity;
    let maxRx = -Infinity;
    let minRy = Infinity;
    let maxRy = -Infinity;
    for (const pt of rawPerimeter) {
      if (pt.rx < minRx) minRx = pt.rx;
      if (pt.rx > maxRx) maxRx = pt.rx;
      if (pt.ry < minRy) minRy = pt.ry;
      if (pt.ry > maxRy) maxRy = pt.ry;
    }

    const rawSpanX = Math.max(0.001, maxRx - minRx);
    const rawCenterX = (minRx + maxRx) * 0.5;
    const autoStep = TARGET_BOARD_WIDTH / rawSpanX;
    // Extra topPad accommodates the 3D 4-tier pyramid rising cleanly above the mahogany base
    const topPad = Math.round(96 + (1 - boardPitch) * 84);
    const bottomPad = 24;

    const projectBoardCoord = (dc: number, dr: number) => {
      const p = projectRaw(dc, dr);
      const x = SVG_WIDTH * 0.5 + (p.rx - rawCenterX) * autoStep;
      const y = topPad + (p.ry - minRy) * autoStep;
      const scale = p.perspScale * (autoStep / 55);
      return { x, y, depth: p.depth, scale, perspScale: p.perspScale };
    };

    // Exact 3D pyramid layer coordinates:
    // Grid spacing in 3D is sqrt(2) * autoStep -> horizontal diagonal offset to 2x2 center is 1.0 * autoStep.
    // With sphere radius R = 0.655 * autoStep (2R = 1.310), Pythagorean layer step is sqrt(1.310^2 - 1.0^2) = 0.846;
    // 0.825 nests each upper sphere tightly into the 4-sphere saddle below with zero air gap.
    const verticalTiltCos = Math.sqrt(Math.max(0.22, 1 - boardPitch * boardPitch));
    const sphereRadiusAtScale1 = 0.655 * autoStep;
    const LEVEL_Z_STEP = 0.825;

    const pyramidPoint = (level: PylosLevel, r: number, c: number) => {
      const dc = c + level * 0.5 - 1.5;
      const dr = r + level * 0.5 - 1.5;
      const basePt = projectBoardCoord(dc, dr);
      const radius = sphereRadiusAtScale1 * basePt.perspScale;
      const z3d = level * LEVEL_Z_STEP;
      const baseSeatRiseY = 0.50 * radius * verticalTiltCos;
      const riseY = baseSeatRiseY + z3d * autoStep * basePt.perspScale * verticalTiltCos;
      const viewZ = basePt.depth * verticalTiltCos + z3d * boardPitch;
      return {
        x: basePt.x,
        baseY: basePt.y,
        y: basePt.y - riseY,
        depth: basePt.depth,
        viewZ,
        scale: basePt.scale,
        perspScale: basePt.perspScale,
        radius,
      };
    };

    type PylosSlotGeo = {
      level: PylosLevel;
      r: number;
      c: number;
      x: number;
      baseY: number;
      y: number;
      depth: number;
      viewZ: number;
      scale: number;
      radius: number;
    };

    const byLevel: PylosSlotGeo[][] = [[], [], [], []];
    const allSlots: PylosSlotGeo[] = [];

    for (let level = 0 as PylosLevel; level <= 3; level = (level + 1) as PylosLevel) {
      const size = PYLOS_LEVEL_SIZES[level];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const pt = pyramidPoint(level, r, c);
          const slotObj: PylosSlotGeo = {
            level,
            r,
            c,
            x: pt.x,
            baseY: pt.baseY,
            y: pt.y,
            depth: pt.depth,
            viewZ: pt.viewZ,
            scale: pt.scale,
            radius: pt.radius,
          };
          byLevel[level].push(slotObj);
          allSlots.push(slotObj);
        }
      }
      byLevel[level].sort((a, b) => a.depth - b.depth || a.x - b.x);
    }

    const perimeterPts = rawPerimeter.map((p) => ({
      x: SVG_WIDTH * 0.5 + (p.rx - rawCenterX) * autoStep,
      y: topPad + (p.ry - minRy) * autoStep,
      depth: p.depth,
      scale: p.perspScale * (autoStep / 55),
    }));

    const topSlabPath =
      perimeterPts
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' ') + ' Z';

    const baseThickness = 15 * (0.72 + 0.28 * (1 - boardPitch));

    const sideWalls = perimeterPts.map((curr, i) => {
      const next = perimeterPts[(i + 1) % perimeterPts.length];
      const currBotY = curr.y + baseThickness * curr.scale;
      const nextBotY = next.y + baseThickness * next.scale;
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      const isLeftLit = midX <= SVG_WIDTH * 0.5;
      const path = `M ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} L ${next.x.toFixed(1)} ${next.y.toFixed(1)} L ${next.x.toFixed(1)} ${nextBotY.toFixed(1)} L ${curr.x.toFixed(1)} ${currBotY.toFixed(1)} Z`;
      return {
        key: i,
        path,
        midY,
        isLeftLit,
        fill: isLeftLit ? 'url(#pylos-wood-side-left)' : 'url(#pylos-wood-side-right)',
      };
    });
    sideWalls.sort((a, b) => a.midY - b.midY);

    const insetB = 1.98;
    const insetCorners = [
      projectBoardCoord(-insetB, -insetB),
      projectBoardCoord(insetB, -insetB),
      projectBoardCoord(insetB, insetB),
      projectBoardCoord(-insetB, insetB),
    ];
    const innerFramePath =
      insetCorners
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' ') + ' Z';

    const grainRows = [-1.35, -0.7, 0.0, 0.7, 1.35];
    const grainPaths = grainRows.map((v, idx) => {
      const pL = projectBoardCoord(-B * 0.88, v);
      const pM = projectBoardCoord(0, v + (idx % 2 === 0 ? -0.18 : 0.18));
      const pR = projectBoardCoord(B * 0.88, v);
      return `M ${pL.x.toFixed(1)} ${pL.y.toFixed(1)} Q ${pM.x.toFixed(1)} ${pM.y.toFixed(1)} ${pR.x.toFixed(1)} ${pR.y.toFixed(1)}`;
    });

    const svgHeight = Math.round(topPad + (maxRy - minRy) * autoStep + bottomPad);

    return {
      boardGeometry: {
        topSlabPath,
        sideWalls,
        innerFramePath,
        grainPaths,
        thickness: baseThickness,
        svgHeight,
        minSlabY: topPad,
      },
      slotsByLevel: byLevel,
      allSlots,
      getPyramid3DPoint: pyramidPoint,
    };
  }, [boardYaw, boardPitch]);

  // Orthographic Top-Down 2D Pyramid Geometry (460 x 460 square board)
  const SVG_2D_SIZE = 460;
  const CELL_STEP_2D = 88;
  const SOCKET_RING_R_2D = 40.5;
  const SOCKET_BOWL_R_2D = 38.2;
  const LEVEL_RADII_2D: Record<PylosLevel, number> = {
    0: 37.5,
    1: 35.0,
    2: 32.5,
    3: 30.5,
  };

  const { slots2DByLevel, allSlots2D, getPyramid2DPoint } = useMemo(() => {
    const center = SVG_2D_SIZE * 0.5;
    const point2D = (level: PylosLevel, r: number, c: number) => {
      const dc = c + level * 0.5 - 1.5;
      const dr = r + level * 0.5 - 1.5;
      return {
        x: center + dc * CELL_STEP_2D,
        y: center + dr * CELL_STEP_2D,
        radius: LEVEL_RADII_2D[level],
      };
    };

    type PylosSlot2D = {
      level: PylosLevel;
      r: number;
      c: number;
      x: number;
      y: number;
      radius: number;
    };

    const byLevel: PylosSlot2D[][] = [[], [], [], []];
    const all: PylosSlot2D[] = [];

    for (let level = 0 as PylosLevel; level <= 3; level = (level + 1) as PylosLevel) {
      const size = PYLOS_LEVEL_SIZES[level];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const pt = point2D(level, r, c);
          const slotObj: PylosSlot2D = {
            level,
            r,
            c,
            x: pt.x,
            y: pt.y,
            radius: pt.radius,
          };
          byLevel[level].push(slotObj);
          all.push(slotObj);
        }
      }
    }

    return {
      slots2DByLevel: byLevel,
      allSlots2D: all,
      getPyramid2DPoint: point2D,
    };
  }, []);

  getPyramidPointRef.current = is2D ? getPyramid2DPoint : getPyramid3DPoint;

  const SOCKET_RING_RX = 34.2;
  const SOCKET_BOWL_RX = 32.4;
  const socketRy = SOCKET_RING_RX * boardPitch;
  const socketInnerRy = SOCKET_BOWL_RX * boardPitch;

  const isTriggeredCell = (coord: PylosCoord) =>
    pylosState.triggeredCells?.some((c) => sameCoord(c, coord)) ?? false;

  const isRaisable = (coord: PylosCoord) =>
    raisableOwnedSpheres.some((c) => sameCoord(c, coord));

  const isRecoverable = (coord: PylosCoord) =>
    canActRecover && freeOwnedSpheres.some((c) => sameCoord(c, coord));

  const isValidPlaceTarget = (coord: PylosCoord) =>
    !selectedRaiseFrom && validPlacementSlots.some((c) => sameCoord(c, coord));

  const isValidRaiseTarget = (coord: PylosCoord) =>
    !!selectedRaiseFrom && validRaiseDestinations.some((c) => sameCoord(c, coord));

  const handleSlotTap = (coord: PylosCoord) => {
    if (dragStateRef.current.wasDragged) return;
    const occupant = pylosState.levels[coord.level][coord.r][coord.c];

    if (canActRecover) {
      if (isRecoverable(coord)) {
        onRecoverSphere(coord);
      }
      return;
    }

    if (!canActMove) return;

    // If a sphere is selected for raising:
    if (selectedRaiseFrom) {
      if (sameCoord(selectedRaiseFrom, coord)) {
        setSelectedRaiseFrom(null);
        return;
      }
      if (isValidRaiseTarget(coord)) {
        onRaiseSphere(selectedRaiseFrom, coord);
        setSelectedRaiseFrom(null);
        return;
      }
      // Tapped another raisable owned sphere -> switch selection
      if (occupant === currentPlayerId && isRaisable(coord)) {
        setSelectedRaiseFrom(coord);
        return;
      }
      // Tapped elsewhere -> deselect
      setSelectedRaiseFrom(null);
      return;
    }

    // No raise sphere selected yet:
    if (occupant === currentPlayerId && isRaisable(coord)) {
      setSelectedRaiseFrom(coord);
      return;
    }

    if (occupant === null && isValidPlaceTarget(coord)) {
      onPlaceSphere(coord);
    }
  };

  const renderSlotHoverTarget = (coord: PylosCoord) => {
    const canHover =
      (canActRecover && isRecoverable(coord)) ||
      (canActMove &&
        (isValidRaiseTarget(coord) ||
          isValidPlaceTarget(coord) ||
          isRaisable(coord)));
    return canHover;
  };

  const renderReserveSpheres = (playerId: PlayerId, count: number) => {
    const maxSpheres = 15;
    const isLight = playerId === 1;
    const fillId = isLight ? 'url(#pylos-tray-light)' : 'url(#pylos-tray-dark)';
    const specId = isLight ? 'url(#pylos-tray-spec-light)' : 'url(#pylos-tray-spec-dark)';
    const strokeCol = isNeon
      ? (isLight ? '#93c5fd' : '#fca5a5')
      : (isLight ? '#c5a56f' : '#57392c');

    return (
      <div className="flex flex-wrap gap-1 justify-center items-center py-0.5">
        {Array.from({ length: maxSpheres }, (_, idx) => {
          const present = idx < count;
          const isFlyingIntoSlot = recoverAnims.some(
            (a) => a.playerId === playerId && a.targetIdx === idx && a.progress < 0.92
          );
          const showStaticSphere = present && !isFlyingIntoSlot;
          return (
            <svg
              key={idx}
              ref={(el) => {
                reserveSlotRefs.current[playerId][idx] = el;
              }}
              viewBox="-12 -12 24 24"
              className="w-4 h-4 sm:w-4.5 sm:h-4.5 overflow-visible"
            >
              <circle
                cx={0}
                cy={1}
                r={9.5}
                fill={isNeon ? '#080e1c' : '#180a04'}
                stroke={isNeon ? '#334155' : '#492718'}
                strokeWidth={0.9}
              />
              {showStaticSphere && (
                <>
                  <circle
                    cx={0.5}
                    cy={1.2}
                    r={8.4}
                    fill="rgba(0,0,0,0.48)"
                  />
                  <circle
                    cx={0}
                    cy={-0.5}
                    r={8.8}
                    fill={fillId}
                    stroke={strokeCol}
                    strokeWidth={0.6}
                  />
                  <circle cx={0} cy={-0.5} r={8.8} fill={specId} className="pointer-events-none" />
                </>
              )}
            </svg>
          );
        })}
      </div>
    );
  };

  const activeTurnName = currentPlayerId === 1 ? player1Name : player2Name;

  const bonusLabel =
    pylosState.triggeredReason === 'both'
      ? language === 'it'
        ? 'QUADRATO 2×2 + LINEA!'
        : '2×2 SQUARE + LINE!'
      : pylosState.triggeredReason === 'line'
        ? language === 'it'
          ? 'LINEA COMPLETATA!'
          : 'LINE COMPLETED!'
        : language === 'it'
          ? 'QUADRATO 2×2!'
          : '2×2 SQUARE!';

  const totalOnBoard = useMemo(() => {
    let n = 0;
    for (let l = 0; l < 4; l++) {
      for (const row of pylosState.levels[l]) {
        for (const cell of row) {
          if (cell !== null) n++;
        }
      }
    }
    return n;
  }, [pylosState.levels]);

  const endGameViewBoxTop = useMemo(() => {
    if (!pylosState.winner) return 0;
    let minY = boardGeometry.minSlabY;
    for (const s of allSlots) {
      if (pylosState.levels[s.level][s.r][s.c] !== null) {
        const topEdge = s.y - s.radius;
        if (topEdge < minY) minY = topEdge;
      }
    }
    return Math.max(0, Math.round(minY - 12));
  }, [pylosState.winner, pylosState.levels, allSlots, boardGeometry.minSlabY]);

  const activeViewBoxHeight = Math.max(240, boardGeometry.svgHeight - endGameViewBoxTop);

  return (
    <div
      className={`w-full h-full flex flex-col items-center ${
        pylosState.winner ? 'justify-start pt-0' : 'justify-between pt-0 pb-0.5'
      } select-none overflow-hidden gap-0.5`}
    >
      {/* Shared SVG defs for mini-spheres in HUD & Tray */}
      <svg className="w-0 h-0 absolute pointer-events-none" aria-hidden="true">
        <defs>
          <PylosSphereSharedDefs prefix="pylos-tray" boardStyle={boardStyle} />
        </defs>
      </svg>

      {/* TOP BAR: Players Reserve Counters + Turn/Phase Guidance (Quarto Style) */}
      <div className="w-full shrink-0">
        <div
          className={`relative border rounded-2xl px-3 py-1.5 shadow-xl flex flex-col gap-1.5 ${
            isNeon
              ? 'bg-gradient-to-r from-slate-900/95 via-slate-950/95 to-slate-900/95 border-yellow-200/40'
              : 'bg-gradient-to-r from-amber-950/85 via-stone-900/95 to-amber-950/85 border-amber-500/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Player 1 (Light Maple / Wall Go Neon Blue) */}
            <div
              className={`flex items-center gap-2 px-2 py-1 rounded-xl border transition-all min-w-0 flex-1 ${
                !pylosState.winner && currentPlayerId === 1
                  ? isNeon
                    ? 'bg-blue-500/15 border-blue-400/75 shadow-[0_0_14px_rgba(59,130,246,0.28)]'
                    : 'bg-amber-500/15 border-amber-300/70 shadow-[0_0_14px_rgba(251,191,36,0.22)]'
                  : isNeon
                    ? 'bg-slate-950/60 border-slate-700/50 opacity-75'
                    : 'bg-stone-950/60 border-stone-700/50 opacity-75'
              }`}
            >
              <svg viewBox="-14 -14 28 28" className="w-7 h-7 shrink-0">
                <circle
                  cx={0}
                  cy={0}
                  r={11.5}
                  fill="url(#pylos-tray-light)"
                  stroke={isNeon ? '#93c5fd' : '#fff6e0'}
                  strokeWidth={0.9}
                />
              </svg>
              <div className="flex flex-col min-w-0 leading-tight">
                <span className={`text-[10px] font-black uppercase truncate ${isNeon ? 'text-blue-200' : 'text-amber-100'}`}>
                  {player1Name}
                </span>
                <span className={`text-xs font-black ${isNeon ? 'text-blue-400' : 'text-amber-300'}`}>
                  {pylosState.reserve[1]}{' '}
                  <span className={`text-[9px] font-bold uppercase ${isNeon ? 'text-blue-200/70' : 'text-amber-200/70'}`}>
                    {language === 'it' ? 'sfere' : 'spheres'}
                  </span>
                </span>
              </div>
            </div>

            {/* Center Pyramid Counter / Variant Tag */}
            <div className="flex flex-col items-center justify-center shrink-0 px-1.5">
              <span className={`text-[10px] font-black tracking-wider ${isNeon ? 'text-yellow-200' : 'text-amber-400'}`}>
                {totalOnBoard}/30
              </span>
              {pylosState.lineVariant && (
                <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-300 whitespace-nowrap">
                  {language === 'it' ? 'Linea 4/3' : '4/3 Line'}
                </span>
              )}
            </div>

            {/* Player 2 (Dark Espresso Walnut / Wall Go Ruby Red) */}
            <div
              className={`flex items-center justify-end gap-2 px-2 py-1 rounded-xl border transition-all min-w-0 flex-1 ${
                !pylosState.winner && currentPlayerId === 2
                  ? isNeon
                    ? 'bg-red-500/15 border-red-400/75 shadow-[0_0_14px_rgba(239,68,68,0.28)]'
                    : 'bg-amber-900/30 border-amber-500/60 shadow-[0_0_14px_rgba(180,105,55,0.22)]'
                  : isNeon
                    ? 'bg-slate-950/60 border-slate-700/50 opacity-75'
                    : 'bg-stone-950/60 border-stone-700/50 opacity-75'
              }`}
            >
              <div className="flex flex-col items-end min-w-0 leading-tight">
                <span className={`text-[10px] font-black uppercase truncate ${isNeon ? 'text-red-200' : 'text-stone-100'}`}>
                  {player2Name}
                </span>
                <span className={`text-xs font-black ${isNeon ? 'text-red-400' : 'text-amber-300/90'}`}>
                  {pylosState.reserve[2]}{' '}
                  <span className={`text-[9px] font-bold uppercase ${isNeon ? 'text-red-200/70' : 'text-stone-300/75'}`}>
                    {language === 'it' ? 'sfere' : 'spheres'}
                  </span>
                </span>
              </div>
              <svg viewBox="-14 -14 28 28" className="w-7 h-7 shrink-0">
                <circle
                  cx={0}
                  cy={0}
                  r={11.5}
                  fill="url(#pylos-tray-dark)"
                  stroke={isNeon ? '#fca5a5' : '#6e4b3c'}
                  strokeWidth={0.85}
                />
                <circle cx={0} cy={0} r={11.5} fill="url(#pylos-tray-spec-dark)" className="pointer-events-none" />
              </svg>
            </div>
          </div>

          {/* Turn & Action Guidance */}
          <div className="flex items-center justify-between gap-2 px-1">
            {pylosState.winner ? (
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 mx-auto text-center">
                {pylosState.winReason === 'apex'
                  ? winDropProgress < 0.92
                    ? language === 'it'
                      ? '🎬 Cima della piramide al rallentatore...'
                      : '🎬 Slow-motion pyramid apex...'
                    : language === 'it'
                      ? '🏆 PIRAMIDE COMPLETATA!'
                      : '🏆 PYRAMID COMPLETED!'
                  : language === 'it'
                    ? '🏆 RISERVA AVVERSARIA ESAURITA!'
                    : '🏆 OPPONENT OUT OF SPHERES!'}
              </span>
            ) : pylosState.phase === 'recover' ? (
              <div className="w-full flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    ✨ {bonusLabel}
                  </span>
                  <span className={`text-[11px] font-bold truncate ${isNeon ? 'text-slate-100' : 'text-amber-100'}`}>
                    {isUserTurn && !isAIThinking
                      ? language === 'it'
                        ? `Tocca 1 o 2 tue sfere libere (${pylosState.recoverCount}/2)`
                        : `Tap 1 or 2 free spheres (${pylosState.recoverCount}/2)`
                      : language === 'it'
                        ? `${activeTurnName} sta recuperando le sfere...`
                        : `${activeTurnName} is recovering spheres...`}
                  </span>
                </div>
                {canActRecover && (
                  <button
                    type="button"
                    onClick={onFinishRecovery}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] uppercase tracking-wider shadow-lg active:scale-95 transition-all border border-emerald-300/40"
                  >
                    {pylosState.recoverCount > 0
                      ? language === 'it'
                        ? `Conferma (${pylosState.recoverCount})`
                        : `Confirm (${pylosState.recoverCount})`
                      : language === 'it'
                        ? 'Salta'
                        : 'Skip'}
                  </button>
                )}
              </div>
            ) : selectedRaiseFrom ? (
              <div className="w-full flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold truncate ${isNeon ? 'text-yellow-200' : 'text-amber-300'}`}>
                  {language === 'it'
                    ? '⬆️ Scegli un alloggiamento su un livello più alto'
                    : '⬆️ Choose a valid slot on a higher level'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRaiseFrom(null)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg font-black text-[10px] uppercase border active:scale-95 ${
                    isNeon
                      ? 'bg-slate-800 hover:bg-slate-700 text-sky-200 border-blue-400/35'
                      : 'bg-stone-800 hover:bg-stone-700 text-amber-200 border-amber-500/30'
                  }`}
                >
                  {language === 'it' ? 'Annulla' : 'Cancel'}
                </button>
              </div>
            ) : (
              <span className={`text-[11px] font-semibold text-center w-full truncate ${isNeon ? 'text-slate-200/90' : 'text-amber-100/90'}`}>
                {canActMove
                  ? language === 'it'
                    ? 'Tocca una casella per posare dalla riserva, o una tua sfera libera per alzarla'
                    : 'Tap a socket to place from reserve, or a free own sphere to raise it'
                  : language === 'it'
                    ? `🤖 ${activeTurnName} sta valutando la mossa...`
                    : `🤖 ${activeTurnName} is thinking...`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* CENTER: 3D ORBITAL PYRAMID / 2D TOP-DOWN ORTHOGRAPHIC PYRAMID */}
      <div
        onPointerDown={(e) => {
          if (is2D) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;

          dragCleanupRef.current?.();
          dragStateRef.current = {
            active: true,
            pointerId: e.pointerId,
            lastX: e.clientX,
            lastY: e.clientY,
            totalDist: 0,
            wasDragged: false,
          };

          const pointerId = e.pointerId;

          const finishDrag = (cancelled = false) => {
            dragCleanupRef.current?.();
            dragCleanupRef.current = null;
            dragStateRef.current.active = false;
            dragStateRef.current.pointerId = null;
            setIsDragging3D(false);
            if (cancelled) {
              dragStateRef.current.wasDragged = false;
            } else {
              window.setTimeout(() => {
                dragStateRef.current.wasDragged = false;
              }, 60);
            }
          };

          const handleWindowPointerMove = (moveEv: PointerEvent) => {
            if (!dragStateRef.current.active || moveEv.pointerId !== pointerId) return;
            if (moveEv.pointerType === 'mouse' && (moveEv.buttons & 1) === 0) {
              finishDrag(false);
              return;
            }

            const dx = moveEv.clientX - dragStateRef.current.lastX;
            const dy = moveEv.clientY - dragStateRef.current.lastY;
            if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
            dragStateRef.current.lastX = moveEv.clientX;
            dragStateRef.current.lastY = moveEv.clientY;
            dragStateRef.current.totalDist += Math.hypot(dx, dy);

            if (dragStateRef.current.totalDist > 5) {
              if (!dragStateRef.current.wasDragged) {
                dragStateRef.current.wasDragged = true;
                setIsDragging3D(true);
                setHoveredCoord(null);
              }
              setBoardYaw((prev) => prev - dx * 0.011);
              setBoardPitch((prev) => Math.max(0.24, Math.min(0.86, prev + dy * 0.0036)));
            }
          };

          const handleWindowPointerUp = (upEv: PointerEvent) => {
            if (upEv.pointerId !== pointerId) return;
            finishDrag(false);
          };

          const handleWindowPointerCancel = (cancelEv: PointerEvent) => {
            if (cancelEv.pointerId !== pointerId) return;
            finishDrag(true);
          };

          const handleWindowBlur = () => {
            finishDrag(true);
          };

          window.addEventListener('pointermove', handleWindowPointerMove);
          window.addEventListener('pointerup', handleWindowPointerUp);
          window.addEventListener('pointercancel', handleWindowPointerCancel);
          window.addEventListener('blur', handleWindowBlur);

          dragCleanupRef.current = () => {
            window.removeEventListener('pointermove', handleWindowPointerMove);
            window.removeEventListener('pointerup', handleWindowPointerUp);
            window.removeEventListener('pointercancel', handleWindowPointerCancel);
            window.removeEventListener('blur', handleWindowBlur);
          };
        }}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (dragStateRef.current.wasDragged) {
            e.preventDefault();
            e.stopPropagation();
            dragStateRef.current.wasDragged = false;
          }
        }}
        style={{ touchAction: is2D ? 'manipulation' : 'none' }}
        className={`relative w-full flex-1 min-h-0 flex ${
          pylosState.winner ? 'items-start pt-1' : 'items-center'
        } justify-center select-none ${
          is2D ? '' : isDragging3D ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* 2D / 3D View Switch Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleViewMode();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute top-1.5 right-2 z-30 px-3 py-1.5 rounded-xl border font-black text-xs uppercase tracking-wider shadow-[0_4px_18px_rgba(0,0,0,0.65)] flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
            isNeon
              ? 'bg-slate-900/95 hover:bg-slate-800 border-yellow-300/70 text-yellow-200'
              : 'bg-stone-900/95 hover:bg-stone-800 border-amber-400/70 text-amber-300'
          }`}
          title={
            is2D
              ? language === 'it'
                ? 'Passa alla vista 3D'
                : language === 'fr'
                  ? 'Passer en vue 3D'
                  : language === 'de'
                    ? 'Zur 3D-Ansicht wechseln'
                    : language === 'es'
                      ? 'Cambiar a vista 3D'
                      : 'Switch to 3D view'
              : language === 'it'
                ? 'Passa alla vista 2D'
                : language === 'fr'
                  ? 'Passer en vue 2D'
                  : language === 'de'
                    ? 'Zur 2D-Ansicht wechseln'
                    : language === 'es'
                      ? 'Cambiar a vista 2D'
                      : 'Switch to 2D view'
          }
        >
          <span>🔄</span>
          <span>{is2D ? '3D' : '2D'}</span>
        </button>

        {is2D ? (
          <svg
            ref={boardSvgRef}
            viewBox={`0 0 ${SVG_2D_SIZE} ${SVG_2D_SIZE}`}
            className="w-full h-full max-h-full overflow-visible select-none"
            preserveAspectRatio={pylosState.winner ? 'xMidYMin meet' : 'xMidYMid meet'}
            onDragStart={(e) => e.preventDefault()}
          >
            <defs>
              <PylosSphereSharedDefs prefix="pylos2d" boardStyle={boardStyle} />
              <clipPath id="pylos2d-unit-clip">
                <circle cx={0} cy={0} r={1} />
              </clipPath>
              <clipPath id="pylos2d-slab-clip">
                <rect x={18} y={18} width={424} height={424} rx={28} />
              </clipPath>

              <filter id="pylos2d-board-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
              <filter id="pylos2d-tier-shadow" x="-45%" y="-45%" width="190%" height="190%">
                <feGaussianBlur stdDeviation="3.4" />
              </filter>
              <filter id="pylos2d-raisable-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.6" />
              </filter>

              <linearGradient id="pylos2d-wood-top" x1="10%" y1="6%" x2="90%" y2="94%">
                <stop offset="0%" stopColor="#7a4730" />
                <stop offset="36%" stopColor="#653621" />
                <stop offset="72%" stopColor="#4f2716" />
                <stop offset="100%" stopColor="#391a0e" />
              </linearGradient>

              <linearGradient id="pylos2d-neon-top" x1="10%" y1="6%" x2="90%" y2="94%">
                <stop offset="0%" stopColor="#263449" />
                <stop offset="36%" stopColor="#1e293b" />
                <stop offset="72%" stopColor="#162032" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <radialGradient id="pylos2d-socket-wood" cx="38%" cy="35%" r="68%">
                <stop offset="0%" stopColor="#160703" />
                <stop offset="56%" stopColor="#2e1308" />
                <stop offset="100%" stopColor="#66321b" />
              </radialGradient>

              <radialGradient id="pylos2d-socket-neon" cx="38%" cy="35%" r="68%">
                <stop offset="0%" stopColor="#050914" />
                <stop offset="56%" stopColor="#111c30" />
                <stop offset="100%" stopColor="#253652" />
              </radialGradient>

              <linearGradient id="pylos2d-inlay-wood" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#efe2ca" />
                <stop offset="50%" stopColor="#d8c5a1" />
                <stop offset="100%" stopColor="#b9a079" />
              </linearGradient>

              <linearGradient id="pylos2d-inlay-neon" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="50%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>

            {/* Ambient Board Drop Shadow */}
            <rect
              x={18}
              y={26}
              width={424}
              height={424}
              rx={28}
              fill="rgba(0, 0, 0, 0.56)"
              filter="url(#pylos2d-board-shadow)"
              className="pointer-events-none"
            />

            {/* Flat Top-Down Square Board Slab */}
            <rect
              x={18}
              y={18}
              width={424}
              height={424}
              rx={28}
              fill={isNeon ? 'url(#pylos2d-neon-top)' : 'url(#pylos2d-wood-top)'}
              stroke={isNeon ? '#fef08a' : '#965e42'}
              strokeWidth={isNeon ? 2.2 : 1.8}
            />

            {/* Carved Inner Perimeter Border */}
            <rect
              x={34}
              y={34}
              width={392}
              height={392}
              rx={18}
              fill="none"
              stroke={isNeon ? '#ca8a04' : '#240f06'}
              strokeOpacity={isNeon ? 0.55 : 0.36}
              strokeWidth={1.3}
              className="pointer-events-none"
            />

            {/* Subtle Wood Grain / Architectural Pyramid Guides */}
            <g clipPath="url(#pylos2d-slab-clip)" className="pointer-events-none">
              {!isNeon && (
                <g stroke="#220d05" strokeOpacity={0.14} strokeWidth={1.2} fill="none">
                  <path d="M 28 84 Q 230 68 432 86" />
                  <path d="M 28 164 Q 230 180 432 162" />
                  <path d="M 28 242 Q 230 228 432 246" />
                  <path d="M 28 320 Q 230 336 432 318" />
                  <path d="M 28 396 Q 230 382 432 398" />
                </g>
              )}
              {/* Quiet 4x4 alignment grid lines for reading 2x2 squares & 4-in-a-row lines */}
              <g
                stroke={isNeon ? '#60a5fa' : '#e8d5b3'}
                strokeOpacity={isNeon ? 0.14 : 0.12}
                strokeWidth={1}
              >
                {[98, 186, 274, 362].map((pos) => (
                  <React.Fragment key={`grid2d-${pos}`}>
                    <line x1={98} y1={pos} x2={362} y2={pos} />
                    <line x1={pos} y1={98} x2={pos} y2={362} />
                  </React.Fragment>
                ))}
              </g>
            </g>

            {/* Level 0 Carved Circular Recessed Sockets (4x4) */}
            {slots2DByLevel[0].map((slot) => {
              const coord: PylosCoord = { level: 0, r: slot.r, c: slot.c };
              const occupant = pylosState.levels[0][slot.r][slot.c];
              const isHovered = sameCoord(hoveredCoord, coord);
              const validPlace = occupant === null && isValidPlaceTarget(coord);
              const isBonus = isTriggeredCell(coord);

              return (
                <g
                  key={`socket2d-0-${slot.r}-${slot.c}`}
                  onClick={() => handleSlotTap(coord)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && renderSlotHoverTarget(coord)) {
                      setHoveredCoord(coord);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                      setHoveredCoord(null);
                    }
                  }}
                  className={renderSlotHoverTarget(coord) ? 'cursor-pointer' : ''}
                >
                  {/* Inlaid Bevel Socket Ring */}
                  <circle
                    cx={slot.x}
                    cy={slot.y}
                    r={SOCKET_RING_R_2D}
                    fill={isNeon ? 'url(#pylos2d-socket-neon)' : 'url(#pylos2d-socket-wood)'}
                    stroke={
                      isBonus
                        ? '#34d399'
                        : isHovered && validPlace
                          ? '#fde047'
                          : isNeon
                            ? 'url(#pylos2d-inlay-neon)'
                            : 'url(#pylos2d-inlay-wood)'
                    }
                    strokeWidth={isBonus || (isHovered && validPlace) ? 2.8 : 2.1}
                  />
                  {/* Recessed Concave Cavity */}
                  <circle
                    cx={slot.x}
                    cy={slot.y}
                    r={SOCKET_BOWL_R_2D}
                    fill={
                      isHovered && validPlace
                        ? 'rgba(250, 204, 21, 0.16)'
                        : isNeon
                          ? 'url(#pylos2d-socket-neon)'
                          : 'url(#pylos2d-socket-wood)'
                    }
                    stroke={isNeon ? '#050914' : '#120502'}
                    strokeOpacity={0.78}
                    strokeWidth={1}
                  />
                  {/* Subtle center dimple on empty playable sockets */}
                  {validPlace && (
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r={isHovered ? 5 : 3.2}
                      fill={isHovered ? '#fde047' : isNeon ? '#60a5fa' : '#e8d5b3'}
                      opacity={isHovered ? 0.85 : 0.25}
                      className="pointer-events-none"
                    />
                  )}
                </g>
              );
            })}

            {/* Render All Occupied 2D Spheres Sorted Bottom-to-Top by Pyramid Level (0 -> 3) */}
            <g>
              {[...allSlots2D]
                .filter((slot) => pylosState.levels[slot.level][slot.r][slot.c] !== null)
                .sort((a, b) => {
                  const aCoord = { level: a.level, r: a.r, c: a.c };
                  const bCoord = { level: b.level, r: b.r, c: b.c };
                  const aSel = sameCoord(selectedRaiseFrom, aCoord) ? 10 : 0;
                  const bSel = sameCoord(selectedRaiseFrom, bCoord) ? 10 : 0;
                  const aAnim = activeAnim && sameCoord(activeAnim.to, aCoord) ? 20 : 0;
                  const bAnim = activeAnim && sameCoord(activeAnim.to, bCoord) ? 20 : 0;
                  return (a.level + aSel + aAnim) - (b.level + bSel + bAnim) || a.r - b.r || a.c - b.c;
                })
                .map((slot) => {
                  const { level } = slot;
                  const coord: PylosCoord = { level, r: slot.r, c: slot.c };
                  const occupant = pylosState.levels[level][slot.r][slot.c]!;
                  const isSelected = sameCoord(selectedRaiseFrom, coord);
                  const isHovered = sameCoord(hoveredCoord, coord);
                  const canRecover = isRecoverable(coord);
                  const canRaise = occupant === currentPlayerId && isRaisable(coord);
                  const isRaisableHint = canRaise && !selectedRaiseFrom && !activeAnim;
                  const isBonus = isTriggeredCell(coord);
                  const isLast = sameCoord(pylosState.lastMove?.to, coord);
                  const isWinningApex =
                    level === 3 &&
                    pylosState.winner &&
                    pylosState.winReason === 'apex';

                  const isAnimatingThisTo =
                    !!activeAnim && sameCoord(activeAnim.to, coord);

                  let drawX = slot.x;
                  let drawY = slot.y;
                  let drawRadius = slot.radius;
                  let sphereOpacity = 1;
                  let liftExtra = 0;

                  if (isAnimatingThisTo && activeAnim) {
                    const linear = Math.min(1, Math.max(0, Number.isFinite(activeAnim.progress) ? activeAnim.progress : 0));
                    if (activeAnim.kind === 'place') {
                      const eased = 1 - Math.pow(1 - linear, 3);
                      const scaleBoost = activeAnim.isWinningApex ? 0.65 : 0.36;
                      drawRadius = slot.radius * (1 + scaleBoost * (1 - eased));
                      sphereOpacity = 0.55 + 0.45 * eased;
                      liftExtra = (1 - eased) * 14;
                    } else if (activeAnim.kind === 'raise' && activeAnim.from) {
                      const fromPt = getPyramid2DPoint(
                        activeAnim.from.level,
                        activeAnim.from.r,
                        activeAnim.from.c
                      );
                      const easeInOut =
                        linear < 0.5
                          ? 4 * linear * linear * linear
                          : 1 - Math.pow(-2 * linear + 2, 3) / 2;
                      const arcPeak = Math.sin(Math.PI * Math.pow(linear, 0.85));
                      drawX = fromPt.x + (slot.x - fromPt.x) * easeInOut;
                      drawY = fromPt.y + (slot.y - fromPt.y) * easeInOut;
                      const interpR = fromPt.radius + (slot.radius - fromPt.radius) * easeInOut;
                      drawRadius = interpR * (1 + 0.22 * arcPeak);
                      liftExtra = arcPeak * 12;
                    }
                  } else if (isSelected) {
                    const safeLift = Number.isFinite(selectLiftProgress) ? Math.min(1, Math.max(0, selectLiftProgress)) : 0;
                    drawRadius = slot.radius * (1 + 0.11 * safeLift);
                    liftExtra = 8 * safeLift;
                  }

                  const tierShadowOffset = 3.5 + level * 2.4 + liftExtra * 0.65;
                  const tierLabel = level === 1 ? '2' : level === 2 ? '3' : level === 3 ? '★' : null;
                  const tierTextFill = isNeon
                    ? '#f8fafc'
                    : occupant === 1
                      ? '#4a2e10'
                      : '#f7e6c9';

                  return (
                    <g
                      key={`sphere2d-${level}-${slot.r}-${slot.c}`}
                      opacity={sphereOpacity}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSlotTap(coord);
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType === 'mouse' && renderSlotHoverTarget(coord)) {
                          setHoveredCoord(coord);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                          setHoveredCoord(null);
                        }
                      }}
                      className={renderSlotHoverTarget(coord) ? 'cursor-pointer' : ''}
                    >
                      {/* Elevation Drop Shadow (deepens per level so pyramid tiers read clearly in 2D) */}
                      <circle
                        cx={drawX + tierShadowOffset * 0.85}
                        cy={drawY + tierShadowOffset}
                        r={drawRadius * (level === 0 ? 0.98 : 1.03)}
                        fill={level === 0 ? 'rgba(0, 0, 0, 0.42)' : 'rgba(0, 0, 0, 0.54)'}
                        filter="url(#pylos2d-tier-shadow)"
                        className="pointer-events-none"
                      />

                      {/* Slow-motion apex converging golden ring */}
                      {isWinningApex && isAnimatingThisTo && activeAnim && activeAnim.progress < 0.96 && (
                        <circle
                          cx={slot.x}
                          cy={slot.y}
                          r={slot.radius * (1 + 0.85 * (1 - activeAnim.progress))}
                          fill="none"
                          stroke="#fde047"
                          strokeWidth={2.4}
                          strokeDasharray="6 4"
                          strokeOpacity={0.85}
                          className="pointer-events-none"
                        />
                      )}

                      {/* Intermittent Glow Aura for Raisable Spheres */}
                      {isRaisableHint && (
                        <g className="pointer-events-none">
                          <circle
                            cx={drawX}
                            cy={drawY}
                            r={drawRadius + 2.6}
                            fill="none"
                            stroke="#fde047"
                            strokeWidth={4.6}
                            filter="url(#pylos2d-raisable-glow)"
                          >
                            <animate
                              attributeName="opacity"
                              values="0.18;0.95;0.18"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle
                            cx={drawX}
                            cy={drawY}
                            r={drawRadius + 2.2}
                            fill="none"
                            stroke="#fef08a"
                            strokeWidth={1.6}
                          >
                            <animate
                              attributeName="opacity"
                              values="0.15;0.85;0.15"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        </g>
                      )}

                      {/* Selection / Recoverable / Bonus / Winning Halo */}
                      {(isSelected || canRecover || isBonus || isWinningApex) && (
                        <circle
                          cx={drawX}
                          cy={drawY}
                          r={drawRadius + 4.4}
                          fill="none"
                          stroke={
                            isWinningApex
                              ? '#34d399'
                              : isSelected
                                ? '#facc15'
                                : canRecover
                                  ? isHovered
                                    ? '#34d399'
                                    : '#4ade80'
                                  : '#fbbf24'
                          }
                          strokeWidth={isSelected || isWinningApex ? 3.2 : 2.4}
                          className="pointer-events-none"
                        />
                      )}

                      {/* Shaded Top-Down Sphere */}
                      <g
                        transform={`translate(${drawX}, ${drawY}) scale(${drawRadius})`}
                        clipPath="url(#pylos2d-unit-clip)"
                      >
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos2d-light)' : 'url(#pylos2d-dark)'}
                        />
                        {/* Subtle turned-wood concentric grain rings */}
                        <g
                          fill="none"
                          stroke={
                            isNeon
                              ? occupant === 1
                                ? '#bfdbfe'
                                : '#fecaca'
                              : occupant === 1
                                ? '#876330'
                                : '#734b38'
                          }
                          opacity={isNeon ? 0.08 : occupant === 1 ? 0.15 : 0.12}
                        >
                          <circle cx={-0.06} cy={-0.08} r={0.32} strokeWidth={0.022} />
                          <circle cx={-0.04} cy={-0.05} r={0.58} strokeWidth={0.022} />
                          <circle cx={0} cy={0} r={0.82} strokeWidth={0.022} />
                        </g>
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos2d-bounce-light)' : 'url(#pylos2d-bounce-dark)'}
                        />
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos2d-spec-light)' : 'url(#pylos2d-spec-dark)'}
                        />
                        <ellipse
                          cx={-0.31}
                          cy={-0.35}
                          rx={0.13}
                          ry={0.09}
                          transform="rotate(-28 -0.31 -0.35)"
                          fill="#fffcf6"
                          opacity={occupant === 1 ? 0.44 : 0.56}
                        />
                      </g>

                      {/* Elevated Tier Subtle Inner Ring + Crisp Level Indicator (2, 3, ★) */}
                      {level > 0 && !(canRaise && !selectedRaiseFrom && isHovered) && (
                        <g className="pointer-events-none">
                          <circle
                            cx={drawX}
                            cy={drawY}
                            r={drawRadius * 0.78}
                            fill="none"
                            stroke={
                              level === 3
                                ? '#fde047'
                                : isNeon
                                  ? 'rgba(255, 255, 255, 0.34)'
                                  : occupant === 1
                                    ? 'rgba(91, 63, 25, 0.32)'
                                    : 'rgba(247, 230, 201, 0.28)'
                            }
                            strokeWidth={level === 3 ? 1.8 : 1.1}
                            strokeDasharray={level === 2 ? '3 2.5' : undefined}
                          />
                          {tierLabel && (
                            <text
                              x={drawX}
                              y={drawY + (level === 3 ? 5.5 : 4.8)}
                              textAnchor="middle"
                              fill={level === 3 ? '#fef08a' : tierTextFill}
                              opacity={level === 3 ? 0.96 : 0.78}
                              style={{
                                fontSize: level === 3 ? '16px' : '13px',
                                fontWeight: 900,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {tierLabel}
                            </text>
                          )}
                        </g>
                      )}

                      {/* Outer Edge / Interactive Outline */}
                      <circle
                        cx={drawX}
                        cy={drawY}
                        r={drawRadius}
                        fill="none"
                        stroke={
                          isSelected
                            ? '#fef08a'
                            : canRecover
                              ? '#86efac'
                              : isRaisableHint
                                ? '#fde047'
                                : isLast && !isAnimatingThisTo
                                  ? '#38bdf8'
                                  : level > 0
                                    ? level === 3
                                      ? '#fde047'
                                      : isNeon
                                        ? 'rgba(255, 255, 255, 0.55)'
                                        : 'rgba(255, 244, 218, 0.45)'
                                    : isNeon
                                      ? occupant === 1
                                        ? NEON_BLUE_PALETTE.rimStroke
                                        : NEON_RED_PALETTE.rimStroke
                                      : occupant === 1
                                        ? LIGHT_PALETTE.rimStroke
                                        : DARK_PALETTE.rimStroke
                        }
                        strokeOpacity={
                          isSelected || canRecover || (isLast && !isAnimatingThisTo)
                            ? 1
                            : isRaisableHint
                              ? 0.92
                              : level > 0
                                ? 0.8
                                : isNeon
                                  ? 0.52
                                  : 0.4
                        }
                        strokeWidth={
                          isSelected || canRecover || (isLast && !isAnimatingThisTo)
                            ? 2.4
                            : isRaisableHint
                              ? 2.2
                              : level > 0
                                ? 1.35
                                : 0.8
                        }
                        className="pointer-events-none"
                      >
                        {isRaisableHint && (
                          <animate
                            attributeName="stroke-opacity"
                            values="0.22;1;0.22"
                            dur="1.4s"
                            repeatCount="indefinite"
                          />
                        )}
                      </circle>

                      {/* Up-Arrow Affordance on Hover for Raisable Spheres */}
                      {canRaise && !selectedRaiseFrom && isHovered && (
                        <text
                          x={drawX}
                          y={drawY + 6}
                          textAnchor="middle"
                          className="fill-amber-200 font-black text-[18px] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        >
                          ▲
                        </text>
                      )}
                    </g>
                  );
                })}
            </g>

            {/* Interactive Empty Upper-Tier Pockets (Levels 1, 2, 3) & Hover Ghost Spheres */}
            <g>
              {allSlots2D.map((slot) => {
                const { level } = slot;
                const coord: PylosCoord = { level, r: slot.r, c: slot.c };
                const occupant = pylosState.levels[level][slot.r][slot.c];
                if (occupant !== null) return null;

                const validPlace = isValidPlaceTarget(coord);
                const validRaiseDest = isValidRaiseTarget(coord);
                const isTargetUpper = level > 0 && (validPlace || validRaiseDest);
                const isHovered = sameCoord(hoveredCoord, coord);
                if (!isTargetUpper && !isHovered) return null;

                const ghostFill =
                  currentPlayerId === 1 ? 'url(#pylos2d-light)' : 'url(#pylos2d-dark)';
                const targetTierLabel = level === 1 ? '2' : level === 2 ? '3' : '★';

                return (
                  <g
                    key={`target2d-${level}-${slot.r}-${slot.c}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlotTap(coord);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse' && renderSlotHoverTarget(coord)) {
                        setHoveredCoord(coord);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                        setHoveredCoord(null);
                      }
                    }}
                    className={renderSlotHoverTarget(coord) ? 'cursor-pointer' : ''}
                  >
                    {isTargetUpper && (
                      <g>
                        {/* Generous invisible hit area for reliable touch tapping */}
                        <circle cx={slot.x} cy={slot.y} r={28} fill="transparent" />
                        <circle
                          cx={slot.x}
                          cy={slot.y}
                          r={21}
                          fill={
                            validRaiseDest
                              ? 'rgba(16, 185, 129, 0.30)'
                              : isHovered
                                ? 'rgba(250, 204, 21, 0.36)'
                                : 'rgba(15, 23, 42, 0.62)'
                          }
                          stroke={validRaiseDest ? '#34d399' : '#fde047'}
                          strokeWidth={isHovered || validRaiseDest ? 2.6 : 2}
                          strokeDasharray={validRaiseDest ? undefined : '5 3.5'}
                        />
                        <text
                          x={slot.x}
                          y={slot.y + 4.5}
                          textAnchor="middle"
                          fill={validRaiseDest ? '#a7f3d0' : '#fef08a'}
                          className="pointer-events-none"
                          style={{
                            fontSize: level === 3 ? '14px' : '12px',
                            fontWeight: 900,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {targetTierLabel}
                        </text>
                      </g>
                    )}

                    {isHovered && (validPlace || validRaiseDest) && (
                      <circle
                        cx={slot.x}
                        cy={slot.y}
                        r={slot.radius}
                        fill={ghostFill}
                        opacity={0.58}
                        stroke={validRaiseDest ? '#34d399' : '#fde047'}
                        strokeWidth={2}
                        className="pointer-events-none"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        ) : (
        <svg
          ref={boardSvgRef}
          viewBox={`0 ${endGameViewBoxTop} 460 ${activeViewBoxHeight}`}
          className="w-full h-full max-h-full overflow-visible select-none"
          preserveAspectRatio={pylosState.winner ? 'xMidYMin meet' : 'xMidYMid meet'}
          onDragStart={(e) => e.preventDefault()}
        >
          <defs>
            <PylosSphereSharedDefs prefix="pylos3d" boardStyle={boardStyle} />
            <clipPath id="pylos3d-unit-clip">
              <circle cx={0} cy={0} r={1} />
            </clipPath>
            <clipPath id="pylos-board-slab-clip">
              <path d={boardGeometry.topSlabPath} />
            </clipPath>

            {slotsByLevel[0].map((slot) => {
              const rxBowl = SOCKET_BOWL_RX * slot.scale;
              const ryBowl = socketInnerRy * slot.scale;
              const halfWidthAtBase = Math.sqrt(
                Math.max(0, slot.radius * slot.radius - (slot.baseY - slot.y) * (slot.baseY - slot.y))
              );
              const rxClip = Math.max(rxBowl, halfWidthAtBase + 0.6 * slot.scale);
              const clipPad = slot.radius * 2.2;
              const seatPath = `M ${(slot.x - clipPad).toFixed(1)} ${(slot.baseY - clipPad).toFixed(1)} L ${(slot.x + clipPad).toFixed(1)} ${(slot.baseY - clipPad).toFixed(1)} L ${(slot.x + clipPad).toFixed(1)} ${slot.baseY.toFixed(1)} L ${(slot.x + rxClip).toFixed(1)} ${slot.baseY.toFixed(1)} A ${rxClip.toFixed(1)} ${ryBowl.toFixed(1)} 0 0 1 ${(slot.x - rxClip).toFixed(1)} ${slot.baseY.toFixed(1)} L ${(slot.x - clipPad).toFixed(1)} ${slot.baseY.toFixed(1)} Z`;
              return (
                <clipPath key={`seat-clip-${slot.r}-${slot.c}`} id={`pylos3d-seat-${slot.r}-${slot.c}`}>
                  <path d={seatPath} />
                </clipPath>
              );
            })}

            <filter id="pylos3d-board-shadow-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.4" />
            </filter>
            <filter id="pylos3d-cast-soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <filter id="pylos3d-saddle-soft" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="1.5" />
            </filter>
            <filter id="pylos3d-raisable-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.8" />
            </filter>

            <linearGradient id="pylos-wood-top" x1="12%" y1="6%" x2="88%" y2="94%">
              <stop offset="0%" stopColor="#7a4730" />
              <stop offset="34%" stopColor="#683823" />
              <stop offset="72%" stopColor="#532a19" />
              <stop offset="100%" stopColor="#3c1d10" />
            </linearGradient>

            <linearGradient id="pylos-neon-top" x1="12%" y1="6%" x2="88%" y2="94%">
              <stop offset="0%" stopColor="#263449" />
              <stop offset="34%" stopColor="#1e293b" />
              <stop offset="72%" stopColor="#162032" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            <linearGradient id="pylos-wood-side-left" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5b311e" />
              <stop offset="100%" stopColor="#391b0e" />
            </linearGradient>
            <linearGradient id="pylos-wood-side-right" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#401f11" />
              <stop offset="100%" stopColor="#230e06" />
            </linearGradient>

            <linearGradient id="pylos-neon-side-left" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="pylos-neon-side-right" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            <linearGradient id="pylos-socket-recess" x1="16%" y1="12%" x2="86%" y2="90%">
              <stop offset="0%" stopColor="#120502" />
              <stop offset="48%" stopColor="#2c1208" />
              <stop offset="100%" stopColor="#69341d" />
            </linearGradient>

            <linearGradient id="pylos-neon-socket-recess" x1="16%" y1="12%" x2="86%" y2="90%">
              <stop offset="0%" stopColor="#060b16" />
              <stop offset="48%" stopColor="#111c30" />
              <stop offset="100%" stopColor="#273854" />
            </linearGradient>

            <linearGradient id="pylos-inlay-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#efe2ca" />
              <stop offset="50%" stopColor="#d8c5a1" />
              <stop offset="100%" stopColor="#b9a079" />
            </linearGradient>

            <linearGradient id="pylos-neon-inlay-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>

            <radialGradient id="pylos-cast-grad" cx="44%" cy="48%" r="54%">
              <stop offset="0%" stopColor="rgba(8, 2, 0, 0.62)" />
              <stop offset="42%" stopColor="rgba(8, 2, 0, 0.40)" />
              <stop offset="72%" stopColor="rgba(10, 3, 0, 0.16)" />
              <stop offset="100%" stopColor="rgba(10, 3, 0, 0)" />
            </radialGradient>

            <radialGradient id="pylos-pocket-ao" cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="rgba(5, 1, 0, 0.80)" />
              <stop offset="68%" stopColor="rgba(6, 2, 0, 0.40)" />
              <stop offset="100%" stopColor="rgba(6, 2, 0, 0)" />
            </radialGradient>

            <radialGradient id="pylos-saddle-ao" cx="46%" cy="48%" r="54%">
              <stop offset="0%" stopColor="rgba(6, 1, 0, 0.50)" />
              <stop offset="56%" stopColor="rgba(8, 2, 0, 0.22)" />
              <stop offset="100%" stopColor="rgba(8, 2, 0, 0)" />
            </radialGradient>
          </defs>

          {/* Ambient Floor Shadow under the 3D Board */}
          <path
            d={boardGeometry.topSlabPath}
            fill="rgba(0, 0, 0, 0.58)"
            filter="url(#pylos3d-board-shadow-blur)"
            transform={`translate(0, ${boardGeometry.thickness + 10})`}
          />

          {/* 3D Board Extruded Side Walls */}
          {boardGeometry.sideWalls.map((wall) => (
            <path
              key={`wall-${wall.key}`}
              d={wall.path}
              fill={
                isNeon
                  ? ((wall as any).isLeftLit ? 'url(#pylos-neon-side-left)' : 'url(#pylos-neon-side-right)')
                  : wall.fill
              }
            />
          ))}

          {/* 3D Board Top Slab (Warm Walnut or Wall Go Neon) */}
          <path
            d={boardGeometry.topSlabPath}
            fill={isNeon ? 'url(#pylos-neon-top)' : 'url(#pylos-wood-top)'}
            stroke={isNeon ? '#fef08a' : '#965e42'}
            strokeWidth={isNeon ? 2 : 1.4}
          />

          {/* Subtle Carved Perspective Inner Border */}
          <path
            d={boardGeometry.innerFramePath}
            fill="none"
            stroke={isNeon ? '#ca8a04' : '#240f06'}
            strokeOpacity={isNeon ? 0.55 : 0.32}
            strokeWidth={1.1}
            strokeLinejoin="round"
            className="pointer-events-none"
          />

          {/* Subtle Matte Wood Grain or Wall Go Neon Accent */}
          <g
            stroke={isNeon ? 'rgba(255, 255, 255, 0.16)' : '#220d05'}
            strokeOpacity={isNeon ? 0.32 : 0.16}
            strokeWidth={1.1}
            fill="none"
            className="pointer-events-none"
          >
            {boardGeometry.grainPaths.map((d, idx) => (
              <path key={`grain-${idx}`} d={d} />
            ))}
          </g>

          {/* Level 0 Carved Recessed Sockets with Inlaid Rings (4x4) */}
          {slotsByLevel[0].map((slot) => {
            const coord: PylosCoord = { level: 0, r: slot.r, c: slot.c };
            const occupant = pylosState.levels[0][slot.r][slot.c];
            const isHovered = sameCoord(hoveredCoord, coord);
            const validPlace = occupant === null && isValidPlaceTarget(coord);
            const isBonus = isTriggeredCell(coord);

            return (
              <g
                key={`socket-0-${slot.r}-${slot.c}`}
                onClick={() => handleSlotTap(coord)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && !dragStateRef.current.active && renderSlotHoverTarget(coord)) {
                    setHoveredCoord(coord);
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                    setHoveredCoord(null);
                  }
                }}
                className={renderSlotHoverTarget(coord) && !isDragging3D ? 'cursor-pointer' : ''}
              >
                {/* Signature Cream-Ivory / Neon Inlaid Bevel Ring */}
                <ellipse
                  cx={slot.x}
                  cy={slot.baseY}
                  rx={SOCKET_RING_RX * slot.scale}
                  ry={socketRy * slot.scale}
                  fill={isNeon ? 'url(#pylos-neon-socket-recess)' : 'url(#pylos-socket-recess)'}
                  stroke={
                    isBonus
                      ? '#34d399'
                      : isHovered && validPlace
                        ? '#fde047'
                        : isNeon
                          ? 'url(#pylos-neon-inlay-ring)'
                          : 'url(#pylos-inlay-ring)'
                  }
                  strokeWidth={isBonus || (isHovered && validPlace) ? 2.5 * slot.scale : 2.2 * slot.scale}
                />
                {/* Recessed Concave Cavity */}
                <ellipse
                  cx={slot.x}
                  cy={slot.baseY + 0.5 * slot.scale}
                  rx={SOCKET_BOWL_RX * slot.scale}
                  ry={socketInnerRy * slot.scale}
                  fill={
                    isHovered && validPlace
                      ? 'rgba(250, 204, 21, 0.16)'
                      : isNeon
                        ? 'url(#pylos-neon-socket-recess)'
                        : 'url(#pylos-socket-recess)'
                  }
                  stroke={isNeon ? '#060b16' : '#120502'}
                  strokeOpacity={0.78}
                  strokeWidth={0.9 * slot.scale}
                />
              </g>
            );
          })}

          {/* Dedicated Board Cast-Shadow Pass (Congruent with Upper-Left Key Light -> Bottom-Right Shadow) */}
          <g clipPath="url(#pylos-board-slab-clip)" className="pointer-events-none">
            {slotsByLevel[0].map((slot) => {
              const coord: PylosCoord = { level: 0, r: slot.r, c: slot.c };
              const occupant = pylosState.levels[0][slot.r][slot.c];
              const isSelected = sameCoord(selectedRaiseFrom, coord);
              const isDropTarget =
                activeAnim?.kind === 'place' && sameCoord(activeAnim.to, coord);
              const isDepartingFrom =
                activeAnim?.kind === 'raise' &&
                activeAnim.from &&
                sameCoord(activeAnim.from, coord);

              if (occupant === null && !isDepartingFrom) return null;

              let heightRatio = 0;
              let shadowOpacity = 1;
              if (isDepartingFrom && activeAnim) {
                const p = Math.min(1, Math.max(0, Number.isFinite(activeAnim.progress) ? activeAnim.progress : 0));
                heightRatio = Math.min(1, 0.25 + p * 0.9);
                shadowOpacity = Math.max(0, 1 - p * 2.6);
              } else if (isDropTarget && activeAnim) {
                const p = Math.min(1, Math.max(0, Number.isFinite(activeAnim.progress) ? activeAnim.progress : 0));
                const eased = 1 - Math.pow(1 - p, 3);
                heightRatio = 1 - eased;
                shadowOpacity = 0.24 + 0.76 * eased;
              } else if (isSelected) {
                const safeLift = Number.isFinite(selectLiftProgress) ? Math.min(1, Math.max(0, selectLiftProgress)) : 0;
                heightRatio = 0.22 * safeLift;
                shadowOpacity = 1 - 0.38 * safeLift;
              }

              if (!Number.isFinite(shadowOpacity) || shadowOpacity <= 0.01) return null;
              const shadowScale = 1 - heightRatio * 0.28;
              const shiftX = (17.5 + heightRatio * 14) * slot.scale;
              const shiftY = (9.5 + heightRatio * 10) * slot.scale;

              return (
                <g key={`cast-0-${slot.r}-${slot.c}`} opacity={shadowOpacity}>
                  {/* Congruent studio penumbra shadow cast toward bottom-right */}
                  <g transform={`translate(${slot.x + shiftX}, ${slot.baseY + shiftY}) rotate(27)`}>
                    <ellipse
                      cx={0}
                      cy={0}
                      rx={slot.radius * 1.14 * shadowScale}
                      ry={slot.radius * 0.70 * Math.max(0.84, boardPitch * 1.32) * shadowScale}
                      fill="url(#pylos-cast-grad)"
                      filter="url(#pylos3d-cast-soft)"
                    />
                  </g>
                  {/* Contact ambient occlusion deep inside the concave socket */}
                  {heightRatio < 0.5 && (
                    <ellipse
                      cx={slot.x + 1.8 * slot.scale}
                      cy={slot.baseY + 1.2 * slot.scale}
                      rx={SOCKET_BOWL_RX * 1.0 * slot.scale}
                      ry={socketInnerRy * 1.0 * slot.scale}
                      fill="url(#pylos-pocket-ao)"
                      opacity={Math.max(0, Math.min(1, 1 - heightRatio * 2.2))}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Render All Occupied 3D Spheres Using True Camera-Depth Painter's Sort + Fluid Drop/Arc Animations */}
          <g>
            {[...allSlots]
              .filter((slot) => pylosState.levels[slot.level][slot.r][slot.c] !== null)
              .sort((a, b) => {
                const aCoord = { level: a.level, r: a.r, c: a.c };
                const bCoord = { level: b.level, r: b.r, c: b.c };
                const aSel = sameCoord(selectedRaiseFrom, aCoord) ? 0.8 : 0;
                const bSel = sameCoord(selectedRaiseFrom, bCoord) ? 0.8 : 0;
                const aAnim =
                  activeAnim && sameCoord(activeAnim.to, aCoord) ? 3.5 : 0;
                const bAnim =
                  activeAnim && sameCoord(activeAnim.to, bCoord) ? 3.5 : 0;
                return (
                  (a.viewZ + aSel + aAnim) - (b.viewZ + bSel + bAnim) ||
                  a.level - b.level ||
                  a.x - b.x
                );
              })
              .map((slot) => {
                const { level } = slot;
                const coord: PylosCoord = { level, r: slot.r, c: slot.c };
                const occupant = pylosState.levels[level][slot.r][slot.c]!;
                const isSelected = sameCoord(selectedRaiseFrom, coord);
                const isHovered = sameCoord(hoveredCoord, coord);
                const canRecover = isRecoverable(coord);
                const canRaise = occupant === currentPlayerId && isRaisable(coord);
                const isRaisableHint = canRaise && !selectedRaiseFrom && !activeAnim;
                const isBonus = isTriggeredCell(coord);
                const isLast = sameCoord(pylosState.lastMove?.to, coord);
                const isWinningApex =
                  level === 3 &&
                  pylosState.winner &&
                  pylosState.winReason === 'apex';

                const isAnimatingThisTo =
                  !!activeAnim && sameCoord(activeAnim.to, coord);

                let drawX = slot.x;
                let drawY = slot.y;
                let drawRadius = slot.radius;
                let animProgress = 1;

                if (isAnimatingThisTo && activeAnim) {
                  const linear = Math.min(1, Math.max(0, Number.isFinite(activeAnim.progress) ? activeAnim.progress : 0));
                  animProgress = linear;
                  if (activeAnim.kind === 'place') {
                    const eased = 1 - Math.pow(1 - linear, 3);
                    const dropDist = activeAnim.isWinningApex
                      ? 175 * slot.scale
                      : 112 * slot.scale;
                    drawY = slot.y - dropDist * (1 - eased);
                  } else if (activeAnim.kind === 'raise' && activeAnim.from) {
                    const fromPt = getPyramid3DPoint(
                      activeAnim.from.level,
                      activeAnim.from.r,
                      activeAnim.from.c
                    );
                    const easeInOut =
                      linear < 0.5
                        ? 4 * linear * linear * linear
                        : 1 - Math.pow(-2 * linear + 2, 3) / 2;
                    const startY = fromPt.y - 16 * fromPt.scale;
                    const arcLift =
                      66 * slot.scale * Math.sin(Math.PI * Math.pow(linear, 0.85));
                    drawX = fromPt.x + (slot.x - fromPt.x) * easeInOut;
                    drawY = startY + (slot.y - startY) * easeInOut - arcLift;
                    drawRadius = fromPt.radius + (slot.radius - fromPt.radius) * easeInOut;
                  }
                } else if (isSelected) {
                  const safeLift = Number.isFinite(selectLiftProgress) ? Math.min(1, Math.max(0, selectLiftProgress)) : 0;
                  drawY = slot.y - 24 * slot.scale * safeLift;
                }

                const safeDrawX = Number.isFinite(drawX) ? drawX : slot.x;
                const safeDrawY = Number.isFinite(drawY) ? drawY : slot.y;
                const safeDrawRadius = Number.isFinite(drawRadius) ? drawRadius : slot.radius;
                drawX = safeDrawX;
                drawY = safeDrawY;
                drawRadius = safeDrawRadius;

                const isSettled = !isAnimatingThisTo && (!isSelected || selectLiftProgress < 0.08);
                const isSeatedInSocket = level === 0 && isSettled;
                const safeShadowOpacity = isAnimatingThisTo
                  ? Math.pow(Math.max(0, animProgress), 1.8)
                  : isSelected
                    ? 1 - 0.45 * (Number.isFinite(selectLiftProgress) ? Math.min(1, Math.max(0, selectLiftProgress)) : 0)
                    : 1;
                const shadowOpacity = Number.isFinite(safeShadowOpacity) ? Math.min(1, Math.max(0, safeShadowOpacity)) : 1;

                const rxRing = SOCKET_RING_RX * slot.scale;
                const ryRing = socketRy * slot.scale;
                const rxBowl = SOCKET_BOWL_RX * slot.scale;
                const ryBowl = socketInnerRy * slot.scale;
                const arcCos = Math.cos((24 * Math.PI) / 180);
                const arcSin = Math.sin((24 * Math.PI) / 180);

                return (
                  <g
                    key={`sphere-${level}-${slot.r}-${slot.c}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlotTap(coord);
                    }}
                    onPointerEnter={(e) => {
                      if (
                        e.pointerType === 'mouse' &&
                        !dragStateRef.current.active &&
                        renderSlotHoverTarget(coord)
                      ) {
                        setHoveredCoord(coord);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                        setHoveredCoord(null);
                      }
                    }}
                    className={renderSlotHoverTarget(coord) && !isDragging3D ? 'cursor-pointer' : ''}
                  >
                    {/* Slow-motion apex vertical guide */}
                    {isWinningApex && isAnimatingThisTo && animProgress < 0.96 && (
                      <line
                        x1={slot.x}
                        y1={slot.y}
                        x2={drawX}
                        y2={drawY}
                        stroke="#fde047"
                        strokeWidth={2.2}
                        strokeDasharray="5 4"
                        strokeOpacity={0.75}
                      />
                    )}

                    {/* Congruent upper-tier directional saddle shadow toward bottom-right */}
                    {level > 0 && (
                      <g
                        transform={`translate(${slot.x + slot.radius * 0.24}, ${slot.y + slot.radius * 0.54}) rotate(26)`}
                        opacity={shadowOpacity}
                        className="pointer-events-none"
                      >
                        <ellipse
                          cx={0}
                          cy={0}
                          rx={slot.radius * 0.78}
                          ry={slot.radius * 0.34}
                          fill="url(#pylos-saddle-ao)"
                          filter="url(#pylos3d-saddle-soft)"
                        />
                      </g>
                    )}

                    {/* Intermittent Glow Aura for Spheres That Can Be Picked Up and Moved */}
                    {isRaisableHint && (
                      <g className="pointer-events-none">
                        <circle
                          cx={drawX}
                          cy={drawY}
                          r={drawRadius + 2.6 * slot.scale}
                          fill="none"
                          stroke="#fde047"
                          strokeWidth={4.8 * slot.scale}
                          filter="url(#pylos3d-raisable-glow)"
                        >
                          <animate
                            attributeName="opacity"
                            values="0.18;0.95;0.18"
                            dur="1.4s"
                            repeatCount="indefinite"
                          />
                        </circle>
                        <circle
                          cx={drawX}
                          cy={drawY}
                          r={drawRadius + 2.2 * slot.scale}
                          fill="none"
                          stroke="#fef08a"
                          strokeWidth={1.6 * slot.scale}
                        >
                          <animate
                            attributeName="opacity"
                            values="0.15;0.85;0.15"
                            dur="1.4s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      </g>
                    )}

                    {/* Selection / Recoverable / Winning Halo Behind/Around Sphere */}
                    {(isSelected || canRecover || isBonus || isWinningApex) && (
                      <circle
                        cx={drawX}
                        cy={drawY}
                        r={drawRadius + 4.2 * slot.scale}
                        fill="none"
                        stroke={
                          isWinningApex
                            ? '#34d399'
                            : isSelected
                              ? '#facc15'
                              : canRecover
                                ? isHovered
                                  ? '#34d399'
                                  : '#4ade80'
                                : '#fbbf24'
                        }
                        strokeWidth={isSelected || isWinningApex ? 3.2 : 2.2}
                      />
                    )}

                    {/* Photorealistic 3D Turned Wooden Sphere (Clipped to concave bowl when seated at Level 0) */}
                    <g clipPath={isSeatedInSocket ? `url(#pylos3d-seat-${slot.r}-${slot.c})` : undefined}>
                      <g
                        transform={`translate(${drawX}, ${drawY}) scale(${drawRadius})`}
                        clipPath="url(#pylos3d-unit-clip)"
                      >
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos3d-light)' : 'url(#pylos3d-dark)'}
                        />
                        {/* Concentric lathe-turned wood / subtle neon sheen contour rings */}
                        <g
                          fill="none"
                          stroke={
                            isNeon
                              ? (occupant === 1 ? '#bfdbfe' : '#fecaca')
                              : (occupant === 1 ? '#876330' : '#734b38')
                          }
                          opacity={isNeon ? 0.08 : (occupant === 1 ? 0.16 : 0.12)}
                        >
                          <ellipse cx={-0.14} cy={-0.22} rx={0.26} ry={0.17} transform="rotate(-14 -0.14 -0.22)" strokeWidth={0.025} />
                          <ellipse cx={-0.11} cy={-0.17} rx={0.46} ry={0.30} transform="rotate(-14 -0.11 -0.17)" strokeWidth={0.022} />
                          <ellipse cx={-0.07} cy={-0.11} rx={0.68} ry={0.45} transform="rotate(-14 -0.07 -0.11)" strokeWidth={0.024} />
                          <ellipse cx={-0.03} cy={-0.03} rx={0.90} ry={0.60} transform="rotate(-14 -0.03 -0.03)" strokeWidth={0.024} />
                          <ellipse cx={0.03} cy={0.12} rx={1.12} ry={0.75} transform="rotate(-14 0.03 0.12)" strokeWidth={0.022} />
                        </g>
                        {/* Warm underside bounce rim light */}
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos3d-bounce-light)' : 'url(#pylos3d-bounce-dark)'}
                        />
                        {/* Soft studio specular highlight */}
                        <circle
                          cx={0}
                          cy={0}
                          r={1}
                          fill={occupant === 1 ? 'url(#pylos3d-spec-light)' : 'url(#pylos3d-spec-dark)'}
                        />
                        {/* Crisp inner studio lamp gleam */}
                        <ellipse
                          cx={-0.31}
                          cy={-0.35}
                          rx={0.13}
                          ry={0.09}
                          transform="rotate(-28 -0.31 -0.35)"
                          fill="#fffcf6"
                          opacity={occupant === 1 ? 0.44 : 0.56}
                        />
                      </g>

                      {/* Natural Edge Separation / Interactive Outline */}
                      <circle
                        cx={drawX}
                        cy={drawY}
                        r={drawRadius}
                        fill="none"
                        stroke={
                          isSelected
                            ? '#fef08a'
                            : canRecover
                              ? '#86efac'
                              : isRaisableHint
                                ? '#fde047'
                                : isLast && !isAnimatingThisTo
                                  ? '#38bdf8'
                                  : isNeon
                                    ? (occupant === 1 ? NEON_BLUE_PALETTE.rimStroke : NEON_RED_PALETTE.rimStroke)
                                    : occupant === 1
                                      ? LIGHT_PALETTE.rimStroke
                                      : DARK_PALETTE.rimStroke
                        }
                        strokeOpacity={
                          isSelected || canRecover || (isLast && !isAnimatingThisTo)
                            ? 1
                            : isRaisableHint
                              ? 0.9
                              : isNeon
                                ? 0.48
                                : 0.35
                        }
                        strokeWidth={
                          isSelected || canRecover || (isLast && !isAnimatingThisTo)
                            ? 2
                            : isRaisableHint
                              ? 2.1
                              : 0.55
                        }
                        className="pointer-events-none"
                      >
                        {isRaisableHint && (
                          <animate
                            attributeName="stroke-opacity"
                            values="0.22;1;0.22"
                            dur="1.4s"
                            repeatCount="indefinite"
                          />
                        )}
                      </circle>
                    </g>

                    {/* Front Concave Socket Lip Wrapping Over Seated Sphere Base */}
                    {isSeatedInSocket && (
                      <g className="pointer-events-none">
                        <path
                          d={`M ${(slot.x + rxBowl * arcCos).toFixed(1)} ${(slot.baseY + ryBowl * arcSin).toFixed(1)} A ${rxBowl.toFixed(1)} ${ryBowl.toFixed(1)} 0 0 1 ${(slot.x - rxBowl * arcCos).toFixed(1)} ${(slot.baseY + ryBowl * arcSin).toFixed(1)}`}
                          fill="none"
                          stroke={isNeon ? '#060b16' : '#120502'}
                          strokeOpacity={0.72}
                          strokeWidth={1.1 * slot.scale}
                          strokeLinecap="round"
                        />
                        <path
                          d={`M ${(slot.x + rxRing * arcCos).toFixed(1)} ${(slot.baseY + ryRing * arcSin).toFixed(1)} A ${rxRing.toFixed(1)} ${ryRing.toFixed(1)} 0 0 1 ${(slot.x - rxRing * arcCos).toFixed(1)} ${(slot.baseY + ryRing * arcSin).toFixed(1)}`}
                          fill="none"
                          stroke={
                            isBonus
                              ? '#34d399'
                              : isNeon
                                ? 'url(#pylos-neon-inlay-ring)'
                                : 'url(#pylos-inlay-ring)'
                          }
                          strokeWidth={2.0 * slot.scale}
                          strokeLinecap="round"
                        />
                      </g>
                    )}

                    {/* Subtle Up-Arrow Affordance on Hover for Raisable Spheres */}
                    {canRaise && !selectedRaiseFrom && isHovered && (
                      <text
                        x={drawX}
                        y={drawY + 5 * slot.scale}
                        textAnchor="middle"
                        className="fill-amber-200 font-black text-[18px] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                      >
                        ▲
                      </text>
                    )}
                  </g>
                );
              })}
          </g>

          {/* Interactive Empty Upper-Tier Pockets & Hover Ghost Spheres */}
          <g>
            {allSlots.map((slot) => {
              const { level } = slot;
              const coord: PylosCoord = { level, r: slot.r, c: slot.c };
              const occupant = pylosState.levels[level][slot.r][slot.c];
              if (occupant !== null) return null;

              const validPlace = isValidPlaceTarget(coord);
              const validRaiseDest = isValidRaiseTarget(coord);
              const isTargetUpper = level > 0 && (validPlace || validRaiseDest);
              const isHovered = sameCoord(hoveredCoord, coord);
              if (!isTargetUpper && !isHovered) return null;

              const ghostFill =
                currentPlayerId === 1 ? 'url(#pylos3d-light)' : 'url(#pylos3d-dark)';

              return (
                <g
                  key={`target-${level}-${slot.r}-${slot.c}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSlotTap(coord);
                  }}
                  onPointerEnter={(e) => {
                    if (
                      e.pointerType === 'mouse' &&
                      !dragStateRef.current.active &&
                      renderSlotHoverTarget(coord)
                    ) {
                      setHoveredCoord(coord);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse' && sameCoord(hoveredCoord, coord)) {
                      setHoveredCoord(null);
                    }
                  }}
                  className={renderSlotHoverTarget(coord) && !isDragging3D ? 'cursor-pointer' : ''}
                >
                  {isTargetUpper && (
                    <g>
                      <ellipse
                        cx={slot.x}
                        cy={slot.y + 8 * slot.scale}
                        rx={slot.radius * 0.62}
                        ry={slot.radius * 0.62 * boardPitch}
                        fill={
                          validRaiseDest
                            ? 'rgba(52, 211, 153, 0.24)'
                            : isHovered
                              ? 'rgba(250, 204, 21, 0.32)'
                              : 'rgba(250, 204, 21, 0.14)'
                        }
                        stroke={validRaiseDest ? '#34d399' : '#fde047'}
                        strokeWidth={isHovered ? 2.4 : 1.6}
                        strokeDasharray={validRaiseDest ? undefined : '4 3'}
                      />
                      <circle
                        cx={slot.x}
                        cy={slot.y}
                        r={slot.radius * 0.24}
                        fill={validRaiseDest ? 'rgba(52, 211, 153, 0.62)' : 'rgba(253, 224, 71, 0.45)'}
                      />
                    </g>
                  )}

                  {isHovered && (validPlace || validRaiseDest) && (
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r={slot.radius}
                      fill={ghostFill}
                      opacity={0.55}
                      stroke={validRaiseDest ? '#34d399' : '#fde047'}
                      strokeWidth={1.8}
                    />
                  )}
                </g>
              );
            })}
          </g>
        </svg>
        )}
      </div>

      {/* BOTTOM: QUARTO-STYLE CARVED WOODEN / NEON RESERVE TRAYS */}
      {!pylosState.winner && (
        <div className="w-full shrink-0">
          <div
            className={`rounded-2xl p-2 border shadow-2xl ${
              isNeon
                ? 'bg-gradient-to-b from-slate-900/95 to-slate-950 border-yellow-200/40'
                : 'bg-gradient-to-b from-stone-900/95 to-stone-950 border-amber-500/35'
            }`}
          >
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-xl px-2 py-1 border flex flex-col items-center ${
                  isNeon ? 'bg-slate-900/80 border-blue-400/30' : 'bg-stone-900/75 border-amber-400/20'
                }`}
              >
                <span className={`text-[9px] font-black uppercase tracking-wider mb-0.5 ${isNeon ? 'text-blue-200/90' : 'text-amber-200/80'}`}>
                  {isNeon
                    ? language === 'it'
                      ? 'Riserva Blu'
                      : 'Blue Reserve'
                    : language === 'it'
                      ? 'Riserva Chiare'
                      : 'Light Reserve'}{' '}
                  ({pylosState.reserve[1]}/15)
                </span>
                {renderReserveSpheres(1, pylosState.reserve[1])}
              </div>
              <div
                className={`rounded-xl px-2 py-1 border flex flex-col items-center ${
                  isNeon ? 'bg-slate-900/80 border-red-400/30' : 'bg-stone-900/75 border-amber-700/35'
                }`}
              >
                <span className={`text-[9px] font-black uppercase tracking-wider mb-0.5 ${isNeon ? 'text-red-200/90' : 'text-stone-300/85'}`}>
                  {isNeon
                    ? language === 'it'
                      ? 'Riserva Rosse'
                      : 'Red Reserve'
                    : language === 'it'
                      ? 'Riserva Scure'
                      : 'Dark Reserve'}{' '}
                  ({pylosState.reserve[2]}/15)
                </span>
                {renderReserveSpheres(2, pylosState.reserve[2])}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEWPORT OVERLAY: Smooth 3D Sphere Recovery Flight from Board into Reserve Tray */}
      {recoverAnims.length > 0 && (
        <svg
          className="fixed inset-0 w-full h-full pointer-events-none z-[90] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <PylosSphereSharedDefs prefix="pylos-fly" boardStyle={boardStyle} />
            <clipPath id="pylos-fly-unit-clip">
              <circle cx={0} cy={0} r={1} />
            </clipPath>
          </defs>
          {recoverAnims.map((anim) => {
            const t = Math.min(1, Math.max(0, anim.progress));
            // Quintic smoothstep for fluid takeoff, mid-air arc, and soft tray touchdown
            const u = t * t * t * (t * (t * 6 - 15) + 10);
            const inv = 1 - u;

            const p0x = anim.startX;
            const p0y = anim.startY;
            const p1x = anim.startX + (anim.endX - anim.startX) * 0.08;
            const p1y = anim.startY - 76;
            const p2x = anim.startX + (anim.endX - anim.startX) * 0.72;
            const p2y = Math.min(anim.startY, anim.endY) - 22;
            const p3x = anim.endX;
            const p3y = anim.endY;

            const curX =
              inv * inv * inv * p0x +
              3 * inv * inv * u * p1x +
              3 * inv * u * u * p2x +
              u * u * u * p3x;
            const curY =
              inv * inv * inv * p0y +
              3 * inv * inv * u * p1y +
              3 * inv * u * u * p2y +
              u * u * u * p3y;

            // Gentle pop up on lift followed by smooth shrink down to the tray socket radius
            const baseRadius =
              anim.startRadius + (anim.endRadius - anim.startRadius) * Math.pow(u, 0.88);
            const liftPop = 1 + 0.09 * Math.sin(Math.PI * Math.min(1, u / 0.42)) * (1 - u);
            const curRadius = Math.max(3, baseRadius * liftPop);

            const arcHeight = Math.sin(Math.PI * u);
            const shadowDx = 6 + 10 * arcHeight;
            const shadowDy = 10 + 24 * arcHeight;

            return (
              <g key={`fly-${anim.id}`} className="pointer-events-none">
                {/* Floating drop shadow */}
                <ellipse
                  cx={curX + shadowDx}
                  cy={curY + shadowDy}
                  rx={curRadius * 0.92}
                  ry={curRadius * 0.56}
                  fill="rgba(0, 0, 0, 0.36)"
                  opacity={Math.max(0.08, 0.72 * (1 - u * 0.55))}
                />

                {/* Soft arrival glow ring on tray socket */}
                {u > 0.72 && (
                  <circle
                    cx={anim.endX}
                    cy={anim.endY}
                    r={anim.endRadius * (1 + (1 - u) * 3.2)}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth={1.6}
                    opacity={Math.max(0, Math.min(0.85, (1 - u) * 3.5))}
                  />
                )}

                {/* Full 3D Shaded Sphere */}
                <g
                  transform={`translate(${curX}, ${curY}) scale(${curRadius})`}
                  clipPath="url(#pylos-fly-unit-clip)"
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={1}
                    fill={anim.playerId === 1 ? 'url(#pylos-fly-light)' : 'url(#pylos-fly-dark)'}
                  />
                  <g
                    fill="none"
                    stroke={
                      isNeon
                        ? anim.playerId === 1
                          ? '#bfdbfe'
                          : '#fecaca'
                        : anim.playerId === 1
                          ? '#876330'
                          : '#734b38'
                    }
                    opacity={isNeon ? 0.08 : anim.playerId === 1 ? 0.16 : 0.12}
                  >
                    <ellipse cx={-0.14} cy={-0.22} rx={0.26} ry={0.17} transform="rotate(-14 -0.14 -0.22)" strokeWidth={0.025} />
                    <ellipse cx={-0.11} cy={-0.17} rx={0.46} ry={0.30} transform="rotate(-14 -0.11 -0.17)" strokeWidth={0.022} />
                    <ellipse cx={-0.07} cy={-0.11} rx={0.68} ry={0.45} transform="rotate(-14 -0.07 -0.11)" strokeWidth={0.024} />
                  </g>
                  <circle
                    cx={0}
                    cy={0}
                    r={1}
                    fill={anim.playerId === 1 ? 'url(#pylos-fly-bounce-light)' : 'url(#pylos-fly-bounce-dark)'}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={1}
                    fill={anim.playerId === 1 ? 'url(#pylos-fly-spec-light)' : 'url(#pylos-fly-spec-dark)'}
                  />
                  <ellipse
                    cx={-0.31}
                    cy={-0.35}
                    rx={0.13}
                    ry={0.09}
                    transform="rotate(-28 -0.31 -0.35)"
                    fill="#fffcf6"
                    opacity={anim.playerId === 1 ? 0.44 : 0.56}
                  />
                </g>

                {/* Crisp Sphere Rim + Subtle Lift Highlight */}
                <circle
                  cx={curX}
                  cy={curY}
                  r={curRadius}
                  fill="none"
                  stroke={u < 0.35 ? '#86efac' : isNeon ? (anim.playerId === 1 ? '#93c5fd' : '#fca5a5') : '#fef08a'}
                  strokeOpacity={u < 0.35 ? 0.9 * (1 - u / 0.35) + 0.35 : 0.45}
                  strokeWidth={u < 0.35 ? 1.8 : 0.8}
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};

export default PylosBoard;
