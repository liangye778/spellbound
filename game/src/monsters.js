// SPELLBOUND — the monster roster.
// Ten original monsters, one per floor. Floors 5 and 10 are bosses.
// Each monster has a weak letter: spell a word containing it and the
// whole word hits twice as hard. The weak letter is picked per run, so
// no two runs play the same.

export const MONSTERS = [
  { name: 'Grumblet', title: 'the Mould Mite', emoji: '🐛', blurb: 'Chews books. Hates big words.' },
  { name: 'Snizzle', title: 'the Ink Imp', emoji: '🦇', blurb: 'Steals vowels in the night.' },
  { name: 'Wobble', title: 'the Lost Ghost', emoji: '👻', blurb: 'Can only say "boo". You can do better.' },
  { name: 'Tangleweb', title: 'the Crossword Spider', emoji: '🕷️', blurb: 'Traps words in her web.' },
  { name: 'Baron Bluster', title: 'BOSS · the Loud Baron', emoji: '🧌', blurb: 'Shouts nonsense. Prove him wrong.', boss: true },
  { name: 'Slink', title: 'the Silent Snake', emoji: '🐍', blurb: 'Hisses in anagrams.' },
  { name: 'Growler', title: 'the Hungry Wolf', emoji: '🐺', blurb: 'Ate the dictionary. Burp it back.' },
  { name: 'Hootsworth', title: 'the Riddle Owl', emoji: '🦉', blurb: 'Knows every word. Tests you anyway.' },
  { name: 'Mudmask', title: 'the Grumpy Ogre', emoji: '👹', blurb: 'Thinks "the" is a long word.' },
  { name: 'Wyrmela', title: 'FINAL BOSS · the Word Wyrm', emoji: '🐉', blurb: 'Hoards every letter ever written.', boss: true },
];

export const LOOT_POOL = [
  {
    id: 'hearty',
    name: 'Hearty Stew',
    emoji: '🍲',
    text: '+10 max HP and heal 10 right now.',
  },
  {
    id: 'pouch',
    name: 'Letter Pouch',
    emoji: '🎒',
    text: '+1 tile in your hand, forever (max 10).',
  },
  {
    id: 'wild',
    name: 'Wild Quill',
    emoji: '🪶',
    text: 'Add a ★ wild tile to your letter bag.',
  },
  {
    id: 'sharp',
    name: 'Sharp Quill',
    emoji: '🗡️',
    text: '+2 damage on every word you cast.',
  },
  {
    id: 'potions',
    name: 'Potion Belt',
    emoji: '🧪',
    text: '+1 of every potion: heal, shuffle, frost.',
  },
];
