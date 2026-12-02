// SPELLBOUND — Words Are Weapons.
// Every tuning number and colour in one place. The playfield is a fixed
// 1280x800 logical area; CSS scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

export const PLAYER = {
  maxHp: 40,
  handSize: 8,
  minWord: 3,
};

export const LETTER_POINTS = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// Scrabble-style bag: common letters show up more often, so real words
// are usually findable in an 8-tile hand.
export const BAG = (
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIII' +
  'IIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTT' +
  'UUUUVVWWXYYZ'
).split('');

export const FLOORS = 10;

export const MONSTER_HP = (floor, boss) => (boss ? 28 : 16) + floor * 6;
export const MONSTER_ATTACK = (floor, boss) => 2 + Math.floor(floor / 3) + (boss ? 1 : 0) + (floor >= 7 ? 1 : 0);
export const SLAY_HEAL = 6;

export const LENGTH_BONUS = (len) => (len >= 7 ? 12 : len >= 5 ? 6 : len >= 4 ? 3 : 0);
export const STREAK_MULT = (streak) => Math.min(1.5, 1 + 0.1 * Math.max(0, streak - 1));
export const WEAK_MULT = 2;
export const GOLD_MULT = 2;
export const WILD_CHANCE = 0.06;
export const GOLD_CHANCE = 0.1;

export const POTIONS = { heal: 1, shuffle: 1, frost: 1 };
export const HEAL_AMOUNT = 12;

export const PALETTE = {
  backdrop: '#14101f',
  panel: '#221b38',
  panel2: '#2c2347',
  ink: '#f5efe0',
  muted: '#b7aed6',
  gold: '#f2c94c',
  green: '#5ad68f',
  red: '#e5534b',
  blue: '#6ec1ff',
  purple: '#b388ff',
  tile: '#f5efe0',
  tileInk: '#241d33',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'spellbound.best';
export const BEST_FLOOR_KEY = 'spellbound.bestFloor';
