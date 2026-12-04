# Daily Seed 2048 (Devvit)

A Reddit Devvit app: a daily 2048 puzzle where every player gets the **same seeded board** each UTC day, plus a daily leaderboard stored in Redis.

## How it works
- `dist/index.html` + `dist/main.js` — webview client (keyboard/WASD + swipe controls).
- `dist/server/index.cjs` — Devvit server (Express-compatible) exposing:
  - `GET /api/seed` — deterministic seed for today (FNV-1a of the UTC date)
  - `GET /api/leaderboard` — top 10 (Redis sorted set `lb:YYYY-MM-DD`)
  - `POST /api/score` — saves the signed-in Redditor's score + rank
  - `POST /internal/scheduler/daily-post` — cron task (`0 0 * * *`) that submits a fresh daily custom post to the subreddit
- `devvit.json` — permissions (redis, reddit) and scheduler task wiring.

## Build
```
npm install
npx tsc -p tsconfig.json --noEmit && npx tsc -p tsconfig.client.json --noEmit
npx esbuild src/client/main.ts --bundle --format=iife --outfile=dist/main.js
npx esbuild src/server/index.ts --bundle --platform=node --format=cjs --outfile=dist/server/index.cjs
```

## Deploy
```
npx devvit login        # via reddit.com
npx devvit upload
```
Target hackathon: Reddit's Game of the Day (devpost.com/redditgameofday2026).
