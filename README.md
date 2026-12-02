# SPELLBOUND — Words Are Weapons

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/liangye778/spellbound/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/liangye778/spellbound/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game where words are weapons: spell real words from your hand of
letter tiles to slay 10 dungeon monsters. Longer words hit harder, a word
containing the monster's weak letter deals double damage, and the monster
strikes back after every word you cast. Slay it, pick loot, climb to the
Word Wyrm on floor 10.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no sign-up. Static files under `game/`; open
`game/index.html` in desktop Chrome (serve it first so ES modules load).
Plays offline; best score is kept in your browser only.

## Rules

- **Your hand:** 8 letter tiles (Scrabble-style bag, so common letters
  show up more). Click tiles or just type letters to build a word.
- **Cast a word:** it must be a real word of 3+ letters from the
  spellbook (~2,000 common words). Damage = letter points + length
  bonus (4 letters +3, 5–6 +6, 7+ +12) + streak bonus, then doubled if
  the word contains the monster's weak letter. Gold tiles count double;
  ★ wild tiles stand for any letter.
- **The monster strikes back** for its attack value after every word
  you cast — unless you froze it first. Slaying a monster heals you a
  little and pays a score bonus.
- **Loot:** after each slay, pick 1 of 3 rewards (more max HP, a bigger
  hand, a wild tile in your bag, +2 damage per word, or more potions).
- **Potions:** heal (+12 HP), shuffle (fresh hand), frost (the monster
  cannot strike back after your next word). One of each per run, plus
  whatever loot grants.
- **Stuck hand?** Redraw it — but the monster gets a free hit. A run
  can never soft-lock.
- **Win / lose:** slay all 10 floors (bosses on 5 and 10) to win. Fall
  to 0 HP and the dungeon wins. Score = damage dealt + slay bonuses.

## Controls

| Input | Action |
| --- | --- |
| Type letters / click tiles | Build the word |
| Enter / Space / CAST WORD | Cast the word |
| Backspace | Drop the last letter |
| Escape | Clear the word |
| H / S / F | Heal / Shuffle / Frost potion |
| M | Mute |
| 🔀 Redraw | New hand, monster gets a free hit |

## The wordplay at its heart

Every turn is one decision: the longest word is not always the best
word. A short word with the weak letter out-damages a long word without
it, a 7-letter word earns a fat length bonus, and a weak hand is worth
redrawing before it is worth wasting. Streaks reward casting word after
word without a dud, so a wrong guess costs more than a turn.

## Files

```text
game/index.html        entry point (loads src/main.js)
game/src/main.js       boot + click/key wiring + screens
game/src/engine.js     pure game logic (no DOM; Node-tested)
game/src/config.js     tuning numbers, bag, palette
game/src/words.js      the spellbook dictionary (~2,000 words)
game/src/monsters.js   the 10-monster roster + loot pool
game/src/render.js     DOM rendering for all four screens
game/src/input.js      keyboard input
game/src/audio.js      WebAudio bleeps (no audio files)
game/src/shots.js      ?shot=start|play|loot|end staging
game/src/styles.css    all styling, system fonts only
tests/test-engine.mjs  playtests: rules + 12-seed auto-play
main.ts                hands game/ + screenshots/ to the grader
serve.ts               tiny static server for local play
```

## Playtests

```sh
node tests/test-engine.mjs
```

Checks short-word rejection, weak-letter doubling, potion limits, loot
flow, dictionary sanity, and a full greedy auto-play over 12 seeds
(11 wins / 1 loss for a near-optimal bot, several wins at under 11 HP —
tense, winnable, and hard for a human who misses the best word).

---

<sub>Entered on [make.fun](https://make.fun/?ref=0b7be4kx&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
