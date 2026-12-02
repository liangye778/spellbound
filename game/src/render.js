// SPELLBOUND — the renderer.
// Turns engine state into DOM. One screen is visible at a time:
// title (rules + controls), play (monster vs. your word), loot
// (pick one reward) or end (victory / defeat with stats). Every word
// you cast gets immediate, readable feedback in the message line and
// the damage float above the monster.

import { PLAYER } from './config.js';
import { checkWord, currentTiles, currentWord } from './engine.js';

function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  const tone = pct > 50 ? 'var(--green)' : pct > 25 ? 'var(--gold)' : 'var(--red)';
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%;background:${tone}"></div>`
    + `<span class="hptext">${hp} / ${max} HP</span></div>`;
}

function tileHtml(tile, used, index) {
  const cls = ['tile'];
  if (used) cls.push('used');
  if (tile.gold) cls.push('gold');
  if (tile.wild) cls.push('wild');
  return `<button class="${cls.join(' ')}" data-tile="${tile.id}" data-index="${index}" `
    + `aria-label="letter ${tile.wild ? 'wild' : tile.letter}">`
    + `<span class="tletter">${tile.wild ? '★' : tile.letter}</span>`
    + `<span class="tpoints">${tile.wild ? 'any' : tile.points}</span></button>`;
}

export function renderTitle(root, best) {
  root.innerHTML = `
  <section class="screen title-screen">
    <div class="kicker">A WORD GAME WHERE WORDS ARE WEAPONS</div>
    <h1 class="gametitle">SPELL<span>BOUND</span></h1>
    <p class="tagline">Slay 10 monsters. Your only weapon is your vocabulary.</p>
    <div class="howto">
      <div class="how"><div class="how-num">1</div><div><b>Pick letters</b> from your hand — click tiles or just type.</div></div>
      <div class="how"><div class="how-num">2</div><div><b>Spell a real word</b> (3+ letters). Longer words hit harder.</div></div>
      <div class="how"><div class="how-num">3</div><div><b>Hit the weak letter</b> — any word with it deals DOUBLE damage.</div></div>
      <div class="how"><div class="how-num">4</div><div>The monster <b>strikes back</b> after every word. Slay it, grab loot, climb.</div></div>
    </div>
    <button class="bigbtn" data-action="start">⚔️ &nbsp;START THE HUNT</button>
    <p class="controls">⌨️ Type letters to build a word · <b>Enter</b> cast · <b>Backspace</b> undo · <b>H</b> heal · <b>S</b> shuffle · <b>F</b> frost · <b>M</b> mute &nbsp;·&nbsp; 🖱️ Mouse works too</p>
    <p class="bestline">${best.score > 0 ? `Best score: <b>${best.score}</b> · deepest floor: <b>${best.floor}</b>` : 'No runs yet — the dungeon is waiting.'}</p>
    <p class="fineprint">10 floors · bosses on 5 &amp; 10 · potions, loot &amp; wild ★ tiles · plays offline, no sign-up</p>
  </section>`;
}

export function renderPlay(root, game) {
  const m = game.monster;
  const word = currentWord(game);
  const tiles = currentTiles(game);
  const check = tiles.length > 0 ? checkWord(game) : null;
  const used = new Set(game.current);
  const wordCls = !check ? '' : check.valid ? 'valid' : 'invalid';
  const preview = check && check.valid
    ? `⚔️ ${check.damage} damage${check.crit ? ' — WEAKNESS ×2!' : ''} · ${check.base} base + ${check.lengthBonus} length`
    : check ? check.reason : 'Pick letters to build a word…';
  const last = game.lastCast;
  const float = last && last.valid
    ? `<div class="dmgfloat">−${last.damage}${last.crit ? ' ⚡' : ''}</div>` : '';
  root.innerHTML = `
  <section class="screen play-screen">
    <header class="topbar">
      <div class="top-left">⚔️ SPELLBOUND <span class="floor">FLOOR ${game.floor} / 10${m.boss ? ' · BOSS' : ''}</span></div>
      <div class="top-stats">⭐ Score <b>${game.score}</b> &nbsp;·&nbsp; 🔥 Streak <b>${game.streak}</b> &nbsp;·&nbsp; 📖 ${game.wordsCast} words</div>
      <button class="iconbtn" data-action="mute" aria-label="mute">🔊</button>
    </header>
    <div class="arena">
      <div class="monster-card ${m.boss ? 'boss' : ''}">
        ${float}
        <div class="monster-emoji">${m.emoji}</div>
        <div class="monster-name">${m.name}</div>
        <div class="monster-title">${m.title}</div>
        <p class="monster-blurb">“${m.blurb}”</p>
        ${hpBar(m.hp, m.maxHp, 'monster-hp')}
        <div class="weak">Weak letter: <b>${m.weak}</b> — words with ${m.weak} deal ×2</div>
        <div class="monster-atk">🗡️ Attacks for ${m.attack} after each word ${m.frosted ? '· ❄️ FROZEN' : ''}</div>
      </div>
      <div class="player-side">
        <div class="you-row">
          <div class="you">🧙 YOU</div>
          ${hpBar(game.playerHp, game.maxHp, 'you-hp')}
        </div>
        <div class="wordbar ${wordCls}">
          <span class="word">${word || '<span class="ghost">YOUR WORD…</span>'}</span>
          ${check && check.valid ? `<span class="wordpts">≈ ${check.damage} dmg</span>` : ''}
        </div>
        <div class="preview ${wordCls}">${preview}</div>
        <div class="hand" role="group" aria-label="letter tiles">
          ${game.hand.map((t, i) => tileHtml(t, used.has(t.id), i)).join('')}
        </div>
        <div class="actions">
          <button class="castbtn" data-action="cast" ${check && check.valid ? '' : 'disabled'}>✨ CAST WORD</button>
          <button class="ghostbtn" data-action="clear">Clear</button>
          <button class="ghostbtn" data-action="drop">Undo</button>
          <button class="ghostbtn" data-action="redraw" title="New hand, but the monster gets a free hit">Redraw</button>
        </div>
        <div class="potions">
          <button class="potion" data-action="potion-heal" ${game.potions.heal ? '' : 'disabled'}>❤️ Heal ×${game.potions.heal} <span>(H)</span></button>
          <button class="potion" data-action="potion-shuffle" ${game.potions.shuffle ? '' : 'disabled'}>🔀 Shuffle ×${game.potions.shuffle} <span>(S)</span></button>
          <button class="potion" data-action="potion-frost" ${game.potions.frost ? '' : 'disabled'}>❄️ Frost ×${game.potions.frost} <span>(F)</span></button>
        </div>
        <p class="message">${game.message}</p>
        <div class="log">${game.log.slice(0, 4).map((l) => `<div>• ${l}</div>`).join('')}</div>
      </div>
    </div>
  </section>`;
}

export function renderLoot(root, game) {
  root.innerHTML = `
  <section class="screen loot-screen">
    <h2 class="loot-title">💀 Monster slain!</h2>
    <p class="loot-sub">Floor ${game.floor} cleared · Score <b>${game.score}</b> · Choose one reward:</p>
    <div class="loot-cards">
      ${game.loot.map((l) => `
        <button class="loot-card" data-loot="${l.id}">
          <div class="loot-emoji">${l.emoji}</div>
          <div class="loot-name">${l.name}</div>
          <div class="loot-text">${l.text}</div>
        </button>`).join('')}
    </div>
    <p class="loot-hint">Next: Floor ${game.floor + 1} — the monsters only get meaner.</p>
  </section>`;
}

export function renderEnd(root, game, best, victory) {
  root.innerHTML = `
  <section class="screen end-screen">
    <div class="end-emoji">${victory ? '🏆' : '💀'}</div>
    <h2 class="end-title">${victory ? 'THE WYRM FALLS!' : 'THE DUNGEON WINS…'}</h2>
    <p class="end-sub">${victory
      ? 'Ten floors. Ten monsters. One very large vocabulary. You are the Wordslayer.'
      : `Slain on floor ${game.floor} by ${game.monster.name}. The words will wait for your revenge.`}</p>
    <div class="stats">
      <div class="stat"><div class="stat-num">${game.score}</div><div class="stat-label">SCORE</div></div>
      <div class="stat"><div class="stat-num">${game.floor}</div><div class="stat-label">FLOOR REACHED</div></div>
      <div class="stat"><div class="stat-num">${game.wordsCast}</div><div class="stat-label">WORDS CAST</div></div>
      <div class="stat"><div class="stat-num">${game.damageDealt}</div><div class="stat-label">DAMAGE DEALT</div></div>
      <div class="stat"><div class="stat-num">${game.bestStreak}</div><div class="stat-label">BEST STREAK</div></div>
    </div>
    <p class="bestline">${game.score >= best.score && game.score > 0 ? '🎉 New best score!' : `Best score: <b>${best.score}</b>`}</p>
    <button class="bigbtn" data-action="restart">↻ &nbsp;PLAY AGAIN</button>
    <p class="fineprint">Tip: long words pay — a 7-letter word earns +12 length bonus, and the weak letter doubles everything.</p>
  </section>`;
}

export function render(root, game, best) {
  if (game.phase === 'title') renderTitle(root, best);
  else if (game.phase === 'play') renderPlay(root, game);
  else if (game.phase === 'loot') renderLoot(root, game);
  else renderEnd(root, game, best, game.phase === 'victory');
}
