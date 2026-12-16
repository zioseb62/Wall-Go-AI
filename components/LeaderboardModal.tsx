import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, getDocs, where, getCountFromServer, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { translations } from '../utils/translations';
import { Language, PlayerStats } from '../types';
import { isSimulatedPlayerExpired } from '../utils/simulatedLeaderboard';
import { sanitizeChainTriangleScore, countChainTriangleGamesFromRecord } from '../utils/storage';

interface LeaderboardEntry {
  id: string;
  userName: string;
  totalScore: number;
}

interface LeaderboardModalProps {
  onClose?: () => void;
  language: Language;
  currentUserName: string;
  userLocation?: string;
  currentScore: number;
  deviceId: string;
  stats?: PlayerStats;
  onBadgeClick?: (badge: any) => void;
  isAdmin?: boolean;
  isInline?: boolean;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose, language, currentUserName, userLocation, currentScore, deviceId, stats, onBadgeClick, isAdmin = false, isInline = false }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [myAggregatedScore, setMyAggregatedScore] = useState<number>(currentScore);
  const [myTotalGamesLabel, setMyTotalGamesLabel] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'stats' | 'badges'>('leaderboard');
  const [leaderboardMode, setLeaderboardMode] = useState<'dominio' | 'corsa' | 'amazons' | 'domineering' | 'abalone' | 'orbito' | 'hex' | 'pente' | 'chain_triangle' | 'shobu' | 'yinsh' | 'onitama' | 'baduk' | 'stratego' | 'quarto' | 'pylos' | 'thera' | 'encircle' | 'generale'>('generale');
  const statsRef = useRef<PlayerStats | undefined>(stats);
  statsRef.current = stats;
  const t = translations[language];

  useEffect(() => {
    setCurrentPage(0);
  }, [leaderboardMode]);

  useEffect(() => {
    let cancelled = false;

    const isTransientFirestoreError = (err: any): boolean => {
      const code = String(err?.code || '').toLowerCase();
      const msg = String(err?.message || '').toLowerCase();
      return (
        code === 'unavailable' ||
        code === 'deadline-exceeded' ||
        code === 'aborted' ||
        msg.includes('connection failed') ||
        msg.includes('offline') ||
        msg.includes('network') ||
        msg.includes('timeout')
      );
    };

    const runWithRetry = async <T,>(fn: () => Promise<T>, maxRetries: number = 2): Promise<T> => {
      let lastErr: any;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          return await fn();
        } catch (err) {
          lastErr = err;
          if (cancelled || attempt >= maxRetries || !isTransientFirestoreError(err)) {
            throw err;
          }
          await new Promise((res) => setTimeout(res, 600 * (attempt + 1)));
        }
      }
      throw lastErr;
    };

    const fetchLeaderboard = async () => {
      if (!db) {
        setConnectionError(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setConnectionError(false);
      try {
        const currentStats = statsRef.current;
        const scoreField = leaderboardMode === 'encircle' ? 'totalEncircleScore' : (leaderboardMode === 'thera' ? 'totalTheraScore' : (leaderboardMode === 'pylos' ? 'totalPylosScore' : (leaderboardMode === 'quarto' ? 'totalQuartoScore' : (leaderboardMode === 'stratego' ? 'totalStrategoScore' : (leaderboardMode === 'baduk' ? 'totalBadukScore' : (leaderboardMode === 'pente' ? 'totalPenteScore' : (leaderboardMode === 'chain_triangle' ? 'totalChainTriangleScore' : (leaderboardMode === 'shobu' ? 'totalShobuScore' : (leaderboardMode === 'yinsh' ? 'totalYinshScore' : (leaderboardMode === 'onitama' ? 'totalOnitamaScore' : (leaderboardMode === 'orbito' ? 'totalOrbitoScore' : (leaderboardMode === 'corsa' ? 'totalFugaScore' : (leaderboardMode === 'amazons' ? 'totalAmazonsScore' : (leaderboardMode === 'domineering' ? 'totalDomineeringScore' : (leaderboardMode === 'abalone' ? 'totalAbaloneScore' : (leaderboardMode === 'hex' ? 'totalHexScore' : (leaderboardMode === 'generale' ? 'totalScoreOverall' : 'totalScore')))))))))))))))));
        const q = query(collection(db, 'leaderboard'), orderBy(scoreField, 'desc'), limit(200));
        const snapshot = await runWithRetry(() => getDocs(q));
        if (cancelled) return;

        const data: LeaderboardEntry[] = [];
        const nowTime = Date.now();
        const expiredDeletions: Promise<any>[] = [];

        snapshot.forEach(docSnap => {
          const docData = { ...docSnap.data() };
          if (isSimulatedPlayerExpired(docData, docSnap.id, nowTime)) {
            expiredDeletions.push(deleteDoc(doc(db, 'leaderboard', docSnap.id)).catch(() => {}));
            return;
          }
          if (docSnap.id.startsWith('zioseb') && typeof docData.totalScore === 'number' && docData.totalScore > 2400) {
            const cleanBase = Number((docData.totalScore - 1180.8211157937977).toFixed(6));
            if (typeof docData.totalScoreOverall === 'number') {
              docData.totalScoreOverall = Math.max(0, docData.totalScoreOverall - (docData.totalScore - cleanBase));
            }
            docData.totalScore = cleanBase;
          }
          if (typeof docData.totalChainTriangleScore === 'number' && docData.totalChainTriangleScore > 0) {
            const ctGames = Number(docData.totalGamesTarget?.chain_triangle) || 0;
            const cleanCt = sanitizeChainTriangleScore(docData.totalChainTriangleScore, ctGames, docData);
            if (cleanCt !== docData.totalChainTriangleScore) {
              const delta = docData.totalChainTriangleScore - cleanCt;
              docData.totalChainTriangleScore = cleanCt;
              if (typeof docData.totalScoreOverall === 'number') {
                docData.totalScoreOverall = Math.max(0, Number((docData.totalScoreOverall - delta).toFixed(6)));
              }
            }
          }
          data.push({ id: docSnap.id, ...docData } as LeaderboardEntry);
        });

        data.sort((a, b) => (Number((b as any)[scoreField]) || 0) - (Number((a as any)[scoreField]) || 0));

        if (expiredDeletions.length > 0) {
          Promise.all(expiredDeletions).catch(() => {});
        }

        if (cancelled) return;
        setEntries(data);

        if (currentUserName) {
          const slug = userLocation 
            ? `${currentUserName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${userLocation.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
            : currentUserName.toLowerCase().replace(/[^a-z0-9]/g, '_');
          let actualScore = 0;
          const cleanLocalChainTriangle = sanitizeChainTriangleScore(
            (currentStats as any)?.totalChainTriangleScore,
            countChainTriangleGamesFromRecord(currentStats),
            currentStats
          );
          if (leaderboardMode === 'corsa') {
             actualScore = currentStats?.totalFugaScore ?? 0;
          } else if (leaderboardMode === 'amazons') {
             actualScore = currentStats?.totalAmazonsScore ?? 0;
          } else if (leaderboardMode === 'domineering') {
             actualScore = currentStats?.totalDomineeringScore ?? 0;
          } else if (leaderboardMode === 'abalone') {
             actualScore = currentStats?.totalAbaloneScore ?? 0;
          } else if (leaderboardMode === 'orbito') {
             actualScore = (currentStats as any)?.totalOrbitoScore ?? 0;
          } else if (leaderboardMode === 'hex') {
             actualScore = (currentStats as any)?.totalHexScore ?? 0;
          } else if (leaderboardMode === 'dominio') {
             actualScore = currentStats?.totalScore ?? currentScore;
          } else if (leaderboardMode === 'pente') {
             actualScore = (currentStats as any)?.totalPenteScore ?? 0;
          } else if (leaderboardMode === 'chain_triangle') {
             actualScore = cleanLocalChainTriangle;
          } else if (leaderboardMode === 'shobu') {
             actualScore = (currentStats as any)?.totalShobuScore ?? 0;
          } else if (leaderboardMode === 'yinsh') {
             actualScore = (currentStats as any)?.totalYinshScore ?? 0;
          } else if (leaderboardMode === 'onitama') {
             actualScore = (currentStats as any)?.totalOnitamaScore ?? 0;
          } else if (leaderboardMode === 'baduk') {
             actualScore = (currentStats as any)?.totalBadukScore ?? 0;
          } else if (leaderboardMode === 'stratego') {
             actualScore = (currentStats as any)?.totalStrategoScore ?? 0;
          } else if (leaderboardMode === 'quarto') {
             actualScore = (currentStats as any)?.totalQuartoScore ?? 0;
          } else if (leaderboardMode === 'pylos') {
             actualScore = (currentStats as any)?.totalPylosScore ?? 0;
          } else if (leaderboardMode === 'thera') {
             actualScore = (currentStats as any)?.totalTheraScore ?? 0;
          } else if (leaderboardMode === 'encircle') {
             actualScore = (currentStats as any)?.totalEncircleScore ?? 0;
          } else {
             actualScore = (currentStats?.totalScore || 0) + (currentStats?.totalFugaScore || 0) + (currentStats?.totalAmazonsScore || 0) + (currentStats?.totalDomineeringScore || 0) + ((currentStats as any)?.totalAbaloneScore || 0) + ((currentStats as any)?.totalHexScore || 0) + ((currentStats as any)?.totalOrbitoScore || 0) + ((currentStats as any)?.totalPenteScore || 0) + cleanLocalChainTriangle + ((currentStats as any)?.totalShobuScore || 0) + ((currentStats as any)?.totalYinshScore || 0) + ((currentStats as any)?.totalOnitamaScore || 0) + ((currentStats as any)?.totalBadukScore || 0) + ((currentStats as any)?.totalStrategoScore || 0) + ((currentStats as any)?.totalQuartoScore || 0) + ((currentStats as any)?.totalPylosScore || 0) + ((currentStats as any)?.totalTheraScore || 0) + ((currentStats as any)?.totalEncircleScore || 0);
          }

          let matchedEntryIdx = slug ? data.findIndex((e) => e.id === slug) : -1;
          if (matchedEntryIdx >= 0) {
            const matched = data[matchedEntryIdx] as any;
            const dbScore = matched[scoreField];
            if (dbScore !== undefined && dbScore !== null) {
              actualScore = dbScore;
            }
            if (leaderboardMode === 'generale') {
              setMyTotalGamesLabel(matched.totalGamesOverall || 0);
            } else if (leaderboardMode === 'dominio') {
              setMyTotalGamesLabel(matched.totalGamesTarget?.generale || 0);
            } else {
              setMyTotalGamesLabel(matched.totalGamesTarget?.[leaderboardMode] || 0);
            }
          } else if (slug) {
            let myDoc: any = null;
            try {
              myDoc = await runWithRetry(() => getDoc(doc(db, 'leaderboard', slug)), 1);
            } catch {
              myDoc = null;
            }
            if (cancelled) return;

            if (myDoc && myDoc.exists()) {
              const docData = { ...myDoc.data() };
              if (slug.startsWith('zioseb') && typeof docData.totalScore === 'number' && docData.totalScore > 2400) {
                const cleanBase = Number((docData.totalScore - 1180.8211157937977).toFixed(6));
                if (typeof docData.totalScoreOverall === 'number') {
                  docData.totalScoreOverall = Math.max(0, docData.totalScoreOverall - (docData.totalScore - cleanBase));
                }
                docData.totalScore = cleanBase;
              }
              if (typeof docData.totalChainTriangleScore === 'number' && docData.totalChainTriangleScore > 0) {
                const ctGames = Number(docData.totalGamesTarget?.chain_triangle) || 0;
                const cleanCt = sanitizeChainTriangleScore(docData.totalChainTriangleScore, ctGames, docData);
                if (cleanCt !== docData.totalChainTriangleScore) {
                  const delta = docData.totalChainTriangleScore - cleanCt;
                  docData.totalChainTriangleScore = cleanCt;
                  if (typeof docData.totalScoreOverall === 'number') {
                    docData.totalScoreOverall = Math.max(0, Number((docData.totalScoreOverall - delta).toFixed(6)));
                  }
                }
              }
              const dbScore = docData[scoreField];
              if (dbScore !== undefined && dbScore !== null) {
                 actualScore = dbScore;
              }
              if (leaderboardMode === 'generale') {
                 setMyTotalGamesLabel(docData.totalGamesOverall || 0);
              } else if (leaderboardMode === 'dominio') {
                 setMyTotalGamesLabel(docData.totalGamesTarget?.generale || 0);
              } else {
                 setMyTotalGamesLabel(docData.totalGamesTarget?.[leaderboardMode] || 0);
              }
            } else {
              const calcGamesObj = (obj: any) => {
                if (!obj) return 0;
                let sum = 0;
                Object.values(obj).forEach((v: any) => {
                  if (typeof v === 'object' && v !== null) sum += (v.wins || 0) + (v.losses || 0);
                  else if (typeof v === 'number') sum += v;
                });
                return sum;
              };
              const baseG = calcGamesObj(currentStats?.[2]) + calcGamesObj(currentStats?.[3]) + calcGamesObj(currentStats?.[4]) + calcGamesObj(currentStats?.stats);
              const corsaG = calcGamesObj(currentStats?.corsaStats);
              const amazonsG = calcGamesObj(currentStats?.amazonsStats);
              const domineeringG = calcGamesObj(currentStats?.domineeringStats);
              const abaloneG = calcGamesObj(currentStats?.abaloneStats);
              const hexG = calcGamesObj(currentStats?.hexStats);
              const chainG = calcGamesObj(currentStats?.chainTriangleStats);
              const penteG = calcGamesObj(currentStats?.penteStats);
              const shobuG = calcGamesObj(currentStats?.shobuStats);
              const yinshG = calcGamesObj(currentStats?.yinshStats);
              const onitamaG = calcGamesObj(currentStats?.onitamaStats);
              const orbitoG = calcGamesObj(currentStats?.orbitoStats);
              const badukG = calcGamesObj(currentStats?.badukStats);
              const strategoG = calcGamesObj(currentStats?.strategoStats);
              const quartoG = calcGamesObj((currentStats as any)?.quartoStats);
              const pylosG = calcGamesObj((currentStats as any)?.pylosStats);
              const theraG = calcGamesObj((currentStats as any)?.theraStats);
              const encircleG = calcGamesObj((currentStats as any)?.encircleStats);

              if (leaderboardMode === 'generale') {
                setMyTotalGamesLabel(baseG + corsaG + amazonsG + domineeringG + abaloneG + hexG + chainG + penteG + shobuG + yinshG + onitamaG + orbitoG + badukG + strategoG + quartoG + pylosG + theraG + encircleG);
              } else if (leaderboardMode === 'dominio') {
                setMyTotalGamesLabel(baseG);
              } else {
                const mapMode: Record<string, number> = {
                  corsa: corsaG, amazons: amazonsG, domineering: domineeringG, abalone: abaloneG,
                  hex: hexG, chain_triangle: chainG, pente: penteG, shobu: shobuG,
                  yinsh: yinshG, onitama: onitamaG, orbito: orbitoG, baduk: badukG,
                  stratego: strategoG, quarto: quartoG, pylos: pylosG, thera: theraG, encircle: encircleG
                };
                setMyTotalGamesLabel(mapMode[leaderboardMode] || 0);
              }
            }
          }
          if (cancelled) return;
          setMyAggregatedScore(actualScore);

          if (matchedEntryIdx >= 0) {
            setMyRank(matchedEntryIdx + 1);
          } else {
            // Compute rank locally if within fetched slice; only query aggregation count if needed, safely catching transient failures
            const higherInFetched = data.filter((e) => (Number((e as any)[scoreField]) || 0) > actualScore).length;
            if (data.length < 200) {
              setMyRank(higherInFetched + 1);
            } else {
              try {
                const rankQuery = query(collection(db, 'leaderboard'), where(scoreField, '>', actualScore));
                const rankSnapshot = await runWithRetry(() => getCountFromServer(rankQuery), 1);
                if (!cancelled) {
                  setMyRank(rankSnapshot.data().count + 1);
                }
              } catch {
                if (!cancelled) {
                  setMyRank(higherInFetched + 1);
                }
              }
            }
          }
        }
      } catch (e: any) {
        if (!cancelled) {
          if (isTransientFirestoreError(e)) {
            console.warn("Leaderboard temporarily unreachable:", e?.message || e);
          } else {
            console.error("Error fetching leaderboard:", e);
          }
          setConnectionError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (activeTab === 'leaderboard') {
        fetchLeaderboard();
    }

    return () => {
      cancelled = true;
    };
  }, [currentScore, currentUserName, userLocation, activeTab, leaderboardMode, retryToken]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
  const safePage = Math.min(currentPage, totalPages - 1);
  const startIndex = safePage * pageSize;
  const endIndex = Math.min(entries.length, startIndex + pageSize);
  const displayedEntries = entries.slice(startIndex, endIndex);

  const panelContent = (
    <div className={isInline ? "w-full h-full flex flex-col min-h-0 overflow-hidden" : "w-full max-w-md bg-slate-900 rounded-[2.5rem] p-6 flex flex-col max-h-[90vh] animate-in slide-in-from-bottom duration-300 shadow-2xl border border-white/10"}>
      <div className="flex justify-between items-center mb-3 lg:mb-4 shrink-0 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl lg:text-2xl shrink-0">{activeTab === 'leaderboard' ? '🏆' : activeTab === 'stats' ? '📊' : '🎖️'}</span>
          <h2 className="text-sm md:text-base lg:text-xl font-black italic text-blue-400 uppercase tracking-tight truncate">
            {language === 'it' ? 'CLASSIFICHE' : 'RANK & STATS'}
          </h2>
        </div>
        {!isInline && onClose && (
          <button onClick={onClose} className="w-8 h-8 bg-slate-800 rounded-full font-black text-white hover:bg-slate-700 transition-colors">✕</button>
        )}
      </div>

      <div className="flex gap-1.5 mb-2.5 lg:mb-3 text-[10px] uppercase tracking-wider lg:text-xs lg:tracking-normal w-full overflow-x-auto shrink-0 custom-scrollbar">
          <button 
              onClick={() => {
                setActiveTab('leaderboard');
                setCurrentPage(0);
              }} 
              className={`flex-1 min-w-0 px-1 py-1.5 lg:py-2 rounded-xl font-bold transition-all ${activeTab === 'leaderboard' ? 'bg-amber-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
              TOP 10
          </button>
          <button 
              onClick={() => setActiveTab('stats')} 
              className={`flex-1 min-w-0 px-1 py-1.5 lg:py-2 rounded-xl font-bold transition-all ${activeTab === 'stats' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
              STATS
          </button>
          <button 
              onClick={() => setActiveTab('badges')} 
              className={`flex-1 min-w-0 px-1 py-1.5 lg:py-2 rounded-xl font-bold transition-all ${activeTab === 'badges' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
              BADGES
          </button>
      </div>

      {activeTab === 'leaderboard' && (
          <>
            <div className="flex justify-center mb-3 px-1 tracking-widest cursor-pointer shrink-0">
              <select
                value={leaderboardMode}
                onChange={(e) => {
                  setLeaderboardMode(e.target.value as any);
                  setCurrentPage(0);
                }}
                className="bg-slate-800 text-white font-black text-[11px] uppercase rounded-xl px-3 py-2 outline-none border border-white/10 cursor-pointer w-full text-center"
              >
                <option value="generale">🏆 {language === 'it' ? 'Generale' : 'Overall'}</option>
                <option value="dominio">🌐 Wall Go AI</option>
                <option value="corsa">🏁 Quoridor</option>
                <option value="amazons">🏹 Amazons</option>
                <option value="domineering">⚔️ Domineering</option>
                <option value="abalone">🎱 Abalone</option>
                <option value="hex">⬡ Hex</option>
                <option value="orbito">🪐 Orbito</option>
                <option value="pente">⭐ Pente</option>
                <option value="chain_triangle">🔺 Chain Triangle</option>
                <option value="shobu">🪨 Shobu</option>
                <option value="yinsh">💍 Yinsh</option>
                <option value="onitama">🏯 Onitama</option>
                <option value="baduk">⚫ Baduk / Go</option>
                <option value="quarto">🧩 Quarto</option>
                <option value="thera">🏛️ Thera Towers</option>
                <option value="encircle">⬡ Encircle</option>
                <option value="pylos">🔺 Pylos</option>
                <option value="stratego">🚩 Stratego</option>
              </select>
            </div>
                {loading ? (
                <div className="flex-1 flex items-center justify-center py-10">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                ) : (
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {displayedEntries.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 font-bold flex flex-col items-center gap-3">
                      <span>
                        {connectionError
                          ? (language === 'it' ? 'Connessione alla classifica non disponibile' : 'Leaderboard connection unavailable')
                          : (language === 'it' ? 'Nessun dato disponibile' : 'No data available')}
                      </span>
                      {connectionError && (
                        <button
                          type="button"
                          onClick={() => setRetryToken((n) => n + 1)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wide transition-colors"
                        >
                          {language === 'it' ? 'Riprova' : 'Retry'}
                        </button>
                      )}
                    </div>
                    ) : (
                    displayedEntries.map((entry, idx) => {
                        const globalRank = startIndex + idx + 1;
                        const listSlug = userLocation
                          ? `${currentUserName ? currentUserName.toLowerCase().replace(/[^a-z0-9]/g, '_') : ''}_${userLocation.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
                          : currentUserName ? currentUserName.toLowerCase().replace(/[^a-z0-9]/g, '_') : '';
                        const isMe = listSlug === entry.id;
                        const scoreFieldItem =
                          leaderboardMode === "encircle"
                            ? "totalEncircleScore"
                            : leaderboardMode === "thera"
                            ? "totalTheraScore"
                            : leaderboardMode === "pylos"
                            ? "totalPylosScore"
                            : leaderboardMode === "quarto"
                            ? "totalQuartoScore"
                            : leaderboardMode === "stratego"
                            ? "totalStrategoScore"
                            : leaderboardMode === "baduk"
                            ? "totalBadukScore"
                            : leaderboardMode === "orbito"
                            ? "totalOrbitoScore"
                            : leaderboardMode === "pente"
                              ? "totalPenteScore"
                              : leaderboardMode === "chain_triangle"
                                ? "totalChainTriangleScore"
                                : leaderboardMode === "shobu"
                                  ? "totalShobuScore"
                                  : leaderboardMode === "yinsh"
                                    ? "totalYinshScore"
                                  : leaderboardMode === "onitama"
                                    ? "totalOnitamaScore"
                                  : leaderboardMode === "corsa"
                                    ? "totalFugaScore"
                                  : leaderboardMode === "amazons"
                                    ? "totalAmazonsScore"
                                    : leaderboardMode === "domineering"
                                      ? "totalDomineeringScore"
                                      : leaderboardMode === "abalone"
                                        ? "totalAbaloneScore"
                                        : leaderboardMode === "hex"
                                          ? "totalHexScore"
                                          : leaderboardMode === "generale"
                                            ? "totalScoreOverall"
                                            : "totalScore";
                        return (
                        <div key={entry.id} className={`flex items-center justify-between p-1 px-2 rounded-lg border ${isMe ? 'bg-blue-600/20 border-blue-500/50' : 'bg-slate-800/50 border-white/5'}`}>
                            <div className="flex items-center gap-1.5 flex-1 min-w-0 mr-2">
                            <div className={`shrink-0 min-w-[22px] h-5 px-1 rounded-full flex items-center justify-center font-black text-[10px] ${globalRank === 1 ? 'bg-yellow-500/20 text-yellow-500' : globalRank === 2 ? 'bg-slate-400/20 text-slate-300' : globalRank === 3 ? 'bg-amber-700/20 text-amber-600' : 'bg-slate-700 text-slate-400'}`}>
                                {globalRank}
                            </div>
                            <span className={`font-bold text-xs truncate ${isMe ? 'text-blue-400' : 'text-white'}`}>{entry.userName || 'Player'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 isolate">
                               <span className="font-black text-xs min-w-[32px] text-right">{Number((((entry as any)[scoreFieldItem]) || 0).toFixed(1))}</span>
                               <span className="text-[9px] font-bold text-slate-500 min-w-[24px] text-right">
                                 {leaderboardMode === 'generale' ? ((entry as any).totalGamesOverall || 0) : leaderboardMode === 'dominio' ? (((entry as any).totalGamesTarget?.generale) || 0) : (((entry as any).totalGamesTarget?.[leaderboardMode]) || 0)} <span className="opacity-70">p.</span>
                               </span>
                            </div>
                        </div>
                        );
                    })
                    )}
                </div>
                )}

                {/* Pagination Controls */}
                {!loading && entries.length > 0 && (
                  <div className="flex items-center justify-between gap-1 px-1.5 lg:px-2 py-1.5 mt-2 mb-1 bg-slate-950/70 rounded-xl border border-white/10 shrink-0 select-none">
                    <button
                      type="button"
                      disabled={safePage === 0}
                      onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                      className={`px-2 lg:px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-all active:scale-95 ${
                        safePage === 0
                          ? 'opacity-30 text-slate-500 cursor-not-allowed bg-slate-800/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 hover:border-white/20'
                      }`}
                      title={language === 'it' ? 'Visualizza i 10 precedenti' : 'View previous 10'}
                    >
                      <span className="text-xs">◀</span>
                      <span className="text-[10px] lg:text-[11px] whitespace-nowrap">
                        <span className="hidden xl:inline">{language === 'it' ? 'Precedenti ' : 'Previous '}</span>10
                      </span>
                    </button>

                    <div className="flex flex-col items-center justify-center leading-tight px-1 min-w-0">
                      <span className="text-[10px] lg:text-[11px] font-black text-amber-400 uppercase tracking-tight whitespace-nowrap">
                        {language === 'it' ? `Pos. ${startIndex + 1}-${endIndex}` : `Rank ${startIndex + 1}-${endIndex}`}
                      </span>
                      <span className="text-[9px] font-semibold text-slate-400 whitespace-nowrap">
                        {language === 'it' ? `su ${entries.length}` : `of ${entries.length}`}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={safePage >= totalPages - 1}
                      onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                      className={`px-2 lg:px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-all active:scale-95 ${
                        safePage >= totalPages - 1
                          ? 'opacity-30 text-slate-500 cursor-not-allowed bg-slate-800/30'
                          : 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_10px_rgba(217,119,6,0.35)]'
                      }`}
                      title={language === 'it' ? 'Visualizza i successivi 10' : 'View next 10'}
                    >
                      <span className="text-[10px] lg:text-[11px] whitespace-nowrap">
                        <span className="hidden xl:inline">{language === 'it' ? 'Successivi ' : 'Next '}</span>10
                      </span>
                      <span className="text-xs">▶</span>
                    </button>
                  </div>
                )}

                {currentUserName && !loading && myRank !== null && (
                <div className="mt-1 pt-1 border-t border-white/10 shrink-0">
                    <div 
                      onClick={() => {
                        const targetPage = Math.floor((myRank - 1) / pageSize);
                        if (targetPage >= 0 && targetPage < totalPages) {
                          setCurrentPage(targetPage);
                        }
                      }}
                      title={language === 'it' ? 'Clicca per raggiungere la tua posizione in classifica' : 'Click to jump to your position'}
                      className="flex items-center justify-between p-1 px-2 rounded-lg bg-slate-800 border border-white/10 hover:border-blue-500/50 cursor-pointer transition-colors"
                    >
                    <div className="flex items-center gap-1.5 flex-1 min-w-0 mr-2">
                        <div className="shrink-0 min-w-[22px] h-5 px-1 rounded-full flex items-center justify-center font-black text-[10px] bg-slate-700 text-slate-400">
                        {myRank}
                        </div>
                        <div className="flex flex-col leading-none min-w-0">
                        <span className="font-bold text-xs text-blue-400 truncate">
                           {userLocation ? `${currentUserName} (${userLocation})` : currentUserName}
                        </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 isolate">
                        <span className="font-black text-xs min-w-[32px] text-right">{Number((myAggregatedScore || 0).toFixed(1))}</span>
                        <span className="text-[9px] font-bold text-slate-500 min-w-[24px] text-right">
                            {myTotalGamesLabel} <span className="opacity-70">p.</span>
                        </span>
                    </div>
                    </div>
                </div>
                )}
            </>
        )}

        {activeTab === 'stats' && stats && (
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                <div className="bg-slate-800 rounded-2xl p-4 border border-white/5 space-y-3">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">{t.aiStarts ? (t as any).matches || 'Matches' : 'Partite'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                        {[2, 3, 4].map(players => (
                            <div key={players} className="bg-slate-900/50 rounded-lg p-1.5 flex flex-col items-center">
                                <span className="text-[9px] font-black text-slate-400 mb-0.5">{players} P</span>
                                <div className="flex gap-2 w-full justify-center">
                                    <span className="text-xs font-black text-emerald-400">{stats[players as 2|3|4].wins} V</span>
                                    <span className="text-xs font-black text-red-400">{stats[players as 2|3|4].losses} P</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-800 rounded-2xl p-3 border border-white/5 space-y-2">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">Scores</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                        {(() => {
                            const BADGE_POINTS: Record<string, number> = {
                              cervellone: 5,
                              dominatore: 10,
                              abalone_hard: 20,
                              hex_hard: 20,
                              orbito_hard: 20,
                              wallgo_v1_master: 20,
                              wallgo_v2_master: 20,
                              fuga_hard: 20,
                              amazons_hard: 20,
                              chain_triangle_medium: 10,
                              chain_triangle_hard: 20,
                              shobu_master: 15,
                              yinsh_master: 20,
                              onitama_hard: 20,
                              baduk_extreme: 30,
                              pente_extreme: 30,
                              domineering_extreme: 30,
                              stratego_master: 30,
                              quarto_hard: 20,
                              pylos_hard: 20,
                              thera_hard: 20,
                              encircle_hard: 20,
                            };
                            let localBadgeSum = 0;
                            stats?.badges?.forEach((b: any) => {
                               const id = typeof b === "string" ? b : b.id;
                               const diff = typeof b === "string" ? "normale" : (b.difficulty || "normale");
                               let pts = BADGE_POINTS[id] || 0;
                               if (diff === "normale") pts = pts / 2;
                               else if (diff === "estrema") pts = pts * 1.5;
                               else if (diff === "maestro") pts = pts * 2;
                               localBadgeSum += pts;
                            });
                            const wallGoBaseScore = Math.max(0, (stats.totalScore || 0) - localBadgeSum);
                            return (
                                <>
                                    <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-cyan-500 uppercase tracking-widest mb-0.5">{language === 'it' ? 'Online' : 'Online'}</span>
                                        <span className="text-sm font-black text-cyan-400">{(stats.totalOnlineMatches || 0)}</span>
                                    </div>
                                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest mb-0.5">{language === 'it' ? 'Badge Pts' : 'Badge Pts'}</span>
                                        <span className="text-sm font-black text-yellow-400">{localBadgeSum.toFixed(1)}</span>
                                    </div>
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">{language === 'it' ? 'Spesi' : 'Spent'}</span>
                                        <span className="text-sm font-black text-emerald-400">{Array.from(new Set(stats.unlockedModes || [])).filter(m => !["dominio", "pente", "amazons", "corsa", "domineering", "abalone", "hex", "orbito", "chain_triangle", "yinsh", "baduk", "onitama", "shobu", "quarto", "pylos", "thera", "encircle", "stratego"].includes(m) && !(stats.freeUnlockedModes && stats.freeUnlockedModes.includes(m))).length * 50}</span>
                                    </div>
                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Wall Go</span>
                                        <span className="text-sm font-black text-blue-400">{wallGoBaseScore.toFixed(1)}</span>
                                    </div>
                                </>
                            );
                        })()}
                        <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest mb-0.5">Quoridor</span>
                            <span className="text-sm font-black text-orange-400">{(stats.totalFugaScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-purple-500 uppercase tracking-widest mb-0.5">Amazons</span>
                            <span className="text-sm font-black text-purple-400">{(stats.totalAmazonsScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-0.5">Domineering</span>
                            <span className="text-sm font-black text-red-400">{(stats.totalDomineeringScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-slate-500/10 border border-slate-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Abalone</span>
                            <span className="text-sm font-black text-slate-400">{((stats as any).totalAbaloneScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-0.5">Hex</span>
                            <span className="text-sm font-black text-indigo-400">{((stats as any).totalHexScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-fuchsia-500 uppercase tracking-widest mb-0.5">Orbito</span>
                            <span className="text-sm font-black text-fuchsia-400">{((stats as any).totalOrbitoScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-teal-500 uppercase tracking-widest mb-0.5">Pente</span>
                            <span className="text-sm font-black text-teal-400">{((stats as any).totalPenteScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest mb-0.5">Triangoli</span>
                            <span className="text-sm font-black text-rose-400">{((stats as any).totalChainTriangleScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-amber-800/10 border border-amber-800/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-amber-700 uppercase tracking-widest mb-0.5">Shobu</span>
                            <span className="text-sm font-black text-amber-600">{((stats as any).totalShobuScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-purple-800/10 border border-purple-800/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-purple-500 uppercase tracking-widest mb-0.5">Yinsh</span>
                            <span className="text-sm font-black text-purple-400">{((stats as any).totalYinshScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-rose-800/10 border border-rose-800/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest mb-0.5">Onitama</span>
                            <span className="text-sm font-black text-rose-400">{((stats as any).totalOnitamaScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-emerald-800/10 border border-emerald-800/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">Baduk</span>
                            <span className="text-sm font-black text-emerald-400">{((stats as any).totalBadukScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-amber-600/10 border border-amber-600/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest mb-0.5">Quarto</span>
                            <span className="text-sm font-black text-amber-400">{((stats as any).totalQuartoScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-sky-600/10 border border-sky-600/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-sky-400 uppercase tracking-widest mb-0.5">Pylos</span>
                            <span className="text-sm font-black text-sky-300">{((stats as any).totalPylosScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest mb-0.5">Thera</span>
                            <span className="text-sm font-black text-cyan-300">{((stats as any).totalTheraScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-lime-500/10 border border-lime-500/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-lime-400 uppercase tracking-widest mb-0.5">Encircle</span>
                            <span className="text-sm font-black text-lime-300">{((stats as any).totalEncircleScore || 0).toFixed(1)}</span>
                        </div>
                        <div className="bg-red-800/10 border border-red-800/20 rounded-lg p-1.5 flex flex-col items-center justify-center">
                            <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-0.5">Stratego</span>
                            <span className="text-sm font-black text-red-400">{((stats as any).totalStrategoScore || 0).toFixed(1)}</span>
                        </div>
                    </div>
                    <div className="pt-2 text-center">
                         <span className="text-[10px] text-slate-400 italic">
                             {language === 'it' 
                               ? "* Il tuo Punteggio Globale (in alto) è la somma dei tuoi Scores " 
                               + "meno 50 punti per ogni gioco sbloccato." 
                               : "* Your Global Score (at the top) is the sum of your Scores "
                               + "minus 50 points for each unlocked game."}
                         </span>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'badges' && stats && (
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="bg-slate-800 rounded-2xl p-4 border border-white/5 flex flex-col items-center">
                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest mb-4">{t.achievements}</span>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-4 w-full justify-items-center">
                    {[
                        { id: 'cervellone', icon: '🧠', name: t.badgeBrainiac, desc: t.badgeBrainiacDesc },
                        { id: 'dominatore', icon: '👑', name: t.badgeDominator, desc: t.badgeDominatorDesc },
                        { id: 'abalone_hard', icon: '🟤', name: (t as any).badgeAbaloneHard, desc: (t as any).badgeAbaloneHardDesc },
                        { id: 'hex_hard', icon: '⬡', name: (t as any).badgeHexHard || "Hex Master", desc: (t as any).badgeHexHardDesc || "Vinci in HEX a livello Difficile" },
                        { id: 'shobu_master', icon: '🪨', name: (t as any).badgeShobuMaster || "Maestro Shobu", desc: (t as any).badgeShobuMasterDesc || "Vinci in Shobu a livello Medio o Difficile" },
                        { id: 'onitama_hard', icon: '🏯', name: (t as any).badgeOnitamaHard || "Maestro Onitama", desc: (t as any).badgeOnitamaHardDesc || "Vinci una partita a livello Difficile o Estrema in modalità Onitama" },
                        { id: 'fuga_hard', icon: '🏃', name: (t as any).badgeFugaHard || "Velocista", desc: (t as any).badgeFugaHardDesc || "Vinci una partita a livello Difficile in modalità FUGA" },
                        { id: 'amazons_hard', icon: '🏹', name: (t as any).badgeAmazonsHard || "Guerriero", desc: (t as any).badgeAmazonsHardDesc || "Vinci una partita a livello Difficile in modalità AMAZONS" },
                        { id: 'orbito_hard', icon: '🌀', name: (t as any).badgeOrbitoHard || "Maestro Orbito", desc: (t as any).badgeOrbitoHardDesc || "Vinci in ORBITO a livello Difficile" },
                        { id: 'chain_triangle_medium', icon: '🔺', name: (t as any).badgeChainTriangleMedium || "Pensatore di Triangoli", desc: (t as any).badgeChainTriangleMediumDesc || "Vinci una partita a livello Medio in CHAIN TRIANGLE" },
                        { id: 'chain_triangle_hard', icon: '🌋', name: (t as any).badgeChainTriangleHard || "Maestro dei Triangoli", desc: (t as any).badgeChainTriangleHardDesc || "Vinci una partita a livello Difficile in CHAIN TRIANGLE" },
                        { id: 'yinsh_master', icon: '💍', name: (t as any).badgeYinshMaster || "Signore degli Anelli", desc: (t as any).badgeYinshMasterDesc || "Vinci una partita a livello Medio o Difficile in modalità YINSH" },
                        { id: 'wallgo_v1_master', icon: '🏛️', name: (t as any).badgeWallGoV1Master || "Maestro Wall Go I", desc: (t as any).badgeWallGoV1MasterDesc || "Vinci una partita a Wall Go Classico a livello Maestro" },
                        { id: 'wallgo_v2_master', icon: '⚡', name: (t as any).badgeWallGoV2Master || "Maestro Wall Go II", desc: (t as any).badgeWallGoV2MasterDesc || "Vinci una partita a Wall Go II a livello Maestro" },
                        { id: 'baduk_extreme', icon: '☯️', name: language === "it" ? "Maestro Divino" : "Divine Master", desc: language === "it" ? "Vinci una partita a livello Estrema in modalità Baduk/Go" : "Win a game on Extreme difficulty in Baduk/Go mode" },
                        {
                            id: 'quarto_hard',
                            icon: '🧩',
                            name:
                                language === "it"
                                    ? "Maestro Quarto"
                                    : language === "fr"
                                      ? "Maître Quarto"
                                      : language === "de"
                                        ? "Quarto-Meister"
                                        : language === "es"
                                          ? "Maestro Quarto"
                                          : "Quarto Master",
                            desc:
                                language === "it"
                                    ? "Vinci una partita a livello Difficile o superiore in Quarto"
                                    : language === "fr"
                                      ? "Gagnez une partie en difficulté Difficile ou supérieure à Quarto"
                                      : language === "de"
                                        ? "Gewinne eine Partie Quarto auf Schwierigkeitsgrad Schwer oder höher"
                                        : language === "es"
                                          ? "Gana una partida en dificultad Difícil o superior en Quarto"
                                          : "Win a game on Hard difficulty or higher in Quarto"
                        },
                        {
                            id: 'pylos_hard',
                            icon: '🔺',
                            name:
                                language === "it"
                                    ? "Maestro Pylos"
                                    : language === "fr"
                                      ? "Maître Pylos"
                                      : language === "de"
                                        ? "Pylos-Meister"
                                        : language === "es"
                                          ? "Maestro Pylos"
                                          : "Pylos Master",
                            desc:
                                language === "it"
                                    ? "Vinci una partita a livello Difficile o superiore in Pylos"
                                    : language === "fr"
                                      ? "Gagnez une partie en difficulté Difficile ou supérieure à Pylos"
                                      : language === "de"
                                        ? "Gewinne eine Partie Pylos auf Schwierigkeitsgrad Schwer oder höher"
                                        : language === "es"
                                          ? "Gana una partida en dificultad Difícil o superior en Pylos"
                                          : "Win a game on Hard difficulty or higher in Pylos"
                        },
                        {
                            id: 'thera_hard',
                            icon: '🏛️',
                            name:
                                language === "it"
                                    ? "Maestro Thera"
                                    : language === "fr"
                                      ? "Maître Thera"
                                      : language === "de"
                                        ? "Thera-Meister"
                                        : language === "es"
                                          ? "Maestro Thera"
                                          : "Thera Master",
                            desc:
                                language === "it"
                                    ? "Vinci una partita a livello Difficile o superiore in Thera Towers"
                                    : language === "fr"
                                      ? "Gagnez une partie en difficulté Difficile ou supérieure à Thera Towers"
                                      : language === "de"
                                        ? "Gewinne eine Partie Thera Towers auf Schwierigkeitsgrad Schwer oder höher"
                                        : language === "es"
                                          ? "Gana una partida en dificultad Difícil o superior en Thera Towers"
                                          : "Win a game on Hard difficulty or higher in Thera Towers"
                        },
                        {
                            id: 'encircle_hard',
                            icon: '⬡',
                            name:
                                language === "it"
                                    ? "Generale Encircle"
                                    : language === "fr"
                                      ? "Général Encircle"
                                      : language === "de"
                                        ? "Encircle-General"
                                        : language === "es"
                                          ? "General Encircle"
                                          : "Encircle General",
                            desc:
                                language === "it"
                                    ? "Vinci una partita a livello Difficile o superiore in Encircle"
                                    : language === "fr"
                                      ? "Gagnez une partie en difficulté Difficile ou supérieure à Encircle"
                                      : language === "de"
                                        ? "Gewinne eine Partie Encircle auf Schwierigkeitsgrad Schwer oder höher"
                                        : language === "es"
                                          ? "Gana una partida en dificultad Difícil o superior en Encircle"
                                          : "Win a game on Hard difficulty or higher in Encircle"
                        },
                        { id: 'stratego_master', icon: '🚩', name: language === "it" ? "Generale Supremo" : "Supreme General", desc: language === "it" ? "Vinci una partita a livello Difficile o superiore in Stratego" : "Win a game on Hard difficulty or higher in Stratego" }
                    ].map(badge => {
                        const unlocked = stats.badges?.find(b => typeof b === 'string' ? b === badge.id : b.id === badge.id);
                        const isUnlocked = !!unlocked;
                        const unlockDate = unlocked && typeof unlocked !== 'string' ? unlocked.date : undefined;
                        const difficulty = unlocked && typeof unlocked !== 'string' ? unlocked.difficulty : undefined;
                        const isHalfUnlocked = isUnlocked && difficulty === 'normale' && (badge.id === 'shobu_master' || badge.id === 'onitama_hard');
                        
                        return (
                        <button 
                            key={badge.id}
                            onClick={() => onBadgeClick && onBadgeClick({ id: badge.id, name: badge.name, desc: badge.desc, icon: badge.icon, date: unlockDate, isUnlocked, difficulty })}
                            className={`flex flex-col items-center transition-all ${isUnlocked ? 'opacity-100 scale-110' : 'opacity-30 grayscale'}`}
                        >
                            <div className="relative text-[28px] leading-tight mb-1 drop-shadow-lg">
                            <span className={isHalfUnlocked ? "grayscale opacity-30" : ""}>{badge.icon}</span>
                            {isHalfUnlocked && (
                                <span 
                                className="absolute top-0 left-0 overflow-hidden whitespace-nowrap" 
                                style={{ width: '50%' }}
                                >
                                {badge.icon}
                                </span>
                            )}
                            </div>
                            <span className="text-[9px] font-bold text-slate-300 uppercase text-center w-[72px] leading-tight">
                                {badge.name}
                            </span>
                        </button>
                        );
                    })}
                    </div>
                </div>
            </div>
        )}
      </div>
  );

  if (isInline) {
    return panelContent;
  }

  return (
    <div className="fixed inset-0 z-[2000] bg-black/85 backdrop-blur-md flex items-center justify-center p-2">
      {panelContent}
    </div>
  );
};
