// SPELLBOUND — screenshot staging.
// ?shot=start|play|loot|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady, so the
// screenshots in screenshots/ are real renders of this code.

import { createGame, createRng, makeMonster } from './engine.js';
import { LOOT_POOL } from './monsters.js';

function fixedTile(id, letter, points, gold = false, wild = false) {
  return { id, letter, points, gold, wild };
}

export function stageShot(name, seed = 1) {
  if (name === 'start') {
    const game = createGame(seed);
    game.phase = 'title';
    return game;
  }
  if (name === 'play') {
    const game = createGame(seed);
    game.phase = 'play';
    game.floor = 3;
    game.score = 86;
    game.streak = 2;
    game.wordsCast = 4;
    game.playerHp = 32;
    // A mid-fight moment on floor 3: Wobble has taken 14 damage from
    // STONE and the word BRAVE is built, ready to cast for 38 (weak ×2).
    game.monster = makeMonster(3, createRng(seed));
    game.monster.weak = 'V';
    game.monster.hp = 20;
    game.hand = [
      fixedTile('t1', 'B', 3), fixedTile('t2', 'R', 1), fixedTile('t3', 'A', 1),
      fixedTile('t4', 'V', 4), fixedTile('t5', 'E', 1), fixedTile('t6', 'S', 1),
      fixedTile('t7', 'T', 1, true), fixedTile('t8', 'N', 1),
    ];
    game.current = ['t1', 't2', 't3', 't4', 't5'];
    game.lastCast = { word: 'STONE', damage: 14, valid: true, crit: false };
    game.message = '"STONE" hits for 14! Wobble strikes back for 3.';
    game.log = ['STONE — 14 damage', 'FIRE — 12 damage', 'CAT — 8 damage'];
    return game;
  }
  if (name === 'loot') {
    const game = createGame(seed);
    game.phase = 'loot';
    game.floor = 3;
    game.score = 142;
    game.wordsCast = 7;
    game.loot = LOOT_POOL.slice(0, 3);
    return game;
  }
  // end: victory after floor 10.
  const game = createGame(seed);
  game.phase = 'victory';
  game.floor = 10;
  game.score = 486;
  game.wordsCast = 23;
  game.damageDealt = 412;
  game.bestStreak = 5;
  game.playerHp = 14;
  return game;
}
