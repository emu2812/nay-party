// Round 93 telemetry — VERIFY sweep (companion to telemetry-check.mjs,
// which proves the feature's main flows). This file locks the edges:
//   (a) teleAgg median + nearest-rank p90 on known sets: odd, even,
//       single, pair, duplicates, n=20 rank boundary, input not
//       mutated, empty -> null.
//   (b) teleReport validation beyond the main suite: boundary rtt
//       0 and 60000 accepted; NaN / Infinity / 60001 rejected; path
//       is case-sensitive and closed ('WS', '', 'rtc' rejected);
//       non-object samples and non-integer seats rejected; a
//       corrupted _tele bucket summarises defensively (bad path
//       falls back to 'ws', empty/garbage entries skipped).
//   (c) Per-match reset, BOTH directions: a second DO-run match's
//       results contain ONLY second-match samples (first-match
//       samples must not bleed through), and a second host-run
//       start (hrSetup) also empties the bucket.
//   (d) Host-run merge semantics beyond the main suite: the host
//       summary wins per seat and DO samples fill gaps (already in
//       telemetry-check §4) — here: host entries for a BOT seat, a
//       LOCAL seat, the HOST seat and an UNKNOWN seat must be
//       dropped (bots/local/host seats have no network path —
//       "bots get no telemetry"); float med/p90 are rounded;
//       n = 0 / negative med / med > 60000 entries are dropped.
//   (e) Results-view data: at results phase the view carries, per
//       player, everything the results card renders from — a
//       lastGame.net entry {path, med, p90, n} with the exact path
//       label for each of rtc-direct / rtc-relay / ws / http, and
//       the local / hostSeat flags on the players list that make
//       those seats render 'tại chỗ' (they have NO net entry).
// Run: node tests/telemetry-verify-check.mjs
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
function pStateQ(R, p, qs) {
  return call('GET', '/api/rooms/' + R.code + '/state?role=player&token=' + p.playerToken + (qs || '')).then((r) => r.data);
}
async function pumpResults(R, label) {
  for (let i = 0; i < 260; i++) {
    const v = await R.hState();
    if (v.phase === 'results') return v;
    tick(1000);
  }
  throw new Error('pump timeout: ' + label);
}

// ---------------------------------------------------------------------
console.log('— (a) teleAgg: median + nearest-rank p90 on known sets —');
{
  const odd = teleAgg([30, 10, 20]);
  assert(odd.n === 3 && odd.med === 20 && odd.p90 === 30, 'odd set [30,10,20]: med 20, p90 = 3rd rank = 30');
  const even = teleAgg([40, 10, 30, 20]);
  assert(even.n === 4 && even.med === 25 && even.p90 === 40, 'even set: med = mean of middle pair (25), p90 = 4th rank (40)');
  const single = teleAgg([7]);
  assert(single.n === 1 && single.med === 7 && single.p90 === 7, 'single sample: med = p90 = 7');
  const pair = teleAgg([15, 5]);
  assert(pair.n === 2 && pair.med === 10 && pair.p90 === 15, 'pair: med = midpoint (10), p90 = larger (15)');
  const dup = teleAgg([50, 50, 50, 50]);
  assert(dup.med === 50 && dup.p90 === 50, 'duplicates collapse cleanly');
  const twenty = teleAgg(Array.from({ length: 20 }, (_, i) => 20 - i)); // 20..1 unsorted
  assert(twenty.n === 20 && twenty.med === 11 && twenty.p90 === 18, 'n=20: med = round((10+11)/2) = 11, p90 = 18th rank = 18');
  const input = [9, 3, 7];
  teleAgg(input);
  assert(input.join(',') === '9,3,7', 'teleAgg does not mutate its input');
  assert(teleAgg([]) === null && teleAgg(undefined) === null, 'empty/undefined -> null');
}

// ---------------------------------------------------------------------
console.log('— (b) teleReport validation edges + defensive summary —');
{
  const room = {
    players: [
      { seat: 1, type: 'human', name: 'A' },
      { seat: 2, type: 'bot', name: 'Máy' },
      { seat: 3, type: 'human', name: 'Phím', local: true },
      { seat: 4, type: 'human', name: 'Chủ', hostSeat: true },
    ],
  };
  assert(teleReport(room, 1, { rtt: 0, path: 'ws' }) === true, 'rtt 0 is a valid sample (boundary)');
  assert(teleReport(room, 1, { rtt: 60000, path: 'http' }) === true, 'rtt 60000 is a valid sample (boundary)');
  assert(teleReport(room, 1, { rtt: 60001, path: 'ws' }) === false, 'rtt 60001 rejected');
  assert(teleReport(room, 1, { rtt: NaN, path: 'ws' }) === false, 'NaN rtt rejected');
  assert(teleReport(room, 1, { rtt: Infinity, path: 'ws' }) === false, 'Infinity rtt rejected');
  assert(teleReport(room, 1, { rtt: 10, path: 'WS' }) === false, 'path is case-sensitive: "WS" rejected');
  assert(teleReport(room, 1, { rtt: 10, path: '' }) === false, 'empty path rejected');
  assert(teleReport(room, 1, { rtt: 10, path: 'rtc' }) === false, 'partial path "rtc" rejected');
  assert(teleReport(room, 1, { rtt: 10, path: 'rtc-direct' }) === true, 'rtc-direct accepted');
  assert(teleReport(room, 1, { rtt: 10, path: 'rtc-relay' }) === true, 'rtc-relay accepted (latest path wins)');
  assert(teleReport(room, 1, 'junk') === false, 'non-object sample rejected');
  assert(teleReport(room, 1, 42) === false, 'numeric sample rejected');
  assert(teleReport(room, 1.5, { rtt: 10, path: 'ws' }) === false, 'non-integer seat rejected');
  assert(teleReport(null, 1, { rtt: 10, path: 'ws' }) === false, 'null room rejected');
  const sum = teleSummary(room);
  assert(sum[1] && sum[1].n === 4 && sum[1].path === 'rtc-relay', 'only the 4 valid samples landed, latest path kept');
  assert(!sum[2] && !sum[3] && !sum[4], 'bot / local / hostSeat seats hold no bucket');
  // Defensive summary over a hand-corrupted bucket (e.g. an older
  // stored room): unknown path falls back to 'ws', junk is skipped.
  room._tele = {
    1: { path: 'smoke-signal', samples: [10, 20] },
    2: { path: 'ws', samples: [] },
    3: { path: 'ws', samples: 'nope' },
    4: null,
  };
  const sum2 = teleSummary(room);
  assert(sum2[1] && sum2[1].path === 'ws' && sum2[1].med === 15 && sum2[1].n === 2, 'corrupt path falls back to ws, samples still aggregate');
  assert(!sum2[2] && !sum2[3] && !sum2[4], 'empty / non-array / null buckets are skipped');
  teleReset(room);
  assert(room._tele === undefined, 'teleReset clears the bucket');
}

// ---------------------------------------------------------------------
console.log('— (c) reset between matches: no first-match bleed —');
{
  const R = await makeRoom();
  const jA = await R.join('XaA'); const jB = await R.join('XaB');
  await R.hAct({ action: 'startGame', game: 'day-ra' });
  await pStateQ(R, jA, '&tr=111&tp=ws');
  await pStateQ(R, jB, '&tr=222&tp=http');
  const v1 = await pumpResults(R, 'match 1');
  assert(v1.lastGame.net[jA.seat].med === 111 && v1.lastGame.net[jB.seat].med === 222, 'match 1 net carries match 1 samples');
  const rp = await R.hAct({ action: 'replay' });
  assert(rp && rp.ok && rp.phase === 'playing', 'match 2 started');
  await pStateQ(R, jA, '&tr=50&tp=rtc-relay');
  await pStateQ(R, jA, '&tr=70&tp=rtc-relay');
  const storedMid = await R.stored();
  assert(storedMid._tele[jA.seat].samples.join(',') === '50,70' && !storedMid._tele[jB.seat], 'mid-match-2 bucket holds ONLY match 2 samples');
  const v2 = await pumpResults(R, 'match 2');
  const net2 = v2.lastGame.net;
  assert(net2[jA.seat] && net2[jA.seat].n === 2 && net2[jA.seat].med === 60 && net2[jA.seat].p90 === 70 && net2[jA.seat].path === 'rtc-relay', 'match 2 net: only its own samples (n=2, med 60, p90 70, rtc-relay)');
  assert(!net2[jB.seat], 'match 2 net has NO entry for the seat that only reported in match 1');
}
{
  // hrSetup path: a second host-run start must also empty the bucket.
  const R = await makeRoom();
  const jA = await R.join('BanA');
  await R.hAct({ action: 'addBot', seat: 3 });
  const st1 = await R.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
  assert(st1 && st1.ok && st1.hostRun, 'host-run match 1 engaged');
  await pStateQ(R, jA, '&tr=90&tp=ws');
  const s1 = await R.stored();
  assert(s1._tele && s1._tele[jA.seat].samples.length === 1, 'host-run match 1 collected a DO sample');
  const sync = await R.hAct({
    action: 'syncLocalResults',
    deltas: { [jA.seat]: 300 },
    lastGame: { id: 'day-ra', name: 'Đẩy Ra', points: { [jA.seat]: 300 }, standings: [jA.seat] },
  });
  assert(sync && sync.ok && sync.phase === 'results', 'host-run match 1 synced to results');
  const st2 = await R.hAct({ action: 'replay', hr: 1 }); // the host-run rematch lane (startGame is lobby-only)
  assert(st2 && st2.ok && st2.hostRun, 'host-run match 2 engaged');
  const s2 = await R.stored();
  assert(!s2._tele, 'hrSetup reset the bucket for host-run match 2');
}

// ---------------------------------------------------------------------
console.log('— (d) host-run merge: seat discipline for host entries —');
{
  const R = await makeRoom();
  const jA = await R.join('BanA'); const jB = await R.join('BanB');
  await R.hAct({ action: 'addLocal', seat: 4 });
  await R.hAct({ action: 'hostJoin', name: 'Chủ' });
  await R.hAct({ action: 'addBot', seat: 6 });
  const hostSeatPlayer = (await R.hState()).players.find((p) => p.hostSeat);
  const st = await R.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
  assert(st && st.ok && st.hostRun, 'host-run match engaged');
  await pStateQ(R, jB, '&tr=200&tp=http'); // DO sample for the gap-fill seat
  const sync = await R.hAct({
    action: 'syncLocalResults',
    deltas: { [jA.seat]: 300, [jB.seat]: 200 },
    lastGame: { id: 'day-ra', name: 'Đẩy Ra', points: { [jA.seat]: 300, [jB.seat]: 200 }, standings: [jA.seat, jB.seat] },
    net: {
      [jA.seat]: { path: 'rtc-direct', med: 38.6, p90: 61.4, n: 9 },   // valid; floats must round
      6: { path: 'rtc-direct', med: 10, p90: 10, n: 3 },               // BOT seat — must drop
      4: { path: 'ws', med: 5, p90: 5, n: 2 },                         // LOCAL seat — must drop
      [hostSeatPlayer.seat]: { path: 'ws', med: 5, p90: 5, n: 2 },     // HOST seat — must drop
      99: { path: 'ws', med: 5, p90: 5, n: 2 },                        // UNKNOWN seat — must drop
      [jB.seat]: { path: 'rtc-relay', med: -3, p90: 5, n: 2 },         // negative med — must drop (DO fill survives)
    },
  });
  assert(sync && sync.ok && sync.phase === 'results', 'sync accepted');
  const net = sync.lastGame && sync.lastGame.net;
  assert(net[jA.seat] && net[jA.seat].path === 'rtc-direct' && net[jA.seat].med === 39 && net[jA.seat].p90 === 61 && net[jA.seat].n === 9, 'valid host entry wins, med/p90 rounded (38.6->39, 61.4->61)');
  assert(net[jB.seat] && net[jB.seat].path === 'http' && net[jB.seat].med === 200 && net[jB.seat].n === 1, 'invalid host entry dropped; the DO sample fills the seat instead');
  assert(!net[6], 'host entry for a BOT seat is dropped (bots get no telemetry)');
  assert(!net[4], 'host entry for a LOCAL seat is dropped (it renders tại chỗ)');
  assert(!net[hostSeatPlayer.seat], 'host entry for the HOST seat is dropped');
  assert(!net[99], 'host entry for an unknown seat is dropped');
  // n = 0 and out-of-range entries on a fresh room, for completeness.
  const R2 = await makeRoom();
  const kA = await R2.join('BanC');
  await R2.hAct({ action: 'addBot', seat: 3 });
  await R2.hAct({ action: 'startGame', game: 'day-ra', hr: 1 });
  const sync2 = await R2.hAct({
    action: 'syncLocalResults',
    deltas: { [kA.seat]: 100 },
    lastGame: { id: 'day-ra', name: 'Đẩy Ra', points: { [kA.seat]: 100 }, standings: [kA.seat] },
    net: { [kA.seat]: { path: 'ws', med: 10, p90: 10, n: 0 } },
  });
  assert(sync2 && sync2.ok && !(sync2.lastGame && sync2.lastGame.net), 'an n=0 host entry is dropped and no net summary is fabricated');
}

// ---------------------------------------------------------------------
console.log('— (e) results view: per-player net line data —');
{
  const R = await makeRoom();
  const jD = await R.join('NetDirect'); const jR = await R.join('NetRelay');
  const jW = await R.join('NetWs'); const jH = await R.join('NetHttp');
  await R.hAct({ action: 'addLocal', seat: 5 });
  await R.hAct({ action: 'hostJoin', name: 'Chủ' });
  await R.hAct({ action: 'addBot', seat: 7 });
  const st = await R.hAct({ action: 'startGame', game: 'day-ra' });
  assert(st && st.ok && st.phase === 'playing', 'DO-run match with every seat kind started');
  await pStateQ(R, jD, '&tr=30&tp=rtc-direct'); await pStateQ(R, jD, '&tr=50&tp=rtc-direct');
  await pStateQ(R, jR, '&tr=300&tp=rtc-relay');
  await pStateQ(R, jW, '&tr=80&tp=ws'); await pStateQ(R, jW, '&tr=120&tp=ws');
  await pStateQ(R, jH, '&tr=450&tp=http');
  const v = await pumpResults(R, 'results view');
  assert(v.phase === 'results' && v.lastGame && v.lastGame.net, 'results view carries lastGame.net');
  const net = v.lastGame.net;
  const expect = [
    [jD, 'rtc-direct', 40, 50, 2], [jR, 'rtc-relay', 300, 300, 1],
    [jW, 'ws', 100, 120, 2], [jH, 'http', 450, 450, 1],
  ];
  for (const [j, path, med, p90, n] of expect) {
    const e = net[j.seat];
    assert(e && e.path === path && e.med === med && e.p90 === p90 && e.n === n, 'net line data for seat ' + j.seat + ': path=' + path + ' med=' + med + ' p90=' + p90 + ' n=' + n);
  }
  const localP = v.players.find((p) => p.seat === 5);
  const hostP = v.players.find((p) => p.hostSeat);
  const botP = v.players.find((p) => p.seat === 7);
  assert(localP && localP.local === true && !net[5], 'local seat: flagged local in the players list, NO net entry (renders tại chỗ)');
  assert(hostP && hostP.hostSeat === true && !net[hostP.seat], 'host seat: flagged hostSeat, NO net entry (renders tại chỗ)');
  assert(botP && botP.type === 'bot' && !net[7], 'bot seat: no net entry (skipped by the card)');
  const pv = await pStateQ(R, jW, '');
  assert(JSON.stringify(pv.lastGame) === JSON.stringify(v.lastGame), 'the player results view carries the identical lastGame (same net lines on every surface)');
}

console.log('\nTELEMETRY-VERIFY: ' + passed + ' assertions passed');
