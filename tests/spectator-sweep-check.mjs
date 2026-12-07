// Spectator secrecy SWEEP — every game in the catalogue (25).
// Round 92 proved the spectator projection for the two secret games
// (ma-soi, tien-len) in tests/spectator-check.mjs. This sweep extends
// the same gate to ALL 25 games: for each game it builds a realistic
// MID-MATCH room (driven with real player actions until per-seat
// private state exists, where the game has any), then asserts:
//   1. buildView(room,'spectator',null).game DEEP-EQUALS the host
//      public game view (and players / lastGame / standings match).
//   2. The spectator view carries NO host-only attachments
//      (locals / localViews / myView / ack).
//   3. A recursive key scan of the spectator game view finds NONE of
//      the per-seat private keys that gameView's seat branches can
//      emit (the union list below was grepped from every seat-gated
//      branch of gameView in src/engine2.mjs — not just ma-soi /
//      tien-len), and none of the raw secret containers (hands,
//      wolf, botPlan, inputs, votes...).
//   4. Contrast: for games WITH seat-gated fields, at least one real
//      player's own view DOES carry them (the branch is live, the
//      spectator branch is not just an empty game).
//   5. Game-specific VALUE scans: tien-len hands never serialise,
//      ma-soi alive roles / night picks never serialise pre-wolfEnd,
//      do-vui correct answer + chosen answers never serialise before
//      the reveal.
// Run: node tests/spectator-sweep-check.mjs
import { readFileSync } from 'node:fs';

let src = '';
for (const f of ['engine1.mjs', 'engine2.mjs']) src += readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/^export /gm, '') + '\n';
let fakeNow = 1000000;
const E = new Function('Date', src + '\nreturn { newRoom, hostDispatch, playerAction, advance, buildView, GAMES };')({ now: () => fakeNow });

let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error('ASSERT FAILED: ' + label);
  passed += 1;
  console.log('  ok -', label);
}
function step(room, ms) { const end = fakeNow + ms; while (fakeNow < end) { fakeNow += 62.5; E.advance(room); } }
function stepUntil(room, pred, maxMs, label) {
  let used = 0;
  while (!pred(room) && used < maxMs) { step(room, 500); used += 500; }
  if (!pred(room)) throw new Error('stepUntil timeout: ' + label);
}
function mkRoom(game, nHumans, nBots) {
  fakeNow = 1000000;
  const room = E.newRoom('777777', 'hosttok');
  for (let i = 1; i <= nHumans; i++) room.players.push({ seat: i, name: 'P' + i, type: 'human', token: 't' + i, score: 0 });
  for (let i = 1; i <= (nBots || 0); i++) room.players.push({ seat: nHumans + i, name: 'Máy' + i, type: 'bot', difficulty: 'vua', score: 0 });
  E.hostDispatch(room, { action: 'startGame', game });
  step(room, 3300); // past the 3-2-1 countdown
  return room;
}
function act(room, seat, body) {
  const p = room.players.find((x) => x.seat === seat);
  return E.playerAction(room, p, body);
}
function keysDeep(o, set) {
  if (o && typeof o === 'object') for (const k of Object.keys(o)) { set.add(k); keysDeep(o[k], set); }
  return set;
}

// Every key a gameView seat branch can emit (grepped from all
// `if (seat)` / `if (seat != null)` blocks in src/engine2.mjs
// gameView, 2026-12-07), plus the host-only view attachments.
const SEAT_KEYS = [
  'mine', 'myStreak', // do-vui, cuop-sao, cheo-thuyen
  'myCrown', // giu-vuong-mien
  'myDirs', // chung-mot-than
  'myRole', 'myAlive', 'wolfTeam', 'myWolfVote', 'wolfVotesIn', 'myGuardPick', 'myGuardLast',
  'mySeerPick', 'mySeerNotes', 'mySaveLeft', 'myPoisonLeft', 'myWitchSave', 'myWitchPoison',
  'myWitchDone', 'wolvesIn', 'myVictim', // ma-soi
  'myTurn', 'myLegal', // ca-ngua, co-caro, co-vua, o-an-quan, co-hum, chieu-tuong, can-goc
  'myGate', // dua-may-bay
  'myColor', // co-vua
  'mySide', 'myMoves', // o-an-quan, co-hum, chieu-tuong
  'myHand', 'myPassed', 'mustInclude3', 'myRank', // tien-len
  'myDmg', // nguoi-que
  'myEl', 'myHome', // den-lua-nuoc
  'myTeam', // da-bong
  'myState', 'myCarrierSeat', 'myPassengerSeat', 'myDoor', // ech-op
  'myCannon', 'myWeapon', 'myAmmo', // can-goc
];
// Raw server-side secret containers that must never serialise into
// ANY view (they live on room.game, not in gameView's output).
const CONTAINER_KEYS = ['hands', 'wolf', 'botPlan', 'inputs', 'votes', 'seerNotes', 'wolfVotes', 'guardPick', 'seerPick', 'witch', 'correct', 'choice'];
const ALL_SCAN_KEYS = SEAT_KEYS.concat(CONTAINER_KEYS);

// Which seat-gated keys each game actually has (from the same grep).
// Games absent here have NO per-seat private fields in gameView.
const PRIVATE_KEYS = {
  'do-vui': ['mine', 'myStreak'],
  'cuop-sao': ['mine'],
  'giu-vuong-mien': ['mine', 'myCrown'],
  'chung-mot-than': ['myDirs'],
  'cheo-thuyen': ['mine', 'mySplash'],
  'ma-soi': ['myRole', 'myAlive'],
  'ca-ngua': ['myTurn', 'myLegal'],
  'tien-len': ['myHand', 'myTurn', 'myPassed', 'mustInclude3', 'myRank'],
  'co-vua': ['myColor', 'myLegal'],
  'co-caro': ['myTurn'],
  'o-an-quan': ['myTurn', 'mySide', 'myMoves'],
  'co-hum': ['mySide', 'myLegal'],
  'chieu-tuong': ['mySide', 'myLegal'],
  'dua-may-bay': ['myGate'],
  'nguoi-que': ['myDmg'],
  'den-lua-nuoc': ['myEl', 'myHome'],
  'da-bong': ['myTeam'],
  'ech-op': ['myState', 'myCarrierSeat', 'myPassengerSeat', 'myDoor'],
  'can-goc': ['myTurn', 'myCannon', 'myWeapon', 'myAmmo'],
};
const HUMANS = { 'ma-soi': 6, 'tien-len': 4, 'do-vui': 3, 'ca-ngua': 3, 'co-vua': 2, 'co-caro': 2, 'o-an-quan': 2, 'co-hum': 2, 'chieu-tuong': 2, 'cheo-thuyen': 4, 'ech-op': 3 };
const BOTS = { 'do-vui': 1, 'day-ra': 1, 'thu-thanh': 1 };

const table = [];
function sweep(room, gameId, phaseLabel, opts) {
  opts = opts || {};
  const spec = E.buildView(room, 'spectator', null);
  const host = E.buildView(room, 'host', null);
  const tag = gameId + ' @ ' + phaseLabel;
  assert(spec.spectator === true && spec.you && spec.you.spectator === true, tag + ': spectator view flagged');
  assert(!!spec.game && !!host.game, tag + ': both views carry a game');
  assert(JSON.stringify(spec.game) === JSON.stringify(host.game), tag + ': spectator game DEEP-EQUALS host game');
  assert(JSON.stringify(spec.players) === JSON.stringify(host.players), tag + ': players list equals host');
  assert(JSON.stringify(spec.lastGame) === JSON.stringify(host.lastGame), tag + ': lastGame equals host');
  assert(JSON.stringify(spec.standings) === JSON.stringify(host.standings), tag + ': standings equal host');
  // Whole-view equality after stripping exactly the fields that
  // differ BY DESIGN: 'you' (null vs {spectator:true}), the
  // 'spectator' flag itself, and the host-only attachments. This
  // also covers gap / bubble / games / playlist / screen / mode.
  const strip = (v, drop) => { const c = Object.assign({}, v); for (const k of drop) delete c[k]; return JSON.stringify(c); };
  assert(strip(spec, ['you', 'spectator']) === strip(host, ['you', 'locals', 'localViews', 'myView']), tag + ': WHOLE spectator view equals host view (minus by-design fields)');
  assert(spec.localViews === undefined && spec.myView === undefined && spec.locals === undefined && spec.ack === undefined, tag + ': no host-only attachments (locals/localViews/myView/ack)');
  const keys = keysDeep(spec.game, new Set());
  const scanKeys = opts.scanKeys || ALL_SCAN_KEYS;
  for (const k of scanKeys) assert(!keys.has(k), tag + ': spectator game has no key "' + k + '"');
  // Contrast: a real player's own view carries this game's private
  // kit (when it has one) — proving private state exists server-side
  // and the seat branch is live while the spectator branch is not.
  const priv = PRIVATE_KEYS[gameId] || [];
  if (priv.length) {
    let found = null;
    for (const p of room.players) {
      if (p.type !== 'human') continue;
      const own = E.buildView(room, 'player', p.seat);
      const ok = keysDeep(own.game, new Set());
      const hit = priv.filter((k) => ok.has(k));
      if (hit.length) { found = { seat: p.seat, hit }; break; }
    }
    assert(!!found, tag + ': contrast — a player view DOES carry private keys (' + priv.join('/') + ')' + (found ? ' for seat ' + found.seat : ''));
  }
  table.push({ game: gameId, phase: phaseLabel, priv: priv.length ? 'Y' : 'N', scanned: scanKeys.length });
  return spec;
}

// Games whose only input is the gamepad: hold a direction + button
// for a couple of seconds so pads / intents / positions are live.
const PAD_GAMES = ['day-ra', 'ne-dan', 'cuop-sao', 'giu-vuong-mien', 'xe-tank', 'dat-bom', 'thu-thanh', 'nguoi-que', 'da-bong', 'dua-may-bay', 'chung-mot-than', 'day-hop', 'den-lua-nuoc', 'ech-op', 'cheo-thuyen'];
function drivePad(room) {
  act(room, 1, { action: 'pad', pad: { r: true, a: true } });
  act(room, 2, { action: 'pad', pad: { l: true, b: true } });
  step(room, 2000);
}

for (const gameId of Object.keys(E.GAMES)) {
  console.log('— ' + gameId + ' —');
  const room = mkRoom(gameId, HUMANS[gameId] || 3, BOTS[gameId] || 0);
  const g = room.game;
  assert(g && g.id === gameId && room.phase === 'playing', gameId + ': match running after countdown (phase ' + (g && g.phase) + ')');

  if (PAD_GAMES.includes(gameId)) drivePad(room);

  if (gameId === 'do-vui') {
    assert(g.phase === 'question', 'do-vui: question phase reached');
    assert(g.current && Number.isInteger(g.current.correct), 'do-vui: ground truth — a correct answer exists server-side');
    const botSeat = room.players.find((p) => p.type === 'bot').seat;
    assert(g.botPlan[botSeat] && Number.isInteger(g.botPlan[botSeat].choice), 'do-vui: ground truth — the bot plan (a secret future answer) exists');
    act(room, 1, { action: 'answer', choice: 2 });
    assert(g.inputs[1] && g.inputs[1].choice === 2, 'do-vui: ground truth — seat 1 has a secret submitted answer');
    const spec = sweep(room, gameId, 'question');
    const sj = JSON.stringify(spec.game);
    assert(!sj.includes('"correct"'), 'do-vui @ question: the correct-answer index never serialises');
    assert(spec.game.answered && spec.game.answered[1] === true, 'do-vui @ question: only the answered FLAG is public');
    stepUntil(room, (r) => !r.game || r.game.phase === 'reveal', 30000, 'do-vui reveal');
    if (room.game && room.game.phase === 'reveal') {
      // At reveal the choices ARE public by design (g.reveal) — scan
      // only the seat-gated keys there, not the container list.
      sweep(room, gameId, 'reveal', { scanKeys: SEAT_KEYS });
    }
  } else if (gameId === 'ma-soi') {
    assert(g.phase === 'night' && g.wolf, 'ma-soi: night phase, roles dealt');
    const w = g.wolf;
    const byRole = {};
    for (const p of room.players) byRole[w.roles[p.seat]] = p.seat;
    const wolfSeat = room.players.find((p) => w.roles[p.seat] === 'soi').seat;
    const victim = room.players.find((p) => w.roles[p.seat] !== 'soi').seat;
    // EVERY living wolf votes: the pack vote is only complete (and
    // the witch's wolves-in gate only opens) when all wolves are in.
    for (const p of room.players) if (w.roles[p.seat] === 'soi') act(room, p.seat, { action: 'wolfVote', seat: victim });
    if (byRole['bao-ve']) act(room, byRole['bao-ve'], { action: 'wolfGuard', seat: victim });
    // The seer must scry SOMEONE ELSE: the engine rejects a self-scry
    // ('Không soi được người này.', target === seat) — when the seer
    // happened to be the lowest-seated non-wolf, the old line targeted
    // the victim == the seer herself and the ground-truth assert below
    // failed ~1 run in 3, aborting the sweep before the 17 games after
    // ma-soi were ever checked. Scry a wolf instead: always legal,
    // and the note it writes is the secret this sweep exists to hide.
    if (byRole['tien-tri']) act(room, byRole['tien-tri'], { action: 'wolfSeer', seat: wolfSeat });
    if (byRole['phu-thuy']) act(room, byRole['phu-thuy'], { action: 'wolfWitch', save: true });
    assert(Object.keys(w.wolfVotes).length >= 1, 'ma-soi: ground truth — a secret wolf vote exists');
    if (byRole['tien-tri']) assert(Object.keys(w.seerNotes[byRole['tien-tri']] || {}).length >= 1, 'ma-soi: ground truth — seer notes exist');
    const spec = sweep(room, gameId, 'night');
    const sj = JSON.stringify(spec.game);
    for (const roleName of ['"soi"', '"dan"', '"bao-ve"', '"tien-tri"', '"phu-thuy"', '"tho-san"']) {
      assert(!sj.includes(roleName), 'ma-soi @ night: no role value serialises (' + roleName + ')');
    }
    // Drive to the day vote: ballots are secret until the execution.
    stepUntil(room, (r) => !r.game || r.game.phase === 'vote' || r.game.phase === 'wolfEnd', 300000, 'ma-soi vote');
    if (room.game && room.game.phase === 'vote') {
      const alive = room.players.filter((p) => room.game.wolf.alive[p.seat]);
      const voter = alive[0], target = alive[1];
      act(room, voter.seat, { action: 'vote', seat: target.seat });
      assert(room.game.votes[voter.seat] === target.seat, 'ma-soi: ground truth — a secret ballot exists');
      const specV = sweep(room, gameId, 'vote');
      assert(specV.game.voted && specV.game.voted[voter.seat] === true, 'ma-soi @ vote: only the voted FLAG is public, never the target');
    } else {
      console.log('  (ma-soi ended before a vote phase — night sweep stands)');
    }
  } else if (gameId === 'tien-len') {
    // TỚI TRẮNG: the engine ends the match at the deal when a hand is
    // unbeatable (engine2 tlInstantWin) — ~1 deal in 16 — leaving
    // phase 'tlWin' with no 'cards' phase to sweep. That is a real
    // rule, not a leak; re-deal until a normal deal lands.
    let tlRoom = room, tlG = g, tl = g.tl, deals = 0;
    while ((!tl || tlG.phase !== 'cards') && deals < 40) { tlRoom = mkRoom(gameId, HUMANS[gameId] || 3, BOTS[gameId] || 0); tlG = tlRoom.game; tl = tlG.tl; deals += 1; }
    assert(tl && tlG.phase === 'cards', 'tien-len: cards dealt');
    const leader = tlRoom.players.find((p) => (tl.hands[p.seat] || []).includes(0));
    assert(!!leader, 'tien-len: ground truth — someone holds the 3♠');
    act(tlRoom, leader.seat, { action: 'play', cards: [0] });
    assert(tl.table && tl.table.cards.includes(0), 'tien-len: the opening play is on the table (public)');
    const spec = sweep(tlRoom, gameId, 'cards');
    const sj = JSON.stringify(spec.game);
    for (const p of tlRoom.players) {
      const hand = tl.hands[p.seat];
      assert(spec.game.counts[p.seat] === hand.length, 'tien-len: public count matches hand size for seat ' + p.seat);
      const sorted = JSON.stringify(hand.slice().sort((a, b) => a - b));
      const dealt = JSON.stringify(hand);
      assert(!sj.includes(sorted) && !sj.includes(dealt), 'tien-len: seat ' + p.seat + ' full hand never serialises');
    }
  } else if (gameId === 'ca-ngua') {
    if (g.phase === 'roll') { act(room, g.ng.turn, { action: 'roll' }); step(room, 300); }
    sweep(room, gameId, g.phase);
  } else if (gameId === 'co-vua') {
    const own = E.buildView(room, 'player', g.ch.turn);
    const m = own.game.myLegal && own.game.myLegal[0];
    assert(!!m, 'co-vua: ground truth — legal moves exist for the side to move');
    act(room, g.ch.turn, { action: 'chessMove', from: m.from, to: m.to, promo: m.promo || undefined });
    sweep(room, gameId, g.phase);
  } else if (gameId === 'co-caro') {
    act(room, g.cr.turn, { action: 'caroMove', cell: 112 });
    sweep(room, gameId, g.phase);
  } else if (gameId === 'o-an-quan') {
    const own = E.buildView(room, 'player', g.oq.turn);
    const m = own.game.myMoves && own.game.myMoves[0];
    assert(!!m, 'o-an-quan: ground truth — legal moves exist');
    act(room, g.oq.turn, { action: 'oaqMove', cell: m.cell, dir: m.dir });
    sweep(room, gameId, g.phase);
  } else if (gameId === 'co-hum') {
    const own = E.buildView(room, 'player', g.hm.turn);
    const m = own.game.myLegal && own.game.myLegal[0];
    assert(!!m, 'co-hum: ground truth — legal moves exist');
    act(room, g.hm.turn, { action: 'humMove', from: m.from, to: m.to });
    sweep(room, gameId, g.phase);
  } else if (gameId === 'chieu-tuong') {
    const own = E.buildView(room, 'player', g.ct.turn);
    const m = own.game.myLegal && own.game.myLegal[0];
    assert(!!m, 'chieu-tuong: ground truth — legal moves exist');
    act(room, g.ct.turn, { action: 'ctMove', from: m.from, to: m.to });
    sweep(room, gameId, g.phase);
  } else if (gameId === 'can-goc') {
    if (g.phase === 'aim' && g.turnSeat != null) {
      act(room, g.turnSeat, { action: 'setAim', angle: 37, power: 66 });
      assert(g.cannons[g.turnSeat].angle === 37, 'can-goc: ground truth — the turn cannon aim was set (aim itself is public by design, R62)');
    }
    sweep(room, gameId, g.phase);
  } else {
    sweep(room, gameId, g.phase);
  }
}

console.log('\n— per-game secrecy table —');
for (const r of table) console.log('  ' + r.game.padEnd(16) + ' phase=' + String(r.phase).padEnd(10) + ' privateFields=' + r.priv + ' spectator==host PASS leakKeysScanned=' + r.scanned);
console.log('\nSPECTATOR-SWEEP: ' + passed + ' passed, ' + table.length + ' checkpoints across ' + Object.keys(E.GAMES).length + ' games');
