
import { Point, PlayerId, Wall, GameState, AIAction, Player, Difficulty } from '../types';
import { GRID_SIZE, PLAYER_COLORS } from '../constants';
import { getReachableCells, getWallGoV2BreakableMoves, autoSealLockedWallGoV2Regions, getWallOptions, calculateTerritory, serializeWall, hasWall, getWallBetween, removeWall, getNeighbors, isValidCell, isValidFugaWall, getAbalonePossibleMoves, getAbaloneUV, AbaloneMove } from './gameLogic';

const getDistancesMap = (start: Point, walls: Wall[], theme: any): number[][] => {
  // Using 'any' for theme temporarily to match import, or properly GameState['boardTheme']
  const dists = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(Infinity));
  const queue: { r: number, c: number, d: number }[] = [{ r: start.r, c: start.c, d: 0 }];
  dists[start.r][start.c] = 0;

  while (queue.length > 0) {
    const { r, c, d } = queue.shift()!;
    const neighbors = getNeighbors(r, c, theme);
    
    for (const [nr, nc] of neighbors) {
      if (isValidCell(nr, nc, theme)) {
        if (!hasWall(walls, r, c, nr, nc)) {
          if (dists[nr][nc] === Infinity) {
            dists[nr][nc] = d + 1;
            queue.push({ r: nr, c: nc, d: d + 1 });
          }
        }
      }
    }
  }
  return dists;
};

// --- FAST QUORIDOR (CORSA) BITMASK & ALPHA-BETA ENGINE FOR 'ESTREMA' (DIFFICILE) ---
const CORSA_WALL_VALUES = [0, 780, 1500, 2160, 2780, 3380, 3960, 4520, 5060, 5580, 6080];
const corsaBfsQueue = new Int16Array(81);
const corsaShortVisited = new Uint8Array(81);
const corsaShortDists = new Int16Array(81);

interface CorsaHistoryEntry {
  recentPositions: number[];
  wallsLen: number;
  lastTurnCount: number;
}
const corsaAiMoveHistory = new Map<string, CorsaHistoryEntry>();

interface CorsaPathAnalysis {
  dist: Int16Array;
  shortestDist: number;
  optimalExits: number;
  mustBacktrack: boolean;
  corridorBranches: number;
  chokeMargin: number;
}

const buildCorsaEdgesMask = (walls: Wall[]): Uint8Array => {
  const edges = new Uint8Array(81);
  for (let i = 0; i < walls.length; i++) {
    const id = walls[i].id;
    const sep = id.indexOf('|');
    if (sep === -1) continue;
    const c1Idx = id.indexOf(',');
    const c2Idx = id.indexOf(',', sep + 1);
    const r1 = parseInt(id.slice(0, c1Idx), 10);
    const c1 = parseInt(id.slice(c1Idx + 1, sep), 10);
    const r2 = parseInt(id.slice(sep + 1, c2Idx), 10);
    const c2 = parseInt(id.slice(c2Idx + 1), 10);
    if (r1 < 0 || r1 >= 9 || c1 < 0 || c1 >= 9 || r2 < 0 || r2 >= 9 || c2 < 0 || c2 >= 9) continue;
    if (r1 !== r2) {
      const minR = r1 < r2 ? r1 : r2;
      edges[minR * 9 + c1] |= 2; // South blocked
      edges[(minR + 1) * 9 + c1] |= 1; // North blocked
    } else if (c1 !== c2) {
      const minC = c1 < c2 ? c1 : c2;
      edges[r1 * 9 + minC] |= 8; // East blocked
      edges[r1 * 9 + minC + 1] |= 4; // West blocked
    }
  }
  return edges;
};

const canPlaceCorsaWallFast = (edges: Uint8Array, r: number, c: number, isHoriz: boolean): boolean => {
  const idx = r * 9 + c;
  if (isHoriz) {
    if ((edges[idx] & 2) !== 0 || (edges[idx + 1] & 2) !== 0) return false;
    if ((edges[idx] & 8) !== 0 && (edges[idx + 9] & 8) !== 0) return false;
    return true;
  } else {
    if ((edges[idx] & 8) !== 0 || (edges[idx + 9] & 8) !== 0) return false;
    if ((edges[idx] & 2) !== 0 && (edges[idx + 1] & 2) !== 0) return false;
    return true;
  }
};

const applyCorsaWallFast = (edges: Uint8Array, r: number, c: number, isHoriz: boolean): void => {
  const idx = r * 9 + c;
  if (isHoriz) {
    edges[idx] |= 2;
    edges[idx + 9] |= 1;
    edges[idx + 1] |= 2;
    edges[idx + 10] |= 1;
  } else {
    edges[idx] |= 8;
    edges[idx + 1] |= 4;
    edges[idx + 9] |= 8;
    edges[idx + 10] |= 4;
  }
};

const removeCorsaWallFast = (edges: Uint8Array, r: number, c: number, isHoriz: boolean): void => {
  const idx = r * 9 + c;
  if (isHoriz) {
    edges[idx] &= ~2;
    edges[idx + 9] &= ~1;
    edges[idx + 1] &= ~2;
    edges[idx + 10] &= ~1;
  } else {
    edges[idx] &= ~8;
    edges[idx + 1] &= ~4;
    edges[idx + 9] &= ~8;
    edges[idx + 10] &= ~4;
  }
};

const computeCorsaShortestDistFast = (posIdx: number, playerId: PlayerId, edges: Uint8Array): number => {
  const r0 = Math.floor(posIdx / 9);
  const c0 = posIdx % 9;
  if ((playerId === 1 && r0 === 0) || (playerId === 2 && r0 === 8) || (playerId === 3 && c0 === 8) || (playerId === 4 && c0 === 0)) {
    return 0;
  }
  corsaShortVisited.fill(0);
  let head = 0;
  let tail = 0;
  corsaBfsQueue[tail++] = posIdx;
  corsaShortVisited[posIdx] = 1;
  corsaShortDists[posIdx] = 0;

  while (head < tail) {
    const curr = corsaBfsQueue[head++];
    const d = corsaShortDists[curr] + 1;
    const cr = Math.floor(curr / 9);
    const cc = curr % 9;
    const e = edges[curr];

    // North
    if (cr > 0 && (e & 1) === 0) {
      const next = curr - 9;
      if (!corsaShortVisited[next]) {
        if (playerId === 1 && cr - 1 === 0) return d;
        corsaShortVisited[next] = 1;
        corsaShortDists[next] = d;
        corsaBfsQueue[tail++] = next;
      }
    }
    // South
    if (cr < 8 && (e & 2) === 0) {
      const next = curr + 9;
      if (!corsaShortVisited[next]) {
        if (playerId === 2 && cr + 1 === 8) return d;
        corsaShortVisited[next] = 1;
        corsaShortDists[next] = d;
        corsaBfsQueue[tail++] = next;
      }
    }
    // West
    if (cc > 0 && (e & 4) === 0) {
      const next = curr - 1;
      if (!corsaShortVisited[next]) {
        if (playerId === 4 && cc - 1 === 0) return d;
        corsaShortVisited[next] = 1;
        corsaShortDists[next] = d;
        corsaBfsQueue[tail++] = next;
      }
    }
    // East
    if (cc < 8 && (e & 8) === 0) {
      const next = curr + 1;
      if (!corsaShortVisited[next]) {
        if (playerId === 3 && cc + 1 === 8) return d;
        corsaShortVisited[next] = 1;
        corsaShortDists[next] = d;
        corsaBfsQueue[tail++] = next;
      }
    }
  }
  return 999;
};

const analyzeCorsaPlayerPath = (
  posIdx: number,
  playerId: PlayerId,
  edges: Uint8Array,
  withBranches: boolean = true
): CorsaPathAnalysis => {
  const dist = new Int16Array(81);
  dist.fill(999);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < 9; i++) {
    const gIdx = playerId === 1 ? i : playerId === 2 ? 72 + i : playerId === 3 ? i * 9 + 8 : i * 9;
    dist[gIdx] = 0;
    corsaBfsQueue[tail++] = gIdx;
  }

  while (head < tail) {
    const curr = corsaBfsQueue[head++];
    const d = dist[curr] + 1;
    const cr = Math.floor(curr / 9);
    const cc = curr % 9;
    const e = edges[curr];

    if (cr > 0 && (e & 1) === 0 && dist[curr - 9] === 999) {
      dist[curr - 9] = d;
      corsaBfsQueue[tail++] = curr - 9;
    }
    if (cr < 8 && (e & 2) === 0 && dist[curr + 9] === 999) {
      dist[curr + 9] = d;
      corsaBfsQueue[tail++] = curr + 9;
    }
    if (cc > 0 && (e & 4) === 0 && dist[curr - 1] === 999) {
      dist[curr - 1] = d;
      corsaBfsQueue[tail++] = curr - 1;
    }
    if (cc < 8 && (e & 8) === 0 && dist[curr + 1] === 999) {
      dist[curr + 1] = d;
      corsaBfsQueue[tail++] = curr + 1;
    }
  }

  const shortestDist = dist[posIdx];
  if (shortestDist === 0 || shortestDist >= 999) {
    return { dist, shortestDist, optimalExits: 0, mustBacktrack: false, corridorBranches: 0, chokeMargin: 0 };
  }

  const pr = Math.floor(posIdx / 9);
  const pc = posIdx % 9;
  const pe = edges[posIdx];
  let optimalExits = 0;
  let hasForwardOrSideExit = false;
  let bestNeighborDist = 999;
  let secondBestNeighborDist = 999;

  const checkExit = (nIdx: number, dr: number, dc: number) => {
    const nd = dist[nIdx];
    if (nd < bestNeighborDist) {
      secondBestNeighborDist = bestNeighborDist;
      bestNeighborDist = nd;
    } else if (nd < secondBestNeighborDist) {
      secondBestNeighborDist = nd;
    }
    if (nd === shortestDist - 1) {
      optimalExits++;
      const isBackward =
        (playerId === 1 && dr > 0) ||
        (playerId === 2 && dr < 0) ||
        (playerId === 3 && dc < 0) ||
        (playerId === 4 && dc > 0);
      if (!isBackward) hasForwardOrSideExit = true;
    }
  };

  if (pr > 0 && (pe & 1) === 0) checkExit(posIdx - 9, -1, 0);
  if (pr < 8 && (pe & 2) === 0) checkExit(posIdx + 9, 1, 0);
  if (pc > 0 && (pe & 4) === 0) checkExit(posIdx - 1, 0, -1);
  if (pc < 8 && (pe & 8) === 0) checkExit(posIdx + 1, 0, 1);

  const mustBacktrack = optimalExits > 0 && !hasForwardOrSideExit;
  const chokeMargin =
    optimalExits === 1 && bestNeighborDist < 999
      ? Math.min(4, Math.max(0, secondBestNeighborDist - bestNeighborDist - 1))
      : 0;

  // Trace up to 3 steps along shortest paths to measure corridor width/branching
  let corridorBranches = 0;
  if (!withBranches) {
    return { dist, shortestDist, optimalExits, mustBacktrack, corridorBranches: 0, chokeMargin };
  }
  const seen = new Uint8Array(81);
  let fHead = 0;
  let fTail = 0;
  corsaBfsQueue[fTail++] = posIdx;
  seen[posIdx] = 1;

  while (fHead < fTail) {
    const u = corsaBfsQueue[fHead++];
    const rem = dist[u];
    const depthUsed = shortestDist - rem;
    if (depthUsed >= 3 || rem === 0) continue;
    const ur = Math.floor(u / 9);
    const uc = u % 9;
    const ue = edges[u];

    if (ur > 0 && (ue & 1) === 0 && dist[u - 9] === rem - 1 && !seen[u - 9]) {
      seen[u - 9] = 1;
      corridorBranches++;
      corsaBfsQueue[fTail++] = u - 9;
    }
    if (ur < 8 && (ue & 2) === 0 && dist[u + 9] === rem - 1 && !seen[u + 9]) {
      seen[u + 9] = 1;
      corridorBranches++;
      corsaBfsQueue[fTail++] = u + 9;
    }
    if (uc > 0 && (ue & 4) === 0 && dist[u - 1] === rem - 1 && !seen[u - 1]) {
      seen[u - 1] = 1;
      corridorBranches++;
      corsaBfsQueue[fTail++] = u - 1;
    }
    if (uc < 8 && (ue & 8) === 0 && dist[u + 1] === rem - 1 && !seen[u + 1]) {
      seen[u + 1] = 1;
      corridorBranches++;
      corsaBfsQueue[fTail++] = u + 1;
    }
  }

  return { dist, shortestDist, optimalExits, mustBacktrack, corridorBranches, chokeMargin };
};

const getFastCorsaPawnMoves = (posIdx: number, allPositions: number[], myPlayerIndex: number, edges: Uint8Array): number[] => {
  const moves: number[] = [];
  const r = Math.floor(posIdx / 9);
  const c = posIdx % 9;
  const e = edges[posIdx];

  const isOccupied = (cellIdx: number): boolean => {
    for (let i = 0; i < allPositions.length; i++) {
      if (i !== myPlayerIndex && allPositions[i] === cellIdx) return true;
    }
    return false;
  };

  // Directions: [dr, dc, bit]
  const dirs: [number, number, number][] = [
    [-1, 0, 1],
    [1, 0, 2],
    [0, -1, 4],
    [0, 1, 8],
  ];

  for (let d = 0; d < 4; d++) {
    const [dr, dc, bit] = dirs[d];
    if ((e & bit) !== 0) continue;
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= 9 || nc < 0 || nc >= 9) continue;
    const nIdx = nr * 9 + nc;

    if (!isOccupied(nIdx)) {
      moves.push(nIdx);
    } else {
      // Occupied by opponent pawn: check straight jump first
      const ne = edges[nIdx];
      const jr = nr + dr;
      const jc = nc + dc;
      if (jr >= 0 && jr < 9 && jc >= 0 && jc < 9 && (ne & bit) === 0 && !isOccupied(jr * 9 + jc)) {
        moves.push(jr * 9 + jc);
      } else {
        // Blocked behind opponent pawn: check diagonal jumps
        const diagDirs: [number, number, number][] =
          dr !== 0
            ? [
                [0, -1, 4],
                [0, 1, 8],
              ]
            : [
                [-1, 0, 1],
                [1, 0, 2],
              ];
        for (let k = 0; k < 2; k++) {
          const [ddr, ddc, dBit] = diagDirs[k];
          if ((ne & dBit) !== 0) continue;
          const diagR = nr + ddr;
          const diagC = nc + ddc;
          if (diagR >= 0 && diagR < 9 && diagC >= 0 && diagC < 9) {
            const diagIdx = diagR * 9 + diagC;
            if (!isOccupied(diagIdx)) {
              moves.push(diagIdx);
            }
          }
        }
      }
    }
  }
  return moves;
};

export const evaluateBoardState = (gameState: GameState, walls: Wall[], playerId: PlayerId, opponents_deprecated: Player[], difficulty: Difficulty): number => {
  const opponents = gameState.players.filter(p => p.id !== playerId);
  const theme = gameState.boardTheme;
  const myPlayer = gameState.players.find(p => p.id === playerId)!;

  if (gameState.gameMode === 'corsa') {
     let score = 0;
     const myDistMaps = myPlayer.positions.map(pos => getDistancesMap(pos, walls, theme));
     
     let myShortest = Infinity;
     for (let i=0; i<9; i++) {
        const goalP = playerId === 1 ? {r:0,c:i} : playerId === 2 ? {r:8,c:i} : playerId === 3 ? {r:i,c:8} : {r:i,c:0};
        if (myDistMaps[0] && myDistMaps[0][goalP.r]) {
           myShortest = Math.min(myShortest, myDistMaps[0][goalP.r][goalP.c]);
        }
     }
     
     let oppAvgShortest = 0;
     let oppMinShortest = Infinity;
     opponents.forEach(opp => {
        const oppDistMaps = opp.positions.map(pos => getDistancesMap(pos, walls, theme));
        let oppShortest = Infinity;
        for (let i=0; i<9; i++) {
          const goalP = opp.id === 1 ? {r:0,c:i} : opp.id === 2 ? {r:8,c:i} : opp.id === 3 ? {r:i,c:8} : {r:i,c:0};
          if (oppDistMaps[0] && oppDistMaps[0][goalP.r]) {
             oppShortest = Math.min(oppShortest, oppDistMaps[0][goalP.r][goalP.c]);
          }
        }
        oppAvgShortest += oppShortest;
        oppMinShortest = Math.min(oppMinShortest, oppShortest);
     });

     // Se chiudiamo completamente un giocatore (distanza Infinity), invalidiamo questa mossa in Corsa perché il regolamento originale di Quoridor lo vieta
     if (myShortest === Infinity || oppAvgShortest === Infinity) {
         return -9999999;
     }

     if (difficulty === 'estrema') {
        // Potenziato per il nuovo livello "Difficile" (estrema)
        if (myShortest === 0) return 1000000;
        if (oppMinShortest === 0) return -1000000;
        const adv = oppMinShortest - myShortest;
        score += adv * 1000;
        const myWalls = Math.min(10, Math.max(0, myPlayer.wallsLeft || 0));
        const oppWalls = Math.min(10, Math.max(0, opponents[0]?.wallsLeft || 0));
        score += (CORSA_WALL_VALUES[myWalls] - CORSA_WALL_VALUES[oppWalls]);
        if (oppMinShortest <= 2 && adv <= 0) score -= (3 - oppMinShortest) * 800;
        const cDist = Math.abs(myPlayer.positions[0].c - 4);
        score -= (cDist * 10);
     } else {
        // Livello "Medio" (difficile) usa l'ex-Difficile (estrema); Livello "Semplice" (normale) usa l'ex-Medio (difficile)
        const isExEstrema = difficulty === 'difficile';
        const adv = oppMinShortest - myShortest;
        
        score -= myShortest * 2000;
        
        if (myShortest === 0) score += 1000000;
        if (oppMinShortest === 0) score -= 1000000;
        
        if (adv < 0) {
            score += adv * 5000;
        } else {
            score += adv * (isExEstrema ? 500 : 350);
        }
        
        const wallValue = isExEstrema ? 200 : 100;
        score += (myPlayer.wallsLeft || 0) * wallValue;

        const cDist = Math.abs(myPlayer.positions[0].c - 4);
        score -= (cDist * 10);
     }

     return score;
  }

  const isWallGoV2 = gameState.gameMode === 'dominio' && gameState.wallGoVersion === 'v2';
  const isMaestro = difficulty === 'maestro';
  const isEstrema = difficulty === 'estrema';
  const effectiveWalls = isWallGoV2
    ? autoSealLockedWallGoV2Regions(walls, gameState.players, theme).walls
    : walls;
  const territory = calculateTerritory(effectiveWalls, gameState.players, theme);
  
  const SCORE_WEIGHT = isMaestro ? 375 : isEstrema ? 300 : difficulty === 'difficile' ? 150 : 80;
  const MOBILITY_WEIGHT = isMaestro ? 62 : isEstrema ? 50 : difficulty === 'difficile' ? 25 : 10;
  const OPPONENT_RESTRICTION_WEIGHT = isMaestro ? 125 : isEstrema ? 100 : difficulty === 'difficile' ? 40 : 15;
  const CENTER_WEIGHT = isMaestro ? 30 : isEstrema ? 25 : difficulty === 'difficile' ? 12 : 5;

  let score = territory.scores[playerId] * SCORE_WEIGHT;

  if (isWallGoV2) {
      // Reward building a larger single contiguous enclosed room (Wall Go II tie-breaker)
      score += (territory.maxRegionScores[playerId] || 0) * (isMaestro ? 55 : isEstrema ? 40 : 20);
      opponents.forEach(opp => {
          score -= (territory.maxRegionScores[opp.id] || 0) * (isMaestro ? 35 : isEstrema ? 25 : 10);
      });
  }
  
  if (isMaestro || isEstrema || difficulty === 'difficile') {
      const oppScoreMult = isMaestro ? 2.4 : isEstrema ? 2.0 : 1.2;
      opponents.forEach(opp => {
          score -= territory.scores[opp.id] * SCORE_WEIGHT * oppScoreMult;
      });
  }
  
  if (territory.enclosed[playerId]) {
     if (isMaestro) {
       const totalClaimed = Object.values(territory.scores).reduce((acc, v) => acc + v, 0);
       const remainingUnclaimed = Math.max(0, 49 - totalClaimed);
       const maxOppScore = opponents.reduce((m, opp) => Math.max(m, territory.scores[opp.id] || 0), 0);
       const myScore = territory.scores[playerId] || 0;
       const expectedShare = 49 / Math.max(2, gameState.players.length);

       if (myScore > maxOppScore + remainingUnclaimed) {
         // Mathematically guaranteed victory lock
         score += 80000;
       } else if (remainingUnclaimed === 0 && myScore > maxOppScore) {
         score += 60000;
       } else if (myScore < expectedShare * 0.85 || myScore < maxOppScore) {
         // Penalize premature losing self-enclosure heavily
         score -= 65000;
       } else if (myScore > expectedShare * 1.15) {
         score += 22000;
       }
     } else {
       // Adjust for map size variance (Standard 49, Ziggurat 49, but total potential differs in bounding box)
       // Since valid cells is always approx 49, this ratio holds.
       const areaRatio = territory.scores[playerId] / 49; 
       if (areaRatio < 0.40) {
          score -= 50000; 
       } else if (areaRatio > 0.60) {
          score += 15000;
       }
     }
  }

  const myDistMaps = myPlayer.positions.map(pos => getDistancesMap(pos, walls, theme));
  const oppDistMaps = opponents.flatMap(opp => opp.positions.map(pos => getDistancesMap(pos, walls, theme)));

  let myControl = 0;
  let oppControl = 0;
  let mobility = 0;
  let maestroTacticalBonus = 0;

  myPlayer.positions.forEach(pos => {
      const reachable = getReachableCells(
        pos,
        walls,
        gameState.players,
        isWallGoV2 ? 2 : 3,
        theme,
        gameState.gameMode,
        undefined,
        isWallGoV2 ? { wallGoVersion: 'v2', pieceType: pos.pieceType } : undefined
      );
      mobility += reachable.length;

      if (isMaestro) {
        const exits = getWallOptions(pos, walls, theme, gameState.players, gameState.gameMode).length;
        // Avoid getting own unenclosed piece cornered with 0-1 exits
        if (!territory.territoryMap[`${pos.r},${pos.c}`]) {
          if (exits === 0) maestroTacticalBonus -= 650;
          else if (exits === 1) maestroTacticalBonus -= 220;
          else if (exits >= 3) maestroTacticalBonus += 75;
        }
        // Wall Go II asymmetric piece positioning synergy
        if (isWallGoV2 && !territory.territoryMap[`${pos.r},${pos.c}`]) {
          if (pos.pieceType === 'square' && reachable.length >= 4) {
            maestroTacticalBonus += 95;
          } else if (pos.pieceType === 'round' && reachable.length >= 5) {
            maestroTacticalBonus += 85;
          }
        }
      }
  });

  if (isMaestro) {
    // Evaluate choking / trapping enemy unenclosed pieces
    opponents.forEach(opp => {
      let oppMobility = 0;
      opp.positions.forEach(oppPos => {
        if (territory.territoryMap[`${oppPos.r},${oppPos.c}`]) return;
        const oppReach = getReachableCells(
          oppPos,
          walls,
          gameState.players,
          2,
          theme,
          gameState.gameMode,
          undefined,
          isWallGoV2 ? { wallGoVersion: 'v2', pieceType: oppPos.pieceType } : undefined
        ).length;
        oppMobility += oppReach;
        const oppExits = getWallOptions(oppPos, walls, theme, gameState.players, gameState.gameMode).length;
        if (oppExits === 0) maestroTacticalBonus += 520;
        else if (oppExits === 1) maestroTacticalBonus += 240;
        if (oppReach <= 2) maestroTacticalBonus += 280;
        else if (oppReach <= 4) maestroTacticalBonus += 110;
      });
      maestroTacticalBonus -= oppMobility * 32;
    });
  }

  let myVoronoiCells = 0;
  let oppVoronoiCells = 0;

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!isValidCell(r, c, theme)) continue;
      if (territory.territoryMap[`${r},${c}`]) continue;

      let myMinDist = Infinity;
      for (const map of myDistMaps) if (map[r][c] < myMinDist) myMinDist = map[r][c];

      let oppMinDist = Infinity;
      for (const map of oppDistMaps) if (map[r][c] < oppMinDist) oppMinDist = map[r][c];

      if (myMinDist < oppMinDist && myMinDist !== Infinity) {
        const centrality = 1 - (Math.abs(r - 3) + Math.abs(c - 3)) / 6;
        myControl += 2 + (centrality * CENTER_WEIGHT);
        myControl += (15 / (myMinDist + 1));
        myVoronoiCells++;
      } else if (oppMinDist < myMinDist && oppMinDist !== Infinity) {
        oppControl += 2;
        if (isMaestro) {
          oppControl += (10 / (oppMinDist + 1));
        }
        oppVoronoiCells++;
      }
    }
  }
  
  score += (myControl * (isMaestro ? 10 : 8));
  score -= (oppControl * OPPONENT_RESTRICTION_WEIGHT);
  score += (mobility * MOBILITY_WEIGHT);
  if (isMaestro) {
    score += maestroTacticalBonus;
    score += (myVoronoiCells - oppVoronoiCells) * 140;
  }

  return score;
};

export const getBestAbaloneMoveForAI = (gameState: GameState, playerId: PlayerId, difficulty: Difficulty = 'normale'): (AIAction & {abaloneIndices: number[], du: number, dv: number, isPush?: boolean}) | null => {
  const theme = gameState.boardTheme;
  const currentPlayer = gameState.players.find(p => p.id === playerId)!;
  const opponents = gameState.players.filter(p => p.id !== playerId);
  
  // Try to find all valid combinations of 1, 2, or 3 adjacent collinear pieces
  const allValidSets: number[][] = [];
  
  const addIfValid = (indices: number[]) => {
      // Just check if we can get moves from this set
      const moves = getAbalonePossibleMoves(currentPlayer, indices, gameState.players, theme);
      if (moves.length > 0) {
          allValidSets.push(indices);
      }
  };

  // 1-piece sets
  for(let i=0; i<currentPlayer.positions.length; i++) {
      addIfValid([i]);
  }
  
  // 2-piece sets (must be adjacent)
  for(let i=0; i<currentPlayer.positions.length; i++) {
      for(let j=i+1; j<currentPlayer.positions.length; j++) {
          const neighbors = getNeighbors(currentPlayer.positions[i].r, currentPlayer.positions[i].c, theme);
          if (neighbors.some(([r,c]) => r === currentPlayer.positions[j].r && c === currentPlayer.positions[j].c)) {
              addIfValid([i, j]);
          }
      }
  }
  // 3-piece sets (collinear, adjacent)
  for (let i=0; i<currentPlayer.positions.length; i++) {
      for (let j=0; j<currentPlayer.positions.length; j++) {
          if (i === j) continue;
          for (let k=0; k<currentPlayer.positions.length; k++) {
              if (i === k || j === k) continue;
              // Check collinearity
              const uv1 = getAbaloneUV(currentPlayer.positions[i]);
              const uv2 = getAbaloneUV(currentPlayer.positions[j]);
              const uv3 = getAbaloneUV(currentPlayer.positions[k]);
              
              const du1 = uv2.u - uv1.u;
              const dv1 = uv2.v - uv1.v;
              const du2 = uv3.u - uv2.u;
              const dv2 = uv3.v - uv2.v;
              
              // Only valid if they form a contiguous line of 3
              if (du1 === du2 && dv1 === dv2) {
                  // verify neighbors
                  const neigh1 = getNeighbors(currentPlayer.positions[i].r, currentPlayer.positions[i].c, theme);
                  if (neigh1.some(([r,c]) => r === currentPlayer.positions[j].r && c === currentPlayer.positions[j].c)) {
                      const neigh2 = getNeighbors(currentPlayer.positions[j].r, currentPlayer.positions[j].c, theme);
                      if (neigh2.some(([r,c]) => r === currentPlayer.positions[k].r && c === currentPlayer.positions[k].c)) {
                          const indices = [i, j, k].sort();
                          // make sure no duplicates added
                          if (!allValidSets.some(set => set.length === 3 && set[0] === indices[0] && set[1] === indices[1] && set[2] === indices[2])) {
                              addIfValid(indices);
                          }
                      }
                  }
              }
          }
      }
  }

  type ActionEval = {
      indices: number[];
      move: AbaloneMove;
      score: number;
  };
  const evaluated: ActionEval[] = [];

  const getDistFromCenter = (p: Point) => {
      const uv = getAbaloneUV(p);
      return (Math.abs(uv.u) + Math.abs(uv.v) + Math.abs(uv.u - uv.v)) / 2;
  };

  allValidSets.forEach(indices => {
      const moves = getAbalonePossibleMoves(currentPlayer, indices, gameState.players, theme);
      moves.forEach(move => {
          let score = 0;
          const isHard = difficulty === 'difficile' || difficulty === 'estrema';
          
          if (move.isPush) {
              score += 1000;
              if (!isValidCell(move.r, move.c, theme)) {
                  score += 100000; // PUSH OFF THE BOARD!
              } else if (isHard) {
                  // In difficult mode, pushing opponents closer to edge is highly rewarded
                  const oppPoint = {r: move.r, c: move.c};
                  const dist = getDistFromCenter(oppPoint);
                  score += dist * 200; // They are pushed to `dist` from center. If dist=4 (edge), they get 800 extra points
              }
          }

          const movePts = indices.map(idx => currentPlayer.positions[idx]);
          
          // Centrality & Edge avoidance
          movePts.forEach(p => {
              // Position AFTER move
              const newUV = getAbaloneUV(p);
              newUV.u += move.du!;
              newUV.v += move.dv!;
              const newDistToCenter = (Math.abs(newUV.u) + Math.abs(newUV.v) + Math.abs(newUV.u - newUV.v)) / 2;
              
              if (isHard) {
                  score -= newDistToCenter * 30;
                  // Extremely penalize moving to the edge (radius 4) unless pushing out
                  if (newDistToCenter >= 4 && (!move.isPush || isValidCell(move.r, move.c, theme))) {
                      score -= 500;
                  }
              } else {
                  score -= newDistToCenter * 10;
              }
          });
          
          // Grouping logic for Hard/Extreme
          if (isHard && indices.length > 1) {
              // Moving 2 or 3 pieces together is generally better than 1 piece (to maintain phalanx)
              score += indices.length * 50;
          }
          if (isHard && !move.isPush) {
             // In hard mode, try to move such that we form lines that CAN push
             // This can be complex, so we just add a small random bonus to non-pushes that move towards center
          }

          const totalPieces = gameState.players.reduce((sum, pl) => sum + pl.positions.length, 0);
          const openingBonus = totalPieces === 28 ? Math.random() * 65 : Math.random() * 18;
          evaluated.push({ indices, move, score: score + openingBonus });
      });
  });

  if (evaluated.length === 0) return null;
  evaluated.sort((a,b) => b.score - a.score);
  const topScore = evaluated[0].score;
  const nearTop = evaluated.filter(e => topScore - e.score <= 22);
  const best = nearTop[Math.floor(Math.random() * nearTop.length)] || evaluated[0];
  return {
      pieceIdx: best.indices[0],
      movePos: { r: best.move.r, c: best.move.c },
      wallTarget: null,
      abaloneIndices: best.indices,
      du: best.move.du!,
      dv: best.move.dv!,
      isPush: best.move.isPush
  };
};

export const getBestAmazonsMoveForAI = (gameState: GameState, playerId: PlayerId, difficulty: Difficulty): AIAction | null => {
  const theme = gameState.boardTheme;
  const myPlayer = gameState.players.find(p => p.id === playerId)!;
  const oppPlayer = gameState.players.find(p => p.id !== playerId)!;

  const validDirs = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];

  const burntCells = new Set(gameState.walls.filter(w => !w.id.includes('|')).map(w => w.id));

  const initialOccupied = new Set<string>();
  burntCells.forEach(b => initialOccupied.add(b));
  gameState.players.forEach(p => p.positions.forEach(pos => initialOccupied.add(`${pos.r},${pos.c}`)));

  const bSize = theme === 'amazons-10' ? 10 : (theme === 'amazons-8' ? 8 : 6);

  interface AmazonMove {
    pieceIdx: number;
    r: number;
    c: number;
    arrowR: number;
    arrowC: number;
    score: number;
  }

  const getReachable = (r: number, c: number, localOccupied: Set<string>): [number, number][] => {
    const res: [number, number][] = [];
    validDirs.forEach(([dr, dc]) => {
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < bSize && nc >= 0 && nc < bSize) {
        if (localOccupied.has(`${nr},${nc}`)) break;
        res.push([nr, nc]);
        nr += dr;
        nc += dc;
      }
    });
    return res;
  };

  const evaluateState = (myPos: [number, number][], oppPos: [number, number][], localOccupied: Set<string>): number => {
      const myDists = Array(bSize).fill(null).map(() => Array(bSize).fill(Infinity));
      const oppDists = Array(bSize).fill(null).map(() => Array(bSize).fill(Infinity));
      
      const myQueue: {r: number, c: number}[] = [];
      const oppQueue: {r: number, c: number}[] = [];

      myPos.forEach(p => { myDists[p[0]][p[1]] = 0; myQueue.push({r: p[0], c: p[1]}); });
      oppPos.forEach(p => { oppDists[p[0]][p[1]] = 0; oppQueue.push({r: p[0], c: p[1]}); });

      const runQueenBFS = (queue: {r: number, c: number}[], dists: number[][]) => {
          let head = 0;
          while (head < queue.length) {
              const {r, c} = queue[head++];
              const d = dists[r][c];
              
              validDirs.forEach(([dr, dc]) => {
                  let nr = r + dr;
                  let nc = c + dc;
                  while (nr >= 0 && nr < bSize && nc >= 0 && nc < bSize) {
                      if (localOccupied.has(`${nr},${nc}`)) break;
                      if (dists[nr][nc] > d + 1) {
                          dists[nr][nc] = d + 1;
                          queue.push({r: nr, c: nc});
                      }
                      nr += dr;
                      nc += dc;
                  }
              });
          }
      };

      runQueenBFS(myQueue, myDists);
      runQueenBFS(oppQueue, oppDists);

      let myTerritory = 0;
      let oppTerritory = 0;
      let myTotalDist = 0;
      let oppTotalDist = 0;

      for (let r = 0; r < bSize; r++) {
          for (let c = 0; c < bSize; c++) {
              if (!localOccupied.has(`${r},${c}`)) {
                  if (myDists[r][c] < oppDists[r][c]) {
                      myTerritory += 1;
                      myTotalDist += myDists[r][c];
                  } else if (oppDists[r][c] < myDists[r][c]) {
                      oppTerritory += 1;
                      oppTotalDist += oppDists[r][c];
                  } else if (myDists[r][c] !== Infinity) {
                      myTerritory += 0.5;
                      oppTerritory += 0.5;
                  }
              }
          }
      }

      let score = (myTerritory - oppTerritory) * 100;
      if (difficulty === 'estrema') score += (oppTotalDist - myTotalDist) * 0.1;
      return score;
  };

  const evaluateStateSemplice = (myPos: [number, number][], oppPos: [number, number][], localOccupied: Set<string>): number => {
    let myMobility = 0;
    myPos.forEach(p => {
      myMobility += getReachable(p[0], p[1], localOccupied).length;
    });
    return myMobility * 10 + Math.random() * 10;
  };

  const allMoves: AmazonMove[] = [];
  
  myPlayer.positions.forEach((startPos, pieceIdx) => {
     const reachableMoves = getReachable(startPos.r, startPos.c, initialOccupied);
     
     let sampleMoves = reachableMoves;
     if (difficulty !== 'estrema' && sampleMoves.length > 15) {
         sampleMoves = sampleMoves.sort(() => Math.random() - 0.5).slice(0, 15);
     } else if (difficulty === 'estrema' && sampleMoves.length > 25) {
         sampleMoves.sort((a,b) => {
             const distA = Math.abs(a[0] - bSize/2) + Math.abs(a[1] - bSize/2) + Math.random() * 1.5;
             const distB = Math.abs(b[0] - bSize/2) + Math.abs(b[1] - bSize/2) + Math.random() * 1.5;
             return distA - distB;
         });
         sampleMoves = sampleMoves.slice(0, 25);
     }
     
     const myBasePos = myPlayer.positions.map((p, i) => [p.r, p.c]);
     const oppBasePos = oppPlayer.positions.map(p => [p.r, p.c]);

     sampleMoves.forEach(([qr, qc]) => {
         const moveOccupied = new Set(initialOccupied);
         moveOccupied.delete(`${startPos.r},${startPos.c}`);
         moveOccupied.add(`${qr},${qc}`);

         const myPosObj = myBasePos.map((p, i) => i === pieceIdx ? [qr, qc] : p);
         const potentialArrows = getReachable(qr, qc, moveOccupied);
         
         let sampleArrows = potentialArrows;
         if (difficulty === 'normale' && sampleArrows.length > 3) sampleArrows = sampleArrows.sort(() => Math.random() - 0.5).slice(0, 3);
         else if (difficulty === 'difficile' && sampleArrows.length > 8) sampleArrows = sampleArrows.sort(() => Math.random() - 0.5).slice(0, 8);
         else if (difficulty === 'estrema' && sampleArrows.length > 20) {
             sampleArrows.sort((a,b) => {
                 let distOppA = Infinity;
                 let distOppB = Infinity;
                 oppBasePos.forEach(op => {
                     distOppA = Math.min(distOppA, Math.abs(a[0]-op[0]) + Math.abs(a[1]-op[1]));
                     distOppB = Math.min(distOppB, Math.abs(b[0]-op[0]) + Math.abs(b[1]-op[1]));
                 });
                 return (distOppA + Math.random() * 1.5) - (distOppB + Math.random() * 1.5);
             });
             sampleArrows = sampleArrows.slice(0, 20);
         }

         const openingJitterScale = burntCells.size <= 4 ? 140 : burntCells.size <= 8 ? 65 : 22;

         sampleArrows.forEach(([ar, ac]) => {
            moveOccupied.add(`${ar},${ac}`);
            
            let score = 0;
            if (difficulty === 'normale') {
               score = evaluateStateSemplice(myPosObj as [number,number][], oppBasePos as [number,number][], moveOccupied);
            } else {
               score = evaluateState(myPosObj as [number,number][], oppBasePos as [number,number][], moveOccupied);
               score += Math.random() * openingJitterScale;
            }

            allMoves.push({ pieceIdx, r: qr, c: qc, arrowR: ar, arrowC: ac, score });
            
            moveOccupied.delete(`${ar},${ac}`);
         });
     });
  });

  if (allMoves.length === 0) return null;

  allMoves.sort((a,b) => b.score - a.score);
  const topAmazonScore = allMoves[0].score;
  const amazonMargin = burntCells.size <= 6 ? 110 : 35;
  const topAmazonPool = allMoves.filter(m => topAmazonScore - m.score <= amazonMargin);
  const best = topAmazonPool[Math.floor(Math.random() * topAmazonPool.length)] || allMoves[0];

  return {
    pieceIdx: best.pieceIdx,
    movePos: { r: best.r, c: best.c },
    wallTarget: { r: best.arrowR, c: best.arrowC }
  };
};

interface CorsaCandidateWall {
  r: number;
  c: number;
  isHoriz: boolean;
  priority: number;
  netDelta: number;
}

const getBestCorsaMoveForAI = (
  gameState: GameState,
  aiPlayerId: PlayerId,
  difficulty: Difficulty
): AIAction | null => {
  const players = gameState.players;
  const aiIdx = players.findIndex(p => p.id === aiPlayerId);
  if (aiIdx === -1 || players[aiIdx].positions.length === 0) return null;

  const isEstrema = difficulty === 'estrema';
  const isDifficile = difficulty === 'difficile';
  const startPos = players[aiIdx].positions[0];
  const myRootPos = startPos.r * 9 + startPos.c;
  const edges = buildCorsaEdgesMask(gameState.walls);
  const playerIds = players.map(p => p.id);
  const positions = players.map(p => (p.positions.length > 0 ? p.positions[0].r * 9 + p.positions[0].c : 40));
  const wallsLeft = players.map(p => p.wallsLeft || 0);
  const numPlayers = players.length;

  // Sliding-window anti-oscillation lookup: discourage revisiting recent cells when walls haven't changed
  const histKey = `${difficulty}:${numPlayers}:${aiPlayerId}`;
  const currentTurnCount = gameState.turnCount || 0;
  const wallsLen = gameState.walls.length;
  const prevHistory = corsaAiMoveHistory.get(histKey);
  let activeRecentPositions: number[] = [myRootPos];
  if (
    prevHistory &&
    currentTurnCount > prevHistory.lastTurnCount &&
    prevHistory.wallsLen === wallsLen &&
    prevHistory.recentPositions.length > 0 &&
    prevHistory.recentPositions[prevHistory.recentPositions.length - 1] === myRootPos
  ) {
    activeRecentPositions = prevHistory.recentPositions.slice(-6);
  }

  const countVisitsOnSameWalls = (cellIdx: number): number => {
    let count = 0;
    for (let i = 0; i < activeRecentPositions.length; i++) {
      if (activeRecentPositions[i] === cellIdx) count++;
    }
    return count;
  };

  const recordChosenAction = (action: AIAction | null) => {
    if (!action) return;
    if (action.fugaWallTarget) {
      corsaAiMoveHistory.set(histKey, {
        recentPositions: [myRootPos],
        wallsLen: wallsLen + 2,
        lastTurnCount: currentTurnCount,
      });
    } else {
      const nextPosIdx = action.movePos.r * 9 + action.movePos.c;
      const nextRecent = [...activeRecentPositions, nextPosIdx].slice(-6);
      corsaAiMoveHistory.set(histKey, {
        recentPositions: nextRecent,
        wallsLen,
        lastTurnCount: currentTurnCount,
      });
    }
  };

  // Identify primary opponent (closest to their goal by true shortest path)
  let primaryOppIdx = (aiIdx + 1) % numPlayers;
  let bestOppDist = 999;
  for (let i = 0; i < numPlayers; i++) {
    if (i === aiIdx) continue;
    const d = computeCorsaShortestDistFast(positions[i], playerIds[i], edges);
    if (d < bestOppDist) {
      bestOppDist = d;
      primaryOppIdx = i;
    }
  }

  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const SOFT_TIME_LIMIT_MS = isEstrema ? 270 : isDifficile ? 145 : 65;
  const HARD_D1_LIMIT_MS = 900;
  let currentTimeBudgetMs = HARD_D1_LIMIT_MS;
  let timeAborted = false;
  let nodeCount = 0;

  const checkTimeLimit = () => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - startTime > currentTimeBudgetMs) {
      timeAborted = true;
    }
    return timeAborted;
  };

  const allPlayersHavePath = (skipIdx1: number, skipIdx2: number): boolean => {
    for (let i = 0; i < numPlayers; i++) {
      if (i === skipIdx1 || i === skipIdx2) continue;
      if (computeCorsaShortestDistFast(positions[i], playerIds[i], edges) >= 999) return false;
    }
    return true;
  };

  const evaluateState = (turnIdx: number, ply: number): number => {
    const myAnalysis = analyzeCorsaPlayerPath(positions[aiIdx], aiPlayerId, edges, true);
    if (myAnalysis.shortestDist >= 999) return -9999999;
    if (myAnalysis.shortestDist === 0) return 1000000 - ply * 1000;

    // In multiplayer (>2), consider the closest opponent
    let targetOppIdx = primaryOppIdx;
    let oppAnalysis = analyzeCorsaPlayerPath(positions[targetOppIdx], playerIds[targetOppIdx], edges, true);
    if (oppAnalysis.shortestDist >= 999) return -9999999;

    if (numPlayers > 2) {
      for (let i = 0; i < numPlayers; i++) {
        if (i === aiIdx || i === primaryOppIdx) continue;
        const alt = analyzeCorsaPlayerPath(positions[i], playerIds[i], edges, true);
        if (alt.shortestDist >= 999) return -9999999;
        if (alt.shortestDist < oppAnalysis.shortestDist) {
          oppAnalysis = alt;
          targetOppIdx = i;
        }
      }
    }

    // Even if opponent wins within horizon, preserve myShortestDist preference so AI still advances logically
    if (oppAnalysis.shortestDist === 0) return -1000000 + ply * 1000 - myAnalysis.shortestDist * 40;

    // Effective distance accounting for immediate pawn jumps or face-to-face blocks
    let myEffDist = myAnalysis.shortestDist;
    let oppEffDist = oppAnalysis.shortestDist;

    const myPawnMoves = getFastCorsaPawnMoves(positions[aiIdx], positions, aiIdx, edges);
    if (myPawnMoves.length > 0) {
      let bestMoveDist = 999;
      for (let i = 0; i < myPawnMoves.length; i++) {
        const d = myAnalysis.dist[myPawnMoves[i]];
        if (d < bestMoveDist) bestMoveDist = d;
      }
      if (bestMoveDist < 999) {
        if (turnIdx === aiIdx && bestMoveDist + 1 < myEffDist) {
          myEffDist = bestMoveDist + 1;
        } else if (bestMoveDist + 1 > myEffDist) {
          myEffDist = bestMoveDist + 1;
        }
      }
    }

    const oppPawnMoves = getFastCorsaPawnMoves(positions[targetOppIdx], positions, targetOppIdx, edges);
    if (oppPawnMoves.length > 0) {
      let bestOppMoveDist = 999;
      for (let i = 0; i < oppPawnMoves.length; i++) {
        const d = oppAnalysis.dist[oppPawnMoves[i]];
        if (d < bestOppMoveDist) bestOppMoveDist = d;
      }
      if (bestOppMoveDist < 999) {
        if (turnIdx === targetOppIdx && bestOppMoveDist + 1 < oppEffDist) {
          oppEffDist = bestOppMoveDist + 1;
        } else if (bestOppMoveDist + 1 > oppEffDist) {
          oppEffDist = bestOppMoveDist + 1;
        }
      }
    }

    const isMyTurn = turnIdx === aiIdx;
    const tempoBonus = isMyTurn ? 520 : -520;
    const raceDiff = oppEffDist - myEffDist;

    let score = raceDiff * 1000 + tempoBonus;

    // Critical endgame urgency: if opponent is about to reach goal and is ahead in tempo
    const oppWinningRace = oppEffDist < myEffDist || (oppEffDist === myEffDist && !isMyTurn);
    const myWinningRace = myEffDist < oppEffDist || (myEffDist === oppEffDist && isMyTurn);

    if (oppWinningRace) {
      if (oppEffDist === 1) score -= 2200;
      else if (oppEffDist === 2) score -= 1050;
      else if (oppEffDist === 3) score -= 420;
    } else if (myWinningRace) {
      if (myEffDist === 1) score += 2200;
      else if (myEffDist === 2) score += 1050;
      else if (myEffDist === 3) score += 420;
    }

    // Wall resource conservation vs tactical expenditure
    const myW = Math.min(10, Math.max(0, wallsLeft[aiIdx]));
    const oppW = Math.min(10, Math.max(0, wallsLeft[targetOppIdx]));
    let myWallWeight = 0.95;
    if (oppWinningRace) {
      if (oppEffDist <= 2) {
        myWallWeight = 0.36;
      } else if (oppEffDist <= 5 || raceDiff <= -2) {
        myWallWeight = isEstrema ? 0.58 : isDifficile ? 0.65 : 0.78;
      } else {
        myWallWeight = isEstrema ? 0.78 : isDifficile ? 0.85 : 0.95;
      }
    } else if (myWinningRace) {
      if (oppW === 0) {
        myWallWeight = 1.15;
      } else if (myEffDist <= 3) {
        myWallWeight = isEstrema ? 0.82 : 0.90;
      } else {
        myWallWeight = isEstrema ? 0.95 : isDifficile ? 1.0 : 1.08;
      }
    }
    score += CORSA_WALL_VALUES[myW] * myWallWeight - CORSA_WALL_VALUES[oppW];

    // Corridor choke, bottleneck & backtrack trap heuristics
    if (oppAnalysis.mustBacktrack) {
      score += myW > 0 ? 440 : 210;
    }
    if (myAnalysis.mustBacktrack) {
      score -= oppW > 0 ? 460 : 220;
    }
    if (oppAnalysis.chokeMargin > 0 && myW > 0) {
      score += oppAnalysis.chokeMargin * (isEstrema ? 140 : 100);
    }
    if (myAnalysis.chokeMargin > 0 && oppW > 0) {
      score -= myAnalysis.chokeMargin * (isEstrema ? 130 : 95);
    }

    score += (oppAnalysis.optimalExits === 0 ? 0 : Math.min(3, myAnalysis.optimalExits) - Math.min(3, oppAnalysis.optimalExits)) * 75;
    score += (myAnalysis.corridorBranches - oppAnalysis.corridorBranches) * (isEstrema ? 38 : 28);

    // Positional progress and center control tie-breakers
    const myR = Math.floor(positions[aiIdx] / 9);
    const myC = positions[aiIdx] % 9;
    const rawProgress =
      aiPlayerId === 1 ? 8 - myR : aiPlayerId === 2 ? myR : aiPlayerId === 3 ? myC : 8 - myC;
    score += rawProgress * 18;
    const centerOffset = aiPlayerId <= 2 ? myC - 4 : myR - 4;
    score -= Math.abs(centerOffset) * (isEstrema ? 12 : 8);

    return score;
  };

  // Pre-scan at root for dangerous opponent trap walls against AI ONLY if AI can actually place anti-trap walls
  const dangerousOppWallIntersections = new Uint8Array(64);
  if ((isEstrema || isDifficile) && wallsLeft[aiIdx] > 0 && wallsLeft[primaryOppIdx] > 0) {
    const baseMyDist = computeCorsaShortestDistFast(positions[aiIdx], aiPlayerId, edges);
    const baseOppDist = computeCorsaShortestDistFast(positions[primaryOppIdx], playerIds[primaryOppIdx], edges);
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        for (let orient = 0; orient < 2; orient++) {
          const isHoriz = orient === 0;
          if (!canPlaceCorsaWallFast(edges, r, c, isHoriz)) continue;
          applyCorsaWallFast(edges, r, c, isHoriz);
          const newMyDist = computeCorsaShortestDistFast(positions[aiIdx], aiPlayerId, edges);
          const newOppDist = computeCorsaShortestDistFast(positions[primaryOppIdx], playerIds[primaryOppIdx], edges);
          removeCorsaWallFast(edges, r, c, isHoriz);
          if (newMyDist < 999 && newOppDist < 999) {
            const dmgToMe = (newMyDist - baseMyDist) - (newOppDist - baseOppDist);
            if (dmgToMe >= 2) {
              dangerousOppWallIntersections[r * 8 + c] = Math.max(
                dangerousOppWallIntersections[r * 8 + c],
                Math.min(10, dmgToMe)
              );
            }
          }
        }
      }
    }
  }

  const computeDistancesFromCell = (startIdx: number): Int16Array => {
    const dArr = new Int16Array(81);
    dArr.fill(999);
    let h = 0;
    let t = 0;
    dArr[startIdx] = 0;
    corsaBfsQueue[t++] = startIdx;
    while (h < t) {
      const curr = corsaBfsQueue[h++];
      const nd = dArr[curr] + 1;
      const cr = Math.floor(curr / 9);
      const cc = curr % 9;
      const e = edges[curr];
      if (cr > 0 && (e & 1) === 0 && dArr[curr - 9] === 999) {
        dArr[curr - 9] = nd;
        corsaBfsQueue[t++] = curr - 9;
      }
      if (cr < 8 && (e & 2) === 0 && dArr[curr + 9] === 999) {
        dArr[curr + 9] = nd;
        corsaBfsQueue[t++] = curr + 9;
      }
      if (cc > 0 && (e & 4) === 0 && dArr[curr - 1] === 999) {
        dArr[curr - 1] = nd;
        corsaBfsQueue[t++] = curr - 1;
      }
      if (cc < 8 && (e & 8) === 0 && dArr[curr + 1] === 999) {
        dArr[curr + 1] = nd;
        corsaBfsQueue[t++] = curr + 1;
      }
    }
    return dArr;
  };

  const generateCandidateWalls = (
    moverIdx: number,
    targetIdx: number,
    maxWalls: number,
    isRoot: boolean
  ): CorsaCandidateWall[] => {
    if (wallsLeft[moverIdx] <= 0 || timeAborted) return [];
    const moverId = playerIds[moverIdx];
    const targetId = playerIds[targetIdx];
    const moverPos = positions[moverIdx];
    const targetPos = positions[targetIdx];

    const baseMover = analyzeCorsaPlayerPath(moverPos, moverId, edges, isRoot);
    const baseTarget = analyzeCorsaPlayerPath(targetPos, targetId, edges, isRoot);
    if (baseMover.shortestDist >= 999 || baseTarget.shortestDist >= 999) return [];

    const distFromTarget = computeDistancesFromCell(targetPos);
    const distFromMover = computeDistancesFromCell(moverPos);
    const targetNearPathMask = new Uint8Array(81);
    const moverShortestPathMask = new Uint8Array(81);
    const rootReachExtra = isEstrema ? 2 : isDifficile ? 1 : 0;
    const targetMaxLen = baseTarget.shortestDist + (isRoot ? rootReachExtra : 0);

    for (let idx = 0; idx < 81; idx++) {
      if (distFromTarget[idx] + baseTarget.dist[idx] <= targetMaxLen) {
        targetNearPathMask[idx] = 1;
      }
      if (distFromMover[idx] + baseMover.dist[idx] === baseMover.shortestDist) {
        moverShortestPathMask[idx] = 1;
      }
    }

    const candidates: CorsaCandidateWall[] = [];
    const tr = Math.floor(targetPos / 9);
    const tc = targetPos % 9;
    let checksCount = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const idx = r * 9 + c;
        const antiTrapDmg = isRoot && moverIdx === aiIdx ? dangerousOppWallIntersections[r * 8 + c] : 0;
        const touchesTargetPath =
          targetNearPathMask[idx] === 1 ||
          targetNearPathMask[idx + 1] === 1 ||
          targetNearPathMask[idx + 9] === 1 ||
          targetNearPathMask[idx + 10] === 1;

        if (!touchesTargetPath && antiTrapDmg < 2) continue;

        const touchesMoverPath =
          moverShortestPathMask[idx] === 1 ||
          moverShortestPathMask[idx + 1] === 1 ||
          moverShortestPathMask[idx + 9] === 1 ||
          moverShortestPathMask[idx + 10] === 1;

        for (let orient = 0; orient < 2; orient++) {
          if (!isRoot && (checksCount++ & 15) === 0 && checkTimeLimit()) {
            return candidates;
          }
          const isHoriz = orient === 0;
          if (!canPlaceCorsaWallFast(edges, r, c, isHoriz)) continue;

          applyCorsaWallFast(edges, r, c, isHoriz);
          const newTargetDist = touchesTargetPath
            ? computeCorsaShortestDistFast(targetPos, targetId, edges)
            : baseTarget.shortestDist;
          if (newTargetDist >= 999) {
            removeCorsaWallFast(edges, r, c, isHoriz);
            continue;
          }
          const newMoverDist = touchesMoverPath
            ? computeCorsaShortestDistFast(moverPos, moverId, edges)
            : baseMover.shortestDist;
          if (newMoverDist >= 999 || (numPlayers > 2 && !allPlayersHavePath(moverIdx, targetIdx))) {
            removeCorsaWallFast(edges, r, c, isHoriz);
            continue;
          }

          const oppDelta = newTargetDist - baseTarget.shortestDist;
          const myDelta = newMoverDist - baseMover.shortestDist;
          const netDelta = oppDelta - myDelta;

          const antiTrapBonus = antiTrapDmg >= 2 ? antiTrapDmg * 220 : 0;

          if (netDelta < 0 && antiTrapBonus === 0) {
            removeCorsaWallFast(edges, r, c, isHoriz);
            continue;
          }

          let tacticalBonus = antiTrapBonus;
          let narrowsCorridor = false;

          // Only run deep branch analysis at root; inner nodes use fast shortest-path delta + proximity
          if (isRoot && oppDelta >= 0 && touchesTargetPath) {
            const newTargetAnalysis = analyzeCorsaPlayerPath(targetPos, targetId, edges, true);
            if (newTargetAnalysis.mustBacktrack && !baseTarget.mustBacktrack) {
              tacticalBonus += 360;
              narrowsCorridor = true;
            }
            if (newTargetAnalysis.chokeMargin > baseTarget.chokeMargin) {
              tacticalBonus += (newTargetAnalysis.chokeMargin - baseTarget.chokeMargin) * 180;
              narrowsCorridor = true;
            }
            if (newTargetAnalysis.optimalExits < baseTarget.optimalExits) {
              tacticalBonus += (baseTarget.optimalExits - newTargetAnalysis.optimalExits) * 140;
              if (newTargetAnalysis.optimalExits === 1) tacticalBonus += 90;
              narrowsCorridor = true;
            }
            if (newTargetAnalysis.corridorBranches < baseTarget.corridorBranches) {
              tacticalBonus += (baseTarget.corridorBranches - newTargetAnalysis.corridorBranches) * 35;
              narrowsCorridor = true;
            }
          }

          removeCorsaWallFast(edges, r, c, isHoriz);

          if (netDelta >= 1 || (isRoot && netDelta === 0 && (narrowsCorridor || antiTrapBonus > 0))) {
            const distToTarget = Math.abs(r - tr) + Math.abs(c - tc);
            const proximityBonus = Math.max(0, 12 - distToTarget) * 8;
            const priority = netDelta * 1000 + tacticalBonus + proximityBonus;
            candidates.push({ r, c, isHoriz, priority, netDelta });
          }
        }
      }
    }

    candidates.sort((a, b) => b.priority - a.priority);
    return candidates.slice(0, maxWalls);
  };

  const alphaBeta = (
    depth: number,
    alpha: number,
    beta: number,
    turnIdx: number,
    ply: number
  ): number => {
    nodeCount++;
    if ((nodeCount & 7) === 0 && checkTimeLimit()) {
      return 0;
    }
    if (timeAborted) return 0;

    const myDistNow = computeCorsaShortestDistFast(positions[aiIdx], aiPlayerId, edges);
    if (myDistNow === 0) return 1000000 - ply * 1000;
    const oppDistNow = computeCorsaShortestDistFast(positions[primaryOppIdx], playerIds[primaryOppIdx], edges);
    if (oppDistNow === 0) return -1000000 + ply * 1000 - myDistNow * 40;

    if (depth <= 0) {
      return evaluateState(turnIdx, ply);
    }

    const isMaximizing = turnIdx === aiIdx;
    const nextTurnIdx = isMaximizing ? primaryOppIdx : aiIdx;
    const moverPos = positions[turnIdx];
    const moverId = playerIds[turnIdx];
    const moverAnalysis = analyzeCorsaPlayerPath(moverPos, moverId, edges, false);

    // 1. Generate and order legal pawn moves (best shortest-path moves first)
    const pawnMoves = getFastCorsaPawnMoves(moverPos, positions, turnIdx, edges);
    pawnMoves.sort((a, b) => {
      const da = moverAnalysis.dist[a];
      const db = moverAnalysis.dist[b];
      if (da !== db) return da - db;
      const axisOffsetA = moverId <= 2 ? (a % 9) - 4 : Math.floor(a / 9) - 4;
      const axisOffsetB = moverId <= 2 ? (b % 9) - 4 : Math.floor(b / 9) - 4;
      return Math.abs(axisOffsetA) - Math.abs(axisOffsetB);
    });

    const maxPawnMoves = ply === 1 ? (isEstrema ? 4 : 3) : 2;
    const orderedPawnMoves = pawnMoves.slice(0, maxPawnMoves);

    // 2. Generate top tactical wall placements (calibrated per difficulty & ply)
    const maxWalls = isEstrema
      ? ply === 1 ? 7 : ply === 2 ? 4 : 3
      : isDifficile
      ? ply === 1 ? 5 : 3
      : ply === 1 ? 3 : 2;
    const candidateWalls = generateCandidateWalls(
      turnIdx,
      isMaximizing ? primaryOppIdx : aiIdx,
      maxWalls,
      false
    );
    if (timeAborted) return 0;

    if (isMaximizing) {
      let value = -Infinity;
      const wallsFirst = oppDistNow <= 2 && candidateWalls.length > 0 && candidateWalls[0].netDelta >= 1;

      const runPawnMoves = () => {
        for (let i = 0; i < orderedPawnMoves.length; i++) {
          const mIdx = orderedPawnMoves[i];
          positions[turnIdx] = mIdx;
          const childVal = alphaBeta(depth - 1, alpha, beta, nextTurnIdx, ply + 1);
          positions[turnIdx] = moverPos;
          if (timeAborted) return;
          if (childVal > value) value = childVal;
          if (value > alpha) alpha = value;
          if (alpha >= beta) return;
        }
      };

      const runWalls = () => {
        for (let i = 0; i < candidateWalls.length; i++) {
          const w = candidateWalls[i];
          applyCorsaWallFast(edges, w.r, w.c, w.isHoriz);
          wallsLeft[turnIdx]--;
          const childVal = alphaBeta(depth - 1, alpha, beta, nextTurnIdx, ply + 1);
          wallsLeft[turnIdx]++;
          removeCorsaWallFast(edges, w.r, w.c, w.isHoriz);
          if (timeAborted) return;
          if (childVal > value) value = childVal;
          if (value > alpha) alpha = value;
          if (alpha >= beta) return;
        }
      };

      if (wallsFirst) {
        runWalls();
        if (alpha < beta && !timeAborted) runPawnMoves();
      } else {
        runPawnMoves();
        if (alpha < beta && !timeAborted) runWalls();
      }

      if (timeAborted) return 0;
      return value === -Infinity ? evaluateState(turnIdx, ply) : value;
    } else {
      let value = Infinity;
      const wallsFirst = myDistNow <= 2 && candidateWalls.length > 0 && candidateWalls[0].netDelta >= 1;

      const runPawnMoves = () => {
        for (let i = 0; i < orderedPawnMoves.length; i++) {
          const mIdx = orderedPawnMoves[i];
          positions[turnIdx] = mIdx;
          const childVal = alphaBeta(depth - 1, alpha, beta, nextTurnIdx, ply + 1);
          positions[turnIdx] = moverPos;
          if (timeAborted) return;
          if (childVal < value) value = childVal;
          if (value < beta) beta = value;
          if (alpha >= beta) return;
        }
      };

      const runWalls = () => {
        for (let i = 0; i < candidateWalls.length; i++) {
          const w = candidateWalls[i];
          applyCorsaWallFast(edges, w.r, w.c, w.isHoriz);
          wallsLeft[turnIdx]--;
          const childVal = alphaBeta(depth - 1, alpha, beta, nextTurnIdx, ply + 1);
          wallsLeft[turnIdx]++;
          removeCorsaWallFast(edges, w.r, w.c, w.isHoriz);
          if (timeAborted) return;
          if (childVal < value) value = childVal;
          if (value < beta) beta = value;
          if (alpha >= beta) return;
        }
      };

      if (wallsFirst) {
        runWalls();
        if (alpha < beta && !timeAborted) runPawnMoves();
      } else {
        runPawnMoves();
        if (alpha < beta && !timeAborted) runWalls();
      }

      if (timeAborted) return 0;
      return value === Infinity ? evaluateState(turnIdx, ply) : value;
    }
  };

  // --- ROOT ACTION GENERATION & ITERATIVE DEEPENING SELECTION ---
  const myRootAnalysis = analyzeCorsaPlayerPath(myRootPos, aiPlayerId, edges, false);
  const rootPawnMoves = getFastCorsaPawnMoves(myRootPos, positions, aiIdx, edges);

  // Immediate winning pawn move check
  for (let i = 0; i < rootPawnMoves.length; i++) {
    const mIdx = rootPawnMoves[i];
    if (myRootAnalysis.dist[mIdx] === 0) {
      const winAction: AIAction = {
        pieceIdx: 0,
        movePos: { r: Math.floor(mIdx / 9), c: mIdx % 9 },
        wallTarget: null,
      };
      recordChosenAction(winAction);
      return winAction;
    }
  }

  const prevStepPosIdx =
    activeRecentPositions.length >= 2 ? activeRecentPositions[activeRecentPositions.length - 2] : -1;

  rootPawnMoves.sort((a, b) => {
    const da = myRootAnalysis.dist[a];
    const db = myRootAnalysis.dist[b];
    if (da !== db) return da - db;
    const va = countVisitsOnSameWalls(a);
    const vb = countVisitsOnSameWalls(b);
    if (va !== vb) return va - vb;
    const axisOffsetA = aiPlayerId <= 2 ? (a % 9) - 4 : Math.floor(a / 9) - 4;
    const axisOffsetB = aiPlayerId <= 2 ? (b % 9) - 4 : Math.floor(b / 9) - 4;
    return Math.abs(axisOffsetA) - Math.abs(axisOffsetB);
  });

  const minPawnDist =
    rootPawnMoves.length > 0 ? myRootAnalysis.dist[rootPawnMoves[0]] : myRootAnalysis.shortestDist;

  const rootWallFetchLimit = isEstrema ? 18 : isDifficile ? 14 : 8;
  const rootWallKeepLimit = isEstrema ? 14 : isDifficile ? 10 : 5;
  const rawRootWalls = generateCandidateWalls(aiIdx, primaryOppIdx, rootWallFetchLimit, true);
  // Filter with isValidFugaWall at root to guarantee 100% compatibility with App.tsx execution
  const rootWalls: CorsaCandidateWall[] = [];
  for (let i = 0; i < rawRootWalls.length; i++) {
    const w = rawRootWalls[i];
    const orientation: 'h' | 'v' = w.isHoriz ? 'h' : 'v';
    if (isValidFugaWall({ r: w.r, c: w.c, orientation }, gameState.walls, gameState.players, 'corsa')) {
      rootWalls.push(w);
      if (rootWalls.length >= rootWallKeepLimit) break;
    }
  }

  interface CorsaRootCandidate {
    action: AIAction;
    isWall: boolean;
    mIdx: number;
    wall?: CorsaCandidateWall;
    pawnDist: number;
    penalty: number;
  }

  const pawnsClose =
    Math.abs(Math.floor(myRootPos / 9) - Math.floor(positions[primaryOppIdx] / 9)) +
      Math.abs((myRootPos % 9) - (positions[primaryOppIdx] % 9)) <=
    2;

  const rootCandidates: CorsaRootCandidate[] = [];
  for (let i = 0; i < rootPawnMoves.length; i++) {
    const mIdx = rootPawnMoves[i];
    const pDist = myRootAnalysis.dist[mIdx];
    const visits = countVisitsOnSameWalls(mIdx);
    const repeatPenalty = visits > 0 ? 650 * visits + (mIdx === prevStepPosIdx ? 250 : 0) : 0;
    // Penalize moving away from the open shortest path when a shorter move exists (prevents phantom-wall paralysis)
    const allowJumpSidestep = bestOppDist <= 2 && pawnsClose;
    const regressionSteps = !allowJumpSidestep ? Math.max(0, pDist - minPawnDist) : 0;
    const regressionPenalty = regressionSteps * (wallsLeft[aiIdx] === 0 ? 420 : 320);

    rootCandidates.push({
      action: {
        pieceIdx: 0,
        movePos: { r: Math.floor(mIdx / 9), c: mIdx % 9 },
        wallTarget: null,
      },
      isWall: false,
      mIdx,
      pawnDist: pDist,
      penalty: repeatPenalty + regressionPenalty,
    });
  }
  for (let i = 0; i < rootWalls.length; i++) {
    const w = rootWalls[i];
    rootCandidates.push({
      action: {
        pieceIdx: 0,
        movePos: startPos,
        wallTarget: null,
        fugaWallTarget: {
          r: w.r,
          c: w.c,
          orientation: w.isHoriz ? 'h' : 'v',
        },
      },
      isWall: true,
      mIdx: myRootPos,
      wall: w,
      pawnDist: myRootAnalysis.shortestDist,
      penalty: 20, // Small conservation bias so AI doesn't spend a wall on an equal score
    });
  }

  if (rootCandidates.length === 0) return null;

  const pawnEndgameNoWalls = wallsLeft[aiIdx] === 0 && wallsLeft[primaryOppIdx] === 0;
  const maxSearchDepth = isEstrema
    ? bestOppDist <= 3 || myRootAnalysis.shortestDist <= 3 || pawnsClose || pawnEndgameNoWalls
      ? 4
      : 3
    : isDifficile
    ? bestOppDist <= 2 || myRootAnalysis.shortestDist <= 2 || pawnEndgameNoWalls
      ? 3
      : 2
    : 1;
  const totalWallsOnBoard = Math.floor(gameState.walls.length / 2);
  const isEarlyOpening = totalWallsOnBoard <= 3 && myRootAnalysis.shortestDist >= 5 && bestOppDist >= 5;

  interface CorsaScoredRootAction {
    candidate: CorsaRootCandidate;
    score: number;
  }

  let completedResults: CorsaScoredRootAction[] | null = null;

  // Iterative Deepening: depth 1 (2-ply) ALWAYS completes cleanly; deeper iterations are kept ONLY if not aborted!
  for (let targetDepth = 1; targetDepth <= maxSearchDepth; targetDepth++) {
    const elapsedBefore = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime;
    if (targetDepth >= 2 && elapsedBefore > SOFT_TIME_LIMIT_MS * 0.78) {
      break;
    }

    currentTimeBudgetMs = targetDepth === 1 ? HARD_D1_LIMIT_MS : SOFT_TIME_LIMIT_MS;
    timeAborted = false;

    const iterResults: CorsaScoredRootAction[] = [];
    let bestEffectiveSoFar = -Infinity;
    const oppHasWalls = wallsLeft[primaryOppIdx] > 0;
    const savedOppWalls = wallsLeft[primaryOppIdx];
    const aiHasZeroWalls = wallsLeft[aiIdx] === 0;
    const raceWeight = aiHasZeroWalls ? 0.78 : isEstrema ? 0.22 : isDifficile ? 0.30 : 0.42;
    const raceProbeDepth = aiHasZeroWalls ? Math.min(2, targetDepth) : 1;

    for (let i = 0; i < rootCandidates.length; i++) {
      const cand = rootCandidates[i];
      // When Opp has no walls, root alpha cutoff matches the exact final score; otherwise evaluate full root scores for clean Expectimax blending
      const useWindow = !oppHasWalls && (!isEarlyOpening || targetDepth >= 2);
      const rawThreshold =
        useWindow && bestEffectiveSoFar > -Infinity ? bestEffectiveSoFar + cand.penalty : -Infinity;

      let advScore: number;
      let raceScore: number;

      if (cand.isWall && cand.wall) {
        const w = cand.wall;
        applyCorsaWallFast(edges, w.r, w.c, w.isHoriz);
        wallsLeft[aiIdx]--;
        advScore = alphaBeta(targetDepth, rawThreshold, Infinity, primaryOppIdx, 1);
        if (!timeAborted && oppHasWalls && Math.abs(advScore) < 500000) {
          wallsLeft[primaryOppIdx] = 0;
          raceScore = alphaBeta(raceProbeDepth, -Infinity, Infinity, primaryOppIdx, 1);
          wallsLeft[primaryOppIdx] = savedOppWalls;
        } else {
          raceScore = advScore;
        }
        wallsLeft[aiIdx]++;
        removeCorsaWallFast(edges, w.r, w.c, w.isHoriz);
      } else {
        positions[aiIdx] = cand.mIdx;
        advScore = alphaBeta(targetDepth, rawThreshold, Infinity, primaryOppIdx, 1);
        if (!timeAborted && oppHasWalls && Math.abs(advScore) < 500000) {
          wallsLeft[primaryOppIdx] = 0;
          raceScore = alphaBeta(raceProbeDepth, -Infinity, Infinity, primaryOppIdx, 1);
          wallsLeft[primaryOppIdx] = savedOppWalls;
        } else {
          raceScore = advScore;
        }
        positions[aiIdx] = myRootPos;
      }

      if (timeAborted) {
        break;
      }

      const blendedRaw =
        Math.abs(advScore) >= 500000 ? advScore : raceWeight * raceScore + (1 - raceWeight) * advScore;
      const effectiveScore = blendedRaw - cand.penalty;
      iterResults.push({ candidate: cand, score: effectiveScore });
      if (effectiveScore > bestEffectiveSoFar) {
        bestEffectiveSoFar = effectiveScore;
      }
    }

    if (!timeAborted && iterResults.length === rootCandidates.length) {
      completedResults = iterResults;
      // Order root candidates by latest completed scores for stronger alpha-beta cutoffs in the next depth
      iterResults.sort((a, b) => b.score - a.score);
      for (let i = 0; i < iterResults.length; i++) {
        rootCandidates[i] = iterResults[i].candidate;
      }
      // Clear forced-win / forced-loss short circuit
      if (iterResults[0].score > 900000) {
        break;
      }
    } else {
      // Discard aborted partial depth cleanly and keep previous completed depth results!
      break;
    }
  }

  if (!completedResults || completedResults.length === 0) {
    const fallback = rootCandidates[0].action;
    recordChosenAction(fallback);
    return fallback;
  }

  // Sort final completed scores descending; tie-break deterministically by shortest path & non-reversal
  completedResults.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.001) return b.score - a.score;
    if (a.candidate.isWall !== b.candidate.isWall) return a.candidate.isWall ? 1 : -1;
    if (a.candidate.pawnDist !== b.candidate.pawnDist) return a.candidate.pawnDist - b.candidate.pawnDist;
    return a.candidate.penalty - b.candidate.penalty;
  });

  let chosenAction = completedResults[0].candidate.action;

  // Allow subtle opening variety scaled by difficulty without ever picking a reversal or weakening center control
  const openingMargin = isEstrema ? 6 : isDifficile ? 14 : 26;
  if (isEarlyOpening && completedResults.length > 1 && completedResults[0].score < 500000) {
    const topScore = completedResults[0].score;
    const topOpeningCandidates = completedResults.filter(
      item =>
        topScore - item.score <= openingMargin &&
        item.score > -500000 &&
        countVisitsOnSameWalls(item.candidate.mIdx) === 0
    );
    if (topOpeningCandidates.length > 1) {
      chosenAction =
        topOpeningCandidates[Math.floor(Math.random() * topOpeningCandidates.length)].candidate.action;
    }
  }

  recordChosenAction(chosenAction);
  return chosenAction;
};

export const getBestMoveForAI = (gameState: GameState, playerId: PlayerId): AIAction | null => {
  // Per Quoridor ('corsa'), instrada tutti e 3 i livelli verso il motore bitmask Alpha-Beta calibrato per difficoltà
  if (gameState.gameMode === 'corsa') {
    const corsaAction = getBestCorsaMoveForAI(gameState, playerId, gameState.difficulty);
    if (corsaAction) return corsaAction;
  }

  const theme = gameState.boardTheme;
  const currentPlayer = gameState.players.find(p => p.id === playerId)!;
  const opponents = gameState.players.filter(p => p.id !== playerId);
  const territory = calculateTerritory(gameState.walls, gameState.players, theme);
  
  const piecesStatus = currentPlayer.positions.map(pos => territory.territoryMap[`${pos.r},${pos.c}`] === playerId);
  const hasAnyFreePiece = piecesStatus.some(isEnclosed => !isEnclosed);
  const allEnclosed = piecesStatus.every(isEnclosed => isEnclosed);

  const actions: { action: AIAction, score: number, tempWalls: Wall[], simulatedPlayers: Player[] }[] = [];

  const isWallGoV2 = gameState.gameMode === 'dominio' && gameState.wallGoVersion === 'v2';

  currentPlayer.positions.forEach((startPos, pieceIdx) => {
    if (hasAnyFreePiece && piecesStatus[pieceIdx] && !allEnclosed && !(isWallGoV2 && currentPlayer.hasWallbreaker)) return;

    const moves = getReachableCells(
      startPos,
      gameState.walls,
      gameState.players,
      theme.startsWith('amazons') ? Infinity : 2,
      theme,
      gameState.gameMode,
      undefined,
      isWallGoV2 ? { wallGoVersion: 'v2', pieceType: startPos.pieceType } : undefined
    );
    if (!theme.startsWith('amazons') && gameState.gameMode !== 'corsa' && !isWallGoV2 && !moves.some(m => m.r === startPos.r && m.c === startPos.c)) moves.push(startPos);

    if (gameState.gameMode === 'corsa') {
       // In corsa mode, action is EITHER move OR wall
       // Evaluate moves (with no walls attached)
       moves.forEach(movePos => {
           const simulatedPlayers = gameState.players.map(p => {
               if (p.id === playerId) {
                   const newPos = [...p.positions];
                   newPos[pieceIdx] = movePos;
                   return { ...p, positions: newPos };
               }
               return p;
           });
           const simulatedGameState = { ...gameState, players: simulatedPlayers };
           const score = evaluateBoardState(simulatedGameState, gameState.walls, playerId, opponents, gameState.difficulty);
           actions.push({ action: { pieceIdx, movePos, wallTarget: null }, score, tempWalls: gameState.walls, simulatedPlayers });
       });

       // Evaluate wall placements (with no move attached)
       if ((currentPlayer.wallsLeft || 0) > 0) {
           // Sia "Semplice" (normale = ex-Medio) sia "Medio" (difficile = ex-Difficile) usano il calcolo della distanza reale
           const closestOpponents = opponents.map(opp => {
               let minPath = Infinity;
               opp.positions.forEach(pos => {
                   const maps = getDistancesMap(pos, gameState.walls, theme);
                   for (let i=0; i<9; i++) {
                       const goalP = opp.id === 1 ? {r:0,c:i} : opp.id === 2 ? {r:8,c:i} : opp.id === 3 ? {r:i,c:8} : {r:i,c:0};
                       if (maps[goalP.r]) minPath = Math.min(minPath, maps[goalP.r][goalP.c]);
                   }
               });
               return { opp, pathLen: minPath };
           }).sort((a, b) => a.pathLen - b.pathLen).map(x => x.opp);

           // Evaluate ALL Fuga Fuga walls
           const validSampleWalls: { r: number, c: number, orientation: 'h'|'v' }[] = [];
           
           for (let r = 0; r < 8; r++) {
               for (let c = 0; c < 8; c++) {
                   if (isValidFugaWall({r, c, orientation: 'h'}, gameState.walls, gameState.players, theme)) {
                       validSampleWalls.push({r, c, orientation: 'h'});
                   }
                   if (isValidFugaWall({r, c, orientation: 'v'}, gameState.walls, gameState.players, theme)) {
                       validSampleWalls.push({r, c, orientation: 'v'});
                   }
               }
           }
           
           validSampleWalls.forEach(wallTarget => {
               const { r, c, orientation } = wallTarget;
               let w1Id, w2Id;
               if (orientation === 'h') {
                 w1Id = serializeWall(r, c, r+1, c);
                 w2Id = serializeWall(r, c+1, r+1, c+1);
               } else {
                 w1Id = serializeWall(r, c, r, c+1);
                 w2Id = serializeWall(r+1, c, r+1, c+1);
               }
               const tempWalls = [...gameState.walls, { id: w1Id, ownerId: playerId }, { id: w2Id, ownerId: playerId }];
               const simulatedPlayers = gameState.players.map(p => p.id === playerId ? { ...p, wallsLeft: (p.wallsLeft || 0) - 1 } : p);
               const simulatedGameState = { ...gameState, players: simulatedPlayers };
               const score = evaluateBoardState(simulatedGameState, tempWalls, playerId, opponents, gameState.difficulty);
               
               // Pass movePos as startPos representing returning "no move"
               actions.push({ action: { pieceIdx, movePos: startPos, wallTarget: null, fugaWallTarget: wallTarget }, score, tempWalls, simulatedPlayers });
           });
       }
    } else {
      moves.forEach(movePos => {
        const isTurnZero = gameState.turnCount === 0;

        const simulatedPlayers = gameState.players.map(p => {
            if (p.id === playerId) {
                const newPos = [...p.positions];
                newPos[pieceIdx] = { ...movePos, id: startPos.id, pieceType: startPos.pieceType };
                return { ...p, positions: newPos };
            }
            return p;
        });

        const rawWallOptions = (isTurnZero && !theme.startsWith('amazons')) ? [null] : getWallOptions(movePos, gameState.walls, theme, simulatedPlayers, gameState.gameMode);
        const wallOptions = rawWallOptions.length > 0 ? rawWallOptions : [null];
        
        wallOptions.forEach(wallTarget => {
          let tempWalls = [...gameState.walls];
          if (wallTarget && !theme.startsWith('amazons')) {
              const tempWallId = serializeWall(movePos.r, movePos.c, wallTarget.r, wallTarget.c);
              tempWalls.push({ id: tempWallId, ownerId: playerId });
          } else if (wallTarget && theme.startsWith('amazons')) {
              tempWalls.push({ id: `${wallTarget.r},${wallTarget.c}`, ownerId: playerId });
          }

          const simulatedGameState = { ...gameState, players: simulatedPlayers };

          const baseScore = evaluateBoardState(simulatedGameState, tempWalls, playerId, opponents, gameState.difficulty);
          // Add strategic opening perturbation in the early turns so the AI explores varied strong lines
          const placedWallsCount = gameState.walls.length;
          const preSortJitter =
            gameState.difficulty === 'maestro'
              ? placedWallsCount <= 2
                ? (Math.random() - 0.5) * 10
                : placedWallsCount <= 6
                  ? (Math.random() - 0.5) * 4
                  : 0
              : placedWallsCount <= 4
                ? (Math.random() - 0.5) * 48
                : placedWallsCount <= 8
                  ? (Math.random() - 0.5) * 26
                  : (Math.random() - 0.5) * 10;
          const score = baseScore + preSortJitter;
          actions.push({ action: { pieceIdx, movePos, wallTarget }, score, tempWalls, simulatedPlayers });
        });
      });

      // Wall Go II: evaluate path-based Wallbreaker moves (break 1 wall along move path, land, then place wall)
      if (isWallGoV2 && currentPlayer.hasWallbreaker && !gameState.usedWallbreakerThisTurn) {
        const breakMoves = getWallGoV2BreakableMoves(startPos, gameState.walls, gameState.players, theme, startPos.pieceType);
        const isSmallEnclosed = territory.enclosed[playerId] && territory.scores[playerId] < 22;
        const isPieceTrapped = moves.length === 0;
        const hammerPenalty = isPieceTrapped ? 0 : isSmallEnclosed ? -100 : 1200;

        breakMoves.forEach(bm => {
          const wallsAfterBreak = removeWall(gameState.walls, bm.wallToBreak.r1, bm.wallToBreak.c1, bm.wallToBreak.r2, bm.wallToBreak.c2);
          const movePos: Point = { r: bm.r, c: bm.c };
          const simulatedPlayers = gameState.players.map(p => {
            if (p.id === playerId) {
              const newPos = [...p.positions];
              newPos[pieceIdx] = { ...movePos, id: startPos.id, pieceType: startPos.pieceType };
              return { ...p, positions: newPos, hasWallbreaker: false };
            }
            return p;
          });
          const isTurnZero = gameState.turnCount === 0;
          const rawWallOptions = isTurnZero ? [null] : getWallOptions(movePos, wallsAfterBreak, theme, simulatedPlayers, gameState.gameMode);
          const wallOptions = rawWallOptions.length > 0 ? rawWallOptions : [null];

          wallOptions.forEach(wallTarget => {
            const tempWalls = [...wallsAfterBreak];
            if (wallTarget) {
              const tempWallId = serializeWall(movePos.r, movePos.c, wallTarget.r, wallTarget.c);
              tempWalls.push({ id: tempWallId, ownerId: playerId });
            }
            const simulatedGameState = { ...gameState, players: simulatedPlayers };
            const baseScore = evaluateBoardState(simulatedGameState, tempWalls, playerId, opponents, gameState.difficulty) - hammerPenalty;
            actions.push({
              action: { pieceIdx, movePos, wallTarget, breakWall: bm.wallToBreak },
              score: baseScore,
              tempWalls,
              simulatedPlayers
            });
          });
        });
      }
    }
  });

  if (actions.length === 0) return null;

  // Shuffle before sorting so exact ties are never biased toward pieceIdx 0 or fixed direction order
  for (let i = actions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = actions[i];
    actions[i] = actions[j];
    actions[j] = tmp;
  }

  actions.sort((a, b) => b.score - a.score);

  const isNormale = gameState.difficulty === 'normale';
  const isEstrema = gameState.difficulty === 'estrema';
  const isMaestro = gameState.difficulty === 'maestro';
  const isDominio = !gameState.gameMode || gameState.gameMode === 'dominio';
  // Per Quoridor ('corsa'): "Medio" (difficile) usa i parametri dell'ex-Difficile (estrema), "Semplice" (normale) usa i parametri dell'ex-Medio (difficile)
  const isCorsaExEstrema = gameState.gameMode === 'corsa' && gameState.difficulty === 'difficile';
  let TOP_N = isMaestro ? 26 : isEstrema ? 18 : (gameState.boardTheme.startsWith('amazons') ? 4 : 12);
  if (isNormale) TOP_N = 3; // Introduce minimal lookahead for Semplice
  if (gameState.gameMode === 'corsa') {
    TOP_N = isCorsaExEstrema ? 20 : 12;
  }
  
  const topActions = actions.slice(0, TOP_N);
  const searchStartMs = Date.now();
  const MAESTRO_TIME_BUDGET_MS = 280;
  
  let bestMinimaxScore = -Infinity;
  let bestAction: AIAction | null = null;
  const evaluatedTopActions: {
    action: AIAction;
    minimaxScore: number;
    worstOppWalls?: Wall[];
    worstOppPlayers?: Player[];
  }[] = [];

  // On Maestro in 3-4 player games, prioritize the most dangerous active opponent (closest unenclosed threat / highest score)
  let nextPlayer = opponents[0];
  if (isMaestro && opponents.length > 1) {
    let highestThreat = -Infinity;
    for (const opp of opponents) {
      const oppScore = territory.scores[opp.id] || 0;
      const unenclosedCount = opp.positions.filter(p => !territory.territoryMap[`${p.r},${p.c}`]).length;
      let minDistToMe = Infinity;
      for (const myP of currentPlayer.positions) {
        for (const opP of opp.positions) {
          const d = Math.abs(myP.r - opP.r) + Math.abs(myP.c - opP.c);
          if (d < minDistToMe) minDistToMe = d;
        }
      }
      const threat = unenclosedCount * 20 + oppScore * 2 - minDistToMe * 3;
      if (threat > highestThreat) {
        highestThreat = threat;
        nextPlayer = opp;
      }
    }
  }

  for (const { action, score, tempWalls, simulatedPlayers } of topActions) {
    let minScoreForUs = Infinity;
    let worstOppWalls: Wall[] | undefined = undefined;
    let worstOppPlayers: Player[] | undefined = undefined;
    let corsaMinPawnOnlyScore = Infinity;
    let hasOpponentMoves = false;
    let pruned = false;
    
    // Quick exit if AI is winning immediately
    if (score > 900000) {
       return action;
    }

    const oppTerritory = calculateTerritory(tempWalls, simulatedPlayers, theme);
    const oppPiecesStatus = nextPlayer.positions.map(pos => oppTerritory.territoryMap[`${pos.r},${pos.c}`] === nextPlayer.id);
    const oppHasAnyFreePiece = oppPiecesStatus.some(isEnclosed => !isEnclosed);
    const oppAllEnclosed = oppPiecesStatus.every(isEnclosed => isEnclosed);

    let oppEvalsCount = 0;
    let MAX_OPP_EVALS = isMaestro
      ? (theme.startsWith('amazons') ? 450 : 1050)
      : isEstrema
        ? (theme.startsWith('amazons') ? 400 : 800)
        : (theme.startsWith('amazons') ? 80 : 300);
    if (isNormale) MAX_OPP_EVALS = theme.startsWith('amazons') ? 10 : 30; // Very fast evaluation for Semplice
    if (gameState.gameMode === 'corsa') {
      MAX_OPP_EVALS = isCorsaExEstrema ? 800 : 300;
    }

    // For Maestro, order opponent pieces closest to our pieces first so alpha-beta cutoffs trigger rapidly
    const mySimPlayer = simulatedPlayers.find(p => p.id === playerId)!;
    const pieceIndices = nextPlayer.positions.map((_, i) => i);
    if (isMaestro && isDominio) {
      pieceIndices.sort((aIdx, bIdx) => {
        const pA = nextPlayer.positions[aIdx];
        const pB = nextPlayer.positions[bIdx];
        const distA = Math.min(...mySimPlayer.positions.map(mp => Math.abs(mp.r - pA.r) + Math.abs(mp.c - pA.c)));
        const distB = Math.min(...mySimPlayer.positions.map(mp => Math.abs(mp.r - pB.r) + Math.abs(mp.c - pB.c)));
        return distA - distB;
      });
    } else {
      pieceIndices.sort(() => Math.random() - 0.5);
    }

    for (const oppPieceIdx of pieceIndices) {
      if (oppEvalsCount >= MAX_OPP_EVALS || pruned) break;
      const oppStartPos = nextPlayer.positions[oppPieceIdx];
      if (oppHasAnyFreePiece && oppPiecesStatus[oppPieceIdx] && !oppAllEnclosed) continue;

      let oppMoves = getReachableCells(
        oppStartPos,
        tempWalls,
        simulatedPlayers,
        theme.startsWith('amazons') ? Infinity : 2,
        theme,
        gameState.gameMode,
        undefined,
        isWallGoV2 ? { wallGoVersion: 'v2', pieceType: oppStartPos.pieceType } : undefined
      );
      if (!theme.startsWith('amazons') && gameState.gameMode !== 'corsa' && !isWallGoV2 && !oppMoves.some(m => m.r === oppStartPos.r && m.c === oppStartPos.c)) oppMoves.push(oppStartPos);

      // For Maestro, order opponent moves toward our nearest piece / board center for tighter alpha-beta pruning
      if (isMaestro && isDominio) {
        oppMoves.sort((aPos, bPos) => {
          const distA = Math.min(...mySimPlayer.positions.map(mp => Math.abs(mp.r - aPos.r) + Math.abs(mp.c - aPos.c)));
          const distB = Math.min(...mySimPlayer.positions.map(mp => Math.abs(mp.r - bPos.r) + Math.abs(mp.c - bPos.c)));
          return distA - distB;
        });
      } else {
        oppMoves = oppMoves.sort(() => Math.random() - 0.5);
      }

      for (const oppMovePos of oppMoves) {
        if (oppEvalsCount >= MAX_OPP_EVALS || pruned) break;
        const oppSimulatedPlayers = simulatedPlayers.map(p => {
            if (p.id === nextPlayer.id) {
                const newPos = [...p.positions];
                newPos[oppPieceIdx] = { ...oppMovePos, id: oppStartPos.id, pieceType: oppStartPos.pieceType };
                return { ...p, positions: newPos };
            }
            return p;
        });

        if (gameState.gameMode === 'corsa') {
            hasOpponentMoves = true;
            const oppSimulatedGameStateMove = { ...gameState, players: oppSimulatedPlayers };
            const scoreAfterOpponentMove = evaluateBoardState(oppSimulatedGameStateMove, tempWalls, playerId, opponents, gameState.difficulty);
            if (scoreAfterOpponentMove < minScoreForUs) minScoreForUs = scoreAfterOpponentMove;
            if (scoreAfterOpponentMove < corsaMinPawnOnlyScore) corsaMinPawnOnlyScore = scoreAfterOpponentMove;
            oppEvalsCount++;

            const oppWallsLeft = nextPlayer.wallsLeft || 0;
            if (oppWallsLeft > 0 && oppEvalsCount < MAX_OPP_EVALS) {
                const myPlayer = simulatedPlayers.find(p => p.id === playerId);
                const startPos = (myPlayer && myPlayer.positions.length > 0) ? myPlayer.positions[0] : { r: 4, c: 4 };
                const validOppSampleWalls: { r: number, c: number, orientation: 'h'|'v', dist: number }[] = [];
                for (let r = 0; r < 8; r++) {
                    for (let c = 0; c < 8; c++) {
                        const dist = Math.abs(r - startPos.r) + Math.abs(c - startPos.c);
                        // Filtro deterministico sui muri vicini al percorso per evitare bias casuali tra mosse candidate
                        if (dist > (isCorsaExEstrema ? 5 : 4)) continue;
                        
                        if (isValidFugaWall({r, c, orientation: 'h'}, tempWalls, oppSimulatedPlayers, theme)) validOppSampleWalls.push({r, c, orientation: 'h', dist});
                        if (isValidFugaWall({r, c, orientation: 'v'}, tempWalls, oppSimulatedPlayers, theme)) validOppSampleWalls.push({r, c, orientation: 'v', dist});
                    }
                }
                
                validOppSampleWalls.sort((a,b) => a.dist - b.dist);
                const bestOppWalls = validOppSampleWalls.slice(0, isCorsaExEstrema ? 16 : 8);

                for (const wallTarget of bestOppWalls) {
                    if (oppEvalsCount >= MAX_OPP_EVALS) break;
                    const { r, c, orientation } = wallTarget;
                    let w1Id, w2Id;
                    if (orientation === 'h') {
                      w1Id = serializeWall(r, c, r+1, c);
                      w2Id = serializeWall(r, c+1, r+1, c+1);
                    } else {
                      w1Id = serializeWall(r, c, r, c+1);
                      w2Id = serializeWall(r+1, c, r+1, c+1);
                    }
                    const oppTempWalls = [...tempWalls, { id: w1Id, ownerId: nextPlayer.id }, { id: w2Id, ownerId: nextPlayer.id }];
                    const oppSimulatedPlayersWithWall = simulatedPlayers.map(p => p.id === nextPlayer.id ? { ...p, wallsLeft: oppWallsLeft - 1 } : p);
                    const scoreAfterOpponentWall = evaluateBoardState({ ...gameState, players: oppSimulatedPlayersWithWall }, oppTempWalls, playerId, opponents, gameState.difficulty);
                    if (scoreAfterOpponentWall < minScoreForUs) minScoreForUs = scoreAfterOpponentWall;
                    oppEvalsCount++;
                }
            }
        } else {
            let oppWallOptions = getWallOptions(oppMovePos, tempWalls, theme, oppSimulatedPlayers, gameState.gameMode);
            
            if (oppWallOptions.length === 0) {
                hasOpponentMoves = true;
                const oppSimulatedGameState = { ...gameState, players: oppSimulatedPlayers };
                const scoreAfterOpponent = evaluateBoardState(oppSimulatedGameState, tempWalls, playerId, opponents, gameState.difficulty);
                if (scoreAfterOpponent < minScoreForUs) {
                  minScoreForUs = scoreAfterOpponent;
                  worstOppWalls = tempWalls;
                  worstOppPlayers = oppSimulatedPlayers;
                }
                oppEvalsCount++;
                if (isMaestro && isDominio && minScoreForUs <= bestMinimaxScore - 120) {
                  pruned = true;
                  break;
                }
                continue;
            }

            if (oppWallOptions.length > 5) {
                 oppWallOptions = oppWallOptions.sort(() => Math.random() - 0.5).slice(0, (isMaestro || isEstrema) ? 20 : 8);
            }

            for (const oppWallTarget of oppWallOptions) {
              if (oppEvalsCount >= MAX_OPP_EVALS) break;
              hasOpponentMoves = true;
              let oppTempWalls = [...tempWalls];
              if (!theme.startsWith('amazons')) {
                  const oppTempWallId = serializeWall(oppMovePos.r, oppMovePos.c, oppWallTarget.r, oppWallTarget.c);
                  oppTempWalls.push({ id: oppTempWallId, ownerId: nextPlayer.id });
              } else {
                  oppTempWalls.push({ id: `${oppWallTarget.r},${oppWallTarget.c}`, ownerId: nextPlayer.id });
              }

              const oppSimulatedGameState = { ...gameState, players: oppSimulatedPlayers };
              const scoreAfterOpponent = evaluateBoardState(oppSimulatedGameState, oppTempWalls, playerId, opponents, gameState.difficulty);
              if (scoreAfterOpponent < minScoreForUs) {
                minScoreForUs = scoreAfterOpponent;
                worstOppWalls = oppTempWalls;
                worstOppPlayers = oppSimulatedPlayers;
              }
              oppEvalsCount++;
              // Alpha-beta cutoff on Maestro (keep a small margin so top-6 3-ply candidates aren't over-pruned)
              if (isMaestro && isDominio && evaluatedTopActions.length >= 6 && minScoreForUs <= bestMinimaxScore - 180) {
                pruned = true;
                break;
              }
            }
        }
      }

      // Maestro Wall Go II: also check opponent's Wallbreaker counter-threat if they still hold their hammer
      if (isMaestro && isWallGoV2 && nextPlayer.hasWallbreaker && !pruned && oppEvalsCount < MAX_OPP_EVALS) {
        const oppBreakMoves = getWallGoV2BreakableMoves(oppStartPos, tempWalls, simulatedPlayers, theme, oppStartPos.pieceType).slice(0, 6);
        for (const bm of oppBreakMoves) {
          if (oppEvalsCount >= MAX_OPP_EVALS || pruned) break;
          const wallsAfterOppBreak = removeWall(tempWalls, bm.wallToBreak.r1, bm.wallToBreak.c1, bm.wallToBreak.r2, bm.wallToBreak.c2);
          const oppBreakPlayers = simulatedPlayers.map(p => {
            if (p.id === nextPlayer.id) {
              const newPos = [...p.positions];
              newPos[oppPieceIdx] = { r: bm.r, c: bm.c, id: oppStartPos.id, pieceType: oppStartPos.pieceType };
              return { ...p, positions: newPos, hasWallbreaker: false };
            }
            return p;
          });
          const scoreAfterOppBreak = evaluateBoardState({ ...gameState, players: oppBreakPlayers }, wallsAfterOppBreak, playerId, opponents, gameState.difficulty) + 350;
          hasOpponentMoves = true;
          if (scoreAfterOppBreak < minScoreForUs) {
            minScoreForUs = scoreAfterOppBreak;
            worstOppWalls = wallsAfterOppBreak;
            worstOppPlayers = oppBreakPlayers;
          }
          oppEvalsCount++;
        }
      }
    }

    if (!hasOpponentMoves) {
      minScoreForUs = score;
    } else if (gameState.gameMode === 'corsa' && corsaMinPawnOnlyScore < Infinity && Math.abs(minScoreForUs) < 500000) {
      minScoreForUs = 0.75 * corsaMinPawnOnlyScore + 0.25 * minScoreForUs;
    }

    evaluatedTopActions.push({ action, minimaxScore: minScoreForUs, worstOppWalls, worstOppPlayers });

    if (minScoreForUs > bestMinimaxScore) {
      bestMinimaxScore = minScoreForUs;
      bestAction = action;
    }

    // Safety time cap on Maestro so mobile browsers never stutter
    if (isMaestro && isDominio && evaluatedTopActions.length >= 10 && (Date.now() - searchStartMs) > MAESTRO_TIME_BUDGET_MS) {
      break;
    }
  }

  // Selective 3-Ply Tactical Counter-Reply Extension for Maestro in Wall Go
  if (isMaestro && isDominio && evaluatedTopActions.length > 1 && bestMinimaxScore < 500000) {
    evaluatedTopActions.sort((a, b) => b.minimaxScore - a.minimaxScore);
    const ply3Candidates = evaluatedTopActions.slice(0, 6);
    const ply3Deadline = searchStartMs + MAESTRO_TIME_BUDGET_MS + 140;

    for (const cand of ply3Candidates) {
      if (Date.now() > ply3Deadline) break;
      if (!cand.worstOppWalls || !cand.worstOppPlayers) continue;

      const replyWalls = cand.worstOppWalls;
      const replyPlayers = cand.worstOppPlayers;
      const myReplyPlayer = replyPlayers.find(p => p.id === playerId);
      if (!myReplyPlayer) continue;

      const replyTerritory = calculateTerritory(replyWalls, replyPlayers, theme);
      const myReplyStatus = myReplyPlayer.positions.map(pos => replyTerritory.territoryMap[`${pos.r},${pos.c}`] === playerId);
      const myReplyHasFree = myReplyStatus.some(e => !e);
      const myReplyAllEnclosed = myReplyStatus.every(e => e);

      let bestCounterScore = -Infinity;
      let counterEvals = 0;
      const MAX_COUNTER_EVALS = 90;

      for (let pIdx = 0; pIdx < myReplyPlayer.positions.length && counterEvals < MAX_COUNTER_EVALS; pIdx++) {
        if (myReplyHasFree && myReplyStatus[pIdx] && !myReplyAllEnclosed) continue;
        const pStart = myReplyPlayer.positions[pIdx];
        const counterMoves = getReachableCells(
          pStart,
          replyWalls,
          replyPlayers,
          2,
          theme,
          gameState.gameMode,
          undefined,
          isWallGoV2 ? { wallGoVersion: 'v2', pieceType: pStart.pieceType } : undefined
        );
        if (!isWallGoV2 && !counterMoves.some(m => m.r === pStart.r && m.c === pStart.c)) counterMoves.push(pStart);

        for (const cm of counterMoves) {
          if (counterEvals >= MAX_COUNTER_EVALS) break;
          const nextSimPlayers = replyPlayers.map(p => {
            if (p.id === playerId) {
              const np = [...p.positions];
              np[pIdx] = { ...cm, id: pStart.id, pieceType: pStart.pieceType };
              return { ...p, positions: np };
            }
            return p;
          });
          const wOpts = getWallOptions(cm, replyWalls, theme, nextSimPlayers, gameState.gameMode);
          const targets = wOpts.length > 0 ? wOpts : [null];
          for (const wt of targets) {
            if (counterEvals >= MAX_COUNTER_EVALS) break;
            const nextWalls = wt
              ? [...replyWalls, { id: serializeWall(cm.r, cm.c, wt.r, wt.c), ownerId: playerId }]
              : replyWalls;
            const cScore = evaluateBoardState({ ...gameState, players: nextSimPlayers }, nextWalls, playerId, opponents, gameState.difficulty);
            if (cScore > bestCounterScore) bestCounterScore = cScore;
            counterEvals++;
          }
        }
      }

      if (bestCounterScore > -Infinity) {
        // Blend 2-ply defensive soundness (65%) with 3-ply tactical follow-up potential (35%)
        cand.minimaxScore = cand.minimaxScore * 0.65 + bestCounterScore * 0.35;
      }
    }

    evaluatedTopActions.sort((a, b) => b.minimaxScore - a.minimaxScore);
    bestMinimaxScore = evaluatedTopActions[0].minimaxScore;
    bestAction = evaluatedTopActions[0].action;
  }

  if (evaluatedTopActions.length > 1 && bestMinimaxScore < 500000) {
    evaluatedTopActions.sort((a, b) => b.minimaxScore - a.minimaxScore);
    const topScore = evaluatedTopActions[0].minimaxScore;
    const placedWallsCount = gameState.walls.length;
    const margin =
      isMaestro && isDominio
        ? (placedWallsCount <= 2 ? 18 : placedWallsCount <= 6 ? 6 : 0)
        : gameState.gameMode === 'corsa'
          ? (placedWallsCount <= 6 ? 40 : 8)
          : placedWallsCount <= 4
            ? 70
            : placedWallsCount <= 8
              ? 38
              : 14;
    const validCandidates = evaluatedTopActions.filter(
      item => topScore - item.minimaxScore <= margin && item.minimaxScore > -40000
    );
    if (validCandidates.length > 1) {
      // Weighted random pick favoring the highest minimax scores while preserving rich opening variety
      const weights = validCandidates.map((_, idx) => Math.max(1, validCandidates.length - idx * 0.6));
      const totalWeight = weights.reduce((s, w) => s + w, 0);
      let r = Math.random() * totalWeight;
      for (let i = 0; i < validCandidates.length; i++) {
        r -= weights[i];
        if (r <= 0) return validCandidates[i].action;
      }
      return validCandidates[0].action;
    }
  }

  return bestAction || actions[0].action;
};

export const getBestSetupForAI = (gameState: GameState): Point => {
    const theme = gameState.boardTheme;
    const difficulty = gameState.difficulty;
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    if (theme === 'hex') {
        // Board encoding: 0 = empty, 1 = AI (currentPlayer), 2 = Opponent
        const board = new Int8Array(121);
        const myPieces: number[] = [];
        const oppPieces: number[] = [];
        let lastOppFlat = -1;

        gameState.players.forEach(p => {
            p.positions.forEach(pos => {
                const flat = pos.r * 11 + pos.c;
                if (flat >= 0 && flat < 121) {
                    if (p.id === currentPlayer.id) {
                        board[flat] = 1;
                        myPieces.push(flat);
                    } else {
                        board[flat] = 2;
                        oppPieces.push(flat);
                        lastOppFlat = flat;
                    }
                }
            });
        });

        const totalPieces = myPieces.length + oppPieces.length;
        // Blue (PLAYER_COLORS[1]) connects c=0 <-> c=10; Red (PLAYER_COLORS[2]) connects r=0 <-> r=10
        const isP1 = currentPlayer.color ? currentPlayer.color === PLAYER_COLORS[1] : currentPlayer.id === 1;

        // Strong central opening book for the very first move on an empty board
        if (totalPieces === 0) {
            const openingBook: Point[] = [
                { r: 5, c: 5 }, { r: 5, c: 4 }, { r: 4, c: 5 },
                { r: 6, c: 5 }, { r: 5, c: 6 }, { r: 4, c: 6 }, { r: 6, c: 4 }
            ];
            return openingBook[Math.floor(Math.random() * openingBook.length)];
        }

        // Precompute neighbors and 2-bridge topology for all 121 cells
        const hexNeighbors: number[][] = Array.from({ length: 121 }, () => []);
        const hexBridges: { target: number; c1: number; c2: number }[][] = Array.from({ length: 121 }, () => []);
        const dr6 = [-1, 0, 1, 1, 0, -1];
        const dc6 = [0, -1, -1, 0, 1, 1];
        const brDr = [-1, 1, 2, 1, -1, -2];
        const brDc = [-1, -2, -1, 1, 2, 1];

        for (let r = 0; r < 11; r++) {
            for (let c = 0; c < 11; c++) {
                const u = r * 11 + c;
                for (let j = 0; j < 6; j++) {
                    const nr = r + dr6[j];
                    const nc = c + dc6[j];
                    if (nr >= 0 && nr < 11 && nc >= 0 && nc < 11) {
                        hexNeighbors[u].push(nr * 11 + nc);
                    }
                    const tr = r + brDr[j];
                    const tc = c + brDc[j];
                    const c1r = r + dr6[j];
                    const c1c = c + dc6[j];
                    const c2r = r + dr6[(j + 1) % 6];
                    const c2c = c + dc6[(j + 1) % 6];
                    if (
                        tr >= 0 && tr < 11 && tc >= 0 && tc < 11 &&
                        c1r >= 0 && c1r < 11 && c1c >= 0 && c1c < 11 &&
                        c2r >= 0 && c2r < 11 && c2c >= 0 && c2c < 11
                    ) {
                        hexBridges[u].push({
                            target: tr * 11 + tc,
                            c1: c1r * 11 + c1c,
                            c2: c2r * 11 + c2c
                        });
                    }
                }
            }
        }

        interface HexSideAnalysis {
            minDist: number;
            vMinDist: number;
            resistance: number;
            effectiveDist: number;
            distA: Int16Array;
            distB: Int16Array;
            layerCount: Int16Array;
        }

        const runHexBFS = (
            b: Int8Array,
            ownerVal: number,
            oppVal: number,
            connectCols: boolean,
            fromEnd: boolean,
            useVirtualBridges: boolean
        ): Int16Array => {
            const dist = new Int16Array(121);
            dist.fill(1000);
            const deque = new Int16Array(512);
            let head = 256;
            let tail = 256;

            for (let idx = 0; idx < 11; idx++) {
                const r = connectCols ? idx : (fromEnd ? 10 : 0);
                const c = connectCols ? (fromEnd ? 10 : 0) : idx;
                const u = r * 11 + c;
                if (b[u] === oppVal) continue;
                const d = b[u] === ownerVal ? 0 : 1;
                dist[u] = d;
                if (d === 0) deque[--head] = u;
                else deque[tail++] = u;
            }

            // Virtual edge 2-bridges: a stone at distance 1 from its target border with two empty border carriers is virtually connected at cost 0
            if (useVirtualBridges) {
                for (let idx = 0; idx < 10; idx++) {
                    if (connectCols) {
                        const cEdge = fromEnd ? 10 : 0;
                        const cStep = fromEnd ? 9 : 1;
                        const rStone = fromEnd ? idx + 1 : idx;
                        const u = rStone * 11 + cStep;
                        const b1 = idx * 11 + cEdge;
                        const b2 = (idx + 1) * 11 + cEdge;
                        if (b[u] === ownerVal && b[b1] === 0 && b[b2] === 0 && dist[u] > 0) {
                            dist[u] = 0;
                            deque[--head] = u;
                        }
                    } else {
                        const rEdge = fromEnd ? 10 : 0;
                        const rStep = fromEnd ? 9 : 1;
                        const cStone = fromEnd ? idx + 1 : idx;
                        const u = rStep * 11 + cStone;
                        const b1 = rEdge * 11 + idx;
                        const b2 = rEdge * 11 + (idx + 1);
                        if (b[u] === ownerVal && b[b1] === 0 && b[b2] === 0 && dist[u] > 0) {
                            dist[u] = 0;
                            deque[--head] = u;
                        }
                    }
                }
            }

            while (head < tail) {
                const u = deque[head++];
                const d = dist[u];

                const nbs = hexNeighbors[u];
                for (let i = 0; i < nbs.length; i++) {
                    const v = nbs[i];
                    if (b[v] === oppVal) continue;
                    const cost = b[v] === ownerVal ? 0 : 1;
                    const nd = d + cost;
                    if (nd < dist[v]) {
                        dist[v] = nd;
                        if (cost === 0) deque[--head] = v;
                        else deque[tail++] = v;
                    }
                }

                // Virtual 2-bridge links between friendly stones when both carriers are empty
                if (useVirtualBridges && b[u] === ownerVal) {
                    const brs = hexBridges[u];
                    for (let i = 0; i < brs.length; i++) {
                        const br = brs[i];
                        if (b[br.c1] === 0 && b[br.c2] === 0 && b[br.target] === ownerVal) {
                            if (d < dist[br.target]) {
                                dist[br.target] = d;
                                deque[--head] = br.target;
                            }
                        }
                    }
                }
            }

            return dist;
        };

        const analyzeHexSide = (b: Int8Array, ownerVal: number, connectCols: boolean): HexSideAnalysis => {
            const oppVal = ownerVal === 1 ? 2 : 1;
            const distA = runHexBFS(b, ownerVal, oppVal, connectCols, false, false);
            const distB = runHexBFS(b, ownerVal, oppVal, connectCols, true, false);
            const vDistA = runHexBFS(b, ownerVal, oppVal, connectCols, false, true);

            let minDist = 1000;
            let vMinDist = 1000;
            for (let idx = 0; idx < 11; idx++) {
                const u = connectCols ? (idx * 11 + 10) : (10 * 11 + idx);
                if (distA[u] < minDist) minDist = distA[u];
                if (vDistA[u] < vMinDist) vMinDist = vDistA[u];
            }
            if (useVirtualEdgeEndCheck(b, ownerVal, connectCols, vDistA) < vMinDist) {
                vMinDist = useVirtualEdgeEndCheck(b, ownerVal, connectCols, vDistA);
            }

            const layerCount = new Int16Array(15);
            const nearLayerCount = new Int16Array(15);

            if (minDist > 0 && minDist < 100) {
                for (let u = 0; u < 121; u++) {
                    if (b[u] !== 0) continue;
                    const pathLen = distA[u] + distB[u] - 1;
                    const k = distA[u];
                    if (k >= 1 && k <= 14) {
                        if (pathLen === minDist) layerCount[k]++;
                        else if (pathLen === minDist + 1) nearLayerCount[k]++;
                    }
                }
            }

            let resistance = 0;
            if (minDist === 0) {
                resistance = 0;
            } else if (minDist >= 100) {
                resistance = 50;
            } else {
                const maxLayer = Math.min(14, minDist);
                for (let k = 1; k <= maxLayer; k++) {
                    const parallelWidth = layerCount[k] + 0.25 * nearLayerCount[k];
                    resistance += 1.0 / Math.max(0.75, parallelWidth);
                }
            }

            const effectiveDist = minDist * 1.0 + vMinDist * 0.45 + resistance * 0.72;
            return { minDist, vMinDist, resistance, effectiveDist, distA, distB, layerCount };
        };

        function useVirtualEdgeEndCheck(b: Int8Array, ownerVal: number, connectCols: boolean, vDistA: Int16Array): number {
            let best = 1000;
            for (let idx = 0; idx < 10; idx++) {
                if (connectCols) {
                    const u = (idx + 1) * 11 + 9;
                    const b1 = idx * 11 + 10;
                    const b2 = (idx + 1) * 11 + 10;
                    if (b[u] === ownerVal && b[b1] === 0 && b[b2] === 0 && vDistA[u] < best) {
                        best = vDistA[u];
                    }
                } else {
                    const u = 9 * 11 + (idx + 1);
                    const b1 = 10 * 11 + idx;
                    const b2 = 10 * 11 + (idx + 1);
                    if (b[u] === ownerVal && b[b1] === 0 && b[b2] === 0 && vDistA[u] < best) {
                        best = vDistA[u];
                    }
                }
            }
            return best;
        }

        // Fast distance-only check used inside opponent reply loop
        const computeFastEffective = (b: Int8Array, ownerVal: number, connectCols: boolean): { minDist: number; vMinDist: number; resistance: number; effectiveDist: number } => {
            const res = analyzeHexSide(b, ownerVal, connectCols);
            return { minDist: res.minDist, vMinDist: res.vMinDist, resistance: res.resistance, effectiveDist: res.effectiveDist };
        };

        const baseMy = analyzeHexSide(board, 1, isP1);
        const baseOpp = analyzeHexSide(board, 2, !isP1);

        // Identify cells that save a threatened AI 2-bridge or finish cutting an opponent 2-bridge
        const saveMyBridgeScore = new Float32Array(121);
        const cutOppBridgeScore = new Float32Array(121);

        const checkBridgeTactics = () => {
            for (let u = 0; u < 121; u++) {
                if (board[u] === 1) {
                    const brs = hexBridges[u];
                    for (let i = 0; i < brs.length; i++) {
                        const br = brs[i];
                        if (board[br.target] === 1) {
                            if (board[br.c1] === 2 && board[br.c2] === 0) saveMyBridgeScore[br.c2] += 1400;
                            else if (board[br.c2] === 2 && board[br.c1] === 0) saveMyBridgeScore[br.c1] += 1400;
                        }
                    }
                } else if (board[u] === 2) {
                    const brs = hexBridges[u];
                    for (let i = 0; i < brs.length; i++) {
                        const br = brs[i];
                        if (board[br.target] === 2) {
                            if (board[br.c1] === 1 && board[br.c2] === 0) cutOppBridgeScore[br.c2] += 1200;
                            else if (board[br.c2] === 1 && board[br.c1] === 0) cutOppBridgeScore[br.c1] += 1200;
                        }
                    }
                }
            }
            // Edge 2-bridge saves & cuts
            for (let idx = 0; idx < 10; idx++) {
                // Blue edge bridges (c=0 and c=10)
                const uLeft = idx * 11 + 1;
                const bL1 = idx * 11 + 0;
                const bL2 = (idx + 1) * 11 + 0;
                if (board[uLeft] === (isP1 ? 1 : 2)) {
                    const isMine = board[uLeft] === 1;
                    const enemy = isMine ? 2 : 1;
                    const arr = isMine ? saveMyBridgeScore : cutOppBridgeScore;
                    if (board[bL1] === enemy && board[bL2] === 0) arr[bL2] += 1300;
                    else if (board[bL2] === enemy && board[bL1] === 0) arr[bL1] += 1300;
                }
                const uRight = (idx + 1) * 11 + 9;
                const bR1 = idx * 11 + 10;
                const bR2 = (idx + 1) * 11 + 10;
                if (board[uRight] === (isP1 ? 1 : 2)) {
                    const isMine = board[uRight] === 1;
                    const enemy = isMine ? 2 : 1;
                    const arr = isMine ? saveMyBridgeScore : cutOppBridgeScore;
                    if (board[bR1] === enemy && board[bR2] === 0) arr[bR2] += 1300;
                    else if (board[bR2] === enemy && board[bR1] === 0) arr[bR1] += 1300;
                }
                // Red edge bridges (r=0 and r=10)
                const uTop = 1 * 11 + idx;
                const bT1 = 0 * 11 + idx;
                const bT2 = 0 * 11 + (idx + 1);
                if (board[uTop] === (!isP1 ? 1 : 2)) {
                    const isMine = board[uTop] === 1;
                    const enemy = isMine ? 2 : 1;
                    const arr = isMine ? saveMyBridgeScore : cutOppBridgeScore;
                    if (board[bT1] === enemy && board[bT2] === 0) arr[bT2] += 1300;
                    else if (board[bT2] === enemy && board[bT1] === 0) arr[bT1] += 1300;
                }
                const uBot = 9 * 11 + (idx + 1);
                const bB1 = 10 * 11 + idx;
                const bB2 = 10 * 11 + (idx + 1);
                if (board[uBot] === (!isP1 ? 1 : 2)) {
                    const isMine = board[uBot] === 1;
                    const enemy = isMine ? 2 : 1;
                    const arr = isMine ? saveMyBridgeScore : cutOppBridgeScore;
                    if (board[bB1] === enemy && board[bB2] === 0) arr[bB2] += 1300;
                    else if (board[bB2] === enemy && board[bB1] === 0) arr[bB1] += 1300;
                }
            }
        };
        checkBridgeTactics();

        // Detect opponent spearheads, straight-line runners, and 2-bridge cap points
        const spearheadBlockBonus = new Float32Array(121);
        for (let i = 0; i < oppPieces.length; i++) {
            const s = oppPieces[i];
            const sr = Math.floor(s / 11);
            const sc = s % 11;
            const sPathLen = baseOpp.distA[s] + baseOpp.distB[s];
            const isOnOppShortest = sPathLen <= baseOpp.minDist + 1;
            const isLastMove = s === lastOppFlat;
            if (!isOnOppShortest && !isLastMove) continue;

            const weight = (sPathLen === baseOpp.minDist ? 1.35 : 0.8) * (isLastMove ? 1.35 : 1.0);

            // Check 6 direct directions from opponent stone s
            for (let d = 0; d < 6; d++) {
                const nr = sr + dr6[d];
                const nc = sc + dc6[d];
                if (nr < 0 || nr >= 11 || nc < 0 || nc >= 11) continue;
                const nFlat = nr * 11 + nc;
                if (board[nFlat] !== 0) continue;

                const nPathLen = baseOpp.distA[nFlat] + baseOpp.distB[nFlat] - 1;
                // Must advance toward one of the opponent's borders along a shortest/near-shortest path
                const advancesA = baseOpp.distA[nFlat] === baseOpp.distA[s] + 1 && baseOpp.distB[nFlat] < baseOpp.distB[s];
                const advancesB = baseOpp.distB[nFlat] === baseOpp.distB[s] + 1 && baseOpp.distA[nFlat] < baseOpp.distA[s];

                if ((advancesA || advancesB) && nPathLen <= baseOpp.minDist + 1) {
                    let bonus = (nPathLen === baseOpp.minDist ? 220 : 95) * weight;

                    // Check if opponent is building a straight line (s_prev -> s -> nFlat)
                    const prevR = sr - dr6[d];
                    const prevC = sc - dc6[d];
                    if (prevR >= 0 && prevR < 11 && prevC >= 0 && prevC < 11 && board[prevR * 11 + prevC] === 2) {
                        // Straight line of >= 2 stones pointing directly at nFlat!
                        let chainLen = 2;
                        let cr = prevR - dr6[d];
                        let cc = prevC - dc6[d];
                        while (cr >= 0 && cr < 11 && cc >= 0 && cc < 11 && board[cr * 11 + cc] === 2) {
                            chainLen++;
                            cr -= dr6[d];
                            cc -= dc6[d];
                        }
                        bonus += (360 + chainLen * 140) * weight;

                        // Also boost the cell 2 steps ahead on the same straight line if empty
                        const n2r = nr + dr6[d];
                        const n2c = nc + dc6[d];
                        if (n2r >= 0 && n2r < 11 && n2c >= 0 && n2c < 11) {
                            const n2Flat = n2r * 11 + n2c;
                            if (board[n2Flat] === 0) {
                                spearheadBlockBonus[n2Flat] += (240 + chainLen * 90) * weight;
                            }
                        }
                    }

                    spearheadBlockBonus[nFlat] += bonus;
                }
            }

            // Check 6 two-bridge caps in front of opponent stone s
            const brs = hexBridges[s];
            for (let bIdx = 0; bIdx < brs.length; bIdx++) {
                const br = brs[bIdx];
                if (board[br.target] !== 0 || board[br.c1] !== 0 || board[br.c2] !== 0) continue;
                const tPathLen = baseOpp.distA[br.target] + baseOpp.distB[br.target] - 1;
                const advancesA = baseOpp.distB[br.target] < baseOpp.distB[s];
                const advancesB = baseOpp.distA[br.target] < baseOpp.distA[s];
                if ((advancesA || advancesB) && tPathLen <= baseOpp.minDist + 1) {
                    spearheadBlockBonus[br.target] += (tPathLen === baseOpp.minDist ? 245 : 110) * weight;
                }
            }
        }

        interface HexCandidate {
            r: number;
            c: number;
            flat: number;
            score: number;
            myEffective: number;
            oppEffective: number;
            myMinDist: number;
            oppMinDist: number;
            tacticalBonus: number;
        }

        const candidates: HexCandidate[] = [];

        // Weights tuned so ALL difficulty levels actively block straight lines and shortest-path threats
        const isHardOrAbove = difficulty === 'difficile' || difficulty === 'estrema' || difficulty === 'maestro';
        const isExtreme = difficulty === 'estrema' || difficulty === 'maestro';
        const attackWeight = isExtreme ? 310 : isHardOrAbove ? 280 : 240;
        const defenseWeight = isExtreme
            ? (baseOpp.effectiveDist <= baseMy.effectiveDist + 0.8 ? 390 : 330)
            : isHardOrAbove
              ? (baseOpp.effectiveDist <= baseMy.effectiveDist + 0.8 ? 350 : 300)
              : 290;

        for (let r = 0; r < 11; r++) {
            for (let c = 0; c < 11; c++) {
                const flat = r * 11 + c;
                if (board[flat] !== 0) continue;

                // Place AI stone on board[flat] for BOTH myAfter and oppAfter!
                board[flat] = 1;
                const myAfter = computeFastEffective(board, 1, isP1);
                if (myAfter.minDist === 0) {
                    board[flat] = 0;
                    return { r, c }; // Immediate winning move!
                }
                const oppAfter = computeFastEffective(board, 2, !isP1);
                board[flat] = 0;

                let score = 0;
                let tacticalBonus = 0;

                // 1. Critical Game Saver (opponent is 1 move away from winning)
                if (baseOpp.minDist === 1 && oppAfter.minDist > 1) {
                    score += 50000;
                    tacticalBonus += 50000;
                } else if (baseOpp.minDist === 2 && oppAfter.minDist > 2) {
                    score += 2400;
                    tacticalBonus += 2400;
                } else if (baseOpp.vMinDist <= 2 && oppAfter.vMinDist > baseOpp.vMinDist) {
                    score += 1100;
                    tacticalBonus += 1100;
                }

                // 2. Core Progress: how much our stone reduces our effective distance + increases opponent's effective distance
                const myGain = baseMy.effectiveDist - myAfter.effectiveDist;
                const oppDelay = oppAfter.effectiveDist - baseOpp.effectiveDist;
                score += myGain * attackWeight + oppDelay * defenseWeight;

                // 3. Shortest-path & Bottleneck centrality
                const myPathLen = baseMy.distA[flat] + baseMy.distB[flat] - 1;
                const oppPathLen = baseOpp.distA[flat] + baseOpp.distB[flat] - 1;
                const isMyShortest = myPathLen === baseMy.minDist;
                const isOppShortest = oppPathLen === baseOpp.minDist;

                if (isOppShortest) {
                    const layer = baseOpp.distA[flat];
                    const width = (layer >= 1 && layer <= 14) ? Math.max(1, baseOpp.layerCount[layer]) : 4;
                    const bottleneckBonus = 180 + Math.round(380 / width);
                    score += bottleneckBonus;
                    tacticalBonus += bottleneckBonus * 0.7;
                } else if (oppPathLen === baseOpp.minDist + 1) {
                    score += 65;
                }

                if (isMyShortest) {
                    const layer = baseMy.distA[flat];
                    const width = (layer >= 1 && layer <= 14) ? Math.max(1, baseMy.layerCount[layer]) : 4;
                    const myPathBonus = 130 + Math.round(180 / width);
                    score += myPathBonus;
                    tacticalBonus += myPathBonus * 0.5;
                } else if (myPathLen === baseMy.minDist + 1) {
                    score += 45;
                }

                // Dual-purpose move (simultaneously on AI's shortest path AND Opponent's shortest path)
                if (isMyShortest && isOppShortest) {
                    score += 220;
                    tacticalBonus += 160;
                }

                // 4. Bridge saves, bridge cuts, and spearhead / straight-line blocking
                const brSave = saveMyBridgeScore[flat];
                const brCut = cutOppBridgeScore[flat];
                const spBlock = spearheadBlockBonus[flat];
                score += brSave + brCut + spBlock;
                tacticalBonus += brSave + brCut + spBlock * 0.85;

                // 5. Offensive 2-bridge formation with existing AI stones along shortest path
                if (isMyShortest || myPathLen <= baseMy.minDist + 1) {
                    const brs = hexBridges[flat];
                    for (let bIdx = 0; bIdx < brs.length; bIdx++) {
                        const br = brs[bIdx];
                        if (board[br.target] === 1 && board[br.c1] === 0 && board[br.c2] === 0) {
                            score += 85;
                            tacticalBonus += 50;
                        }
                    }
                }

                // 6. Positional geometry: favor diamond center & penalize dead acute corners (0,0) and (10,10)
                const distToCenter = Math.abs(r - 5) + Math.abs(c - 5);
                score += (10 - distToCenter) * 8;

                if ((r === 0 && c === 0) || (r === 10 && c === 10)) {
                    if (baseMy.minDist > 2 && baseOpp.minDist > 2) {
                        score -= 450;
                    }
                } else if ((r + c <= 2 || r + c >= 18) && totalPieces <= 8 && baseMy.minDist > 3 && baseOpp.minDist > 3) {
                    score -= 140;
                }

                // Small controlled opening variety so games aren't identical
                const jitterScale = (difficulty === 'facile' || difficulty === 'normale')
                    ? (totalPieces <= 4 ? 18 : 10)
                    : difficulty === 'difficile'
                      ? (totalPieces <= 4 ? 8 : 3)
                      : (totalPieces <= 2 ? 4 : 1);
                score += Math.random() * jitterScale;

                candidates.push({
                    r,
                    c,
                    flat,
                    score,
                    myEffective: myAfter.effectiveDist,
                    oppEffective: oppAfter.effectiveDist,
                    myMinDist: myAfter.minDist,
                    oppMinDist: oppAfter.minDist,
                    tacticalBonus
                });
            }
        }

        candidates.sort((a, b) => b.score - a.score);
        if (candidates.length === 0) return { r: 5, c: 5 };

        // If there is an immediate game-saving move, return the best game-saver immediately
        if (candidates[0].score >= 40000) {
            return { r: candidates[0].r, c: candidates[0].c };
        }

        // 2-Ply Minimax Lookahead (AI move -> Opponent's strongest counter-move)
        const topN = isExtreme ? 14 : isHardOrAbove ? 10 : 6;
        // Pre-rank the most dangerous opponent replies so minimax is ultra-fast and focused
        const oppThreatOrder = [...candidates]
            .map(c => {
                const oppPathLen = baseOpp.distA[c.flat] + baseOpp.distB[c.flat] - 1;
                const myPathLen = baseMy.distA[c.flat] + baseMy.distB[c.flat] - 1;
                let threat = 0;
                if (oppPathLen === baseOpp.minDist) threat += 500;
                else if (oppPathLen === baseOpp.minDist + 1) threat += 200;
                if (myPathLen === baseMy.minDist) threat += 300;
                threat += saveMyBridgeScore[c.flat] + cutOppBridgeScore[c.flat] + spearheadBlockBonus[c.flat] * 0.5;
                return { flat: c.flat, threat };
            })
            .sort((a, b) => b.threat - a.threat);

        const maxOppReplies = isExtreme ? 22 : isHardOrAbove ? 16 : 10;

        let bestCombinedScore = -Infinity;
        let bestMove: Point = { r: candidates[0].r, c: candidates[0].c };

        for (let i = 0; i < Math.min(topN, candidates.length); i++) {
            const cand = candidates[i];
            board[cand.flat] = 1;

            let worstPostOppScore = Infinity;

            // Check if opponent has an immediate 1-move win after cand
            if (cand.oppMinDist === 1) {
                for (let u = 0; u < 121; u++) {
                    if (board[u] !== 0) continue;
                    board[u] = 2;
                    const oppCheck = computeFastEffective(board, 2, !isP1);
                    board[u] = 0;
                    if (oppCheck.minDist === 0) {
                        worstPostOppScore = -1000000;
                        break;
                    }
                }
            }

            if (worstPostOppScore > -500000) {
                let checkedReplies = 0;
                for (let j = 0; j < oppThreatOrder.length && checkedReplies < maxOppReplies; j++) {
                    const oppFlat = oppThreatOrder[j].flat;
                    if (board[oppFlat] !== 0) continue;
                    checkedReplies++;

                    board[oppFlat] = 2;
                    const postMy = computeFastEffective(board, 1, isP1);
                    const postOpp = computeFastEffective(board, 2, !isP1);
                    board[oppFlat] = 0;

                    if (postOpp.minDist === 0) {
                        worstPostOppScore = -1000000;
                        break;
                    }

                    const netMyGain = baseMy.effectiveDist - postMy.effectiveDist;
                    const netOppDelay = postOpp.effectiveDist - baseOpp.effectiveDist;
                    let replyBoardScore = netMyGain * attackWeight + netOppDelay * defenseWeight;

                    if (postOpp.minDist === 1) replyBoardScore -= 3500;
                    else if (postOpp.vMinDist <= 1) replyBoardScore -= 1200;

                    if (replyBoardScore < worstPostOppScore) {
                        worstPostOppScore = replyBoardScore;
                    }
                }
            }

            board[cand.flat] = 0;

            const combinedScore = worstPostOppScore * 0.65 + cand.score * 0.35 + cand.tacticalBonus * 0.45;
            if (combinedScore > bestCombinedScore) {
                bestCombinedScore = combinedScore;
                bestMove = { r: cand.r, c: cand.c };
            }
        }

        return bestMove;
    }

    let centerR = 3;
    let centerC = 3;
    if (theme === 'hourglass') { centerR = 4; centerC = 3; }
    else if (theme === 'bridge') { centerR = 3.5; centerC = 3.5; }
    else if (theme === 'hammer') { centerR = 5; centerC = 3; }
    else if (theme === 'arena') { centerR = 4; centerC = 4; }
    else if (theme === 'desert') { centerR = 4; centerC = 4.5; }
    else if (theme === 'pente') { centerR = 7; centerC = 7; }

    const setupCandidates: { pos: Point; score: number }[] = [];

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (!isValidCell(r, c, theme)) continue;

            const isOccupied = gameState.players.some(p => p.positions.some(pos => pos.r === r && pos.c === c));
            if (isOccupied) continue;

            let minOppDist = Infinity;
            let minOwnDist = Infinity;

            gameState.players.forEach(p => {
                const isOwn = p.id === currentPlayer.id;
                p.positions.forEach(pos => {
                    const dist = Math.abs(pos.r - r) + Math.abs(pos.c - c);
                    if (isOwn) {
                        if (dist < minOwnDist) minOwnDist = dist;
                    } else {
                        if (dist < minOppDist) minOppDist = dist;
                    }
                });
            });

            const distToCenter = Math.abs(r - centerR) + Math.abs(c - centerC);
            let score = 0;

            if (difficulty === 'normale') {
                score = -(distToCenter * 2);
                if (minOppDist < 2) score -= 50;
                score += Math.random() * 18;
            } else if (difficulty === 'difficile') {
                // Inner plateau so all central/inner-ring cells compete fairly with rich variety
                const effectiveCenterDist = Math.max(0, distToCenter - 1.5);
                score = -(effectiveCenterDist * 4);
                if (minOppDist < 2) score -= 120;
                if (minOppDist >= 2 && minOppDist <= 5) score += 35;
                if (minOwnDist < 3) score -= 60;
                score += Math.random() * 25;
            } else if (difficulty === 'maestro') {
                // Maestro: precision inner-ring dominance, quadrant spread, and tight tactical pressure
                const isEdge = r === 0 || c === 0 || r === 6 || c === 6;
                const idealCenterDelta = Math.abs(distToCenter - 1.5);
                score -= idealCenterDelta * 14;
                if (isEdge) score -= 95;

                if (minOppDist < 2) score -= 260;
                else if (minOppDist === 2 || minOppDist === 3) score += 85;
                else if (minOppDist === 4) score += 45;

                if (minOwnDist < 2) score -= 280;
                else if (minOwnDist === 2) score -= 110;
                else if (minOwnDist >= 3 && minOwnDist <= 5) score += 80;
                else if (minOwnDist > 5) score += 35;

                // Reward covering distinct quadrants from own pieces for wider territorial control
                if (currentPlayer.positions.length > 0) {
                    const prev = currentPlayer.positions[0];
                    const diffRowSide = (prev.r < centerR) !== (r < centerR);
                    const diffColSide = (prev.c < centerC) !== (c < centerC);
                    if (diffRowSide && diffColSide) score += 55;
                    else if (diffRowSide || diffColSide) score += 25;
                }

                let validNeighbors = 0;
                const neighbors = getNeighbors(r, c, theme);
                for (const [nr, nc] of neighbors) {
                    if (isValidCell(nr, nc, theme)) validNeighbors++;
                }
                score += validNeighbors * 18;
                score += Math.random() * 6;
            } else {
                // 'estrema' (Difficile): central plateau (distToCenter <= 2) + good tactical spacing + stochastic variety
                const effectiveCenterDist = Math.max(0, distToCenter - 2);
                score -= effectiveCenterDist * 6 + distToCenter * 1.5;
                
                if (minOppDist < 2) score -= 220;
                if (minOppDist >= 2 && minOppDist <= 4) score += 50;
                
                if (minOwnDist < 2) score -= 200;
                else if (minOwnDist === 2) score -= 60;
                else if (minOwnDist >= 3) score += 40;

                let validNeighbors = 0;
                const neighbors = getNeighbors(r, c, theme);
                for (const [nr, nc] of neighbors) {
                    if (isValidCell(nr, nc, theme)) validNeighbors++;
                }
                score += validNeighbors * 10;
                
                score += Math.random() * 26;
            }

            setupCandidates.push({ pos: { r, c }, score });
        }
    }

    if (setupCandidates.length === 0) return { r: 0, c: 0 };
    setupCandidates.sort((a, b) => b.score - a.score);
    const topSetupScore = setupCandidates[0].score;
    const poolSpread = difficulty === 'maestro' ? 5 : 20;
    const topPool = setupCandidates.filter(c => topSetupScore - c.score <= poolSpread);
    const chosenSetup = topPool[Math.floor(Math.random() * topPool.length)];
    return chosenSetup ? chosenSetup.pos : setupCandidates[0].pos;
};

export interface BreakAction {
  pieceIdx: number;
  r: number;
  c: number;
  side: 'top' | 'bottom' | 'left' | 'right' | 'hex'; 
}

export const getBestBreakForAI = (gameState: GameState, playerId: PlayerId): BreakAction | null => {
  const theme = gameState.boardTheme;
  const currentPlayer = gameState.players.find(p => p.id === playerId)!;
  if (!currentPlayer.hasWallbreaker) return null;

  const opponents = gameState.players.filter(p => p.id !== playerId);
  const currentTerritory = calculateTerritory(gameState.walls, gameState.players, theme);
  
  let bestScore = -Infinity;
  let bestBreak: BreakAction | null = null;

  currentPlayer.positions.forEach((p, pieceIdx) => {
    const neighborsPoints = getNeighbors(p.r, p.c, theme);
    
    neighborsPoints.forEach(([nr, nc]) => {
      if (isValidCell(nr, nc, theme)) {
        if (getWallBetween(gameState.walls, p.r, p.c, nr, nc)) {
          const tempWalls = removeWall(gameState.walls, p.r, p.c, nr, nc);
          const simulatedScore = evaluateBoardState(gameState, tempWalls, playerId, opponents, gameState.difficulty);
          
          const currentReachable = getReachableCells(p, gameState.walls, gameState.players, 4, theme, gameState.gameMode).length;
          const afterReachable = getReachableCells(p, tempWalls, gameState.players, 4, theme, gameState.gameMode).length;
          const expansionValue = (afterReachable - currentReachable) * 5000;

          // Approx grid size 49
          const isEnclosedInSmallArea = currentTerritory.enclosed[playerId] && currentTerritory.scores[playerId] < (49 / 2);
          const urgencyBonus = isEnclosedInSmallArea ? 2000000 : 0;

          const finalScore = simulatedScore + expansionValue + urgencyBonus;

          if (finalScore > bestScore) {
            bestScore = finalScore;
            // Note: side is generic here as break function handles coords directly in App
            bestBreak = { pieceIdx, r: p.r, c: p.c, side: 'top' }; // Side is placeholder, logic uses coords
          }
        }
      }
    });
  });

  return bestBreak;
};

export const getBestDomineeringMoveForAI = (gameState: GameState, playerId: PlayerId, difficulty: Difficulty): { r: number, c: number, r2: number, c2: number } | null => {
  const isV = playerId === 1;
  const oppId = playerId === 1 ? 2 : 1;
  const isOppV = oppId === 1;
  
  const occupied = new Set<string>();
  gameState.players.forEach(p => p.positions.forEach(pos => occupied.add(`${pos.r},${pos.c}`)));
  
  const getMoves = (isVertical: boolean, currentOccupied: Set<string>) => {
    const m: {r: number, c: number, r2: number, c2: number}[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const r2 = isVertical ? r + 1 : r;
        const c2 = isVertical ? c : c + 1;
        if (r2 < 8 && c2 < 8) {
          if (!currentOccupied.has(`${r},${c}`) && !currentOccupied.has(`${r2},${c2}`)) {
            m.push({r, c, r2, c2});
          }
        }
      }
    }
    return m;
  };

  const possibleMoves = getMoves(isV, occupied);
  if (possibleMoves.length === 0) return null;

  if (Math.random() < (difficulty === 'normale' ? 0.3 : difficulty === 'difficile' ? 0.1 : 0)) {
     return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  let bestMove = possibleMoves[0];
  let bestScore = -Infinity;

  possibleMoves.forEach(move => {
    // Simulate move
    const newOccupied = new Set(occupied);
    newOccupied.add(`${move.r},${move.c}`);
    newOccupied.add(`${move.r2},${move.c2}`);
    
    let score = 0;
    
    const myNextMoves = getMoves(isV, newOccupied).length;
    const oppMoves = getMoves(isOppV, newOccupied).length;
    
    score = myNextMoves - oppMoves;

    // Aggiungiamo variabilità nelle prime mosse per evitare aperture sempre identiche
    const dominoJitter = occupied.size <= 8 ? Math.random() * 2.2 : Math.random() * 0.4;
    score += dominoJitter;

    // Per livelli più difficili controlliamo anche se stacchiamo l'avversario
    if (difficulty === 'estrema' || difficulty === 'difficile') {
       if (oppMoves === 0) score += 1000; // Vincita
    }

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  });

  return bestMove;
};

export const getBestOrbitoMoveForAI = (gameState: GameState, difficulty: Difficulty): { shift?: { pId: number, idx: number, dr: number, dc: number }, place: { r: number, c: number } } => {
    let workingPlayers = JSON.parse(JSON.stringify(gameState.players || []));
    const myId = gameState.currentPlayerIndex + 1;
    
    // Possibili Shifts
    const possibleShifts: {pId: number, idx: number, dr: number, dc: number}[] = [];
    workingPlayers.forEach((opp: Player) => {
        if (opp.id === myId) return;
        opp.positions.forEach((pos: any, idx: number) => {
            const neighbors = [
                {r: pos.r - 1, c: pos.c}, {r: pos.r + 1, c: pos.c},
                {r: pos.r, c: pos.c - 1}, {r: pos.r, c: pos.c + 1}
            ];
            neighbors.forEach(n => {
                if (n.r >= 0 && n.r < 4 && n.c >= 0 && n.c < 4) {
                    const isOccupied = workingPlayers.some((pl: Player) => pl.positions.some((pos2: any) => pos2.r === n.r && pos2.c === n.c));
                    if (!isOccupied) possibleShifts.push({pId: opp.id, idx, dr: n.r, dc: n.c});
                }
            });
        });
    });

    // Empty spots for placement
    const emptySpots: {r: number, c: number}[] = [];
    for (let i = 0; i < 16; i++) {
        const r = Math.floor(i / 4);
        const c = i % 4;
        if (!workingPlayers.some((pl: Player) => pl.positions.some((pos: any) => pos.r === r && pos.c === c))) {
            emptySpots.push({r, c});
        }
    }

    const isRandom = difficulty === 'normale' ? (Math.random() < 0.2) : (difficulty === 'difficile' ? (Math.random() < 0.05) : false);

    if (isRandom) {
        let shift;
        if (possibleShifts.length > 0 && Math.random() < 0.5) {
            shift = possibleShifts[Math.floor(Math.random() * possibleShifts.length)];
        }
        let place = {r:0, c:0};
        if (emptySpots.length > 0) place = emptySpots[Math.floor(Math.random() * emptySpots.length)];
        return { shift, place };
    }

    const checkWin = (players: Player[], pId: number) => {
        const p = players.find(x => x.id === pId);
        if(!p) return false;
        const grid = Array(4).fill(null).map(() => Array(4).fill(false));
        p.positions.forEach((pos: any) => {
            if (pos.r >= 0 && pos.r < 4 && pos.c >= 0 && pos.c < 4) grid[pos.r][pos.c] = true;
        });

        for (let r = 0; r < 4; r++) {
            if (grid[r][0] && grid[r][1] && grid[r][2] && grid[r][3]) return true;
        }
        for (let c = 0; c < 4; c++) {
            if (grid[0][c] && grid[1][c] && grid[2][c] && grid[3][c]) return true;
        }
        if (grid[0][0] && grid[1][1] && grid[2][2] && grid[3][3]) return true;
        if (grid[0][3] && grid[1][2] && grid[2][1] && grid[3][0]) return true;
        return false;
    };

    const rotateBoard = (players: Player[]) => {
        players.forEach((pl: Player) => {
            pl.positions.forEach((pos: any) => {
                const i = pos.r * 4 + pos.c;
                let nextI = i;
                if (i === 0) nextI = 4;
                else if (i === 4) nextI = 8;
                else if (i === 8) nextI = 12;
                else if (i === 12) nextI = 13;
                else if (i === 13) nextI = 14;
                else if (i === 14) nextI = 15;
                else if (i === 15) nextI = 11;
                else if (i === 11) nextI = 7;
                else if (i === 7) nextI = 3;
                else if (i === 3) nextI = 2;
                else if (i === 2) nextI = 1;
                else if (i === 1) nextI = 0;
                else if (i === 5) nextI = 9;
                else if (i === 9) nextI = 10;
                else if (i === 10) nextI = 6;
                else if (i === 6) nextI = 5;
                pos.r = Math.floor(nextI / 4);
                pos.c = nextI % 4;
            });
        });
    };

    let bestScore = -Infinity;
    let bestMoves: { shift?: any, place: any }[] = [];

    const evaluateGrid = (players: Player[], pId: number) => {
        let score = 0;
        const grid = Array(4).fill(null).map(() => Array(4).fill(0)); // 0: empty, 1: me, -1: opp
        players.forEach(pl => {
            pl.positions.forEach((pos: any) => {
                if (pos.r >= 0 && pos.r < 4 && pos.c >= 0 && pos.c < 4) {
                    grid[pos.r][pos.c] = pl.id === pId ? 1 : -1;
                }
            });
        });

        // Evaluate lines implicitly by favoring center and connectivity
        for(let r=0; r<4; r++) {
            for(let c=0; c<4; c++) {
                if(grid[r][c] === 1) {
                    if ((r === 1 || r === 2) && (c === 1 || c === 2)) score += 3; // Center
                    else score += 1;
                } else if(grid[r][c] === -1) {
                    if ((r === 1 || r === 2) && (c === 1 || c === 2)) score -= 3;
                    else score -= 1;
                }
            }
        }
        
        // Count aligned pieces
        const evaluateLine = (line: number[]) => {
            let myCount = line.filter(v => v === 1).length;
            let oppCount = line.filter(v => v === -1).length;
            if (myCount > 0 && oppCount === 0) {
                if (myCount === 2) score += 5;
                if (myCount === 3) score += 20;
            } else if (oppCount > 0 && myCount === 0) {
                if (oppCount === 2) score -= 5;
                if (oppCount === 3) score -= 30; // Block opponent 3 in a row heavily
            }
        };

        for(let r=0; r<4; r++) evaluateLine([grid[r][0], grid[r][1], grid[r][2], grid[r][3]]);
        for(let c=0; c<4; c++) evaluateLine([grid[0][c], grid[1][c], grid[2][c], grid[3][c]]);
        evaluateLine([grid[0][0], grid[1][1], grid[2][2], grid[3][3]]);
        evaluateLine([grid[0][3], grid[1][2], grid[2][1], grid[3][0]]);

        return score;
    };

    // Evaluate all moves
    // 1. Shifts: we can optionally shift
    const shiftsToConsider: any[] = [undefined, ...possibleShifts];
    
    for(const shift of shiftsToConsider) {
        for(const place of emptySpots) {
            // Apply Shift
            if (shift) {
                // If the shift target is exactly where we intend to place, skip because it's occupied!
                if(shift.dr === place.r && shift.dc === place.c) continue;
            }

            let simPlayers = JSON.parse(JSON.stringify(workingPlayers));
            
            if (shift) {
                const oppPlayer = simPlayers.find((pl: Player) => pl.id === shift.pId);
                if (oppPlayer && oppPlayer.positions[shift.idx]) {
                    oppPlayer.positions[shift.idx].r = shift.dr;
                    oppPlayer.positions[shift.idx].c = shift.dc;
                }
            }

            const me = simPlayers.find((pl: Player) => pl.id === myId);
            if(me) {
                me.positions.push({r: place.r, c: place.c, id: 'temp'});
            }

            rotateBoard(simPlayers);

            const iWin = checkWin(simPlayers, myId);
            const oppWin = simPlayers.filter((p: Player) => p.id !== myId).some((p: Player) => checkWin(simPlayers, p.id));

            let score = 0;
            if (iWin) {
                score = 10000;
            } else if (oppWin) {
                score = -10000; // Doing this results in losing
            } else {
                score = evaluateGrid(simPlayers, myId);
            }

            if (score > bestScore) {
                bestScore = score;
                bestMoves = [{shift, place}];
            } else if (score === bestScore) {
                bestMoves.push({shift, place});
            }
        }
    }

    if (bestMoves.length > 0) {
        return bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    return { place: emptySpots[0] };
};

export const getBestShobuMoveForAI = (gameState: GameState, playerId: PlayerId, difficulty: Difficulty): { passive: { pieceIdx: number, toR: number, toC: number, dr: number, dc: number, steps: number, boardColor: string }, active: { pieceIdx: number, toR: number, toC: number, pushOpponent?: { pId: PlayerId, pieceIdx: number, pushR: number, pushC: number, pushOff: boolean } } } | null => {
    const myPlayer = gameState.players.find(p => p.id === playerId);
    if (!myPlayer) return null;

    // AI is Player 2. Home boards are r < 4.
    const validPassivePieces = myPlayer.positions.map((pos, idx) => ({pos, idx})).filter(x => x.pos.r < 4);
    
    const allMoves: any[] = [];
    const occupiedByOthers = new Set<string>();
    gameState.players.forEach(p => {
        p.positions.forEach(pos => {
            occupiedByOthers.add(`${pos.r},${pos.c}`);
        });
    });

    const isOccupied = (r: number, c: number) => occupiedByOthers.has(`${r},${c}`);
    const isMyPiece = (r: number, c: number) => myPlayer.positions.some(p => p.r === r && p.c === c);
    const getOpponentPiece = (r: number, c: number) => {
        for (const p of gameState.players) {
            if (p.id !== playerId) {
                const idx = p.positions.findIndex(pos => pos.r === r && pos.c === c);
                if (idx !== -1) return { pId: p.id, pieceIdx: idx };
            }
        }
        return null;
    };

    const isValidShobuCell = (r: number, c: number) => {
        if (r < 0 || c < 0 || r > 8 || c > 8) return false;
        if (r === 4 || c === 4) return false;
        return true;
    };

    const dirs = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];

    validPassivePieces.forEach((passivePiece) => {
        dirs.forEach(([dr, dc]) => {
            for (let steps = 1; steps <= 2; steps++) {
                const toR = passivePiece.pos.r + dr * steps;
                const toC = passivePiece.pos.c + dc * steps;
                if (!isValidShobuCell(toR, toC)) break;
                if (isOccupied(toR, toC)) break; // Cannot jump or push on passive

                const pm = {
                    dr: toR - passivePiece.pos.r,
                    dc: toC - passivePiece.pos.c,
                    steps,
                    boardColor: passivePiece.pos.c < 4 ? 'dark' : 'light'
                };

                const targetBoardColor = pm.boardColor === 'dark' ? 'light' : 'dark';
                const validActivePieces = myPlayer.positions.map((pos, idx) => ({pos, idx})).filter(x => {
                    const cColor = x.pos.c < 4 ? 'dark' : 'light';
                    return cColor === targetBoardColor;
                });

                validActivePieces.forEach(activePiece => {
                    let validActive = true;
                    let pushInfo = null;

                    for (let i = 1; i <= pm.steps; i++) {
                        const nr = activePiece.pos.r + Math.sign(pm.dr) * i;
                        const nc = activePiece.pos.c + Math.sign(pm.dc) * i;
                        if (!isValidShobuCell(nr, nc)) { validActive = false; break; }
                        
                        if (i < pm.steps && isOccupied(nr, nc)) { validActive = false; break; }
                        if (i === pm.steps) {
                            if (isMyPiece(nr, nc)) {
                                validActive = false; break;
                            }
                            const opp = getOpponentPiece(nr, nc);
                            if (opp) {
                                const pushR = nr + Math.sign(pm.dr);
                                const pushC = nc + Math.sign(pm.dc);
                                if (isValidShobuCell(pushR, pushC)) {
                                    if (isOccupied(pushR, pushC)) validActive = false;
                                    else pushInfo = { ...opp, pushR, pushC, pushOff: false };
                                } else {
                                    pushInfo = { ...opp, pushR, pushC, pushOff: true };
                                }
                            }
                        }
                    }

                    if (validActive) {
                        allMoves.push({
                            passive: { pieceIdx: passivePiece.idx, toR, toC, dr: pm.dr, dc: pm.dc, steps: pm.steps, boardColor: pm.boardColor },
                            active: { pieceIdx: activePiece.idx, toR: activePiece.pos.r + pm.dr, toC: activePiece.pos.c + pm.dc, pushOpponent: pushInfo }
                        });
                    }
                });
            }
        });
    });

    if (allMoves.length === 0) return null;

    const pushingOff = allMoves.filter(m => m.active.pushOpponent?.pushOff);
    if (pushingOff.length > 0) return pushingOff[Math.floor(Math.random() * pushingOff.length)];

    if (difficulty === 'normale') {
        const pushing = allMoves.filter(m => m.active.pushOpponent);
        if (pushing.length > 0 && Math.random() > 0.3) return pushing[Math.floor(Math.random() * pushing.length)];
        return allMoves[Math.floor(Math.random() * allMoves.length)];
    }

    const scoreMove = (m: any) => {
        let score = 0;
        if (m.active.pushOpponent) {
            score += 50; 
            if (m.active.pushOpponent.pushR === 0 || m.active.pushOpponent.pushR === 3 || m.active.pushOpponent.pushR === 5 || m.active.pushOpponent.pushR === 8 ||
                m.active.pushOpponent.pushC === 0 || m.active.pushOpponent.pushC === 3 || m.active.pushOpponent.pushC === 5 || m.active.pushOpponent.pushC === 8) {
                score += 10;
            }
        }
        
        const edgePenalty = (r: number, c: number) => {
            if (r === 0 || r === 3 || r === 5 || r === 8 || c === 0 || c === 3 || c === 5 || c === 8) return -5;
            return 0; 
        };
        score += edgePenalty(m.passive.toR, m.passive.toC);
        score += edgePenalty(m.active.toR, m.active.toC);

        if (difficulty === 'estrema') {
           const centerBonus = (r: number, c: number) => {
               const br = r < 4 ? 1.5 : 6.5;
               const bc = c < 4 ? 1.5 : 6.5;
               const dist = Math.abs(r - br) + Math.abs(c - bc);
               return 4 - dist;
           }
           score += centerBonus(m.passive.toR, m.passive.toC);
           score += centerBonus(m.active.toR, m.active.toC);
        }

        score += Math.random() * 4.5;
        return score;
    };

    const scoredShobuMoves = allMoves.map(m => ({ move: m, score: scoreMove(m) }));
    scoredShobuMoves.sort((a, b) => b.score - a.score);
    const bestShobuScore = scoredShobuMoves[0].score;
    const topShobuPool = scoredShobuMoves.filter(item => bestShobuScore - item.score <= 3.5);
    return (topShobuPool[Math.floor(Math.random() * topShobuPool.length)] || scoredShobuMoves[0]).move;
};
