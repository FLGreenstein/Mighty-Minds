// Adaptive levels, one per skill track (1–20).
//
// Every round of a game reports an outcome:
//   'up'   = comfortable success
//   'hold' = got there, but it took effort
//   'down' = too hard
//
// Getting started (placement): everyone begins at level 1 and climbs fast,
// +3 per success, until they miss twice. Then the steps shrink: two successes
// in a row → +1, one miss → −1. A rough day can lower a track by at most one
// level from where it started that day, and people only ever see the highest
// level they have reached.

import { MAX_LEVEL } from '../config/tracks.js';

export const PLACEMENT_STEP_UP = 3;
export const PLACEMENT_STEP_DOWN = 2;
const PLACEMENT_MISSES = 2;
const PLACEMENT_MAX_ROUNDS = 15;

export function newTrack() {
  return { level: 1, best: 1, misses: 0, rounds: 0, upStreak: 0, day: null, dayStartLevel: 1 };
}

export function isPlacing(t) {
  return t.misses < PLACEMENT_MISSES && t.rounds < PLACEMENT_MAX_ROUNDS;
}

export function updateTrack(track, outcome, date) {
  const t = { ...newTrack(), ...track };
  if (t.day !== date) {
    t.day = date;
    t.dayStartLevel = t.level;
  }
  const placing = isPlacing(t);
  t.rounds += 1;

  if (outcome === 'up') {
    if (placing) {
      t.level += PLACEMENT_STEP_UP;
    } else {
      t.upStreak += 1;
      if (t.upStreak >= 2) {
        t.level += 1;
        t.upStreak = 0;
      }
    }
  } else if (outcome === 'down') {
    t.upStreak = 0;
    t.misses += 1;
    t.level -= placing ? PLACEMENT_STEP_DOWN : 1;
  } else {
    t.upStreak = 0;
  }

  const floor = Math.max(1, t.dayStartLevel - 1);
  t.level = Math.min(MAX_LEVEL, Math.max(floor, t.level));
  t.best = Math.max(t.best, t.level);
  return t;
}

// Level used to build a board. A lighter day plays two levels easier.
export function playLevel(track, { lighter = false } = {}) {
  const lvl = track?.level ?? 1;
  return Math.max(1, lighter ? lvl - 2 : lvl);
}
