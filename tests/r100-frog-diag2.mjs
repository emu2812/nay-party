// Diagnostic 2: tick-level death log for the frog carry.
import { readFileSync } from 'fs';
let fakeNow = 1700000000000;
Date.now = () => fakeNow;
const src = ['../src/engine1.mjs', '../src/engine2.mjs']
  .map((f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^export /gm, ''))
  .join('\n');
const E = new Function(src + '\nreturn { newRoom, advance, createGame, playerAction };')();
const STEP = 1000 / 60;
const room = E.newRoom('TFROG', 'host');
room.players = [
  { seat: 1, name: 'H', type: 'human', score: 0, token: 't1' },
  { seat: 2, name: 'B', type: 'bot', difficulty: process.argv[2] || 'vua', score: 0, token: 't2' },
];
room.phase = 'playing';
E.createGame(room, 'ech-op');
const g = room.game;
function step() { fakeNow += STEP; E.advance(room); }
for (let i = 0; i < 180; i++) step(); // countdown
let prevHearts = g.hearts, prevBelly = null, t = 0;
for (let i = 0; i < 60 * 120; i++) {
  const f1 = g.frogs[1], f2 = g.frogs[2];
  if (f1 && f2 && f2.belly == null && f1.by == null && f1.x < -3.4) {
    E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: true, a: false, b: false, x: false, y: false } });
  } else {
    E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: false, a: false, b: false, x: false, y: false } });
  }
  const pre = { h: { x: f1.x, y: f1.y }, b: { x: f2.x, y: f2.y, belly: f2.belly, ground: f2.ground } }; if (f2.belly != null && f2.x > -3.6 && f2.x < -1.8) { const bp = g.botPipe && g.botPipe[2]; console.log("  near-strip t=" + (t/60).toFixed(2) + " B.x=" + f2.x.toFixed(2) + " ground=" + f2.ground + " wp=" + (g.wpIdx[2]||0) + " active=" + JSON.stringify(bp ? bp.active : null) + " pending=" + JSON.stringify(bp ? bp.pending : null)); }
  step();
  t++;
  if (g.hearts < prevHearts) {
    console.log('DEATH t=' + (t / 60).toFixed(2) + 's pre: H(' + pre.h.x.toFixed(2) + ',' + pre.h.y.toFixed(2) + ') B(' + pre.b.x.toFixed(2) + ',' + pre.b.y.toFixed(2) + ' belly=' + pre.b.belly + ' ground=' + pre.b.ground + ') wp=' + (g.wpIdx[2] || 0));
    prevHearts = g.hearts;
  }
  if (f2.belly !== prevBelly) { console.log('BELLY ' + prevBelly + ' -> ' + f2.belly + ' t=' + (t / 60).toFixed(2) + 's B.x=' + f2.x.toFixed(2)); prevBelly = f2.belly; }
  if (g.chamber > 1) { console.log('CHAMBER 2 at t=' + (t / 60).toFixed(2)); break; }
  if (room.phase === 'results') { console.log('RESULTS t=' + (t / 60).toFixed(2)); break; }
}
console.log('end hearts=' + g.hearts + ' chamber=' + g.chamber);
