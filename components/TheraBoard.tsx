import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Language, PlayerId } from '../types';
import {
  THERA_BOARD_SIZE,
  TheraCoord,
  TheraState,
  TheraWorker,
  getPlayerWorkers,
  getValidTheraBuildsForWorker,
  getValidTheraMovesForWorker,
  getValidTheraSetupCells,
  getWorkerAt,
  sameTheraCoord,
} from '../utils/theraLogic';

export type TheraBoardStyle = 'classic' | 'neon';
export type TheraViewMode = '3d' | '2d';

interface TheraBoardProps {
  theraState: TheraState;
  currentPlayerId: PlayerId;
  onSetupPlace: (coord: TheraCoord) => void;
  onMoveWorker: (workerId: string, to: TheraCoord) => void;
  onBuildAt: (coord: TheraCoord) => void;
  onCancelMove?: () => void;
  canCancelMove?: boolean;
  isUserTurn: boolean;
  isAIThinking: boolean;
  player1Name: string;
  player2Name: string;
  language: Language;
  boardStyle?: TheraBoardStyle;
  viewMode?: TheraViewMode;
  onChangeViewMode?: (mode: TheraViewMode) => void;
}

const THERA_TEXT: Record<
  Language,
  {
    placeWorkers: (n: number) => string;
    selectWorker: string;
    chooseMove: string;
    chooseBuild: string;
    cancelMove: string;
    aiThinking: (name: string) => string;
    winSummit: string;
    winTrapped: string;
    switchTo3D: string;
    switchTo2D: string;
    lvPrefix: string;
    domeLabel: string;
  }
> = {
  it: {
    placeWorkers: (n) => `Posiziona i tuoi 2 costruttori (${n}/2)`,
    selectWorker: 'Seleziona un tuo costruttore da muovere',
    chooseMove: 'Scegli una casella adiacente (max +1 livello)',
    chooseBuild: 'Costruisci un piano o una cupola blu adiacente',
    cancelMove: 'Annulla',
    aiThinking: (name) => `🤖 ${name} sta studiando la mossa...`,
    winSummit: '🏆 VETTA DI LIVELLO 3 RAGGIUNTA!',
    winTrapped: '🏆 AVVERSARIO BLOCCATO!',
    switchTo3D: 'Passa alla vista 3D',
    switchTo2D: 'Passa alla vista 2D',
    lvPrefix: 'Lv.',
    domeLabel: 'Cupole',
  },
  en: {
    placeWorkers: (n) => `Place your 2 builders (${n}/2)`,
    selectWorker: 'Select one of your builders to move',
    chooseMove: 'Choose an adjacent space (climb max +1 level)',
    chooseBuild: 'Build a tower level or blue dome nearby',
    cancelMove: 'Undo Move',
    aiThinking: (name) => `🤖 ${name} is thinking...`,
    winSummit: '🏆 LEVEL 3 SUMMIT REACHED!',
    winTrapped: '🏆 OPPONENT TRAPPED!',
    switchTo3D: 'Switch to 3D view',
    switchTo2D: 'Switch to 2D view',
    lvPrefix: 'Lv.',
    domeLabel: 'Domes',
  },
  fr: {
    placeWorkers: (n) => `Placez vos 2 bâtisseurs (${n}/2)`,
    selectWorker: 'Sélectionnez un bâtisseur à déplacer',
    chooseMove: 'Choisissez une case adjacente (max +1 niveau)',
    chooseBuild: 'Construisez un étage ou un dôme bleu adjacent',
    cancelMove: 'Annuler',
    aiThinking: (name) => `🤖 ${name} réfléchit...`,
    winSummit: '🏆 SOMMET NIVEAU 3 ATTEINT !',
    winTrapped: '🏆 ADVERSAIRE BLOQUÉ !',
    switchTo3D: 'Passer en vue 3D',
    switchTo2D: 'Passer en vue 2D',
    lvPrefix: 'Niv.',
    domeLabel: 'Dômes',
  },
  de: {
    placeWorkers: (n) => `Platziere deine 2 Baumeister (${n}/2)`,
    selectWorker: 'Wähle einen Baumeister zum Ziehen',
    chooseMove: 'Wähle ein Nachbarfeld (max. +1 Ebene)',
    chooseBuild: 'Baue eine Ebene oder blaue Kuppel nebenan',
    cancelMove: 'Zurück',
    aiThinking: (name) => `🤖 ${name} überlegt...`,
    winSummit: '🏆 EBENE 3 ERREICHT!',
    winTrapped: '🏆 GEGNER BLOCKIERT!',
    switchTo3D: 'Zur 3D-Ansicht wechseln',
    switchTo2D: 'Zur 2D-Ansicht wechseln',
    lvPrefix: 'Eb.',
    domeLabel: 'Kuppeln',
  },
  es: {
    placeWorkers: (n) => `Coloca tus 2 constructores (${n}/2)`,
    selectWorker: 'Selecciona un constructor para mover',
    chooseMove: 'Elige una casilla adyacente (máx. +1 nivel)',
    chooseBuild: 'Construye un nivel o una cúpula azul adyacente',
    cancelMove: 'Deshacer',
    aiThinking: (name) => `🤖 ${name} está pensando...`,
    winSummit: '🏆 ¡CIMA DE NIVEL 3 ALCANZADA!',
    winTrapped: '🏆 ¡RIVAL ATRAPADO!',
    switchTo3D: 'Cambiar a vista 3D',
    switchTo2D: 'Cambiar a vista 2D',
    lvPrefix: 'Nv.',
    domeLabel: 'Cúpulas',
  },
};

export const TheraBoard: React.FC<TheraBoardProps> = ({
  theraState,
  currentPlayerId,
  onSetupPlace,
  onMoveWorker,
  onBuildAt,
  onCancelMove,
  canCancelMove = false,
  isUserTurn,
  isAIThinking,
  player1Name,
  player2Name,
  language,
  boardStyle = 'classic',
  viewMode,
  onChangeViewMode,
}) => {
  const txt = THERA_TEXT[language] || THERA_TEXT.en;
  const isNeon = boardStyle === 'neon';

  const [internalViewMode, setInternalViewMode] = useState<TheraViewMode>(() => {
    try {
      const saved = localStorage.getItem('wallgo_thera_view_mode');
      return saved === '2d' ? '2d' : '3d';
    } catch {
      return '3d';
    }
  });
  const activeViewMode: TheraViewMode = viewMode ?? internalViewMode;
  const is2D = activeViewMode === '2d';

  const [boardYaw, setBoardYaw] = useState<number>(-0.26);
  const [boardPitch, setBoardPitch] = useState<number>(0.64);
  const [isDragging3D, setIsDragging3D] = useState<boolean>(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<TheraCoord | null>(null);

  // Smooth articulated human-like move, build (hammering), and setup drop-in animations
  const [moveAnim, setMoveAnim] = useState<{
    workerId: string;
    from: TheraCoord;
    to: TheraCoord;
    fromLevel: number;
    toLevel: number;
    linear: number;
    progress: number;
  } | null>(null);

  const [buildAnim, setBuildAnim] = useState<{
    workerId?: string;
    coord: TheraCoord;
    level: number;
    linear: number;
    progress: number;
  } | null>(null);

  const [setupAnim, setSetupAnim] = useState<{
    workerId: string;
    progress: number;
  } | null>(null);

  // Remember each builder's facing direction (+1 right, -1 left) so they turn naturally toward movement/building
  const workerFacingRef = useRef<Record<string, 1 | -1>>({});

  const lastAnimMoveRef = useRef<TheraState['lastMove']>(theraState.lastMove);
  const hasMountedRef = useRef<boolean>(false);

  const dragStateRef = useRef({
    active: false,
    pointerId: null as number | null,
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

  const canActSetup =
    isUserTurn && !isAIThinking && !theraState.winner && theraState.phase === 'setup';
  const canActMove =
    isUserTurn && !isAIThinking && !theraState.winner && theraState.phase === 'move';
  const canActBuild =
    isUserTurn && !isAIThinking && !theraState.winner && theraState.phase === 'build';

  // Auto-clear or auto-select sole mobile worker on turn/phase change
  useEffect(() => {
    setHoveredCell(null);
    if (theraState.phase === 'build' && theraState.activeWorkerId) {
      setSelectedWorkerId(theraState.activeWorkerId);
      return;
    }
    if (canActMove) {
      const myWorkers = getPlayerWorkers(theraState.workers, currentPlayerId);
      const mobile = myWorkers.filter(
        (w) => getValidTheraMovesForWorker(theraState, w.id).length > 0
      );
      if (mobile.length === 1) {
        setSelectedWorkerId(mobile[0].id);
        return;
      }
    }
    setSelectedWorkerId(null);
  }, [
    currentPlayerId,
    theraState.phase,
    theraState.activeWorkerId,
    theraState.setupPlacedCount,
    canActMove,
  ]);

  // Drive human-like walking/climbing, hammering build strikes, and setup entrance animations
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastAnimMoveRef.current = theraState.lastMove;
      return;
    }
    const move = theraState.lastMove;
    if (!move || move === lastAnimMoveRef.current) return;
    lastAnimMoveRef.current = move;

    if (move.type === 'setup' && move.workerId) {
      const durationMs = 340;
      const startTime = performance.now();
      let rafId = 0;
      const tick = (now: number) => {
        const linear = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        if (linear < 1) {
          setSetupAnim({ workerId: move.workerId!, progress: linear });
          rafId = requestAnimationFrame(tick);
        } else {
          setSetupAnim(null);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }

    if (move.type === 'move' && move.workerId && move.from && move.to) {
      const fromLvl = theraState.levels[move.from.r]?.[move.from.c] ?? 0;
      const toLvl = theraState.levels[move.to.r]?.[move.to.c] ?? 0;
      const durationMs = toLvl !== fromLvl ? 540 : 480;
      const startTime = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        const linear = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        const eased =
          linear < 0.5
            ? 2 * linear * linear
            : 1 - Math.pow(-2 * linear + 2, 2) / 2;
        if (linear < 1) {
          setMoveAnim({
            workerId: move.workerId!,
            from: move.from!,
            to: move.to!,
            fromLevel: fromLvl,
            toLevel: toLvl,
            linear,
            progress: eased,
          });
          rafId = requestAnimationFrame(tick);
        } else {
          setMoveAnim(null);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }

    if (move.type === 'build' && move.buildAt && move.builtLevel) {
      const durationMs = 520;
      const startTime = performance.now();
      let rafId = 0;
      const tick = (now: number) => {
        const linear = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        // Tower rises smoothly in sync with the 2 hammer blows
        const eased = 1 - Math.pow(1 - linear, 2.6);
        if (linear < 1) {
          setBuildAnim({
            workerId: move.workerId,
            coord: move.buildAt!,
            level: move.builtLevel!,
            linear,
            progress: eased,
          });
          rafId = requestAnimationFrame(tick);
        } else {
          setBuildAnim(null);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }
  }, [theraState.lastMove, theraState.levels]);

  const handleToggleViewMode = () => {
    const next: TheraViewMode = is2D ? '3d' : '2d';
    dragCleanupRef.current?.();
    dragCleanupRef.current = null;
    dragStateRef.current.active = false;
    dragStateRef.current.wasDragged = false;
    setIsDragging3D(false);
    setHoveredCell(null);
    if (onChangeViewMode) {
      onChangeViewMode(next);
    } else {
      setInternalViewMode(next);
      try {
        localStorage.setItem('wallgo_thera_view_mode', next);
      } catch {}
    }
  };

  const validSetupCells = useMemo(
    () => (canActSetup ? getValidTheraSetupCells(theraState) : []),
    [canActSetup, theraState]
  );

  const validMoveTargets = useMemo(
    () =>
      canActMove && selectedWorkerId
        ? getValidTheraMovesForWorker(theraState, selectedWorkerId)
        : [],
    [canActMove, selectedWorkerId, theraState]
  );

  const validBuildTargets = useMemo(
    () =>
      canActBuild && theraState.activeWorkerId
        ? getValidTheraBuildsForWorker(theraState, theraState.activeWorkerId)
        : [],
    [canActBuild, theraState]
  );

  const isMoveTarget = (r: number, c: number) =>
    validMoveTargets.some((m) => m.r === r && m.c === c);
  const isBuildTarget = (r: number, c: number) =>
    validBuildTargets.some((b) => b.r === r && b.c === c);
  const isSetupTarget = (r: number, c: number) =>
    validSetupCells.some((s) => s.r === r && s.c === c);

  const handleCellTap = (r: number, c: number) => {
    if (dragStateRef.current.wasDragged) return;

    if (canActSetup) {
      if (isSetupTarget(r, c)) {
        onSetupPlace({ r, c });
      }
      return;
    }

    if (canActBuild) {
      if (isBuildTarget(r, c)) {
        onBuildAt({ r, c });
      }
      return;
    }

    if (!canActMove) return;

    const tappedWorker = getWorkerAt(theraState.workers, r, c);
    if (tappedWorker && tappedWorker.playerId === currentPlayerId) {
      const moves = getValidTheraMovesForWorker(theraState, tappedWorker.id);
      if (moves.length > 0) {
        setSelectedWorkerId((prev) => (prev === tappedWorker.id ? null : tappedWorker.id));
      }
      return;
    }

    if (selectedWorkerId && isMoveTarget(r, c)) {
      onMoveWorker(selectedWorkerId, { r, c });
      return;
    }

    setSelectedWorkerId(null);
  };

  // Player highest worker elevation for HUD display
  const playerMaxLevel = useMemo(() => {
    const res: Record<number, number> = { 1: 0, 2: 0 };
    for (const w of theraState.workers) {
      const h = theraState.levels[w.r]?.[w.c] ?? 0;
      if (h > (res[w.playerId] ?? 0)) res[w.playerId] = h;
    }
    return res;
  }, [theraState.workers, theraState.levels]);

  const myPlacedSetupCount = getPlayerWorkers(theraState.workers, currentPlayerId).length;
  const activeTurnName = currentPlayerId === 1 ? player1Name : player2Name;

  // ============================================================================
  // 3D ORBITAL GEOMETRY PROJECTION (5x5 Aegean Island Plinth + Stacked Towers)
  // ============================================================================
  const SVG_WIDTH = 460;
  const TARGET_BOARD_WIDTH = 446;

  const geometry3D = useMemo(() => {
    const B = 2.76; // Outer island plinth half-extent in grid units (5 cells = -2.5..+2.5)
    const R = 0.28;
    const arcSteps = 6;
    const cosA = Math.cos(boardYaw);
    const sinA = Math.sin(boardYaw);
    const perspK = 0.058;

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
    // Extra headroom so 3-tier towers + ribbed domes with finials + workers on back row never clip
    const topPad = Math.round(98 + (1 - boardPitch) * 68);
    const bottomPad = 28;
    const verticalTiltCos = Math.sqrt(Math.max(0.25, 1 - boardPitch * boardPitch));

    const projectPoint = (dc: number, dr: number, zUnits: number = 0) => {
      const p = projectRaw(dc, dr);
      const x = SVG_WIDTH * 0.5 + (p.rx - rawCenterX) * autoStep;
      const baseY = topPad + (p.ry - minRy) * autoStep;
      const riseY = zUnits * autoStep * p.perspScale * verticalTiltCos;
      return {
        x,
        y: baseY - riseY,
        baseY,
        depth: p.depth,
        perspScale: p.perspScale,
      };
    };

    const perimeterPts = rawPerimeter.map((p) => ({
      x: SVG_WIDTH * 0.5 + (p.rx - rawCenterX) * autoStep,
      y: topPad + (p.ry - minRy) * autoStep,
      depth: p.depth,
      scale: p.perspScale * (autoStep / 48),
    }));

    const topSlabPath =
      perimeterPts
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' ') + ' Z';

    const baseThickness = 17 * (0.72 + 0.28 * (1 - boardPitch));
    const sideWalls = perimeterPts.map((curr, i) => {
      const next = perimeterPts[(i + 1) % perimeterPts.length];
      const currBotY = curr.y + baseThickness * curr.scale;
      const nextBotY = next.y + baseThickness * next.scale;
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      const isLeftLit = midX <= SVG_WIDTH * 0.5;
      return {
        key: i,
        midY,
        isLeftLit,
        path: `M ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} L ${next.x.toFixed(1)} ${next.y.toFixed(1)} L ${next.x.toFixed(1)} ${nextBotY.toFixed(1)} L ${curr.x.toFixed(1)} ${currBotY.toFixed(1)} Z`,
      };
    });
    sideWalls.sort((a, b) => a.midY - b.midY);

    // Precompute sorted cell coordinates back-to-front by depth
    const cells: { r: number; c: number; dc: number; dr: number; depth: number }[] = [];
    for (let r = 0; r < THERA_BOARD_SIZE; r++) {
      for (let c = 0; c < THERA_BOARD_SIZE; c++) {
        const dc = c - 2;
        const dr = r - 2;
        const center = projectRaw(dc, dr);
        cells.push({ r, c, dc, dr, depth: center.depth });
      }
    }
    cells.sort((a, b) => a.depth - b.depth);

    const svgHeight = Math.round(topPad + (maxRy - minRy) * autoStep + bottomPad);

    return {
      autoStep,
      verticalTiltCos,
      projectPoint,
      topSlabPath,
      sideWalls,
      cells,
      svgHeight,
    };
  }, [boardYaw, boardPitch]);

  // Helper to interpolate a point (u in [0,1] left->right, v in [0,1] top->bottom) on a 3D wall quad
  type FaceQuadPts = {
    t0: { x: number; y: number };
    t1: { x: number; y: number };
    b1: { x: number; y: number };
    b0: { x: number; y: number };
  };

  const interpFacePt = (f: FaceQuadPts, u: number, v: number) => {
    const tx = f.t0.x + (f.t1.x - f.t0.x) * u;
    const ty = f.t0.y + (f.t1.y - f.t0.y) * u;
    const bx = f.b0.x + (f.b1.x - f.b0.x) * u;
    const by = f.b0.y + (f.b1.y - f.b0.y) * u;
    return {
      x: tx + (bx - tx) * v,
      y: ty + (by - ty) * v,
    };
  };

  const faceRectPath = (f: FaceQuadPts, u1: number, v1: number, u2: number, v2: number) => {
    const p1 = interpFacePt(f, u1, v1);
    const p2 = interpFacePt(f, u2, v1);
    const p3 = interpFacePt(f, u2, v2);
    const p4 = interpFacePt(f, u1, v2);
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)} L ${p4.x.toFixed(1)} ${p4.y.toFixed(1)} Z`;
  };

  // Perspective-accurate semicircular arch opening on any 3D wall quad
  const faceArchPath = (
    f: FaceQuadPts,
    u1: number,
    u2: number,
    vTop: number,
    vBot: number,
    archRatio: number = 0.34
  ) => {
    const uMid = (u1 + u2) * 0.5;
    const halfW = (u2 - u1) * 0.5;
    const archH = Math.min((vBot - vTop) * archRatio, (vBot - vTop) * 0.55);
    const vSpring = vTop + archH;
    const pts: { x: number; y: number }[] = [interpFacePt(f, u1, vBot)];
    const steps = 6;
    for (let s = 0; s <= steps; s++) {
      const theta = Math.PI * (1 - s / steps);
      const u = uMid + halfW * Math.cos(theta);
      const v = vSpring - archH * Math.sin(theta);
      pts.push(interpFacePt(f, u, v));
    }
    pts.push(interpFacePt(f, u2, vBot));
    return (
      pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ') + ' Z'
    );
  };

  // Helper to build a 3D square prism (top face + visible front-facing vertical walls with exact quad corners)
  const buildPrism3D = (
    dc: number,
    dr: number,
    halfSize: number,
    zBottom: number,
    zTop: number
  ) => {
    const corners = [
      { dc: dc - halfSize, dr: dr - halfSize }, // 0: NW
      { dc: dc + halfSize, dr: dr - halfSize }, // 1: NE
      { dc: dc + halfSize, dr: dr + halfSize }, // 2: SE
      { dc: dc - halfSize, dr: dr + halfSize }, // 3: SW
    ];
    const edgeNormals = [
      { ndc: 0, ndr: -1 }, // 0->1 North
      { ndc: 1, ndr: 0 }, // 1->2 East
      { ndc: 0, ndr: 1 }, // 2->3 South
      { ndc: -1, ndr: 0 }, // 3->0 West
    ];

    const topPts = corners.map((pt) => geometry3D.projectPoint(pt.dc, pt.dr, zTop));
    const botPts = corners.map((pt) => geometry3D.projectPoint(pt.dc, pt.dr, zBottom));

    const topPath =
      topPts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ') + ' Z';

    const cosA = Math.cos(boardYaw);
    const sinA = Math.sin(boardYaw);
    const faces: {
      path: string;
      shade: 'light' | 'dark';
      avgDepth: number;
      quad: FaceQuadPts;
    }[] = [];

    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const { ndc, ndr } = edgeNormals[i];
      const normalDepth = ndc * cosA - ndr * sinA + (ndc * sinA + ndr * cosA);
      if (normalDepth > 0.015) {
        const normalCamX = ndc * cosA - ndr * sinA - (ndc * sinA + ndr * cosA);
        const shade: 'light' | 'dark' = normalCamX < 0 ? 'light' : 'dark';
        const edgeDepth = (botPts[i].depth + botPts[j].depth) * 0.5;
        faces.push({
          path: `M ${topPts[i].x.toFixed(1)} ${topPts[i].y.toFixed(1)} L ${topPts[j].x.toFixed(1)} ${topPts[j].y.toFixed(1)} L ${botPts[j].x.toFixed(1)} ${botPts[j].y.toFixed(1)} L ${botPts[i].x.toFixed(1)} ${botPts[i].y.toFixed(1)} Z`,
          shade,
          avgDepth: edgeDepth,
          quad: { t0: topPts[i], t1: topPts[j], b1: botPts[j], b0: botPts[i] },
        });
      }
    }
    faces.sort((a, b) => a.avgDepth - b.avgDepth);

    return { topPath, faces, topPts, botPts };
  };

  // Helper to build a 3D regular octagonal prism (used for Level 3 Thera Rotunda Pavilion)
  const buildOctagonPrism3D = (
    dc: number,
    dr: number,
    flatHalfSize: number,
    zBottom: number,
    zTop: number
  ) => {
    const rad = flatHalfSize / Math.cos(Math.PI / 8);
    const corners = Array.from({ length: 8 }, (_, i) => {
      const theta = (i + 0.5) * (Math.PI / 4);
      return {
        dc: dc + rad * Math.cos(theta),
        dr: dr + rad * Math.sin(theta),
      };
    });

    const topPts = corners.map((pt) => geometry3D.projectPoint(pt.dc, pt.dr, zTop));
    const botPts = corners.map((pt) => geometry3D.projectPoint(pt.dc, pt.dr, zBottom));

    const topPath =
      topPts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ') + ' Z';

    const cosA = Math.cos(boardYaw);
    const sinA = Math.sin(boardYaw);
    const faces: {
      path: string;
      shade: 'light' | 'mid' | 'dark';
      avgDepth: number;
      quad: FaceQuadPts;
    }[] = [];

    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const midTheta = (i + 1) * (Math.PI / 4);
      const ndc = Math.cos(midTheta);
      const ndr = Math.sin(midTheta);
      const normalDepth = ndc * cosA - ndr * sinA + (ndc * sinA + ndr * cosA);
      if (normalDepth > 0.04) {
        const normalCamX = ndc * cosA - ndr * sinA - (ndc * sinA + ndr * cosA);
        const shade: 'light' | 'mid' | 'dark' =
          normalCamX < -0.36 ? 'light' : normalCamX > 0.36 ? 'dark' : 'mid';
        const edgeDepth = (botPts[i].depth + botPts[j].depth) * 0.5;
        faces.push({
          path: `M ${topPts[i].x.toFixed(1)} ${topPts[i].y.toFixed(1)} L ${topPts[j].x.toFixed(1)} ${topPts[j].y.toFixed(1)} L ${botPts[j].x.toFixed(1)} ${botPts[j].y.toFixed(1)} L ${botPts[i].x.toFixed(1)} ${botPts[i].y.toFixed(1)} Z`,
          shade,
          avgDepth: edgeDepth,
          quad: { t0: topPts[i], t1: topPts[j], b1: botPts[j], b0: botPts[i] },
        });
      }
    }
    faces.sort((a, b) => a.avgDepth - b.avgDepth);

    return { topPath, faces, topPts, botPts };
  };

  // Helper to build a flat inset polygon path at height z
  const buildSquareCapPath = (dc: number, dr: number, halfSize: number, z: number) => {
    const pts = [
      geometry3D.projectPoint(dc - halfSize, dr - halfSize, z),
      geometry3D.projectPoint(dc + halfSize, dr - halfSize, z),
      geometry3D.projectPoint(dc + halfSize, dr + halfSize, z),
      geometry3D.projectPoint(dc - halfSize, dr + halfSize, z),
    ];
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  };

  const buildOctagonCapPath = (dc: number, dr: number, flatHalfSize: number, z: number) => {
    const rad = flatHalfSize / Math.cos(Math.PI / 8);
    const pts = Array.from({ length: 8 }, (_, i) => {
      const theta = (i + 0.5) * (Math.PI / 4);
      return geometry3D.projectPoint(dc + rad * Math.cos(theta), dr + rad * Math.sin(theta), z);
    });
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  };

  // Tier height constants in grid units
  const TIER_Z = [0, 0.46, 0.88, 1.26];
  const TIER_HALF = [0.46, 0.435, 0.375, 0.325];

  // Player tunic & accent palettes (distinct from white marble towers AND cobalt blue domes!)
  const p1Colors = isNeon
    ? {
        body: '#0ea5e9',
        bodyDark: '#0369a1',
        head: '#7dd3fc',
        trim: '#e0f2fe',
        sash: '#38bdf8',
        ring: '#7dd3fc',
        hair: '#1e293b',
        glow: 'rgba(56, 189, 248, 0.55)',
      }
    : {
        body: '#2563eb',
        bodyDark: '#1d4ed8',
        head: '#93c5fd',
        trim: '#dbeafe',
        sash: '#f59e0b',
        ring: '#60a5fa',
        hair: '#292524',
        glow: 'rgba(37, 99, 235, 0.58)',
      };

  const p2Colors = isNeon
    ? {
        body: '#f43f5e',
        bodyDark: '#9f1239',
        head: '#fda4af',
        trim: '#ffe4e6',
        sash: '#fb7185',
        ring: '#fda4af',
        hair: '#1e1b4b',
        glow: 'rgba(244, 63, 94, 0.55)',
      }
    : {
        body: '#dc2626',
        bodyDark: '#7f1d1d',
        head: '#fca5a5',
        trim: '#fef2f2',
        sash: '#f59e0b',
        ring: '#f87171',
        hair: '#292524',
        glow: 'rgba(220, 38, 38, 0.52)',
      };

  type BuilderPose = {
    frontLegAngle: number;
    backLegAngle: number;
    frontKneeBend: number;
    backKneeBend: number;
    bodyTilt: number;
    headTilt: number;
    backArmAngle: number;
    hammerArmAngle: number;
    bobPx: number;
    crouchPx: number;
    tunicSway: number;
    useCssIdle: boolean;
    isCheering: boolean;
  };

  const computeWalkPose = (linearT: number, fromLevel: number, toLevel: number): BuilderPose => {
    const env = Math.sin(linearT * Math.PI);
    // Case 1: Climbing UP a tower level (athletic crouch -> knee-drive climb -> landing settle)
    if (toLevel > fromLevel) {
      if (linearT < 0.2) {
        const p = linearT / 0.2;
        const c = Math.sin(p * Math.PI * 0.5);
        return {
          frontLegAngle: -16 * c,
          backLegAngle: 18 * c,
          frontKneeBend: 3.2 * c,
          backKneeBend: 2.6 * c,
          bodyTilt: 15 * c,
          headTilt: -8 * c,
          backArmAngle: 24 * c,
          hammerArmAngle: 18 * c,
          bobPx: 0,
          crouchPx: 3.4 * c,
          tunicSway: -1.2 * c,
          useCssIdle: false,
          isCheering: false,
        };
      }
      if (linearT <= 0.84) {
        const u = (linearT - 0.2) / 0.64;
        const s = Math.sin(u * Math.PI);
        const stride = Math.sin(u * Math.PI * 1.35);
        return {
          frontLegAngle: -42 * Math.max(0, stride) + 12 * (1 - s),
          backLegAngle: 34 * s,
          frontKneeBend: 4.5 * s,
          backKneeBend: 1.5 * s,
          bodyTilt: 14 * s,
          headTilt: -7 * s,
          backArmAngle: -32 * s,
          hammerArmAngle: -58 * s,
          bobPx: -2.2 * s,
          crouchPx: 0,
          tunicSway: -1.8 * s,
          useCssIdle: false,
          isCheering: false,
        };
      }
      const u = (linearT - 0.84) / 0.16;
      const settle = Math.sin(u * Math.PI);
      return {
        frontLegAngle: -8 * settle,
        backLegAngle: 8 * settle,
        frontKneeBend: 2.2 * settle,
        backKneeBend: 2.2 * settle,
        bodyTilt: 6 * settle,
        headTilt: -3 * settle,
        backArmAngle: 12 * settle,
        hammerArmAngle: 10 * settle,
        bobPx: 0,
        crouchPx: 2.4 * settle,
        tunicSway: 0.8 * settle,
        useCssIdle: false,
        isCheering: false,
      };
    }

    // Case 2: Jumping DOWN a level (nimble push-off -> open-arms mid-air balance -> soft knee landing)
    if (toLevel < fromLevel) {
      if (linearT < 0.78) {
        const u = linearT / 0.78;
        const air = Math.sin(u * Math.PI);
        return {
          frontLegAngle: -26 * air,
          backLegAngle: 28 * air,
          frontKneeBend: 3.4 * air,
          backKneeBend: 2.8 * air,
          bodyTilt: 7 * air,
          headTilt: 5 * air,
          backArmAngle: 52 * air,
          hammerArmAngle: -52 * air,
          bobPx: -1.5 * air,
          crouchPx: 0,
          tunicSway: -2.2 * air,
          useCssIdle: false,
          isCheering: false,
        };
      }
      const u = (linearT - 0.78) / 0.22;
      const land = Math.sin(u * Math.PI);
      return {
        frontLegAngle: -14 * land,
        backLegAngle: 14 * land,
        frontKneeBend: 3.8 * land,
        backKneeBend: 3.6 * land,
        bodyTilt: 11 * land,
        headTilt: -5 * land,
        backArmAngle: 22 * land,
        hammerArmAngle: 16 * land,
        bobPx: 0,
        crouchPx: 3.8 * land,
        tunicSway: 1.4 * land,
        useCssIdle: false,
        isCheering: false,
      };
    }

    // Case 3: Fluid human-like 2-step walking gait on same level
    const gaitPhase = linearT * Math.PI * 3.0;
    const stride = Math.sin(gaitPhase) * env;
    const stepBob = Math.abs(Math.sin(gaitPhase)) * env;
    return {
      frontLegAngle: stride * 34,
      backLegAngle: -stride * 34,
      frontKneeBend: Math.max(0, -stride) * 3.4 + 0.6 * env,
      backKneeBend: Math.max(0, stride) * 3.4 + 0.6 * env,
      bodyTilt: 9 * env + stride * 2.5,
      headTilt: -4.5 * env,
      backArmAngle: stride * 30,
      hammerArmAngle: -14 - stride * 26,
      bobPx: -stepBob * 3.2,
      crouchPx: 0.4 * env,
      tunicSway: -1.3 * env - stride * 0.9,
      useCssIdle: false,
      isCheering: false,
    };
  };

  const computeHammerBuildPose = (linearT: number): BuilderPose => {
    // Two energetic overhead hammer strikes onto the rising tower block
    const strikeCycle = (linearT * 2) % 1;
    const fadeOut = linearT > 0.88 ? (1 - linearT) / 0.12 : 1;
    let hammerAngle = 0;
    let torsoTilt = 0;
    let crouch = 0;
    let backArm = 0;

    if (strikeCycle < 0.42) {
      // Wind-up overhead
      const u = strikeCycle / 0.42;
      const ease = 1 - Math.pow(1 - u, 2);
      hammerAngle = -108 * ease;
      torsoTilt = -9 * ease;
      backArm = 26 * ease;
      crouch = -0.8 * ease;
    } else if (strikeCycle < 0.68) {
      // Snappy forceful downward hammer blow!
      const u = (strikeCycle - 0.42) / 0.26;
      const snap = u * u * (3 - 2 * u);
      hammerAngle = -108 + 154 * snap; // -108 -> +46
      torsoTilt = -9 + 25 * snap;      // -9 -> +16
      backArm = 26 - 58 * snap;        // 26 -> -32
      crouch = 2.6 * snap;
    } else {
      // Elastic recoil
      const u = (strikeCycle - 0.68) / 0.32;
      hammerAngle = 46 * (1 - u);
      torsoTilt = 16 * (1 - u);
      backArm = -32 * (1 - u);
      crouch = 2.6 * (1 - u);
    }

    return {
      frontLegAngle: -12 * fadeOut,
      backLegAngle: 14 * fadeOut,
      frontKneeBend: 1.8 * fadeOut,
      backKneeBend: 1.4 * fadeOut,
      bodyTilt: torsoTilt * fadeOut,
      headTilt: -torsoTilt * 0.35 * fadeOut,
      backArmAngle: backArm * fadeOut,
      hammerArmAngle: hammerAngle * fadeOut,
      bobPx: 0,
      crouchPx: Math.max(0, crouch * fadeOut),
      tunicSway: -torsoTilt * 0.08 * fadeOut,
      useCssIdle: false,
      isCheering: false,
    };
  };

  const getWorkerFacing = (worker: TheraWorker, overrideFacing?: 1 | -1): 1 | -1 => {
    if (overrideFacing) {
      workerFacingRef.current[worker.id] = overrideFacing;
      return overrideFacing;
    }
    const existing = workerFacingRef.current[worker.id];
    if (existing) return existing;
    return worker.playerId === 1 ? 1 : -1;
  };

  const renderBuilderCharacter = (
    worker: TheraWorker,
    cx: number,
    cy: number,
    groundY: number,
    scale: number,
    isSelected: boolean,
    isMobile: boolean,
    opts?: {
      pose?: BuilderPose;
      facing?: 1 | -1;
      shadowScale?: number;
      compact2D?: boolean;
      svgPrefix?: string;
    }
  ) => {
    const pal = worker.playerId === 1 ? p1Colors : p2Colors;
    const prefix = opts?.svgPrefix ?? 'thera';
    const isWinnerHere =
      theraState.winner === worker.playerId &&
      (!theraState.winningCell || sameTheraCoord(theraState.winningCell, { r: worker.r, c: worker.c }));

    const isSetupLanding = setupAnim && setupAnim.workerId === worker.id;
    const setupDropPx = isSetupLanding
      ? (1 - Math.pow(setupAnim.progress, 0.55)) * 24 * scale
      : 0;
    const setupBounceCrouch =
      isSetupLanding && setupAnim.progress > 0.65
        ? Math.sin(((setupAnim.progress - 0.65) / 0.35) * Math.PI) * 3.2
        : 0;

    const defaultIdlePose: BuilderPose = isWinnerHere
      ? {
          frontLegAngle: -10,
          backLegAngle: 10,
          frontKneeBend: 1.2,
          backKneeBend: 1.2,
          bodyTilt: -4,
          headTilt: -6,
          backArmAngle: 112,
          hammerArmAngle: -96,
          bobPx: 0,
          crouchPx: 0,
          tunicSway: 0,
          useCssIdle: false,
          isCheering: true,
        }
      : {
          frontLegAngle: isSelected ? -10 : -5,
          backLegAngle: isSelected ? 10 : 5,
          frontKneeBend: isSelected ? 1.8 : 0.6,
          backKneeBend: isSelected ? 1.6 : 0.6,
          bodyTilt: isSelected ? 4 : 0,
          headTilt: isSelected ? -3 : 0,
          backArmAngle: isSelected ? 18 : 6,
          hammerArmAngle: isSelected ? -26 : -6,
          bobPx: 0,
          crouchPx: setupBounceCrouch,
          tunicSway: 0,
          useCssIdle: !isSetupLanding,
          isCheering: false,
        };

    const pose = opts?.pose ?? defaultIdlePose;
    const facing = getWorkerFacing(worker, opts?.facing);
    const hasGreekBun = worker.index === 1;
    const shadowMul = opts?.shadowScale ?? (isSelected ? 0.92 : 1.0);
    const rBase = 11.4 * scale;
    const drawY = cy - setupDropPx;
    const animDelay = worker.index === 1 ? '-1.15s' : '0s';

    const tunicGradUrl =
      worker.playerId === 1 ? `url(#${prefix}-p1-grad)` : `url(#${prefix}-p2-grad)`;
    const skinGradUrl = `url(#${prefix}-skin)`;
    const hammerHeadUrl = `url(#${prefix}-steel)`;

    return (
      <g className="pointer-events-none">
        {/* Grounded contact shadow on the terrace */}
        <ellipse
          cx={cx}
          cy={groundY + 1.4 * scale}
          rx={rBase * 1.06 * shadowMul}
          ry={rBase * (opts?.compact2D ? 0.68 : 0.48) * shadowMul}
          fill="rgba(0,0,0,0.42)"
        />

        {/* Active selection / mobile halo ring */}
        {(isSelected || isMobile) && !opts?.pose && (
          <ellipse
            cx={cx}
            cy={groundY + 0.6 * scale}
            rx={rBase * (isSelected ? 1.54 : 1.32)}
            ry={rBase * (opts?.compact2D ? 1.02 : 0.68) * (isSelected ? 1.54 : 1.32)}
            fill="none"
            stroke={isSelected ? '#fde047' : pal.ring}
            strokeWidth={isSelected ? 2.6 : 1.5}
            strokeDasharray={isSelected ? undefined : '4 3'}
            opacity={isSelected ? 0.98 : 0.75}
          />
        )}

        {/* Small sculpted pedestal ring beneath the builder's sandals (matches team color) */}
        {!opts?.pose && (
          <ellipse
            cx={cx}
            cy={groundY + 0.4 * scale}
            rx={rBase * 0.86}
            ry={rBase * (opts?.compact2D ? 0.56 : 0.38)}
            fill={pal.bodyDark}
            stroke={pal.ring}
            strokeWidth={1.1}
            opacity={0.9}
          />
        )}

        {/* Articulated Character Hierarchy in clean local coords (feet at 0,0) */}
        <g
          transform={`translate(${cx.toFixed(1)}, ${(drawY + pose.bobPx * scale).toFixed(1)}) scale(${(facing * scale).toFixed(3)}, ${scale.toFixed(3)})`}
        >
          <g className={pose.isCheering ? 'thera-char-victory' : undefined}>
            {/* BACK LEG (pivots at hip -2.1, -13.5) */}
            <g transform={`translate(-2.1, ${(-13.5 + pose.crouchPx).toFixed(2)}) rotate(${pose.backLegAngle.toFixed(1)})`}>
              <path
                d={`M 0 0 Q ${(1.2 + pose.backKneeBend).toFixed(1)} 6.2 -0.2 12.2`}
                fill="none"
                stroke="#e0a97c"
                strokeWidth={3.3}
                strokeLinecap="round"
              />
              <path
                d={`M 0 0 Q ${(1.2 + pose.backKneeBend).toFixed(1)} 6.2 -0.2 12.2`}
                fill="none"
                stroke="#0f172a"
                strokeWidth={0.75}
                strokeLinecap="round"
                opacity={0.35}
              />
              {/* Back leather sandal */}
              <path
                d="M -2.2 11.4 L 3.4 11.4 Q 4.3 13.3 2.0 13.5 L -2.3 13.3 Z"
                fill="#78350f"
                stroke="#0f172a"
                strokeWidth={0.85}
              />
            </g>

            {/* FRONT LEG (pivots at hip +2.1, -13.5) */}
            <g transform={`translate(2.1, ${(-13.5 + pose.crouchPx).toFixed(2)}) rotate(${pose.frontLegAngle.toFixed(1)})`}>
              <path
                d={`M 0 0 Q ${(1.2 + pose.frontKneeBend).toFixed(1)} 6.2 0.2 12.2`}
                fill="none"
                stroke="#f5c69d"
                strokeWidth={3.4}
                strokeLinecap="round"
              />
              {/* Front leather sandal */}
              <path
                d="M -1.8 11.4 L 3.8 11.4 Q 4.7 13.3 2.4 13.5 L -1.9 13.3 Z"
                fill="#92400e"
                stroke="#0f172a"
                strokeWidth={0.85}
              />
            </g>

            {/* UPPER BODY TORSO GROUP (pivots at waist/hip 0, -13.5) */}
            <g
              transform={`translate(0, ${(-13.5 + pose.crouchPx).toFixed(2)}) rotate(${pose.bodyTilt.toFixed(1)})`}
            >
              <g
                className={
                  pose.useCssIdle
                    ? isSelected
                      ? 'thera-char-ready-torso'
                      : 'thera-char-idle-torso'
                    : undefined
                }
                style={pose.useCssIdle ? { animationDelay: animDelay } : undefined}
              >
                {/* BACK ARM (counter-balancing arm behind tunic) */}
                <g transform={`translate(-4.6, -10.5) rotate(${pose.backArmAngle.toFixed(1)})`}>
                  <ellipse
                    cx={0}
                    cy={0.4}
                    rx={2.5}
                    ry={2.1}
                    fill={pal.bodyDark}
                    stroke="#0f172a"
                    strokeWidth={0.85}
                  />
                  <path
                    d="M -0.4 1.6 Q -2.2 5.4 -0.4 8.6"
                    fill="none"
                    stroke="#e5b085"
                    strokeWidth={2.9}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={-0.3}
                    cy={8.9}
                    r={1.9}
                    fill="#f5c69d"
                    stroke="#0f172a"
                    strokeWidth={0.75}
                  />
                </g>

                {/* COLORED GREEK TUNIC (CHITON) WITH DRAPED FOLDS & BELT */}
                <path
                  d={`M -5.4 -11.4
                      Q 0 -13.2 5.4 -11.4
                      L 6.1 -3.4
                      L ${(7.6 + pose.tunicSway).toFixed(1)} 4.4
                      Q ${(2.5 + pose.tunicSway * 0.5).toFixed(1)} 5.6 0 4.8
                      Q ${(-2.8 + pose.tunicSway * 0.5).toFixed(1)} 5.6 ${(-7.6 + pose.tunicSway).toFixed(1)} 4.4
                      L -6.1 -3.4 Z`}
                  fill={tunicGradUrl}
                  stroke="#0f172a"
                  strokeWidth={1.15}
                  strokeLinejoin="round"
                />

                {/* Golden/Ivory Tunic Hem Trim */}
                <path
                  d={`M ${(-7.1 + pose.tunicSway).toFixed(1)} 3.1
                      Q 0 4.4 ${(7.1 + pose.tunicSway).toFixed(1)} 3.1`}
                  fill="none"
                  stroke={pal.trim}
                  strokeWidth={1.45}
                  strokeLinecap="round"
                  opacity={0.92}
                />

                {/* Subtle Tunic Vertical Pleats & Diagonal Greek Fold */}
                <path
                  d={`M -2.2 -2.6 L ${(-2.8 + pose.tunicSway * 0.6).toFixed(1)} 3.6 M 2.0 -2.6 L ${(2.7 + pose.tunicSway * 0.6).toFixed(1)} 3.6`}
                  fill="none"
                  stroke="rgba(15,23,42,0.24)"
                  strokeWidth={0.85}
                  strokeLinecap="round"
                />
                <path
                  d="M -4.2 -11.0 Q 0.4 -7.6 4.8 -4.0"
                  fill="none"
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth={1.3}
                  strokeLinecap="round"
                />

                {/* Waist Sash Belt + Gold Buckle */}
                <path
                  d="M -6.0 -3.5 Q 0 -2.0 6.0 -3.5 L 6.1 -1.5 Q 0 -0.1 -6.1 -1.5 Z"
                  fill={pal.sash}
                  stroke="#0f172a"
                  strokeWidth={0.75}
                />
                <rect
                  x={-1.6}
                  y={-3.1}
                  width={3.2}
                  height={2.2}
                  rx={0.7}
                  fill="#fde047"
                  stroke="#78350f"
                  strokeWidth={0.65}
                />

                {/* EXPRESSIVE HEAD + AEGEAN HAIRSTYLE + HEADBAND */}
                <g transform={`translate(0.2, -13.0) rotate(${pose.headTilt.toFixed(1)})`}>
                  {/* Neck */}
                  <rect
                    x={-1.8}
                    y={-1.6}
                    width={3.6}
                    height={3.2}
                    rx={1.2}
                    fill="#e5b085"
                  />

                  {/* Back Greek Chignon / Bun for Worker #2 (echoing the figurine in the photo) */}
                  {hasGreekBun && (
                    <circle
                      cx={-5.6}
                      cy={-8.0}
                      r={3.5}
                      fill={pal.hair}
                      stroke="#0f172a"
                      strokeWidth={0.95}
                    />
                  )}

                  {/* Sculpted Warm Skin Head */}
                  <ellipse
                    cx={0.4}
                    cy={-6.0}
                    rx={6.0}
                    ry={6.3}
                    fill={skinGradUrl}
                    stroke="#0f172a"
                    strokeWidth={1.05}
                  />

                  {/* Stylized Mediterranean Hair Crown */}
                  <path
                    d={
                      hasGreekBun
                        ? 'M -5.4 -6.6 C -5.8 -11.4 -1.6 -13.2 3.0 -12.0 C 5.6 -11.3 6.5 -9.0 6.2 -7.0 C 4.2 -8.4 1.6 -9.0 -1.2 -8.0 C -3.0 -7.4 -4.0 -5.6 -5.4 -6.6 Z'
                        : 'M -5.5 -5.4 C -6.2 -10.8 -2.2 -13.6 2.8 -12.6 C 5.8 -12.0 7.0 -9.6 6.2 -7.2 C 4.6 -8.9 2.2 -9.4 -0.4 -8.6 C -2.6 -7.9 -3.6 -5.0 -5.5 -5.4 Z'
                    }
                    fill={pal.hair}
                    stroke="#0f172a"
                    strokeWidth={0.95}
                    strokeLinejoin="round"
                  />

                  {/* Player-colored Aegean Headband */}
                  <path
                    d="M -5.2 -7.8 Q 0.6 -9.9 6.0 -7.8"
                    fill="none"
                    stroke={pal.body}
                    strokeWidth={2.0}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -4.8 -7.9 Q 0.6 -9.8 5.6 -7.9"
                    fill="none"
                    stroke={pal.trim}
                    strokeWidth={0.65}
                    strokeLinecap="round"
                    opacity={0.85}
                  />

                  {/* Expressive Eyes & Warm Determined Smile (looking forward +X) */}
                  <circle cx={2.2} cy={-5.5} r={0.95} fill="#0f172a" />
                  <circle cx={4.7} cy={-5.5} r={0.9} fill="#0f172a" />
                  <circle cx={2.5} cy={-5.8} r={0.32} fill="#ffffff" />
                  <circle cx={5.0} cy={-5.8} r={0.3} fill="#ffffff" />
                  {/* Subtle rosy cheek */}
                  <ellipse cx={1.3} cy={-3.9} rx={1.1} ry={0.65} fill="#fb7185" opacity={0.34} />
                  {/* Confident artisan smile */}
                  <path
                    d="M 2.3 -3.1 Q 3.6 -2.2 4.8 -3.2"
                    fill="none"
                    stroke="#7c2d12"
                    strokeWidth={0.85}
                    strokeLinecap="round"
                  />
                </g>

                {/* FRONT HAMMER ARM + MASON'S HAMMER (pivots at right shoulder +4.5, -10.3) */}
                <g transform={`translate(4.5, -10.3) rotate(${pose.hammerArmAngle.toFixed(1)})`}>
                  <g
                    className={pose.useCssIdle ? 'thera-char-idle-hammer' : undefined}
                    style={pose.useCssIdle ? { animationDelay: animDelay } : undefined}
                  >
                    {/* Colored Tunic Sleeve */}
                    <ellipse
                      cx={0.2}
                      cy={0.4}
                      rx={2.8}
                      ry={2.3}
                      fill={pal.body}
                      stroke="#0f172a"
                      strokeWidth={0.9}
                    />
                    {/* Upper arm -> bent elbow -> gripping hand */}
                    <path
                      d="M 0.6 1.4 L 2.8 5.4 L 7.0 2.8"
                      fill="none"
                      stroke="#f5c69d"
                      strokeWidth={3.1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* MASON'S HAMMER (Oak Handle + Forged Metallic Head) */}
                    <g transform="translate(7.0, 2.8) rotate(16)">
                      {/* Wooden Hammer Handle */}
                      <line
                        x1={0}
                        y1={3.8}
                        x2={0}
                        y2={-11.2}
                        stroke="#78350f"
                        strokeWidth={2.7}
                        strokeLinecap="round"
                      />
                      <line
                        x1={-0.3}
                        y1={3.2}
                        x2={-0.3}
                        y2={-10.6}
                        stroke="#d97706"
                        strokeWidth={0.9}
                        strokeLinecap="round"
                      />
                      {/* Forged Masonry Hammer Head (Flat striking face + tapered chisel/claw back) */}
                      <path
                        d="M -5.4 -13.0 L 5.6 -13.0 L 6.2 -10.6 L 5.4 -8.8 L -4.2 -8.8 L -6.0 -10.2 Z"
                        fill={hammerHeadUrl}
                        stroke="#0f172a"
                        strokeWidth={0.95}
                        strokeLinejoin="round"
                      />
                      {/* Metallic bevel highlight */}
                      <line
                        x1={-4.0}
                        y1={-12.1}
                        x2={4.6}
                        y2={-12.1}
                        stroke="#ffffff"
                        strokeWidth={0.95}
                        opacity={0.72}
                        strokeLinecap="round"
                      />
                      {/* Brass handle collar ring */}
                      <rect
                        x={-1.6}
                        y={-9.2}
                        width={3.2}
                        height={1.4}
                        rx={0.5}
                        fill="#f59e0b"
                        stroke="#451a03"
                        strokeWidth={0.5}
                      />
                    </g>

                    {/* Gripping Fist drawn over the hammer shaft */}
                    <circle
                      cx={7.0}
                      cy={2.8}
                      r={2.1}
                      fill="#f5c69d"
                      stroke="#0f172a"
                      strokeWidth={0.8}
                    />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    );
  };

  // ============================================================================
  // 2D ORTHOGRAPHIC CONSTANTS
  // ============================================================================
  const SVG_2D = 460;
  const PAD_2D = 26;
  const CELL_2D = (SVG_2D - PAD_2D * 2) / THERA_BOARD_SIZE; // 81.6px per cell

  return (
    <div
      className={`w-full h-full flex flex-col items-center ${
        theraState.winner ? 'justify-start pt-0' : 'justify-between pt-0 pb-0.5'
      } select-none overflow-hidden gap-0.5`}
    >
      {/* TOP HUD BAR: Players + Supply + Phase Guidance */}
      <div className="w-full shrink-0">
        <div
          className={`relative border rounded-2xl px-3 py-1.5 shadow-xl flex flex-col gap-1.5 ${
            isNeon
              ? 'bg-gradient-to-r from-slate-900/95 via-slate-950/95 to-slate-900/95 border-cyan-400/40'
              : 'bg-gradient-to-r from-sky-950/90 via-slate-900/95 to-sky-950/90 border-sky-400/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Player 1 */}
            <div
              className={`flex items-center gap-2 px-2 py-1 rounded-xl border transition-all min-w-0 flex-1 ${
                !theraState.winner && currentPlayerId === 1
                  ? isNeon
                    ? 'bg-sky-500/20 border-sky-400/80 shadow-[0_0_14px_rgba(56,189,248,0.3)]'
                    : 'bg-blue-500/20 border-blue-400/80 shadow-[0_0_14px_rgba(59,130,246,0.32)]'
                  : 'bg-slate-950/60 border-slate-700/50 opacity-75'
              }`}
            >
              <div
                className="w-7 h-7 rounded-full shrink-0 border-2 flex items-center justify-center shadow-inner bg-slate-900/90 overflow-hidden"
                style={{ borderColor: p1Colors.ring }}
              >
                <svg viewBox="0 0 28 28" className="w-6 h-6">
                  <path d="M 8 24 L 10 13 L 18 13 L 20 24 Z" fill={p1Colors.body} stroke="#0f172a" strokeWidth="1.2" />
                  <circle cx="14" cy="8.5" r="4.2" fill="#f5c69d" stroke="#0f172a" strokeWidth="1" />
                  <path d="M 10.2 7.2 Q 14 4.5 17.8 7.2" stroke={p1Colors.body} strokeWidth="1.8" fill="none" strokeLinecap="round" />
                  <line x1="21.5" y1="19" x2="21.5" y2="9" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
                  <rect x="18" y="6.8" width="7" height="3.2" rx="0.8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0 leading-tight">
                <span
                  className={`text-[10px] font-black uppercase truncate ${
                    isNeon ? 'text-sky-200' : 'text-blue-100'
                  }`}
                >
                  {player1Name}
                </span>
                <span
                  className={`text-[11px] font-black ${
                    isNeon ? 'text-sky-400' : 'text-blue-300'
                  }`}
                >
                  {txt.lvPrefix} {playerMaxLevel[1]}/3
                </span>
              </div>
            </div>

            {/* Center Architectural Supply Pill */}
            <div className="flex flex-col items-center justify-center shrink-0 px-1.5">
              <div className="flex items-center gap-1.5 text-[9px] font-black tracking-tight">
                <span className="text-slate-300" title="Level 1">
                  ▫{theraState.supply[1]}
                </span>
                <span className="text-slate-200" title="Level 2">
                  ▪{theraState.supply[2]}
                </span>
                <span className="text-amber-200" title="Level 3">
                  ▣{theraState.supply[3]}
                </span>
                <span className="text-sky-400" title={txt.domeLabel}>
                  🔵{theraState.supply[4]}
                </span>
              </div>
              <span className="text-[8px] font-bold uppercase tracking-widest text-sky-300/75">
                THERA 5×5
              </span>
            </div>

            {/* Player 2 */}
            <div
              className={`flex items-center justify-end gap-2 px-2 py-1 rounded-xl border transition-all min-w-0 flex-1 ${
                !theraState.winner && currentPlayerId === 2
                  ? 'bg-rose-500/20 border-rose-400/80 shadow-[0_0_14px_rgba(244,63,94,0.3)]'
                  : 'bg-slate-950/60 border-slate-700/50 opacity-75'
              }`}
            >
              <div className="flex flex-col items-end min-w-0 leading-tight">
                <span className="text-[10px] font-black uppercase truncate text-rose-100">
                  {player2Name}
                </span>
                <span className="text-[11px] font-black text-rose-300">
                  {txt.lvPrefix} {playerMaxLevel[2]}/3
                </span>
              </div>
              <div
                className="w-7 h-7 rounded-full shrink-0 border-2 flex items-center justify-center shadow-inner bg-slate-900/90 overflow-hidden"
                style={{ borderColor: p2Colors.ring }}
              >
                <svg viewBox="0 0 28 28" className="w-6 h-6">
                  <path d="M 8 24 L 10 13 L 18 13 L 20 24 Z" fill={p2Colors.body} stroke="#0f172a" strokeWidth="1.2" />
                  <circle cx="14" cy="8.5" r="4.2" fill="#f5c69d" stroke="#0f172a" strokeWidth="1" />
                  <path d="M 10.2 7.2 Q 14 4.5 17.8 7.2" stroke={p2Colors.body} strokeWidth="1.8" fill="none" strokeLinecap="round" />
                  <line x1="6.5" y1="19" x2="6.5" y2="9" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
                  <rect x="3" y="6.8" width="7" height="3.2" rx="0.8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9" />
                </svg>
              </div>
            </div>
          </div>

          {/* Phase Action Banner */}
          <div className="flex items-center justify-between gap-2 px-1 min-h-[22px]">
            {theraState.winner ? (
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 mx-auto text-center">
                {theraState.winReason === 'summit' ? txt.winSummit : txt.winTrapped}
              </span>
            ) : !isUserTurn || isAIThinking ? (
              <span className="text-[11px] font-semibold text-center w-full truncate text-sky-200/90">
                {isAIThinking
                  ? txt.aiThinking(activeTurnName)
                  : `⏳ ${txt.aiThinking(activeTurnName).replace(/^🤖\s*/, '')}`}
              </span>
            ) : theraState.phase === 'setup' ? (
              <span className="text-[11px] font-bold text-center w-full truncate text-amber-200">
                🏛️ {txt.placeWorkers(myPlacedSetupCount)}
              </span>
            ) : theraState.phase === 'build' ? (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold truncate text-sky-200">
                  🔨 {txt.chooseBuild}
                </span>
                {canCancelMove && onCancelMove && (
                  <button
                    type="button"
                    onClick={onCancelMove}
                    className="shrink-0 px-2.5 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-400/40 font-black text-[10px] uppercase active:scale-95 transition-all"
                  >
                    ↩ {txt.cancelMove}
                  </button>
                )}
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-center w-full truncate text-emerald-200">
                {selectedWorkerId ? `👣 ${txt.chooseMove}` : `👆 ${txt.selectWorker}`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* CENTER: 3D AEGEAN ISLAND BOARD / 2D TOP-DOWN ARCHITECTURAL BOARD */}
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

          const handleMove = (moveEv: PointerEvent) => {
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

            if (dragStateRef.current.totalDist > 6) {
              if (!dragStateRef.current.wasDragged) {
                dragStateRef.current.wasDragged = true;
                setIsDragging3D(true);
                setHoveredCell(null);
              }
              setBoardYaw((prev) => prev - dx * 0.01);
              setBoardPitch((prev) => Math.max(0.32, Math.min(0.84, prev + dy * 0.0034)));
            }
          };

          const handleUp = (ev: PointerEvent) => {
            if (ev.pointerId === pointerId) finishDrag(false);
          };
          const handleCancel = (ev: PointerEvent) => {
            if (ev.pointerId === pointerId) finishDrag(true);
          };
          const handleBlur = () => finishDrag(true);

          window.addEventListener('pointermove', handleMove);
          window.addEventListener('pointerup', handleUp);
          window.addEventListener('pointercancel', handleCancel);
          window.addEventListener('blur', handleBlur);

          dragCleanupRef.current = () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleUp);
            window.removeEventListener('pointercancel', handleCancel);
            window.removeEventListener('blur', handleBlur);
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
          theraState.winner ? 'items-start pt-1' : 'items-center'
        } justify-center select-none ${
          is2D ? '' : isDragging3D ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* 2D / 3D Switch Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleViewMode();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute top-1.5 right-2 z-30 px-3 py-1.5 rounded-xl border font-black text-xs uppercase tracking-wider shadow-[0_4px_18px_rgba(0,0,0,0.65)] flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
            isNeon
              ? 'bg-slate-900/95 hover:bg-slate-800 border-cyan-300/70 text-cyan-200'
              : 'bg-sky-950/95 hover:bg-sky-900 border-sky-300/70 text-sky-200'
          }`}
          title={is2D ? txt.switchTo3D : txt.switchTo2D}
        >
          <span>🔄</span>
          <span>{is2D ? '3D' : '2D'}</span>
        </button>

        {is2D ? (
          /* ================= 2D TOP-DOWN ARCHITECTURAL VIEW ================= */
          <svg
            viewBox={`0 0 ${SVG_2D} ${SVG_2D}`}
            className="w-full h-full max-h-full overflow-visible select-none"
            preserveAspectRatio={theraState.winner ? 'xMidYMin meet' : 'xMidYMid meet'}
          >
            <defs>
              <linearGradient id="thera2d-plinth" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={isNeon ? '#0f172a' : '#0c4a6e'} />
                <stop offset="50%" stopColor={isNeon ? '#020617' : '#0369a1'} />
                <stop offset="100%" stopColor={isNeon ? '#0f172a' : '#075985'} />
              </linearGradient>
              <radialGradient id="thera2d-dome" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor={isNeon ? '#67e8f9' : '#93c5fd'} />
                <stop offset="40%" stopColor={isNeon ? '#06b6d4' : '#2563eb'} />
                <stop offset="85%" stopColor={isNeon ? '#155e75' : '#1e3a8a'} />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
              <linearGradient id="thera2d-p1-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={p1Colors.head} />
                <stop offset="45%" stopColor={p1Colors.body} />
                <stop offset="100%" stopColor={p1Colors.bodyDark} />
              </linearGradient>
              <linearGradient id="thera2d-p2-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={p2Colors.head} />
                <stop offset="45%" stopColor={p2Colors.body} />
                <stop offset="100%" stopColor={p2Colors.bodyDark} />
              </linearGradient>
              <radialGradient id="thera2d-skin" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fde4cc" />
                <stop offset="68%" stopColor="#f3be93" />
                <stop offset="100%" stopColor="#d99666" />
              </radialGradient>
              <linearGradient id="thera2d-steel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="48%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>

            {/* Outer Aegean Sea / Neon Board Frame */}
            <rect
              x={8}
              y={8}
              width={SVG_2D - 16}
              height={SVG_2D - 16}
              rx={28}
              fill="url(#thera2d-plinth)"
              stroke={isNeon ? '#38bdf8' : '#7dd3fc'}
              strokeWidth={2.2}
            />
            <rect
              x={20}
              y={20}
              width={SVG_2D - 40}
              height={SVG_2D - 40}
              rx={18}
              fill={isNeon ? '#0b1324' : '#1e4620'}
              stroke={isNeon ? '#1e293b' : '#cbd5e1'}
              strokeWidth={1.5}
            />

            {/* 5x5 Cells */}
            {Array.from({ length: THERA_BOARD_SIZE }, (_, r) =>
              Array.from({ length: THERA_BOARD_SIZE }, (_, c) => {
                const x = PAD_2D + c * CELL_2D;
                const y = PAD_2D + r * CELL_2D;
                const cx = x + CELL_2D * 0.5;
                const cy = y + CELL_2D * 0.5;
                const lvl = theraState.levels[r][c];
                const worker = getWorkerAt(theraState.workers, r, c);
                const isSelected = !!worker && worker.id === selectedWorkerId;
                const setupValid = isSetupTarget(r, c);
                const moveValid = isMoveTarget(r, c);
                const buildValid = isBuildTarget(r, c);
                const isWinMove = moveValid && lvl === 3;
                const isWinCell = sameTheraCoord(theraState.winningCell, { r, c });
                const isLastBuild =
                  theraState.lastMove?.type === 'build' &&
                  sameTheraCoord(theraState.lastMove.buildAt, { r, c });
                const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                const isChecker = (r + c) % 2 === 0;
                const canTap =
                  setupValid ||
                  moveValid ||
                  buildValid ||
                  (canActMove &&
                    !!worker &&
                    worker.playerId === currentPlayerId &&
                    getValidTheraMovesForWorker(theraState, worker.id).length > 0);

                return (
                  <g
                    key={`2d-${r}-${c}`}
                    onClick={() => handleCellTap(r, c)}
                    onPointerEnter={() => setHoveredCell({ r, c })}
                    onPointerLeave={() => setHoveredCell(null)}
                    className={canTap ? 'cursor-pointer' : 'cursor-default'}
                  >
                    {/* Base Meadow / Grid Tile */}
                    <rect
                      x={x + 2.5}
                      y={y + 2.5}
                      width={CELL_2D - 5}
                      height={CELL_2D - 5}
                      rx={10}
                      fill={
                        isNeon
                          ? isChecker
                            ? '#131f38'
                            : '#0e172a'
                          : isChecker
                            ? '#3f7d45'
                            : '#356d3b'
                      }
                      stroke={
                        isWinCell
                          ? '#facc15'
                          : isWinMove
                            ? '#fde047'
                            : moveValid
                              ? '#34d399'
                              : buildValid
                                ? '#38bdf8'
                                : setupValid && isHovered
                                  ? '#fbbf24'
                                  : isLastBuild
                                    ? 'rgba(125,211,252,0.65)'
                                    : isNeon
                                      ? '#1e293b'
                                      : 'rgba(255,255,255,0.22)'
                      }
                      strokeWidth={isWinCell || isWinMove || moveValid || buildValid ? 2.6 : 1.1}
                    />

                    {/* Level 1 Cycladic Sanctuary Parapet Block */}
                    {lvl >= 1 && (
                      <g>
                        <rect
                          x={x + 6.5}
                          y={y + 6.5}
                          width={CELL_2D - 13}
                          height={CELL_2D - 13}
                          rx={7}
                          fill={isNeon ? '#cbd5e1' : '#f5f2eb'}
                          stroke={isNeon ? '#38bdf8' : '#9c9286'}
                          strokeWidth={1.7}
                        />
                        {/* Recessed courtyard terrace */}
                        <rect
                          x={x + 11}
                          y={y + 11}
                          width={CELL_2D - 22}
                          height={CELL_2D - 22}
                          rx={4.5}
                          fill={isNeon ? '#94a3b8' : '#e7e1d6'}
                          stroke={isNeon ? '#64748b' : '#cfc7b9'}
                          strokeWidth={1}
                        />
                      </g>
                    )}

                    {/* Level 2 Terraced Loggia with Aegean Frieze Trim */}
                    {lvl >= 2 && (
                      <g>
                        <rect
                          x={x + 13.5}
                          y={y + 13.5}
                          width={CELL_2D - 27}
                          height={CELL_2D - 27}
                          rx={6}
                          fill={isNeon ? '#eef2ff' : '#ffffff'}
                          stroke={isNeon ? '#8b5cf6' : '#2563eb'}
                          strokeWidth={1.8}
                        />
                        <rect
                          x={x + 17.5}
                          y={y + 17.5}
                          width={CELL_2D - 35}
                          height={CELL_2D - 35}
                          rx={3.5}
                          fill={isNeon ? '#cbd5e1' : '#f3efe6'}
                          stroke={isNeon ? '#38bdf8' : '#cbd5e1'}
                          strokeWidth={0.95}
                        />
                      </g>
                    )}

                    {/* Level 3 Octagonal Thera Rotunda Summit */}
                    {lvl >= 3 && (() => {
                      const octR = (CELL_2D - 38) * 0.5 / Math.cos(Math.PI / 8);
                      const octPts = Array.from({ length: 8 }, (_, i) => {
                        const a = (i + 0.5) * (Math.PI / 4);
                        return `${(cx + octR * Math.cos(a)).toFixed(1)},${(cy + octR * Math.sin(a)).toFixed(1)}`;
                      }).join(' ');
                      const innerOctR = octR * 0.72;
                      const innerOctPts = Array.from({ length: 8 }, (_, i) => {
                        const a = (i + 0.5) * (Math.PI / 4);
                        return `${(cx + innerOctR * Math.cos(a)).toFixed(1)},${(cy + innerOctR * Math.sin(a)).toFixed(1)}`;
                      }).join(' ');
                      return (
                        <g>
                          <polygon
                            points={octPts}
                            fill={isNeon ? '#ffffff' : '#fffdf7'}
                            stroke={isNeon ? '#f59e0b' : '#d97706'}
                            strokeWidth={1.9}
                          />
                          <polygon
                            points={innerOctPts}
                            fill={isNeon ? '#fef08a' : '#fef3c7'}
                            stroke={isNeon ? '#fbbf24' : '#f59e0b'}
                            strokeWidth={0.95}
                            opacity={0.92}
                          />
                        </g>
                      );
                    })()}

                    {/* Level 4 Ribbed Aegean Dome with Finial */}
                    {lvl >= 4 && (
                      <g>
                        <circle
                          cx={cx}
                          cy={cy + 1.5}
                          r={23.5}
                          fill="rgba(0,0,0,0.36)"
                        />
                        {/* White marble drum collar */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={22.5}
                          fill={isNeon ? '#cbd5e1' : '#f8fafc'}
                          stroke={isNeon ? '#38bdf8' : '#94a3b8'}
                          strokeWidth={1.1}
                        />
                        {/* Cobalt dome */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={20}
                          fill="url(#thera2d-dome)"
                          stroke={isNeon ? '#a5f3fc' : '#93c5fd'}
                          strokeWidth={1.3}
                        />
                        {/* Architectural dome ribs */}
                        {[0, 45, 90, 135].map((deg) => {
                          const rad = (deg * Math.PI) / 180;
                          return (
                            <line
                              key={deg}
                              x1={(cx - 19 * Math.cos(rad)).toFixed(1)}
                              y1={(cy - 19 * Math.sin(rad)).toFixed(1)}
                              x2={(cx + 19 * Math.cos(rad)).toFixed(1)}
                              y2={(cy + 19 * Math.sin(rad)).toFixed(1)}
                              stroke="rgba(255,255,255,0.22)"
                              strokeWidth={0.95}
                            />
                          );
                        })}
                        <ellipse
                          cx={cx - 5.5}
                          cy={cy - 6.5}
                          rx={5.8}
                          ry={3.4}
                          fill="#ffffff"
                          opacity={0.42}
                        />
                        {/* Golden finial knob */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={3.4}
                          fill={isNeon ? '#a5f3fc' : '#fde047'}
                          stroke={isNeon ? '#0891b2' : '#b45309'}
                          strokeWidth={1}
                        />
                      </g>
                    )}

                    {/* Subtle numeric elevation badge in top-left corner for instant readability */}
                    {lvl > 0 && lvl < 4 && (
                      <g className="pointer-events-none">
                        <rect
                          x={x + 6}
                          y={y + 6}
                          width={16}
                          height={16}
                          rx={4}
                          fill={
                            lvl === 3
                              ? '#d97706'
                              : isNeon
                                ? 'rgba(15,23,42,0.85)'
                                : 'rgba(15,23,42,0.65)'
                          }
                        />
                        <text
                          x={x + 14}
                          y={y + 17.5}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="900"
                          fill="#ffffff"
                        >
                          {lvl}
                        </text>
                      </g>
                    )}

                    {/* Interactive Highlight Markers */}
                    {setupValid && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered ? 12 : 8}
                        fill={isHovered ? 'rgba(251,191,36,0.45)' : 'rgba(251,191,36,0.22)'}
                        stroke="#fbbf24"
                        strokeWidth={1.8}
                      />
                    )}

                    {moveValid && (
                      <g className="pointer-events-none">
                        {/* Flashing glowing cell fill */}
                        <rect
                          x={x + 4}
                          y={y + 4}
                          width={CELL_2D - 8}
                          height={CELL_2D - 8}
                          rx={9}
                          fill={
                            isWinMove
                              ? 'rgba(250,204,21,0.34)'
                              : isHovered
                                ? 'rgba(52,211,153,0.42)'
                                : 'rgba(52,211,153,0.26)'
                          }
                          stroke={isWinMove ? '#fde047' : '#34d399'}
                          strokeWidth={2.4}
                          className={isWinMove ? 'thera-move-glow-win' : 'thera-move-glow'}
                        />
                        {/* Animated flowing luminous border */}
                        <rect
                          x={x + 4}
                          y={y + 4}
                          width={CELL_2D - 8}
                          height={CELL_2D - 8}
                          rx={9}
                          fill="none"
                          stroke={isWinMove ? '#fef9c3' : '#a7f3d0'}
                          strokeWidth={2.2}
                          strokeDasharray="10 6"
                          strokeLinecap="round"
                          className="thera-move-flow-stroke"
                        />
                        {/* Expanding beacon ring */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isWinMove ? 18 : 13}
                          fill="none"
                          stroke={isWinMove ? '#fde047' : '#6ee7b7'}
                          strokeWidth={2.2}
                          className="thera-move-beacon"
                        />
                        {/* Core glowing marker */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isWinMove ? 16 : 11}
                          fill={isWinMove ? 'rgba(250,204,21,0.46)' : 'rgba(52,211,153,0.42)'}
                          stroke={isWinMove ? '#fef08a' : '#6ee7b7'}
                          strokeWidth={2}
                          className={isWinMove ? 'thera-move-glow-win' : 'thera-move-glow'}
                        />
                        {isWinMove && (
                          <text
                            x={cx}
                            y={cy + 5}
                            textAnchor="middle"
                            fontSize="15"
                          >
                            👑
                          </text>
                        )}
                      </g>
                    )}

                    {buildValid && (
                      <g className="pointer-events-none">
                        <circle
                          cx={cx}
                          cy={cy}
                          r={14}
                          fill={lvl === 3 ? 'rgba(37,99,235,0.45)' : 'rgba(56,189,248,0.32)'}
                          stroke={lvl === 3 ? '#93c5fd' : '#38bdf8'}
                          strokeWidth={2.2}
                        />
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="900"
                          fill="#ffffff"
                        >
                          {lvl === 3 ? '🔵' : `+${lvl + 1}`}
                        </text>
                      </g>
                    )}

                    {/* Builder Character in 2D (tunic + hammer, articulated for hammering & idle) */}
                    {worker && !(moveAnim && moveAnim.workerId === worker.id) && (() => {
                      const isHammering2D =
                        buildAnim && buildAnim.workerId === worker.id;
                      const hammerFacing2D: 1 | -1 | undefined = isHammering2D
                        ? buildAnim.coord.c >= worker.c
                          ? 1
                          : -1
                        : undefined;
                      const isMobile2D =
                        canActMove &&
                        worker.playerId === currentPlayerId &&
                        getValidTheraMovesForWorker(theraState, worker.id).length > 0;
                      return renderBuilderCharacter(
                        worker,
                        cx,
                        cy + 16,
                        cy + 16,
                        1.06,
                        isSelected,
                        isMobile2D,
                        {
                          pose: isHammering2D
                            ? computeHammerBuildPose(buildAnim.linear)
                            : undefined,
                          facing: hammerFacing2D,
                          compact2D: true,
                          svgPrefix: 'thera2d',
                        }
                      );
                    })()}
                  </g>
                );
              })
            )}

            {/* Animated Walking / Climbing Builder Overlay in 2D */}
            {moveAnim && (() => {
              const w = theraState.workers.find((wk) => wk.id === moveAnim.workerId);
              if (!w) return null;
              const p = moveAnim.progress;
              const fromX = PAD_2D + moveAnim.from.c * CELL_2D + CELL_2D * 0.5;
              const fromY = PAD_2D + moveAnim.from.r * CELL_2D + CELL_2D * 0.5 + 16;
              const toX = PAD_2D + moveAnim.to.c * CELL_2D + CELL_2D * 0.5;
              const toY = PAD_2D + moveAnim.to.r * CELL_2D + CELL_2D * 0.5 + 16;
              const curX = fromX + (toX - fromX) * p;
              const curY = fromY + (toY - fromY) * p;
              const hopPx = Math.sin(moveAnim.linear * Math.PI) * (moveAnim.toLevel !== moveAnim.fromLevel ? 14 : 6);
              const facing: 1 | -1 = toX >= fromX ? 1 : -1;
              return renderBuilderCharacter(
                w,
                curX,
                curY - hopPx,
                curY,
                1.08,
                false,
                false,
                {
                  pose: computeWalkPose(moveAnim.linear, moveAnim.fromLevel, moveAnim.toLevel),
                  facing,
                  shadowScale: Math.max(0.7, 1 - hopPx / 40),
                  compact2D: true,
                  svgPrefix: 'thera2d',
                }
              );
            })()}
          </svg>
        ) : (
          /* ================= 3D ORBITAL CYCLADIC ISLAND VIEW ================= */
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${geometry3D.svgHeight}`}
            className="w-full h-full max-h-full overflow-visible select-none"
            preserveAspectRatio={theraState.winner ? 'xMidYMin meet' : 'xMidYMid meet'}
            onDragStart={(e) => e.preventDefault()}
          >
            <defs>
              {/* Aegean Plinth / Neon Frame Gradients */}
              <linearGradient id="thera-sea-side-l" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isNeon ? '#1e293b' : '#0284c7'} />
                <stop offset="100%" stopColor={isNeon ? '#020617' : '#0c4a6e'} />
              </linearGradient>
              <linearGradient id="thera-sea-side-r" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isNeon ? '#0f172a' : '#0369a1'} />
                <stop offset="100%" stopColor={isNeon ? '#020617' : '#082f49'} />
              </linearGradient>
              <linearGradient id="thera-plinth-top" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor={isNeon ? '#16243d' : '#38bdf8'} />
                <stop offset="50%" stopColor={isNeon ? '#0f172a' : '#0284c7'} />
                <stop offset="100%" stopColor={isNeon ? '#090e1a' : '#0369a1'} />
              </linearGradient>

              {/* Cycladic Ribbed Aegean Dome Gradient */}
              <radialGradient id="thera-dome-3d" cx="32%" cy="26%" r="74%">
                <stop offset="0%" stopColor={isNeon ? '#cffafe' : '#bfdbfe'} />
                <stop offset="28%" stopColor={isNeon ? '#06b6d4' : '#2563eb'} />
                <stop offset="72%" stopColor={isNeon ? '#0e7490' : '#1e40af'} />
                <stop offset="100%" stopColor={isNeon ? '#083344' : '#172554'} />
              </radialGradient>
              <radialGradient id="thera-finial-gold" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="55%" stopColor={isNeon ? '#38bdf8' : '#f59e0b'} />
                <stop offset="100%" stopColor={isNeon ? '#0369a1' : '#92400e'} />
              </radialGradient>

              {/* Builder Character Tunic, Skin & Hammer Steel Gradients */}
              <linearGradient id="thera-p1-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={p1Colors.head} />
                <stop offset="45%" stopColor={p1Colors.body} />
                <stop offset="100%" stopColor={p1Colors.bodyDark} />
              </linearGradient>
              <linearGradient id="thera-p2-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={p2Colors.head} />
                <stop offset="45%" stopColor={p2Colors.body} />
                <stop offset="100%" stopColor={p2Colors.bodyDark} />
              </linearGradient>
              <radialGradient id="thera-skin" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fde4cc" />
                <stop offset="68%" stopColor="#f3be93" />
                <stop offset="100%" stopColor="#d99666" />
              </radialGradient>
              <linearGradient id="thera-steel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="48%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>

            {/* 1. Island Base Pedestal Side Walls */}
            {geometry3D.sideWalls.map((wall) => (
              <path
                key={`side-${wall.key}`}
                d={wall.path}
                fill={wall.isLeftLit ? 'url(#thera-sea-side-l)' : 'url(#thera-sea-side-r)'}
              />
            ))}

            {/* 2. Island Top Plinth */}
            <path
              d={geometry3D.topSlabPath}
              fill="url(#thera-plinth-top)"
              stroke={isNeon ? '#38bdf8' : '#bae6fd'}
              strokeWidth={1.8}
            />

            {/* 3. Depth-Sorted 5x5 Cells + Stacked Marble Towers + Blue Domes + Workers */}
            {geometry3D.cells.map(({ r, c, dc, dr }) => {
              const lvl = theraState.levels[r][c];
              const worker = getWorkerAt(theraState.workers, r, c);
              const isSelected = !!worker && worker.id === selectedWorkerId;
              const isMobileWorker =
                canActMove &&
                !!worker &&
                worker.playerId === currentPlayerId &&
                getValidTheraMovesForWorker(theraState, worker.id).length > 0;
              const setupValid = isSetupTarget(r, c);
              const moveValid = isMoveTarget(r, c);
              const buildValid = isBuildTarget(r, c);
              const isWinMove = moveValid && lvl === 3;
              const isWinCell = sameTheraCoord(theraState.winningCell, { r, c });
              const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
              const isChecker = (r + c) % 2 === 0;

              const canTap = setupValid || moveValid || buildValid || isMobileWorker;

              // Ground tile diamond
              const groundPrism = buildPrism3D(dc, dr, 0.475, 0, 0.04);

              // Check build pop-in animation on this cell
              const isAnimatingBuildHere =
                buildAnim && buildAnim.coord.r === r && buildAnim.coord.c === c;

              // Compute top surface height for highlights & hitbox
              const topZ =
                lvl === 0
                  ? 0.04
                  : lvl === 1
                    ? TIER_Z[1]
                    : lvl === 2
                      ? TIER_Z[2]
                      : TIER_Z[3];

              const topSurfacePath =
                lvl >= 3
                  ? buildOctagonCapPath(dc, dr, TIER_HALF[3] + 0.014, topZ)
                  : buildSquareCapPath(dc, dr, TIER_HALF[Math.min(lvl, 2)], topZ);
              const topCenter = geometry3D.projectPoint(dc, dr, topZ);

              // Skip static worker if currently gliding in moveAnim
              const isWorkerAnimating =
                worker && moveAnim && moveAnim.workerId === worker.id;

              // Distinctive Thera Towers architectural palette (Classic warm Cycladic limestone + Aegean blue accents, or Neon high-contrast luminous platinum/pearl + electric cyan/violet/gold accents)
              const archPalette = isNeon
                ? {
                    l1Top: '#dbeafe',
                    l1Inner: '#bfdbfe',
                    l1Light: '#cbd5e1',
                    l1Dark: '#94a3b8',
                    l1CorniceTop: '#f1f5f9',
                    l1CorniceLight: '#e2e8f0',
                    l1CorniceDark: '#aebfd4',
                    l1Stroke: '#38bdf8',
                    l2Top: '#f8fafc',
                    l2Inner: '#e2e8f0',
                    l2Light: '#eef2ff',
                    l2Dark: '#cbd5e1',
                    l2CorniceTop: '#ffffff',
                    l2CorniceLight: '#f1f5f9',
                    l2CorniceDark: '#cbd5e1',
                    l2Stroke: '#22d3ee',
                    l3Top: '#ffffff',
                    l3Inner: '#fef08a',
                    l3Light: '#f8fafc',
                    l3Mid: '#e2e8f0',
                    l3Dark: '#cbd5e1',
                    l3Stroke: '#fbbf24',
                    l3GoldRim: '#f59e0b',
                    frieze: '#8b5cf6',
                    openingDark: '#0f172a',
                    openingWindow: '#0284c7',
                    openingStroke: 'rgba(56,189,248,0.65)',
                    collarFill: '#f8fafc',
                    collarStroke: '#38bdf8',
                  }
                : {
                    l1Top: '#faf7f0',
                    l1Inner: '#e7e0d2',
                    l1Light: '#f3eee4',
                    l1Dark: '#cfc6b8',
                    l1CorniceTop: '#ffffff',
                    l1CorniceLight: '#ebe5da',
                    l1CorniceDark: '#c4baa9',
                    l1Stroke: '#9c9283',
                    l2Top: '#ffffff',
                    l2Inner: '#efe9dc',
                    l2Light: '#f7f3eb',
                    l2Dark: '#d4ccbe',
                    l2CorniceTop: '#ffffff',
                    l2CorniceLight: '#f0ebe1',
                    l2CorniceDark: '#c9c0b1',
                    l2Stroke: '#948a7b',
                    l3Top: '#fffdf7',
                    l3Inner: '#fef3c7',
                    l3Light: '#fbf8f1',
                    l3Mid: '#eae3d5',
                    l3Dark: '#cfc6b6',
                    l3Stroke: '#b59a6a',
                    l3GoldRim: '#d97706',
                    frieze: '#2563eb',
                    openingDark: '#1e293b',
                    openingWindow: '#1d4ed8',
                    openingStroke: 'rgba(120,113,108,0.55)',
                    collarFill: '#f8fafc',
                    collarStroke: '#94a3b8',
                  };

              return (
                <g
                  key={`cell3d-${r}-${c}`}
                  onClick={() => handleCellTap(r, c)}
                  onPointerEnter={() => setHoveredCell({ r, c })}
                  onPointerLeave={() => setHoveredCell(null)}
                  className={canTap ? 'cursor-pointer' : 'cursor-default'}
                >
                  {/* Ground Terrace Meadow Tile */}
                  <path
                    d={groundPrism.topPath}
                    fill={
                      isNeon
                        ? isChecker
                          ? '#13203b'
                          : '#0d1629'
                        : isChecker
                          ? '#4c9452'
                          : '#3d7e43'
                    }
                    stroke={
                      isNeon
                        ? 'rgba(56,189,248,0.28)'
                        : 'rgba(241,245,249,0.45)'
                    }
                    strokeWidth={1}
                  />

                  {/* LEVEL 1: Cycladic Sanctuary Stone Base (Arched central portal + twin upper windows + stepped cornice + recessed courtyard terrace) */}
                  {lvl >= 1 && (() => {
                    const zBot = 0.04;
                    let zTop = TIER_Z[1];
                    const animP = isAnimatingBuildHere && buildAnim!.level === 1 ? buildAnim!.progress : 1;
                    zTop = zBot + (zTop - zBot) * animP;
                    const corniceH = Math.min(0.052, (zTop - zBot) * 0.16);
                    const zBodyTop = Math.max(zBot + 0.01, zTop - corniceH);

                    const bodyPrism = buildPrism3D(dc, dr, TIER_HALF[1], zBot, zBodyTop);
                    const cornicePrism = buildPrism3D(dc, dr, TIER_HALF[1] + 0.016, zBodyTop, zTop);
                    const terraceInsetPath = buildSquareCapPath(dc, dr, TIER_HALF[1] * 0.77, zTop);

                    return (
                      <g key="tier-1">
                        {/* Main masonry base walls */}
                        {bodyPrism.faces.map((f, fIdx) => (
                          <g key={`l1-f-${fIdx}`}>
                            <path
                              d={f.path}
                              fill={f.shade === 'light' ? archPalette.l1Light : archPalette.l1Dark}
                              stroke={archPalette.l1Stroke}
                              strokeWidth={0.85}
                            />
                            {animP > 0.35 && (
                              <>
                                {/* Ground masonry plinth band */}
                                <path
                                  d={faceRectPath(f.quad, 0.02, 0.89, 0.98, 0.99)}
                                  fill={f.shade === 'light' ? archPalette.l1Dark : archPalette.l1Stroke}
                                  opacity={0.34}
                                />
                                {/* Central Cycladic arched portal */}
                                <path
                                  d={faceArchPath(f.quad, 0.39, 0.61, 0.42, 0.98, 0.38)}
                                  fill={archPalette.openingDark}
                                  stroke={archPalette.openingStroke}
                                  strokeWidth={0.65}
                                />
                                {/* Twin upper shuttered Cycladic windows */}
                                <path
                                  d={faceRectPath(f.quad, 0.14, 0.24, 0.27, 0.46)}
                                  fill={archPalette.openingWindow}
                                  opacity={isNeon ? 0.65 : 0.78}
                                  stroke={archPalette.openingStroke}
                                  strokeWidth={0.55}
                                />
                                <path
                                  d={faceRectPath(f.quad, 0.73, 0.24, 0.86, 0.46)}
                                  fill={archPalette.openingWindow}
                                  opacity={isNeon ? 0.65 : 0.78}
                                  stroke={archPalette.openingStroke}
                                  strokeWidth={0.55}
                                />
                              </>
                            )}
                          </g>
                        ))}
                        {/* Projecting stepped roof cornice */}
                        {cornicePrism.faces.map((f, fIdx) => (
                          <path
                            key={`l1-c-${fIdx}`}
                            d={f.path}
                            fill={f.shade === 'light' ? archPalette.l1CorniceLight : archPalette.l1CorniceDark}
                            stroke={archPalette.l1Stroke}
                            strokeWidth={0.7}
                          />
                        ))}
                        {/* Top parapet & recessed roof terrace */}
                        <path
                          d={cornicePrism.topPath}
                          fill={archPalette.l1CorniceTop}
                          stroke={archPalette.l1Stroke}
                          strokeWidth={0.9}
                        />
                        {lvl === 1 && (
                          <path
                            d={terraceInsetPath}
                            fill={archPalette.l1Inner}
                            stroke={archPalette.l1Stroke}
                            strokeWidth={0.55}
                            opacity={0.88}
                          />
                        )}
                      </g>
                    );
                  })()}

                  {/* LEVEL 2: Terraced Belvedere Story (Twin arched loggia + Aegean azure frieze band + projecting molding) */}
                  {lvl >= 2 && (() => {
                    const zBot = TIER_Z[1];
                    let zTop = TIER_Z[2];
                    const animP = isAnimatingBuildHere && buildAnim!.level === 2 ? buildAnim!.progress : 1;
                    zTop = zBot + (zTop - zBot) * animP;
                    const corniceH = Math.min(0.05, (zTop - zBot) * 0.16);
                    const zBodyTop = Math.max(zBot + 0.01, zTop - corniceH);

                    const bodyPrism = buildPrism3D(dc, dr, TIER_HALF[2], zBot, zBodyTop);
                    const cornicePrism = buildPrism3D(dc, dr, TIER_HALF[2] + 0.018, zBodyTop, zTop);
                    const terraceInsetPath = buildSquareCapPath(dc, dr, TIER_HALF[2] * 0.76, zTop);

                    return (
                      <g key="tier-2">
                        {bodyPrism.faces.map((f, fIdx) => (
                          <g key={`l2-f-${fIdx}`}>
                            <path
                              d={f.path}
                              fill={f.shade === 'light' ? archPalette.l2Light : archPalette.l2Dark}
                              stroke={archPalette.l2Stroke}
                              strokeWidth={0.85}
                            />
                            {animP > 0.35 && (
                              <>
                                {/* Distinctive Aegean azure fresco stripe beneath the cornice */}
                                <path
                                  d={faceRectPath(f.quad, 0.03, 0.06, 0.97, 0.16)}
                                  fill={archPalette.frieze}
                                  opacity={isNeon ? 0.72 : 0.82}
                                />
                                {/* Left arched loggia */}
                                <path
                                  d={faceArchPath(f.quad, 0.16, 0.44, 0.28, 0.84, 0.38)}
                                  fill={archPalette.openingDark}
                                  stroke={archPalette.openingStroke}
                                  strokeWidth={0.6}
                                />
                                {/* Right arched loggia */}
                                <path
                                  d={faceArchPath(f.quad, 0.56, 0.84, 0.28, 0.84, 0.38)}
                                  fill={archPalette.openingDark}
                                  stroke={archPalette.openingStroke}
                                  strokeWidth={0.6}
                                />
                                {/* Subtle stone balcony balustrade rail */}
                                <path
                                  d={faceRectPath(f.quad, 0.13, 0.76, 0.87, 0.85)}
                                  fill={f.shade === 'light' ? archPalette.l2CorniceLight : archPalette.l2CorniceDark}
                                  stroke={archPalette.l2Stroke}
                                  strokeWidth={0.45}
                                />
                              </>
                            )}
                          </g>
                        ))}
                        {/* Projecting upper molding */}
                        {cornicePrism.faces.map((f, fIdx) => (
                          <path
                            key={`l2-c-${fIdx}`}
                            d={f.path}
                            fill={f.shade === 'light' ? archPalette.l2CorniceLight : archPalette.l2CorniceDark}
                            stroke={archPalette.l2Stroke}
                            strokeWidth={0.7}
                          />
                        ))}
                        <path
                          d={cornicePrism.topPath}
                          fill={archPalette.l2CorniceTop}
                          stroke={archPalette.l2Stroke}
                          strokeWidth={0.9}
                        />
                        {lvl === 2 && (
                          <path
                            d={terraceInsetPath}
                            fill={archPalette.l2Inner}
                            stroke={archPalette.frieze}
                            strokeWidth={0.7}
                            opacity={0.85}
                          />
                        )}
                      </g>
                    );
                  })()}

                  {/* LEVEL 3: Octagonal Thera Colonnade Rotunda (Distinct 8-sided summit temple with arched colonnade & golden terrace rim) */}
                  {lvl >= 3 && (() => {
                    const zBot = TIER_Z[2];
                    let zTop = TIER_Z[3];
                    const animP = isAnimatingBuildHere && buildAnim!.level === 3 ? buildAnim!.progress : 1;
                    zTop = zBot + (zTop - zBot) * animP;
                    const capH = Math.min(0.048, (zTop - zBot) * 0.16);
                    const zBodyTop = Math.max(zBot + 0.01, zTop - capH);

                    const drumOct = buildOctagonPrism3D(dc, dr, TIER_HALF[3], zBot, zBodyTop);
                    const crownOct = buildOctagonPrism3D(dc, dr, TIER_HALF[3] + 0.016, zBodyTop, zTop);
                    const summitMedallion = buildOctagonCapPath(dc, dr, TIER_HALF[3] * 0.74, zTop);

                    return (
                      <g key="tier-3">
                        {/* 8-sided colonnade drum facets */}
                        {drumOct.faces.map((f, fIdx) => (
                          <g key={`l3-f-${fIdx}`}>
                            <path
                              d={f.path}
                              fill={
                                f.shade === 'light'
                                  ? archPalette.l3Light
                                  : f.shade === 'mid'
                                    ? archPalette.l3Mid
                                    : archPalette.l3Dark
                              }
                              stroke={archPalette.l3Stroke}
                              strokeWidth={0.75}
                            />
                            {animP > 0.35 && (
                              <path
                                d={faceArchPath(f.quad, 0.22, 0.78, 0.20, 0.88, 0.34)}
                                fill={archPalette.openingDark}
                                stroke={archPalette.openingStroke}
                                strokeWidth={0.5}
                              />
                            )}
                          </g>
                        ))}
                        {/* Octagonal crown molding */}
                        {crownOct.faces.map((f, fIdx) => (
                          <path
                            key={`l3-c-${fIdx}`}
                            d={f.path}
                            fill={
                              f.shade === 'light'
                                ? archPalette.l3Top
                                : f.shade === 'mid'
                                  ? archPalette.l3Mid
                                  : archPalette.l3Dark
                            }
                            stroke={archPalette.l3GoldRim}
                            strokeWidth={0.75}
                          />
                        ))}
                        {/* Octagonal summit deck */}
                        <path
                          d={crownOct.topPath}
                          fill={archPalette.l3Top}
                          stroke={archPalette.l3GoldRim}
                          strokeWidth={1.3}
                        />
                        {lvl === 3 && (
                          <path
                            d={summitMedallion}
                            fill={archPalette.l3Inner}
                            stroke={archPalette.l3GoldRim}
                            strokeWidth={0.75}
                            opacity={0.9}
                          />
                        )}
                      </g>
                    );
                  })()}

                  {/* LEVEL 4: Ribbed Aegean Lantern Dome + Marble Drum Collar + Golden Finial */}
                  {lvl >= 4 && (() => {
                    const domeProgress =
                      isAnimatingBuildHere && buildAnim!.level === 4 ? buildAnim!.progress : 1;
                    const domeR =
                      geometry3D.autoStep * 0.35 * topCenter.perspScale * domeProgress;
                    const domeRy = domeR * Math.max(0.45, boardPitch * 0.82);
                    const domeH = domeR * 0.92 * geometry3D.verticalTiltCos;
                    const domeBaseY = topCenter.y - domeRy * 0.12;
                    const domeArcRy = domeH + domeRy * 0.44;
                    const apexY = domeBaseY - domeArcRy;
                    return (
                      <g className="pointer-events-none">
                        {/* Seated base shadow */}
                        <ellipse
                          cx={topCenter.x}
                          cy={topCenter.y + 0.8 * topCenter.perspScale}
                          rx={domeR * 1.12}
                          ry={domeRy * 1.12}
                          fill="rgba(15,23,42,0.42)"
                        />
                        {/* Crisp white marble drum collar ring */}
                        <ellipse
                          cx={topCenter.x}
                          cy={topCenter.y}
                          rx={domeR * 1.04}
                          ry={domeRy * 1.04}
                          fill={archPalette.collarFill}
                          stroke={archPalette.collarStroke}
                          strokeWidth={0.95}
                        />
                        {/* Ribbed Cycladic blue cupola */}
                        <path
                          d={`M ${(topCenter.x - domeR).toFixed(1)} ${domeBaseY.toFixed(1)}
                              A ${domeR.toFixed(1)} ${domeArcRy.toFixed(1)} 0 0 1 ${(topCenter.x + domeR).toFixed(1)} ${domeBaseY.toFixed(1)}
                              A ${domeR.toFixed(1)} ${(domeRy * 0.96).toFixed(1)} 0 0 1 ${(topCenter.x - domeR).toFixed(1)} ${domeBaseY.toFixed(1)} Z`}
                          fill="url(#thera-dome-3d)"
                          stroke={isNeon ? '#67e8f9' : '#93c5fd'}
                          strokeWidth={1.05}
                        />
                        {/* Graceful curved architectural dome ribs */}
                        {[-0.48, 0, 0.48].map((ribOffset, rIdx) => {
                          const bx = topCenter.x + domeR * ribOffset;
                          const by =
                            domeBaseY +
                            domeRy * Math.sqrt(Math.max(0.1, 1 - ribOffset * ribOffset)) * 0.92;
                          const ctrlX = topCenter.x + domeR * ribOffset * 1.16;
                          const ctrlY = domeBaseY - domeArcRy * 0.52;
                          return (
                            <path
                              key={`rib-${rIdx}`}
                              d={`M ${bx.toFixed(1)} ${by.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${topCenter.x.toFixed(1)} ${apexY.toFixed(1)}`}
                              fill="none"
                              stroke="rgba(255,255,255,0.28)"
                              strokeWidth={0.95}
                            />
                          );
                        })}
                        {/* Mediterranean sunlight specular gleam */}
                        <ellipse
                          cx={topCenter.x - domeR * 0.28}
                          cy={domeBaseY - domeArcRy * 0.56}
                          rx={domeR * 0.24}
                          ry={domeR * 0.14}
                          fill="#ffffff"
                          opacity={0.44}
                        />
                        {/* Golden temple finial collar & orb at the dome peak */}
                        <ellipse
                          cx={topCenter.x}
                          cy={apexY + 0.6 * topCenter.perspScale}
                          rx={domeR * 0.2}
                          ry={domeR * 0.1}
                          fill={archPalette.collarFill}
                          stroke={archPalette.l3GoldRim}
                          strokeWidth={0.7}
                        />
                        <circle
                          cx={topCenter.x}
                          cy={apexY - 2.1 * topCenter.perspScale * domeProgress}
                          r={Math.max(1.8, domeR * 0.16)}
                          fill="url(#thera-finial-gold)"
                          stroke={isNeon ? '#0891b2' : '#78350f'}
                          strokeWidth={0.75}
                        />
                      </g>
                    );
                  })()}

                  {/* Interactive Top-Face Highlights (Setup / Move / Build / Win) */}
                  {(setupValid || moveValid || buildValid || isWinCell) && (
                    <g className="pointer-events-none">
                      <path
                        d={topSurfacePath}
                        fill={
                          isWinCell
                            ? 'rgba(250,204,21,0.48)'
                            : isWinMove
                              ? 'rgba(250,204,21,0.52)'
                              : moveValid
                                ? isHovered
                                  ? 'rgba(52,211,153,0.62)'
                                  : 'rgba(52,211,153,0.40)'
                                : buildValid
                                  ? isHovered
                                    ? 'rgba(56,189,248,0.58)'
                                    : 'rgba(56,189,248,0.34)'
                                  : isHovered
                                    ? 'rgba(251,191,36,0.42)'
                                    : 'rgba(251,191,36,0.16)'
                        }
                        stroke={
                          isWinCell || isWinMove
                            ? '#fde047'
                            : moveValid
                              ? '#34d399'
                              : buildValid
                                ? '#38bdf8'
                                : '#fbbf24'
                        }
                        strokeWidth={isHovered || isWinMove || isWinCell || moveValid ? 2.4 : 1.6}
                        className={
                          moveValid
                            ? isWinMove
                              ? 'thera-move-glow-win'
                              : 'thera-move-glow'
                            : undefined
                        }
                      />
                      {/* Animated flowing luminous perimeter & pulsing center beacon for valid move destinations */}
                      {moveValid && (
                        <>
                          <path
                            d={topSurfacePath}
                            fill="none"
                            stroke={isWinMove ? '#fef9c3' : '#a7f3d0'}
                            strokeWidth={2.3}
                            strokeDasharray="10 6"
                            strokeLinecap="round"
                            className="thera-move-flow-stroke"
                          />
                          <ellipse
                            cx={topCenter.x}
                            cy={topCenter.y}
                            rx={11.5 * topCenter.perspScale}
                            ry={6.8 * topCenter.perspScale}
                            fill="none"
                            stroke={isWinMove ? '#fde047' : '#6ee7b7'}
                            strokeWidth={2}
                            className="thera-move-beacon"
                          />
                          <ellipse
                            cx={topCenter.x}
                            cy={topCenter.y}
                            rx={5.5 * topCenter.perspScale}
                            ry={3.3 * topCenter.perspScale}
                            fill={isWinMove ? '#fef08a' : '#6ee7b7'}
                            className={isWinMove ? 'thera-move-glow-win' : 'thera-move-glow'}
                          />
                        </>
                      )}
                    </g>
                  )}

                  {/* Crown indicator on winning L3 move or +tier label on build targets */}
                  {isWinMove && (
                    <text
                      x={topCenter.x}
                      y={topCenter.y + 4}
                      textAnchor="middle"
                      fontSize={16 * topCenter.perspScale}
                      className="pointer-events-none"
                    >
                      👑
                    </text>
                  )}

                  {buildValid && (
                    <g className="pointer-events-none">
                      <circle
                        cx={topCenter.x}
                        cy={topCenter.y}
                        r={10.5 * topCenter.perspScale}
                        fill={lvl === 3 ? '#1d4ed8' : '#0284c7'}
                        stroke="#e0f2fe"
                        strokeWidth={1.3}
                      />
                      <text
                        x={topCenter.x}
                        y={topCenter.y + 3.5 * topCenter.perspScale}
                        textAnchor="middle"
                        fontSize={9.5 * topCenter.perspScale}
                        fontWeight="900"
                        fill="#ffffff"
                      >
                        {lvl === 3 ? 'D' : `+${lvl + 1}`}
                      </text>
                    </g>
                  )}

                  {/* Hammer Impact Sparks on Rising Construction Block */}
                  {isAnimatingBuildHere && buildAnim && (() => {
                    const strikeCycle = (buildAnim.linear * 2) % 1;
                    if (strikeCycle < 0.58 || strikeCycle > 0.92) return null;
                    const sparkT = (strikeCycle - 0.58) / 0.34;
                    const sparkOp = Math.sin(sparkT * Math.PI);
                    const spread = (6 + sparkT * 11) * topCenter.perspScale;
                    return (
                      <g className="pointer-events-none" opacity={sparkOp}>
                        {[0, 60, 120, 180, 240, 300].map((deg) => {
                          const a = (deg * Math.PI) / 180;
                          const r1 = spread * 0.45;
                          const r2 = spread;
                          return (
                            <line
                              key={deg}
                              x1={(topCenter.x + Math.cos(a) * r1).toFixed(1)}
                              y1={(topCenter.y + Math.sin(a) * r1 * 0.65).toFixed(1)}
                              x2={(topCenter.x + Math.cos(a) * r2).toFixed(1)}
                              y2={(topCenter.y + Math.sin(a) * r2 * 0.65).toFixed(1)}
                              stroke={isNeon ? '#67e8f9' : '#fde047'}
                              strokeWidth={2}
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </g>
                    );
                  })()}

                  {/* Static / Hammering Articulated Builder on this cell */}
                  {worker && !isWorkerAnimating && (() => {
                    const isHammering = buildAnim && buildAnim.workerId === worker.id;
                    let hammerFacing: 1 | -1 | undefined;
                    if (isHammering && buildAnim) {
                      const targetPt = geometry3D.projectPoint(
                        buildAnim.coord.c - 2,
                        buildAnim.coord.r - 2,
                        topZ
                      );
                      hammerFacing = targetPt.x >= topCenter.x ? 1 : -1;
                    }
                    return renderBuilderCharacter(
                      worker,
                      topCenter.x,
                      topCenter.y,
                      topCenter.y,
                      topCenter.perspScale * (geometry3D.autoStep / 50),
                      isSelected,
                      isMobileWorker,
                      {
                        pose: isHammering && buildAnim
                          ? computeHammerBuildPose(buildAnim.linear)
                          : undefined,
                        facing: hammerFacing,
                        svgPrefix: 'thera',
                      }
                    );
                  })()}
                </g>
              );
            })}

            {/* 4. Animating Human-Like Walking / Climbing / Jumping Builder Overlay */}
            {moveAnim && (() => {
              const w = theraState.workers.find((wk) => wk.id === moveAnim.workerId);
              if (!w) return null;
              const p = moveAnim.progress;
              const tLin = moveAnim.linear;
              const dc = (moveAnim.from.c - 2) * (1 - p) + (moveAnim.to.c - 2) * p;
              const dr = (moveAnim.from.r - 2) * (1 - p) + (moveAnim.to.r - 2) * p;
              const zStart = moveAnim.fromLevel === 0 ? 0.04 : TIER_Z[Math.min(moveAnim.fromLevel, 3)];
              const zEnd = moveAnim.toLevel === 0 ? 0.04 : TIER_Z[Math.min(moveAnim.toLevel, 3)];

              // Compute smooth human elevation trajectory (walk bob / climb step-up / leap down)
              let zBody = zStart * (1 - p) + zEnd * p;
              let zShadow = zStart * (1 - p) + zEnd * p;
              if (moveAnim.toLevel > moveAnim.fromLevel) {
                const climbU = Math.max(0, Math.min(1, (tLin - 0.18) / 0.66));
                const easeOut = 1 - (1 - climbU) * (1 - climbU);
                zBody = zStart + (zEnd - zStart) * easeOut + Math.sin(climbU * Math.PI) * 0.30;
                zShadow = zStart + (zEnd - zStart) * easeOut;
              } else if (moveAnim.toLevel < moveAnim.fromLevel) {
                const leapU = Math.min(1, tLin / 0.78);
                zBody = zStart * (1 - leapU) + zEnd * leapU + Math.sin(leapU * Math.PI) * 0.34;
                zShadow = zStart * (1 - leapU) + zEnd * leapU;
              } else {
                const stepLift = Math.abs(Math.sin(tLin * Math.PI * 3.0)) * Math.sin(tLin * Math.PI) * 0.09;
                zBody = zStart + stepLift;
                zShadow = zStart;
              }

              const ptFrom = geometry3D.projectPoint(moveAnim.from.c - 2, moveAnim.from.r - 2, zStart);
              const ptTo = geometry3D.projectPoint(moveAnim.to.c - 2, moveAnim.to.r - 2, zEnd);
              const facing: 1 | -1 = ptTo.x >= ptFrom.x ? 1 : -1;

              const bodyPt = geometry3D.projectPoint(dc, dr, zBody);
              const shadowPt = geometry3D.projectPoint(dc, dr, zShadow);
              const airHeight = Math.max(0, zBody - zShadow);

              return renderBuilderCharacter(
                w,
                bodyPt.x,
                bodyPt.y,
                shadowPt.y,
                bodyPt.perspScale * (geometry3D.autoStep / 50),
                false,
                false,
                {
                  pose: computeWalkPose(tLin, moveAnim.fromLevel, moveAnim.toLevel),
                  facing,
                  shadowScale: Math.max(0.68, 1 - airHeight * 0.65),
                  svgPrefix: 'thera',
                }
              );
            })()}
          </svg>
        )}
      </div>

      {/* BOTTOM LEGEND STRIP (Compact architectural elevation guide) */}
      {!theraState.winner && (
        <div className="w-full shrink-0 px-2 pb-0.5 flex items-center justify-center gap-3 text-[10px] font-bold text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-stone-200 border border-stone-400" />
            Lv.1–2
          </span>
          <span className="flex items-center gap-1 text-amber-300">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-100 border border-amber-500" />
            Lv.3 = 🏆
          </span>
          <span className="flex items-center gap-1 text-sky-300">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-600 border border-sky-300" />
            {txt.domeLabel}
          </span>
        </div>
      )}
    </div>
  );
};

export default TheraBoard;
