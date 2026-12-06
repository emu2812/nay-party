// Co Chieu Tuong rules verification: setup, quan never captures, the
// tuong needs its own dem to capture and can never take the enemy
// tuong, moving into check is illegal, checkmate and stalemate both
// lose for the side to move, and the 200-ply no-capture draw.
// Points: id = row*5+col; side 0 (seat1) holds rows 3-4, side 1 rows 0-1.
import { readFileSync } from 'fs';
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, ctLegalMoves, ctInCheck, ctStartPts };')({ now: () => fakeNow });
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };
function mkRoom() {
  const room = E.newRoom('555666', 'hosttok');
  room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', color: 0, score: 0 });
  room.players.push({ seat: 2, name: 'B', type: 'human', token: 't2', color: 1, score: 0 });
  return room;
}
let room;
function step(ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function start() {
  room = mkRoom();
  E.hostDispatch(room, { action: 'startGame', game: 'chieu-tuong' });
  step(3100);
}
const view = () => E.buildView(room, { role: 'host' }).game;
const moveAs = (seat, from, to) => E.playerAction(room, room.players.find((p) => p.seat === seat), { action: 'ctMove', from, to });
const setPts = (spec) => {
  const pts = new Array(25).fill(0);
  for (const k of Object.keys(spec)) pts[+k] = spec[k];
  room.game.ct.pts = pts;
};
const board = (spec) => { const pts = new Array(25).fill(0); for (const k of Object.keys(spec)) pts[+k] = spec[k]; return pts; };

// --- setup ---
start();
let g = view();
ok(g.phase === 'ctu' && g.turn === 1, 'ctu starts, bottom side (seat1) moves first');
ok(g.pts.filter((x) => x === 1 || x === 2).length === 10, 'side 0 has 10 pieces');
ok(g.pts.filter((x) => x === 3 || x === 4).length === 10, 'side 1 has 10 pieces');
ok(g.pts[22] === 2 && g.pts[2] === 4, 'generals centred on the back rows');
ok(g.pts.slice(10, 15).every((x) => x === 0), 'middle row empty');
ok(g.check === false, 'nobody is in check at start');
ok(E.ctLegalMoves(g.pts, 0).length === 13, 'side 0 has 13 opening moves');
ok(moveAs(2, 5, 10) != null, 'wrong turn rejected');

// --- quan can never capture (steps only onto empty points) ---
let pts = board({ 12: 1, 11: 3, 22: 2, 2: 4 });
ok(!E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 11), 'quan has no capture onto an enemy piece');
ok(E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 13), 'quan still steps to empty points');

// --- tuong capture: needs an OWN dem, lands on an enemy QUAN ---
pts = board({ 12: 2, 11: 1, 10: 3, 2: 4 });
ok(E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 10 && m.cap === 10), 'tuong jumps its own dem and captures the quan');
pts = board({ 12: 2, 10: 3, 2: 4 });
ok(!E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 10), 'no dem, no capture');
pts = board({ 12: 2, 11: 3, 10: 3, 2: 4 });
ok(!E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 10), 'an enemy piece cannot serve as the dem');
pts = board({ 12: 2, 11: 1, 10: 4 });
ok(!E.ctLegalMoves(pts, 0).some((m) => m.from === 12 && m.to === 10), 'the enemy TUONG can never be captured');

// --- moving into check is illegal ---
pts = board({ 13: 2, 20: 1, 2: 4, 7: 3 });
ok(E.ctInCheck(pts, 0) === false, 'general not in check before the move');
const after = pts.slice(); after[12] = after[13]; after[13] = 0;
ok(E.ctInCheck(after, 0) === true, 'stepping to 12 walks into the [tuong][dem][tuong] line');
ok(!E.ctLegalMoves(pts, 0).some((m) => m.from === 13 && m.to === 12), 'the move into check is not legal');
ok(E.ctLegalMoves(pts, 0).some((m) => m.from === 13 && m.to === 18), 'other general moves stay legal');
start();
setPts({ 13: 2, 20: 1, 2: 4, 7: 3 });
room.game.ct.turn = 1;
ok(moveAs(1, 13, 12) != null, 'server rejects a move that leaves the general in check');
ok(moveAs(1, 13, 18) === null, 'server accepts the safe general move');

// --- checkmate: in check with no legal move loses ---
pts = board({ 0: 2, 1: 3, 2: 4, 5: 3, 6: 3 });
ok(E.ctInCheck(pts, 0) === true, 'cornered general is in check');
ok(E.ctLegalMoves(pts, 0).length === 0, 'cornered general has no legal move');
start();
setPts({ 0: 2, 1: 3, 2: 4, 5: 3, 12: 3 });
room.game.ct.turn = 2;
ok(moveAs(2, 12, 6) === null, 'side 1 closes the last escape square');
g = view();
ok(g.phase === 'ctuEnd' && g.result && g.result.winner === 2 && g.result.reason === 'chiếu bí', 'checkmate: side to move loses');
ok(room.game.points[2] === 300 && room.game.points[1] === 200, 'points 300/200 like chess');

// --- stalemate: no check but no legal move also loses ---
pts = board({ 0: 2, 1: 3, 5: 3, 6: 3, 24: 4 });
ok(E.ctInCheck(pts, 0) === false, 'stalemated general is NOT in check');
ok(E.ctLegalMoves(pts, 0).length === 0, 'stalemated general has no legal move');
start();
setPts({ 0: 2, 1: 3, 5: 3, 6: 3, 24: 4, 20: 3 });
room.game.ct.turn = 2;
ok(moveAs(2, 20, 21) === null, 'side 1 makes a waiting move');
g = view();
ok(g.phase === 'ctuEnd' && g.result && g.result.winner === 2 && g.result.reason === 'đối thủ hết nước đi', 'stalemate: side to move loses');

// --- 200 plies without a capture is a draw ---
start();
room.game.ct.sinceCap = 199;
const m0 = E.ctLegalMoves(room.game.ct.pts, 0)[0];
ok(moveAs(1, m0.from, m0.to) === null, 'a quiet move at 199 plies without capture');
g = view();
ok(g.phase === 'ctuEnd' && g.result && g.result.winner === null, '200 plies without a capture draws');
ok(room.game.points[1] === 200 && room.game.points[2] === 200, 'draw points 200/200');

console.log('ctu-check: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
