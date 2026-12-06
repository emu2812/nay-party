// Co Caro rules verification: win lines (incl. overline), draw on a
// full patterned board, move validation, and bot win/block behaviour.
import { readFileSync } from 'fs';
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, caroWinLine };')({ now: () => fakeNow });
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };
function mkRoom(p2type) {
  const room = E.newRoom('222333', 'hosttok');
  room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', color: 0, score: 0 });
  room.players.push({ seat: 2, name: 'B', type: p2type, token: p2type === 'bot' ? undefined : 't2', color: 1, score: 0, difficulty: 'vua' });
  return room;
}
let room;
function step(ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function start(p2type) {
  room = mkRoom(p2type || 'human');
  E.hostDispatch(room, { action: 'startGame', game: 'co-caro' });
  step(3100);
}
function moveAs(seat, cell) {
  const pl = room.players.find((p) => p.seat === seat);
  return E.playerAction(room, pl, { action: 'caroMove', cell });
}
const view = () => E.buildView(room, { role: 'host' }).game;

// --- setup + validation ---
start();
let g = view();
ok(g.phase === 'caro' && g.turn === 1, 'caro starts, seat1 (X) to move');
ok(g.marks[1] === 1 && g.marks[2] === 2, 'marks: seat1 = X(1), seat2 = O(2)');
ok(g.board.every((c) => c === 0), 'board empty at start');
ok(moveAs(2, 100) != null, 'wrong turn rejected');
ok(moveAs(1, 225) != null, 'out-of-board cell rejected');
ok(moveAs(1, 112) === null, 'X plays centre');
ok(moveAs(2, 112) != null, 'occupied cell rejected');
ok(moveAs(1, 0) != null, 'same player twice rejected');

// --- horizontal win ---
start();
[108, 109, 110, 111].forEach((c, i) => { ok(moveAs(1, c) === null, 'X builds row ' + i); ok(moveAs(2, i) === null, 'O filler ' + i); });
ok(moveAs(1, 112) === null, 'X completes five');
g = view();
ok(g.phase === 'caroEnd' && g.result && g.result.winner === 1, 'horizontal five wins for X');
ok(Array.isArray(g.winLine) && g.winLine.length === 5, 'winLine has the 5 cells');
ok(room.game.points[1] === 300 && room.game.points[2] === 200, 'points 300/200 like chess');

// --- vertical win ---
start();
[5, 20, 35, 50].forEach((c, i) => { moveAs(1, c); moveAs(2, 100 + i); });
moveAs(1, 65);
g = view();
ok(g.phase === 'caroEnd' && g.result.winner === 1, 'vertical five wins');

// --- diagonal win ---
start();
[0, 16, 32, 48].forEach((c, i) => { moveAs(1, c); moveAs(2, 200 + i); });
moveAs(1, 64);
g = view();
ok(g.phase === 'caroEnd' && g.result.winner === 1, 'diagonal five wins');

// --- overline (6) wins, winLine covers all 6 ---
start();
[108, 109, 110, 111, 113].forEach((c, i) => { moveAs(1, c); moveAs(2, [0, 1, 2, 15, 16][i]); });
ok(view().phase === 'caro', 'gap at 112: no win yet with 4+1');
moveAs(1, 112);
g = view();
ok(g.phase === 'caroEnd' && g.result.winner === 1, 'overline of 6 wins');
ok(g.winLine && g.winLine.length === 6, 'winLine covers all 6 cells');
ok(E.caroWinLine(new Array(225).fill(0), 60, 1) === null, 'caroWinLine null on empty board');

// --- draw: fill the whole board with a no-five pattern ---
start();
const pat = (i) => { const c = i % 15, r = (i / 15) | 0; return ((c + 2 * r) % 4 < 2) ? 1 : 2; };
const xs = [], os = [];
for (let i = 0; i < 225; i++) (pat(i) === 1 ? xs : os).push(i);
ok(xs.length === 113 && os.length === 112, 'pattern splits 113/112');
const full = new Array(225).fill(0);
xs.forEach((i) => { full[i] = 1; });
os.forEach((i) => { full[i] = 2; });
ok(E.caroWinLine(full, xs[0], 1) === null && E.caroWinLine(full, os[0], 2) === null, 'pattern itself has no five in a row');
let drawErr = null;
for (let i = 0; i < 112; i++) {
  if (moveAs(1, xs[i]) !== null) { drawErr = 'X move ' + i; break; }
  if (moveAs(2, os[i]) !== null) { drawErr = 'O move ' + i; break; }
}
ok(drawErr === null, 'all draw moves accepted (' + drawErr + ')');
ok(moveAs(1, xs[112]) === null, 'last cell fills the board');
g = view();
ok(g.phase === 'caroEnd' && g.result && g.result.winner === null, 'full board without five is a draw');
ok(room.game.points[1] === 200 && room.game.points[2] === 200, 'draw points 200/200');

// --- bot takes an immediate win ---
start('bot');
g = view();
[50, 51, 52, 53].forEach((c) => { room.game.cr.board[c] = 2; });
room.game.cr.turn = 2; room.game.cr.moves = 4; room.game.cr.actAt = fakeNow; room.game.endsAt = fakeNow + 120000;
step(500);
g = view();
ok(g.phase === 'caroEnd' && g.result && g.result.winner === 2, 'bot takes the winning fifth stone');

// --- bot blocks an open four ---
start('bot');
[50, 51, 52, 53].forEach((c) => { room.game.cr.board[c] = 1; });
room.game.cr.turn = 2; room.game.cr.moves = 4; room.game.cr.actAt = fakeNow; room.game.endsAt = fakeNow + 120000;
step(500);
g = view();
ok(g.phase === 'caro' && (g.board[49] === 2 || g.board[54] === 2), 'bot blocks the open four at an end');

console.log('caro-check: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
