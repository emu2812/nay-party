// Round 92 — spectator projection secrecy gate + session recovery
// plumbing (B2/B3/B5). THE BLOCKING GATE of the round: a mid-match
// spectator receives the host's PUBLIC view and nothing else.
//   A. engine level, Ma Sói (night — the most secret phase of the
//      whole catalogue): the spectator game view deep-equals the
//      host game view, carries no per-seat secret key, and the
//      spectator view has none of the host-only attachments
//      (locals / localViews / myView) that DO carry secrets.
//   B. engine level, Tiến Lên: same deep-equal, no myHand, counts
//      match the real hand sizes, and no seat's full hand appears
//      anywhere in the serialized spectator view.
//   C. engine level: promoteSpectators moves a spectator into the
//      roster with the SAME token and a fresh seat; idempotent.
//   D. worker level: typed join errors (NAME_TAKEN / NAME_EMPTY /
//      ROOM_FULL / ROOM_NOT_FOUND), mid-match join -> spectator,
//      spectator /state shape, spectator actions refused, specLeave,
//      and the takeover stamp (claim / takenOver / SESSION_TAKEN).
//   E. worker level: promotion on the host-run reap path — a
//      spectator whose host vanished lands in the roster at
//      results and their next spectator /state IS the player view.
// Run: node tests/spectator-check.mjs
import { readFileSync } from 'node:fs';
import worker, { RoomStore } from '../worker.mjs';

let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error('ASSERT FAILED: ' + label);
  passed += 1;
  console.log('  ok -', label);
}

// --------------------------------------------------------------------
// Engine instance (the same source the browser bundle is built from)
// --------------------------------------------------------------------
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, promoteSpectators, endGame };')({ now: () => fakeNow });
function step(room, ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function mkRoom(game, nHumans) {
  const room = E.newRoom('334455', 'hosttok');
  for (let i = 1; i <= nHumans; i++) room.players.push({ seat: i, name: 'P' + i, type: 'human', token: 't' + i, score: 0 });
  E.hostDispatch(room, { action: 'startGame', game });
  step(room, 3300);
  return room;
}
const SECRET_KEYS = ['myRole', 'wolfTeam', 'myWolfVote', 'wolfVotesIn', 'myGuardPick', 'myGuardLast', 'mySeerPick', 'mySeerNotes', 'mySaveLeft', 'myPoisonLeft', 'myWitchSave', 'myWitchPoison', 'myWitchDone', 'wolvesIn', 'myVictim', 'myHand', 'mustInclude3'];

// ---------------------------------------------------------------------
console.log('— A. Ma Sói night: the spectator projection is the public view —');
{
  const room = mkRoom('ma-soi', 6);
  const g = room.game;
  assert(g && g.id === 'ma-soi' && g.phase === 'night', 'ma-soi running, night phase (roles dealt)');
  const roles = g.wolf.roles;
  assert(Object.keys(roles).length === 6, 'ground truth: 6 roles exist server-side');
  const spec = E.buildView(room, 'spectator', null);
  const host = E.buildView(room, 'host', null);
  assert(spec.spectator === true && spec.you && spec.you.spectator === true, 'spectator view is flagged as such');
  assert(JSON.stringify(spec.game) === JSON.stringify(host.game), 'spectator game view DEEP-EQUALS the host game view');
  assert(JSON.stringify(spec.players) === JSON.stringify(host.players), 'spectator players list equals the host one');
  assert(spec.localViews === undefined && spec.myView === undefined && spec.locals === undefined, 'no host-only attachments (localViews / myView / locals) on the spectator view');
  for (const k of SECRET_KEYS) assert(spec.game[k] === undefined, 'spectator game has no ' + k);
  // A player's own view DOES carry their kit — the contrast proves
  // the spectator branch is not just the player branch with seat 0.
  const mine = E.buildView(room, 'player', 1);
  assert(mine.game.myRole === roles[1], 'seat 1 player view carries its own role (contrast)');
  // Public facts stay public: alive map + wolf COUNT (not identities).
  assert(spec.game.wolfCount === host.game.wolfCount && typeof spec.game.wolfCount === 'number', 'wolf count is public, identities are not');
  const specJson = JSON.stringify(spec);
  assert(!specJson.includes('"myRole"') && !specJson.includes('"wolfTeam"') && !specJson.includes('"mySeerNotes"'), 'serialized spectator view contains no secret keys at all');
  // Later phases keep the same invariant (drive into dawn/discuss).
  step(room, 45000);
  const spec2 = E.buildView(room, 'spectator', null);
  const host2 = E.buildView(room, 'host', null);
  assert(JSON.stringify(spec2.game) === JSON.stringify(host2.game), 'deep-equal holds in the phase after night (' + room.game.phase + ')');
  for (const k of SECRET_KEYS) assert(spec2.game[k] === undefined, 'phase 2: spectator game has no ' + k);
}

// ---------------------------------------------------------------------
console.log('— B. Tiến Lên: no hand leaks into the spectator projection —');
{
  const room = mkRoom('tien-len', 3);
  const g = room.game;
  assert(g && g.id === 'tien-len' && g.tl, 'tien-len running');
  const spec = E.buildView(room, 'spectator', null);
  const host = E.buildView(room, 'host', null);
  assert(JSON.stringify(spec.game) === JSON.stringify(host.game), 'spectator game view DEEP-EQUALS the host game view');
  assert(spec.game.myHand === undefined, 'spectator game has no myHand');
  for (const p of room.players) {
    const hand = g.tl.hands[p.seat];
    assert(spec.game.counts[p.seat] === hand.length, 'public count matches hand size for seat ' + p.seat);
    const handJson = JSON.stringify(hand.slice().sort((a, b) => a - b));
    assert(!JSON.stringify(spec.game).includes(handJson), 'seat ' + p.seat + ' full hand never appears in the spectator view');
    const own = E.buildView(room, 'player', p.seat);
    assert(Array.isArray(own.game.myHand) && own.game.myHand.length === hand.length, 'seat ' + p.seat + ' own view DOES carry its hand (contrast)');
  }
}

// ---------------------------------------------------------------------
console.log('— C. promoteSpectators: same token, fresh seat, idempotent —');
{
  const room = mkRoom('do-vui', 2);
  room.spectators.push({ name: 'Che', token: 'spec1', joinedAt: fakeNow, pref: 'own' });
  room.spectators.push({ name: 'Dung', token: 'spec2', joinedAt: fakeNow });
  E.endGame(room);
  assert(room.phase === 'results', 'match ended at results');
  assert(room.spectators.length === 0, 'spectator list drained by promotion');
  const che = room.players.find((p) => p.token === 'spec1');
  const dung = room.players.find((p) => p.token === 'spec2');
  assert(che && che.type === 'human' && che.score === 0 && che.seat > 2, 'Che promoted with the SAME token and a fresh seat');
  assert(dung && dung.seat > 2 && dung.seat !== che.seat, 'Dung promoted to a different seat');
  assert(che.pref === 'own', 'the spectator display preference carries into the seat');
  const before = room.players.length;
  E.promoteSpectators(room);
  assert(room.players.length === before, 'a second promotion is a no-op');
  const view = E.buildView(room, 'player', che.seat);
  assert(view.you && view.you.seat === che.seat, 'the promoted token now owns its player view');
}

// --------------------------------------------------------------------
// Worker harness (the hostrun-check fakes)
// --------------------------------------------------------------------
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

// ---------------------------------------------------------------------
console.log('— D. worker level: typed join errors + spectator lifecycle —');
{
  const r = await call('POST', '/api/rooms', {});
  const code = r.data.code, host = r.data.hostToken;
  const hAct = async (b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'host', token: host }, b))).data;
  const join = async (name) => (await call('POST', '/api/rooms/' + code + '/join', { name })).data;

  const noRoom = await call('POST', '/api/rooms/999999/join', { name: 'X' });
  assert(noRoom.status === 404 && noRoom.data.code === 'ROOM_NOT_FOUND', 'join to a missing room answers ROOM_NOT_FOUND');
  const blank = await join('   ');
  assert(blank.ok === false && blank.code === 'NAME_EMPTY', 'blank name answers NAME_EMPTY');
  const an = await join('An');
  assert(an.ok && an.seat === 1, 'An joins as seat 1');
  const dup = await join('an');
  assert(dup.ok === false && dup.code === 'NAME_TAKEN', 'same name (any case) answers NAME_TAKEN');
  const binh = await join('Binh');
  assert(binh.ok && binh.seat === 2, 'Binh joins as seat 2');

  // Start Tiến Lên (2 players) and walk past the countdown.
  const st = await hAct({ action: 'startGame', game: 'tien-len' });
  assert(st.ok && st.phase === 'playing', 'tien-len started');
  tick(4000);
  const hv = (await call('GET', '/api/rooms/' + code + '/state?role=host&token=' + host)).data;
  assert(hv.game && hv.game.id === 'tien-len' && hv.game.phase === 'cards', 'cards are dealt');

  // Mid-match joins become spectators.
  const che = await join('Che');
  assert(che.ok && che.spectator === true && typeof che.specToken === 'string', 'mid-match join -> spectator with a token');
  const cheDup = await join('Che');
  assert(cheDup.ok === false && cheDup.code === 'NAME_TAKEN', 'a spectator name is taken too');
  const dung = await join('Dung');
  assert(dung.ok && dung.spectator === true, 'a second spectator joins');

  // The spectator state is the public projection.
  const sv = (await call('GET', '/api/rooms/' + code + '/state?role=spectator&token=' + che.specToken)).data;
  assert(sv.ok && sv.spectator === true && sv.you && sv.you.spectator === true, 'spectator state is flagged');
  assert(sv.game && sv.game.myHand === undefined && sv.game.counts, 'spectator state carries counts, never a hand');
  assert(sv.players.length === 2 && sv.spectators.length === 2 && sv.spectators[0].name === 'Che', 'spectators are listed by name, players untouched');
  const hvJson = JSON.stringify(hv.game);
  assert(JSON.stringify(sv.game) === hvJson, 'worker-level spectator game view equals the host game view');

  // A spectator token is not a control channel.
  const badAct = await call('POST', '/api/rooms/' + code + '/action', { role: 'spectator', token: che.specToken, action: 'answer', choice: 0 });
  assert(badAct.status === 403, 'spectator game actions are refused (403)');
  const asPlayer = await call('GET', '/api/rooms/' + code + '/state?role=player&token=' + che.specToken);
  assert(asPlayer.status === 403, 'a spectator token does not pass as a player session');

  // specLeave removes exactly that spectator.
  const lv = await call('POST', '/api/rooms/' + code + '/action', { role: 'spectator', token: dung.specToken, action: 'specLeave' });
  assert(lv.data.ok === true, 'specLeave answers ok');
  const sv2 = (await call('GET', '/api/rooms/' + code + '/state?role=spectator&token=' + che.specToken)).data;
  assert(sv2.spectators.length === 1 && sv2.spectators[0].name === 'Che', 'Dung left the spectator list, Che remains');
  const dungGone = await call('GET', '/api/rooms/' + code + '/state?role=spectator&token=' + dung.specToken);
  assert(dungGone.status === 403, 'the departed spectator token is dead');

  // Takeover stamp on An's seat.
  const anState = (qs) => call('GET', '/api/rooms/' + code + '/state?role=player&token=' + an.playerToken + qs);
  const c1 = await anState('&inst=tabA&claim=1');
  assert(c1.data.ok && !c1.data.takenOver, 'the claiming instance reads its view clean');
  const c2 = await anState('&inst=tabB');
  assert(c2.data.ok && c2.data.takenOver === true, 'a different unclaimed instance is stamped takenOver');
  const blocked = await call('POST', '/api/rooms/' + code + '/action', { role: 'player', token: an.playerToken, action: 'setPref', pref: 'own', inst: 'tabB' });
  assert(blocked.data.ok === false && blocked.data.code === 'SESSION_TAKEN', 'actions from the stale instance are refused with SESSION_TAKEN');
  const c3 = await anState('&inst=tabB&claim=1');
  assert(c3.data.ok && !c3.data.takenOver, 'the newest claim takes the seat');
  const c4 = await anState('&inst=tabA');
  assert(c4.data.takenOver === true, 'the previous holder is now the stale one');
  const legacy = await anState('');
  assert(legacy.data.ok && !legacy.data.takenOver, 'an inst-less request (older build) is never stamped');
}

// ---------------------------------------------------------------------
console.log('— E. worker level: ROOM_FULL counts players + spectators —');
{
  const r = await call('POST', '/api/rooms', {});
  const code = r.data.code, host = r.data.hostToken;
  for (let i = 1; i <= 11; i++) {
    const j = (await call('POST', '/api/rooms/' + code + '/join', { name: 'N' + i })).data;
    assert(j.ok && j.seat === i, 'player N' + i + ' seated');
  }
  const twelfth = (await call('POST', '/api/rooms/' + code + '/join', { name: 'N12' })).data;
  assert(twelfth.ok && twelfth.seat === 12, 'the 12th player still fits');
  const over = (await call('POST', '/api/rooms/' + code + '/join', { name: 'N13' })).data;
  assert(over.ok === false && over.code === 'ROOM_FULL', 'the 13th join answers ROOM_FULL');
}

// ---------------------------------------------------------------------
console.log('— F. worker level: promotion on the host-run reap path —');
{
  const r = await call('POST', '/api/rooms', {});
  const code = r.data.code, host = r.data.hostToken;
  const j1 = (await call('POST', '/api/rooms/' + code + '/join', { name: 'Mot' })).data;
  const j2 = (await call('POST', '/api/rooms/' + code + '/join', { name: 'Hai' })).data;
  assert(j1.ok && j2.ok, 'two players in');
  const st = (await call('POST', '/api/rooms/' + code + '/action', { role: 'host', token: host, action: 'startGame', game: 'day-ra', hr: 1 })).data;
  assert(st.ok && st.hostRun, 'host-run engaged');
  const spec = (await call('POST', '/api/rooms/' + code + '/join', { name: 'Ba' })).data;
  assert(spec.ok && spec.spectator === true, 'Ba joins the host-run match as a spectator');
  const svMid = (await call('GET', '/api/rooms/' + code + '/state?role=spectator&token=' + spec.specToken)).data;
  assert(svMid.ok && svMid.spectator === true && svMid.phase === 'playing', 'mid-match spectator state is the playing shell');
  // The host vanishes: no beat for > 3 s, then any contact reaps.
  tick(4000);
  const hv = (await call('GET', '/api/rooms/' + code + '/state?role=host&token=' + host)).data;
  assert(hv.phase === 'results' && hv.lastGame && hv.lastGame.aborted === true, 'the dead host-run match reaped to results');
  assert(hv.players.length === 3 && hv.spectators.length === 0, 'the spectator was promoted into the roster at reap');
  const svAfter = (await call('GET', '/api/rooms/' + code + '/state?role=spectator&token=' + spec.specToken)).data;
  assert(svAfter.ok && svAfter.you && svAfter.you.seat === 3, 'the promoted spectator state IS the seat-3 player view (page upgrades itself)');
}

console.log('\nSPECTATOR-CHECK: ' + passed + ' passed');
