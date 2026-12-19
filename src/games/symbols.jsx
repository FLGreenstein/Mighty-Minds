// Clean geometric symbols used across games (cards, search boards, counting).

export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'heart', 'hexagon', 'cross', 'moon', 'drop', 'ring', 'arrow'];

export const COLORS = {
  plum: '#5a46b8',
  gold: '#d9a21b',
  green: '#2e7d5b',
  blue: '#2c6fb7',
  rose: '#c0577f',
  slate: '#4a5568',
};
export const COLOR_NAMES = Object.keys(COLORS);

const PATHS = {
  triangle: 'M50 12 L88 84 H12 Z',
  diamond: 'M50 8 L88 50 L50 92 L12 50 Z',
  star: 'M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z',
  heart: 'M50 86 C10 58 8 30 28 20 C40 14 50 22 50 32 C50 22 60 14 72 20 C92 30 90 58 50 86 Z',
  hexagon: 'M30 14 H70 L90 50 L70 86 H30 L10 50 Z',
  cross: 'M38 12 H62 V38 H88 V62 H62 V88 H38 V62 H12 V38 H38 Z',
  moon: 'M62 10 A40 40 0 1 0 62 90 A32 32 0 1 1 62 10 Z',
  drop: 'M50 8 C50 8 82 46 82 64 A32 32 0 0 1 18 64 C18 46 50 8 50 8 Z',
  arrow: 'M50 8 L88 48 H64 V92 H36 V48 H12 Z',
};

export function Shape({ shape, color, size, rot = 0, scale = 1, title }) {
  const fill = COLORS[color] || color;
  const common = { fill, stroke: 'rgba(31,36,51,0.28)', strokeWidth: 2.5, strokeLinejoin: 'round' };
  let el;
  if (shape === 'circle') el = <circle cx="50" cy="50" r="38" {...common} />;
  else if (shape === 'square') el = <rect x="15" y="15" width="70" height="70" rx="8" {...common} />;
  else if (shape === 'ring') el = <path d="M50 10 A40 40 0 1 1 49.9 10 Z M50 30 A20 20 0 1 0 50.1 30 Z" fillRule="evenodd" {...common} />;
  else el = <path d={PATHS[shape]} {...common} />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden={!title} role={title ? 'img' : undefined}
      style={{ transform: `rotate(${rot}deg) scale(${scale})`, display: 'block' }}>
      {title && <title>{title}</title>}
      {el}
    </svg>
  );
}

// 72 distinct symbols for Card Match: every shape in every color, ordered so the
// first ones in a deck differ in both shape and color.
export const DECK = (() => {
  const out = [];
  for (let k = 0; k < COLOR_NAMES.length; k++) {
    for (let i = 0; i < SHAPES.length; i++) {
      out.push({ shape: SHAPES[i], color: COLOR_NAMES[(i + k) % COLOR_NAMES.length] });
    }
  }
  return out;
})();
