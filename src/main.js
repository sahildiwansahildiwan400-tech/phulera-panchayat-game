import * as THREE from 'three';
import { GameAudio } from './audio.js';
import {
  animateCharacter,
  createBhutaSpirit,
  createCharacter,
  createConfettiSystem,
  createMotorcycle,
  createPradhanJi,
  createSachivJi,
  createVillageDog
} from './characters.js';
import { CHAPTERS, CHAT_CONTACTS, FREE_ROAM_MISSION, MISSIONS, STOP_LABELS } from './missions.js';
import { createMissionPortraitSVG } from './textures.js';
import { buildWorld, WORLD } from './world.js';

// ============ PERSISTED STATS ============
const SAVE_KEY = 'phulera_game_save_v2';
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        coins: parsed.coins || 0,
        izzat: parsed.izzat || 0,
        completed: Array.isArray(parsed.completed) ? parsed.completed : []
      };
    }
  } catch {}
  return { coins: 0, izzat: 0, completed: [] };
}
function persistSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {}
}

const saveData = loadSave();
const audio = new GameAudio();

// ============ DOM REFS ============
const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const menuScreen = $('menu-screen');
const chatScreen = $('chat-screen');
const hudScreen = $('hud-screen');
const touchControls = $('touch-controls');
const cameraTouchZone = $('camera-touch-zone');
const screenFx = $('screen-fx');
const loadingOverlay = $('loading-overlay');
const dialogueOverlay = $('dialogue-overlay');
const pauseModal = $('pause-modal');
const resultModal = $('result-modal');
const interactPrompt = $('interact-prompt');
const hudToast = $('hud-toast');
const minimapCanvas = $('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');

// ============ THREE.JS SETUP ============
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches;
let showTouchControls = isMobile;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.6 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f4c785');
scene.fog = new THREE.Fog('#f4c785', 55, 195);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 260);

// Lighting (dynamically switched between golden-hour Day & moody moonlit Night!)
const hemiLight = new THREE.HemisphereLight('#fff4d6', '#7b5e39', 0.92);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffd794', 1.85);
sunLight.position.set(55, 68, 36);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = isMobile ? 1024 : 2048;
sunLight.shadow.mapSize.height = isMobile ? 1024 : 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 210;
const sBound = 92;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0006;
scene.add(sunLight);

// Soft warm sun disc in golden sky
const sunDisc = new THREE.Mesh(
  new THREE.SphereGeometry(7.5, 16, 16),
  new THREE.MeshBasicMaterial({ color: '#fff5c2' })
);
sunDisc.position.set(110, 72, 120);
scene.add(sunDisc);

function setTimeOfDay(mode) {
  if (mode === 'night') {
    scene.background.set('#0e172a');
    scene.fog.color.set('#0e172a');
    scene.fog.near = 26;
    scene.fog.far = 115;
    hemiLight.color.set('#7aa2f7');
    hemiLight.groundColor.set('#0c1220');
    hemiLight.intensity = 0.42;
    sunLight.color.set('#b8d0ff');
    sunLight.intensity = 0.62;
    sunDisc.material.color.set('#fef9c3');
    sunDisc.scale.setScalar(0.68);
    world.animated.fireflies.visible = true;
    world.animated.lanternLight.intensity = 3.2;
    screenFx.classList.add('night');
  } else {
    scene.background.set('#f4c785');
    scene.fog.color.set('#f4c785');
    scene.fog.near = 60;
    scene.fog.far = 210;
    hemiLight.color.set('#fff4d6');
    hemiLight.groundColor.set('#7b5e39');
    hemiLight.intensity = 0.92;
    sunLight.color.set('#ffd794');
    sunLight.intensity = 1.85;
    sunDisc.material.color.set('#fff5c2');
    sunDisc.scale.setScalar(1.0);
    world.animated.fireflies.visible = false;
    world.animated.lanternLight.intensity = 0.8;
    screenFx.classList.remove('night');
  }
}

// ============ BUILD WORLD & ACTORS ============
const world = buildWorld(scene);
const sachiv = createSachivJi();
scene.add(sachiv.root);

const pradhan = createPradhanJi();
pradhan.root.position.set(WORLD.pradhanSeat.x, WORLD.pradhanTerraceY, WORLD.pradhanSeat.z);
pradhan.root.rotation.y = Math.PI / 2;
scene.add(pradhan.root);

// Tea vendor at Futkun's Tapri
const vendor = createCharacter({ shirtColor: '#f8fafc', pantsColor: '#334155', capColor: '#f8fafc', skinColor: '#c98e62' });
vendor.root.position.set(WORLD.tapriPos.x, 0, WORLD.tapriPos.z + 0.1);
vendor.root.rotation.y = Math.PI;
scene.add(vendor.root);

// Roadside villagers & friendly dog
const npcs = [
  { char: createCharacter({ shirtColor: '#d97706', pantsColor: '#475569' }), x: -3.2, z: 88, rotY: 0.4 },
  { char: createCharacter({ shirtColor: '#0284c7', pantsColor: '#f1f5f9' }), x: 4.0, z: 22, rotY: 0, walkZ: [16, 46], dir: 1 },
  { char: createCharacter({ shirtColor: '#16a34a', pantsColor: '#78350f' }), x: -4.2, z: 62, rotY: Math.PI, walkZ: [36, 78], dir: -1 }
];
npcs.forEach((n) => {
  n.char.root.position.set(n.x, 0, n.z);
  n.char.root.rotation.y = n.rotY;
  scene.add(n.char.root);
});

const villageDog = createVillageDog(-8.5, 16);
scene.add(villageDog.root);

// Motorcycle
const bike = createMotorcycle();
bike.root.position.set(WORLD.bikeSpawn.x, 0, WORLD.bikeSpawn.z);
bike.root.rotation.y = WORLD.bikeSpawn.rotY;
scene.add(bike.root);

// Bhuta Spirits (Mission 3, 5 & 6!)
const bhutaSpirit = createBhutaSpirit();
bhutaSpirit.position.set(WORLD.bhutaPos.x, 0.2, WORLD.bhutaPos.z);
scene.add(bhutaSpirit);

const bhutaSpirit2 = createBhutaSpirit();
bhutaSpirit2.position.set(WORLD.waterTowerCheckpoint.x, 0.2, WORLD.waterTowerCheckpoint.z - 8);
scene.add(bhutaSpirit2);

// Confetti burst
const confetti = createConfettiSystem(scene, { x: WORLD.pradhanSeat.x + 2, y: WORLD.pradhanTerraceY, z: WORLD.pradhanSeat.z });

// Crash spark particle burst!
const sparkParticles = [];
const sparkGeo = new THREE.SphereGeometry(0.11, 5, 5);
for (let i = 0; i < 20; i++) {
  const sm = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#fde047' : '#f97316', transparent: true, opacity: 0.9 }));
  sm.visible = false;
  sm.userData = { life: 0, vx: 0, vy: 0, vz: 0 };
  scene.add(sm);
  sparkParticles.push(sm);
}
function spawnSparks(pos) {
  sparkParticles.forEach((s) => {
    s.visible = true;
    s.position.set(pos.x, pos.y + 0.9, pos.z);
    s.userData.vx = (Math.random() - 0.5) * 10;
    s.userData.vy = 2.5 + Math.random() * 5.5;
    s.userData.vz = (Math.random() - 0.5) * 10;
    s.userData.life = 0.45;
  });
}

// Simple dust puff particles behind motorcycle
const dustParticles = [];
const dustGeo = new THREE.SphereGeometry(0.18, 6, 6);
for (let i = 0; i < 18; i++) {
  const dm = new THREE.Mesh(dustGeo, new THREE.MeshBasicMaterial({ color: '#e2c799', transparent: true, opacity: 0.5 }));
  dm.visible = false;
  dm.userData = { life: 0, vx: 0, vy: 0, vz: 0 };
  scene.add(dm);
  dustParticles.push(dm);
}
let dustIdx = 0;
function spawnDust(pos) {
  const p = dustParticles[dustIdx++ % dustParticles.length];
  p.visible = true;
  p.position.set(pos.x + (Math.random() - 0.5) * 0.4, pos.y + 0.16, pos.z + (Math.random() - 0.5) * 0.4);
  p.scale.setScalar(0.7 + Math.random() * 0.5);
  p.userData.life = 0.5;
  p.userData.vy = 0.8 + Math.random() * 0.6;
}

// ============ GAME STATE ============
const state = {
  screen: 'menu', // menu | chat | intro | playing | cutscene | paused | result
  selectedMissionIdx: 0,
  mission: MISSIONS[0],
  stage: 'to_tapri', // Mission-specific stage
  roamVisited: new Set(),
  timeLeft: 120,
  holdingChai: false,
  riding: false,
  playerPos: new THREE.Vector3(WORLD.officeSpawn.x, WORLD.officeSpawn.y, WORLD.officeSpawn.z),
  playerRotY: 0,
  velY: 0,
  onGround: true,
  bikePos: new THREE.Vector3(WORLD.bikeSpawn.x, 0, WORLD.bikeSpawn.z),
  bikeRotY: WORLD.bikeSpawn.rotY,
  bikeSpeed: 0,
  bikeSteer: 0,
  smoothSteer: 0,
  smoothThrottle: 0,
  hp: 3,
  maxHp: 3,
  crashCooldown: 0,
  shakeIntensity: 0,
  crashFlashTimer: 0,
  camYaw: Math.PI, // behind player looking +Z
  camPitch: 0.34,
  camAutoCooldown: 0,
  introTimer: 0,
  cutsceneStep: 0,
  cutsceneTimer: 0,
  pradhanMode: 'sit',
  pradhanHoldingChai: false,
  spiritActive: false,
  spirit2Active: false,
  spiritPos: new THREE.Vector3(WORLD.bhutaPos.x, 0, WORLD.bhutaPos.z),
  spirit2Pos: new THREE.Vector3(46, 0, 74),
  ghostGraceTimer: 0,
  activeWaypoint: null, // { x, y, z, r, label }
  routeIdx: 0,
  elapsed: 0,
  toastTimer: 0,
  hornCooldown: 0
};

// ============ INPUT STATE (DESKTOP + MOBILE) ============
const keys = {};
const touchInput = {
  moveX: 0,
  moveY: 0,
  sprint: false,
  jumpQueued: false,
  actionQueued: false
};

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys[code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault();
  }
  audio.unlock();
  if (state.screen === 'playing') {
    if (code === 'KeyE' || code === 'Enter') handleAction();
    if (code === 'KeyH') triggerHorn();
    if (code === 'Space' && !state.riding) touchInput.jumpQueued = true;
    if (code === 'Escape' || code === 'KeyP') togglePause();
  } else if (state.screen === 'cutscene') {
    advanceCutscene();
  } else if (state.screen === 'paused' && code === 'Escape') {
    togglePause();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Desktop mouse camera orbit
let isMouseDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (e.pointerType === 'mouse' && state.screen === 'playing') {
    isMouseDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }
});
window.addEventListener('pointermove', (e) => {
  if (isMouseDragging && state.screen === 'playing') {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    state.camYaw -= dx * 0.0055;
    state.camPitch = Math.max(0.14, Math.min(0.85, state.camPitch + dy * 0.004));
    state.camAutoCooldown = 2.0;
  }
});
window.addEventListener('pointerup', () => {
  isMouseDragging = false;
});

// Mobile Virtual Joystick (multi-touch pointerId safe)
const joyZone = $('joystick-zone');
const joyKnob = $('joystick-knob');
let joyPointerId = null;
let joyCenter = { x: 0, y: 0 };
const JOY_MAX = 42;

joyZone.addEventListener('pointerdown', (e) => {
  audio.unlock();
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joyZone.setPointerCapture(e.pointerId);
  const rect = joyZone.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoystick(e.clientX, e.clientY);
});

joyZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.stopPropagation();
  updateJoystick(e.clientX, e.clientY);
});

const resetJoystick = (e) => {
  if (e && e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  touchInput.moveX = 0;
  touchInput.moveY = 0;
  joyKnob.style.transform = 'translate(0px, 0px)';
};
joyZone.addEventListener('pointerup', resetJoystick);
joyZone.addEventListener('pointercancel', resetJoystick);

function updateJoystick(cx, cy) {
  let dx = cx - joyCenter.x;
  let dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX) {
    dx = (dx / dist) * JOY_MAX;
    dy = (dy / dist) * JOY_MAX;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  // Smooth easing curve for precise gentle steering & snappy full turns!
  const nx = dx / JOY_MAX;
  const ny = dy / JOY_MAX;
  const mag = Math.hypot(nx, ny);
  if (mag < 0.08) {
    touchInput.moveX = 0;
    touchInput.moveY = 0;
  } else {
    const eased = Math.pow((mag - 0.08) / 0.92, 1.25);
    touchInput.moveX = (nx / mag) * eased;
    touchInput.moveY = (ny / mag) * eased;
  }
}

// Mobile Touch Camera Orbit Zone (right side)
let camPointerId = null;
let camLast = { x: 0, y: 0 };
cameraTouchZone.addEventListener('pointerdown', (e) => {
  if (state.screen !== 'playing') return;
  camPointerId = e.pointerId;
  camLast = { x: e.clientX, y: e.clientY };
  cameraTouchZone.setPointerCapture(e.pointerId);
});
cameraTouchZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== camPointerId || state.screen !== 'playing') return;
  const dx = e.clientX - camLast.x;
  const dy = e.clientY - camLast.y;
  camLast = { x: e.clientX, y: e.clientY };
  state.camYaw -= dx * 0.007;
  state.camPitch = Math.max(0.14, Math.min(0.85, state.camPitch + dy * 0.005));
  state.camAutoCooldown = 2.0;
});
const endCamTouch = (e) => {
  if (e.pointerId === camPointerId) camPointerId = null;
};
cameraTouchZone.addEventListener('pointerup', endCamTouch);
cameraTouchZone.addEventListener('pointercancel', endCamTouch);

// Mobile Action / Jump / Sprint / Horn Buttons
const btnSprint = $('btn-sprint');
btnSprint.addEventListener('pointerdown', (e) => { e.preventDefault(); touchInput.sprint = true; btnSprint.classList.add('pressed'); });
const releaseSprint = () => { touchInput.sprint = false; btnSprint.classList.remove('pressed'); };
btnSprint.addEventListener('pointerup', releaseSprint);
btnSprint.addEventListener('pointercancel', releaseSprint);
btnSprint.addEventListener('pointerleave', releaseSprint);

$('btn-jump').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  if (!state.riding) touchInput.jumpQueued = true;
});
$('btn-action').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  handleAction();
});
$('btn-horn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  triggerHorn();
});
interactPrompt.addEventListener('click', () => {
  audio.unlock();
  handleAction();
});

// ============ UI HELPERS ============
function updateStatsUI() {
  $('stat-coins').textContent = saveData.coins;
  $('stat-izzat').textContent = saveData.izzat;
  const pEl = $('stat-progress');
  if (pEl) pEl.textContent = `${saveData.completed.length}/100`;
}

function showToast(msg, duration = 2.4) {
  hudToast.textContent = msg;
  hudToast.classList.remove('hidden');
  state.toastTimer = duration;
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function updateLivesUI() {
  const el = $('hud-lives');
  if (state.maxHp >= 50) {
    el.textContent = '∞';
    el.classList.remove('low');
    return;
  }
  let hearts = '';
  for (let i = 0; i < state.maxHp; i++) {
    hearts += i < state.hp ? '❤️' : '🖤';
  }
  el.textContent = hearts;
  el.classList.toggle('low', state.hp <= 1);
}

function handleCrash(hitType, impactSpeed, nx, nz) {
  if (state.crashCooldown > 0 || state.screen !== 'playing') return;
  if (!hitType || hitType === 'bound') return;

  const isHardImpact = impactSpeed >= 4.2;
  if (!isHardImpact) return;

  // Always show crisp spark + camera shake + bounce feedback
  spawnSparks(state.bikePos);
  state.shakeIntensity = Math.min(0.65, impactSpeed * 0.045);
  state.crashFlashTimer = 0.24;
  screenFx.classList.add('crash-flash');
  state.crashCooldown = 1.05;

  // Push bike gently back away from wall/house along normal
  state.bikePos.x += nx * 0.85;
  state.bikePos.z += nz * 0.85;
  state.bikeSpeed = -Math.sign(state.bikeSpeed || 1) * Math.min(4.2, impactSpeed * 0.28);

  if (state.mission.id === 'roam') {
    audio.playCrash(false);
    showToast('💥 Sambhal ke chalao Sachiv ji!', 1.2);
    return;
  }

  state.hp = Math.max(0, state.hp - 1);
  updateLivesUI();

  if (state.hp <= 0) {
    audio.playCrash(true);
    const msgs = {
      house: 'Arre Sachiv ji! Ghar ki deewar mein bike thok di — AAP OUT HO GAYE! 💥',
      office: 'Panchayat Office ki deewar mein takkar! AAP OUT HO GAYE! 💥',
      tapri: 'Futkun ki tapri todd di! Chai gir gayi — OUT! 💥',
      obstacle: 'Road ke drum mein seedha ghus gaye — OUT! Dheere ghumao! 🚧',
      well: 'Kue se takkar lag gayi — OUT! Sambhal ke chalao! 💥',
      tree: 'Ped mein bike thok di — AAP OUT HO GAYE! 🌳'
    };
    finishMission(false, msgs[hitType] || 'Bhari takkar ho gayi — AAP OUT HO GAYE! 💥');
  } else {
    audio.playCrash(false);
    showToast(`💥 Takkar! ${state.hp} ${state.hp === 1 ? 'life' : 'lives'} bachi hai!`, 1.8);
  }
}

function toggleSound() {
  audio.unlock();
  audio.setEnabled(!audio.enabled);
  const icon = audio.enabled ? '🔊' : '🔇';
  $('menu-sound-btn').textContent = icon;
  $('hud-sound-btn').textContent = icon;
}
$('menu-sound-btn').addEventListener('click', toggleSound);
$('hud-sound-btn').addEventListener('click', toggleSound);

$('hud-touch-toggle').addEventListener('click', () => {
  showTouchControls = !showTouchControls;
  touchControls.classList.toggle('hidden', !showTouchControls);
  showToast(showTouchControls ? 'Touch controls ON' : 'Touch controls OFF', 1.4);
});

$('hud-pause-btn').addEventListener('click', togglePause);
$('btn-resume').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => {
  pauseModal.classList.add('hidden');
  startMissionGameplay(state.mission);
});
$('btn-quit').addEventListener('click', returnToMenu);
$('btn-menu').addEventListener('click', returnToMenu);
$('btn-replay').addEventListener('click', () => {
  resultModal.classList.add('hidden');
  startMissionGameplay(state.mission);
});
$('btn-next-mission').addEventListener('click', () => {
  resultModal.classList.add('hidden');
  const nextIdx = state.mission.levelNum > 0
    ? (state.mission.levelNum % MISSIONS.length)
    : 0;
  state.selectedMissionIdx = nextIdx;
  openMissionChat(MISSIONS[nextIdx]);
});

dialogueOverlay.addEventListener('click', advanceCutscene);

// ============ 100-LEVEL PICKER, CHAPTER TABS & FEATURED CARD ============
const carouselEl = $('mission-carousel');
const chapterBarEl = $('chapter-bar');
const levelsModal = $('levels-modal');
const levelsGridEl = $('levels-grid');

function getCheckpointByKey(key) {
  if (key === 'tapri') return { ...WORLD.tapriCheckpoint, label: STOP_LABELS.tapri, key: 'tapri' };
  if (key === 'tower') return { ...WORLD.waterTowerCheckpoint, label: STOP_LABELS.tower, key: 'tower' };
  if (key === 'bhuta') return { ...WORLD.bhutaCheckpoint, label: STOP_LABELS.bhuta, key: 'bhuta' };
  if (key === 'terrace') return { ...WORLD.pradhanCheckpoint, label: STOP_LABELS.terrace, key: 'terrace' };
  return { ...WORLD.officeCheckpoint, label: STOP_LABELS.office, key: 'office' };
}

function isLevelUnlocked(levelNum) {
  if (levelNum <= 1) return true;
  return saveData.completed.includes(levelNum - 1) || saveData.completed.includes(levelNum);
}

function getHighestUnlockedIdx() {
  let highest = 1;
  for (let i = 1; i <= MISSIONS.length; i++) {
    if (isLevelUnlocked(i)) highest = i;
  }
  return Math.min(MISSIONS.length - 1, highest - 1);
}

function renderChapterTabs() {
  const curLvl = state.selectedMissionIdx + 1;
  chapterBarEl.innerHTML = '';
  CHAPTERS.forEach((ch) => {
    const btn = document.createElement('button');
    const isAct = curLvl >= ch.start && curLvl <= ch.end;
    const unlocked = isLevelUnlocked(ch.start);
    btn.className = `chapter-tab${isAct ? ' active' : ''}${unlocked ? '' : ' locked-ch'}`;
    btn.textContent = `${unlocked ? '' : '🔒 '}${ch.label} • ${ch.badge}`;
    btn.addEventListener('click', () => {
      audio.unlock();
      if (!unlocked) {
        selectMissionCard(ch.start - 1);
        showToast(`🔒 Pehle Level ${ch.start - 1} paar karo!`, 2.0);
        return;
      }
      selectMissionCard(ch.start - 1);
    });
    chapterBarEl.appendChild(btn);
  });
}

function renderCarousel() {
  renderChapterTabs();
  carouselEl.innerHTML = '';
  const m = MISSIONS[state.selectedMissionIdx] || MISSIONS[0];
  const isDone = saveData.completed.includes(m.levelNum);
  const unlocked = isLevelUnlocked(m.levelNum);
  const posEl = $('level-pos-pill');
  if (posEl) {
    posEl.textContent = `Level ${m.levelNum} / ${MISSIONS.length}${isDone ? ' ✓' : unlocked ? '' : ' 🔒'}`;
  }

  const card = document.createElement('div');
  card.className = `mission-card active${unlocked ? '' : ' is-locked'}`;
  card.innerHTML = `
    <div class="mission-art">
      ${createMissionPortraitSVG(m.portrait)}
      <span class="card-badge-left ${m.badgeClass}">${unlocked ? m.badge : '🔒 LOCKED'}</span>
      <span class="card-badge-right">${isDone ? '✓ DONE' : unlocked ? m.tag : `CLEAR L${m.levelNum - 1}`}</span>
    </div>
    <div class="mission-body">
      <div class="mission-num">${m.num}</div>
      <div class="mission-title-hi">${m.titleHi}</div>
      <div class="mission-title-en">${m.titleEn}</div>
      <div class="mission-desc">${unlocked ? m.desc : `🔒 Level ${m.levelNum - 1} complete karne ke baad yeh level unlock hoga!`}</div>
      <div class="mission-rewards">
        <span class="reward-chip">🪙 +${m.coins}</span>
        <span class="reward-chip izzat">⭐ +${m.izzat} Izzat</span>
      </div>
      <button class="play-btn${unlocked ? '' : ' locked-btn'}">${unlocked ? `▶ Play Level ${m.levelNum}` : `🔒 Clear Level ${m.levelNum - 1} First`}</button>
    </div>
  `;
  card.querySelector('.play-btn').addEventListener('click', () => {
    audio.unlock();
    if (!unlocked) {
      audio.playFail();
      showToast(`🔒 Pehle Level ${m.levelNum - 1} paar karo!`, 2.2);
      return;
    }
    audio.playChatPing();
    openMissionChat(m);
  });
  carouselEl.appendChild(card);
}

function renderLevelsGrid() {
  levelsGridEl.innerHTML = '';
  MISSIONS.forEach((m, idx) => {
    const btn = document.createElement('button');
    const isDone = saveData.completed.includes(m.levelNum);
    const unlocked = isLevelUnlocked(m.levelNum);
    const isSel = idx === state.selectedMissionIdx;
    btn.className = `lvl-tile ${m.badgeClass}${isSel ? ' selected' : ''}${isDone ? ' done' : unlocked ? '' : ' locked'}`;
    btn.innerHTML = `<span>${m.levelNum}</span><small>${unlocked ? m.badge : 'LOCK'}</small>`;
    btn.addEventListener('click', () => {
      audio.unlock();
      if (!unlocked) {
        audio.playFail();
        // Quick friendly inline alert by updating modal subtitle or focusing current unlocked level
        state.selectedMissionIdx = getHighestUnlockedIdx();
        renderCarousel();
        levelsModal.classList.add('hidden');
        showToast(`🔒 Level ${m.levelNum} locked hai! Pehle Level ${m.levelNum - 1} paar karo.`, 2.4);
        return;
      }
      audio.playChatPing();
      state.selectedMissionIdx = idx;
      levelsModal.classList.add('hidden');
      renderCarousel();
    });
    levelsGridEl.appendChild(btn);
  });
}

function selectMissionCard(idx) {
  state.selectedMissionIdx = (idx + MISSIONS.length) % MISSIONS.length;
  renderCarousel();
}

$('carousel-prev').addEventListener('click', () => selectMissionCard(state.selectedMissionIdx - 1));
$('carousel-next').addEventListener('click', () => selectMissionCard(state.selectedMissionIdx + 1));
$('btn-open-levels').addEventListener('click', () => {
  audio.unlock();
  renderLevelsGrid();
  levelsModal.classList.remove('hidden');
});
$('btn-close-levels').addEventListener('click', () => levelsModal.classList.add('hidden'));
$('menu-roam-btn').addEventListener('click', () => {
  audio.unlock();
  audio.playChatPing();
  openMissionChat(FREE_ROAM_MISSION);
});

// ============ PHULERA CHAT FLOW ============
let chatTimers = [];
function clearChatTimers() {
  chatTimers.forEach(clearTimeout);
  chatTimers = [];
}

function openMissionChat(mission) {
  state.mission = mission;
  state.screen = 'chat';
  clearChatTimers();
  menuScreen.classList.add('hidden');
  hudScreen.classList.add('hidden');
  cameraTouchZone.classList.add('hidden');
  chatScreen.classList.remove('hidden');

  // Render sidebar contacts
  const listEl = $('chat-contact-list');
  listEl.innerHTML = CHAT_CONTACTS.map((c, i) => `
    <div class="chat-contact${c.name === mission.chatSender || (i === 0 && mission.chatSender === 'प्रधान जी') ? ' active' : ''}">
      <div class="contact-avatar">${c.avatar}</div>
      <div class="contact-info">
        <div class="contact-row">
          <span class="contact-name">${c.name}</span>
          <span class="contact-time">${c.time}</span>
        </div>
        <div class="contact-row">
          <span class="contact-preview">${c.preview}</span>
          ${c.unread ? `<span class="unread-badge">${c.unread}</span>` : ''}
        </div>
      </div>
    </div>
  `).join('');

  $('active-chat-avatar').textContent = mission.chatAvatar;
  $('active-chat-name').textContent = mission.chatSender;
  $('active-chat-status').textContent = 'typing...';

  const msgBox = $('chat-messages');
  const replyBox = $('chat-replies');
  msgBox.innerHTML = '';
  replyBox.innerHTML = '';

  const addBubble = (text, from = 'in') => {
    const b = document.createElement('div');
    b.className = `msg-bubble ${from}`;
    b.innerHTML = `${text}<span class="msg-time">now</span>`;
    msgBox.appendChild(b);
    msgBox.scrollTop = msgBox.scrollHeight;
    if (from === 'in') audio.playChatPing();
  };

  // Sequential incoming messages
  chatTimers.push(setTimeout(() => {
    addBubble(mission.chatMessages[0].text, 'in');
  }, 260));

  chatTimers.push(setTimeout(() => {
    addBubble(mission.chatMessages[1].text, 'in');
    $('active-chat-status').textContent = 'online';
    renderChatReplies(mission, msgBox, replyBox, addBubble);
  }, 1050));
}

function renderChatReplies(mission, msgBox, replyBox, addBubble) {
  replyBox.innerHTML = '';
  mission.replies.forEach((rep) => {
    const btn = document.createElement('button');
    btn.className = `reply-card${rep.recommended ? ' recommended' : ''}`;
    btn.innerHTML = `<span class="reply-num">${rep.num}</span><span>${rep.text}</span>`;
    btn.addEventListener('click', () => {
      audio.unlock();
      addBubble(rep.text, 'out');
      replyBox.innerHTML = '';
      $('active-chat-status').textContent = 'typing...';
      chatTimers.push(setTimeout(() => {
        $('active-chat-status').textContent = 'online';
        addBubble(rep.response, 'in');
        if (rep.recommended) {
          chatTimers.push(setTimeout(() => startMissionGameplay(mission), 1150));
        } else {
          // Gentle funny nudge back to option 1
          renderChatReplies(mission, msgBox, replyBox, addBubble);
        }
      }, 650));
    });
    replyBox.appendChild(btn);
  });
}

$('chat-back-btn').addEventListener('click', returnToMenu);
$('chat-skip-btn').addEventListener('click', () => {
  audio.unlock();
  clearChatTimers();
  startMissionGameplay(state.mission);
});

// ============ MISSION INITIALIZATION ============
function startMissionGameplay(mission) {
  clearChatTimers();
  confetti.stop();
  screenFx.classList.remove('danger');
  state.mission = mission;
  state.holdingChai = false;
  state.riding = false;
  state.velY = 0;
  state.onGround = true;
  state.bikeSpeed = 0;
  state.bikeSteer = 0;
  state.smoothSteer = 0;
  state.smoothThrottle = 0;
  state.maxHp = mission.maxHp ?? 3;
  state.hp = state.maxHp;
  state.crashCooldown = 0;
  state.shakeIntensity = 0;
  state.crashFlashTimer = 0;
  screenFx.classList.remove('crash-flash');
  updateLivesUI();

  world.setHardObstaclesVisible(Boolean(mission.hardObstacles));

  state.playerPos.set(WORLD.officeSpawn.x, WORLD.officeSpawn.y, WORLD.officeSpawn.z);
  state.playerRotY = 0;
  state.bikePos.set(WORLD.bikeSpawn.x, 0, WORLD.bikeSpawn.z);
  state.bikeRotY = WORLD.bikeSpawn.rotY;
  state.camYaw = Math.PI;
  state.camPitch = 0.34;
  state.timeLeft = mission.timeLimit;
  state.roamVisited.clear();
  state.pradhanMode = 'sit';
  state.pradhanHoldingChai = false;
  state.spiritActive = false;
  state.spirit2Active = false;
  bhutaSpirit.visible = false;
  bhutaSpirit2.visible = false;
  state.spiritPos.set(WORLD.bhutaPos.x, 0, WORLD.bhutaPos.z);
  state.spirit2Pos.set(46, 0, 74);
  bhutaSpirit.position.copy(state.spiritPos);
  bhutaSpirit2.position.copy(state.spirit2Pos);
  state.ghostGraceTimer = 3.2;

  bike.root.position.copy(state.bikePos);
  bike.root.rotation.set(0, state.bikeRotY, 0);
  bike.headlight.intensity = mission.mode === 'night' ? 3.8 : 0;

  setTimeOfDay(mission.mode);

  // Set initial objective & waypoint via dynamic route engine (supports all 100 levels + Free Roam!)
  state.routeIdx = 0;
  if (mission.id === 'roam') {
    state.stage = 'roam';
    setObjective('Phulera ghoomo! (0/3 spots)', getCheckpointByKey('tapri'));
  } else {
    state.stage = 'route';
    const firstKey = mission.route[0];
    const firstCp = getCheckpointByKey(firstKey);
    const total = mission.route.length;
    setObjective(
      `${mission.num} (1/${total}): ${firstCp.label}${mission.maxHp === 1 ? ' • 1 LIFE!' : ''}`,
      firstCp
    );
    // Activate spirits immediately unless level wakes spirit specifically on Bhuta stop
    if ((mission.ghostCount || 0) >= 1 && !mission.ghostOnStop) {
      state.spiritActive = true;
      bhutaSpirit.visible = true;
      audio.playSpook();
      screenFx.classList.add('danger');
    }
    if ((mission.ghostCount || 0) >= 2 && !mission.ghostOnStop) {
      state.spirit2Active = true;
      bhutaSpirit2.visible = true;
    }
  }

  // Smooth zoom intro from desk laptop behind Sachiv Ji
  state.screen = 'intro';
  state.introTimer = 1.6;
  chatScreen.classList.add('hidden');
  menuScreen.classList.add('hidden');
  resultModal.classList.add('hidden');
  pauseModal.classList.add('hidden');
  dialogueOverlay.classList.add('hidden');
  hudScreen.classList.remove('hidden');
  cameraTouchZone.classList.toggle('hidden', false);
  touchControls.classList.toggle('hidden', !showTouchControls);
  $('btn-horn').classList.add('hidden');
  $('hud-timer').classList.toggle('hidden', mission.timeLimit === 0);
  $('hud-timer').classList.remove('urgent');
  $('hud-timer').textContent = formatTime(state.timeLeft);
  $('hud-status-chip').classList.add('hidden');
  interactPrompt.classList.add('hidden');
  hudToast.classList.add('hidden');
  state.toastTimer = 0;
  if (state.activeWaypoint) {
    const startDist = Math.hypot(state.activeWaypoint.x - state.playerPos.x, state.activeWaypoint.z - state.playerPos.z);
    $('hud-wp-dist').textContent = `${Math.max(0, Math.round(startDist))}m`;
  }
  drawMinimap();
}

function setObjective(text, waypoint) {
  $('hud-objective').textContent = text;
  state.activeWaypoint = waypoint;
  if (waypoint) {
    world.animated.checkpointRing.visible = true;
    world.animated.checkpointRing.position.set(waypoint.x, waypoint.y + 0.14, waypoint.z);
    world.animated.checkpointBeacon.visible = true;
    world.animated.checkpointBeacon.position.set(waypoint.x, waypoint.y + 8, waypoint.z);
    $('hud-wp-label').textContent = waypoint.label || 'TARGET';
    $('hud-waypoint').classList.remove('hidden');
  } else {
    world.animated.checkpointRing.visible = false;
    world.animated.checkpointBeacon.visible = false;
    $('hud-waypoint').classList.add('hidden');
  }
}

function returnToMenu() {
  clearChatTimers();
  confetti.stop();
  audio.updateBikeEngine(false, 0);
  screenFx.classList.remove('danger');
  setTimeOfDay('day');
  state.screen = 'menu';
  state.riding = false;
  state.holdingChai = false;
  world.animated.checkpointRing.visible = false;
  world.animated.checkpointBeacon.visible = false;
  world.animated.guideArrows.forEach((a) => (a.visible = false));
  world.setHardObstaclesVisible(false);
  bhutaSpirit.visible = false;
  bhutaSpirit2.visible = false;
  state.spiritActive = false;
  state.spirit2Active = false;
  screenFx.classList.remove('crash-flash');

  menuScreen.classList.remove('hidden');
  chatScreen.classList.add('hidden');
  hudScreen.classList.add('hidden');
  touchControls.classList.add('hidden');
  cameraTouchZone.classList.add('hidden');
  pauseModal.classList.add('hidden');
  resultModal.classList.add('hidden');
  dialogueOverlay.classList.add('hidden');
  state.selectedMissionIdx = getHighestUnlockedIdx();
  updateStatsUI();
  renderCarousel();
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    pauseModal.classList.remove('hidden');
    audio.updateBikeEngine(false, 0);
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    pauseModal.classList.add('hidden');
  }
}

// ============ ACTIONS & INTERACTIONS ============
function triggerHorn() {
  if (state.hornCooldown > 0) return;
  audio.playHorn();
  state.hornCooldown = 0.55;
  showToast('📯 Peep Peep!', 0.9);
}

function getNearbyAction() {
  const distToBike = Math.hypot(state.playerPos.x - state.bikePos.x, state.playerPos.z - state.bikePos.z);
  if (state.riding) {
    return { type: 'dismount', key: 'E', label: 'Get Off Bike' };
  }
  if (distToBike < 3.6 && Math.abs(state.playerPos.y) < 1.2) {
    return { type: 'mount', key: 'E', label: 'Ride Motorcycle 🏍️' };
  }
  return null;
}

function handleAction() {
  if (state.screen !== 'playing') return;
  const act = getNearbyAction();
  if (!act) return;

  if (act.type === 'mount') {
    state.riding = true;
    state.playerPos.copy(state.bikePos);
    state.playerRotY = state.bikeRotY;
    $('btn-horn').classList.remove('hidden');
    showToast('🏍️ Full speed mein chalao! (H for horn)', 1.8);
  } else if (act.type === 'dismount') {
    state.riding = false;
    state.bikeSpeed = 0;
    audio.updateBikeEngine(false, 0);
    // Step cleanly to the left side of motorcycle
    const offX = -Math.cos(state.bikeRotY) * 1.4;
    const offZ = Math.sin(state.bikeRotY) * 1.4;
    state.playerPos.set(state.bikePos.x + offX, 0, state.bikePos.z + offZ);
    world.resolveCollisions(state.playerPos, 0.45, state.playerPos.y);
    $('btn-horn').classList.add('hidden');
  } else if (act.type === 'take_chai') {
    collectChai();
  } else if (act.type === 'deliver_chai') {
    startChaiCutscene();
  }
}

function collectChai() {
  if (state.stage !== 'to_tapri') return;
  audio.playPickup();
  state.holdingChai = true;
  state.stage = 'to_pradhan';
  state.timeLeft = 120; // Fresh 2 minutes from the tapri just like the reel!
  setObjective('Chai Pradhan ji tak le jao', { ...WORLD.pradhanCheckpoint, label: 'TERRACE' });
  showToast('☕ Garam chai mil gayi! Pradhan ji ki chhat pe chalo!', 2.8);
}

// ============ CELEBRATION CUTSCENE (MISSION 1) ============
function startChaiCutscene() {
  state.screen = 'cutscene';
  state.riding = false;
  audio.updateBikeEngine(false, 0);
  state.cutsceneStep = 0;
  state.cutsceneTimer = 0;
  state.holdingChai = true;
  world.animated.checkpointRing.visible = false;
  world.animated.checkpointBeacon.visible = false;
  world.animated.guideArrows.forEach((a) => (a.visible = false));
  hudScreen.classList.add('hidden');
  touchControls.classList.add('hidden');
  cameraTouchZone.classList.add('hidden');

  // Position Sachiv Ji right in front of Pradhan Ji on the terrace
  state.playerPos.set(WORLD.pradhanSeat.x + 2.3, WORLD.pradhanTerraceY, WORLD.pradhanSeat.z + 0.35);
  state.playerRotY = -Math.PI / 2 - 0.1;
  pradhan.root.rotation.y = Math.PI / 2;
  state.pradhanMode = 'sit';
  state.pradhanHoldingChai = false;

  showDialogue('प्रधान जी', 'धन्यवाद सचिव जी', 'Thank you, Sachiv Ji');
}

function showDialogue(speaker, hi, en) {
  dialogueOverlay.classList.remove('hidden');
  $('dialogue-speaker').textContent = speaker;
  $('dialogue-text-hi').textContent = hi;
  $('dialogue-text-en').textContent = en;
}

function advanceCutscene() {
  if (state.screen !== 'cutscene') return;
  state.cutsceneStep++;
  if (state.cutsceneStep === 1) {
    // Sachiv Ji hands over chai & replies
    state.holdingChai = false;
    state.pradhanHoldingChai = true;
    showDialogue('सचिव जी', 'अरे कोई बात नहीं प्रधान जी', 'Oh, no problem, Pradhan Ji');
  } else if (state.cutsceneStep === 2) {
    // Pradhan Ji sips chai → both stand up and DANCE with confetti!
    dialogueOverlay.classList.add('hidden');
    state.pradhanMode = 'dance';
    state.pradhanHoldingChai = false;
    confetti.trigger({ x: WORLD.pradhanSeat.x + 1.2, y: WORLD.pradhanTerraceY, z: WORLD.pradhanSeat.z });
    audio.playVictory();
    state.cutsceneTimer = 4.2;
  } else if (state.cutsceneStep >= 3) {
    finishMission(true, 'Chai ekdum garam pahunchi! Pradhan ji khush!');
  }
}

// ============ WIN / LOSE RESULT ============
function finishMission(won, subtitle) {
  state.screen = 'result';
  audio.updateBikeEngine(false, 0);
  screenFx.classList.remove('danger');
  hudScreen.classList.add('hidden');
  touchControls.classList.add('hidden');
  cameraTouchZone.classList.add('hidden');
  dialogueOverlay.classList.add('hidden');

  const m = state.mission;
  if (won) {
    if (!m.danceEnding) audio.playVictory();
    const bonusCoins = m.timeLimit > 0 ? Math.floor(state.timeLeft * 0.5) : 0;
    const totalCoins = m.coins + bonusCoins;
    saveData.coins += totalCoins;
    saveData.izzat += m.izzat;
    if (m.levelNum > 0 && !saveData.completed.includes(m.levelNum)) {
      saveData.completed.push(m.levelNum);
    }
    persistSave(saveData);
    updateStatsUI();

    $('result-badge').textContent = m.levelNum > 0 ? `LEVEL ${m.levelNum} COMPLETE` : 'FREE ROAM COMPLETE';
    $('result-title').textContent = m.levelNum === 100 ? '👑 LEGEND OF PHULERA!' : 'शाबाश सचिव जी!';
    $('result-sub').textContent = subtitle;
    $('result-rewards').classList.remove('hidden');
    $('res-coins').textContent = `+${totalCoins}`;
    $('res-izzat').textContent = `+${m.izzat}`;
    $('res-time').textContent = m.timeLimit > 0 ? formatTime(state.timeLeft) : '∞';
    const nextBtn = $('btn-next-mission');
    nextBtn.textContent = m.levelNum >= 100 ? '↺ Replay Level 1' : `▶ Level ${m.levelNum + 1}`;
    nextBtn.classList.remove('hidden');
  } else {
    audio.playFail();
    confetti.stop();
    $('result-badge').textContent = 'MISSION FAILED';
    $('result-title').textContent = 'अरे रे रे!';
    $('result-sub').textContent = subtitle;
    $('result-rewards').classList.add('hidden');
    $('btn-next-mission').classList.add('hidden');
  }
  resultModal.classList.remove('hidden');
}

// ============ MINIMAP RENDERER ============
function drawMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 0.62;

  minimapCtx.clearRect(0, 0, w, h);
  minimapCtx.fillStyle = state.mission.mode === 'night' ? '#0f172a' : '#2a2015';
  minimapCtx.fillRect(0, 0, w, h);

  const toMap = (wx, wz) => ({
    x: cx + (wx - state.playerPos.x) * scale,
    y: cy + (wz - state.playerPos.z) * scale
  });

  // Roads
  minimapCtx.strokeStyle = 'rgba(214, 178, 120, 0.5)';
  minimapCtx.lineWidth = 6;
  const r1a = toMap(0, -2);
  const r1b = toMap(0, 92);
  minimapCtx.beginPath(); minimapCtx.moveTo(r1a.x, r1a.y); minimapCtx.lineTo(r1b.x, r1b.y); minimapCtx.stroke();

  const r2a = toMap(0, 26);
  const r2b = toMap(-56, 26);
  minimapCtx.beginPath(); minimapCtx.moveTo(r2a.x, r2a.y); minimapCtx.lineTo(r2b.x, r2b.y); minimapCtx.stroke();

  const r3a = toMap(0, 52);
  const r3b = toMap(58, 52);
  minimapCtx.beginPath(); minimapCtx.moveTo(r3a.x, r3a.y); minimapCtx.lineTo(r3b.x, r3b.y); minimapCtx.stroke();

  // Bike icon (blue dot)
  if (!state.riding) {
    const bp = toMap(state.bikePos.x, state.bikePos.z);
    minimapCtx.fillStyle = '#3b82f6';
    minimapCtx.beginPath(); minimapCtx.arc(bp.x, bp.y, 4, 0, Math.PI * 2); minimapCtx.fill();
  }

  // Waypoint target (pulsing yellow dot)
  if (state.activeWaypoint) {
    const tp = toMap(state.activeWaypoint.x, state.activeWaypoint.z);
    const dx = tp.x - cx;
    const dy = tp.y - cy;
    const d = Math.hypot(dx, dy);
    const maxR = cx - 8;
    const tx = d > maxR ? cx + (dx / d) * maxR : tp.x;
    const ty = d > maxR ? cy + (dy / d) * maxR : tp.y;
    minimapCtx.fillStyle = '#facc15';
    minimapCtx.beginPath(); minimapCtx.arc(tx, ty, 5 + Math.sin(state.elapsed * 8) * 1.2, 0, Math.PI * 2); minimapCtx.fill();
  }

  // Spirit markers if chasing
  if (state.spiritActive) {
    const sp = toMap(state.spiritPos.x, state.spiritPos.z);
    minimapCtx.fillStyle = '#ef4444';
    minimapCtx.beginPath(); minimapCtx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2); minimapCtx.fill();
  }
  if (state.spirit2Active) {
    const sp2 = toMap(state.spirit2Pos.x, state.spirit2Pos.z);
    minimapCtx.fillStyle = '#c084fc';
    minimapCtx.beginPath(); minimapCtx.arc(sp2.x, sp2.y, 4.5, 0, Math.PI * 2); minimapCtx.fill();
  }

  // Player arrow in center
  minimapCtx.save();
  minimapCtx.translate(cx, cy);
  minimapCtx.rotate(-state.playerRotY + Math.PI);
  minimapCtx.fillStyle = '#fff';
  minimapCtx.beginPath();
  minimapCtx.moveTo(0, -6);
  minimapCtx.lineTo(4.5, 5);
  minimapCtx.lineTo(-4.5, 5);
  minimapCtx.closePath();
  minimapCtx.fill();
  minimapCtx.restore();
}

// ============ UPDATE LOOP ============
const clock = new THREE.Clock();

function update(dt) {
  state.elapsed += dt;
  if (state.hornCooldown > 0) state.hornCooldown -= dt;
  if (state.crashCooldown > 0) state.crashCooldown -= dt;
  if (state.shakeIntensity > 0) state.shakeIntensity = Math.max(0, state.shakeIntensity - dt * 1.9);
  if (state.crashFlashTimer > 0) {
    state.crashFlashTimer -= dt;
    if (state.crashFlashTimer <= 0) screenFx.classList.remove('crash-flash');
  }

  // Update crash spark particles
  sparkParticles.forEach((s) => {
    if (!s.visible) return;
    s.userData.life -= dt;
    s.userData.vy -= 18 * dt;
    s.position.x += s.userData.vx * dt;
    s.position.y += s.userData.vy * dt;
    s.position.z += s.userData.vz * dt;
    s.material.opacity = Math.max(0, s.userData.life * 2.2);
    if (s.userData.life <= 0) s.visible = false;
  });

  // Hide toast smoothly
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) hudToast.classList.add('hidden');
  }

  // Ambient world animations (fan, steam, lantern, dog, NPCs)
  if (world.animated.fanBlades) {
    world.animated.fanBlades.rotation.z += dt * 15;
    world.animated.fanHead.rotation.y = Math.sin(state.elapsed * 1.1) * 0.65;
  }
  world.animated.steamPuffs.forEach((s) => {
    const p = (state.elapsed * 0.65 + s.userData.offset) % 1;
    s.position.y = s.userData.baseY + p * 1.8;
    s.position.x = s.userData.baseX + Math.sin(state.elapsed * 2 + s.userData.offset * 6) * 0.14;
    s.scale.setScalar(0.6 + p * 1.2);
    s.material.opacity = (1 - p) * 0.55;
  });
  if (world.animated.lanternLight && state.mission.mode === 'night') {
    world.animated.lanternLight.intensity = 2.6 + Math.sin(state.elapsed * 11) * 0.65;
  }
  if (world.animated.fireflies.visible) {
    world.animated.fireflies.rotation.y += dt * 0.04;
  }
  villageDog.tail.rotation.z = Math.sin(state.elapsed * 10) * 0.45;
  animateCharacter(vendor, 'idle', dt, state.elapsed, false);
  const trafficMult = state.mission.trafficSpeed || 1;
  npcs.forEach((n) => {
    if (n.walkZ) {
      n.z += n.dir * 1.9 * trafficMult * dt;
      if (n.z > n.walkZ[1]) n.dir = -1;
      if (n.z < n.walkZ[0]) n.dir = 1;
      n.char.root.position.set(n.x, 0, n.z);
      n.char.root.rotation.y = n.dir > 0 ? 0 : Math.PI;
      animateCharacter(n.char, trafficMult > 1.5 ? 'run' : 'walk', dt, state.elapsed, false);
    } else {
      animateCharacter(n.char, 'idle', dt, state.elapsed, false);
    }
  });

  // Update dust puffs
  dustParticles.forEach((p) => {
    if (!p.visible) return;
    p.userData.life -= dt;
    p.position.y += p.userData.vy * dt;
    p.scale.multiplyScalar(1 + dt * 1.4);
    p.material.opacity = Math.max(0, p.userData.life * 0.85);
    if (p.userData.life <= 0) p.visible = false;
  });

  // Screen-specific logic
  if (state.screen === 'menu' || state.screen === 'chat') {
    // Cinematic slow golden-hour orbit over Phulera village
    const a = state.elapsed * 0.14;
    camera.position.set(Math.sin(a) * 34, 15.5 + Math.sin(a * 0.7) * 2.2, 24 + Math.cos(a) * 32);
    camera.lookAt(0, 2.5, 22);
    sachiv.root.position.set(WORLD.officeSpawn.x, WORLD.officeSpawn.y, WORLD.officeSpawn.z);
    sachiv.root.rotation.y = 0;
    animateCharacter(sachiv, 'idle', dt, state.elapsed, false);
    animateCharacter(pradhan, 'sit', dt, state.elapsed, false);
    return;
  }

  if (state.screen === 'intro') {
    state.introTimer -= dt;
    const t = 1 - Math.max(0, state.introTimer / 1.6);
    const ease = 1 - Math.pow(1 - t, 3);
    // Zoom from laptop on Sachiv Ji's desk into behind-the-shoulder view!
    const startPos = new THREE.Vector3(-0.3, 1.45, -6.9);
    const endPos = new THREE.Vector3(0, 2.75, -8.8);
    camera.position.lerpVectors(startPos, endPos, ease);
    camera.lookAt(0, 1.45, 2);
    sachiv.root.position.copy(state.playerPos);
    sachiv.root.rotation.y = 0;
    animateCharacter(sachiv, 'idle', dt, state.elapsed, false);
    drawMinimap();
    if (state.introTimer <= 0) {
      state.screen = 'playing';
      showToast('🏍️ Bahar motorcycle khadi hai — E / ✋ se chalao!', 3.2);
    }
    return;
  }

  if (state.screen === 'cutscene') {
    // Cinematic terrace framing on Pradhan Ji & Sachiv Ji
    const targetPos = new THREE.Vector3(WORLD.pradhanSeat.x + 1.2, WORLD.pradhanTerraceY + 1.5, WORLD.pradhanSeat.z + 0.1);
    const camAngle = state.cutsceneStep >= 2 ? state.elapsed * 0.35 : 0.45;
    camera.position.lerp(
      new THREE.Vector3(targetPos.x + Math.sin(camAngle) * 5.6, targetPos.y + 1.65, targetPos.z + Math.cos(camAngle) * 5.6),
      dt * 4
    );
    camera.lookAt(targetPos);

    sachiv.root.position.copy(state.playerPos);
    sachiv.root.rotation.y = state.cutsceneStep >= 2 ? 0.35 : -Math.PI / 2 - 0.1;
    animateCharacter(sachiv, state.cutsceneStep >= 2 ? 'dance' : 'idle', dt, state.elapsed, state.holdingChai);
    animateCharacter(pradhan, state.pradhanMode, dt, state.elapsed, state.pradhanHoldingChai);
    confetti.update(dt, WORLD.pradhanTerraceY);

    if (state.cutsceneStep === 2) {
      state.cutsceneTimer -= dt;
      if (state.cutsceneTimer <= 0) {
        state.cutsceneStep = 3;
        finishMission(true, 'Chai ekdum garam pahunchi! Pradhan ji khush!');
      }
    }
    return;
  }

  if (state.screen === 'paused' || state.screen === 'result') {
    confetti.update(dt, WORLD.pradhanTerraceY);
    animateCharacter(pradhan, state.pradhanMode, dt, state.elapsed, state.pradhanHoldingChai);
    if (state.screen === 'result' && state.pradhanMode === 'dance') {
      animateCharacter(sachiv, 'dance', dt, state.elapsed, false);
    }
    return;
  }

  // ============ ACTIVE GAMEPLAY ============
  // Gather combined keyboard + mobile joystick input
  let ix = touchInput.moveX;
  let iy = touchInput.moveY;
  if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
  if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
  const ilen = Math.hypot(ix, iy);
  if (ilen > 1) { ix /= ilen; iy /= ilen; }
  const sprinting = touchInput.sprint || keys['ShiftLeft'] || keys['ShiftRight'];

  let moving = false;

  if (state.riding) {
    // Buttery smooth arcade Motorcycle Physics — responsive on BOTH mobile joystick and keyboard!
    const rawThrottle = -iy; // push forward = positive
    const rawSteer = -ix;
    state.smoothThrottle = THREE.MathUtils.lerp(state.smoothThrottle, rawThrottle, Math.min(1, dt * 10));
    state.smoothSteer = THREE.MathUtils.lerp(state.smoothSteer, rawSteer, Math.min(1, dt * 11));

    const maxSpeed = sprinting ? 25.5 : 18.8;
    const prevSpeed = Math.abs(state.bikeSpeed);

    if (Math.abs(state.smoothThrottle) > 0.04) {
      const accel = state.smoothThrottle > 0 ? 20 : 15;
      state.bikeSpeed += state.smoothThrottle * accel * dt;
    } else {
      state.bikeSpeed *= Math.pow(0.28, dt);
    }
    if (keys['Space']) {
      state.bikeSpeed *= Math.pow(0.05, dt);
    }
    state.bikeSpeed = Math.max(-8, Math.min(maxSpeed, state.bikeSpeed));

    const speedRatio = Math.abs(state.bikeSpeed) / maxSpeed;
    if (Math.abs(state.bikeSpeed) > 0.25) {
      const rev = state.bikeSpeed >= 0 ? 1 : -1;
      state.bikeRotY += state.smoothSteer * 2.65 * rev * Math.min(1, 0.4 + speedRatio) * dt;
    }

    state.bikePos.x += Math.sin(state.bikeRotY) * state.bikeSpeed * dt;
    state.bikePos.z += Math.cos(state.bikeRotY) * state.bikeSpeed * dt;

    // House / obstacle / tree collision check → triggers crash OUT system!
    const colInfo = world.resolveCollisions(state.bikePos, 1.05, 0);
    if (colInfo.hit && prevSpeed >= 4.2) {
      handleCrash(colInfo.hitType, prevSpeed, colInfo.nx, colInfo.nz);
      if (state.screen !== 'playing') return;
    }

    state.bikePos.y = world.getGroundHeight(state.bikePos.x, state.bikePos.z);

    // Prevent riding bike up onto steep terrace staircase (prompt player to walk!)
    if (state.bikePos.y > 0.5) {
      state.bikePos.x = Math.max(state.bikePos.x, -38.8);
      state.bikePos.y = 0;
      state.bikeSpeed *= -0.25;
      showToast('Chhat pe jaane ke liye bike se utro! (E / ✋)', 1.5);
    }

    // Visual bike updates with subtle smooth suspension bob
    bike.root.position.set(
      state.bikePos.x,
      state.bikePos.y + Math.sin(state.elapsed * 22) * 0.015 * speedRatio,
      state.bikePos.z
    );
    bike.root.rotation.y = state.bikeRotY;
    bike.body.rotation.z = THREE.MathUtils.lerp(bike.body.rotation.z, state.smoothSteer * speedRatio * 0.28, dt * 10);
    bike.frontWheel.rotation.x += state.bikeSpeed * dt * 2.2;
    bike.backWheel.rotation.x += state.bikeSpeed * dt * 2.2;

    if (speedRatio > 0.35 && Math.random() < 0.45) {
      spawnDust(state.bikePos);
    }

    state.playerPos.copy(state.bikePos);
    state.playerRotY = state.bikeRotY;
    sachiv.root.position.set(state.bikePos.x, state.bikePos.y + 0.16, state.bikePos.z);
    sachiv.root.rotation.y = state.bikeRotY;
    sachiv.root.rotation.z = bike.body.rotation.z;
    animateCharacter(sachiv, 'ride', dt, state.elapsed, state.holdingChai);

    // Dynamic FOV kick for exciting speed feel!
    const targetFov = 60 + speedRatio * 9;
    if (Math.abs(camera.fov - targetFov) > 0.1) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 5);
      camera.updateProjectionMatrix();
    }

    // Auto-follow camera smoothly behind bike
    if (state.camAutoCooldown <= 0 && Math.abs(state.bikeSpeed) > 1.2) {
      const targetYaw = state.bikeRotY + Math.PI;
      let diff = targetYaw - state.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.camYaw += diff * Math.min(1, dt * 4.8);
    }
    audio.updateBikeEngine(true, speedRatio);
  } else {
    if (Math.abs(camera.fov - 60) > 0.1) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, 60, dt * 6);
      camera.updateProjectionMatrix();
    }
    // On-Foot Exploration (relative to camera angle!)
    audio.updateBikeEngine(false, 0);
    sachiv.root.rotation.z = 0;

    if (ilen > 0.08) {
      moving = true;
      const speed = sprinting ? 9.6 : 6.0;
      const fwdX = -Math.sin(state.camYaw);
      const fwdZ = -Math.cos(state.camYaw);
      const rightX = Math.cos(state.camYaw);
      const rightZ = -Math.sin(state.camYaw);
      const moveX = fwdX * (-iy) + rightX * ix;
      const moveZ = fwdZ * (-iy) + rightZ * ix;
      const targetRot = Math.atan2(moveX, moveZ);

      let diff = targetRot - state.playerRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.playerRotY += diff * Math.min(1, dt * 12);

      state.playerPos.x += moveX * speed * dt;
      state.playerPos.z += moveZ * speed * dt;
      world.resolveCollisions(state.playerPos, 0.45, state.playerPos.y);
    }

    // Jump & smooth vertical ground height (Office floor / Staircase ramp / Terrace)
    const groundY = world.getGroundHeight(state.playerPos.x, state.playerPos.z);
    if (touchInput.jumpQueued && state.onGround) {
      state.velY = 7.4;
      state.onGround = false;
      audio.playJump();
    }
    touchInput.jumpQueued = false;

    state.velY -= 19.5 * dt;
    state.playerPos.y += state.velY * dt;
    if (state.playerPos.y <= groundY) {
      state.playerPos.y = groundY;
      state.velY = 0;
      state.onGround = true;
    } else if (state.playerPos.y - groundY < 0.3 && state.velY <= 0) {
      state.playerPos.y = groundY;
      state.velY = 0;
      state.onGround = true;
    }

    sachiv.root.position.copy(state.playerPos);
    sachiv.root.rotation.y = state.playerRotY;
    animateCharacter(sachiv, moving ? (sprinting ? 'run' : 'walk') : 'idle', dt, state.elapsed, state.holdingChai);
  }

  // Ambient audio (pedestal fan squeak near office + footsteps + crickets)
  const distToFan = Math.hypot(state.playerPos.x - WORLD.fanPos.x, state.playerPos.z - WORLD.fanPos.z);
  audio.updateAmbience(dt, distToFan, state.mission.mode === 'night', moving && state.onGround, sprinting);

  // Smooth third-person camera with office wall/lintel occlusion prevention
  if (state.camAutoCooldown > 0) state.camAutoCooldown -= dt;
  const camDist = state.riding ? 7.6 : 5.8;
  const camTarget = new THREE.Vector3(state.playerPos.x, state.playerPos.y + 1.85, state.playerPos.z);
  const desiredCam = new THREE.Vector3(
    camTarget.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
    camTarget.y + Math.sin(state.camPitch) * camDist + 0.6,
    camTarget.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
  );
  // Keep camera clear of Panchayat office roof & doorway lintel
  const inOrNearOfficeX = Math.abs(state.playerPos.x) < 7.2 && Math.abs(desiredCam.x) < 7.2;
  if (inOrNearOfficeX) {
    if (state.playerPos.z >= -0.9 && state.playerPos.z < 5.6 && desiredCam.z < -0.2) {
      desiredCam.z = Math.max(desiredCam.z, 0.25);
      desiredCam.y = Math.min(desiredCam.y, 3.05);
    } else if (state.playerPos.z < -0.9) {
      desiredCam.z = Math.max(desiredCam.z, -10.3);
      desiredCam.y = Math.min(desiredCam.y, 3.25);
    }
  }
  // Keep camera above ground
  desiredCam.y = Math.max(world.getGroundHeight(desiredCam.x, desiredCam.z) + 0.9, desiredCam.y);
  camera.position.lerp(desiredCam, Math.min(1, dt * 10.5));
  if (state.shakeIntensity > 0.01) {
    camera.position.x += (Math.random() - 0.5) * state.shakeIntensity;
    camera.position.y += (Math.random() - 0.5) * state.shakeIntensity * 0.7;
  }
  camera.lookAt(camTarget);

  // Animate Pradhan Ji on terrace
  animateCharacter(pradhan, state.pradhanMode, dt, state.elapsed, state.pradhanHoldingChai);

  // ---- Countdown Timer ----
  if (state.mission.timeLimit > 0) {
    state.timeLeft -= dt;
    const tEl = $('hud-timer');
    tEl.textContent = formatTime(state.timeLeft);
    tEl.classList.toggle('urgent', state.timeLeft <= 20);
    if (state.timeLeft <= 0) {
      const msg = state.mission.id === 'chai'
        ? 'Arre Sachiv ji, chai thandi ho gayi! Phir se try karo.'
        : 'Time khatam! Agli baar aur tezi se bhaago!';
      finishMission(false, msg);
      return;
    }
  }

  // ---- Spirit Chasers (active in Levels 3, 5, 6) ----
  const updateSpirit = (active, pos, mesh, speed) => {
    if (!active) return false;
    const dx = state.playerPos.x - pos.x;
    const dz = state.playerPos.z - pos.z;
    const dist = Math.hypot(dx, dz) || 1;
    pos.x += (dx / dist) * speed * dt;
    pos.z += (dz / dist) * speed * dt;
    mesh.position.set(pos.x, 0.25 + Math.sin(state.elapsed * 5) * 0.35, pos.z);
    mesh.rotation.y = Math.atan2(dx, dz);
    return dist < 2.25;
  };

  if (state.ghostGraceTimer > 0) {
    state.ghostGraceTimer -= dt;
  } else {
    const gMult = state.mission.ghostSpeedMult || 1;
    const onFootInOffice = !state.riding && state.playerPos.z < 1.5;
    const baseG1 = onFootInOffice ? 3.2 : (state.riding ? 10.6 : 5.8);
    const baseG2 = onFootInOffice ? 3.2 : (state.riding ? 11.1 : 6.1);
    if (state.spiritActive && updateSpirit(true, state.spiritPos, bhutaSpirit, baseG1 * gMult)) {
      finishMission(false, 'Bhuta Ped ke bhoot ne pakad liya! 😱 Tez bhagao!');
      return;
    }
    if (state.spirit2Active && updateSpirit(true, state.spirit2Pos, bhutaSpirit2, baseG2 * gMult)) {
      finishMission(false, 'Doosre bhoot ne pakad liya! 👻 Phir se try karo!');
      return;
    }
  }

  // ---- Dynamic Checkpoint Progression (All 100 Levels + Free Roam!) ----
  const nearSpot = (spot, rPad = 0, needTerrace = false) => {
    const d = Math.hypot(state.playerPos.x - spot.x, state.playerPos.z - spot.z);
    const dy = needTerrace ? Math.abs(state.playerPos.y - WORLD.pradhanTerraceY) : 0;
    return d < spot.r + rPad && dy < (needTerrace ? 1.3 : 99);
  };

  if (state.mission.id === 'roam') {
    const spots = [
      getCheckpointByKey('tapri'),
      getCheckpointByKey('terrace'),
      getCheckpointByKey('bhuta')
    ];
    for (const s of spots) {
      if (state.roamVisited.has(s.key)) continue;
      if (nearSpot(s, 1.5, s.key === 'terrace')) {
        state.roamVisited.add(s.key);
        audio.playPickup();
        showToast(`Visited ${s.label}! (${state.roamVisited.size}/3)`, 2.2);
      }
    }
    const nextSpot = spots.find((s) => !state.roamVisited.has(s.key));
    if (nextSpot) {
      setObjective(`Phulera ghoomo! (${state.roamVisited.size}/3 spots)`, nextSpot);
    } else {
      finishMission(true, 'Shabaash! Aapne pura Phulera ghoom liya!');
      return;
    }
  } else {
    const route = state.mission.route;
    const curKey = route[state.routeIdx];
    const curCp = getCheckpointByKey(curKey);
    const isTerrace = curKey === 'terrace';
    if (nearSpot(curCp, isTerrace ? 0 : 1.0, isTerrace)) {
      if (curKey === 'tapri' && state.mission.chaiAtTapri) {
        state.holdingChai = true;
      }
      if (curKey === state.mission.ghostOnStop && !state.spiritActive) {
        state.spiritActive = true;
        bhutaSpirit.visible = true;
        state.spiritPos.set(WORLD.bhutaPos.x - 2, 0.2, WORLD.bhutaPos.z);
        audio.playSpook();
        screenFx.classList.add('danger');
        showToast('👻 BHUTA PED JAAG GAYA! Full speed BHAAGO!', 2.8);
      }

      state.routeIdx++;
      if (state.routeIdx >= route.length) {
        screenFx.classList.remove('danger');
        state.spiritActive = false;
        state.spirit2Active = false;
        bhutaSpirit.visible = false;
        bhutaSpirit2.visible = false;
        if (state.mission.danceEnding) {
          startChaiCutscene();
          return;
        }
        finishMission(
          true,
          state.mission.levelNum === 100
            ? '🔥 MAHA-RECORD! Aapne saare 100 Levels jeet liye! Legend of Phulera!'
            : `Shabaash! Level ${state.mission.levelNum} complete!`
        );
        return;
      }

      audio.playPickup();
      const nextKey = route[state.routeIdx];
      const nextCp = getCheckpointByKey(nextKey);
      setObjective(
        `${state.mission.num} (${state.routeIdx + 1}/${route.length}): ${nextCp.label}`,
        nextCp
      );
      if (curKey !== state.mission.ghostOnStop) {
        showToast(
          curKey === 'tapri' && state.mission.chaiAtTapri
            ? `☕ Garam chai mili! Ab ${nextCp.label} chalo!`
            : `✓ ${curCp.label} done! Ab ${nextCp.label} chalo!`,
          2.1
        );
      }
    }
  }

  // ---- Update Waypoint Indicator & Ground Orange-Gold Guide Arrows ----
  if (state.activeWaypoint) {
    const dx = state.activeWaypoint.x - state.playerPos.x;
    const dz = state.activeWaypoint.z - state.playerPos.z;
    const dist = Math.hypot(dx, dz);
    $('hud-wp-dist').textContent = `${Math.max(0, Math.round(dist))}m`;

    // Arrow rotates relative to camera forward direction
    const angleToTarget = Math.atan2(dx, dz);
    const camFwdAngle = state.camYaw + Math.PI;
    const rel = angleToTarget - camFwdAngle;
    $('hud-wp-arrow').style.transform = `rotate(${-rel}rad)`;

    // Pulse glowing checkpoint ring
    const pulse = 1 + Math.sin(state.elapsed * 5) * 0.08;
    world.animated.checkpointRing.scale.setScalar(pulse);
    world.animated.checkpointBeacon.rotation.y += dt * 0.8;

    // Ground directional guide arrows between player & objective
    world.animated.guideArrows.forEach((arr, i) => {
      const segDist = 7 + i * 10 + ((state.elapsed * 8) % 10);
      if (segDist < dist - 4) {
        const ax = state.playerPos.x + (dx / dist) * segDist;
        const az = state.playerPos.z + (dz / dist) * segDist;
        arr.visible = true;
        arr.position.set(ax, world.getGroundHeight(ax, az) + 0.16, az);
        arr.rotation.z = angleToTarget - Math.PI;
        arr.material.opacity = 0.78 - (i / 6) * 0.3;
      } else {
        arr.visible = false;
      }
    });
  }

  // Status chip (Holding Chai / Riding)
  const chip = $('hud-status-chip');
  if (state.holdingChai) {
    chip.textContent = '☕ HOLDING HOT CHAI';
    chip.classList.remove('hidden');
  } else if (state.riding) {
    chip.textContent = `🏍️ ${Math.round(Math.abs(state.bikeSpeed) * 2.8)} km/h`;
    chip.classList.remove('hidden');
  } else {
    chip.classList.add('hidden');
  }

  // Context prompt (desktop + mobile quick tap)
  const act = getNearbyAction();
  if (act) {
    $('prompt-key').textContent = showTouchControls ? '✋' : act.key;
    $('prompt-text').textContent = act.label;
    interactPrompt.classList.remove('hidden');
  } else {
    interactPrompt.classList.add('hidden');
  }

  drawMinimap();
}

// ============ MAIN LOOP ============
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Boot at the player's current highest unlocked level!
state.selectedMissionIdx = getHighestUnlockedIdx();
updateStatsUI();
renderCarousel();
loop();

setTimeout(() => {
  loadingOverlay.classList.add('fade-out');
  setTimeout(() => loadingOverlay.remove(), 500);
}, 550);
