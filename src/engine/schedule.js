// Builds each day's workout from the activity bank.
//
// Shape of a day (never changes, so the routine feels familiar):
//   warm-up  → an activity the person has played before, if there is one
//   main ×N  → each from a different area where possible
//   cool-down → a relax puzzle
//
// Rules:
//   - The plan is seeded by profile id + date: the same all day, on any screen.
//   - An activity does not come back within 3 days, when there are other choices.
//     This rule outranks every other preference: yesterday's games never return today
//     unless there is nothing else to play.
//   - Areas that have had fewer turns this week are favored.
//   - In the first 7 days anything may be new; after that, at most 1 new activity a week
//     (unless that would mean repeating a recent one).
//   - "Not for me" activities are never picked; favorites come up a bit more often.

import { makeRng, weightedPick, daysBetween } from './random.js';

// Bump when the planner changes, so today's unplayed plan is rebuilt.
export const PLAN_VERSION = 2;

export const SESSION_LENGTHS = {
  short: 3, // warm-up, 1 main, cool-down
  standard: 5, // warm-up, 3 main, cool-down
  long: 6, // warm-up, 4 main, cool-down
};

// Turns per week each area should get (relax is the daily cool-down).
const WEEKLY_TARGET = { memory: 4, words: 4, attention: 3.5, problem: 3.5 };
const NO_REPEAT_DAYS = 3;
const GETTING_STARTED_DAYS = 7;

export function planDay({
  profileId,
  date,
  startDate = date,
  history = [], // [{ date, activityId }]
  bank, // activities offered (each { id, area })
  notForMe = [],
  favorites = [],
  sessionLength = 'standard',
}) {
  const rng = makeRng(`${profileId}|${date}`);
  const blocked = new Set(notForMe);
  const fav = new Set(favorites);
  const pool = bank.filter((a) => !blocked.has(a.id));

  const lastPlayed = {};
  const firstPlayed = {};
  for (const h of history) {
    if (h.date >= date) continue; // only days before this one count
    if (!lastPlayed[h.activityId] || h.date > lastPlayed[h.activityId]) lastPlayed[h.activityId] = h.date;
    if (!firstPlayed[h.activityId] || h.date < firstPlayed[h.activityId]) firstPlayed[h.activityId] = h.date;
  }

  const areaTurns = {};
  for (const h of history) {
    const d = daysBetween(h.date, date);
    if (d < 1 || d > 6) continue;
    const a = bank.find((x) => x.id === h.activityId);
    if (a) areaTurns[a.area] = (areaTurns[a.area] || 0) + 1;
  }

  const gettingStarted = daysBetween(startDate, date) < GETTING_STARTED_DAYS;
  const newThisWeek = Object.values(firstPlayed).filter((d) => daysBetween(d, date) < 7).length;
  let newLeft = gettingStarted ? Infinity : Math.max(0, 1 - newThisWeek);

  const daysSince = (a) => (lastPlayed[a.id] ? daysBetween(lastPlayed[a.id], date) : Infinity);
  const isNew = (a) => !lastPlayed[a.id];

  const weight = (a) => {
    let w = 1;
    if (fav.has(a.id)) w *= 1.6;
    const d = daysSince(a);
    if (d === Infinity) w *= 1.5;
    else w *= Math.min(1 + (d - NO_REPEAT_DAYS) * 0.25, 3);
    const target = WEEKLY_TARGET[a.area];
    if (target) w *= 1 + Math.max(0, target - (areaTurns[a.area] || 0)) * 0.3;
    return Math.max(w, 0.05);
  };

  const chosen = [];
  const usedAreas = new Set();

  // Picks one activity from `candidates`, narrowing by each preference in turn
  // but never narrowing to nothing.
  function choose(candidates, prefs) {
    let c = candidates.filter((a) => !chosen.includes(a));
    c = narrow(c, (a) => daysSince(a) >= 2); // never yesterday's
    c = narrow(c, (a) => daysSince(a) >= NO_REPEAT_DAYS);
    if (newLeft <= 0) c = narrow(c, (a) => !isNew(a));
    for (const p of prefs) c = narrow(c, p);
    if (!c.length) return null;
    const a = weightedPick(c, weight, rng);
    if (isNew(a)) newLeft -= 1;
    chosen.push(a);
    usedAreas.add(a.area);
    return a;
  }

  const total = SESSION_LENGTHS[sessionLength] || SESSION_LENGTHS.standard;
  const active = pool.filter((a) => a.area !== 'relax');
  const relax = pool.filter((a) => a.area === 'relax');

  const slots = [];
  const warm = choose(active, [(a) => !isNew(a)]);
  if (warm) slots.push({ role: 'warmup', activityId: warm.id });

  const mainCount = total - 2;
  for (let i = 0; i < mainCount; i++) {
    const a = choose(active, [(x) => !usedAreas.has(x.area)]);
    if (!a) break;
    slots.push({ role: 'main', activityId: a.id });
  }

  const cool = choose(relax, []);
  if (cool) slots.push({ role: 'cooldown', activityId: cool.id });

  return { date, sessionLength, slots, version: PLAN_VERSION };
}

// A lighter day keeps the warm-up, the first main activity and the cool-down.
export function lighterSlots(plan) {
  const warm = plan.slots.find((s) => s.role === 'warmup');
  const main = plan.slots.find((s) => s.role === 'main');
  const cool = plan.slots.find((s) => s.role === 'cooldown');
  return [warm, main, cool].filter(Boolean);
}

function narrow(list, keep) {
  const n = list.filter(keep);
  return n.length ? n : list;
}
