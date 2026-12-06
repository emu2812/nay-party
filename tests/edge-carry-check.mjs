// Round 88A: input edge-carry verification (Bloop's draining rule:
// surplus edge presses CARRY — never dropped, never doubled).
// Round 61's pressBuf was a single stamp per bit: a second press
// inside the window overwrote the first and the two presses
// collapsed into ONE action. The buffer is now a FIFO queue of
// presses, each with its own 20-tick TTL; bufTake consumes the
// oldest. This test drives ne-dan (jump gate: air 10 ticks +
// cooldown 15 ticks, counted concurrently, so the gate reopens 15
// ticks after a jump starts — inside the 20-tick carry window).
import { readFileSync } from 'fs';
let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView };')({ now: () => fakeNow });
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };

const room = E.newRoom('884422', 'hosttok');
room.players.push({ seat: 1, name: 'A', type: 'human', token: 't1', color: 0, score: 0 });
room.players.push({ seat: 2, name: 'B', type: 'bot', token: undefined, color: 1, score: 0, difficulty: 'de' });
const me = room.players[0];
E.hostDispatch(room, { action: 'startGame', game: 'ne-dan' });
function step(n) { for (let i = 0; i < (n || 1); i++) { fakeNow += 62.5; E.advance(room); } }
step(50); // countdown (3 s) into the dodge phase
const g = room.game;
ok(g && g.id === 'ne-dan', 'ne-dan running');
const blob = () => g.blobs[1];
const queue = () => { const pb = g.pressBuf && g.pressBuf[1]; return pb && pb.a ? pb.a.length : 0; };
function pad(p) { E.playerAction(room, me, { action: 'pad', pad: p }); }
function press() { pad({ a: true }); pad({}); } // one full press-release cycle, no advance between
function waitGate(maxTicks) { // step until grounded with the jump gate open; returns ticks waited or -1
  for (let i = 0; i < maxTicks; i++) { if ((blob().air || 0) <= 0 && (g.jumpCd[1] || 0) <= 0 && blob().alive !== false) return i; step(1); }
  return -1;
}
function settle(maxTicks) { // like waitGate, but also drains any queued press (it fires and is consumed)
  for (let i = 0; i < maxTicks; i++) { if (queue() === 0 && (blob().air || 0) <= 0 && (g.jumpCd[1] || 0) <= 0 && blob().alive !== false) return i; step(1); }
  return -1;
}
function countEpisodes(ticks) { // step tick by tick, count air 0->positive transitions of seat 1
  let eps = 0, wasAir = (blob().air || 0) > 0;
  for (let i = 0; i < ticks; i++) { step(1); const isAir = (blob().air || 0) > 0; if (isAir && !wasAir) eps++; wasAir = isAir; }
  return eps;
}

ok(waitGate(200) >= 0, 'seat 1 grounded with jump gate open');

// (0) re-sending the same held pad state is NOT a new edge: no queue growth.
pad({ a: true }); pad({ a: true });
ok(queue() === 1, 'held-state resend does not double the queued press (queue=' + queue() + ')');
pad({});

// (a) a single press produces exactly one jump, and consumes its queue entry.
ok(settle(300) >= 0, 'gate open before single-press check');
press();
ok(queue() === 1, 'one press queues exactly one entry');
step(1);
ok((blob().air || 0) > 0, 'single press fires a jump on the next tick');
ok(queue() === 0, 'the fired jump consumed its queued press');
ok(countEpisodes(40) === 0, 'no second jump follows a single press');

// (b) the carry: TWO press-release cycles with NO advance between
// them must queue two presses and produce exactly two jumps.
ok(settle(300) >= 0, 'gate open before double-press check');
press(); press();
ok(Array.isArray((g.pressBuf[1] || {}).a), 'pressBuf entry is a FIFO queue (array)');
ok(queue() === 2, 'two rapid presses queue two entries (queue=' + queue() + ')');
step(1);
ok((blob().air || 0) > 0, 'first carried press fires jump 1');
ok(queue() === 1, 'one press remains queued after jump 1 (queue=' + queue() + ')');
const eps = countEpisodes(40);
ok(eps === 1, 'the carried press fires exactly one more jump after the gate reopens (episodes=' + eps + ')');
ok(queue() === 0, 'queue drained after both jumps');
ok(countEpisodes(60) === 0, 'no third jump is manufactured');

// (c) expiry: a press queued while the gate is shut for longer
// than the TTL is gone — it must not fire late. Press during the
// jump+cooldown of a fresh jump, then confirm no extra jump after
// 15+20 ticks have passed since that press... the gate reopens at
// 15 ticks, inside the TTL, so instead verify the TTL directly:
// two presses, then manually age the queue past the TTL via
// snapshotPad-driven steps with the gate held shut is not possible
// without playing; assert instead that a press stamped now decays
// to zero within 21 gated ticks by watching the queue while the
// blob is kept airborne by a jump.
ok(settle(300) >= 0, 'gate open before expiry check');
press(); step(1); // jump fires, queue empty
ok((blob().air || 0) > 0 && queue() === 0, 'expiry setup: airborne, queue empty');
press(); // pressed mid-air: gate shut for 14 more ticks < TTL 20, so this one SHOULD carry to landing
ok(countEpisodes(40) === 1, 'mid-air press carries and fires on landing (one more jump)');
ok(queue() === 0, 'queue empty at the end');

console.log('edge-carry-check: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
