import * as D from './data.js';
import { get, save, onChange, fillSets, day, peekDay, dateKey, isoWeek, mondayOf, lastSets, exportJSON, importJSON } from './store.js';
import * as N from './notify.js';

const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
const mealById = (id) => Object.values(D.MEALS).flat().find((m) => m.id === id);

/* ---------- icons ---------- */
const svg = (d, size = 22, stroke = 'currentColor', w = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  home: 'M3 11l9-7 9 7v9H15v-6H9v6H3z',
  gym: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
  food: 'M3 12h18a9 9 0 0 1-18 0zM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4',
  bowl: 'M3 12h18a9 9 0 0 1-18 0z',
  mind: 'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z',
  stats: 'M5 20V11M12 20V5M19 20v-6',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  shield: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z',
  check: 'M5 12l5 5 9-10',
  back: 'M15 5l-7 7 7 7',
  x: 'M6 6l12 12M18 6L6 18',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
};

/* ---------- helpers ---------- */
function toast(msg) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#FFC94A', '#FF7A59', '#3BA5F5', '#34C38F', '#8B6CF6'];
  for (let i = 0; i < 36; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = `${Math.random() * 100}vw`;
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    c.style.setProperty('--r', `${Math.random() * 720}deg`);
    c.style.animationDelay = `${Math.random() * 0.3}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 2200);
  }
}

function sheet(html, onMount) {
  const back = document.createElement('div');
  back.className = 'sheet-back';
  back.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { back.remove(); render(); };
  back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-close]')) close(); });
  document.body.append(back);
  onMount?.(back.querySelector('.sheet'), close);
  back.querySelector('input, textarea, button')?.focus({ preventScroll: true });
  return close;
}
const sheetHead = (title, sub = '') => `<div class="between"><div><h2>${title}</h2>${sub ? `<div class="small">${sub}</div>` : ''}</div><button class="icon-btn" data-close aria-label="Close">${svg(I.x)}</button></div>`;

const waterMl = (d) => sum(d.water, (w) => w.ml);
const mealTotals = (d) => {
  const ms = Object.values(d.meals).map(mealById).filter(Boolean);
  return { kcal: sum(ms, (m) => m.kcal), p: sum(ms, (m) => m.p), count: ms.length };
};
const sessionFor = (date = new Date()) => D.WEEK_PLAN[date.getDay()].session;

function dayScore(d, date) {
  const goals = [];
  goals.push(waterMl(d) >= D.TARGETS.waterMl);
  D.MEAL_SLOTS.forEach((s) => goals.push(!!d.meals[s.key]));
  if (sessionFor(date)) goals.push(d.gymDone);
  goals.push(d.pages >= D.TARGETS.pages);
  goals.push(d.exerciseDone);
  d.tasks.forEach((t) => goals.push(t.done));
  return { done: goals.filter(Boolean).length, total: goals.length };
}

function ring(done, total, size = 86) {
  const r = size * 0.41, c = 2 * Math.PI * r, frac = total ? done / total : 0;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${done} of ${total} done">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#8C76E6" stroke-width="11"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#FFC94A" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="56%" text-anchor="middle" fill="#fff" font-family="Fredoka, sans-serif" font-size="20" font-weight="600">${done}/${total}</text></svg>`;
}

/* ---------- views ---------- */
const views = {};

views.today = () => {
  const now = new Date(), d = day();
  const score = dayScore(d, now);
  const next = N.upNext(now);
  const ml = waterMl(d), mt = mealTotals(d);
  const plan = D.WEEK_PLAN[now.getDay()];
  const ses = plan.session && D.SESSIONS[plan.session];
  const h = now.getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Hi' : 'Good evening';
  const moods = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
  const cheer = score.done === score.total ? 'Everything done. Proud of you!' : score.done >= score.total / 2 ? 'Nice rhythm today' : 'Small steps, stronger days';
  return `
  <header class="hello">
    <div><div class="small">${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
    <h1>${greet}, Ran ✦</h1></div>
    <button class="sun-badge" data-action="settings" aria-label="Settings and reminders">${svg('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', 26, '#1F1B3A')}</button>
  </header>
  <section class="card">
    <h2 style="font-size:14px;font-family:inherit;font-weight:800;margin-bottom:10px">How are you feeling?</h2>
    <div class="moods">${moods.map((m) => `<button data-action="mood" data-v="${m}" aria-pressed="${d.mood === m}">${m}</button>`).join('')}</div>
  </section>
  <button class="hero" data-action="schedule" aria-label="See today's full schedule" style="width:100%;text-align:left">
    ${ring(score.done, score.total)}
    <span style="flex:1"><span class="display" style="display:block">${cheer}</span>
    <span style="display:block;margin-top:4px;font-size:13px;line-height:1.4">${next ? `Up next · <b>${next.time} ${esc(next.title)}</b><br>${esc(next.body)}` : 'Day wrapped. Rest well.'}</span>
    <span style="display:inline-block;margin-top:8px;font-size:12px;font-weight:800;background:rgba(255,255,255,.18);padding:4px 10px;border-radius:999px">See full day ›</span></span>
  </button>
  <section class="grid2">
    <a class="tile t-water" href="#water"><span class="label">${svg(I.drop, 18, '#1C6FB8', 2.2)}Water</span>
      <span class="big">${+(ml / 1000).toFixed(2)} <small>/ 2 L</small></span>
      <span class="bar"><i style="width:${Math.min(100, (ml / D.TARGETS.waterMl) * 100)}%;background:var(--water)"></i></span></a>
    <a class="tile t-gym" href="#gym"><span class="label">${svg(I.gym, 18, '#B8401F', 2.2)}Gym</span>
      <span class="big" style="font-size:18px">${ses ? (d.gymDone ? `${ses.short} ✓` : `${ses.short} day`) : esc(plan.label)}</span>
      <span class="small">${ses ? `${ses.exercises.length} exercises · 12:40` : 'Recovery counts too'}</span></a>
    <a class="tile t-food" href="#food"><span class="label">${svg(I.bowl, 18, '#13664A', 2.2)}Meals</span>
      <span class="big">${mt.count} <small>of 4 logged</small></span>
      <span class="small">${mt.p} g protein so far</span></a>
    <a class="tile t-mind" href="#mind"><span class="label">${svg(I.book, 18, '#6A4FD8', 2.2)}Mind</span>
      <span class="big" style="font-size:18px">${d.pages}/${D.TARGETS.pages} pages${d.exerciseDone ? ' + exercise ✓' : ''}</span></a>
  </section>
  <section class="card stack">
    <div class="between"><h2>Today's tasks</h2><span class="small">${d.tasks.filter((t) => t.done).length}/${d.tasks.length}</span></div>
    ${d.tasks.map((t) => `<label class="task ${t.done ? 'done' : ''}"><input type="checkbox" data-action="task" data-id="${t.id}" ${t.done ? 'checked' : ''}><span>${esc(t.text)}</span><button class="del" data-action="deltask" data-id="${t.id}" aria-label="Delete ${esc(t.text)}">${svg(I.x, 16)}</button></label>`).join('')}
    <form class="add-task" data-form="addtask"><input name="t" placeholder="Add a task…" aria-label="New task" autocomplete="off"><button class="btn btn-sun" aria-label="Add task">+</button></form>
  </section>`;
};

views.water = () => {
  const d = day(), ml = waterMl(d), frac = Math.min(1, ml / D.TARGETS.waterMl);
  const glasses = Math.round(ml / 250), n = N.nowMin();
  const times = N.waterTimes(); const nextT = times.find((t) => t >= n);
  const fillY = 140 * (1 - frac);
  return `
  <a class="back" href="#today" style="color:var(--water-dark)">${svg(I.back, 18, 'currentColor', 2.4)}Today</a>
  <div><h1>Water</h1><div class="sub">Goal 2 L · 8 glasses of 250 ml</div></div>
  <section class="card glass-card">
    <svg width="104" height="150" viewBox="0 0 104 150" role="img" aria-label="Glass ${Math.round(frac * 100)} percent full">
      <defs><clipPath id="g"><path d="M8 6h88l-10 136a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z"/></clipPath></defs>
      <path d="M8 6h88l-10 136a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z" fill="#EAF6FF"/>
      <g clip-path="url(#g)"><g class="glass-fill" style="transform:translateY(${fillY}px)">
        <rect x="0" y="6" width="104" height="150" fill="#3BA5F5"/>
        <path class="wave" d="M-10 8c12-6 22 6 38 0s26 6 38 0 22 6 38 0" fill="none" stroke="#9FD4FB" stroke-width="4" stroke-linecap="round"/>
      </g></g>
      <path d="M8 6h88l-10 136a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z" fill="none" stroke="#1F1B3A" stroke-width="3"/>
    </svg>
    <div class="stack" style="flex:1">
      <div class="display" style="font-size:40px;line-height:1">${(ml / 1000).toFixed(2)} L</div>
      <div class="sub">${ml >= D.TARGETS.waterMl ? 'Goal reached. Hydrated queen!' : `${D.TARGETS.waterMl - ml} ml to go. You've got this.`}</div>
      <button class="btn btn-water" data-action="water" data-ml="250" style="font-size:17px;min-height:48px">+ 250 ml</button>
      <button class="btn btn-ghost" data-action="water" data-ml="500" style="color:var(--water-dark)">+ 500 ml bottle</button>
    </div>
  </section>
  <div class="glasses" role="img" aria-label="${glasses} of 8 glasses">${Array.from({ length: 8 }, (_, i) => `<svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true"><path d="M3 3h28l-3 34H6z" fill="${i < glasses ? '#3BA5F5' : '#fff'}" stroke="#1F1B3A" stroke-width="2"/></svg>`).join('')}</div>
  <section class="card stack">
    <div class="between"><div><h2>Reminders</h2><div class="small">Every 90 min · ${D.WATER_REMINDERS.start}–${D.WATER_REMINDERS.end}</div></div>
      <label class="row small" style="color:var(--ink)"><input type="checkbox" data-action="notif" data-k="water" ${get().settings.notif.water ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--water)">On</label></div>
    <div class="chips">${times.map((t) => `<span class="pill ${t < n ? 'chip-past' : t === nextT ? 'chip-next' : 'chip-future'}">${t === nextT ? 'Next ' : ''}${N.fmt(t)}</span>`).join('')}</div>
  </section>
  <section class="card stack">
    <div class="between"><h2>Today's sips</h2>${d.water.length ? '<button class="small" data-action="undowater" style="min-height:44px">Undo last</button>' : ''}</div>
    ${d.water.length ? d.water.slice().reverse().map((w) => `<div class="between" style="font-size:14px;font-weight:700"><span>${w.t}</span><span style="color:var(--water-dark)">${w.ml} ml</span></div>`).join('') : '<div class="small">Nothing yet. First glass?</div>'}
  </section>`;
};

let gymSession = null;
let openEx; // undefined = open the next unfinished exercise, 'none' = all collapsed
const MAX_REST = 90;
views.gym = () => {
  const now = new Date(), d = day();
  const todays = sessionFor(now);
  const sid = gymSession || d.session || todays || 'd1';
  const s = D.SESSIONS[sid];
  const days = [['MON', 'd1'], ['TUE', 'd2'], ['THU', 'd3'], ['FRI', 'd4']];
  const exDone = (ex) => (d.sets[ex.id] || []).filter((x) => x?.done).length >= ex.sets;
  if (openEx !== 'none' && !s.exercises.some((e) => e.id === openEx)) openEx = (s.exercises.find((e) => !exDone(e)) || s.exercises[0]).id;
  return `
  <div>
    <div class="eyebrow" style="color:var(--coral-dark)">${todays === sid ? `Today · 12:40` : todays ? 'Not today’s session' : `${esc(D.WEEK_PLAN[now.getDay()].label)} day`}</div>
    <h1>${s.name}</h1><div class="sub">${s.focus}</div>
  </div>
  <div class="week-strip">${days.map(([lbl, id]) => `<button data-action="session" data-id="${id}" aria-pressed="${id === sid}">${lbl}<b>${D.SESSIONS[id].short}</b></button>`).join('')}</div>
  <div class="note" style="background:var(--coral-soft)">${svg(I.shield, 22, '#B8401F', 2.2)}<span>${D.KNEE_NOTE}</span></div>
  <div class="between"><h2>Exercises</h2><button class="small" data-action="toggleall" style="min-height:44px;color:var(--coral-dark);font-weight:800">${openEx === 'none' ? 'Open next ▾' : 'Collapse all ▴'}</button></div>
  ${s.exercises.map((ex) => {
    const rest = Math.min(ex.rest, MAX_REST);
    const sets = d.sets[ex.id] || [];
    const last = lastSets(ex.id);
    const rows = Math.max(ex.sets, sets.length);
    const lastTxt = last ? `Last: ${Math.max(...last.map((x) => +x.kg || 0))} kg × ${last[0].reps}` : 'First time';
    const isOpen = openEx === ex.id;
    return `<section class="card stack" style="padding:10px 14px">
      <button class="ex-head" data-action="openex" data-id="${ex.id}" aria-expanded="${isOpen}">
        <span><span class="display">${esc(ex.name)}</span><br><span class="small">${ex.sets} × ${ex.reps}${isOpen ? '' : ` · ${lastTxt}`}</span></span>
        ${exDone(ex) ? `<span class="ex-done">${svg(I.check, 22, '#13664A', 3)}</span>` : `<span class="small">${sets.filter((x) => x?.done).length}/${ex.sets}</span>`}
      </button>
      ${isOpen ? `
      <div class="between"><span class="small">${esc(ex.cue)}</span><span class="pill" style="background:var(--green-soft);color:var(--green-dark);font-weight:800;white-space:nowrap">${lastTxt}</span></div>
      <table class="sets"><thead><tr><th scope="col" style="width:20%">SET</th><th scope="col" style="width:32%">KG</th><th scope="col" style="width:30%">REPS</th><th scope="col" style="width:18%">DONE</th></tr></thead><tbody>
      ${Array.from({ length: rows }, (_, i) => {
        const r = sets[i] || {}, lr = last?.[i] || last?.[last.length - 1];
        return `<tr><th scope="row">${i + 1}</th>
        <td><input type="number" inputmode="decimal" step="0.5" min="0" value="${esc(r.kg ?? lr?.kg ?? '')}" data-action="set" data-ex="${ex.id}" data-i="${i}" data-f="kg" aria-label="Set ${i + 1} kg"></td>
        <td><input type="number" inputmode="numeric" min="0" value="${esc(r.reps ?? '')}" placeholder="${esc(lr?.reps ?? '–')}" data-action="set" data-ex="${ex.id}" data-i="${i}" data-f="reps" aria-label="Set ${i + 1} reps"></td>
        <td><input type="checkbox" ${r.done ? 'checked' : ''} data-action="setdone" data-ex="${ex.id}" data-i="${i}" data-rest="${rest}" aria-label="Set ${i + 1} done"></td></tr>`;
      }).join('')}
      </tbody></table>
      <div class="row"><button class="btn btn-coral" style="flex:1" data-action="timer" data-s="${rest}">Rest timer ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}</button>
      <button class="btn btn-ghost" style="color:var(--coral-dark)" data-action="addset" data-ex="${ex.id}" data-n="${rows}">+ Set</button></div>` : ''}
    </section>`;
  }).join('')}
  <div class="note" style="background:#fff">${svg(I.gym, 22, '#B8401F', 2.2)}<span>${s.finisher}</span></div>
  <button class="btn ${d.gymDone ? 'btn-green' : 'btn-coral'} btn-block" data-action="finishgym" data-id="${sid}" style="min-height:52px;font-size:17px">${d.gymDone ? 'Session done ✓' : 'Finish session'}</button>`;
};

views.food = () => {
  const d = day(), t = mealTotals(d);
  const bar = (label, v, max, unit, color) => `<div><div class="between" style="font-size:13px;font-weight:800;margin-bottom:5px"><span>${label}</span><span>${v.toLocaleString('en-GB')} / ${max.toLocaleString('en-GB')} ${unit}</span></div>
    <div class="bar" style="height:12px;background:#E6EFEA"><i style="width:${Math.min(100, (v / max) * 100)}%;background:${color}"></i></div></div>`;
  return `
  <div><h1>Food</h1><div class="sub">Target ${D.TARGETS.kcalMin.toLocaleString('en-GB')}–${D.TARGETS.kcalMax.toLocaleString('en-GB')} kcal · ${D.TARGETS.protein} g+ protein</div></div>
  <section class="card stack" style="gap:10px">${bar('Calories', t.kcal, D.TARGETS.kcal, 'kcal', 'var(--sun)')}${bar('Protein', t.p, D.TARGETS.protein, 'g', 'var(--green)')}</section>
  <div class="stack">${D.MEAL_SLOTS.map((slot) => {
    const m = mealById(d.meals[slot.key]);
    return m
      ? `<button class="meal" data-action="pickmeal" data-slot="${slot.key}"><span class="check">${svg(I.check, 20, '#1F1B3A', 3)}</span>
        <span style="flex:1"><span class="eyebrow" style="color:var(--green-dark)">${slot.label}</span><br><span class="name">${esc(m.name)}</span></span>
        <span class="macro">${m.kcal} kcal<br>${m.p} g</span></button>`
      : `<button class="meal empty" data-action="pickmeal" data-slot="${slot.key}">
        <span style="flex:1"><span class="eyebrow" style="color:var(--green-dark)">${slot.label} · ${slot.time}</span><br><span class="small">Tap to pick from your menu</span></span>
        <span class="btn btn-green" style="display:inline-flex;align-items:center">Pick</span></button>`;
  }).join('')}</div>
  ${t.p < D.TARGETS.protein && t.count === 4 ? `<div class="note" style="background:#fff">A little under ${D.TARGETS.protein} g? Add a small whey shake or extra Greek yoghurt.</div>` : ''}
  <section class="prep stack">
    <div class="row display" style="font-size:17px">${svg(I.bell, 20, '#1F1B3A', 2.2)}Prep reminder · 21:30</div>
    <div style="font-size:14px;font-weight:700">Tomorrow's breakfast, lunch box, clothes and gym bag.</div>
    <div class="between" style="font-size:13px;font-weight:800"><span>Sunday reset: batch protein + grains</span>
      <button data-action="shopping" style="min-height:44px;text-decoration:underline;font-weight:800">Shopping list</button></div>
  </section>`;
};

views.mind = () => {
  const d = day(), { book } = get().settings;
  const idx = Math.floor(Date.now() / 864e5) % 4;
  const ex = D.MIND_EXERCISES[idx];
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const dd = peekDay(dateKey(dt));
    if (dd && dd.pages > 0) streak++; else if (i > 0) break;
  }
  return `
  <div><h1>Mind</h1><div class="sub">A little growth, every day</div></div>
  <section class="card row" style="align-items:stretch;gap:14px;padding:16px">
    <button class="book" data-action="editbook" aria-label="Edit book">${esc(book.title)}<i style="height:4px;width:30px;border-radius:4px;background:var(--sun)"></i></button>
    <div class="stack" style="flex:1;gap:6px">
      <div class="eyebrow" style="color:var(--lilac)">Currently reading</div>
      <div class="display" style="font-size:17px">Page ${book.current} of ${book.total}</div>
      <div class="bar" style="height:10px;background:var(--lilac-soft)"><i style="width:${Math.min(100, (book.current / book.total) * 100)}%;background:var(--lilac-bar)"></i></div>
      <div class="small">Today ${d.pages}/${D.TARGETS.pages} pages · ${streak}-day streak</div>
      <button class="btn btn-lilac" data-action="logpages">Log pages</button>
    </div>
  </section>
  <section class="exercise-hero stack">
    <div class="eyebrow">Today's exercise${ex.mins ? ` · ${ex.mins} min` : ''}</div>
    <div class="display" style="font-size:22px">${ex.name}${d.exerciseDone ? ' ✓' : ''}</div>
    <div style="font-size:14px;font-weight:700;line-height:1.4">${ex.intro}</div>
    <button class="btn btn-sun" style="align-self:flex-start" data-action="exercise" data-id="${ex.id}">${d.exerciseDone ? 'Do it again' : 'Start'}</button>
  </section>
  <h2>More exercises</h2>
  <div class="grid2" style="gap:8px">${D.MIND_EXERCISES.filter((e) => e.id !== ex.id).map((e) => `<button class="ex-btn" data-action="exercise" data-id="${e.id}">${e.name}<span>${e.mins ? `${e.mins} min` : 'any time'}</span></button>`).join('')}</div>
  <label class="card row" style="font-size:13px;font-weight:700">${svg(I.bell, 20, '#6A4FD8', 2.2)}<span style="flex:1">Reading reminder · 21:45, before wind-down</span>
    <input type="checkbox" data-action="notif" data-k="schedule" ${get().settings.notif.schedule ? 'checked' : ''} aria-label="Daily schedule reminders" style="width:22px;height:22px;accent-color:var(--lilac)"></label>`;
};

let chartEx = null;
views.stats = () => {
  const mon = mondayOf(), todayK = dateKey();
  const week = Array.from({ length: 7 }, (_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return x; });
  const logged = week.map((x) => ({ x, k: dateKey(x), d: peekDay(dateKey(x)) })).filter((w) => w.k <= todayK);
  const withData = logged.filter((w) => w.d);
  const workouts = withData.filter((w) => w.d.gymDone).length;
  const avg = (f) => (withData.length ? sum(withData, (w) => f(w.d)) / withData.length : 0);
  const pages = sum(withData, (w) => w.d.pages);
  // chart: best kg per week, last 6 weeks
  const allEx = [...new Map(Object.values(D.SESSIONS).flatMap((s) => s.exercises).map((e) => [e.id, e])).values()];
  const hasHist = (id) => Object.values(get().days).some((dd) => dd.sets?.[id]?.some((x) => x?.done));
  const exOptions = allEx.filter((e) => hasHist(e.id));
  const exId = chartEx && exOptions.some((e) => e.id === chartEx) ? chartEx : exOptions.find((e) => e.id === 'hip-thrust')?.id || exOptions[0]?.id;
  const weeks = Array.from({ length: 6 }, (_, i) => { const m = new Date(mon); m.setDate(mon.getDate() - 7 * (5 - i)); return m; });
  const best = weeks.map((m) => {
    let b = 0;
    for (let i = 0; i < 7; i++) { const x = new Date(m); x.setDate(m.getDate() + i); const dd = peekDay(dateKey(x)); dd?.sets?.[exId]?.forEach((s) => { if (s?.done) b = Math.max(b, +s.kg || 0); }); }
    return b;
  });
  const maxB = Math.max(...best, 1);
  const wk = isoWeek(), ci = get().checkins[wk] || {};
  const dayNames = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return `
  <div><h1>This week</h1><div class="sub">${week[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${week[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · small steps count</div></div>
  <section class="card days">${week.map((x, i) => {
    const k = dateKey(x), dd = peekDay(k);
    const sc = dd ? dayScore(dd, x) : null, f = sc ? sc.done / sc.total : 0;
    return `<div>${dayNames[i]}<span class="dot ${f >= 0.6 ? 'good' : f > 0 ? 'some' : ''} ${k === todayK ? 'today' : ''}" role="img" aria-label="${sc ? `${sc.done} of ${sc.total}` : 'no data'}"></span></div>`;
  }).join('')}</section>
  <section class="grid4">
    <div class="stat" style="background:var(--coral-soft)"><div class="display">${workouts}/4</div><div>workouts</div></div>
    <div class="stat" style="background:var(--water-soft)"><div class="display">${(avg(waterMl) / 1000).toFixed(1)} L</div><div>water avg</div></div>
    <div class="stat" style="background:var(--green-soft)"><div class="display">${Math.round(avg((dd) => mealTotals(dd).p))} g</div><div>protein avg</div></div>
    <div class="stat" style="background:var(--lilac-soft)"><div class="display">${pages}</div><div>pages read</div></div>
  </section>
  <section class="card stack" style="gap:10px">
    <div class="between"><h2>Best set · 6 weeks</h2>
    ${exOptions.length ? `<select class="pick" data-action="chartex" aria-label="Exercise">${exOptions.map((e) => `<option value="${e.id}" ${e.id === exId ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select>` : ''}</div>
    ${exOptions.length ? `<div class="chart" role="img" aria-label="Best kg per week: ${best.join(', ')}">${best.map((b, i) => `<div><span>${b || '–'}${i === 5 && b ? ' kg' : ''}</span><i style="height:${(b / maxB) * 78}%"></i></div>`).join('')}</div>`
      : '<div class="small">Log your first gym session and your progress chart appears here.</div>'}
  </section>
  <section class="card stack" style="gap:8px">
    <div class="between"><h2>Weekly check-in</h2><span class="small">How you feel, not the scale</span></div>
    ${D.CHECKIN_AREAS.map((a) => `<div class="ck"><span>${a.label}</span>${['good', 'ok', 'hard'].map((v) => `<button data-action="checkin" data-k="${a.key}" data-v="${v}" aria-pressed="${ci[a.key] === v}">${v === 'ok' ? 'OK' : v[0].toUpperCase() + v.slice(1)}</button>`).join('')}
    ${ci[a.key] === 'hard' ? `<span class="tip">${a.tip}</span>` : ''}</div>`).join('')}
  </section>`;
};

/* ---------- sheets ---------- */
function scheduleSheet() {
  const now = new Date(), n = N.nowMin(), items = N.timeline(now);
  const plan = D.WEEK_PLAN[now.getDay()];
  const ses = plan.session && D.SESSIONS[plan.session];
  const curIdx = items.reduce((acc, it, i) => (it.min <= n ? i : acc), -1);
  const kindColor = { meal: 'var(--green)', gym: 'var(--coral)', mind: 'var(--lilac-bar)', focus: 'var(--water)', people: 'var(--sun)', prep: 'var(--sun)', routine: '#C9C3E6' };
  sheet(`${sheetHead(now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), ses ? `${ses.name} · ${esc(plan.extra)}` : `${esc(plan.label)} · ${esc(plan.extra)}`)}
    <ol class="timeline">${items.map((it, i) => {
      const state = i < curIdx ? 'past' : i === curIdx ? 'now' : 'later';
      return `<li class="tl-${state}"><span class="tl-time">${it.time}</span><span class="tl-dot" style="background:${kindColor[it.kind] || '#C9C3E6'}"></span>
        <span class="tl-body"><b>${esc(it.title)}${state === 'now' ? ' <em>now</em>' : ''}</b><span>${esc(it.body)}</span></span></li>`;
    }).join('')}</ol>
    <div class="small">Water reminders every 90 min, ${D.WATER_REMINDERS.start}–${D.WATER_REMINDERS.end}.</div>`, (el) => {
    el.querySelector('.tl-now')?.scrollIntoView({ block: 'center' });
  });
}

function mealDetail(m, slot, chosen) {
  const r = D.RECIPES[m.id] || { ing: [], steps: [] };
  return `<div class="between"><button class="icon-btn" data-back aria-label="Back to the list">${svg(I.back, 22, 'currentColor', 2.4)}</button><button class="icon-btn" data-close aria-label="Close">${svg(I.x)}</button></div>
    <div><div class="eyebrow" style="color:var(--green-dark)">${D.MEAL_SLOTS.find((x) => x.key === slot).label}</div><h2 style="font-size:22px">${esc(m.name)}</h2></div>
    <div class="row" style="flex-wrap:wrap;gap:6px"><span class="pill" style="background:var(--sun)">${m.kcal} kcal</span><span class="pill" style="background:var(--green-soft);color:var(--green-dark)">${m.p} g protein</span>${r.macros ? `<span class="pill">${r.macros}</span>` : ''}${(m.tags || []).map((t) => `<span class="pill" style="background:var(--water-soft);color:var(--water-dark)">${t}</span>`).join('')}</div>
    ${r.why ? `<div class="note" style="background:var(--lilac-soft)"><span><b>Why you'll love it:</b> ${esc(r.why)}</span></div>` : ''}
    <div><h3 style="font-size:16px;margin-bottom:6px">Ingredients</h3><ul class="recipe">${r.ing.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div><h3 style="font-size:16px;margin-bottom:6px">Method</h3><ol class="recipe">${r.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
    ${r.tip ? `<div class="note" style="background:var(--green-bg)">${esc(r.tip)}</div>` : ''}
    <div class="small">Estimates: brands, portions and oil change the totals.</div>
    <button class="btn ${chosen ? 'btn-green' : 'btn-sun'} btn-block" data-choose="${m.id}" style="min-height:52px;font-size:17px">${chosen ? 'Chosen ✓ (tap to keep)' : 'Choose this meal'}</button>`;
}
function mealSheet(slot) {
  const d = day(), s = D.MEAL_SLOTS.find((x) => x.key === slot);
  const list = () => `${sheetHead(s.label, 'Tap a plate to see the recipe.')}
    ${D.MEALS[slot].map((m) => `<button class="option" data-meal="${m.id}" aria-pressed="${d.meals[slot] === m.id}"><span>${esc(m.name)}${m.isNew ? ' <span class="new-badge">New</span>' : ''}</span><small>${m.kcal} kcal · ${m.p} g ›</small></button>`).join('')}
    ${d.meals[slot] ? '<button class="btn btn-ghost" data-clear style="color:var(--coral-dark)">Clear this meal</button>' : ''}`;
  sheet(list(), (el, close) => {
    const show = (html) => { el.innerHTML = html; el.scrollTop = 0; el.querySelector('button')?.focus({ preventScroll: true }); };
    el.addEventListener('click', (e) => {
      const v = e.target.closest("[data-meal]"), c = e.target.closest('[data-choose]');
      if (v) { const m = D.MEALS[slot].find((x) => x.id === v.dataset.meal); show(mealDetail(m, slot, d.meals[slot] === m.id)); }
      else if (e.target.closest('[data-back]')) show(list());
      else if (e.target.closest('[data-clear]')) { delete d.meals[slot]; save(); close(); }
      else if (c) {
        d.meals[slot] = c.dataset.choose; save(); close();
        if (Object.keys(d.meals).length === 4) { toast('All 4 meals logged!'); confetti(); } else toast('Bon appétit!');
      }
    });
  });
}

function shoppingSheet() {
  const st = get().shopping;
  sheet(`${sheetHead('Shopping list', 'Tick what you already have')}
    <div class="shop stack">${Object.entries(D.SHOPPING).map(([cat, items]) => `<div><div class="eyebrow" style="color:var(--green-dark);margin:6px 0">${cat}</div>
    ${items.map((it) => `<label><input type="checkbox" data-item="${esc(it)}" ${st[it] ? 'checked' : ''}>${esc(it)}</label>`).join('')}</div>`).join('')}</div>
    <button class="btn btn-green" data-reset>Uncheck all for next week</button>`, (el) => {
    el.addEventListener('change', (e) => { const it = e.target.dataset.item; if (it) { st[it] = e.target.checked; save(); } });
    el.querySelector('[data-reset]').addEventListener('click', () => { get().shopping = {}; save(); el.querySelectorAll('input').forEach((i) => { i.checked = false; }); });
  });
}

function pagesSheet() {
  const d = day(), { book } = get().settings;
  sheet(`${sheetHead('Log pages', esc(book.title))}
    <label class="stack small">Pages read just now<input type="number" inputmode="numeric" min="1" value="10" id="pg"></label>
    <button class="btn btn-lilac" id="ok">Save</button>`, (el, close) => {
    el.querySelector('#ok').addEventListener('click', () => {
      const n = Math.max(0, parseInt(el.querySelector('#pg').value, 10) || 0);
      const before = d.pages;
      d.pages += n; book.current = Math.min(book.total, book.current + n);
      save(); close();
      if (before < D.TARGETS.pages && d.pages >= D.TARGETS.pages) { toast('Reading goal done!'); confetti(); }
      if (book.current >= book.total) toast('Book finished! Pick your next one.');
    });
  });
}

function bookSheet() {
  const { book } = get().settings;
  sheet(`${sheetHead('Your book')}
    <label class="stack small">Title<input type="text" id="bt" value="${esc(book.title)}"></label>
    <label class="stack small">Total pages<input type="number" inputmode="numeric" id="bp" value="${book.total}"></label>
    <label class="stack small">Current page<input type="number" inputmode="numeric" id="bc" value="${book.current}"></label>
    <button class="btn btn-lilac" id="ok">Save</button>`, (el, close) => {
    el.querySelector('#ok').addEventListener('click', () => {
      book.title = el.querySelector('#bt').value.trim() || 'Your book';
      book.total = Math.max(1, parseInt(el.querySelector('#bp').value, 10) || 1);
      book.current = Math.min(book.total, Math.max(0, parseInt(el.querySelector('#bc').value, 10) || 0));
      save(); close();
    });
  });
}

function exerciseSheet(id) {
  const ex = D.MIND_EXERCISES.find((e) => e.id === id), d = day();
  const j = d.journal[id] || {};
  const field = (k, label, ta = true) => `<label class="stack small">${label}${ta ? `<textarea data-k="${k}">${esc(j[k] || '')}</textarea>` : `<input type="text" data-k="${k}" value="${esc(j[k] || '')}">`}</label>`;
  let body = '';
  if (ex.type === 'three') body = [1, 2, 3].map((n) => field(`g${n}`, `Good thing ${n}`, false)).join('') + field('why', 'Why did they happen?');
  if (ex.type === 'reframe') body = field('thought', 'The heavy thought') + field('evidence', 'What actually supports or contradicts it?') + field('kinder', 'What would you tell a friend thinking this?');
  if (ex.type === 'journal') body = field('text', 'Your page');
  if (ex.type === 'breath') body = '<div class="breath" id="br" aria-live="polite">Ready</div><button class="btn btn-lilac" id="go">Start 4 rounds</button>';
  if (ex.type === 'scan') body = '<ol class="stack" style="font-weight:700;padding-left:20px;margin:0">' + ['Feet and legs: notice weight and warmth.', 'Belly and chest: follow three slow breaths.', 'Hands, arms, shoulders: let them soften.', 'Jaw, face, forehead: unclench.', 'Whole body: one more slow breath.'].map((t) => `<li>${t}</li>`).join('') + '</ol>';
  sheet(`${sheetHead(ex.name, ex.intro)}${body}<button class="btn btn-sun" id="done">Done</button>`, (el, close) => {
    const go = el.querySelector('#go');
    if (go) {
      const box = el.querySelector('#br'); const phases = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
      go.addEventListener('click', () => {
        go.disabled = true; let step = 0;
        const run = () => {
          if (step >= 16 || !document.body.contains(box)) { box.textContent = 'Well done'; box.classList.remove('in'); go.disabled = false; return; }
          const p = step % 4; box.textContent = phases[p];
          if (p === 0) box.classList.add('in'); if (p === 2) box.classList.remove('in');
          step++; setTimeout(run, 4000);
        };
        run();
      });
    }
    el.querySelector('#done').addEventListener('click', () => {
      const vals = {}; el.querySelectorAll('[data-k]').forEach((f) => { vals[f.dataset.k] = f.value; });
      d.journal[id] = vals;
      const first = !d.exerciseDone; d.exerciseDone = true; save(); close();
      if (first) { toast('Exercise done. Be proud of that.'); confetti(); }
    });
  });
}

async function settingsSheet() {
  const p = N.permission(), standalone = N.isStandalone();
  const sub = await N.currentSubscription().catch(() => null);
  const { notif } = get().settings;
  sheet(`${sheetHead('Settings', 'Reminders and your data')}
    <div class="card stack" style="background:var(--bg)">
      <h2 style="font-size:16px">Notifications</h2>
      ${!standalone ? '<div class="small">On iPhone: tap Share → <b>Add to Home Screen</b>, then open FreshSpace from the Home Screen to turn on notifications.</div>' : ''}
      <div class="small">Status: <b>${p === 'granted' ? 'allowed' : p === 'denied' ? 'blocked (change in iPhone Settings → Notifications)' : p === 'unsupported' ? 'not available here' : 'not asked yet'}</b></div>
      ${p === 'default' && standalone ? '<button class="btn btn-sun" id="perm">Allow notifications</button>' : ''}
      ${p === 'granted' ? '<button class="btn btn-ghost" id="test">Send a test notification</button>' : ''}
      <label class="row" style="font-weight:700"><input type="checkbox" id="ns" ${notif.schedule ? 'checked' : ''} style="width:22px;height:22px">Daily schedule reminders</label>
      <label class="row" style="font-weight:700"><input type="checkbox" id="nw" ${notif.water ? 'checked' : ''} style="width:22px;height:22px">Water reminders (stop once you hit 2 L)</label>
      ${N.pushConfigured() && sub ? '<button class="btn btn-ghost" id="copysub">Copy push subscription</button>' : ''}
    </div>
    <div class="card stack" style="background:var(--bg)">
      <h2 style="font-size:16px">Daily tasks template</h2>
      <div class="small">These tasks appear every new day. One per line.</div>
      <textarea id="tpl">${esc(get().settings.taskTemplate.join('\n'))}</textarea>
      <button class="btn btn-sun" id="savetpl">Save template</button>
    </div>
    <div class="card stack" style="background:var(--bg)">
      <h2 style="font-size:16px">Your data</h2>
      <div class="small">Everything stays on this phone. Back it up now and then.</div>
      <div class="row"><button class="btn btn-ghost" id="exp" style="flex:1">Export backup</button><label class="btn btn-ghost" style="flex:1;display:flex;align-items:center;justify-content:center">Import<input type="file" accept="application/json" id="imp" hidden></label></div>
    </div>`, (el, close) => {
    el.querySelector('#perm')?.addEventListener('click', async () => { const r = await N.requestPermission(); toast(r === 'granted' ? 'Notifications on!' : 'Notifications not allowed'); close(); });
    el.querySelector('#test')?.addEventListener('click', () => N.testNotification('FreshSpace', 'Notifications work. Hello, Ran!', 'test'));
    el.querySelector('#ns').addEventListener('change', (e) => { notif.schedule = e.target.checked; save(); });
    el.querySelector('#nw').addEventListener('change', (e) => { notif.water = e.target.checked; save(); });
    el.querySelector('#copysub')?.addEventListener('click', async () => { await navigator.clipboard.writeText(JSON.stringify(sub)); toast('Copied'); });
    el.querySelector('#savetpl').addEventListener('click', () => { get().settings.taskTemplate = el.querySelector('#tpl').value.split('\n').map((s) => s.trim()).filter(Boolean); save(); toast('Saved for new days'); });
    el.querySelector('#exp').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportJSON()], { type: 'application/json' }));
      a.download = `freshspace-backup-${dateKey()}.json`; a.click();
    });
    el.querySelector('#imp').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { importJSON(await f.text()); toast('Backup restored'); close(); } catch { toast('That file could not be read'); }
    });
  });
}

/* ---------- rest timer ---------- */
let timerId = null;
function startTimer(seconds) {
  clearInterval(timerId);
  document.querySelector('.timer')?.remove();
  const el = document.createElement('div');
  el.className = 'timer'; el.setAttribute('role', 'timer');
  document.body.append(el);
  const end = Date.now() + seconds * 1000;
  const tick = () => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.innerHTML = `Rest ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} <button aria-label="Stop timer">Stop</button>`;
    el.querySelector('button').onclick = () => { clearInterval(timerId); el.remove(); };
    if (left === 0) {
      clearInterval(timerId); el.textContent = 'Next set!';
      try { const ctx = new AudioContext(); const o = ctx.createOscillator(); o.connect(ctx.destination); o.frequency.value = 880; o.start(); o.stop(ctx.currentTime + 0.25); } catch { /* no audio */ }
      navigator.vibrate?.(300);
      setTimeout(() => el.remove(), 2500);
    }
  };
  tick(); timerId = setInterval(tick, 500);
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b || b.closest('.sheet')) return;
  const a = b.dataset.action, d = day();
  if (a === 'mood') { d.mood = b.dataset.v; save(); }
  else if (a === 'deltask') { e.preventDefault(); d.tasks = d.tasks.filter((t) => t.id !== b.dataset.id); save(); }
  else if (a === 'water') {
    const before = waterMl(d);
    d.water.push({ t: new Date().toTimeString().slice(0, 5), ml: +b.dataset.ml }); save();
    if (before < D.TARGETS.waterMl && waterMl(d) >= D.TARGETS.waterMl) { toast('2 L reached!'); confetti(); }
  }
  else if (a === 'undowater') { d.water.pop(); save(); }
  else if (a === 'session') { gymSession = b.dataset.id; openEx = undefined; render(); }
  else if (a === 'openex') { openEx = openEx === b.dataset.id ? 'none' : b.dataset.id; render(); }
  else if (a === 'toggleall') { openEx = openEx === 'none' ? undefined : 'none'; render(); }
  else if (a === 'schedule') scheduleSheet();
  else if (a === 'timer') startTimer(Math.min(+b.dataset.s, MAX_REST));
  else if (a === 'addset') { const s = fillSets(d.sets[b.dataset.ex] ||= [], +b.dataset.n - 1); s.push({ kg: s[s.length - 1]?.kg ?? '', reps: '', done: false }); save(); }
  else if (a === 'finishgym') {
    d.gymDone = !d.gymDone; d.session = b.dataset.id; save();
    if (d.gymDone) { toast('Session done. Strong!'); confetti(); }
  }
  else if (a === 'pickmeal') mealSheet(b.dataset.slot);
  else if (a === 'shopping') shoppingSheet();
  else if (a === 'logpages') pagesSheet();
  else if (a === 'editbook') bookSheet();
  else if (a === 'exercise') exerciseSheet(b.dataset.id);
  else if (a === 'checkin') { const wk = isoWeek(); (get().checkins[wk] ||= {})[b.dataset.k] = b.dataset.v; save(); }
  else if (a === 'settings') settingsSheet();
});

document.addEventListener('change', (e) => {
  const t = e.target, a = t.dataset.action; if (!a || t.closest('.sheet')) return;
  const d = day();
  if (a === 'task') { const task = d.tasks.find((x) => x.id === t.dataset.id); task.done = t.checked; save(); if (d.tasks.every((x) => x.done)) { toast('All tasks done!'); confetti(); } }
  else if (a === 'set' || a === 'setdone') {
    const s = (d.sets[t.dataset.ex] ||= []), i = +t.dataset.i;
    fillSets(s, i);
    if (a === 'set') { s[i][t.dataset.f] = t.value; d.session ||= gymSession || sessionFor() || 'd1'; save(true); return; }
    {
      // take visible values (including prefilled kg / reps placeholder) when ticking a set
      const row = t.closest('tr');
      s[i].kg = row.querySelector('[data-f="kg"]').value;
      s[i].reps = row.querySelector('[data-f="reps"]').value || row.querySelector('[data-f="reps"]').placeholder.replace('–', '');
      s[i].done = t.checked;
      if (t.checked) startTimer(+t.dataset.rest);
    }
    d.session ||= gymSession || sessionFor() || 'd1';
    save();
  }
  else if (a === 'notif') { get().settings.notif[t.dataset.k] = t.checked; save(); }
  else if (a === 'chartex') { chartEx = t.value; render(); }
});

document.addEventListener('submit', (e) => {
  const f = e.target; if (f.dataset.form !== 'addtask') return;
  e.preventDefault();
  const text = f.t.value.trim(); if (!text) return;
  day().tasks.push({ id: `${Date.now()}`, text, done: false }); save();
});

/* ---------- router ---------- */
const ROUTES = ['today', 'water', 'gym', 'food', 'mind', 'stats'];
const current = () => (ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today');
let lastRoute = null;

function render() {
  const r = current();
  const keepScroll = r === lastRoute;
  const y = window.scrollY;
  let html;
  try { html = views[r](); } catch (err) {
    console.error(err);
    html = `<section class="card stack"><h2>Oops, this screen hit a snag</h2><div class="small">Your data is safe. Send this line to fix it:</div><code style="font-size:12px;word-break:break-word">${esc(err?.stack?.split('\n').slice(0, 2).join(' ') || err)}</code><a class="btn btn-sun" href="#today" style="display:flex;align-items:center;justify-content:center;text-decoration:none">Back to Today</a></section>`;
  }
  $app.innerHTML = `<main class="view" ${keepScroll ? 'style="animation:none"' : ''}>${html}</main>`;
  document.body.dataset.view = r;
  document.querySelectorAll('.nav a').forEach((a) => { if (a.getAttribute('href') === `#${r}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  lastRoute = r;
}

function buildNav() {
  const nav = document.createElement('nav');
  nav.className = 'nav'; nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = [['today', I.home, 'Today'], ['gym', I.gym, 'Gym'], ['food', I.food, 'Food'], ['mind', I.mind, 'Mind'], ['stats', I.stats, 'Stats']]
    .map(([r, ic, l]) => `<a href="#${r}">${svg(ic)}${l}</a>`).join('');
  document.body.append(nav);
}

window.addEventListener('hashchange', render);
// re-render when the day changes or the app comes back to the foreground
let shownDay = dateKey();
document.addEventListener('visibilitychange', () => { if (!document.hidden && (dateKey() !== shownDay || current() === 'today')) { shownDay = dateKey(); render(); } });
onChange(render);

buildNav();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => N.startLocalScheduler()).catch(() => {});
