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
export const TOWERS = {
  arrow: {
    name: 'Pemanah', cost: 40, color: '#7bd66b', accent: '#ffd45a', elem: 'phys', range: 130, cd: 0.6, dmg: 8,
    proj: 'homing', speed: 520, char: 'archer',
    desc: 'Pemanah cepat dan murah. Cocok untuk awal.',
    upg: [
      { cost: 45, dmg: 12 },
      { cost: 80, dmg: 18, cd: 0.5 },
      { cost: 130, dmg: 27, cd: 0.42 },
      { cost: 240, dmg: 43, cd: 0.34, range: 150 }
    ]
  },
  rapid: {
    name: 'Penembak', cost: 60, color: '#4fc3f7', accent: '#ffffff', elem: 'phys', range: 120, cd: 0.25, dmg: 6,
    proj: 'homing', speed: 520, char: 'gunner',
    desc: 'Penembak otomatis dengan senapan serbu.',
    upg: [
      { cost: 70, dmg: 9, cd: 0.2 },
      { cost: 120, dmg: 13, cd: 0.16 },
      { cost: 200, dmg: 18, cd: 0.13, shots: 2, spreadA: 0.08 },
      { cost: 360, dmg: 25, cd: 0.11, range: 135 }
    ]
  },
  spread: {
    name: 'Pelontar', cost: 110, color: '#ff8a4c', accent: '#ff5fa2', elem: 'phys', range: 110, cd: 0.9, dmg: 8,
    shots: 5, spreadA: 0.28, pierce: 1, proj: 'line', speed: 420, char: 'shotgun',
    desc: '5 peluru sekaligus, menyebar dan menembus satu musuh.',
    upg: [
      { cost: 120, dmg: 11 },
      { cost: 180, dmg: 14, shots: 7 },
      { cost: 260, dmg: 18, shots: 9, spreadA: 0.36 },
      { cost: 420, dmg: 26, shots: 11, pierce: 2, range: 125 }
    ]
  },
  bomb: {
    name: 'Meriam', cost: 150, color: '#ff5a5a', accent: '#ffb020', elem: 'fire', range: 150, cd: 2.2, dmg: 40,
    splash: 70, proj: 'homing', speed: 260, char: 'mortar',
    desc: 'Bom api berarea luas, tembakan lambat tapi dahsyat.',
    upg: [
      { cost: 180, dmg: 60, splash: 85 },
      { cost: 260, dmg: 85, splash: 100, burn: 3 },
      { cost: 360, dmg: 120, splash: 115, burn: 4 },
      { cost: 560, dmg: 180, splash: 130, burn: 10 }
    ]
  },
  frost: {
    name: 'Penyihir Es', cost: 90, color: '#7fd8ff', accent: '#ffffff', elem: 'ice', range: 120, cd: 0.8, dmg: 3,
    slow: 0.4, slowT: 2, proj: 'homing', speed: 380, char: 'mage',
    desc: 'Memperlambat musuh. Bisa membekukan di tingkat akhir.',
    upg: [
      { cost: 110, dmg: 5, slow: 0.5 },
      { cost: 170, dmg: 7, slow: 0.55, slowT: 3 },
      { cost: 250, dmg: 10, slow: 0.6, slowT: 4, freeze: 0.25 },
      { cost: 400, dmg: 18, slow: 0.66, freeze: 0.38, range: 140 }
    ]
  },
  venom: {
    name: 'Alkemis', cost: 100, color: '#a66bff', accent: '#8dff4d', elem: 'poison', range: 125, cd: 0.7, dmg: 2,
    poison: 6, poisonT: 3, proj: 'homing', speed: 360, char: 'alchemist',
    desc: 'Melempar racun yang menumpuk dan terus melukai.',
    upg: [
      { cost: 120, poison: 10 },
      { cost: 180, poison: 14, poisonT: 4 },
      { cost: 280, poison: 20, poisonT: 5, spread: true },
      { cost: 440, dmg: 6, poison: 31, poisonT: 6, range: 140 }
    ]
  },
  bolt: {
    name: 'Menara Petir', cost: 130, color: '#ffe85a', accent: '#5ad8ff', elem: 'light', range: 130, cd: 1.0, dmg: 14,
    chain: 2, proj: 'instant', char: 'tesla',
    desc: 'Petir melompat dari musuh ke musuh.',
    upg: [
      { cost: 150, dmg: 22, chain: 3 },
      { cost: 220, dmg: 32, chain: 4 },
      { cost: 320, dmg: 44, chain: 5 },
      { cost: 500, dmg: 64, chain: 7, range: 145 }
    ]
  },
  sniper: {
    name: 'Penembak Jitu', cost: 200, color: '#d58bff', accent: '#7dff9a', elem: 'phys', range: 260, cd: 2.8, dmg: 110,
    pierce: 2, proj: 'line', speed: 900, char: 'sniper',
    desc: 'Jarak jauh, damage tinggi, menembus beberapa musuh.',
    upg: [
      { cost: 230, dmg: 170 },
      { cost: 320, dmg: 240, range: 300 },
      { cost: 460, dmg: 340, pierce: 3 },
      { cost: 700, dmg: 500, pierce: 5, range: 330 }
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

// res = pengali damage per elemen. bobot = porsi gold, kawan = banyaknya sekali muncul, jeda = jarak antar kawan (detik)
// belah: pecah jadi dua, sembuh: menyembuhkan teman, perisai: pelindung (persen nyawa), bangkit: hidup lagi sekali,
// tahanDingin: hampir tidak bisa diperlambat, marah: lebih cepat saat sekarat, panggil: memanggil anak buah
export const ENEMY = {
  grunt:     { nama: 'Grunt', hp: 1, spd: 44, bobot: 5, r: 20, res: {}, lives: 1, sifat: 'biasa', col: '#ff5a4d', size: 1.0, kawan: 5, jeda: 0.68 },
  runner:    { nama: 'Runner', hp: 0.55, spd: 72, bobot: 5, r: 18, res: { light: 1.25 }, lives: 1, sifat: 'cepat', col: '#b5ff40', size: 0.95, kawan: 5, jeda: 0.46 },
  tank:      { nama: 'Tank', hp: 2.6, spd: 30, bobot: 9, r: 24, res: { phys: 0.6 }, lives: 1, sifat: 'tebal', col: '#9a4dff', size: 1.15, kawan: 2, jeda: 1.2 },
  lendir:    { nama: 'Lendir', hp: 1.1, spd: 40, bobot: 6, r: 20, res: { phys: 0.85, fire: 1.2 }, lives: 1, sifat: 'pecah jadi dua', col: '#37d6c0', size: 1.05, kawan: 4, jeda: 0.76, belah: 'mini' },
  mini:      { nama: 'Lendir Kecil', hp: 0.35, spd: 56, bobot: 1, r: 14, res: {}, lives: 1, sifat: 'anak lendir', col: '#7ff0dd', size: 0.6, anak: true },
  laba:      { nama: 'Laba-laba', hp: 0.4, spd: 60, bobot: 3, r: 17, res: { fire: 1.3 }, lives: 1, sifat: 'bergerombol', col: '#7a4bd0', size: 0.85, kawan: 9, jeda: 0.43 },
  jamur:     { nama: 'Jamur', hp: 1.5, spd: 36, bobot: 6, r: 20, res: { poison: 0.2, fire: 1.35 }, lives: 1, sifat: 'kebal racun', col: '#f0484f', size: 1.0, kawan: 4, jeda: 0.84 },
  kelelawar: { nama: 'Kelelawar', hp: 0.5, spd: 82, bobot: 5, r: 18, res: { light: 1.4 }, lives: 1, sifat: 'terbang kilat', col: '#7d6bd6', size: 0.95, kawan: 6, jeda: 0.42 },
  kumbang:   { nama: 'Kumbang', hp: 1.1, spd: 42, bobot: 7, r: 20, res: { phys: 0.85 }, lives: 1, sifat: 'berperisai', col: '#2f8df0', size: 1.0, kawan: 3, jeda: 0.8, perisai: 0.6 },
  dukun:     { nama: 'Dukun', hp: 1.3, spd: 40, bobot: 10, r: 19, res: { poison: 0.7 }, lives: 1, sifat: 'menyembuhkan', col: '#2fbf7f', size: 1.0, kawan: 1, jeda: 1, sembuh: 0.05 },
  robot:     { nama: 'Robot', hp: 1.4, spd: 46, bobot: 7, r: 20, res: { poison: 0, light: 1.4, phys: 0.85 }, lives: 1, sifat: 'kebal racun', col: '#c3ccd8', size: 1.0, kawan: 4, jeda: 0.68 },
  golem:     { nama: 'Golem', hp: 3.4, spd: 25, bobot: 11, r: 25, res: { phys: 0.5, fire: 0.8, poison: 0.7 }, lives: 2, sifat: 'batu keras', col: '#9a9fac', size: 1.2, kawan: 2, jeda: 1.6 },
  kepiting:  { nama: 'Kepiting', hp: 1.3, spd: 48, bobot: 6, r: 21, res: { phys: 0.65, light: 1.25 }, lives: 1, sifat: 'cangkang keras', col: '#ff7a45', size: 1.0, kawan: 5, jeda: 0.66 },
  yeti:      { nama: 'Yeti', hp: 1.9, spd: 38, bobot: 8, r: 22, res: { ice: 0.3, fire: 1.35 }, lives: 1, sifat: 'tahan dingin', col: '#eaf6ff', size: 1.1, kawan: 3, jeda: 0.9, tahanDingin: true },
  hantu:     { nama: 'Hantu', hp: 0.9, spd: 56, bobot: 7, r: 18, res: { phys: 0.4, light: 1.3 }, lives: 1, sifat: 'tembus peluru', col: '#cdd8ff', size: 1.0, kawan: 5, jeda: 0.56 },
  bara:      { nama: 'Bara', hp: 1.2, spd: 54, bobot: 7, r: 20, res: { fire: 0.15, ice: 1.4 }, lives: 1, sifat: 'kebal api', col: '#ff6a1f', size: 1.0, kawan: 5, jeda: 0.58 },
  kesatria:  { nama: 'Kesatria', hp: 1.5, spd: 42, bobot: 9, r: 20, res: { poison: 0.4, fire: 1.2 }, lives: 1, sifat: 'bangkit lagi', col: '#dfe4ee', size: 1.05, kawan: 4, jeda: 0.76, bangkit: 0.4 },
  boss:      { nama: 'Raja Duri', hp: 11, spd: 26, bobot: 40, r: 30, res: { poison: 0.5 }, lives: 5, sifat: 'boss', col: '#ff3d8b', size: 1.6, bos: true },
  bosJamur:  { nama: 'Raja Jamur', hp: 11, spd: 26, bobot: 40, r: 32, res: { poison: 0.1, fire: 1.2 }, lives: 5, sifat: 'boss, memanggil laba-laba', col: '#e23b5a', size: 1.6, bos: true, panggil: 'laba' },
  bosKala:   { nama: 'Ratu Kalajengking', hp: 10, spd: 32, bobot: 40, r: 32, res: { poison: 0.2, ice: 1.2 }, lives: 5, sifat: 'boss, mengamuk', col: '#d98324', size: 1.6, bos: true, marah: 1.5 },
  bosGorila: { nama: 'Gorila Kota', hp: 12, spd: 28, bobot: 40, r: 32, res: { phys: 0.8, poison: 0.5 }, lives: 5, sifat: 'boss, mengamuk', col: '#5b4b6e', size: 1.6, bos: true, marah: 1.6 },
  bosGolem:  { nama: 'Raja Golem', hp: 14, spd: 20, bobot: 40, r: 34, res: { phys: 0.55, poison: 0.5 }, lives: 6, sifat: 'boss, sangat keras', col: '#7f8798', size: 1.65, bos: true },
  bosGurita: { nama: 'Raja Gurita', hp: 11, spd: 27, bobot: 40, r: 32, res: { ice: 0.6, light: 1.25, poison: 0.5 }, lives: 6, sifat: 'boss, memanggil lendir', col: '#b04be0', size: 1.6, bos: true, panggil: 'mini' },
  bosMesin:  { nama: 'Mesin Perang', hp: 11, spd: 25, bobot: 40, r: 34, res: { poison: 0, phys: 0.75, light: 1.2 }, lives: 6, sifat: 'boss, berperisai', col: '#d2742e', size: 1.6, bos: true, perisai: 0.35 },
  bosYeti:   { nama: 'Raja Yeti', hp: 12, spd: 28, bobot: 40, r: 33, res: { ice: 0.1, fire: 1.25, poison: 0.5 }, lives: 7, sifat: 'boss, tahan dingin', col: '#bfe6ff', size: 1.65, bos: true, tahanDingin: true, marah: 1.4 },
  bosNaga:   { nama: 'Naga Api', hp: 12, spd: 34, bobot: 40, r: 34, res: { fire: 0.1, ice: 1.2, poison: 0.5 }, lives: 7, sifat: 'boss, terbang', col: '#e2362a', size: 1.6, bos: true, marah: 1.4 },
  bosGelap:  { nama: 'Raja Kegelapan', hp: 12, spd: 26, bobot: 40, r: 34, res: { phys: 0.75, poison: 0.4, light: 1.15 }, lives: 8, sifat: 'boss, bangkit lagi', col: '#4b2f86', size: 1.7, bos: true, bangkit: 0.35, panggil: 'laba' }
};

export const DIFF = {
  easy:   { name: 'Mudah',  hp: 0.78, lives: 5,  gold: 1.1, mult: 0.85 },
  normal: { name: 'Normal', hp: 1,    lives: 0,  gold: 1,   mult: 1.0 },
  hard:   { name: 'Sulit',  hp: 1.12, lives: -3, gold: 0.95, mult: 1.15 }
};

export const LV_MAX = 4;   // 0..4 = level 1 sampai 5
export { LEVELS, TEMA, ARENA, TANPA, labelLevel } from './peta.js';
