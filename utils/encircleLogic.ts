import { Difficulty, PlayerId } from "../types";

export type EncircleUnitType =
  | "hq"       // Ape regina -> Quartier Generale
  | "recon"    // Formica -> Ricognitore
  | "mortar"   // Cavalletta -> Artiglieria / Mortaio
  | "commando" // Ragno -> Commando
  | "tank"     // Scarabeo -> Carro Armato
  | "drone"    // Zanzara (esp.) -> Drone
  | "heli"     // Coccinella (esp.) -> Elicottero
  | "crane";   // Onisco (esp.) -> Gru di Recupero

export interface HexCoord {
  q: number;
  r: number;
}

export interface EncirclePiece {
  id: string;
  owner: 1 | 2;
  type: EncircleUnitType;
}

export type EncircleAction =
  | { kind: "place"; unitType: EncircleUnitType; to: HexCoord }
  | { kind: "move"; pieceId: string; from: HexCoord; to: HexCoord }
  | { kind: "crane"; operatorId: string; operatorPos: HexCoord; targetId: string; from: HexCoord; to: HexCoord }
  | { kind: "pass" };

export interface EncircleState {
  /** Map from "q,r" to stack of pieces (index 0 = bottom, last = top) */
  board: Record<string, EncirclePiece[]>;
  /** Remaining pieces in reserve per player */
  reserves: Record<1 | 2, Record<EncircleUnitType, number>>;
  /** Whether the 3 expansion units (drone, heli, crane) are active */
  expansionsEnabled: boolean;
  /** Number of turns taken by each player (used for 4th-turn HQ placement rule) */
  playerTurns: Record<1 | 2, number>;
  /** ID of piece moved/placed/repositioned on the previous turn (for Crane stun rule) */
  lastMovedPieceId: string | null;
  /** Whether the previous turn was a crane special ability (stun applies to target) */
  lastMoveWasCrane: boolean;
  /** Last action metadata for board highlights & animations */
  lastAction?: {
    kind: "place" | "move" | "crane" | "pass";
    playerId: 1 | 2;
    unitType?: EncircleUnitType;
    from?: HexCoord;
    to?: HexCoord;
    operatorPos?: HexCoord;
    timestamp: number;
  };
  /** Consecutive pass counter to detect mutual stalemate */
  consecutivePasses: number;
  /** Winner or draw */
  winner: PlayerId | "draw" | null;
  winReason?: "encircled" | "mutual_encirclement" | "stalemate" | null;
  /** Highlighted surrounded HQ coordinate(s) at game end */
  surroundedHQs?: HexCoord[];
  /** Counter for generating unique piece IDs */
  nextPieceSeq: number;
}

/** 6 axial hex directions in clockwise order (pointy-top hexes) */
export const HEX_DIRS: HexCoord[] = [
  { q: 1, r: 0 },   // E
  { q: 1, r: -1 },  // NE
  { q: 0, r: -1 },  // NW
  { q: -1, r: 0 },  // W
  { q: -1, r: 1 },  // SW
  { q: 0, r: 1 },   // SE
];

export const ALL_UNIT_TYPES: EncircleUnitType[] = [
  "hq",
  "tank",
  "recon",
  "mortar",
  "commando",
  "drone",
  "heli",
  "crane",
];

export const STANDARD_RESERVE: Record<EncircleUnitType, number> = {
  hq: 1,
  tank: 2,
  recon: 3,
  mortar: 3,
  commando: 2,
  drone: 0,
  heli: 0,
  crane: 0,
};

export const EXPANSION_RESERVE: Record<EncircleUnitType, number> = {
  hq: 1,
  tank: 2,
  recon: 3,
  mortar: 3,
  commando: 2,
  drone: 1,
  heli: 1,
  crane: 1,
};

export function hexKey(c: HexCoord): string {
  return `${c.q},${c.r}`;
}

export function parseHexKey(key: string): HexCoord {
  const [q, r] = key.split(",").map(Number);
  return { q, r };
}

export function sameHex(a: HexCoord | null | undefined, b: HexCoord | null | undefined): boolean {
  return Boolean(a && b && a.q === b.q && a.r === b.r);
}

export function hexNeighbors(c: HexCoord): HexCoord[] {
  return HEX_DIRS.map((d) => ({ q: c.q + d.q, r: c.r + d.r }));
}

export function hexDistance(a: HexCoord, b: HexCoord): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = -a.q - a.r - (-b.q - b.r);
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds));
}

export function createInitialEncircleState(expansionsEnabled = true): EncircleState {
  const template = expansionsEnabled ? EXPANSION_RESERVE : STANDARD_RESERVE;
  return {
    board: {},
    reserves: {
      1: { ...template },
      2: { ...template },
    },
    expansionsEnabled,
    playerTurns: { 1: 0, 2: 0 },
    lastMovedPieceId: null,
    lastMoveWasCrane: false,
    consecutivePasses: 0,
    winner: null,
    winReason: null,
    surroundedHQs: [],
    nextPieceSeq: 1,
  };
}

export function getStack(board: Record<string, EncirclePiece[]>, c: HexCoord): EncirclePiece[] {
  return board[hexKey(c)] || [];
}

export function getTopPiece(board: Record<string, EncirclePiece[]>, c: HexCoord): EncirclePiece | null {
  const st = board[hexKey(c)];
  return st && st.length > 0 ? st[st.length - 1] : null;
}

export function getStackHeight(board: Record<string, EncirclePiece[]>, c: HexCoord): number {
  return (board[hexKey(c)] || []).length;
}

export function findHQCoord(board: Record<string, EncirclePiece[]>, owner: 1 | 2): HexCoord | null {
  for (const key of Object.keys(board)) {
    const stack = board[key];
    if (!stack || stack.length === 0) continue;
    for (const p of stack) {
      if (p.owner === owner && p.type === "hq") {
        return parseHexKey(key);
      }
    }
  }
  return null;
}

export function countHQSurround(board: Record<string, EncirclePiece[]>, owner: 1 | 2): number {
  const hq = findHQCoord(board, owner);
  if (!hq) return 0;
  let count = 0;
  for (const n of hexNeighbors(hq)) {
    if (getStackHeight(board, n) > 0) count++;
  }
  return count;
}

export function isHQPlaced(state: EncircleState, owner: 1 | 2): boolean {
  return state.reserves[owner].hq === 0;
}

export function mustPlaceHQNow(state: EncircleState, owner: 1 | 2): boolean {
  return state.playerTurns[owner] >= 3 && state.reserves[owner].hq > 0;
}

/**
 * Checks if all occupied hexes in `board` form a single connected component,
 * optionally ignoring one hex key (used to test removing a ground-level piece).
 */
export function isFormationConnected(
  board: Record<string, EncirclePiece[]>,
  excludeKey?: string
): boolean {
  const keys = Object.keys(board).filter(
    (k) => k !== excludeKey && board[k] && board[k].length > 0
  );
  if (keys.length <= 1) return true;

  const keySet = new Set(keys);
  const visited = new Set<string>();
  const queue: string[] = [keys[0]];
  visited.add(keys[0]);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const coord = parseHexKey(curr);
    for (const n of hexNeighbors(coord)) {
      const nk = hexKey(n);
      if (keySet.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        queue.push(nk);
      }
    }
  }

  return visited.size === keys.length;
}

/**
 * Computes the set of hex keys whose ground-level removal would split the formation.
 */
export function getArticulationKeys(board: Record<string, EncirclePiece[]>): Set<string> {
  const occupied = Object.keys(board).filter((k) => board[k] && board[k].length > 0);
  const result = new Set<string>();
  if (occupied.length <= 2) return result;
  for (const k of occupied) {
    if (board[k].length === 1 && !isFormationConnected(board, k)) {
      result.add(k);
    }
  }
  return result;
}

/**
 * Returns the two common neighbors of adjacent hexes `from` and `to`.
 */
function getCommonNeighbors(from: HexCoord, to: HexCoord): [HexCoord, HexCoord] | null {
  const dq = to.q - from.q;
  const dr = to.r - from.r;
  const dirIdx = HEX_DIRS.findIndex((d) => d.q === dq && d.r === dr);
  if (dirIdx === -1) return null;
  const leftDir = HEX_DIRS[(dirIdx + 5) % 6];
  const rightDir = HEX_DIRS[(dirIdx + 1) % 6];
  return [
    { q: from.q + leftDir.q, r: from.r + leftDir.r },
    { q: from.q + rightDir.q, r: from.r + rightDir.r },
  ];
}

/**
 * Checks whether a ground-level piece can slide from `from` to adjacent empty `to`
 * assuming `originKey` is currently empty (the piece is in motion).
 * Requires:
 *  - `to` is empty
 *  - Freedom to move: NOT both common neighbors occupied
 *  - Continuous contact: AT LEAST ONE common neighbor occupied
 */
function canSlideGroundStep(
  board: Record<string, EncirclePiece[]>,
  from: HexCoord,
  to: HexCoord,
  originKey: string
): boolean {
  const toKey = hexKey(to);
  if (toKey !== originKey && getStackHeight(board, to) > 0) return false;
  const flanks = getCommonNeighbors(from, to);
  if (!flanks) return false;

  const isOcc = (c: HexCoord) => {
    const k = hexKey(c);
    if (k === originKey) return false;
    return getStackHeight(board, c) > 0;
  };

  const leftOcc = isOcc(flanks[0]);
  const rightOcc = isOcc(flanks[1]);

  // Exactly one flank occupied => gate is open AND piece stays in contact with the formation
  return leftOcc !== rightOcc;
}

/**
 * Checks whether an elevated/climbing step between `from` (at height index `fromLevel`, 0-based)
 * and `to` (landing on stack of height `toHeight`) passes the freedom-to-move gate.
 */
function canSlideElevatedStep(
  board: Record<string, EncirclePiece[]>,
  from: HexCoord,
  to: HexCoord,
  originKey: string
): boolean {
  const flanks = getCommonNeighbors(from, to);
  if (!flanks) return false;

  const effHeight = (c: HexCoord) => {
    const k = hexKey(c);
    const h = getStackHeight(board, c);
    return k === originKey ? Math.max(0, h - 1) : h;
  };

  const fromRemain = effHeight(from); // level piece is leaving from
  const toHeight = effHeight(to);     // level piece is landing on
  const transitionLevel = Math.max(fromRemain, toHeight);

  const leftH = effHeight(flanks[0]);
  const rightH = effHeight(flanks[1]);

  // Gate blocks if BOTH flanks are strictly taller than transitionLevel
  if (leftH > transitionLevel && rightH > transitionLevel) return false;

  // If moving ground-to-ground (both 0), must also maintain contact with the formation
  if (fromRemain === 0 && toHeight === 0) {
    return leftH > 0 || rightH > 0;
  }

  return true;
}

/** Legal placement coordinates for `owner` */
export function getValidPlacementCoords(state: EncircleState, owner: 1 | 2): HexCoord[] {
  const occupiedKeys = Object.keys(state.board).filter(
    (k) => state.board[k] && state.board[k].length > 0
  );

  // First piece of the entire game -> origin (0, 0)
  if (occupiedKeys.length === 0) {
    return [{ q: 0, r: 0 }];
  }

  // Second piece of the entire game -> any neighbor of the first piece
  if (occupiedKeys.length === 1) {
    return hexNeighbors(parseHexKey(occupiedKeys[0]));
  }

  // Standard placement: empty hex adjacent to >=1 friendly top piece and 0 enemy top pieces
  const candidateMap = new Map<string, HexCoord>();
  for (const k of occupiedKeys) {
    const top = state.board[k][state.board[k].length - 1];
    if (top.owner !== owner) continue;
    const coord = parseHexKey(k);
    for (const n of hexNeighbors(coord)) {
      const nk = hexKey(n);
      if (getStackHeight(state.board, n) > 0 || candidateMap.has(nk)) continue;

      let touchesEnemy = false;
      for (const nn of hexNeighbors(n)) {
        const nnTop = getTopPiece(state.board, nn);
        if (nnTop && nnTop.owner !== owner) {
          touchesEnemy = true;
          break;
        }
      }
      if (!touchesEnemy) {
        candidateMap.set(nk, n);
      }
    }
  }

  return Array.from(candidateMap.values());
}

/** Computes destination hexes for a piece moving as `asType` from `from` */
function getMoveDestinationsAsType(
  board: Record<string, EncirclePiece[]>,
  from: HexCoord,
  asType: EncircleUnitType
): HexCoord[] {
  const originKey = hexKey(from);
  const stack = board[originKey] || [];
  const isElevated = stack.length > 1;
  const results = new Map<string, HexCoord>();

  if (asType === "hq" || asType === "crane") {
    for (const n of hexNeighbors(from)) {
      if (canSlideGroundStep(board, from, n, originKey)) {
        results.set(hexKey(n), n);
      }
    }
  } else if (asType === "tank") {
    for (const n of hexNeighbors(from)) {
      if (canSlideElevatedStep(board, from, n, originKey)) {
        results.set(hexKey(n), n);
      }
    }
  } else if (asType === "mortar") {
    // Jump in straight line over >=1 occupied hexes to first empty hex
    for (const dir of HEX_DIRS) {
      let step = 1;
      let curr: HexCoord = { q: from.q + dir.q, r: from.r + dir.r };
      if (getStackHeight(board, curr) === 0) continue; // must jump over at least 1 piece
      while (getStackHeight(board, curr) > 0) {
        step++;
        curr = { q: from.q + dir.q * step, r: from.r + dir.r * step };
      }
      results.set(hexKey(curr), curr);
    }
  } else if (asType === "recon") {
    // BFS all reachable ground slides along the perimeter
    const visited = new Set<string>([originKey]);
    const queue: HexCoord[] = [from];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const n of hexNeighbors(curr)) {
        const nk = hexKey(n);
        if (visited.has(nk)) continue;
        if (canSlideGroundStep(board, curr, n, originKey)) {
          visited.add(nk);
          results.set(nk, n);
          queue.push(n);
        }
      }
    }
  } else if (asType === "commando") {
    // Exact 3-step ground slide without revisiting any hex along the path
    const dfs = (curr: HexCoord, depth: number, visited: Set<string>) => {
      if (depth === 3) {
        results.set(hexKey(curr), curr);
        return;
      }
      for (const n of hexNeighbors(curr)) {
        const nk = hexKey(n);
        if (visited.has(nk)) continue;
        if (canSlideGroundStep(board, curr, n, originKey)) {
          visited.add(nk);
          dfs(n, depth + 1, visited);
          visited.delete(nk);
        }
      }
    };
    dfs(from, 0, new Set<string>([originKey]));
  } else if (asType === "heli") {
    // Step 1: climb onto an adjacent occupied hex
    // Step 2: move to another adjacent occupied hex (not origin)
    // Step 3: descend onto an adjacent empty hex (not origin)
    for (const s1 of hexNeighbors(from)) {
      const s1Key = hexKey(s1);
      if (getStackHeight(board, s1) === 0) continue;
      // Check elevated gate from ground onto s1
      const flanks1 = getCommonNeighbors(from, s1);
      if (flanks1) {
        const h1 = getStackHeight(board, s1);
        const lh = hexKey(flanks1[0]) === originKey ? 0 : getStackHeight(board, flanks1[0]);
        const rh = hexKey(flanks1[1]) === originKey ? 0 : getStackHeight(board, flanks1[1]);
        if (lh > h1 && rh > h1) continue;
      }

      for (const s2 of hexNeighbors(s1)) {
        const s2Key = hexKey(s2);
        if (s2Key === originKey || getStackHeight(board, s2) === 0) continue;
        const flanks2 = getCommonNeighbors(s1, s2);
        if (flanks2) {
          const hMax = Math.max(getStackHeight(board, s1), getStackHeight(board, s2));
          const lh = hexKey(flanks2[0]) === originKey ? 0 : getStackHeight(board, flanks2[0]);
          const rh = hexKey(flanks2[1]) === originKey ? 0 : getStackHeight(board, flanks2[1]);
          if (lh > hMax && rh > hMax) continue;
        }

        for (const s3 of hexNeighbors(s2)) {
          const s3Key = hexKey(s3);
          if (s3Key === originKey || getStackHeight(board, s3) > 0) continue;
          const flanks3 = getCommonNeighbors(s2, s3);
          if (flanks3) {
            const h2 = getStackHeight(board, s2);
            const lh = hexKey(flanks3[0]) === originKey ? 0 : getStackHeight(board, flanks3[0]);
            const rh = hexKey(flanks3[1]) === originKey ? 0 : getStackHeight(board, flanks3[1]);
            if (lh > h2 && rh > h2) continue;
          }
          results.set(s3Key, s3);
        }
      }
    }
  } else if (asType === "drone") {
    // If elevated (on top of another piece), Drone moves strictly like a Tank until it descends
    if (isElevated) {
      return getMoveDestinationsAsType(board, from, "tank");
    }
    // At ground level, copies movement of every adjacent top piece (except other Drones)
    const copiedTypes = new Set<EncircleUnitType>();
    for (const n of hexNeighbors(from)) {
      const top = getTopPiece(board, n);
      if (top && top.type !== "drone") {
        copiedTypes.add(top.type);
      }
    }
    for (const copied of copiedTypes) {
      for (const dest of getMoveDestinationsAsType(board, from, copied)) {
        results.set(hexKey(dest), dest);
      }
    }
  }

  return Array.from(results.values());
}

/**
 * Returns all valid move destinations for the top piece at `from`,
 * respecting HQ placement, stun rule, and single-formation rule.
 */
export function getValidMovesForPieceAt(
  state: EncircleState,
  from: HexCoord,
  owner: 1 | 2
): HexCoord[] {
  if (state.winner) return [];
  if (!isHQPlaced(state, owner)) return [];

  const key = hexKey(from);
  const stack = state.board[key];
  if (!stack || stack.length === 0) return [];
  const top = stack[stack.length - 1];
  if (top.owner !== owner) return [];

  // Stunned by Crane on immediately preceding turn
  if (state.lastMoveWasCrane && state.lastMovedPieceId === top.id) {
    return [];
  }

  // Single-formation rule: if on ground level, removing it cannot split the formation
  if (stack.length === 1 && !isFormationConnected(state.board, key)) {
    return [];
  }

  return getMoveDestinationsAsType(state.board, from, top.type);
}

/**
 * Checks whether the top piece at `operatorPos` can activate the Crane Reposition ability.
 * True if:
 *  - It belongs to `owner`, HQ is placed, not stunned by Crane on previous turn
 *  - It is a `crane` at ground level (height 1), OR a `drone` at ground level adjacent to a top-level `crane`
 */
export function canUseCraneAbilityAt(
  state: EncircleState,
  operatorPos: HexCoord,
  owner: 1 | 2
): boolean {
  if (state.winner || !isHQPlaced(state, owner)) return false;
  const stack = getStack(state.board, operatorPos);
  if (stack.length !== 1) return false; // Crane/Drone must be at ground level (not stacked on top, not pinned under)
  const top = stack[0];
  if (top.owner !== owner) return false;
  if (state.lastMoveWasCrane && state.lastMovedPieceId === top.id) return false;

  if (top.type === "crane") return true;
  if (top.type === "drone") {
    for (const n of hexNeighbors(operatorPos)) {
      const adj = getTopPiece(state.board, n);
      if (adj && adj.type === "crane") return true;
    }
  }
  return false;
}

/**
 * Returns all valid Crane special-ability actions originating from `operatorPos`.
 */
export function getValidCraneActionsFrom(
  state: EncircleState,
  operatorPos: HexCoord,
  owner: 1 | 2
): Extract<EncircleAction, { kind: "crane" }>[] {
  if (!canUseCraneAbilityAt(state, operatorPos, owner)) return [];
  const opStack = getStack(state.board, operatorPos);
  const operator = opStack[0];
  const opHeight = opStack.length; // 1

  const actions: Extract<EncircleAction, { kind: "crane" }>[] = [];
  const adjHexes = hexNeighbors(operatorPos);

  // Eligible empty drop hexes adjacent to operator (checking elevated drop gate)
  const validDropHexes: HexCoord[] = [];
  for (const dest of adjHexes) {
    if (getStackHeight(state.board, dest) > 0) continue;
    const flanks = getCommonNeighbors(operatorPos, dest);
    if (flanks) {
      const lh = getStackHeight(state.board, flanks[0]);
      const rh = getStackHeight(state.board, flanks[1]);
      if (lh > opHeight && rh > opHeight) continue;
    }
    validDropHexes.push(dest);
  }

  if (validDropHexes.length === 0) return [];

  for (const targetPos of adjHexes) {
    const tKey = hexKey(targetPos);
    const tStack = state.board[tKey];
    if (!tStack || tStack.length !== 1) continue; // Cannot lift stacked pieces or empty hexes
    const targetPiece = tStack[0];

    // Cannot reposition the piece that was moved/placed on the immediately preceding turn
    if (state.lastMovedPieceId === targetPiece.id) continue;

    // Lifting target must not break the Single Formation
    if (!isFormationConnected(state.board, tKey)) continue;

    // Gate check lifting target up onto operator
    const liftFlanks = getCommonNeighbors(targetPos, operatorPos);
    if (liftFlanks) {
      const lh = getStackHeight(state.board, liftFlanks[0]);
      const rh = getStackHeight(state.board, liftFlanks[1]);
      if (lh > opHeight && rh > opHeight) continue;
    }

    for (const dest of validDropHexes) {
      // Also verify dropping won't be blocked if target itself was one of the flanks (already <= 1, so removing it only opens gates)
      actions.push({
        kind: "crane",
        operatorId: operator.id,
        operatorPos,
        targetId: targetPiece.id,
        from: targetPos,
        to: dest,
      });
    }
  }

  return actions;
}

/**
 * Generates ALL legal actions for `owner`.
 * Returns `[{ kind: "pass" }]` only if no placement, movement, or crane ability is legal.
 */
export function getAllLegalEncircleActions(
  state: EncircleState,
  owner: 1 | 2
): EncircleAction[] {
  if (state.winner) return [];

  const actions: EncircleAction[] = [];
  const mustHQ = mustPlaceHQNow(state, owner);
  const reserve = state.reserves[owner];

  // 1. Placements
  const placementCoords = getValidPlacementCoords(state, owner);
  if (placementCoords.length > 0) {
    const unitTypesToPlace: EncircleUnitType[] = mustHQ
      ? ["hq"]
      : ALL_UNIT_TYPES.filter((u) => reserve[u] > 0);

    for (const unitType of unitTypesToPlace) {
      for (const to of placementCoords) {
        actions.push({ kind: "place", unitType, to });
      }
    }
  }

  // If HQ must be placed on this turn, no movement/crane actions are permitted
  if (mustHQ) {
    return actions.length > 0 ? actions : [{ kind: "pass" }];
  }

  // 2. Moves & Crane abilities (only once own HQ is placed)
  if (isHQPlaced(state, owner)) {
    for (const k of Object.keys(state.board)) {
      const stack = state.board[k];
      if (!stack || stack.length === 0) continue;
      const top = stack[stack.length - 1];
      if (top.owner !== owner) continue;
      const from = parseHexKey(k);

      const moveDests = getValidMovesForPieceAt(state, from, owner);
      for (const to of moveDests) {
        actions.push({ kind: "move", pieceId: top.id, from, to });
      }

      if (canUseCraneAbilityAt(state, from, owner)) {
        const craneActs = getValidCraneActionsFrom(state, from, owner);
        for (const ca of craneActs) {
          actions.push(ca);
        }
      }
    }
  }

  if (actions.length === 0) {
    return [{ kind: "pass" }];
  }
  return actions;
}

function cloneBoard(board: Record<string, EncirclePiece[]>): Record<string, EncirclePiece[]> {
  const copy: Record<string, EncirclePiece[]> = {};
  for (const k of Object.keys(board)) {
    if (board[k] && board[k].length > 0) {
      copy[k] = [...board[k]];
    }
  }
  return copy;
}

/** Evaluates victory or draw after an action */
function checkEncircleOutcome(board: Record<string, EncirclePiece[]>): {
  winner: PlayerId | "draw" | null;
  winReason: "encircled" | "mutual_encirclement" | null;
  surroundedHQs: HexCoord[];
} {
  const hq1 = findHQCoord(board, 1);
  const hq2 = findHQCoord(board, 2);
  const p1Surrounded = hq1 ? countHQSurround(board, 1) >= 6 : false;
  const p2Surrounded = hq2 ? countHQSurround(board, 2) >= 6 : false;

  if (p1Surrounded && p2Surrounded) {
    return {
      winner: "draw",
      winReason: "mutual_encirclement",
      surroundedHQs: [hq1!, hq2!],
    };
  }
  if (p2Surrounded) {
    return {
      winner: 1,
      winReason: "encircled",
      surroundedHQs: [hq2!],
    };
  }
  if (p1Surrounded) {
    return {
      winner: 2,
      winReason: "encircled",
      surroundedHQs: [hq1!],
    };
  }
  return { winner: null, winReason: null, surroundedHQs: [] };
}

/** Applies a validated EncircleAction and returns the next EncircleState */
export function applyEncircleAction(
  state: EncircleState,
  action: EncircleAction,
  owner: 1 | 2
): EncircleState | null {
  if (state.winner) return null;

  const nextBoard = cloneBoard(state.board);
  const nextReserves: Record<1 | 2, Record<EncircleUnitType, number>> = {
    1: { ...state.reserves[1] },
    2: { ...state.reserves[2] },
  };
  const nextPlayerTurns: Record<1 | 2, number> = {
    ...state.playerTurns,
    [owner]: state.playerTurns[owner] + 1,
  };

  let nextPieceSeq = state.nextPieceSeq;
  let lastMovedPieceId: string | null = null;
  let lastMoveWasCrane = false;
  let consecutivePasses = 0;
  let lastAction: EncircleState["lastAction"];

  if (action.kind === "pass") {
    consecutivePasses = state.consecutivePasses + 1;
    lastMovedPieceId = null;
    lastMoveWasCrane = false;
    lastAction = {
      kind: "pass",
      playerId: owner,
      timestamp: Date.now(),
    };
  } else if (action.kind === "place") {
    if (mustPlaceHQNow(state, owner) && action.unitType !== "hq") return null;
    if (nextReserves[owner][action.unitType] <= 0) return null;
    const validPlacements = getValidPlacementCoords(state, owner);
    if (!validPlacements.some((c) => sameHex(c, action.to))) return null;

    const newPiece: EncirclePiece = {
      id: `p${owner}_${action.unitType}_${nextPieceSeq++}`,
      owner,
      type: action.unitType,
    };
    const destKey = hexKey(action.to);
    nextBoard[destKey] = [newPiece];
    nextReserves[owner][action.unitType] -= 1;
    lastMovedPieceId = newPiece.id;
    lastMoveWasCrane = false;
    lastAction = {
      kind: "place",
      playerId: owner,
      unitType: action.unitType,
      to: action.to,
      timestamp: Date.now(),
    };
  } else if (action.kind === "move") {
    if (mustPlaceHQNow(state, owner)) return null;
    const validDests = getValidMovesForPieceAt(state, action.from, owner);
    if (!validDests.some((c) => sameHex(c, action.to))) return null;

    const fromKey = hexKey(action.from);
    const toKey = hexKey(action.to);
    const fromStack = nextBoard[fromKey];
    if (!fromStack || fromStack.length === 0) return null;

    const movedPiece = fromStack.pop()!;
    if (fromStack.length === 0) delete nextBoard[fromKey];

    if (!nextBoard[toKey]) nextBoard[toKey] = [];
    nextBoard[toKey].push(movedPiece);

    lastMovedPieceId = movedPiece.id;
    lastMoveWasCrane = false;
    lastAction = {
      kind: "move",
      playerId: owner,
      unitType: movedPiece.type,
      from: action.from,
      to: action.to,
      timestamp: Date.now(),
    };
  } else if (action.kind === "crane") {
    if (mustPlaceHQNow(state, owner)) return null;
    const validCrane = getValidCraneActionsFrom(state, action.operatorPos, owner);
    const matched = validCrane.find(
      (a) => sameHex(a.from, action.from) && sameHex(a.to, action.to)
    );
    if (!matched) return null;

    const fromKey = hexKey(action.from);
    const toKey = hexKey(action.to);
    const fromStack = nextBoard[fromKey];
    if (!fromStack || fromStack.length !== 1) return null;

    const targetPiece = fromStack.pop()!;
    delete nextBoard[fromKey];
    nextBoard[toKey] = [targetPiece];

    lastMovedPieceId = targetPiece.id;
    lastMoveWasCrane = true;
    lastAction = {
      kind: "crane",
      playerId: owner,
      unitType: targetPiece.type,
      from: action.from,
      to: action.to,
      operatorPos: action.operatorPos,
      timestamp: Date.now(),
    };
  }

  const outcome = checkEncircleOutcome(nextBoard);
  let winner: PlayerId | "draw" | null = outcome.winner;
  let winReason: EncircleState["winReason"] = outcome.winReason;

  if (!winner && consecutivePasses >= 2) {
    winner = "draw";
    winReason = "stalemate";
  }

  return {
    board: nextBoard,
    reserves: nextReserves,
    expansionsEnabled: state.expansionsEnabled,
    playerTurns: nextPlayerTurns,
    lastMovedPieceId,
    lastMoveWasCrane,
    lastAction,
    consecutivePasses,
    winner,
    winReason,
    surroundedHQs: outcome.surroundedHQs,
    nextPieceSeq,
  };
}

// ============================================================
// TACTICAL AI ENGINE (5 Difficulty Levels)
// ============================================================

const UNIT_MOBILITY_WEIGHT: Record<EncircleUnitType, number> = {
  hq: 2.5,
  recon: 9.0,
  tank: 7.5,
  heli: 8.5,
  drone: 8.0,
  crane: 9.5,
  mortar: 5.5,
  commando: 4.5,
};

function evaluateEncircleState(state: EncircleState, aiPlayer: 1 | 2): number {
  const oppPlayer: 1 | 2 = aiPlayer === 1 ? 2 : 1;

  if (state.winner === aiPlayer) return 100000;
  if (state.winner === oppPlayer) return -100000;
  if (state.winner === "draw") return -50; // slight preference to fight for a win unless losing

  let score = 0;

  const myHQ = findHQCoord(state.board, aiPlayer);
  const oppHQ = findHQCoord(state.board, oppPlayer);

  // 1. HQ Encirclement Pressure (quadratic escalation)
  const surroundScores = [0, 12, 32, 75, 165, 360, 100000];
  const mySurround = myHQ ? countHQSurround(state.board, aiPlayer) : 0;
  const oppSurround = oppHQ ? countHQSurround(state.board, oppPlayer) : 0;

  score += surroundScores[oppSurround] * 1.15;
  score -= surroundScores[mySurround] * 1.25;

  // Bonus for deploying HQ early (turn 2-3)
  if (myHQ) score += 18;
  if (oppHQ && !myHQ && state.playerTurns[aiPlayer] >= 2) score -= 12;

  // 2. Articulation points (pinned pieces) & piece values on board
  const articulationKeys = getArticulationKeys(state.board);

  for (const k of Object.keys(state.board)) {
    const stack = state.board[k];
    if (!stack || stack.length === 0) continue;
    const coord = parseHexKey(k);
    const top = stack[stack.length - 1];
    const isPinnedByHive = stack.length === 1 && articulationKeys.has(k);

    // Pieces covered underneath a stack are completely pinned!
    for (let i = 0; i < stack.length - 1; i++) {
      const buried = stack[i];
      const buryVal = UNIT_MOBILITY_WEIGHT[buried.type] * 2.4;
      score += buried.owner === oppPlayer ? buryVal : -buryVal;
      if (buried.type === "hq") {
        // Having a Tank on top of enemy HQ is HUGE (blocks HQ movement & grants adjacent spawns)
        score += buried.owner === oppPlayer ? 68 : -78;
      }
      if (buried.type === "crane") {
        // Burying enemy Crane disables defensive evacuation
        score += buried.owner === oppPlayer ? 36 : -40;
      }
    }

    // Evaluate top piece
    const baseVal = UNIT_MOBILITY_WEIGHT[top.type];
    const sign = top.owner === aiPlayer ? 1 : -1;

    // On-board presence & mobility
    score += sign * (isPinnedByHive ? baseVal * 0.35 : baseVal * 1.4);

    // Tank/Drone on top of the formation (height >= 2)
    if (stack.length > 1) {
      score += sign * 24;
      if (oppHQ && top.owner === aiPlayer) {
        const d = hexDistance(coord, oppHQ);
        if (d <= 1) score += 35;
        else if (d === 2) score += 14;
      }
      if (myHQ && top.owner === oppPlayer) {
        const d = hexDistance(coord, myHQ);
        if (d <= 1) score -= 40;
        else if (d === 2) score -= 15;
      }
    }

    // Defensive Crane next to own HQ is very strong
    if (top.type === "crane" && stack.length === 1) {
      if (top.owner === aiPlayer && myHQ && hexDistance(coord, myHQ) === 1) {
        score += 28;
      }
      if (top.owner === oppPlayer && oppHQ && hexDistance(coord, oppHQ) === 1) {
        score -= 26;
      }
    }

    // Attack proximity to opponent HQ
    if (top.owner === aiPlayer && oppHQ && top.type !== "hq") {
      const d = hexDistance(coord, oppHQ);
      if (d === 1) score += 16;
      else if (d === 2 && !isPinnedByHive) score += 6;
    }
    if (top.owner === oppPlayer && myHQ && top.type !== "hq") {
      const d = hexDistance(coord, myHQ);
      if (d === 1) score -= 18;
      else if (d === 2 && !isPinnedByHive) score -= 6;
    }
  }

  return score;
}

/** Fast heuristic ordering score to prioritize strong candidate moves before deeper search */
function quickActionPriority(
  state: EncircleState,
  action: EncircleAction,
  owner: 1 | 2
): number {
  const opp: 1 | 2 = owner === 1 ? 2 : 1;
  const oppHQ = findHQCoord(state.board, opp);
  const myHQ = findHQCoord(state.board, owner);

  if (action.kind === "pass") return -1000;

  let p = 0;

  if (action.kind === "place") {
    p += UNIT_MOBILITY_WEIGHT[action.unitType] * 2;
    if (action.unitType === "hq") {
      p += state.playerTurns[owner] >= 1 ? 25 : -10;
    }
    if (oppHQ && hexDistance(action.to, oppHQ) === 1) p += 40;
    if (myHQ && action.unitType === "crane" && hexDistance(action.to, myHQ) === 1) p += 32;
    if (myHQ && hexDistance(action.to, myHQ) === 1 && action.unitType !== "crane") p -= 14;
  } else if (action.kind === "move") {
    const destH = getStackHeight(state.board, action.to);
    if (destH > 0) p += 28; // climbing on top of a unit
    if (oppHQ) {
      const distBefore = hexDistance(action.from, oppHQ);
      const distAfter = hexDistance(action.to, oppHQ);
      if (distAfter === 1 && distBefore > 1) p += 55;
      if (sameHex(action.to, oppHQ)) p += 70; // climbing onto enemy HQ!
      if (distBefore === 1 && distAfter > 1) p -= 30; // avoid vacating enemy HQ slot
    }
    if (myHQ) {
      const distAfter = hexDistance(action.to, myHQ);
      if (distAfter === 1) p -= 22;
      if (sameHex(action.from, myHQ)) p += 18; // escaping own HQ
    }
  } else if (action.kind === "crane") {
    const targetTop = getTopPiece(state.board, action.from);
    if (targetTop?.type === "hq" && targetTop.owner === owner) p += 45; // rescue own HQ!
    if (oppHQ && hexDistance(action.to, oppHQ) === 1) p += 50;
    if (myHQ && hexDistance(action.from, myHQ) === 1 && hexDistance(action.to, myHQ) > 1) p += 35;
  }

  return p;
}

export function getBestEncircleMoveForAI(
  state: EncircleState,
  aiPlayer: 1 | 2,
  difficulty: Difficulty
): EncircleAction | null {
  const legal = getAllLegalEncircleActions(state, aiPlayer);
  if (legal.length === 0) return null;
  if (legal.length === 1) return legal[0];

  const oppPlayer: 1 | 2 = aiPlayer === 1 ? 2 : 1;

  // Immediate check for 1-ply instant win!
  for (const act of legal) {
    const next = applyEncircleAction(state, act, aiPlayer);
    if (next && next.winner === aiPlayer) {
      return act;
    }
  }

  // Order candidate moves by quick tactical priority
  const scoredLegal = legal
    .map((act) => ({ act, prio: quickActionPriority(state, act, aiPlayer) }))
    .sort((a, b) => b.prio - a.prio);

  // Cap branching factor based on difficulty to keep response snappy
  const maxRootCandidates =
    difficulty === "facile"
      ? 14
      : difficulty === "normale"
        ? 18
        : difficulty === "difficile"
          ? 22
          : difficulty === "estrema"
            ? 28
            : 34;

  const rootPool = scoredLegal.slice(0, maxRootCandidates).map((s) => s.act);

  // Facile: fast 1-ply evaluation with controlled randomness among decent moves
  if (difficulty === "facile") {
    const evals = rootPool
      .map((act) => {
        const next = applyEncircleAction(state, act, aiPlayer);
        if (!next) return { act, score: -999999 };
        return { act, score: evaluateEncircleState(next, aiPlayer) };
      })
      .sort((a, b) => b.score - a.score);

    const safeTop = evals.filter((e) => e.score > -50000);
    const pool = (safeTop.length > 0 ? safeTop : evals).slice(0, 5);
    return pool[Math.floor(Math.random() * pool.length)].act;
  }

  // Normale: 1-ply + check if opponent has an immediate winning reply
  if (difficulty === "normale") {
    let bestScore = -Infinity;
    let bestActs: EncircleAction[] = [];
    for (const act of rootPool) {
      const next = applyEncircleAction(state, act, aiPlayer);
      if (!next) continue;
      let sc = evaluateEncircleState(next, aiPlayer);

      // Avoid blundering into a 1-move loss
      if (!next.winner) {
        const oppMoves = getAllLegalEncircleActions(next, oppPlayer)
          .sort((a, b) => quickActionPriority(next, b, oppPlayer) - quickActionPriority(next, a, oppPlayer))
          .slice(0, 10);
        for (const om of oppMoves) {
          const afterOpp = applyEncircleAction(next, om, oppPlayer);
          if (afterOpp && afterOpp.winner === oppPlayer) {
            sc = -95000;
            break;
          }
        }
      }

      if (sc > bestScore) {
        bestScore = sc;
        bestActs = [act];
      } else if (Math.abs(sc - bestScore) < 4) {
        bestActs.push(act);
      }
    }
    return bestActs[Math.floor(Math.random() * bestActs.length)] || rootPool[0];
  }

  // Difficile / Estrema / Maestro: Alpha-Beta search with time guard
  const maxDepth = difficulty === "difficile" ? 2 : difficulty === "estrema" ? 2 : 3;
  const maxReplyBranches = difficulty === "difficile" ? 12 : difficulty === "estrema" ? 16 : 14;
  const deadline = Date.now() + (difficulty === "maestro" ? 380 : difficulty === "estrema" ? 260 : 180);

  const alphabeta = (
    node: EncircleState,
    depth: number,
    alpha: number,
    beta: number,
    currentTurn: 1 | 2
  ): number => {
    if (node.winner !== null || depth === 0 || Date.now() > deadline) {
      return evaluateEncircleState(node, aiPlayer);
    }

    const moves = getAllLegalEncircleActions(node, currentTurn)
      .map((a) => ({ a, p: quickActionPriority(node, a, currentTurn) }))
      .sort((x, y) => y.p - x.p)
      .slice(0, maxReplyBranches)
      .map((x) => x.a);

    const nextTurn: 1 | 2 = currentTurn === 1 ? 2 : 1;

    if (currentTurn === aiPlayer) {
      let val = -Infinity;
      for (const m of moves) {
        const child = applyEncircleAction(node, m, currentTurn);
        if (!child) continue;
        val = Math.max(val, alphabeta(child, depth - 1, alpha, beta, nextTurn));
        alpha = Math.max(alpha, val);
        if (beta <= alpha) break;
      }
      return val;
    } else {
      let val = Infinity;
      for (const m of moves) {
        const child = applyEncircleAction(node, m, currentTurn);
        if (!child) continue;
        val = Math.min(val, alphabeta(child, depth - 1, alpha, beta, nextTurn));
        beta = Math.min(beta, val);
        if (beta <= alpha) break;
      }
      return val;
    }
  };

  let bestScore = -Infinity;
  let bestAction: EncircleAction = rootPool[0];
  let alpha = -Infinity;

  for (const act of rootPool) {
    const child = applyEncircleAction(state, act, aiPlayer);
    if (!child) continue;
    const score = alphabeta(child, maxDepth - 1, alpha, Infinity, oppPlayer);
    // Tiny tie-break jitter for variety
    const adjusted = score + (Math.random() - 0.5) * (difficulty === "difficile" ? 3 : 0.8);
    if (adjusted > bestScore) {
      bestScore = adjusted;
      bestAction = act;
    }
    alpha = Math.max(alpha, score);
    if (Date.now() > deadline) break;
  }

  return bestAction;
}
