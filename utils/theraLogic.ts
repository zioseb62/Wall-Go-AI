import { Difficulty, PlayerId } from '../types';

export const THERA_BOARD_SIZE = 5;

export interface TheraCoord {
  r: number;
  c: number;
}

export interface TheraWorker {
  id: string; // e.g. 'p1-0', 'p1-1', 'p2-0', 'p2-1'
  playerId: PlayerId;
  index: 0 | 1;
  r: number;
  c: number;
}

export type TheraPhase = 'setup' | 'move' | 'build';

export interface TheraSupply {
  1: number; // Level 1 blocks (22)
  2: number; // Level 2 blocks (18)
  3: number; // Level 3 blocks (14)
  4: number; // Blue domes (18)
}

export interface TheraLastMove {
  type: 'setup' | 'move' | 'build';
  playerId: PlayerId;
  workerId?: string;
  from?: TheraCoord;
  to?: TheraCoord;
  buildAt?: TheraCoord;
  builtLevel?: number;
}

export interface TheraState {
  // 5x5 grid of tower heights: 0 = ground, 1 = L1, 2 = L2, 3 = L3, 4 = L3 + Blue Dome
  levels: number[][];
  workers: TheraWorker[];
  supply: TheraSupply;
  phase: TheraPhase;
  // Tracks the worker that just moved and MUST now build in 'build' phase
  activeWorkerId: string | null;
  // Original coordinate of activeWorkerId before moving (enables animation & local undo-step)
  movedFrom?: TheraCoord | null;
  // Total workers placed so far in setup (0..4)
  setupPlacedCount: number;
  lastMove?: TheraLastMove;
  winner?: PlayerId | null;
  winReason?: 'summit' | 'trapped' | null;
  winningCell?: TheraCoord | null;
}

export interface TheraTurnPlan {
  workerId: string;
  moveTo: TheraCoord;
  buildAt: TheraCoord | null; // null if moveTo immediately wins on Level 3
}

export const createInitialTheraState = (): TheraState => ({
  levels: Array.from({ length: THERA_BOARD_SIZE }, () =>
    Array<number>(THERA_BOARD_SIZE).fill(0)
  ),
  workers: [],
  supply: { 1: 22, 2: 18, 3: 14, 4: 18 },
  phase: 'setup',
  activeWorkerId: null,
  movedFrom: null,
  setupPlacedCount: 0,
  winner: null,
  winReason: null,
  winningCell: null,
});

export const cloneLevels = (levels: number[][]): number[][] =>
  levels.map((row) => [...row]);

export const cloneWorkers = (workers: TheraWorker[]): TheraWorker[] =>
  workers.map((w) => ({ ...w }));

export const sameTheraCoord = (
  a?: TheraCoord | null,
  b?: TheraCoord | null
): boolean => !!a && !!b && a.r === b.r && a.c === b.c;

export const isInsideTheraBoard = (r: number, c: number): boolean =>
  r >= 0 && r < THERA_BOARD_SIZE && c >= 0 && c < THERA_BOARD_SIZE;

export const isAdjacentThera = (a: TheraCoord, b: TheraCoord): boolean => {
  const dr = Math.abs(a.r - b.r);
  const dc = Math.abs(a.c - b.c);
  return (dr > 0 || dc > 0) && dr <= 1 && dc <= 1;
};

export const getWorkerAt = (
  workers: TheraWorker[],
  r: number,
  c: number
): TheraWorker | undefined => workers.find((w) => w.r === r && w.c === c);

export const getPlayerWorkers = (
  workers: TheraWorker[],
  playerId: PlayerId
): TheraWorker[] => workers.filter((w) => w.playerId === playerId);

export const getValidTheraSetupCells = (state: TheraState): TheraCoord[] => {
  if (state.phase !== 'setup' || state.winner) return [];
  const res: TheraCoord[] = [];
  for (let r = 0; r < THERA_BOARD_SIZE; r++) {
    for (let c = 0; c < THERA_BOARD_SIZE; c++) {
      if (!getWorkerAt(state.workers, r, c)) {
        res.push({ r, c });
      }
    }
  }
  return res;
};

export const getValidTheraMovesForWorker = (
  state: TheraState,
  workerId: string
): TheraCoord[] => {
  const worker = state.workers.find((w) => w.id === workerId);
  if (!worker) return [];
  const curLevel = state.levels[worker.r][worker.c];
  const moves: TheraCoord[] = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = worker.r + dr;
      const nc = worker.c + dc;
      if (!isInsideTheraBoard(nr, nc)) continue;
      const targetLevel = state.levels[nr][nc];
      if (targetLevel >= 4) continue; // Dome blocks movement
      if (targetLevel > curLevel + 1) continue; // Can climb at most +1 level
      if (getWorkerAt(state.workers, nr, nc)) continue; // Occupied
      moves.push({ r: nr, c: nc });
    }
  }

  return moves;
};

export const getValidTheraBuildsForWorker = (
  state: TheraState,
  workerId: string
): TheraCoord[] => {
  const worker = state.workers.find((w) => w.id === workerId);
  if (!worker) return [];
  const builds: TheraCoord[] = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = worker.r + dr;
      const nc = worker.c + dc;
      if (!isInsideTheraBoard(nr, nc)) continue;
      const targetLevel = state.levels[nr][nc];
      if (targetLevel >= 4) continue; // Already domed
      const nextLevel = (targetLevel + 1) as 1 | 2 | 3 | 4;
      if (state.supply[nextLevel] <= 0) continue; // Supply exhausted for this tier
      if (getWorkerAt(state.workers, nr, nc)) continue; // Cannot build under a worker
      builds.push({ r: nr, c: nc });
    }
  }

  return builds;
};

export const hasAnyLegalTheraMove = (
  state: TheraState,
  playerId: PlayerId
): boolean => {
  const myWorkers = getPlayerWorkers(state.workers, playerId);
  for (const w of myWorkers) {
    if (getValidTheraMovesForWorker(state, w.id).length > 0) return true;
  }
  return false;
};

/**
 * Places one worker during the 'setup' phase.
 * Each player places 2 workers consecutively (P1 places 2, then P2 places 2).
 */
export const applyTheraSetupPlace = (
  state: TheraState,
  coord: TheraCoord,
  playerId: PlayerId
): { nextState: TheraState; turnCompleted: boolean } | null => {
  if (state.phase !== 'setup' || state.winner) return null;
  if (!isInsideTheraBoard(coord.r, coord.c)) return null;
  if (getWorkerAt(state.workers, coord.r, coord.c)) return null;

  const existingMine = getPlayerWorkers(state.workers, playerId);
  if (existingMine.length >= 2) return null;

  const workerIdx = existingMine.length as 0 | 1;
  const workerId = `p${playerId}-${workerIdx}`;
  const nextWorkers: TheraWorker[] = [
    ...cloneWorkers(state.workers),
    { id: workerId, playerId, index: workerIdx, r: coord.r, c: coord.c },
  ];
  const nextSetupCount = state.setupPlacedCount + 1;
  const placedTwoForPlayer = existingMine.length + 1 >= 2;
  const setupFinished = nextSetupCount >= 4;

  const nextState: TheraState = {
    ...state,
    workers: nextWorkers,
    setupPlacedCount: nextSetupCount,
    phase: setupFinished ? 'move' : 'setup',
    activeWorkerId: null,
    movedFrom: null,
    lastMove: {
      type: 'setup',
      playerId,
      workerId,
      to: { ...coord },
    },
  };

  return {
    nextState,
    turnCompleted: placedTwoForPlayer,
  };
};

/**
 * Moves a worker during the 'move' phase.
 * Moving UP onto Level 3 immediately wins the game!
 */
export const applyTheraMove = (
  state: TheraState,
  workerId: string,
  to: TheraCoord,
  playerId: PlayerId
): { nextState: TheraState; turnCompleted: boolean } | null => {
  if (state.phase !== 'move' || state.winner) return null;
  const worker = state.workers.find((w) => w.id === workerId);
  if (!worker || worker.playerId !== playerId) return null;
  if (!isInsideTheraBoard(to.r, to.c)) return null;
  if (!isAdjacentThera(worker, to)) return null;

  const fromLevel = state.levels[worker.r][worker.c];
  const toLevel = state.levels[to.r][to.c];
  if (toLevel >= 4 || toLevel > fromLevel + 1) return null;
  if (getWorkerAt(state.workers, to.r, to.c)) return null;

  const fromCoord: TheraCoord = { r: worker.r, c: worker.c };
  const nextWorkers = state.workers.map((w) =>
    w.id === workerId ? { ...w, r: to.r, c: to.c } : { ...w }
  );

  // Classic win condition: climbing UP onto Level 3 wins immediately!
  if (fromLevel < 3 && toLevel === 3) {
    return {
      turnCompleted: true,
      nextState: {
        ...state,
        workers: nextWorkers,
        phase: 'move',
        activeWorkerId: null,
        movedFrom: null,
        lastMove: {
          type: 'move',
          playerId,
          workerId,
          from: fromCoord,
          to: { ...to },
        },
        winner: playerId,
        winReason: 'summit',
        winningCell: { ...to },
      },
    };
  }

  const draftAfterMove: TheraState = {
    ...state,
    workers: nextWorkers,
    phase: 'build',
    activeWorkerId: workerId,
    movedFrom: fromCoord,
    lastMove: {
      type: 'move',
      playerId,
      workerId,
      from: fromCoord,
      to: { ...to },
    },
  };

  // Edge case: if after moving there is no legal build available, player loses
  const legalBuilds = getValidTheraBuildsForWorker(draftAfterMove, workerId);
  if (legalBuilds.length === 0) {
    const oppId: PlayerId = playerId === 1 ? 2 : 1;
    return {
      turnCompleted: true,
      nextState: {
        ...draftAfterMove,
        phase: 'move',
        activeWorkerId: null,
        movedFrom: null,
        winner: oppId,
        winReason: 'trapped',
        winningCell: null,
      },
    };
  }

  return {
    turnCompleted: false,
    nextState: draftAfterMove,
  };
};

/**
 * Allows canceling a move before building (local play convenience).
 */
export const cancelTheraMoveBeforeBuild = (
  state: TheraState
): TheraState | null => {
  if (state.phase !== 'build' || !state.activeWorkerId || !state.movedFrom || state.winner) {
    return null;
  }
  const orig = state.movedFrom;
  const restoredWorkers = state.workers.map((w) =>
    w.id === state.activeWorkerId ? { ...w, r: orig.r, c: orig.c } : { ...w }
  );
  return {
    ...state,
    workers: restoredWorkers,
    phase: 'move',
    activeWorkerId: null,
    movedFrom: null,
  };
};

/**
 * Builds a tower tier (or blue dome on Level 3) during the 'build' phase.
 */
export const applyTheraBuild = (
  state: TheraState,
  buildAt: TheraCoord,
  playerId: PlayerId
): { nextState: TheraState; turnCompleted: boolean } | null => {
  if (state.phase !== 'build' || !state.activeWorkerId || state.winner) return null;
  const worker = state.workers.find((w) => w.id === state.activeWorkerId);
  if (!worker || worker.playerId !== playerId) return null;
  if (!isInsideTheraBoard(buildAt.r, buildAt.c)) return null;
  if (!isAdjacentThera(worker, buildAt)) return null;
  if (getWorkerAt(state.workers, buildAt.r, buildAt.c)) return null;

  const curLevel = state.levels[buildAt.r][buildAt.c];
  if (curLevel >= 4) return null;
  const nextLevel = (curLevel + 1) as 1 | 2 | 3 | 4;
  if (state.supply[nextLevel] <= 0) return null;

  const nextLevels = cloneLevels(state.levels);
  nextLevels[buildAt.r][buildAt.c] = nextLevel;

  const nextSupply: TheraSupply = {
    ...state.supply,
    [nextLevel]: state.supply[nextLevel] - 1,
  };

  const nextPlayerId: PlayerId = playerId === 1 ? 2 : 1;
  const draftState: TheraState = {
    ...state,
    levels: nextLevels,
    supply: nextSupply,
    phase: 'move',
    activeWorkerId: null,
    movedFrom: null,
    lastMove: {
      type: 'build',
      playerId,
      workerId: worker.id,
      from: state.movedFrom ? { ...state.movedFrom } : undefined,
      to: { r: worker.r, c: worker.c },
      buildAt: { ...buildAt },
      builtLevel: nextLevel,
    },
  };

  // Check if opponent is trapped with no legal moves at start of their turn
  if (!hasAnyLegalTheraMove(draftState, nextPlayerId)) {
    return {
      turnCompleted: true,
      nextState: {
        ...draftState,
        winner: playerId,
        winReason: 'trapped',
        winningCell: null,
      },
    };
  }

  return {
    turnCompleted: true,
    nextState: draftState,
  };
};

// ============================================================================
// AI ENGINE FOR THERA TOWERS
// ============================================================================

const CENTER_WEIGHTS = [
  [0, 6, 9, 6, 0],
  [6, 18, 24, 18, 6],
  [9, 24, 32, 24, 9],
  [6, 18, 24, 18, 6],
  [0, 6, 9, 6, 0],
];

const LEVEL_VALUE = [0, 90, 350, 10000];

/**
 * Evaluates a Thera Towers board state from `perspectivePlayer`'s point of view,
 * assuming `nextTurnPlayer` is about to move.
 */
export const evaluateTheraState = (
  state: TheraState,
  perspectivePlayer: PlayerId,
  nextTurnPlayer: PlayerId
): number => {
  const opp: PlayerId = perspectivePlayer === 1 ? 2 : 1;

  if (state.winner === perspectivePlayer) return 100000;
  if (state.winner === opp) return -100000;

  let score = 0;

  const myWorkers = getPlayerWorkers(state.workers, perspectivePlayer);
  const oppWorkers = getPlayerWorkers(state.workers, opp);

  // Track unique Level-3 winning threats for each player
  const myL3Threats = new Set<string>();
  const oppL3Threats = new Set<string>();

  let myTotalMoves = 0;
  let oppTotalMoves = 0;
  let myCanDomeThreat = false;
  let oppCanDomeThreat = false;

  const evaluateSide = (
    workers: TheraWorker[],
    sign: number,
    l3Set: Set<string>
  ): { totalMoves: number; trappedCount: number; onL2Count: number } => {
    let totalMoves = 0;
    let trappedCount = 0;
    let onL2Count = 0;

    for (const w of workers) {
      const h = state.levels[w.r][w.c];
      score += sign * LEVEL_VALUE[h];
      score += sign * CENTER_WEIGHTS[w.r][w.c];
      if (h === 2) onL2Count++;

      let wMoves = 0;
      let climbOps = 0;
      let adjacentL2 = 0;

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = w.r + dr;
          const nc = w.c + dc;
          if (!isInsideTheraBoard(nr, nc)) continue;
          const nh = state.levels[nr][nc];
          if (nh >= 4) continue;
          const occ = getWorkerAt(state.workers, nr, nc);
          if (!occ && nh <= h + 1) {
            wMoves++;
            if (nh === 3 && h === 2) {
              l3Set.add(`${nr},${nc}`);
            } else if (nh === h + 1) {
              climbOps++;
              if (nh === 2) score += sign * 95;
              else if (nh === 1) score += sign * 28;
            }
          }
          if (!occ && nh === 2 && h >= 1) {
            adjacentL2++;
          }
        }
      }

      totalMoves += wMoves;
      if (wMoves === 0) {
        trappedCount++;
        score -= sign * 150;
      } else if (wMoves === 1) {
        score -= sign * 42;
      } else {
        score += sign * wMoves * 14;
      }

      score += sign * climbOps * 20;
      score += sign * adjacentL2 * 30;
    }

    // Bonus for having both workers at height or coordinated
    if (onL2Count === 2) score += sign * 240;
    if (workers.length === 2) {
      const dist = Math.max(
        Math.abs(workers[0].r - workers[1].r),
        Math.abs(workers[0].c - workers[1].c)
      );
      if (dist >= 1 && dist <= 2) score += sign * 24;
    }

    return { totalMoves, trappedCount, onL2Count };
  };

  const myInfo = evaluateSide(myWorkers, 1, myL3Threats);
  const oppInfo = evaluateSide(oppWorkers, -1, oppL3Threats);

  myTotalMoves = myInfo.totalMoves;
  oppTotalMoves = oppInfo.totalMoves;

  if (nextTurnPlayer === perspectivePlayer && myTotalMoves === 0) {
    return -95000;
  }
  if (nextTurnPlayer === opp && oppTotalMoves === 0) {
    return 95000;
  }

  // Immediate 1-turn summit threat detection (critical in Santorini)
  if (myL3Threats.size > 0) {
    if (nextTurnPlayer === perspectivePlayer) {
      return 85000; // Unstoppable win right now
    }
    if (myL3Threats.size >= 2) {
      // Fork! Opponent can only dome one L3 at a time (unless they win first)
      score += 24000;
    } else {
      // Check if opponent can even reach/dome our single L3 cell on their turn
      const [tr, tc] = Array.from(myL3Threats)[0].split(',').map(Number);
      for (const ow of oppWorkers) {
        if (Math.max(Math.abs(ow.r - tr), Math.abs(ow.c - tc)) <= 2) {
          oppCanDomeThreat = true;
          break;
        }
      }
      score += oppCanDomeThreat ? 520 : 18000;
    }
  }

  if (oppL3Threats.size > 0) {
    if (nextTurnPlayer === opp) {
      return -85000; // Opponent wins immediately
    }
    if (oppL3Threats.size >= 2) {
      score -= 24000;
    } else {
      const [tr, tc] = Array.from(oppL3Threats)[0].split(',').map(Number);
      for (const mw of myWorkers) {
        if (Math.max(Math.abs(mw.r - tr), Math.abs(mw.c - tc)) <= 2) {
          myCanDomeThreat = true;
          break;
        }
      }
      score -= myCanDomeThreat ? 560 : 18000;
    }
  }

  // Proximity to opponent high workers (staying within dome-blocking range)
  for (const ow of oppWorkers) {
    const oh = state.levels[ow.r][ow.c];
    if (oh >= 1) {
      let minDist = 10;
      for (const mw of myWorkers) {
        const d = Math.max(Math.abs(mw.r - ow.r), Math.abs(mw.c - ow.c));
        if (d < minDist) minDist = d;
      }
      if (oh === 2 && minDist > 2) {
        score -= 220; // Dangerous to leave an opponent L2 worker unguarded
      } else if (minDist <= 2) {
        score += oh * 35;
      }
    }
  }

  // Slight tempo bonus for the side to move
  score += nextTurnPlayer === perspectivePlayer ? 35 : -35;

  return score;
};

interface TheraTurnOutcome {
  plan: TheraTurnPlan;
  stateAfter: TheraState;
  quickScore: number;
}

const generateAllTheraTurnOutcomes = (
  state: TheraState,
  playerId: PlayerId
): TheraTurnOutcome[] => {
  const oppId: PlayerId = playerId === 1 ? 2 : 1;
  const myWorkers = getPlayerWorkers(state.workers, playerId);
  const outcomes: TheraTurnOutcome[] = [];

  for (const w of myWorkers) {
    const moves = getValidTheraMovesForWorker(state, w.id);
    for (const moveTo of moves) {
      const moveRes = applyTheraMove(state, w.id, moveTo, playerId);
      if (!moveRes) continue;

      if (moveRes.turnCompleted) {
        // Immediate Level-3 summit win or trapped loss
        const plan: TheraTurnPlan = { workerId: w.id, moveTo, buildAt: null };
        const qScore =
          moveRes.nextState.winner === playerId
            ? 100000
            : evaluateTheraState(moveRes.nextState, playerId, oppId);
        outcomes.push({ plan, stateAfter: moveRes.nextState, quickScore: qScore });
        if (moveRes.nextState.winner === playerId) {
          // Return immediately on winning summit!
          return [outcomes[outcomes.length - 1]];
        }
        continue;
      }

      const builds = getValidTheraBuildsForWorker(moveRes.nextState, w.id);
      for (const buildAt of builds) {
        const buildRes = applyTheraBuild(moveRes.nextState, buildAt, playerId);
        if (!buildRes) continue;
        const qScore = evaluateTheraState(buildRes.nextState, playerId, oppId);
        outcomes.push({
          plan: { workerId: w.id, moveTo, buildAt },
          stateAfter: buildRes.nextState,
          quickScore: qScore,
        });
      }
    }
  }

  outcomes.sort((a, b) => b.quickScore - a.quickScore);
  return outcomes;
};

const alphaBetaThera = (
  state: TheraState,
  depth: number,
  alpha: number,
  beta: number,
  currentTurnPlayer: PlayerId,
  aiPlayerId: PlayerId,
  beamWidth: number,
  deadlineMs: number
): number => {
  const oppId: PlayerId = aiPlayerId === 1 ? 2 : 1;
  if (state.winner === aiPlayerId) return 100000 + depth * 100;
  if (state.winner === oppId) return -100000 - depth * 100;

  if (depth <= 0 || Date.now() >= deadlineMs) {
    return evaluateTheraState(state, aiPlayerId, currentTurnPlayer);
  }

  const outcomes = generateAllTheraTurnOutcomes(state, currentTurnPlayer);
  if (outcomes.length === 0) {
    return currentTurnPlayer === aiPlayerId ? -95000 - depth * 50 : 95000 + depth * 50;
  }

  const branch = outcomes.slice(0, beamWidth);
  const nextTurnPlayer: PlayerId = currentTurnPlayer === 1 ? 2 : 1;
  const isMaximizing = currentTurnPlayer === aiPlayerId;

  if (isMaximizing) {
    let best = -Infinity;
    for (const o of branch) {
      const val = alphaBetaThera(
        o.stateAfter,
        depth - 1,
        alpha,
        beta,
        nextTurnPlayer,
        aiPlayerId,
        Math.max(8, beamWidth - 2),
        deadlineMs
      );
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const o of branch) {
      const val = alphaBetaThera(
        o.stateAfter,
        depth - 1,
        alpha,
        beta,
        nextTurnPlayer,
        aiPlayerId,
        Math.max(8, beamWidth - 2),
        deadlineMs
      );
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
};

/**
 * Picks an optimal starting cell during the 'setup' phase.
 */
export const getBestTheraSetupCell = (
  state: TheraState,
  aiPlayerId: PlayerId,
  difficulty: Difficulty
): TheraCoord | null => {
  const valid = getValidTheraSetupCells(state);
  if (valid.length === 0) return null;

  const oppId: PlayerId = aiPlayerId === 1 ? 2 : 1;
  const myWorkers = getPlayerWorkers(state.workers, aiPlayerId);
  const oppWorkers = getPlayerWorkers(state.workers, oppId);

  const scored = valid.map((cell) => {
    let s = CENTER_WEIGHTS[cell.r][cell.c] * 2;
    // Prefer spacing own 2 workers at distance 2 so they cover the board well
    for (const mw of myWorkers) {
      const d = Math.max(Math.abs(mw.r - cell.r), Math.abs(mw.c - cell.c));
      if (d === 2) s += 26;
      else if (d === 1) s += 8;
      else s -= 10;
    }
    // If opponent already placed workers, position 1 worker nearby to shadow/contest
    for (const ow of oppWorkers) {
      const d = Math.max(Math.abs(ow.r - cell.r), Math.abs(ow.c - cell.c));
      if (d === 1) s += 16;
      else if (d === 2) s += 10;
    }
    // Small variety so openings stay fresh
    const jitter =
      difficulty === 'facile'
        ? Math.random() * 45
        : difficulty === 'normale'
          ? Math.random() * 20
          : Math.random() * 6;
    return { cell, score: s + jitter };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].cell;
};

/**
 * Picks the best full (workerId, moveTo, buildAt) turn for the AI during 'move' phase.
 */
export const getBestTheraTurnForAI = (
  state: TheraState,
  aiPlayerId: PlayerId,
  difficulty: Difficulty
): TheraTurnPlan | null => {
  if (state.phase !== 'move' || state.winner) return null;
  const oppId: PlayerId = aiPlayerId === 1 ? 2 : 1;
  const outcomes = generateAllTheraTurnOutcomes(state, aiPlayerId);
  if (outcomes.length === 0) return null;

  // Always take an immediate Level-3 win (except 15% chance to miss on facile if not trivial)
  const immediateWin = outcomes.find((o) => o.stateAfter.winner === aiPlayerId);
  if (immediateWin) {
    return immediateWin.plan;
  }

  if (difficulty === 'facile') {
    const pool = outcomes.slice(0, Math.min(6, outcomes.length));
    return pool[Math.floor(Math.random() * pool.length)].plan;
  }

  let depth = 1;
  let beamWidth = 14;
  let timeBudgetMs = 120;

  if (difficulty === 'normale') {
    depth = 1;
    beamWidth = 12;
    timeBudgetMs = 80;
  } else if (difficulty === 'difficile') {
    depth = 2;
    beamWidth = 15;
    timeBudgetMs = 180;
  } else if (difficulty === 'estrema') {
    depth = 3;
    beamWidth = 14;
    timeBudgetMs = 240;
  } else if (difficulty === 'maestro') {
    depth = 3;
    beamWidth = 18;
    timeBudgetMs = 320;
  }

  const deadlineMs = Date.now() + timeBudgetMs;
  const candidates = outcomes.slice(0, beamWidth);

  let bestOutcome = candidates[0];
  let bestVal = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const cand of candidates) {
    const val = alphaBetaThera(
      cand.stateAfter,
      depth - 1,
      alpha,
      beta,
      oppId,
      aiPlayerId,
      beamWidth,
      deadlineMs
    );
    const jitter = difficulty === 'normale' ? (Math.random() * 28 - 14) : 0;
    const adjusted = val + jitter;
    if (adjusted > bestVal) {
      bestVal = adjusted;
      bestOutcome = cand;
    }
    if (val > alpha) alpha = val;
    if (Date.now() >= deadlineMs) break;
  }

  return bestOutcome.plan;
};

/**
 * Fallback helper: picks the best build cell if AI resumes directly in 'build' phase.
 */
export const getBestTheraBuildForAI = (
  state: TheraState,
  aiPlayerId: PlayerId,
  difficulty: Difficulty
): TheraCoord | null => {
  if (state.phase !== 'build' || !state.activeWorkerId || state.winner) return null;
  const builds = getValidTheraBuildsForWorker(state, state.activeWorkerId);
  if (builds.length === 0) return null;

  const oppId: PlayerId = aiPlayerId === 1 ? 2 : 1;
  let bestBuild = builds[0];
  let bestVal = -Infinity;
  const deadlineMs = Date.now() + 140;
  const searchDepth =
    difficulty === 'facile' ? 0 : difficulty === 'normale' ? 1 : 2;

  for (const b of builds) {
    const res = applyTheraBuild(state, b, aiPlayerId);
    if (!res) continue;
    const val =
      searchDepth === 0
        ? evaluateTheraState(res.nextState, aiPlayerId, oppId)
        : alphaBetaThera(
            res.nextState,
            searchDepth - 1,
            -Infinity,
            Infinity,
            oppId,
            aiPlayerId,
            12,
            deadlineMs
          );
    if (val > bestVal) {
      bestVal = val;
      bestBuild = b;
    }
  }

  return bestBuild;
};
