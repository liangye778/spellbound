// SPELLBOUND — Words Are Weapons.
// Boot and wiring: the engine holds the state, the renderer paints it,
// clicks and keys drive it. ?shot=start|play|loot|end stages one scene
// for a screenshot instead of running the loop.

import { BEST_FLOOR_KEY, BEST_KEY } from './config.js';
import { sfx, setMuted, isMuted } from './audio.js';
import {
  castWord, clearWord, createGame, currentWord, dropLastTile,
  pickLoot, redrawHand, startGame, usePotion,
} from './engine.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');

function readBest() {
  try {
    return {
      score: Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0,
      floor: Number.parseInt(window.localStorage.getItem(BEST_FLOOR_KEY) ?? '0', 10) || 0,
    };
  } catch {
    return { score: 0, floor: 0 };
  }
}

function saveBest(game) {
  try {
    const best = readBest();
    if (game.score > best.score) window.localStorage.setItem(BEST_KEY, String(game.score));
    if (game.floor > best.floor) window.localStorage.setItem(BEST_FLOOR_KEY, String(game.floor));
  } catch {
    // Storage can be off (private windows): best then lasts this visit.
  }
}

let game = shot ? stageShot(shot, seed) : createGame(seed);
let best = readBest();

function announce(message) {
  status.textContent = message;
}

function draw() {
  render(root, game, best);
  const muteBtn = root.querySelector('[data-action="mute"]');
  if (muteBtn) muteBtn.textContent = isMuted() ? '🔇' : '🔊';
}

function afterCast(result) {
  if (!result.valid) {
    sfx.invalid();
    announce(result.reason);
  } else if (game.phase === 'victory') {
    sfx.win();
    saveBest(game);
    best = readBest();
    announce(`Victory! Score ${game.score}.`);
  } else if (game.phase === 'over') {
    sfx.lose();
    saveBest(game);
    best = readBest();
    announce(`Defeated on floor ${game.floor}. Score ${game.score}.`);
  } else if (game.monster.hp <= 0) {
    sfx.slay();
    announce(game.message);
  } else {
    if (result.crit) sfx.crit(); else sfx.cast();
    if (game.playerHp < game.maxHp) sfx.hurt();
    announce(game.message);
  }
  draw();
}

function pickTile(id) {
  if (game.phase !== 'play') return;
  const at = game.current.indexOf(id);
  if (at >= 0) {
    game.current.splice(at, 1);
    sfx.unpick();
  } else {
    game.current.push(id);
    sfx.pick();
  }
  draw();
}

function pickLetter(letter) {
  if (game.phase !== 'play') return;
  const used = new Set(game.current);
  const tile = game.hand.find((t) => !used.has(t.id) && t.letter === letter)
    ?? game.hand.find((t) => !used.has(t.id) && t.wild);
  if (tile) pickTile(tile.id);
}

root.addEventListener('click', (event) => {
  const tileBtn = event.target.closest('[data-tile]');
  if (tileBtn) { pickTile(tileBtn.dataset.tile); return; }
  const lootBtn = event.target.closest('[data-loot]');
  if (lootBtn) {
    if (pickLoot(game, lootBtn.dataset.loot)) { sfx.loot(); announce(game.message); draw(); }
    return;
  }
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'start' || action === 'restart') {
    game = createGame(Math.floor(Math.random() * 4294967296));
    startGame(game);
    sfx.cast();
    announce(game.message);
    draw();
  } else if (action === 'cast') {
    if (game.phase === 'play' && currentWord(game).length > 0) afterCast(castWord(game));
  } else if (action === 'clear') {
    clearWord(game); draw();
  } else if (action === 'drop') {
    dropLastTile(game); sfx.unpick(); draw();
  } else if (action === 'redraw') {
    if (redrawHand(game)) { sfx.hurt(); announce(game.message); draw(); }
  } else if (action === 'mute') {
    setMuted(!isMuted()); draw();
  } else if (action.startsWith('potion-')) {
    const kind = action.slice('potion-'.length);
    if (usePotion(game, kind)) { sfx.loot(); announce(game.message); draw(); }
  }
});

if (shot) {
  // Screenshot mode: paint the staged scene twice, then signal ready.
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  createInput({
    cast: () => { if (game.phase === 'play' && currentWord(game).length > 0) afterCast(castWord(game)); },
    drop: () => { dropLastTile(game); draw(); },
    clear: () => { clearWord(game); draw(); },
    letter: pickLetter,
    potion: (kind) => { if (usePotion(game, kind)) { announce(game.message); draw(); } },
    mute: () => { setMuted(!isMuted()); draw(); },
  });
  announce('Spellbound. Press Start or click to begin.');
  draw();
}
