import { SCHEDULE, WEEKEND, WATER_REMINDERS, WEEK_PLAN, TARGETS } from './data.js';
import { VAPID_PUBLIC_KEY } from './config.js';
import { get, day, dateKey } from './store.js';

const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

export function waterTimes() {
  const out = [];
  for (let t = toMin(WATER_REMINDERS.start); t <= toMin(WATER_REMINDERS.end); t += WATER_REMINDERS.everyMin) out.push(t);
  return out;
}

// Today's timeline, sorted, as { min, title, body, kind }
export function timeline(d = new Date()) {
  const dow = d.getDay();
  const training = !!WEEK_PLAN[dow].session;
  const base = dow === 0 || dow === 6 ? WEEKEND[dow] : SCHEDULE.filter((s) => !s.trainingOnly || training);
  return base.map((s) => ({ ...s, min: toMin(s.time) })).sort((a, b) => a.min - b.min);
}

export function upNext(d = new Date()) {
  const n = nowMin();
  return timeline(d).find((s) => s.min >= n && !s.silent) || null;
}

/* ---------- notifications ---------- */

export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const supported = () => 'Notification' in window && 'serviceWorker' in navigator;
export const permission = () => (supported() ? Notification.permission : 'unsupported');

export async function requestPermission() {
  if (!supported()) return 'unsupported';
  const result = await Notification.requestPermission();
  if (result === 'granted') await subscribePush().catch(() => null);
  return result;
}

async function show(title, body, tag) {
  if (permission() !== 'granted') return;
  const reg = await navigator.serviceWorker.ready;
  reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' });
}

// In-app scheduler: fires reminders on time while FreshSpace is open (or recently backgrounded).
// For reminders while the app is closed, the push sender does the same job from the server side.
const FIRED = 'freshspace.fired';
export function startLocalScheduler() {
  const tick = () => {
    const key = dateKey();
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED)) || {}; } catch { /* ignore */ }
    if (fired.date !== key) fired = { date: key, ids: [] };
    const n = nowMin();
    const { notif } = get().settings;
    const due = [];
    if (notif.schedule) timeline().filter((s) => !s.silent).forEach((s) => due.push({ id: `s${s.min}`, min: s.min, title: s.title, body: s.body }));
    if (notif.water) {
      const ml = day().water.reduce((a, w) => a + w.ml, 0);
      if (ml < TARGETS.waterMl) waterTimes().forEach((t) => due.push({ id: `w${t}`, min: t, title: 'Water break', body: `${((TARGETS.waterMl - ml) / 1000).toFixed(2)} L to go today. One glass now?` }));
    }
    // fire anything due in the last 5 minutes that hasn't fired yet
    due.filter((x) => x.min <= n && n - x.min <= 5 && !fired.ids.includes(x.id)).forEach((x) => {
      fired.ids.push(x.id);
      show(x.title, x.body, x.id);
    });
    localStorage.setItem(FIRED, JSON.stringify(fired));
  };
  tick();
  setInterval(tick, 30_000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

/* ---------- web push (for reminders while the app is closed) ---------- */

function b64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function subscribePush() {
  if (!VAPID_PUBLIC_KEY || !('PushManager' in window)) return null;
  const reg = await navigator.serviceWorker.ready;
  const existing = await reg.pushManager.getSubscription();
  if (existing) return existing;
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC_KEY) });
}

export async function currentSubscription() {
  if (!('serviceWorker' in navigator)) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager ? reg.pushManager.getSubscription() : null;
}

export const pushConfigured = () => !!VAPID_PUBLIC_KEY;
export { show as testNotification };
