// Co Hum rules verification: setup counts, linh step legality, tiger
// jump captures (and their failure modes), the trap win, and the
// 8-capture tiger win. Graph: ids 0-24 grid intersections, 25-40
// square centres, 41-44 the pen diamond (41 centre, 22 its top).
import { readFileSync } from 'fs';
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, humLegalMoves, humStartPts };')({ now: () => fakeNow });
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };
function mkRoom() {
  const room = E.newRoom('444555', 'hosttok');
  room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', color: 0, score: 0 });
  room.players.push({ seat: 2, name: 'B', type: 'human', token: 't2', color: 1, score: 0 });
  return room;
}
let room;
function step(ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function start() {
  room = mkRoom();
  E.hostDispatch(room, { action: 'startGame', game: 'co-hum' });
  step(3100);
}
const view = () => E.buildView(room, { role: 'host' }).game;
const moveAs = (seat, from, to) => E.playerAction(room, room.players.find((p) => p.seat === seat), { action: 'humMove', from, to });
const setPts = (spec) => {
  const pts = new Array(45).fill(0);
  for (const k of Object.keys(spec)) pts[+k] = spec[k];
  room.game.hm.pts = pts;
};

// --- setup ---
start();
let g = view();
ok(g.phase === 'hum' && g.turn === 1, 'hum starts, linh (seat1) moves first');
ok(g.pts.filter((x) => x === 1).length === 16, '16 linh on the square centres');
ok(g.pts.filter((x) => x === 2).length === 1 && g.pts[41] === 2, 'the tiger starts on the pen centre');
ok(g.linhSeat === 1 && g.humSeat === 2, 'seat1 = linh, seat2 = hum');
ok(g.graph && g.graph.pos.length === 45 && g.graph.edges.length === 136, 'graph ships 45 points / 136 edges');
ok(E.humLegalMoves(g.pts, 'linh').length === 64, 'linh has 64 opening moves');
ok(moveAs(2, 41, 42) != null, 'tiger cannot move first');
ok(moveAs(1, 41, 42) != null, 'linh cannot move the tiger');
ok(moveAs(1, 25, 26) != null, 'linh cannot step onto an occupied point');
ok(moveAs(1, 25, 0) === null, 'linh steps centre -> empty corner');
ok(moveAs(2, 41, 22) === null, 'tiger steps out of the pen along the diagonal edge');

// --- jump capture: over an adjacent linh to the empty point beyond ---
start();
setPts({ 22: 2, 41: 1, 25: 1 });
room.game.hm.turn = 2;
ok(moveAs(2, 22, 44) === null, 'tiger jumps 22 -> 44 over the linh on 41');
g = view();
ok(g.pts[41] === 0 && g.pts[44] === 2 && g.pts[22] === 0, 'jumped linh removed, tiger lands beyond');
ok(g.cap === 1, 'capture count is 1');

// --- jump failure modes ---
start();
setPts({ 22: 2, 41: 1, 44: 1, 25: 1 });
room.game.hm.turn = 2;
ok(moveAs(2, 22, 44) != null, 'no jump when the landing point is occupied');
setPts({ 22: 2, 25: 1 });
ok(moveAs(2, 22, 44) != null, 'no jump over an empty point');
ok(!E.humLegalMoves(room.game.hm.pts, 'hum').some((m) => m.cap != null), 'no capture moves exist without an adjacent linh');

// --- trap win: tiger fully surrounded, jumps all blocked ---
start();
setPts({ 44: 2, 41: 1, 42: 1, 43: 1, 20: 1, 24: 1, 22: 1, 25: 1 });
room.game.hm.turn = 1;
ok(moveAs(1, 25, 0) === null, 'linh makes a waiting move');
g = view();
ok(g.phase === 'humEnd' && g.result && g.result.winner === 1, 'surrounded tiger loses: linh win');
ok(room.game.points[1] === 300 && room.game.points[2] === 200, 'points 300/200 like chess');

// --- tiger wins at 8 captures ---
start();
setPts({ 22: 2, 41: 1, 25: 1 });
room.game.hm.turn = 2;
room.game.hm.cap = 7;
ok(moveAs(2, 22, 44) === null, 'the eighth capture');
g = view();
ok(g.phase === 'humEnd' && g.result && g.result.winner === 2, 'tiger wins at 8 captures');
ok(room.game.points[2] === 300 && room.game.points[1] === 200, 'points 300/200 like chess');

console.log('hum-check: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
