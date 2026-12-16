import { BadukMoveRecord, GameState, Player } from "../types";

const SGF_LETTERS = "abcdefghijklmnopqrs"; // 0..18 (standard SGF FF[4] coordinates)

const escapeSgfText = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/\]/g, "\\]");

const getBadukBoardSize = (boardTheme?: string): number => {
  if (boardTheme === "baduk-13") return 13;
  if (boardTheme === "baduk-19") return 19;
  return 9;
};

/**
 * Detects the Baduk move just made by diffing previous and next player positions.
 * Works uniformly for human moves, heuristic AI, MCTS worker AI, and pass turns.
 */
export const extractBadukMoveFromDiff = (
  prevPlayers: Player[],
  nextPlayers: Player[],
  moverIdx: number,
  starterIdx: number,
  isPass: boolean,
): BadukMoveRecord => {
  const color: "B" | "W" = moverIdx === starterIdx ? "B" : "W";
  if (isPass) {
    return { color, r: null, c: null };
  }

  const prevPositions = prevPlayers[moverIdx]?.positions || [];
  const nextPositions = nextPlayers[moverIdx]?.positions || [];

  const prevKeys = new Set(prevPositions.map((p) => `${p.r},${p.c}`));
  const added = nextPositions.find((p) => !prevKeys.has(`${p.r},${p.c}`));
  if (added) {
    return { color, r: added.r, c: added.c };
  }

  return { color, r: null, c: null };
};

/**
 * Fallback reconstructor from pastStates/futureStates for legacy saved games
 * that did not yet track badukMoves explicitly.
 */
export const reconstructBadukMovesFromHistory = (
  gameState: GameState,
): BadukMoveRecord[] => {
  const starterIdx = gameState.startingPlayerIndex ?? 0;

  // If the user stepped backward with history controls at game end, grab the full move list
  if (gameState.futureStates && gameState.futureStates.length > 0) {
    const present = gameState.futureStates[gameState.futureStates.length - 1];
    if (Array.isArray(present?.badukMoves) && present.badukMoves.length > 0) {
      return present.badukMoves;
    }
  }

  if (Array.isArray(gameState.badukMoves) && gameState.badukMoves.length > 0) {
    return gameState.badukMoves;
  }

  const snapshots: { players: Player[]; currentPlayerIndex: number }[] = [
    ...(gameState.pastStates || []),
    {
      players: gameState.players,
      currentPlayerIndex: gameState.currentPlayerIndex,
    },
    ...(gameState.futureStates || []),
  ];

  const moves: BadukMoveRecord[] = [];
  for (let i = 0; i < snapshots.length - 1; i++) {
    const curr = snapshots[i];
    const next = snapshots[i + 1];
    if (!curr?.players || !next?.players) continue;
    const moverIdx = curr.currentPlayerIndex ?? 0;
    const prevPos = curr.players[moverIdx]?.positions || [];
    const nextPos = next.players[moverIdx]?.positions || [];
    const prevKeys = new Set(prevPos.map((p) => `${p.r},${p.c}`));
    const added = nextPos.find((p) => !prevKeys.has(`${p.r},${p.c}`));
    const color: "B" | "W" = moverIdx === starterIdx ? "B" : "W";
    moves.push(added ? { color, r: added.r, c: added.c } : { color, r: null, c: null });
  }

  return moves;
};

const formatScoreDiff = (diff: number): string => {
  const rounded = Math.round(Math.abs(diff) * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
};

/**
 * Generates a standards-compliant SGF (Smart Game Format, FF[4]) string
 * for a finished or in-progress Baduk (Go) match.
 */
export const generateBadukSgf = (
  gameState: GameState,
  options?: { appVersion?: string; date?: Date },
): string => {
  const size = getBadukBoardSize(gameState.boardTheme);
  const starterIdx = gameState.startingPlayerIndex ?? 0;
  const secondIdx = starterIdx === 0 ? 1 : 0;

  const blackPlayer = gameState.players[starterIdx];
  const whitePlayer = gameState.players[secondIdx];

  const blackName = escapeSgfText(blackPlayer?.name || "Black");
  const whiteName = escapeSgfText(whitePlayer?.name || "White");

  const now = options?.date || new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const dateStr = `${yyyy}-${mm}-${dd}`;

  let resultProp = "";
  if (gameState.winner === "draw") {
    resultProp = "RE[0]";
  } else if (gameState.winner != null) {
    const blackWon = blackPlayer && gameState.winner === blackPlayer.id;
    const whiteWon = whitePlayer && gameState.winner === whitePlayer.id;
    const bScore = typeof blackPlayer?.score === "number" ? blackPlayer.score : 0;
    const wScore = typeof whitePlayer?.score === "number" ? whitePlayer.score : 0;
    const diff = Math.abs(bScore - wScore);

    if (blackWon) {
      resultProp = diff > 0 ? `RE[B+${formatScoreDiff(diff)}]` : "RE[B+R]";
    } else if (whiteWon) {
      resultProp = diff > 0 ? `RE[W+${formatScoreDiff(diff)}]` : "RE[W+R]";
    }
  }

  const appTag = options?.appVersion ? `Wall Go AI:${options.appVersion}` : "Wall Go AI";
  const header = [
    "GM[1]",
    "FF[4]",
    "CA[UTF-8]",
    `AP[${escapeSgfText(appTag)}]`,
    `SZ[${size}]`,
    "KM[7.5]",
    "RU[Chinese]",
    `DT[${dateStr}]`,
    `PB[${blackName}]`,
    `PW[${whiteName}]`,
    resultProp,
  ]
    .filter(Boolean)
    .join("");

  const moves = reconstructBadukMovesFromHistory(gameState);
  const moveTokens = moves
    .map((m) => {
      if (
        m.r === null ||
        m.c === null ||
        m.r < 0 ||
        m.c < 0 ||
        m.r >= size ||
        m.c >= size
      ) {
        return `;${m.color}[]`;
      }
      // SGF coordinate order: column (x) first, row (y) second
      const coord = `${SGF_LETTERS[m.c]}${SGF_LETTERS[m.r]}`;
      return `;${m.color}[${coord}]`;
    })
    .join("");

  return `(;${header}${moveTokens})\n`;
};

export const buildBadukSgfFilename = (
  gameState: GameState,
  date: Date = new Date(),
): string => {
  const size = getBadukBoardSize(gameState.boardTheme);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `baduk_${size}x${size}_${yyyy}-${mm}-${dd}_${hh}${min}.sgf`;
};

/**
 * Exports an SGF file cleanly on both Desktop/Mobile Web and Android Capacitor WebView.
 */
export const saveBadukSgfFile = async (
  sgfContent: string,
  filename: string,
  isNativePlatform: boolean,
): Promise<"downloaded" | "shared" | "copied"> => {
  // On native mobile (Android Capacitor), prefer the OS share sheet so the user can save directly to Files/Drive/Sabaki
  if (isNativePlatform && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      const file = new File([sgfContent], filename, {
        type: "application/x-go-sgf",
      });
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: filename,
        });
        return "shared";
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        throw err;
      }
    }

    try {
      await navigator.share({
        title: filename,
        text: sgfContent,
      });
      return "shared";
    } catch (err: any) {
      if (err?.name === "AbortError") {
        throw err;
      }
    }
  }

  // Standard browser file download (.sgf)
  try {
    const blob = new Blob([sgfContent], {
      type: "application/x-go-sgf;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    if (!isNativePlatform) {
      return "downloaded";
    }
  } catch {
    // Fall through to clipboard copy
  }

  // Fallback: copy to clipboard so the user never loses the SGF record
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(sgfContent);
    return "copied";
  }

  return "downloaded";
};
