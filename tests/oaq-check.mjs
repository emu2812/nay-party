// O An Quan rules verification: hand-computed sow / relay / capture /
// chain-capture traces against oaqRun, plus room-flow tests for
// re-seed, both-quan game end with exact totals, and validation.
// Ring: 0 = left quan, 1-5 = seat2 squares, 6 = right quan,
// 7-11 = seat1 squares; +1 runs clockwise on screen.
import { readFileSync } from 'fs';
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, oaqRun, oaqLegalMoves, oaqStartState };')({ now: () => fakeNow });
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };
const cellsOf = (spec) => {
  const cells = [];
  for (let i = 0; i < 12; i++) cells.push({ dan: 0, quan: (i === 0 || i === 6) ? 1 : 0 });
  for (const k of Object.keys(spec)) cells[+k] = spec[k];
  return cells;
};
const dan = (cells) => cells.map((c) => c.dan).join(',');

// --- simple sow, no capture: last dan followed by two empties ---
let cells = cellsOf({ 7: { dan: 2, quan: 0 } });
let cap = E.oaqRun(cells, 7, 1);
ok(cap.dan === 0 && cap.quan === 0, 'simple sow captures nothing');
ok(dan(cells) === '0,0,0,0,0,0,0,0,1,1,0,0', 'simple sow drops one per cell');

// --- relay: next cell after the last dan is filled -> keep sowing ---
cells = cellsOf({ 7: { dan: 1, quan: 0 }, 9: { dan: 2, quan: 0 } });
cap = E.oaqRun(cells, 7, 1);
ok(cap.dan === 0 && cap.quan === 0, 'relay captures nothing');
ok(dan(cells) === '0,0,0,0,0,0,0,0,1,0,1,1', 'relay picks up the filled cell and continues to the quan gate');

// --- single capture: empty then filled, chain stopped by a filled gap ---
cells = cellsOf({ 7: { dan: 1, quan: 0 }, 10: { dan: 4, quan: 0 }, 11: { dan: 2, quan: 0 } });
cap = E.oaqRun(cells, 7, 1);
ok(cap.dan === 4 && cap.quan === 0, 'single capture takes exactly the 4 dan');
ok(cells[10].dan === 0 && cells[11].dan === 2 && cells[8].dan === 1, 'single capture board state');

// --- chain capture into the quan cell (quan worth 10 in the pile) ---
cells = cellsOf({ 7: { dan: 1, quan: 0 }, 10: { dan: 3, quan: 0 } });
cap = E.oaqRun(cells, 7, 1);
ok(cap.dan === 3 && cap.quan === 1, 'chain capture: 3 dan then the quan through the next gap');
ok(cells[0].quan === 0 && cells[10].dan === 0, 'chain capture empties both cells');

// --- sowing passes THROUGH quan cells, dropping dan there ---
cells = cellsOf({ 11: { dan: 2, quan: 0 } });
cap = E.oaqRun(cells, 11, 1);
ok(cells[0].dan === 1 && cells[0].quan === 1 && cells[1].dan === 1, 'sow drops dan into the quan cell without taking the quan');

// --- room flow ---
function mkRoom() {
  const room = E.newRoom('333444', 'hosttok');
  room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', color: 0, score: 0 });
  room.players.push({ seat: 2, name: 'B', type: 'human', token: 't2', color: 1, score: 0 });
  return room;
}
let room;
function step(ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function start() {
  room = mkRoom();
  E.hostDispatch(room, { action: 'startGame', game: 'o-an-quan' });
  step(3100);
}
const view = () => E.buildView(room, { role: 'host' }).game;
const moveAs = (seat, cell, dir) => E.playerAction(room, room.players.find((p) => p.seat === seat), { action: 'oaqMove', cell, dir });

start();
let g = view();
ok(g.phase === 'oaq' && g.turn === 1, 'oaq starts, seat1 to move');
ok(g.cells.every((c, i) => (i === 0 || i === 6) ? (c.dan === 0 && c.quan === 1) : c.dan === 5), 'setup: 5 dan per square, 1 quan per quan cell');
const myView = E.buildView(room, 'player', 1).game;
ok(myView.myMoves && myView.myMoves.length === 10, 'first player has 10 legal moves (5 squares x 2 dirs)');
ok(moveAs(2, 1, 1) != null, 'wrong turn rejected');
ok(moveAs(1, 1, 1) != null, 'opponent square rejected');
ok(moveAs(1, 7, 2) != null, 'invalid direction rejected');
room.game.oq.cells[8].dan = 0;
ok(moveAs(1, 8, 1) != null, 'empty square rejected');
room.game.oq.cells[8].dan = 5;
ok(moveAs(1, 7, 1) === null, 'legal sow accepted');

// --- re-seed: side empty at turn start spends exactly 5 from the pile ---
start();
const oq = room.game.oq;
[7, 8, 9, 10, 11].forEach((i) => { oq.cells[i].dan = 0; });
oq.piles[1].dan = 7;
oq.turn = 2;
ok(moveAs(2, 1, 1) === null, 'opponent move before the re-seed turn');
ok([7, 8, 9, 10, 11].every((i) => oq.cells[i].dan === 1), 're-seed places 1 dan on each empty-side square');
ok(oq.piles[1].dan === 2, 're-seed spends exactly 5 dan (7 -> 2)');
ok(oq.lastEvent.indexOf('rải lại 5 dân') >= 0, 're-seed is announced in lastEvent');

// --- cannot re-seed (< 5 dan) ends the game at once ---
start();
const oq2 = room.game.oq;
[7, 8, 9, 10, 11].forEach((i) => { oq2.cells[i].dan = 0; });
oq2.piles[1].dan = 3;
oq2.turn = 2;
moveAs(2, 1, 1);
g = view();
ok(g.phase === 'oaqEnd' && g.result, 'game ends when a player cannot re-seed');

// --- both quan captured: game ends, totals include own-side dan ---
start();
const oq3 = room.game.oq;
oq3.cells = cellsOf({ 11: { dan: 5, quan: 0 }, 7: { dan: 2, quan: 0 }, 1: { dan: 1, quan: 0 }, 0: { dan: 0, quan: 0 } });
oq3.piles[1] = { dan: 10, quan: 1 };
oq3.piles[2] = { dan: 3, quan: 0 };
oq3.turn = 1;
ok(moveAs(1, 11, 1) === null, 'the move that captures the last quan');
g = view();
ok(oq3.piles[1].quan === 2, 'last quan lands in the capturer pile');
ok(g.phase === 'oaqEnd' && g.result && g.result.winner === 1, 'both quan captured ends the game, richer side wins');
ok(g.result.totals[1] === 32 && g.result.totals[2] === 8, 'final totals 32 vs 8 (piles + own-side dan): ' + JSON.stringify(g.result.totals));
ok(room.game.points[1] === 300 && room.game.points[2] === 200, 'points 300/200 like chess');

console.log('oaq-check: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
