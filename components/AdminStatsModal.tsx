import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, query, orderBy, limit, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AI_PLAYER_CANDIDATES } from './OnlinePlayerSearchModal';
import { sanitizeChainTriangleScore, countChainTriangleGamesFromRecord } from '../utils/storage';

interface AdminStatsModalProps {
  onClose: () => void;
  requirePointsToUnlock: boolean;
  onToggleRequirePointsToUnlock: (enabled: boolean) => Promise<void>;
}

export const isSimulatedPlayerRecord = (data: any, docId?: string): boolean => {
  if (!data && !docId) return false;
  if (data?.isSimulated || data?.isFakeAI || data?.isGuestAI || data?.isHostAI) return true;
  if (docId && (docId.startsWith("ai_simulated_") || docId.startsWith("simulated_"))) return true;
  if (data?.temporaryExpiresAt || data?.expiresAt) return true;
  const rawName = (data?.userName || "").trim().toLowerCase();
  if (rawName.startsWith("simulated_") || rawName.startsWith("ai_simulated_")) return true;
  if (AI_PLAYER_CANDIDATES.some(c => c.name.toLowerCase() === rawName || rawName.startsWith(c.name.toLowerCase()))) {
    return true;
  }
  return false;
};

export const DEPRECATED_HARD_BADGE_ID = 'maestro';
export const DEPRECATED_HARD_BADGE_POINTS = 30;

export const BADGE_POINTS: Record<string, number> = {
  'cervellone': 5,
  'dominatore': 10,
  'abalone_hard': 20,
  'hex_hard': 20,
  'orbito_hard': 20,
  'shobu_master': 15,
  'ponte': 15,
  'wallgo_v1_master': 20,
  'wallgo_v2_master': 20,
  'fuga_hard': 20,
  'amazons_hard': 20,
  'chain_triangle_medium': 10,
  'chain_triangle_hard': 20,
  'yinsh_master': 20,
  'onitama_hard': 20,
  'baduk_extreme': 30,
  'pente_extreme': 30,
  'domineering_extreme': 30,
  'stratego_master': 30,
  'quarto_hard': 20,
  'pylos_hard': 20,
};

export const AdminStatsModal: React.FC<AdminStatsModalProps> = ({
  onClose,
  requirePointsToUnlock,
  onToggleRequirePointsToUnlock,
}) => {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [togglingUnlockRule, setTogglingUnlockRule] = useState(false);
  const [unlockRuleFeedback, setUnlockRuleFeedback] = useState<string | null>(null);
  const [dailyChartData, setDailyChartData] = useState<any[]>([]);
  const [isActiveUsersModalOpen, setIsActiveUsersModalOpen] = useState(false);
  const [activeUsersTab, setActiveUsersTab] = useState<'today' | 'all'>('today');
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeToday: 0,
    gamesPlayedToday: 0,
    totalGamesPlayed: 0,
    totalDominioGames: 0,
    totalCorsaGames: 0,
    totalAmazonsGames: 0,
    totalDomineeringGames: 0,
    totalAbaloneGames: 0,
    totalHexGames: 0,
    totalOrbitoGames: 0,
    totalPenteGames: 0,
    totalChainTriangleGames: 0,
    totalShobuGames: 0,
    totalYinshGames: 0,
    totalOnitamaGames: 0,
    totalBadukGames: 0,
    totalStrategoGames: 0,
    totalQuartoGames: 0,
    totalPylosGames: 0,
    multiplayerDominioGames: 0,
    multiplayerCorsaGames: 0,
    multiplayerAmazonsGames: 0,
    multiplayerDomineeringGames: 0,
    multiplayerAbaloneGames: 0,
    multiplayerHexGames: 0,
    multiplayerOrbitoGames: 0,
    multiplayerPenteGames: 0,
    multiplayerChainTriangleGames: 0,
    multiplayerShobuGames: 0,
    multiplayerYinshGames: 0,
    multiplayerOnitamaGames: 0,
    multiplayerBadukGames: 0,
    multiplayerStrategoGames: 0,
    multiplayerQuartoGames: 0,
    multiplayerPylosGames: 0,
    totalOnlineMatches: 0,
    totalSimulatedOnlineMatches: 0,
    totalBadges: 0,
    totalUnlockedGames: 0,
    totalFreeUnlockedGames: 0,
    perGameUnlocks: {} as Record<string, number>,
    mostActiveUserToday: "Nessuno",
    activeUsersTodayRanking: [] as { userName: string; location: string; gamesPlayedToday: number; totalGames: number; lastActive: string }[],
    mostActiveUsersAllTime: [] as { userName: string; location: string; gamesPlayedToday: number; totalGames: number; lastActive: string }[],
    testers: [] as { userName: string, location: string, email: string, lastActive: string, isTester?: boolean }[],
    comments: [] as { userName: string, comment: string, lastActive: string }[]
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [snapshot, dailySnapshot, roomsSnapshot] = await Promise.all([
          getDocs(collection(db, 'devices')),
          getDocs(query(collection(db, 'daily_stats'), orderBy('date', 'desc'), limit(30))),
          getDocs(collection(db, 'online_rooms')).catch(() => ({ forEach: () => {}, size: 0 } as any))
        ]);

        const normalizeGameMode = (m: string): string => {
          const mode = (m || '').toLowerCase().trim();
          if (mode === 'fuga') return 'corsa';
          if (mode === 'wallgo') return 'dominio';
          if (mode === 'chain_triangle' || mode === 'chaintriangle' || mode === 'triangoli') return 'chain_triangle';
          return mode;
        };

        const multiplayerByMode: Record<string, number> = {
          dominio: 0,
          corsa: 0,
          amazons: 0,
          domineering: 0,
          abalone: 0,
          hex: 0,
          orbito: 0,
          pente: 0,
          chain_triangle: 0,
          shobu: 0,
          yinsh: 0,
          onitama: 0,
          baduk: 0,
          stratego: 0,
          quarto: 0,
          pylos: 0,
        };
        const deviceMultiplayerByMode: Record<string, number> = { ...multiplayerByMode };

        let roomsSimulatedCount = 0;
        let devicesSimulatedCount = 0;

        if (roomsSnapshot && typeof roomsSnapshot.forEach === 'function') {
          roomsSnapshot.forEach((doc: any) => {
            const rData = doc.data();
            const mode = normalizeGameMode(rData.gameMode || 'dominio');
            if (multiplayerByMode[mode] !== undefined) {
              multiplayerByMode[mode]++;
            } else {
              multiplayerByMode[mode] = 1;
            }

            const isSimulated = !!(
              rData.isGuestAI ||
              rData.isSimulatedOpponent ||
              (typeof rData.guestDeviceId === 'string' && rData.guestDeviceId.startsWith('ai_simulated_')) ||
              (typeof rData.opponentDeviceId === 'string' && rData.opponentDeviceId.startsWith('ai_simulated_')) ||
              (typeof rData.hostDeviceId === 'string' && rData.hostDeviceId.startsWith('ai_simulated_')) ||
              (typeof rData.roomId === 'string' && rData.roomId.includes('ai_simulated_'))
            );
            if (isSimulated) {
              roomsSimulatedCount++;
            }
          });
        }
        
        // Fetch daily stats for chart
        const chartData: any[] = [];
        dailySnapshot.forEach(doc => {
          const d = doc.data();
          chartData.push({
            date: d.date,
            gamesPlayed: d.gamesPlayed || 0,
            activePlayers: d.activePlayers ? d.activePlayers.length : 0
          });
        });
        chartData.reverse();
        setDailyChartData(chartData);

        let totalUsers = 0;
        let activeToday = 0;
        let gamesPlayedToday = 0;
        let totalGamesPlayed = 0;
        let totalDominioGames = 0;
        let totalCorsaGames = 0;
        let totalAmazonsGames = 0;
        let totalDomineeringGames = 0;
        let totalAbaloneGames = 0;
        let totalHexGames = 0;
        let totalOrbitoGames = 0;
        let totalPenteGames = 0;
        let totalChainTriangleGames = 0;
        let totalShobuGames = 0;
        let totalYinshGames = 0;
        let totalOnitamaGames = 0;
        let totalBadukGames = 0;
        let totalStrategoGames = 0;
        let totalQuartoGames = 0;
        let totalPylosGames = 0;
        let totalOnlineMatches = 0;
        let maxGamesToday = 0;
        let mostActiveUser = "Nessuno";
        let totalUnlockedGames = 0;
        let totalFreeUnlockedGames = 0;
        let testers: { userName: string, location: string, email: string, lastActive: string, isTester?: boolean }[] = [];
        let comments: { userName: string, comment: string, lastActive: string }[] = [];
        const perGameUnlocks: Record<string, number> = {
          corsa: 0,
          amazons: 0,
          domineering: 0,
          abalone: 0,
          hex: 0,
          orbito: 0,
          pente: 0,
          chain_triangle: 0,
          shobu: 0,
          onitama: 0,
          stratego: 0,
          quarto: 0,
          pylos: 0
        };

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        
        const uniqueBadges = new Set<string>();

        // Map to aggregate by userName (storing stats per user)
        const userMap = new Map<string, { 
           unlockedModes: Set<string>, 
           freeUnlockedModes: Set<string>,
           lastActive: string,
           gamesPlayedToday: number,
           totalGames: number,
           isToday: boolean,
           email: string,
           location: string,
           userName: string,
           isTester: boolean
        }>();

        snapshot.forEach(doc => {
          const data = doc.data();
          if (isSimulatedPlayerRecord(data, doc.id)) {
            return;
          }
          const uName = (data.userName || "Player").toLowerCase().trim();
          
          if (!userMap.has(uName)) {
            userMap.set(uName, { 
              unlockedModes: new Set(data.unlockedModes || []), 
              freeUnlockedModes: new Set(data.freeUnlockedModes || []),
              lastActive: data.lastActive || data.lastGamePlayedAt || '1970-01-01',
              gamesPlayedToday: 0,
              totalGames: 0,
              isToday: false,
              email: data.userEmail || '',
              location: data.userLocation || '',
              userName: data.userName || 'Player',
              isTester: data.isTester || false
            });
          }
          
          const usr = userMap.get(uName)!;
          if (data.isTester) usr.isTester = true;
          if (data.userEmail) usr.email = data.userEmail;
          if (data.userLocation) usr.location = data.userLocation;
                    if (data.userComment && data.userComment.trim() !== "") {
                       comments.push({ userName: data.userName || "Player", comment: data.userComment, lastActive: data.lastActive || data.lastGamePlayedAt || "1970-01-01" });
                    }
                    // testers collection is now done after the loop
          
          // Aggregate unlocks
          if (data.unlockedModes && Array.isArray(data.unlockedModes)) {
            data.unlockedModes.forEach((m: string) => usr.unlockedModes.add(m));
          }
          if (data.freeUnlockedModes && Array.isArray(data.freeUnlockedModes)) {
            data.freeUnlockedModes.forEach((m: string) => usr.freeUnlockedModes.add(m));
          }
          
          // Update last active
          const currentActive = data.lastActive || data.lastGamePlayedAt || '1970-01-01';
          if (new Date(currentActive) > new Date(usr.lastActive)) {
            usr.lastActive = currentActive;
            if (data.userEmail) usr.email = data.userEmail;
            if (data.userLocation) usr.location = data.userLocation;
            if (data.userName) usr.userName = data.userName;
            if (data.isTester !== undefined) usr.isTester = data.isTester;
          }

          // Games and active status for today
          if (data.lastActive) {
            const lastActiveDate = new Date(data.lastActive);
            if (lastActiveDate >= todayStart) {
              usr.isToday = true;
            }
          }

          if (data.lastGamePlayedAt) {
            const lastGameDate = new Date(data.lastGamePlayedAt);
            if (lastGameDate >= todayStart) {
              const deviceGamesToday = data.gamesPlayedToday || 1;
              usr.gamesPlayedToday += deviceGamesToday;
              gamesPlayedToday += deviceGamesToday;
            }
          }

          // The following stats remain per-device to be summed up total
          const sumDiffs = (st: any) => {
             if (!st) return 0;
             return (st.facile?.wins || 0) + (st.facile?.losses || 0) +
                    (st.normale?.wins || 0) + (st.normale?.losses || 0) +
                    (st.difficile?.wins || 0) + (st.difficile?.losses || 0) +
                    (st.estrema?.wins || 0) + (st.estrema?.losses || 0) +
                    (st.maestro?.wins || 0) + (st.maestro?.losses || 0);
          };

          const getFlat = (p: string) => (data[`${p}.wins`] || 0) + (data[`${p}.losses`] || 0);

          const devDominio = data.stats ? sumDiffs(data.stats) : getFlat('stats.normale') + getFlat('stats.difficile') + getFlat('stats.estrema') + getFlat('stats.maestro');
          const devCorsa = data.corsaStats ? sumDiffs(data.corsaStats) : getFlat('corsaStats.normale') + getFlat('corsaStats.difficile') + getFlat('corsaStats.estrema') + getFlat('corsaStats.maestro');
          const devAmazons = data.amazonsStats ? sumDiffs(data.amazonsStats) : getFlat('amazonsStats.normale') + getFlat('amazonsStats.difficile') + getFlat('amazonsStats.estrema') + getFlat('amazonsStats.maestro');
          const devDomineering = data.domineeringStats ? sumDiffs(data.domineeringStats) : getFlat('domineeringStats.normale') + getFlat('domineeringStats.difficile') + getFlat('domineeringStats.estrema') + getFlat('domineeringStats.maestro');
          const devAbalone = data.abaloneStats ? sumDiffs(data.abaloneStats) : getFlat('abaloneStats.normale') + getFlat('abaloneStats.difficile') + getFlat('abaloneStats.estrema') + getFlat('abaloneStats.maestro');
          const devHex = data.hexStats ? sumDiffs(data.hexStats) : getFlat('hexStats.normale') + getFlat('hexStats.difficile') + getFlat('hexStats.estrema') + getFlat('hexStats.maestro');
          const devOrbito = data.orbitoStats ? sumDiffs(data.orbitoStats) : getFlat('orbitoStats.normale') + getFlat('orbitoStats.difficile') + getFlat('orbitoStats.estrema') + getFlat('orbitoStats.maestro');
          const devPente = data.penteStats ? sumDiffs(data.penteStats) : getFlat('penteStats.normale') + getFlat('penteStats.difficile') + getFlat('penteStats.estrema') + getFlat('penteStats.maestro');
          const devChainTriangle = data.chainTriangleStats ? sumDiffs(data.chainTriangleStats) : getFlat('chainTriangleStats.normale') + getFlat('chainTriangleStats.difficile') + getFlat('chainTriangleStats.estrema') + getFlat('chainTriangleStats.maestro');
          const devShobu = data.shobuStats ? sumDiffs(data.shobuStats) : getFlat('shobuStats.normale') + getFlat('shobuStats.difficile') + getFlat('shobuStats.estrema') + getFlat('shobuStats.maestro');
          const devYinsh = data.yinshStats ? sumDiffs(data.yinshStats) : getFlat('yinshStats.normale') + getFlat('yinshStats.difficile') + getFlat('yinshStats.estrema') + getFlat('yinshStats.maestro');
          const devOnitama = data.onitamaStats ? sumDiffs(data.onitamaStats) : getFlat('onitamaStats.normale') + getFlat('onitamaStats.difficile') + getFlat('onitamaStats.estrema') + getFlat('onitamaStats.maestro');
          const devBaduk = data.badukStats ? sumDiffs(data.badukStats) : getFlat('badukStats.normale') + getFlat('badukStats.difficile') + getFlat('badukStats.estrema') + getFlat('badukStats.maestro');
          const devStratego = data.strategoStats ? sumDiffs(data.strategoStats) : getFlat('strategoStats.normale') + getFlat('strategoStats.difficile') + getFlat('strategoStats.estrema') + getFlat('strategoStats.maestro');
          const devQuarto = data.quartoStats ? sumDiffs(data.quartoStats) : getFlat('quartoStats.facile') + getFlat('quartoStats.normale') + getFlat('quartoStats.difficile') + getFlat('quartoStats.estrema') + getFlat('quartoStats.maestro');
          const devPylos = data.pylosStats ? sumDiffs(data.pylosStats) : getFlat('pylosStats.facile') + getFlat('pylosStats.normale') + getFlat('pylosStats.difficile') + getFlat('pylosStats.estrema') + getFlat('pylosStats.maestro');

          totalDominioGames += devDominio;
          totalCorsaGames += devCorsa;
          totalAmazonsGames += devAmazons;
          totalDomineeringGames += devDomineering;
          totalAbaloneGames += devAbalone;
          totalHexGames += devHex;
          totalOrbitoGames += devOrbito;
          totalPenteGames += devPente;
          totalChainTriangleGames += devChainTriangle;
          totalShobuGames += devShobu;
          totalYinshGames += devYinsh;
          totalOnitamaGames += devOnitama;
          totalBadukGames += devBaduk;
          totalStrategoGames += devStratego;
          totalQuartoGames += devQuarto;
          totalPylosGames += devPylos;

          usr.totalGames +=
            devDominio + devCorsa + devAmazons + devDomineering + devAbalone + devHex +
            devOrbito + devPente + devChainTriangle + devShobu + devYinsh + devOnitama +
            devBaduk + devStratego + devQuarto + devPylos;
          
          if (typeof data.totalOnlineMatches === 'number') totalOnlineMatches += data.totalOnlineMatches;
          if (typeof data.totalOnlineMatchesVsAi === 'number') {
            devicesSimulatedCount += data.totalOnlineMatchesVsAi;
          } else if (typeof data.onlineMatchesVsAi === 'number') {
            devicesSimulatedCount += data.onlineMatchesVsAi;
          }

          if (data.onlineMatchesByMode && typeof data.onlineMatchesByMode === 'object') {
            Object.entries(data.onlineMatchesByMode).forEach(([m, count]) => {
              const mode = normalizeGameMode(m);
              const cnt = typeof count === 'number' ? count : 0;
              deviceMultiplayerByMode[mode] = (deviceMultiplayerByMode[mode] || 0) + cnt;
            });
          }

          if (data.badges) {
            const bList = Array.isArray(data.badges) ? data.badges : Object.keys(data.badges);
            bList.forEach((b: any) => {
              const id = typeof b === 'string' ? b : b.id;
              if (id && id !== DEPRECATED_HARD_BADGE_ID) uniqueBadges.add(id);
            });
          }
        });

        // Now finalize totalUsers, rankings, and totalUnlockedGames from the aggregated map
        const activeUsersTodayRanking: { userName: string; location: string; gamesPlayedToday: number; totalGames: number; lastActive: string }[] = [];
        const mostActiveUsersAllTime: { userName: string; location: string; gamesPlayedToday: number; totalGames: number; lastActive: string }[] = [];

        userMap.forEach((usr, uName) => {
          if (usr.isTester || (usr.userName || '').toLowerCase().includes('@gmail.com') || (usr.email || '').toLowerCase().includes('@gmail.com')) {
            testers.push({ userName: usr.userName, location: usr.location, email: usr.email, lastActive: usr.lastActive, isTester: usr.isTester });
          }
          totalUsers++;
          if (usr.isToday) activeToday++;

          const displayUserName = (usr.userName || '').trim() || (uName.charAt(0).toUpperCase() + uName.slice(1));
          const rankEntry = {
            userName: displayUserName,
            location: usr.location || '',
            gamesPlayedToday: usr.gamesPlayedToday,
            totalGames: usr.totalGames,
            lastActive: usr.lastActive,
          };

          if (usr.gamesPlayedToday > 0 || usr.isToday) {
            activeUsersTodayRanking.push(rankEntry);
          }
          if (usr.totalGames > 0 || usr.gamesPlayedToday > 0) {
            mostActiveUsersAllTime.push(rankEntry);
          }

          if (usr.gamesPlayedToday > maxGamesToday) {
            maxGamesToday = usr.gamesPlayedToday;
            mostActiveUser = displayUserName;
          }

          const extra = Array.from(usr.unlockedModes);
          const freeExtra = Array.from(usr.freeUnlockedModes);

          // L'account zioseb ha tutti i giochi in freeUnlockedModes per via di uno script di migrazione,
          // ma per le statistiche li contiamo come sbloccati con punti.
          if (uName === "zioseb") {
            totalUnlockedGames += extra.filter(m => m !== "dominio").length;
          } else {
            totalUnlockedGames += extra.filter(m => m !== "dominio" && !usr.freeUnlockedModes.has(m)).length;
            totalFreeUnlockedGames += freeExtra.filter(m => m !== "dominio").length;
          }

          extra.forEach(m => {
            if (m !== "dominio") {
              if (perGameUnlocks[m] !== undefined) {
                perGameUnlocks[m]++;
              }
            }
          });
        });

        activeUsersTodayRanking.sort(
          (a, b) =>
            b.gamesPlayedToday - a.gamesPlayedToday ||
            b.totalGames - a.totalGames ||
            new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime()
        );
        mostActiveUsersAllTime.sort(
          (a, b) =>
            b.totalGames - a.totalGames ||
            b.gamesPlayedToday - a.gamesPlayedToday ||
            new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime()
        );

        totalGamesPlayed = totalDominioGames + totalCorsaGames + totalAmazonsGames + totalDomineeringGames + totalAbaloneGames + totalHexGames + totalOrbitoGames + totalPenteGames + totalChainTriangleGames + totalShobuGames + totalYinshGames + totalOnitamaGames + totalBadukGames + totalStrategoGames + totalQuartoGames + totalPylosGames;

        // Calculate per-game multiplayer counts taking the max of online_rooms count and device counts
        const getFinalMultiCount = (mode: string) => {
          const roomCount = multiplayerByMode[mode] || 0;
          const devCount = Math.round((deviceMultiplayerByMode[mode] || 0) / 2);
          return Math.max(roomCount, devCount);
        };

        const multiplayerDominioGames = getFinalMultiCount('dominio');
        const multiplayerCorsaGames = getFinalMultiCount('corsa');
        const multiplayerAmazonsGames = getFinalMultiCount('amazons');
        const multiplayerDomineeringGames = getFinalMultiCount('domineering');
        const multiplayerAbaloneGames = getFinalMultiCount('abalone');
        const multiplayerHexGames = getFinalMultiCount('hex');
        const multiplayerOrbitoGames = getFinalMultiCount('orbito');
        const multiplayerPenteGames = getFinalMultiCount('pente');
        const multiplayerChainTriangleGames = getFinalMultiCount('chain_triangle');
        const multiplayerShobuGames = getFinalMultiCount('shobu');
        const multiplayerYinshGames = getFinalMultiCount('yinsh');
        const multiplayerOnitamaGames = getFinalMultiCount('onitama');
        const multiplayerBadukGames = getFinalMultiCount('baduk');
        const multiplayerStrategoGames = getFinalMultiCount('stratego');
        const multiplayerQuartoGames = getFinalMultiCount('quarto');
        const multiplayerPylosGames = getFinalMultiCount('pylos');

        const totalMultiplayerGamesSum = multiplayerDominioGames + multiplayerCorsaGames + multiplayerAmazonsGames +
          multiplayerDomineeringGames + multiplayerAbaloneGames + multiplayerHexGames + multiplayerOrbitoGames +
          multiplayerPenteGames + multiplayerChainTriangleGames + multiplayerShobuGames + multiplayerYinshGames +
          multiplayerOnitamaGames + multiplayerBadukGames + multiplayerStrategoGames + multiplayerQuartoGames + multiplayerPylosGames;

        totalOnlineMatches = Math.max(totalOnlineMatches, (roomsSnapshot as any)?.size || 0, totalMultiplayerGamesSum);
        const totalSimulatedOnlineMatches = Math.max(roomsSimulatedCount, devicesSimulatedCount);

        testers.sort((a, b) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime());
        setStats({
          testers,
          comments,
          totalUsers,
          activeToday,
          gamesPlayedToday,
          totalGamesPlayed,
          totalDominioGames,
          totalCorsaGames,
          totalAmazonsGames,
          totalDomineeringGames,
          totalAbaloneGames,
          totalHexGames,
          totalOrbitoGames,
          totalPenteGames,
          totalChainTriangleGames,
          totalShobuGames,
          totalYinshGames,
          totalOnitamaGames,
          totalBadukGames,
          totalStrategoGames,
          totalQuartoGames,
          totalPylosGames,
          multiplayerDominioGames,
          multiplayerCorsaGames,
          multiplayerAmazonsGames,
          multiplayerDomineeringGames,
          multiplayerAbaloneGames,
          multiplayerHexGames,
          multiplayerOrbitoGames,
          multiplayerPenteGames,
          multiplayerChainTriangleGames,
          multiplayerShobuGames,
          multiplayerYinshGames,
          multiplayerOnitamaGames,
          multiplayerBadukGames,
          multiplayerStrategoGames,
          multiplayerQuartoGames,
          multiplayerPylosGames,
          totalOnlineMatches,
          totalSimulatedOnlineMatches,
          totalBadges: uniqueBadges.size,
          totalUnlockedGames,
          totalFreeUnlockedGames,
          perGameUnlocks,
          mostActiveUserToday: maxGamesToday > 0 ? `${mostActiveUser} (${maxGamesToday})` : "Nessuno",
          activeUsersTodayRanking,
          mostActiveUsersAllTime,
        });
      } catch (e) {
        console.error("Error fetching admin stats:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleSyncLeaderboard = async () => {
    setSyncing(true);
    try {
      const getPointsForDiff = (id: string, d: 'normale' | 'difficile' | 'estrema' | 'maestro' | undefined) => {
        if (!d) return BADGE_POINTS[id] || 0;
        if (d === 'normale') return (BADGE_POINTS[id] || 0) / 2;
        if (d === 'difficile') return BADGE_POINTS[id] || 0;
        if (d === 'estrema') return (BADGE_POINTS[id] || 0) * 1.5;
        if (d === 'maestro') return (BADGE_POINTS[id] || 0) * 2;
        return 0;
      };

      // 1. Fetch all devices and existing leaderboard snapshot in parallel
      const [snapshot, oldLeaderboardSnap] = await Promise.all([
        getDocs(collection(db, 'devices')),
        getDocs(collection(db, 'leaderboard')),
      ]);
      
      const countModeGames = (data: any, statKey: string): number => {
        const countNested = (obj: any): number => {
          if (!obj || typeof obj !== 'object') return 0;
          let sum = 0;
          Object.values(obj).forEach((val: any) => {
            if (typeof val === 'object' && val !== null) {
              sum += (Number(val.wins) || 0) + (Number(val.losses) || 0);
            } else if (typeof val === 'number') {
              sum += val;
            }
          });
          return sum;
        };

        let flatSum = 0;
        ['facile', 'normale', 'difficile', 'estrema', 'maestro'].forEach((diff) => {
          flatSum += Number(data?.[`${statKey}.${diff}.wins`]) || 0;
          flatSum += Number(data?.[`${statKey}.${diff}.losses`]) || 0;
        });

        const nestedSum = countNested(data?.[statKey]);
        if (statKey === 'stats') {
          const legacyPlayerCountSum = countNested({
            2: data?.[2],
            3: data?.[3],
            4: data?.[4],
          });
          return Math.max(nestedSum, legacyPlayerCountSum) + flatSum;
        }
        return nestedSum + flatSum;
      };

      type GamesTargetMap = {
        generale: number;
        corsa: number;
        amazons: number;
        domineering: number;
        abalone: number;
        hex: number;
        chain_triangle: number;
        pente: number;
        shobu: number;
        yinsh: number;
        onitama: number;
        orbito: number;
        baduk: number;
        stratego: number;
        quarto: number;
        pylos: number;
      };

      // 2. Group by userName and find old devices
      const userGroups: Record<string, { 
        totalBaseScore: number, 
        totalFugaScore: number, 
        totalAmazonsScore: number, 
        totalDomineeringScore: number, 
        totalAbaloneScore: number,
        totalHexScore: number,
        totalOrbitoScore: number,
        totalPenteScore: number,
        totalChainTriangleScore: number,
        totalShobuScore: number,
        totalYinshScore: number,
        totalOnitamaScore: number,
        totalBadukScore: number,
        totalStrategoScore: number,
        totalQuartoScore: number,
        totalPylosScore: number,
        games: GamesTargetMap,
        location: string, 
        lastActive: number, 
        originalName: string,
        badges: Map<string, 'normale' | 'difficile' | 'estrema' | 'maestro'>,
        unlockedModes: Set<string>,
        freeUnlockedModes: Set<string>
      }> = {};
      
      const existingLeaderboardGames = new Map<string, { totalGamesOverall: number; totalGamesTarget?: Partial<GamesTargetMap> }>();
      oldLeaderboardSnap.forEach((d) => {
        const docData = d.data();
        const existingOverall = Number(docData.totalGamesOverall) || 0;
        const existingTarget = (docData.totalGamesTarget && typeof docData.totalGamesTarget === 'object')
          ? (docData.totalGamesTarget as Partial<GamesTargetMap>)
          : undefined;
        if (existingOverall > 0 || existingTarget) {
          existingLeaderboardGames.set(d.id, {
            totalGamesOverall: existingOverall,
            totalGamesTarget: existingTarget,
          });
        }
      });

      const nowTime = new Date().getTime();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      const devicesToDelete: string[] = [];
      const mostRecentDevicePerSlug: Record<string, { id: string, time: number }> = {};
      
      const deviceCleanupPromises: Promise<void>[] = [];
      let removedHardBadgeDevicesCount = 0;
      let cleanedChainTriangleDevicesCount = 0;

      snapshot.forEach((deviceDoc) => {
        const data = deviceDoc.data();
        if (isSimulatedPlayerRecord(data, deviceDoc.id)) {
          return;
        }
        if (data.userName) {
          const uName = data.userName.trim();
          const slug = uName.toLowerCase().replace(/[^a-z0-9]/g, '_');
          if (!slug) return;
          
          const lastActiveStr = data.lastActive || data.lastGamePlayedAt;
          const lastActiveTime = lastActiveStr ? new Date(lastActiveStr).getTime() : 0;
          
          if (!userGroups[slug]) {
            userGroups[slug] = { 
              totalBaseScore: 0, 
              totalFugaScore: 0, 
              totalAmazonsScore: 0, 
              totalDomineeringScore: 0, 
              totalAbaloneScore: 0,
              totalHexScore: 0,
              totalOrbitoScore: 0,
              totalPenteScore: 0,
              totalChainTriangleScore: 0,
              totalShobuScore: 0,
              totalYinshScore: 0,
              totalOnitamaScore: 0,
              totalBadukScore: 0,
              totalStrategoScore: 0,
              totalQuartoScore: 0,
              totalPylosScore: 0,
              games: {
                generale: 0,
                corsa: 0,
                amazons: 0,
                domineering: 0,
                abalone: 0,
                hex: 0,
                chain_triangle: 0,
                pente: 0,
                shobu: 0,
                yinsh: 0,
                onitama: 0,
                orbito: 0,
                baduk: 0,
                stratego: 0,
                quarto: 0,
                pylos: 0,
              },
              location: data.userLocation || '', 
              lastActive: 0, 
              originalName: uName,
              badges: new Map(),
              unlockedModes: new Set(),
              freeUnlockedModes: new Set()
            };
            mostRecentDevicePerSlug[slug] = { id: deviceDoc.id, time: lastActiveTime };
          } else {
            if (lastActiveTime > mostRecentDevicePerSlug[slug].time) {
              mostRecentDevicePerSlug[slug] = { id: deviceDoc.id, time: lastActiveTime };
            }
          }
          
          // Check & strip deprecated Hard-level 'maestro' badge and deduct its 30 points
          const rawBadges = data.badges || {};
          const hasDeprecatedHardBadge = Array.isArray(rawBadges)
            ? rawBadges.some((b: any) => (typeof b === 'string' ? b : b?.id) === DEPRECATED_HARD_BADGE_ID)
            : (typeof rawBadges === 'object' && rawBadges !== null && DEPRECATED_HARD_BADGE_ID in rawBadges);

          const rawDocScore = Number(data.totalScore) || 0;
          let docScore = (uName.toLowerCase() === 'zioseb' && rawDocScore > 2400)
            ? Number((rawDocScore - 1180.8211157937977).toFixed(6))
            : rawDocScore;

          // Check & strip phantom +50 Chain Triangle score when 0 games or exceeding max legitimate score
          const devLocationSlug = data.userLocation
            ? `${uName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${String(data.userLocation).toLowerCase().replace(/[^a-z0-9]/g, '_')}`
            : slug;
          const existingLbForDev = existingLeaderboardGames.get(devLocationSlug) || existingLeaderboardGames.get(slug);
          const existingLbCtGames = Number(existingLbForDev?.totalGamesTarget?.chain_triangle) || 0;
          const devCtGames = Math.max(
            countModeGames(data, 'chainTriangleStats'),
            countChainTriangleGamesFromRecord(data),
            existingLbCtGames
          );
          const rawCtScore = Number(data.totalChainTriangleScore) || 0;
          const cleanCtScore = sanitizeChainTriangleScore(rawCtScore, devCtGames, data);
          const needsCtScoreCleanup = rawCtScore !== cleanCtScore;
          if (needsCtScoreCleanup) {
            cleanedChainTriangleDevicesCount++;
          }

          if (hasDeprecatedHardBadge || needsCtScoreCleanup) {
            const safeLastActive = typeof data.lastActive === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(data.lastActive)
              ? data.lastActive
              : new Date().toISOString();

            const devicePatch: Record<string, any> = {
              osVersion: typeof data.osVersion === 'string' ? data.osVersion : 'unknown',
              model: typeof data.model === 'string' ? data.model : 'unknown',
              platform: typeof data.platform === 'string' ? data.platform : 'web',
              lastActive: safeLastActive,
            };

            if (hasDeprecatedHardBadge) {
              docScore = Math.max(0, Number((docScore - DEPRECATED_HARD_BADGE_POINTS).toFixed(6)));
              removedHardBadgeDevicesCount++;

              const cleanedBadgesMap: Record<string, any> = {};
              if (Array.isArray(rawBadges)) {
                rawBadges.forEach((b: any) => {
                  const bId = typeof b === 'string' ? b : b?.id;
                  if (!bId || bId === DEPRECATED_HARD_BADGE_ID) return;
                  cleanedBadgesMap[bId] = typeof b === 'object' && b !== null
                    ? { date: b.date || new Date().toISOString(), difficulty: b.difficulty || 'normale' }
                    : { date: new Date().toISOString(), difficulty: 'normale' };
                });
              } else if (typeof rawBadges === 'object' && rawBadges !== null) {
                Object.entries(rawBadges).forEach(([id, bData]: [string, any]) => {
                  if (id === DEPRECATED_HARD_BADGE_ID) return;
                  cleanedBadgesMap[id] = bData;
                });
              }

              devicePatch.totalScore = docScore;
              devicePatch.badges = cleanedBadgesMap;
            }

            if (needsCtScoreCleanup) {
              devicePatch.totalChainTriangleScore = cleanCtScore;
              devicePatch.chainTriangle50Cleaned = true;
            }

            deviceCleanupPromises.push(
              updateDoc(doc(db, 'devices', deviceDoc.id), devicePatch).catch((err) => {
                console.warn(`Failed cleaning device ${deviceDoc.id}:`, err);
              })
            );
          }

          // Collect remaining valid unique badges and their best difficulty
          const badgeEntries: [string, any][] = Array.isArray(rawBadges)
            ? rawBadges.map((b: any) => [typeof b === 'string' ? b : b?.id, b] as [string, any])
            : Object.entries(rawBadges);

          badgeEntries.forEach(([id, bData]) => {
            if (!id || id === DEPRECATED_HARD_BADGE_ID) return;
            const bDiff = typeof bData === 'object' && bData !== null ? (bData.difficulty || 'normale') : 'normale';
            const currentDiff = userGroups[slug].badges.get(id);
            const diffValues: Record<string, number> = { 'normale': 1, 'difficile': 2, 'estrema': 3, 'maestro': 4 };
            if (!currentDiff || diffValues[bDiff as string] > diffValues[currentDiff as string]) {
              userGroups[slug].badges.set(id, bDiff);
            }
          });
          
          if (data.unlockedModes && Array.isArray(data.unlockedModes)) {
            data.unlockedModes.forEach((m: string) => userGroups[slug].unlockedModes.add(m));
          }
          if (data.freeUnlockedModes && Array.isArray(data.freeUnlockedModes)) {
            data.freeUnlockedModes.forEach((m: string) => userGroups[slug].freeUnlockedModes.add(m));
          }
          
          userGroups[slug].totalBaseScore = Math.max(userGroups[slug].totalBaseScore, docScore);
          userGroups[slug].totalFugaScore = Math.max(userGroups[slug].totalFugaScore, Number(data.totalFugaScore) || 0);
          userGroups[slug].totalAmazonsScore = Math.max(userGroups[slug].totalAmazonsScore, Number(data.totalAmazonsScore) || 0);
          userGroups[slug].totalDomineeringScore = Math.max(userGroups[slug].totalDomineeringScore, Number(data.totalDomineeringScore) || 0);
          userGroups[slug].totalAbaloneScore = Math.max(userGroups[slug].totalAbaloneScore, Number(data.totalAbaloneScore) || 0);
          userGroups[slug].totalHexScore = Math.max(userGroups[slug].totalHexScore, Number(data.totalHexScore) || 0);
          userGroups[slug].totalOrbitoScore = Math.max(userGroups[slug].totalOrbitoScore, Number(data.totalOrbitoScore) || 0);
          userGroups[slug].totalPenteScore = Math.max(userGroups[slug].totalPenteScore, Number(data.totalPenteScore) || 0);
          userGroups[slug].totalChainTriangleScore = Math.max(userGroups[slug].totalChainTriangleScore, cleanCtScore);
          userGroups[slug].totalShobuScore = Math.max(userGroups[slug].totalShobuScore, Number(data.totalShobuScore) || 0);
          userGroups[slug].totalYinshScore = Math.max(userGroups[slug].totalYinshScore, Number(data.totalYinshScore) || 0);
          userGroups[slug].totalOnitamaScore = Math.max(userGroups[slug].totalOnitamaScore, Number(data.totalOnitamaScore) || 0);
          userGroups[slug].totalBadukScore = Math.max(userGroups[slug].totalBadukScore, Number(data.totalBadukScore) || 0);
          userGroups[slug].totalStrategoScore = Math.max(userGroups[slug].totalStrategoScore, Number(data.totalStrategoScore) || 0);
          userGroups[slug].totalQuartoScore = Math.max(userGroups[slug].totalQuartoScore, Number(data.totalQuartoScore) || 0);
          userGroups[slug].totalPylosScore = Math.max(userGroups[slug].totalPylosScore, Number(data.totalPylosScore) || 0);

          const g = userGroups[slug].games;
          g.generale = Math.max(g.generale, countModeGames(data, 'stats'));
          g.corsa = Math.max(g.corsa, countModeGames(data, 'corsaStats'));
          g.amazons = Math.max(g.amazons, countModeGames(data, 'amazonsStats'));
          g.domineering = Math.max(g.domineering, countModeGames(data, 'domineeringStats'));
          g.abalone = Math.max(g.abalone, countModeGames(data, 'abaloneStats'));
          g.hex = Math.max(g.hex, countModeGames(data, 'hexStats'));
          g.chain_triangle = Math.max(g.chain_triangle, countModeGames(data, 'chainTriangleStats'), Number(data.onlineMatchesByMode?.chain_triangle) || 0);
          g.pente = Math.max(g.pente, countModeGames(data, 'penteStats'));
          g.shobu = Math.max(g.shobu, countModeGames(data, 'shobuStats'));
          g.yinsh = Math.max(g.yinsh, countModeGames(data, 'yinshStats'));
          g.onitama = Math.max(g.onitama, countModeGames(data, 'onitamaStats'));
          g.orbito = Math.max(g.orbito, countModeGames(data, 'orbitoStats'));
          g.baduk = Math.max(g.baduk, countModeGames(data, 'badukStats'));
          g.stratego = Math.max(g.stratego, countModeGames(data, 'strategoStats'));
          g.quarto = Math.max(g.quarto, countModeGames(data, 'quartoStats'));
          g.pylos = Math.max(g.pylos, countModeGames(data, 'pylosStats'));
          
          if (lastActiveTime > userGroups[slug].lastActive) {
            userGroups[slug].lastActive = lastActiveTime;
            userGroups[slug].originalName = uName;
            if (data.userLocation) {
              userGroups[slug].location = data.userLocation;
            }
          }
        }
      });

      if (deviceCleanupPromises.length > 0) {
        await Promise.all(deviceCleanupPromises);
      }

      // 2.5 Identify old devices to delete
      snapshot.forEach((deviceDoc) => {
        const data = deviceDoc.data();
        if (data.userName) {
          const uName = data.userName.trim();
          const slug = uName.toLowerCase().replace(/[^a-z0-9]/g, '_');
          if (!slug) return;
          
          const lastActiveStr = data.lastActive || data.lastGamePlayedAt;
          const lastActiveTime = lastActiveStr ? new Date(lastActiveStr).getTime() : 0;
          
          if (mostRecentDevicePerSlug[slug] && deviceDoc.id !== mostRecentDevicePerSlug[slug].id) {
            if (nowTime - lastActiveTime > sevenDaysMs) {
              devicesToDelete.push(deviceDoc.id);
            }
          }
        }
      });

      // 3. Delete all existing leaderboard entries and old devices (preserving active simulated players)

      const nowMs = Date.now();
      const deletePromises = oldLeaderboardSnap.docs
        .filter(d => {
          const docData = d.data();
          const isSimulated = docData.isSimulated || d.id.startsWith("simulated_");
          if (isSimulated) {
            const expStr = docData.temporaryExpiresAt || docData.expiresAt;
            if (expStr && new Date(expStr).getTime() > nowMs) {
              return false; // Keep active simulated player in leaderboard
            }
          }
          return true;
        })
        .map(d => deleteDoc(doc(db, 'leaderboard', d.id)));
      
      for (const idToDelete of devicesToDelete) {
        deletePromises.push(deleteDoc(doc(db, 'devices', idToDelete)));
      }
      
      await Promise.all(deletePromises);

      // 4. Write aggregated entries
      let syncedCount = 0;
      const getPointsSpent = (unlockedModes: Set<string>, userName: string, userLocation: string, freeUnlockedModes: Set<string>): number => {
        if (userName === "ZioSeb" && userLocation.includes("Sant'Alfio")) return 0;
        if (userName === "Patty" && userLocation.includes("Riposto")) return 0;
        const alwaysFree = ["dominio", "pente", "amazons", "corsa", "domineering", "abalone", "hex", "orbito", "chain_triangle", "yinsh", "baduk", "onitama", "shobu", "quarto", "pylos", "stratego"];
        let spent = 0;
        const unique = Array.from(unlockedModes);
        unique.forEach(m => {
          if (alwaysFree.includes(m)) return;
          if (freeUnlockedModes.has(m)) return;
          spent += 50;
        });
        return spent;
      };

      const syncPromises = Object.entries(userGroups).map(async ([slug, info]) => {
        // Recalculate unique badge points
        let totalUniqueBadgePoints = 0;
        info.badges.forEach((diff, id) => {
          totalUniqueBadgePoints += getPointsForDiff(id, diff);
        });

        const finalScore = Math.max(info.totalBaseScore, totalUniqueBadgePoints);
        const ptsSpent = getPointsSpent(info.unlockedModes, info.originalName, info.location, info.freeUnlockedModes);
        const totalScoreOverall = Math.max(0, finalScore + info.totalFugaScore + info.totalAmazonsScore + info.totalDomineeringScore + info.totalAbaloneScore + info.totalHexScore + info.totalOrbitoScore + info.totalPenteScore + info.totalChainTriangleScore + info.totalShobuScore + info.totalYinshScore + info.totalOnitamaScore + info.totalBadukScore + info.totalStrategoScore + info.totalQuartoScore + info.totalPylosScore - ptsSpent);
        const displayName = info.location ? `${info.originalName} (${info.location})` : info.originalName;
        const targetSlug = info.location
          ? `${info.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${info.location.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
          : info.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_');

        const existingLb = existingLeaderboardGames.get(targetSlug) || existingLeaderboardGames.get(slug);
        const existingTarget = existingLb?.totalGamesTarget || {};
        const totalGamesTarget: GamesTargetMap = {
          generale: Math.max(info.games.generale, Number(existingTarget.generale) || 0),
          corsa: Math.max(info.games.corsa, Number(existingTarget.corsa) || 0),
          amazons: Math.max(info.games.amazons, Number(existingTarget.amazons) || 0),
          domineering: Math.max(info.games.domineering, Number(existingTarget.domineering) || 0),
          abalone: Math.max(info.games.abalone, Number(existingTarget.abalone) || 0),
          hex: Math.max(info.games.hex, Number(existingTarget.hex) || 0),
          chain_triangle: Math.max(info.games.chain_triangle, Number(existingTarget.chain_triangle) || 0),
          pente: Math.max(info.games.pente, Number(existingTarget.pente) || 0),
          shobu: Math.max(info.games.shobu, Number(existingTarget.shobu) || 0),
          yinsh: Math.max(info.games.yinsh, Number(existingTarget.yinsh) || 0),
          onitama: Math.max(info.games.onitama, Number(existingTarget.onitama) || 0),
          orbito: Math.max(info.games.orbito, Number(existingTarget.orbito) || 0),
          baduk: Math.max(info.games.baduk, Number(existingTarget.baduk) || 0),
          stratego: Math.max(info.games.stratego, Number(existingTarget.stratego) || 0),
          quarto: Math.max(info.games.quarto, Number(existingTarget.quarto) || 0),
          pylos: Math.max(info.games.pylos, Number(existingTarget.pylos) || 0),
        };
        const summedGames =
          totalGamesTarget.generale +
          totalGamesTarget.corsa +
          totalGamesTarget.amazons +
          totalGamesTarget.domineering +
          totalGamesTarget.abalone +
          totalGamesTarget.hex +
          totalGamesTarget.chain_triangle +
          totalGamesTarget.pente +
          totalGamesTarget.shobu +
          totalGamesTarget.yinsh +
          totalGamesTarget.onitama +
          totalGamesTarget.orbito +
          totalGamesTarget.baduk +
          totalGamesTarget.stratego +
          totalGamesTarget.quarto +
          totalGamesTarget.pylos;
        const totalGamesOverall = Math.max(summedGames, existingLb?.totalGamesOverall || 0);

        const finalChainTriangleScore = totalGamesTarget.chain_triangle > 0 ? info.totalChainTriangleScore : 0;
        const finalTotalScoreOverall = Math.max(
          0,
          finalScore +
            info.totalFugaScore +
            info.totalAmazonsScore +
            info.totalDomineeringScore +
            info.totalAbaloneScore +
            info.totalHexScore +
            info.totalOrbitoScore +
            info.totalPenteScore +
            finalChainTriangleScore +
            info.totalShobuScore +
            info.totalYinshScore +
            info.totalOnitamaScore +
            info.totalBadukScore +
            info.totalStrategoScore +
            info.totalQuartoScore +
            info.totalPylosScore -
            ptsSpent
        );

        await setDoc(doc(db, 'leaderboard', targetSlug), {
          userName: displayName,
          totalScore: finalScore,
          totalFugaScore: info.totalFugaScore,
          totalAmazonsScore: info.totalAmazonsScore,
          totalDomineeringScore: info.totalDomineeringScore,
          totalAbaloneScore: info.totalAbaloneScore,
          totalHexScore: info.totalHexScore,
          totalChainTriangleScore: finalChainTriangleScore,
          totalOrbitoScore: info.totalOrbitoScore,
          totalPenteScore: info.totalPenteScore,
          totalShobuScore: info.totalShobuScore,
          totalYinshScore: info.totalYinshScore,
          totalOnitamaScore: info.totalOnitamaScore,
          totalBadukScore: info.totalBadukScore,
          totalStrategoScore: info.totalStrategoScore,
          totalQuartoScore: info.totalQuartoScore,
          totalPylosScore: info.totalPylosScore,
          totalScoreOverall: finalTotalScoreOverall,
          totalGamesOverall: totalGamesOverall,
          totalGamesTarget: totalGamesTarget,
          lastActive: info.lastActive ? new Date(info.lastActive).toISOString() : new Date().toISOString()
        }, { merge: true });
        syncedCount++;
      });
      
      await Promise.all(syncPromises);
      const cleanupParts: string[] = [];
      if (removedHardBadgeDevicesCount > 0) {
        cleanupParts.push(`rimossi ${removedHardBadgeDevicesCount} vecchi badge Difficile (-${DEPRECATED_HARD_BADGE_POINTS} pts)`);
      }
      if (cleanedChainTriangleDevicesCount > 0) {
        cleanupParts.push(`corretti ${cleanedChainTriangleDevicesCount} punteggi errati Chain Triangle (-50 pts / 0 p.)`);
      }
      setSyncFeedback(
        cleanupParts.length > 0
          ? `✅ ${syncedCount} profili aggiornati (${cleanupParts.join(', ')}).`
          : `✅ ${syncedCount} profili aggiornati nella leaderboard.`
      );
      console.log(`Sincronizzazione completata! ${syncedCount} profili aggiornati, ${removedHardBadgeDevicesCount} vecchi badge Difficile rimossi, ${cleanedChainTriangleDevicesCount} punteggi Chain Triangle corretti.`);
    } catch (e) {
      console.error("Error syncing leaderboard:", e);
      setSyncFeedback("❌ Errore durante la sincronizzazione.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[3000] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md sm:max-w-lg bg-slate-900 rounded-[2.5rem] p-5 sm:p-6 flex flex-col animate-in zoom-in-95 duration-300 shadow-2xl border border-emerald-500/30">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h2 className="text-2xl font-black italic text-emerald-400 uppercase tracking-tight">Admin Stats</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-slate-800 rounded-full font-black text-white hover:bg-slate-700 transition-colors">✕</button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center py-10">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
            <div className={`p-4 rounded-2xl border transition-colors ${
              requirePointsToUnlock
                ? "bg-amber-950/40 border-amber-500/40"
                : "bg-emerald-950/40 border-emerald-500/40"
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base">{requirePointsToUnlock ? "🔒" : "🔓"}</span>
                    <h3 className="text-sm font-black text-white uppercase tracking-wide">
                      Sblocco Giochi con Punti
                    </h3>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                      requirePointsToUnlock
                        ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                    }`}>
                      {requirePointsToUnlock ? "Attivo (50 PT)" : "Disattivato • Tutti Sbloccati"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {requirePointsToUnlock
                      ? "I giocatori devono accumulare e spendere 50 punti per sbloccare i giochi non ancora sbloccati."
                      : "Tutti i giochi sono sbloccati gratuitamente per tutti i giocatori, senza bisogno di accumulare punti."}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={requirePointsToUnlock}
                  disabled={togglingUnlockRule}
                  onClick={async () => {
                    const nextVal = !requirePointsToUnlock;
                    setTogglingUnlockRule(true);
                    setUnlockRuleFeedback(null);
                    try {
                      await onToggleRequirePointsToUnlock(nextVal);
                      setUnlockRuleFeedback(
                        nextVal
                          ? "Sblocco a punti riattivato per tutti i giocatori."
                          : "Tutti i giochi sono ora sbloccati per tutti i giocatori."
                      );
                    } catch {
                      setUnlockRuleFeedback("Errore durante il salvataggio su Firestore.");
                    } finally {
                      setTogglingUnlockRule(false);
                    }
                  }}
                  className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 transition-colors focus:outline-none disabled:opacity-60 ${
                    requirePointsToUnlock
                      ? "bg-amber-500 border-amber-400"
                      : "bg-emerald-600 border-emerald-400"
                  }`}
                  title={requirePointsToUnlock ? "Disattiva sblocco a punti" : "Riattiva sblocco a punti"}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform ${
                      requirePointsToUnlock ? "translate-x-7" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
              {unlockRuleFeedback && (
                <p className="text-[11px] font-bold text-slate-200 mt-2 bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-white/10">
                  {unlockRuleFeedback}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Utenti Totali" value={stats.totalUsers} icon="👥" />
              <StatCard label="Attivi Oggi" value={stats.activeToday} icon="🟢" />
              <StatCard label="Partite Oggi" value={stats.gamesPlayedToday} icon="🎮" />
              <StatCard label="Partite Totali" value={stats.totalGamesPlayed} icon="⚔️" />
              <StatCard
                label="Partite Online (Tot)"
                value={stats.totalOnlineMatches}
                subValue={`(${stats.totalSimulatedOnlineMatches} finti)`}
                icon="🌐"
                className="bg-cyan-900/40 border-cyan-500/30"
                valueColor="text-cyan-400"
              />
              <StatCard
                label="Utente più attivo oggi"
                value={stats.mostActiveUserToday}
                icon="👑"
                className="col-span-2"
                onClick={() => {
                  setActiveUsersTab('today');
                  setIsActiveUsersModalOpen(true);
                }}
                actionHint="Classifica ▸"
              />
            </div>

            <div className="bg-slate-800/50 rounded-2xl border border-white/5 p-3 mt-4">
              <div className="flex items-center justify-between mb-2 px-1">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dettaglio Partite</h3>
                <div className="flex items-center space-x-2 text-[9px] font-bold">
                  <span className="text-blue-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block"></span> AI
                  </span>
                  <span className="text-slate-500">/</span>
                  <span className="text-cyan-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block"></span> Multiplayer
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <MiniStat label="Dominio" aiValue={stats.totalDominioGames} multiValue={stats.multiplayerDominioGames} />
                <MiniStat label="Corsa" aiValue={stats.totalCorsaGames} multiValue={stats.multiplayerCorsaGames} />
                <MiniStat label="Amazons" aiValue={stats.totalAmazonsGames} multiValue={stats.multiplayerAmazonsGames} />
                <MiniStat label="Domineering" aiValue={stats.totalDomineeringGames} multiValue={stats.multiplayerDomineeringGames} />
                <MiniStat label="Abalone" aiValue={stats.totalAbaloneGames} multiValue={stats.multiplayerAbaloneGames} />
                <MiniStat label="Hex" aiValue={stats.totalHexGames} multiValue={stats.multiplayerHexGames} />
                <MiniStat label="Orbito" aiValue={stats.totalOrbitoGames} multiValue={stats.multiplayerOrbitoGames} />
                <MiniStat label="Pente" aiValue={stats.totalPenteGames} multiValue={stats.multiplayerPenteGames} />
                <MiniStat label="Triangoli" aiValue={stats.totalChainTriangleGames} multiValue={stats.multiplayerChainTriangleGames} />
                <MiniStat label="Shobu" aiValue={stats.totalShobuGames} multiValue={stats.multiplayerShobuGames} />
                <MiniStat label="Yinsh" aiValue={stats.totalYinshGames} multiValue={stats.multiplayerYinshGames} />
                <MiniStat label="Onitama" aiValue={stats.totalOnitamaGames} multiValue={stats.multiplayerOnitamaGames} />
                <MiniStat label="Baduk" aiValue={stats.totalBadukGames} multiValue={stats.multiplayerBadukGames} />
                <MiniStat label="Quarto" aiValue={stats.totalQuartoGames} multiValue={stats.multiplayerQuartoGames} />
                <MiniStat label="Pylos" aiValue={stats.totalPylosGames} multiValue={stats.multiplayerPylosGames} />
                <MiniStat label="Stratego" aiValue={stats.totalStrategoGames} multiValue={stats.multiplayerStrategoGames} />
              </div>
            </div>

            <StatRow label="Badge totali vinti" value={stats.totalBadges} />
            <StatRow label="Giochi sbloccati totali (con punti)" value={stats.totalUnlockedGames} />
            <StatRow label="Giochi sbloccati via password" value={stats.totalFreeUnlockedGames} />
            
            {dailyChartData.length > 0 && (
              <div className="mt-6 p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                <h3 className="text-sm font-bold text-slate-300 mb-4 text-center">Andamento (Ultimi 30 giorni)</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(val) => val.substring(5)} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="gamesPlayed" name="Partite" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="activePlayers" name="Giocatori" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            
            {stats.testers && (
              <div className="bg-slate-800/50 rounded-2xl border border-white/5 p-4 mt-4">
                <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center justify-between">
                  <span>Candidati Tester App</span>
                  <span className="bg-emerald-500 text-slate-900 px-2 py-0.5 rounded-full text-xs">{stats.testers.length}</span>
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                  {stats.testers.length === 0 && <div className="text-xs text-slate-500 italic">Nessun tester registrato.</div>}
                  {stats.testers.map((t, i) => (
                    <div key={i} className="flex flex-col bg-slate-900/50 p-2 rounded-lg border border-white/5">
                      <span className="font-bold text-blue-400 text-sm break-all">{t.userName} {t.email && <span className="text-xs text-slate-400 font-normal ml-1">({t.email})</span>} {t.isTester && <span className="ml-2 bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider">Tester</span>}</span>
                      <div className="flex justify-between mt-1">
                         <span className="text-xs text-slate-400">{t.location || "No location"}</span>
                         <span className="text-[10px] text-slate-500">{t.lastActive.split("T")[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.comments && (
              <div className="bg-slate-800/50 rounded-2xl border border-white/5 p-4 mt-4">
                <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center justify-between">
                  <span>Commenti</span>
                  <span className="bg-blue-500 text-white px-2 py-0.5 rounded-full text-xs">{stats.comments.length}</span>
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                  {stats.comments.length === 0 && <div className="text-xs text-slate-500 italic">Nessun commento ricevuto.</div>}
                  {stats.comments.map((c, i) => (
                    <div key={i} className="flex flex-col bg-slate-900/50 p-3 rounded-lg border border-white/5">
                      <span className="font-bold text-emerald-400 text-xs mb-1">{c.userName}</span>
                      <span className="text-sm text-slate-300 italic">"{c.comment}"</span>
                      <span className="text-[10px] text-slate-500 mt-2 text-right">{c.lastActive.split("T")[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-4 mt-4 border-t border-white/10">
              <button 
                onClick={handleSyncLeaderboard}
                disabled={syncing}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {syncing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sincronizzazione in corso...
                  </>
                ) : (
                  <>
                    🔄 Sincronizza Leaderboard Storica
                  </>
                )}
              </button>
              <p className="text-xs text-slate-400 text-center mt-2">
                Rimuove eventuali vecchi badge Difficile (-30 pts) e riallinea tutti i punteggi in leaderboard.
              </p>
              {syncFeedback && (
                <p className="text-xs font-bold text-emerald-300 text-center mt-2 bg-emerald-950/50 border border-emerald-500/30 rounded-lg py-1.5 px-2.5">
                  {syncFeedback}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {isActiveUsersModalOpen && (() => {
        const list = activeUsersTab === 'today' ? stats.activeUsersTodayRanking : stats.mostActiveUsersAllTime;
        const formatLastActive = (iso: string) => {
          if (!iso || iso === '1970-01-01') return '—';
          const d = new Date(iso);
          if (Number.isNaN(d.getTime())) return '—';
          if (activeUsersTab === 'today') {
            return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
          }
          return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' });
        };

        return (
          <div
            className="fixed inset-0 z-[3100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsActiveUsersModalOpen(false)}
          >
            <div
              className="w-full max-w-md bg-slate-900 rounded-[2rem] p-5 flex flex-col animate-in zoom-in-95 duration-200 shadow-2xl border border-emerald-500/40 max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">👑</span>
                  <h3 className="text-lg font-black italic text-emerald-400 uppercase tracking-tight truncate pr-1.5">
                    Utenti Più Attivi
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsActiveUsersModalOpen(false)}
                  className="w-8 h-8 shrink-0 bg-slate-800 rounded-full font-black text-white hover:bg-slate-700 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2 p-1 bg-slate-800/80 rounded-xl border border-white/5 mb-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveUsersTab('today')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-colors ${
                    activeUsersTab === 'today'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Oggi ({stats.activeUsersTodayRanking.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveUsersTab('all')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-colors ${
                    activeUsersTab === 'all'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Totale ({stats.mostActiveUsersAllTime.length})
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-2">
                {list.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400 italic">
                    Nessun utente attivo registrato.
                  </div>
                ) : (
                  list.map((u, idx) => {
                    const rankBadge = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                    const primaryCount = activeUsersTab === 'today' ? u.gamesPlayedToday : u.totalGames;
                    return (
                      <div
                        key={`${u.userName}-${idx}`}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border ${
                          idx === 0
                            ? 'bg-emerald-950/40 border-emerald-400/40'
                            : idx === 1
                              ? 'bg-slate-800/80 border-slate-600/50'
                              : idx === 2
                                ? 'bg-amber-950/25 border-amber-500/30'
                                : 'bg-slate-800/50 border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 text-center font-black text-sm text-slate-300 shrink-0 tabular-nums">
                            {rankBadge}
                          </span>
                          <div className="min-w-0">
                            <div className="font-black text-sm text-white truncate">
                              {u.userName}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {u.location ? `${u.location} · ` : ''}
                              {activeUsersTab === 'today'
                                ? `Ultimo accesso ${formatLastActive(u.lastActive)}`
                                : `Ultima attività ${formatLastActive(u.lastActive)}`}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 tabular-nums">
                          <span className="font-black text-base text-emerald-400 leading-tight">
                            {primaryCount}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {activeUsersTab === 'today'
                              ? primaryCount === 1
                                ? 'partita oggi'
                                : 'partite oggi'
                              : primaryCount === 1
                                ? 'partita tot'
                                : 'partite tot'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

const StatCard = ({
  label,
  value,
  subValue,
  icon,
  className = "",
  valueColor = "text-emerald-400",
  onClick,
  actionHint,
}: {
  label: string;
  value: string | number;
  subValue?: React.ReactNode;
  icon: string;
  className?: string;
  valueColor?: string;
  onClick?: () => void;
  actionHint?: string;
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`p-4 bg-slate-800/50 rounded-2xl border border-white/5 flex flex-col justify-between text-left ${
        onClick
          ? 'cursor-pointer hover:bg-slate-800/80 hover:border-emerald-400/40 active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'
          : ''
      } ${className}`}
    >
      <div className="flex justify-between items-start mb-1 w-full">
        <span className="text-sm">{icon}</span>
        <div className="flex items-baseline gap-1.5 flex-wrap justify-end">
          <span className={"font-black text-xl " + valueColor}>{value}</span>
          {subValue && (
            <span
              className="text-[11px] sm:text-xs font-bold text-amber-300 bg-amber-400/10 px-1.5 py-0.5 rounded-lg border border-amber-400/20 whitespace-nowrap"
              title="Di cui partite contro finti giocatori (AI)"
            >
              {subValue}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="font-bold text-slate-400 text-[9px] uppercase tracking-wider">{label}</span>
        {actionHint && (
          <span className="font-bold text-emerald-400/90 text-[10px] tracking-wide whitespace-nowrap">
            {actionHint}
          </span>
        )}
      </div>
    </Tag>
  );
};

const MiniStat = ({ label, aiValue, multiValue }: { label: string, aiValue: number, multiValue?: number }) => (
  <div className="flex justify-between items-center bg-slate-800/80 px-2.5 sm:px-3 py-2 rounded-xl border border-white/5 min-w-0 h-10">
    <span
      className={`font-bold text-slate-400 uppercase tracking-tight truncate mr-1.5 whitespace-nowrap ${
        label.length > 9 ? "text-[8.5px] sm:text-[9.5px]" : "text-[9px] sm:text-[10px]"
      }`}
      title={label}
    >
      {label}
    </span>
    <div className="flex items-center space-x-1 font-black text-xs sm:text-sm shrink-0 ml-auto">
      <span className="text-blue-400" title="Partite contro AI">{aiValue}</span>
      {multiValue !== undefined && (
        <>
          <span className="text-slate-500 font-bold">/</span>
          <span className="text-cyan-400" title="Partite Multiplayer">{multiValue}</span>
        </>
      )}
    </div>
  </div>
);

const StatRow = ({ label, value }: { label: string, value: number | string }) => (
  <div className="flex justify-between items-center p-4 bg-slate-800/50 rounded-2xl border border-white/5">
    <span className="font-bold text-slate-300 text-sm">{label}</span>
    <span className="font-black text-xl text-emerald-400">{value}</span>
  </div>
);
