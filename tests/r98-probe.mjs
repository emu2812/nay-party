// Round 98 equivalence probe: wall-clock physics metrics per real-time
// game, measured through the public worker harness (fake DO + fake
// clock, one state read per 1/60s of fake time). The SAME probe runs
// on the 62.5ms build (baseline) and the 60Hz build: every metric is
// in wall-clock units (u, u/s, ms), so before/after are comparable.
// Usage: node tests/r98-probe.mjs [gameId ...]   (default: all)
import worker, { RoomStore } from '../worker.mjs';

let now = 1700000000000;
Date.now = () => now;
const STEP = 1000 / 60;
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
const env = { ROOMS: new KVStub(), ROOMS_DO: new RoomNamespaceFake() };
const ctx = { waitUntil() {} };

async function call(method, path, body) {
  const req = new Request('https://test' + path, {
    method, headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, ctx);
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  return { status: res.status, data };
}
function driver(code, host) {
  return {
    code, host,
    state: async () => (await call('GET', '/api/rooms/' + code + '/state?role=host&token=' + host)).data,
    act: async (b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'host', token: host }, b))).data,
    join: async (name) => (await call('POST', '/api/rooms/' + code + '/join', { name })).data,
    pAct: async (tok, b) => (await call('POST', '/api/rooms/' + code + '/action', Object.assign({ role: 'player', token: tok }, b))).data,
  };
}
async function newDrv() { const c = (await call('POST', '/api/rooms', {})).data; return driver(c.code, c.hostToken); }
// Advance fake time by ms in 1/60s reads; optional per-read callback.
async function stepMs(drv, ms, cb) {
  let v = null;
  const n = Math.round(ms / STEP);
  for (let i = 0; i < n; i++) { tick(STEP); v = await drv.state(); if (cb) { const r = cb(v); if (r !== undefined) return r; } }
  return v;
}
async function untilPhase(drv, phase, capMs) {
  const cap = Math.round((capMs || 20000) / STEP);
  for (let i = 0; i < cap; i++) {
    tick(STEP);
    const v = await drv.state();
    if (v.game && v.game.phase === phase) return v;
  }
  throw new Error('timeout waiting phase ' + phase);
}
async function startGame(game, names) {
  const drv = await newDrv();
  const toks = {};
  for (const nm of names) { const j = await drv.join(nm); toks[nm] = j.playerToken; }
  await drv.act({ action: 'startGame', game });
  return { drv, toks };
}
const out = {};
function report(game, metric, value) {
  out[game] = out[game] || {};
  out[game][metric] = typeof value === 'number' ? Math.round(value * 1000) / 1000 : value;
}
// Hold a pad from before the phase starts, measure dx over ms.
async function runDx(game, phase, seatName, pad, ms, getPos) {
  const { drv, toks } = await startGame(game, ['Mot', 'Hai']);
  await drv.pAct(toks[seatName], { action: 'pad', pad });
  let v = await untilPhase(drv, phase);
  const p0 = getPos(v);
  v = await stepMs(drv, ms);
  const p1 = getPos(v);
  return { dx: p1.x - p0.x, dy: p1.y - p0.y, path: null, p0, p1 };
}
async function runPath(game, phase, seatName, pad, ms, getPos) {
  const { drv, toks } = await startGame(game, ['Mot', 'Hai']);
  await drv.pAct(toks[seatName], { action: 'pad', pad });
  let v = await untilPhase(drv, phase);
  let prev = getPos(v), path = 0;
  v = await stepMs(drv, ms, (s) => { const p = getPos(s); if (p) { path += Math.hypot(p.x - prev.x, p.y - prev.y); prev = p; } });
  return path;
}
const blobPos = (seat) => (v) => v.game.blobs && v.game.blobs[seat];

const scenarios = {
  // Đẩy Ra: run speed (STEP_X per tick) over 2000ms.
  'day-ra': async () => {
    const r = await runDx('day-ra', 'arena', 'Mot', { r: true }, 2000, blobPos(1));
    report('day-ra', 'dx2000', r.dx);
  },
  // Cướp Sao: same blob family.
  'cuop-sao': async () => {
    const r = await runDx('cuop-sao', 'steal', 'Mot', { r: true }, 2000, blobPos(1));
    report('cuop-sao', 'dx2000', r.dx);
  },
  // Né Đạn: run speed + laser warn duration + jump air time.
  'ne-dan': async () => {
    const r = await runDx('ne-dan', 'dodge', 'Mot', { r: true }, 2000, blobPos(1));
    report('ne-dan', 'dx2000', r.dx);
    // laser warn->fire duration: watch lasers from a fresh game
    const { drv } = await startGame('ne-dan', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'dodge');
    let warnStart = null, warnMs = null;
    for (let i = 0; i < Math.round(30000 / STEP) && warnMs === null; i++) {
      tick(STEP); v = await drv.state();
      const ls = (v.game && v.game.lasers) || [];
      const w = ls.find((L) => L.state === 'warn');
      if (w && warnStart === null) warnStart = now;
      if (warnStart !== null && ls.some((L) => L.state === 'fire')) warnMs = now - warnStart;
    }
    report('ne-dan', 'laserWarnMs', warnMs);
    // jump air: press a, measure time blob.air > 0 (or until it clears)
    const j = await startGame('ne-dan', ['Mot', 'Hai']);
    let jv = await untilPhase(j.drv, 'dodge');
    await j.drv.pAct(j.toks.Mot, { action: 'pad', pad: { a: true } });
    let airMs = null, t0 = null;
    for (let i = 0; i < Math.round(4000 / STEP); i++) {
      tick(STEP); jv = await j.drv.state();
      const air = jv.game.blobs[1].air || 0;
      if (air > 0 && t0 === null) t0 = now;
      if (t0 !== null && air <= 0) { airMs = now - t0; break; }
    }
    report('ne-dan', 'jumpAirMs', airMs);
  },
  // Giữ Vương Miện: run speed (non-holder at start).
  'giu-vuong-mien': async () => {
    const r = await runDx('giu-vuong-mien', 'crown', 'Mot', { r: true }, 2000, blobPos(1));
    report('giu-vuong-mien', 'dx2000', r.dx);
  },
  // Chung Một Thân: the r-owner holds r -> shared blob dx.
  'chung-mot-than': async () => {
    const { drv, toks } = await startGame('chung-mot-than', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'shared');
    const owners = v.game.owners;
    const rSeat = owners && owners.r;
    const name = rSeat === 1 ? 'Mot' : 'Hai';
    const x0 = v.game.shared.x;
    await drv.pAct(toks[name], { action: 'pad', pad: { r: true } });
    v = await stepMs(drv, 2000);
    report('chung-mot-than', 'dx2000', v.game.shared.x - x0);
  },
  // Đẩy Hộp: blob path speed (crate pushes are level-dependent; the
  // blob's own locomotion is the rate-sensitive part) + crate dx if the
  // scripted push connects.
  'day-hop': async () => {
    const path = await runPath('day-hop', 'box', 'Mot', { r: true }, 1500, blobPos(1));
    report('day-hop', 'path1500', path);
  },
  // Xe Tăng: drive dx + shell speed.
  'xe-tank': async () => {
    const r = await runDx('xe-tank', 'tank', 'Mot', { r: true }, 2000, blobPos(1));
    report('xe-tank', 'dx2000', r.dx);
    const { drv, toks } = await startGame('xe-tank', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'tank');
    await drv.pAct(toks.Mot, { action: 'pad', pad: { r: true } });
    v = await stepMs(drv, 300);
    await drv.pAct(toks.Mot, { action: 'pad', pad: {} });
    await drv.pAct(toks.Mot, { action: 'pad', pad: { a: true } });
    let sh0 = null, sh1 = null;
    for (let i = 0; i < Math.round(1500 / STEP); i++) {
      tick(STEP); v = await drv.state();
      const sh = (v.game.shells || [])[0]; // only P1 fires in this scenario
      if (sh && !sh0) { sh0 = { x: sh.x, t: now }; }
      if (sh0 && sh && now - sh0.t >= 500) { sh1 = { x: sh.x, t: now }; break; }
    }
    await drv.pAct(toks.Mot, { action: 'pad', pad: {} });
    if (sh0 && sh1) report('xe-tank', 'shellSpeed', (sh1.x - sh0.x) / ((sh1.t - sh0.t) / 1000));
  },
  // Đặt Bom: locomotion path length over 1500ms (corner spawn: r+d).
  'dat-bom': async () => {
    const path = await runPath('dat-bom', 'bomber', 'Mot', { r: true, d: true }, 1500, blobPos(1));
    report('dat-bom', 'path1500', path);
  },
  // Thủ Thành: defender path speed + slime approach speed.
  'thu-thanh': async () => {
    const path = await runPath('thu-thanh', 'defend', 'Mot', { r: true }, 1500, blobPos(1));
    report('thu-thanh', 'path1500', path);
    const { drv } = await startGame('thu-thanh', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'defend');
    let d0 = null, d1 = null, id0 = null, t0 = null;
    for (let i = 0; i < Math.round(30000 / STEP); i++) {
      tick(STEP); v = await drv.state();
      const sl = (v.game.slimes || [])[0];
      if (sl && d0 === null) { d0 = Math.hypot(sl.x, sl.y); id0 = sl.id; t0 = now; }
      if (d0 !== null && now - t0 >= 2000) {
        const s2 = (v.game.slimes || []).find((s) => s.id === id0);
        if (s2) d1 = Math.hypot(s2.x, s2.y);
        break;
      }
    }
    report('thu-thanh', 'slimeApproach2s', d0 !== null && d1 !== null ? d0 - d1 : null);
  },
  // Người Que: run dx over 1000ms (platform) — apex/air live in discrim.
  'nguoi-que': async () => {
    const r = await runDx('nguoi-que', 'fight', 'Mot', { r: true }, 1000, blobPos(1));
    report('nguoi-que', 'dx1000', r.dx);
  },
  // Đền Lửa Nước: covered by discrim (apex/air/run). Nothing extra.
  'den-lua-nuoc': async () => { report('den-lua-nuoc', 'see', 'discrim'); },
  // Đua Máy Bay: velocity build-up (acc/friction/maxV are the rate-
  // sensitive core) sampled at fixed wall times + dx over 3000ms.
  // vx is stored per-tick: TICK_MS env tells the probe the build's
  // tick so it can print true u/s (62.5 baseline, 16.667 after).
  'dua-may-bay': async () => {
    const tickMs = Number(process.env.TICK_MS || 62.5);
    const { drv, toks } = await startGame('dua-may-bay', ['Mot', 'Hai']);
    await drv.pAct(toks.Mot, { action: 'pad', pad: { r: true } });
    let v = await untilPhase(drv, 'fly');
    const x0 = v.game.blobs[1].x;
    // Round 98 probe fix: a single-tick vx sample is noise (trackEnd
    // delta includes separation pushes/clamps). Mean |vx| over the
    // 1000-2000ms window instead. Analytic old-build expectation for
    // this window: ~13.25 u/s (vx caps at 0.85/tick from ~tick 22).
    const vxSamples = []; const t0 = now;
    v = await stepMs(drv, 3000, (s) => {
      const el = now - t0;
      if (el >= 1000 && el <= 2000) vxSamples.push(Math.abs(s.game.blobs[1].vx) * 1000 / tickMs);
    });
    const vx1000 = vxSamples.length ? Math.round(vxSamples.reduce((a, b) => a + b, 0) / vxSamples.length * 100) / 100 : null;
    report('dua-may-bay', 'dx3000', v.game.blobs[1].x - x0);
    report('dua-may-bay', 'vx1000us', vx1000);
  },
  // Đá Bóng: run dx 1000ms + jump air/apex (soccer gravity family).
  'da-bong': async () => {
    const r = await runDx('da-bong', 'soccer', 'Mot', { r: true }, 1000, blobPos(1));
    report('da-bong', 'dx1000', r.dx);
    const { drv, toks } = await startGame('da-bong', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'soccer');
    const y0 = v.game.blobs[1].y;
    await drv.pAct(toks.Mot, { action: 'pad', pad: { u: true } });
    let minY = y0, airMs = null, t0 = null;
    for (let i = 0; i < Math.round(4000 / STEP); i++) {
      tick(STEP); v = await drv.state();
      const b = v.game.blobs[1];
      if (b.y < minY) minY = b.y;
      if (!b.ground && t0 === null) t0 = now;
      if (t0 !== null && b.ground) { airMs = now - t0; break; }
    }
    report('da-bong', 'jumpApex', y0 - minY);
    report('da-bong', 'jumpAirMs', airMs);
  },
  // Ếch Ộp: run dx (vx snaps to FROG_RUN) + hop apex/air.
  'ech-op': async () => {
    const frogPos = (v) => v.game.frogs && v.game.frogs[1];
    const { drv, toks } = await startGame('ech-op', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'frog');
    const x0 = frogPos(v).x;
    await drv.pAct(toks.Mot, { action: 'pad', pad: { r: true } });
    v = await stepMs(drv, 1000);
    report('ech-op', 'dx1000', frogPos(v).x - x0);
    await drv.pAct(toks.Mot, { action: 'pad', pad: {} });
    v = await stepMs(drv, 300);
    const y0 = frogPos(v).y;
    // jump bit: try 'a' first, fall back to 'u'
    let jumped = false;
    for (const bit of ['a', 'u']) {
      await drv.pAct(toks.Mot, { action: 'pad', pad: { [bit]: true } });
      tick(STEP); v = await drv.state();
      await drv.pAct(toks.Mot, { action: 'pad', pad: {} });
      if (!frogPos(v).ground || frogPos(v).vy < 0) { jumped = true; break; }
    }
    let minY = frogPos(v).y, airMs = null; const t0 = now;
    if (jumped) {
      for (let i = 0; i < Math.round(4000 / STEP); i++) {
        tick(STEP); v = await drv.state();
        const f = frogPos(v);
        if (f.y < minY) minY = f.y;
        if (f.ground) { airMs = now - t0; break; }
      }
    }
    report('ech-op', 'hopApex', y0 - minY);
    report('ech-op', 'hopAirMs', airMs);
  },
  // Chèo Thuyền: already wall-clock (ROW_BEAT_MS) — distance after 10
  // perfect beats by both humans.
  'cheo-thuyen': async () => {
    const { drv, toks } = await startGame('cheo-thuyen', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'row');
    const rowStart = v.game.rowStart;
    for (let k = 0; k < 10; k++) {
      const target = rowStart + k * 1000;
      while (now < target) { tick(Math.min(STEP, target - now)); v = await drv.state(); }
      await drv.pAct(toks.Mot, { action: 'tap' });
      await drv.pAct(toks.Hai, { action: 'tap' });
    }
    v = await stepMs(drv, 1300);
    report('cheo-thuyen', 'distance10beats', v.game.distance);
  },
  // Đại Bác: shell flight at angle 45 / power 60 — flight ms + range.
  'can-goc': async () => {
    const { drv, toks } = await startGame('can-goc', ['Mot', 'Hai']);
    let v = await untilPhase(drv, 'aim');
    const seat = v.game.turn;
    const name = seat === 1 ? 'Mot' : 'Hai';
    await drv.pAct(toks[name], { action: 'setAim', angle: 45, power: 60, face: 1 });
    const c0 = v.game.cannons[seat];
    await drv.pAct(toks[name], { action: 'pad', pad: { a: true } });
    // Terrain and wind are random per match, so total flight/range are
    // NOT reproducible; the vertical arc (vy0 + gravity) is: apex
    // height and time-to-apex are measured instead.
    let apexH = null, tApex = null; const t0 = now;
    let minY = Infinity, seen = false;
    for (let i = 0; i < Math.round(12000 / STEP); i++) {
      tick(STEP); v = await drv.state();
      const sh = v.game.shell;
      if (sh) {
        seen = true;
        if (sh.y < minY) { minY = sh.y; tApex = now - t0; }
      }
      if (seen && !sh) break;
    }
    report('can-goc', 'apexH', minY === Infinity ? null : (c0.y - minY));
    report('can-goc', 'tApexMs', tApex);
  },
};

const wanted = process.argv.slice(2);
for (const gid of Object.keys(scenarios)) {
  if (wanted.length && !wanted.includes(gid)) continue;
  try { await scenarios[gid](); }
  catch (e) { out[gid] = { ERROR: String(e && e.message || e) }; }
}
console.log(JSON.stringify(out, null, 1));
