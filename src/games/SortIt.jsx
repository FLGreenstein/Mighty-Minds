import { useMemo, useState } from 'react';
import { makeRng, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { Shape, COLOR_NAMES } from './symbols.jsx';

export const howTo = [
  'Cards appear one at a time. Put each one in the left or right box by following the sorting rule shown at the top.',
  'At higher levels the rule changes partway through. A notice tells you when it does, so keep an eye on it.',
  'There is no timer.',
];

const SHAPES4 = ['circle', 'square', 'triangle', 'star'];
const COLORS4 = COLOR_NAMES.slice(0, 4);

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { cards: 12, rules: l <= 4 ? ['color'] : l <= 8 ? ['shape'] : l <= 13 ? ['color', 'shape'] : ['color', 'shape', 'count'], switchEvery: l <= 8 ? 99 : l <= 15 ? 6 : 4 };
}

export const judgeSort = (errors) => (errors === 0 ? 'up' : errors <= 1 ? 'hold' : 'down');

function makeRule(kind, rng) {
  if (kind === 'color') { const c = pick(COLORS4, rng); return { kind, test: (k) => k.color === c, label: <>Is it <b>{c === 'plum' ? 'purple' : c}</b>?</>, yes: c === 'plum' ? 'Purple' : cap(c), no: 'Any other color' }; }
  if (kind === 'shape') { const s = pick(SHAPES4, rng); return { kind, test: (k) => k.shape === s, label: <>Is it a <b>{s}</b>?</>, yes: `${cap(s)}s`, no: 'Any other shape' }; }
  return { kind, test: (k) => k.count % 2 === 0, label: <>Is the number of shapes <b>even</b>?</>, yes: 'Even (2 or 4)', no: 'Odd (1 or 3)' };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function SortIt(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Deck key={r.key} level={r.lvl} seed={`${props.seed}|so|${r.round}`} onDone={r.endRound} label={`Deck ${r.round + 1} of 2`} />;
}

function Deck({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const deck = useMemo(() => {
    const rng = makeRng(seed);
    const cards = [];
    let rule = makeRule(pick(spec.rules, rng), rng);
    for (let i = 0; i < spec.cards; i++) {
      let changed = false;
      if (i > 0 && i % spec.switchEvery === 0) {
        const kinds = spec.rules.length > 1 ? spec.rules.filter((k) => k !== rule.kind) : spec.rules;
        rule = makeRule(pick(kinds, rng), rng);
        changed = true;
      }
      // Keep roughly half the cards matching the rule.
      let card;
      for (let t = 0; t < 20; t++) {
        card = { shape: pick(SHAPES4, rng), color: pick(COLORS4, rng), count: 1 + Math.floor(rng() * 4) };
        if ((rule.test(card) ? 1 : 0) === (rng() < 0.5 ? 1 : 0)) break;
      }
      cards.push({ card, rule, changed });
    }
    return cards;
  }, [seed, spec.cards, spec.rules, spec.switchEvery]);
  const [i, setI] = useState(0);
  const [errors, setErrors] = useState(0);
  const [flash, setFlash] = useState(null);
  const cur = deck[i];

  const put = (yes) => {
    if (flash) return;
    const right = cur.rule.test(cur.card) === yes;
    const e = errors + (right ? 0 : 1);
    setErrors(e);
    setFlash(right ? 'ok' : 'no');
    setTimeout(() => {
      setFlash(null);
      if (i + 1 < deck.length) setI(i + 1);
      else onDone(judgeSort(e), `${deck.length - e} of ${deck.length} sorted correctly.`, { delay: 0 });
    }, right ? 300 : 900);
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
      <p className="prompt small">{label} · card {i + 1} of {deck.length}</p>
      <div className="pill" style={{ fontSize: '1.3rem', padding: '10px 22px', background: cur.changed ? '#f6ecd0' : 'var(--purple-wash)' }}>
        {cur.changed && <span style={{ marginRight: 10 }}>New rule:</span>}{cur.rule.label}
      </div>
      <div className="card" style={{ width: 260, height: 180, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: 8,
        outline: flash === 'no' ? '4px solid var(--soft-red)' : flash === 'ok' ? '4px solid var(--good)' : 'none' }}>
        {Array.from({ length: cur.card.count }).map((_, k) => <Shape key={k} shape={cur.card.shape} color={cur.card.color} size={cur.card.count > 2 ? 62 : 80} />)}
      </div>
      <div className="row" style={{ gap: 20 }}>
        <button className="btn big" style={{ minWidth: 260 }} onClick={() => put(true)}>{cur.rule.yes}</button>
        <button className="btn big" style={{ minWidth: 260 }} onClick={() => put(false)}>{cur.rule.no}</button>
      </div>
    </div>
  );
}
