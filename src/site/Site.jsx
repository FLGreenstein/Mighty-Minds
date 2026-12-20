// The public site: everything ABOUT Mighty Minds, before (or alongside) the app itself.
import { useApp } from '../state.jsx';
import { SITE } from '../config/site.js';
import { AREAS, BUILT } from '../config/activities.js';
import { Shape } from '../games/symbols.jsx';
import { Mosaic } from '../components/Mosaic.jsx';
import { go } from '../App.jsx';

const PAGES = [
  ['', 'Home'],
  ['how-it-works', 'How it works'],
  ['activities', 'Activities'],
  ['families', 'For families'],
  ['comfort', 'Comfort'],
  ['pricing', 'Pricing'],
  ['about', 'About & privacy'],
];

const count = BUILT.length;

export default function Site({ page = '' }) {
  const { data } = useApp();
  const signedIn = !!data.profile;
  const Page = { '': Home, 'how-it-works': HowItWorks, activities: Activities, families: Families, comfort: Comfort, pricing: Pricing, about: About }[page] || Home;
  return (
    <div className="site">
      <header className="site-nav">
        <button className="brand" onClick={() => go('about')} style={{ background: 'none', border: 0, padding: 0 }}>
          <img src="/logo.svg" alt="" /> Mighty Minds
        </button>
        <nav aria-label="About Mighty Minds">
          {PAGES.slice(1).map(([p, label]) => (
            <button key={p} className={`navbtn ${page === p ? 'active' : ''}`} onClick={() => go(`about/${p}`)}>{label}</button>
          ))}
        </nav>
        <button className="btn primary" onClick={() => go(signedIn ? 'today' : 'start')}>{signedIn ? 'Open my workout' : 'Start free'}</button>
      </header>
      <main className="site-main fadein" key={page}><Page signedIn={signedIn} /></main>
      <footer className="site-foot">
        <div className="row" style={{ gap: 10 }}><img src="/logo.svg" alt="" width="32" /> <b>Mighty Minds</b> · a sister program to Mighty Mathletes</div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {PAGES.map(([p, label]) => <button key={p} className="linkbtn" onClick={() => go(`about${p ? `/${p}` : ''}`)}>{label}</button>)}
        </div>
        <p className="muted small">Mighty Minds is a puzzle and wellness app. It is not a medical device and does not diagnose, treat or measure any
          condition. If you have concerns about your memory or thinking, please talk with your doctor.</p>
      </footer>
    </div>
  );
}

function Cta({ signedIn, secondary = ['how-it-works', 'See how it works'] }) {
  return (
    <div className="row" style={{ gap: 14 }}>
      <button className="btn primary big" onClick={() => go(signedIn ? 'today' : 'start')}>{signedIn ? 'Open my workout' : 'Start free'}</button>
      {secondary && <button className="btn big" onClick={() => go(`about/${secondary[0]}`)}>{secondary[1]}</button>}
    </div>
  );
}

function Section({ eyebrow, title, children, tint }) {
  return (
    <section className={`site-section ${tint ? 'tint' : ''}`}>
      <div className="site-inner">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        {title && <h2 className="site-h2">{title}</h2>}
        {children}
      </div>
    </section>
  );
}

/* ---------------- Home ---------------- */

function Home({ signedIn }) {
  return (
    <>
      <section className="hero">
        <div className="site-inner hero-grid">
          <div className="stack" style={{ gap: 22 }}>
            <div className="eyebrow">Daily puzzles for adults</div>
            <h1 className="hero-h1">{SITE.tagline}</h1>
            <p className="lead">About ten minutes of puzzles a day: memory, words, attention and problem solving. Every puzzle
              adjusts to you as you play. Large, clear and calm, with no timers unless you want them.</p>
            <Cta signedIn={signedIn} />
            <p className="muted">Free during early access · No ads · Nothing to download</p>
          </div>
          <TodayMock />
        </div>
      </section>

      <Section eyebrow="Every day" title="A short, familiar routine">
        <div className="steps">
          {[
            ['Warm-up', 'Something you already know, to ease in.'],
            ['Three main puzzles', 'One each from different areas, so every day is varied.'],
            ['Cool-down', 'A relaxing puzzle with no score at all.'],
            ['Done', 'A tile of this month\'s picture is revealed. See you tomorrow.'],
          ].map(([t, d], i) => (
            <div key={t} className="step card">
              <span className="stepnum">{i + 1}</span>
              <b>{t}</b>
              <span className="muted">{d}</span>
            </div>
          ))}
        </div>
        <p className="lead" style={{ marginTop: 22 }}>Yesterday's puzzles don't come back today, so it never feels like the same thing twice.</p>
      </Section>

      <Section eyebrow={`${count} activities and growing`} title="Something for every kind of mind" tint>
        <div className="areas">
          {Object.entries(AREAS).map(([id, a]) => {
            const list = BUILT.filter((x) => x.area === id);
            return (
              <div key={id} className="card area">
                <div className="row" style={{ gap: 10 }}><span className="swatch" style={{ background: a.color }} /><b>{a.name}</b></div>
                <span className="muted">{list.slice(0, 4).map((x) => x.name).join(', ')}{list.length > 4 ? `, and ${list.length - 4} more` : ''}</span>
              </div>
            );
          })}
        </div>
        <button className="btn" style={{ marginTop: 20 }} onClick={() => go('about/activities')}>See all {count} activities</button>
      </Section>

      <Section eyebrow="Grows with you" title="Never too easy, never too hard">
        <div className="two">
          <p className="lead">Each kind of puzzle has its own level, from 1 to 20. New players climb quickly to find their level, then
            puzzles step up gently as they go and ease off if they start to feel like too much. A memory grid might start at
            2 × 2 cards and grow all the way to 12 × 12.</p>
          <div className="card stack" style={{ gap: 12 }}>
            {[['Picture memory', 14], ['Word building', 9], ['Logic', 11], ['Searching', 6]].map(([n, l]) => (
              <div key={n} className="levelrow" style={{ gridTemplateColumns: '150px 1fr 80px' }}>
                <span className="lname" style={{ fontSize: '1rem' }}>{n}</span>
                <div className="bar"><div style={{ width: `${(l / 20) * 100}%` }} /></div>
                <span className="lnum" style={{ fontSize: '1rem' }}>Level {l}</span>
              </div>
            ))}
            <span className="muted small">Levels are a guide to keep each puzzle a good challenge. They are not a test.</span>
          </div>
        </div>
      </Section>

      <Section eyebrow="Designed for comfort" title="Made to be easy on the eyes and the mind" tint>
        <div className="features">
          {[
            ['Large, clear text', 'Three text sizes and a high-contrast option, in a typeface designed for low vision.'],
            ['Calm mode', 'Turns off movement effects and sounds, for people sensitive to light or noise.'],
            ['No clocks', 'Timers are off unless you choose to turn them on.'],
            ['Read to me', 'Instructions can be read out loud.'],
            ['Lighter days', 'One tap swaps in a shorter, gentler workout on a hard day.'],
            ['Missing a day is okay', 'No streaks to break and nothing to lose.'],
          ].map(([t, d]) => <div key={t} className="feature"><b>{t}</b><span className="muted">{d}</span></div>)}
        </div>
      </Section>

      <Section eyebrow="Every day, the same for everyone" title="Letter Hive: today's shared puzzle">
        <div className="two">
          <div className="stack" style={{ gap: 14 }}>
            <p className="lead">Seven letters, one in the middle that every word must use. Find as many words as you can and climb
              from "Good start" to "Genius". Everyone gets the same letters each day, so you can compare notes with family
              and friends.</p>
          </div>
          <HiveMock />
        </div>
      </Section>

      <Section eyebrow="Your information" title="No ads. No trackers. No selling your data." tint>
        <p className="lead">Your progress is saved on your own device. We don't show ads, we don't use tracking tools, and we never sell
          or share personal information.</p>
      </Section>

      <Section title="Ready for today's workout?">
        <Cta signedIn={signedIn} secondary={['activities', 'Browse the activities']} />
      </Section>
    </>
  );
}

function TodayMock() {
  const rows = [['Warm-up', 'Card Match', '#5a46b8'], ['Main', 'Word Ladder', '#2f8f6b'], ['Main', 'Route Planner', '#2c6fb7'], ['Main', 'Odd One Out', '#d0640e'], ['Cool-down', 'Jigsaw', '#b0477f']];
  return (
    <div className="device" aria-hidden="true">
      <div className="device-screen">
        <div style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem', fontWeight: 600 }}>Good morning, Ruth</div>
        <div className="muted small" style={{ marginBottom: 10 }}>5 activities today, about 10 minutes.</div>
        {rows.map(([r, n, c], i) => (
          <div key={n} className="slot" style={{ padding: '8px 12px', gap: 12, background: i === 0 ? 'var(--good-wash)' : '#fff' }}>
            <div className="badge" style={{ width: 34, height: 34, fontSize: '0.9rem', background: i === 0 ? 'var(--good)' : c }}>{i === 0 ? '✓' : i + 1}</div>
            <div><div className="role" style={{ fontSize: '0.65rem' }}>{r}</div><div style={{ fontWeight: 700 }}>{n}</div></div>
          </div>
        ))}
        <div style={{ marginTop: 10 }}><Mosaic month="2027-01" revealed={11} width={360} /></div>
      </div>
    </div>
  );
}

function HiveMock() {
  const letters = ['a', 'r', 'd', 'e', 'n', 'i', 'g'];
  const R = 46;
  const hex = (cx, cy) => [...Array(6)].map((_, i) => `${cx + R * Math.cos((Math.PI / 3) * i)},${cy + R * Math.sin((Math.PI / 3) * i)}`).join(' ');
  const cells = [{ l: 'g', x: 0, y: 0, c: true }, ...letters.slice(0, 6).map((l, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return { l, x: Math.cos(a) * R * 1.78, y: Math.sin(a) * R * 1.78 };
  })];
  return (
    <div className="card" style={{ display: 'grid', placeItems: 'center' }} aria-hidden="true">
      <svg viewBox="-150 -145 300 290" width="260">
        {cells.map((c) => (
          <g key={c.l}>
            <polygon points={hex(c.x, c.y)} fill={c.c ? '#e9b949' : '#ece8de'} stroke="#fff" strokeWidth="5" />
            <text x={c.x} y={c.y + 12} textAnchor="middle" fontSize="34" fontWeight="700" fill="#1f2433" fontFamily="Atkinson Hyperlegible">{c.l.toUpperCase()}</text>
          </g>
        ))}
      </svg>
      <div className="row" style={{ gap: 10 }}><b style={{ fontFamily: 'var(--serif)', fontSize: '1.2rem' }}>Great</b><span className="pill">34 pts</span></div>
    </div>
  );
}

/* ---------------- How it works ---------------- */

function HowItWorks({ signedIn }) {
  return (
    <>
      <Section eyebrow="How it works" title="Ten calm minutes a day">
        <p className="lead">Mighty Minds puts together a short workout for you each day. You don't have to choose anything: just open it
          and press Start. Here is what happens behind the scenes.</p>
      </Section>
      {[
        ['1. A fresh plan every day', 'Each day has the same shape (a warm-up, three main puzzles and a relaxing cool-down) but the puzzles change. Activities you played yesterday don\'t come back today, and every area gets its fair share of turns across the week.'],
        ['2. Puzzles that adjust to you', 'Every kind of puzzle has its own level from 1 to 20. When you are new, puzzles climb quickly until they find a good challenge. After that, two comfortable rounds in a row step it up a little, and a tricky round eases it back. One rough day can only lower a level by one step.'],
        ['3. Your pace, always', 'There are no clocks unless you turn them on. You decide when to move to the next board, you can stop any activity part-way, and a "Lighter day" button swaps in three easier activities whenever you need it.'],
        ['4. Something to look forward to', 'Each day you finish reveals a tile of the month\'s picture. Letter Hive, the daily shared word puzzle, is the same for everyone, so it is something to talk about with family and friends.'],
        ['5. Make it yours', 'Mark activities as favorites and they come up a bit more often. Mark one "Not for me" and it won\'t be picked again. Text size, contrast, calm mode and workout length are all yours to set.'],
      ].map(([t, d], i) => (
        <Section key={t} title={t} tint={i % 2 === 0}><p className="lead">{d}</p></Section>
      ))}
      <Section title="Try today's workout"><Cta signedIn={signedIn} secondary={['activities', 'See the activities']} /></Section>
    </>
  );
}

/* ---------------- Activities ---------------- */

function Activities({ signedIn }) {
  return (
    <>
      <Section eyebrow={`${count} activities`} title="Every activity in Mighty Minds">
        <p className="lead">Each one starts gently and grows with you. Relax puzzles have no score and no levels at all.</p>
      </Section>
      {Object.entries(AREAS).map(([id, a], i) => (
        <Section key={id} tint={i % 2 === 0}>
          <div className="row" style={{ gap: 12, marginBottom: 16 }}>
            <span className="swatch" style={{ background: a.color, width: 18, height: 18 }} />
            <h2 className="site-h2" style={{ margin: 0 }}>{a.name}</h2>
          </div>
          <div className="actgrid">
            {BUILT.filter((x) => x.area === id).map((x, k) => (
              <div key={x.id} className="card act">
                <Shape shape={['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon', 'heart', 'drop'][k % 8]} color={a.color} size={34} />
                <div><b>{x.name}</b>{x.daily && <span className="pill" style={{ marginLeft: 8, fontSize: '0.75rem' }}>Daily</span>}<div className="muted">{x.blurb}</div></div>
              </div>
            ))}
          </div>
        </Section>
      ))}
      <Section title="New activities are added regularly"><Cta signedIn={signedIn} secondary={null} /></Section>
    </>
  );
}

/* ---------------- For families ---------------- */

function Families({ signedIn }) {
  return (
    <>
      <Section eyebrow="For families" title="A thoughtful gift for someone you love">
        <p className="lead">Many people start Mighty Minds because a son, daughter or grandchild set it up for them. It takes about a
          minute: open it on their tablet or computer, type their first name, choose a comfortable text size, and you're done.
          There are no passwords to remember.</p>
      </Section>
      <Section title="Setting it up for a parent" tint>
        <ol className="lead olist">
          <li>Open Mighty Minds on the device they'll use, and press <b>Start free</b>.</li>
          <li>Enter their first name, then pick the text size and comfort options together.</li>
          <li>Add it to their home screen: in the browser menu choose <b>Install</b> or <b>Add to Home Screen</b>, so it opens like an app.</li>
          <li>Show them the big <b>Start today's workout</b> button. That's all they need.</li>
        </ol>
      </Section>
      <Section title="Something to share">
        <p className="lead">Letter Hive is the same puzzle for everyone each day. Play it too, and compare how far you each got. The
          share button sends a short result, never personal details.</p>
      </Section>
      <Section eyebrow="Coming soon" title="Family features we're working on" tint>
        <div className="features">
          {[['Family view', 'See that a loved one has been playing, if they choose to share it.'], ['Send a cheer', 'A short note that appears after their workout.'],
            ['Family photo puzzles', 'Turn your own photos into memory cards and jigsaws.'], ['Play together', 'Simple two-player puzzles to enjoy with grandchildren.']]
            .map(([t, d]) => <div key={t} className="feature"><b>{t}</b><span className="muted">{d}</span></div>)}
        </div>
      </Section>
      <Section title="Get started"><Cta signedIn={signedIn} secondary={['comfort', 'Comfort and access']} /></Section>
    </>
  );
}

/* ---------------- Comfort ---------------- */

function Comfort({ signedIn }) {
  return (
    <>
      <Section eyebrow="Comfort and access" title="Designed to be comfortable for everyone">
        <p className="lead">Mighty Minds was designed from the start for people who find most puzzle apps too fast, too bright or too
          busy, including older adults and people living with the effects of a brain injury.</p>
      </Section>
      <Section tint>
        <div className="features">
          {[
            ['Big text and buttons', 'Three text sizes. Every button is large and easy to tap.'],
            ['A typeface built for reading', 'Atkinson Hyperlegible, designed by the Braille Institute for low-vision readers.'],
            ['High contrast', 'Darker text and stronger outlines with one switch.'],
            ['Calm mode', 'No movement effects and no sounds.'],
            ['No time pressure', 'Timers are off unless you turn them on.'],
            ['Read to me', 'Instructions can be read out loud.'],
            ['A layout that stays put', 'Screens don\'t shift around, and every activity starts with a simple "How to play".'],
            ['Stop any time', 'Leave part-way through and nothing is lost.'],
            ['Works where you are', 'Tablets, Chromebooks, laptops and phones. Install it to your home screen like an app.'],
          ].map(([t, d]) => <div key={t} className="feature"><b>{t}</b><span className="muted">{d}</span></div>)}
        </div>
      </Section>
      <Section title="Try it at your own pace"><Cta signedIn={signedIn} secondary={null} /></Section>
    </>
  );
}

/* ---------------- Pricing ---------------- */

function Pricing({ signedIn }) {
  const p = SITE.prices;
  const set = p.premiumMonthly || p.familyMonthly;
  return (
    <>
      <Section eyebrow="Pricing" title={set ? 'Simple plans' : 'Free during early access'}>
        <p className="lead">{set ? 'Start free. Upgrade when you are ready.' : 'Mighty Minds is free while we are in early access. When paid plans arrive, there will always be a free daily workout.'}</p>
      </Section>
      <Section tint>
        <div className="plans">
          {[
            ['Free', 'Always free', ['A daily workout every day', 'Letter Hive, the daily shared puzzle', 'All comfort settings']],
            ['Premium', p.premiumMonthly ? `${p.premiumMonthly} a month${p.premiumYearly ? ` or ${p.premiumYearly} a year` : ''}` : 'Coming soon', ['Everything in Free', 'Every activity, any time', 'Extra puzzles beyond the daily workout', 'Full progress history']],
            ['Family', p.familyMonthly ? `${p.familyMonthly} a month` : 'Coming soon', ['Premium for up to 4 people', 'Family view and cheers', 'Family photo puzzles', 'Easy gifting']],
          ].map(([name, price, items], i) => (
            <div key={name} className={`card plan ${i === 1 ? 'featured' : ''}`}>
              <h3 style={{ fontSize: '1.5rem' }}>{name}</h3>
              <div className="price">{price}</div>
              <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Start with today's workout"><Cta signedIn={signedIn} secondary={null} /></Section>
    </>
  );
}

/* ---------------- About & privacy ---------------- */

function About() {
  return (
    <>
      <Section eyebrow="About" title="Who makes Mighty Minds">
        <p className="lead">Mighty Minds is made by the creator of Mighty Mathletes, the math program used by students and teachers.
          It grew from a simple question: what would a daily puzzle app look like if it were designed first for comfort, for
          people of every age and ability?</p>
      </Section>
      <Section title="Privacy, in plain English" tint>
        <ul className="lead olist">
          <li>Your name, progress and settings are saved on your own device.</li>
          <li>We don't show ads and we don't use advertising or tracking tools.</li>
          <li>We never sell or share personal information.</li>
          <li>You can download everything we have saved, or erase it all, from Comfort settings at any time.</li>
        </ul>
      </Section>
      <Section title="An important note">
        <p className="lead">Mighty Minds is a puzzle and wellness app for keeping your mind active. It is not a medical device, and it does
          not diagnose, treat, prevent or measure any illness or condition. Levels describe how you are doing at our puzzles, not
          your health. If you have any concerns about your memory or thinking, please talk with your doctor.</p>
      </Section>
      <Section title="Common questions" tint>
        <div className="faq">
          {[
            ['Do I need to download anything?', 'No. It runs in your web browser. You can also install it to your home screen so it opens like an app.'],
            ['How long does it take each day?', 'About ten minutes. On a hard day, the Lighter day button makes it about five.'],
            ['What if I miss a day?', 'Nothing happens. There are no streaks to break. Just pick up whenever you like.'],
            ['Is it too hard? Too easy?', 'Neither for long. Every puzzle adjusts to you as you play.'],
            ['Can I use it on more than one device?', 'Not yet: your progress lives on the device you use. Accounts that sync across devices are coming.'],
            ...(SITE.contactEmail ? [['How do I get in touch?', `Email us at ${SITE.contactEmail}.`]] : []),
          ].map(([q, a]) => <details key={q} className="card"><summary><b>{q}</b></summary><p style={{ marginTop: 10 }}>{a}</p></details>)}
        </div>
      </Section>
    </>
  );
}
