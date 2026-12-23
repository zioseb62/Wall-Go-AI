import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  EncirclePiece,
  EncircleState,
  HexCoord,
  countHQSurround,
  getStack,
  hexKey,
  parseHexKey,
  sameHex,
} from "../utils/encircleLogic";
import {
  HEX_RADIUS_3D,
  STACK_STEP_Y,
  createArmorBumpTexture,
  createContactShadowTexture,
  hexToWorld3D,
} from "./encircle3d/hexMath";
import { TerrainBuildResult, buildAgeOfEmpiresTerrain } from "./encircle3d/terrain";
import { BuiltUnit3D, buildEncircleUnit3D } from "./encircle3d/units";

export interface EncircleBoard3DHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  rotateBy: (radians: number) => void;
  recenter: () => void;
}

export interface EncircleBoard3DProps {
  encircleState: EncircleState;
  boardStyle: "classic" | "neon";
  selectedBoardHex: HexCoord | null;
  craneMode: boolean;
  craneTargetHex: HexCoord | null;
  highlightCoords: HexCoord[];
  validMoveCoords: HexCoord[];
  craneLiftTargets: HexCoord[];
  introPaused?: boolean;
  onOccupiedHexClick: (coord: HexCoord) => void;
  onEmptyDestClick: (coord: HexCoord) => void;
}

type MotionMode = "drop" | "slide" | "jump" | "fly" | "climb" | "crane_lift";

interface UnitMotion {
  active: boolean;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  elapsed: number;
  duration: number;
  mode: MotionMode;
  peakExtraY: number;
}

interface ActiveUnitRecord {
  id: string;
  owner: 1 | 2;
  type: EncirclePiece["type"];
  coord: HexCoord;
  layerIdx: number;
  built: BuiltUnit3D;
  facingYaw: number;
  targetYaw: number;
  motion: UnitMotion;
  craneFocusTimer: number;
  craneFocusYaw: number;
}

interface DustRingEffect {
  mesh: THREE.Mesh;
  elapsed: number;
  duration: number;
}

interface TargetBeaconRecord {
  coord: HexCoord;
  key: string;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  diamondMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  baseY: number;
}

// Pre-allocated math helpers for zero-GC animation loop
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _offset = new THREE.Vector3();
const _spherical = new THREE.Spherical();
const _pointerNdc = new THREE.Vector2();

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Match-start cinematic camera poses:
// INTRO_START: Low scenic Age-of-Empires valley, river, palisade & forest horizon framing
// INTRO_END:   Approved tilted tactical play view over the hex clearing
const INTRO_START = {
  azimuth: -0.67,
  polar: 1.16,
  distance: 23.7,
};
const INTRO_END = {
  azimuth: -0.68,
  polar: 0.54,
  distance: 18.8,
};

export const EncircleBoard3D = React.forwardRef<EncircleBoard3DHandle, EncircleBoard3DProps>(
  (props, ref) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    // Keep latest props in a ref so the stable WebGL loop & handlers never tear down the canvas
    const propsRef = useRef<EncircleBoard3DProps>(props);
    propsRef.current = props;

    // Scene state refs accessed across effects & imperative camera controls
    const sceneApiRef = useRef<{
      syncBoardState: () => void;
      rebuildTheme: (style: "classic" | "neon") => void;
      zoomIn: () => void;
      zoomOut: () => void;
      rotateBy: (rad: number) => void;
      recenter: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      zoomIn: () => sceneApiRef.current?.zoomIn(),
      zoomOut: () => sceneApiRef.current?.zoomOut(),
      rotateBy: (r) => sceneApiRef.current?.rotateBy(r),
      recenter: () => sceneApiRef.current?.recenter(),
    }));

    // Mount WebGL Renderer & Three.js World ONCE
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Software WebGL detection from GPU renderer string (never UA)
      const isSoftwareGl = (() => {
        try {
          const probeCanvas = document.createElement("canvas");
          const gl = probeCanvas.getContext("webgl2");
          if (!gl) return true;
          const ext = gl.getExtension("WEBGL_debug_renderer_info");
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || "");
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: "high-performance",
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.style.touchAction = "none";

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      // Studio PBR Environment reflection via RoomEnvironment (zero external assets)
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      // Classic Age-of-Empires isometric perspective camera
      const initW = Math.max(1, container.clientWidth);
      const initH = Math.max(1, container.clientHeight);
      const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.25, 160);

      // OrbitControls configured for silky RTS battlefield navigation
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.rotateSpeed = 0.72;
      controls.panSpeed = 0.85;
      controls.zoomSpeed = 0.95;
      controls.screenSpacePanning = false;
      controls.minDistance = 5.2;
      controls.maxDistance = 28.0;
      controls.minPolarAngle = 0.3;
      controls.maxPolarAngle = 1.18; // keeps camera comfortably above the AoE horizon
      controls.target.set(0, 0.15, 0);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const applySphericalCamera = (
        tx: number,
        ty: number,
        tz: number,
        distance: number,
        polar: number,
        azimuth: number
      ) => {
        controls.target.set(tx, ty, tz);
        _spherical.set(distance, polar, azimuth);
        _offset.setFromSpherical(_spherical);
        camera.position.copy(controls.target).add(_offset);
        camera.lookAt(controls.target);
        controls.update();
      };

      // Start immediately in Image 1's scenic valley horizon view (or Image 2 directly if reduced motion)
      const initialPose = prefersReducedMotion ? INTRO_END : INTRO_START;
      applySphericalCamera(0, 0.15, 0, initialPose.distance, initialPose.polar, initialPose.azimuth);

      // Cinematic match-start intro sweep: valley horizon -> tactical battlefield
      const introAnim = {
        active: !prefersReducedMotion,
        elapsed: 0,
        holdDuration: 0.6,
        sweepDuration: 2.3,
        endTargetX: 0,
        endTargetZ: 0,
        endDistance: INTRO_END.distance,
      };

      // Smooth scripted camera transition targets (cleared immediately on manual user drag)
      const camGoal = {
        active: false,
        target: new THREE.Vector3(0, 0.15, 0),
        distance: INTRO_END.distance,
        azimuth: INTRO_END.azimuth,
        polar: INTRO_END.polar,
      };
      const cancelCamGoal = () => {
        camGoal.active = false;
        introAnim.active = false;
      };
      controls.addEventListener("start", cancelCamGoal);

      // Three-Point Age of Empires Outdoor Lighting Rig (Warm Sun Key + Cool Sky Hemi + Subtle Rim)
      const hemiLight = new THREE.HemisphereLight(0xaad6ff, 0x5c6e3b, 0.9);
      hemiLight.position.set(0, 40, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.25);
      keyLight.position.set(16, 24, 14);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 65;
      const d = 17;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x9bc4f7, 0.45);
      rimLight.position.set(-18, 12, -16);
      scene.add(rimLight);

      // Shared procedural textures for units
      const contactShadowTex = createContactShadowTexture();
      const armorBumpTex = createArmorBumpTexture();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // World containers
      let activeBoardStyle: "classic" | "neon" = propsRef.current.boardStyle;
      let terrainResult: TerrainBuildResult | null = null;
      const unitsGroup = new THREE.Group();
      const beaconsGroup = new THREE.Group();
      const effectsGroup = new THREE.Group();
      const hitGroup = new THREE.Group();
      scene.add(unitsGroup, beaconsGroup, effectsGroup, hitGroup);

      // Last-action 3D tactical arc trail
      const trailMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
      });
      const trailGeo = new THREE.BufferGeometry();
      const trailLine = new THREE.Line(trailGeo, trailMat);
      trailLine.visible = false;
      effectsGroup.add(trailLine);

      // Shared geometries for target beacons & dust shockwaves
      const beaconRingGeo = new THREE.RingGeometry(HEX_RADIUS_3D * 0.68, HEX_RADIUS_3D * 0.92, 6);
      beaconRingGeo.rotateX(-Math.PI / 2);
      beaconRingGeo.rotateY(Math.PI / 6);

      const beaconFillGeo = new THREE.CircleGeometry(HEX_RADIUS_3D * 0.72, 6);
      beaconFillGeo.rotateX(-Math.PI / 2);
      beaconFillGeo.rotateY(Math.PI / 6);

      const beaconDiamondGeo = new THREE.OctahedronGeometry(0.18, 0);
      const hexHitGeo = new THREE.CylinderGeometry(HEX_RADIUS_3D * 0.96, HEX_RADIUS_3D * 0.96, 0.12, 6);
      const unitHitGeo = new THREE.CylinderGeometry(HEX_RADIUS_3D * 0.95, HEX_RADIUS_3D * 0.95, 1.15, 6);
      const invisibleHitMat = new THREE.MeshBasicMaterial({ visible: false });

      const dustRingGeo = new THREE.RingGeometry(0.45, 0.78, 24);
      dustRingGeo.rotateX(-Math.PI / 2);

      // Live tracking registries
      const unitRecords = new Map<string, ActiveUnitRecord>();
      let targetBeacons: TargetBeaconRecord[] = [];
      let unitHitMeshes: THREE.Mesh[] = [];
      const dustEffects: DustRingEffect[] = [];
      let hoveredBeaconKey: string | null = null;
      let lastAppliedTimestamp = -1;
      let lastSeenPieceSeq = propsRef.current.encircleState.nextPieceSeq;
      let hasInitializedPieces = false;

      const spawnDustRing = (x: number, y: number, z: number, colorHex: number) => {
        const mat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(dustRingGeo, mat);
        mesh.position.set(x, Math.max(0.04, y + 0.04), z);
        mesh.scale.setScalar(0.5);
        effectsGroup.add(mesh);
        dustEffects.push({ mesh, elapsed: 0, duration: 0.65 });
      };

      const applySkyAndLighting = (style: "classic" | "neon") => {
        if (style === "neon") {
          const bg = new THREE.Color(0x060c1a);
          scene.background = bg;
          scene.fog = new THREE.FogExp2(0x060c1a, 0.0135);
          hemiLight.color.setHex(0x38bdf8);
          hemiLight.groundColor.setHex(0x1e1b4b);
          hemiLight.intensity = 0.85;
          keyLight.color.setHex(0xcbe8ff);
          keyLight.intensity = 1.95;
          rimLight.color.setHex(0xf59e0b);
          rimLight.intensity = 0.55;
        } else {
          const bg = new THREE.Color(0xb9d6ec);
          scene.background = bg;
          scene.fog = new THREE.FogExp2(0xb9d6ec, 0.0112);
          hemiLight.color.setHex(0xaed9ff);
          hemiLight.groundColor.setHex(0x63733e);
          hemiLight.intensity = 0.92;
          keyLight.color.setHex(0xfff3d4);
          keyLight.intensity = 2.3;
          rimLight.color.setHex(0xa6caf5);
          rimLight.intensity = 0.45;
        }
      };

      const rebuildTerrain = (style: "classic" | "neon") => {
        if (terrainResult) {
          scene.remove(terrainResult.group);
          terrainResult.dispose();
          terrainResult = null;
        }
        applySkyAndLighting(style);
        terrainResult = buildAgeOfEmpiresTerrain(style, maxAniso);
        scene.add(terrainResult.group);
      };

      const clearUnitRecords = () => {
        unitRecords.forEach((rec) => {
          unitsGroup.remove(rec.built.root);
          rec.built.dispose();
        });
        unitRecords.clear();
      };

      const rebuildBeaconsAndHits = () => {
        const cur = propsRef.current;

        // Clear previous beacons
        targetBeacons.forEach((b) => {
          beaconsGroup.remove(b.group);
          hitGroup.remove(b.hitMesh);
          (b.ringMesh.material as THREE.Material).dispose();
          (b.diamondMesh.material as THREE.Material).dispose();
          b.group.children.forEach((child) => {
            if (child instanceof THREE.Mesh && child !== b.ringMesh && child !== b.diamondMesh) {
              (child.material as THREE.Material).dispose();
            }
          });
        });
        targetBeacons = [];

        // Clear previous unit hit proxies
        unitHitMeshes.forEach((m) => hitGroup.remove(m));
        unitHitMeshes = [];

        const isCraneDrop = cur.craneMode && Boolean(cur.craneTargetHex);
        const beaconColor = isCraneDrop ? 0xfbbf24 : 0x4ade80;

        // Build glowing RTS target beacons on empty highlighted hexes
        for (const coord of cur.highlightCoords) {
          if (getStack(cur.encircleState.board, coord).length > 0) continue;
          const key = hexKey(coord);
          const { x, z } = hexToWorld3D(coord);

          const group = new THREE.Group();
          group.position.set(x, 0.035, z);

          const fillMat = new THREE.MeshBasicMaterial({
            color: beaconColor,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const fillMesh = new THREE.Mesh(beaconFillGeo, fillMat);
          group.add(fillMesh);

          const ringMat = new THREE.MeshBasicMaterial({
            color: beaconColor,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const ringMesh = new THREE.Mesh(beaconRingGeo, ringMat);
          ringMesh.position.y = 0.015;
          group.add(ringMesh);

          const diamondMat = new THREE.MeshStandardMaterial({
            color: beaconColor,
            emissive: beaconColor,
            emissiveIntensity: 0.75,
            roughness: 0.25,
            metalness: 0.4,
          });
          const diamondMesh = new THREE.Mesh(beaconDiamondGeo, diamondMat);
          diamondMesh.position.y = 0.55;
          group.add(diamondMesh);

          beaconsGroup.add(group);

          const hitMesh = new THREE.Mesh(hexHitGeo, invisibleHitMat);
          hitMesh.position.set(x, 0.06, z);
          hitMesh.userData = { hitType: "empty_dest", coord, key };
          hitGroup.add(hitMesh);

          targetBeacons.push({
            coord,
            key,
            group,
            ringMesh,
            diamondMesh,
            hitMesh,
            baseY: 0.55,
          });
        }

        // Build simplified hit cylinders for every occupied stack
        for (const [key, stack] of Object.entries(cur.encircleState.board)) {
          if (!stack || stack.length === 0) continue;
          const coord = parseHexKey(key);
          const { x, z } = hexToWorld3D(coord);
          const stackHeight = 1.05 + (stack.length - 1) * STACK_STEP_Y;

          const hitMesh = new THREE.Mesh(unitHitGeo, invisibleHitMat);
          hitMesh.scale.y = stackHeight / 1.15;
          hitMesh.position.set(x, stackHeight * 0.5, z);
          hitMesh.userData = { hitType: "occupied", coord, key };
          hitGroup.add(hitMesh);
          unitHitMeshes.push(hitMesh);
        }
      };

      const syncBoardState = () => {
        const cur = propsRef.current;
        const { encircleState, boardStyle, selectedBoardHex, craneMode, craneTargetHex, validMoveCoords, craneLiftTargets } = cur;

        // Detect a fresh rematch while mounted (board reset to empty) and replay the Image 1 -> Image 2 intro sweep
        const occupiedCount = Object.values(encircleState.board).filter((s) => s && s.length > 0).length;
        if (hasInitializedPieces && lastSeenPieceSeq > 1 && encircleState.nextPieceSeq <= 1 && occupiedCount === 0 && !prefersReducedMotion) {
          camGoal.active = false;
          introAnim.active = true;
          introAnim.elapsed = 0;
          introAnim.endTargetX = 0;
          introAnim.endTargetZ = 0;
          introAnim.endDistance = INTRO_END.distance;
          applySphericalCamera(0, 0.15, 0, INTRO_START.distance, INTRO_START.polar, INTRO_START.azimuth);
        }
        lastSeenPieceSeq = encircleState.nextPieceSeq;

        const isNewAction =
          encircleState.lastAction?.timestamp !== undefined &&
          encircleState.lastAction.timestamp !== lastAppliedTimestamp;
        if (encircleState.lastAction?.timestamp !== undefined) {
          lastAppliedTimestamp = encircleState.lastAction.timestamp;
        }

        const seenIds = new Set<string>();
        const p1Surround = countHQSurround(encircleState.board, 1);
        const p2Surround = countHQSurround(encircleState.board, 2);

        for (const [key, stack] of Object.entries(encircleState.board)) {
          if (!stack || stack.length === 0) continue;
          const coord = parseHexKey(key);
          const { x, z } = hexToWorld3D(coord);

          stack.forEach((piece, layerIdx) => {
            seenIds.add(piece.id);
            const targetY = layerIdx * STACK_STEP_Y;
            let rec = unitRecords.get(piece.id);

            if (!rec) {
              // Create new 3D miniature
              const built = buildEncircleUnit3D(piece, boardStyle, contactShadowTex, armorBumpTex);
              const initialYaw = piece.owner === 1 ? Math.PI * 0.25 : -Math.PI * 0.75;
              built.anim.bodyRoot.rotation.y = initialYaw;

              const animateDrop = hasInitializedPieces && isNewAction;
              built.root.position.set(x, animateDrop ? targetY + 2.8 : targetY, z);
              unitsGroup.add(built.root);

              rec = {
                id: piece.id,
                owner: piece.owner,
                type: piece.type,
                coord,
                layerIdx,
                built,
                facingYaw: initialYaw,
                targetYaw: initialYaw,
                motion: {
                  active: animateDrop,
                  startX: x,
                  startY: targetY + 2.8,
                  startZ: z,
                  endX: x,
                  endY: targetY,
                  endZ: z,
                  elapsed: 0,
                  duration: 0.48,
                  mode: "drop",
                  peakExtraY: 0,
                },
                craneFocusTimer: 0,
                craneFocusYaw: initialYaw,
              };
              unitRecords.set(piece.id, rec);

              if (animateDrop) {
                spawnDustRing(x, targetY, z, piece.owner === 1 ? 0xbef264 : 0xfca5a5);
              }
            } else {
              // Check if piece moved to a new hex or stack elevation
              const movedHex = !sameHex(rec.coord, coord);
              const movedLayer = rec.layerIdx !== layerIdx;
              if (movedHex || movedLayer) {
                const startX = rec.built.root.position.x;
                const startY = rec.built.root.position.y;
                const startZ = rec.built.root.position.z;
                const dx = x - startX;
                const dz = z - startZ;
                if (Math.hypot(dx, dz) > 0.05) {
                  rec.targetYaw = Math.atan2(dx, dz);
                }

                // Choose bespoke RTS movement kinematics based on unit type & action kind
                let mode: MotionMode = "slide";
                let duration = 0.56;
                let peakExtraY = 0.14;

                if (encircleState.lastAction?.kind === "crane") {
                  mode = "crane_lift";
                  duration = 0.78;
                  peakExtraY = 2.65;
                } else if (piece.type === "mortar") {
                  mode = "jump";
                  duration = 0.72;
                  peakExtraY = 3.2;
                } else if (piece.type === "heli") {
                  mode = "fly";
                  duration = 0.82;
                  peakExtraY = 2.95;
                } else if (movedLayer || targetY > 0.05 || startY > 0.05) {
                  mode = "climb";
                  duration = 0.62;
                  peakExtraY = 0.55;
                } else if (piece.type === "recon") {
                  mode = "slide";
                  duration = 0.64;
                  peakExtraY = 0.08;
                } else if (piece.type === "commando") {
                  mode = "slide";
                  duration = 0.76;
                  peakExtraY = 0.06;
                }

                rec.motion = {
                  active: true,
                  startX,
                  startY,
                  startZ,
                  endX: x,
                  endY: targetY,
                  endZ: z,
                  elapsed: 0,
                  duration,
                  mode,
                  peakExtraY,
                };
                rec.coord = coord;
                rec.layerIdx = layerIdx;

                if (mode === "jump" || mode === "fly" || mode === "crane_lift") {
                  spawnDustRing(startX, startY, startZ, 0xfde68a);
                }
              }
            }

            // Update interactive RTS indicator rings on the top piece of each stack
            const isTop = layerIdx === stack.length - 1;
            const isSelected = isTop && sameHex(selectedBoardHex, coord);
            const isCraneSelected = isTop && craneMode && sameHex(craneTargetHex, coord);
            const isClimbTarget =
              isTop && Boolean(selectedBoardHex && !craneMode) && validMoveCoords.some((d) => sameHex(d, coord));
            const isCraneLiftable =
              isTop && craneMode && craneLiftTargets.some((t) => sameHex(t, coord));
            const isStunned =
              isTop && encircleState.lastMoveWasCrane && encircleState.lastMovedPieceId === piece.id;
            const isSurroundedHQ =
              piece.type === "hq" &&
              (Boolean(encircleState.surroundedHQs?.some((hq) => sameHex(hq, coord))) ||
                (piece.owner === 1 ? p1Surround : p2Surround) >= 4);

            rec.built.anim.selectionRing.visible = isSelected || isCraneSelected;
            rec.built.anim.statusRing.visible = isClimbTarget || (isCraneLiftable && !isCraneSelected);
            if (rec.built.anim.statusRing.visible) {
              (rec.built.anim.statusRing.material as THREE.MeshBasicMaterial).color.setHex(
                isClimbTarget ? 0x4ade80 : 0xfbbf24
              );
            }
            rec.built.anim.stunHalo.visible = isStunned;
            rec.built.anim.siegeRing.visible = isSurroundedHQ;
          });
        }

        // If the last action was a Crane relocate, turn the operator Crane's turret toward the drop point!
        if (
          isNewAction &&
          encircleState.lastAction?.kind === "crane" &&
          encircleState.lastAction.operatorPos &&
          encircleState.lastAction.to
        ) {
          const opStack = getStack(encircleState.board, encircleState.lastAction.operatorPos);
          const opTop = opStack[opStack.length - 1];
          if (opTop) {
            const opRec = unitRecords.get(opTop.id);
            if (opRec) {
              const pOp = hexToWorld3D(encircleState.lastAction.operatorPos);
              const pTo = hexToWorld3D(encircleState.lastAction.to);
              opRec.craneFocusYaw = Math.atan2(pTo.x - pOp.x, pTo.z - pOp.z);
              opRec.craneFocusTimer = 1.4;
            }
          }
        }

        // Remove any pieces that no longer exist (e.g. New Game / Undo)
        for (const [id, rec] of Array.from(unitRecords.entries())) {
          if (!seenIds.has(id)) {
            unitsGroup.remove(rec.built.root);
            rec.built.dispose();
            unitRecords.delete(id);
          }
        }

        // Update 3D Last-Move Tactical Arc Trail
        if (encircleState.lastAction?.from && encircleState.lastAction?.to) {
          const pFrom = hexToWorld3D(encircleState.lastAction.from);
          const pTo = hexToWorld3D(encircleState.lastAction.to);
          const arcPts: THREE.Vector3[] = [];
          const steps = 18;
          const arcH = encircleState.lastAction.kind === "crane" ? 1.55 : 0.85;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            arcPts.push(
              new THREE.Vector3(
                THREE.MathUtils.lerp(pFrom.x, pTo.x, t),
                0.32 + Math.sin(t * Math.PI) * arcH,
                THREE.MathUtils.lerp(pFrom.z, pTo.z, t)
              )
            );
          }
          trailGeo.setFromPoints(arcPts);
          trailMat.color.setHex(encircleState.lastAction.kind === "crane" ? 0xfbbf24 : 0x38bdf8);
          trailLine.visible = true;
        } else {
          trailLine.visible = false;
        }

        hasInitializedPieces = true;
        rebuildBeaconsAndHits();
      };

      // Helper to read current spherical camera state into camGoal
      const captureCamGoal = () => {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        camGoal.target.copy(controls.target);
        camGoal.distance = _spherical.radius;
        camGoal.azimuth = _spherical.theta;
        camGoal.polar = _spherical.phi;
        camGoal.active = true;
      };

      const computeBattlefieldCenterAndRadius = () => {
        const entries = Object.entries(propsRef.current.encircleState.board).filter(
          ([, s]) => s && s.length > 0
        );
        if (entries.length === 0) {
          return { cx: 0, cz: 0, dist: INTRO_END.distance };
        }
        let minX = Infinity;
        let maxX = -Infinity;
        let minZ = Infinity;
        let maxZ = -Infinity;
        for (const [key] of entries) {
          const { x, z } = hexToWorld3D(parseHexKey(key));
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
        const span = Math.max(maxX - minX, maxZ - minZ, 4.5);
        return {
          cx: (minX + maxX) * 0.5,
          cz: (minZ + maxZ) * 0.5,
          dist: THREE.MathUtils.clamp(14.0 + span * 1.05, INTRO_END.distance, 26.5),
        };
      };

      // Initial build
      rebuildTerrain(activeBoardStyle);
      syncBoardState();

      // Pre-warm shaders once on hardware GPUs
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Wire scene API for React prop sync & HUD camera buttons
      sceneApiRef.current = {
        syncBoardState,
        rebuildTheme: (style: "classic" | "neon") => {
          if (style === activeBoardStyle) return;
          activeBoardStyle = style;
          rebuildTerrain(style);
          clearUnitRecords();
          hasInitializedPieces = false;
          syncBoardState();
        },
        zoomIn: () => {
          introAnim.active = false;
          if (!camGoal.active) captureCamGoal();
          camGoal.distance = Math.max(controls.minDistance, camGoal.distance * 0.82);
        },
        zoomOut: () => {
          introAnim.active = false;
          if (!camGoal.active) captureCamGoal();
          camGoal.distance = Math.min(controls.maxDistance, camGoal.distance * 1.22);
        },
        rotateBy: (rad: number) => {
          introAnim.active = false;
          if (!camGoal.active) captureCamGoal();
          camGoal.azimuth += rad;
        },
        recenter: () => {
          introAnim.active = false;
          const { cx, cz, dist } = computeBattlefieldCenterAndRadius();
          camGoal.target.set(cx, 0.15, cz);
          camGoal.distance = Math.min(dist, 26.5);
          camGoal.azimuth = INTRO_END.azimuth;
          camGoal.polar = INTRO_END.polar;
          camGoal.active = true;
        },
      };

      // =====================================================================
      // RAYCASTING & POINTER INTERACTION (Click vs Orbit Drag Guard)
      // =====================================================================
      const raycaster = new THREE.Raycaster();
      let pointerDownX = 0;
      let pointerDownY = 0;
      let pointerDownActive = false;
      let lastHoverCheck = 0;

      const updateNdc = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        _pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        pointerDownActive = true;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastHoverCheck < 45) return;
        lastHoverCheck = now;

        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(_pointerNdc, camera);

        const beaconHits = targetBeacons.map((b) => b.hitMesh);
        const hits = raycaster.intersectObjects([...beaconHits, ...unitHitMeshes], false);
        if (hits.length > 0) {
          renderer.domElement.style.cursor = "pointer";
          const ud = hits[0].object.userData;
          hoveredBeaconKey = ud.hitType === "empty_dest" ? ud.key : null;
        } else {
          renderer.domElement.style.cursor = pointerDownActive ? "grabbing" : "grab";
          hoveredBeaconKey = null;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!pointerDownActive) return;
        pointerDownActive = false;
        const travel = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
        if (travel >= 8) return; // user orbited/panned camera

        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(_pointerNdc, camera);

        // Prioritize target beacons if clicking a glowing empty destination, else occupied stack
        const beaconHits = targetBeacons.map((b) => b.hitMesh);
        const allHits = raycaster.intersectObjects([...beaconHits, ...unitHitMeshes], false);
        if (allHits.length === 0) return;

        const ud = allHits[0].object.userData;
        if (ud.hitType === "empty_dest") {
          propsRef.current.onEmptyDestClick(ud.coord);
        } else if (ud.hitType === "occupied") {
          propsRef.current.onOccupiedHexClick(ud.coord);
        }
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglUnavailable(true);
      };
      const onContextRestored = () => {
        setWebglUnavailable(false);
      };

      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      renderer.domElement.addEventListener("pointermove", onPointerMove);
      renderer.domElement.addEventListener("pointerup", onPointerUp);
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);
      renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

      // ResizeObserver keeps viewport razor-sharp across desktop/mobile splits
      const resizeObserver = new ResizeObserver(() => {
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      resizeObserver.observe(container);

      // =====================================================================
      // REAL-TIME RTS ANIMATION LOOP (Zero-GC, Paced on Software WebGL)
      // =====================================================================
      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;

      const afterDraw = (cb: () => void) => {
        if (disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === "function") {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (status === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 6);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 6);
        } else {
          frameId = window.setTimeout(cb, 90);
        }
      };

      const tick = () => {
        if (disposed) return;

        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        // 1. Cinematic match-start intro sweep (Image 1 -> Image 2) OR smooth HUD camera damping
        if (introAnim.active) {
          if (!propsRef.current.introPaused) {
            introAnim.elapsed += dt;
          }
          const rawSweep = (introAnim.elapsed - introAnim.holdDuration) / introAnim.sweepDuration;
          const clamped = THREE.MathUtils.clamp(rawSweep, 0, 1);
          const eased = easeInOutCubic(clamped);

          const curTx = THREE.MathUtils.lerp(0, introAnim.endTargetX, eased);
          const curTz = THREE.MathUtils.lerp(0, introAnim.endTargetZ, eased);
          const curDist = THREE.MathUtils.lerp(INTRO_START.distance, introAnim.endDistance, eased);
          const curPolar = THREE.MathUtils.lerp(INTRO_START.polar, INTRO_END.polar, eased);
          const curAzimuth =
            INTRO_START.azimuth + shortestAngleDelta(INTRO_START.azimuth, INTRO_END.azimuth) * eased;

          controls.target.set(curTx, 0.15, curTz);
          _spherical.set(curDist, curPolar, curAzimuth);
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
          camera.lookAt(controls.target);

          if (clamped >= 1) {
            introAnim.active = false;
          }
        } else if (camGoal.active) {
          const lambda = 7.5;
          controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoal.target.x, lambda, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoal.target.y, lambda, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoal.target.z, lambda, dt);

          _offset.copy(camera.position).sub(controls.target);
          _spherical.setFromVector3(_offset);
          _spherical.radius = THREE.MathUtils.damp(_spherical.radius, camGoal.distance, lambda, dt);
          _spherical.phi = THREE.MathUtils.damp(_spherical.phi, camGoal.polar, lambda, dt);
          _spherical.theta += shortestAngleDelta(_spherical.theta, camGoal.azimuth) * (1 - Math.exp(-lambda * dt));
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);

          const posDone =
            Math.abs(_spherical.radius - camGoal.distance) < 0.04 &&
            Math.abs(shortestAngleDelta(_spherical.theta, camGoal.azimuth)) < 0.01 &&
            controls.target.distanceTo(camGoal.target) < 0.04;
          if (posDone) {
            camGoal.active = false;
          }
        }

        // Clamp manual pan inside the AoE battlefield valley
        const panDist = Math.hypot(controls.target.x, controls.target.z);
        if (panDist > 16) {
          const clampScale = 16 / panDist;
          controls.target.x *= clampScale;
          controls.target.z *= clampScale;
        }
        controls.target.y = 0.15;
        controls.update();

        // 2. Animate Age-of-Empires Living Environment (River shimmer, drifting clouds, soaring birds)
        if (terrainResult) {
          terrainResult.waterMesh.position.y = -0.52 + Math.sin(t * 1.4) * 0.035;
          terrainResult.cloudsGroup.rotation.y = t * 0.014;

          terrainResult.birdsGroup.children.forEach((bird) => {
            const ud = bird.userData;
            const ang = t * ud.orbitSpeed + ud.phase;
            const bx = Math.cos(ang) * ud.orbitR;
            const bz = Math.sin(ang) * ud.orbitR;
            bird.position.set(bx, ud.height + Math.sin(t * 1.3 + ud.phase) * 0.45, bz);
            bird.rotation.y = -ang;
            const flap = Math.sin(t * 8.5 + ud.phase) * 0.48;
            ud.lw.rotation.z = flap;
            ud.rw.rotation.z = -flap;
          });
        }

        // 3. Animate 3D Target Beacons (RTS pulsing rings + bobbing diamond markers)
        for (let i = 0; i < targetBeacons.length; i++) {
          const b = targetBeacons[i];
          const isHovered = b.key === hoveredBeaconKey;
          const pulse = 1 + Math.sin(t * 4.2 + i * 0.5) * 0.06;
          b.ringMesh.scale.setScalar(isHovered ? 1.1 : pulse);
          b.diamondMesh.rotation.y = t * 2.2 + i;
          b.diamondMesh.position.y =
            (isHovered ? 0.82 : b.baseY) + Math.sin(t * 3.8 + i) * 0.1;
          b.diamondMesh.scale.setScalar(isHovered ? 1.32 : 1.0);
        }

        // 4. Animate Every 3D Military Unit (Idle RTS Motion + Bespoke Movement Choreography!)
        unitRecords.forEach((rec) => {
          const { anim, root } = rec.built;
          const m = rec.motion;
          let moveRatio = 0;

          if (m.active) {
            m.elapsed += dt;
            const rawT = Math.min(1, m.elapsed / m.duration);
            moveRatio = 1 - Math.abs(rawT * 2 - 1); // peaks at 1 mid-motion

            if (m.mode === "drop") {
              const e = easeOutCubic(rawT);
              root.position.set(m.endX, THREE.MathUtils.lerp(m.startY, m.endY, e), m.endZ);
            } else {
              const e = easeInOutQuad(rawT);
              const px = THREE.MathUtils.lerp(m.startX, m.endX, e);
              const pz = THREE.MathUtils.lerp(m.startZ, m.endZ, e);
              const baseY = THREE.MathUtils.lerp(m.startY, m.endY, e);
              const arcY = Math.sin(rawT * Math.PI) * m.peakExtraY;
              root.position.set(px, baseY + arcY, pz);

              // Subtle dynamic pitch/bank during airborne or fast ground maneuvers
              if (m.mode === "fly") {
                anim.bodyRoot.rotation.x = Math.sin(rawT * Math.PI) * 0.28;
              } else if (m.mode === "jump") {
                anim.bodyRoot.rotation.x = (0.5 - rawT) * 0.45;
              } else if (m.mode === "climb") {
                anim.bodyRoot.rotation.x = -Math.sin(rawT * Math.PI) * 0.22;
              }
            }

            if (rawT >= 1) {
              m.active = false;
              root.position.set(m.endX, m.endY, m.endZ);
              anim.bodyRoot.rotation.x = 0;
              if (m.mode === "jump" || m.mode === "fly" || m.mode === "crane_lift") {
                spawnDustRing(m.endX, m.endY, m.endZ, 0xfbbf24);
              }
            }
          }

          // Smoothly rotate unit heading toward targetYaw
          const yawDiff = shortestAngleDelta(rec.facingYaw, rec.targetYaw);
          rec.facingYaw += yawDiff * (1 - Math.exp(-10 * dt));
          anim.bodyRoot.rotation.y = rec.facingYaw;

          const p = anim.basePhase;

          // Unit-specific continuous RTS animations
          if (anim.unitType === "hq") {
            // Fluttering multi-segment war banner + rotating radar dish
            if (anim.flagSegments) {
              anim.flagSegments.forEach((seg, idx) => {
                seg.rotation.y = Math.sin(t * 5.2 - idx * 0.9 + p) * (0.22 + idx * 0.08);
              });
            }
            if (anim.radarDish) {
              anim.radarDish.rotation.y = t * 1.45 + p;
            }
          } else if (anim.unitType === "tank") {
            // Tactical turret scanning when idle, snaps forward while advancing
            if (anim.turret) {
              const desiredTurret = m.active ? 0 : Math.sin(t * 0.9 + p) * 0.52;
              anim.turret.rotation.y = THREE.MathUtils.damp(anim.turret.rotation.y, desiredTurret, 5, dt);
            }
            // Subtle engine idle rumble
            anim.bodyRoot.position.y = 0.285 + Math.sin(t * 22 + p) * (m.active ? 0.012 : 0.0035);
          } else if (anim.unitType === "recon") {
            if (anim.radarDish) {
              anim.radarDish.rotation.y = t * 3.8 + p;
            }
            if (anim.wheels && m.active) {
              anim.wheels.forEach((w) => {
                w.rotation.x += dt * 18;
              });
            }
            anim.bodyRoot.position.y = 0.285 + Math.sin(t * (m.active ? 26 : 16) + p) * (m.active ? 0.018 : 0.004);
          } else if (anim.unitType === "mortar") {
            if (anim.barrelPivot) {
              const targetElev = m.active ? -0.95 : -0.58 + Math.sin(t * 1.2 + p) * 0.1;
              anim.barrelPivot.rotation.x = THREE.MathUtils.damp(anim.barrelPivot.rotation.x, targetElev, 6, dt);
            }
          } else if (anim.unitType === "commando" && anim.soldiers) {
            // 3-Soldier Squad: brisk synchronized leg-stride marching when moving, alert guard breathing when idle!
            anim.soldiers.forEach((s) => {
              if (m.active) {
                const stride = Math.sin(t * 18 + s.phaseOffset) * 0.72;
                s.leftLeg.rotation.x = stride;
                s.rightLeg.rotation.x = -stride;
                s.upperBody.position.y = 0.26 + Math.abs(Math.cos(t * 18 + s.phaseOffset)) * 0.032;
                s.upperBody.rotation.y = Math.sin(t * 9 + s.phaseOffset) * 0.12;
              } else {
                s.leftLeg.rotation.x = THREE.MathUtils.damp(s.leftLeg.rotation.x, 0, 8, dt);
                s.rightLeg.rotation.x = THREE.MathUtils.damp(s.rightLeg.rotation.x, 0, 8, dt);
                s.upperBody.position.y = 0.26 + Math.sin(t * 2.8 + s.phaseOffset) * 0.01;
                s.upperBody.rotation.y = Math.sin(t * 1.1 + s.phaseOffset) * 0.26;
              }
            });
          } else if (anim.unitType === "drone") {
            // Continuous hovering quad-rotor drone with high-speed spinning blades
            if (anim.hoverBody) {
              anim.hoverBody.position.y = 0.62 + Math.sin(t * 3.6 + p) * 0.08 + moveRatio * 0.14;
              anim.hoverBody.rotation.z = Math.sin(t * 2.1 + p) * 0.06;
              anim.hoverBody.rotation.x = m.active ? 0.26 : Math.cos(t * 1.8 + p) * 0.05;
            }
            if (anim.rotors) {
              anim.rotors.forEach((r, idx) => {
                r.rotation.y += dt * (idx % 2 === 0 ? 28 : -28);
              });
            }
          } else if (anim.unitType === "heli") {
            // Continuous hovering assault helicopter with roaring main + tail rotors
            if (anim.hoverBody) {
              anim.hoverBody.position.y = 0.56 + Math.sin(t * 2.9 + p) * 0.075;
              anim.hoverBody.rotation.z = Math.sin(t * 1.7 + p) * 0.055;
            }
            if (anim.mainRotor) {
              anim.mainRotor.rotation.y += dt * (m.active ? 32 : 20);
            }
            if (anim.tailRotor) {
              anim.tailRotor.rotation.x += dt * 36;
            }
          } else if (anim.unitType === "crane") {
            if (anim.wheels && m.active) {
              anim.wheels.forEach((w) => {
                w.rotation.x += dt * 12;
              });
            }
            if (anim.turret) {
              if (rec.craneFocusTimer > 0) {
                rec.craneFocusTimer -= dt;
                const localTarget = rec.craneFocusYaw - rec.facingYaw;
                anim.turret.rotation.y += shortestAngleDelta(anim.turret.rotation.y, localTarget) * (1 - Math.exp(-9 * dt));
              } else {
                const idleSweep = Math.sin(t * 0.75 + p) * 0.35;
                anim.turret.rotation.y = THREE.MathUtils.damp(anim.turret.rotation.y, idleSweep, 4, dt);
              }
            }
            if (anim.hookPivot) {
              anim.hookPivot.rotation.z = Math.sin(t * 3.1 + p) * (rec.craneFocusTimer > 0 ? 0.25 : 0.08);
            }
          }

          // Pulse RTS indicator rings subtly
          if (anim.selectionRing.visible) {
            anim.selectionRing.scale.setScalar(1 + Math.sin(t * 5.2) * 0.045);
          }
          if (anim.siegeRing.visible) {
            anim.siegeRing.scale.setScalar(1 + Math.sin(t * 6.5) * 0.06);
          }
          if (anim.stunHalo.visible) {
            anim.stunHalo.rotation.z = t * 2.4;
            anim.stunHalo.position.y = 1.48 + Math.sin(t * 4.5) * 0.06;
          }
        });

        // 5. Update Expanding Ground Dust / Shockwave Rings
        for (let i = dustEffects.length - 1; i >= 0; i--) {
          const eff = dustEffects[i];
          eff.elapsed += dt;
          const prog = eff.elapsed / eff.duration;
          if (prog >= 1) {
            effectsGroup.remove(eff.mesh);
            (eff.mesh.material as THREE.Material).dispose();
            dustEffects.splice(i, 1);
          } else {
            eff.mesh.scale.setScalar(0.55 + easeOutCubic(prog) * 1.9);
            (eff.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.72;
          }
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        resizeObserver.disconnect();
        controls.removeEventListener("start", cancelCamGoal);
        controls.dispose();
        renderer.domElement.removeEventListener("pointerdown", onPointerDown);
        renderer.domElement.removeEventListener("pointermove", onPointerMove);
        renderer.domElement.removeEventListener("pointerup", onPointerUp);
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);

        if (terrainResult) {
          terrainResult.dispose();
        }
        clearUnitRecords();
        dustEffects.forEach((e) => (e.mesh.material as THREE.Material).dispose());
        targetBeacons.forEach((b) => {
          (b.ringMesh.material as THREE.Material).dispose();
          (b.diamondMesh.material as THREE.Material).dispose();
        });
        beaconRingGeo.dispose();
        beaconFillGeo.dispose();
        beaconDiamondGeo.dispose();
        hexHitGeo.dispose();
        unitHitGeo.dispose();
        invisibleHitMat.dispose();
        dustRingGeo.dispose();
        trailGeo.dispose();
        trailMat.dispose();
        contactShadowTex.dispose();
        armorBumpTex.dispose();
        envRT.dispose();
        renderer.dispose();
        sceneApiRef.current = null;
      };
    }, []);

    // Sync game state / highlights without ever recreating WebGL context
    useEffect(() => {
      sceneApiRef.current?.syncBoardState();
    }, [
      props.encircleState,
      props.selectedBoardHex,
      props.craneMode,
      props.craneTargetHex,
      props.highlightCoords,
      props.validMoveCoords,
      props.craneLiftTargets,
    ]);

    // Sync Classic AoE vs Neon Tactical theme live
    useEffect(() => {
      sceneApiRef.current?.rebuildTheme(props.boardStyle);
    }, [props.boardStyle]);

    if (webglUnavailable) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-300 text-xs font-bold px-4 text-center">
          3D WebGL non disponibile su questo dispositivo. Passa alla vista 2D dal pulsante in alto a destra.
        </div>
      );
    }

    return (
      <div
        ref={mountRef}
        className="w-full h-full relative overflow-hidden select-none"
        aria-label="Encircle 3D Tactical Battlefield"
      />
    );
  }
);

EncircleBoard3D.displayName = "EncircleBoard3D";

export default EncircleBoard3D;
