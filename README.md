# FreshSpace ✦

Ran's happy space: a little PWA for a fresh restart. It covers tasks, water, the gym log, meals, reading and short mind exercises, all built around *The Reset Plan*.

No build step and no framework, just plain HTML, CSS and JavaScript modules. It's hosted for free on GitHub Pages.

## What's inside

```
index.html            app shell
manifest.webmanifest  install info (name, icons, colours)
sw.js                 service worker: works offline + shows notifications
css/styles.css        the whole look
js/data.js            ← your plan: schedule, workouts, meals, shopping list, exercises
js/store.js           saves everything in the phone's local storage
js/notify.js          timeline, "up next", reminders, push subscription
js/app.js             the six screens + interactions
js/config.js          web-push public key (empty for now)
icons/                app icons
```

To change your plan (a meal, an exercise, a time), edit `js/data.js`. That's the only file you need to touch.

## Put it online (GitHub Pages)

1. Create an empty repo on GitHub, e.g. `freshspace`. It must be **public** for Pages on a free plan. Your personal data never goes in the repo: it stays on your phone.
2. Push this folder:
   ```bash
   git init && git add . && git commit -m "FreshSpace v1"
   git branch -M main
   git remote add origin https://github.com/<you>/freshspace.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Build and deployment**. Choose *Deploy from a branch*, then `main` / `(root)`, and save.
4. After about a minute it's live at `https://<you>.github.io/freshspace/`.

## Install on iPhone

1. Open the link in **Safari**, tap **Share → Add to Home Screen**.
2. Open FreshSpace **from the Home Screen icon**.
3. Tap the sun (top right) → **Allow notifications**.

## Updating

Change a file, bump `VERSION` in `sw.js` (e.g. `freshspace-v2`), then commit and push. Close and reopen the app on the phone to get the new version.

## Your data

Everything lives in the browser storage on your phone. You can make a backup from **Settings (sun) → Export backup**. Do it now and then, because deleting the Home Screen app deletes its data too.

## Reminders: how they work

- **Now:** reminders follow the weekday timetable from the plan, plus water every 90 min from 07:00 to 21:00. They fire on time while FreshSpace is open or was used recently.
- **Next step:** web push, so reminders arrive even when the app is closed. A small scheduled sender pushes them on the same timetable. `sw.js` is already set up to receive them, and `js/config.js` only needs the public key.

Local preview: `python3 -m http.server 8000`, then open http://localhost:8000.
