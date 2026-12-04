/**
 * Daily Seed 2048 — server for the Devvit webview app.
 *
 * Endpoints:
 *   GET  /api/seed                 -> today's shared puzzle seed (UTC day)
 *   GET  /api/leaderboard          -> top 10 scores for today
 *   POST /api/score  {score}       -> record the signed-in user's score
 *   POST /internal/scheduler/daily-post  -> (cron 00:00 UTC) submit the daily post
 */
import express from 'express';
import type { Request, Response } from 'express';
import { context, redis, reddit, createServer, getServerPort } from '@devvit/web/server';

const app = express();
app.use(express.json());

const d = (now: Date = new Date()): string => now.toISOString().slice(0, 10);
const lbKey = (day: string) => `lb:${day}`;

function seedForDay(day: string): number {
  // FNV-1a over "daily-seed-2048:<day>" -> 32-bit unsigned seed.
  const str = `daily-seed-2048:${day}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

app.get('/api/seed', (_req: Request, res: Response) => {
  const day = d();
  res.json({ day, seed: seedForDay(day) });
});

app.get('/api/leaderboard', async (_req: Request, res: Response) => {
  const day = d();
  const top = await redis.zRange(lbKey(day), 0, 9, {
    by: 'rank',
    reverse: true,
  });
  res.json({
    day,
    entries: top.map((e) => ({ username: e.member, score: e.score })),
  });
});

app.post('/api/score', async (req: Request, res: Response) => {
  const score = Number(req.body?.score);
  if (!Number.isFinite(score) || score < 0 || score > 10_000_000) {
    res.status(400).json({ ok: false, error: 'invalid score' });
    return;
  }
  const username = context.username;
  if (!username) {
    res.status(401).json({ ok: false, error: 'not signed in' });
    return;
  }
  const day = d();
  await redis.zAdd(lbKey(day), { member: username, score: Math.floor(score) });
  const rank = await redis.zRank(lbKey(day), username);
  res.json({ ok: true, day, rank: rank === undefined ? null : rank + 1 });
});

app.post('/internal/scheduler/daily-post', async (_req: Request, res: Response) => {
  const day = d();
  const subredditName = context.subredditName;
  if (!subredditName) {
    res.status(500).json({ ok: false, error: 'no subreddit context' });
    return;
  }
  try {
    const post = await reddit.submitCustomPost({
      subredditName,
      title: `🎮 Daily Seed 2048 — ${day}`,
      textFallback: {
        text: `Daily Seed 2048 — ${day}. Open the post to play today's shared puzzle!`,
      },
    });
    // Clear nothing: each day gets its own lb:YYYY-MM-DD key naturally.
    res.json({ ok: true, postId: post.id });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ ok: false, error: 'not found' });
});

const server = createServer(app as never);
const port = getServerPort();
server.listen(port, () => console.log(`Daily Seed 2048 server listening on ${port}`));
