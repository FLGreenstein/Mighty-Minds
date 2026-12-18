# Mighty Minds (NB2702)

A calm daily workout for the mind: about 10 minutes of puzzles a day for older adults, designed to be comfortable
for people living with a brain injury. Sister product to Mighty Mathletes.

This is a consumer wellness product. It never claims to treat, improve, slow or measure any medical condition.
Levels are shown as game levels ("Level 14"), never as scores, percentiles or brain measures.

## Run it

```
npm install
npm run dev      # local preview
npm test         # scheduler, levels and word-puzzle tests
npm run build    # production build into dist/
```

## Deploy (Netlify)

New site from this GitHub repo. `netlify.toml` already sets the build command (`npm run build`) and the publish
folder (`dist`). Every push to `main` updates the site.

## How it works

- **Daily workout** (`src/engine/schedule.js`): warm-up (something familiar), 3 main activities from different
  areas, and a relax cool-down. Seeded by profile and date, so the day's plan never changes. No activity repeats
  within 3 days; after the first week, at most one new activity a week; "not for me" activities are never picked.
  A "lighter day" keeps 3 activities, plays them 2 levels easier, and doesn't change levels.
- **Levels** (`src/engine/levels.js`): 10 skill tracks (`src/config/tracks.js`), each 1–20. New players climb fast
  (+3 per success) until they miss twice; then two successes = +1, a miss = −1. A rough day lowers a track by at
  most 1. People only see the highest level they've reached.
- **Activity bank** (`src/config/activities.js`): all 35 planned activities; those marked `built: true` are offered.
- **Games** (`src/games/`): Card Match (2×2 up to 12×12), Word Builder, Find the Target, Sliding Tiles, Jigsaw.
  Each gets `level`, calls `onRound('up' | 'hold' | 'down')` after each board, and `onFinish()` at the end.
- **Saving** (`src/data/api.js`): browser storage only for now. A Supabase adapter can replace `store` later.

## Adding a game

1. Build it in `src/games/` (see `CardMatch.jsx` for the round pattern) and export `howTo`.
2. Register it in `src/games/index.js`.
3. Set `built: true` and a `blurb` on its entry in `src/config/activities.js`.

`npm run words` rebuilds the word list; `npm run icons` rebuilds the app icons from `public/logo.svg`.
