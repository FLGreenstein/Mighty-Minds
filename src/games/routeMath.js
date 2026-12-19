// Distances on a grid of streets (in blocks) and the shortest round trip.
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export function routeLength(home, order) {
  let d = 0, cur = home;
  for (const s of order) { d += dist(cur, s); cur = s; }
  return d + dist(cur, home);
}
export function bestRoute(home, stops) {
  let best = Infinity;
  const perm = (rest, cur, acc) => {
    if (acc >= best) return;
    if (!rest.length) { best = Math.min(best, acc + dist(cur, home)); return; }
    rest.forEach((s, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], s, acc + dist(cur, s)));
  };
  perm(stops, home, 0);
  return best;
}

