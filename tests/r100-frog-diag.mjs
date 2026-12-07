// Diagnostic: frog co-op carry under the SKILL pipeline.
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
function drive(ms) { let l = ms; while (l > 0) { const c = Math.min(STEP, l); fakeNow += c; E.advance(room); l -= c; } }
drive(3000);
const g = room.game;
console.log('phase', g.phase, 'chamber', g.chamber, 'hearts', g.hearts);
// human walks right to the meet point like the test driver (x >= -3.4 then idle)
let lastLog = 0;
for (let s = 0; s < 90; s++) {
  const f1 = g.frogs[1], f2 = g.frogs[2];
  if (f1 && f2 && f2.state !== 'carry' && f1.state !== 'in' && f1.x < -3.4) {
    E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: true, a: false, b: false, x: false, y: false } });
  } else {
    E.playerAction(room, room.players[0], { action: 'pad', pad: { u: false, d: false, l: false, r: false, a: false, b: false, x: false, y: false } });
  }
  const hBefore = g.hearts; drive(1000); if (g.hearts < hBefore) console.log("  DEATH in this second: H(" + (g.frogs[1] ? g.frogs[1].x.toFixed(1) + "," + g.frogs[1].y.toFixed(1) : "?") + ") B(" + (g.frogs[2] ? g.frogs[2].x.toFixed(1) + "," + g.frogs[2].y.toFixed(1) + " belly=" + g.frogs[2].belly : "?") + ")");
  if (s % 5 === 0 || (f2 && f2.x > 2.6) || g.chamber > 1) {
    console.log('t=' + (s + 1) + 's hearts=' + g.hearts + ' ch=' + g.chamber,
      'H(' + (f1 ? f1.x.toFixed(1) + ',' + f1.y.toFixed(1) + ' st=' + f1.state + ' by=' + f1.by : '?') + ')',
      'B(' + (f2 ? f2.x.toFixed(1) + ',' + f2.y.toFixed(1) + ' st=' + f2.state + ' belly=' + f2.belly + ' wp=' + (g.wpIdx[2] || 0) : '?') + ')');
  }
  if (g.chamber > 1 || (f2 && f2.x > 2.6)) { console.log('CROSSED'); break; }
  if (room.phase === 'results') { console.log('RESULTS'); break; }
}
