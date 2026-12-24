// Data game Amajing Defender: tower, musuh, level, tingkat kesulitan.
// Koordinat level memakai ruang 960 x 640 (piksel logika). Renderer 3D mengubahnya ke dunia.

export const ELEM = {
  phys:   { name: 'Fisik',  col: '#e8e8f0' },
  fire:   { name: 'Api',    col: '#ff7a33' },
  ice:    { name: 'Es',     col: '#7fd8ff' },
  poison: { name: 'Racun',  col: '#8dff4d' },
  light:  { name: 'Petir',  col: '#ffe85a' }
};

// proj: 'homing' (mengejar musuh), 'line' (peluru lurus, bisa menembus), 'instant' (rantai petir)
// Tiap tower punya karakter 3D sendiri (lihat models.js).
export const TOWERS = {
  arrow: {
    name: 'Pemanah', cost: 40, color: '#7bd66b', accent: '#ffd45a', elem: 'phys', range: 130, cd: 0.6, dmg: 8,
    proj: 'homing', speed: 520, char: 'archer',
    desc: 'Pemanah cepat dan murah. Cocok untuk awal.',
    upg: [
      { cost: 45, dmg: 12 },
      { cost: 80, dmg: 17, cd: 0.5 },
      { cost: 130, dmg: 24, cd: 0.42 }
    ]
  },
  rapid: {
    name: 'Senapan', cost: 60, color: '#4fc3f7', accent: '#ffffff', elem: 'phys', range: 120, cd: 0.25, dmg: 6,
    proj: 'homing', speed: 520, char: 'gunner',
    desc: 'Penembak otomatis, tembakan sangat cepat.',
    upg: [
      { cost: 70, dmg: 9, cd: 0.2 },
      { cost: 120, dmg: 13, cd: 0.16 },
      { cost: 200, dmg: 18, cd: 0.13, shots: 2, spreadA: 0.2 }
    ]
  },
  spread: {
    name: 'Pelontar', cost: 110, color: '#ff8a4c', accent: '#ff5fa2', elem: 'phys', range: 110, cd: 0.9, dmg: 5,
    shots: 5, spreadA: 0.5, proj: 'line', speed: 420, char: 'shotgun',
    desc: '5 peluru sekaligus, menyebar seperti kipas.',
    upg: [
      { cost: 120, dmg: 7 },
      { cost: 180, dmg: 9, shots: 7 },
      { cost: 260, dmg: 12, shots: 9, spreadA: 0.7 }
    ]
  },
  bomb: {
    name: 'Meriam', cost: 150, color: '#ff5a5a', accent: '#ffb020', elem: 'fire', range: 150, cd: 2.2, dmg: 40,
    splash: 70, proj: 'homing', speed: 260, char: 'mortar',
    desc: 'Bom api berarea luas, tembakan lambat tapi dahsyat.',
    upg: [
      { cost: 180, dmg: 60, splash: 85 },
      { cost: 260, dmg: 85, splash: 100, burn: 3 },
      { cost: 360, dmg: 120, splash: 115, burn: 4 }
    ]
  },
  frost: {
    name: 'Penyihir Es', cost: 90, color: '#7fd8ff', accent: '#ffffff', elem: 'ice', range: 120, cd: 0.8, dmg: 3,
    slow: 0.4, slowT: 2, proj: 'homing', speed: 380, char: 'mage',
    desc: 'Memperlambat musuh. Bisa membekukan di tingkat akhir.',
    upg: [
      { cost: 110, dmg: 5, slow: 0.5 },
      { cost: 170, dmg: 7, slow: 0.55, slowT: 3 },
      { cost: 250, dmg: 10, slow: 0.6, slowT: 4, freeze: 0.25 }
    ]
  },
  venom: {
    name: 'Alkemis', cost: 100, color: '#a66bff', accent: '#8dff4d', elem: 'poison', range: 125, cd: 0.7, dmg: 2,
    poison: 4, poisonT: 3, proj: 'homing', speed: 360, char: 'alchemist',
    desc: 'Melempar racun yang menumpuk dan terus melukai.',
    upg: [
      { cost: 120, poison: 6 },
      { cost: 180, poison: 8, poisonT: 4 },
      { cost: 280, poison: 11, poisonT: 5, spread: true }
    ]
  },
  bolt: {
    name: 'Menara Petir', cost: 130, color: '#ffe85a', accent: '#5ad8ff', elem: 'light', range: 130, cd: 1.0, dmg: 14,
    chain: 2, proj: 'instant', char: 'tesla',
    desc: 'Petir melompat dari musuh ke musuh.',
    upg: [
      { cost: 150, dmg: 22, chain: 3 },
      { cost: 220, dmg: 32, chain: 4 },
      { cost: 320, dmg: 44, chain: 5 }
    ]
  },
  sniper: {
    name: 'Penembak Jitu', cost: 200, color: '#d58bff', accent: '#7dff9a', elem: 'phys', range: 260, cd: 2.8, dmg: 110,
    pierce: 2, proj: 'line', speed: 900, char: 'sniper',
    desc: 'Jarak jauh, damage tinggi, menembus beberapa musuh.',
    upg: [
      { cost: 230, dmg: 170 },
      { cost: 320, dmg: 240, range: 300 },
      { cost: 460, dmg: 340, pierce: 3 }
    ]
  }
};
export const TOWER_KEYS = ['arrow', 'rapid', 'spread', 'bomb', 'frost', 'venom', 'bolt', 'sniper'];

export const COMBO_INFO = [
  'Api pada musuh yang melambat/beku: Uap (damage x1.4)',
  'Petir pada musuh beracun: Konduksi (damage x1.3, racun menyebar)',
  'Api pada musuh beracun: Api Beracun (damage x1.25 + terbakar)',
  'Fisik pada musuh beku: Pecah Beku (damage x1.5)'
];

// res = pengali damage per elemen. Boss dan tank punya kelemahan sendiri.
export const ENEMY = {
  grunt:  { hp: 1,    spd: 44, reward: 5,  r: 20, res: {},             lives: 1, label: 'Grunt', col: '#ff5a4d', size: 1.0 },
  runner: { hp: 0.55, spd: 72, reward: 5,  r: 18, res: { light: 1.25 }, lives: 1, label: 'Runner (lemah Petir)', col: '#b5ff40', size: 0.95 },
  tank:   { hp: 2.6,  spd: 30, reward: 9,  r: 24, res: { phys: 0.6 },   lives: 1, label: 'Tank (kebal Fisik 40%)', col: '#9a4dff', size: 1.2 },
  boss:   { hp: 9,    spd: 26, reward: 60, r: 30, res: { poison: 0.5 }, lives: 3, label: 'Boss (tahan Racun)', col: '#ff3d8b', size: 1.7 }
};

export const DIFF = {
  easy:   { name: 'Mudah',  hp: 0.75, lives: 5,  gold: 1.1 },
  normal: { name: 'Normal', hp: 1,    lives: 0,  gold: 1 },
  hard:   { name: 'Sulit',  hp: 1.2,  lives: -2, gold: 0.95 }
};

export const LEVELS = [
  { name: 'Lembah', waves: 5, lives: 20, hpMul: 2.0, extra: 3, bg: '#3c6b3a', pc: '#a88b63', ground: 'grass',
    path: [[0,120],[260,120],[260,300],[90,300],[90,480],[560,480],[560,200],[760,200],[760,520],[960,520]],
    spots: [[180,190],[330,190],[330,230],[180,410],[330,400],[460,400],[640,300],[460,200],[650,410],[860,300]] },
  { name: 'Hutan', waves: 6, lives: 20, hpMul: 1.8, extra: 3, bg: '#24482c', pc: '#8c6e4a', ground: 'forest',
    path: [[0,560],[200,560],[200,80],[420,80],[420,500],[640,500],[640,120],[900,120],[900,300],[960,300]],
    spots: [[120,420],[270,300],[300,200],[500,300],[520,420],[720,300],[720,420],[820,200],[560,200],[340,400]] },
  { name: 'Gurun', waves: 7, lives: 18, hpMul: 1.6, extra: 2, bg: '#c9a863', pc: '#e2c98f', ground: 'sand',
    path: [[0,320],[150,320],[150,60],[330,60],[330,260],[520,260],[520,540],[740,540],[740,160],[960,160]],
    spots: [[80,200],[230,160],[240,400],[420,140],[420,380],[600,380],[650,200],[820,300],[840,450],[600,600]] },
  { name: 'Kota', waves: 7, lives: 18, bg: '#6b7a52', pc: '#9a9a9c', ground: 'grass',
    path: [[0,80],[320,80],[320,220],[120,220],[120,400],[440,400],[440,560],[960,560]],
    spots: [[200,130],[420,160],[220,300],[330,320],[280,470],[520,320],[600,460],[700,300],[800,420],[520,140]] },
  { name: 'Gunung', waves: 8, lives: 17, bg: '#5d6b58', pc: '#8d8f96', ground: 'rock',
    path: [[0,500],[180,500],[180,300],[400,300],[400,100],[620,100],[620,400],[820,400],[820,200],[960,200]],
    spots: [[100,380],[260,220],[300,400],[500,200],[500,420],[700,240],[720,460],[880,300],[420,470],[555,270]] },
  { name: 'Pantai', waves: 8, lives: 17, bg: '#4d9c8a', pc: '#e2c98f', ground: 'sand',
    path: [[0,160],[240,160],[240,420],[500,420],[500,160],[740,160],[740,420],[960,420]],
    spots: [[120,260],[360,290],[360,500],[620,290],[620,80],[860,300],[860,520],[400,80],[120,500],[600,500]] },
  { name: 'Industri', waves: 9, lives: 16, bg: '#4b4f57', pc: '#7d8088', ground: 'rock',
    path: [[0,600],[120,600],[120,380],[380,380],[380,140],[560,140],[560,480],[800,480],[800,220],[960,220]],
    spots: [[220,500],[240,280],[500,260],[470,460],[680,320],[700,140],[880,380],[180,160],[430,570],[600,600]] },
  { name: 'Salju', waves: 9, lives: 16, bg: '#cfe0ea', pc: '#f2f7fa', ground: 'snow',
    path: [[0,320],[260,320],[260,100],[500,100],[500,300],[700,300],[700,520],[960,520]],
    spots: [[130,220],[370,200],[380,400],[600,200],[620,420],[820,380],[820,200],[430,500],[140,420],[600,560]] },
  { name: 'Kastil', waves: 10, lives: 15, bg: '#3f4f3a', pc: '#8d8f96', ground: 'forest',
    path: [[0,100],[160,100],[160,540],[360,540],[360,260],[600,260],[600,540],[800,540],[800,120],[960,120]],
    spots: [[80,220],[260,200],[260,420],[460,400],[480,180],[700,380],[700,200],[880,300],[480,520],[880,520]] },
  { name: 'Istana', waves: 12, lives: 15, bg: '#34405a', pc: '#c8b89a', ground: 'grass',
    path: [[0,300],[120,300],[120,100],[300,100],[300,500],[480,500],[480,140],[660,140],[660,500],[840,500],[840,260],[960,260]],
    spots: [[220,200],[210,400],[400,300],[400,430],[560,300],[560,200],[740,320],[750,440],[900,400],[880,160]] }
];
