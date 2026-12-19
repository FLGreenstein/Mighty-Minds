import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getData, update, createProfile, resetAll } from './data/api.js';
import { planDay, lighterSlots } from './engine/schedule.js';
import { newTrack, updateTrack, playLevel } from './engine/levels.js';
import { todayKey } from './engine/random.js';
import { BUILT, byId } from './config/activities.js';

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(getData);
  const [date, setDate] = useState(todayKey);

  // Roll over to a new day if the app is left open past midnight.
  useEffect(() => {
    const t = setInterval(() => setDate(todayKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Apply comfort settings to the page.
  useEffect(() => {
    const s = data.settings;
    const el = document.documentElement;
    el.classList.remove('text-normal', 'text-large', 'text-xlarge');
    el.classList.add(`text-${s.textSize}`);
    el.classList.toggle('contrast', !!s.contrast);
    el.classList.toggle('calm', !!s.calm);
  }, [data.settings]);

  const actions = useMemo(() => {
    const run = (fn) => setData(update(fn));
    return {
      createProfile: (name) => setData(createProfile(name)),
      setSetting: (key, value) => run((d) => { d.settings[key] = value; }),
      resetAll: () => setData(resetAll()),

      // Makes sure today has a plan (and keeps it fixed for the rest of the day).
      ensureDay: () =>
        run((d) => {
          if (d.days[date]?.plan) return;
          const reroll = d.rerolls?.[date] || 0;
          const plan = planDay({
            profileId: reroll ? `${d.profile.id}#${reroll}` : d.profile.id,
            date,
            startDate: d.profile.startDate,
            history: d.history,
            bank: BUILT,
            notForMe: d.prefs.notForMe,
            favorites: d.prefs.favorites,
            sessionLength: d.settings.sessionLength,
          });
          d.days[date] = { plan, lighter: false, done: [] };
        }),

      // Developer tools (secret: tap the logo 5 times).
      toggleDev: () => run((d) => { d.settings.dev = !d.settings.dev; }),
      newWorkout: () =>
        run((d) => {
          d.rerolls = { ...(d.rerolls || {}), [date]: ((d.rerolls || {})[date] || 0) + 1 };
          delete d.days[date];
        }),
      setTrackLevel: (trackId, level) =>
        run((d) => {
          const cur = d.levels[trackId] || newTrack();
          const lv = Math.max(1, Math.min(20, level));
          d.levels[trackId] = { ...cur, level: lv, best: Math.max(cur.best || 1, lv), misses: Math.max(cur.misses || 0, 2), day: null };
        }),

      setLighter: (on) => run((d) => { if (d.days[date]) d.days[date].lighter = on; }),

      // A round of a game finished. Lighter days don't change levels.
      reportRound: (activityId, outcome) => {
        let level = 1;
        run((d) => {
          const act = byId[activityId];
          const lighter = d.days[date]?.lighter;
          for (const tr of act.tracks) {
            const cur = d.levels[tr] || newTrack();
            d.levels[tr] = lighter ? cur : updateTrack(cur, outcome, date);
          }
          level = playLevel(d.levels[act.tracks[0]], { lighter });
        });
        return level;
      },

      finishActivity: (activityId, rounds) =>
        run((d) => {
          const day = d.days[date];
          if (day && !day.done.includes(activityId)) day.done.push(activityId);
          d.history.push({ date, activityId, rounds });
        }),

      togglePref: (list, activityId) =>
        run((d) => {
          const other = list === 'favorites' ? 'notForMe' : 'favorites';
          const cur = new Set(d.prefs[list]);
          if (cur.has(activityId)) cur.delete(activityId);
          else {
            cur.add(activityId);
            d.prefs[other] = d.prefs[other].filter((x) => x !== activityId);
          }
          d.prefs[list] = [...cur];
        }),
    };
  }, [date]);

  const day = data.days[date];
  const slots = day ? (day.lighter ? lighterSlots(day.plan) : day.plan.slots) : [];

  const levelFor = (activityId) => {
    const act = byId[activityId];
    if (!act.tracks.length) return 1;
    return playLevel(data.levels[act.tracks[0]], { lighter: day?.lighter });
  };

  const value = { data, date, day, slots, levelFor, ...actions };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);

// Days (YYYY-MM-DD) on which the whole workout was finished.
export function finishedDays(data) {
  return Object.entries(data.days)
    .filter(([, d]) => {
      const slots = d.lighter ? lighterSlots(d.plan) : d.plan.slots;
      return slots.length && slots.every((s) => d.done.includes(s.activityId));
    })
    .map(([k]) => k);
}
