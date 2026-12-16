import * as THREE from "three";
import { EncirclePiece, EncircleUnitType } from "../../utils/encircleLogic";
import { HEX_RADIUS_3D, PLINTH_HEIGHT } from "./hexMath";

export interface SoldierRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  upperBody: THREE.Object3D;
  phaseOffset: number;
}

export interface UnitAnimRefs {
  unitType: EncircleUnitType;
  bodyRoot: THREE.Group;
  turret?: THREE.Object3D;
  barrelPivot?: THREE.Object3D;
  radarDish?: THREE.Object3D;
  flagSegments?: THREE.Object3D[];
  wheels?: THREE.Object3D[];
  soldiers?: SoldierRig[];
  hoverBody?: THREE.Object3D;
  rotors?: THREE.Object3D[];
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  boomPivot?: THREE.Object3D;
  hookPivot?: THREE.Object3D;
  selectionRing: THREE.Mesh;
  statusRing: THREE.Mesh;
  stunHalo: THREE.Mesh;
  siegeRing: THREE.Mesh;
  basePhase: number;
}

export interface BuiltUnit3D {
  root: THREE.Group;
  anim: UnitAnimRefs;
  dispose: () => void;
}

export interface FactionColors3D {
  armorMain: number;
  armorDark: number;
  armorTrim: number;
  accentGold: number;
  plinthTop: number;
  plinthRim: number;
  emissive: number;
}

export function getFactionColors3D(
  owner: 1 | 2,
  boardStyle: "classic" | "neon"
): FactionColors3D {
  if (boardStyle === "neon") {
    if (owner === 1) {
      return {
        armorMain: 0x0369a1,
        armorDark: 0x0c2440,
        armorTrim: 0x38bdf8,
        accentGold: 0x7dd3fc,
        plinthTop: 0x102a46,
        plinthRim: 0x38bdf8,
        emissive: 0x0284c7,
      };
    }
    return {
      armorMain: 0xbe123c,
      armorDark: 0x3b0d1b,
      armorTrim: 0xf43f5e,
      accentGold: 0xfda4af,
      plinthTop: 0x36111e,
      plinthRim: 0xf43f5e,
      emissive: 0xe11d48,
    };
  }

  // Classic Age of Empires / Military RTS contrast:
  // Player 1: Royal Olive-Emerald & Burnished Gold
  if (owner === 1) {
    return {
      armorMain: 0x4b6836,
      armorDark: 0x2a3b1f,
      armorTrim: 0xa3c962,
      accentGold: 0xfacc15,
      plinthTop: 0x364a28,
      plinthRim: 0xb7d86e,
      emissive: 0x4d7c0f,
    };
  }

  // Player 2: Imperial Crimson-Iron & Amber-Bronze
  return {
    armorMain: 0x9b2630,
    armorDark: 0x3d1920,
    armorTrim: 0xf87171,
    accentGold: 0xfb923c,
    plinthTop: 0x45222a,
    plinthRim: 0xf87171,
    emissive: 0x991b1b,
  };
}

/**
 * Builds a composite 5-12 part 3D RTS military miniature perched on a beveled
 * hexagonal armored base, with bottom-center pivot at y = 0 and articulated sub-parts
 * for continuous RTS idle & movement animation.
 */
export function buildEncircleUnit3D(
  piece: EncirclePiece,
  boardStyle: "classic" | "neon",
  contactShadowTex: THREE.Texture,
  armorBumpTex: THREE.Texture
): BuiltUnit3D {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const pal = getFactionColors3D(piece.owner, boardStyle);

  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Shared PBR material family with deliberate roughness/metalness contrast (>= 0.25 spread)
  const armorMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.armorMain,
      roughness: 0.48,
      metalness: 0.36,
      bumpMap: armorBumpTex,
      bumpScale: 0.015,
    })
  );
  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262b33,
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  const rubberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x181a1e,
      roughness: 0.92,
      metalness: 0.05,
    })
  );
  const stoneMat = track(
    new THREE.MeshStandardMaterial({
      color: boardStyle === "neon" ? 0x1e293b : 0xb8af99,
      roughness: 0.88,
      metalness: 0.06,
      flatShading: true,
    })
  );
  const accentMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.accentGold,
      roughness: 0.24,
      metalness: 0.84,
      emissive: pal.accentGold,
      emissiveIntensity: boardStyle === "neon" ? 0.35 : 0.08,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.armorTrim,
      roughness: 0.38,
      metalness: 0.45,
    })
  );
  const canopyGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: boardStyle === "neon" ? 0x38bdf8 : 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
    })
  );

  // 1. Grounded soft radial contact shadow directly beneath the hexagonal plinth
  const shadowGeo = track(new THREE.PlaneGeometry(HEX_RADIUS_3D * 2.25, HEX_RADIUS_3D * 2.25));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = 0.012;
  root.add(shadowPlane);

  // 2. Beveled Hexagonal Tactical Command Plinth (pointy-top alignment via rotation.y = 0 in CylinderGeometry(6)!)
  // Wait: CylinderGeometry(r, r, h, 6) vertices start at angle 0 -> (+Z) or (+X)?
  // In Three.js CylinderGeometry, vertex k is at x = r*sin(theta), z = r*cos(theta) where theta = k * PI/3.
  // So k=0 is at (0, +r) -> pointy-top along Z! Matches hexToWorld3D (pointy-top hexes)!
  const plinthBaseGeo = track(
    new THREE.CylinderGeometry(HEX_RADIUS_3D * 0.89, HEX_RADIUS_3D * 0.96, PLINTH_HEIGHT, 6)
  );
  const plinthBaseMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.armorDark,
      roughness: 0.62,
      metalness: 0.45,
      flatShading: true,
    })
  );
  const plinthBase = new THREE.Mesh(plinthBaseGeo, plinthBaseMat);
  plinthBase.position.y = PLINTH_HEIGHT / 2;
  plinthBase.castShadow = true;
  plinthBase.receiveShadow = true;
  root.add(plinthBase);

  const plinthDeckGeo = track(
    new THREE.CylinderGeometry(HEX_RADIUS_3D * 0.81, HEX_RADIUS_3D * 0.84, 0.055, 6)
  );
  const plinthDeckMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.plinthTop,
      roughness: 0.58,
      metalness: 0.28,
      bumpMap: armorBumpTex,
      bumpScale: 0.01,
    })
  );
  const plinthDeck = new THREE.Mesh(plinthDeckGeo, plinthDeckMat);
  plinthDeck.position.y = PLINTH_HEIGHT + 0.018;
  plinthDeck.receiveShadow = true;
  root.add(plinthDeck);

  // Metallic faction rim bevel around top of plinth
  const rimGeo = track(new THREE.RingGeometry(HEX_RADIUS_3D * 0.78, HEX_RADIUS_3D * 0.88, 6));
  rimGeo.rotateX(-Math.PI / 2);
  rimGeo.rotateY(Math.PI / 6); // align RingGeometry (starts +X) with CylinderGeometry (starts +Z)
  const rimMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.plinthRim,
      roughness: 0.3,
      metalness: 0.65,
      emissive: pal.plinthRim,
      emissiveIntensity: boardStyle === "neon" ? 0.55 : 0.14,
      side: THREE.DoubleSide,
    })
  );
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.position.y = PLINTH_HEIGHT + 0.048;
  root.add(rimMesh);

  // 3. RTS Selection / Target / Siege / Stun Indicator Rings (toggled cleanly without GC)
  const makeHexRing = (innerR: number, outerR: number, color: number, yPos: number) => {
    const geo = track(new THREE.RingGeometry(innerR, outerR, 6));
    geo.rotateX(-Math.PI / 2);
    geo.rotateY(Math.PI / 6);
    const mat = track(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yPos;
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  };

  const selectionRing = makeHexRing(HEX_RADIUS_3D * 0.94, HEX_RADIUS_3D * 1.07, 0xfbbf24, 0.045);
  const statusRing = makeHexRing(HEX_RADIUS_3D * 0.92, HEX_RADIUS_3D * 1.06, 0x4ade80, 0.055);
  const siegeRing = makeHexRing(HEX_RADIUS_3D * 0.96, HEX_RADIUS_3D * 1.12, 0xef4444, 0.06);

  const stunGeo = track(new THREE.TorusGeometry(0.55, 0.045, 8, 24));
  stunGeo.rotateX(Math.PI / 2);
  const stunMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
    })
  );
  const stunHalo = new THREE.Mesh(stunGeo, stunMat);
  stunHalo.position.y = PLINTH_HEIGHT + 1.25;
  stunHalo.visible = false;
  root.add(stunHalo);

  // 4. Articulated 3D Unit Miniature Root (sits flush on top of plinth deck)
  const bodyRoot = new THREE.Group();
  bodyRoot.position.y = PLINTH_HEIGHT + 0.045;
  // Face initial army directions across the battlefield (P1 faces +X/+Z, P2 faces -X/-Z)
  bodyRoot.rotation.y = piece.owner === 1 ? Math.PI * 0.25 : -Math.PI * 0.75;
  root.add(bodyRoot);

  // Deterministic animation phase offset per piece id
  let hash = 0;
  for (let i = 0; i < piece.id.length; i++) {
    hash = (hash * 31 + piece.id.charCodeAt(i)) | 0;
  }
  const basePhase = (Math.abs(hash) % 1000) * 0.00628;

  const anim: UnitAnimRefs = {
    unitType: piece.type,
    bodyRoot,
    selectionRing,
    statusRing,
    stunHalo,
    siegeRing,
    basePhase,
  };

  // =========================================================================
  // BESPOKE COMPOSITE 3D RTS MODELS FOR ALL 8 MILITARY UNITS
  // =========================================================================

  if (piece.type === "hq") {
    // QUARTIER GENERALE: Age of Empires Fortified Keep / Tactical Command Citadel
    const baseKeep = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.44, 0.86)), stoneMat);
    baseKeep.position.y = 0.22;
    baseKeep.castShadow = true;
    baseKeep.receiveShadow = true;
    bodyRoot.add(baseKeep);

    // Armored faction bastion belt
    const belt = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.14, 0.92)), armorMat);
    belt.position.y = 0.34;
    belt.castShadow = true;
    bodyRoot.add(belt);

    // 4 Corner Bastion Turrets with golden caps
    const cornerTurretGeo = track(new THREE.CylinderGeometry(0.14, 0.17, 0.56, 8));
    const cornerCapGeo = track(new THREE.ConeGeometry(0.16, 0.18, 8));
    const corners = [
      [-0.4, -0.4],
      [0.4, -0.4],
      [-0.4, 0.4],
      [0.4, 0.4],
    ];
    corners.forEach(([cx, cz]) => {
      const t = new THREE.Mesh(cornerTurretGeo, stoneMat);
      t.position.set(cx, 0.28, cz);
      t.castShadow = true;
      bodyRoot.add(t);

      const cap = new THREE.Mesh(cornerCapGeo, armorMat);
      cap.position.set(cx, 0.64, cz);
      cap.castShadow = true;
      bodyRoot.add(cap);
    });

    // Central upper command bunker + illuminated war-room skylight
    const upperKeep = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.28, 0.52)), armorMat);
    upperKeep.position.y = 0.58;
    upperKeep.castShadow = true;
    bodyRoot.add(upperKeep);

    const skylight = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 6)), accentMat);
    skylight.position.y = 0.76;
    bodyRoot.add(skylight);

    // Rotating Tactical Radar Dish on one side
    const radarGroup = new THREE.Group();
    radarGroup.position.set(-0.22, 0.74, 0.18);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.035, 0.18, 6)), darkMetalMat);
    mast.position.y = 0.08;
    radarGroup.add(mast);
    const dish = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.04, 0.06, 10)),
      trimMat
    );
    dish.position.set(0, 0.2, 0.03);
    dish.rotation.x = Math.PI * 0.35;
    radarGroup.add(dish);
    bodyRoot.add(radarGroup);
    anim.radarDish = radarGroup;

    // Tall Command Flagpole + 3-Segment Articulated Fluttering War Banner!
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.03, 0.92, 6)), accentMat);
    pole.position.set(0.16, 0.92, -0.14);
    pole.castShadow = true;
    bodyRoot.add(pole);

    const finial = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.06, 0)), accentMat);
    finial.position.set(0.16, 1.4, -0.14);
    bodyRoot.add(finial);

    const flagMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.accentGold,
        emissive: pal.emissive,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        metalness: 0.15,
        side: THREE.DoubleSide,
      })
    );
    const flagSegments: THREE.Object3D[] = [];
    let parentObj: THREE.Object3D = bodyRoot;
    const segGeo = track(new THREE.BoxGeometry(0.17, 0.22, 0.02));
    segGeo.translate(0.085, 0, 0);
    for (let s = 0; s < 3; s++) {
      const pivot = new THREE.Group();
      if (s === 0) {
        pivot.position.set(0.17, 1.24, -0.14);
      } else {
        pivot.position.set(0.165, 0, 0);
      }
      const segMesh = new THREE.Mesh(segGeo, s === 1 ? armorMat : flagMat);
      segMesh.scale.y = 1 - s * 0.14;
      segMesh.castShadow = true;
      pivot.add(segMesh);
      parentObj.add(pivot);
      flagSegments.push(pivot);
      parentObj = pivot;
    }
    anim.flagSegments = flagSegments;
  } else if (piece.type === "tank") {
    // CARRO ARMATO: Heavy Armored Main Battle Tank with Sweeping Turret
    const treadGeo = track(new THREE.BoxGeometry(0.24, 0.24, 1.06));
    const wheelGeo = track(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 8));
    wheelGeo.rotateZ(Math.PI / 2);

    [-0.36, 0.36].forEach((tx) => {
      const tread = new THREE.Mesh(treadGeo, rubberMat);
      tread.position.set(tx, 0.13, 0);
      tread.castShadow = true;
      tread.receiveShadow = true;
      bodyRoot.add(tread);

      const skirt = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.14, 1.0)), armorMat);
      skirt.position.set(tx + (tx < 0 ? -0.12 : 0.12), 0.19, 0);
      bodyRoot.add(skirt);

      for (let w = -1.5; w <= 1.5; w += 1) {
        const wheel = new THREE.Mesh(wheelGeo, darkMetalMat);
        wheel.position.set(tx, 0.1, w * 0.27);
        bodyRoot.add(wheel);
      }
    });

    // Main sloped armored chassis hull
    const hull = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.24, 0.94)), armorMat);
    hull.position.set(0, 0.24, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    bodyRoot.add(hull);

    const glacis = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.12, 0.26)), trimMat);
    glacis.position.set(0, 0.29, 0.42);
    glacis.rotation.x = 0.42;
    bodyRoot.add(glacis);

    // Independently Sweeping Armored Turret + Rifled Cannon
    const turret = new THREE.Group();
    turret.position.set(0, 0.42, -0.02);

    const turretBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.29, 0.34, 0.22, 6)), armorMat);
    turretBody.castShadow = true;
    turret.add(turretBody);

    const hatch = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 8)), accentMat);
    hatch.position.set(-0.08, 0.13, -0.06);
    turret.add(hatch);

    const mantlet = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.16)), darkMetalMat);
    mantlet.position.set(0, 0.01, 0.28);
    turret.add(mantlet);

    const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.056, 0.74, 8)), darkMetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, 0.64);
    barrel.castShadow = true;
    turret.add(barrel);

    const muzzle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.062, 0.1, 8)), accentMat);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.02, 1.0);
    turret.add(muzzle);

    const antenna = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.014, 0.44, 5)), darkMetalMat);
    antenna.position.set(0.16, 0.28, -0.18);
    turret.add(antenna);

    bodyRoot.add(turret);
    anim.turret = turret;
  } else if (piece.type === "recon") {
    // RICOGNITORE: Fast Armored Scout Jeep with Spinning Wheels & Recon Radar
    const wheels: THREE.Object3D[] = [];
    const wheelGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 0.13, 12));
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = track(new THREE.CylinderGeometry(0.07, 0.07, 0.15, 6));
    hubGeo.rotateZ(Math.PI / 2);

    const wheelPositions = [
      [-0.36, 0.16, 0.34],
      [0.36, 0.16, 0.34],
      [-0.36, 0.16, -0.34],
      [0.36, 0.16, -0.34],
    ];
    wheelPositions.forEach(([wx, wy, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(wheelGeo, rubberMat);
      tire.castShadow = true;
      const hub = new THREE.Mesh(hubGeo, accentMat);
      wg.add(tire, hub);
      bodyRoot.add(wg);
      wheels.push(wg);
    });
    anim.wheels = wheels;

    // Armored scout chassis + sloped front hood
    const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.2, 0.98)), armorMat);
    chassis.position.set(0, 0.26, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    bodyRoot.add(chassis);

    const hood = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.14, 0.36)), trimMat);
    hood.position.set(0, 0.38, 0.27);
    hood.rotation.x = 0.14;
    hood.castShadow = true;
    bodyRoot.add(hood);

    // Twin warm headlights
    const lampMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    const lampGeo = track(new THREE.SphereGeometry(0.05, 8, 8));
    [-0.19, 0.19].forEach((lx) => {
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(lx, 0.31, 0.49);
      bodyRoot.add(lamp);
    });

    // Sloped armored windshield + tactical roll cage
    const windshield = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.2, 0.05)), canopyGlassMat);
    windshield.position.set(0, 0.48, 0.08);
    windshield.rotation.x = -0.38;
    bodyRoot.add(windshield);

    const rollBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.05, 0.38)), darkMetalMat);
    rollBar.position.set(0, 0.62, -0.14);
    bodyRoot.add(rollBar);

    // Scout driver helmet inside cab
    const helmet = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), accentMat);
    helmet.position.set(0, 0.5, -0.08);
    bodyRoot.add(helmet);

    // Spinning Roof Recon Radar Dish
    const radarGroup = new THREE.Group();
    radarGroup.position.set(0, 0.66, -0.2);
    const rPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.18, 6)), darkMetalMat);
    rPole.position.y = 0.09;
    radarGroup.add(rPole);
    const rBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.07, 0.05)), accentMat);
    rBar.position.y = 0.2;
    radarGroup.add(rBar);
    bodyRoot.add(radarGroup);
    anim.radarDish = radarGroup;
  } else if (piece.type === "mortar") {
    // ARTIGLIERIA: Heavy Siege Howitzer / Artillery Carriage with Elevating Cannon
    const carriage = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.22, 0.78)), armorMat);
    carriage.position.set(0, 0.2, -0.05);
    carriage.castShadow = true;
    bodyRoot.add(carriage);

    // Heavy armored wheels on sides
    const bigWheelGeo = track(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12));
    bigWheelGeo.rotateZ(Math.PI / 2);
    [-0.4, 0.4].forEach((wx) => {
      const w = new THREE.Mesh(bigWheelGeo, rubberMat);
      w.position.set(wx, 0.22, 0.05);
      w.castShadow = true;
      bodyRoot.add(w);
      const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 6)), accentMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.22, 0.05);
      bodyRoot.add(rim);
    });

    // Rear recoil stabilizer spades
    [-0.26, 0.26].forEach((sx) => {
      const trail = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.08, 0.44)), darkMetalMat);
      trail.position.set(sx, 0.1, -0.48);
      trail.rotation.x = 0.28;
      bodyRoot.add(trail);
    });

    // Angled armored gun shield
    const shield = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.42, 0.08)), trimMat);
    shield.position.set(0, 0.44, 0.22);
    shield.rotation.x = -0.22;
    shield.castShadow = true;
    bodyRoot.add(shield);

    // Brass ammunition crate at rear
    const ammoBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.16, 0.2)), accentMat);
    ammoBox.position.set(0, 0.36, -0.32);
    bodyRoot.add(ammoBox);

    // Elevating Heavy Siege Howitzer Barrel Pivot
    const barrelPivot = new THREE.Group();
    barrelPivot.position.set(0, 0.42, 0.04);
    barrelPivot.rotation.x = -0.58; // classic high-angle artillery stance!

    const breech = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.22, 0.28)), darkMetalMat);
    breech.castShadow = true;
    barrelPivot.add(breech);

    const tube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 0.84, 10)), darkMetalMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.02, 0.46);
    tube.castShadow = true;
    barrelPivot.add(tube);

    const ring = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.115, 0.11, 10)), accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.02, 0.85);
    barrelPivot.add(ring);

    bodyRoot.add(barrelPivot);
    anim.barrelPivot = barrelPivot;
  } else if (piece.type === "commando") {
    // COMMANDO: Age-of-Empires 3-Soldier Tactical Strike Squad with Marching Stride!
    const soldiers: SoldierRig[] = [];
    const squadCoords = [
      { x: 0, z: 0.3, scale: 1.08, phase: 0 },
      { x: -0.34, z: -0.2, scale: 0.98, phase: 2.1 },
      { x: 0.34, z: -0.2, scale: 0.98, phase: 4.2 },
    ];

    const legGeo = track(new THREE.BoxGeometry(0.08, 0.26, 0.09));
    legGeo.translate(0, -0.13, 0);
    const torsoGeo = track(new THREE.BoxGeometry(0.22, 0.26, 0.15));
    const packGeo = track(new THREE.BoxGeometry(0.16, 0.2, 0.1));
    const headGeo = track(new THREE.SphereGeometry(0.09, 10, 8));
    const helmetGeo = track(new THREE.SphereGeometry(0.108, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.58));
    const rifleGeo = track(new THREE.BoxGeometry(0.045, 0.06, 0.42));

    const skinMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6be9a,
        roughness: 0.78,
        metalness: 0.02,
      })
    );

    squadCoords.forEach((sc) => {
      const sg = new THREE.Group();
      sg.position.set(sc.x, 0, sc.z);
      sg.scale.setScalar(sc.scale);

      const leftLeg = new THREE.Mesh(legGeo, darkMetalMat);
      leftLeg.position.set(-0.055, 0.26, 0);
      leftLeg.castShadow = true;

      const rightLeg = new THREE.Mesh(legGeo, darkMetalMat);
      rightLeg.position.set(0.055, 0.26, 0);
      rightLeg.castShadow = true;

      const upperBody = new THREE.Group();
      upperBody.position.y = 0.26;

      const torso = new THREE.Mesh(torsoGeo, armorMat);
      torso.position.y = 0.13;
      torso.castShadow = true;
      upperBody.add(torso);

      const chestPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.14, 0.17)), trimMat);
      chestPlate.position.y = 0.16;
      upperBody.add(chestPlate);

      const pack = new THREE.Mesh(packGeo, darkMetalMat);
      pack.position.set(0, 0.15, -0.11);
      upperBody.add(pack);

      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 0.34;
      upperBody.add(head);

      const helmet = new THREE.Mesh(helmetGeo, sc.phase === 0 ? accentMat : armorMat);
      helmet.position.y = 0.35;
      helmet.castShadow = true;
      upperBody.add(helmet);

      const rifle = new THREE.Mesh(rifleGeo, darkMetalMat);
      rifle.position.set(0.12, 0.16, 0.18);
      rifle.rotation.y = -0.15;
      rifle.castShadow = true;
      upperBody.add(rifle);

      sg.add(leftLeg, rightLeg, upperBody);
      bodyRoot.add(sg);

      soldiers.push({
        group: sg,
        leftLeg,
        rightLeg,
        upperBody,
        phaseOffset: sc.phase,
      });
    });
    anim.soldiers = soldiers;
  } else if (piece.type === "drone") {
    // DRONE (Expansion): Hovering Quad-Rotor Tactical Drone with 4 Spinning Propellers
    // Landing pad ring on plinth deck
    const pad = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.42, 0.04, 8)), darkMetalMat);
    pad.position.y = 0.02;
    bodyRoot.add(pad);

    const hoverBody = new THREE.Group();
    hoverBody.position.y = 0.62;

    const core = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 1)), armorMat);
    core.scale.set(1.0, 0.52, 1.25);
    core.castShadow = true;
    hoverBody.add(core);

    const topCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.17, 0.09, 6)), accentMat);
    topCap.position.y = 0.11;
    hoverBody.add(topCap);

    // Glowing camera gimbal pod underneath
    const camPod = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 8)), canopyGlassMat);
    camPod.position.set(0, -0.11, 0.12);
    hoverBody.add(camPod);

    const rotors: THREE.Object3D[] = [];
    const armGeo = track(new THREE.BoxGeometry(0.055, 0.04, 0.56));
    const shroudGeo = track(new THREE.TorusGeometry(0.2, 0.026, 6, 16));
    shroudGeo.rotateX(Math.PI / 2);
    const bladeGeo = track(new THREE.BoxGeometry(0.34, 0.015, 0.045));
    const discGeo = track(new THREE.CircleGeometry(0.18, 14));
    discGeo.rotateX(-Math.PI / 2);
    const discMat = track(
      new THREE.MeshBasicMaterial({
        color: pal.accentGold,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const armAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75];
    armAngles.forEach((ang) => {
      const arm = new THREE.Mesh(armGeo, darkMetalMat);
      arm.position.set(Math.sin(ang) * 0.24, 0.02, Math.cos(ang) * 0.24);
      arm.rotation.y = ang;
      hoverBody.add(arm);

      const rx = Math.sin(ang) * 0.45;
      const rz = Math.cos(ang) * 0.45;

      const shroud = new THREE.Mesh(shroudGeo, trimMat);
      shroud.position.set(rx, 0.06, rz);
      hoverBody.add(shroud);

      const rotorHub = new THREE.Group();
      rotorHub.position.set(rx, 0.08, rz);
      const b1 = new THREE.Mesh(bladeGeo, accentMat);
      const b2 = new THREE.Mesh(bladeGeo, accentMat);
      b2.rotation.y = Math.PI / 2;
      const blurDisc = new THREE.Mesh(discGeo, discMat);
      blurDisc.position.y = 0.005;
      rotorHub.add(b1, b2, blurDisc);
      hoverBody.add(rotorHub);
      rotors.push(rotorHub);
    });

    bodyRoot.add(hoverBody);
    anim.hoverBody = hoverBody;
    anim.rotors = rotors;
  } else if (piece.type === "heli") {
    // ELICOTTERO (Expansion): Airborne Assault Gunship Helicopter with Spinning Rotors
    const hoverBody = new THREE.Group();
    hoverBody.position.y = 0.56;

    // Landing skids
    const skidGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6));
    skidGeo.rotateX(Math.PI / 2);
    [-0.22, 0.22].forEach((sx) => {
      const skid = new THREE.Mesh(skidGeo, darkMetalMat);
      skid.position.set(sx, -0.22, 0.04);
      hoverBody.add(skid);
      const strut = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 5)), darkMetalMat);
      strut.position.set(sx * 0.85, -0.14, 0.04);
      hoverBody.add(strut);
    });

    // Sculpted gunship fuselage
    const fuselage = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.28, 0.68)), armorMat);
    fuselage.position.set(0, 0.02, 0.06);
    fuselage.castShadow = true;
    hoverBody.add(fuselage);

    // Glossy forward cockpit canopy
    const canopy = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 10, 8)), canopyGlassMat);
    canopy.scale.set(0.95, 0.74, 1.28);
    canopy.position.set(0, 0.04, 0.36);
    hoverBody.add(canopy);

    // Twin stub wings & side rocket pods
    const wing = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.05, 0.18)), trimMat);
    wing.position.set(0, 0.02, 0.06);
    hoverBody.add(wing);

    const podGeo = track(new THREE.CylinderGeometry(0.065, 0.065, 0.3, 8));
    podGeo.rotateX(Math.PI / 2);
    [-0.36, 0.36].forEach((px) => {
      const pod = new THREE.Mesh(podGeo, accentMat);
      pod.position.set(px, -0.02, 0.1);
      hoverBody.add(pod);
    });

    // Tapered tail boom & vertical stabilizer
    const tailBoom = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.085, 0.74, 7)), armorMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 0.07, -0.58);
    tailBoom.castShadow = true;
    hoverBody.add(tailBoom);

    const tailFin = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.28, 0.16)), trimMat);
    tailFin.position.set(0, 0.18, -0.9);
    tailFin.rotation.x = -0.25;
    hoverBody.add(tailFin);

    // Spinning Vertical Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.055, 0.22, -0.92);
    const tBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.015, 0.28, 0.04)), accentMat);
    const tBlade2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.015, 0.04, 0.28)), accentMat);
    tailRotor.add(tBlade, tBlade2);
    hoverBody.add(tailRotor);

    // Mast & Large Spinning 4-Blade Overhead Main Rotor
    const rotorMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.045, 0.18, 6)), darkMetalMat);
    rotorMast.position.set(0, 0.23, 0.04);
    hoverBody.add(rotorMast);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 0.32, 0.04);
    const mainBladeGeo = track(new THREE.BoxGeometry(1.42, 0.018, 0.08));
    const mb1 = new THREE.Mesh(mainBladeGeo, darkMetalMat);
    const mb2 = new THREE.Mesh(mainBladeGeo, darkMetalMat);
    mb2.rotation.y = Math.PI / 2;
    const hubCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8)), accentMat);
    const rotorBlur = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.7, 20)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    rotorBlur.rotation.x = -Math.PI / 2;
    rotorBlur.position.y = -0.01;
    mainRotor.add(mb1, mb2, hubCap, rotorBlur);
    hoverBody.add(mainRotor);

    bodyRoot.add(hoverBody);
    anim.hoverBody = hoverBody;
    anim.mainRotor = mainRotor;
    anim.tailRotor = tailRotor;
  } else if (piece.type === "crane") {
    // GRU DI RECUPERO (Expansion): 6-Wheel Heavy Tactical Recovery Crane with Articulated Boom & Hook
    const wheels: THREE.Object3D[] = [];
    const wheelGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 10));
    wheelGeo.rotateZ(Math.PI / 2);
    [-0.36, 0.36].forEach((wx) => {
      [-0.38, 0, 0.38].forEach((wz) => {
        const w = new THREE.Mesh(wheelGeo, rubberMat);
        w.position.set(wx, 0.14, wz);
        w.castShadow = true;
        bodyRoot.add(w);
        wheels.push(w);
      });
    });
    anim.wheels = wheels;

    // Flatbed truck chassis + armored cab
    const flatbed = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.16, 1.06)), armorMat);
    flatbed.position.set(0, 0.22, 0);
    flatbed.castShadow = true;
    bodyRoot.add(flatbed);

    const cab = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.28, 0.34)), trimMat);
    cab.position.set(0, 0.42, 0.34);
    cab.castShadow = true;
    bodyRoot.add(cab);

    const cabGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.14, 0.04)), canopyGlassMat);
    cabGlass.position.set(0, 0.45, 0.51);
    bodyRoot.add(cabGlass);

    // Rotating Crane Turret + Elevated Boom Arm + Swinging Winch Hook
    const craneTurret = new THREE.Group();
    craneTurret.position.set(0, 0.32, -0.18);

    const turntable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.26, 0.14, 8)), darkMetalMat);
    turntable.position.y = 0.07;
    craneTurret.add(turntable);

    const counterweight = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.22, 0.22)), accentMat);
    counterweight.position.set(0, 0.22, -0.18);
    counterweight.castShadow = true;
    craneTurret.add(counterweight);

    const boomPivot = new THREE.Group();
    boomPivot.position.set(0, 0.22, 0.02);
    boomPivot.rotation.x = -0.68;

    const boomArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.13, 0.92)), accentMat);
    boomArm.position.set(0, 0, 0.44);
    boomArm.castShadow = true;
    boomPivot.add(boomArm);

    const boomTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.16, 0.14)), darkMetalMat);
    boomTip.position.set(0, 0, 0.9);
    boomPivot.add(boomTip);

    // Hanging winch cable & hook (counter-rotated so cable hangs straight down!)
    const hookPivot = new THREE.Group();
    hookPivot.position.set(0, -0.02, 0.9);
    hookPivot.rotation.x = 0.68;

    const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 5)), darkMetalMat);
    cable.position.y = -0.18;
    hookPivot.add(cable);

    const hookBlock = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.11, 0.09)), accentMat);
    hookBlock.position.y = -0.38;
    hookPivot.add(hookBlock);

    const hookCurve = new THREE.Mesh(track(new THREE.TorusGeometry(0.06, 0.02, 6, 10, Math.PI * 1.4)), darkMetalMat);
    hookCurve.position.y = -0.47;
    hookCurve.rotation.z = Math.PI * 0.8;
    hookPivot.add(hookCurve);

    boomPivot.add(hookPivot);
    craneTurret.add(boomPivot);
    bodyRoot.add(craneTurret);

    anim.turret = craneTurret;
    anim.boomPivot = boomPivot;
    anim.hookPivot = hookPivot;
  }

  return {
    root,
    anim,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
