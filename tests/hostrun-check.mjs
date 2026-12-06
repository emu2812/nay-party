// Round 86 — host-run (Bloop model) checks.
// A room with a real host page + a remote human runs the match in
// the host's browser; the server room becomes membership shell +
// input relay + view relay + scorekeeper. These tests drive the
// worker + the REAL RoomStore fakes exactly like local-test.mjs and
// prove, on the HTTP lane (the lane the rig can also prove):
//   1. engagement: startGame with hr:1 sets room.hostRun, creates
//      NO server game, and the view carries the hostRun marker;
//   2. remote inputs queue in order (pads AND discrete actions) and
//      hrPull returns them; hrPush acks prune the queue;
//   3. views pushed via hrPush are served back VERBATIM to the
//      player's /state (the relay lane);
//   4. syncLocalResults folds a host-run match's scores and clears
//      the marker (same trust model as local play), and a repeat
//      sync is refused;
//   5. host vanish: with the beat aged past 3 s, the next contact
//      (a /state poll, or the DO alarm) ends the match on the
//      current standings with lastGame.aborted — never frozen;
//   6. fallbacks: a plain startGame (no hr) still runs server-side;
//      a playlist room never engages host-run; hrAbort hands the
//      room back; quitToChoosing clears a host-run match;
//   7. the queue cap drops the oldest PADS first, never the newest
//      entries or discrete actions.
// The WebSocket lane shares hrEnqueue/hrPrune with this lane and is
// covered by code symmetry (the node harness has no WS pair fake).
// Run: node tests/hostrun-check.mjs
import worker, { RoomStore } from '../worker.mjs';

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

let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error('ASSERT FAILED: ' + label);
  passed += 1;
  console.log('  ok -', label);
}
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
async function makeRoom(extra) {
  const r = await call('POST', '/api/rooms', extra || {});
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
console.log('— 1. engagement: hr:1 with a remote human present —');
const R = await makeRoom();
const pj = await R.join('BanXa');
assert(pj && pj.seat && pj.playerToken, 'remote player joined with seat + token');
const P = playerApi(R, pj);
await R.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
const vStart = await R.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
assert(vStart && vStart.ok, 'startGame hr:1 accepted');
assert(vStart.hostRun && vStart.hostRun.game === 'day-ra', 'start view carries the hostRun marker');
assert(vStart.phase === 'playing', 'room phase is playing');
assert(!vStart.game, 'start view has NO server game — the host browser runs it');
{
  const s = await R.stored();
  assert(!!s.hostRun && s.hostRun.game === 'day-ra', 'stored room carries hostRun');
  assert(!s.game, 'stored room has no server game object');
  assert(Array.isArray(s._hrQueue) && s._hrQueue.length === 0, 'relay queue initialized empty');
}

// ---------------------------------------------------------------------
console.log('— 2. input relay: queue, pull, ack-prune —');
const ack1 = await P.act({ action: 'pad', pad: { u: 0, d: 0, l: 0, r: 1, a: 0, b: 0, x: 0, y: 0 } });
assert(ack1 && ack1.ok === true && !ack1.players, 'queued pad gets the tiny ack, not a view');
await P.act({ action: 'answer', choice: 2 });
await P.act({ action: 'pad', pad: { u: 0, d: 0, l: 1, r: 0, a: 0, b: 0, x: 0, y: 0 } });
{
  const s = await R.stored();
  assert(s._hrQueue.length === 3, 'three inputs queued in order');
  assert(s._hrQueue[0].seat === pj.seat && s._hrQueue[0].body.action === 'pad', 'first entry is the player pad');
  assert(s._hrQueue[1].body.action === 'answer' && s._hrQueue[1].body.choice === 2, 'discrete actions queue too (turn-based games ride the same relay)');
  assert(s._hrQueue[0].id === 1 && s._hrQueue[2].id === 3, 'queue ids are monotonic from 1');
}
const pull = await R.hAct({ action: 'hrPull' });
assert(pull && pull.ok && pull.hostRun === true, 'hrPull answers with the hostRun flag');
assert(pull.items.length === 3 && pull.seq === 3, 'hrPull returns the whole un-acked queue');
await R.hAct({ action: 'hrPush', ack: 2 });
{
  const s = await R.stored();
  assert(s._hrQueue.length === 1 && s._hrQueue[0].id === 3, 'hrPush ack prunes applied inputs');
}

// ---------------------------------------------------------------------
console.log('— 3. view relay: hrPush views come back verbatim on /state —');
const markerView = { ok: true, marker: 'HRVIEW-SEAT-' + pj.seat, phase: 'playing', game: { id: 'day-ra', phase: 'play' } };
await R.hAct({ action: 'hrPush', ack: 3, views: { [pj.seat]: markerView } });
const pv = await P.state();
assert(pv && pv.marker === 'HRVIEW-SEAT-' + pj.seat, 'player /state returns the host-pushed view verbatim');
const hv = await R.hState();
assert(hv && hv.hostRun && !hv.game, 'host /state stays the shell (host renders its own engine)');

// ---------------------------------------------------------------------
console.log('— 4. results sync: same trust model as local play —');
const botSeat = 9;
const syncRes = await R.hAct({
  action: 'syncLocalResults',
  deltas: { [pj.seat]: 300, [botSeat]: 200 },
  bots: [],
  lastGame: { id: 'day-ra', name: 'Đẩy Ra', points: { [pj.seat]: 300, [botSeat]: 200 }, standings: [] },
});
assert(syncRes && syncRes.ok, 'syncLocalResults accepts a host-run match');
{
  const s = await R.stored();
  assert(s.phase === 'results', 'room lands on results after sync');
  assert(!s.hostRun, 'hostRun marker cleared by the sync');
  const pl = s.players.find((x) => x.seat === pj.seat);
  const bt = s.players.find((x) => x.seat === botSeat);
  assert(pl.score === 300, 'remote player score folded in exactly (300)');
  assert(bt.score === 200, 'bot score folded in exactly (200)');
}
const syncAgain = await R.hAct({ action: 'syncLocalResults', deltas: { [pj.seat]: 300 }, bots: [], lastGame: { id: 'day-ra' } });
assert(syncAgain && syncAgain.error, 'a repeat sync is refused (no double-folding)');

// ---------------------------------------------------------------------
console.log('— 5. host vanish: reap on contact and on the DO alarm —');
const R2 = await makeRoom();
await R2.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
const pj2 = await R2.join('BanHai');
await R2.hAct({ action: 'startGame', game: 'co-vua', hr: 1 });
tick(2000);
await R2.hAct({ action: 'hrPush', ack: 0 }); // heartbeat at +2 s
tick(2000); // 4 s since start, 2 s since the beat — still alive
const aliveView = await R2.hState();
assert(aliveView.phase === 'playing' && !!aliveView.hostRun, 'a beating host is never reaped');
tick(3500); // now 5.5 s since the last beat
const reapedView = await R2.hState();
assert(reapedView.phase === 'results', 'silent host: the next contact ends the match');
assert(reapedView.lastGame && reapedView.lastGame.aborted === true, 'results are marked aborted (host vanished)');
assert(reapedView.lastGame.id === 'co-vua', 'aborted results name the game that was running');
{
  const s = await R2.stored();
  assert(!s.hostRun, 'reap clears the hostRun marker');
  const pl = s.players.find((x) => x.seat === pj2.seat);
  assert(pl.score === 0, 'an aborted match banks no points');
}
// The DO alarm is the reaper of last resort (no sockets, no contacts).
const R3 = await makeRoom();
await R3.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
await R3.join('BanBa');
await R3.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
tick(4000);
await doFake.records.get(R3.code).inst.alarm();
{
  const s = await R3.stored();
  assert(s.phase === 'results' && !s.hostRun && s.lastGame && s.lastGame.aborted === true, 'the DO alarm reaps a vanished host on its own');
}

// ---------------------------------------------------------------------
console.log('— 6. fallbacks —');
const R4 = await makeRoom();
await R4.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
await R4.join('BanBon');
const vPlain = await R4.hAct({ action: 'startGame', game: 'day-ra' });
assert(vPlain.game && vPlain.game.id === 'day-ra' && !vPlain.hostRun, 'plain startGame (no hr) still runs the match server-side');

const R5 = await makeRoom();
await R5.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
await R5.join('BanNam');
await R5.hAct({ action: 'startGame', game: 'xe-tank', hr: 1 });
const vAbort = await R5.hAct({ action: 'hrAbort' });
assert(vAbort.phase === 'lobby' && !vAbort.hostRun, 'hrAbort hands the room back to the phase the start came from');
const vAfter = await R5.hAct({ action: 'startGame', game: 'xe-tank' });
assert(vAfter.game && vAfter.game.id === 'xe-tank', 'after an abort the next start is an ordinary server start');

const R6 = await makeRoom();
await R6.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
await R6.join('BanSau');
await R6.hAct({ action: 'startGame', game: 'da-bong', hr: 1 });
const vQuit = await R6.hAct({ action: 'quitToChoosing' });
assert(vQuit.phase === 'choosing' && !vQuit.hostRun, 'quitToChoosing clears a host-run match');

const R7 = await makeRoom();
await R7.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
await R7.join('BanBay');
{
  // Stage a playlist room directly in storage (the established
  // staging pattern): playlist rooms must never engage host-run —
  // their intermission auto-start lives in the server's advance().
  const rec = doFake.records.get(R7.code);
  const envObj = await rec.state.storage.get('room');
  const roomObj = JSON.parse(envObj.json);
  roomObj.playlist = { games: ['day-ra', 'do-vui'], idx: 0, active: true };
  envObj.json = JSON.stringify(roomObj);
  await rec.state.storage.put('room', envObj);
}
const vPl = await R7.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
assert(vPl.game && vPl.game.id === 'day-ra' && !vPl.hostRun, 'a playlist room with hr:1 still runs server-side');

// ---------------------------------------------------------------------
console.log('— 7. queue cap: oldest pads drop first —');
const R8 = await makeRoom();
await R8.hAct({ action: 'addBot', seat: 9, diff: 'vua' });
const pj8 = await R8.join('BanTam');
const P8 = playerApi(R8, pj8);
await R8.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
for (let i = 0; i < 610; i++) await P8.act({ action: 'pad', pad: { u: 0, d: 0, l: 0, r: 1, a: 0, b: 0, x: 0, y: 0 }, n: i });
await P8.act({ action: 'answer', choice: 1 });
{
  const s = await R8.stored();
  assert(s._hrQueue.length <= 600, 'queue is capped at 600 entries');
  const last = s._hrQueue[s._hrQueue.length - 1];
  assert(last.body.action === 'answer', 'the discrete action survives the cap');
  const pads = s._hrQueue.filter((e) => e.body.action === 'pad');
  assert(pads[pads.length - 1].body.n === 609, 'the newest pad survives; the oldest pads were dropped');
}

console.log('\nALL HOST-RUN CHECKS PASSED — ' + passed + ' assertions');
