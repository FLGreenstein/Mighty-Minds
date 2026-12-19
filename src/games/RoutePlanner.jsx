import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { dist, routeLength, bestRoute } from './routeMath.js';

export const howTo = [
  'You have errands to run around town. Start at home, visit every stop, then come back home.',
  'Tap the stops in the order you want to visit them. Streets run in straight lines, so distance is counted in blocks.',
  'Try to find the shortest route. Tap Undo to change your mind.',
];

const STOPS = [
  { n: 'Bank', c: '#2c6fb7' }, { n: 'Drugstore', c: '#2e7d5b' }, { n: 'Post office', c: '#b5533c' }, { n: 'Cafe', c: '#d9a21b' },
  { n: 'Library', c: '#5a46b8' }, { n: 'Market', c: '#c0577f' }, { n: 'Garage', c: '#4a5568' },
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { stops: Math.min(7, 2 + Math.floor((l - 1) / 3)), cols: 8, rows: 6 };
}

export function judgeRoute(len, best) {
  if (len <= best) return 'up';
  if (len <= best * 1.2 + 1) return 'hold';
  return 'down';
}

export default function RoutePlanner(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <TownMap key={r.key} level={r.lvl} seed={`${props.seed}|rp|${r.round}`} onDone={r.endRound} label={`Trip ${r.round + 1} of 3`} />;
}

function TownMap({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const game = useMemo(() => {
    const rng = makeRng(seed);
    const spots = shuffle([...Array((spec.cols + 1) * (spec.rows + 1)).keys()], rng).slice(0, spec.stops + 1)
      .map((k) => ({ x: k % (spec.cols + 1), y: Math.floor(k / (spec.cols + 1)) }));
    const home = spots[0];
    const stops = spots.slice(1).map((p, i) => ({ ...p, ...STOPS[i], id: i }));
    return { home, stops, best: bestRoute(home, stops) };
  }, [seed, spec.stops, spec.cols, spec.rows]);
  const [order, setOrder] = useState([]);
  const [over, setOver] = useState(false);

  const tap = (s) => {
    if (over || order.includes(s.id)) return;
    const o = [...order, s.id];
    setOrder(o);
    if (o.length === game.stops.length) {
      setOver(true);
      const len = routeLength(game.home, o.map((id) => game.stops[id]));
      onDone(judgeRoute(len, game.best), len <= game.best ? `${len} blocks: the shortest possible route.` : `${len} blocks. The shortest route is ${game.best} blocks.`, { delay: 1600 });
    }
  };

  const B = 82, P = 40;
  const X = (x) => P + x * B, Y = (y) => P + y * B;
  const pts = [game.home, ...order.map((id) => game.stops[id]), ...(over ? [game.home] : [])];
  // Draw each leg as an L (across, then down).
  const legs = pts.slice(1).map((p, i) => `M${X(pts[i].x)} ${Y(pts[i].y)} H${X(p.x)} V${Y(p.y)}`).join(' ');
  const so = order.length ? routeLength(game.home, order.map((id) => game.stops[id])) - dist(game.stops[order[order.length - 1]], game.home) : 0;

  return (
    <div className="row" style={{ gap: 30, flexWrap: 'nowrap', alignItems: 'center' }}>
      <svg width={P * 2 + spec.cols * B} height={P * 2 + spec.rows * B} style={{ background: '#e9efe2', borderRadius: 14 }} role="group" aria-label="Town map">
        {[...Array(spec.cols)].map((_, c) => [...Array(spec.rows)].map((__, r) => (
          <rect key={`${c}-${r}`} x={X(c) + 9} y={Y(r) + 9} width={B - 18} height={B - 18} rx="6" fill="#d6dfcb" />
        )))}
        <path d={legs} stroke="#5a46b8" strokeWidth="7" fill="none" strokeLinejoin="round" strokeLinecap="round" opacity="0.8" />
        <g>
          <rect x={X(game.home.x) - 24} y={Y(game.home.y) - 24} width="48" height="48" rx="10" fill="#1f2433" />
          <path d={`M${X(game.home.x) - 13} ${Y(game.home.y) + 2} L${X(game.home.x)} ${Y(game.home.y) - 12} L${X(game.home.x) + 13} ${Y(game.home.y) + 2} V${Y(game.home.y) + 13} H${X(game.home.x) - 13} Z`} fill="#e9b949" />
        </g>
        {game.stops.map((s) => {
          const k = order.indexOf(s.id);
          return (
            <g key={s.id} onClick={() => tap(s)} style={{ cursor: over || k >= 0 ? 'default' : 'pointer' }} role="button" aria-label={s.n}>
              <circle cx={X(s.x)} cy={Y(s.y)} r="26" fill={k >= 0 ? '#fff' : s.c} stroke={s.c} strokeWidth="5" />
              <text x={X(s.x)} y={Y(s.y) + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={k >= 0 ? s.c : '#fff'} fontFamily="Atkinson Hyperlegible">
                {k >= 0 ? k + 1 : s.n[0]}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="stack" style={{ gap: 10, width: 250 }}>
        <p className="prompt small">{label}</p>
        <b>Stops to visit</b>
        <span className="row" style={{ gap: 8 }}><span style={{ width: 18, height: 18, borderRadius: 4, background: '#1f2433' }} /> Home (start and finish)</span>
        {game.stops.map((s) => (
          <span key={s.id} className="row" style={{ gap: 8, textDecoration: order.includes(s.id) ? 'line-through' : 'none', color: order.includes(s.id) ? 'var(--muted)' : 'var(--ink)' }}>
            <span style={{ width: 18, height: 18, borderRadius: '50%', background: s.c }} /> {s.n}
          </span>
        ))}
        <p className="muted">So far: {so} blocks</p>
        <button className="btn" onClick={() => setOrder(order.slice(0, -1))} disabled={over || !order.length}>Undo</button>
      </div>
    </div>
  );
}
