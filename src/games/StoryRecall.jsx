import { useMemo, useState } from 'react';
import { makeRng, pick, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { FIRST_NAMES, JOBS, TOWNS, ITEMS_STORY, PLACES_STORY, DAYS, TIMES } from './content.js';

export const howTo = [
  'Read a short story at your own pace, then tap I\'ve read it.',
  'The story goes away, and you answer a few questions about the details.',
  'Stories get longer, with more details, as levels go up.',
];

export const factsFor = (level) => Math.min(8, 3 + Math.floor((Math.max(1, level) - 1) / 3));

// Builds a story from a set of facts, and one question per fact.
export function makeStory(level, seed) {
  const rng = makeRng(seed);
  const name = pick(FIRST_NAMES, rng);
  const friend = pick(FIRST_NAMES.filter((n) => n !== name), rng);
  const f = {
    name, friend, job: pick(JOBS, rng), town: pick(TOWNS, rng), day: pick(DAYS, rng), time: pick(TIMES, rng),
    place: pick(PLACES_STORY, rng), item: pick(ITEMS_STORY, rng), price: `$${4 + Math.floor(rng() * 40)}`,
    weather: pick(['sunny', 'rainy', 'windy', 'foggy', 'snowy'], rng), bus: 2 + Math.floor(rng() * 40),
  };
  const all = [
    { s: `On ${f.day} morning, ${f.name} woke up early.`, q: 'What day was it?', a: f.day, opts: DAYS },
    { s: `${f.name} works as ${f.job} in the town of ${f.town}.`, q: `What does ${f.name} do for work?`, a: f.job, opts: JOBS },
    { s: `It was a ${f.weather} day.`, q: 'What was the weather like?', a: f.weather, opts: ['sunny', 'rainy', 'windy', 'foggy', 'snowy'] },
    { s: `At ${f.time}, ${f.name} went to ${f.place}.`, q: `Where did ${f.name} go?`, a: f.place, opts: PLACES_STORY },
    { s: `There, ${f.name} bought ${f.item}.`, q: `What did ${f.name} buy?`, a: f.item, opts: ITEMS_STORY },
    { s: `It cost ${f.price}.`, q: 'How much did it cost?', a: f.price, opts: Array.from({ length: 40 }, (_, i) => `$${4 + i}`) },
    { s: `On the way home, ${f.name} met an old friend named ${f.friend}.`, q: `Who did ${f.name} meet?`, a: f.friend, opts: FIRST_NAMES.filter((n) => n !== f.name) },
    { s: `They rode the number ${f.bus} bus back together.`, q: 'Which bus did they ride?', a: `the number ${f.bus}`, opts: Array.from({ length: 40 }, (_, i) => `the number ${i + 2}`) },
    { s: `${f.name} lives in ${f.town}.`, q: `Which town does ${f.name} live in?`, a: f.town, opts: TOWNS },
  ];
  const n = factsFor(level);
  // Always keep the story in order; use the first n facts but skip the job line for very short stories.
  const used = all.slice(0, n + 1).filter((_, i) => n > 3 || i !== 1).slice(0, n);
  const questions = shuffle(used, rng).slice(0, Math.max(2, n - 1)).map((x) => ({
    q: x.q, a: x.a, options: shuffle([x.a, ...shuffle(x.opts.filter((o) => o !== x.a), rng).slice(0, 3)], rng),
  }));
  return { text: used.map((x) => x.s).join(' '), questions };
}

export function judgeStory(wrong) { return wrong === 0 ? 'up' : wrong === 1 ? 'hold' : 'down'; }

export default function StoryRecall(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Story key={r.key} level={r.lvl} seed={`${props.seed}|sr|${r.round}`} onDone={r.endRound} label={`Story ${r.round + 1} of 2`} />;
}

function Story({ level, seed, onDone, label }) {
  const story = useMemo(() => makeStory(level, seed), [level, seed]);
  const [mode, setMode] = useState('read');
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [answer, setAnswer] = useState(null);

  if (mode === 'read') {
    return (
      <div className="stack fadein" style={{ alignItems: 'center', gap: 22, maxWidth: 760 }}>
        <p className="prompt small">{label}</p>
        <div className="card" style={{ fontFamily: 'var(--serif)', fontSize: '1.55rem', lineHeight: 1.6, padding: '28px 36px' }}>{story.text}</div>
        <button className="btn primary big" onClick={() => setMode('ask')} autoFocus>I've read it</button>
      </div>
    );
  }

  const q = story.questions[qi];
  const choose = (o) => {
    if (answer) return;
    setAnswer(o);
    const w = wrong + (o === q.a ? 0 : 1);
    setWrong(w);
    setTimeout(() => {
      setAnswer(null);
      if (qi + 1 < story.questions.length) setQi(qi + 1);
      else onDone(judgeStory(w), `${story.questions.length - w} of ${story.questions.length} details remembered.`, { delay: 0 });
    }, o === q.a ? 700 : 1500);
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 20 }}>
      <p className="prompt small">Question {qi + 1} of {story.questions.length}</p>
      <h2 style={{ fontSize: '1.9rem' }}>{q.q}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 300px)', gap: 12 }}>
        {q.options.map((o) => (
          <button key={o} className="tile" onClick={() => choose(o)}
            style={{ height: 70, fontSize: '1.3rem', fontWeight: 700,
              background: answer && o === q.a ? 'var(--good-wash)' : answer === o ? '#f7e1dc' : '#fff',
              borderColor: answer && o === q.a ? 'var(--good)' : answer === o ? 'var(--soft-red)' : 'var(--line)' }}>
            {o[0].toUpperCase() + o.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
