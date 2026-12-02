// SPELLBOUND — the game engine.
// Pure logic, no DOM: the browser UI and the Node tests both drive it.
// A run: 10 floors of monsters. Spell words from your hand of letter
// tiles; a real word hits the monster, the monster hits back, and the
// next floor is harder. Slay all 10 and the Word Wyrm falls.

import {
  BAG, FLOORS, GOLD_CHANCE, GOLD_MULT, HEAL_AMOUNT, LENGTH_BONUS,
  LETTER_POINTS, MONSTER_ATTACK, MONSTER_HP, PLAYER, POTIONS, SLAY_HEAL,
  STREAK_MULT, WEAK_MULT, WILD_CHANCE,
} from './config.js';
import { LOOT_POOL, MONSTERS } from './monsters.js';
import { WORDS } from './words.js';

/** Small deterministic RNG (mulberry32) so ?seed=N replays a run. */
export function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WEAK_LETTERS = 'BCDFGHJKLMNPRSTVWXYZ'.split('');

export function drawTile(rng, bag) {
  const letter = bag[Math.floor(rng() * bag.length)];
  const wild = letter === '★' || rng() < WILD_CHANCE;
  const gold = !wild && rng() < GOLD_CHANCE;
  return {
    id: Math.floor(rng() * 1e9).toString(36),
    letter: wild ? '★' : letter,
    points: wild ? 0 : LETTER_POINTS[letter] ?? 1,
    gold,
    wild,
  };
}

function makeBag(extraWilds) {
  const bag = [...BAG];
  for (let i = 0; i < extraWilds; i += 1) bag.push('★');
  return bag;
}

export function makeMonster(floor, rng) {
  const def = MONSTERS[floor - 1];
  const boss = !!def.boss;
  return {
    ...def,
    floor,
    boss,
    hp: MONSTER_HP(floor, boss),
    maxHp: MONSTER_HP(floor, boss),
    attack: MONSTER_ATTACK(floor, boss),
    weak: WEAK_LETTERS[Math.floor(rng() * WEAK_LETTERS.length)],
    frosted: false,
  };
}

export function createGame(seed = 1) {
  const rng = createRng(seed);
  const game = {
    seed,
    rng,
    phase: 'title', // title | play | loot | victory | over
    floor: 1,
    playerHp: PLAYER.maxHp,
    maxHp: PLAYER.maxHp,
    score: 0,
    streak: 0,
    bestStreak: 0,
    wordsCast: 0,
    damageDealt: 0,
    handSize: PLAYER.handSize,
    bonusDamage: 0,
    extraWilds: 0,
    bag: makeBag(0),
    hand: [],
    current: [], // tile ids, in the order picked
    monster: makeMonster(1, rng),
    potions: { ...POTIONS },
    log: [],
    loot: [],
    message: '',
    lastCast: null, // { word, damage, breakdown, crit, valid }
    frostedNext: false,
  };
  refillHand(game);
  return game;
}

export function refillHand(game) {
  while (game.hand.length < game.handSize) {
    game.hand.push(drawTile(game.rng, game.bag));
  }
}

export function currentWord(game) {
  return game.current
    .map((id) => game.hand.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => t.letter)
    .join('');
}

function wordWithWilds(word, tiles) {
  // A ★ tile can stand for any letter: try every substitution.
  if (!tiles.some((t) => t.wild)) return WORDS.has(word.toLowerCase());
  const letters = word.split('');
  const wildIdx = tiles.map((t, i) => (t.wild ? i : -1)).filter((i) => i >= 0);
  const tryFill = (k) => {
    if (k === wildIdx.length) return WORDS.has(letters.join('').toLowerCase());
    for (let c = 65; c <= 90; c += 1) {
      letters[wildIdx[k]] = String.fromCharCode(c);
      if (tryFill(k + 1)) return true;
    }
    return false;
  };
  return tryFill(0);
}

export function currentTiles(game) {
  return game.current
    .map((id) => game.hand.find((t) => t.id === id))
    .filter(Boolean);
}

export function checkWord(game) {
  const tiles = currentTiles(game);
  const word = tiles.map((t) => t.letter).join('');
  if (word.length < PLAYER.minWord) {
    return { word, valid: false, reason: `Too short — words need ${PLAYER.minWord}+ letters.` };
  }
  if (!wordWithWilds(word, tiles)) {
    return { word, valid: false, reason: `"${word}" is not in the spellbook.` };
  }
  const base = tiles.reduce((s, t) => s + t.points * (t.gold ? GOLD_MULT : 1), 0);
  const lengthBonus = LENGTH_BONUS(word.length);
  const crit = word.includes(game.monster.weak);
  const mult = STREAK_MULT(game.streak + 1) * (crit ? WEAK_MULT : 1);
  const damage = Math.max(1, Math.round((base + lengthBonus + game.bonusDamage) * mult));
  return {
    word, valid: true, reason: '',
    base, lengthBonus, crit, mult, damage,
    weak: game.monster.weak,
  };
}

function pushLog(game, text) {
  game.log.unshift(text);
  if (game.log.length > 8) game.log.length = 8;
}

function rollLoot(game) {
  const pool = [...LOOT_POOL];
  const picks = [];
  while (picks.length < 3 && pool.length > 0) {
    const i = Math.floor(game.rng() * pool.length);
    picks.push(pool.splice(i, 1)[0]);
  }
  game.loot = picks;
}

function nextFloor(game) {
  game.floor += 1;
  game.monster = makeMonster(game.floor, game.rng);
  game.current = [];
  game.phase = 'play';
  game.message = `Floor ${game.floor}: ${game.monster.name} appears! Weak to “${game.monster.weak}”.`;
}

export function castWord(game) {
  const check = checkWord(game);
  if (!check.valid) {
    game.streak = 0;
    game.lastCast = { word: check.word, damage: 0, valid: false, reason: check.reason };
    game.message = check.reason;
    return check;
  }
  const { word, damage, crit } = check;
  game.monster.hp = Math.max(0, game.monster.hp - damage);
  game.score += damage;
  game.damageDealt += damage;
  game.wordsCast += 1;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastCast = { word, damage, valid: true, crit, breakdown: check };
  pushLog(game, `${word} — ${damage} damage${crit ? ' ⚡ WEAKNESS!' : ''}`);
  // Spent tiles leave the hand; new ones are drawn.
  const spent = new Set(game.current);
  game.hand = game.hand.filter((t) => !spent.has(t.id));
  game.current = [];
  refillHand(game);
  if (game.monster.hp <= 0) {
    const bonus = 25 + game.floor * 5;
    game.score += bonus;
    game.playerHp = Math.min(game.maxHp, game.playerHp + SLAY_HEAL);
    game.message = `${game.monster.name} is slain! +${bonus} bonus, +${SLAY_HEAL} HP to catch your breath.`;
    pushLog(game, `${game.monster.name} slain! +${bonus}`);
    if (game.floor >= FLOORS) {
      game.phase = 'victory';
    } else {
      game.phase = 'loot';
      rollLoot(game);
    }
    return check;
  }
  // The monster strikes back — unless frosted.
  if (game.monster.frosted) {
    game.monster.frosted = false;
    game.message = `"${word}" hits for ${damage}! ${game.monster.name} is frozen and cannot strike back.`;
  } else {
    game.playerHp = Math.max(0, game.playerHp - game.monster.attack);
    game.message = `"${word}" hits for ${damage}! ${game.monster.name} strikes back for ${game.monster.attack}.`;
    if (game.playerHp <= 0) {
      game.phase = 'over';
      game.message = `${game.monster.name} got you on floor ${game.floor}.`;
    }
  }
  return check;
}

export function pickLoot(game, lootId) {
  if (game.phase !== 'loot') return false;
  const pick = game.loot.find((l) => l.id === lootId);
  if (!pick) return false;
  if (pick.id === 'hearty') {
    game.maxHp += 10;
    game.playerHp = Math.min(game.maxHp, game.playerHp + 10);
  } else if (pick.id === 'pouch') {
    game.handSize = Math.min(10, game.handSize + 1);
    refillHand(game);
  } else if (pick.id === 'wild') {
    game.extraWilds += 1;
    game.bag.push('★');
  } else if (pick.id === 'sharp') {
    game.bonusDamage += 2;
  } else if (pick.id === 'potions') {
    game.potions.heal += 1;
    game.potions.shuffle += 1;
    game.potions.frost += 1;
  }
  pushLog(game, `Loot: ${pick.name}`);
  game.loot = [];
  nextFloor(game);
  return true;
}

export function usePotion(game, kind) {
  if (game.phase !== 'play' || game.potions[kind] <= 0) return false;
  if (kind === 'heal') {
    if (game.playerHp >= game.maxHp) return false;
    game.potions.heal -= 1;
    game.playerHp = Math.min(game.maxHp, game.playerHp + HEAL_AMOUNT);
    game.message = `Healed ${HEAL_AMOUNT} HP.`;
  } else if (kind === 'shuffle') {
    game.potions.shuffle -= 1;
    game.hand = [];
    game.current = [];
    refillHand(game);
    game.message = 'New hand drawn.';
  } else if (kind === 'frost') {
    game.potions.frost -= 1;
    game.monster.frosted = true;
    game.message = `${game.monster.name} is frozen — it cannot strike back after your next word.`;
  }
  return true;
}

export function dropLastTile(game) {
  game.current.pop();
}

export function clearWord(game) {
  game.current = [];
}

/** No word in this hand? Redraw it — but the monster gets a free hit.
 *  A hand can never soft-lock the run: there is always a way forward. */
export function redrawHand(game) {
  if (game.phase !== 'play') return false;
  game.hand = [];
  game.current = [];
  refillHand(game);
  game.playerHp = Math.max(0, game.playerHp - game.monster.attack);
  game.message = `You redraw your hand — ${game.monster.name} lands a free hit for ${game.monster.attack}.`;
  if (game.playerHp <= 0) {
    game.phase = 'over';
    game.message = `${game.monster.name} got you on floor ${game.floor}.`;
  }
  return true;
}

export function startGame(game) {
  game.phase = 'play';
  game.message = `Floor 1: ${game.monster.name} appears! Weak to “${game.monster.weak}”.`;
}

export function wordsInHand(game) {
  // Hint helper: does the hand hold at least one real word? Used by the
  // UI to offer a free reshuffle nudge when a hand is dead.
  return game.hand.length >= PLAYER.minWord;
}

export { WORDS, FLOORS, MONSTERS, LOOT_POOL };
