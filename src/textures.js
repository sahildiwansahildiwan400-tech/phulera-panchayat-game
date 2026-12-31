import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function makeTex(canvas, rx = 1, ry = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDirtRoadTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#c89b63';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 3 + 0.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(155,108,58,0.28)' : 'rgba(229,192,135,0.26)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle wheel tracks
  ctx.fillStyle = 'rgba(140, 96, 48, 0.14)';
  ctx.fillRect(58, 0, 26, 256);
  ctx.fillRect(172, 0, 26, 256);
  return makeTex(c, 1, 14);
}

export function createGrassTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#7ea14c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(98,132,52,0.34)' : 'rgba(164,191,82,0.28)';
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 4);
  }
  // Dry dusty patches
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = 'rgba(196,158,95,0.16)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 24, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(c, 24, 24);
}

export function createPlasterTexture(baseColor = '#edd2a4', speckle = '#c6a06c') {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? speckle : 'rgba(255,250,235,0.22)';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 6, 3 + Math.random() * 6);
  }
  ctx.globalAlpha = 1;
  // Subtle weathering near bottom
  const g = ctx.createLinearGradient(0, 180, 0, 256);
  g.addColorStop(0, 'rgba(90,65,38,0)');
  g.addColorStop(1, 'rgba(90,65,38,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 180, 256, 76);
  return makeTex(c, 1, 1);
}

export function createBrickTexture() {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#c8b295';
  ctx.fillRect(0, 0, 128, 128);
  const bh = 16;
  const bw = 32;
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 5; col++) {
      const shade = Math.random() * 24 - 12;
      ctx.fillStyle = `rgb(${172 + shade}, ${82 + shade * 0.6}, ${52 + shade * 0.4})`;
      ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }
  return makeTex(c, 2, 2);
}

export function createCheckeredShirtTexture() {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#1b6d85';
  ctx.fillRect(0, 0, 128, 128);
  // Teal & light blue plaid check (iconic Sachiv Ji look)
  for (let i = 0; i < 128; i += 16) {
    ctx.fillStyle = i % 32 === 0 ? 'rgba(130, 215, 232, 0.45)' : 'rgba(15, 58, 74, 0.52)';
    ctx.fillRect(i, 0, 6, 128);
    ctx.fillRect(0, i, 128, 6);
  }
  for (let i = 0; i < 128; i += 32) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(i + 8, 0, 2, 128);
    ctx.fillRect(0, i + 8, 128, 2);
  }
  return makeTex(c, 1.5, 1.5);
}

export function createSignTexture(title, subtitle = '', bg = '#135e3c', fg = '#fff6d5', border = '#f6c445') {
  const { c, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = fg;
  ctx.font = 'bold 48px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 82);
  if (subtitle) {
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    ctx.fillStyle = border;
    ctx.fillText(subtitle, 256, 118);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNoticeBoardTexture() {
  const { c, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#9c6e3b';
  ctx.fillRect(8, 8, 240, 144);
  const papers = [
    { x: 18, y: 20, w: 66, h: 82, col: '#fff8dc' },
    { x: 96, y: 18, w: 72, h: 64, col: '#fde68a' },
    { x: 178, y: 24, w: 58, h: 90, col: '#e0f2fe' },
    { x: 92, y: 92, w: 74, h: 48, col: '#fecaca' }
  ];
  for (const p of papers) {
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#444';
    for (let ly = 12; ly < p.h - 10; ly += 10) {
      ctx.fillRect(p.x + 8, p.y + ly, p.w - 16, 3);
    }
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTileFloorTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#c9beae';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(100,88,74,0.35)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  return makeTex(c, 3, 3);
}

export function createTinRoofTexture() {
  const { c, ctx } = makeCanvas(256, 128);
  for (let x = 0; x < 256; x += 16) {
    const g = ctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, '#6e767d');
    g.addColorStop(0.5, '#a2abb3');
    g.addColorStop(1, '#585f66');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 16, 128);
  }
  // Rust streaks
  ctx.fillStyle = 'rgba(148, 72, 34, 0.25)';
  ctx.fillRect(30, 0, 28, 128);
  ctx.fillRect(140, 20, 42, 108);
  return makeTex(c, 2, 1);
}

export function createLaptopScreenTexture() {
  const { c, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = '#075e54';
  ctx.fillRect(0, 0, 256, 30);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Phulera Chat', 12, 20);
  ctx.fillStyle = '#efeae2';
  ctx.fillRect(0, 30, 256, 130);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(14, 46, 150, 28);
  ctx.fillStyle = '#dcf8c6';
  ctx.fillRect(92, 86, 150, 26);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(14, 120, 120, 24);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMissionPortraitSVG(type) {
  if (type === 'chai') {
    return `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="65%" stop-color="#fde68a"/>
          <stop offset="100%" stop-color="#c27a3e"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#sky1)"/>
      <circle cx="265" cy="46" r="30" fill="#fff7d6" opacity="0.9"/>
      <rect y="128" width="320" height="52" fill="#b47a43"/>
      <path d="M0 132 Q80 110 160 128 T320 122 L320 180 L0 180 Z" fill="#9c6b36" opacity="0.5"/>
      <!-- Village house silhouette -->
      <rect x="20" y="92" width="66" height="44" fill="#d9a066"/>
      <rect x="16" y="86" width="74" height="8" fill="#a84323"/>
      <rect x="44" y="112" width="16" height="24" fill="#5b3417"/>
      <!-- Pradhan Ji stylized portrait -->
      <ellipse cx="160" cy="148" rx="46" ry="38" fill="#7c6334"/>
      <rect x="148" y="102" width="24" height="20" rx="8" fill="#c98e62"/>
      <circle cx="160" cy="82" r="31" fill="#d19668"/>
      <!-- Hair -->
      <path d="M129 80 Q132 45 162 46 Q191 47 191 80 Q180 62 160 63 Q140 62 129 80 Z" fill="#2c241d"/>
      <!-- Eyes & brows -->
      <circle cx="149" cy="80" r="3.2" fill="#1c140e"/>
      <circle cx="171" cy="80" r="3.2" fill="#1c140e"/>
      <rect x="142" y="71" width="14" height="3" rx="1.5" fill="#2c241d"/>
      <rect x="164" y="71" width="14" height="3" rx="1.5" fill="#2c241d"/>
      <!-- Iconic Mustache -->
      <path d="M142 94 Q160 85 178 94 Q170 100 160 95 Q150 100 142 94 Z" fill="#2b2119"/>
      <!-- Warm smile -->
      <path d="M150 100 Q160 106 170 100" stroke="#7c3d22" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <!-- Steaming Chai Cup -->
      <g transform="translate(226, 96)">
        <path d="M8 10 Q14 0 8 -8" stroke="#fff" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>
        <path d="M22 10 Q28 -2 22 -12" stroke="#fff" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>
        <rect x="0" y="16" width="38" height="36" rx="8" fill="#fff6e5"/>
        <path d="M38 22 C50 22 50 42 38 42" stroke="#fff6e5" stroke-width="5" fill="none"/>
        <ellipse cx="19" cy="18" rx="16" ry="5" fill="#9c5a2c"/>
      </g>
    </svg>`;
  }
  if (type === 'bhuta') {
    return `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b132b"/>
          <stop offset="70%" stop-color="#1c2541"/>
          <stop offset="100%" stop-color="#2a3d45"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#sky2)"/>
      <circle cx="250" cy="44" r="24" fill="#fef3c7" opacity="0.92"/>
      <circle cx="258" cy="40" r="20" fill="#111a34"/>
      <rect y="132" width="320" height="48" fill="#111d13"/>
      <!-- Spooky banyan tree -->
      <path d="M135 140 Q148 92 140 52 L175 52 Q168 92 185 140 Z" fill="#1f1a16"/>
      <ellipse cx="160" cy="48" rx="76" ry="38" fill="#0f2920"/>
      <ellipse cx="110" cy="60" rx="44" ry="26" fill="#0c221b"/>
      <ellipse cx="210" cy="60" rx="44" ry="26" fill="#0c221b"/>
      <!-- Hanging roots -->
      <line x1="108" y1="74" x2="104" y2="132" stroke="#1f1a16" stroke-width="4"/>
      <line x1="205" y1="74" x2="210" y2="132" stroke="#1f1a16" stroke-width="4"/>
      <line x1="125" y1="78" x2="128" y2="132" stroke="#1f1a16" stroke-width="3"/>
      <!-- Glowing spirit eyes -->
      <ellipse cx="148" cy="96" rx="5" ry="3" fill="#4ade80"/>
      <ellipse cx="170" cy="96" rx="5" ry="3" fill="#4ade80"/>
      <!-- Lantern glow -->
      <circle cx="72" cy="118" r="22" fill="#f59e0b" opacity="0.28"/>
      <rect x="66" y="112" width="12" height="16" rx="3" fill="#fbbf24"/>
      <!-- Fireflies -->
      <circle cx="48" cy="70" r="2.5" fill="#fde047"/>
      <circle cx="232" cy="108" r="2.5" fill="#86efac"/>
      <circle cx="192" cy="118" r="2" fill="#fde047"/>
    </svg>`;
  }
  if (type === 'book') {
    return `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f97316"/>
          <stop offset="65%" stop-color="#fde68a"/>
          <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#skyb)"/>
      <circle cx="76" cy="48" r="26" fill="#fff7d6"/>
      <rect y="128" width="320" height="52" fill="#b47a43"/>
      <!-- Water tower silhouette -->
      <rect x="220" y="60" width="46" height="30" rx="5" fill="#e5e7eb"/>
      <line x1="228" y1="90" x2="222" y2="128" stroke="#4b5563" stroke-width="5"/>
      <line x1="258" y1="90" x2="264" y2="128" stroke="#4b5563" stroke-width="5"/>
      <!-- Book stack -->
      <g transform="translate(96, 76)">
        <rect x="0" y="34" width="94" height="22" rx="4" fill="#1d4ed8"/>
        <rect x="8" y="16" width="84" height="20" rx="4" fill="#dc2626"/>
        <rect x="4" y="0" width="88" height="18" rx="4" fill="#15803d"/>
        <rect x="12" y="4" width="70" height="4" fill="#fef08a" opacity="0.8"/>
      </g>
    </svg>`;
  }
  if (type === 'rally') {
    return `
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7f1d1d"/>
          <stop offset="55%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#451a03"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#skyr)"/>
      <path d="M90 180 L145 104 L175 104 L240 180 Z" fill="#c89b63"/>
      <!-- Speed lines -->
      <line x1="20" y1="54" x2="108" y2="54" stroke="#fef08a" stroke-width="4" opacity="0.6"/>
      <line x1="210" y1="42" x2="300" y2="42" stroke="#fef08a" stroke-width="4" opacity="0.6"/>
      <!-- Hazard drum -->
      <g transform="translate(68, 96)">
        <rect width="32" height="44" rx="6" fill="#dc2626"/>
        <rect y="14" width="32" height="10" fill="#fef08a"/>
      </g>
      <g transform="translate(222, 92)">
        <rect width="32" height="44" rx="6" fill="#dc2626"/>
        <rect y="14" width="32" height="10" fill="#fef08a"/>
      </g>
      <!-- Trophy icon -->
      <text x="160" y="96" font-size="56" text-anchor="middle">🏍️</text>
      <text x="160" y="42" font-size="22" font-weight="900" fill="#fef08a" text-anchor="middle">ONE CRASH = OUT!</text>
    </svg>`;
  }
  return `
  <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="65%" stop-color="#fde68a"/>
        <stop offset="100%" stop-color="#84cc16"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#sky3)"/>
    <circle cx="72" cy="48" r="26" fill="#fff7d6"/>
    <rect y="120" width="320" height="60" fill="#65a30d"/>
    <path d="M120 180 L152 120 L182 120 L226 180 Z" fill="#c89b63"/>
    <!-- Water Tower -->
    <rect x="218" y="64" width="44" height="28" rx="6" fill="#e5e7eb" stroke="#6b7280" stroke-width="2"/>
    <line x1="226" y1="92" x2="220" y2="128" stroke="#6b7280" stroke-width="4"/>
    <line x1="254" y1="92" x2="260" y2="128" stroke="#6b7280" stroke-width="4"/>
    <!-- Stylized Bike -->
    <circle cx="132" cy="136" r="14" fill="none" stroke="#1f2937" stroke-width="5"/>
    <circle cx="182" cy="136" r="14" fill="none" stroke="#1f2937" stroke-width="5"/>
    <path d="M132 136 L152 118 L174 118 L182 136 M152 118 L162 136" stroke="#2563eb" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="142" y="110" width="22" height="7" rx="3" fill="#111827"/>
    <!-- Trees -->
    <rect x="44" y="96" width="12" height="34" fill="#6b4423"/>
    <circle cx="50" cy="84" r="24" fill="#3f6212"/>
    <rect x="278" y="98" width="10" height="28" fill="#6b4423"/>
    <circle cx="283" cy="88" r="20" fill="#4d7c0f"/>
  </svg>`;
}
