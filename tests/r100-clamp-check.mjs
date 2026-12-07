// Round 100 (P2) — per-call catch-up clamp verification.
// Loads the engine exactly as build.mjs ships it (engine1+engine2,
// exports stripped) and drives it on a fake clock:
//  1. STEADY STATE: budget 3 (the host page's healthy-driver value)
//     must be bit-identical to the unbudgeted driver — the clamp
//     never binds when frames arrive on time.
//  2. STALL: a 200 ms wall jump in front of one budgeted call runs
//     at most 6 substeps, drops the rest (resync), and the driver
//     returns to ~1 step/call afterwards — no spiral.
//  3. STARVED DRIVER: budget 30 at a 250 ms cadence (the page's
//     backup-timer regime / DO regime) keeps full catch-up — game
//     time tracks wall time.
//  4. FUSE: a bomb placed under the budgeted steady driver still
//     explodes at exactly 180 ticks (3000 ms of game time).
import { readFileSync } from 'fs';

let fakeNow = 1700000000000;
Date.now = () => fakeNow;

const src = ['../src/engine1.mjs', '../src/engine2.mjs']
  .map((f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^export /gm, ''))
  .join('\n');
const E = new Function(src + '\nreturn { newRoom, advance, createGame, playerAction };')();

const STEP = 1000 / 60;
let fails = 0;
function ok(cond, label, extra) {
  console.log((cond ? 'PASS' : 'FAIL') + ' — ' + label + (extra !== undefined ? ' (' + extra + ')' : ''));
  if (!cond) fails++;
}
function mkRoom(gameId, seats) {
  const room = E.newRoom('T' + gameId, 'host');
  room.players = seats.map((s) => ({ seat: s.seat, name: 'P' + s.seat, type: s.type || 'human', difficulty: s.diff || 'vua', score: 0, token: 't' + s.seat }));
  room.phase = 'playing';
  E.createGame(room, gameId);
  return room;
}
function drive(room, budget, ms, cadence) {
  // advance the fake clock in `cadence` chunks, one advance() per chunk
  let left = ms;
  while (left > 0) {
    const c = Math.min(cadence, left);
    fakeNow += c;
    E.advance(room, budget);
    left -= c;
  }
}

// ---------- 1. steady-state equivalence (day-ra, solo human holds right) ----------
function dayRaRun(budget) {
  fakeNow = 1700000000000;
  const room = mkRoom('da-bong', [{ seat: 1 }]);
  drive(room, budget, 3000, STEP); // countdown
  const g = room.game;
  if (g.phase !== 'soccer' && g.phase !== 'goal') throw new Error('soccer not live: ' + g.phase);
  E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: true, a: false, b: false, x: false, y: false } });
  drive(room, budget, 2000, STEP);
  const b = room.game.blobs[1];
  return { x: b.x, y: b.y, ticks: room.game.tickCount };
}
const a = dayRaRun(undefined);
const b6 = dayRaRun(3);
ok(a.x === b6.x && a.y === b6.y && a.ticks === b6.ticks, 'steady state: budget 3 bit-identical to unbudgeted', 'x=' + a.x + ' ticks=' + a.ticks);

// ---------- 2. stall behaviour under budget 3 ----------
{
  fakeNow = 1700000000000;
  const room = mkRoom('da-bong', [{ seat: 1 }]);
  drive(room, 6, 3000, STEP);
  drive(room, 6, 1000, STEP);
  const g = room.game;
  const ticksBefore = g.tickCount;
  fakeNow += 200; // the stall: 200 ms pass with no advance call
  E.advance(room, 3);
  const stallSteps = g.tickCount - ticksBefore;
  ok(stallSteps <= 3, 'stall call runs at most the budget in substeps', 'ran ' + stallSteps);
  const lagMs = fakeNow - g.nextTickAt;
  ok(lagMs <= STEP + 0.01, 'backlog dropped (resync): nextTickAt is not left behind', 'nextTickAt is ' + lagMs.toFixed(1) + ' ms behind the clock (<= one step)');
  const t2 = g.tickCount;
  drive(room, 6, 600, STEP);
  const after = g.tickCount - t2;
  ok(after >= 34 && after <= 38, 'no spiral after the stall: ~1 step per call resumes', '600 ms -> ' + after + ' ticks');
}

// ---------- 3. starved driver keeps full catch-up ----------
{
  fakeNow = 1700000000000;
  const room = mkRoom('da-bong', [{ seat: 1 }]);
  drive(room, 30, 3000, 250); // countdown on the slow cadence
  E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: true, a: false, b: false, x: false, y: false } });
  drive(room, 30, 2000, 250);
  const g = room.game;
  ok(Math.abs(g.tickCount - a.ticks) <= 1, 'starved driver (250 ms cadence, budget 30): same game time as the frame driver', 'ticks=' + g.tickCount + ' vs ' + a.ticks);
  ok(Math.abs(g.blobs[1].x - a.x) < 0.35, 'starved driver: same position within one step', 'dx diff=' + Math.abs(g.blobs[1].x - a.x).toFixed(3));
}

// ---------- 4. bomb fuse under the budgeted steady driver ----------
{
  fakeNow = 1700000000000;
  const room = mkRoom('dat-bom', [{ seat: 1 }, { seat: 2, type: 'bot', diff: 'de' }]);
  drive(room, 6, 3000, STEP); // countdown
  const g = room.game;
  // place a bomb with the A edge, then walk away and count ticks to the blast
  E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: false, a: true, b: false, x: false, y: false } });
  E.advance(room, 3);
  E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: true, l: false, r: false, a: false, b: false, x: false, y: false } });
  const placedTick = g.tickCount;
  let explodedAt = -1;
  for (let i = 0; i < 400 && explodedAt < 0; i++) {
    fakeNow += STEP;
    E.advance(room, 3);
    if ((g.blasts && g.blasts.length) || (g.bombs && g.bombs.length === 0 && i > 2)) explodedAt = g.tickCount;
    if (!g.bombs || !g.bombs.length) { if (i > 2) explodedAt = g.tickCount; }
  }
  ok(explodedAt > 0 && Math.abs((explodedAt - placedTick) - 180) <= 1, 'bomb fuse under budget 3: explodes at 180 ticks (3000 ms game time)', 'delta=' + (explodedAt - placedTick));
}

console.log(fails ? ('R100-CLAMP: ' + fails + ' FAILURES') : 'R100-CLAMP: ALL PASSED');
process.exit(fails ? 1 : 0);
