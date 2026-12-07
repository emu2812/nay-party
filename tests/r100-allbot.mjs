import { readFileSync } from 'fs';
let fakeNow = 1700000000000;
Date.now = () => fakeNow;
const src = ['../src/engine1.mjs', '../src/engine2.mjs']
  .map((f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^export /gm, ''))
  .join('\n');
const E = new Function(src + '\nreturn { newRoom, advance, createGame };')();
const STEP = 1000 / 60;
for (const gid of ['co-vua', 'tien-len', 'ma-soi', 'ca-ngua']) {
  const room = E.newRoom('TAB', 'host');
  const n = gid === 'ma-soi' ? 6 : gid === 'co-vua' ? 2 : 4;
  room.players = [];
  for (let s = 1; s <= n; s++) room.players.push({ seat: s, name: 'B' + s, type: 'bot', difficulty: 'vua', score: 0, token: 't' + s });
  room.phase = 'playing';
  try { E.createGame(room, gid); } catch (e) { console.log(gid, 'CREATE-ERR', e.message); continue; }
  let t = 0;
  while (room.phase !== 'results' && t < 3600 * 60) { fakeNow += STEP; E.advance(room); t++; }
  console.log(gid, room.phase, 't=' + (t / 60).toFixed(0) + 's', room.players.map((p) => p.score).join('/'));
}
