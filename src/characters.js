import * as THREE from 'three';
import { createCheckeredShirtTexture } from './textures.js';

// Stylized articulated village character builder (used for Sachiv Ji, Pradhan Ji, Vendor, NPCs)
export function createCharacter(opts = {}) {
  const {
    shirtColor = '#1b6d85',
    shirtTexture = null,
    pantsColor = '#9b8352',
    skinColor = '#d29567',
    hairColor = '#261c15',
    mustache = false,
    capColor = null,
    scale = 1
  } = opts;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtTexture ? '#ffffff' : shirtColor,
    map: shirtTexture,
    roughness: 0.78
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.84 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#452814', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.76, 0.34), shirtMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  body.add(torso);

  // Head group
  const head = new THREE.Group();
  head.position.y = 1.84;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Hair or white Gandhi/tapri cap
  if (capColor) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.16, 12), new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.8 }));
    cap.position.y = 0.17;
    head.add(cap);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.248, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.y = 0.03;
    head.add(hair);
  }

  // Eyes (facing +Z)
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#140f0b' });
  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
    eye.position.set(ex, 0.02, 0.215);
    head.add(eye);
  });

  // Mustache for Pradhan Ji!
  if (mustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.05), hairMat);
    stache.position.set(0, -0.065, 0.22);
    head.add(stache);
  }
  body.add(head);

  // Left & Right Arms (pivoted at shoulder)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.4, 1.54, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.18), shirtMat);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), skinMat);
    hand.position.y = -0.54;
    pivot.add(hand);
    body.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Steaming Chai Cup (attached to right hand, toggled when holding chai!)
  const chaiCup = new THREE.Group();
  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.065, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: '#fff8eb', roughness: 0.35 })
  );
  chaiCup.add(cupBody);
  const cupLiquid = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 10),
    new THREE.MeshBasicMaterial({ color: '#9c5a2c' })
  );
  cupLiquid.rotation.x = -Math.PI / 2;
  cupLiquid.position.y = 0.072;
  chaiCup.add(cupLiquid);
  const chaiSteam = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })
  );
  chaiSteam.position.y = 0.18;
  chaiCup.add(chaiSteam);
  chaiCup.position.set(0, -0.56, 0.12);
  chaiCup.visible = false;
  rightArm.add(chaiCup);

  // Left & Right Legs (pivoted at hip)
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.86, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.78, 0.24), pantsMat);
    leg.position.y = -0.39;
    leg.castShadow = true;
    pivot.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.13, 0.34), shoeMat);
    shoe.position.set(0, -0.8, 0.05);
    shoe.castShadow = true;
    pivot.add(shoe);
    body.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.scale.setScalar(scale);

  return {
    root,
    body,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    chaiCup,
    chaiSteam,
    walkPhase: 0
  };
}

export function createSachivJi() {
  return createCharacter({
    shirtTexture: createCheckeredShirtTexture(),
    pantsColor: '#a68b52',
    skinColor: '#d79e72',
    hairColor: '#2c1e16',
    scale: 1.0
  });
}

export function createPradhanJi() {
  return createCharacter({
    shirtColor: '#7b6b3a',
    pantsColor: '#c6b48e',
    skinColor: '#c88c60',
    hairColor: '#2f251e',
    mustache: true,
    scale: 1.03
  });
}

// Smooth animation state updater
export function animateCharacter(char, mode, dt, time, holdingChai = false) {
  char.chaiCup.visible = holdingChai;
  if (holdingChai) {
    char.chaiSteam.position.y = 0.16 + ((time * 0.8) % 0.24);
    char.chaiSteam.scale.setScalar(0.8 + ((time * 0.8) % 0.24) * 2.2);
  }

  if (mode === 'walk' || mode === 'run') {
    const freq = mode === 'run' ? 12.5 : 8.2;
    const amp = mode === 'run' ? 0.72 : 0.48;
    char.walkPhase += dt * freq;
    const s = Math.sin(char.walkPhase);
    char.leftLeg.rotation.x = s * amp;
    char.rightLeg.rotation.x = -s * amp;
    char.leftArm.rotation.x = -s * amp * 0.8;
    char.rightArm.rotation.x = holdingChai ? -1.15 : s * amp * 0.8;
    char.rightArm.rotation.z = holdingChai ? -0.15 : 0;
    char.leftArm.rotation.z = 0;
    char.body.position.y = Math.abs(Math.cos(char.walkPhase)) * (mode === 'run' ? 0.09 : 0.05);
    char.body.rotation.x = mode === 'run' ? 0.14 : 0.04;
    char.body.rotation.z = 0;
  } else if (mode === 'ride') {
    char.leftLeg.rotation.x = -0.95;
    char.rightLeg.rotation.x = -0.95;
    char.leftLeg.rotation.z = 0.28;
    char.rightLeg.rotation.z = -0.28;
    char.leftArm.rotation.x = -0.82;
    char.rightArm.rotation.x = holdingChai ? -1.2 : -0.82;
    char.body.position.y = -0.12;
    char.body.rotation.x = 0.18;
    char.body.rotation.z = 0;
  } else if (mode === 'sit') {
    char.leftLeg.rotation.x = -1.45;
    char.rightLeg.rotation.x = -1.45;
    char.leftArm.rotation.x = -0.35;
    char.rightArm.rotation.x = holdingChai ? -1.05 + Math.sin(time * 2.5) * 0.12 : -0.35;
    char.body.position.y = -0.36;
    char.body.rotation.x = -0.05;
    char.body.rotation.z = 0;
  } else if (mode === 'dance') {
    // Iconic celebratory rooftop dance!
    const beat = time * 8.5;
    char.body.position.y = Math.abs(Math.sin(beat)) * 0.28;
    char.body.rotation.z = Math.sin(beat * 0.5) * 0.18;
    char.body.rotation.x = 0;
    char.leftArm.rotation.z = -2.2 + Math.sin(beat) * 0.45;
    char.rightArm.rotation.z = 2.2 - Math.cos(beat) * 0.45;
    char.leftArm.rotation.x = Math.sin(beat) * 0.35;
    char.rightArm.rotation.x = -Math.sin(beat) * 0.35;
    char.leftLeg.rotation.x = Math.sin(beat) * 0.35;
    char.rightLeg.rotation.x = -Math.sin(beat) * 0.35;
    char.leftLeg.rotation.z = 0.18;
    char.rightLeg.rotation.z = -0.18;
    char.head.rotation.z = -Math.sin(beat * 0.5) * 0.2;
  } else {
    // Idle
    const breath = Math.sin(time * 2.4) * 0.02;
    char.body.position.y = breath;
    char.body.rotation.x = 0;
    char.body.rotation.z = 0;
    char.leftLeg.rotation.x = 0;
    char.rightLeg.rotation.x = 0;
    char.leftLeg.rotation.z = 0;
    char.rightLeg.rotation.z = 0;
    char.leftArm.rotation.x = 0;
    char.leftArm.rotation.z = 0;
    char.rightArm.rotation.x = holdingChai ? -1.12 : 0;
    char.rightArm.rotation.z = holdingChai ? -0.12 : 0;
    char.head.rotation.z = 0;
  }
}

// Stylized silver & blue village motorcycle
export function createMotorcycle() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const blueMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.45, roughness: 0.32 });
  const silverMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.25 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.9 });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.85 });

  // Wheels (facing +Z)
  const makeWheel = (z) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 10, 18), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 10), silverMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    wg.position.set(0, 0.48, z);
    return wg;
  };
  const backWheel = makeWheel(-0.92);
  const frontWheel = makeWheel(0.92);
  body.add(backWheel, frontWheel);

  // Chassis & tank
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 1.55), silverMat);
  chassis.position.set(0, 0.72, 0);
  chassis.castShadow = true;
  body.add(chassis);

  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.72), blueMat);
  tank.position.set(0, 1.05, 0.28);
  tank.castShadow = true;
  body.add(tank);

  // Long black seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.95), seatMat);
  seat.position.set(0, 0.98, -0.45);
  seat.castShadow = true;
  body.add(seat);

  // Exhaust pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.05, 8), silverMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.26, 0.48, -0.42);
  body.add(exhaust);

  // Front fork + handlebar + headlight
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.14), silverMat);
  fork.position.set(0, 0.95, 0.8);
  fork.rotation.x = -0.25;
  body.add(fork);

  const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.06), silverMat);
  hbar.position.set(0, 1.38, 0.68);
  body.add(hbar);

  const hlMesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshBasicMaterial({ color: '#fef9c3' }));
  hlMesh.position.set(0, 1.18, 0.92);
  body.add(hlMesh);

  // Real headlight beam for night mission!
  const headlight = new THREE.SpotLight('#fff6cc', 0, 38, Math.PI * 0.24, 0.55, 1.2);
  headlight.position.set(0, 1.2, 0.95);
  headlight.target.position.set(0, 0.1, 14);
  body.add(headlight);
  body.add(headlight.target);

  // Rear red tail light
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
  tail.position.set(0, 0.96, -1.02);
  body.add(tail);

  return { root, body, frontWheel, backWheel, headlight };
}

// Cute village dog wagging its tail!
export function createVillageDog(x, z) {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: '#b88346', roughness: 0.92 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.82), fur);
  torso.position.y = 0.48;
  torso.castShadow = true;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.34), fur);
  head.position.set(0, 0.68, 0.44);
  g.add(head);
  [[-0.12, 0.25], [0.12, 0.25], [-0.12, -0.25], [0.12, -0.25]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), fur);
    leg.position.set(lx, 0.16, lz);
    g.add(leg);
  });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), fur);
  tail.position.set(0, 0.72, -0.45);
  tail.rotation.x = -0.4;
  g.add(tail);
  g.position.set(x, 0, z);
  return { root: g, tail };
}

// Spooky Bhuta Ped floating spirit (Mission 2!)
export function createBhutaSpirit() {
  const g = new THREE.Group();
  const cloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 2.8, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: '#14532d', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  cloak.position.y = 1.6;
  g.add(cloak);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#052e16', transparent: true, opacity: 0.9 })
  );
  head.position.y = 3.0;
  g.add(head);
  // Glowing eerie green eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#4ade80' });
  [-0.16, 0.16].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
    e.position.set(ex, 3.05, 0.38);
    g.add(e);
  });
  const glow = new THREE.PointLight('#22c55e', 2.4, 18);
  glow.position.y = 2.6;
  g.add(glow);
  g.visible = false;
  return g;
}

// 3D Confetti burst for celebration cutscene!
export function createConfettiSystem(scene, origin) {
  const count = 90;
  const cols = ['#facc15', '#ef4444', '#3b82f6', '#22c55e', '#f97316', '#ec4899'];
  const pieces = [];
  const geo = new THREE.PlaneGeometry(0.18, 0.1);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })
    );
    m.visible = false;
    m.userData = {
      vx: (Math.random() - 0.5) * 4.5,
      vy: 1.5 + Math.random() * 4.5,
      vz: (Math.random() - 0.5) * 4.5,
      rotSpeed: 4 + Math.random() * 6
    };
    scene.add(m);
    pieces.push(m);
  }
  return {
    active: false,
    trigger(center = origin) {
      this.active = true;
      pieces.forEach((p) => {
        p.visible = true;
        p.position.set(
          center.x + (Math.random() - 0.5) * 4.2,
          center.y + 3.2 + Math.random() * 2.5,
          center.z + (Math.random() - 0.5) * 4.2
        );
        p.userData.vy = 1.2 + Math.random() * 2.8;
      });
    },
    stop() {
      this.active = false;
      pieces.forEach((p) => (p.visible = false));
    },
    update(dt, floorY) {
      if (!this.active) return;
      pieces.forEach((p) => {
        p.position.x += p.userData.vx * dt * 0.35;
        p.position.y -= (1.6 - p.userData.vy * 0.25) * dt;
        p.position.z += p.userData.vz * dt * 0.35;
        p.rotation.x += p.userData.rotSpeed * dt;
        p.rotation.y += p.userData.rotSpeed * 0.8 * dt;
        if (p.position.y < floorY + 0.08) {
          p.position.y = floorY + 5.2;
          p.position.x += (Math.random() - 0.5) * 1.2;
        }
      });
    }
  };
}
