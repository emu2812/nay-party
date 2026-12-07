// Round 100 SKILL acceptance battery (user override 2026-12-07
// 23:18): bot-vs-bot matches across the real-time games at every
// SKILL tier must TERMINATE with sane scores. Setup per match:
// 1 idle human (never sends a pad) + 4 bots of the tier, engine
// level, fake clock. A match that hits its fake-time cap without
// reaching results is a FAIL (recorded as a GAP candidate with
// evidence) — a non-terminating configuration must not ship.
import { readFileSync } from 'fs';
let fakeNow = 1700000000000;
Date.now = () => fakeNow;
const src = ['../src/engine1.mjs', '../src/engine2.mjs']
  .map((f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^export /gm, ''))
  .join('\n');
const E = new Function(src + '\nreturn { newRoom, advance, createGame };')();
const STEP = 1000 / 60;
const GAMES = ['day-ra', 'cuop-sao', 'ne-dan', 'giu-vuong-mien', 'xe-tank', 'dat-bom',
  'nguoi-que', 'da-bong', 'dua-may-bay', 'can-goc', 'thu-thanh', 'chung-mot-than',
  'day-hop', 'cheo-thuyen', 'den-lua-nuoc', 'ech-op'];
const CAPS = { 'ech-op': 1500, 'cheo-thuyen': 900, 'den-lua-nuoc': 900, 'da-bong': 900, 'day-ra': 900, 'nguoi-que': 900 };
const tiers = process.argv[2] ? [process.argv[2]] : ['de', 'vua', 'kho'];
const only = process.argv[3] ? process.argv[3].split(',') : GAMES;
let fails = 0;
for (const tier of tiers) {
  for (const gid of only) {
    const room = E.newRoom('TSKILL', 'host');
    room.players = [{ seat: 1, name: 'H', type: 'human', score: 0, token: 't1' }];
    for (let s = 2; s <= 5; s++) room.players.push({ seat: s, name: 'B' + s, type: 'bot', difficulty: tier, score: 0, token: 't' + s });
    room.phase = 'playing';
    E.createGame(room, gid);
    const cap = (CAPS[gid] || 600) * 60; // ticks
    let t = 0;
    while (room.phase !== 'results' && t < cap) { fakeNow += STEP; E.advance(room); t++; }
    const scores = room.players.map((p) => p.name + ':' + (p.score || 0)).join(' ');
    const ok = room.phase === 'results';
    if (!ok) fails++;
    console.log((ok ? 'TERM ' : 'FAIL ') + gid.padEnd(16) + ' ' + tier.padEnd(4) +
      ' t=' + (t / 60).toFixed(0) + 's' + (ok ? '' : ' CAP-HIT phase=' + room.phase + ' gphase=' + (room.game && room.game.phase)) + ' ' + scores);
  }
}
console.log(fails === 0 ? 'SKILL BATTERY: ALL TERMINATED' : 'SKILL BATTERY: ' + fails + ' NON-TERMINATING');
