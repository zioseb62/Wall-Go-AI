import * as THREE from "three";
import {
  HEX_RADIUS_3D,
  createTerrainAlbedoTexture,
  fbmNoise,
  groundHeightAt,
  hexToWorld3D,
  riverCenterX,
} from "./hexMath";

export interface TerrainBuildResult {
  group: THREE.Group;
  waterMesh: THREE.Mesh;
  foliageCanopies: THREE.InstancedMesh[];
  cloudsGroup: THREE.Group;
  birdsGroup: THREE.Group;
  dispose: () => void;
}

/** Deterministic PRNG so the Age of Empires landscape layout stays consistent and scenic */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Builds the continuous Age-of-Empires 3D RTS countryside:
 * - Sculpted flat central battlefield plateau merging organically into sunlit hills & river valley
 * - Subtle etched tactical hex grid across the skirmish clearing
 * - Shimmering river water with animated specular ripples
 * - Instanced multi-tier pine & oak forests, mossy boulders, rustic palisades, stone watchtower ruins
 * - Drifting sunlit clouds & soaring birds over the valley
 */
export function buildAgeOfEmpiresTerrain(
  boardStyle: "classic" | "neon",
  maxAnisotropy: number
): TerrainBuildResult {
  const group = new THREE.Group();
  const isNeon = boardStyle === "neon";
  const disposables: Array<{ dispose: () => void }> = [];
  const rand = mulberry32(20260417);

  // 1. Continuous Sculpted Terrain Mesh (136x136 world units)
  const terrainSize = 136;
  const segments = 112;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segments, segments);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cTmp = new THREE.Color();

  // Biome palette for vertex coloring (multiplied with procedural meadow albedo)
  const colClearing = new THREE.Color(isNeon ? "#2a3e5c" : "#d8e3b0");
  const colTrail = new THREE.Color(isNeon ? "#1d2d44" : "#d4bf8d");
  const colGrassHill = new THREE.Color(isNeon ? "#1b2b44" : "#9db86b");
  const colRockSlope = new THREE.Color(isNeon ? "#324869" : "#8d8a78");
  const colRiverbank = new THREE.Color(isNeon ? "#13293d" : "#a8986b");
  const colRiverbed = new THREE.Color(isNeon ? "#0a1c2e" : "#4b5a44");

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = groundHeightAt(x, z);
    posAttr.setY(i, y);

    const dist = Math.hypot(x, z);
    const rDist = Math.abs(x - riverCenterX(z));
    const nPatch = fbmNoise(x * 0.11 + 2.1, z * 0.11 - 5.3);

    if (y < -0.55) {
      cTmp.copy(colRiverbed).lerp(colRiverbank, THREE.MathUtils.clamp((y + 1.5) / 1.0, 0, 1));
    } else if (dist > 14 && rDist < 8.0 && y < 0.45) {
      cTmp.copy(colRiverbank).lerp(colGrassHill, THREE.MathUtils.smoothstep(rDist, 4.2, 8.0));
    } else if (dist <= 13.8) {
      // Subtle worn dirt skirmish paths radiating through the meadow clearing
      const trailMask = THREE.MathUtils.smoothstep(nPatch, 0.56, 0.78);
      cTmp.copy(colClearing).lerp(colTrail, trailMask * 0.55);
    } else {
      const hillBlend = THREE.MathUtils.smoothstep(y, 0.2, 3.2);
      const rockBlend = THREE.MathUtils.smoothstep(y, 2.5, 6.2);
      cTmp.copy(colClearing).lerp(colGrassHill, hillBlend);
      cTmp.lerp(colRockSlope, rockBlend * 0.85);
    }

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  disposables.push(terrainGeo);

  const albedoTex = createTerrainAlbedoTexture(boardStyle, maxAnisotropy);
  disposables.push(albedoTex);

  const terrainMat = new THREE.MeshStandardMaterial({
    map: albedoTex,
    vertexColors: true,
    roughness: isNeon ? 0.72 : 0.92,
    metalness: isNeon ? 0.18 : 0.02,
  });
  disposables.push(terrainMat);

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Subtle Etched Tactical Hex Grid across the central flat clearing (radius 7 hex rings)
  const hexLineVerts: number[] = [];
  const gridRings = 6;
  const rInner = HEX_RADIUS_3D * 0.985;
  for (let q = -gridRings; q <= gridRings; q++) {
    for (let r = -gridRings; r <= gridRings; r++) {
      if (Math.abs(q + r) > gridRings) continue;
      const { x, z } = hexToWorld3D({ q, r });
      if (Math.hypot(x, z) > 12.8) continue;
      for (let edge = 0; edge < 6; edge++) {
        const a0 = (Math.PI / 180) * (60 * edge - 30);
        const a1 = (Math.PI / 180) * (60 * (edge + 1) - 30);
        hexLineVerts.push(
          x + Math.cos(a0) * rInner,
          0.018,
          z + Math.sin(a0) * rInner,
          x + Math.cos(a1) * rInner,
          0.018,
          z + Math.sin(a1) * rInner
        );
      }
    }
  }
  const hexGridGeo = new THREE.BufferGeometry();
  hexGridGeo.setAttribute("position", new THREE.Float32BufferAttribute(hexLineVerts, 3));
  disposables.push(hexGridGeo);

  const hexGridMat = new THREE.LineBasicMaterial({
    color: isNeon ? 0x38bdf8 : 0xe9e0b8,
    transparent: true,
    opacity: isNeon ? 0.24 : 0.2,
    depthWrite: false,
  });
  disposables.push(hexGridMat);

  const hexGridLines = new THREE.LineSegments(hexGridGeo, hexGridMat);
  group.add(hexGridLines);

  // 3. Shimmering RTS River Plane in the eastern carved valley
  const waterGeo = new THREE.PlaneGeometry(34, 126, 20, 64);
  waterGeo.rotateX(-Math.PI / 2);
  disposables.push(waterGeo);

  const waterMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x0c4a6e : 0x2f7d8c,
    emissive: isNeon ? 0x0369a1 : 0x0d2b33,
    emissiveIntensity: isNeon ? 0.35 : 0.18,
    roughness: 0.16,
    metalness: 0.45,
    transparent: true,
    opacity: 0.86,
  });
  disposables.push(waterMat);

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(22, -0.52, 0);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 4. Instanced Age of Empires Pine & Oak Forest Groves along the outer valley
  const pinePositions: Array<{ x: number; y: number; z: number; s: number; ry: number; tint: THREE.Color }> = [];
  const oakPositions: Array<{ x: number; y: number; z: number; s: number; ry: number; tint: THREE.Color }> = [];
  const rockPositions: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rx: number; ry: number; tint: THREE.Color }> = [];

  for (let i = 0; i < 230; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 15.2 + Math.pow(rand(), 0.78) * 32.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = groundHeightAt(x, z);

    // Keep trees out of the river channel
    if (y < -0.15) continue;
    // Slight clustering using noise
    const forestDensity = fbmNoise(x * 0.13 + 4, z * 0.13 - 2);
    if (forestDensity < 0.36 && radius < 24) continue;

    const s = 0.85 + rand() * 0.48;
    const ry = rand() * Math.PI * 2;
    const hueShift = (rand() - 0.5) * 0.05;
    const lightShift = (rand() - 0.5) * 0.08;

    if (rand() < 0.62) {
      const tint = new THREE.Color(isNeon ? "#155e75" : "#2f5d32");
      tint.offsetHSL(hueShift, 0.04, lightShift);
      pinePositions.push({ x, y, z, s, ry, tint });
    } else {
      const tint = new THREE.Color(isNeon ? "#0e7490" : "#4c7a34");
      tint.offsetHSL(hueShift, 0.05, lightShift);
      oakPositions.push({ x, y, z, s, ry, tint });
    }
  }

  for (let i = 0; i < 64; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 14.8 + rand() * 28.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = groundHeightAt(x, z);
    if (y < -0.8) continue;

    const baseS = 0.45 + rand() * 0.95;
    const tint = new THREE.Color(isNeon ? "#475569" : "#7c7a6f");
    tint.offsetHSL(0, 0, (rand() - 0.5) * 0.14);
    rockPositions.push({
      x,
      y,
      z,
      sx: baseS * (0.85 + rand() * 0.5),
      sy: baseS * (0.55 + rand() * 0.45),
      sz: baseS * (0.85 + rand() * 0.5),
      rx: rand() * 0.6,
      ry: rand() * Math.PI * 2,
      tint,
    });
  }

  const foliageCanopies: THREE.InstancedMesh[] = [];
  const dummy = new THREE.Object3D();

  // Shared wood trunk material
  const trunkMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x334155 : 0x5c3e26,
    roughness: 0.92,
    metalness: 0.02,
  });
  disposables.push(trunkMat);

  // Pine trees (trunk + 3 stacked evergreen cones for genuine AoE pine silhouette)
  if (pinePositions.length > 0) {
    const pineTrunkGeo = new THREE.CylinderGeometry(0.11, 0.2, 1.35, 6);
    pineTrunkGeo.translate(0, 0.65, 0);
    const pineTier1Geo = new THREE.ConeGeometry(0.95, 1.55, 7);
    pineTier1Geo.translate(0, 1.55, 0);
    const pineTier2Geo = new THREE.ConeGeometry(0.75, 1.35, 7);
    pineTier2Geo.translate(0, 2.35, 0);
    const pineTier3Geo = new THREE.ConeGeometry(0.5, 1.05, 7);
    pineTier3Geo.translate(0, 3.05, 0);
    disposables.push(pineTrunkGeo, pineTier1Geo, pineTier2Geo, pineTier3Geo);

    const pineFoliageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.03,
      flatShading: true,
    });
    disposables.push(pineFoliageMat);

    const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pinePositions.length);
    const pineT1 = new THREE.InstancedMesh(pineTier1Geo, pineFoliageMat, pinePositions.length);
    const pineT2 = new THREE.InstancedMesh(pineTier2Geo, pineFoliageMat, pinePositions.length);
    const pineT3 = new THREE.InstancedMesh(pineTier3Geo, pineFoliageMat, pinePositions.length);

    pineTrunks.castShadow = true;
    pineT1.castShadow = true;
    pineT2.castShadow = true;
    pineT3.castShadow = true;
    pineT1.receiveShadow = true;
    pineT2.receiveShadow = true;

    pinePositions.forEach((p, idx) => {
      dummy.position.set(p.x, p.y - 0.08, p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      pineTrunks.setMatrixAt(idx, dummy.matrix);
      pineT1.setMatrixAt(idx, dummy.matrix);
      pineT2.setMatrixAt(idx, dummy.matrix);
      pineT3.setMatrixAt(idx, dummy.matrix);

      pineT1.setColorAt(idx, p.tint);
      pineT2.setColorAt(idx, p.tint.clone().offsetHSL(0, 0, 0.03));
      pineT3.setColorAt(idx, p.tint.clone().offsetHSL(0, 0, 0.06));
    });

    [pineTrunks, pineT1, pineT2, pineT3].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    });
    foliageCanopies.push(pineT2, pineT3);
  }

  // Oak / Broadleaf trees (trunk + twin clustered faceted foliage crowns)
  if (oakPositions.length > 0) {
    const oakTrunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 1.3, 6);
    oakTrunkGeo.translate(0, 0.62, 0);
    const oakCrown1Geo = new THREE.DodecahedronGeometry(0.95, 1);
    oakCrown1Geo.scale(1.08, 0.82, 1.04);
    oakCrown1Geo.translate(0, 1.85, 0);
    const oakCrown2Geo = new THREE.DodecahedronGeometry(0.68, 1);
    oakCrown2Geo.translate(0.42, 2.15, 0.25);
    disposables.push(oakTrunkGeo, oakCrown1Geo, oakCrown2Geo);

    const oakMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
      flatShading: true,
    });
    disposables.push(oakMat);

    const oakTrunks = new THREE.InstancedMesh(oakTrunkGeo, trunkMat, oakPositions.length);
    const oakC1 = new THREE.InstancedMesh(oakCrown1Geo, oakMat, oakPositions.length);
    const oakC2 = new THREE.InstancedMesh(oakCrown2Geo, oakMat, oakPositions.length);

    oakTrunks.castShadow = true;
    oakC1.castShadow = true;
    oakC2.castShadow = true;
    oakC1.receiveShadow = true;

    oakPositions.forEach((p, idx) => {
      dummy.position.set(p.x, p.y - 0.08, p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      oakTrunks.setMatrixAt(idx, dummy.matrix);
      oakC1.setMatrixAt(idx, dummy.matrix);
      oakC2.setMatrixAt(idx, dummy.matrix);
      oakC1.setColorAt(idx, p.tint);
      oakC2.setColorAt(idx, p.tint.clone().offsetHSL(0.015, 0.04, 0.05));
    });

    [oakTrunks, oakC1, oakC2].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    });
    foliageCanopies.push(oakC1, oakC2);
  }

  // Mossy Boulders & Cliff Outcrops
  if (rockPositions.length > 0) {
    const rockGeo = new THREE.DodecahedronGeometry(0.9, 0);
    disposables.push(rockGeo);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.08,
      flatShading: true,
    });
    disposables.push(rockMat);

    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockPositions.length);
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;

    rockPositions.forEach((r, idx) => {
      dummy.position.set(r.x, r.y + r.sy * 0.25, r.z);
      dummy.rotation.set(r.rx, r.ry, 0);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      rockInst.setMatrixAt(idx, dummy.matrix);
      rockInst.setColorAt(idx, r.tint);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
    rockInst.computeBoundingSphere();
    group.add(rockInst);
  }

  // 5. Age-of-Empires Perimeter Landmarks: Rustic Stone Watchtowers & Wooden Palisades
  const stoneMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x334155 : 0x9b9482,
    roughness: 0.88,
    metalness: isNeon ? 0.35 : 0.06,
    flatShading: true,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x0ea5e9 : 0x8f3f2c,
    roughness: 0.72,
    metalness: isNeon ? 0.45 : 0.12,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x475569 : 0x6f4e32,
    roughness: 0.9,
    metalness: 0.04,
  });
  disposables.push(stoneMat, roofMat, woodMat);

  // Build 2 scenic perimeter stone watchtowers on opposite ridges (multi-part composite models!)
  const towerCoords = [
    { x: -17.5, z: -14.2, rot: 0.5 },
    { x: -16.8, z: 16.5, rot: -0.7 },
  ];
  const towerBaseGeo = new THREE.CylinderGeometry(0.95, 1.18, 2.7, 8);
  const towerDeckGeo = new THREE.CylinderGeometry(1.18, 1.05, 0.45, 8);
  const towerRoofGeo = new THREE.ConeGeometry(1.26, 1.25, 8);
  const merlonGeo = new THREE.BoxGeometry(0.32, 0.32, 0.24);
  disposables.push(towerBaseGeo, towerDeckGeo, towerRoofGeo, merlonGeo);

  towerCoords.forEach((tc) => {
    const ty = groundHeightAt(tc.x, tc.z);
    const tower = new THREE.Group();
    tower.position.set(tc.x, ty - 0.15, tc.z);
    tower.rotation.y = tc.rot;

    const base = new THREE.Mesh(towerBaseGeo, stoneMat);
    base.position.y = 1.35;
    base.castShadow = true;
    base.receiveShadow = true;
    tower.add(base);

    const deck = new THREE.Mesh(towerDeckGeo, stoneMat);
    deck.position.y = 2.85;
    deck.castShadow = true;
    tower.add(deck);

    // Battlement merlons
    for (let m = 0; m < 6; m++) {
      const a = (m / 6) * Math.PI * 2;
      const merlon = new THREE.Mesh(merlonGeo, stoneMat);
      merlon.position.set(Math.cos(a) * 1.02, 3.22, Math.sin(a) * 1.02);
      merlon.rotation.y = -a;
      merlon.castShadow = true;
      tower.add(merlon);
    }

    const roof = new THREE.Mesh(towerRoofGeo, roofMat);
    roof.position.y = 3.85;
    roof.castShadow = true;
    tower.add(roof);

    group.add(tower);
  });

  // Rustic wooden palisade stake clusters along valley trails
  const stakeGeo = new THREE.ConeGeometry(0.11, 1.25, 5);
  stakeGeo.translate(0, 0.62, 0);
  disposables.push(stakeGeo);

  const palisadeRuns = [
    { x0: -14.8, z0: -8.5, x1: -16.2, z1: -2.2, count: 16 },
    { x0: 11.2, z0: -14.5, x1: 16.5, z1: -12.0, count: 14 },
    { x0: -5.5, z0: 15.8, x1: 2.2, z1: 16.6, count: 18 },
  ];
  const totalStakes = palisadeRuns.reduce((sum, r) => sum + r.count, 0);
  const stakesInst = new THREE.InstancedMesh(stakeGeo, woodMat, totalStakes);
  stakesInst.castShadow = true;
  stakesInst.receiveShadow = true;
  let stakeIdx = 0;
  palisadeRuns.forEach((run) => {
    for (let k = 0; k < run.count; k++) {
      const t = k / Math.max(1, run.count - 1);
      const x = THREE.MathUtils.lerp(run.x0, run.x1, t) + (rand() - 0.5) * 0.14;
      const z = THREE.MathUtils.lerp(run.z0, run.z1, t) + (rand() - 0.5) * 0.14;
      const y = groundHeightAt(x, z);
      dummy.position.set(x, y - 0.08, z);
      dummy.rotation.set((rand() - 0.5) * 0.08, rand() * Math.PI, (rand() - 0.5) * 0.08);
      dummy.scale.set(0.95 + rand() * 0.25, 0.82 + rand() * 0.35, 0.95 + rand() * 0.25);
      dummy.updateMatrix();
      stakesInst.setMatrixAt(stakeIdx++, dummy.matrix);
    }
  });
  stakesInst.instanceMatrix.needsUpdate = true;
  stakesInst.computeBoundingSphere();
  group.add(stakesInst);

  // 6. Soft drifting high-altitude clouds & soaring valley birds (gives classic RTS living-world feel)
  const cloudsGroup = new THREE.Group();
  const cloudGeo = new THREE.DodecahedronGeometry(1.0, 1);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: isNeon ? 0x1e3a5f : 0xfefdf7,
    roughness: 1.0,
    metalness: 0.0,
    transparent: true,
    opacity: isNeon ? 0.18 : 0.42,
    depthWrite: false,
  });
  disposables.push(cloudGeo, cloudMat);

  for (let c = 0; c < 6; c++) {
    const cluster = new THREE.Group();
    const angle = (c / 6) * Math.PI * 2 + 0.4;
    cluster.position.set(Math.cos(angle) * 28, 17 + (c % 3) * 2.2, Math.sin(angle) * 24);
    for (let puff = 0; puff < 3; puff++) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((puff - 1) * 2.4, (puff === 1 ? 0.55 : 0), (rand() - 0.5) * 1.4);
      m.scale.set(2.4 + rand() * 1.1, 0.85 + rand() * 0.35, 1.7 + rand() * 0.8);
      cluster.add(m);
    }
    cloudsGroup.add(cluster);
  }
  group.add(cloudsGroup);

  const birdsGroup = new THREE.Group();
  const wingGeo = new THREE.BoxGeometry(0.42, 0.03, 0.12);
  const birdMat = new THREE.MeshBasicMaterial({ color: isNeon ? 0x7dd3fc : 0x262925 });
  disposables.push(wingGeo, birdMat);
  for (let b = 0; b < 5; b++) {
    const bird = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat);
    lw.position.x = -0.2;
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.position.x = 0.2;
    bird.add(lw, rw);
    bird.userData = {
      orbitR: 13 + b * 2.8,
      orbitSpeed: 0.14 + (b % 3) * 0.035,
      phase: b * 1.35,
      height: 8.5 + (b % 3) * 1.6,
      lw,
      rw,
    };
    birdsGroup.add(bird);
  }
  group.add(birdsGroup);

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    group,
    waterMesh,
    foliageCanopies,
    cloudsGroup,
    birdsGroup,
    dispose,
  };
}
