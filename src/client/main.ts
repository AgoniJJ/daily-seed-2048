import { context } from '@devvit/web/client';

// ---------- tiny helpers ----------
const $ = (id: string): HTMLElement => document.getElementById(id)!;

type Entry = { username: string; score: number };

let seed = 0;
let day = '';
let board: number[][] = [];
let score = 0;
let best = 0;
let submitted = false;

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emptyBoard(): number[][] {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function emptyCells(b: number[][]): [number, number][] {
  const cells: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (b[r][c] === 0) cells.push([r, c]);
  return cells;
}

function spawn(b: number[][], rng: () => number): void {
  const cells = emptyCells(b);
  if (!cells.length) return;
  const [r, c] = cells[Math.floor(rng() * cells.length)];
  b[r][c] = rng() < 0.9 ? 2 : 4;
}

function slideRow(row: number[]): { row: number[]; gained: number } {
  const vals = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < vals.length; i++) {
    if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
      out.push(vals[i] * 2);
      gained += vals[i] * 2;
      i++;
    } else out.push(vals[i]);
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

function rotate(b: number[][]): number[][] {
  const n = b.length;
  const r: number[][] = emptyBoard();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) r[j][n - 1 - i] = b[i][j];
  return r;
}

// rot = 90° clockwise. To slide "left" semantics (rows merge toward index 0):
//   left -> 0 rotations, up -> 3 (CCW), right -> 2, down -> 1.
const ROT_FOR_DIR: Record<0 | 1 | 2 | 3, number> = { 0: 3, 1: 2, 2: 1, 3: 0 };

function move(b: number[][], dir: 0 | 1 | 2 | 3): { board: number[][]; gained: number; moved: boolean } {
  const rot = ROT_FOR_DIR[dir];
  let cur = b.map((r) => [...r]);
  for (let i = 0; i < rot; i++) cur = rotate(cur);
  let gained = 0;
  const next = cur.map((row) => {
    const s = slideRow(row);
    gained += s.gained;
    return s.row;
  });
  let out = next;
  for (let i = 0; i < (4 - rot) % 4; i++) out = rotate(out);
  const moved = JSON.stringify(out) !== JSON.stringify(b);
  return { board: out, gained, moved };
}

function canMove(b: number[][]): boolean {
  return ([0, 1, 2, 3] as const).some((dir) => move(b, dir).moved);
}

// ---------- rendering ----------
const TILE_COLORS: Record<number, string> = {
  2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b',
  128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e',
};

function render(): void {
  const grid = $('grid');
  grid.innerHTML = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = board[r][c];
      const t = document.createElement('div');
      t.className = 'tile' + (v ? ' filled' : '');
      if (v) {
        t.textContent = String(v);
        t.style.background = TILE_COLORS[v] ?? '#3c3a32';
        t.style.color = v <= 4 ? '#776e65' : '#f9f6f2';
      }
      grid.appendChild(t);
    }
  }
  $('score').textContent = String(score);
  $('best').textContent = String(best);
  $('day').textContent = day;
}

function gameOver(): void {
  if (canMove(board)) return;
  $('status').textContent = 'No moves left! Score saved.';
  if (!submitted) void submitScore();
}

async function submitScore(): Promise<void> {
  submitted = true;
  try {
    const res = await fetch('/api/score', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ score }),
    });
    const data = (await res.json()) as { ok: boolean; rank?: number | null; error?: string };
    if (data.ok && typeof data.rank === 'number') {
      $('status').textContent = `Score ${score} saved — rank #${data.rank} today!`;
    } else if (data.ok) {
      $('status').textContent = `Score ${score} saved!`;
    } else {
      $('status').textContent = data.error === 'not signed in' ? 'Sign in to Reddit to save your score.' : 'Could not save score.';
    }
  } catch {
    $('status').textContent = 'Could not save score (network).';
  }
  void refreshLeaderboard();
}

async function refreshLeaderboard(): Promise<void> {
  try {
    const res = await fetch('/api/leaderboard');
    const data = (await res.json()) as { day: string; entries: Entry[] };
    const list = $('leaderboard');
    list.innerHTML = '';
    if (!data.entries.length) {
      list.innerHTML = '<li>No scores yet — be first!</li>';
      return;
    }
    for (const [i, e] of data.entries.entries()) {
      const li = document.createElement('li');
      li.textContent = `${i + 1}. ${e.username} — ${e.score}`;
      if (e.username === context.username) li.className = 'me';
      list.appendChild(li);
    }
  } catch {
    $('leaderboard').innerHTML = '<li>Leaderboard unavailable.</li>';
  }
}

// ---------- input ----------
function onMove(dir: 0 | 1 | 2 | 3): void {
  const result = move(board, dir);
  if (!result.moved) return;
  board = result.board;
  score += result.gained;
  if (score > best) best = score;
  spawn(board, mulberry32(seed + score * 7919 + board.flat().reduce((a, b) => a + b, 0)));
  render();
  if (score >= 2048 && board.flat().includes(2048) && !submitted) {
    $('status').textContent = '2048 reached! 🎉';
    void submitScore();
  }
  gameOver();
}

window.addEventListener('keydown', (ev: KeyboardEvent) => {
  const map: Record<string, 0 | 1 | 2 | 3> = {
    ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3,
    w: 0, d: 1, s: 2, a: 3,
  };
  const dir = map[ev.key] ?? map[ev.key.toLowerCase()];
  if (dir !== undefined) {
    ev.preventDefault();
    onMove(dir);
  }
});

let touchStart: [number, number] | null = null;
document.addEventListener('touchstart', (ev: TouchEvent) => {
  const t = ev.touches[0];
  touchStart = [t.clientX, t.clientY];
});
document.addEventListener('touchend', (ev: TouchEvent) => {
  if (!touchStart) return;
  const t = ev.changedTouches[0];
  const dx = t.clientX - touchStart[0];
  const dy = t.clientY - touchStart[1];
  touchStart = null;
  if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
  const dir: 0 | 1 | 2 | 3 =
    Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
  onMove(dir);
});

$('new-game').addEventListener('click', () => void init(false));

// ---------- init ----------
async function init(reload = true): Promise<void> {
  board = emptyBoard();
  score = 0;
  submitted = false;
  $('status').textContent = reload ? 'New game — same daily seed!' : '';
  try {
    const res = await fetch('/api/seed');
    const data = (await res.json()) as { day: string; seed: number };
    day = data.day;
    seed = data.seed;
  } catch {
    day = new Date().toISOString().slice(0, 10);
    seed = 12345;
  }
  const rng = mulberry32(seed);
  spawn(board, rng);
  spawn(board, rng);
  render();
  void refreshLeaderboard();
}

void init();
