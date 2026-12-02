// SPELLBOUND — engine playtests (Node, no browser).
// Simulates real play: finds words in the hand, casts them, and checks
// the rules. Run: node tests/test-engine.mjs
import assert from 'node:assert/strict';
import {
  castWord, checkWord, createGame, currentWord, pickLoot, redrawHand,
  startGame, usePotion, WORDS,
} from '../game/src/engine.js';
import { PLAYER } from '../game/src/config.js';

function handLetters(game) {
  return game.hand.map((t) => t.letter);
}

function canForm(word, letters) {
  const pool = [...letters];
  for (const ch of word.toUpperCase()) {
    const i = pool.indexOf(ch);
    if (i >= 0) { pool.splice(i, 1); continue; }
    const w = pool.indexOf('★');
    if (w >= 0) { pool.splice(w, 1); continue; }
    return false;
  }
  return true;
}

function bestWord(game) {
  const letters = handLetters(game);
  let best = null;
  for (const w of WORDS) {
    if (w.length < PLAYER.minWord || w.length > letters.length) continue;
    if (!canForm(w, letters)) continue;
    const tiles = [];
    const pool = [...game.hand];
    let ok = true;
    for (const ch of w.toUpperCase()) {
      let i = pool.findIndex((t) => t.letter === ch);
      if (i < 0) i = pool.findIndex((t) => t.wild);
      if (i < 0) { ok = false; break; }
      tiles.push(pool.splice(i, 1)[0]);
    }
    if (!ok) continue;
    const saved = game.current;
    game.current = tiles.map((t) => t.id);
    const check = checkWord(game);
    game.current = saved;
    if (check.valid && (!best || check.damage > best.check.damage)) best = { word: w, check, tiles };
  }
  return best;
}

function playWord(game, pick) {
  game.current = pick.tiles.map((t) => t.id);
  return castWord(game);
}

// --- 1. A fresh game starts sane ---
{
  const g = createGame(7);
  assert.equal(g.phase, 'title');
  assert.equal(g.floor, 1);
  assert.equal(g.playerHp, 40);
  assert.equal(g.hand.length, 8);
  assert.ok(g.monster.hp > 0 && g.monster.weak.length === 1);
  startGame(g);
  assert.equal(g.phase, 'play');
}

// --- 2. Short words are rejected, real words hit ---
{
  const g = createGame(11);
  startGame(g);
  g.current = g.hand.slice(0, 2).map((t) => t.id);
  const short = castWord(g);
  assert.equal(short.valid, false);
  assert.equal(g.monster.hp, g.monster.maxHp, 'short word must not damage');
  const pick = bestWord(g);
  assert.ok(pick, 'seed 11 hand should hold a word');
  const hpBefore = g.monster.hp;
  const res = playWord(g, pick);
  assert.equal(res.valid, true);
  assert.ok(g.monster.hp < hpBefore, 'valid word damages the monster');
  assert.equal(g.hand.length, 8, 'hand refills after a cast');
}

// --- 3. Weak-letter words deal double (same word, weak on vs off) ---
{
  const mk = (weak) => {
    const g = createGame(3);
    startGame(g);
    g.monster.weak = weak;
    g.hand = [
      { id: 'a', letter: 'C', points: 3, gold: false, wild: false },
      { id: 'b', letter: 'A', points: 1, gold: false, wild: false },
      { id: 'c', letter: 'T', points: 1, gold: false, wild: false },
      { id: 'd', letter: 'S', points: 1, gold: false, wild: false },
      { id: 'e', letter: 'E', points: 1, gold: false, wild: false },
      { id: 'f', letter: 'R', points: 1, gold: false, wild: false },
      { id: 'g', letter: 'O', points: 1, gold: false, wild: false },
      { id: 'h', letter: 'N', points: 1, gold: false, wild: false },
    ];
    g.current = ['a', 'b', 'c'];
    return checkWord(g);
  };
  const withWeak = mk('C'); // CAT contains C
  const withoutWeak = mk('Z');
  assert.equal(withWeak.valid, true);
  assert.equal(withWeak.damage, withoutWeak.damage * 2, 'weak letter doubles damage');
}

// --- 4. Potions work and are limited ---
{
  const g = createGame(5);
  startGame(g);
  g.playerHp = 20;
  assert.equal(usePotion(g, 'heal'), true);
  assert.equal(g.playerHp, 32);
  assert.equal(usePotion(g, 'heal'), false, 'second heal potion is gone');
  assert.equal(usePotion(g, 'frost'), true);
  assert.equal(g.monster.frosted, true);
}

// --- 5. Full auto-play: the game is winnable and ends ---
{
  let wins = 0;
  let losses = 0;
  for (let seed = 1; seed <= 12; seed += 1) {
    const g = createGame(seed);
    startGame(g);
    let turns = 0;
    while (g.phase === 'play' && turns < 400) {
      turns += 1;
      const pick = bestWord(g);
      if (!pick) {
        if (usePotion(g, 'shuffle')) continue;
        if (!redrawHand(g)) break;
        continue;
      }
      playWord(g, pick);
      if (g.phase === 'loot') {
        assert.ok(g.loot.length === 3, 'loot offers 3 choices');
        assert.equal(pickLoot(g, g.loot[0].id), true);
      }
    }
    if (g.phase === 'victory') wins += 1;
    else if (g.phase === 'over') losses += 1;
    else throw new Error(`seed ${seed} stalled in phase ${g.phase} after ${turns} turns`);
    assert.ok(g.wordsCast > 0);
    assert.ok(g.score > 0);
  }
  console.log(`auto-play over 12 seeds: ${wins} wins, ${losses} losses`);
  assert.ok(wins >= 1, 'at least one seed should be winnable by the greedy bot');
  assert.ok(wins + losses === 12, 'every seed must end in victory or defeat');
}

// --- 6. Dictionary sanity ---
assert.ok(WORDS.size >= 1500, `spellbook too small: ${WORDS.size}`);
assert.ok(WORDS.has('brave') && WORDS.has('dragon') && WORDS.has('wizard'));
assert.ok(!WORDS.has('zzqz') && !WORDS.has('asdf'));

console.log('All engine playtests passed.');
