// SPELLBOUND — tiny sounds, no audio files.
// All effects are short WebAudio oscillator blips, generated at play
// time, so the game ships no sound assets and works offline.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx ?? new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    // Audio is decoration: a blocked context never breaks the game.
  }
}

export const sfx = {
  pick: () => tone(520, 0.06, 'triangle', 0.05),
  unpick: () => tone(340, 0.05, 'triangle', 0.04),
  cast: () => { tone(660, 0.1, 'sine', 0.09); tone(990, 0.14, 'sine', 0.07, 0.07); },
  crit: () => { tone(880, 0.1, 'square', 0.06); tone(1320, 0.18, 'square', 0.05, 0.08); },
  invalid: () => tone(160, 0.16, 'sawtooth', 0.06),
  hurt: () => tone(220, 0.18, 'sawtooth', 0.07),
  slay: () => { tone(523, 0.12, 'triangle', 0.09); tone(659, 0.12, 'triangle', 0.09, 0.1); tone(784, 0.22, 'triangle', 0.09, 0.2); },
  loot: () => tone(1046, 0.16, 'triangle', 0.07),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.12)); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'sine', 0.08, i * 0.16)); },
};
