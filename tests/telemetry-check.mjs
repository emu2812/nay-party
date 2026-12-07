// Round 93 — latency telemetry checks (CrowdParty pattern).
// During a match each remote player's page reports one compact
// sample ~every 5 s, piggybacked on existing traffic (WS ping /
// /state poll). The DO aggregates per match (median + p90 + path)
// and the results view carries one line per player in lastGame.net.
// Host-run rooms: the host page's own RTC summary (body.net on
// syncLocalResults) wins per seat; DO-collected samples fill the
// seats the host could not measure; malformed entries are dropped.
// These tests prove the aggregation math on known sample sets, the
// report validation, the DO-run collection -> results flow, the
// per-match reset, and the host-run merge. The WS ping lane shares
// teleReport with the HTTP lane proven here (the node harness has
// no WS pair fake — same standing limit as hostrun-check).
// Run: node tests/telemetry-check.mjs
import worker, { RoomStore, teleReport, teleSummary, teleAgg, teleReset } from '../worker.mjs';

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
function pStateQ(R, p, qs) {
  return call('GET', '/api/rooms/' + R.code + '/state?role=player&token=' + p.playerToken + (qs || '')).then((r) => r.data);
}
async function pumpResults(R, label) {
  for (let i = 0; i < 220; i++) {
    const v = await R.hState();
    if (v.phase === 'results') return v;
    tick(1000);
  }
  throw new Error('pump timeout: ' + label);
}

// ---------------------------------------------------------------------
console.log('— 1. aggregation math on known sample sets —');
{
  const a = teleAgg([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  assert(a && a.n === 10 && a.med === 55 && a.p90 === 90, 'even set: med = mean of middle pair (55), p90 = nearest-rank (90)');
  const b = teleAgg([5]);
  assert(b && b.n === 1 && b.med === 5 && b.p90 === 5, 'single sample: med = p90 = the sample');
  const c = teleAgg([100, 1]);
  assert(c && c.n === 2 && c.med === 51 && c.p90 === 100, 'two samples: med rounds the midpoint (51), p90 takes the larger');
  assert(teleAgg([]) === null && teleAgg(null) === null, 'empty input aggregates to null');
}

// ---------------------------------------------------------------------
console.log('— 2. teleReport: validation, latest-path, cap, reset —');
{
  const room = {
    players: [
      { seat: 1, type: 'human', name: 'A' },
      { seat: 2, type: 'human', name: 'B' },
      { seat: 3, type: 'bot', name: 'Máy' },
      { seat: 4, type: 'human', name: 'Phím', local: true },
      { seat: 5, type: 'human', name: 'Chủ', hostSeat: true },
    ],
  };
  for (const s of [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]) {
    assert(teleReport(room, 1, { rtt: s, path: 'ws' }) === true, 'sample accepted for a remote human seat');
  }
  let sum = teleSummary(room);
  assert(sum[1] && sum[1].path === 'ws' && sum[1].med === 55 && sum[1].p90 === 90 && sum[1].n === 10, 'summary aggregates the seat bucket');
  assert(teleReport(room, 1, { rtt: 42, path: 'http' }) === true, 'a later sample on another path is accepted');
  sum = teleSummary(room);
  assert(sum[1].path === 'http' && sum[1].n === 11, 'the summary path is the LATEST path reported');
  assert(teleReport(room, 3, { rtt: 10, path: 'ws' }) === false, 'bot seat rejected');
  assert(teleReport(room, 4, { rtt: 10, path: 'ws' }) === false, 'local (keyboard) seat rejected — it has no network path');
  assert(teleReport(room, 5, { rtt: 10, path: 'ws' }) === false, 'host seat rejected');
  assert(teleReport(room, 99, { rtt: 10, path: 'ws' }) === false, 'unknown seat rejected');
  assert(teleReport(room, 1, { rtt: -1, path: 'ws' }) === false, 'negative rtt rejected');
  assert(teleReport(room, 1, { rtt: 'abc', path: 'ws' }) === false, 'non-numeric rtt rejected');
  assert(teleReport(room, 1, { rtt: 60001, path: 'ws' }) === false, 'absurd rtt rejected');
  assert(teleReport(room, 1, { rtt: 10, path: 'smoke-signal' }) === false, 'unknown path rejected');
  assert(teleReport(room, 1, null) === false, 'null sample rejected');
  sum = teleSummary(room);
  assert(sum[1].n === 11 && !sum[3] && !sum[4] && !sum[5], 'rejections changed nothing');
  for (let i = 0; i < 120; i++) teleReport(room, 2, { rtt: i, path: 'ws' });
  sum = teleSummary(room);
  assert(sum[2].n === 90 && sum[2].med === 75 && sum[2].p90 === 110, 'bucket caps at the latest 90 samples (30..119 -> med 75, p90 110)');
  teleReset(room);
  assert(room._tele === undefined && Object.keys(teleSummary(room)).length === 0, 'teleReset empties the bucket');
}

// ---------------------------------------------------------------------
console.log('— 3. DO-run flow: /state samples -> results net -> reset next match —');
{
  const R = await makeRoom();
  const j1 = await R.join('XaMot'); const j2 = await R.join('XaHai');
  await R.hAct({ action: 'addLocal', seat: 3 });
  const st = await R.hAct({ action: 'startGame', game: 'day-ra' });
  assert(st && st.ok && st.phase === 'playing' && st.game, 'DO-run match started');
  await pStateQ(R, j1, '&tr=33&tp=rtc-direct');
  await pStateQ(R, j1, '&tr=40&tp=ws');
  await pStateQ(R, j1, '&tr=60&tp=ws');
  await pStateQ(R, j2, '&tr=200&tp=http');
  await pStateQ(R, j1, '&tr=-9&tp=ws'); // junk: dropped inside teleReport
  await pStateQ(R, j1, '&tr=50&tp=smoke'); // junk path: dropped
  const stored = await R.stored();
  assert(stored._tele && stored._tele[j1.seat].samples.join(',') === '33,40,60' && stored._tele[j1.seat].path === 'ws', 'stored bucket holds the valid samples only, latest path wins');
  assert(stored._tele[j2.seat].samples.join(',') === '200' && stored._tele[j2.seat].path === 'http', 'second seat bucketed separately');
  const v = await pumpResults(R, 'day-ra results');
  const net = v.lastGame && v.lastGame.net;
  assert(net && net[j1.seat] && net[j1.seat].path === 'ws' && net[j1.seat].med === 40 && net[j1.seat].p90 === 60 && net[j1.seat].n === 3, 'results net: seat 1 aggregated (ws, med 40, p90 60)');
  assert(net[j2.seat] && net[j2.seat].path === 'http' && net[j2.seat].med === 200 && net[j2.seat].p90 === 200 && net[j2.seat].n === 1, 'results net: seat 2 aggregated (http, 200)');
  assert(!net[3], 'the local seat has no net entry (the page renders it as tại chỗ)');
  const pv = await pStateQ(R, j1, '');
  assert(pv.lastGame && pv.lastGame.net && pv.lastGame.net[j1.seat].med === 40, 'the player view carries the same net summary');
  const rp = await R.hAct({ action: 'replay' });
  assert(rp && rp.ok && rp.phase === 'playing', 'rematch started');
  const stored2 = await R.stored();
  assert(!stored2._tele, 'the bucket resets when the next match starts');
  const v2 = await pumpResults(R, 'day-ra results 2');
  assert(v2.lastGame && !v2.lastGame.net, 'a match with no samples ends with NO net summary');
}

// ---------------------------------------------------------------------
console.log('— 4. host-run merge: host summary wins, DO samples fill, junk dropped —');
{
  const R = await makeRoom();
  const jA = await R.join('BanA'); const jB = await R.join('BanB');
  await R.hAct({ action: 'addBot', seat: 3 });
  const st = await R.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
  assert(st && st.ok && st.hostRun, 'host-run match engaged');
  await pStateQ(R, jA, '&tr=120&tp=ws');
  await pStateQ(R, jA, '&tr=120&tp=ws');
  await pStateQ(R, jB, '&tr=200&tp=http');
  const stored = await R.stored();
  assert(stored._tele && stored._tele[jA.seat].samples.length === 2, 'host-run rooms still collect player-reported samples');
  const sync = await R.hAct({
    action: 'syncLocalResults',
    deltas: { [jA.seat]: 300, [jB.seat]: 200, 3: 100 },
    lastGame: { id: 'day-ra', name: 'Đẩy Ra', points: { [jA.seat]: 300, [jB.seat]: 200, 3: 100 }, standings: [jA.seat, jB.seat, 3] },
    net: {
      [jA.seat]: { path: 'rtc-direct', med: 38, p90: 61, n: 9 },
      3: { path: 'bogus', med: 1, p90: 1, n: 1 },
    },
  });
  assert(sync && sync.ok && sync.phase === 'results', 'sync accepted');
  const net = sync.lastGame && sync.lastGame.net;
  assert(net && net[jA.seat] && net[jA.seat].path === 'rtc-direct' && net[jA.seat].med === 38 && net[jA.seat].p90 === 61 && net[jA.seat].n === 9, 'host-measured entry WINS over the seat\'s DO samples');
  assert(net[jB.seat] && net[jB.seat].path === 'http' && net[jB.seat].med === 200 && net[jB.seat].n === 1, 'DO samples fill the seat the host could not measure');
  assert(!net[3], 'a malformed host entry is dropped, never rendered');
}

console.log('\nTELEMETRY CHECK: ' + passed + ' assertions passed');
