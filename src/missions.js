export const CHAT_CONTACTS = [
  { id: 'pradhan', name: 'प्रधान जी', avatar: 'प्र', preview: 'Sachiv ji, chai jaldi lao!', time: 'now', unread: 0 },
  { id: 'group', name: 'Gram Panchayat Phulera', avatar: 'GP', preview: 'Vikas: Meeting at 4, sab aana', time: '2m', unread: 12 },
  { id: 'prahlad', name: 'Prahlad ji', avatar: 'प', preview: 'Will come by office after tea...', time: '14m', unread: 0 },
  { id: 'vikas', name: 'Vikas', avatar: 'वि', preview: 'Sir, CCTV camera chal raha hai!', time: '28m', unread: 2 },
  { id: 'rinki', name: 'Rinki', avatar: 'रि', preview: 'Thank you for the book! 😊', time: '1h', unread: 0 },
  { id: 'bdo', name: 'BDO Office, Fakauli', avatar: 'BD', preview: 'Reminder: monthly report pending', time: '3h', unread: 0 }
];

export const CHAPTERS = [
  { id: 0, label: '1–20', name: 'Chai & Gaon', start: 1, end: 20, badge: 'EASY' },
  { id: 1, label: '21–40', name: 'Traffic Rush', start: 21, end: 40, badge: 'MEDIUM' },
  { id: 2, label: '41–60', name: 'Bhuta Nights', start: 41, end: 60, badge: 'HARD' },
  { id: 3, label: '61–80', name: '1-Crash Pro', start: 61, end: 80, badge: 'EXTREME' },
  { id: 4, label: '81–100', name: 'Maha-Yuddh', start: 81, end: 100, badge: 'LEGEND' }
];

export const STOP_LABELS = {
  tapri: 'TAPRI',
  tower: 'WATER TOWER',
  bhuta: 'BHUTA PED',
  terrace: 'TERRACE',
  office: 'OFFICE'
};

// Deterministic pseudo-random helper so every level 1–100 is always consistent
function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const ROUTE_POOL = [
  ['tapri', 'terrace'],
  ['tower', 'tapri', 'terrace'],
  ['bhuta', 'office'],
  ['tapri', 'terrace', 'office'],
  ['tower', 'bhuta', 'office'],
  ['tapri', 'tower', 'bhuta', 'terrace'],
  ['tower', 'terrace', 'tapri', 'office'],
  ['bhuta', 'tapri', 'tower', 'terrace'],
  ['tapri', 'bhuta', 'tower', 'terrace', 'office']
];

const HI_TITLES = [
  'प्रधान जी की चाय',
  'रिंकी की किताब',
  'भूता पेड़ मिशन',
  'विकास का काम',
  'बीडीओ साहब कॉल',
  'पानी टंकी दौड़',
  'फुटकुन टपरी रश',
  'रात की गश्त',
  'फुलेरा एक्सप्रेस',
  'पंचायत चैलेंज',
  'प्रहलाद जी की मदद',
  'तूफ़ानी डिलीवरी',
  'अंधेरी सड़क रन',
  'महा-रैली राउंड'
];

const SENDERS = [
  { name: 'प्रधान जी', avatar: 'प्र' },
  { name: 'Rinki', avatar: 'रि' },
  { name: 'Vikas', avatar: 'वि' },
  { name: 'Prahlad ji', avatar: 'प' },
  { name: 'Gram Panchayat Phulera', avatar: 'GP' }
];

function formatRouteText(route) {
  return route.map((r) => STOP_LABELS[r]).join(' → ');
}

function buildGeneratedLevel(levelNum) {
  const r = seeded(levelNum);
  const progress = (levelNum - 1) / 99; // 0.0 -> 1.0

  // Determine difficulty tier & visuals
  let badge = 'EASY';
  let badgeClass = 'easy';
  let mode = 'day';
  let maxHp = 3;
  let hardObstacles = false;
  let ghostCount = 0;

  if (levelNum <= 20) {
    badge = levelNum <= 10 ? 'EASY' : 'MEDIUM';
    badgeClass = levelNum <= 10 ? 'easy' : 'medium';
    mode = levelNum % 5 === 0 ? 'night' : 'day';
    maxHp = 3;
    hardObstacles = levelNum >= 14;
    ghostCount = levelNum % 5 === 0 ? 1 : 0;
  } else if (levelNum <= 40) {
    badge = levelNum <= 30 ? 'MEDIUM' : 'HARD';
    badgeClass = levelNum <= 30 ? 'medium' : 'hard';
    mode = levelNum % 4 === 0 ? 'night' : 'day';
    maxHp = levelNum <= 32 ? 3 : 2;
    hardObstacles = true;
    ghostCount = levelNum % 4 === 0 ? 1 : 0;
  } else if (levelNum <= 60) {
    badge = 'HARD';
    badgeClass = 'hard';
    mode = levelNum % 3 === 0 ? 'day' : 'night';
    maxHp = levelNum % 5 === 0 ? 1 : 2;
    hardObstacles = true;
    ghostCount = mode === 'night' ? (levelNum >= 50 ? 2 : 1) : 0;
  } else if (levelNum <= 80) {
    badge = 'EXTREME';
    badgeClass = 'extreme';
    mode = levelNum % 2 === 0 ? 'night' : 'day';
    maxHp = 1; // 1 Crash = OUT!
    hardObstacles = true;
    ghostCount = mode === 'night' ? (levelNum >= 70 ? 2 : 1) : 0;
  } else {
    badge = levelNum === 100 ? 'BOSS' : 'LEGEND';
    badgeClass = 'extreme';
    mode = 'night';
    maxHp = 1; // 1 Crash = OUT!
    hardObstacles = true;
    ghostCount = 2;
  }

  // Pick route length scaling cleanly with level
  let route;
  if (levelNum === 100) {
    route = ['tapri', 'bhuta', 'tower', 'terrace', 'office'];
  } else if (levelNum <= 10) {
    route = ROUTE_POOL[Math.floor(r * 3)]; // 2-3 stops
  } else if (levelNum <= 35) {
    route = ROUTE_POOL[1 + Math.floor(r * 4)]; // 2-3 stops
  } else if (levelNum <= 65) {
    route = ROUTE_POOL[3 + Math.floor(r * 4)]; // 3-4 stops
  } else {
    route = ROUTE_POOL[5 + Math.floor(r * 4)]; // 4-5 stops
  }

  // Dynamic fair-but-challenging timer based on stop count & level difficulty
  const basePerStop = 28 - progress * 8.5;
  const timeLimit = Math.max(46, Math.round(route.length * basePerStop + (mode === 'night' ? 6 : 0)));
  const trafficSpeed = Number((1.0 + progress * 1.45).toFixed(2));
  const ghostSpeedMult = Number((0.92 + progress * 0.24).toFixed(2));

  const coins = Math.round(120 + levelNum * 12);
  const izzat = Math.round(4 + Math.floor(levelNum / 5));
  const sender = SENDERS[levelNum % SENDERS.length];
  const titleBase = levelNum === 100 ? 'फुलेरा महा-बॉस फिनाले 🏆' : HI_TITLES[levelNum % HI_TITLES.length];
  const portrait = mode === 'night' ? 'bhuta' : route.includes('tower') && !route.includes('tapri') ? 'book' : hardObstacles ? 'rally' : 'chai';
  const isChaiEnding = route[route.length - 1] === 'terrace' && (levelNum % 3 === 0 || levelNum === 100);

  return {
    id: `lvl_${levelNum}`,
    levelNum,
    num: `LEVEL ${levelNum}`,
    badge,
    badgeClass,
    tag: maxHp === 1 ? '1 LIFE!' : ghostCount === 2 ? '2 GHOSTS' : ghostCount === 1 ? 'GHOST' : `${route.length} STOPS`,
    titleHi: titleBase,
    titleEn: levelNum === 100 ? 'GRAND FINALE — LEVEL 100!' : formatRouteText(route),
    desc: `${route.length} stops (${formatRouteText(route)}) • ${timeLimit}s • ${maxHp === 1 ? '1 Crash = OUT!' : `${maxHp} Lives`}${ghostCount > 0 ? ` • ${ghostCount} Ghost${ghostCount > 1 ? 's' : ''}` : ''}`,
    coins,
    izzat,
    timeLimit,
    maxHp,
    hardObstacles,
    trafficSpeed,
    ghostCount,
    ghostSpeedMult,
    route,
    holdingChaiStart: false,
    chaiAtTapri: route.includes('tapri'),
    danceEnding: isChaiEnding,
    mode,
    portrait,
    chatSender: sender.name,
    chatAvatar: sender.avatar,
    chatMessages: [
      {
        from: 'in',
        text: levelNum === 100
          ? '🔥 FINAL LEVEL 100! Saare 5 spots, 2 fast bhoot, barrels & sirf 1 LIFE! Record tod do!'
          : `Level ${levelNum}: ${formatRouteText(route)} complete karo ${timeLimit}s mein!`
      },
      {
        from: 'in',
        text: maxHp === 1
          ? '⚠️ Ek bhi ghar, ped ya drum mein bike thoki toh seedha OUT!'
          : `Dhyaan se chalana! Tumhare paas ${maxHp} Crash Lives hain. 🏍️`
      }
    ],
    replies: [
      {
        num: 1,
        text: levelNum === 100 ? 'Aaj Level 100 jeet ke dikhaunga! 🏆' : 'Chalta hoon, abhi complete karta hoon!',
        recommended: true,
        response: 'Shabaash Sachiv ji! Full smooth steering dikhao! 🏍️💨'
      },
      {
        num: 2,
        text: 'Thoda hard lag raha hai...',
        recommended: false,
        response: 'Arre darna mana hai! Horn bajao aur nikal pado!'
      }
    ]
  };
}

// Handcrafted iconic first 6 levels + dynamically generated Levels 7–100!
const HANDCRAFTED = [
  {
    id: 'lvl_1',
    levelNum: 1,
    num: 'LEVEL 1',
    badge: 'EASY',
    badgeClass: 'easy',
    tag: 'STORY',
    titleHi: 'प्रधान जी के लिए चाय',
    titleEn: 'PRADHAN JI KE LIYE CHAI',
    desc: 'Bring hot chai from Futkun ki tapri to Pradhan ji\'s terrace! (3 Crash Lives)',
    coins: 150,
    izzat: 5,
    timeLimit: 110,
    maxHp: 3,
    hardObstacles: false,
    trafficSpeed: 1.0,
    ghostCount: 0,
    ghostSpeedMult: 1.0,
    route: ['tapri', 'terrace'],
    chaiAtTapri: true,
    danceEnding: true,
    mode: 'day',
    portrait: 'chai',
    chatSender: 'प्रधान जी',
    chatAvatar: 'प्र',
    chatMessages: [
      { from: 'in', text: 'Sachiv ji, I am stuck on a call with BDO sahab. Chai lao urgently! ☕' },
      { from: 'in', text: 'Futkun ki tapri se chhat pe lao. Ghar mein bike mat thokna!' }
    ],
    replies: [
      { num: 1, text: 'Yes Pradhan ji, on my way!', recommended: true, response: 'Good! Take the motorcycle outside. Go fast & safe! 🏍️' },
      { num: 2, text: 'Sorry Pradhan ji, busy hoon abhi.', recommended: false, response: 'Arre Sachiv ji! BDO sahab ki call pe hoon, mazak mat karo!' }
    ]
  },
  {
    id: 'lvl_2',
    levelNum: 2,
    num: 'LEVEL 2',
    badge: 'MEDIUM',
    badgeClass: 'medium',
    tag: 'DELIVERY',
    titleHi: 'रिंकी की किताब',
    titleEn: 'BOOK & FILE EXPRESS',
    desc: '3 fast village stops: Water Tower → Tapri → Pradhan Terrace. Dodge traffic!',
    coins: 220,
    izzat: 7,
    timeLimit: 95,
    maxHp: 3,
    hardObstacles: false,
    trafficSpeed: 1.35,
    ghostCount: 0,
    ghostSpeedMult: 1.0,
    route: ['tower', 'tapri', 'terrace'],
    chaiAtTapri: false,
    danceEnding: false,
    mode: 'day',
    portrait: 'book',
    chatSender: 'Rinki',
    chatAvatar: 'रि',
    chatMessages: [
      { from: 'in', text: 'Sachiv ji, aaj 3 jagah papers aur books drop karne hain! 📚' },
      { from: 'in', text: 'Pehle Water Tower, phir Tapri, aur last mein meri chhat par!' }
    ],
    replies: [
      { num: 1, text: 'Ji Rinki ji, abhi pohochata hoon!', recommended: true, response: 'Thank you! Gaon walon se bach ke chalana! 😊' },
      { num: 2, text: 'Kal kar dein kya?', recommended: false, response: 'Arre nahi! Exam hai mera, please aaj hi de do!' }
    ]
  },
  {
    id: 'lvl_3',
    levelNum: 3,
    num: 'LEVEL 3',
    badge: 'MEDIUM',
    badgeClass: 'medium',
    tag: 'NIGHT',
    titleHi: 'भूता पेड़',
    titleEn: 'BHUTA PED ESCAPE',
    desc: 'Night falls on Phulera! Check the haunted banyan tree & outrun the spirit!',
    coins: 280,
    izzat: 9,
    timeLimit: 85,
    maxHp: 3,
    hardObstacles: false,
    trafficSpeed: 1.3,
    ghostCount: 1,
    ghostOnStop: 'bhuta',
    ghostSpeedMult: 0.95,
    route: ['bhuta', 'office'],
    chaiAtTapri: false,
    danceEnding: false,
    mode: 'night',
    portrait: 'bhuta',
    chatSender: 'Vikas',
    chatAvatar: 'वि',
    chatMessages: [
      { from: 'in', text: 'Sir! Bhuta Ped ke paas phir se lantern jal rahi hai! 😨' },
      { from: 'in', text: 'Headlight jala ke check karo aur seedha office bhaag aao!' }
    ],
    replies: [
      { num: 1, text: 'Chinta mat karo Vikas, dekhta hoon!', recommended: true, response: 'Dhyaan se Sir! Bhoot dikhe toh full speed bhaagna! 👻' },
      { num: 2, text: 'Raat ko mujhe darr lagta hai...', recommended: false, response: 'Arre Sir izzat ka sawal hai, ek round maar aao!' }
    ]
  },
  {
    id: 'lvl_4',
    levelNum: 4,
    num: 'LEVEL 4',
    badge: 'HARD',
    badgeClass: 'hard',
    tag: '1 LIFE!',
    titleHi: 'डबल चाय एक्सप्रेस',
    titleEn: 'ONE-CRASH CHAI RUSH',
    desc: '⚠️ HARD: 1 Crash = OUT! Drums on road + 70s timer: Tapri → Terrace → Office!',
    coins: 380,
    izzat: 12,
    timeLimit: 70,
    maxHp: 1,
    hardObstacles: true,
    trafficSpeed: 1.65,
    ghostCount: 0,
    ghostSpeedMult: 1.0,
    route: ['tapri', 'terrace', 'office'],
    chaiAtTapri: true,
    danceEnding: false,
    mode: 'day',
    portrait: 'rally',
    chatSender: 'प्रधान जी',
    chatAvatar: 'प्र',
    chatMessages: [
      { from: 'in', text: 'BDO sahab aa gaye! Garam chai mere paas laake seedha office wapas jao! 🔥' },
      { from: 'in', text: 'Road pe drums rakhe hain — ek bhi takkar lagi toh seedha OUT!' }
    ],
    replies: [
      { num: 1, text: 'Challenge accepted Pradhan ji!', recommended: true, response: 'Shabaash! Zero crash mein complete karna! 🏍️💨' },
      { num: 2, text: 'Thoda zyada mushkil lag raha hai...', recommended: false, response: 'Sachiv ji, aap pro ho! Smooth turn lo aur jeeto!' }
    ]
  },
  {
    id: 'lvl_5',
    levelNum: 5,
    num: 'LEVEL 5',
    badge: 'HARD',
    badgeClass: 'hard',
    tag: '2 GHOSTS',
    titleHi: 'डबल भूत नाईट',
    titleEn: 'TWIN SPIRITS CHASE',
    desc: '⚠️ 2 glowing spirits hunt you at night! Water Tower → Bhuta Ped → Office.',
    coins: 460,
    izzat: 15,
    timeLimit: 78,
    maxHp: 2,
    hardObstacles: true,
    trafficSpeed: 1.55,
    ghostCount: 2,
    ghostSpeedMult: 1.0,
    route: ['tower', 'bhuta', 'office'],
    chaiAtTapri: false,
    danceEnding: false,
    mode: 'night',
    portrait: 'bhuta',
    chatSender: 'Prahlad ji',
    chatAvatar: 'प',
    chatMessages: [
      { from: 'in', text: 'Sachiv ji, aaj raat DO bhoot ghoom rahe hain Phulera mein! 👻👻' },
      { from: 'in', text: 'Water Tower aur Bhuta Ped check karke jaan bacha ke bhaago!' }
    ],
    replies: [
      { num: 1, text: 'Full throttle pe nikalta hoon!', recommended: true, response: 'Har deewar aur barrel se bach ke rehna! Jai Bajrangbali!' },
      { num: 2, text: 'Main darwaza band karke so jaaun?', recommended: false, response: 'Arre utho Sachiv ji, gaon ko aapki zarurat hai!' }
    ]
  },
  {
    id: 'lvl_6',
    levelNum: 6,
    num: 'LEVEL 6',
    badge: 'EXTREME',
    badgeClass: 'extreme',
    tag: '1 LIFE!',
    titleHi: 'फुलेरा महा-चैलेंज',
    titleEn: 'GRAND PHULERA RALLY',
    desc: '🔥 EXTREME: 1 Crash = OUT! 4 stops (Tapri → Tower → Bhuta Ped → Terrace) + Ghosts!',
    coins: 650,
    izzat: 20,
    timeLimit: 84,
    maxHp: 1,
    hardObstacles: true,
    trafficSpeed: 1.85,
    ghostCount: 2,
    ghostSpeedMult: 1.02,
    route: ['tapri', 'tower', 'bhuta', 'terrace'],
    chaiAtTapri: true,
    danceEnding: true,
    mode: 'night',
    portrait: 'rally',
    chatSender: 'Gram Panchayat Phulera',
    chatAvatar: 'GP',
    chatMessages: [
      { from: 'in', text: '🔥 MAHA-CHALLENGE: Sab drums, traffic aur bhoot active hain!' },
      { from: 'in', text: '1 bhi ghar/deewar mein lage toh OUT! 4 stops complete karo!' }
    ],
    replies: [
      { num: 1, text: 'Aaj Phulera ka record todunga! 🏆', recommended: true, response: 'All the best Sachiv ji! Smooth steering dikha do!' },
      { num: 2, text: 'Practice karke aata hoon...', recommended: false, response: 'Darna mana hai! Chalo start karo!' }
    ]
  }
];

export const MISSIONS = [
  ...HANDCRAFTED,
  ...Array.from({ length: 94 }, (_, i) => buildGeneratedLevel(i + 7))
];

export const FREE_ROAM_MISSION = {
  id: 'roam',
  levelNum: 0,
  num: 'BONUS',
  badge: 'CHILL',
  badgeClass: 'roam',
  tag: 'FREE ROAM',
  titleHi: 'फुलेरा की सैर',
  titleEn: 'VILLAGE FREE ROAM',
  desc: 'No timer, no crash-out! Relax and ride across all of golden-hour Phulera.',
  coins: 100,
  izzat: 3,
  timeLimit: 0,
  maxHp: 99,
  hardObstacles: false,
  trafficSpeed: 1.0,
  ghostCount: 0,
  ghostSpeedMult: 1.0,
  route: ['tapri', 'terrace', 'bhuta'],
  chaiAtTapri: false,
  danceEnding: false,
  mode: 'day',
  portrait: 'roam',
  chatSender: 'Prahlad ji',
  chatAvatar: 'प',
  chatMessages: [
    { from: 'in', text: 'Aaj kaam halka hai. Pure Phulera ka sukoon se chakkar laga aao!' },
    { from: 'in', text: 'Tapri, Pradhan ji ki chhat aur Bhuta Ped teeno ghoom aana.' }
  ],
  replies: [
    { num: 1, text: 'Badhiya idea hai Prahlad ji!', recommended: true, response: 'Shabaash! Horn bajate hue mast ghoomna! 📯' },
    { num: 2, text: 'Aaj aaram karne ka mann hai.', recommended: false, response: 'Pankha chui-chui karta rahega, bahar hawa kha lo!' }
  ]
};
