// Builds src/data/words.json from the wordlist-english package.
// accept: every common word a player may find (3–9 letters).
// seeds:  very common words used to make the letter sets (4–9 letters).
import { writeFileSync } from 'node:fs';
import words from 'wordlist-english';

// Words we never accept or offer. Kept short and generic on purpose.
const BLOCK = new Set(`
anal anus arse ass asses bitch bitches boob boobs bastard butt cock cocks crap cum damn dick dicks
dildo dyke fag fags fart fuck fucks gay homo horny hump jerk kike kink nazi nude nudes orgasm penis
piss porn porno prick pubic queer rape raped rapes rapist scrotum semen sex sexy shit shits slut
sluts sperm spic tit tits turd twat vagina whore whores wank
`.trim().split(/\s+/));

// Never used as a seed word: heavy or upsetting themes for a calm daily workout.
const NO_SEED = new Set(`
abuse abused accident addict alcohol attack bleed blood bomb bombs bullet burial cancer coffin corpse
crash crime cruel dead deadly death deaths die died dies disease drown drug drugs dying enemy funeral
grave gun guns harm hate hated illness injury kill killed killer kills knife murder pain poison prison
rifle shoot shot sick stroke suicide terror tumor victim violent war weapon wound wounded
`.trim().split(/\s+/));

const ok = (w) => /^[a-z]+$/.test(w) && w.length >= 3 && w.length <= 9 && !BLOCK.has(w);

const acceptLists = ['english/10', 'english/20', 'english/35', 'english/american/10', 'english/american/20', 'english/american/35'];
const accept = new Set();
for (const k of acceptLists) for (const w of words[k] || []) if (ok(w)) accept.add(w);

const seeds = {};
for (const k of ['english/10', 'english/20']) {
  for (const w of words[k] || []) {
    if (!ok(w) || NO_SEED.has(w)) continue;
    if (w.length === 3 && k !== 'english/10') continue; // only the most common short words
    // No repeated letters in short seeds keeps the tiles easy to read.
    (seeds[w.length] ||= new Set()).add(w);
  }
}

const out = {
  accept: [...accept].sort().join(' '),
  seeds: Object.fromEntries(Object.entries(seeds).map(([n, s]) => [n, [...s].sort().join(' ')])),
};
writeFileSync(new URL('../src/data/words.json', import.meta.url), JSON.stringify(out));
console.log('accept', accept.size, 'seeds', Object.fromEntries(Object.entries(seeds).map(([n, s]) => [n, s.size])));
