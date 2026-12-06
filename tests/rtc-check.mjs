// Round 88B — WebRTC direct transport checks.
// Bloop's topology on the existing room channel: the host page
// holds one RTCPeerConnection per remote player; pads ride an
// unreliable/unordered 'input' channel under a per-seat monotonic
// seq guard, discrete actions ride a reliable/ordered 'control'
// channel, and signaling (SDP/ICE) is relayed by the room channel
// itself — forwarded socket-to-socket by the Durable Object AND
// queued on the room record (hrPull / _sig drains), deduped by sid.
// These tests prove the shared-layer rules the browser code relies
// on (the seq guard, the signal queues, both signaling lanes, and
// that signaling never pollutes the input relay queue), plus the
// page-source contract for the two channel configurations.
// Run: node tests/rtc-check.mjs
import { readFileSync } from 'node:fs';
import worker, { RoomStore, sigPush, sigDrain, sigClear, rtcSeqAccept } from '../worker.mjs';

let now = 1700000000000;
Date.now = () => now;

let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error('ASSERT FAILED: ' + label);
  passed += 1;
  console.log('  ok -', label);
}

// ---------------------------------------------------------------------
console.log('— 1. rtcSeqAccept: the cross-transport pad guard —');
{
  const map = {};
  assert(rtcSeqAccept(map, 2, 10, '0000') === true, 'first sequenced pad applies');
  assert(rtcSeqAccept(map, 2, 10, '0000') === false, 'the same snapshot delivered twice is dropped');
  assert(rtcSeqAccept(map, 2, 9, '1111') === false, 'a stale seq arriving late over the relay is dropped');
  assert(rtcSeqAccept(map, 2, 10, '1000') === true, 'equal seq with a DIFFERENT pattern applies (HTTP edge-merge drain reuses one base seq for two distinct snapshots)');
  assert(rtcSeqAccept(map, 2, 10, '1000') === false, '...and that second snapshot is then deduped too');
  assert(rtcSeqAccept(map, 2, 11, '1000') === true, 'a newer seq applies');
  assert(rtcSeqAccept(map, 3, 1, '0000') === true, 'seqs are tracked per seat');
  assert(rtcSeqAccept(map, 2, undefined, '1111') === true, 'an unsequenced pad (older client) always passes');
  assert(map[2].seq === 11, 'unsequenced pads are not recorded against the guard');
  assert(rtcSeqAccept(null, 2, 5, '0') === true, 'a missing map never blocks input');
}

// ---------------------------------------------------------------------
console.log('— 2. signal queues: addressing, drain, cap, clear —');
{
  const room = {};
  sigPush(room, 'host', { type: 'rtc', kind: 'answer', sid: 1 });
  sigPush(room, 4, { type: 'rtc', kind: 'offer', sid: 2 });
  sigPush(room, 4, { type: 'rtc', kind: 'ice', sid: 3 });
  sigPush(room, 5, { type: 'rtc', kind: 'offer', sid: 4 });
  const hostQ = sigDrain(room, 'host');
  assert(hostQ.length === 1 && hostQ[0].kind === 'answer', 'host queue drains only host frames');
  assert(sigDrain(room, 'host').length === 0, 'a drained queue stays drained');
  const q4 = sigDrain(room, 4);
  assert(q4.length === 2 && q4[0].kind === 'offer' && q4[1].kind === 'ice', 'seat queue keeps arrival order (offer before its ICE)');
  assert(sigDrain(room, 5).length === 1, 'other seats are untouched by a drain');
  for (let i = 0; i < 200; i++) sigPush(room, 'host', { type: 'rtc', kind: 'ice', sid: i });
  assert(room._sig.host.length === 120, 'queue is capped at 120, oldest dropped');
  assert(room._sig.host[0].sid === 80, 'the cap drops from the front (stalest first)');
  sigClear(room);
  assert(room._sig === undefined, 'sigClear removes the queues');
  assert(sigDrain(room, 'host').length === 0, 'draining a cleared room is a no-op');
}

// ---------------------------------------------------------------------
console.log('— 3. worker lanes: rtcSignal POST, hrPull sig, /state _sig —');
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
  constructor() { this.records = new Map(); this.sockets = []; }
  idFromName(name) { return String(name); }
  get(id) {
    const code = String(id);
    if (!this.records.has(code)) {
      const state = {
        storage: new DOStorageFake(),
        getWebSockets: () => this.sockets,
        acceptWebSocket: () => {},
      };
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
const cr = await call('POST', '/api/rooms', {});
const code = cr.data.code, hostTok = cr.data.hostToken;
const hAct = async (b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'host', token: hostTok }, b))).data;
const join = await call('POST', '/api/rooms/' + code + '/join', { name: 'BanXa' });
const seat = join.data.seat, pTok = join.data.playerToken;
const pAct = async (b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'player', token: pTok }, b))).data;
const pState = async () => (await call('GET', '/api/rooms/' + code + '/state?role=player&token=' + pTok)).data;
const stored = async () => JSON.parse((await doFake.records.get(code).state.storage.get('room')).json);

await hAct({ action: 'addBot', seat: 9, diff: 'vua' });
const vStart = await hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
assert(vStart && vStart.ok && vStart.hostRun, 'host-run engaged for the signaling tests');
{
  // Host offers over the HTTP lane (its socket is down in this test).
  const r = await hAct({ action: 'rtcSignal', to: seat, frame: { kind: 'offer', sdp: { type: 'offer', sdp: 'SDP-OFFER' }, sid: 11 } });
  assert(r && r.ok === true, 'host rtcSignal accepted');
  const s = await stored();
  assert(s._sig && s._sig.seats[seat] && s._sig.seats[seat].length === 1 && s._sig.seats[seat][0].kind === 'offer', 'offer queued for the seat');
  assert(!s._hrQueue || s._hrQueue.length === 0, 'signaling never enters the input relay queue');
  // The player's next /state carries the offer as _sig, exactly once.
  const st1 = await pState();
  assert(st1 && Array.isArray(st1._sig) && st1._sig.length === 1 && st1._sig[0].sid === 11, 'player /state piggybacks the pending offer');
  const st2 = await pState();
  assert(!st2._sig, 'the drained offer is not delivered twice');
  // Player answers over the HTTP lane; the host's hrPull drains it.
  const ra = await pAct({ action: 'rtcSignal', frame: { kind: 'answer', sdp: { type: 'answer', sdp: 'SDP-ANSWER' }, sid: 21 } });
  assert(ra && ra.ok === true, 'player rtcSignal accepted');
  const pull = await hAct({ action: 'hrPull' });
  assert(pull && Array.isArray(pull.sig) && pull.sig.length === 1 && pull.sig[0].kind === 'answer' && pull.sig[0].seat === seat, 'hrPull drains the answer with the seat stamped server-side');
  const pull2 = await hAct({ action: 'hrPull' });
  assert(pull2.sig.length === 0, 'the answer is not re-drained');
  // A frame addressed to a seat that is not a remote human is refused.
  const rb = await hAct({ action: 'rtcSignal', to: 99, frame: { kind: 'offer', sdp: { type: 'offer', sdp: 'X' }, sid: 12 } });
  assert(rb && rb.ok === true, 'a misaddressed signal still acks (fire-and-forget)');
  const s2 = await stored();
  assert(!s2._sig || !s2._sig.seats[99], '...but is never queued for a non-player seat');
  // Garbage frames are refused entry entirely.
  await hAct({ action: 'rtcSignal', to: seat, frame: { kind: 'bogus', sid: 13 } });
  const s3 = await stored();
  assert(!s3._sig || !s3._sig.seats[seat] || s3._sig.seats[seat].length === 0, 'unknown signal kinds are dropped');
}

// ---------------------------------------------------------------------
console.log('— 4. Durable Object socket lane: instant forward + queue backup —');
{
  const rec = doFake.records.get(code);
  const mkWs = (att) => ({ att, sent: [], deserializeAttachment() { return this.att; }, send(s) { this.sent.push(JSON.parse(s)); }, close() {} });
  const hostWs = mkWs({ role: 'host', seat: null, token: hostTok });
  const playerWs = mkWs({ role: 'player', seat, token: pTok });
  doFake.sockets = [hostWs, playerWs];
  // Player -> host over the socket: forwarded at once, seat stamped
  // from the attachment (the frame itself claims a bogus seat).
  await rec.inst.webSocketMessage(playerWs, JSON.stringify({ type: 'rtc', kind: 'answer', sdp: { type: 'answer', sdp: 'A2' }, sid: 31, seat: 99 }));
  const fwd = hostWs.sent.find((m) => m.type === 'rtc');
  assert(!!fwd && fwd.kind === 'answer' && fwd.seat === seat && fwd.sid === 31, 'player answer forwarded to the host socket with the TRUE seat stamped');
  // Host -> player over the socket.
  await rec.inst.webSocketMessage(hostWs, JSON.stringify({ type: 'rtc', kind: 'ice', candidate: { candidate: 'candidate:1' }, to: seat, sid: 41 }));
  const fwd2 = playerWs.sent.find((m) => m.type === 'rtc');
  assert(!!fwd2 && fwd2.kind === 'ice' && fwd2.candidate.candidate === 'candidate:1', 'host ICE forwarded to the player socket');
  // Both frames were ALSO queued (the poll lane is the guarantee).
  const s = await stored();
  assert(s._sig.host.some((f) => f.sid === 31), 'socket-lane answer also queued for hrPull');
  assert(s._sig.seats[seat].some((f) => f.sid === 41), 'socket-lane ICE also queued for /state _sig');
  // And a normal player pad over the socket still queues as an
  // input (the rtc branch did not swallow the Round-86 path).
  await rec.inst.webSocketMessage(playerWs, JSON.stringify({ action: 'pad', pad: { r: true }, seq: 5 }));
  const s2 = await stored();
  assert(s2._hrQueue.length === 1 && s2._hrQueue[0].body.seq === 5, 'player pads still queue with their seq intact');
  doFake.sockets = [];
}

// ---------------------------------------------------------------------
console.log('— 5. page-source contract: Bloop channel configuration —');
{
  const page = readFileSync(new URL('../worker.mjs', import.meta.url), 'utf8');
  assert(page.includes("createDataChannel('input', { ordered: false, maxRetransmits: 0 })"), "host creates 'input' {ordered:false, maxRetransmits:0}");
  assert(page.includes("createDataChannel('control', { ordered: true })"), "host creates 'control' {ordered:true}");
  assert(page.includes('stun:stun.l.google.com:19302') && page.includes('stun:stun1.l.google.com:19302'), 'ICE is the two public Google STUN servers');
  assert(!/turn:|turns:/i.test(page.split('RTC_ICE')[1].split('};')[0]), 'no TURN server is configured (free by construction)');
}

console.log('ALL RTC CHECKS PASSED — ' + passed + ' assertions');
