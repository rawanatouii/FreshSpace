// All data stays on the device (localStorage). Nothing is sent anywhere.
import { DEFAULT_TASKS } from './data.js';

const KEY = 'freshspace.v1';

const blank = () => ({
  days: {},
  settings: {
    taskTemplate: [...DEFAULT_TASKS],
    book: { title: 'Your book', total: 206, current: 0 },
    notif: { schedule: true, water: true },
  },
  checkins: {},
  shopping: {},
});

let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch { state = blank(); }
state = { ...blank(), ...state, settings: { ...blank().settings, ...(state.settings || {}) } };

// A gym set logged out of order leaves an empty slot, which JSON saves as null. Repair it.
export const blankSet = () => ({ kg: '', reps: '', done: false });
export function fillSets(arr, upTo = arr.length - 1) {
  for (let i = 0; i <= upTo; i++) if (!arr[i]) arr[i] = blankSet();
  return arr;
}
// Ran's book has 206 pages (the first version defaulted to 240)
if (state.settings.book?.total === 240) { state.settings.book.total = 206; state.settings.book.current = Math.min(state.settings.book.current, 206); }
Object.values(state.days || {}).forEach((d) => Object.values(d.sets || {}).forEach((arr) => fillSets(arr)));

const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);

export function save(silent = false) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  if (!silent) listeners.forEach((fn) => fn());
}

export const get = () => state;

export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function day(key = dateKey()) {
  if (!state.days[key]) {
    state.days[key] = {
      mood: null, water: [], meals: {}, sets: {}, gymDone: false, session: null,
      pages: 0, exerciseDone: false, journal: {},
      tasks: state.settings.taskTemplate.map((text, i) => ({ id: `${key}-${i}`, text, done: false })),
    };
  }
  return state.days[key];
}

export const peekDay = (key) => state.days[key];

export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}

export function mondayOf(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

// Last logged sets for an exercise before a given day
export function lastSets(exId, beforeKey = dateKey()) {
  const keys = Object.keys(state.days).filter((k) => k < beforeKey).sort().reverse();
  for (const k of keys) {
    const s = state.days[k].sets?.[exId];
    if (s && s.some((x) => x?.done)) return s.filter((x) => x?.done);
  }
  return null;
}

export function exportJSON() { return JSON.stringify(state, null, 2); }
export function importJSON(text) { state = { ...blank(), ...JSON.parse(text) }; save(); }
