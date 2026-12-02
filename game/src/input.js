// SPELLBOUND — keyboard input.
// Letters type straight into the word: each key picks the first unused
// tile with that letter. Backspace drops the last letter, Enter casts,
// Escape clears, H/S/F drink potions, M mutes.

export function createInput(callbacks) {
  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') { callbacks.cast(); event.preventDefault(); return; }
    if (key === 'Backspace') { callbacks.drop(); event.preventDefault(); return; }
    if (key === 'Escape') { callbacks.clear(); return; }
    if (key === ' ') { callbacks.cast(); event.preventDefault(); return; }
    const lower = key.toLowerCase();
    if (lower === 'h') { callbacks.potion('heal'); return; }
    if (lower === 's') { callbacks.potion('shuffle'); return; }
    if (lower === 'f') { callbacks.potion('frost'); return; }
    if (lower === 'm') { callbacks.mute(); return; }
    if (/^[a-z]$/.test(lower)) callbacks.letter(lower.toUpperCase());
  }
  document.addEventListener('keydown', onKey);
  return { destroy: () => document.removeEventListener('keydown', onKey) };
}
