# Gym

Phone-only gym tracker (routines, live sessions, rest timer, history, progress). Copied from the
gym feature of `todo-list`; the two apps share one Firebase project, so workouts logged in either show in both.

```bash
npm install
cp .env.example .env    # same Firebase web config as todo-list
npm run dev             # --host: open it from your phone on the same Wi-Fi
npm run android         # build + cap sync, then: npx cap open android
```

> The gym code is a copy. A fix made here is not in `todo-list` (and vice versa) until you port it.

## Exercise photos and muscle map

- Photos + muscle data: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense), loaded from
  jsDelivr pinned to one commit, so the WebView caches them (offline after first view; initials as fallback).
- `src/features/gym/exercises/exerciseMedia.generated.ts` is generated. To change a photo or muscles, edit
  `PHOTO` / `MANUAL` in `scripts/gen-exercise-media.mjs` and run `node scripts/gen-exercise-media.mjs`.
  A new library exercise without an entry there fails the script on purpose.
- Body map polygons: vendored from react-body-highlighter (MIT), see `components/media/bodyMapPolygons.ts`.
