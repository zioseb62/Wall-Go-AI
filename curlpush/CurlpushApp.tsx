import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Board from '../components/Board';
import { Difficulty, GameState, Player, PlayerId, Point } from '../types';
import { canPlayerMove, isValidCell } from '../utils/gameLogic';
import { getBestShobuMoveForAI } from '../utils/aiLogic';
import { SoundManager } from '../utils/soundManager';

type MatchMode = 'ai' | 'local';
type Screen = 'title' | 'playing';

const RED_COLOR = '#dc2626';
const YELLOW_COLOR = '#eab308';

const BOARD_REGIONS = [
  { rmin: 0, rmax: 3, cmin: 0, cmax: 3 },
  { rmin: 0, rmax: 3, cmin: 5, cmax: 8 },
  { rmin: 5, rmax: 8, cmin: 0, cmax: 3 },
  { rmin: 5, rmax: 8, cmin: 5, cmax: 8 },
];

const DIFFICULTY_OPTIONS: Array<{ id: Difficulty; label: string }> = [
  { id: 'facile', label: 'Easy' },
  { id: 'normale', label: 'Medium' },
  { id: 'difficile', label: 'Hard' },
  { id: 'estrema', label: 'Master' },
];

const RULE_LINES = [
  'Setup shot: slide one of your stones 1–2 squares on your home sheet.',
  'Takeout shot: repeat the same move on a sheet of the opposite colour — you may push a rival stone, even off the ice.',
  'Clear all rival stones from any one sheet to win.',
];

interface SnowFlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  driftPx: number;
}

const SNOWFLAKES: SnowFlakeSpec[] = Array.from({ length: 28 }, (_, i) => {
  // Deterministic lightweight distribution (smooth on mobile)
  const seed = (i * 37 + 13) % 100;
  return {
    id: i,
    leftPct: ((i * 3.7 + (seed % 7) * 0.9) % 98) + 1,
    sizePx: 2.5 + (i % 4) * 1.15,
    durationSec: 8.5 + (i % 7) * 1.75,
    delaySec: -((i * 1.37) % 14),
    opacity: 0.24 + (i % 5) * 0.1,
    driftPx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6),
  };
});

function createInitialShobuGameState(mode: MatchMode, difficulty: Difficulty): GameState {
  const redPositions: Point[] = [
    { r: 3, c: 0, id: 'p1-0' }, { r: 3, c: 1, id: 'p1-1' }, { r: 3, c: 2, id: 'p1-2' }, { r: 3, c: 3, id: 'p1-3' },
    { r: 3, c: 5, id: 'p1-4' }, { r: 3, c: 6, id: 'p1-5' }, { r: 3, c: 7, id: 'p1-6' }, { r: 3, c: 8, id: 'p1-7' },
    { r: 8, c: 0, id: 'p1-8' }, { r: 8, c: 1, id: 'p1-9' }, { r: 8, c: 2, id: 'p1-10' }, { r: 8, c: 3, id: 'p1-11' },
    { r: 8, c: 5, id: 'p1-12' }, { r: 8, c: 6, id: 'p1-13' }, { r: 8, c: 7, id: 'p1-14' }, { r: 8, c: 8, id: 'p1-15' },
  ];
  const yellowPositions: Point[] = [
    { r: 0, c: 0, id: 'p2-0' }, { r: 0, c: 1, id: 'p2-1' }, { r: 0, c: 2, id: 'p2-2' }, { r: 0, c: 3, id: 'p2-3' },
    { r: 0, c: 5, id: 'p2-4' }, { r: 0, c: 6, id: 'p2-5' }, { r: 0, c: 7, id: 'p2-6' }, { r: 0, c: 8, id: 'p2-7' },
    { r: 5, c: 0, id: 'p2-8' }, { r: 5, c: 1, id: 'p2-9' }, { r: 5, c: 2, id: 'p2-10' }, { r: 5, c: 3, id: 'p2-11' },
    { r: 5, c: 5, id: 'p2-12' }, { r: 5, c: 6, id: 'p2-13' }, { r: 5, c: 7, id: 'p2-14' }, { r: 5, c: 8, id: 'p2-15' },
  ];

  const players: Player[] = [
    {
      id: 1,
      name: mode === 'ai' ? 'Red (You)' : 'Red',
      color: RED_COLOR,
      isAI: false,
      positions: redPositions,
      score: 0,
      isEnclosed: false,
      isTrapped: false,
      hasWallbreaker: false,
    },
    {
      id: 2,
      name: mode === 'ai' ? 'Yellow (AI)' : 'Yellow',
      color: YELLOW_COLOR,
      isAI: mode === 'ai',
      positions: yellowPositions,
      score: 0,
      isEnclosed: false,
      isTrapped: false,
      hasWallbreaker: false,
    },
  ];

  return {
    status: 'playing',
    gameMode: 'shobu',
    players,
    walls: [],
    currentPlayerIndex: 0,
    turnPhase: 'moving',
    setupStep: 0,
    selectedPieceIndex: null,
    moveBackupPos: null,
    winner: null,
    history: [],
    territoryMap: {},
    difficulty,
    boardTheme: 'shobu',
    turnCount: 0,
    consecutivePasses: 0,
    shobuState: undefined,
    startingPlayerIndex: 0,
  };
}

const CurlingStoneBadge: React.FC<{ team: 'red' | 'yellow'; size?: number }> = ({ team, size = 24 }) => {
  const fill = team === 'red' ? '#dc2626' : '#eab308';
  const hi = team === 'red' ? '#fca5a5' : '#fef08a';
  const stroke = team === 'red' ? '#450a0a' : '#713f12';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#334155" stroke="#e2e8f0" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#cbd5e1" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="19" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <g transform="translate(32 32) rotate(-20)">
        <circle cx="-1" cy="0" r="6" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="-4" y="-3" width="18" height="6" rx="3" fill={fill} stroke={stroke} strokeWidth="1.5" />
        <line x1="-1" y1="-1" x2="11" y2="-1" stroke={hi} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const WinterArenaBackdrop: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
    {/* Deep winter ice arena base */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(56, 189, 248, 0.22) 0%, rgba(14, 116, 144, 0.08) 42%, transparent 72%), linear-gradient(180deg, #061527 0%, #091d36 48%, #040d1a 100%)',
      }}
    />
    {/* Soft overhead stadium arena floodlights */}
    <div
      className="absolute -top-24 left-[12%] w-72 h-72 rounded-full blur-3xl opacity-35"
      style={{ background: 'radial-gradient(circle, rgba(224, 242, 254, 0.65) 0%, rgba(56, 189, 248, 0.12) 55%, transparent 75%)' }}
    />
    <div
      className="absolute -top-24 right-[12%] w-72 h-72 rounded-full blur-3xl opacity-35"
      style={{ background: 'radial-gradient(circle, rgba(224, 242, 254, 0.65) 0%, rgba(56, 189, 248, 0.12) 55%, transparent 75%)' }}
    />
    {/* Subtle frosted rink floor glow near bottom */}
    <div
      className="absolute bottom-0 inset-x-0 h-44 opacity-25"
      style={{ background: 'linear-gradient(0deg, rgba(125, 211, 252, 0.28) 0%, transparent 100%)' }}
    />
    {/* Lightweight CSS falling snow */}
    {SNOWFLAKES.map((flake) => (
      <span
        key={flake.id}
        className="curlpush-snowflake"
        style={{
          left: `${flake.leftPct}%`,
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          opacity: flake.opacity,
          animationDuration: `${flake.durationSec}s`,
          animationDelay: `${flake.delaySec}s`,
          ['--snow-drift' as string]: `${flake.driftPx}px`,
        }}
      />
    ))}
  </div>
);

const CurlpushApp: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('title');
  const [matchMode, setMatchMode] = useState<MatchMode>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('normale');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [dismissedWinOverlay, setDismissedWinOverlay] = useState<boolean>(false);
  const [warningNotice, setWarningNotice] = useState<string | null>(null);
  const [isAIThinking, setIsAIThinking] = useState<boolean>(false);
  const [pushedOffStones, setPushedOffStones] = useState<Array<{ id: string; color: string; r: number; c: number; t: number }>>([]);
  const [gameState, setGameState] = useState<GameState>(() => createInitialShobuGameState('ai', 'normale'));

  const aiTimersRef = useRef<number[]>([]);
  const warningTimerRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const clearPendingTimers = useCallback(() => {
    aiTimersRef.current.forEach((id) => window.clearTimeout(id));
    aiTimersRef.current = [];
  }, []);

  const showWarning = useCallback((msg: string) => {
    setWarningNotice(msg);
    if (warningTimerRef.current) {
      window.clearTimeout(warningTimerRef.current);
    }
    warningTimerRef.current = window.setTimeout(() => {
      setWarningNotice(null);
      warningTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current);
    };
  }, [clearPendingTimers]);

  // Clean up pushed-off stone animations after they finish
  useEffect(() => {
    if (pushedOffStones.length === 0) return;
    const t = window.setTimeout(() => {
      const now = Date.now();
      setPushedOffStones((prev) => prev.filter((item) => now - item.t < 900));
    }, 850);
    return () => window.clearTimeout(t);
  }, [pushedOffStones]);

  const startNewMatch = useCallback(
    (modeOverride?: MatchMode, diffOverride?: Difficulty) => {
      const activeMode = modeOverride ?? matchMode;
      const activeDiff = diffOverride ?? difficulty;
      clearPendingTimers();
      setIsAIThinking(false);
      setWarningNotice(null);
      setPushedOffStones([]);
      setDismissedWinOverlay(false);
      setGameState(createInitialShobuGameState(activeMode, activeDiff));
      setScreen('playing');
    },
    [clearPendingTimers, difficulty, matchMode]
  );

  // Exact Shobu win-check and turn advancement (unmodified Shobu rules)
  const advanceTurn = useCallback((updatedPlayers: Player[]) => {
    setGameState((prev) => {
      const playersWithStats = updatedPlayers.map((p) => ({
        ...p,
        isTrapped: !canPlayerMove(p, prev.walls, updatedPlayers, 'shobu', 'shobu'),
      }));

      let shobuWinnerId: PlayerId | null = null;
      playersWithStats.forEach((p) => {
        let hasLost = false;
        BOARD_REGIONS.forEach((region) => {
          const piecesInRegion = p.positions.filter(
            (pos) =>
              pos.r >= region.rmin &&
              pos.r <= region.rmax &&
              pos.c >= region.cmin &&
              pos.c <= region.cmax
          );
          if (piecesInRegion.length === 0) hasLost = true;
        });
        if (hasLost || p.isTrapped) {
          shobuWinnerId = playersWithStats.find((op) => op.id !== p.id)?.id || null;
        }
      });

      if (shobuWinnerId) {
        return {
          ...prev,
          players: playersWithStats,
          winner: shobuWinnerId,
          status: 'ended',
          selectedPieceIndex: null,
          shobuState: undefined,
        };
      }

      const nextIdx = (prev.currentPlayerIndex + 1) % playersWithStats.length;
      return {
        ...prev,
        players: playersWithStats,
        currentPlayerIndex: nextIdx,
        turnPhase: 'moving',
        selectedPieceIndex: null,
        turnCount: prev.turnCount + 1,
        shobuState: undefined,
      };
    });
  }, []);

  const handleSelectPiece = useCallback(
    (idx: number | null) => {
      if (gameState.status !== 'playing' || isAIThinking || gameState.winner) return;
      const currentPlayer = gameState.players[gameState.currentPlayerIndex];
      if (!currentPlayer || currentPlayer.isAI) return;
      setGameState((prev) => ({ ...prev, selectedPieceIndex: idx }));
    },
    [gameState.currentPlayerIndex, gameState.players, gameState.status, gameState.winner, isAIThinking]
  );

  const handleInvalidClick = useCallback(() => {
    if (gameState.shobuState?.passiveMove) {
      const neededSheet = gameState.shobuState.passiveMove.boardColor === 'dark' ? 'white ice' : 'deep blue ice';
      showWarning(`Takeout shot: choose a stone on a ${neededSheet} sheet.`);
    } else {
      showWarning('Setup shot: choose one of your stones on your home sheets.');
    }
  }, [gameState.shobuState?.passiveMove, showWarning]);

  // Exact Shobu passive (Setup shot) & active (Takeout shot) move execution
  const handleMove = useCallback(
    (target: Point) => {
      if (gameState.status !== 'playing' || isAIThinking || gameState.winner) return;
      const pieceIdx = gameState.selectedPieceIndex;
      if (pieceIdx === null) return;
      const player = gameState.players[gameState.currentPlayerIndex];
      if (!player || player.isAI) return;
      const oldPos = player.positions[pieceIdx];
      if (!oldPos) return;

      const movedPlayers = gameState.players.map((pl) => {
        if (pl.id === player.id) {
          const nPos = [...pl.positions];
          nPos[pieceIdx] = {
            ...target,
            id: nPos[pieceIdx]?.id,
            pieceType: nPos[pieceIdx]?.pieceType,
          };
          return { ...pl, positions: nPos };
        }
        return pl;
      });

      if (soundEnabledRef.current) {
        SoundManager.playIceSlide();
      }

      if (!gameState.shobuState?.passiveMove) {
        // Phase 1: Setup shot (passive move)
        setGameState((prev) => ({
          ...prev,
          players: movedPlayers,
          shobuState: {
            passiveMove: {
              r: oldPos.r,
              c: oldPos.c,
              dr: target.r - oldPos.r,
              dc: target.c - oldPos.c,
              steps: Math.max(Math.abs(target.r - oldPos.r), Math.abs(target.c - oldPos.c)),
              boardColor: oldPos.c < 4 ? 'dark' : 'light',
            },
          },
          selectedPieceIndex: null,
        }));
      } else {
        // Phase 2: Takeout shot (aggressive move)
        const pm = gameState.shobuState.passiveMove;
        const drStep = Math.sign(pm.dr);
        const dcStep = Math.sign(pm.dc);
        const pushR = target.r + drStep;
        const pushC = target.c + dcStep;

        let pushedRival = false;
        let captured = false;
        let opponentColor = '';

        let updatedPlayers = movedPlayers.map((pl) => {
          if (pl.id !== player.id) {
            const rivalIdx = pl.positions.findIndex((pos) => pos.r === target.r && pos.c === target.c);
            if (rivalIdx !== -1) {
              pushedRival = true;
              const nPos = [...pl.positions];
              if (isValidCell(pushR, pushC, gameState.boardTheme)) {
                nPos[rivalIdx] = { ...nPos[rivalIdx], r: pushR, c: pushC };
              } else {
                nPos.splice(rivalIdx, 1);
                captured = true;
                opponentColor = pl.color;
              }
              return { ...pl, positions: nPos };
            }
          }
          return pl;
        });

        if (pushedRival && soundEnabledRef.current) {
          const clackTimer = window.setTimeout(() => {
            if (soundEnabledRef.current) SoundManager.playGraniteClack();
          }, 85);
          aiTimersRef.current.push(clackTimer);
        }

        if (captured) {
          setPushedOffStones((prev) => [
            ...prev,
            { id: `curl-out-${Date.now()}`, color: opponentColor, r: pushR, c: pushC, t: Date.now() },
          ]);
          updatedPlayers = updatedPlayers.map((pl) =>
            pl.id === player.id ? { ...pl, score: (pl.score || 0) + 1 } : pl
          );
        }

        advanceTurn(updatedPlayers);
      }
    },
    [advanceTurn, gameState, isAIThinking]
  );

  // Cancel Setup shot (exact Shobu undo passive move behavior)
  const handleCancelSetupShot = useCallback(() => {
    const pm = gameState.shobuState?.passiveMove;
    if (!pm || isAIThinking || gameState.winner) return;
    const targetR = pm.r + pm.dr;
    const targetC = pm.c + pm.dc;
    setGameState((prev) => {
      const activeId = prev.players[prev.currentPlayerIndex]?.id;
      const nPlayers = prev.players.map((pl) => {
        if (pl.id === activeId) {
          return {
            ...pl,
            positions: pl.positions.map((pos) =>
              pos.r === targetR && pos.c === targetC ? { ...pos, r: pm.r, c: pm.c } : pos
            ),
          };
        }
        return pl;
      });
      return {
        ...prev,
        players: nPlayers,
        shobuState: undefined,
        selectedPieceIndex: null,
      };
    });
  }, [gameState.shobuState?.passiveMove, gameState.winner, isAIThinking]);

  // Exact Shobu AI turn execution (reusing unmodified getBestShobuMoveForAI)
  useEffect(() => {
    if (screen !== 'playing') return;
    if (gameState.status !== 'playing' || gameState.winner) return;
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer || !currentPlayer.isAI) return;
    if (isAIThinking) return;

    setIsAIThinking(true);
    const snapshot = gameState;
    const aiId = currentPlayer.id;

    const thinkTimer = window.setTimeout(() => {
      const acts = getBestShobuMoveForAI(snapshot, aiId, snapshot.difficulty);
      if (!acts) {
        advanceTurn(snapshot.players);
        setIsAIThinking(false);
        return;
      }

      const pm = acts.passive;
      const am = acts.active;
      let oldR = 0;
      let oldC = 0;

      // Step 1: AI Setup shot
      setGameState((prev) => {
        const nPlayers = prev.players.map((pl) => {
          if (pl.id === aiId) {
            const nPos = [...pl.positions];
            oldR = nPos[pm.pieceIdx].r;
            oldC = nPos[pm.pieceIdx].c;
            nPos[pm.pieceIdx] = { ...nPos[pm.pieceIdx], r: pm.toR, c: pm.toC };
            return { ...pl, positions: nPos };
          }
          return pl;
        });
        return {
          ...prev,
          players: nPlayers,
          shobuState: {
            passiveMove: {
              r: oldR,
              c: oldC,
              dr: pm.dr,
              dc: pm.dc,
              steps: pm.steps,
              boardColor: oldC < 4 ? 'dark' : 'light',
            },
          },
          selectedPieceIndex: null,
        };
      });

      if (soundEnabledRef.current) {
        SoundManager.playIceSlide();
      }

      // Step 2: AI Takeout shot
      const activeTimer = window.setTimeout(() => {
        let captured = false;
        let pushedRival = Boolean(am.pushOpponent);
        let opponentColor = '';
        let latestPlayers: Player[] = [];

        setGameState((prev) => {
          const nPlayers2 = prev.players.map((pl) => {
            if (pl.id === aiId) {
              const nPos2 = [...pl.positions];
              nPos2[am.pieceIdx] = { ...nPos2[am.pieceIdx], r: am.toR, c: am.toC };
              return { ...pl, positions: nPos2 };
            }
            if (am.pushOpponent && pl.id === am.pushOpponent.pId) {
              const nPos2 = [...pl.positions];
              if (am.pushOpponent.pushOff) {
                nPos2.splice(am.pushOpponent.pieceIdx, 1);
                captured = true;
                opponentColor = pl.color;
              } else {
                nPos2[am.pushOpponent.pieceIdx] = {
                  ...nPos2[am.pushOpponent.pieceIdx],
                  r: am.pushOpponent.pushR,
                  c: am.pushOpponent.pushC,
                };
              }
              return { ...pl, positions: nPos2 };
            }
            return pl;
          });

          const finalPlayers = captured
            ? nPlayers2.map((pl) => (pl.id === aiId ? { ...pl, score: (pl.score || 0) + 1 } : pl))
            : nPlayers2;
          latestPlayers = finalPlayers;
          return { ...prev, players: finalPlayers, shobuState: undefined };
        });

        if (soundEnabledRef.current) {
          SoundManager.playIceSlide();
          if (pushedRival) {
            const clackT = window.setTimeout(() => {
              if (soundEnabledRef.current) SoundManager.playGraniteClack();
            }, 85);
            aiTimersRef.current.push(clackT);
          }
        }

        if (captured && am.pushOpponent) {
          setPushedOffStones((prev) => [
            ...prev,
            {
              id: `curl-ai-out-${Date.now()}`,
              color: opponentColor || RED_COLOR,
              r: am.pushOpponent!.pushR,
              c: am.pushOpponent!.pushC,
              t: Date.now(),
            },
          ]);
        }

        const finishTimer = window.setTimeout(() => {
          advanceTurn(latestPlayers);
          setIsAIThinking(false);
        }, 380);
        aiTimersRef.current.push(finishTimer);
      }, 760);

      aiTimersRef.current.push(activeTimer);
    }, 520);

    aiTimersRef.current.push(thinkTimer);
  }, [advanceTurn, gameState, isAIThinking, screen]);

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isHumanTurn = Boolean(
    screen === 'playing' &&
      gameState.status === 'playing' &&
      !gameState.winner &&
      currentPlayer &&
      !currentPlayer.isAI &&
      !isAIThinking
  );

  const isTakeoutPhase = Boolean(gameState.shobuState?.passiveMove);
  const redCount = gameState.players[0]?.positions.length ?? 0;
  const yellowCount = gameState.players[1]?.positions.length ?? 0;

  const outcomeMessage = useMemo(() => {
    if (!gameState.winner) return null;
    if (matchMode === 'ai') {
      return gameState.winner === 1
        ? {
            headline: 'You cleared a sheet — match won!',
            subline: 'Clean sweep on the ice. Well played!',
            isVictory: true,
          }
        : {
            headline: 'Opponent cleared a sheet — match lost.',
            subline: 'The AI swept one of your sheets clear.',
            isVictory: false,
          };
    }
    return gameState.winner === 1
      ? {
          headline: 'Red cleared a sheet — match won!',
          subline: 'Red team swept all Yellow stones off a sheet.',
          isVictory: true,
        }
      : {
          headline: 'Yellow cleared a sheet — match won!',
          subline: 'Yellow team swept all Red stones off a sheet.',
          isVictory: true,
        };
  }, [gameState.winner, matchMode]);

  const phasePrompt = useMemo(() => {
    if (gameState.winner && outcomeMessage) return outcomeMessage.headline;
    if (isAIThinking || currentPlayer?.isAI) {
      return isTakeoutPhase ? 'AI is lining up a Takeout shot…' : 'AI is lining up a Setup shot…';
    }
    if (isTakeoutPhase) {
      const targetIce =
        gameState.shobuState?.passiveMove?.boardColor === 'dark' ? 'white ice' : 'deep blue ice';
      return `Takeout shot: repeat the same move on a ${targetIce} sheet — you may push a rival stone.`;
    }
    return 'Setup shot: slide one of your stones 1–2 squares on your home sheets.';
  }, [currentPlayer?.isAI, gameState.shobuState?.passiveMove?.boardColor, gameState.winner, isAIThinking, isTakeoutPhase, outcomeMessage]);

  const noop = useCallback(() => {}, []);

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden select-none">
      <WinterArenaBackdrop />

      {screen === 'title' ? (
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl bg-[#07192d]/85 backdrop-blur-md border border-sky-300/25 shadow-[0_24px_60px_rgba(2,10,22,0.75)] px-6 py-7 flex flex-col items-center">
            {/* Curling emblem */}
            <div className="flex items-center justify-center gap-3 mb-3">
              <CurlingStoneBadge team="red" size={40} />
              <div className="w-10 h-10 rounded-full border-2 border-blue-500/80 bg-white/95 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.35)]">
                <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </div>
              <CurlingStoneBadge team="yellow" size={40} />
            </div>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white text-center leading-none">
              Curlpush
            </h1>
            <p className="mt-2 text-xs sm:text-sm font-semibold tracking-wide text-sky-300 text-center">
              Four Sheets of Ice — Frostbyte Jam #2 · Winter Sports
            </p>

            {/* Exact 3 rules */}
            <ol className="mt-5 w-full space-y-2.5 rounded-xl bg-[#04101e]/75 border border-sky-400/15 px-4 py-3.5 text-left text-xs sm:text-[13px] leading-relaxed text-sky-50/90">
              {RULE_LINES.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-sky-500/20 border border-sky-400/35 text-sky-200 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>

            {/* Mode selection */}
            <div className="mt-5 w-full">
              <div className="text-[11px] font-bold uppercase tracking-widest text-sky-300/80 mb-2">
                Match Mode
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMatchMode('ai')}
                  className={`py-2.5 px-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                    matchMode === 'ai'
                      ? 'bg-sky-500/25 border-sky-300 text-white shadow-[0_0_18px_rgba(56,189,248,0.28)]'
                      : 'bg-slate-900/60 border-sky-400/15 text-sky-200/75 hover:border-sky-300/40'
                  }`}
                >
                  vs AI
                </button>
                <button
                  type="button"
                  onClick={() => setMatchMode('local')}
                  className={`py-2.5 px-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                    matchMode === 'local'
                      ? 'bg-sky-500/25 border-sky-300 text-white shadow-[0_0_18px_rgba(56,189,248,0.28)]'
                      : 'bg-slate-900/60 border-sky-400/15 text-sky-200/75 hover:border-sky-300/40'
                  }`}
                >
                  Local 2 Players
                </button>
              </div>
            </div>

            {/* AI Difficulty selector */}
            {matchMode === 'ai' && (
              <div className="mt-4 w-full">
                <div className="text-[11px] font-bold uppercase tracking-widest text-sky-300/80 mb-2">
                  AI Difficulty
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDifficulty(opt.id)}
                      className={`py-2 px-1 rounded-lg font-bold text-xs border transition-all cursor-pointer ${
                        difficulty === opt.id
                          ? 'bg-cyan-400/25 border-cyan-300 text-white'
                          : 'bg-slate-900/60 border-sky-400/15 text-sky-200/70 hover:border-sky-300/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => startNewMatch()}
              className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 font-black text-base tracking-wide shadow-[0_10px_28px_rgba(14,165,233,0.45)] active:scale-[0.98] transition-all cursor-pointer"
            >
              Start Match
            </button>
          </div>
        </main>
      ) : (
        <>
          {/* Compact Top Arena HUD */}
          <header className="relative z-20 w-full max-w-2xl mx-auto px-3 pt-2.5 pb-1 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                setIsAIThinking(false);
                setScreen('title');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#081d34]/85 hover:bg-[#0d2a49] border border-sky-300/25 text-sky-100 text-xs font-bold transition-colors cursor-pointer"
            >
              ← Menu
            </button>

            {/* Score & active team bar */}
            <div className="flex items-center gap-2 sm:gap-3 px-3 py-1 rounded-xl bg-[#07192d]/85 border border-sky-300/20">
              <div
                className={`flex items-center gap-1.5 transition-opacity ${
                  currentPlayer?.id === 1 && !gameState.winner ? 'opacity-100' : 'opacity-65'
                }`}
              >
                <CurlingStoneBadge team="red" size={20} />
                <span className="text-xs font-bold text-red-300">
                  {matchMode === 'ai' ? 'You' : 'Red'}
                </span>
                <span className="text-xs font-black text-white tabular-nums">{redCount}</span>
              </div>

              <span className="text-sky-400/50 text-xs font-bold">vs</span>

              <div
                className={`flex items-center gap-1.5 transition-opacity ${
                  currentPlayer?.id === 2 && !gameState.winner ? 'opacity-100' : 'opacity-65'
                }`}
              >
                <span className="text-xs font-black text-white tabular-nums">{yellowCount}</span>
                <span className="text-xs font-bold text-amber-300">
                  {matchMode === 'ai' ? 'AI' : 'Yellow'}
                </span>
                <CurlingStoneBadge team="yellow" size={20} />
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowRulesModal(true)}
                className="w-8 h-8 rounded-lg bg-[#081d34]/85 hover:bg-[#0d2a49] border border-sky-300/25 text-sky-100 text-xs font-black flex items-center justify-center transition-colors cursor-pointer"
                title="Rules"
                aria-label="Show rules"
              >
                ?
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="w-8 h-8 rounded-lg bg-[#081d34]/85 hover:bg-[#0d2a49] border border-sky-300/25 text-sky-100 text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
                title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
              <button
                type="button"
                onClick={() => startNewMatch()}
                className="w-8 h-8 rounded-lg bg-[#081d34]/85 hover:bg-[#0d2a49] border border-sky-300/25 text-sky-100 text-sm font-bold flex items-center justify-center transition-colors cursor-pointer"
                title="Restart match"
                aria-label="Restart match"
              >
                ↺
              </button>
            </div>
          </header>

          {/* Active Turn & Phase Strip */}
          <div className="relative z-20 w-full max-w-xl mx-auto px-3 pb-1 flex items-center justify-center gap-2 shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-100">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: currentPlayer?.id === 1 ? RED_COLOR : YELLOW_COLOR,
                  boxShadow:
                    currentPlayer?.id === 1
                      ? '0 0 10px rgba(220,38,38,0.9)'
                      : '0 0 10px rgba(234,179,8,0.9)',
                }}
              />
              <span>
                {gameState.winner
                  ? 'Match Finished'
                  : currentPlayer?.isAI
                    ? 'Yellow (AI)'
                    : currentPlayer?.id === 1
                      ? matchMode === 'ai'
                        ? 'Your Turn'
                        : "Red's Turn"
                      : "Yellow's Turn"}
              </span>
              {!gameState.winner && (
                <>
                  <span className="text-sky-400/50">·</span>
                  <span className={isTakeoutPhase ? 'text-amber-300 font-extrabold' : 'text-cyan-300 font-extrabold'}>
                    {isTakeoutPhase ? 'Takeout shot' : 'Setup shot'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Centerpiece Four Sheets of Ice Board (reusing unmodified Board + Shobu engine) */}
          <main className="relative z-10 flex-1 min-h-0 w-full max-w-2xl mx-auto px-2 sm:px-4 py-1 flex items-center justify-center">
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ containerType: 'size' }}
            >
              <Board
                players={gameState.players}
                walls={gameState.walls}
                currentPlayerIndex={gameState.currentPlayerIndex}
                turnPhase={gameState.turnPhase}
                onMove={handleMove}
                onPlaceWall={noop}
                isAIThinking={isAIThinking}
                onPlacePiece={noop}
                onSelectPiece={handleSelectPiece}
                selectedPieceIndex={gameState.selectedPieceIndex}
                territoryMap={{}}
                winner={gameState.winner}
                theme="shobu"
                status={gameState.status}
                gameMode="shobu"
                shobuState={gameState.shobuState}
                onInvalidShobuClick={handleInvalidClick}
                penteDyingPieces={pushedOffStones}
                isUserTurn={isHumanTurn}
                curlingMode={true}
              />
            </div>
          </main>

          {/* Compact Bottom Phase Instruction & Undo Setup Shot */}
          <footer className="relative z-20 w-full max-w-xl mx-auto px-3 pt-1 pb-3 flex flex-col items-center gap-1.5 shrink-0">
            <p className="text-xs text-center text-sky-100/90 leading-snug max-w-md">
              {warningNotice ? (
                <span className="text-amber-300 font-bold">{warningNotice}</span>
              ) : (
                phasePrompt
              )}
            </p>

            {isHumanTurn && isTakeoutPhase && (
              <button
                type="button"
                onClick={handleCancelSetupShot}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/45 text-rose-200 text-xs font-bold tracking-wide transition-colors active:scale-95 cursor-pointer"
              >
                ↩ Undo Setup shot
              </button>
            )}

            {gameState.winner && dismissedWinOverlay && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startNewMatch()}
                  className="px-4 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-black transition-colors cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('title')}
                  className="px-4 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-sky-300/30 text-sky-100 text-xs font-bold transition-colors cursor-pointer"
                >
                  Title Screen
                </button>
              </div>
            )}
          </footer>
        </>
      )}

      {/* Win / Lose Overlay */}
      {screen === 'playing' && gameState.winner && outcomeMessage && !dismissedWinOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center px-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#07192d]/95 border border-sky-300/35 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-6 text-center flex flex-col items-center">
            <div className="mb-3">
              <CurlingStoneBadge team={gameState.winner === 1 ? 'red' : 'yellow'} size={52} />
            </div>
            <h2
              className={`text-xl sm:text-2xl font-black leading-snug ${
                outcomeMessage.isVictory ? 'text-sky-100' : 'text-rose-200'
              }`}
            >
              {outcomeMessage.headline}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-sky-200/80">
              {outcomeMessage.subline}
            </p>
            <div className="mt-5 w-full flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startNewMatch()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 font-black text-sm tracking-wide cursor-pointer"
              >
                Play Again
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDismissedWinOverlay(true)}
                  className="py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-sky-300/25 text-sky-100 text-xs font-bold cursor-pointer"
                >
                  View Ice
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('title')}
                  className="py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-sky-300/25 text-sky-100 text-xs font-bold cursor-pointer"
                >
                  Title Screen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Rules Modal */}
      {showRulesModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center px-4"
          onClick={() => setShowRulesModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#07192d]/95 border border-sky-300/30 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black text-white">How to Play Curlpush</h2>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-100 font-bold text-sm cursor-pointer"
                aria-label="Close rules"
              >
                ✕
              </button>
            </div>
            <ol className="space-y-2.5 text-xs sm:text-sm text-sky-50/90 leading-relaxed">
              {RULE_LINES.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-sky-500/25 border border-sky-400/40 text-sky-200 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 pt-3 border-t border-sky-300/15 grid grid-cols-2 gap-2 text-xs text-sky-200/85">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-[#153e6a] border border-sky-300/70 shrink-0" />
                <span>Left sheets: Deep blue ice</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-[#eaf5fd] border border-sky-300 shrink-0" />
                <span>Right sheets: White ice</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-sm cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurlpushApp;
