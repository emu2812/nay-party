// Round 91 — acked discrete commands with error codes (forensics B1).
// A discrete player command carrying a client-generated `aid` gets a
// recorded verdict from the authority: { ok, code, msg } — and the
// verdict reaches the issuing player on every lane:
//   A. ackClassify: the typed vocabulary over the engine's verdicts.
//   B. engine level (the host-run mirror's exact code path): a legal
//      move acks ok, an illegal one acks the right code, each seat's
//      view carries ONLY its own verdict, and re-dispatching the
//      same aid replays the verdict with already:true WITHOUT
//      re-applying (no double stones, no double dice, no changed
//      quiz answer).
//   C. worker level, DO-run: the verdict rides the action response
//      (rejections as { ok:false, error, ack }) and later /state
//      views as view.ack, per seat.
//   D. worker level, host-run: the player's action is queued with
//      its aid, hrPull delivers it, the (simulated) host mirror's
//      playerActionAck produces the verdict, and the mirror's
//      per-seat buildView carries it — the Round-86 silence, closed.
// Run: node tests/ack-check.mjs
import { readFileSync } from 'node:fs';
import worker, { RoomStore } from '../worker.mjs';

let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error('ASSERT FAILED: ' + label);
  passed += 1;
  console.log('  ok -', label);
}

// ---------------------------------------------------------------------
// Engine instance (the same source the browser bundle is built from)
// ---------------------------------------------------------------------
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, playerActionAck, ackClassify, advance, buildView };')({ now: () => fakeNow });
function mkRoom(game) {
  const room = E.newRoom('334455', 'hosttok');
  room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', score: 0 });
  room.players.push({ seat: 2, name: 'B', type: 'human', token: 't2', score: 0 });
  E.hostDispatch(room, { action: 'startGame', game });
  const end = fakeNow + 3200;
  while (fakeNow < end) { fakeNow += 62.5; E.advance(room); }
  return room;
}
const plOf = (room, seat) => room.players.find((p) => p.seat === seat);
const stones = (room) => room.game.cr.board.filter((c) => c !== 0).length;

// ---------------------------------------------------------------------
console.log('— A. ackClassify: the typed vocabulary —');
assert(E.ackClassify('caroMove', null) === 'OK', 'no error -> OK');
assert(E.ackClassify('caroMove', 'Chưa vào game.') === 'GAME_OVER', 'not playing -> GAME_OVER');
assert(E.ackClassify('vote', 'Bạn đã chết — chỉ theo dõi thôi nhé.') === 'GAME_OVER', 'dead player -> GAME_OVER');
assert(E.ackClassify('caroMove', 'Chưa tới lượt của bạn.') === 'NOT_YOUR_TURN', 'wrong turn -> NOT_YOUR_TURN');
assert(E.ackClassify('chessMove', 'Chưa đến lúc đi cờ.') === 'WRONG_PHASE', 'wrong phase -> WRONG_PHASE');
assert(E.ackClassify('setWeapon', 'Đã hết loại đạn này.') === 'NOT_ENOUGH', 'ammo out -> NOT_ENOUGH');
assert(E.ackClassify('wolfWitch', 'Thuốc cứu đã dùng hết rồi.') === 'NOT_ENOUGH', 'potion out -> NOT_ENOUGH');
assert(E.ackClassify('chessMove', 'Nước đi không hợp lệ.') === 'ILLEGAL_MOVE', 'bad move -> ILLEGAL_MOVE');
assert(E.ackClassify('caroMove', 'Ô này đã có quân rồi.') === 'ILLEGAL_MOVE', 'occupied cell -> ILLEGAL_MOVE');

// ---------------------------------------------------------------------
console.log('— B. engine level: verdicts, per-seat carriage, dedupe —');
{
  const room = mkRoom('co-caro');
  assert(room.game && room.game.phase === 'caro' && room.game.cr.turn === 1, 'caro running, seat 1 to move');
  // Illegal: seat 2 moves out of turn, with an aid.
  const bad = E.playerActionAck(room, plOf(room, 2), { action: 'caroMove', cell: 100, aid: 'm:1' });
  assert(bad.err && bad.ack && bad.ack.ok === false && bad.ack.code === 'NOT_YOUR_TURN' && bad.ack.ackOf === 'm:1', 'out-of-turn move acks NOT_YOUR_TURN');
  assert(bad.ack.msg === bad.err, 'ack.msg is the engine sentence the player will see');
  // The verdict rides ONLY the issuing seat's view.
  assert(E.buildView(room, 'player', 2).ack && E.buildView(room, 'player', 2).ack.ackOf === 'm:1', 'seat 2 view carries its verdict');
  assert(E.buildView(room, 'player', 1).ack === undefined, 'seat 1 view carries NO verdict yet');
  assert(E.buildView(room, 'host', null).ack === undefined, 'host view never carries a player ack');
  // Legal: seat 1 plays centre.
  const good = E.playerActionAck(room, plOf(room, 1), { action: 'caroMove', cell: 112, aid: 'm:2' });
  assert(!good.err && good.ack.ok === true && good.ack.code === 'OK', 'legal move acks ok');
  assert(stones(room) === 1 && room.game.cr.board[112] === 1, 'the stone landed exactly once');
  assert(E.buildView(room, 'player', 1).ack.ackOf === 'm:2', 'seat 1 view now carries its ok verdict');
  // Retry of the SAME command (dual delivery / network retry): the
  // recorded verdict replays, the command does NOT apply twice.
  const again = E.playerActionAck(room, plOf(room, 1), { action: 'caroMove', cell: 112, aid: 'm:2' });
  assert(!again.err && again.ack.already === true && again.ack.ok === true, 'retried legal move replays ok with already:true');
  assert(stones(room) === 1, 'no double-apply: still exactly one stone');
  const badAgain = E.playerActionAck(room, plOf(room, 2), { action: 'caroMove', cell: 100, aid: 'm:1' });
  assert(badAgain.err === bad.err && badAgain.ack.already === true && badAgain.ack.code === 'NOT_YOUR_TURN', 'retried illegal move replays the same rejection');
  assert(stones(room) === 1, 'board untouched by retries');
  // A NEW aid is a NEW command and earns a fresh verdict.
  const fresh = E.playerActionAck(room, plOf(room, 1), { action: 'caroMove', cell: 113, aid: 'm:3' });
  assert(fresh.err && fresh.ack.code === 'NOT_YOUR_TURN' && !fresh.ack.already, 'new aid, new verdict (seat 1 already moved)');
  // No aid -> plain path, nothing recorded.
  const plain = E.playerActionAck(room, plOf(room, 2), { action: 'caroMove', cell: 100 });
  assert(!plain.err && plain.ack === null && stones(room) === 2, 'aid-less command applies via the plain path, unrecorded');
  // Pads are levels, never acked — even if a stray aid rides along.
  const pad = E.playerActionAck(room, plOf(room, 1), { action: 'pad', aid: 'm:9', pad: { u: 0, d: 0, l: 0, r: 0, a: 0, b: 0, x: 0, y: 0 } });
  assert(pad.ack === null, 'pads are never acked');
}

// ---------------------------------------------------------------------
console.log('— B2. dedupe guards the commands that would double-apply —');
{
  // Ca Ngua roll: a retry after the dice landed must NOT re-roll —
  // without dedupe it would earn a misleading WRONG_PHASE error.
  const room = mkRoom('ca-ngua');
  const turnSeat = room.game.ng.turn;
  const me = plOf(room, turnSeat);
  const r1 = E.playerActionAck(room, me, { action: 'roll', aid: 'r:1' });
  assert(!r1.err && room.game.phase === 'pick', 'roll applied, phase moved to pick');
  const dice = room.game.ng.dice;
  const r2 = E.playerActionAck(room, me, { action: 'roll', aid: 'r:1' });
  assert(!r2.err && r2.ack.already === true && room.game.ng.dice === dice && room.game.phase === 'pick', 'retried roll replays ok — dice and phase unchanged');
}
{
  // Do Vui answer: a retry must not change the locked answer.
  const room = mkRoom('do-vui');
  assert(room.game.phase === 'question', 'quiz in question phase');
  const me = plOf(room, 1);
  const a1 = E.playerActionAck(room, me, { action: 'answer', choice: 2, aid: 'q:1' });
  assert(!a1.err && room.game.inputs[1].choice === 2, 'answer locked in');
  const a2 = E.playerActionAck(room, me, { action: 'answer', choice: 0, aid: 'q:1' });
  assert(a2.ack.already === true && room.game.inputs[1].choice === 2, 'retried answer replays; the locked choice stands');
  const a3 = E.playerActionAck(room, me, { action: 'answer', choice: 3, aid: 'q:2' });
  assert(!a3.err && room.game.inputs[1].choice === 2, 'a second answer (new aid) is a no-op by the engine guard, choice unchanged');
}

// ---------------------------------------------------------------------
// Worker harness (the hostrun-check fakes)
// ---------------------------------------------------------------------
let now = 1700000000000;
Date.now = () => now;
function tick(ms) { now += ms; }
class KVStub {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? this.m.get(k) : null; }
  async put(k, v) { this.m.set(k, String(v)); }
  async delete(k) { this.m.delete(k); }
}
class DOStorageFake {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? this.m.get(k) : undefined; }
  async put(k, v) { this.m.set(k, v); }
  async delete(k) { this.m.delete(k); }
}
class RoomNamespaceFake {
  constructor() { this.records = new Map(); }
  idFromName(name) { return String(name); }
  get(id) {
    const code = String(id);
    if (!this.records.has(code)) {
      const state = { storage: new DOStorageFake() };
      const inst = new RoomStore(state, {});
      const rawFetch = inst.fetch.bind(inst);
      inst.fetch = async (input, init) => {
        const req = typeof input === 'string' ? new Request(input, init) : input;
        return rawFetch(req);
      };
      this.records.set(code, { state, inst });
    }
    return this.records.get(code).inst;
  }
}
const doFake = new RoomNamespaceFake();
const env = { ROOMS: new KVStub(), ROOMS_DO: doFake };
const ctx = { waitUntil() {} };
async function call(method, path, body) {
  const req = new Request('https://test' + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, ctx);
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* HTML */ }
  return { status: res.status, text, data };
}
async function makeRoom() {
  const r = await call('POST', '/api/rooms', {});
  const code = r.data.code, host = r.data.hostToken;
  return {
    code, host,
    hAct: async (b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'host', token: host }, b))).data,
    hState: async () => (await call('GET', '/api/rooms/' + code + '/state?role=host&token=' + host)).data,
    join: async (name) => (await call('POST', '/api/rooms/' + code + '/join', { name })).data,
    stored: async () => {
      const rec = doFake.records.get(code);
      const envObj = await rec.state.storage.get('room');
      return JSON.parse(envObj.json);
    },
  };
}
function playerApi(R, p) {
  return {
    act: async (b) => (await call('POST', '/api/rooms/' + R.code + '/action', Object.assign({ role: 'player', token: p.playerToken }, b))).data,
    state: async () => (await call('GET', '/api/rooms/' + R.code + '/state?role=player&token=' + p.playerToken)).data,
  };
}

// ---------------------------------------------------------------------
console.log('— C. worker level, DO-run: verdicts on the response and on /state —');
{
  const R = await makeRoom();
  const j1 = await R.join('Mot');
  const j2 = await R.join('Hai');
  const P1 = playerApi(R, j1);
  const P2 = playerApi(R, j2);
  await R.hAct({ action: 'startGame', game: 'co-caro' });
  tick(3200); // countdown over on the next contact's advance()
  const bad = await P2.act({ action: 'caroMove', cell: 100, aid: 'w:1' });
  assert(bad && bad.ok === false && bad.ack && bad.ack.code === 'NOT_YOUR_TURN' && bad.ack.ackOf === 'w:1', 'DO-run rejection: the action response itself carries the ack');
  assert(typeof bad.error === 'string' && bad.error.length > 0, 'the rejection keeps its Vietnamese sentence');
  const good = await P1.act({ action: 'caroMove', cell: 112, aid: 'w:2' });
  assert(good && good.ok === true && good.ack && good.ack.ok === true && good.game.board[112] === 1, 'DO-run legal move: response view carries the ok ack and the stone');
  const retry = await P1.act({ action: 'caroMove', cell: 112, aid: 'w:2' });
  assert(retry && retry.ok === true && retry.ack && retry.ack.ackOf === 'w:2' && retry.ack.ok === true, 'DO-run retry of the same aid returns the recorded verdict');
  assert(retry.game.board.filter((c) => c !== 0).length === 1, 'DO-run retry did not double-apply');
  // A retried REJECTION replays through the error JSON with the
  // already flag — and does not sneak the move in even though the
  // turn has since passed to that seat.
  const badRetry = await P2.act({ action: 'caroMove', cell: 100, aid: 'w:1' });
  assert(badRetry && badRetry.ok === false && badRetry.ack && badRetry.ack.already === true && badRetry.ack.code === 'NOT_YOUR_TURN', 'DO-run retried rejection replays with already:true');
  assert(badRetry.error === bad.error, 'the replayed rejection keeps the original sentence');
  const s1 = await P1.state();
  assert(s1.ack && s1.ack.ackOf === 'w:2', 'the ack rides later /state views for the issuing seat');
  const s2 = await P2.state();
  assert(s2.ack && s2.ack.ackOf === 'w:1' && s2.ack.code === 'NOT_YOUR_TURN', 'the other seat sees only its OWN verdict');
  const hs = await R.hState();
  assert(hs.ack === undefined, 'the host state carries no player ack');
  const mv2 = await P2.act({ action: 'caroMove', cell: 100, aid: 'w:3' });
  assert(mv2 && mv2.ok === true && mv2.game.board[100] === 2, 'seat 2 legal move lands after the turn passes');
}

// ---------------------------------------------------------------------
console.log('— D. worker level, host-run: the verdict crosses the relay —');
{
  const R = await makeRoom();
  const j1 = await R.join('Mot');
  const j2 = await R.join('Hai');
  const P1 = playerApi(R, j1);
  const P2 = playerApi(R, j2);
  const vStart = await R.hAct({ action: 'startGame', game: 'co-caro', hr: 1 });
  assert(vStart.hostRun && !vStart.game, 'host-run engaged (shell + marker only)');
  const queued = await P2.act({ action: 'caroMove', cell: 100, aid: 'h:1' });
  assert(queued && queued.ok === true && queued.ack === undefined, 'host-run: the action response is just the shell — no verdict yet (it is made on the host)');
  const pull = await R.hAct({ action: 'hrPull' });
  const entry = (pull.items || []).find((e) => e.body && e.body.aid === 'h:1');
  assert(!!entry && entry.seat === j2.seat, 'hrPull delivers the command WITH its aid to the host');
  // The host page's mirror, simulated with the real engine: same
  // roster, same start, then the relayed body crosses hrApplyOne's
  // funnel — playerActionAck.
  const mirror = E.newRoom(R.code, 'mirrortok');
  mirror.players.push({ seat: j1.seat, name: 'Mot', type: 'human', token: 'x1', score: 0 });
  mirror.players.push({ seat: j2.seat, name: 'Hai', type: 'human', token: 'x2', score: 0 });
  E.hostDispatch(mirror, { action: 'startGame', game: 'co-caro' });
  const end = fakeNow + 3200;
  while (fakeNow < end) { fakeNow += 62.5; E.advance(mirror); }
  assert(mirror.game.phase === 'caro' && mirror.game.cr.turn === j1.seat, 'mirror running, seat 1 to move');
  const verdict = E.playerActionAck(mirror, plOf(mirror, j2.seat), entry.body);
  assert(verdict.ack && verdict.ack.code === 'NOT_YOUR_TURN', 'mirror authority produces the verdict');
  const mv2 = E.buildView(mirror, 'player', j2.seat);
  assert(mv2.ack && mv2.ack.code === 'NOT_YOUR_TURN' && mv2.ack.ackOf === 'h:1', 'the pushed per-seat view carries the verdict back to the issuer');
  assert(E.buildView(mirror, 'player', j1.seat).ack === undefined, 'the verdict is addressed to the issuing seat only');
  const dup = E.playerActionAck(mirror, plOf(mirror, j2.seat), entry.body);
  assert(dup.ack.already === true && mirror.game.cr.board.every((c) => c === 0), 'dual delivery of the same command never double-applies');
  // And a legal move through the same funnel:
  await P1.act({ action: 'caroMove', cell: 112, aid: 'h:2' });
  const pull2 = await R.hAct({ action: 'hrPull' });
  const entry2 = (pull2.items || []).find((e) => e.body && e.body.aid === 'h:2');
  assert(!!entry2, 'the legal move queues with its aid too');
  const okV = E.playerActionAck(mirror, plOf(mirror, j1.seat), entry2.body);
  assert(okV.ack.ok === true && mirror.game.cr.board[112] === 1, 'legal move applies on the mirror and acks ok');
  const okDup = E.playerActionAck(mirror, plOf(mirror, j1.seat), entry2.body);
  assert(okDup.ack.already === true && mirror.game.cr.board.filter((c) => c !== 0).length === 1, 'its retry replays without a second stone');
  const stored = await R.stored();
  assert(!stored.game && !!stored.hostRun, 'the server room stayed a shell throughout (no server game)');
}

// ---------------------------------------------------------------------
console.log('— E. engine level: Ma Sói / Đại Bác / Chèo Thuyền verdicts (wave-2 ledger gap) —');
{
  // Ma Sói: a non-wolf's wolfVote is rejected and acked; the verdict
  // rides only that seat's view; a retry replays it without a vote.
  const room = E.newRoom('334455', 'hosttok');
  for (let i = 1; i <= 6; i++) room.players.push({ seat: i, name: 'P' + i, type: 'human', token: 't' + i, score: 0 });
  E.hostDispatch(room, { action: 'startGame', game: 'ma-soi' });
  const end = fakeNow + 3200; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); }
  assert(room.game && room.game.phase === 'night', 'ma-soi night running');
  const w = room.game.wolf;
  const villager = room.players.find((p) => w.roles[p.seat] !== 'soi');
  const wolfSeat = room.players.find((p) => w.roles[p.seat] === 'soi').seat;
  const bad = E.playerActionAck(room, villager, { action: 'wolfVote', seat: wolfSeat, aid: 'w:1' });
  assert(bad.err && bad.ack && bad.ack.ok === false && bad.ack.code === 'ILLEGAL_MOVE', 'villager wolfVote acks ILLEGAL_MOVE');
  assert(Object.keys(w.wolfVotes).length === 0, 'no wolf vote was recorded');
  assert(E.buildView(room, 'player', villager.seat).ack && E.buildView(room, 'player', villager.seat).ack.ackOf === 'w:1', 'the verdict rides the issuing seat view');
  const bad2 = E.playerActionAck(room, villager, { action: 'wolfVote', seat: wolfSeat, aid: 'w:1' });
  assert(bad2.ack.already === true && Object.keys(w.wolfVotes).length === 0, 'retry replays the rejection, still no vote');
}
{
  // Đại Bác: out-of-turn weapon pick -> NOT_YOUR_TURN; spent special
  // ammo -> NOT_ENOUGH; a legal pick acks ok. (Ammo is zeroed directly
  // to simulate a spent stock — the rig cannot spend it either, its
  // fire button renders disabled once spent.)
  const room = mkRoom('can-goc');
  assert(room.game && room.game.phase === 'aim', 'cannon in aim phase');
  const g = room.game, turn = g.turnSeat, other = turn === 1 ? 2 : 1;
  const oot = E.playerActionAck(room, plOf(room, other), { action: 'setWeapon', weapon: 'std', aid: 'c:1' });
  assert(oot.err && oot.ack.code === 'NOT_YOUR_TURN', 'out-of-turn setWeapon acks NOT_YOUR_TURN');
  g.ammo[turn].mega = 0;
  const spent = E.playerActionAck(room, plOf(room, turn), { action: 'setWeapon', weapon: 'mega', aid: 'c:2' });
  assert(spent.err && spent.ack.code === 'NOT_ENOUGH' && spent.ack.msg.indexOf('hết loại đạn') >= 0, 'spent mega acks NOT_ENOUGH');
  assert(g.weaponSel[turn] === 'std', 'weapon selection unchanged by the rejection');
  const ok = E.playerActionAck(room, plOf(room, turn), { action: 'setWeapon', weapon: 'cluster', aid: 'c:3' });
  assert(!ok.err && ok.ack.ok === true && g.weaponSel[turn] === 'cluster', 'legal weapon pick applies and acks ok');
}
{
  // Chèo Thuyền: a tap never errors in phase (a miss is a splash) —
  // the ack contract that matters is dedupe: a retried tap must not
  // add a second stroke/splash.
  const room = E.newRoom('334455', 'hosttok');
  for (let i = 1; i <= 4; i++) room.players.push({ seat: i, name: 'P' + i, type: 'human', token: 't' + i, score: 0 });
  E.hostDispatch(room, { action: 'startGame', game: 'cheo-thuyen' });
  const end = fakeNow + 3200; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); }
  assert(room.game && room.game.phase === 'row', 'rowing in row phase');
  const g = room.game;
  const total = () => g.distance + Object.values(g.splash).reduce((a, b) => a + b, 0);
  const before = total();
  const tap = E.playerActionAck(room, plOf(room, 1), { action: 'tap', aid: 'r:1' });
  assert(tap.ack && tap.ack.ok === true, 'tap acks ok');
  const mid = total();
  assert(mid >= before, 'the tap registered (stroke or splash)');
  const dup = E.playerActionAck(room, plOf(room, 1), { action: 'tap', aid: 'r:1' });
  assert(dup.ack.already === true && total() === mid, 'retried tap replays — no second stroke/splash');
}

console.log('\nALL ACK CHECKS PASSED — ' + passed + ' assertions');
