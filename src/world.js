import * as THREE from 'three';
import {
  createBrickTexture,
  createDirtRoadTexture,
  createGrassTexture,
  createLaptopScreenTexture,
  createNoticeBoardTexture,
  createPlasterTexture,
  createSignTexture,
  createTileFloorTexture,
  createTinRoofTexture
} from './textures.js';

// Key world coordinates exported for missions & minimap
export const WORLD = {
  officeSpawn: { x: 0, y: 0.08, z: -4.2 },
  officeDesk: { x: 0, z: -6.8 },
  fanPos: { x: -4.5, z: -8.6 },
  bikeSpawn: { x: 4.5, z: 6.5, rotY: 0 }, // facing +Z toward tapri
  tapriPos: { x: 0, z: 93 },
  tapriCheckpoint: { x: 0, y: 0, z: 86.2, r: 4.8 },
  pradhanHouseCenter: { x: -58, z: 26 },
  pradhanTerraceY: 3.85,
  pradhanSeat: { x: -61.5, y: 3.85, z: 25.5 },
  pradhanCheckpoint: { x: -57, y: 3.85, z: 26, r: 4.4 },
  waterTowerCheckpoint: { x: 24, y: 0, z: -6, r: 5.5 },
  bhutaPos: { x: 58, y: 0, z: 52 },
  bhutaCheckpoint: { x: 50, y: 0, z: 52, r: 6.2 },
  officeCheckpoint: { x: 0, y: 0, z: 3, r: 5.8 },
  bounds: 112
};

export function buildWorld(scene) {
  const colliders = []; // { minX, maxX, minZ, maxZ, maxY, type, active }
  const hardObstacles = []; // Extra drums/barriers enabled on Hard & Extreme levels
  const animated = {
    fanBlades: null,
    fanHead: null,
    steamPuffs: [],
    fireflies: null,
    checkpointRing: null,
    checkpointBeacon: null,
    guideArrows: [],
    lanternLight: null,
    lanternMesh: null
  };

  const addBoxCollider = (cx, cz, w, d, maxY = 10, type = 'house') => {
    const col = {
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      maxY,
      type,
      active: true
    };
    colliders.push(col);
    return col;
  };

  const grassTex = createGrassTexture();
  const roadTex = createDirtRoadTexture();
  const creamWallTex = createPlasterTexture('#efd8b0', '#c8a675');
  const mustardWallTex = createPlasterTexture('#dfb25c', '#b78939');
  const terraWallTex = createPlasterTexture('#c97a4f', '#9c5431');
  const brickTex = createBrickTexture();
  const floorTex = createTileFloorTexture();
  const tinTex = createTinRoofTexture();

  // ---- Ground ----
  const groundGeo = new THREE.PlaneGeometry(340, 340);
  const groundMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- Sandy Dirt Roads ----
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.92 });
  const addRoad = (x, z, w, l, rotY = 0) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, l), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = rotY;
    r.position.set(x, 0.025, z);
    r.receiveShadow = true;
    scene.add(r);
  };
  // Main N-S road (Office to Tapri)
  addRoad(0, 44, 10.5, 96);
  // Courtyard apron
  addRoad(0, 4, 24, 18);
  // Road West to Pradhan Ji's house
  addRoad(-27, 26, 56, 9);
  // Plaza in front of Pradhan Ji's house & staircase
  addRoad(-44, 34, 22, 16);
  // Road East to Bhuta Ped
  addRoad(30, 52, 62, 8.5);
  // Scenic diagonal dirt loop from Tapri back toward Pradhan road
  const loopRoad = new THREE.Mesh(new THREE.PlaneGeometry(8, 66), roadMat);
  loopRoad.rotation.x = -Math.PI / 2;
  loopRoad.rotation.z = Math.PI * 0.24;
  loopRoad.position.set(-28, 0.022, 62);
  loopRoad.receiveShadow = true;
  scene.add(loopRoad);

  // Mustard & golden crop fields flanking village
  const fieldMat = new THREE.MeshStandardMaterial({ color: '#d4b429', roughness: 0.95 });
  const greenFieldMat = new THREE.MeshStandardMaterial({ color: '#4f7d2f', roughness: 0.96 });
  [
    { x: -34, z: -26, w: 38, d: 28, m: fieldMat },
    { x: 38, z: -38, w: 36, d: 26, m: greenFieldMat },
    { x: 42, z: 96, w: 42, d: 28, m: fieldMat },
    { x: -46, z: 96, w: 34, d: 26, m: greenFieldMat }
  ].forEach((f) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.d), f.m);
    m.rotation.x = -Math.PI / 2;
    m.position.set(f.x, 0.02, f.z);
    m.receiveShadow = true;
    scene.add(m);
  });

  // ---- PANCHAYAT OFFICE (x:0, z:-6, wide front opening at z:-1) ----
  const officeGroup = new THREE.Group();
  const officeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 0.16, 10.4),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })
  );
  officeFloor.position.set(0, 0, -6);
  officeFloor.receiveShadow = true;
  officeGroup.add(officeFloor);

  const offWallMat = new THREE.MeshStandardMaterial({ map: creamWallTex, roughness: 0.9 });
  const greenTrimMat = new THREE.MeshStandardMaterial({ color: '#1b6d46', roughness: 0.78 });
  const redTrimMat = new THREE.MeshStandardMaterial({ color: '#a8362a', roughness: 0.78 });

  // Back wall
  const backW = new THREE.Mesh(new THREE.BoxGeometry(13.2, 4.1, 0.4), offWallMat);
  backW.position.set(0, 2.05, -11);
  backW.castShadow = true;
  backW.receiveShadow = true;
  officeGroup.add(backW);
  addBoxCollider(0, -11, 13.4, 0.6);

  // Left & Right walls
  [-6.4, 6.4].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.1, 10.4), offWallMat);
    sw.position.set(wx, 2.05, -6);
    sw.castShadow = true;
    sw.receiveShadow = true;
    officeGroup.add(sw);
    addBoxCollider(wx, -6, 0.6, 10.4);
  });

  // Front wall split around wide 4.8m doorway
  [-4.4, 4.4].forEach((wx) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.1, 0.4), offWallMat);
    fw.position.set(wx, 2.05, -1);
    fw.castShadow = true;
    fw.receiveShadow = true;
    officeGroup.add(fw);
    addBoxCollider(wx, -1, 4.4, 0.6);
  });
  // Door lintel
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.95, 0.42), offWallMat);
  lintel.position.set(0, 3.62, -1);
  officeGroup.add(lintel);

  // Roof overhang & green parapet trim
  const offRoof = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.35, 11.8), new THREE.MeshStandardMaterial({ color: '#b9a68c', roughness: 0.9 }));
  offRoof.position.set(0, 4.25, -5.8);
  offRoof.castShadow = true;
  offRoof.receiveShadow = true;
  officeGroup.add(offRoof);

  const offBand = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.32, 0.48), greenTrimMat);
  offBand.position.set(0, 4.5, 0.05);
  officeGroup.add(offBand);

  // Panchayat Office Signboard
  const officeSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.45, 0.16),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('ग्राम पंचायत कार्यालय फुलेरा', 'GRAM PANCHAYAT PHULERA')
    })
  );
  officeSign.position.set(0, 5.15, 0.12);
  officeSign.castShadow = true;
  officeGroup.add(officeSign);

  // Sachiv Ji's green desk + laptop + red register + yellow thermos
  const deskMat = new THREE.MeshStandardMaterial({ color: '#27664e', roughness: 0.68 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.2), deskMat);
  deskTop.position.set(0, 0.92, -7.2);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  officeGroup.add(deskTop);
  [[-1.15, -6.7], [1.15, -6.7], [-1.15, -7.7], [1.15, -7.7]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), deskMat);
    leg.position.set(lx, 0.45, lz);
    officeGroup.add(leg);
  });
  addBoxCollider(0, -7.2, 2.7, 1.35, 1.2);

  // Laptop
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.46), new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.5, roughness: 0.4 }));
  laptopBase.position.set(-0.25, 1.0, -7.15);
  officeGroup.add(laptopBase);
  const laptopLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.44, 0.04),
    new THREE.MeshStandardMaterial({ map: createLaptopScreenTexture(), emissive: '#1e3a34', emissiveIntensity: 0.35 })
  );
  laptopLid.position.set(-0.25, 1.22, -7.36);
  laptopLid.rotation.x = -0.18;
  officeGroup.add(laptopLid);

  // Red Panchayat Register & yellow thermos
  const register = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.58), new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.8 }));
  register.position.set(0.65, 1.01, -7.1);
  register.rotation.y = 0.15;
  officeGroup.add(register);

  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.42, 12), new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35 }));
  thermos.position.set(0.95, 1.18, -7.45);
  officeGroup.add(thermos);

  // White plastic chairs helper
  const makePlasticChair = (x, z, rotY = 0) => {
    const ch = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: 0.55 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.54), mat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.07), mat);
    back.position.set(0, 0.76, -0.24);
    back.rotation.x = -0.12;
    back.castShadow = true;
    ch.add(back);
    [[-0.23, -0.22], [0.23, -0.22], [-0.23, 0.22], [0.23, 0.22]].forEach(([cx, cz]) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), mat);
      l.position.set(cx, 0.23, cz);
      ch.add(l);
    });
    ch.position.set(x, 0.08, z);
    ch.rotation.y = rotY;
    return ch;
  };
  officeGroup.add(makePlasticChair(0, -8.35, 0));
  officeGroup.add(makePlasticChair(-2.2, -5.8, Math.PI - 0.35));
  officeGroup.add(makePlasticChair(2.1, -5.9, Math.PI + 0.3));
  officeGroup.add(makePlasticChair(4.5, -8.6, -0.4));

  // Notice Board & Red-curtained Window
  const noticeBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.35, 0.08),
    new THREE.MeshStandardMaterial({ map: createNoticeBoardTexture(), roughness: 0.8 })
  );
  noticeBoard.position.set(-2.9, 2.35, -10.75);
  officeGroup.add(noticeBoard);

  // Red curtain window on back wall
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 0.14), new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.7 }));
  winFrame.position.set(2.9, 2.3, -10.76);
  officeGroup.add(winFrame);
  const curtainMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.9 });
  [-0.68, 0.68].forEach((ox) => {
    const cur = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.65, 0.08), curtainMat);
    cur.position.set(2.9 + ox, 2.25, -10.66);
    officeGroup.add(cur);
  });

  // Metal Almirah
  const almirah = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.75), new THREE.MeshStandardMaterial({ color: '#5c6b73', metalness: 0.45, roughness: 0.5 }));
  almirah.position.set(5.2, 1.28, -9.9);
  almirah.castShadow = true;
  officeGroup.add(almirah);
  addBoxCollider(5.2, -9.9, 1.6, 0.9);

  // Clay Matka (water pot) + bucket
  const matka = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), new THREE.MeshStandardMaterial({ color: '#b85c38', roughness: 0.92 }));
  matka.position.set(-5.3, 0.72, -3.5);
  matka.castShadow = true;
  officeGroup.add(matka);
  const matkaStand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 10), new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.9 }));
  matkaStand.position.set(-5.3, 0.29, -3.5);
  officeGroup.add(matkaStand);

  // Iconic squeaking Pedestal Fan ("chui-chui"!)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(WORLD.fanPos.x, 0.08, WORLD.fanPos.z);
  const fanMetal = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.3, roughness: 0.4 });
  const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.14, 14), fanMetal);
  fanBase.position.y = 0.07;
  fanGroup.add(fanBase);
  const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.45, 10), fanMetal);
  fanPole.position.y = 0.8;
  fanGroup.add(fanPole);
  const fanHead = new THREE.Group();
  fanHead.position.y = 1.55;
  const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 12), fanMetal);
  fanMotor.rotation.x = Math.PI / 2;
  fanHead.add(fanMotor);
  const fanCage = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 8, 18), fanMetal);
  fanCage.position.z = 0.16;
  fanHead.add(fanCage);
  const fanBlades = new THREE.Group();
  fanBlades.position.z = 0.15;
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.02), bladeMat);
    b.position.set(Math.sin((i * Math.PI * 2) / 3) * 0.16, Math.cos((i * Math.PI * 2) / 3) * 0.16, 0);
    b.rotation.z = -(i * Math.PI * 2) / 3;
    fanBlades.add(b);
  }
  fanHead.add(fanBlades);
  fanGroup.add(fanHead);
  officeGroup.add(fanGroup);
  animated.fanBlades = fanBlades;
  animated.fanHead = fanHead;

  scene.add(officeGroup);

  // ---- Courtyard Brick Well ----
  const wellGroup = new THREE.Group();
  wellGroup.position.set(-12, 0, 11);
  const wellBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 3.0, 0.38, 18),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 })
  );
  wellBase.position.y = 0.19;
  wellBase.receiveShadow = true;
  wellGroup.add(wellBase);
  const wellWall = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.78, 1.25, 18, 1, true),
    new THREE.MeshStandardMaterial({ map: brickTex, side: THREE.DoubleSide, roughness: 0.9 })
  );
  wellWall.position.y = 0.92;
  wellWall.castShadow = true;
  wellGroup.add(wellWall);
  const wellWater = new THREE.Mesh(
    new THREE.CircleGeometry(1.62, 16),
    new THREE.MeshStandardMaterial({ color: '#1d4e5f', roughness: 0.2, metalness: 0.3 })
  );
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.y = 0.85;
  wellGroup.add(wellWater);
  scene.add(wellGroup);
  addBoxCollider(-12, 11, 3.6, 3.6, 10, 'well');

  // ---- Handpump ----
  const hp = new THREE.Group();
  hp.position.set(10.5, 0, 5.5);
  const hpPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 1.6), new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.9 }));
  hpPad.position.y = 0.08;
  hp.add(hpPad);
  const hpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.3, 10), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.45 }));
  hpBody.position.y = 0.72;
  hpBody.castShadow = true;
  hp.add(hpBody);
  const hpHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: '#1f2937' }));
  hpHandle.position.set(0, 1.28, -0.26);
  hpHandle.rotation.x = 0.35;
  hp.add(hpHandle);
  scene.add(hp);
  addBoxCollider(10.5, 5.5, 1.1, 1.1);

  // ---- Parked Bicycle outside Panchayat office ----
  const makeStaticBicycle = (x, z, rotY, color = '#1e293b') => {
    const g = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const frameMat = new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.4 });
    [-0.55, 0.55].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 16), tireMat);
      w.position.set(0, 0.42, wz);
      w.rotation.y = Math.PI / 2;
      w.castShadow = true;
      g.add(w);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.05), frameMat);
    bar.position.set(0, 0.8, 0);
    g.add(bar);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.28), tireMat);
    seat.position.set(0, 0.94, -0.22);
    g.add(seat);
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), frameMat);
    hbar.position.set(0, 1.06, 0.45);
    g.add(hbar);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  };
  makeStaticBicycle(-5.2, 2.8, 0.9);
  makeStaticBicycle(8.2, 76, -0.6, '#7f1d1d');

  // ---- Iconic Tall Water Tower ----
  const tower = new THREE.Group();
  tower.position.set(27, 0, -14);
  const concMat = new THREE.MeshStandardMaterial({ color: '#d8d2c7', roughness: 0.88 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 16, 8), concMat);
    leg.position.set(Math.cos(a) * 3.4, 8, Math.sin(a) * 3.4);
    leg.castShadow = true;
    tower.add(leg);
  }
  [5.5, 11].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.24, 8, 18), concMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    tower.add(ring);
  });
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(4.8, 3.6, 5.2, 18),
    new THREE.MeshStandardMaterial({ color: '#efe6d5', roughness: 0.8 })
  );
  tank.position.y = 18.2;
  tank.castShadow = true;
  tower.add(tank);
  const tankStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(4.85, 4.75, 0.65, 18),
    new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.6 })
  );
  tankStripe.position.y = 18.8;
  tower.add(tankStripe);
  const tankCap = new THREE.Mesh(new THREE.ConeGeometry(5.1, 1.5, 18), concMat);
  tankCap.position.y = 21.5;
  tower.add(tankCap);
  scene.add(tower);
  addBoxCollider(27, -14, 7.6, 7.6);

  // ---- FUTKUN'S CHAI TAPRI (x: 0, z: 93, facing North -Z) ----
  const tapri = new THREE.Group();
  tapri.position.set(WORLD.tapriPos.x, 0, WORLD.tapriPos.z);
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.9 });
  const counterMat = new THREE.MeshStandardMaterial({ color: '#1e6e58', roughness: 0.8 });

  // Tin roof tilted slightly with tires/stones on top
  const tinRoof = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.14, 5.8),
    new THREE.MeshStandardMaterial({ map: tinTex, metalness: 0.35, roughness: 0.65 })
  );
  tinRoof.position.set(0, 3.35, 0);
  tinRoof.rotation.x = 0.09;
  tinRoof.castShadow = true;
  tapri.add(tinRoof);

  // Old tires weighing down tin roof
  [-2.6, 2.4].forEach((tx) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.15, 8, 14), new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.9 }));
    tire.rotation.x = Math.PI / 2 + 0.09;
    tire.position.set(tx, 3.55, 0.6);
    tapri.add(tire);
  });

  // Wooden support poles
  [[-3.8, -2.3], [3.8, -2.3], [-3.8, 2.3], [3.8, 2.3]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.4, 8), woodMat);
    p.position.set(px, 1.7, pz);
    p.castShadow = true;
    tapri.add(p);
  });

  // Front counter
  const tCounter = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.15, 1.1), counterMat);
  tCounter.position.set(0, 0.58, -1.5);
  tCounter.castShadow = true;
  tCounter.receiveShadow = true;
  tapri.add(tCounter);

  // Brick stove & kettle with steam puffs
  const stove = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.85), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.95 }));
  stove.position.set(-2.1, 1.45, -1.45);
  tapri.add(stove);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.42, 12), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.75, roughness: 0.25 }));
  kettle.position.set(-2.1, 1.98, -1.45);
  tapri.add(kettle);
  const fireGlow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: '#f97316' }));
  fireGlow.position.set(-2.1, 1.42, -1.04);
  tapri.add(fireGlow);

  // Warm steam particles rising from kettle
  const steamMat = new THREE.MeshBasicMaterial({ color: '#fff8eb', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 2) * 0.06, 8, 8), steamMat.clone());
    s.position.set(-2.1, 2.25 + i * 0.26, -1.45);
    s.userData = { baseY: 2.22, offset: i * 0.35, baseX: -2.1, baseZ: -1.45 };
    tapri.add(s);
    animated.steamPuffs.push(s);
  }

  // Hanging colorful snack packets along front beam
  const packetCols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f97316', '#ec4899'];
  for (let i = 0; i < 9; i++) {
    const pk = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.36, 0.06),
      new THREE.MeshStandardMaterial({ color: packetCols[i % packetCols.length], roughness: 0.5 })
    );
    pk.position.set(-2.4 + i * 0.6, 2.75 - (i % 2) * 0.22, -2.25);
    tapri.add(pk);
  }

  // Tapri Signboard
  const tapriSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 1.25, 0.14),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('फुटकुन की चाय टपरी', 'HOT CHAI • 2 MIN FAST!', '#9a3412', '#fef3c7', '#fbbf24')
    })
  );
  tapriSign.position.set(0, 4.15, -2.4);
  tapri.add(tapriSign);

  // Wooden benches outside tapri
  [-5.2, 5.2].forEach((bx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.65), woodMat);
    bench.position.set(bx, 0.52, -3.2);
    bench.castShadow = true;
    tapri.add(bench);
    [-1.0, 1.0].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.55), woodMat);
      leg.position.set(bx + lx, 0.25, -3.2);
      tapri.add(leg);
    });
  });

  // Back wall of tapri
  const tBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.0, 0.3), new THREE.MeshStandardMaterial({ map: mustardWallTex, roughness: 0.9 }));
  tBack.position.set(0, 1.5, 2.3);
  tBack.castShadow = true;
  tapri.add(tBack);

  scene.add(tapri);
  addBoxCollider(WORLD.tapriPos.x, WORLD.tapriPos.z + 0.3, 8.2, 4.8);

  // ---- PRADHAN JI'S HOUSE & ROOFTOP TERRACE (x:-58, z:26) ----
  const pHouse = new THREE.Group();
  const px = WORLD.pradhanHouseCenter.x;
  const pz = WORLD.pradhanHouseCenter.z;
  const pWallMat = new THREE.MeshStandardMaterial({ map: creamWallTex, roughness: 0.88 });
  const terraMat = new THREE.MeshStandardMaterial({ color: '#b44d2a', roughness: 0.8 });

  // Ground floor main mass (16m wide x 14m deep x 3.85m high)
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(16, WORLD.pradhanTerraceY, 14), pWallMat);
  houseBody.position.set(px, WORLD.pradhanTerraceY / 2, pz);
  houseBody.castShadow = true;
  houseBody.receiveShadow = true;
  pHouse.add(houseBody);
  addBoxCollider(px, pz, 16.0, 14.0, WORLD.pradhanTerraceY - 0.1);

  // Front decorative door facing East (+X)
  const pDoor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 1.8), new THREE.MeshStandardMaterial({ color: '#5c3317', roughness: 0.8 }));
  pDoor.position.set(px + 8.0, 1.25, pz - 1.5);
  pHouse.add(pDoor);

  // Terrace floor slab
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.2, 14.6), new THREE.MeshStandardMaterial({ color: '#d7cfc2', roughness: 0.9 }));
  terrace.position.set(px, WORLD.pradhanTerraceY - 0.08, pz);
  terrace.receiveShadow = true;
  pHouse.add(terrace);

  // Parapet walls (red/white trimmed) — leaving south-east stair entry open!
  const addParapet = (x, z, w, d) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, d), pWallMat);
    wall.position.set(x, WORLD.pradhanTerraceY + 0.52, z);
    wall.castShadow = true;
    pHouse.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08), redTrimMat);
    cap.position.set(x, WORLD.pradhanTerraceY + 1.08, z);
    pHouse.add(cap);
  };
  addParapet(px, pz - 7.1, 16.4, 0.35); // North
  addParapet(px - 8.1, pz, 0.35, 14.5); // West
  addParapet(px + 8.1, pz - 2.3, 0.35, 9.8); // East (open near south stair landing)
  addParapet(px - 2.2, pz + 7.1, 12.0, 0.35); // South (leaves wide gap x:-54..-49.8 for stair entry!)

  // Small rooftop room (mumty) behind Pradhan Ji
  const mumty = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 6.2), terraMat);
  mumty.position.set(px - 4.8, WORLD.pradhanTerraceY + 1.6, pz - 3.6);
  mumty.castShadow = true;
  pHouse.add(mumty);
  const mumtyDoor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.3), new THREE.MeshStandardMaterial({ color: '#451a03' }));
  mumtyDoor.position.set(px - 2.0, WORLD.pradhanTerraceY + 1.1, pz - 3.6);
  pHouse.add(mumtyDoor);

  // Clay pots, yellow gourds & tulsi plant on terrace
  [
    { x: px - 6.8, z: pz + 5.2, c: '#c25e32', s: 0.35 },
    { x: px - 6.0, z: pz + 5.6, c: '#c25e32', s: 0.28 },
    { x: px - 3.2, z: pz - 0.6, c: '#eab308', s: 0.26 },
    { x: px - 2.5, z: pz - 0.8, c: '#84cc16', s: 0.24 }
  ].forEach((pot) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(pot.s, 10, 10), new THREE.MeshStandardMaterial({ color: pot.c, roughness: 0.85 }));
    m.position.set(pot.x, WORLD.pradhanTerraceY + pot.s * 0.9, pot.z);
    m.castShadow = true;
    pHouse.add(m);
  });
  const tulsiPot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 8), redTrimMat);
  tulsiPot.position.set(px - 5.8, WORLD.pradhanTerraceY + 0.22, pz + 2.8);
  pHouse.add(tulsiPot);
  const tulsiLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.72, 7), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.85 }));
  tulsiLeaf.position.set(px - 5.8, WORLD.pradhanTerraceY + 0.72, pz + 2.8);
  pHouse.add(tulsiLeaf);

  // Pradhan Ji's white plastic chair on terrace
  const pChair = makePlasticChair(WORLD.pradhanSeat.x, WORLD.pradhanSeat.z, Math.PI / 2);
  pChair.position.y = WORLD.pradhanTerraceY;
  pHouse.add(pChair);

  // ---- WIDE SMOOTH EXTERIOR STAIRCASE ----
  // Goes from ground (x:-39, z:34.8) UP to landing (x:-49.5, z:34.8) at y=3.85,
  // then landing connects cleanly to terrace south opening (x:-53..-49.5, z:33..37)
  const stairSteps = 14;
  const stairStartX = -39.0;
  const stairEndX = -49.5;
  const stairZ = 34.8;
  const stairWidth = 3.8;
  for (let i = 0; i < stairSteps; i++) {
    const t = (i + 0.5) / stairSteps;
    const h = t * WORLD.pradhanTerraceY;
    const stepW = (stairStartX - stairEndX) / stairSteps + 0.08;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, h, stairWidth),
      i % 2 === 0 ? redTrimMat : new THREE.MeshStandardMaterial({ color: '#e5ddd0', roughness: 0.9 })
    );
    step.position.set(stairStartX - t * (stairStartX - stairEndX), h / 2, stairZ);
    step.castShadow = true;
    step.receiveShadow = true;
    pHouse.add(step);
  }
  // Stair top landing platform joining straight onto terrace!
  const landing = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, WORLD.pradhanTerraceY, 4.4),
    pWallMat
  );
  landing.position.set(-52.2, WORLD.pradhanTerraceY / 2, 34.8);
  landing.castShadow = true;
  landing.receiveShadow = true;
  pHouse.add(landing);

  // Stair outer rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 0.18), redTrimMat);
  rail.position.set(-44.3, 2.7, 36.65);
  rail.rotation.z = -0.35;
  pHouse.add(rail);

  // Sign on Pradhan Ji's house
  const pSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.1, 0.14),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('प्रधान जी का निवास', 'PRADHAN JI • TERRACE ↑', '#7c2d12', '#fff7ed', '#facc15')
    })
  );
  pSign.position.set(px + 8.1, 2.95, pz + 3.0);
  pSign.rotation.y = Math.PI / 2;
  pHouse.add(pSign);

  scene.add(pHouse);

  // ---- BHUTA PED (Haunted Giant Banyan Tree at x:58, z:52) ----
  const bhuta = new THREE.Group();
  bhuta.position.set(WORLD.bhutaPos.x, 0, WORLD.bhutaPos.z);
  const barkMat = new THREE.MeshStandardMaterial({ color: '#473322', roughness: 0.96 });
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: '#1b3d28', roughness: 0.9 });

  const bTrunk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.4, 7.6, 10), barkMat);
  bTrunk.position.y = 3.8;
  bTrunk.castShadow = true;
  bhuta.add(bTrunk);

  // Red sacred cloth around trunk
  const redCloth = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 0.9, 10), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.9 }));
  redCloth.position.y = 2.4;
  bhuta.add(redCloth);

  // Giant sprawling canopy puffs
  [
    [0, 8.6, 0, 5.2], [-3.8, 7.4, 2.0, 3.6], [3.9, 7.8, -1.8, 3.8],
    [1.8, 7.2, 3.8, 3.4], [-2.5, 7.6, -3.5, 3.4]
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), darkLeafMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    bhuta.add(puff);
  });

  // Hanging aerial roots
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.2, 6), barkMat);
    rt.position.set(Math.cos(a) * 3.4, 3.1, Math.sin(a) * 3.4);
    bhuta.add(rt);
  }

  // Hanging flickering lantern on branch
  const lanternMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.45, 8),
    new THREE.MeshBasicMaterial({ color: '#fbbf24' })
  );
  lanternMesh.position.set(-4.2, 3.4, 0.2);
  bhuta.add(lanternMesh);
  const lanternLight = new THREE.PointLight('#f59e0b', 1.8, 22);
  lanternLight.position.set(-4.2, 3.4, 0.2);
  bhuta.add(lanternLight);
  animated.lanternLight = lanternLight;
  animated.lanternMesh = lanternMesh;

  scene.add(bhuta);
  addBoxCollider(WORLD.bhutaPos.x, WORLD.bhutaPos.z, 3.8, 3.8, 10, 'tree');

  // ---- Surrounding Village Houses (gives Phulera real warmth & depth!) ----
  const addVillageHouse = (x, z, w, d, h, wallTex, rotY = 0, roofColor = '#a84323', signLabel = '') => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;
    const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, d + 0.8), new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.85 }));
    roof.position.y = h + 0.16;
    roof.castShadow = true;
    hg.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.14), new THREE.MeshStandardMaterial({ color: '#5c3317', roughness: 0.85 }));
    door.position.set(0, 1.1, d / 2 + 0.04);
    hg.add(door);
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.95, 0.14), new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.7 }));
    shutter.position.set(w * 0.26, 1.75, d / 2 + 0.04);
    hg.add(shutter);
    if (signLabel) {
      const sg = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(4.6, w * 0.7), 0.9, 0.1),
        new THREE.MeshStandardMaterial({ map: createSignTexture(signLabel, '', '#0f5c4d', '#fff6d5', '#f6c445') })
      );
      sg.position.set(0, h - 0.5, d / 2 + 0.12);
      hg.add(sg);
    }
    scene.add(hg);
    const isRot = Math.abs(Math.sin(rotY)) > 0.5;
    addBoxCollider(x, z, isRot ? d : w, isRot ? w : d);
  };

  addVillageHouse(-19, 44, 10, 8.5, 4.2, mustardWallTex, Math.PI / 2, '#9f3b21', 'पांडे किराना');
  addVillageHouse(19, 28, 10.5, 8.5, 4.4, creamWallTex, -Math.PI / 2, '#b4532a');
  addVillageHouse(19, 68, 9.5, 8, 4.0, terraWallTex, -Math.PI / 2, '#8a341b', 'यादव खाद भंडार');
  addVillageHouse(-18, 72, 9.5, 8, 4.2, creamWallTex, Math.PI / 2, '#a84323');
  addVillageHouse(-32, 6, 11, 8, 4.5, mustardWallTex, 0, '#9f3b21');
  addVillageHouse(20, 4, 10, 8, 4.1, terraWallTex, -Math.PI / 2, '#7c2d12');
  addVillageHouse(38, 28, 10, 9, 4.4, creamWallTex, Math.PI, '#a84323');

  // ---- Trees (Neem & Mango) ----
  const addTree = (x, z, s = 1) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * s, 0.42 * s, 3.2 * s, 7),
      new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.95 })
    );
    trunk.position.y = 1.6 * s;
    trunk.castShadow = true;
    tg.add(trunk);
    const foliageCol = Math.random() > 0.4 ? '#3f7a2d' : '#538a32';
    const leafMat = new THREE.MeshStandardMaterial({ color: foliageCol, roughness: 0.9 });
    [
      [0, 3.8, 0, 2.1],
      [-1.0, 3.3, 0.6, 1.35],
      [1.0, 3.4, -0.5, 1.3]
    ].forEach(([lx, ly, lz, r]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), leafMat);
      m.position.set(lx * s, ly * s, lz * s);
      m.castShadow = true;
      tg.add(m);
    });
    scene.add(tg);
    addBoxCollider(x, z, 0.9 * s, 0.9 * s, 10, 'tree');
  };

  [
    [-18, -2], [18, -14], [-19, 20], [15.5, 22], [15.5, 40],
    [-13.5, 56], [13.5, 86], [-13.5, 86], [28, 72], [-28, 86],
    [-40, 14], [-42, 48], [32, 16], [42, 40], [50, 72],
    [66, 36], [72, 62], [-72, 16], [-72, 38], [2, 108],
    [-22, -20], [8, -22], [46, -6], [-52, -14]
  ].forEach(([tx, tz], idx) => addTree(tx, tz, 0.85 + (idx % 4) * 0.16));

  // ---- Utility Poles & Sagging Wires ----
  const poleMat = new THREE.MeshStandardMaterial({ color: '#8d877e', roughness: 0.9 });
  const poleCoords = [[6.8, 18], [6.8, 42], [6.8, 66], [6.8, 86]];
  poleCoords.forEach(([px2, pz2]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 7.6, 6), poleMat);
    pole.position.set(px2, 3.8, pz2);
    pole.castShadow = true;
    scene.add(pole);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), poleMat);
    bar.position.set(px2, 7.1, pz2);
    scene.add(bar);
  });
  for (let i = 0; i < poleCoords.length - 1; i++) {
    const p1 = new THREE.Vector3(poleCoords[i][0], 7.1, poleCoords[i][1]);
    const p2 = new THREE.Vector3(poleCoords[i + 1][0], 7.1, poleCoords[i + 1][1]);
    const mid = p1.clone().lerp(p2, 0.5);
    mid.y -= 0.7;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, 0.03, 4, false),
      new THREE.MeshBasicMaterial({ color: '#1f2937' })
    );
    scene.add(wire);
  }

  // ---- Fireflies (shown at night in Bhuta Ped mission!) ----
  const ffCount = 90;
  const ffPos = new Float32Array(ffCount * 3);
  for (let i = 0; i < ffCount; i++) {
    ffPos[i * 3] = (Math.random() - 0.5) * 140;
    ffPos[i * 3 + 1] = 1.2 + Math.random() * 6;
    ffPos[i * 3 + 2] = (Math.random() - 0.5) * 140 + 30;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({ color: '#fde047', size: 0.45, transparent: true, opacity: 0.9 });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  fireflies.visible = false;
  scene.add(fireflies);
  animated.fireflies = fireflies;

  // ---- Glowing Yellow Checkpoint Ring & Vertical Beacon ----
  const cpRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.7, 32),
    new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  cpRing.rotation.x = -Math.PI / 2;
  cpRing.visible = false;
  scene.add(cpRing);
  animated.checkpointRing = cpRing;

  const cpBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 2.2, 16, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  cpBeacon.visible = false;
  scene.add(cpBeacon);
  animated.checkpointBeacon = cpBeacon;

  // ---- Ground Orange-Gold Directional Guide Arrows ----
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 1.35);
  arrowShape.lineTo(0.85, -0.2);
  arrowShape.lineTo(0.32, -0.2);
  arrowShape.lineTo(0.32, -1.1);
  arrowShape.lineTo(-0.32, -1.1);
  arrowShape.lineTo(-0.32, -0.2);
  arrowShape.lineTo(-0.85, -0.2);
  arrowShape.closePath();
  const arrowGeo = new THREE.ShapeGeometry(arrowShape);
  const arrowMat = new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.82, side: THREE.DoubleSide });

  for (let i = 0; i < 6; i++) {
    const a = new THREE.Mesh(arrowGeo, arrowMat.clone());
    a.rotation.x = -Math.PI / 2;
    a.visible = false;
    scene.add(a);
    animated.guideArrows.push(a);
  }

  // ---- Smooth Ground Height Function (Office floor, Staircase ramp, Terrace) ----
  function getGroundHeight(x, z) {
    // Panchayat Office floor
    if (x > -6.4 && x < 6.4 && z > -11.0 && z < -0.8) {
      return 0.08;
    }
    // Pradhan Ji's house rooftop terrace
    if (x >= -66.1 && x <= -49.8 && z >= 18.9 && z <= 33.2) {
      return WORLD.pradhanTerraceY;
    }
    // Stair top landing joining terrace seamlessly
    if (x >= -55.0 && x <= -49.4 && z >= 32.5 && z <= 37.2) {
      return WORLD.pradhanTerraceY;
    }
    // Exterior staircase smooth ramp
    if (x > -49.6 && x < -38.7 && z >= 32.5 && z <= 37.2) {
      const t = ( -38.7 - x ) / ( -38.7 - (-49.6) );
      return Math.max(0, Math.min(WORLD.pradhanTerraceY, t * WORLD.pradhanTerraceY));
    }
    return 0;
  }

  // Check if moving from curY onto a collider is blocked (lets player walk on top of house terrace!)
  // Returns collision info so crashes with houses/obstacles feel impactful and can OUT the player!
  function resolveCollisions(pos, radius, currentY) {
    let hit = false;
    let hitType = '';
    let nx = 0;
    let nz = 0;
    let maxOverlap = 0;

    // World fence bounds
    const b = WORLD.bounds;
    if (pos.x < -b) { pos.x = -b; hit = true; hitType = 'bound'; nx = 1; }
    if (pos.x > b) { pos.x = b; hit = true; hitType = 'bound'; nx = -1; }
    if (pos.z < -b + 40) { pos.z = -b + 40; hit = true; hitType = 'bound'; nz = 1; }
    if (pos.z > b) { pos.z = b; hit = true; hitType = 'bound'; nz = -1; }

    for (const c of colliders) {
      if (!c.active) continue;
      if (currentY >= c.maxY - 0.3) continue; // Allow walking ON terrace above ground floor box!
      const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2);
        let push = 0;
        let lnx = 0;
        let lnz = 0;
        if (d > 0.0001) {
          push = radius - d;
          lnx = dx / d;
          lnz = dz / d;
          pos.x += lnx * push;
          pos.z += lnz * push;
        } else {
          const left = Math.abs(pos.x - c.minX);
          const right = Math.abs(c.maxX - pos.x);
          const top = Math.abs(pos.z - c.minZ);
          const bot = Math.abs(c.maxZ - pos.z);
          const m = Math.min(left, right, top, bot);
          push = radius + m;
          if (m === left) { pos.x = c.minX - radius; lnx = -1; }
          else if (m === right) { pos.x = c.maxX + radius; lnx = 1; }
          else if (m === top) { pos.z = c.minZ - radius; lnz = -1; }
          else { pos.z = c.maxZ + radius; lnz = 1; }
        }
        if (push > maxOverlap) {
          maxOverlap = push;
          hit = true;
          hitType = c.type || 'house';
          nx = lnx;
          nz = lnz;
        }
      }
    }
    return { hit, hitType, nx, nz, overlap: maxOverlap };
  }

  // ---- Extra Road Obstacles (Barrels / Crates) toggled on HARD & EXTREME levels! ----
  const drumMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45, metalness: 0.2 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.5 });
  const crateMat = new THREE.MeshStandardMaterial({ color: '#9a6839', roughness: 0.9 });
  [
    { x: -2.4, z: 32, kind: 'drum' },
    { x: 2.8, z: 46, kind: 'crate' },
    { x: -2.2, z: 62, kind: 'drum' },
    { x: 2.5, z: 74, kind: 'crate' },
    { x: -18, z: 24.5, kind: 'drum' },
    { x: -32, z: 27.6, kind: 'crate' },
    { x: 18, z: 50.6, kind: 'drum' },
    { x: 34, z: 53.6, kind: 'drum' }
  ].forEach((o) => {
    const g = new THREE.Group();
    if (o.kind === 'drum') {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.35, 12), drumMat);
      cyl.position.y = 0.68;
      cyl.castShadow = true;
      g.add(cyl);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.22, 12), stripeMat);
      band.position.y = 0.72;
      g.add(band);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 1.35), crateMat);
      box.position.y = 0.58;
      box.castShadow = true;
      g.add(box);
    }
    g.position.set(o.x, 0, o.z);
    g.visible = false;
    scene.add(g);
    const col = addBoxCollider(o.x, o.z, 1.3, 1.3, 1.8, 'obstacle');
    col.active = false;
    hardObstacles.push({ mesh: g, col });
  });

  function setHardObstaclesVisible(on) {
    hardObstacles.forEach((o) => {
      o.mesh.visible = on;
      o.col.active = on;
    });
  }

  return {
    colliders,
    animated,
    getGroundHeight,
    resolveCollisions,
    setHardObstaclesVisible
  };
}
