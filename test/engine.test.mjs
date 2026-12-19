import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planDay, lighterSlots } from '../src/engine/schedule.js';
import { newTrack, updateTrack, isPlacing } from '../src/engine/levels.js';
import { addDays } from '../src/engine/random.js';
import { ACTIVITIES, ROTATION as BUILT } from '../src/config/activities.js';

const FULL = ACTIVITIES; // plan as if all 35 were built

test('the bank has unique ids and every built activity has a game', async () => {
  assert.ok(ACTIVITIES.length >= 35);
  assert.equal(new Set(ACTIVITIES.map((a) => a.id)).size, ACTIVITIES.length);
});

test('a day has warm-up, 3 main from different areas, and a relax cool-down', () => {
  const p = planDay({ profileId: 'u1', date: '2027-01-04', bank: FULL });
  assert.deepEqual(p.slots.map((s) => s.role), ['warmup', 'main', 'main', 'main', 'cooldown']);
  const areas = p.slots.slice(0, 4).map((s) => FULL.find((a) => a.id === s.activityId).area);
  assert.equal(new Set(areas).size, 4);
  assert.equal(FULL.find((a) => a.id === p.slots[4].activityId).area, 'relax');
});

test('the same profile and date always gives the same plan', () => {
  const a = planDay({ profileId: 'u1', date: '2027-01-04', bank: FULL });
  const b = planDay({ profileId: 'u1', date: '2027-01-04', bank: FULL });
  assert.deepEqual(a, b);
});

function simulate(days, opts = {}) {
  const start = '2027-01-01';
  const history = [];
  const plans = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(start, i);
    const p = planDay({ profileId: 'sim', date, startDate: start, history, bank: FULL, ...opts });
    plans.push(p);
    for (const s of p.slots) history.push({ date, activityId: s.activityId });
  }
  return { plans, history };
}

test('no activity repeats within 3 days over two months', () => {
  const { history } = simulate(60);
  const last = {};
  for (const h of history) {
    if (last[h.activityId]) {
      const gap = (Date.parse(h.date) - Date.parse(last[h.activityId])) / 86400000;
      assert.ok(gap >= 3, `${h.activityId} repeated after ${gap} days`);
    }
    last[h.activityId] = h.date;
  }
});

test('after the first week, at most one new activity a week', () => {
  const { history } = simulate(60);
  const first = {};
  for (const h of history) first[h.activityId] ||= h.date;
  const late = Object.values(first).filter((d) => d >= '2027-01-08').sort();
  for (let i = 1; i < late.length; i++) {
    const gap = (Date.parse(late[i]) - Date.parse(late[i - 1])) / 86400000;
    assert.ok(gap >= 7, `two new activities ${gap} days apart`);
  }
});

test('warm-up is something played before (once there is enough history)', () => {
  const { plans, history } = simulate(20);
  for (const p of plans.slice(4)) {
    const w = p.slots[0].activityId;
    assert.ok(history.some((h) => h.activityId === w && h.date < p.date), `${w} new as warm-up on ${p.date}`);
  }
});

test('not-for-me activities never appear', () => {
  const { history } = simulate(30, { notForMe: ['card-match', 'jigsaw'] });
  assert.ok(!history.some((h) => h.activityId === 'card-match' || h.activityId === 'jigsaw'));
});

test('with only the built activities, every day still has a full workout', () => {
  const p = planDay({ profileId: 'u1', date: '2027-01-04', bank: BUILT });
  assert.equal(p.slots.length, 5);
  assert.equal(lighterSlots(p).length, 3);
});

test('with the built activities, two days in a row never share an activity', () => {
  const start = '2027-01-01';
  const history = [];
  let prev = null;
  for (let i = 0; i < 45; i++) {
    const date = addDays(start, i);
    const p = planDay({ profileId: 'b', date, startDate: start, history, bank: BUILT });
    const ids = p.slots.map((s) => s.activityId);
    assert.equal(ids.length, 5);
    if (prev) for (const id of ids) assert.ok(!prev.includes(id), `${id} on ${date} and the day before`);
    prev = ids;
    for (const id of ids) history.push({ date, activityId: id });
  }
});

test('a sharp new player climbs fast during placement', () => {
  let t = newTrack();
  for (let i = 0; i < 4; i++) t = updateTrack(t, 'up', '2027-01-01');
  assert.equal(t.level, 13);
  assert.ok(isPlacing(t));
});

test('after two misses, steps shrink to one level', () => {
  let t = newTrack();
  const d = '2027-01-01';
  for (const o of ['up', 'up', 'up', 'down', 'up', 'down']) t = updateTrack(t, o, d);
  assert.ok(!isPlacing(t));
  const before = t.level;
  t = updateTrack(t, 'up', d);
  assert.equal(t.level, before);
  t = updateTrack(t, 'up', d);
  assert.equal(t.level, before + 1);
});

test('a bad day drops a track at most one level, and best never falls', () => {
  let t = { ...newTrack(), level: 12, best: 12, misses: 5, rounds: 30 };
  for (let i = 0; i < 6; i++) t = updateTrack(t, 'down', '2027-02-01');
  assert.equal(t.level, 11);
  assert.equal(t.best, 12);
});

test('levels stay between 1 and 20', () => {
  let t = newTrack();
  for (let i = 0; i < 40; i++) t = updateTrack(t, 'up', '2027-01-01');
  assert.equal(t.level, 20);
  let s = newTrack();
  s = updateTrack(s, 'down', '2027-01-01');
  assert.equal(s.level, 1);
});

test('every built activity has a game, and every game has an activity', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/games/index.js', import.meta.url), 'utf8');
  const ids = [...src.matchAll(/^\s+'?([a-z-]+)'?: entry\(/gm)].map((m) => m[1]);
  const built = ACTIVITIES.filter((a) => a.built).map((a) => a.id);
  assert.deepEqual([...ids].sort(), [...built].sort());
});
