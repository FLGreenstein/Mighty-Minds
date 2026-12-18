// All saving goes through this file. Today it uses the browser's own storage,
// so nothing leaves the device. A Supabase adapter can replace `store` later
// without touching the rest of the app (same pattern as Mighty Mathletes v2).

import { todayKey } from '../engine/random.js';

const KEY = 'mighty-minds:v1';

const memory = { value: null }; // fallback when storage is blocked

const store = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : memory.value;
    } catch {
      return memory.value;
    }
  },
  save(data) {
    memory.value = data;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked: keep the in-memory copy */
    }
  },
  clear() {
    memory.value = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};

export const DEFAULT_SETTINGS = {
  textSize: 'large', // normal | large | xlarge
  contrast: false,
  calm: false, // fewer animations, no sound
  sound: true,
  timers: false,
  readAloud: false, // show "Read to me" buttons
  sessionLength: 'standard',
};

function blank() {
  return {
    version: 1,
    profile: null, // { id, name, startDate }
    settings: { ...DEFAULT_SETTINGS },
    prefs: { notForMe: [], favorites: [] },
    levels: {}, // trackId → track state
    history: [], // { date, activityId, rounds }
    days: {}, // date → { plan, lighter, done: [activityId] }
  };
}

let cache = null;

export function getData() {
  if (!cache) {
    const loaded = store.load();
    cache = loaded ? { ...blank(), ...loaded, settings: { ...DEFAULT_SETTINGS, ...(loaded.settings || {}) } } : blank();
  }
  return cache;
}

export function update(fn) {
  const next = structuredClone(getData());
  fn(next);
  cache = next;
  store.save(next);
  return next;
}

export function createProfile(name) {
  return update((d) => {
    d.profile = {
      id: (crypto.randomUUID?.() || String(Math.random()).slice(2)) + '',
      name: name.trim(),
      startDate: todayKey(),
    };
  });
}

export function resetAll() {
  store.clear();
  cache = null;
  return getData();
}

export function exportData() {
  return JSON.stringify(getData(), null, 2);
}
