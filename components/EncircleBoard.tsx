import React, { useMemo, useState, useEffect, useRef } from "react";
import { ZoomIn, ZoomOut, Crosshair, RotateCcw, RotateCw, Box, Map as MapIcon } from "lucide-react";
import { Language, PlayerId } from "../types";
import { EncircleBoard3D, EncircleBoard3DHandle } from "./EncircleBoard3D";
import {
  ALL_UNIT_TYPES,
  EncircleAction,
  EncirclePiece,
  EncircleState,
  EncircleUnitType,
  HexCoord,
  canUseCraneAbilityAt,
  countHQSurround,
  getAllLegalEncircleActions,
  getStack,
  getTopPiece,
  getValidCraneActionsFrom,
  getValidMovesForPieceAt,
  getValidPlacementCoords,
  hexKey,
  isHQPlaced,
  mustPlaceHQNow,
  parseHexKey,
  sameHex,
} from "../utils/encircleLogic";

interface EncircleBoardProps {
  encircleState: EncircleState;
  currentPlayerId: 1 | 2;
  isUserTurn: boolean;
  isAIThinking: boolean;
  language: Language;
  boardStyle: "classic" | "neon";
  player1Name: string;
  player2Name: string;
  introPaused?: boolean;
  onAction: (action: EncircleAction) => void;
}

const HEX_R = 38;
const SQRT3 = Math.sqrt(3);

function hexToPixel(c: HexCoord): { x: number; y: number } {
  return {
    x: HEX_R * SQRT3 * (c.q + c.r / 2),
    y: HEX_R * 1.5 * c.r,
  };
}

function hexPolygonPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

export const ENCIRCLE_UNIT_LABELS: Record<
  Language,
  Record<EncircleUnitType, { name: string; short: string; tip: string }>
> = {
  it: {
    hq: { name: "Quartier Generale", short: "QG", tip: "Si muove di 1 esagono. Proteggilo: se circondato perdi!" },
    tank: { name: "Carro Armato", short: "Carro", tip: "1 passo, ma può salire sopra altre unità per bloccarle." },
    recon: { name: "Ricognitore", short: "Ricog.", tip: "Scorre ovunque lungo tutto il perimetro esterno." },
    mortar: { name: "Artiglieria", short: "Artigl.", tip: "Salta in linea retta oltre 1 o più unità fino al primo spazio libero." },
    commando: { name: "Commando", short: "Comm.", tip: "Avanza esattamente di 3 esagoni lungo il perimetro." },
    drone: { name: "Drone", short: "Drone", tip: "Copia il movimento o l'abilità di qualsiasi unità adiacente." },
    heli: { name: "Elicottero", short: "Elicott.", tip: "Sorvola esattamente 2 unità e atterra su un esagono libero." },
    crane: { name: "Gru di Recupero", short: "Gru", tip: "1 passo oppure solleva e sposta un'unità adiacente su un altro lato." },
  },
  en: {
    hq: { name: "Headquarters", short: "HQ", tip: "Slides 1 hex. Protect it — if surrounded, you lose!" },
    tank: { name: "Armored Tank", short: "Tank", tip: "Moves 1 hex and can climb on top of other units to pin them." },
    recon: { name: "Recon Scout", short: "Recon", tip: "Slides any distance around the outer perimeter." },
    mortar: { name: "Artillery", short: "Artill.", tip: "Jumps in a straight line over 1+ units to the first empty hex." },
    commando: { name: "Commando", short: "Cmdo", tip: "Slides exactly 3 hexes along the perimeter." },
    drone: { name: "Tactical Drone", short: "Drone", tip: "Copies the movement or ability of any adjacent unit." },
    heli: { name: "Helicopter", short: "Heli", tip: "Flies over exactly 2 occupied hexes and lands on an empty hex." },
    crane: { name: "Recovery Crane", short: "Crane", tip: "Moves 1 hex or lifts and relocates an adjacent unit around itself." },
  },
  fr: {
    hq: { name: "Quartier Général", short: "QG", tip: "Glisse d'1 hexagone. Protégez-le : encerclé, vous perdez !" },
    tank: { name: "Char d'Assaut", short: "Char", tip: "1 case et peut grimper sur une unité pour la bloquer." },
    recon: { name: "Éclaireur", short: "Écl.", tip: "Glisse aussi loin que voulu autour du périmètre." },
    mortar: { name: "Artillerie", short: "Artill.", tip: "Saute en ligne droite par-dessus 1+ unités vers la 1re case libre." },
    commando: { name: "Commando", short: "Cmdo", tip: "Avance exactement de 3 hexagones le long du périmètre." },
    drone: { name: "Drone", short: "Drone", tip: "Copie le mouvement ou la capacité de toute unité adjacente." },
    heli: { name: "Hélicoptère", short: "Hélico", tip: "Survole 2 unités occupées puis atterrit sur une case libre." },
    crane: { name: "Grue de Soutien", short: "Grue", tip: "1 case ou soulève et déplace une unité adjacente autour d'elle." },
  },
  de: {
    hq: { name: "Hauptquartier", short: "HQ", tip: "Zieht 1 Feld. Schütze es – komplett umzingelt heißt Niederlage!" },
    tank: { name: "Panzer", short: "Panzer", tip: "1 Feld und kann auf andere Einheiten fahren, um sie zu blockieren." },
    recon: { name: "Aufklärer", short: "Aufkl.", tip: "Gleitet beliebig weit außen um die Formation herum." },
    mortar: { name: "Artillerie", short: "Artill.", tip: "Springt gerade über 1+ Einheiten auf das erste freie Feld." },
    commando: { name: "Kommando", short: "Kmdo", tip: "Gleitet genau 3 Felder am Rand entlang." },
    drone: { name: "Drohne", short: "Drohne", tip: "Kopiert Bewegung oder Fähigkeit jeder angrenzenden Einheit." },
    heli: { name: "Helikopter", short: "Heli", tip: "Überfliegt genau 2 besetzte Felder und landet auf einem freien Feld." },
    crane: { name: "Bergekran", short: "Kran", tip: "1 Feld oder hebt eine Nachbareinheit an und setzt sie neben sich ab." },
  },
  es: {
    hq: { name: "Cuartel General", short: "CG", tip: "Se mueve 1 hexágono. Protégelo: si lo rodean, pierdes." },
    tank: { name: "Tanque", short: "Tanque", tip: "1 paso y puede subir encima de otras unidades para inmovilizarlas." },
    recon: { name: "Reconocimiento", short: "Recon", tip: "Se desliza cualquier distancia por el perímetro exterior." },
    mortar: { name: "Artillería", short: "Artill.", tip: "Salta en línea recta sobre 1+ unidades hasta la primera casilla libre." },
    commando: { name: "Comando", short: "Cmdo", tip: "Avanza exactamente 3 hexágonos por el perímetro." },
    drone: { name: "Dron", short: "Dron", tip: "Copia el movimiento o habilidad de cualquier unidad adyacente." },
    heli: { name: "Helicóptero", short: "Heli", tip: "Sobrevuela exactamente 2 unidades y aterriza en una casilla libre." },
    crane: { name: "Grúa de Apoyo", short: "Grúa", tip: "1 paso o levanta y reubica una unidad adyacente alrededor suyo." },
  },
};

/** Crisp custom military vector icon for each unit type (drawn inside -20..20 coordinate box) */
export const EncircleUnitIcon: React.FC<{
  type: EncircleUnitType;
  color: string;
  accent: string;
  scale?: number;
}> = ({ type, color, accent, scale = 1 }) => {
  return (
    <g transform={`scale(${scale})`}>
      {type === "hq" && (
        <g>
          {/* Command Star + Shield Crown */}
          <polygon
            points="0,-16 4.2,-5.5 15.5,-5 6.8,2 10,13 0,6.8 -10,13 -6.8,2 -15.5,-5 -4.2,-5.5"
            fill={accent}
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0.5" r="3.4" fill={color} />
        </g>
      )}
      {type === "tank" && (
        <g>
          {/* Armored Tank Silhouette */}
          <rect x="-15" y="4" width="30" height="8" rx="4" fill={color} />
          <circle cx="-9" cy="8" r="2" fill={accent} />
          <circle cx="-3" cy="8" r="2" fill={accent} />
          <circle cx="3" cy="8" r="2" fill={accent} />
          <circle cx="9" cy="8" r="2" fill={accent} />
          <path d="M -11,4 L -8,-4 L 8,-4 L 11,4 Z" fill={accent} stroke={color} strokeWidth="1.4" />
          <rect x="-5" y="-10" width="11" height="6" rx="2" fill={color} />
          <line x1="5" y1="-7" x2="17" y2="-9" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
      {type === "recon" && (
        <g>
          {/* High-speed Recon Double Chevron + Radar Arc */}
          <path
            d="M -11,10 L 0,-2 L 11,10"
            fill="none"
            stroke={accent}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -11,1 L 0,-11 L 11,1"
            fill="none"
            stroke={color}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="11" r="2.6" fill={color} />
        </g>
      )}
      {type === "mortar" && (
        <g>
          {/* Artillery Cannon & Parabolic Trajectory */}
          <path
            d="M -13,11 L 5,11"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line x1="-8" y1="9" x2="7" y2="-6" stroke={accent} strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="-8" cy="9" r="3.6" fill={color} />
          <path
            d="M 8,-9 Q 14,-15 16,-6"
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
          <circle cx="15" cy="-12" r="2.2" fill={accent} />
        </g>
      )}
      {type === "commando" && (
        <g>
          {/* 3-Step Tactical Assault Crosshair / Trident Stripes */}
          <circle cx="0" cy="0" r="12" fill="none" stroke={color} strokeWidth="2" />
          <line x1="0" y1="-16" x2="0" y2="-8" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="0" y1="8" x2="0" y2="16" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="-16" y1="0" x2="-8" y2="0" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="8" y1="0" x2="16" y2="0" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          {/* 3 tactical dots symbolizing exact 3 steps */}
          <circle cx="-5.5" cy="0" r="2.1" fill={accent} />
          <circle cx="0" cy="0" r="2.4" fill={color} />
          <circle cx="5.5" cy="0" r="2.1" fill={accent} />
        </g>
      )}
      {type === "drone" && (
        <g>
          {/* Quad-Rotor Tactical Drone */}
          <line x1="-10" y1="-10" x2="10" y2="10" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="10" y1="-10" x2="-10" y2="10" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="-10" cy="-10" r="4.5" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx="10" cy="-10" r="4.5" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx="-10" cy="10" r="4.5" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx="10" cy="10" r="4.5" fill="none" stroke={accent} strokeWidth="2" />
          <polygon points="0,-5.5 5.5,0 0,5.5 -5.5,0" fill={accent} stroke={color} strokeWidth="1.2" />
        </g>
      )}
      {type === "heli" && (
        <g>
          {/* Assault Helicopter */}
          <line x1="-15" y1="-11" x2="15" y2="-11" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="0" y1="-11" x2="0" y2="-5" stroke={color} strokeWidth="2.4" />
          <path
            d="M -6,-5 L 8,-5 C 13,-5 15,0 13,4 L -5,4 L -15,0 L -15,-3 L -6,-2 Z"
            fill={color}
            stroke={accent}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M 3,-3.5 L 10,-3.5 C 12,-3.5 13,-1 12,1 L 3,1 Z" fill={accent} opacity="0.85" />
          <line x1="-6" y1="8.5" x2="11" y2="8.5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="-2" y1="4" x2="-2" y2="8.5" stroke={color} strokeWidth="1.8" />
          <line x1="7" y1="4" x2="7" y2="8.5" stroke={color} strokeWidth="1.8" />
        </g>
      )}
      {type === "crane" && (
        <g>
          {/* Armored Recovery Crane & Winch Hook */}
          <rect x="-14" y="4" width="18" height="8" rx="2.5" fill={color} />
          <circle cx="-10" cy="12" r="2.8" fill={accent} />
          <circle cx="0" cy="12" r="2.8" fill={accent} />
          <line x1="-6" y1="4" x2="9" y2="-11" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="9" y1="-11" x2="9" y2="-1" stroke={color} strokeWidth="1.8" />
          <path
            d="M 6,-1 C 6,3 12,3 12,-1"
            fill="none"
            stroke={accent}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

interface FactionPalette {
  tileBg: string;
  tileBgTop: string;
  tileBorder: string;
  tileInnerRing: string;
  iconPrimary: string;
  iconAccent: string;
  badgeBg: string;
  badgeText: string;
  labelColor: string;
}

function getFactionPalette(owner: 1 | 2, style: "classic" | "neon"): FactionPalette {
  if (style === "neon") {
    if (owner === 1) {
      return {
        tileBg: "#0f2942",
        tileBgTop: "#164e63",
        tileBorder: "#38bdf8",
        tileInnerRing: "#7dd3fc",
        iconPrimary: "#e0f2fe",
        iconAccent: "#38bdf8",
        badgeBg: "#0284c7",
        badgeText: "#f0f9ff",
        labelColor: "#7dd3fc",
      };
    }
    return {
      tileBg: "#3b1224",
      tileBgTop: "#581c36",
      tileBorder: "#fb7185",
      tileInnerRing: "#fda4af",
      iconPrimary: "#ffe4e6",
      iconAccent: "#fb7185",
      badgeBg: "#e11d48",
      badgeText: "#fff1f2",
      labelColor: "#fda4af",
    };
  }

  // Classic Tactical Military: P1 Olive-Drab & Gold-Sand vs P2 Steel-Slate & Crimson
  if (owner === 1) {
    return {
      tileBg: "#2c3a23",
      tileBgTop: "#3f5332",
      tileBorder: "#a3c962",
      tileInnerRing: "#d9f99d",
      iconPrimary: "#f7fee7",
      iconAccent: "#facc15",
      badgeBg: "#65a30d",
      badgeText: "#f7fee7",
      labelColor: "#bef264",
    };
  }
  return {
    tileBg: "#29252d",
    tileBgTop: "#3f2e38",
    tileBorder: "#f87171",
    tileInnerRing: "#fca5a5",
    iconPrimary: "#fef2f2",
    iconAccent: "#fb923c",
    badgeBg: "#dc2626",
    badgeText: "#fef2f2",
    labelColor: "#fca5a5",
  };
}

export const EncircleBoard: React.FC<EncircleBoardProps> = ({
  encircleState,
  currentPlayerId,
  isUserTurn,
  isAIThinking,
  language,
  boardStyle,
  player1Name,
  player2Name,
  introPaused = false,
  onAction,
}) => {
  const unitCopy = ENCIRCLE_UNIT_LABELS[language] || ENCIRCLE_UNIT_LABELS.en;

  // Selection state
  const [selectedReserveUnit, setSelectedReserveUnit] = useState<EncircleUnitType | null>(null);
  const [selectedBoardHex, setSelectedBoardHex] = useState<HexCoord | null>(null);
  const [craneMode, setCraneMode] = useState<boolean>(false);
  const [craneTargetHex, setCraneTargetHex] = useState<HexCoord | null>(null);
  const [inspectedHex, setInspectedHex] = useState<HexCoord | null>(null);

  // View Mode: Default to Age-of-Empires 3D RTS map, with optional 2D Tactical toggle
  const [viewMode, setViewMode] = useState<"3d" | "2d">(() => {
    try {
      const saved = localStorage.getItem("wallgo_encircle_view_mode");
      return saved === "2d" ? "2d" : "3d";
    } catch {
      return "3d";
    }
  });
  const board3DRef = useRef<EncircleBoard3DHandle | null>(null);

  const toggleViewMode = () => {
    const next = viewMode === "3d" ? "2d" : "3d";
    setViewMode(next);
    try {
      localStorage.setItem("wallgo_encircle_view_mode", next);
    } catch {
      // ignore storage failure
    }
  };

  // Pan & Zoom state for 2D fallback (user can always pan/zoom/orbit freely, even during opponent turn!)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0, moved: false });
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Clear selections whenever turn or board state updates
  useEffect(() => {
    setSelectedReserveUnit(null);
    setSelectedBoardHex(null);
    setCraneMode(false);
    setCraneTargetHex(null);
    setInspectedHex(null);
  }, [encircleState, currentPlayerId]);

  const mustPlaceHQ = useMemo(
    () => isUserTurn && !encircleState.winner && mustPlaceHQNow(encircleState, currentPlayerId),
    [encircleState, currentPlayerId, isUserTurn]
  );

  // Auto-select HQ if the player is forced to place HQ on turn 4
  useEffect(() => {
    if (mustPlaceHQ && !selectedReserveUnit) {
      setSelectedReserveUnit("hq");
    }
  }, [mustPlaceHQ, selectedReserveUnit]);

  const legalActions = useMemo(
    () => (isUserTurn && !encircleState.winner ? getAllLegalEncircleActions(encircleState, currentPlayerId) : []),
    [encircleState, currentPlayerId, isUserTurn]
  );

  const mustPass = useMemo(
    () => isUserTurn && !encircleState.winner && legalActions.length === 1 && legalActions[0].kind === "pass",
    [isUserTurn, encircleState.winner, legalActions]
  );

  // Placement destinations when a reserve unit is selected
  const validPlacementCoords = useMemo(() => {
    if (!isUserTurn || !selectedReserveUnit || encircleState.winner) return [];
    if (mustPlaceHQ && selectedReserveUnit !== "hq") return [];
    if (encircleState.reserves[currentPlayerId][selectedReserveUnit] <= 0) return [];
    return getValidPlacementCoords(encircleState, currentPlayerId);
  }, [isUserTurn, selectedReserveUnit, encircleState, currentPlayerId, mustPlaceHQ]);

  // Valid move destinations for selected board piece (when not in Crane mode)
  const validMoveCoords = useMemo(() => {
    if (!isUserTurn || !selectedBoardHex || craneMode || encircleState.winner) return [];
    return getValidMovesForPieceAt(encircleState, selectedBoardHex, currentPlayerId);
  }, [isUserTurn, selectedBoardHex, craneMode, encircleState, currentPlayerId]);

  // Valid Crane actions for selected board piece
  const validCraneActions = useMemo(() => {
    if (!isUserTurn || !selectedBoardHex || encircleState.winner) return [];
    if (!canUseCraneAbilityAt(encircleState, selectedBoardHex, currentPlayerId)) return [];
    return getValidCraneActionsFrom(encircleState, selectedBoardHex, currentPlayerId);
  }, [isUserTurn, selectedBoardHex, encircleState, currentPlayerId]);

  // Unique liftable target hexes when in Crane mode
  const craneLiftTargets = useMemo(() => {
    if (!craneMode) return [];
    const seen = new Map<string, HexCoord>();
    for (const a of validCraneActions) {
      seen.set(hexKey(a.from), a.from);
    }
    return Array.from(seen.values());
  }, [craneMode, validCraneActions]);

  // Valid drop destinations once a Crane target is chosen
  const craneDropDests = useMemo(() => {
    if (!craneMode || !craneTargetHex) return [];
    return validCraneActions
      .filter((a) => sameHex(a.from, craneTargetHex))
      .map((a) => a.to);
  }, [craneMode, craneTargetHex, validCraneActions]);

  // Determine which board hexes can be selected by the active player (subtle affordance)
  const selectablePieceKeys = useMemo(() => {
    const set = new Set<string>();
    if (!isUserTurn || encircleState.winner || mustPlaceHQ) return set;
    for (const a of legalActions) {
      if (a.kind === "move") set.add(hexKey(a.from));
      if (a.kind === "crane") set.add(hexKey(a.operatorPos));
    }
    return set;
  }, [isUserTurn, encircleState.winner, mustPlaceHQ, legalActions]);

  // Compute SVG bounding box over occupied hexes + active highlight hexes
  const occupiedEntries = useMemo(() => {
    return Object.entries(encircleState.board)
      .filter(([, stack]) => stack && stack.length > 0)
      .map(([key, stack]) => ({
        key,
        coord: parseHexKey(key),
        stack,
        pos: hexToPixel(parseHexKey(key)),
      }));
  }, [encircleState.board]);

  const highlightCoords = useMemo(() => {
    if (selectedReserveUnit) return validPlacementCoords;
    if (craneMode) return craneTargetHex ? craneDropDests : [];
    return validMoveCoords;
  }, [selectedReserveUnit, validPlacementCoords, craneMode, craneTargetHex, craneDropDests, validMoveCoords]);

  const baseViewBox = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (const e of occupiedEntries) pts.push(e.pos);
    for (const c of highlightCoords) pts.push(hexToPixel(c));

    if (pts.length === 0) {
      return { cx: 0, cy: 0, w: 340, h: 280 };
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const padX = HEX_R * 2.5;
    const padY = HEX_R * 2.5;
    const rawW = Math.max(320, maxX - minX + padX * 2);
    const rawH = Math.max(260, maxY - minY + padY * 2);
    return {
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      w: rawW,
      h: rawH,
    };
  }, [occupiedEntries, highlightCoords]);

  const activeViewBox = useMemo(() => {
    const w = baseViewBox.w / zoom;
    const h = baseViewBox.h / zoom;
    const x = baseViewBox.cx - w / 2 - pan.x;
    const y = baseViewBox.cy - h / 2 - pan.y;
    return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  }, [baseViewBox, zoom, pan]);

  // HQ Encirclement counts
  const p1HQSurround = useMemo(() => countHQSurround(encircleState.board, 1), [encircleState.board]);
  const p2HQSurround = useMemo(() => countHQSurround(encircleState.board, 2), [encircleState.board]);
  const p1HQPlaced = isHQPlaced(encircleState, 1);
  const p2HQPlaced = isHQPlaced(encircleState, 2);

  // Active unit info tooltip
  const activeUnitInfo = useMemo(() => {
    if (selectedReserveUnit) return { type: selectedReserveUnit, owner: currentPlayerId };
    if (selectedBoardHex) {
      const top = getTopPiece(encircleState.board, selectedBoardHex);
      if (top) return { type: top.type, owner: top.owner };
    }
    if (inspectedHex) {
      const top = getTopPiece(encircleState.board, inspectedHex);
      if (top) return { type: top.type, owner: top.owner };
    }
    return null;
  }, [selectedReserveUnit, selectedBoardHex, inspectedHex, encircleState.board, currentPlayerId]);

  const inspectedStack = useMemo(() => {
    const target = selectedBoardHex || inspectedHex;
    if (!target) return null;
    const st = getStack(encircleState.board, target);
    return st.length > 1 ? st : null;
  }, [selectedBoardHex, inspectedHex, encircleState.board]);

  // Pointer Panning Handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active || !svgRef.current) return;
    const dxPx = e.clientX - dragRef.current.startX;
    const dyPx = e.clientY - dragRef.current.startY;
    if (Math.hypot(dxPx, dyPx) > 6) {
      dragRef.current.moved = true;
    }
    if (!dragRef.current.moved) return;

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = (baseViewBox.w / zoom) / Math.max(1, rect.width);
    const scaleY = (baseViewBox.h / zoom) / Math.max(1, rect.height);
    const scale = Math.max(scaleX, scaleY);

    setPan({
      x: dragRef.current.startPanX + dxPx * scale,
      y: dragRef.current.startPanY + dyPx * scale,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((z) => Math.max(0.55, Math.min(2.2, Number((z + delta).toFixed(2)))));
  };

  // Board hex click handler
  const handleOccupiedHexClick = (coord: HexCoord) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }

    const stack = getStack(encircleState.board, coord);
    const top = stack[stack.length - 1];
    if (!top) return;

    // Always allow inspecting stacks even when not our turn
    if (!isUserTurn || isAIThinking || encircleState.winner) {
      setInspectedHex(sameHex(inspectedHex, coord) ? null : coord);
      return;
    }

    // 1. If we're in Crane Mode and clicked a liftable neighbor
    if (craneMode && selectedBoardHex) {
      if (craneLiftTargets.some((t) => sameHex(t, coord))) {
        setCraneTargetHex(sameHex(craneTargetHex, coord) ? null : coord);
        return;
      }
    }

    // 2. If we already selected a Tank / Elevated Drone and clicked an occupied hex it can climb onto!
    if (selectedBoardHex && !craneMode && validMoveCoords.some((d) => sameHex(d, coord))) {
      const movingTop = getTopPiece(encircleState.board, selectedBoardHex);
      if (movingTop) {
        onAction({
          kind: "move",
          pieceId: movingTop.id,
          from: selectedBoardHex,
          to: coord,
        });
        return;
      }
    }

    // 3. Selecting or deselecting one of our own pieces on the board
    if (top.owner === currentPlayerId && !mustPlaceHQ) {
      if (sameHex(selectedBoardHex, coord)) {
        setSelectedBoardHex(null);
        setCraneMode(false);
        setCraneTargetHex(null);
      } else {
        setSelectedReserveUnit(null);
        setSelectedBoardHex(coord);
        setCraneTargetHex(null);
        setInspectedHex(coord);

        // If this piece has NO standard moves but DOES have Crane ability, auto-enter Crane mode!
        const stdMoves = getValidMovesForPieceAt(encircleState, coord, currentPlayerId);
        const craneActs = canUseCraneAbilityAt(encircleState, coord, currentPlayerId)
          ? getValidCraneActionsFrom(encircleState, coord, currentPlayerId)
          : [];
        setCraneMode(stdMoves.length === 0 && craneActs.length > 0);
      }
      return;
    }

    // Otherwise just inspect enemy piece/stack
    setInspectedHex(sameHex(inspectedHex, coord) ? null : coord);
  };

  // Click handler for highlighted empty destination hexes
  const handleEmptyDestClick = (coord: HexCoord) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (!isUserTurn || isAIThinking || encircleState.winner) return;

    if (selectedReserveUnit) {
      onAction({
        kind: "place",
        unitType: selectedReserveUnit,
        to: coord,
      });
      return;
    }

    if (craneMode && selectedBoardHex && craneTargetHex) {
      const matched = validCraneActions.find(
        (a) => sameHex(a.from, craneTargetHex) && sameHex(a.to, coord)
      );
      if (matched) {
        onAction(matched);
      }
      return;
    }

    if (selectedBoardHex && !craneMode) {
      const movingTop = getTopPiece(encircleState.board, selectedBoardHex);
      if (movingTop) {
        onAction({
          kind: "move",
          pieceId: movingTop.id,
          from: selectedBoardHex,
          to: coord,
        });
      }
    }
  };

  const p1Palette = getFactionPalette(1, boardStyle);
  const p2Palette = getFactionPalette(2, boardStyle);
  const activeUnitsToDisplay = encircleState.expansionsEnabled
    ? ALL_UNIT_TYPES
    : ALL_UNIT_TYPES.filter((u) => u !== "drone" && u !== "heli" && u !== "crane");

  const activeReserve = encircleState.reserves[currentPlayerId];
  const activePalette = currentPlayerId === 1 ? p1Palette : p2Palette;
  const totalReserveCount = (owner: 1 | 2) =>
    activeUnitsToDisplay.reduce((sum, u) => sum + encircleState.reserves[owner][u], 0);

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-1.5 select-none overflow-hidden px-1">
      {/* Top Tactical HUD: HQ Siege Gauges & Remaining Reserve Count */}
      <div className="w-full max-w-2xl flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-2xl bg-slate-900/85 border border-white/10 shrink-0">
        {/* Player 1 HQ Status */}
        <div
          className={`flex items-center gap-2 min-w-0 flex-1 px-2 py-1 rounded-xl transition-colors ${
            currentPlayerId === 1 && !encircleState.winner
              ? "bg-white/10 ring-1 ring-lime-400/50"
              : "bg-slate-950/40"
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-sm shrink-0 border"
            style={{ backgroundColor: p1Palette.tileBgTop, borderColor: p1Palette.tileBorder }}
          />
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-black uppercase truncate" style={{ color: p1Palette.labelColor }}>
                {player1Name}
              </span>
              <span className="text-[10px] font-mono tabular-nums font-black text-slate-300 shrink-0">
                {p1HQPlaced ? `HQ ${p1HQSurround}/6` : `×${totalReserveCount(1)}`}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5 flex gap-0.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="flex-1 h-full rounded-sm transition-all duration-300"
                  style={{
                    backgroundColor:
                      idx < p1HQSurround
                        ? p1HQSurround >= 5
                          ? "#ef4444"
                          : "#f59e0b"
                        : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Center Mode / Expansion Indicator */}
        <div className="hidden sm:flex flex-col items-center px-1 shrink-0">
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
            {encircleState.expansionsEnabled
              ? language === "it"
                ? "Espansioni"
                : "Expansions"
              : "Standard"}
          </span>
          <span className="text-[10px] font-mono tabular-nums font-bold text-slate-500">
            {Object.keys(encircleState.board).length}{" "}
            {language === "it" ? "in campo" : "deployed"}
          </span>
        </div>

        {/* Player 2 HQ Status */}
        <div
          className={`flex items-center gap-2 min-w-0 flex-1 px-2 py-1 rounded-xl transition-colors ${
            currentPlayerId === 2 && !encircleState.winner
              ? "bg-white/10 ring-1 ring-rose-400/50"
              : "bg-slate-950/40"
          }`}
        >
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-mono tabular-nums font-black text-slate-300 shrink-0">
                {p2HQPlaced ? `HQ ${p2HQSurround}/6` : `×${totalReserveCount(2)}`}
              </span>
              <span className="text-[10px] font-black uppercase truncate text-right" style={{ color: p2Palette.labelColor }}>
                {player2Name}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5 flex gap-0.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="flex-1 h-full rounded-sm transition-all duration-300"
                  style={{
                    backgroundColor:
                      idx < p2HQSurround
                        ? p2HQSurround >= 5
                          ? "#ef4444"
                          : "#f59e0b"
                        : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
            </div>
          </div>
          <span
            className="w-2.5 h-2.5 rounded-sm shrink-0 border"
            style={{ backgroundColor: p2Palette.tileBgTop, borderColor: p2Palette.tileBorder }}
          />
        </div>
      </div>

      {/* Main Dynamic Hex Battlefield Canvas (3D Age-of-Empires RTS default, 2D Tactical toggle) */}
      <div
        className={`relative flex-1 w-full max-w-2xl min-h-[240px] rounded-2xl overflow-hidden border shadow-inner ${
          boardStyle === "neon"
            ? "bg-[#060c1a] border-cyan-500/30"
            : "bg-[#1a261b] border-lime-500/25"
        }`}
      >
        {/* Subtle Tactical Grid Backdrop (2D mode only) */}
        {viewMode === "2d" && (
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                boardStyle === "neon"
                  ? "radial-gradient(rgba(56,189,248,0.35) 1px, transparent 1px)"
                  : "radial-gradient(rgba(163,201,98,0.35) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
        )}

        {/* Compact Top-Right Camera & 3D/2D Mode Controls */}
        <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
          <button
            type="button"
            onClick={toggleViewMode}
            className="h-8 px-2.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 active:scale-95 transition-transform whitespace-nowrap"
            title={viewMode === "3d" ? (language === "it" ? "Passa alla mappa 2D" : "Switch to 2D view") : (language === "it" ? "Passa alla mappa 3D" : "Switch to 3D RTS view")}
          >
            {viewMode === "3d" ? <MapIcon className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
            <span>{viewMode === "3d" ? "2D" : "3D"}</span>
          </button>
          {viewMode === "3d" && (
            <>
              <button
                type="button"
                onClick={() => board3DRef.current?.rotateBy(-Math.PI / 4)}
                className="w-8 h-8 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-white/15 text-slate-200 flex items-center justify-center active:scale-95 transition-transform"
                title={language === "it" ? "Ruota mappa sinistra" : "Rotate Left"}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => board3DRef.current?.rotateBy(Math.PI / 4)}
                className="w-8 h-8 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-white/15 text-slate-200 flex items-center justify-center active:scale-95 transition-transform"
                title={language === "it" ? "Ruota mappa destra" : "Rotate Right"}
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              if (viewMode === "3d") {
                board3DRef.current?.zoomIn();
              } else {
                setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
              }
            }}
            className="w-8 h-8 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-white/15 text-slate-200 flex items-center justify-center active:scale-95 transition-transform"
            title="Zoom +"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (viewMode === "3d") {
                board3DRef.current?.zoomOut();
              } else {
                setZoom((z) => Math.max(0.55, Number((z - 0.2).toFixed(2))));
              }
            }}
            className="w-8 h-8 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-white/15 text-slate-200 flex items-center justify-center active:scale-95 transition-transform"
            title="Zoom -"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          {(viewMode === "3d" || pan.x !== 0 || pan.y !== 0 || zoom !== 1) && (
            <button
              type="button"
              onClick={() => {
                if (viewMode === "3d") {
                  board3DRef.current?.recenter();
                } else {
                  setPan({ x: 0, y: 0 });
                  setZoom(1);
                }
              }}
              className="w-8 h-8 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-white/15 text-amber-300 flex items-center justify-center active:scale-95 transition-transform"
              title={language === "it" ? "Ricentra campo" : "Recenter"}
            >
              <Crosshair className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Stack Layer Inspector Overlay (when selecting/tapping a stacked hex) */}
        {inspectedStack && (
          <div className="absolute top-2 left-2 z-20 px-2.5 py-1.5 rounded-xl bg-slate-950/92 border border-amber-400/40 shadow-lg max-w-[210px]">
            <div className="text-[9px] font-black uppercase tracking-wider text-amber-300 mb-1">
              {language === "it" ? `Pila (${inspectedStack.length} unità)` : `Stack (${inspectedStack.length} units)`}
            </div>
            <div className="flex flex-col gap-0.5">
              {[...inspectedStack].reverse().map((piece, idx) => {
                const pal = getFactionPalette(piece.owner, boardStyle);
                return (
                  <div key={piece.id} className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className="text-slate-500 font-mono text-[9px]">
                      {idx === 0 ? "▲" : `L${inspectedStack.length - idx}`}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: pal.tileBorder }}
                    />
                    <span className="text-slate-100 truncate">
                      {unitCopy[piece.type].name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Forced HQ Placement Banner */}
        {mustPlaceHQ && (
          <div className="absolute top-11 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-xl bg-amber-500/95 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-lg whitespace-nowrap">
            ★ {language === "it" ? "4° turno: schiera il Quartier Generale!" : "Turn 4: Deploy your Headquarters!"}
          </div>
        )}

        {/* Crane Ability Toggle Overlay when a Crane or Drone-adjacent-to-Crane is selected */}
        {isUserTurn && selectedBoardHex && validCraneActions.length > 0 && !encircleState.winner && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/92 border border-amber-400/50 shadow-xl">
            <button
              type="button"
              disabled={getValidMovesForPieceAt(encircleState, selectedBoardHex, currentPlayerId).length === 0}
              onClick={() => {
                setCraneMode(false);
                setCraneTargetHex(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors whitespace-nowrap disabled:opacity-40 ${
                !craneMode
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {language === "it" ? "Muovi" : "Move"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCraneMode(true);
                setCraneTargetHex(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
                craneMode
                  ? "bg-amber-400 text-slate-950"
                  : "text-amber-300 hover:text-amber-200"
              }`}
            >
              {language === "it" ? "Gru: Sposta vicino" : "Crane: Relocate"}
            </button>
          </div>
        )}

        {/* Pass Turn Overlay if player has zero legal moves */}
        {mustPass && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => onAction({ kind: "pass" })}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-transform flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {language === "it"
                  ? "Nessuna mossa — Passa il turno"
                  : "No legal moves — Pass Turn"}
              </span>
            </button>
          </div>
        )}

        {/* Empty Battlefield Start Hint */}
        {occupiedEntries.length === 0 && !selectedReserveUnit && isUserTurn && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none z-20 px-3 text-center">
            <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/88 border border-amber-400/30 text-[11px] font-bold text-slate-100 whitespace-nowrap shadow-lg">
              {language === "it"
                ? "Seleziona un'unità in basso per schierare il primo battaglione."
                : "Select a unit below to deploy your opening battalion."}
            </div>
          </div>
        )}

        {/* 3D Age-of-Empires RTS Viewport (Default) OR 2D Tactical SVG Canvas */}
        {viewMode === "3d" ? (
          <div className="w-full h-full relative z-10">
            <EncircleBoard3D
              ref={board3DRef}
              encircleState={encircleState}
              boardStyle={boardStyle}
              selectedBoardHex={selectedBoardHex}
              craneMode={craneMode}
              craneTargetHex={craneTargetHex}
              highlightCoords={highlightCoords}
              validMoveCoords={validMoveCoords}
              craneLiftTargets={craneLiftTargets}
              introPaused={introPaused}
              onOccupiedHexClick={handleOccupiedHexClick}
              onEmptyDestClick={handleEmptyDestClick}
            />
          </div>
        ) : (
        <svg
          ref={svgRef}
          viewBox={activeViewBox}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing relative z-10"
        >
          <defs>
            <filter id="encircle-tile-shadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.55" />
            </filter>
            <filter id="encircle-glow-green" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#4ade80" floodOpacity="0.85" />
            </filter>
            <filter id="encircle-glow-amber" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#fbbf24" floodOpacity="0.9" />
            </filter>
            <filter id="encircle-glow-red" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="0" stdDeviation="5.5" floodColor="#ef4444" floodOpacity="0.95" />
            </filter>
          </defs>

          {/* 1. Empty Highlighted Target Hexes (Placements / Ground Moves / Crane Drops) */}
          {highlightCoords
            .filter((c) => getStack(encircleState.board, c).length === 0)
            .map((coord) => {
              const { x, y } = hexToPixel(coord);
              const isCraneDrop = craneMode && Boolean(craneTargetHex);
              const strokeCol = isCraneDrop ? "#fbbf24" : "#4ade80";
              const fillCol = isCraneDrop ? "rgba(251, 191, 36, 0.18)" : "rgba(74, 222, 128, 0.16)";
              return (
                <g
                  key={`dest-${hexKey(coord)}`}
                  onClick={() => handleEmptyDestClick(coord)}
                  className="cursor-pointer group"
                >
                  <polygon
                    points={hexPolygonPoints(x, y, HEX_R - 2.5)}
                    fill={fillCol}
                    stroke={strokeCol}
                    strokeWidth="2.4"
                    strokeDasharray="6 3.5"
                  >
                    <animate
                      attributeName="stroke-opacity"
                      values="0.55;1;0.55"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </polygon>
                  <circle cx={x} cy={y} r="5.5" fill={strokeCol} opacity="0.85">
                    <animate
                      attributeName="r"
                      values="4.5;6.8;4.5"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              );
            })}

          {/* 2. Last Action Movement Arrow (subtle tactical vector cue) */}
          {encircleState.lastAction?.from && encircleState.lastAction?.to && (
            (() => {
              const pFrom = hexToPixel(encircleState.lastAction.from);
              const pTo = hexToPixel(encircleState.lastAction.to);
              return (
                <line
                  x1={pFrom.x}
                  y1={pFrom.y}
                  x2={pTo.x}
                  y2={pTo.y}
                  stroke={encircleState.lastAction.kind === "crane" ? "#fbbf24" : "#38bdf8"}
                  strokeWidth="2.4"
                  strokeDasharray="5 4"
                  opacity="0.55"
                  className="pointer-events-none"
                />
              );
            })()
          )}

          {/* 3. Occupied Hexes & 3D Stacked Units */}
          {occupiedEntries.map(({ key, coord, stack, pos }) => {
            const top = stack[stack.length - 1];
            const isSelected = sameHex(selectedBoardHex, coord);
            const isClimbTarget =
              Boolean(selectedBoardHex && !craneMode) &&
              validMoveCoords.some((d) => sameHex(d, coord));
            const isCraneLiftable = craneMode && craneLiftTargets.some((t) => sameHex(t, coord));
            const isCraneTargetSelected = craneMode && sameHex(craneTargetHex, coord);
            const isLastMovedDest =
              encircleState.lastAction?.to && sameHex(encircleState.lastAction.to, coord);
            const isSurroundedHQ = Boolean(
              encircleState.surroundedHQs?.some((hq) => sameHex(hq, coord))
            );
            const isStunned =
              encircleState.lastMoveWasCrane && encircleState.lastMovedPieceId === top.id;
            const isSelectableNow = selectablePieceKeys.has(key);

            return (
              <g
                key={key}
                onClick={() => handleOccupiedHexClick(coord)}
                className="cursor-pointer"
                filter={
                  isSurroundedHQ
                    ? "url(#encircle-glow-red)"
                    : isSelected || isCraneTargetSelected
                      ? "url(#encircle-glow-amber)"
                      : isClimbTarget
                        ? "url(#encircle-glow-green)"
                        : "url(#encircle-tile-shadow)"
                }
              >
                {/* Render stack layers bottom-to-top with subtle 3D elevation offset */}
                {stack.map((piece, layerIdx) => {
                  const pal = getFactionPalette(piece.owner, boardStyle);
                  const isTopLayer = layerIdx === stack.length - 1;
                  const liftY = -layerIdx * 5.5;
                  const r = HEX_R - 2;

                  return (
                    <g key={piece.id} transform={`translate(${pos.x}, ${pos.y + liftY})`}>
                      {/* 3D Bevel Rim */}
                      <polygon
                        points={hexPolygonPoints(0, 3.2, r)}
                        fill="#090d14"
                        opacity="0.85"
                      />
                      {/* Main Tile Hex */}
                      <polygon
                        points={hexPolygonPoints(0, 0, r)}
                        fill={isTopLayer ? pal.tileBgTop : pal.tileBg}
                        stroke={
                          isTopLayer && isSurroundedHQ
                            ? "#ef4444"
                            : isTopLayer && (isSelected || isCraneTargetSelected)
                              ? "#fbbf24"
                              : isTopLayer && isClimbTarget
                                ? "#4ade80"
                                : isTopLayer && isCraneLiftable
                                  ? "#f59e0b"
                                  : pal.tileBorder
                        }
                        strokeWidth={
                          isTopLayer && (isSelected || isClimbTarget || isCraneTargetSelected || isSurroundedHQ)
                            ? 3.2
                            : isTopLayer && isCraneLiftable
                              ? 2.8
                              : 1.9
                        }
                      />

                      {/* Inner Chamfer Ring + Unit Icon on Top Layer */}
                      {isTopLayer && (
                        <>
                          <polygon
                            points={hexPolygonPoints(0, 0, r - 5)}
                            fill="none"
                            stroke={pal.tileInnerRing}
                            strokeWidth="0.9"
                            opacity={isSelectableNow ? "0.55" : "0.24"}
                          />

                          {/* HQ Danger Ring when 4+ adjacent hexes occupied */}
                          {piece.type === "hq" &&
                            countHQSurround(encircleState.board, piece.owner) >= 4 && (
                              <polygon
                                points={hexPolygonPoints(0, 0, r - 2.5)}
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth="2.2"
                                strokeDasharray="5 3"
                              >
                                <animate
                                  attributeName="stroke-opacity"
                                  values="0.35;1;0.35"
                                  dur="1.1s"
                                  repeatCount="indefinite"
                                />
                              </polygon>
                            )}

                          {/* Unit Vector Silhouette */}
                          <g transform="translate(0, -2.5)">
                            <EncircleUnitIcon
                              type={piece.type}
                              color={pal.iconPrimary}
                              accent={pal.iconAccent}
                              scale={0.95}
                            />
                          </g>

                          {/* Compact Unit Code Label */}
                          <text
                            x="0"
                            y="22"
                            textAnchor="middle"
                            fontSize="7.5"
                            fontWeight="900"
                            letterSpacing="0.06em"
                            fill={pal.labelColor}
                            className="pointer-events-none uppercase"
                          >
                            {unitCopy[piece.type].short}
                          </text>

                          {/* Last Move Subtle Corner Marker */}
                          {isLastMovedDest && !isSelected && (
                            <circle
                              cx="0"
                              cy={-r + 8.5}
                              r="3.2"
                              fill="#38bdf8"
                              stroke="#0f172a"
                              strokeWidth="1.2"
                            />
                          )}

                          {/* Crane Stunned Lock Indicator */}
                          {isStunned && (
                            <g transform={`translate(${-r + 13}, ${-r + 14})`}>
                              <circle r="7.5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.3" />
                              <text
                                y="2.8"
                                textAnchor="middle"
                                fontSize="8"
                                fontWeight="900"
                                fill="#fbbf24"
                              >
                                ⏸
                              </text>
                            </g>
                          )}

                          {/* Stack Height Counter Badge (when a Tank/Drone is climbing) */}
                          {stack.length > 1 && (
                            <g transform={`translate(${r - 13}, ${-r + 14})`}>
                              <circle r="8.5" fill={pal.badgeBg} stroke="#ffffff" strokeWidth="1.3" />
                              <text
                                y="3"
                                textAnchor="middle"
                                fontSize="8.5"
                                fontWeight="900"
                                fill={pal.badgeText}
                              >
                                ×{stack.length}
                              </text>
                            </g>
                          )}

                          {/* Climb-On-Top Interactive Overlay */}
                          {isClimbTarget && (
                            <polygon
                              points={hexPolygonPoints(0, 0, r - 1)}
                              fill="rgba(74, 222, 128, 0.22)"
                              stroke="#4ade80"
                              strokeWidth="2.8"
                              strokeDasharray="6 3"
                            />
                          )}

                          {/* Crane Liftable Target Overlay */}
                          {isCraneLiftable && !isCraneTargetSelected && (
                            <polygon
                              points={hexPolygonPoints(0, 0, r - 1)}
                              fill="rgba(251, 191, 36, 0.18)"
                              stroke="#fbbf24"
                              strokeWidth="2.6"
                              strokeDasharray="5 3"
                            />
                          )}
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
        )}
      </div>

      {/* Bottom Reserve Dock + Active Unit Tactical Tip */}
      <div className="w-full max-w-2xl flex flex-col gap-1 shrink-0">
        {/* 1-line Contextual Unit Rule Tip */}
        <div className="min-h-[22px] px-2.5 py-0.5 rounded-xl bg-slate-900/75 border border-white/5 flex items-center justify-between gap-2 text-[10px]">
          {activeUnitInfo ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-black uppercase text-amber-300 shrink-0">
                {unitCopy[activeUnitInfo.type].name}:
              </span>
              <span className="text-slate-300 truncate">
                {unitCopy[activeUnitInfo.type].tip}
              </span>
            </div>
          ) : craneMode ? (
            <span className="text-amber-300 font-bold truncate">
              {craneTargetHex
                ? language === "it"
                  ? "Seleziona l'esagono libero dove depositare l'unità."
                  : "Choose the empty hex where to drop the unit."
                : language === "it"
                  ? "Seleziona un'unità adiacente evidenziata da sollevare con la Gru."
                  : "Select a highlighted adjacent unit to lift with the Crane."}
            </span>
          ) : (
            <span className="text-slate-400 font-semibold truncate">
              {!isUserTurn
                ? isAIThinking
                  ? language === "it"
                    ? "L'avversario sta pianificando la manovra..."
                    : "Opponent is planning a maneuver..."
                  : language === "it"
                    ? "Turno avversario — puoi scorrere e ingrandire il campo."
                    : "Opponent's turn — you can pan and zoom the battlefield."
                : !isHQPlaced(encircleState, currentPlayerId)
                  ? language === "it"
                    ? "Schiera un'unità dalla riserva (QG obbligatorio entro il 4° turno)."
                    : "Deploy a unit from reserve (HQ mandatory by turn 4)."
                  : language === "it"
                    ? "Schiera dalla riserva o seleziona una tua unità sul campo."
                    : "Deploy from reserve or select one of your deployed units."}
            </span>
          )}
        </div>

        {/* Reserve Tray Buttons */}
        <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 px-0.5">
          {activeUnitsToDisplay.map((unitType) => {
            const count = activeReserve[unitType];
            const isSelected = selectedReserveUnit === unitType;
            const isLockedByHQRule = mustPlaceHQ && unitType !== "hq";
            const disabled =
              !isUserTurn ||
              isAIThinking ||
              Boolean(encircleState.winner) ||
              count <= 0 ||
              isLockedByHQRule;

            return (
              <button
                key={unitType}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  setSelectedBoardHex(null);
                  setCraneMode(false);
                  setCraneTargetHex(null);
                  setSelectedReserveUnit(isSelected ? null : unitType);
                }}
                className={`relative flex-1 min-w-[58px] max-w-[96px] py-1.5 px-1 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 ${
                  isSelected
                    ? "bg-amber-400/20 border-amber-400 ring-1 ring-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.3)]"
                    : mustPlaceHQ && unitType === "hq"
                      ? "bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/70"
                      : count > 0 && !disabled
                        ? "bg-slate-900/90 hover:bg-slate-800 border-white/15"
                        : "bg-slate-950/60 border-white/5 opacity-35 cursor-not-allowed"
                }`}
              >
                {/* Quantity Badge */}
                <span
                  className="absolute top-1 right-1 text-[9px] font-mono tabular-nums font-black px-1 rounded bg-slate-950/80"
                  style={{ color: count > 0 ? activePalette.labelColor : "#64748b" }}
                >
                  ×{count}
                </span>

                {/* Mini Hex Icon Preview */}
                <svg viewBox="-24 -24 48 48" className="w-8 h-8 shrink-0">
                  <polygon
                    points={hexPolygonPoints(0, 0, 21)}
                    fill={activePalette.tileBgTop}
                    stroke={isSelected ? "#fbbf24" : activePalette.tileBorder}
                    strokeWidth="2.2"
                  />
                  <EncircleUnitIcon
                    type={unitType}
                    color={activePalette.iconPrimary}
                    accent={activePalette.iconAccent}
                    scale={0.72}
                  />
                </svg>

                <span className="text-[8.5px] font-black uppercase tracking-tight text-slate-200 truncate w-full text-center mt-0.5">
                  {unitCopy[unitType].short}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EncircleBoard;
