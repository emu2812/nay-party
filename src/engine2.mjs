function newRoom(code, hostToken) {
  return {
    code, hostToken, phase: 'lobby', players: [], spectators: [], game: null, lastGame: null,
    resultsLog: [], bubble: null, prevRanks: null, createdAt: now(), updatedAt: now(),
    playlist: null, playlistNextAt: null,
  };
}
function playerAt(room, seat) { return room.players.find((p) => p.seat === seat) || null; }
function humanCount(room) { return room.players.filter((p) => p.type === 'human').length; }
function liveScore(room, p) { return p.score + (room.game ? (room.game.points[p.seat] || 0) : 0); }
function standingsOf(room) {
  return room.players.slice()
    .sort((a, b) => (liveScore(room, b) - liveScore(room, a)) || (a.seat - b.seat))
    .map((p) => p.seat);
}
function ranksOf(room) {
  const st = standingsOf(room); const r = {};
  st.forEach((seat, i) => { r[seat] = i + 1; });
  return r;
}
// After points change: remember how ranks moved (drives blob moods), refresh ranks.
function snapshotRanks(room) {
  const g = room.game;
  const current = ranksOf(room);
  if (g && room.prevRanks) {
    g.rankMoves = {};
    room.players.forEach((p) => { g.rankMoves[p.seat] = (room.prevRanks[p.seat] || current[p.seat]) - current[p.seat]; });
  }
  room.prevRanks = current;
}

// ---------------------------------------------------------------------------
// Bot personality: teasing speech bubbles (self-authored lines)
// ---------------------------------------------------------------------------
const BUBBLES = {
  lead: ['Theo kịp tui đi nè!', 'Chậm vậy, ngủ gật à?', 'Đỉnh cao là đây chứ đâu!', 'Cứ thế này thì cúp về tay tui.'],
  mid: ['Vòng này tui lấy điểm!', 'Ai run tay là thua nha.', 'Đang nóng máy đây, chờ chút!', 'Chưa biết mèo nào cắn mỉu nào đâu.'],
  last: ['Đợi đó, vòng sau biết tay!', 'Tui đang nhường thôi đó.', 'Từ từ, tui chưa tung chiêu đâu!', 'Thua keo này ta bày keo khác!'],
};
function rollBubble(room) {
  const bots = room.players.filter((p) => p.type === 'bot');
  if (!bots.length || Math.random() > 0.4) return;
  const bot = pick(bots);
  const st = standingsOf(room);
  const rank = st.indexOf(bot.seat);
  const mood = rank === 0 ? 'lead' : (rank === st.length - 1 && st.length > 1 ? 'last' : 'mid');
  room.bubble = { seat: bot.seat, text: pick(BUBBLES[mood]), until: now() + 4500 };
}

// ---------------------------------------------------------------------------
// Game lifecycle
// ---------------------------------------------------------------------------
function createGame(room, gameId) {
  room.guide = null; // any start path dismisses the how-to screen
  const meta = GAMES[gameId];
  const game = {
    id: gameId, round: 1, totalRounds: meta.rounds, phase: 'countdown', endsAt: now() + 3000,
    points: {}, streaks: {}, inputs: {}, botPlan: {}, reveal: null, lastRound: null, rankMoves: {},
    order: null, current: null, seq: null, greenAt: 0, qStart: 0, raceStart: 0, inputStart: 0,
    pad: {}, padPrev: {}, padEdge: {}, padPhys: {}, pressBuf: {}, blobs: null, arenaR: 0, tickCount: 0, nextTickAt: 0, elimOrder: [], botIntent: {}, dashCd: {}, dashBoost: {}, shoveCd: {},
    balls: null, spawnIn: 0, invuln: {}, elimTick: {},
    presses: {}, knot: 0, teams: null, winnerTeam: null,
    pair: null, chat: {},
    stars: null, starSeq: 0, goldIn: 0, banked: {}, hold: {}, crown: null, grid: null, paintCd: {},
    teamResult: null, owners: null, shared: null, star: null, starTick: 0, hearts: 0, checks: 0, sharedInvuln: 0,
    crate: null, goal: null, walls: null, layout: 0, deliveries: 0,
    rowStart: 0, distance: 0, hits: {}, splash: {}, stroked: {}, beatDone: 0,
    shells: [], shellSeq: 0, facing: {}, fireCd: {},
    votes: {}, imp: null, usedPairs: [], chatLog: [],
    hardCells: [], softCells: [], bombs: [], bombSeq: 0, blasts: [],
    slimes: [], slimeSeq: 0, crystal: null, kills: 0,
    level: 0, levelsDone: 0, stepIdx: 0, botPressAt: 0, decodeAt: 0,
    vel: {}, dmg: {}, face: {}, jumps: {}, atkCd: {}, hitT: {}, atkT: {}, dashT: {}, dashDir: {}, hvyCd: {}, hvyT: {},
    chars: null, gems: null, gemCount: {}, gateOpen: false, elOf: {}, wpIdx: {}, wpAt: {},
    wolf: null, ng: null, tl: null, ch: null, cr: null, oq: null, hm: null, ct: null, fly: null,
    ball: null, score: {}, lastTouch: null, goalInfo: null, goalieSeat: {}, kickCd: {}, remainMs: 0,
    frogs: null, chamber: 0, chambersDone: 0, fliesEaten: 0, flies: [], crates: [],
    heights: null, cannons: null, turnSeat: null, wind: 0, shell: null, boomFx: null,
    dmgDealt: {}, botFireAt: 0, lastImpact: null, matchEndsAt: 0, elimAt: {},
  };
  room.players.forEach((p) => { game.points[p.seat] = 0; game.streaks[p.seat] = 0; });
  if (gameId === 'do-vui') game.order = shuffle(QUIZ_BANK.map((_, i) => i)).slice(0, meta.rounds);
  // Chia Hay Cướp rotates pairs across the table: one round per player.
  room.game = game;
  room.phase = 'playing';
  room.prevRanks = ranksOf(room);
  teleReset(room); // Round 93: latency samples are per-match — a new match starts with an empty bucket
}
function setupCountdown(room) {
  const g = room.game;
  g.phase = 'countdown';
  g.endsAt = now() + 3000;
  g.inputs = {}; g.botPlan = {}; g.reveal = null;
}
function nextRoundOrEnd(room) {
  const g = room.game;
  if (g.round < g.totalRounds) { g.round += 1; setupCountdown(room); }
  else endGame(room);
}
// Round 92 — MID-MATCH SPECTATORS become real members the moment a
// match ends: they kept the token they joined with, so their page
// simply upgrades from the spectator projection to their own seat
// view (the /state identity lookup checks players first). Seats are
// the lowest free numbers, exactly like a lobby join; the join-time
// cap (players + spectators <= MAX_SEATS) guarantees room for every
// spectator, so the MAX_SEATS break below is only a belt-and-braces
// guard for rooms whose roster changed by other paths.
function promoteSpectators(room) {
  if (!room.spectators || !room.spectators.length) return;
  const keep = [];
  for (const s of room.spectators) {
    if (room.players.some((p) => p.token && s.token && p.token === s.token)) continue; // already seated
    if (room.players.length >= MAX_SEATS) { keep.push(s); continue; }
    let seat = 1;
    while (playerAt(room, seat)) seat += 1;
    room.players.push({ seat, type: 'human', name: s.name, token: s.token, score: 0, pref: s.pref });
  }
  room.players.sort((a, b) => a.seat - b.seat);
  room.spectators = keep;
}
function endGame(room) {
  const g = room.game;
  room.players.forEach((p) => { p.score += g.points[p.seat] || 0; });
  const entry = { game: g.id, name: GAMES[g.id].name, points: Object.assign({}, g.points), at: now() };
  if (g.teamResult) entry.teamResult = g.teamResult;
  room.resultsLog.push(entry);
  if (room.resultsLog.length > 20) room.resultsLog = room.resultsLog.slice(-20);
  room.lastGame = { id: g.id, name: entry.name, points: entry.points, standings: standingsOf(room), teamResult: g.teamResult || null };
  teleAttach(room); // Round 93: the match's latency summary rides the results
  snapshotRanks(room);
  room.game = null;
  room.phase = 'results';
  promoteSpectators(room); // Round 92: mid-match spectators are members from here on
  // Playlist mode: if games remain in the queue, arm the intermission
  // auto-start; advance() fires it once the gap elapses (the DO alarm
  // stays armed meanwhile, and plain polling is the fallback). If that
  // was the last queued game, the playlist simply ends here.
  if (room.playlist) {
    if (room.playlist.idx + 1 < room.playlist.queue.length) room.playlistNextAt = now() + PLAYLIST_GAP_MS;
    else { room.playlist = null; room.playlistNextAt = null; }
  }
  rollBubble(room);
}
function isFinalRound(g) { return g.round === g.totalRounds; }
function roundPoints(g, pts) { return isFinalRound(g) ? pts * 2 : pts; }

// ---------------------------------------------------------------------------
// Round setup (runs when the 3-2-1 countdown expires) + bot plans
// ---------------------------------------------------------------------------
function botDelay(diff, range) { return Math.round(rand(range[0], range[1])); }
// Chia Hay Cướp bot personalities are deliberately deterministic so a
// bot's word can be read at the table: Dễ bots always split, Khó bots
// always steal, Vừa bots split on odd rounds and steal on even rounds.
const NEGOT_LINES = [
  'Chia đôi cho lành nhé!',
  'Tin tui đi, chia là chắc ăn nhất.',
  'Cướp là tui không nể đâu nha.',
  'Thương lượng đàng hoàng nè, chia nhé?',
];
// Kẻ Giả Mạo bot discussion lines: deliberately generic — a bot must
// never reference either question (it only knows its own, and saying
// it out loud would break the secrecy rule for everyone).
// Round setup must not erase a gamepad state the player is physically
// still holding: both clients send pad state only when it changes, so
// wiping g.pad at spawn would freeze anyone who grabbed a direction (or
// held A/B) during the 3-2-1 countdown until they happened to re-touch.
// Keep the held state, pruned to the seats currently at the table (a
// seat that left between rounds must not resurrect), and clear padPrev
// so a held button reads as a fresh rising edge on the round's first
// tick (a held A fires at once, a held B dashes at once).
// Held-pad bitmask for the view: lets every screen predict a
// REMOTE human's blob from their last known input (the same trick
// local seats already use), instead of rendering it a full round
// trip behind the server. Bits: up1 down2 left4 right8 a16 b32
// x64 y128. Only human seats get one — bots have no pad.
function padMask(pad) {
  if (!pad) return 0;
  // Server pads are stored with short keys (u/d/l/r) by the pad
  // action handler; the client decodes the mask back into its own
  // long-key pad shape in predPadFor.
  let m = 0;
  if (pad.u) m |= 1; if (pad.d) m |= 2; if (pad.l) m |= 4; if (pad.r) m |= 8;
  if (pad.a) m |= 16; if (pad.b) m |= 32; if (pad.x) m |= 64; if (pad.y) m |= 128;
  return m;
}
function preservePads(room) {
  const g = room.game;
  const kept = {};
  room.players.forEach((p) => { if (g.pad && g.pad[p.seat]) kept[p.seat] = g.pad[p.seat]; });
  g.pad = kept;
  g.padPrev = {};
}
// Shared spawn for the walled tick-arena games: blobs on the ring at
// ARENA_R0*0.55 with fresh cooldown / invulnerability maps.
function spawnArenaBlobs(room, lives) {
  const g = room.game;
  g.blobs = {}; g.elimOrder = []; g.elimTick = {}; g.botIntent = {}; g.dashCd = {}; g.dashBoost = {}; g.shoveCd = {}; preservePads(room); g.invuln = {};
  room.players.forEach((p, i) => {
    const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
    g.blobs[p.seat] = {
      x: Math.round(Math.cos(ang) * ARENA_R0 * 0.55 * (4 / 3) * 100) / 100,
      y: Math.round(Math.sin(ang) * ARENA_R0 * 0.55 * (3 / 4) * 100) / 100,
      lives, alive: true,
    };
    g.dashCd[p.seat] = 0; g.shoveCd[p.seat] = 0; g.invuln[p.seat] = 0;
  });
}
// Guns for Xe Tăng / Thủ Thành: facing starts aimed at the centre
// (the last-movement direction from then on), fire cooldowns clear.
function initGuns(room) {
  const g = room.game;
  g.shells = []; g.shellSeq = 0; g.facing = {}; g.fireCd = {};
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    const d = Math.hypot(b.x, b.y) || 1;
    g.facing[p.seat] = { x: Math.round(-b.x / d * 100) / 100, y: Math.round(-b.y / d * 100) / 100 };
    g.fireCd[p.seat] = 0;
  });
}
function beginRound(room) {
  const g = room.game; const t = now();
  g.inputs = {}; g.botPlan = {}; g.reveal = null;
  const bots = room.players.filter((p) => p.type === 'bot');
  if (g.id === 'do-vui') {
    const src = QUIZ_BANK[g.order[g.round - 1]];
    const opts = shuffle(src.options.map((text, i) => ({ text, correct: i === src.answer })));
    g.current = { q: src.q, options: opts.map((o) => o.text), correct: opts.findIndex((o) => o.correct) };
    g.double = g.round % 4 === 0 && g.round < g.totalRounds ? 1 : 0; // every 4th question pays x2 (Kahoot ritual; the final round already pays x2)
    g.phase = 'question'; g.qStart = t; g.endsAt = t + QUIZ_MS;
    bots.forEach((p) => {
      const B = BOT[p.difficulty];
      let choice;
      if (Math.random() < B.quizCorrect) choice = g.current.correct;
      else { const wrong = [0, 1, 2, 3].filter((i) => i !== g.current.correct); choice = pick(wrong); }
      // Round 100 FORCE: bot answer timing = Bloop cuatoan think
      // ramp (thinkStart 3.2s -> thinkEnd 1.8s across the match,
      // thinkFinale 0.45s on the last question) replacing our
      // per-tier quizDelay ranges; +-15% jitter is ours (their
      // values are point values — lockstep answers would read as
      // one bot). Correctness stays per-tier (their correctness
      // model is not extractable).
      const frac = g.totalRounds > 1 ? (g.round - 1) / (g.totalRounds - 1) : 0;
      const thinkMs = g.round >= g.totalRounds ? 450 : Math.round(3200 + (1800 - 3200) * frac);
      g.botPlan[p.seat] = { choice, at: t + Math.round(thinkMs * rand(0.85, 1.15)) };
    });
  } else if (g.id === 'day-ra') {
    g.phase = 'arena';
    g.arenaVariant = layoutPick(room, 'day-ra', 6);
    g.arenaR = (g.arenaVariant === 1 || g.arenaVariant === 5) ? SUMO_R0 - 2.5 : (g.arenaVariant === 4 ? SUMO_R0 - 1.5 : SUMO_R0); // Round 100 FORCE: base radius ARENA_R0 -> SUMO_R0 (see engine1). Round 47: variant 4 'Chảo lửa' — mid-size ring, thin centre pillar, fast shrink
    g.shrinkEvery = g.arenaVariant === 5 ? 60 : (g.arenaVariant === 1 || g.arenaVariant === 4 ? 75 : 98); // Round 98: 16/20/26 ticks at 62.5ms x3.75 (26 -> 97.5, rounded to 98: shrink interval 1633ms vs 1625, +0.5%) // Round 49: variant 5 'Bão lửa' — small ring, thin pillar, fastest shrink // Round 43: ring closes ~25% faster (was 24/32)
    g.pillar = g.arenaVariant === 2 ? 2.3 : (g.arenaVariant === 3 ? 3.2 : ((g.arenaVariant === 4 || g.arenaVariant === 5) ? 1.8 : 0));
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + SUMO_ROUND_MS; // Round 100 FORCE: per-round 22s (was one ARENA_MS match clock)
    if (!g.roundWins) { g.roundWins = {}; room.players.forEach((p) => { g.roundWins[p.seat] = 0; }); }
    g.blobs = {}; g.elimOrder = []; g.botIntent = {}; g.dashCd = {}; g.shoveCd = {}; preservePads(room);
    room.players.forEach((p, i) => {
      const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
      g.blobs[p.seat] = {
        x: Math.round(Math.cos(ang) * SUMO_R0 * 0.55 * (4 / 3) * 100) / 100,
        y: Math.round(Math.sin(ang) * SUMO_R0 * 0.55 * (3 / 4) * 100) / 100,
        lives: 1, alive: true, // Round 100 FORCE: one fall loses the round (sumo has no lives; ARENA_LIVES no longer applies to day-ra). Spawn ring follows the forced ring radius.
      };
      g.dashCd[p.seat] = 0; g.shoveCd[p.seat] = 0;
    });
  } else if (g.id === 'ne-dan') {
    g.phase = 'dodge';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + DODGE_MS;
    g.blobs = {}; g.lasers = []; g.laserSeq = 0; g.spawnIn = 75; g.elimOrder = []; g.elimTick = {}; // Round 98: spawnIn 20 ticks x3.75
    g.star = null; g.starIn = 200; g.starT = 0;
    g.dodgeVar = layoutPick(room, 'ne-dan', 5); g.laserWarn = g.dodgeVar === 2 ? 34 : LASER_WARN_TICKS; // Round 98: variant warn 9 ticks x3.75 = 33.75 -> 34
    g.botIntent = {}; g.dashCd = {}; g.jumpCd = {}; g.shoveCd = {}; preservePads(room); g.invuln = {};
    room.players.forEach((p, i) => {
      const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
      g.blobs[p.seat] = {
        x: Math.round(Math.cos(ang) * ARENA_R0 * 0.55 * (4 / 3) * 100) / 100,
        y: Math.round(Math.sin(ang) * ARENA_R0 * 0.55 * (3 / 4) * 100) / 100,
        lives: DODGE_LIVES, alive: true, air: 0,
      };
      g.dashCd[p.seat] = 0; g.jumpCd[p.seat] = 0; g.invuln[p.seat] = 0;
    });
  } else if (g.id === 'cuop-sao') {
    g.phase = 'steal';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + STEAL_MS;
    g.blobs = {}; g.botIntent = {}; g.dashCd = {}; g.shoveCd = {}; preservePads(room);
    g.stars = []; g.starSeq = 0; g.goldIn = GOLD_EVERY_TICKS; g.banked = {};
    g.stealVar = layoutPick(room, 'cuop-sao', 5); g.showerIn = 1575; // Round 98: 420 ticks x3.75 (same 26.25s)
    room.players.forEach((p, i) => {
      const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
      g.blobs[p.seat] = {
        x: Math.round(Math.cos(ang) * ARENA_R0 * 0.55 * (4 / 3) * 100) / 100,
        y: Math.round(Math.sin(ang) * ARENA_R0 * 0.55 * (3 / 4) * 100) / 100,
        lives: 0, alive: true,
      };
      g.dashCd[p.seat] = 0; g.shoveCd[p.seat] = 0; g.banked[p.seat] = 0;
    });
    spawnStar(room, false); spawnStar(room, false);
  } else if (g.id === 'giu-vuong-mien') {
    g.phase = 'crown';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + CROWN_MS;
    g.blobs = {}; g.botIntent = {}; g.dashCd = {}; g.shoveCd = {}; preservePads(room);
    g.hold = {}; g.crown = { holder: null, x: 0, y: 0, lockTicks: 0, lockSeat: null, acc: 0, rush: false };
    g.crownVar = layoutPick(room, 'giu-vuong-mien', 1);
    room.players.forEach((p, i) => {
      const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
      g.blobs[p.seat] = {
        x: Math.round(Math.cos(ang) * ARENA_R0 * 0.55 * (4 / 3) * 100) / 100,
        y: Math.round(Math.sin(ang) * ARENA_R0 * 0.55 * (3 / 4) * 100) / 100,
        lives: 0, alive: true,
      };
      g.dashCd[p.seat] = 0; g.shoveCd[p.seat] = 0; g.hold[p.seat] = 0;
    });
  } else if (g.id === 'chung-mot-than') {
    g.phase = 'shared';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + SHARED_MS;
    // Directions are dealt round-robin across the seats in seat order:
    // 2P -> P1: up+down, P2: right+left; 3P -> P1: up+left, P2: right,
    // P3: down; 4P -> one each. The server filters every pad to the
    // directions its owner holds.
    const seats = room.players.map((p) => p.seat).sort((x, y) => x - y);
    g.owners = {};
    ['u', 'r', 'd', 'l'].forEach((d, i) => { g.owners[d] = seats[i % seats.length]; });
    g.shared = { x: 0, y: 0 };
    g.hearts = SHARED_HEARTS; g.checks = 0; g.sharedInvuln = 0;
    g.balls = []; g.spawnIn = 75; preservePads(room); g.botIntent = {}; // Round 98: spawnIn 20 ticks x3.75 (same 1.25s)
    g.mazeVar = layoutPick(room, 'chung-mot-than', SHARED_MAZES.length);
    g.mazeWalls = SHARED_MAZES[g.mazeVar];
    g.nextSwapTick = 1200; g.swapFlashUntil = 0; // Round 98: 320 ticks x3.75 (same 20s)
    g.lastCrash = null; g.lastCrashTick = -999; g.crashes = {};
    spawnSharedStar(room);
  } else if (g.id === 'day-hop') {
    g.phase = 'box';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + BOX_MS;
    g.blobs = {}; g.botIntent = {}; g.dashCd = {}; preservePads(room);
    room.players.forEach((p, i) => {
      const ang = (i / Math.max(1, room.players.length)) * Math.PI * 2;
      g.blobs[p.seat] = {
        x: Math.round(Math.cos(ang) * ARENA_R0 * 0.55 * (4 / 3) * 100) / 100,
        y: Math.round(Math.sin(ang) * ARENA_R0 * 0.55 * (3 / 4) * 100) / 100,
        lives: 0, alive: true,
      };
      g.dashCd[p.seat] = 0;
    });
    g.layout = 0; g.deliveries = 0; g.parBeaten = 0; g.lastParAt = -999; g.resetFlashAt = -999;
    loadBoxLayout(room);
  } else if (g.id === 'cheo-thuyen') {
    g.phase = 'row';
    g.rowStart = t; g.endsAt = t + ROW_BEATS * ROW_BEAT_MS;
    g.distance = 0; g.hits = {}; g.splash = {}; g.stroked = {}; g.beatDone = 0;
    g.beatStrokes = {}; g.syncCount = 0; g.lastSyncAt = 0;
    room.players.forEach((p) => { g.hits[p.seat] = 0; g.splash[p.seat] = 0; });
  } else if (g.id === 'xe-tank') {
    g.phase = 'tank';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + TANK_MS;
    g.tankLayout = layoutPick(room, 'xe-tank', TANK_LAYOUTS.length);
    g.tankBlocks = TANK_LAYOUTS[g.tankLayout];
    spawnArenaBlobs(room, TANK_LIVES);
    initGuns(room);
  } else if (g.id === 'dat-bom') {
    g.phase = 'bomber';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + BOM_MS;
    g.blobs = {}; g.elimOrder = []; g.elimTick = {}; g.botIntent = {}; g.dashCd = {}; g.shoveCd = {}; preservePads(room); g.invuln = {};
    // Spawns are BOM_SPAWNS (corners, then edge midpoints), dealt in
    // seat order — with max 6 players nobody ever shares a cell.
    room.players.forEach((p, i) => {
      const c = BOM_SPAWNS[i % BOM_SPAWNS.length];
      g.blobs[p.seat] = { x: bomCellX(c[0]), y: bomCellY(c[1]), lives: BOM_LIVES, alive: true };
      g.dashCd[p.seat] = 0; g.shoveCd[p.seat] = 0; g.invuln[p.seat] = 0;
    });
    g.hardCells = []; g.softCells = []; g.bombs = []; g.bombSeq = 0; g.blasts = [];
    g.stats = {}; g.items = []; g.itemSeq = 0;
    room.players.forEach((p) => { g.stats[p.seat] = { range: 2, maxBombs: 1, speedMul: 1 }; });
    g.bomLayout = layoutPick(room, 'dat-bom', 8);
    const softP = g.bomLayout === 2 ? BOM_SOFT_P + 0.04 : BOM_SOFT_P; // Round 43: base density rose to 0.78
    for (let r = 0; r < BOM_ROWS; r++) {
      for (let c = 0; c < BOM_COLS; c++) {
        if (bomIsHard(g, c, r)) { g.hardCells.push([c, r]); continue; }
        if (bomIsSafe(c, r)) continue;
        if (Math.random() < softP) g.softCells.push([c, r]);
      }
    }
  } else if (g.id === 'thu-thanh') {
    g.phase = 'defend';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + DEF_MS;
    spawnArenaBlobs(room, 0);
    initGuns(room);
    g.crystal = { hp: DEF_CRYSTAL_HP };
    g.slimes = []; g.slimeSeq = 0; g.kills = 0; g.spawnIn = 60; // Round 98: 16 ticks x3.75 (same 1s)
    g.xu = 0; g.wave = 0; g.bossSpawned = false; g.buyPrevX = {}; g.lastBuyAt = -999;
    g.pads = DEF_PADS.map((pd) => ({ x: pd.x, y: pd.y, type: pd.type, level: 0, cd: 0 }));
    g.defVar = layoutPick(room, 'thu-thanh', 5);
  } else if (g.id === 'nguoi-que') {
    g.layout = layoutPick(room, 'nguoi-que', FIGHT_LAYOUTS.length);
    g.plats = FIGHT_LAYOUTS[g.layout];
    g.phase = 'fight';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + FIGHT_ROUND_MS; // Round 100 FORCE: per-round 30s (was one FIGHT_MS match clock)
    if (!g.roundWins) { g.roundWins = {}; room.players.forEach((p) => { g.roundWins[p.seat] = 0; }); }
    g.blobs = {}; g.elimOrder = []; g.elimTick = {}; g.botIntent = {}; preservePads(room); g.invuln = {};
    g.vel = {}; g.dmg = {}; g.face = {}; g.jumps = {}; g.atkCd = {}; g.hitT = {}; g.atkT = {}; g.dashT = {}; g.dashDir = {};
    g.dashCd = {}; g.hvyCd = {}; g.hvyT = {};
    g.weapon = {}; g.weapons = []; g.bullets = []; g.bulletSeq = 0; g.wpnIn = 80; g.wpnSeq = 0; g.booms = [];
    g.wpnEvery = [WPN_SPAWN_TICKS, 110, 84][g.layout || 0] || WPN_SPAWN_TICKS;
    room.players.forEach((p, i) => {
      const sx = FIGHT_SPAWN_X[i % FIGHT_SPAWN_X.length];
      g.blobs[p.seat] = { x: sx, y: (g.plats || FIGHT_PLATFORMS)[0].y - PLAT_HH, vx: 0, vy: 0, ground: true, lives: 1, alive: true }; // Round 100 FORCE: one ring-out loses the round (damloan rounds replace FIGHT_LIVES)
      g.dmg[p.seat] = 0; g.face[p.seat] = sx < 0 ? 1 : -1; g.jumps[p.seat] = 0;
      g.atkCd[p.seat] = 0; g.hitT[p.seat] = 0; g.atkT[p.seat] = 0; g.dashT[p.seat] = 0; g.dashDir[p.seat] = 1;
      g.dashCd[p.seat] = 0; g.hvyCd[p.seat] = 0; g.hvyT[p.seat] = 0;
      g.invuln[p.seat] = 0; g.weapon[p.seat] = null;
    });
  } else if (g.id === 'den-lua-nuoc') {
    g.phase = 'temple';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + TEMP_MS;
    g.hearts = TEMP_HEARTS; preservePads(room); g.botIntent = {};
    g.chars = {}; g.elOf = {}; g.wpIdx = {}; g.wpAt = {};
    g.gems = TEMPLE_LEVEL.gems.map((gm) => ({ x: gm.x, y: gm.y, el: gm.el, taken: false }));
    g.gemCount = { lua: 0, nuoc: 0 };
    g.gateOpen = false;
    // Pushable crate (Round 41): starts on the top floor; pushed by
    // walking into it, and heavy enough to hold a gate button down —
    // park it on the balcony button and both hands are free.
    g.crateT = { x: 3.5, y: -2.55, vx: 0, vy: 0 };
    room.players.forEach((p) => {
      const el = p.seat % 2 === 1 ? 'lua' : 'nuoc';
      const st = TEMPLE_LEVEL.starts[el];
      g.elOf[p.seat] = el;
      g.chars[p.seat] = { x: st.x, y: st.y, vx: 0, vy: 0, ground: true, el, home: false };
      g.wpIdx[p.seat] = 0; g.wpAt[p.seat] = 0;
    });
  } else if (g.id === 'ma-soi') {
    // Roles are dealt secretly HERE and live only in g.wolf; views
    // hand each phone its own role and nothing else (see gameView).
    const seats = room.players.map((p) => p.seat);
    const n = seats.length;
    const nWolves = n <= 5 ? 1 : n <= 8 ? 2 : 3;
    const deal = shuffle(seats.slice());
    const roles = {}; const alive = {};
    deal.forEach((seat, i) => {
      roles[seat] = i < nWolves ? 'soi'
        : i === nWolves ? 'tien-tri'
        : i === nWolves + 1 ? 'bao-ve'
        : (n >= 6 && i === nWolves + 2) ? 'phu-thuy'
        : (n >= 7 && i === nWolves + 3) ? 'tho-san' : 'dan';
      alive[seat] = true;
    });
    g.wolf = {
      roles, alive,
      wolfVotes: {}, guardPick: null, guardLast: null, seerPick: null, seerNotes: {},
      witch: { save: false, poison: null, done: false }, saveLeft: 1, poisonLeft: 1,
      deaths: [], dawnDeaths: [], exec: null, voteTally: null, winner: null,
      hunterUsed: false, pendingHunter: null, hunterBotAt: null, afterHunter: null, lastShot: null,
    };
    g.votes = {}; g.chatLog = [];
    g.phase = 'night'; g.endsAt = t + WOLF_NIGHT_MS;
    wolfPlanNight(room, t);
  } else if (g.id === 'ca-ngua') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.ng = {
      boards: {}, horses: {}, turn: seats[0], dice: null, legal: [], chain: 0,
      actAt: t + NGUA_BOT_MS, autoAt: 0, winner: null, last: null, log: [],
    };
    room.players.forEach((p) => {
      g.ng.boards[p.seat] = seats.indexOf(p.seat);
      g.ng.horses[p.seat] = [0, 0, 0, 0];
    });
    g.phase = 'roll'; g.endsAt = t + NGUA_TURN_MS;
  } else if (g.id === 'co-vua') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.ch = {
      board: chessStartBoard(), castling: { K: true, Q: true, k: true, q: true }, ep: -1, half: 0,
      colors: {}, turn: seats[0], capByW: [], capByB: [], lastMove: null, log: [], result: null,
      rep: {}, actAt: t + CHESS_BOT_MS,
    };
    g.ch.colors[seats[0]] = 'w'; g.ch.colors[seats[1]] = 'b';
    g.ch.rep[chessPosKey(g.ch.board, 'w', g.ch.castling, -1)] = 1;
    g.phase = 'chess'; g.endsAt = t + CHESS_TURN_MS;
  } else if (g.id === 'co-caro') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.cr = {
      board: new Array(225).fill(0), marks: {}, turn: seats[0],
      lastMove: -1, moves: 0, result: null, winLine: null, actAt: t + CARO_BOT_MS,
    };
    g.cr.marks[seats[0]] = 1; g.cr.marks[seats[1]] = 2;
    g.phase = 'caro'; g.endsAt = t + CARO_TURN_MS;
  } else if (g.id === 'o-an-quan') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.oq = oaqStartState(seats);
    g.oq.actAt = t + OAQ_BOT_MS;
    g.phase = 'oaq'; g.endsAt = t + OAQ_TURN_MS;
  } else if (g.id === 'co-hum') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.hm = {
      pts: humStartPts(), linhSeat: seats[0], humSeat: seats[1], turn: seats[0],
      cap: 0, plies: 0, result: null, lastMove: null, actAt: t + HUM_BOT_MS,
    };
    g.phase = 'hum'; g.endsAt = t + HUM_TURN_MS;
  } else if (g.id === 'chieu-tuong') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    g.ct = {
      pts: ctStartPts(), sideOf: {}, turn: seats[0], plies: 0, sinceCap: 0,
      result: null, lastMove: null, actAt: t + CTU_BOT_MS,
    };
    g.ct.sideOf[seats[0]] = 0; g.ct.sideOf[seats[1]] = 1;
    g.phase = 'ctu'; g.endsAt = t + CTU_TURN_MS;
  } else if (g.id === 'dua-may-bay') {
    g.phase = 'fly';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + FLY_MS;
    g.blobs = {}; g.botIntent = {}; g.fly = { gates: {}, clouds: [], finOrder: [], rings: [flyRingPos(), flyRingPos(), flyRingPos()], leadSeat: null };
    g.flyVar = layoutPick(room, 'dua-may-bay', 6);
    const nClouds = g.flyVar === 1 ? 10 : g.flyVar === 2 ? 9 : g.flyVar === 3 ? 13 : g.flyVar === 4 ? 16 : g.flyVar === 5 ? 20 : 7; // Round 49: variant 5 'Siêu bão' packs 20 // Round 43: +2 clouds each; Round 47: variant 4 'Mây dày' packs 16
    for (let ci = 0; ci < nClouds; ci++) g.fly.clouds.push({ x: Math.round((Math.random() * 24 - 12) * 10) / 10, y: Math.round((Math.random() * 12 - 6) * 10) / 10, r: 1.0 }); // Round 88B: was 3.6 — the storm is drawn as a ~1.1u emoji; planes were stunned by an invisible 7.2u-wide field. 1.0 = drawn r 0.55 + plane half 0.41
    room.players.forEach((p, i) => {
      g.blobs[p.seat] = { x: -12 + i * (24 / Math.max(1, room.players.length - 1 || 1)), y: 7.6, vx: 0, vy: 0, gates: 0, boost: 100, stun: 0, fin: 0, alive: true };
      if (room.players.length === 1) g.blobs[p.seat].x = 0;
      g.fly.gates[p.seat] = flyGatePos(room, p.seat);
    });
    preservePads(room);
  } else if (g.id === 'tien-len') {
    const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
    const deck = shuffle(Array.from({ length: 52 }, (_, i) => i));
    const hands = {};
    seats.forEach((s, i) => { hands[s] = tlSort(deck.slice(i * 13, i * 13 + 13)); });
    let first = seats[0];
    seats.forEach((s) => { if (hands[s].indexOf(0) >= 0) first = s; });
    // With fewer than 4 players the 3♠ can stay in the undealt pile;
    // the must-include-3♠ opening rule only applies when the card is
    // actually in a hand — otherwise the fallback leader (seats[0])
    // could never legally open and would sit locked until the timeout.
    const threeDealt = seats.some((s) => hands[s].indexOf(0) >= 0);
    g.tl = {
      hands, table: null, passed: {}, turn: first, leader: first,
      finished: [], firstPlay: threeDealt, turnEndsAt: t + TL_TURN_MS, actAt: t + TL_BOT_MS,
      log: [], instantWin: null, winner: null, thoi: {}, thoiDone: false,
    };
    // Tới trắng: an unbeatable dealt hand ends the match on the spot —
    // lowest qualifying seat wins; everyone else still holds 13 cards,
    // so the remaining placements fall back to seat order.
    let iwSeat = null, iwKind = null;
    for (const s of seats) { const k = tlInstantWin(hands[s]); if (k) { iwSeat = s; iwKind = k; break; } }
    if (iwSeat != null) {
      g.tl.instantWin = { seat: iwSeat, kind: iwKind };
      const rest = seats.filter((s) => s !== iwSeat)
        .sort((a, b) => (hands[a].length - hands[b].length) || (a - b));
      g.tl.finished = [iwSeat].concat(rest);
      tlLog(room, playerAt(room, iwSeat).name + ' TỚI TRẮNG — thắng ngay khi chia bài!');
      tlSnapshotThoi(room);
      finishTienLen(room, t);
    } else {
      g.phase = 'cards'; g.endsAt = g.tl.turnEndsAt;
      tlLog(room, playerAt(room, first).name + (threeDealt ? ' có lá 3♠ — đánh trước!' : ' đánh trước!'));
    }
  } else if (g.id === 'da-bong') {
    g.phase = 'soccer';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS; g.endsAt = t + SOCCER_MS;
    g.blobs = {}; g.botIntent = {}; g.dashCd = {}; g.dashT = {}; g.dashDir = {}; g.face = {}; g.kickCd = {};
    preservePads(room);
    g.score = { do: 0, xanh: 0 };
    g.lastTouch = null; g.goalInfo = null;
    g.goldenGoal = false; g.goldenScored = false; g.lastHeader = null;
    g.soccerVar = layoutPick(room, 'da-bong', 4); g.ice = g.soccerVar === 1;
    room.players.forEach((p) => {
      g.blobs[p.seat] = { x: 0, y: 7.1, vx: 0, vy: 0, ground: true, lives: 0, alive: true };
      g.face[p.seat] = p.seat % 2 === 1 ? 1 : -1;
      g.dashCd[p.seat] = 0; g.dashT[p.seat] = 0; g.dashDir[p.seat] = 1; g.kickCd[p.seat] = 0;
    });
    soccerKickoff(room);
  } else if (g.id === 'ech-op') {
    g.phase = 'frog';
    g.tickCount = 0; g.nextTickAt = t + TICK_MS;
    g.hearts = FROG_HEARTS; preservePads(room); g.botIntent = {};
    g.frogs = {}; g.face = {}; g.wpIdx = {}; g.wpAt = {};
    g.chambersDone = 0; g.fliesEaten = 0;
    room.players.forEach((p) => {
      g.frogs[p.seat] = { x: 0, y: 9.1, vx: 0, vy: 0, ground: true, belly: null, by: null };
      g.face[p.seat] = 1; g.wpIdx[p.seat] = 0; g.wpAt[p.seat] = 0;
    });
    loadFrogChamber(room, 1, t);
  } else if (g.id === 'can-goc') {
    // Terrain: two summed sines, surface clamped to a playable band.
    // 16:9 wave: 160 columns of 0.2u span the 32-wide field; the sine
    // frequencies scale by 24/32 so the hills keep their old shape.
    const p1 = rand(0, Math.PI * 2), p2 = rand(0, Math.PI * 2);
    const a1 = rand(1.2, 2.0), a2 = rand(0.5, 1.0), f1 = rand(0.165, 0.255), f2 = rand(0.41, 0.64);
    g.heights = [];
    for (let i = 0; i < CANNON_COLS; i++) {
      const x = -16 + (i + 0.5) * (32 / CANNON_COLS);
      let y = 1.6 + a1 * Math.sin(x * f1 + p1) + a2 * Math.sin(x * f2 + p2);
      y = Math.max(-2.5, Math.min(5.5, y));
      g.heights.push(Math.round(y * 100) / 100);
    }
    g.cannons = {}; g.elimOrder = []; g.elimAt = {}; g.dmgDealt = {};
    const n = room.players.length;
    room.players.forEach((p, i) => {
      const col = n === 1 ? 80 : Math.max(4, Math.min(CANNON_COLS - 5, Math.round(26 + (i * 108) / (n - 1) + rand(-4, 4))));
      g.cannons[p.seat] = {
        col, x: Math.round((-16 + (col + 0.5) * 0.2) * 100) / 100, y: g.heights[col],
        hp: CANNON_HP, alive: true, face: 0, angle: 45, power: 60,
      };
      const c = g.cannons[p.seat];
      c.face = c.x <= 0 ? 1 : -1;
      g.dmgDealt[p.seat] = 0;
    });
    g.ammo = {}; g.weaponSel = {}; g.turnNo = 0;
    room.players.forEach((p) => { g.ammo[p.seat] = Object.assign({}, CANNON_AMMO_START); g.weaponSel[p.seat] = 'std'; });
    g.shell = null; g.boomFx = null; g.lastImpact = null;
    g.matchEndsAt = t + CANNON_MATCH_MS;
    cannonNextTurn(room, t, null);
  }
}

// ---------------------------------------------------------------------------
// Advance engine: phases move forward lazily whenever a request touches
// the room. Bots act from their precomputed plans.
// ---------------------------------------------------------------------------
// Round 36 edge latch: a tap-style press (jump, shove, shot, bomb)
// that goes down AND up between two ticks used to vanish whole —
// the tick only ever saw the pad already released, so the rising
// edge never existed (engine probe: sub-tick taps scored 0.00 on
// temple/dodge/frog jumps where a held press scored full height).
// The pad handler latches every rising edge; advance() re-raises a
// latched bit for exactly the first tick that runs after it, then
// restores the physical state.
function padEdgeApply(room) {
  const g = room.game;
  if (!g || !g.padEdge) return;
  for (const seat in g.padEdge) {
    const phys = (g.padPhys && g.padPhys[seat]) || {};
    const stored = g.pad[seat] || (g.pad[seat] = {});
    for (const k in g.padEdge[seat]) if (!phys[k]) stored[k] = true;
  }
}
function padEdgeConsume(room) {
  const g = room.game;
  if (!g || !g.padEdge) return;
  for (const seat in g.padEdge) {
    const phys = (g.padPhys && g.padPhys[seat]) || {};
    const stored = g.pad[seat];
    if (stored) for (const k in g.padEdge[seat]) stored[k] = !!phys[k];
    delete g.padEdge[seat];
  }
}
// Round 61: the input buffer (see the pressBuf stamp in
// playerAction). bufHit asks whether a press of this bit is still
// remembered; bufTake clears the stamp when the action fires, so
// one physical press can never produce two actions. The buffer
// widens WHEN a press may arrive (up to 4 ticks early), never how
// often the action itself repeats — every cooldown and state gate
// keeps pacing exactly as before.
// Round 88A: the buffer is now a FIFO QUEUE of presses per bit,
// following Bloop's input-draining rule (edge inputs are consumed
// at most one per slot per frame; surplus edges CARRY to the next
// frame — never dropped, never doubled). Round 61's single stamp
// overwrote itself, so two presses inside the window collapsed
// into one action. Each queued press now carries its own TTL of
// 20 ticks (1.25 s: covers ne-dan's full 15-tick jump gate — air
// 10 + cooldown 15 — when pressed near the gate's start, and the
// tail of longer gates like day-ra's 48-tick dash cooldown);
// bufTake consumes the OLDEST press. The queue is capped at 8
// pending presses per bit as a sanity bound (no human queues more
// inside 1.25 s); past the cap the oldest press is dropped. Alias
// bits feeding ONE verb (temple/soccer/frog jump = u|a|y) still
// share the verb's slot: when the verb fires, one press is taken
// from each alias bit, as in Round 61 — the carry guarantee is per
// verb slot. Cooldowns and physics are unchanged.
const PRESS_TTL_TICKS = 75, PRESS_QUEUE_CAP = 8; // Round 98: 20 ticks at 62.5ms = 75 ticks at 1/60s (same 1.25s)
function bufHit(g, seat, bit) { const pb = g.pressBuf && g.pressBuf[seat]; return !!(pb && pb[bit] && pb[bit].length > 0); }
function bufTake(g, seat, bit) { const pb = g.pressBuf && g.pressBuf[seat]; if (pb && pb[bit] && pb[bit].length) { pb[bit].shift(); if (!pb[bit].length) delete pb[bit]; } }
function bufPush(pb, bit) { const q = pb[bit] || (pb[bit] = []); q.push(PRESS_TTL_TICKS); if (q.length > PRESS_QUEUE_CAP) q.shift(); }
// Round 100 (P2): per-call substep budget — Bloop's MAXDT clamp
// (forensics §3.2: a hitching frame runs at most ~3 steps and
// DROPS the rest; no spiral of death, ever), adapted to our three
// drivers. The tick steppers' catch-up loops used to run up to 30
// substeps (500 ms of sim) in one call, so any busy frame was
// followed by an 18–22 ms catch-up spike (measured Round 99). A
// caller may now pass a budget: the host page passes 6 while its
// frame driver is healthy (see localTick), so a hitch becomes a
// brief slow-motion beat — the steppers' existing resync line
// drops the deeper backlog — instead of a spike. Callers that owe
// more by design (the DO alarm at 62.5 ms cadence, state reads in
// 125 ms quanta, the page's own starved-driver regime) pass
// nothing and keep the full 30: a flat 3-step cap would run those
// rooms at a fraction of game speed, which the Round 100
// parameter table already proved arithmetically. Module-level
// because advance() is fully synchronous — no interleaving, and
// no new field ever rides the serialized room.
let subCapNow = 30;
function advance(room, budget) {
  playlistAutoStart(room);
  subCapNow = budget || 30;
  let guard = 0, stepped = 0;
  while (guard++ < 40) { padEdgeApply(room); if (!step(room)) break; stepped++; padEdgeConsume(room); }
  return stepped;
}
// Playlist intermission: the results screen is showing and the gap has
// elapsed — start the next queued game with NO host action. Entries
// that became unplayable since queueing (seat-gated games after seats
// dropped, or nobody left to play) are skipped; if nothing playable
// remains, the playlist ends and the room just stays on results.
function playlistAutoStart(room) {
  if (room.phase !== 'results' || !room.playlist || !room.playlistNextAt) return;
  if (now() < room.playlistNextAt) return;
  room.playlistNextAt = null;
  let i = room.playlist.idx + 1;
  while (i < room.playlist.queue.length && !gamePlayable(room, room.playlist.queue[i])) i++;
  if (i >= room.playlist.queue.length) { room.playlist = null; return; }
  room.playlist.idx = i;
  createGame(room, room.playlist.queue[i]);
}
function step(room) {
  const g = room.game;
  if (room.phase !== 'playing' || !g) return false;
  const t = now();
  if (g.phase === 'countdown') {
    if (t >= g.endsAt) { beginRound(room); return true; }
    return false;
  }
  if (g.id === 'do-vui') return stepQuiz(room, t);
  if (g.id === 'day-ra') return stepArena(room, t);
  if (g.id === 'ne-dan') return stepDodge(room, t);
  if (g.id === 'cuop-sao') return stepSteal(room, t);
  if (g.id === 'giu-vuong-mien') return stepCrown(room, t);
  if (g.id === 'chung-mot-than') return stepShared(room, t);
  if (g.id === 'day-hop') return stepBox(room, t);
  if (g.id === 'cheo-thuyen') return stepRow(room, t);
  if (g.id === 'xe-tank') return stepTank(room, t);
  if (g.id === 'dat-bom') return stepBomber(room, t);
  if (g.id === 'thu-thanh') return stepDefend(room, t);
  if (g.id === 'nguoi-que') return stepFight(room, t);
  if (g.id === 'den-lua-nuoc') return stepTemple(room, t);
  if (g.id === 'ma-soi') return stepWolf(room, t);
  if (g.id === 'ca-ngua') return stepNgua(room, t);
  if (g.id === 'co-vua') return stepChess(room, t);
  if (g.id === 'co-caro') return stepCaro(room, t);
  if (g.id === 'o-an-quan') return stepOaq(room, t);
  if (g.id === 'co-hum') return stepHum(room, t);
  if (g.id === 'chieu-tuong') return stepCtu(room, t);
  if (g.id === 'dua-may-bay') return stepFly(room, t);
  if (g.id === 'tien-len') return stepTienLen(room, t);
  if (g.id === 'da-bong') return stepSoccer(room, t);
  if (g.id === 'ech-op') return stepFrog(room, t);
  if (g.id === 'can-goc') return stepCannon(room, t);
  return false;
}
function humansAllIn(room, has) {
  return room.players.filter((p) => p.type === 'human').every((p) => has(p.seat));
}
function botsDue(room, atOf) {
  return room.players.filter((p) => p.type === 'bot').every((p) => { const plan = room.game.botPlan[p.seat]; return plan && atOf(plan) <= now(); });
}
function finishTimedRound(room, nextPhase, endsAt) {
  snapshotRanks(room);
  rollBubble(room);
  room.game.phase = nextPhase;
  room.game.endsAt = endsAt;
}

// --- Game 2: Đố Vui Tốc Độ (quiz, streak bonus) ----------------------------
function stepQuiz(room, t) {
  const g = room.game;
  if (g.phase === 'question') {
    const settled = humansAllIn(room, (s) => !!g.inputs[s]) && botsDue(room, (pl) => pl.at || 0);
    if (t >= g.endsAt || settled) { resolveQuiz(room, t); return true; }
    return false;
  }
  if (g.phase === 'reveal') {
    if (t >= g.endsAt) { nextRoundOrEnd(room); return true; }
  }
  return false;
}
function resolveQuiz(room, t) {
  const g = room.game;
  const choices = {}; const pts = {};
  room.players.forEach((p) => {
    let ans = null;
    if (p.type === 'human') { const inp = g.inputs[p.seat]; if (inp) ans = inp; }
    else { const plan = g.botPlan[p.seat]; if (plan && plan.at <= g.endsAt) ans = plan; }
    choices[p.seat] = ans ? ans.choice : null;
    if (ans && ans.choice === g.current.correct) {
      const streak = (g.streaks[p.seat] || 0) + 1;
      g.streaks[p.seat] = streak;
      // Round 93 — Kahoot's published formula (their help centre,
      // "How points work"): earned = round((1 − (t/T)/2) × 200).
      // A correct answer keeps at least half of the question's 200
      // points however late it lands, and an answer inside the
      // first 0.5 s earns the full 200 with no speed deduction at
      // all (Kahoot's anti-luck guard). The streak bonus and the
      // ×2 double question are separate rules, unchanged, on top.
      const dt = Math.max(0, ans.at - g.qStart);
      const earned = dt < 500 ? 200 : Math.round((1 - (dt / QUIZ_MS) / 2) * 200);
      const streakBonus = streak >= 2 ? 25 * (streak - 1) : 0;
      pts[p.seat] = roundPoints(g, (earned + streakBonus) * (g.double ? 2 : 1));
    } else {
      g.streaks[p.seat] = 0;
      pts[p.seat] = 0;
    }
    g.points[p.seat] = (g.points[p.seat] || 0) + pts[p.seat];
  });
  g.reveal = { correct: g.current.correct, choices, points: pts, streaks: Object.assign({}, g.streaks), double: g.double ? 1 : 0 };
  g.lastRound = { round: g.round, points: pts };
  finishTimedRound(room, 'reveal', t + QUIZ_REVEAL_MS);
}

// --- Game 6: Đẩy Ra Khỏi Sàn (tick arena, gamepad held-state) ---------------
// Placement for this game is awarded once per match (300/200/100/50) as the
// follow-up spec fixes those numbers; the ×2 rule applies to round-based
// games, this one is a single continuous match.
function stepArena(room, t) {
  const g = room.game;
  if (g.phase !== 'arena') return false;
  if (t >= g.endsAt) {
    // Round 100 FORCE (sumo format): the 22s round cap — the round
    // goes to the standing blob closest to the centre.
    let winSeat = null, winD = 1e9;
    room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      if (b && b.alive && !b.out) { const d = ellipseDist(b, g.arenaR); if (d < winD) { winD = d; winSeat = p.seat; } }
    });
    arenaRoundEnd(room, winSeat);
    return true;
  }
  if (t >= g.nextTickAt) {
    // Catch-up: a caller arriving k>=2 ticks late simulates up to 4
    // of the missed ticks in this call instead of dropping all but
    // one; any deeper backlog still resyncs (snap below), so a long
    // sleep can never spiral. Behind by <=1 the loop runs exactly
    // once — bit-identical to the old 1-tick-per-call semantics.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'arena') {
      simulateTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function botBrain(room, p) {
  const g = room.game;
  // Round 100: no internal cadence gate — botDecide (the SKILL
  // pipeline) owns think/react timing; this brain always plans fresh.
  const me = g.blobs[p.seat];
  let tx = 0, ty = 0, shove = false;
  const dC = Math.hypot(me.x, me.y);
  let foe = null, foeD = 1e9;
  room.players.forEach((q) => {
    if (q.seat !== p.seat && g.blobs[q.seat] && g.blobs[q.seat].alive && !g.blobs[q.seat].out) {
      const d = Math.hypot(g.blobs[q.seat].x - me.x, g.blobs[q.seat].y - me.y);
      if (d < foeD) { foeD = d; foe = g.blobs[q.seat]; }
    }
  });
  if (dC > g.arenaR * 0.6 || !foe) { tx = -me.x; ty = -me.y; }
  else {
    tx = foe.x - me.x; ty = foe.y - me.y;
    if (foeD <= SHOVE_RANGE) shove = Math.random() < (p.difficulty === 'kho' ? 0.85 : p.difficulty === 'vua' ? 0.55 : 0.3);
  }
  if (p.difficulty === 'de' && Math.random() < 0.25) { tx = randInt(-1, 1); ty = randInt(-1, 1); }
  const intent = { x: Math.abs(tx) > 0.4 ? Math.sign(tx) : 0, y: Math.abs(ty) > 0.4 ? Math.sign(ty) : 0, shove };
  g.botIntent[p.seat] = intent;
  return intent;
}
// --- 16:9 wave: velocity tracking for client extrapolation ----------
// Arena blobs are positional (x += step each tick), so a blob's
// velocity IS the displacement its sim just applied. Arena sims call
// trackStart() before moving and trackEnd() after; the views expose
// the result as b.vx/b.vy (units per tick) and the TV client leads
// its render target by v * elapsed ticks (capped), so motion reads
// ahead of the 125ms tick instead of trailing it.
function trackStart(room) {
  const g = room.game; const s = {};
  room.players.forEach((p) => { const b = g.blobs && g.blobs[p.seat]; if (b) s[p.seat] = { x: b.x, y: b.y }; });
  return s;
}
function trackEnd(room, s) {
  const g = room.game;
  room.players.forEach((p) => {
    const b = g.blobs && g.blobs[p.seat]; const o = s[p.seat];
    if (!b || !o) return;
    // Round 98: 2dp -> 4dp. For dua-may-bay vx/vy are REAL physics
    // state (not just a view hint): at 1/60s the per-tick delta is
    // ~0.004-0.23 and 2dp rounding zeroed the acceleration outright
    // (vx reset to the rounded delta every tick — planes crept at
    // one acc-step per tick). At 62.5ms the same rounding was a
    // ~0.6% perturbation and went unnoticed.
    b.vx = Math.round((b.x - o.x) * 10000) / 10000;
    b.vy = Math.round((b.y - o.y) * 10000) / 10000;
  });
}
// The wide field's rectangle clamp (0.8u margin inside [-16,16]x[-9,9]).
function clampRect(b) {
  b.x = Math.max(-CLAMP_X, Math.min(CLAMP_X, b.x));
  b.y = Math.max(-CLAMP_Y, Math.min(CLAMP_Y, b.y));
}
// Normalised squared distance from the day-ra ellipse centre (1 = on
// the ring): the ring-out test and the finish tie-break share it.
function ellipseDist(b, R) {
  const ex = b.x / (R * (4 / 3)), ey = b.y / (R * (3 / 4));
  return ex * ex + ey * ey;
}
function simulateTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const trk = trackStart(room);
  if (g.tickCount % (g.shrinkEvery || 120) === 0 && g.arenaR > ARENA_RMIN) g.arenaR = Math.max(ARENA_RMIN, g.arenaR - 0.5); // Round 98: fallback 32 -> 120 ticks (same 2s)
  const moves = {};
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive || b.out) return;
    const mv = { x: 0, y: 0, shove: false, dash: false };
    if (p.type === 'human') {
      const pad = g.pad[p.seat] || {};
      mv.x = (pad.r ? 1 : 0) - (pad.l ? 1 : 0);
      mv.y = (pad.d ? 1 : 0) - (pad.u ? 1 : 0);
      mv.shove = !!pad.a;
      mv.dash = (!!pad.b && !(g.padPrev[p.seat] || {}).b) || bufHit(g, p.seat, 'b');
    } else {
      const intent = botDecide(room, p, () => botBrain(room, p));
      mv.x = intent.x; mv.y = intent.y; mv.shove = intent.shove;
    }
    moves[p.seat] = mv;
  });
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.dashCd[p.seat] > 0) g.dashCd[p.seat] -= 1;
    if ((g.dashBoost[p.seat] || 0) > 0) g.dashBoost[p.seat] -= 1;
    let stepMul = 1;
    // A dash pressed while standing still still goes somewhere:
    // toward the last direction this blob moved (its facing). A
    // stationary dash press used to do literally nothing, which is
    // exactly what players reported as "the button doesn't work".
    let mx = mv.x, my = mv.y;
    if (mv.dash && !mx && !my && (b.dirX || b.dirY)) { mx = b.dirX || 0; my = b.dirY || 0; }
    if (mv.dash && (mx || my) && g.dashCd[p.seat] <= 0) { g.dashBoost[p.seat] = DASH_BOOST_TICKS; g.dashCd[p.seat] = DASH_CD_TICKS; }
    if ((g.dashBoost[p.seat] || 0) > 0) stepMul = 3;
    b.x += mx * STEP_X * stepMul; b.y += my * STEP_Y * stepMul;
    if (mx || my) { b.dirX = mx; b.dirY = my; }
  });
  const alive = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive && !g.blobs[p.seat].out);
  for (let i = 0; i < alive.length; i++) {
    for (let j = i + 1; j < alive.length; j++) {
      const A = g.blobs[alive[i].seat], B = g.blobs[alive[j].seat];
      let dx = B.x - A.x, dy = B.y - A.y;
      let d = Math.hypot(dx, dy);
      if (d < 2 * BLOB_R) { // Round 88B: was 1.6 — pictures touch at 2 * BLOB_R
        if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const push = (2 * BLOB_R - d) / 2;
        A.x -= (dx / d) * push; A.y -= (dy / d) * push;
        B.x += (dx / d) * push; B.y += (dy / d) * push;
      }
    }
  }
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.shoveCd[p.seat] > 0) g.shoveCd[p.seat] -= 1;
    if (!mv.shove || g.shoveCd[p.seat] > 0) return;
    // Committed lunge (Bloop Sumo): pressing shove ALWAYS costs the
    // cooldown and throws your own body forward — whiffing beside the
    // edge can throw YOU out. A hit knocks the victim harder the
    // closer they stand to the edge (scaled by ring distance).
    g.shoveCd[p.seat] = SHOVE_CD_TICKS;
    let foe = null, foeD = 1e9;
    room.players.forEach((q) => {
      if (q.seat !== p.seat && g.blobs[q.seat] && g.blobs[q.seat].alive && !g.blobs[q.seat].out) {
        const d = Math.hypot(g.blobs[q.seat].x - b.x, g.blobs[q.seat].y - b.y);
        if (d < foeD) { foeD = d; foe = g.blobs[q.seat]; }
      }
    });
    let lx = mv.x, ly = mv.y;
    if (foe && foeD > 0.01 && foeD <= SHOVE_RANGE + 1.2) { lx = (foe.x - b.x) / foeD; ly = (foe.y - b.y) / foeD; }
    // Standing still with no foe in reach: the guide promises a
    // whiffed shove still lunges you FORWARD — forward is the last
    // direction moved (facing), or toward the ring centre before
    // the first move. Without this, a stationary shove press spent
    // the cooldown and moved nothing: the press looked dead.
    if (!lx && !ly) {
      if (b.dirX || b.dirY) { lx = b.dirX || 0; ly = b.dirY || 0; }
      else { lx = -b.x; ly = -b.y; }
    }
    const ll = Math.hypot(lx, ly);
    if (ll > 0.01) { b.x += (lx / ll) * 0.9 * (4 / 3); b.y += (ly / ll) * 0.9 * (3 / 4); }
    if (foe && foeD <= SHOVE_RANGE && foeD > 0.01) {
      const edgeMul = 0.7 + 0.9 * Math.min(1.2, ellipseDist(foe, g.arenaR));
      foe.x += ((foe.x - b.x) / foeD) * SHOVE_FORCE * edgeMul * (4 / 3);
      foe.y += ((foe.y - b.y) / foeD) * SHOVE_FORCE * edgeMul * (3 / 4);
    }
  });
  if (g.pillar) {
    room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      if (!b || !b.alive || b.out) return;
      const d = Math.hypot(b.x, b.y), minD = g.pillar + BLOB_R; // Round 88B: was + 0.8 (the old assumed radius)
      if (d < minD) {
        if (d < 0.01) { b.x = minD; b.y = 0; }
        else { b.x = b.x / d * minD; b.y = b.y / d * minD; }
      }
    });
  }
  trackEnd(room, trk);
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    // The shrinking ring is an ELLIPSE in the wide field: radii
    // (arenaR*4/3, arenaR*3/4); outside it costs a life.
    if (b.out) {
      // Round 49: a ring-out is a VISIBLE fall, not an instant
      // teleport. The blob stays where it landed (frozen; the page
      // draws it shrunk/faded) for ARENA_OUT_TICKS, then respawns at
      // the centre — or is eliminated if that was its last life.
      b.out -= 1;
      if (b.out <= 0) {
        b.out = 0;
        if (b.lives > 0) {
          const ang = rand(0, Math.PI * 2); const rr = g.arenaR * 0.3 * Math.random();
          b.x = Math.cos(ang) * rr * (4 / 3); b.y = Math.sin(ang) * rr * (3 / 4);
        } else { b.alive = false; g.elimOrder.push(p.seat); }
      }
    } else if (ellipseDist(b, g.arenaR) > 1) {
      b.lives -= 1;
      b.vx = 0; b.vy = 0;
      b.out = ARENA_OUT_TICKS;
    }
  });
  const snap = {};
  room.players.forEach((p) => { if (p.type === 'human') snap[p.seat] = Object.assign({}, g.pad[p.seat] || {}); });
  g.padPrev = snap;
  const aliveCount = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive).length;
  if (aliveCount <= 1) {
    // Round 100 FORCE (sumo format): a round ends when one blob
    // remains; the match itself ends in arenaRoundEnd when a
    // player reaches SUMO_TARGET round-wins.
    const winner = room.players.find((p) => g.blobs[p.seat] && g.blobs[p.seat].alive);
    arenaRoundEnd(room, winner ? winner.seat : null);
  }
}
// Round 100 FORCE — Bloop sumo match format {round:22, target:5}:
// rounds of SUMO_ROUND_MS, one fall eliminates for the round, first
// to SUMO_TARGET round-wins takes the match. A round that reaches
// the 22s cap with several blobs standing goes to the blob closest
// to the centre (our tiebreak — the dossier does not extract
// theirs); every round therefore produces a winner or a named
// draw only when nobody is left standing, so a match always
// terminates within 2*TARGET-1 rounds.
function arenaRoundEnd(room, winnerSeat) {
  const g = room.game;
  if (!g.roundWins) { g.roundWins = {}; room.players.forEach((p) => { g.roundWins[p.seat] = 0; }); }
  if (winnerSeat) g.roundWins[winnerSeat] = (g.roundWins[winnerSeat] || 0) + 1;
  g.lastRound = { round: g.round, entries: room.players.map((p) => ({ seat: p.seat, points: 0, wins: g.roundWins[p.seat] || 0, winner: p.seat === winnerSeat })) };
  if (winnerSeat && g.roundWins[winnerSeat] >= SUMO_TARGET) { finishSumo(room); return; }
  g.round += 1;
  setupCountdown(room);
}
function finishSumo(room) {
  const g = room.game;
  const ranking = room.players.slice().sort((a, b) => ((g.roundWins[b.seat] || 0) - (g.roundWins[a.seat] || 0)) || (a.seat - b.seat));
  const entries = ranking.map((p, i) => ({ seat: p.seat, points: placementAt(i), wins: g.roundWins[p.seat] || 0, alive: true }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: g.round, entries };
  endGame(room);
}
function finishArena(room) {
  const g = room.game;
  const aliveRanked = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive)
    .sort((a, b) => (g.blobs[b.seat].lives - g.blobs[a.seat].lives)
      || (ellipseDist(g.blobs[a.seat], g.arenaR) - ellipseDist(g.blobs[b.seat], g.arenaR))
      || (a.seat - b.seat));
  const elimRanked = g.elimOrder.slice().reverse().map((seat) => playerAt(room, seat)).filter(Boolean);
  const ranking = aliveRanked.concat(elimRanked);
  const entries = ranking.map((p, i) => ({ seat: p.seat, points: placementAt(i), lives: g.blobs[p.seat].lives, alive: g.blobs[p.seat].alive }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

// --- Game 7: Né Đạn (tick arena survival, walled arena) ---------------------
// Same tick simulation + pad held-state as Đẩy Ra Khỏi Sàn, but the arena
// has walls (blobs clamp inside, no ring-out, no shrinking). Cannonballs
// spawn from the edges on ticks and cross the field; a hit costs 1 of 3
// lives and grants INVULN_TICKS ticks of invulnerability so one ball can
// never multi-hit. Ranking: survivors first (most lives), then by elimination
// tick (eliminated later = better). Placement awarded once per match
// (300/200/100/50) like the other arena game — the ×2 rule is rounds-only.
function stepDodge(room, t) {
  const g = room.game;
  if (g.phase !== 'dodge') return false;
  if (t >= g.endsAt) { finishDodge(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'dodge') {
      simulateDodgeTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function botBrainDodge(room, p) {
  // Né Laze bot: read the telegraphed beams. Escape sideways out of
  // the beam line when there is time; jump a LOW beam when there is
  // not; never jump into a HIGH beam. Reaction cadence by difficulty
  // (kho re-reads every 8 ticks — inside the 12-tick telegraph; de
  // every 24 — often too late, as an easy bot should be).
  const g = room.game;
  // Round 100: no internal cadence gate — botDecide owns the timing.
  const me = g.blobs[p.seat];
  if (!me) return { x: 0, y: 0, jump: false };
  let mx = 0, my = 0, jump = false;
  let threat = null, threatScore = -1;
  (g.lasers || []).forEach((L) => {
    const dist = L.axis === 'h' ? me.y - L.pos : me.x - L.pos;
    if (Math.abs(dist) >= LASER_HIT + 0.45) return; // line does not cover me
    const score = (L.state === 'fire' ? 100 : 50) - L.tLeft + (Math.abs(dist) < 0.3 ? 10 : 0);
    if (score > threatScore) { threatScore = score; threat = { L, dist }; }
  });
  if (threat) {
    const { L, dist } = threat;
    const away = dist >= 0 ? 1 : -1;
    if (L.axis === 'h') my = away; else mx = away;
    const canJump = (g.jumpCd[p.seat] || 0) <= 0 && (me.air || 0) <= 0;
    if (L.kind === 'low' && canJump && (L.state === 'fire' || L.tLeft <= 11)) jump = true; // Round 98: 3 ticks -> 11 (187.5ms -> 183.3ms)
    // A HIGH beam while airborne: keep running out (cannot un-jump).
  } else {
    // No threat: drift back towards the centre.
    if (Math.abs(me.x) > 2) mx = -Math.sign(me.x);
    if (Math.abs(me.y) > 1.5) my = -Math.sign(me.y);
  }
  const intent = { x: mx, y: my, jump };
  g.botIntent[p.seat] = intent;
  return intent;
}
function spawnLaser(room, forced) {
  const g = room.game;
  const axis = forced && forced.axis ? forced.axis : (Math.random() < 0.5 ? 'h' : 'v');
  const kind = forced && forced.kind ? forced.kind : (Math.random() < 0.62 ? 'low' : 'high');
  let pos;
  if (forced && typeof forced.pos === 'number') {
    pos = forced.pos;
  } else {
    const alive = room.players.filter((pl) => g.blobs[pl.seat] && g.blobs[pl.seat].alive);
    if (alive.length && Math.random() < 0.4) { // Round 53: was 0.55 — over half of beams landed exactly on a player, compounding the cadence wipe
      const b = g.blobs[alive[randInt(0, alive.length - 1)].seat];
      pos = (axis === 'h' ? b.y : b.x) + rand(-1.2, 1.2);
    } else {
      pos = axis === 'h' ? rand(-8, 8) : rand(-15, 15);
    }
  }
  pos = Math.round(Math.max(axis === 'h' ? -8.2 : -15.2, Math.min(axis === 'h' ? 8.2 : 15.2, pos)) * 100) / 100;
  // Tracking beam (Round 44): from 30s in, some unforced beams lock
  // onto a random living player and follow them through the warn
  // phase (locking at fire) — standing still stops being safe.
  let track = 0;
  if (!forced && g.tickCount > 1800 && Math.random() < 0.3) { // Round 98: 480 ticks x3.75 (same 30s)
    const alive2 = room.players.filter((pl) => g.blobs[pl.seat] && g.blobs[pl.seat].alive);
    if (alive2.length) track = alive2[randInt(0, alive2.length - 1)].seat;
  }
  g.lasers.push({ id: ++g.laserSeq, axis, pos, kind, state: 'warn', tLeft: g.laserWarn || LASER_WARN_TICKS, track });
  return { axis, pos, kind };
}
function simulateDodgeTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const trk = trackStart(room);
  const moves = {};
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    const mv = { x: 0, y: 0, dash: false, jump: false };
    if (p.type === 'human') {
      const pad = g.pad[p.seat] || {};
      mv.x = (pad.r ? 1 : 0) - (pad.l ? 1 : 0);
      mv.y = (pad.d ? 1 : 0) - (pad.u ? 1 : 0);
      mv.dash = (!!pad.b && !(g.padPrev[p.seat] || {}).b) || bufHit(g, p.seat, 'b');
      // Round 61: jump accepts the held button and the buffered
      // press, not just the raw edge — the air/cooldown gates below
      // still pace it, so holding A hops again on landing and a
      // press a few ticks before landing is honoured.
      mv.jump = !!pad.a || bufHit(g, p.seat, 'a');
    } else {
      const intent = botDecide(room, p, () => botBrainDodge(room, p));
      mv.x = intent.x; mv.y = intent.y; mv.jump = !!intent.jump;
    }
    moves[p.seat] = mv;
  });
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.dashCd[p.seat] > 0) g.dashCd[p.seat] -= 1;
    if (g.jumpCd[p.seat] > 0) g.jumpCd[p.seat] -= 1;
    if ((b.air || 0) > 0) b.air -= 1;
    if (mv.jump && (b.air || 0) <= 0 && g.jumpCd[p.seat] <= 0) { b.air = JUMP_TICKS; g.jumpCd[p.seat] = JUMP_CD_TICKS; bufTake(g, p.seat, 'a'); }
    if ((g.dashBoost[p.seat] || 0) > 0) g.dashBoost[p.seat] -= 1;
    let stepMul = 1;
    if (mv.dash && (mv.x || mv.y) && g.dashCd[p.seat] <= 0) { g.dashBoost[p.seat] = DASH_BOOST_TICKS; g.dashCd[p.seat] = DASH_CD_TICKS; bufTake(g, p.seat, 'b'); }
    if ((g.dashBoost[p.seat] || 0) > 0) stepMul = 3;
    // Round 53: vertical escape uses STEP_X here, not STEP_Y. The
    // dodge game's core verb is escaping a telegraphed line in BOTH
    // axes within the 12-tick warn; at STEP_Y (0.094/tick) clearing
    // the 1.0 hit band from its centre takes ~11 ticks — the whole
    // warn with zero reaction time — so centred horizontal beams
    // were unescapable by running (probe53-dodge2 hit log). Other
    // arena games keep STEP_Y (their fields are not escape-timed).
    b.x += mv.x * STEP_X * stepMul; b.y += mv.y * STEP_X * stepMul;
    clampRect(b); // the wide field's walls stop you
  });
  trackEnd(room, trk);
  // Lasers: spawn on a cadence that tightens as the match goes on
  // (gap starts ~2.1s, floor ~1.06s; late match can double up). Each
  // beam telegraphs for LASER_WARN_TICKS, then fires for
  // LASER_FIRE_TICKS and is gone.
  g.spawnIn -= 1;
  if (g.spawnIn <= 0) {
    const main = spawnLaser(room);
    // Variant boards (Round 34): 1 "Dồn dập" ramps faster and doubles
    // earlier; 2 "Chớp nhoáng" keeps the classic cadence but its beams
    // telegraph for only 9 ticks (see laserWarn at setup).
    const dv = g.dodgeVar || 0;
    const storm = g.tickCount > 5400; // Round 98: 1440 ticks x3.75 // last 15s of 105s: BAO LAZE
    const dblAt = dv === 1 ? 1200 : dv === 2 ? 1440 : (dv === 3 || dv === 4) ? 0 : 1800; // Round 98: 320/384/480 x3.75 // Round 53: doubles were starting at 16s and wiping the field by ~40s — the 105s match and its storm finale were unreachable even for kho bots (probe53-dodge: ends 36-48s, storm never). Doubles now start at 30s.
    const dblP = storm ? 0.75 : ((dv === 1 || dv === 4) ? 0.6 : dv === 3 ? 0.35 : 0.4); // Round 49: variant 4 'Mưa tia' — doubles from the first beam at the fast cadence
    if (g.tickCount > dblAt && Math.random() < dblP) spawnLaser(room);
    // Composed patterns (Round 41): a PARALLEL PAIR (same axis, offset
    // +-3.4 — slip between them or around) and a CROSS (one beam of
    // each axis at once). Round 53: pushed later (50s / 62s) with the
    // cadence fix above so the designed arc can actually play out.
    if (g.tickCount > 3375 && Math.random() < 0.25) { // Round 98: 900 x3.75
      spawnLaser(room, { axis: main.axis, kind: main.kind, pos: main.pos + (Math.random() < 0.5 ? -3.4 : 3.4) });
    } else if (g.tickCount > 4125 && Math.random() < 0.25) { // Round 98: 1100 x3.75
      spawnLaser(room, { axis: main.axis === 'h' ? 'v' : 'h' });
    }
    g.spawnIn = (dv === 1 || dv === 4)
      ? Math.max(53, 113 - 15 * Math.floor(g.tickCount / 1500)) // Round 98: was max(14, 30 - 2 per 200 ticks)
      : Math.max(75, 128 - 15 * Math.floor(g.tickCount / 1950)); // Round 98: was max(20, 34 - 2 per 260 ticks)
    if (storm) g.spawnIn = Math.min(g.spawnIn, 30); // Round 98: 8 ticks x3.75
  }
  // Bonus star (Round 41): every ~15s a star lands somewhere risky;
  // walking over it restores 1 life (never above the 3 you start
  // with). It fades after 8s unclaimed.
  if (g.star) {
    g.starT -= 1;
    if (g.starT <= 0) { g.star = null; g.starIn = 900; } // Round 98: 240 x3.75 (same 15s)
  } else {
    g.starIn -= 1;
    if (g.starIn <= 0) {
      g.star = { id: 1, x: Math.round(rand(-13, 13) * 10) / 10, y: Math.round(rand(-7, 7) * 10) / 10 };
      g.starT = 480; // Round 98: 128 ticks x3.75 (same 8s)
    }
  }
  if (g.star) {
    room.players.forEach((p) => {
      if (!g.star) return;
      const b = g.blobs[p.seat];
      if (!b || !b.alive || b.lives >= DODGE_LIVES) return;
      if (Math.hypot(b.x - g.star.x, b.y - g.star.y) < 0.85) { // Round 88B: was 1.1 — drawn star r 0.39 + body 0.42 = 0.81
        b.lives += 1;
        g.star = null; g.starIn = 900; // Round 98: x3.75
      }
    });
  }
  g.lasers.forEach((L) => {
    if (L.state === 'warn' && L.track) {
      const tb = g.blobs[L.track];
      if (tb && tb.alive) {
        const want = L.axis === 'h' ? tb.y : tb.x;
        const lim = L.axis === 'h' ? 8.2 : 15.2;
        const d = Math.max(-0.0933, Math.min(0.0933, want - L.pos)); // Round 98: tracking speed 0.35/tick x(16/60) (same 5.6 u/s)
        L.pos = Math.round(Math.max(-lim, Math.min(lim, L.pos + d)) * 100) / 100;
      }
    }
    L.tLeft -= 1;
  });
  g.lasers = g.lasers.filter((L) => {
    if (L.tLeft > 0) return true;
    if (L.state === 'warn') { L.state = 'fire'; L.tLeft = LASER_FIRE_TICKS; return true; }
    return false;
  });
  // Hits: only firing beams bite. LOW hits grounded players (jump
  // it), HIGH hits airborne players (stay down). One hit per player
  // per tick at most; a hit grants the usual 2s of invulnerability.
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    if (g.invuln[p.seat] > 0) { g.invuln[p.seat] -= 1; return; }
    const airborne = (b.air || 0) > 0;
    const hit = g.lasers.some((L) => {
      if (L.state !== 'fire') return false;
      // Round 63 (user: contact must match the picture): the hit
      // band is the beam's half-thickness PLUS the blob's body
      // radius — the same +0.45 the bot brain already respects at
      // line ~959 — so a life is lost exactly when the light
      // touches the character's picture, not its centre point.
      const inLine = L.axis === 'h' ? Math.abs(b.y - L.pos) < LASER_HIT + 0.45 : Math.abs(b.x - L.pos) < LASER_HIT + 0.45;
      if (!inLine) return false;
      return L.kind === 'low' ? !airborne : airborne;
    });
    if (!hit) return;
    b.lives -= 1;
    g.invuln[p.seat] = INVULN_TICKS;
    if (b.lives <= 0) { b.alive = false; g.elimOrder.push(p.seat); g.elimTick[p.seat] = g.tickCount; }
  });
  const snap = {};
  room.players.forEach((p) => { if (p.type === 'human') snap[p.seat] = Object.assign({}, g.pad[p.seat] || {}); });
  g.padPrev = snap;
  const aliveCount = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive).length;
  if (aliveCount <= 1) finishDodge(room);
}
function finishDodge(room) {
  const g = room.game;
  const aliveRanked = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive)
    .sort((a, b) => (g.blobs[b.seat].lives - g.blobs[a.seat].lives) || (a.seat - b.seat));
  const elimRanked = g.elimOrder.slice()
    .sort((x, y) => ((g.elimTick[y] || 0) - (g.elimTick[x] || 0)) || (x - y))
    .map((seat) => playerAt(room, seat)).filter(Boolean);
  const ranking = aliveRanked.concat(elimRanked);
  const entries = ranking.map((p, i) => ({
    seat: p.seat, points: placementAt(i),
    lives: g.blobs[p.seat].lives, alive: g.blobs[p.seat].alive, elimTick: g.elimTick[p.seat] || null,
  }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

// --- Game 8: Kéo Co (team tug of war) ---------------------------------------
// Teams are fixed by seat parity: odd seats = team A, even seats = team B.
// Scoring rule (uniform for every team size): each member of the winning
// team scores 300, each member of the losing team scores 200; an exact
// tie at time out is a draw and everyone scores 200. Single match, so no
// final-round ×2. Human presses are counted at action time on the rising
// edge of the pad's B button; bots accumulate BOT_TUG presses per tick.
function collectMoves(room, brain) {
  const g = room.game;
  const moves = {};
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    const mv = { x: 0, y: 0, shove: false, dash: false, burst: false };
    if (p.type === 'human') {
      const pad = g.pad[p.seat] || {};
      mv.x = (pad.r ? 1 : 0) - (pad.l ? 1 : 0);
      mv.y = (pad.d ? 1 : 0) - (pad.u ? 1 : 0);
      mv.shove = !!pad.a;
      mv.burst = !!pad.a && !(g.padPrev[p.seat] || {}).a;
      mv.dash = (!!pad.b && !(g.padPrev[p.seat] || {}).b) || bufHit(g, p.seat, 'b');
    } else {
      const intent = botDecide(room, p, () => brain(room, p)); // Round 100: every brain runs through the SKILL pipeline
      mv.x = intent.x; mv.y = intent.y; mv.shove = !!intent.shove;
      mv.dash = !!intent.dash; mv.burst = !!intent.burst;
    }
    moves[p.seat] = mv;
  });
  return moves;
}
function applyMoves(room, moves, opts) {
  const g = room.game;
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.dashCd[p.seat] > 0) g.dashCd[p.seat] -= 1;
    if ((g.dashBoost[p.seat] || 0) > 0) g.dashBoost[p.seat] -= 1;
    let stepMul = 1;
    if (opts.holderSeat === p.seat) stepMul = HOLDER_SPEED * (opts.holderMul || 1);
    if (mv.dash && (mv.x || mv.y) && g.dashCd[p.seat] <= 0) { g.dashBoost[p.seat] = DASH_BOOST_TICKS; g.dashCd[p.seat] = DASH_CD_TICKS; }
    if ((g.dashBoost[p.seat] || 0) > 0) stepMul = 3;
    b.x += mv.x * STEP_X * stepMul; b.y += mv.y * STEP_Y * stepMul;
    if (opts.clampBox) {
      // Sơn Sàn: clamp to the paint grid's extent (cells span
      // [-14.4,14.4]x[-8,8]); other clampBox callers pass a square m.
      const mx = opts.clampX != null ? opts.clampX : opts.clampBox;
      const my = opts.clampY != null ? opts.clampY : opts.clampBox;
      b.x = Math.max(-mx, Math.min(mx, b.x)); b.y = Math.max(-my, Math.min(my, b.y));
    } else {
      clampRect(b); // the wide field's walls stop you
    }
  });
}
function separateBlobs(room, dist) {
  // Round 88B: the separation distance is the two movers' VISIBLE
  // radii summed — 2 * BLOB_R (0.84) for mascot blobs (they used to
  // stop 1.6 apart, ~0.83u of air between the pictures); xe-tank
  // passes 1.15 for its bigger drawn hulls (~0.55 half-extent each).
  const sep = dist || 2 * BLOB_R;
  const g = room.game;
  const alive = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive);
  for (let i = 0; i < alive.length; i++) {
    for (let j = i + 1; j < alive.length; j++) {
      const A = g.blobs[alive[i].seat], B = g.blobs[alive[j].seat];
      let dx = B.x - A.x, dy = B.y - A.y;
      let d = Math.hypot(dx, dy);
      if (d < sep) {
        if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const push = (sep - d) / 2;
        A.x -= (dx / d) * push; A.y -= (dy / d) * push;
        B.x += (dx / d) * push; B.y += (dy / d) * push;
      }
    }
  }
}
// A-button shoves for the walled games. onHit(room, attackerSeat,
// victimSeat, vx, vy) receives the victim's position from BEFORE the
// knockback displacement (where the victim stood when hit).
function applyShoves(room, moves, force, onHit, opts) {
  const g = room.game;
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (opts && opts.skipSeat === p.seat) return;
    if (g.shoveCd[p.seat] > 0) g.shoveCd[p.seat] -= 1;
    if (!mv.shove || g.shoveCd[p.seat] > 0) return;
    let foe = null, foeSeat = null, foeD = 1e9;
    room.players.forEach((q) => {
      if (q.seat !== p.seat && g.blobs[q.seat] && g.blobs[q.seat].alive && !g.blobs[q.seat].out) {
        const d = Math.hypot(g.blobs[q.seat].x - b.x, g.blobs[q.seat].y - b.y);
        if (d < foeD) { foeD = d; foe = g.blobs[q.seat]; foeSeat = q.seat; }
      }
    });
    if (foe && foeD <= SHOVE_RANGE && foeD > 0.01) {
      const vx = foe.x, vy = foe.y;
      foe.x += ((foe.x - b.x) / foeD) * force * (4 / 3);
      foe.y += ((foe.y - b.y) / foeD) * force * (3 / 4);
      clampRect(foe); // the wall stops the knockback too
      g.shoveCd[p.seat] = (opts && opts.cdTicks) || SHOVE_CD_TICKS;
      if (onHit) onHit(room, p.seat, foeSeat, vx, vy);
    }
  });
}
function snapshotPad(room) {
  const g = room.game;
  const snap = {};
  room.players.forEach((p) => { if (p.type === 'human') snap[p.seat] = Object.assign({}, g.pad[p.seat] || {}); });
  g.padPrev = snap;
  // Round 61: age the input buffer once per simulated tick (this
  // runs at the end of every simulate*Tick, inner catch-up loops
  // included, so the window is real ticks everywhere).
  // Round 88A: each queued press ages independently; expired
  // presses fall out of the FIFO, live ones keep their order.
  if (g.pressBuf) for (const s2 in g.pressBuf) { const pb2 = g.pressBuf[s2]; for (const k2 in pb2) { const q2 = pb2[k2]; if (!Array.isArray(q2)) { delete pb2[k2]; continue; } for (let i2 = q2.length - 1; i2 >= 0; i2--) { q2[i2] -= 1; if (q2[i2] <= 0) q2.splice(i2, 1); } if (!q2.length) delete pb2[k2]; } }
}
// Single-match ranking shared by the three games: most of `values` wins;
// ties go to the earlier seat (stated rule, applied consistently).
function finishByValue(room, values, valueKey) {
  const g = room.game;
  const ranking = room.players.slice()
    .sort((a, b) => ((values[b.seat] || 0) - (values[a.seat] || 0)) || (a.seat - b.seat));
  const entries = ranking.map((p, i) => {
    const e = { seat: p.seat, points: placementAt(i) };
    e[valueKey] = values[p.seat] || 0;
    return e;
  });
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}
// ---------------------------------------------------------------------------
// Co-op finish path: a team score maps to a tier via a descending table
// of [minScore, tier]; every player banks TIER_POINTS[tier]. The results
// screen reads room.lastGame.teamResult for the team banner.
// ---------------------------------------------------------------------------
function coopTier(score, table) {
  for (let i = 0; i < table.length; i++) { if (score >= table[i][0]) return table[i][1]; }
  return 'none';
}
function finishCoop(room, score, tier, unit) {
  const g = room.game;
  const pointsEach = TIER_POINTS[tier];
  g.teamResult = { score, tier, tierLabel: TIER_LABELS[tier], pointsEach, unit };
  const entries = room.players.map((p) => ({ seat: p.seat, points: pointsEach }));
  entries.forEach((e) => { g.points[e.seat] = pointsEach; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}
// Chèo Thuyền: one in-window stroke adds an equal share of a full
// stroke. CREW SYNCHRONY (Round 41): when two different rowers land
// strokes for the SAME beat within 120ms of each other, the pair
// resonates — one bonus share is added (the pair produces 3 shares
// instead of 2 = x1.5), once per pair per beat.
function addRowDistance(room, seat, beatK, atMs) {
  const g = room.game;
  const share = ROW_FULL_STROKE / Math.max(1, room.players.length);
  let add = share;
  if (beatK != null && atMs != null) {
    if (!g.beatStrokes) g.beatStrokes = {};
    const prev = g.beatStrokes[beatK] || [];
    let synced = false;
    prev.forEach((ps) => {
      if (ps.seat !== seat && Math.abs(ps.at - atMs) <= 120 && !ps.paired) { ps.paired = true; synced = true; }
    });
    if (synced) { add += share; g.syncCount = (g.syncCount || 0) + 1; g.lastSyncAt = atMs; }
    prev.push({ seat, at: atMs, paired: synced });
    g.beatStrokes[beatK] = prev;
  }
  g.distance = Math.round((g.distance + add) * 1000) / 1000;
  g.hits[seat] = (g.hits[seat] || 0) + 1;
}
function rowWindowMs(room) {
  // NUOC RUT (Round 41): over the last 20% of the course the stroke
  // window widens by 35% — the sprint rewards bold rhythm.
  const g = room.game;
  return g.distance >= ROW_COURSE * 0.8 ? Math.round(ROW_WINDOW_MS * 1.35) : ROW_WINDOW_MS;
}
// Round 100 FORCE — the bot decision layer, rebuilt to Bloop's
// SKILL architecture (user order 2026-12-07 23:18; values from
// BLOOP_GAME_CONFIGS.md module 207 + BLOOP_FORENSICS.md §3.5):
//   think: every bot re-plans at most every 50 ms (3 ticks);
//   react: a NEW plan does not execute at once — it matures after
//     the tier's stimulus->action delay (0.32 / 0.16 / 0.05 s,
//     tick-quantised to 20 / 10 / 3 ticks);
//   aim:   at execution the plan's direction is perturbed by a
//     random angle within +-aim radians (0.35 / 0.15 / 0.04),
//     re-quantised to the 8-way grid our intents use;
//   slip:  at execution, with probability slip (0.25 / 0.08 / 0)
//     the plan drops to neutral for that cycle;
//   look:  prediction horizons scale by look (0.35 / 0.7 / 1.1) —
//     wired where a brain leads a moving target (soccer).
// The brains stay our own planners; botDecide wraps every brain
// call so the pipeline is uniform across games. This REPLACES the
// old per-tier decision cadence (30/60/90 ticks): the R100
// parameter experiment proved the cadence knob alone could not
// carry their react values (soccer 0/6 finishes, 0 goals); with
// the error channels present, their exact tier values run here,
// gated by the bot-vs-bot acceptance battery.
const SKILL = {
  de:  { reactTicks: 20, aim: 0.35, slip: 0.25, look: 0.35 },
  vua: { reactTicks: 10, aim: 0.15, slip: 0.08, look: 0.7 },
  kho: { reactTicks: 3,  aim: 0.04, slip: 0,    look: 1.1 },
};
function skillOf(p) { return SKILL[p.difficulty] || SKILL.vua; }
function intentChanged(a, b) {
  if (!a || !b) return true;
  for (const k in b) if (a[k] !== b[k]) return true;
  for (const k in a) if (!(k in b)) return true;
  return false;
}
function neutralOf(intent) {
  const o = {};
  for (const k in intent) { const v = intent[k]; o[k] = typeof v === 'number' ? 0 : (typeof v === 'boolean' ? false : v); }
  return o;
}
function aimPerturb(intent, aim) {
  if (!aim || typeof intent.x !== 'number' || typeof intent.y !== 'number' || (intent.x === 0 && intent.y === 0)) return intent;
  const th = (Math.random() * 2 - 1) * aim;
  const cos = Math.cos(th), sin = Math.sin(th);
  const nx = intent.x * cos - intent.y * sin, ny = intent.x * sin + intent.y * cos;
  const o = Object.assign({}, intent);
  if (Number.isInteger(intent.x) && Number.isInteger(intent.y)) {
    o.x = Math.abs(nx) > 0.4 ? Math.sign(nx) : 0;
    o.y = Math.abs(ny) > 0.4 ? Math.sign(ny) : 0;
  } else { o.x = nx; o.y = ny; }
  return o;
}
// One-shot edge fields: flags whose consumer TOGGLES on every
// read (the frog gulp swallows when empty, spits when full — a
// persisted gulp read as a level flickers the passenger in and
// out every tick, measured in r100-frog-diag2). In Bloop's model
// bot outputs are pad MESSAGES — edges fire once. Here: an edge
// field is present in the returned intent only on the FIRST tick
// after its plan matures; later returns of the same plan carry it
// cleared. The other edge flags (kick, atk, shove, dash, burst)
// are NOT in this set: their consumers are cooldown-gated
// (kickCd / atkCd / shoveCd / dashCd / fireCd all exceed the
// plan-persistence window), so a held flag cannot double-fire.
const EDGE_ONCE = { gulp: 1 };
function botDecide(room, p, freshFn) {
  const g = room.game;
  if (!g.botPipe) g.botPipe = {};
  let st = g.botPipe[p.seat];
  if (!st || st.round !== g.round) st = g.botPipe[p.seat] = { round: g.round, active: null, pending: null, at: 0, edgeLive: false };
  const sk = skillOf(p);
  if (st.pending && g.tickCount >= st.at) {
    let act = st.pending; st.pending = null;
    if (sk.slip > 0 && Math.random() < sk.slip) act = neutralOf(act);
    else act = aimPerturb(act, sk.aim);
    st.active = act;
    st.edgeLive = true;
  }
  if ((g.tickCount + p.seat) % 3 === 0) { // the 50 ms think loop, seat-phased
    const fresh = freshFn();
    if (fresh && intentChanged(fresh, st.pending || st.active)) {
      if (!st.pending) st.at = g.tickCount + sk.reactTicks;
      st.pending = Object.assign({}, fresh);
    }
    if (!st.active) st.active = neutralOf(st.pending || fresh || { x: 0, y: 0 });
  }
  if (!st.active) return { x: 0, y: 0 };
  if (st.edgeLive) { st.edgeLive = false; return st.active; }
  let hasEdge = false;
  for (const k in EDGE_ONCE) if (st.active[k]) { hasEdge = true; break; }
  if (!hasEdge) return st.active;
  const out = Object.assign({}, st.active);
  for (const k in EDGE_ONCE) if (out[k]) out[k] = false;
  return out;
}
function brainCadence(p) { return p.difficulty === 'kho' ? 30 : p.difficulty === 'vua' ? 60 : 90; } // Round 98: 8/16/24 ticks x3.75 (same 0.5s/1s/1.5s). Round 100: superseded by the SKILL pipeline above (botDecide) — no brain gates on it any more; kept for the record.
function cachedIntent(room, p) {
  // Round 100: the cadence cache is gone — botDecide owns the
  // think/react timing now, so a brain reached through it always
  // computes its fresh plan. Returning null forces exactly that.
  return null;
}
function nearestFoe(room, p) {
  const g = room.game;
  const me = g.blobs[p.seat];
  let foe = null, foeSeat = null, foeD = 1e9;
  room.players.forEach((q) => {
    if (q.seat !== p.seat && g.blobs[q.seat] && g.blobs[q.seat].alive && !g.blobs[q.seat].out) {
      const d = Math.hypot(g.blobs[q.seat].x - me.x, g.blobs[q.seat].y - me.y);
      if (d < foeD) { foeD = d; foe = g.blobs[q.seat]; foeSeat = q.seat; }
    }
  });
  return { foe, foeSeat, foeD };
}
function dirIntent(tx, ty) {
  return { x: Math.abs(tx) > 0.4 ? Math.sign(tx) : 0, y: Math.abs(ty) > 0.4 ? Math.sign(ty) : 0 };
}

// --- Game 10: Cướp Sao (star grab arena, walled) ---------------------------
// Stars sit on the field; flying over one banks its value at once (a
// golden star is worth 3). The A shove has extra knockback here and
// knocks one banked point out of the victim as a loose star where they
// stood. Ranked by banked value after STEAL_MS; ties -> earlier seat.
function spawnStar(room, gold) {
  const g = room.game;
  let x = 0, y = 0;
  if (gold) {
    // Gold stars (Round 41): spawn at the candidate FARTHEST from the
    // current leader — the comeback star lands where the leader is
    // not. (Normal stars keep the original first-fit draw below, so
    // their random sequence is unchanged.)
    let leader = null, top = -1;
    room.players.forEach((p) => { if ((g.banked[p.seat] || 0) > top) { top = g.banked[p.seat] || 0; leader = g.blobs[p.seat]; } });
    let best = -1e9;
    for (let i = 0; i < 8; i++) {
      const ang = rand(0, Math.PI * 2); const rr = rand(2, 8.5);
      const cx = Math.cos(ang) * rr * (4 / 3), cy = Math.sin(ang) * rr * (3 / 4);
      let ok = true;
      (g.stars || []).forEach((s) => { if (Math.hypot(s.x - cx, s.y - cy) < 2) ok = false; });
      const score = leader ? Math.hypot(leader.x - cx, leader.y - cy) - (ok ? 0 : 100) : (ok ? 1 : -1);
      if (score > best) { best = score; x = cx; y = cy; }
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const ang = rand(0, Math.PI * 2); const rr = rand(2, 8.5);
      x = Math.cos(ang) * rr * (4 / 3); y = Math.sin(ang) * rr * (3 / 4);
      let ok = true;
      (g.stars || []).forEach((s) => { if (Math.hypot(s.x - x, s.y - y) < 2) ok = false; });
      if (ok) break;
    }
  }
  g.starSeq += 1;
  const st = { id: g.starSeq, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, gold: !!gold, pickAt: g.tickCount };
  // Variant 1 "Sao Bay": the gold star drifts in a slow circle around
  // its spawn point — worth 3, but you have to chase it.
  if ((st.gold && g.stealVar === 1) || g.stealVar === 3 || g.stealVar === 4) { st.ax = st.x; st.ay = st.y; st.da = rand(0, Math.PI * 2); } // Round 47: variant 3 'Sao trôi' anchors EVERY star
  g.stars.push(st);
}
function botBrainSteal(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  if (cached) return cached;
  const me = g.blobs[p.seat];
  let star = null, sd = 1e9;
  (g.stars || []).forEach((s) => {
    const d = Math.hypot(s.x - me.x, s.y - me.y) * (s.gold && p.difficulty !== 'de' ? 0.4 : 1);
    if (d < sd) { sd = d; star = s; }
  });
  let tx = 0, ty = 0, dash = false, shove = false;
  if (star) {
    tx = star.x - me.x; ty = star.y - me.y;
    if (star.gold && Math.hypot(tx, ty) > 4 && p.difficulty !== 'de') dash = true;
  }
  const near = nearestFoe(room, p);
  if (!star && near.foe) { tx = near.foe.x - me.x; ty = near.foe.y - me.y; }
  if (near.foe && near.foeD <= SHOVE_RANGE) {
    const leader = Math.max.apply(null, room.players.map((q) => g.banked[q.seat] || 0));
    const isLeader = (g.banked[near.foeSeat] || 0) > 0 && (g.banked[near.foeSeat] || 0) === leader;
    const prob = p.difficulty === 'kho' ? 0.85 : p.difficulty === 'vua' ? 0.55 : 0.3;
    if ((isLeader || !star) && Math.random() < prob) shove = true;
  }
  if (p.difficulty === 'de' && Math.random() < 0.2) { tx = randInt(-1, 1); ty = randInt(-1, 1); }
  const intent = Object.assign(dirIntent(tx, ty), { shove, dash });
  g.botIntent[p.seat] = intent;
  return intent;
}
function stepSteal(room, t) {
  const g = room.game;
  if (g.phase !== 'steal') return false;
  // Round 100 FORCE: Bloop tromqua target:5 — the first player to
  // bank 5 stars ends the match immediately.
  if (room.players.some((p) => (g.banked[p.seat] || 0) >= STEAL_TARGET)) { finishByValue(room, g.banked, 'banked'); return true; }
  if (t >= g.endsAt) { finishByValue(room, g.banked, 'banked'); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'steal') {
      simulateStealTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateStealTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const trk = trackStart(room);
  const moves = collectMoves(room, botBrainSteal);
  applyMoves(room, moves, {});
  separateBlobs(room);
  applyShoves(room, moves, STEAL_SHOVE_FORCE, (rm, attackerSeat, victimSeat, vx, vy) => {
    const gg = rm.game;
    if ((gg.banked[victimSeat] || 0) > 0) {
      gg.banked[victimSeat] -= 1;
      gg.starSeq += 1;
      gg.stars.push({ id: gg.starSeq, x: Math.round(vx * 100) / 100, y: Math.round(vy * 100) / 100, gold: false, pickAt: gg.tickCount + DROP_LOCK_TICKS, dropped: true });
    }
  });
  // Variant drift + showers (Round 34).
  if (g.stealVar === 1 || g.stealVar === 3 || g.stealVar === 4) {
    (g.stars || []).forEach((s) => {
      if (s.ax != null && (s.gold || g.stealVar === 3 || g.stealVar === 4)) {
        s.x = Math.round((s.ax + Math.cos(s.da + g.tickCount * 0.0056) * 1.6) * 100) / 100; // Round 98: drift 0.021 rad/tick x(16/60)
        s.y = Math.round((s.ay + Math.sin(s.da + g.tickCount * 0.0056) * 1.6) * 100) / 100;
      }
    });
  } else if (g.stealVar === 2) {
    g.showerIn -= 1;
    if (g.showerIn <= 0) {
      g.showerIn = 1575; // Round 98: x3.75
      if ((g.stars || []).length <= 6) { spawnStar(room, false); spawnStar(room, false); }
    }
  }
  // Pickups: the nearest blob in range banks the star (ties -> the
  // earlier seat, which is room.players order).
  const remaining = [];
  (g.stars || []).forEach((s) => {
    let taker = null, td = 1e9;
    if (g.tickCount >= (s.pickAt || 0)) {
      room.players.forEach((p) => {
        const b = g.blobs[p.seat];
        if (!b || !b.alive) return;
        const d = Math.hypot(b.x - s.x, b.y - s.y);
        if (d <= 0.85 && d < td) { td = d; taker = p.seat; } // Round 88B: was 1.3 — drawn star r 0.39 + body 0.42 = 0.81
      });
    }
    if (taker) g.banked[taker] = (g.banked[taker] || 0) + (s.gold ? 3 : 1);
    else remaining.push(s);
  });
  g.stars = remaining;
  trackEnd(room, trk);
  // MUA SAO (Round 41): the last 20s of the 75s match double the star
  // supply — the floor keeps 4 normal stars and gold ticks twice as
  // fast, so a trailing player can still flip the board.
  const starStorm = g.stealVar === 4 || g.tickCount > 3300; // Round 98: 880 ticks x3.75 (same 55s) // Round 49: variant 4 'Bão sao' storms from the first tick
  let normals = g.stars.filter((s) => !s.gold).length;
  while (normals < (starStorm ? 4 : 2)) { spawnStar(room, false); normals += 1; }
  g.goldIn -= starStorm ? 2 : 1;
  if (g.goldIn <= 0) {
    if (!g.stars.some((s) => s.gold)) spawnStar(room, true);
    g.goldIn = GOLD_EVERY_TICKS;
  }
  snapshotPad(room);
}

// --- Game 11: Giữ Vương Miện (keep the crown, walled arena) ----------------
// The crown rests at the centre; touching it picks it up. Bloop port
// (Round 41): the holder banks +1 hold point per second (x2 in the
// rush after 70% of the match) and moves at HOLDER_SPEED; the holder
// cannot shove; a shove knocks the crown ~1/5 of the arena away and
// only the loser is locked out of re-grabbing for CROWN_LOCK_TICKS
// (0.8s). Ranked by hold points; ties -> earlier seat.
function botBrainCrown(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  if (cached) return cached;
  const me = g.blobs[p.seat];
  let tx = 0, ty = 0, shove = false, dash = false;
  const near = nearestFoe(room, p);
  if (g.crown.holder === p.seat) {
    // Flee with the crown: away from the nearest foe, biased back
    // towards the centre when hugging the wall.
    if (near.foe) { tx = me.x - near.foe.x; ty = me.y - near.foe.y; }
    if (ellipseDist(me, ARENA_R0) > 0.49) { tx += -me.x * 0.7; ty += -me.y * 0.7; }
  } else {
    const tp = g.crown.holder ? g.blobs[g.crown.holder] : g.crown;
    tx = tp.x - me.x; ty = tp.y - me.y;
    const d = Math.hypot(tx, ty);
    if (d > 5 && p.difficulty !== 'de') dash = true;
    if (g.crown.holder && d <= SHOVE_RANGE) {
      const prob = p.difficulty === 'kho' ? 0.85 : p.difficulty === 'vua' ? 0.55 : 0.3;
      if (Math.random() < prob) shove = true;
    }
  }
  const intent = Object.assign(dirIntent(tx, ty), { shove, dash });
  g.botIntent[p.seat] = intent;
  return intent;
}
function stepCrown(room, t) {
  const g = room.game;
  if (g.phase !== 'crown') return false;
  if (t >= g.endsAt) { finishByValue(room, g.hold, 'hold'); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'crown') {
      simulateCrownTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateCrownTick(room) {
  const g = room.game;
  g.tickCount += 1;
  // Bloop "Keep the Crown" port (Round 41): at 70% of the match the
  // RUSH begins — hold points x2, the holder runs slower still, and
  // shoves recharge faster. The holder can never shove; a knock-off
  // sends the crown ~1/5 of the arena away and only the loser is
  // locked out of re-grabbing, for 0.8 s.
  const rush = g.tickCount >= 2700; // Round 98: 720 ticks x3.75 (same 45s) // Round 43: RUSH at 60% of the match (was 840 = 70%)
  g.crown.rush = rush;
  const trk = trackStart(room);
  const moves = collectMoves(room, botBrainCrown);
  applyMoves(room, moves, { holderSeat: g.crown.holder, holderMul: rush ? 0.88 : 1 });
  separateBlobs(room);
  applyShoves(room, moves, SHOVE_FORCE, (rm, attackerSeat, victimSeat, vx, vy) => {
    const gg = rm.game;
    if (gg.crown.holder === victimSeat) {
      const ab = gg.blobs[attackerSeat];
      let dx = vx - ab.x, dy = vy - ab.y;
      const d = Math.hypot(dx, dy) || 1;
      const crownPos = { x: vx + (dx / d) * 6.4, y: vy + (dy / d) * 3.84 };
      clampRect(crownPos);
      gg.crown.holder = null;
      gg.crown.acc = 0;
      gg.crown.x = Math.round(crownPos.x * 100) / 100; gg.crown.y = Math.round(crownPos.y * 100) / 100;
      gg.crown.lockTicks = CROWN_LOCK_TICKS;
      gg.crown.lockSeat = victimSeat;
    }
  }, { skipSeat: g.crown.holder, cdTicks: rush ? 53 : 79 }); // Round 98: 14/21 ticks x3.75 (875ms/1312.5ms -> 883/1317, +1%/+0.3%)
  trackEnd(room, trk);
  if (g.crown.holder) {
    const hb = g.blobs[g.crown.holder];
    g.crown.x = hb.x; g.crown.y = hb.y;
    // +1 hold point per second of holding (x2 in the rush = one per
    // 8 ticks), counted from the pickup so the rate is exact.
    g.crown.acc = (g.crown.acc || 0) + 1;
    if (g.crown.acc >= (rush ? 30 : 60)) { g.crown.acc = 0; g.hold[g.crown.holder] = (g.hold[g.crown.holder] || 0) + 1; } // Round 98: 8/16 ticks x3.75 (same 0.5s/1s per point)
  } else {
    if (g.crown.lockTicks > 0) g.crown.lockTicks -= 1;
    let taker = null, td = 1e9;
    room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      if (!b || !b.alive) return;
      if (g.crown.lockTicks > 0 && g.crown.lockSeat === p.seat) return; // only the loser waits
      const d = Math.hypot(b.x - g.crown.x, b.y - g.crown.y);
      if (d <= 0.78 && d < td) { td = d; taker = p.seat; } // Round 88B: was 1.3 — drawn crown r 0.33 + body 0.42 = 0.75
    });
    if (taker) {
      g.crown.holder = taker;
      g.crown.acc = 0;
      g.hold[taker] = (g.hold[taker] || 0) + 1;
    }
  }
  snapshotPad(room);
}

// --- Game 12: Sơn Sàn (paint the floor, walled square arena) ---------------
// The floor is a 12x12 grid; entering a cell paints it your colour and
// opponents can repaint it. A (rising edge) fires a 3x3 paint burst with
// a 2s cooldown — the one flourish kept, because it makes comebacks
// possible without complicating the base loop. Ranked by cells owned at
// the end; ties -> earlier seat.
function botBrainShared(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  let want;
  if (cached) want = cached;
  else {
    const me = g.shared;
    let tx = g.star ? g.star.x - me.x : 0, ty = g.star ? g.star.y - me.y : 0;
    let ball = null, bd = 1e9;
    (g.balls || []).forEach((b) => {
      const d = Math.hypot(b.x - me.x, b.y - me.y);
      if (d < bd) { bd = d; ball = b; }
    });
    if (ball && bd < 5) { tx = me.x - ball.x; ty = me.y - ball.y; } // flee the nearest ball
    want = dirIntent(tx, ty);
    g.botIntent[p.seat] = { x: want.x, y: want.y };
  }
  // Cooperate: a bot may only push the directions it owns.
  return {
    x: (want.x > 0 && g.owners.r === p.seat) || (want.x < 0 && g.owners.l === p.seat) ? want.x : 0,
    y: (want.y > 0 && g.owners.d === p.seat) || (want.y < 0 && g.owners.u === p.seat) ? want.y : 0,
  };
}

function spawnSharedStar(room) {
  const g = room.game;
  let x = 0, y = 0;
  for (let i = 0; i < 12; i++) {
    const ang = rand(0, Math.PI * 2); const rr = rand(2.5, 8.5);
    x = Math.cos(ang) * rr * (4 / 3); y = Math.sin(ang) * rr * (3 / 4);
    const inWall = (g.mazeWalls || []).some((w) => x > w.x - 1 && x < w.x + w.w + 1 && y > w.y - 1 && y < w.y + w.h + 1);
    if (inWall) continue;
    if (!g.shared || Math.hypot(x - g.shared.x, y - g.shared.y) >= 3) break;
  }
  g.star = { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
  g.starTick = g.tickCount;
}

function stepShared(room, t) {
  const g = room.game;
  if (g.phase !== 'shared') return false;
  if (t >= g.endsAt) { finishShared(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'shared') {
      simulateSharedTick(room);
      if (room.game !== g) return true; // hearts ran out mid-tick
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateSharedTick(room) {
  const g = room.game;
  g.tickCount += 1;
  // Sum the owned-direction inputs: each direction has exactly one
  // owner, so the blob moves at most MOVE_STEP per axis per tick.
  let mx = 0, my = 0;
  room.players.forEach((p) => {
    let ix = 0, iy = 0;
    if (p.type === 'human') {
      const pad = g.pad[p.seat] || {};
      ix = (pad.r ? 1 : 0) - (pad.l ? 1 : 0);
      iy = (pad.d ? 1 : 0) - (pad.u ? 1 : 0);
    } else {
      const intent = botDecide(room, p, () => botBrainShared(room, p));
      ix = intent.x; iy = intent.y;
    }
    if (ix > 0 && g.owners.r === p.seat) mx += 1;
    if (ix < 0 && g.owners.l === p.seat) mx -= 1;
    if (iy > 0 && g.owners.d === p.seat) my += 1;
    if (iy < 0 && g.owners.u === p.seat) my -= 1;
  });
  const b = g.shared;
  const ox = b.x, oy = b.y;
  const walls = g.mazeWalls || null;
  if (walls) slideCircle(b, mx * STEP_X, my * STEP_Y, 0.55, walls, CLAMP_X, CLAMP_Y); // Round 88B: the shared blob's drawn circle radius is 0.53 (svg circle 58px of the 66px box), not 0.8
  else { b.x += mx * STEP_X; b.y += my * STEP_Y; clampRect(b); }
  // Round 98: the state rounding goes 2dp -> 4dp. At 62.5ms the 2dp
  // rounding was lossless on average (step 0.1667); at 1/60s the step
  // is 0.0444 and 2dp rounding eats ~10% of the shared blob's speed.
  b.x = Math.round(b.x * 10000) / 10000; b.y = Math.round(b.y * 10000) / 10000;
  b.vx = Math.round((b.x - ox) * 10000) / 10000; b.vy = Math.round((b.y - oy) * 10000) / 10000; // Round 98: 4dp like the position (view velocity precision)
  // Hedge crash (Bloop blame rule): pushing hard into a hedge and
  // barely moving knocks one collected star loose, and the leg(s)
  // that pushed into the wall are named. Gated to one crash per 2s
  // so grinding a wall does not drain the team.
  if (walls && (mx || my) && g.tickCount - g.lastCrashTick >= 120) { // Round 98: 32 ticks x3.75 (same 2s gate)
    const blockedX = mx !== 0 && Math.abs(b.x - ox) < Math.abs(mx * STEP_X) * 0.4;
    const blockedY = my !== 0 && Math.abs(b.y - oy) < Math.abs(my * STEP_Y) * 0.4;
    if (blockedX || blockedY) {
      const blamed = [];
      if (blockedX) blamed.push(g.owners[mx > 0 ? 'r' : 'l']);
      if (blockedY) blamed.push(g.owners[my > 0 ? 'd' : 'u']);
      g.lastCrashTick = g.tickCount;
      g.lastCrash = { seats: blamed, until: g.tickCount + 90 }; // Round 98: 24 ticks x3.75 (same 1.5s)
      blamed.forEach((s) => { g.crashes[s] = (g.crashes[s] || 0) + 1; });
      if (g.checks > 0) g.checks -= 1;
    }
  }
  // LEG SWAPS on the reference cadence: first at 20s, then every
  // 14s, then every 8s in the last third. Owners rotate by one.
  if (g.tickCount >= g.nextSwapTick) {
    const dirs = ['u', 'r', 'd', 'l'];
    const old = g.owners; const rotated = {};
    dirs.forEach((d, i) => { rotated[d] = old[dirs[(i + dirs.length - 1) % dirs.length]]; });
    g.owners = rotated;
    g.swapFlashUntil = g.tickCount + 60; // Round 98: 16 ticks x3.75 (same 1s)
    g.nextSwapTick += g.tickCount < 3600 ? 840 : 480; // Round 98: 224/128 ticks x3.75, threshold 960 x3.75 (same 14s/8s, 60s breakpoint)
  }
  // Star touch scores for the team; 15 stars wins the match early.
  if (g.star && Math.hypot(g.star.x - b.x, g.star.y - b.y) <= 0.95) { // Round 88B: was 1.3 — drawn star r 0.39 + shared visible r 0.53 = 0.92
    g.checks += 1;
    if (g.checks >= 15) { finishShared(room); return; }
    spawnSharedStar(room);
  }
  else if (g.star && g.tickCount - g.starTick >= STAR_STALE_TICKS) spawnSharedStar(room);
  // Cannonballs: same edge-spawn pattern as Né Đạn, lower density.
  g.spawnIn -= 1;
  if (g.spawnIn <= 0) {
    const side = randInt(0, 3);
    let x = 0, y = 0;
    if (side === 0) { x = -17.5; y = rand(-8.5, 8.5); } else if (side === 1) { x = 17.5; y = rand(-8.5, 8.5); }
    else if (side === 2) { x = rand(-15.5, 15.5); y = -10.5; } else { x = rand(-15.5, 15.5); y = 10.5; }
    const tx = rand(-8, 8), ty = rand(-4.5, 4.5);
    const dx = tx - x, dy = ty - y; const dd = Math.hypot(dx, dy) || 1;
    g.balls.push({ x, y, vx: (dx / dd) * SHARED_BALL_SPEED * (4 / 3), vy: (dy / dd) * SHARED_BALL_SPEED * (3 / 4) });
    g.spawnIn = Math.max(150, 240 - 15 * Math.floor(g.tickCount / 2880)); // Round 98: was max(40, 64 - 2 per 384 ticks) — same 4s -> 2.5s ramp over time
  }
  g.balls.forEach((ball) => { ball.x += ball.vx; ball.y += ball.vy; });
  g.balls = g.balls.filter((ball) => Math.abs(ball.x) <= 19 && Math.abs(ball.y) <= 12);
  if (g.sharedInvuln > 0) g.sharedInvuln -= 1;
  else {
    const idx = g.balls.findIndex((ball) => Math.hypot(ball.x - b.x, ball.y - b.y) < BALL_HIT_DIST);
    if (idx >= 0) {
      g.balls.splice(idx, 1);
      g.hearts -= 1;
      g.sharedInvuln = INVULN_TICKS;
      if (g.hearts <= 0) { finishShared(room); return; }
    }
  }
  snapshotPad(room);
}
function finishShared(room) {
  const g = room.game;
  finishCoop(room, g.checks, coopTier(g.checks, SHARED_TIERS), 'sao');
}

// --- Game 15: Đẩy Hộp Về Đích (co-op crate pushing through a maze) ---------
// The crate is a circle of radius BOX_CRATE_R for collision. Each tick,
// players overlapping the crate contribute their movement direction to a
// push sum; the crate slides by the normalized sum * MOVE_STEP *
// BOX_STEP_MUL ONLY when >= 2 distinct players are in contact AND |sum|
// >= BOX_PUSH_MIN — one player alone can never move it, and two players
// pushing against each other cancel out. Rect walls block players and
// crate alike (axis-separate slide). Delivering the crate centre into
// the goal zone scores +1 and loads the next layout (rotating).
// 16:9 WAVE: the three mazes are redrawn for the wide field (crate /
// goal / wall rects mapped x*4/3, y*3/4 from the old layouts, goals
// widened a touch); the >=2-pushers rule is untouched.
const BOX_LAYOUTS = [
  { par: 20, crate: { x: -8.6, y: 0 }, goal: { x: 8.7, y: -1.1, w: 4, h: 2.2 }, walls: [
    { x: -2, y: 2.2, w: 4, h: 0.85 }, { x: -2, y: -3.05, w: 4, h: 0.85 } ] },
  { par: 24, crate: { x: -8.7, y: -3.75 }, goal: { x: 8, y: 2.6, w: 4.3, h: 2.25 }, walls: [
    { x: -12.3, y: 1.35, w: 8.5, h: 0.9 }, { x: 3.7, y: -2.25, w: 8.5, h: 0.9 } ] },
  { par: 28, crate: { x: 0, y: -4.9 }, goal: { x: -2.1, y: 3.9, w: 4.3, h: 2.25 }, walls: [
    { x: -4.8, y: -0.75, w: 1.5, h: 2.85 }, { x: 3.3, y: -0.75, w: 1.5, h: 2.85 }, { x: -3.3, y: 2.1, w: 8.1, h: 0.85 } ] },
  { par: 32, crate: { x: -13, y: -6 }, goal: { x: 11, y: 5, w: 4, h: 2.2 }, walls: [
    { x: -16, y: -1.6, w: 12, h: 0.85 }, { x: 4, y: 0.75, w: 12, h: 0.85 } ] },
  { par: 28, crate: { x: 0, y: 6.5 }, goal: { x: -2.1, y: -8.2, w: 4.3, h: 2.25 }, walls: [
    { x: -5, y: -1.5, w: 1.2, h: 5 }, { x: 3.8, y: -1.5, w: 1.2, h: 5 } ] },
  { par: 36, crate: { x: -13.4, y: 7 }, goal: { x: 12.5, y: -8.4, w: 4, h: 2.2 }, walls: [
    { x: -3, y: -0.4, w: 6, h: 0.85 }, { x: -10.5, y: 3.6, w: 5, h: 0.85 } ] },
  { par: 40, crate: { x: 13.5, y: -7 }, goal: { x: -14, y: 4.6, w: 4, h: 2.2 }, walls: [
    { x: -6, y: -8.6, w: 0.9, h: 6 }, { x: 2, y: 1.2, w: 0.9, h: 3.4 }, { x: -3, y: -0.4, w: 6, h: 0.85 } ] },
  { par: 44, crate: { x: -12, y: 6 }, goal: { x: 11.5, y: -8.2, w: 4, h: 2.2 }, walls: [
    { x: -16, y: 2.2, w: 19, h: 0.85 }, { x: -3, y: -4.2, w: 19, h: 0.85 } ] },
  { par: 30, crate: { x: 0, y: 7 }, goal: { x: -2.1, y: -8.2, w: 4.3, h: 2.25 }, walls: [
    { x: -1.5, y: -1, w: 3, h: 2 }, { x: -9, y: -0.4, w: 0.9, h: 4 }, { x: 8.1, y: -0.4, w: 0.9, h: 4 } ] },
  { par: 36, crate: { x: -12, y: -6 }, goal: { x: 10.5, y: 5.2, w: 4, h: 2.2 }, walls: [
    { x: -9, y: -1.6, w: 10, h: 0.85 }, { x: -2, y: 2.2, w: 10, h: 0.85 }, { x: 5, y: -5.4, w: 0.9, h: 4.4 } ] },
];
function loadBoxLayout(room) {
  const g = room.game;
  const L = BOX_LAYOUTS[g.layout % BOX_LAYOUTS.length];
  g.crate = { x: L.crate.x, y: L.crate.y };
  g.goal = { x: L.goal.x, y: L.goal.y, w: L.goal.w, h: L.goal.h };
  g.walls = L.walls.map((w) => ({ x: w.x, y: w.y, w: w.w, h: w.h }));
  g.levelStart = g.tickCount || 0;
  g.crateStuckT = 0; g.crateStuck = false; g.resetHoldT = 0;
}
function boxCrateCornered(g) {
  // A crate is deadlocked when wedged into a corner: two perpendicular
  // arena bounds, or one bound plus a wall face. Mid-field parking is
  // NOT a deadlock — the team can still walk up and push it out.
  const c = g.crate; if (!c) return false;
  const R = BOX_CRATE_R + 0.2;
  const nearX = Math.abs(c.x) > CLAMP_X - R, nearY = Math.abs(c.y) > CLAMP_Y - R;
  if (nearX && nearY) return true;
  if (nearX || nearY) {
    for (const w of (g.walls || [])) if (circleRectHit(c.x, c.y, BOX_CRATE_R + 0.15, w)) return true;
  }
  return false;
}
function circleRectHit(cx, cy, r, w) {
  const nx = Math.max(w.x, Math.min(cx, w.x + w.w));
  const ny = Math.max(w.y, Math.min(cy, w.y + w.h));
  return Math.hypot(cx - nx, cy - ny) < r;
}
function slideCircle(pos, dx, dy, r, walls, clampM, clampMY) {
  if (dx) {
    const nx = pos.x + dx;
    if (!walls.some((w) => circleRectHit(nx, pos.y, r, w))) pos.x = nx;
  }
  if (dy) {
    const ny = pos.y + dy;
    if (!walls.some((w) => circleRectHit(pos.x, ny, r, w))) pos.y = ny;
  }
  pos.x = Math.max(-clampM, Math.min(clampM, pos.x));
  const my = clampMY != null ? clampMY : clampM;
  pos.y = Math.max(-my, Math.min(my, pos.y));
}
function botBrainBox(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  if (cached) return cached;
  const me = g.blobs[p.seat];
  const c = g.crate; const gl = g.goal;
  const gx = gl.x + gl.w / 2, gy = gl.y + gl.h / 2;
  const dGoal = Math.hypot(gx - c.x, gy - c.y) || 1;
  // Stand on the far side of the crate from the goal, then push into it.
  const bx = c.x - ((gx - c.x) / dGoal) * (BOX_CRATE_R + 0.85);
  const by = c.y - ((gy - c.y) / dGoal) * (BOX_CRATE_R + 0.85);
  const distC = Math.hypot(me.x - c.x, me.y - c.y);
  const ux = (gx - c.x) / dGoal, uy = (gy - c.y) / dGoal;
  const along = (me.x - c.x) * ux + (me.y - c.y) * uy;
  const perpOff = (me.x - c.x) * -uy + (me.y - c.y) * ux;
  let intent;
  if (distC <= BOX_CRATE_R + 1.15 && along < -0.3) intent = dirIntent(gx - me.x, gy - me.y);
  else if (distC <= BOX_CRATE_R + 0.85) {
    // Touching the crate on the goal side: walk AROUND it (tangent
    // toward the stand point) instead of pressing straight in, which
    // shoved the crate away from the goal and pinned it on the wall.
    const rx = (me.x - c.x) / (distC || 1), ry = (me.y - c.y) / (distC || 1);
    let txv = -ry, tyv = rx;
    if (txv * (bx - me.x) + tyv * (by - me.y) < 0) { txv = -txv; tyv = -tyv; }
    intent = dirIntent(txv, tyv);
  } else if (along > -0.5 && Math.abs(perpOff) < 2.6) {
    // Head-on: the straight line to the stand point crosses the crate,
    // and contact on the way presses it backwards. Detour to the flank
    // first, then slot in behind it.
    const s = perpOff >= 0 ? 1 : -1;
    const fx = c.x + -uy * s * (BOX_CRATE_R + 1.5) + ux * 0.4;
    const fy = c.y + ux * s * (BOX_CRATE_R + 1.5) + uy * 0.4;
    intent = dirIntent(fx - me.x, fy - me.y);
  } else intent = dirIntent(bx - me.x, by - me.y);
  g.botIntent[p.seat] = { x: intent.x, y: intent.y };
  return intent;
}
function stepBox(room, t) {
  const g = room.game;
  if (g.phase !== 'box') return false;
  // Round 100 FORCE: Bloop xephop goal:10 — the co-op completes
  // the moment the 10th delivery lands, ahead of the round cap.
  if ((g.deliveries || 0) >= BOX_GOAL) { finishBox(room); return true; }
  if (t >= g.endsAt) { finishBox(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'box') {
      simulateBoxTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateBoxTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const trk = trackStart(room);
  const moves = collectMoves(room, botBrainBox);
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.dashCd[p.seat] > 0) g.dashCd[p.seat] -= 1;
    if ((g.dashBoost[p.seat] || 0) > 0) g.dashBoost[p.seat] -= 1;
    let stepMul = 1;
    if (mv.dash && (mv.x || mv.y) && g.dashCd[p.seat] <= 0) { g.dashBoost[p.seat] = DASH_BOOST_TICKS; g.dashCd[p.seat] = DASH_CD_TICKS; }
    if ((g.dashBoost[p.seat] || 0) > 0) stepMul = 3;
    slideCircle(b, mv.x * STEP_X * stepMul, mv.y * STEP_Y * stepMul, BLOB_R, g.walls, CLAMP_X, CLAMP_Y); // Round 88B: was 0.8
  });
  separateBlobs(room);
  trackEnd(room, trk);
  const c = g.crate;
  const cox = c.x, coy = c.y;
  // Body-block: nobody may stand inside the crate; contact pushes out.
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    const dx = b.x - c.x, dy = b.y - c.y; const d = Math.hypot(dx, dy);
    const minD = BOX_CRATE_R + BLOB_R; // Round 88B: was + 0.8 — the crate face (drawn half 1.59) + body 0.36 touch at ~1.95
    if (d < minD) {
      const ux = d > 0.01 ? dx / d : 1, uy = d > 0.01 ? dy / d : 0;
      b.x = c.x + ux * minD; b.y = c.y + uy * minD;
    }
  });
  // The push itself: needs >= 2 distinct players in contact and a
  // summed intent of magnitude >= BOX_PUSH_MIN.
  const contact = room.players.filter((p) => {
    const b = g.blobs[p.seat];
    return b && b.alive && Math.hypot(b.x - c.x, b.y - c.y) <= BOX_CRATE_R + BLOB_R + 0.05; // Round 88B: follows the body-block distance above
  });
  if (contact.length >= 2) {
    // Round 39: the A button is labelled "đẩy mạnh" (push hard) in
    // this game, but the tick never read mv.shove — the button did
    // nothing at all. Now a player holding A counts double in the
    // summed intent and the whole push steps up to 1.5x faster when
    // the team leans on A together. Bots never set shove, so bot
    // pushes are unchanged.
    // Bot contacts count only when the bot is behind its own push
    // (intent pressing into the crate): a bot still walking around the
    // crate would otherwise shove it backwards with its approach intent.
    // Human contacts always count — the summed-intent model is the
    // calibrated human physics (local-test box assertions).
    let sx = 0, sy = 0, wsum = 0, pushers = 0;
    contact.forEach((p) => { const b = g.blobs[p.seat]; const mv = moves[p.seat]; if (!b || !mv) return; if (p.type === 'bot' && mv.x * (b.x - c.x) + mv.y * (b.y - c.y) >= 0) return; const w = mv.shove ? 2 : 1; sx += mv.x * w; sy += mv.y * w; wsum += w; pushers += 1; });
    const mag = Math.hypot(sx, sy);
    if (mag >= BOX_PUSH_MIN && pushers >= 2) {
      const hardMul = 1 + 0.5 * ((wsum / pushers) - 1);
      slideCircle(c, (sx / mag) * STEP_X * BOX_STEP_MUL * hardMul, (sy / mag) * STEP_Y * BOX_STEP_MUL * hardMul,
        BOX_CRATE_R, g.walls, CLAMP_X - BOX_CRATE_R, CLAMP_Y - BOX_CRATE_R);
    }
  }
  c.x = Math.round(c.x * 10000) / 10000; c.y = Math.round(c.y * 10000) / 10000; // Round 98: 4dp like the shared blob — 2dp rounding distorts the 0.02/tick crate step
  c.vx = Math.round((c.x - cox) * 100) / 100; c.vy = Math.round((c.y - coy) * 100) / 100;
  const gl = g.goal;
  if (c.x >= gl.x && c.x <= gl.x + gl.w && c.y >= gl.y && c.y <= gl.y + gl.h) {
    // Par (Round 41): delivering inside the layout's par time banks a
    // +50 team bonus per fast delivery (settled in finishBox).
    const L = BOX_LAYOUTS[g.layout % BOX_LAYOUTS.length];
    if (g.tickCount - (g.levelStart || 0) <= (L.par || 999) * 60) { g.parBeaten = (g.parBeaten || 0) + 1; g.lastParAt = g.tickCount; } // Round 98: par is seconds — x16 ticks/s becomes x60
    g.deliveries += 1;
    g.layout = (g.layout + 1) % BOX_LAYOUTS.length;
    loadBoxLayout(room);
  }
  // Deadlock + mercy reset (Round 41): a cornered crate glows after
  // 5s; the whole human team holding X together for 1s respawns it at
  // its layout start — at the price of 10s off the clock. Bots never
  // hold X, so they neither trigger nor block the rescue.
  if (boxCrateCornered(g)) {
    g.crateStuckT = (g.crateStuckT || 0) + 1;
    if (g.crateStuckT >= 300) g.crateStuck = true; // Round 98: 80 ticks x3.75 (same 5s)
  } else { g.crateStuckT = 0; g.crateStuck = false; }
  if (g.crateStuck) {
    const humans = room.players.filter((p) => p.type === 'human');
    const allX = humans.length > 0 && humans.every((p) => (g.pad[p.seat] || {}).x);
    if (allX) {
      g.resetHoldT = (g.resetHoldT || 0) + 1;
      if (g.resetHoldT >= 60) { // Round 98: 16 ticks x3.75 (same 1s hold)
        const L = BOX_LAYOUTS[g.layout % BOX_LAYOUTS.length];
        g.crate.x = L.crate.x; g.crate.y = L.crate.y; g.crate.vx = 0; g.crate.vy = 0;
        g.endsAt = Math.max(now() + 5000, g.endsAt - 10000);
        g.crateStuck = false; g.crateStuckT = 0; g.resetHoldT = 0; g.resetFlashAt = g.tickCount;
      }
    } else g.resetHoldT = 0;
  }
  snapshotPad(room);
}
function finishBox(room) {
  const g = room.game;
  // finishCoop's shape, plus the par bonus folded into pointsEach so
  // endGame snapshots the boosted totals in one pass.
  const tier = coopTier(g.deliveries, BOX_TIERS);
  const bonus = 50 * (g.parBeaten || 0);
  const pointsEach = TIER_POINTS[tier] + bonus;
  g.teamResult = { score: g.deliveries, tier, tierLabel: TIER_LABELS[tier], pointsEach, unit: 'lượt giao', parBonus: bonus };
  const entries = room.players.map((p) => ({ seat: p.seat, points: pointsEach }));
  entries.forEach((e) => { g.points[e.seat] = pointsEach; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

// --- Game 16: Chèo Thuyền (co-op rhythm rowing, phase-based) ---------------
// Beats fall every ROW_BEAT_MS for ROW_BEATS beats. A tap counts as an
// in-window stroke when its server receipt time is within
// +-ROW_WINDOW_MS of a beat time (handled in playerAction); anything
// else splashes (a miss: counted, no advance, no penalty). Per beat the
// boat advances (fraction of the room stroking in that beat's window) *
// ROW_FULL_STROKE, so a perfect team covers ROW_PERFECT metres and
// finishes the ROW_COURSE course with ~5 beats to spare. Bots "press"
// when their beat's window closes, with a difficulty timing error
// (ROW_ERR): Dễ at +-380ms sometimes lands outside the window entirely.
function stepRow(room, t) {
  const g = room.game;
  if (g.phase !== 'row') return false;
  let progressed = false;
  while (g.beatDone < ROW_BEATS && t >= g.rowStart + g.beatDone * ROW_BEAT_MS + ROW_WINDOW_MS) {
    resolveRowBeat(room, g.beatDone);
    g.beatDone += 1;
    progressed = true;
  }
  if (t >= g.endsAt) { finishRow(room); return true; }
  return progressed;
}
function resolveRowBeat(room, k) {
  const g = room.game;
  room.players.forEach((p) => {
    if (p.type !== 'bot') return;
    const key = p.seat + ':' + k;
    if (g.stroked[key]) return;
    g.stroked[key] = 1;
    const E = ROW_ERR[p.difficulty] || 220;
    const err = Math.round(rand(-E, E));
    if (Math.abs(err) <= rowWindowMs(room)) addRowDistance(room, p.seat, k, g.rowStart + k * ROW_BEAT_MS + err);
  });
}
function finishRow(room) {
  const g = room.game;
  const pct = (g.distance / ROW_PERFECT) * 100;
  finishCoop(room, Math.round(g.distance), coopTier(pct, ROW_TIERS), 'm');
}

// ---------------------------------------------------------------------------
// Views (filtered per role; quiz answers are never exposed before reveal)
// ---------------------------------------------------------------------------
function moodOf(room, p) {
  if (room.phase === 'lobby') return 'cuoi';
  const st = standingsOf(room);
  const rank = st.indexOf(p.seat);
  const n = st.length;
  const g = room.game;
  const moves = g && g.rankMoves ? (g.rankMoves[p.seat] || 0) : 0;
  if (n > 1 && rank === 0) return 'reo';
  if (moves < 0 && n > 1 && rank === n - 1) return 'buon';
  if (moves < 0) return 'ngacnhien';
  if (moves > 0) return 'reo';
  if (n > 2 && rank === n - 1) return 'buon';
  return 'cuoi';
}
// ---------------------------------------------------------------------------
// Wave 3: Xe Tăng / Đặt Bom / Kẻ Giả Mạo / Thủ Thành / Giải Mã Chung
// ---------------------------------------------------------------------------
// Shared movement for the walled tick games: dash handling matches
// applyMoves, then either a slideCircle pass against wall rects or
// the plain rectangle wall clamp of the wide field.
function moveBlobsWalled(room, moves, walls, clampM, clampMY, rad, sqStep, gridAssist) {
  const g = room.game;
  const trk = trackStart(room);
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv) return;
    if (g.dashCd[p.seat] > 0) g.dashCd[p.seat] -= 1;
    if ((g.dashBoost[p.seat] || 0) > 0) g.dashBoost[p.seat] -= 1;
    let stepMul = 1;
    if (mv.dash && (mv.x || mv.y) && g.dashCd[p.seat] <= 0) { g.dashBoost[p.seat] = DASH_BOOST_TICKS; g.dashCd[p.seat] = DASH_CD_TICKS; }
    if ((g.dashBoost[p.seat] || 0) > 0) stepMul = 3;
    if (walls) {
      const bx0 = b.x, by0 = b.y;
      slideCircle(b, mv.x * STEP_X * stepMul, mv.y * (sqStep ? STEP_X : STEP_Y) * stepMul, rad || BLOB_R, walls, clampM, clampMY); // Round 88B: default radius is the visible blob radius
      // Grid-assist (Round 77, bomber only): a diagonal push into a
      // convex pillar corner cancels BOTH axis steps (each candidate
      // dips into the corner's radius disc) and the blob wedges —
      // holding down+right from a spawn corner froze the escape.
      // When an axis was pushed but did not move, drift along the
      // other axis toward the current cell's centre line, if that
      // drift step is free: the blob re-aligns to the corridor
      // middle and the next tick's step clears the corner.
      if (gridAssist && stepMul === 1) {
        const rr = rad || BLOB_R;
        if (mv.x && b.x === bx0) {
          const cy = bomCellY(bomRowOf(b.y));
          const dy = Math.sign(cy - b.y) * Math.min(Math.abs(cy - b.y), STEP_X * 0.6);
          if (dy && !walls.some((w) => circleRectHit(b.x, b.y + dy, rr, w))) b.y += dy;
        }
        if (mv.y && b.y === by0) {
          const cx = bomCellX(bomColOf(b.x));
          const dx = Math.sign(cx - b.x) * Math.min(Math.abs(cx - b.x), STEP_X * 0.6);
          if (dx && !walls.some((w) => circleRectHit(b.x + dx, b.y, rr, w))) b.x += dx;
        }
      }
    } else {
      b.x += mv.x * STEP_X * stepMul; b.y += mv.y * STEP_Y * stepMul;
      clampRect(b);
    }
  });
  trackEnd(room, trk);
}
function damageBlob(room, seat) {
  const g = room.game;
  const b = g.blobs[seat];
  if (!b || !b.alive) return;
  b.lives -= 1;
  g.invuln[seat] = INVULN_TICKS;
  if (b.lives <= 0) { b.alive = false; g.elimOrder.push(seat); g.elimTick[seat] = g.tickCount; }
}
// Guns: facing follows the last movement direction; the A rising edge
// (collectMoves' burst) fires one shell per SHELL_CD_TICKS.
function processGuns(room, moves) {
  const g = room.game;
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive) return;
    if (g.fireCd[p.seat] > 0) g.fireCd[p.seat] -= 1;
    if (!mv) return;
    if (mv.aimx || mv.aimy) {
      // Turret aim (Round 44): Y held + a direction rotates ONLY the
      // gun — the hull stays put. Aim beats the movement facing.
      const dd = Math.hypot(mv.aimx, mv.aimy);
      g.facing[p.seat] = { x: mv.aimx / dd, y: mv.aimy / dd };
    } else if (mv.x || mv.y) {
      const dd = Math.hypot(mv.x, mv.y);
      g.facing[p.seat] = { x: mv.x / dd, y: mv.y / dd };
    }
    // Mouse aim (Round 44b) beats both while fresh (~16 s): the
    // turret tracks the cursor, the hull drives independently.
    const am = g.aimMouse && g.aimMouse[p.seat];
    if (am && g.tickCount - am.tick <= 960) g.facing[p.seat] = { x: am.x, y: am.y }; // Round 98: 256 ticks x3.75 (same ~16s freshness)
    if (mv.burst && g.fireCd[p.seat] <= 0) {
      // Tank Trouble rule (Round 41): at most 5 of your shells alive.
      if (g.id === 'xe-tank' && g.shells.reduce((n, s) => n + (s.seat === p.seat ? 1 : 0), 0) >= 5) return;
      const f = g.facing[p.seat] || { x: 1, y: 0 };
      g.shellSeq += 1;
      g.shells.push({
        id: g.shellSeq, seat: p.seat,
        x: Math.round((b.x + f.x * 1.1) * 100) / 100, y: Math.round((b.y + f.y * 1.1) * 100) / 100,
        vx: f.x * SHELL_SPEED, vy: f.y * SHELL_SPEED, bounces: 0, age: 0,
      });
      g.fireCd[p.seat] = SHELL_CD_TICKS;
    }
  });
}
// Shells fly straight; they die on cover walls and out of bounds, and
// hit the first valid target: enemy players (never the owner, never an
// invulnerable one — the shell passes through those) and/or slimes.
// Xe Tăng passes opts.ricochet (Tank Trouble, Round 41): shells bounce
// off hard walls and the arena edge at true angles, live ~4s or 6
// bounces, and after the first bounce they can kill their own owner.
function stepShells(room, opts) {
  const g = room.game;
  const keep = [];
  for (const s of g.shells) {
    const px = s.x, py = s.y;
    s.x += s.vx; s.y += s.vy;
    s.age = (s.age || 0) + 1;
    let dead = false;
    if (opts.ricochet) {
      if (s.age > 240 || (s.bounces || 0) > 6) dead = true; // Round 98: shell life 64 ticks x3.75 (same ~4s)
      if (!dead && Math.abs(s.x) > 16.4) { s.vx = -s.vx; s.x = Math.sign(s.x) * 16.4; s.bounces = (s.bounces || 0) + 1; }
      if (!dead && Math.abs(s.y) > 9.4) { s.vy = -s.vy; s.y = Math.sign(s.y) * 9.4; s.bounces = (s.bounces || 0) + 1; }
    } else {
      dead = Math.abs(s.x) > 16.5 || Math.abs(s.y) > 9.5; // out of the wide field
    }
    if (!dead && opts.walls) {
      const wi = opts.walls.findIndex((w) => s.x >= w.x - 0.1 && s.x <= w.x + w.w + 0.1 && s.y >= w.y - 0.1 && s.y <= w.y + w.h + 0.1);
      if (wi >= 0) {
        const w = opts.walls[wi];
        // Wooden crates (tank layout 3) are destroyed by the hit; the
        // walls array IS the game's live block list, so the view and
        // the bots' line-of-sight update on their own.
        if (w.soft) { opts.walls.splice(wi, 1); dead = true; }
        else if (opts.ricochet) {
          if (px < w.x - 0.1 || px > w.x + w.w + 0.1) { s.vx = -s.vx; s.x = px < w.x ? w.x - 0.11 : w.x + w.w + 0.11; }
          else if (py < w.y - 0.1 || py > w.y + w.h + 0.1) { s.vy = -s.vy; s.y = py < w.y ? w.y - 0.11 : w.y + w.h + 0.11; }
          else { s.vx = -s.vx; s.vy = -s.vy; s.x = px; s.y = py; }
          s.bounces = (s.bounces || 0) + 1;
          if (s.bounces > 6) dead = true;
        } else dead = true;
      }
    }
    if (!dead && opts.hitPlayers) {
      for (const q of room.players) {
        if (q.seat === s.seat && !(opts.ricochet && (s.bounces || 0) >= 1)) continue;
        const tb = g.blobs[q.seat];
        if (tb && tb.alive && (g.invuln[q.seat] || 0) <= 0 && Math.hypot(tb.x - s.x, tb.y - s.y) <= SHELL_HIT_DIST) {
          damageBlob(room, q.seat); dead = true;
          // Round 100 FORCE: Bloop tank target:5 counts hits
          // inflicted per firer (see finishTankTarget).
          if (g.id === 'xe-tank') { if (!g.tankKills) g.tankKills = {}; g.tankKills[s.seat] = (g.tankKills[s.seat] || 0) + 1; }
          break;
        }
      }
    }
    if (!dead && opts.hitSlimes) {
      for (const sl of g.slimes) {
        if (sl.dead) continue;
        // Ghost slimes (Round 41) can only be hit while flickered
        // visible — shells pass straight through the hidden phase.
        if (sl.type === 'ghost' && !defGhostVis(sl, g.tickCount)) continue;
        if (Math.hypot(sl.x - s.x, sl.y - s.y) <= sl.r + 0.2) { // Round 88B: was + 0.35 — the drawn shell's bright core is ~0.16 radius; hits landed ~0.19u before contact
          const dmg = s.dmg || 1;
          sl.hp -= dmg;
          if (sl.hp <= 0 && !sl.dead) { sl.dead = true; g.kills += 1; g.xu = (g.xu || 0) + (sl.xu || 1); }
          if (s.splash) {
            g.slimes.forEach((o) => {
              if (o === sl || o.dead) return;
              if (o.type === 'ghost' && !defGhostVis(o, g.tickCount)) return;
              if (Math.hypot(o.x - sl.x, o.y - sl.y) <= s.splash) {
                o.hp -= dmg;
                if (o.hp <= 0 && !o.dead) { o.dead = true; g.kills += 1; g.xu = (g.xu || 0) + (o.xu || 1); }
              }
            });
          }
          dead = true; break;
        }
      }
    }
    if (!dead) keep.push(s);
  }
  g.shells = keep;
}
function tickInvuln(room) {
  const g = room.game;
  room.players.forEach((p) => { if ((g.invuln[p.seat] || 0) > 0) g.invuln[p.seat] -= 1; });
}

// --- Game 17: Xe Tăng Đấu Trường (tick arena, cover blocks) ---------------
// Tanks trade shells across a walled arena with cover blocks
// (slideCircle collisions; shells RICOCHET off the blocks and the
// arena edge — Tank Trouble rules in stepShells). Placement is the
// shared arena rule (finishArena): alive first by lives, then the
// elimination order reversed.
function stepTank(room, t) {
  const g = room.game;
  if (g.phase !== 'tank') return false;
  if (t >= g.endsAt) { finishArena(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'tank') {
      simulateTankTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateTankTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const moves = collectMoves(room, botBrainTank);
  // Turret aim: a human holding Y gives up hull motion this tick;
  // their direction becomes aim-only (consumed by processGuns).
  room.players.forEach((p) => {
    const mv = moves[p.seat]; const pad = g.pad[p.seat];
    if (mv && pad && pad.y && (mv.x || mv.y)) { mv.aimx = mv.x; mv.aimy = mv.y; mv.x = 0; mv.y = 0; if (g.aimMouse) delete g.aimMouse[p.seat]; }
  });
  moveBlobsWalled(room, moves, g.tankBlocks || TANK_BLOCKS, FIELD_HW - 0.65, FIELD_HH - 0.65, 0.65); // Round 76: tanks stop at their drawn hull (0.66 nose / 0.37 side), not the shared 0.8 circle. Round 88B re-measured the drawn hull at ~0.55 half-extent: 0.65 stays (gap +0.10, inside tolerance). Clamp is the tank's own radius, not the blob CLAMP (which shrank with BLOB_R).
  separateBlobs(room, 1.15); // Round 88B: two drawn hulls (~0.55 each) touch at ~1.1, not 1.6
  processGuns(room, moves);
  stepShells(room, { walls: g.tankBlocks || TANK_BLOCKS, hitPlayers: true, ricochet: true });
  tickInvuln(room);
  snapshotPad(room);
  // Round 100 FORCE: Bloop tank target:5 — first to 5 hits
  // inflicted ends the match, ranked by hits then lives.
  if (g.tankKills && room.players.some((p) => (g.tankKills[p.seat] || 0) >= TANK_TARGET)) { finishTankTarget(room); return; }
  const aliveCount = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive).length;
  if (aliveCount <= 1) finishArena(room);
}
function finishTankTarget(room) {
  const g = room.game;
  const ranking = room.players.slice().sort((a, b) => ((g.tankKills[b.seat] || 0) - (g.tankKills[a.seat] || 0))
    || (((g.blobs[b.seat] || {}).lives || 0) - ((g.blobs[a.seat] || {}).lives || 0)) || (a.seat - b.seat));
  const entries = ranking.map((p, i) => ({ seat: p.seat, points: placementAt(i), kills: g.tankKills[p.seat] || 0, lives: (g.blobs[p.seat] || {}).lives || 0, alive: g.blobs[p.seat] ? g.blobs[p.seat].alive : false }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}
function shellPathBlocked(blocks, x1, y1, x2, y2) {
  for (let i = 1; i < 10; i++) {
    const x = x1 + (x2 - x1) * i / 10, y = y1 + (y2 - y1) * i / 10;
    if (blocks.some((w) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h)) return true;
  }
  return false;
}
function botBrainTank(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  if (cached) return cached;
  const me = g.blobs[p.seat];
  let tx = 0, ty = 0, burst = false, dash = false;
  // Sidestep a shell that is closing in on me.
  let dodge = null;
  (g.shells || []).forEach((s) => {
    if (s.seat === p.seat) return;
    const rx = me.x - s.x, ry = me.y - s.y;
    const d = Math.hypot(rx, ry);
    if (d < 4 && rx * s.vx + ry * s.vy > 0 && (!dodge || d < dodge.d)) {
      dodge = { x: Math.sign(-s.vy) || 1, y: Math.sign(s.vx) || 0, d };
    }
  });
  if (dodge) { tx = dodge.x; ty = dodge.y; dash = p.difficulty === 'kho'; }
  else {
    const near = nearestFoe(room, p);
    if (near.foe) {
      tx = near.foe.x - me.x; ty = near.foe.y - me.y;
      const f = g.facing[p.seat] || { x: 1, y: 0 };
      const dd = Math.hypot(tx, ty) || 1;
      const aligned = (tx / dd) * f.x + (ty / dd) * f.y > 0.9;
      if (aligned && !shellPathBlocked(g.tankBlocks || TANK_BLOCKS, me.x, me.y, near.foe.x, near.foe.y)) burst = true;
      if (near.foeD < 2.2) { tx = -tx; ty = -ty; } // keep some distance
    }
  }
  const intent = Object.assign(dirIntent(tx, ty), { burst, dash });
  g.botIntent[p.seat] = intent;
  return intent;
}

// --- Game 18: Đặt Bom (tick, grid arena, chain reactions) -----------------
// 16:9 wave: 15 columns span x in [-15,15] (cell centres -14+2c); the
// 9 rows are unchanged (centres -8+2r over the field's [-9,9]).
function bomCellX(c) { return -14 + c * 2; }
function bomCellY(r) { return -8 + r * 2; }
function bomColOf(x) { return Math.max(0, Math.min(BOM_COLS - 1, Math.floor((x + 15) / 2))); }
function bomRowOf(y) { return Math.max(0, Math.min(BOM_ROWS - 1, Math.floor((y + 9) / 2))); }
function bomIsHard(g, c, r) {
  const lay = g && g.bomLayout ? g.bomLayout : 0;
  if (lay === 7) {
    // "Chữ Thập" (Round 49): a plus of pillars through the centre
    // (gates at rows 1/4/7 and cols 5..9 on the cross row) plus eight
    // outposts — the centre cross is a war zone, spawns stay clear.
    return (c === 7 && (r === 2 || r === 3 || r === 5 || r === 6))
      || (r === 4 && (c === 2 || c === 3 || c === 4 || c === 10 || c === 11 || c === 12))
      || ((c === 1 || c === 13) && (r === 1 || r === 7))
      || ((c === 5 || c === 9) && (r === 2 || r === 6));
  }
  if (lay === 6) {
    // "Hành Lang" (Round 47): two corridor walls (rows 2/6) with a
    // centre gate each, plus three posts in the middle band — long
    // lanes to fight along, gates to ambush at (23 cells).
    return ((r === 2 || r === 6) && ((c >= 1 && c <= 5) || (c >= 9 && c <= 13))) || (r === 4 && (c === 3 || c === 7 || c === 11));
  }
  if (lay === 5) {
    // "Kim Tự Tháp" (Round 47): a diamond ring of pillars around the
    // centre (diagonal gates in and out) + the four classic corner
    // pillars (16 cells).
    return (r === 2 && c >= 6 && c <= 8) || (r === 3 && (c === 5 || c === 9)) || (r === 4 && (c === 4 || c === 10)) || (r === 5 && (c === 5 || c === 9)) || (r === 6 && c >= 6 && c <= 8) || (r === 1 && (c === 1 || c === 13)) || (r === 7 && (c === 1 || c === 13));
  }
  if (lay === 4) {
    // "Xương Cá" (Round 42): offset ribs — pillars on odd columns of
    // the even inner rows, a herringbone of cover (21 cells).
    return c % 2 === 1 && r % 2 === 0 && r > 0 && r < BOM_ROWS - 1;
  }
  if (lay === 3) {
    // "Vòng Vây": a hard ring around the centre (rows 2/6, cols 3..11
    // plus the side posts) — the middle is an arena, the outside a loop.
    return ((r === 2 || r === 6) && c >= 3 && c <= 11) || ((c === 3 || c === 11) && r >= 3 && r <= 5);
  }
  if (lay === 1) return c % 2 === 0 && r % 2 === 1 && c > 0 && r > 0;
  if (lay === 2) {
    const mc = (BOM_COLS - 1) / 2, mr = (BOM_ROWS - 1) / 2;
    return (c === mc && Math.abs(r - mr) <= 1) || (r === mr && Math.abs(c - mc) <= 1) || (c === 3 && r === 2) || (c === BOM_COLS - 4 && r === 2) || (c === 3 && r === BOM_ROWS - 3) || (c === BOM_COLS - 4 && r === BOM_ROWS - 3) || ((c === 5 || c === 9) && (r === 2 || r === 6));
  }
  return c % 2 === 1 && r % 2 === 1;
}
const BOM_MID = (BOM_COLS - 1) / 2; // 7: the middle column of 15
// Spawn cells for up to 6 bombers: the four corners, then the top-
// and bottom-edge midpoints. Nobody ever stacks on a shared cell.
const BOM_SPAWNS = [[0, 0], [BOM_COLS - 1, BOM_ROWS - 1], [BOM_COLS - 1, 0], [0, BOM_ROWS - 1], [BOM_MID, 0], [BOM_MID, BOM_ROWS - 1]];
function layoutPick(room, id, n) {
  // Round 33: boards rotate deterministically per room and game —
  // the first match of a game in a room is always the classic board,
  // rematches cycle the variants. (No Math.random: queued-random
  // tests deal exact layouts and must not be shifted by this pick.)
  const m = room._lay || (room._lay = {});
  const c = m[id] || 0;
  m[id] = c + 1;
  return c % n;
}
function bomIsSafe(c, r) {
  // Corner pockets: the 2x2 around each corner spawn (as always).
  if ((c <= 1 && r <= 1) || (c >= BOM_COLS - 2 && r >= BOM_ROWS - 2)
    || (c >= BOM_COLS - 2 && r <= 1) || (c <= 1 && r >= BOM_ROWS - 2)) return true;
  // Edge-mid pockets: the spawn cell plus the cell directly inward,
  // so a mid-edge bomber always has one guaranteed open step.
  return (c === BOM_MID && (r === 0 || r === 1)) || (c === BOM_MID && (r === BOM_ROWS - 1 || r === BOM_ROWS - 2));
}
function bomCellRect(c, r) { return { x: bomCellX(c) - 1, y: bomCellY(r) - 1, w: 2, h: 2 }; }
function blastCells(room, bomb) {
  const g = room.game;
  const hard = new Set(g.hardCells.map(([c, r]) => c + ',' + r));
  const soft = new Set(g.softCells.map(([c, r]) => c + ',' + r));
  const cells = [[bomb.col, bomb.row]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dc, dr] of dirs) {
    for (let k = 1; k <= (bomb.range || 2); k++) {
      const c = bomb.col + dc * k, r = bomb.row + dr * k;
      if (c < 0 || c >= BOM_COLS || r < 0 || r >= BOM_ROWS) break;
      const key = c + ',' + r;
      if (hard.has(key)) break;
      cells.push([c, r]);
      if (soft.has(key)) break;
    }
  }
  return cells;
}
function detonateBombs(room, initial) {
  const g = room.game;
  const queue = initial.slice();
  const done = new Set();
  const allCells = [];
  const cellSet = new Set();
  while (queue.length) {
    const bomb = queue.shift();
    if (done.has(bomb.id)) continue;
    done.add(bomb.id);
    const cells = blastCells(room, bomb);
    cells.forEach(([c, r]) => {
      const key = c + ',' + r;
      if (!cellSet.has(key)) { cellSet.add(key); allCells.push([c, r]); }
    });
    // Chain reactions are NOT resolved here any more (Round 41): the
    // tick loop re-arms a caught bomb to +2 ticks, so chains ripple
    // visibly at 120ms instead of collapsing into one tick.
  }
  // Power-up economy (Round 41): soft blocks destroyed by this blast
  // may drop an item; items already lying in the blast burn away.
  const destroyedSoft = g.softCells.filter(([c, r]) => cellSet.has(c + ',' + r));
  g.softCells = g.softCells.filter(([c, r]) => !cellSet.has(c + ',' + r));
  if (g.items) g.items = g.items.filter((it) => !cellSet.has(it.col + ',' + it.row));
  destroyedSoft.forEach(([c, r]) => {
    if (Math.random() >= 0.35) return;
    const roll = Math.random();
    const kind = roll < 0.35 ? 'flame' : (roll < 0.7 ? 'bomb' : 'speed');
    g.itemSeq = (g.itemSeq || 0) + 1;
    g.items.push({ id: g.itemSeq, kind, col: c, row: r, x: bomCellX(c), y: bomCellY(r) });
  });
  g.bombs = g.bombs.filter((b) => !done.has(b.id));
  g.blasts.push({ cells: allCells, until: now() + 650 });
  if (g.blasts.length > 3) g.blasts = g.blasts.slice(-3);
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive || (g.invuln[p.seat] || 0) > 0) return;
    if (cellSet.has(bomColOf(b.x) + ',' + bomRowOf(b.y))) damageBlob(room, p.seat);
  });
}
function bomberWalls(room) {
  const g = room.game;
  const walls = [];
  g.hardCells.forEach(([c, r]) => walls.push(bomCellRect(c, r)));
  g.softCells.forEach(([c, r]) => walls.push(bomCellRect(c, r)));
  g.bombs.forEach((b) => { if (b.solid) walls.push({ x: b.x - 0.95, y: b.y - 0.95, w: 1.9, h: 1.9 }); });
  return walls;
}
function stepBomber(room, t) {
  const g = room.game;
  if (g.phase !== 'bomber') return false;
  if (t >= g.endsAt) { finishArena(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'bomber') {
      simulateBomberTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function simulateBomberTick(room) {
  const g = room.game;
  g.tickCount += 1;
  // Sudden death (Round 44): in the last 25 s a ring of cells turns
  // to doom stone every 6 s, closing inward — the safe area shrinks
  // to the centre. Doom cells are solid (they join hardCells, so
  // collision, blasts and bot pathing all respect them), soft cells
  // under them are crushed, and standing on one when it lands (or
  // wandering onto one) costs a hit through the normal damage path.
  // Round 47: the doom registry is a plain object map, NOT a Set —
  // game state survives JSON save/restore (DO hibernation), and a Set
  // came back as {} and crashed the tick (its .has is not a function).
  if (!g.doomMap) { g.doomMap = {}; g.doomCells = []; g.doomRing = 0; g.doomNext = 4800; } // Round 98: 1280 ticks x3.75 (same 80s)
  if (g.tickCount >= g.doomNext && g.doomRing < 4) {
    const ring = g.doomRing; g.doomRing += 1; g.doomNext += 360; // Round 98: 96 ticks x3.75 (same 6s)
    const hardNow = new Set(g.hardCells.map(([c, r]) => c + ',' + r));
    for (let c = 0; c < BOM_COLS; c++) for (let r = 0; r < BOM_ROWS; r++) {
      if (Math.min(c, BOM_COLS - 1 - c, r, BOM_ROWS - 1 - r) !== ring) continue;
      const key = c + ',' + r;
      if (hardNow.has(key) || g.doomMap[key]) continue;
      g.doomMap[key] = 1; g.doomCells.push([c, r]); g.hardCells.push([c, r]);
      g.softCells = g.softCells.filter(([sc, sr]) => !(sc === c && sr === r));
    }
  }
  if (g.doomCells.length) room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (b && b.alive && (g.invuln[p.seat] || 0) <= 0 && g.doomMap[bomColOf(b.x) + ',' + bomRowOf(b.y)]) damageBlob(room, p.seat);
  });
  // A bomb turns solid only once every blob is fully clear of it.
  // Round 77: the old rule (centre off the bomb's cell = 1.0u away)
  // froze the planter solid — a solid bomb is a wall of half-extent
  // 0.95 and the mover radius is 0.8, so every step is cancelled
  // until the blob is 1.75u away; solidifying at 1.0u trapped the
  // planter at ~1.17u, inside their own blast cross, for the whole
  // fuse ("đặt bom kiểu gì cũng chết" was literal). The threshold is
  // now 1.8u: the planter walks off freely and the bomb solidifies
  // behind them.
  g.bombs.forEach((b) => {
    if (b.solid) return;
    const occupied = room.players.some((p) => {
      const bb = g.blobs[p.seat];
      return bb && bb.alive && Math.hypot(bb.x - b.x, bb.y - b.y) < 1.8;
    });
    if (!occupied) b.solid = true;
  });
  const moves = collectMoves(room, botBrainBomber);
  // Speed+ items scale the intent (collectMoves returns fresh objects).
  room.players.forEach((p) => {
    const mv = moves[p.seat]; const st = g.stats && g.stats[p.seat];
    if (mv && st && st.speedMul !== 1) { mv.x *= st.speedMul; mv.y *= st.speedMul; }
  });
  moveBlobsWalled(room, moves, bomberWalls(room), 15 - BLOB_R, 9 - BLOB_R, BLOB_R, true, true); // the grid spans [-15,15]x[-9,9]. Round 88B: blob radius/clamp 0.8 -> BLOB_R (the visible body is 0.384 half-width; escapes only get MORE room, so Round 77's survival tuning still holds). Round 76: sqStep — bomber cells are square (2x2u), so vertical speed equals horizontal (the shared STEP_Y is 9/16 of STEP_X, which made upward/downward escapes mathematically impossible inside the old fuse). Round 77: gridAssist — diagonal corner wedges unstick via centre-line drift
  separateBlobs(room);
  // Item pickups: stepping onto a dropped item applies it at once.
  if (g.items && g.items.length) {
    g.items = g.items.filter((it) => {
      const taker = room.players.find((p) => {
        const b = g.blobs[p.seat];
        return b && b.alive && bomColOf(b.x) === it.col && bomRowOf(b.y) === it.row;
      });
      if (!taker) return true;
      const st = g.stats[taker.seat];
      if (it.kind === 'flame') st.range = Math.min(6, st.range + 1);
      else if (it.kind === 'bomb') st.maxBombs = Math.min(4, st.maxBombs + 1);
      else if (it.kind === 'speed') st.speedMul = Math.min(1.36, Math.round((st.speedMul + 0.12) * 100) / 100);
      return false;
    });
  }
  // A places a bomb on the current cell; live bombs per player are
  // capped by their Bomb+ stat (1 at start).
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !b.alive || !mv || !mv.burst) return;
    const st = g.stats[p.seat] || { range: 2, maxBombs: 1 };
    if (g.bombs.filter((x) => x.seat === p.seat).length >= st.maxBombs) return;
    const col = bomColOf(b.x), row = bomRowOf(b.y);
    if (g.bombs.some((x) => x.col === col && x.row === row)) return;
    g.bombSeq += 1;
    g.bombs.push({ id: g.bombSeq, seat: p.seat, col, row, x: bomCellX(col), y: bomCellY(row), boomTick: g.tickCount + BOM_FUSE_TICKS, solid: false, range: st.range });
  });
  const due = g.bombs.filter((b) => g.tickCount >= b.boomTick);
  if (due.length) {
    // Chain ripple: a live bomb caught in a due bomb's cross is
    // re-armed to +2 ticks (120ms), never instantly.
    const dueCells = new Set();
    due.forEach((b) => blastCells(room, b).forEach(([c, r]) => dueCells.add(c + ',' + r)));
    g.bombs.forEach((b) => {
      if (g.tickCount < b.boomTick && dueCells.has(b.col + ',' + b.row)) b.boomTick = Math.min(b.boomTick, g.tickCount + 7); // Round 98: +2 old ticks (125ms, 'ripple ~120ms') -> +7 ticks (116.7ms)
    });
    detonateBombs(room, due);
  }
  tickInvuln(room);
  snapshotPad(room);
  const aliveCount = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive).length;
  if (aliveCount <= 1) finishArena(room);
}
function botBrainBomber(room, p) {
  const g = room.game;
  const me = g.blobs[p.seat];
  const danger = new Set();
  g.bombs.forEach((b) => { blastCells(room, b).forEach(([c, r]) => danger.add(c + ',' + r)); });
  const myBomb = g.bombs.find((b) => b.seat === p.seat);
  const inDanger = danger.has(bomColOf(me.x) + ',' + bomRowOf(me.y));
  // Round 77: the retreat NEVER uses the intent cache — a bot that
  // planted on a cached hunt intent used to stand still for a whole
  // brain cadence, then steer greedily into pillar corners, and died
  // to its own bomb nearly every plant.
  if (!myBomb && !inDanger) {
    const cached = cachedIntent(room, p);
    if (cached) return cached;
  }
  let tx = 0, ty = 0, burst = false, directIntent = false;
  if (myBomb || inDanger) {
    // Retreat along a grid path (BFS over cells) to the nearest cell
    // outside every blast cross; steer to the next cell centre, so
    // the path runs down corridor middles and never catches corners.
    const sc = bomColOf(me.x), sr = bomRowOf(me.y);
    if (!inDanger) { tx = 0; ty = 0; }
    else {
      const solidBomb = new Set(g.bombs.filter((b) => b.solid).map((b) => b.col + ',' + b.row));
      const softSet = new Set(g.softCells.map(([c, r]) => c + ',' + r));
      const passable = (c, r) => !bomIsHard(g, c, r) && !softSet.has(c + ',' + r) && !solidBomb.has(c + ',' + r);
      const prev = {}; const q = [[sc, sr]]; prev[sc + ',' + sr] = null;
      let goal = null;
      while (q.length) {
        const cur = q.shift(); const c = cur[0], r = cur[1];
        if ((c !== sc || r !== sr) && !danger.has(c + ',' + r)) { goal = cur; break; }
        const nbs = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]];
        for (let ni = 0; ni < 4; ni++) {
          const nc = nbs[ni][0], nr = nbs[ni][1];
          if (nc < 0 || nr < 0 || nc >= BOM_COLS || nr >= BOM_ROWS) continue;
          const k = nc + ',' + nr;
          if (k in prev || !passable(nc, nr)) continue;
          prev[k] = cur; q.push([nc, nr]);
        }
      }
      if (goal) {
        let step = goal;
        while (prev[step[0] + ',' + step[1]] && !(prev[step[0] + ',' + step[1]][0] === sc && prev[step[0] + ',' + step[1]][1] === sr)) step = prev[step[0] + ',' + step[1]];
        // Steer cell-centre to cell-centre, one axis at a time, with
        // a perpendicular pre-align: for a horizontal leg, first centre
        // the bot on its row (a leg run even 0.33u off the corridor
        // middle catches the mover's circle on a pillar corner and
        // freezes); then run the leg. Stateless — decided fresh each
        // tick from the bot's position and the BFS step, so it cannot
        // oscillate the way align/waypoint alternation did.
        if (step[0] !== sc) {
          const rowDy = bomCellY(sr) - me.y;
          if (Math.abs(rowDy) > 0.1) { tx = 0; ty = Math.sign(rowDy); }
          else { tx = Math.sign(bomCellX(step[0]) - me.x); ty = 0; }
        } else {
          const colDx = bomCellX(sc) - me.x;
          if (Math.abs(colDx) > 0.1) { tx = Math.sign(colDx); ty = 0; }
          else { tx = 0; ty = Math.sign(bomCellY(step[1]) - me.y); }
        }
        directIntent = true;
      } else {
        // No path out (pocket): fall back to the old greedy target.
        let best = null, bd = 1e9;
        for (let r = 0; r < BOM_ROWS; r++) {
          for (let c = 0; c < BOM_COLS; c++) {
            if (bomIsHard(g, c, r) || danger.has(c + ',' + r)) continue;
            if (g.softCells.some(([sc2, sr2]) => sc2 === c && sr2 === r)) continue;
            const d = Math.hypot(bomCellX(c) - me.x, bomCellY(r) - me.y);
            if (d < bd) { bd = d; best = { x: bomCellX(c), y: bomCellY(r) }; }
          }
        }
        if (best) { tx = best.x - me.x; ty = best.y - me.y; }
      }
    }
  } else {
    // Hunt: nearest soft block or enemy; plant when adjacent-ish.
    let target = null, td = 1e9;
    g.softCells.forEach(([c, r]) => {
      const d = Math.hypot(bomCellX(c) - me.x, bomCellY(r) - me.y);
      if (d < td) { td = d; target = { x: bomCellX(c), y: bomCellY(r) }; }
    });
    const near = nearestFoe(room, p);
    if (near.foe && near.foeD < td) { target = { x: near.foe.x, y: near.foe.y }; td = near.foeD; }
    let targetIsItem = false;
    (g.items || []).forEach((it) => {
      if (danger.has(it.col + ',' + it.row)) return;
      const d = Math.hypot(it.x - me.x, it.y - me.y);
      if (d < td) { td = d; target = { x: it.x, y: it.y }; targetIsItem = true; }
    });
    if (target) {
      tx = target.x - me.x; ty = target.y - me.y;
      if (td <= 2.6 && !targetIsItem) burst = true;
    }
  }
  const intent = Object.assign(directIntent ? { x: tx, y: ty } : dirIntent(tx, ty), { burst });
  g.botIntent[p.seat] = intent;
  return intent;
}

// --- Game 19: Kẻ Giả Mạo (rounds-based social deduction) ------------------
// Phases answer -> discuss -> vote -> reveal per round. Scoring: a
// strict plurality accusation against the impostor catches them
// (everyone else +150); any tie or a wrong plurality lets the impostor
// escape (+300, doubled in the final round).
function wolfWinner(room) {
  const g = room.game; const w = g.wolf;
  const alive = room.players.filter((p) => w.alive[p.seat]);
  const wolves = alive.filter((p) => w.roles[p.seat] === 'soi').length;
  if (wolves === 0) return 'dan';
  if (wolves >= alive.length - wolves) return 'soi';
  if (g.round >= WOLF_NIGHT_CAP) return wolves * 2 >= alive.length ? 'soi' : 'dan';
  return null;
}
function wolfWolvesIn(room) {
  const w = room.game.wolf;
  return room.players.every((p) => !w.alive[p.seat] || w.roles[p.seat] !== 'soi' || w.wolfVotes[p.seat] != null);
}
function wolfVictim(room) {
  const w = room.game.wolf;
  const counts = {}; const firstVoter = {};
  Object.keys(w.wolfVotes).forEach((s) => {
    const tgt = w.wolfVotes[s];
    counts[tgt] = (counts[tgt] || 0) + 1;
    if (firstVoter[tgt] == null || +s < firstVoter[tgt]) firstVoter[tgt] = +s;
  });
  let best = null;
  Object.keys(counts).forEach((tgt) => {
    if (best == null || counts[tgt] > counts[best]
      || (counts[tgt] === counts[best] && firstVoter[tgt] < firstVoter[best])) best = +tgt;
  });
  return best;
}
function wolfSeerApply(room, seat, target) {
  const w = room.game.wolf;
  w.seerPick = target;
  if (!w.seerNotes[seat]) w.seerNotes[seat] = {};
  w.seerNotes[seat][target] = w.roles[target] === 'soi';
}
function wolfAllIn(room) {
  const g = room.game; const w = g.wolf;
  return room.players.every((p) => {
    if (!w.alive[p.seat]) return true;
    const role = w.roles[p.seat];
    if (role === 'soi') return w.wolfVotes[p.seat] != null;
    if (role === 'bao-ve') return w.guardPick != null;
    if (role === 'tien-tri') return w.seerPick != null;
    if (role === 'phu-thuy') {
      const needed = (w.saveLeft > 0 || w.poisonLeft > 0);
      return !needed || w.witch.done;
    }
    return true;
  });
}
function wolfPlanNight(room, t) {
  const g = room.game; const w = g.wolf;
  g.botPlan = {};
  const nonWolves = room.players.filter((p) => w.alive[p.seat] && w.roles[p.seat] !== 'soi').map((p) => p.seat);
  const packTarget = nonWolves.length ? pick(nonWolves) : null;
  room.players.forEach((p) => {
    if (p.type !== 'bot' || !w.alive[p.seat]) return;
    const role = w.roles[p.seat];
    const at = t + Math.round(rand(2500, 20000));
    if (role === 'soi') {
      // Pack play: Khó wolves always hunt the shared victim, Vừa
      // wolves join it half the time, Dễ wolves wander off alone.
      const share = p.difficulty === 'kho' || (p.difficulty === 'vua' && Math.random() < 0.5);
      g.botPlan[p.seat] = { at, target: share && packTarget != null ? packTarget : (nonWolves.length ? pick(nonWolves) : null) };
    } else if (role === 'bao-ve') {
      let cands = room.players.filter((q) => w.alive[q.seat] && q.seat !== w.guardLast).map((q) => q.seat);
      if (!cands.length && w.guardLast != null && w.alive[w.guardLast]) cands = [w.guardLast];
      g.botPlan[p.seat] = { at, target: cands.length ? pick(cands) : null };
    } else if (role === 'tien-tri') {
      const notes = w.seerNotes[p.seat] || {};
      const cands = room.players.filter((q) => w.alive[q.seat] && q.seat !== p.seat && !(q.seat in notes)).map((q) => q.seat);
      g.botPlan[p.seat] = { at, target: cands.length ? pick(cands) : null };
    } else if (role === 'phu-thuy') {
      g.botPlan[p.seat] = { at }; // decided live in stepWolf — she needs the victim first
    }
  });
}
function wolfBotVote(room, p) {
  const g = room.game; const w = g.wolf;
  const role = w.roles[p.seat];
  const others = room.players.filter((q) => w.alive[q.seat] && q.seat !== p.seat).map((q) => q.seat);
  if (!others.length) return null;
  if (role === 'tien-tri') {
    // The seer pushes a wolf they have SEEN — but only through the
    // ballot box, never by claiming in chat (lines stay generic).
    const notes = w.seerNotes[p.seat] || {};
    const known = others.find((s) => notes[s] === true);
    if (known != null) return known;
    const uncleared = others.filter((s) => notes[s] !== false);
    return pick(uncleared.length ? uncleared : others);
  }
  if (role === 'soi') {
    const nonWolves = others.filter((s) => w.roles[s] !== 'soi');
    if (p.difficulty === 'kho' && nonWolves.length) return pick(nonWolves);
    if (p.difficulty === 'vua' && nonWolves.length && Math.random() < 0.8) return pick(nonWolves);
    return pick(others);
  }
  return pick(others);
}
function stepWolf(room, t) {
  const g = room.game; const w = g.wolf;
  if (g.phase === 'night') {
    room.players.forEach((p) => {
      if (p.type !== 'bot' || !w.alive[p.seat]) return;
      const plan = g.botPlan[p.seat];
      if (!plan || plan.at > t || plan.done) return;
      const role = w.roles[p.seat];
      if (role === 'soi' && w.wolfVotes[p.seat] == null && plan.target != null) {
        w.wolfVotes[p.seat] = plan.target; plan.done = true;
      } else if (role === 'bao-ve' && w.guardPick == null && plan.target != null) {
        w.guardPick = plan.target; plan.done = true;
      } else if (role === 'tien-tri' && w.seerPick == null && plan.target != null) {
        wolfSeerApply(room, p.seat, plan.target); plan.done = true;
      } else if (role === 'phu-thuy' && !w.witch.done) {
        if (!wolfWolvesIn(room)) return; // the witch wakes after the pack
        const victim = wolfVictim(room);
        const saveP = p.difficulty === 'kho' ? 0.8 : p.difficulty === 'vua' ? 0.55 : 0.3;
        if (victim != null && w.saveLeft > 0 && Math.random() < saveP) w.witch.save = true;
        const poisonP = p.difficulty === 'kho' ? 0.25 : p.difficulty === 'vua' ? 0.12 : 0.05;
        if (w.poisonLeft > 0 && Math.random() < poisonP) {
          const cands = room.players.filter((q) => w.alive[q.seat] && q.seat !== p.seat && q.seat !== victim).map((q) => q.seat);
          if (cands.length) w.witch.poison = pick(cands);
        }
        w.witch.done = true; plan.done = true;
      }
    });
    if (t >= g.endsAt || wolfAllIn(room)) { resolveWolfNight(room, t); return true; }
    return false;
  }
  if (g.phase === 'dawn') {
    if (t >= g.endsAt) {
      if (w.pendingHunter) wolfEnterHunterShot(room, t, 'discuss');
      else wolfEnterDiscuss(room, t);
      return true;
    }
    return false;
  }
  if (g.phase === 'hunterShot') {
    if (w.hunterBotAt && t >= w.hunterBotAt) {
      const cands = room.players.filter((q) => w.alive[q.seat] && q.seat !== w.pendingHunter).map((q) => q.seat);
      resolveHunterShot(room, t, cands.length ? pick(cands) : null);
      return true;
    }
    if (t >= g.endsAt) { resolveHunterShot(room, t, null); return true; }
    return false;
  }
  if (g.phase === 'discuss') {
    room.players.forEach((p) => {
      if (p.type !== 'bot' || !w.alive[p.seat]) return;
      const plan = g.botPlan[p.seat];
      if (plan && !plan.chatted && plan.chatAt && plan.chatAt <= t) {
        plan.chatted = true;
        g.chatLog.push({ seat: p.seat, text: plan.chatLine, at: t });
        if (g.chatLog.length > 40) g.chatLog = g.chatLog.slice(-40);
      }
    });
    if (t >= g.endsAt) { wolfEnterVote(room, t); return true; }
    return false;
  }
  if (g.phase === 'vote') {
    room.players.forEach((p) => {
      if (p.type !== 'bot' || !w.alive[p.seat]) return;
      const plan = g.botPlan[p.seat];
      if (plan && plan.voteAt && plan.voteAt <= t && g.votes[p.seat] == null && plan.vote != null) {
        g.votes[p.seat] = plan.vote;
      }
    });
    const allIn = room.players.every((p) => !w.alive[p.seat] || g.votes[p.seat] != null);
    if (t >= g.endsAt || allIn) { resolveWolfVote(room, t); return true; }
    return false;
  }
  if (g.phase === 'execute') {
    if (t >= g.endsAt) {
      if (w.pendingHunter) wolfEnterHunterShot(room, t, 'night');
      else wolfNextNight(room, t);
      return true;
    }
    return false;
  }
  if (g.phase === 'wolfEnd') {
    if (t >= g.endsAt) { endGame(room); return true; }
  }
  return false;
}
function resolveWolfNight(room, t) {
  const g = room.game; const w = g.wolf;
  const victim = wolfVictim(room);
  // Resolution order: the guard's protection and the witch's save
  // both cancel the wolf kill; the witch's poison always kills
  // (it slips past the guard and past a save spent on the victim).
  const saved = victim != null && (w.guardPick === victim || (w.witch.done && w.witch.save));
  const deaths = [];
  if (victim != null && !saved) deaths.push({ seat: victim, cause: 'soi' });
  if (w.witch.done && w.witch.poison != null && w.alive[w.witch.poison]
    && !deaths.some((d) => d.seat === w.witch.poison)) {
    deaths.push({ seat: w.witch.poison, cause: 'doc' });
  }
  if (w.witch.done) {
    if (w.witch.save && victim != null) w.saveLeft = 0;
    if (w.witch.poison != null) w.poisonLeft = 0;
  }
  w.guardLast = w.guardPick;
  w.dawnDeaths = [];
  deaths.forEach((d) => {
    w.alive[d.seat] = false;
    const rec = { seat: d.seat, role: w.roles[d.seat], cause: d.cause, night: g.round };
    w.deaths.push(rec); w.dawnDeaths.push(rec);
  });
  // A dead Hunter fires one last shot (after the dawn reveal).
  const hd = deaths.find((d) => w.roles[d.seat] === 'tho-san');
  if (hd && !w.hunterUsed) w.pendingHunter = hd.seat;
  const winner = wolfWinner(room);
  if (winner) { finishWolf(room, winner, t); return; }
  g.phase = 'dawn'; g.endsAt = t + WOLF_DAWN_MS;
}
function wolfEnterHunterShot(room, t, after) {
  const g = room.game; const w = g.wolf;
  w.afterHunter = after;
  g.phase = 'hunterShot'; g.endsAt = t + WOLF_HUNTER_MS;
  const hp = playerAt(room, w.pendingHunter);
  w.hunterBotAt = hp && hp.type === 'bot' ? t + 3500 : null;
}
function resolveHunterShot(room, t, target) {
  const g = room.game; const w = g.wolf;
  const by = w.pendingHunter;
  w.hunterUsed = true; w.pendingHunter = null; w.hunterBotAt = null;
  if (target != null && w.alive[target]) {
    w.alive[target] = false;
    w.deaths.push({ seat: target, role: w.roles[target], cause: 'sung', night: g.round });
    w.lastShot = { by, target, role: w.roles[target], night: g.round };
  } else {
    w.lastShot = { by, target: null, night: g.round };
  }
  const winner = wolfWinner(room);
  if (winner) { finishWolf(room, winner, t); return; }
  if (w.afterHunter === 'night') wolfNextNight(room, t);
  else wolfEnterDiscuss(room, t);
}
function wolfEnterDiscuss(room, t) {
  const g = room.game;
  g.chatLog = [];
  g.phase = 'discuss'; g.endsAt = t + WOLF_DISCUSS_MS;
  g.botPlan = {};
  room.players.forEach((p) => {
    if (p.type !== 'bot' || !room.game.wolf.alive[p.seat]) return;
    if (Math.random() < 0.75) {
      g.botPlan[p.seat] = { chatAt: t + Math.round(rand(4000, 40000)), chatLine: pick(WOLF_CHAT_LINES), chatted: false };
    }
  });
}
function wolfEnterVote(room, t) {
  const g = room.game;
  g.votes = {};
  g.phase = 'vote'; g.endsAt = t + WOLF_VOTE_MS;
  g.botPlan = {};
  room.players.forEach((p) => {
    if (p.type !== 'bot' || !room.game.wolf.alive[p.seat]) return;
    g.botPlan[p.seat] = { voteAt: t + Math.round(rand(3000, 20000)), vote: wolfBotVote(room, p) };
  });
}
function resolveWolfVote(room, t) {
  const g = room.game; const w = g.wolf;
  const counts = {};
  Object.keys(g.votes).forEach((s) => {
    if (w.alive[+s] && w.alive[g.votes[s]]) counts[g.votes[s]] = (counts[g.votes[s]] || 0) + 1;
  });
  let top = null, topN = 0, tie = false;
  Object.keys(counts).forEach((s) => {
    const c = counts[s];
    if (c > topN) { topN = c; top = +s; tie = false; }
    else if (c === topN) tie = true;
  });
  w.voteTally = counts;
  if (top != null && !tie && topN > 0) {
    w.alive[top] = false;
    w.deaths.push({ seat: top, role: w.roles[top], cause: 'treo', night: g.round });
    w.exec = { seat: top, role: w.roles[top] };
    // An executed Hunter also fires (after the execution reveal).
    if (w.roles[top] === 'tho-san' && !w.hunterUsed) w.pendingHunter = top;
  } else {
    w.exec = { seat: null, role: null };
  }
  const winner = wolfWinner(room);
  if (winner) { finishWolf(room, winner, t); return; }
  g.phase = 'execute'; g.endsAt = t + WOLF_EXEC_MS;
}
function wolfNextNight(room, t) {
  const g = room.game; const w = g.wolf;
  g.round += 1;
  w.wolfVotes = {}; w.guardPick = null; w.seerPick = null;
  w.witch = { save: false, poison: null, done: false };
  w.dawnDeaths = []; w.exec = null; w.voteTally = null;
  g.votes = {}; g.inputs = {};
  g.phase = 'night'; g.endsAt = t + WOLF_NIGHT_MS;
  wolfPlanNight(room, t);
}
function finishWolf(room, winner, t) {
  const g = room.game; const w = g.wolf;
  w.winner = winner;
  const entries = room.players.map((p) => {
    const isWolf = w.roles[p.seat] === 'soi';
    const won = (winner === 'soi') === isWolf;
    const pts = won ? (isWolf ? 300 : 200) : 50;
    g.points[p.seat] = pts;
    return { seat: p.seat, points: pts, role: w.roles[p.seat] };
  });
  g.lastRound = { round: g.round, entries };
  finishTimedRound(room, 'wolfEnd', t + WOLF_END_MS);
}

// --- Game: Cờ Cá Ngựa (Vietnamese Ludo) -------------------------------------
function nguaCellCounts(room) {
  // Loop-cell occupancy per seat — the blockade test (Round 41):
  // 2+ horses of one seat on one loop cell form a blockade.
  const ng = room.game.ng;
  const counts = {};
  room.players.forEach((q) => {
    ng.horses[q.seat].forEach((qp) => {
      const cell = nguaCellOf(room, q.seat, qp);
      if (cell == null) return;
      if (!counts[cell]) counts[cell] = {};
      counts[cell][q.seat] = (counts[cell][q.seat] || 0) + 1;
    });
  });
  return counts;
}
function nguaBlockedFor(counts, cell, seat) {
  if (cell == null || NGUA_SAFE.has(cell)) return false;
  const c = counts[cell] || {};
  return Object.keys(c).some((s) => +s !== seat && c[s] >= 2);
}
function nguaLegal(room, seat, dice) {
  const horses = room.game.ng.horses[seat];
  const counts = nguaCellCounts(room);
  const out = [];
  horses.forEach((p, h) => {
    if (p === 0) {
      if (dice === 6 && !nguaBlockedFor(counts, nguaCellOf(room, seat, 1), seat)) out.push(h);
      return;
    }
    const to = p + dice;
    if (to > 58) return;
    // Blockade (Ludo King): an enemy blockade can neither be landed
    // on nor jumped over — every loop cell on the path is checked.
    let blocked = false;
    for (let pp = p + 1; pp <= to; pp++) {
      if (nguaBlockedFor(counts, nguaCellOf(room, seat, pp), seat)) { blocked = true; break; }
    }
    if (!blocked) out.push(h);
  });
  return out;
}
function nguaProgress(room, seat) {
  const horses = room.game.ng.horses[seat];
  return horses.filter((p) => p === 58).length * 100 + horses.reduce((a, b) => a + b, 0);
}
function nguaCellOf(room, seat, p) {
  if (p < 1 || p > 51) return null;
  return (NGUA_OFFSETS[room.game.ng.boards[seat]] + p - 1) % 52;
}
function nguaLog(room, text) {
  const ng = room.game.ng;
  ng.log.push(text);
  if (ng.log.length > 6) ng.log = ng.log.slice(-6);
}
function nguaRoll(room, t) {
  const g = room.game; const ng = g.ng;
  const seat = ng.turn;
  const dice = randInt(1, 6);
  ng.dice = dice;
  if (dice === 6) ng.chain += 1; else ng.chain = 0;
  // Three consecutive sixes: the third roll is forfeited outright.
  ng.legal = ng.chain >= 3 ? [] : nguaLegal(room, seat, dice);
  if (ng.chain >= 3) nguaLog(room, playerAt(room, seat).name + ' thảy 6 ba lần liên tiếp — mất lượt!');
  g.phase = 'pick';
  ng.autoAt = t + (playerAt(room, seat).type === 'bot' ? NGUA_BOT_MS : NGUA_BEAT_MS);
  g.endsAt = t + NGUA_TURN_MS;
  return dice;
}
function nguaMove(room, seat, h, t) {
  const g = room.game; const ng = g.ng;
  const me = playerAt(room, seat);
  const dice = ng.dice;
  const from = ng.horses[seat][h];
  const to = from === 0 ? 1 : from + dice;
  ng.horses[seat][h] = to;
  const kicked = [];
  const cell = nguaCellOf(room, seat, to);
  if (cell != null && !NGUA_SAFE.has(cell)) {
    room.players.forEach((q) => {
      if (q.seat === seat) return;
      ng.horses[q.seat].forEach((qp, qh) => {
        if (nguaCellOf(room, q.seat, qp) === cell) {
          ng.horses[q.seat][qh] = 0;
          if (kicked.indexOf(q.seat) < 0) kicked.push(q.seat);
        }
      });
    });
  }
  ng.last = { seat, dice, horse: h, from, to, kicked, at: t };
  let text = me.name + ' thảy ' + dice + ': ngựa ' + (h + 1);
  if (from === 0) text += ' xuất chuồng';
  else if (to === 58) text += ' VỀ CHUỒNG ĐÍCH!';
  else text += ' đi tới ô ' + to;
  kicked.forEach((ks) => { text += ' · ĐÁ NGỰA của ' + playerAt(room, ks).name + '!'; });
  // Ludo King extra turns: a capture OR bringing a horse home earns
  // another roll, exactly like rolling a six.
  const bonus = dice === 6 || kicked.length > 0 || to === 58;
  if (bonus && dice !== 6) text += ' · Được thảy thêm lượt!';
  nguaLog(room, text);
  if (ng.horses[seat].every((p) => p === 58)) { finishNgua(room, seat, t); return; }
  if (bonus) {
    // A six earns another roll (chain < 3 is guaranteed: a third
    // consecutive six never reaches the move step at all).
    g.phase = 'roll'; ng.dice = null; ng.legal = [];
    ng.actAt = t + NGUA_BOT_MS; g.endsAt = t + NGUA_TURN_MS;
  } else {
    nguaEndTurn(room, t);
  }
}
function nguaEndTurn(room, t) {
  const g = room.game; const ng = g.ng;
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  ng.turn = seats[(seats.indexOf(ng.turn) + 1) % seats.length];
  ng.chain = 0; ng.dice = null; ng.legal = [];
  g.phase = 'roll'; ng.actAt = t + NGUA_BOT_MS; g.endsAt = t + NGUA_TURN_MS;
}
function nguaBotPick(room, seat) {
  const g = room.game; const ng = g.ng;
  const p = playerAt(room, seat);
  const legal = ng.legal.slice();
  if (!legal.length) return null;
  const blunder = p.difficulty === 'de' ? 0.35 : p.difficulty === 'vua' ? 0.15 : 0.05;
  if (Math.random() < blunder) return pick(legal);
  const dice = ng.dice;
  let best = legal[0], bestScore = -1;
  legal.forEach((h) => {
    const from = ng.horses[seat][h];
    const to = from === 0 ? 1 : from + dice;
    let score;
    if (to === 58) score = 100;                       // bring a horse home
    else if (from === 0) score = 80;                  // leave the stable
    else {
      const cell = nguaCellOf(room, seat, to);
      let kicks = false;
      if (cell != null && !NGUA_SAFE.has(cell)) {
        room.players.forEach((q) => {
          if (q.seat === seat) return;
          if (ng.horses[q.seat].some((qp) => nguaCellOf(room, q.seat, qp) === cell)) kicks = true;
        });
      }
      score = kicks ? 90 : 10 + to;                   // kick, else advance the leader
    }
    if (score > bestScore) { bestScore = score; best = h; }
  });
  return best;
}
function nguaHint(room, seat, h) {
  const g = room.game; const ng = g.ng;
  const from = ng.horses[seat][h];
  const dice = ng.dice;
  const to = from === 0 ? 1 : from + dice;
  if (from === 0) return 'Xuất chuồng';
  if (to === 58) return 'Về chuồng đích!';
  if (to >= 52) return 'Vào đường về chuồng (' + (to - 51) + '/6)';
  const cell = nguaCellOf(room, seat, to);
  if (cell != null && !NGUA_SAFE.has(cell)) {
    let kickName = null;
    room.players.forEach((q) => {
      if (q.seat === seat) return;
      if (ng.horses[q.seat].some((qp) => nguaCellOf(room, q.seat, qp) === cell)) kickName = q.name;
    });
    if (kickName) return 'ĐÁ NGỰA của ' + kickName + '!';
    return 'Đi ' + dice + ' ô';
  }
  return 'Về ô an toàn';
}
// ---------------------------------------------------------------------------
// CO VUA (chess): full rules. Board = Array(64), index 0 = a8 .. 63 = h1
// (row 0 is rank 8, row 7 is rank 1). Pieces 'PNBRQK' white, lowercase
// black. Legal generation = pseudo-legal moves filtered by own-king
// safety; castling rights/path, en passant, promotion, checkmate,
// stalemate, insufficient material, fifty-move and threefold draws.
// ---------------------------------------------------------------------------
function chessStartBoard() {
  const b = new Array(64).fill(null);
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (let f = 0; f < 8; f++) { b[f] = back[f]; b[8 + f] = 'p'; b[48 + f] = 'P'; b[56 + f] = back[f].toUpperCase(); }
  return b;
}
function chessColorOf(pc) { return pc === pc.toUpperCase() ? 'w' : 'b'; }
function chessOpp(c) { return c === 'w' ? 'b' : 'w'; }
function chessAttacked(b, sq, by) {
  const r = sq >> 3, f = sq & 7;
  const pr = by === 'w' ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) {
    const pawn = by === 'w' ? 'P' : 'p';
    if (f > 0 && b[pr * 8 + f - 1] === pawn) return true;
    if (f < 7 && b[pr * 8 + f + 1] === pawn) return true;
  }
  const knight = by === 'w' ? 'N' : 'n';
  const nd = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (let i = 0; i < 8; i++) { const rr = r + nd[i][0], ff = f + nd[i][1]; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === knight) return true; }
  const king = by === 'w' ? 'K' : 'k';
  for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) {
    if (!dr && !df) continue;
    const rr = r + dr, ff = f + df;
    if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === king) return true;
  }
  const bishop = by === 'w' ? 'B' : 'b', rook = by === 'w' ? 'R' : 'r', queen = by === 'w' ? 'Q' : 'q';
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]], straight = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let i = 0; i < 4; i++) {
    let rr = r + diag[i][0], ff = f + diag[i][1];
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const pc = b[rr * 8 + ff]; if (pc) { if (pc === bishop || pc === queen) return true; break; } rr += diag[i][0]; ff += diag[i][1]; }
    rr = r + straight[i][0]; ff = f + straight[i][1];
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const pc = b[rr * 8 + ff]; if (pc) { if (pc === rook || pc === queen) return true; break; } rr += straight[i][0]; ff += straight[i][1]; }
  }
  return false;
}
function chessKingSq(b, color) {
  const k = color === 'w' ? 'K' : 'k';
  for (let i = 0; i < 64; i++) if (b[i] === k) return i;
  return -1;
}
function chessPseudo(b, color, castling, ep) {
  const moves = [];
  const dir = color === 'w' ? -1 : 1;
  const startRow = color === 'w' ? 6 : 1;
  const promoRow = color === 'w' ? 0 : 7;
  const push = (from, to, extra) => { moves.push(Object.assign({ from, to }, extra || {})); };
  for (let sq = 0; sq < 64; sq++) {
    const pc = b[sq];
    if (!pc || chessColorOf(pc) !== color) continue;
    const r = sq >> 3, f = sq & 7, kind = pc.toUpperCase();
    if (kind === 'P') {
      const oneR = r + dir;
      if (oneR >= 0 && oneR < 8 && !b[oneR * 8 + f]) {
        if (oneR === promoRow) { ['Q', 'R', 'B', 'N'].forEach((pr) => push(sq, oneR * 8 + f, { promo: color === 'w' ? pr : pr.toLowerCase() })); }
        else {
          push(sq, oneR * 8 + f);
          if (r === startRow && !b[(r + 2 * dir) * 8 + f]) push(sq, (r + 2 * dir) * 8 + f, { dbl: true });
        }
      }
      for (let df = -1; df <= 1; df += 2) {
        const ff = f + df, rr = r + dir;
        if (ff < 0 || ff > 7 || rr < 0 || rr > 7) continue;
        const to = rr * 8 + ff, tp = b[to];
        if (tp && chessColorOf(tp) !== color) {
          if (rr === promoRow) ['Q', 'R', 'B', 'N'].forEach((pr) => push(sq, to, { promo: color === 'w' ? pr : pr.toLowerCase(), cap: tp }));
          else push(sq, to, { cap: tp });
        } else if (!tp && to === ep) push(sq, to, { epCap: true });
      }
    } else if (kind === 'N' || kind === 'K') {
      const ds = kind === 'N' ? [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]] : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      for (let i = 0; i < ds.length; i++) {
        const rr = r + ds[i][0], ff = f + ds[i][1];
        if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
        const tp = b[rr * 8 + ff];
        if (!tp) push(sq, rr * 8 + ff);
        else if (chessColorOf(tp) !== color) push(sq, rr * 8 + ff, { cap: tp });
      }
      if (kind === 'K') {
        const home = color === 'w' ? 60 : 4;
        if (sq === home) {
          const rights = color === 'w' ? ['K', 'Q'] : ['k', 'q'];
          const enemy = chessOpp(color);
          if (castling[rights[0]] && !b[home + 1] && !b[home + 2] && b[home + 3] === (color === 'w' ? 'R' : 'r')
            && !chessAttacked(b, home, enemy) && !chessAttacked(b, home + 1, enemy) && !chessAttacked(b, home + 2, enemy)) push(sq, home + 2, { castle: 'K' });
          if (castling[rights[1]] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (color === 'w' ? 'R' : 'r')
            && !chessAttacked(b, home, enemy) && !chessAttacked(b, home - 1, enemy) && !chessAttacked(b, home - 2, enemy)) push(sq, home - 2, { castle: 'Q' });
        }
      }
    } else {
      const dirs = kind === 'B' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : kind === 'R' ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      for (let i = 0; i < dirs.length; i++) {
        let rr = r + dirs[i][0], ff = f + dirs[i][1];
        while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
          const tp = b[rr * 8 + ff];
          if (!tp) push(sq, rr * 8 + ff);
          else { if (chessColorOf(tp) !== color) push(sq, rr * 8 + ff, { cap: tp }); break; }
          rr += dirs[i][0]; ff += dirs[i][1];
        }
      }
    }
  }
  return moves;
}
function chessDoMove(b, castling, ep, m) {
  const nb = b.slice();
  const nc = Object.assign({}, castling);
  const pc = nb[m.from];
  let captured = nb[m.to] || null;
  nb[m.from] = null;
  if (m.epCap) { const capSq = m.to + (chessColorOf(pc) === 'w' ? 8 : -8); captured = nb[capSq]; nb[capSq] = null; }
  nb[m.to] = m.promo || pc;
  if (m.castle === 'K') { const home = chessColorOf(pc) === 'w' ? 60 : 4; nb[home + 1] = nb[home + 3]; nb[home + 3] = null; }
  if (m.castle === 'Q') { const home = chessColorOf(pc) === 'w' ? 60 : 4; nb[home - 1] = nb[home - 4]; nb[home - 4] = null; }
  if (pc === 'K') { nc.K = false; nc.Q = false; }
  if (pc === 'k') { nc.k = false; nc.q = false; }
  if (m.from === 63 || m.to === 63) nc.K = false;
  if (m.from === 56 || m.to === 56) nc.Q = false;
  if (m.from === 7 || m.to === 7) nc.k = false;
  if (m.from === 0 || m.to === 0) nc.q = false;
  return { board: nb, castling: nc, ep: m.dbl ? (m.from + m.to) / 2 : -1, captured };
}
function chessLegal(b, color, castling, ep) {
  const enemy = chessOpp(color);
  return chessPseudo(b, color, castling, ep).filter((m) => {
    const st = chessDoMove(b, castling, ep, m);
    return !chessAttacked(st.board, chessKingSq(st.board, color), enemy);
  });
}
function chessPosKey(b, color, castling, ep) {
  return b.map((p) => p || '.').join('') + color + (castling.K ? 'K' : '') + (castling.Q ? 'Q' : '') + (castling.k ? 'k' : '') + (castling.q ? 'q' : '') + ep;
}
function chessInsufficient(b) {
  const rest = [];
  for (let i = 0; i < 64; i++) { const pc = b[i]; if (pc && pc.toUpperCase() !== 'K') rest.push({ pc, sq: i }); }
  if (!rest.length) return true;
  if (rest.length === 1) return rest[0].pc.toUpperCase() === 'B' || rest[0].pc.toUpperCase() === 'N';
  if (rest.every((x) => x.pc.toUpperCase() === 'B')) {
    const par = ((rest[0].sq >> 3) + (rest[0].sq & 7)) % 2;
    return rest.every((x) => ((x.sq >> 3) + (x.sq & 7)) % 2 === par);
  }
  return false;
}
const CHESS_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const CHESS_PST = {
  P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, 20, 20, 0, 0, 0, 20, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};
function chessEval(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const pc = b[i];
    if (!pc) continue;
    const kind = pc.toUpperCase();
    const v = CHESS_VAL[kind] + (CHESS_PST[kind] ? CHESS_PST[kind][chessColorOf(pc) === 'w' ? i : ((7 - (i >> 3)) * 8 + (i & 7))] : 0);
    s += chessColorOf(pc) === 'w' ? v : -v;
  }
  return s;
}
function chessSearch(b, castling, ep, color, depth, alpha, beta) {
  if (depth === 0) return (color === 'w' ? 1 : -1) * chessEval(b);
  const moves = chessLegal(b, color, castling, ep);
  if (!moves.length) {
    if (chessAttacked(b, chessKingSq(b, color), chessOpp(color))) return -100000 - depth;
    return 0;
  }
  if (chessInsufficient(b)) return 0;
  moves.sort((m1, m2) => ((m2.cap ? CHESS_VAL[m2.cap.toUpperCase()] : 0) + (m2.promo ? 900 : 0)) - ((m1.cap ? CHESS_VAL[m1.cap.toUpperCase()] : 0) + (m1.promo ? 900 : 0)));
  let best = -Infinity;
  for (let i = 0; i < moves.length; i++) {
    const st = chessDoMove(b, castling, ep, moves[i]);
    const sc = -chessSearch(st.board, st.castling, st.ep, chessOpp(color), depth - 1, -beta, -alpha);
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}
function chessBotPick(room, seat) {
  const g = room.game; const ch = g.ch;
  const p = playerAt(room, seat);
  const color = ch.colors[seat];
  const moves = chessLegal(ch.board, color, ch.castling, ch.ep);
  if (!moves.length) return null;
  const depth = p.difficulty === 'kho' ? 3 : p.difficulty === 'vua' ? 2 : 1;
  const scored = moves.map((m) => {
    const st = chessDoMove(ch.board, ch.castling, ch.ep, m);
    return { m, sc: -chessSearch(st.board, st.castling, st.ep, chessOpp(color), depth - 1, -Infinity, Infinity) };
  });
  scored.sort((a, b2) => b2.sc - a.sc);
  if (p.difficulty === 'de' && Math.random() < 0.3 && scored.length > 1) return pick(scored.slice(0, Math.min(5, scored.length))).m;
  if (p.difficulty === 'vua' && Math.random() < 0.12 && scored.length > 1) return scored[1].m;
  return scored[0].m;
}
function chessSqName(sq) { return 'abcdefgh'[sq & 7] + (8 - (sq >> 3)); }
function chessNotation(ch, m, givesCheck, isMate) {
  let s;
  if (m.castle === 'K') s = 'O-O';
  else if (m.castle === 'Q') s = 'O-O-O';
  else {
    const pc = ch.board[m.from];
    const kind = pc.toUpperCase();
    const cap = !!(m.cap || m.epCap);
    if (kind === 'P') s = (cap ? 'abcdefgh'[m.from & 7] + 'x' : '') + chessSqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
    else s = kind + (cap ? 'x' : '') + chessSqName(m.to);
  }
  return s + (isMate ? '#' : givesCheck ? '+' : '');
}
function chessApplyMove(room, seat, m, t) {
  const g = room.game; const ch = g.ch;
  const color = ch.colors[seat];
  const movingKind = (ch.board[m.from] || '').toUpperCase();
  const st = chessDoMove(ch.board, ch.castling, ch.ep, m);
  const enemy = chessOpp(color);
  const enemyMoves = chessLegal(st.board, enemy, st.castling, st.ep);
  const inCheck = chessAttacked(st.board, chessKingSq(st.board, enemy), color);
  const isMate = inCheck && !enemyMoves.length;
  const notation = chessNotation(ch, m, inCheck, isMate);
  if (st.captured) (color === 'w' ? ch.capByW : ch.capByB).push(st.captured);
  ch.board = st.board; ch.castling = st.castling; ch.ep = st.ep;
  ch.half = (st.captured || movingKind === 'P') ? 0 : ch.half + 1;
  ch.lastMove = { from: m.from, to: m.to };
  ch.log.push({ seat, text: notation });
  if (ch.log.length > 60) ch.log = ch.log.slice(-60);
  // end conditions
  let result = null;
  if (isMate) result = { winner: seat, reason: 'chiếu hết' };
  else if (!enemyMoves.length) result = { winner: null, reason: 'hết nước đi (stalemate)' };
  else if (chessInsufficient(ch.board)) result = { winner: null, reason: 'thiếu quân chiếu hết' };
  else if (ch.half >= 100) result = { winner: null, reason: 'luật 50 nước' };
  else {
    const key = chessPosKey(ch.board, enemy, ch.castling, ch.ep);
    ch.rep[key] = (ch.rep[key] || 0) + 1;
    if (ch.rep[key] >= 3) result = { winner: null, reason: 'lặp lại thế cờ 3 lần' };
  }
  if (result) {
    ch.result = result;
    room.players.forEach((pl) => {
      g.points[pl.seat] = result.winner == null ? 200 : pl.seat === result.winner ? 300 : 200;
    });
    g.phase = 'chessEnd'; g.endsAt = t + CHESS_END_MS;
    return;
  }
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  ch.turn = seats[(seats.indexOf(seat) + 1) % seats.length];
  ch.actAt = t + CHESS_BOT_MS;
  g.endsAt = t + CHESS_TURN_MS;
}
// --- Game: Dua May Bay (checkpoint air race) -------------------------------
// Top-down planes in the wide arena: thrust with the pad (planes carry
// momentum), A = boost (meter), B = brake. Each pilot races their OWN
// gate sequence — gates are rings in the pilot's seat colour; first to
// FLY_GATES_WIN gates wins, timeout ranks by gates then distance to
// the next gate. Storm clouds (static cells) drag any plane inside.
function flyGatePos(room, seat) {
  const g = room.game;
  const b = g.blobs[seat];
  for (let tries = 0; tries < 12; tries++) {
    const x = Math.round((Math.random() * 27 - 13.5) * 10) / 10;
    const y = Math.round((Math.random() * 15 - 7.5) * 10) / 10;
    if (!b || Math.hypot(x - b.x, y - b.y) >= (g.flyVar === 2 ? 17 : g.flyVar === 3 ? 15 : 13)) return { x, y };
  }
  return { x: 0, y: 0 };
}
function botBrainFly(room, p) {
  const g = room.game;
  // Round 100: no internal cadence gate — botDecide owns the timing.
  const me = g.blobs[p.seat];
  const gate = g.fly.gates[p.seat];
  let tx = gate.x - me.x, ty = gate.y - me.y;
  // veer off a storm cloud sitting close to the flight path
  for (let i = 0; i < g.fly.clouds.length; i++) {
    const c = g.fly.clouds[i];
    const d = Math.hypot(c.x - me.x, c.y - me.y);
    if (d < c.r + 3.4) { tx += (me.x - c.x) * 1.6; ty += (me.y - c.y) * 1.6; }
  }
  const dist = Math.hypot(tx, ty) || 1;
  const boost = me.boost > 35 && Math.abs(me.vx * tx + me.vy * ty) / ((Math.hypot(me.vx, me.vy) || 1) * dist) > 0.86 && dist > 9;
  const intent = { x: Math.abs(tx) > 0.5 ? Math.sign(tx) : 0, y: Math.abs(ty) > 0.5 ? Math.sign(ty) : 0, boost, brake: dist < 3.4 && Math.hypot(me.vx, me.vy) > 0.1333 }; // Round 98: brake speed threshold 0.5 x(16/60)
  if (p.difficulty === 'de' && Math.random() < 0.2) { intent.x = randInt(-1, 1); intent.y = randInt(-1, 1); }
  g.botIntent[p.seat] = intent;
  return intent;
}
function stepFly(room, t) {
  const g = room.game;
  if (g.phase !== 'fly') return false;
  if (t >= g.endsAt) { finishFly(room); return true; }
  if (t < g.nextTickAt) return false;
  let nCU = 0;
  while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'fly') {
    flyTick(room);
    if (room.game !== g) return true;
    g.nextTickAt += TICK_MS;
    nCU++;
  }
  if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS;
  return true;
}
function flyCourseDist(room, seat) {
  // Progress along the course in field units: each gate banked is
  // worth ~17u (the min gate spacing), minus the distance still to
  // fly to the current gate. Higher = further along.
  const g = room.game;
  const b = g.blobs[seat];
  if (!b) return 0;
  if (b.fin) return 10000 - b.fin;
  const gate = g.fly.gates[seat];
  const d = gate ? Math.hypot(gate.x - b.x, gate.y - b.y) : 0;
  return b.gates * 17 - d;
}
function flyRingPos() {
  return { x: Math.round((Math.random() * 26 - 13) * 10) / 10, y: Math.round((Math.random() * 14 - 7) * 10) / 10 };
}
function flyTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const trk = trackStart(room);
  // Rubber-band (Round 41, disclosed in the how-to as "luật bắt
  // kịp"): a plane more than 8u of course behind the leader gets
  // +6% thrust; the leader, once on the final third, gets -3%.
  let leadSeat = null, leadDist = -1e9;
  room.players.forEach((p) => { const cd = flyCourseDist(room, p.seat); if (cd > leadDist) { leadDist = cd; leadSeat = p.seat; } });
  g.fly.leadSeat = leadSeat;
  const moves = {};
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b) return;
    if (p.type === 'human') {
      const pad = g.pad[p.seat] || {};
      moves[p.seat] = { x: (pad.r ? 1 : 0) - (pad.l ? 1 : 0), y: (pad.d ? 1 : 0) - (pad.u ? 1 : 0), boost: !!pad.a, brake: !!pad.b };
    } else moves[p.seat] = botDecide(room, p, () => botBrainFly(room, p));
  });
  room.players.forEach((p) => {
    const b = g.blobs[p.seat]; const mv = moves[p.seat];
    if (!b || !mv || b.fin) return;
    const inCloud = g.fly.clouds.some((c) => Math.hypot(c.x - b.x, c.y - b.y) < c.r);
    b.stun = inCloud ? 15 : Math.max(0, (b.stun || 0) - 1); // Round 98: stun display 4 ticks x3.75 (same 250ms)
    let acc = 0.0039111, maxV = 0.2266667; // Round 98: acc 0.055 x(16/60)^2 (per-tick velocity increment), maxV 0.85 x(16/60) (same 13.6 u/s)
    const deficit = leadDist - flyCourseDist(room, p.seat);
    if (deficit > 8) { acc *= 1.06; maxV *= 1.06; }
    if (p.seat === leadSeat && b.gates >= 7) acc *= 0.97;
    if (mv.boost && b.boost > 0) { acc = 0.0074667; maxV = 0.3466667; b.boost = Math.max(0, b.boost - 0.4533333); } // Round 98: boost acc 0.105 x(16/60)^2, maxV 1.3 x(16/60), drain 1.7/tick x(16/60) (same %/s)
    else b.boost = Math.min(100, b.boost + 0.1466667); // Round 98: regen 0.55/tick x(16/60)
    if (mv.x || mv.y) {
      const len = Math.hypot(mv.x, mv.y);
      b.vx += (mv.x / len) * acc; b.vy += (mv.y / len) * acc;
    }
    b.vx *= mv.brake ? 0.95457 : 0.99054; b.vy *= mv.brake ? 0.95457 : 0.99054; // Round 98: brake/friction f^(16/60) of 0.84/0.965
    if (inCloud) { b.vx *= 0.97229; b.vy *= 0.97229; } // Round 98: cloud drag 0.9^(16/60)
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > maxV) { b.vx = b.vx / sp * maxV; b.vy = b.vy / sp * maxV; }
    b.x += b.vx; b.y += b.vy;
    clampRect(b);
    const gate = g.fly.gates[p.seat];
    if (gate && Math.hypot(gate.x - b.x, gate.y - b.y) < FLY_GATE_R) {
      b.gates += 1;
      if (b.gates >= FLY_GATES_WIN) { b.fin = g.tickCount; g.fly.finOrder.push(p.seat); }
      else g.fly.gates[p.seat] = flyGatePos(room, p.seat);
    }
    // Boost rings (Round 41): fly through one to refill the boost
    // meter completely; the ring then relocates.
    (g.fly.rings || []).forEach((rg) => {
      if (Math.hypot(rg.x - b.x, rg.y - b.y) < 1.0) { // Round 88B: was 1.8 — the ring is drawn ~1.0u wide (r 0.5) + plane half 0.41
        b.boost = 100;
        const np = flyRingPos(); rg.x = np.x; rg.y = np.y;
      }
    });
  });
  const alive = room.players.filter((p) => g.blobs[p.seat] && !g.blobs[p.seat].fin);
  for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) {
    const A = g.blobs[alive[i].seat], B = g.blobs[alive[j].seat];
    let dx = B.x - A.x, dy = B.y - A.y; let d = Math.hypot(dx, dy);
    if (d < 2 * BLOB_R) { if (d < 0.01) { dx = 1; dy = 0; d = 1; } const push = (2 * BLOB_R - d) / 2; A.x -= dx / d * push; A.y -= dy / d * push; B.x += dx / d * push; B.y += dy / d * push; } // Round 88B: was 1.6 (planes touch at ~0.84)
  }
  trackEnd(room, trk);
  if (g.fly.finOrder.length >= room.players.length) finishFly(room);
}
function finishFly(room) {
  const g = room.game;
  const ranked = room.players.slice().sort((a, b) => {
    const A = g.blobs[a.seat], B = g.blobs[b.seat];
    if (A.fin && B.fin) return A.fin - B.fin;
    if (A.fin) return -1;
    if (B.fin) return 1;
    if (B.gates !== A.gates) return B.gates - A.gates;
    const ga = g.fly.gates[a.seat], gb = g.fly.gates[b.seat];
    return Math.hypot(ga.x - A.x, ga.y - A.y) - Math.hypot(gb.x - B.x, gb.y - B.y);
  });
  const entries = ranked.map((p, i) => ({ seat: p.seat, points: placementAt(i), gates: g.blobs[p.seat].gates, alive: true }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

function stepChess(room, t) {
  const g = room.game; const ch = g.ch;
  if (!ch) return false;
  if (g.phase === 'chessEnd') { if (t >= g.endsAt) { endGame(room); return true; } return false; }
  if (g.phase !== 'chess') return false;
  const cur = playerAt(room, ch.turn);
  if (cur && cur.type === 'bot' && t >= ch.actAt) {
    const m = chessBotPick(room, ch.turn);
    if (m) chessApplyMove(room, ch.turn, m, t);
    return true;
  }
  if (t >= g.endsAt) {
    const moves = chessLegal(ch.board, ch.colors[ch.turn], ch.castling, ch.ep);
    if (moves.length) chessApplyMove(room, ch.turn, pick(moves), t);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// CO CARO (gomoku): 15x15 board, cell index = row * 15 + col. Marks:
// 1 = X (first seated player, moves first), 2 = O. Five OR MORE in a
// row (horizontal, vertical, either diagonal) wins — overlines count.
// A full board with no five is a draw. Scoring mirrors chess exactly:
// winner 300, loser 200, draw 200 each; an idle player is auto-played
// a random legal move after CARO_TURN_MS, exactly like chess.
// ---------------------------------------------------------------------------
const CARO_N = 15;
const CARO_DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
function caroRun(board, cell, mark, dc, dr) {
  // Contiguous `mark` stones through `cell` along (dc, dr), counting
  // the stone on `cell` itself; open = how many ends (0, 1, 2) are
  // empty cells (an enemy stone or the board edge closes an end).
  const c0 = cell % CARO_N, r0 = (cell / CARO_N) | 0;
  const cells = [cell];
  let open = 0;
  for (const sgn of [1, -1]) {
    let c = c0, r = r0;
    for (;;) {
      c += dc * sgn; r += dr * sgn;
      if (c < 0 || c >= CARO_N || r < 0 || r >= CARO_N) break;
      const cc = r * CARO_N + c;
      if (board[cc] === mark) { cells.push(cc); continue; }
      if (board[cc] === 0) open++;
      break;
    }
  }
  return { n: cells.length, cells, open };
}
function caroWinLine(board, cell, mark) {
  for (const [dc, dr] of CARO_DIRS) {
    const run = caroRun(board, cell, mark, dc, dr);
    if (run.n >= 5) return run.cells;
  }
  return null;
}
function caroDirScore(n, open) {
  if (n >= 5) return 1000000;
  if (open === 0) return 0;
  if (n === 4) return open === 2 ? 100000 : 10000;
  if (n === 3) return open === 2 ? 5000 : 500;
  if (n === 2) return open === 2 ? 200 : 40;
  return open === 2 ? 12 : 3;
}
function caroPlaceScore(board, cell, mark) {
  // Pattern value of putting `mark` on the empty `cell`: the summed
  // line values over the 4 directions, plus the single best direction.
  board[cell] = mark;
  let total = 0, best = 0;
  for (const [dc, dr] of CARO_DIRS) {
    const run = caroRun(board, cell, mark, dc, dr);
    const v = caroDirScore(run.n, run.open);
    total += v; if (v > best) best = v;
  }
  board[cell] = 0;
  return { total, best };
}
function caroBotPick(room, seat) {
  const cr = room.game.cr;
  const me = cr.marks[seat];
  const oppSeat = room.players.map((p) => p.seat).find((s) => s !== seat);
  const opp = cr.marks[oppSeat];
  const board = cr.board;
  // Candidates: empty cells within Chebyshev distance 2 of a stone.
  const cand = new Set();
  let anyStone = false;
  for (let i = 0; i < 225; i++) {
    if (!board[i]) continue;
    anyStone = true;
    const c0 = i % CARO_N, r0 = (i / CARO_N) | 0;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const c = c0 + dc, r = r0 + dr;
      if (c < 0 || c >= CARO_N || r < 0 || r >= CARO_N) continue;
      const cc = r * CARO_N + c;
      if (!board[cc]) cand.add(cc);
    }
  }
  if (!anyStone) return 112; // centre of an empty board
  const pl = playerAt(room, seat);
  const lazy = pl && pl.difficulty === 'de' && Math.random() < 0.35;
  let win = null, blockWin = null, blockOpenFour = null, blockOpenThree = null, bestCell = null, bestScore = -1;
  cand.forEach((cell) => {
    const atk = caroPlaceScore(board, cell, me);
    const def = caroPlaceScore(board, cell, opp);
    const c0 = cell % CARO_N, r0 = (cell / CARO_N) | 0;
    const centreBonus = 14 - (Math.abs(c0 - 7) + Math.abs(r0 - 7));
    const score = atk.total + def.total * 0.9 + centreBonus;
    if (atk.best >= 1000000 && win == null) win = cell;
    if (def.best >= 1000000 && blockWin == null) blockWin = cell;
    if (def.best >= 100000 && blockOpenFour == null) blockOpenFour = cell;
    if (def.best >= 5000 && blockOpenThree == null) blockOpenThree = cell;
    if (score > bestScore) { bestScore = score; bestCell = cell; }
  });
  if (!lazy) {
    // (1) win now, (2) block any five-threat / open four,
    // (3) block an open three, (4) best heuristic cell.
    if (win != null) return win;
    if (blockWin != null) return blockWin;
    if (blockOpenFour != null) return blockOpenFour;
    if (blockOpenThree != null) return blockOpenThree;
  }
  return bestCell;
}
function caroApplyMove(room, seat, cell, t) {
  const g = room.game; const cr = g.cr;
  const mark = cr.marks[seat];
  cr.board[cell] = mark;
  cr.moves += 1;
  cr.lastMove = cell;
  const line = caroWinLine(cr.board, cell, mark);
  let result = null;
  if (line) { cr.winLine = line; result = { winner: seat, reason: 'xếp đủ 5 quân thẳng hàng' }; }
  else if (cr.moves >= 225) result = { winner: null, reason: 'kín bàn, không ai nối được 5 quân' };
  if (result) {
    cr.result = result;
    room.players.forEach((pl) => {
      g.points[pl.seat] = result.winner == null ? 200 : pl.seat === result.winner ? 300 : 200;
    });
    g.phase = 'caroEnd'; g.endsAt = t + CARO_END_MS;
    return;
  }
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  cr.turn = seats[(seats.indexOf(seat) + 1) % seats.length];
  cr.actAt = t + CARO_BOT_MS;
  g.endsAt = t + CARO_TURN_MS;
}
function stepCaro(room, t) {
  const g = room.game; const cr = g.cr;
  if (!cr) return false;
  if (g.phase === 'caroEnd') { if (t >= g.endsAt) { endGame(room); return true; } return false; }
  if (g.phase !== 'caro') return false;
  const cur = playerAt(room, cr.turn);
  if (cur && cur.type === 'bot' && t >= cr.actAt) {
    const cell = caroBotPick(room, cr.turn);
    if (cell != null && cr.board[cell] === 0) caroApplyMove(room, cr.turn, cell, t);
    return true;
  }
  if (t >= g.endsAt) {
    const empty = [];
    for (let i = 0; i < 225; i++) if (!cr.board[i]) empty.push(i);
    if (empty.length) caroApplyMove(room, cr.turn, pick(empty), t);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// O AN QUAN (Mandarin Square Capturing): a ring of 12 cells.
//   idx:        0      1   2   3   4   5      6
//             [Quan]  [B] [B] [B] [B] [B]   [Quan]
//                    [A] [A] [A] [A] [A]
//   screen:          11  10   9   8   7     (bottom row, left -> right)
// Ring order +1 runs clockwise on screen: 0 -> 1..5 along the top
// (left -> right) -> 6 -> 7..11 along the bottom (right -> left) -> 0.
// Player A (first seat) owns the bottom squares {7,8,9,10,11}; player
// B owns the top squares {1,2,3,4,5}; cells 0 and 6 are the quan
// cells. Small squares hold dan only; a quan cell holds its quan plus
// any dan sown into it. Captured value: dan = 1, quan = 10. This
// build deliberately omits the "quan non" house rule: a quan may be
// captured at any time, however young the game is.
// ---------------------------------------------------------------------------
function oaqIsQuan(i) { return i === 0 || i === 6; }
function oaqStartState(seats) {
  const cells = [];
  for (let i = 0; i < 12; i++) cells.push(oaqIsQuan(i) ? { dan: 0, quan: 1 } : { dan: 5, quan: 0 });
  const sides = {}; const piles = {}; const sideOf = {};
  sides[seats[0]] = [7, 8, 9, 10, 11]; sideOf[seats[0]] = 0;
  sides[seats[1]] = [1, 2, 3, 4, 5]; sideOf[seats[1]] = 1;
  piles[seats[0]] = { dan: 0, quan: 0 };
  piles[seats[1]] = { dan: 0, quan: 0 };
  return { cells, sides, sideOf, piles, turn: seats[0], actAt: 0, result: null, lastEvent: '', moves: 0 };
}
function oaqRun(cells, start, dir) {
  // One full turn of sowing on a cells array (mutated in place):
  // pick up every dan in `start`, drop one per cell along the ring
  // (quan cells included). After the last dropped dan, look at the
  // next cell: a quan cell ends the turn; a filled small square is
  // picked up and sown on (relay, same direction); an empty small
  // square triggers a capture of the cell after it when that cell
  // holds anything (dan or quan, quan cells included) — and the
  // empty-then-filled check then repeats from the captured cell
  // (chain captures). Returns { dan, quan } captured this turn.
  // The guard caps relay/capture iterations defensively so a
  // pathological board can never hang the room.
  let capDan = 0, capQuan = 0, guard = 0;
  let hand = cells[start].dan; cells[start].dan = 0;
  let pos = start;
  const step = (i) => (i + dir + 12) % 12;
  for (;;) {
    while (hand > 0) { pos = step(pos); cells[pos].dan += 1; hand--; }
    const nxt = step(pos);
    if (oaqIsQuan(nxt)) break;
    if (cells[nxt].dan > 0) { hand = cells[nxt].dan; cells[nxt].dan = 0; pos = nxt; }
    else {
      let after = step(nxt);
      for (;;) {
        if (cells[after].dan === 0 && cells[after].quan === 0) break;
        capDan += cells[after].dan; capQuan += cells[after].quan;
        cells[after].dan = 0; cells[after].quan = 0;
        const gap = step(after);
        if (oaqIsQuan(gap) || cells[gap].dan > 0) break;
        after = step(gap);
        if (++guard > 240) break;
      }
      break;
    }
    if (++guard > 240) break;
  }
  return { dan: capDan, quan: capQuan };
}
function oaqSideDan(oq, seat) { return (oq.sides[seat] || []).reduce((s, i) => s + oq.cells[i].dan, 0); }
function oaqLegalMoves(oq, seat) {
  const out = [];
  (oq.sides[seat] || []).forEach((cell) => {
    if (oq.cells[cell].dan > 0) { out.push({ cell, dir: 1 }); out.push({ cell, dir: -1 }); }
  });
  return out;
}
function oaqFinish(room, t, reason) {
  const g = room.game; const oq = g.oq;
  // Game end: each player also collects the dan still sitting in
  // their own five squares; a quan left on the board (and dan inside
  // a quan cell) scores for nobody.
  room.players.forEach((p) => {
    oq.piles[p.seat].dan += oaqSideDan(oq, p.seat);
    oq.sides[p.seat].forEach((i) => { oq.cells[i].dan = 0; });
  });
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  const totals = {};
  seats.forEach((s) => { totals[s] = oq.piles[s].dan + oq.piles[s].quan * 10; });
  const winner = totals[seats[0]] === totals[seats[1]] ? null : (totals[seats[0]] > totals[seats[1]] ? seats[0] : seats[1]);
  oq.result = { winner, reason, totals };
  oq.lastEvent = 'Kết thúc: ' + seats.map((s) => (playerAt(room, s) ? playerAt(room, s).name : '') + ' ' + totals[s] + ' điểm').join(' · ');
  room.players.forEach((pl) => {
    g.points[pl.seat] = winner == null ? 200 : pl.seat === winner ? 300 : 200;
  });
  g.phase = 'oaqEnd'; g.endsAt = t + OAQ_END_MS;
}
function oaqApplyMove(room, seat, cell, dir, t) {
  const g = room.game; const oq = g.oq;
  const cap = oaqRun(oq.cells, cell, dir);
  oq.piles[seat].dan += cap.dan; oq.piles[seat].quan += cap.quan;
  oq.moves += 1;
  const mover = playerAt(room, seat);
  let ev = (mover ? mover.name : '') + ' rải ô ' + cell + (dir > 0 ? ' theo vòng thuận' : ' theo vòng ngược');
  if (cap.quan) ev += ' — ĂN QUAN! +' + (cap.dan + cap.quan * 10) + ' điểm';
  else if (cap.dan) ev += ' — ăn ' + cap.dan + ' dân';
  oq.lastEvent = ev;
  // End (a): both quan have been captured.
  if (oq.cells[0].quan === 0 && oq.cells[6].quan === 0) { oaqFinish(room, t, 'hai quan đều đã bị ăn'); return; }
  // Defensive cap: no real game runs anywhere near this long, but a
  // room must never be able to stall forever.
  if (oq.moves >= 600) { oaqFinish(room, t, 'đạt giới hạn 600 nước đi'); return; }
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  oq.turn = seats[(seats.indexOf(seat) + 1) % seats.length];
  oq.actAt = t + OAQ_BOT_MS;
  g.endsAt = t + OAQ_TURN_MS;
  // Start of the next player's turn — re-seed: if all five of their
  // squares are empty they must first place 5 dan from their captured
  // pile, 1 per square; fewer than 5 dan in the pile ends the game.
  if (oaqSideDan(oq, oq.turn) === 0) {
    if (oq.piles[oq.turn].dan < 5) { oaqFinish(room, t, 'một bên không đủ 5 dân để rải lại'); return; }
    oq.piles[oq.turn].dan -= 5;
    oq.sides[oq.turn].forEach((i) => { oq.cells[i].dan += 1; });
    const np2 = playerAt(room, oq.turn);
    oq.lastEvent = ev + ' · ' + (np2 ? np2.name : '') + ' rải lại 5 dân';
  }
}
function oaqBotPick(room, seat) {
  const oq = room.game.oq;
  const moves = oaqLegalMoves(oq, seat);
  if (!moves.length) return null;
  let best = null, bestCap = -1, bestOwn = -1;
  moves.forEach((m) => {
    const cells = oq.cells.map((c) => ({ dan: c.dan, quan: c.quan }));
    const cap = oaqRun(cells, m.cell, m.dir);
    const capVal = cap.dan + cap.quan * 10;
    const own = oq.sides[seat].reduce((s, i) => s + cells[i].dan, 0);
    if (capVal > bestCap || (capVal === bestCap && (own > bestOwn || (own === bestOwn && Math.random() < 0.5)))) {
      best = m; bestCap = capVal; bestOwn = own;
    }
  });
  return best;
}
function stepOaq(room, t) {
  const g = room.game; const oq = g.oq;
  if (!oq) return false;
  if (g.phase === 'oaqEnd') { if (t >= g.endsAt) { endGame(room); return true; } return false; }
  if (g.phase !== 'oaq') return false;
  const cur = playerAt(room, oq.turn);
  if (cur && cur.type === 'bot' && t >= oq.actAt) {
    const m = oaqBotPick(room, oq.turn);
    if (m) oaqApplyMove(room, oq.turn, m.cell, m.dir, t);
    else oaqFinish(room, t, 'không còn nước đi');
    return true;
  }
  if (t >= g.endsAt) {
    const moves = oaqLegalMoves(oq, oq.turn);
    if (moves.length) { const m = pick(moves); oaqApplyMove(room, oq.turn, m.cell, m.dir, t); }
    else oaqFinish(room, t, 'không còn nước đi');
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// CO HUM (tiger game): an asymmetric folk game on a graph of 45 points.
//   ids 0..24  : the 5x5 grid intersections, id = row * 5 + col
//   ids 25..40 : the centre of each of the 16 small squares,
//                id = 25 + row * 4 + col (the square spans corners
//                (col,row)-(col+1,row+1))
//   ids 41..44 : the pen (chuong), a diamond hanging below grid point
//                22 (the bottom-centre intersection, the diamond's
//                top corner): 41 = diamond centre, 42 = left corner,
//                43 = right corner, 44 = bottom corner.
// Edges: grid lines between neighbouring intersections; both
// diagonals of every small square (its 4 corners to its centre);
// straight lines between centres of adjacent squares; the diamond's
// 4 sides plus both diagonals (every corner to the diamond centre).
// Coordinates: intersections (col, row), square centres
// (col + .5, row + .5), pen centre (2, 5), corners (1, 5), (3, 5),
// (2, 6). Point states: 0 empty, 1 linh, 2 hum. The FIRST seat plays
// the 16 LINH and moves first; the second seat plays the single HUM,
// which starts inside the pen (point 41). Linh step but never
// capture; the tiger captures by jumping one adjacent linh along a
// straight edge line onto the empty point just beyond (one jump per
// turn, no chains). Tiger wins by capturing 8 linh; linh win by
// leaving the tiger with no legal move; a linh side with no move
// loses; 300 plies without a result is a draw. Scoring mirrors chess.
// ---------------------------------------------------------------------------
const HUM_POS = [];
const HUM_ADJ = [];
const HUM_EDGES = [];
(function buildHumGraph() {
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) HUM_POS.push([c, r]);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) HUM_POS.push([c + 0.5, r + 0.5]);
  HUM_POS.push([2, 5], [1, 5], [3, 5], [2, 6]);
  for (let i = 0; i < 45; i++) HUM_ADJ.push([]);
  const link = (a, b) => { HUM_ADJ[a].push(b); HUM_ADJ[b].push(a); HUM_EDGES.push([a, b]); };
  const gid = (c, r) => r * 5 + c;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if (c < 4) link(gid(c, r), gid(c + 1, r));
    if (r < 4) link(gid(c, r), gid(c, r + 1));
  }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const ctr = 25 + r * 4 + c;
    link(ctr, gid(c, r)); link(ctr, gid(c + 1, r)); link(ctr, gid(c, r + 1)); link(ctr, gid(c + 1, r + 1));
    if (c < 3) link(ctr, ctr + 1);
    if (r < 3) link(ctr, ctr + 4);
  }
  link(22, 42); link(22, 43); link(42, 44); link(43, 44);
  link(22, 41); link(42, 41); link(43, 41); link(44, 41);
})();
function humStartPts() {
  const pts = new Array(45).fill(0);
  for (let i = 25; i < 41; i++) pts[i] = 1;
  pts[41] = 2;
  return pts;
}
function humLegalMoves(pts, side) {
  const moves = [];
  for (let i = 0; i < 45; i++) {
    const pc = pts[i];
    if (side === 'linh' ? pc !== 1 : pc !== 2) continue;
    for (const nb of HUM_ADJ[i]) {
      if (pts[nb] === 0) moves.push({ from: i, to: nb });
      if (side === 'hum' && pts[nb] === 1) {
        const dx = HUM_POS[nb][0] - HUM_POS[i][0], dy = HUM_POS[nb][1] - HUM_POS[i][1];
        for (const ln of HUM_ADJ[nb]) {
          if (pts[ln] === 0 && HUM_POS[ln][0] - HUM_POS[nb][0] === dx && HUM_POS[ln][1] - HUM_POS[nb][1] === dy) {
            moves.push({ from: i, to: ln, cap: nb });
          }
        }
      }
    }
  }
  return moves;
}
function humMobilityAfter(pts, m) {
  const pts2 = pts.slice();
  pts2[m.to] = pts2[m.from]; pts2[m.from] = 0;
  if (m.cap != null) pts2[m.cap] = 0;
  return humLegalMoves(pts2, 'hum').length;
}
function humBotPick(room, seat) {
  const hm = room.game.hm;
  const side = seat === hm.linhSeat ? 'linh' : 'hum';
  const moves = humLegalMoves(hm.pts, side);
  if (!moves.length) return null;
  const pl = playerAt(room, seat);
  if (pl && pl.difficulty === 'de' && Math.random() < 0.4) return pick(moves);
  if (side === 'hum') {
    // Capture when possible (landing with the most escape routes);
    // otherwise step to the point of maximum mobility.
    const caps = moves.filter((m) => m.cap != null);
    const pool = caps.length ? caps : moves;
    let best = pool[0], bestMob = -1;
    pool.forEach((m) => {
      const mob = humMobilityAfter(hm.pts, m);
      if (mob > bestMob || (mob === bestMob && Math.random() < 0.3)) { bestMob = mob; best = m; }
    });
    return best;
  }
  // Linh, 1-ply: never leave a linh jumpable when an alternative
  // exists, squeeze the tiger's mobility, and advance on the tiger.
  const humPt = hm.pts.indexOf(2);
  let best = null, bestScore = -Infinity;
  moves.forEach((m) => {
    const pts2 = hm.pts.slice();
    pts2[m.to] = pts2[m.from]; pts2[m.from] = 0;
    const humMoves = humLegalMoves(pts2, 'hum');
    const jumpable = humMoves.some((x) => x.cap != null) ? 1 : 0;
    const dist = Math.abs(HUM_POS[m.to][0] - HUM_POS[humPt][0]) + Math.abs(HUM_POS[m.to][1] - HUM_POS[humPt][1]);
    const score = -jumpable * 1000 - humMoves.length * 10 - dist + Math.random() * 2;
    if (score > bestScore) { bestScore = score; best = m; }
  });
  return best;
}
function humApplyMove(room, seat, m, t) {
  const g = room.game; const hm = g.hm;
  hm.pts[m.to] = hm.pts[m.from]; hm.pts[m.from] = 0;
  if (m.cap != null) { hm.pts[m.cap] = 0; hm.cap += 1; }
  hm.plies += 1;
  hm.lastMove = { from: m.from, to: m.to };
  const nextSeat = seat === hm.linhSeat ? hm.humSeat : hm.linhSeat;
  const nextSide = nextSeat === hm.linhSeat ? 'linh' : 'hum';
  let result = null;
  if (hm.cap >= 8) result = { winner: hm.humSeat, reason: 'hùm ăn đủ 8 lính' };
  else if (!humLegalMoves(hm.pts, nextSide).length) {
    result = nextSide === 'hum'
      ? { winner: hm.linhSeat, reason: 'hùm bị vây kín, không còn nước đi' }
      : { winner: hm.humSeat, reason: 'lính hết nước đi' };
  }
  else if (hm.plies >= 300) result = { winner: null, reason: 'đạt giới hạn 300 nước — hoà' };
  if (result) {
    hm.result = result;
    room.players.forEach((pl) => {
      g.points[pl.seat] = result.winner == null ? 200 : pl.seat === result.winner ? 300 : 200;
    });
    g.phase = 'humEnd'; g.endsAt = t + HUM_END_MS;
    return;
  }
  hm.turn = nextSeat;
  hm.actAt = t + HUM_BOT_MS;
  g.endsAt = t + HUM_TURN_MS;
}
function stepHum(room, t) {
  const g = room.game; const hm = g.hm;
  if (!hm) return false;
  if (g.phase === 'humEnd') { if (t >= g.endsAt) { endGame(room); return true; } return false; }
  if (g.phase !== 'hum') return false;
  const side = hm.turn === hm.linhSeat ? 'linh' : 'hum';
  const cur = playerAt(room, hm.turn);
  if (cur && cur.type === 'bot' && t >= hm.actAt) {
    const m = humBotPick(room, hm.turn);
    if (m) humApplyMove(room, hm.turn, m, t);
    return true;
  }
  if (t >= g.endsAt) {
    const moves = humLegalMoves(hm.pts, side);
    if (moves.length) humApplyMove(room, hm.turn, pick(moves), t);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// CO CHIEU TUONG: a symmetric folk game on 5x5 points (id = row*5+col,
// row 0 = the far back row). Edges: orthogonal neighbours plus BOTH
// diagonals of every unit cell. Each side has 1 TUONG (general) and
// 9 QUAN filling its back two rows; the general stands on the centre
// point of the back row; the middle row starts empty. Side 0 (first
// seat) holds the bottom rows 3-4 and moves first. Pieces step one
// edge to an empty point; QUAN never capture. Only the TUONG
// captures, by jumping over an adjacent OWN piece (the "dem") along
// a straight line onto an enemy QUAN immediately beyond it — the
// enemy TUONG can never be captured. A TUONG is in check ("bi
// chieu") when the enemy TUONG could capture it were it a quan:
// [enemy TUONG][enemy piece][your TUONG] on one straight line. A
// move that leaves your own TUONG in check is illegal. At the start
// of your turn, being in check with no legal move is checkmate
// (chieu bi) and having no legal move at all is stalemate — both
// lose. 200 plies without a capture is a draw (1000 plies total is
// the defensive room cap). Point states: 0 empty; side 0: 1 quan,
// 2 tuong; side 1: 3 quan, 4 tuong. Scoring mirrors chess.
// ---------------------------------------------------------------------------
const CTU_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function ctStartPts() {
  const pts = new Array(25).fill(0);
  for (let i = 0; i < 10; i++) pts[i] = 3;
  pts[2] = 4;
  for (let i = 15; i < 25; i++) pts[i] = 1;
  pts[22] = 2;
  return pts;
}
function ctSideOfPc(pc) { return pc === 0 ? -1 : pc <= 2 ? 0 : 1; }
function ctTuongPt(pts, side) { return pts.indexOf(side === 0 ? 2 : 4); }
function ctInCheck(pts, side) {
  const myT = ctTuongPt(pts, side);
  const enT = ctTuongPt(pts, 1 - side);
  if (myT < 0 || enT < 0) return false;
  const ec = enT % 5, er = (enT / 5) | 0;
  for (const [dc, dr] of CTU_DIRS) {
    const mc = ec + dc, mr = er + dr, lc = ec + 2 * dc, lr = er + 2 * dr;
    if (lc < 0 || lc > 4 || lr < 0 || lr > 4) continue;
    if (ctSideOfPc(pts[mr * 5 + mc]) !== 1 - side) continue; // the dem is the enemy's own piece
    if (lr * 5 + lc === myT) return true;
  }
  return false;
}
function ctPseudoMoves(pts, side) {
  const moves = [];
  const myTuong = side === 0 ? 2 : 4;
  const enemyQuan = side === 0 ? 3 : 1;
  for (let i = 0; i < 25; i++) {
    if (ctSideOfPc(pts[i]) !== side) continue;
    const c = i % 5, r = (i / 5) | 0;
    for (const [dc, dr] of CTU_DIRS) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nc > 4 || nr < 0 || nr > 4) continue;
      if (pts[nr * 5 + nc] === 0) moves.push({ from: i, to: nr * 5 + nc });
    }
    if (pts[i] === myTuong) {
      for (const [dc, dr] of CTU_DIRS) {
        const mc = c + dc, mr = r + dr, lc = c + 2 * dc, lr = r + 2 * dr;
        if (lc < 0 || lc > 4 || lr < 0 || lr > 4) continue;
        const mid = mr * 5 + mc, land = lr * 5 + lc;
        if (ctSideOfPc(pts[mid]) === side && pts[land] === enemyQuan) moves.push({ from: i, to: land, cap: land });
      }
    }
  }
  return moves;
}
function ctLegalMoves(pts, side) {
  // A move is legal only if it does not leave your own TUONG in check.
  return ctPseudoMoves(pts, side).filter((m) => {
    const pts2 = pts.slice();
    pts2[m.to] = pts2[m.from]; pts2[m.from] = 0;
    return !ctInCheck(pts2, side);
  });
}
function ctBotPick(room, seat) {
  const ct = room.game.ct;
  const side = ct.sideOf[seat];
  const moves = ctLegalMoves(ct.pts, side);
  if (!moves.length) return null;
  const pl = playerAt(room, seat);
  if (pl && pl.difficulty === 'de' && Math.random() < 0.4) return pick(moves);
  let best = null, bestScore = -Infinity;
  moves.forEach((m) => {
    const pts2 = ct.pts.slice();
    pts2[m.to] = pts2[m.from]; pts2[m.from] = 0;
    let score = Math.random() * 3;
    if (m.cap != null) score += 100;
    if (!ctLegalMoves(pts2, 1 - side).length) score += 10000; // checkmate / stalemate win
    else if (ctInCheck(pts2, 1 - side)) score += 30;          // gives check
    const myT = ctTuongPt(pts2, side);
    if (m.cap == null && pts2[m.to] !== (side === 0 ? 2 : 4)) {
      // form a dem: a quan landing right next to its own general
      const d = Math.max(Math.abs((m.to % 5) - (myT % 5)), Math.abs(((m.to / 5) | 0) - ((myT / 5) | 0)));
      if (d === 1) score += 10;
      score += side === 0 ? 4 - ((m.to / 5) | 0) : ((m.to / 5) | 0); // advance
    }
    if (score > bestScore) { bestScore = score; best = m; }
  });
  return best;
}
function ctApplyMove(room, seat, m, t) {
  const g = room.game; const ct = g.ct;
  const side = ct.sideOf[seat];
  ct.pts[m.to] = ct.pts[m.from]; ct.pts[m.from] = 0;
  ct.sinceCap = m.cap != null ? 0 : ct.sinceCap + 1;
  ct.plies += 1;
  ct.lastMove = { from: m.from, to: m.to };
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  const nextSeat = seats[(seats.indexOf(seat) + 1) % seats.length];
  const nextSide = ct.sideOf[nextSeat];
  let result = null;
  if (!ctLegalMoves(ct.pts, nextSide).length) {
    result = { winner: seat, reason: ctInCheck(ct.pts, nextSide) ? 'chiếu bí' : 'đối thủ hết nước đi' };
  }
  else if (ct.sinceCap >= 200) result = { winner: null, reason: '200 nước không ăn quân — hoà' };
  else if (ct.plies >= 1000) result = { winner: null, reason: 'đạt giới hạn 1000 nước — hoà' };
  if (result) {
    ct.result = result;
    room.players.forEach((pl) => {
      g.points[pl.seat] = result.winner == null ? 200 : pl.seat === result.winner ? 300 : 200;
    });
    g.phase = 'ctuEnd'; g.endsAt = t + CTU_END_MS;
    return;
  }
  ct.turn = nextSeat;
  ct.actAt = t + CTU_BOT_MS;
  g.endsAt = t + CTU_TURN_MS;
}
function stepCtu(room, t) {
  const g = room.game; const ct = g.ct;
  if (!ct) return false;
  if (g.phase === 'ctuEnd') { if (t >= g.endsAt) { endGame(room); return true; } return false; }
  if (g.phase !== 'ctu') return false;
  const cur = playerAt(room, ct.turn);
  if (cur && cur.type === 'bot' && t >= ct.actAt) {
    const m = ctBotPick(room, ct.turn);
    if (m) ctApplyMove(room, ct.turn, m, t);
    return true;
  }
  if (t >= g.endsAt) {
    const moves = ctLegalMoves(ct.pts, ct.sideOf[ct.turn]);
    if (moves.length) ctApplyMove(room, ct.turn, pick(moves), t);
    return true;
  }
  return false;
}

function stepNgua(room, t) {
  const g = room.game; const ng = g.ng;
  if (g.phase === 'ngWin') {
    if (t >= g.endsAt) { endGame(room); return true; }
    return false;
  }
  if (g.phase === 'roll') {
    const cur = playerAt(room, ng.turn);
    if (cur && cur.type === 'bot' && t >= ng.actAt) { nguaRoll(room, t); return true; }
    if (t >= g.endsAt) { nguaRoll(room, t); return true; } // idle human: the server rolls for them
    return false;
  }
  if (g.phase === 'pick') {
    if (!ng.legal.length) {
      if (t >= ng.autoAt) { nguaEndTurn(room, t); return true; }
      return false;
    }
    const cur = playerAt(room, ng.turn);
    if (cur && cur.type === 'bot' && t >= ng.autoAt) {
      const h = nguaBotPick(room, ng.turn);
      if (h != null) nguaMove(room, ng.turn, h, t);
      return true;
    }
    if (t >= g.endsAt) { nguaMove(room, ng.turn, pick(ng.legal), t); return true; } // timeout: a random legal move
    return false;
  }
  return false;
}
function finishNgua(room, winnerSeat, t) {
  const g = room.game; const ng = g.ng;
  ng.winner = winnerSeat;
  const ranking = room.players.slice().sort((a, b) => {
    if (a.seat === winnerSeat) return -1;
    if (b.seat === winnerSeat) return 1;
    return (nguaProgress(room, b.seat) - nguaProgress(room, a.seat)) || (a.seat - b.seat);
  });
  const entries = ranking.map((p, i) => ({ seat: p.seat, points: placementAt(i), progress: nguaProgress(room, p.seat) }));
  entries.forEach((e) => { g.points[e.seat] = e.points; });
  g.lastRound = { round: 1, entries };
  finishTimedRound(room, 'ngWin', t + NGUA_WIN_MS);
}

// --- Game: Tiến Lên Miền Nam (Vietnamese Thirteen) --------------------------
// Cards are ids 0..51: rankValue r = id % 13 maps to the ranks
// 3,4,5,6,7,8,9,10,J,Q,K,A,2 (2 is highest, r = 12); suit
// s = floor(id / 13) runs ♠ ♣ ♦ ♥ (♥ highest). Strength compares rank
// first, then suit, so r * 4 + s orders any two cards with one number.
const TL_RANKS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
const TL_SUITS = ['♠', '♣', '♦', '♥'];
function tlRank(id) { return id % 13; }
function tlSuit(id) { return Math.floor(id / 13); }
function tlStrength(id) { return tlRank(id) * 4 + tlSuit(id); }
function tlLabel(id) { return TL_RANKS[tlRank(id)] + TL_SUITS[tlSuit(id)]; }
function tlSort(ids) { return ids.slice().sort((a, b) => tlStrength(a) - tlStrength(b)); }
function tlComboOf(cards) {
  if (!Array.isArray(cards) || cards.length === 0) return null;
  const seen = new Set();
  for (const c of cards) {
    if (!Number.isInteger(c) || c < 0 || c > 51 || seen.has(c)) return null;
    seen.add(c);
  }
  const cs = tlSort(cards);
  const n = cs.length;
  const counts = {};
  cs.forEach((c) => { const r = tlRank(c); counts[r] = (counts[r] || 0) + 1; });
  const distinct = Object.keys(counts).map(Number).sort((a, b) => a - b);
  const top = cs[n - 1];
  // (cards ride along so the exported TL.beats can recompute a table
  // combo's tier from them; g.tl.table stores only the contracted
  // fields and carries the same cards.)
  if (distinct.length === 1) {
    if (n === 1) return { kind: 'single', len: 1, top, tier: 0, cards: cs };
    if (n === 2) return { kind: 'pair', len: 2, top, tier: 0, cards: cs };
    if (n === 3) return { kind: 'triple', len: 3, top, tier: 0, cards: cs };
    if (n === 4) return { kind: 'quad', len: 4, top, tier: 2, cards: cs };
    return null;
  }
  const consecutive = distinct[distinct.length - 1] - distinct[0] === distinct.length - 1;
  if (!consecutive || distinct[distinct.length - 1] > 11) return null;
  if (n >= 3 && distinct.length === n) return { kind: 'seq', len: n, top, tier: 0, cards: cs };
  if (n % 2 === 0 && n >= 6 && distinct.every((r) => counts[r] === 2)) {
    const pairs = n / 2;
    return { kind: 'dseq', len: n, top, tier: pairs === 3 ? 1 : 3, cards: cs };
  }
  return null;
}
// Can `play` (a comboOf result) be laid over `table` (the stored
// {seat, cards, kind, len, top} or null)? Ordinary plays must match
// kind AND card count with a strictly higher top card. Bombs (quad,
// double sequences) additionally chop 2s and lower bombs: tiers run
// dseq-3 = 1, quad = 2, dseq-4+ = 3; a single 2 falls to any bomb, a
// pair of 2s only to tier >= 2; a bomb never chops anything else.
function tlBeats(play, table) {
  if (!play) return false;
  if (!table) return true;
  const tc = tlComboOf(table.cards);
  if (!tc) return false;
  const pBomb = play.tier > 0, tBomb = tc.tier > 0;
  if (pBomb && tBomb) {
    if (play.tier !== tc.tier) return play.tier > tc.tier;
    if (play.kind !== tc.kind) return false;
    if (play.kind === 'dseq' && play.len !== tc.len) return play.len > tc.len;
    return tlStrength(play.top) > tlStrength(tc.top);
  }
  if (pBomb) {
    if (tc.kind === 'single' && tlRank(tc.top) === 12) return true;
    if (tc.kind === 'pair' && tlRank(tc.top) === 12) return play.tier >= 2;
    return false;
  }
  if (tBomb) return false;
  if (play.kind !== tc.kind || play.len !== tc.len) return false;
  return tlStrength(play.top) > tlStrength(tc.top);
}
// Tới trắng — an unbeatable dealt hand. Returns the kind key or null.
function tlInstantWin(hand) {
  const counts = {};
  hand.forEach((c) => { const r = tlRank(c); counts[r] = (counts[r] || 0) + 1; });
  let dragon = true;
  for (let r = 0; r <= 11; r++) if (!counts[r]) { dragon = false; break; }
  if (dragon) return 'dragon';
  let pairs = 0;
  for (let r = 0; r <= 12; r++) if ((counts[r] || 0) >= 2) pairs += 1;
  if (pairs >= 6) return 'sixpairs';
  if (counts[0] === 4) return 'quad3';
  for (let r = 0; r + 3 <= 11; r++) {
    if ((counts[r] || 0) >= 2 && (counts[r + 1] || 0) >= 2 && (counts[r + 2] || 0) >= 2 && (counts[r + 3] || 0) >= 2) return 'dseq4';
  }
  return null;
}
export const TL = { comboOf: tlComboOf, beats: tlBeats, instantWin: tlInstantWin };
function tlComboName(combo) {
  if (!combo) return '';
  if (combo.kind === 'single') return 'lá ' + tlLabel(combo.top);
  if (combo.kind === 'pair') return 'Đôi ' + TL_RANKS[tlRank(combo.top)];
  if (combo.kind === 'triple') return 'Ba ' + TL_RANKS[tlRank(combo.top)];
  if (combo.kind === 'quad') return 'Tứ quý ' + TL_RANKS[tlRank(combo.top)];
  if (combo.kind === 'seq') return 'Sảnh ' + combo.len + ' lá';
  if (combo.kind === 'dseq') return (combo.len / 2) + ' đôi thông';
  return '';
}
function tlLog(room, text) {
  const tl = room.game.tl;
  tl.log.push(text);
  if (tl.log.length > 8) tl.log = tl.log.slice(-8);
}
function tlSeats(room) { return room.players.map((p) => p.seat).sort((a, b) => a - b); }
function tlActive(room, seat) { return room.game.tl.finished.indexOf(seat) < 0; }
function tlNextActive(room, fromSeat) {
  const seats = tlSeats(room);
  const i = seats.indexOf(fromSeat);
  for (let k = 1; k <= seats.length; k++) {
    const s = seats[(i + k) % seats.length];
    if (tlActive(room, s)) return s;
  }
  return fromSeat;
}
function tlArmTurn(room, t) {
  const g = room.game; const tl = g.tl;
  tl.turnEndsAt = t + TL_TURN_MS; tl.actAt = t + TL_BOT_MS; g.endsAt = tl.turnEndsAt;
}
// After any play or pass: close the trick when every other active
// player has passed (the last play maker leads again — or the next
// active player after them, if that play finished them); otherwise
// hand the turn to the next active player who has not passed.
function tlCloseOrAdvance(room, t) {
  const tl = room.game.tl;
  const holder = tl.table ? tl.table.seat : tl.leader;
  const others = tlSeats(room).filter((s) => s !== holder && tlActive(room, s));
  if (tl.table && others.every((s) => tl.passed[s])) {
    tl.table = null; tl.passed = {};
    tl.turn = tlActive(room, holder) ? holder : tlNextActive(room, holder);
    tl.leader = tl.turn;
  } else {
    const seats = tlSeats(room);
    const i = seats.indexOf(tl.turn);
    let nxt = null;
    for (let k = 1; k <= seats.length; k++) {
      const s = seats[(i + k) % seats.length];
      if (s !== holder && tlActive(room, s) && !tl.passed[s]) { nxt = s; break; }
    }
    tl.turn = nxt != null ? nxt : holder;
  }
  tlArmTurn(room, t);
}
function tlPlayCards(room, seat, cards, t) {
  const g = room.game; const tl = g.tl;
  const combo = tlComboOf(cards);
  tl.hands[seat] = tl.hands[seat].filter((c) => cards.indexOf(c) < 0);
  tl.table = { seat, cards: tlSort(cards), kind: combo.kind, len: combo.len, top: combo.top };
  tl.leader = seat;
  tl.firstPlay = false;
  tlLog(room, playerAt(room, seat).name + ' đánh ' + tlComboName(combo));
  if (tl.hands[seat].length === 0 && tl.finished.indexOf(seat) < 0) {
    tl.finished.push(seat);
    tlLog(room, playerAt(room, seat).name + ' HẾT BÀI — về hạng ' + tl.finished.length + '!');
    if (tl.finished.length === 1) tlSnapshotThoi(room);
  }
  const activeLeft = tlSeats(room).filter((s) => tlActive(room, s));
  if (activeLeft.length === 1) {
    tl.finished.push(activeLeft[0]);
    finishTienLen(room, t);
    return;
  }
  tlCloseOrAdvance(room, t);
}
function tlPassTurn(room, seat, t) {
  const tl = room.game.tl;
  tl.passed[seat] = true;
  tlLog(room, playerAt(room, seat).name + ' bỏ lượt');
  tlCloseOrAdvance(room, t);
}
function tlThoiPenalty(hand) {
  // THOI (real Tien Len): unplayed treasure burns. Red heo (2 of
  // diamonds/hearts) 30, black heo 15, each unplayed bomb 40 — a quad,
  // or a double sequence (3+ consecutive pair-ranks).
  let pen = 0; const counts = {};
  (hand || []).forEach((c) => {
    const r = tlRank(c); counts[r] = (counts[r] || 0) + 1;
    if (r === 12) pen += tlSuit(c) >= 2 ? 30 : 15;
  });
  for (let r = 0; r <= 12; r++) if (counts[r] === 4) pen += 40;
  let run = 0, dseq = false;
  for (let r = 0; r <= 11; r++) { run = (counts[r] || 0) >= 2 ? run + 1 : 0; if (run >= 3) dseq = true; }
  if (dseq) pen += 40;
  return pen;
}
function tlSnapshotThoi(room) {
  // Settled the moment the FIRST player goes out (real rules settle
  // then): everyone still holding a heo or a bomb at that instant owes
  // the winner — playing it out later does not cancel the debt.
  const g = room.game; const tl = g.tl;
  if (!tl || tl.thoiDone) return;
  tl.thoiDone = true; tl.thoi = tl.thoi || {};
  const winner = tl.finished[0];
  tlSeats(room).forEach((s) => {
    if (s === winner) return;
    const pen = tlThoiPenalty(tl.hands[s]);
    if (pen > 0) {
      tl.thoi[s] = pen;
      tlLog(room, playerAt(room, s).name + ' THỐI! Cầm heo/bom khi ' + playerAt(room, winner).name + ' về nhất — mất ' + pen + ' điểm vào tay người thắng.');
    }
  });
}
function finishTienLen(room, t) {
  const g = room.game; const tl = g.tl;
  tl.winner = tl.finished[0];
  let pool = 0;
  const entries = tl.finished.map((s, i) => {
    let pts = placementAt(i);
    if (s !== tl.winner && tl.thoi && tl.thoi[s]) {
      const cut = Math.min(pts, tl.thoi[s]);
      pts -= cut; pool += cut;
    }
    return { seat: s, points: pts };
  });
  entries.forEach((e) => { if (e.seat === tl.winner) e.points += pool; });
  entries.forEach((e) => { g.points[e.seat] = e.points; });
  g.lastRound = { round: 1, entries };
  finishTimedRound(room, 'tlWin', t + TL_WIN_MS);
}
function tlTimeout(room, t) {
  const tl = room.game.tl;
  const seat = tl.turn;
  if (!tl.table) {
    // Must lead: the server plays the lowest single. For the 3♠
    // holder that lowest card IS card 0 (hands sort by rank, suit),
    // so the first-play rule satisfies itself.
    const lead = tl.firstPlay && tl.hands[seat].indexOf(0) >= 0 ? [0] : [tl.hands[seat][0]];
    tlPlayCards(room, seat, lead, t);
  } else {
    tlPassTurn(room, seat, t);
  }
}
function stepTienLen(room, t) {
  const g = room.game; const tl = g.tl;
  if (g.phase === 'tlWin') {
    if (t >= g.endsAt) { endGame(room); return true; }
    return false;
  }
  if (g.phase !== 'cards' || !tl) return false;
  const cur = playerAt(room, tl.turn);
  if (cur && cur.type === 'bot' && t >= tl.actAt) { tlBotTurn(room, t); return true; }
  if (t >= tl.turnEndsAt) { tlTimeout(room, t); return true; }
  return false;
}
// --- Tiến Lên bots -----------------------------------------------------------
// Candidates are enumerated from the hand: every suit subset of each
// rank group (single/pair/triple/quad in every suit flavour), plus two
// suit variants — cheapest and strongest-top — of every sequence and
// double-sequence window. Beats() then filters what may be played.
function tlRankGroups(hand) {
  const byRank = {};
  hand.forEach((c) => { const r = tlRank(c); (byRank[r] = byRank[r] || []).push(c); });
  Object.keys(byRank).forEach((r) => byRank[r].sort((a, b) => tlSuit(a) - tlSuit(b)));
  return byRank;
}
function tlSubsets(arr) {
  const out = [];
  for (let mask = 1; mask < (1 << arr.length); mask++) {
    const sub = [];
    for (let i = 0; i < arr.length; i++) if (mask & (1 << i)) sub.push(arr[i]);
    out.push(sub);
  }
  return out;
}
function tlCombosOf(hand) {
  const byRank = tlRankGroups(hand);
  const ranks = Object.keys(byRank).map(Number).sort((a, b) => a - b);
  const out = [];
  const seen = new Set();
  function push(cards) {
    const sorted = tlSort(cards);
    const key = sorted.join(',');
    if (seen.has(key)) return;
    const combo = tlComboOf(sorted);
    if (!combo) return;
    seen.add(key);
    out.push({ cards: sorted, combo });
  }
  ranks.forEach((r) => { tlSubsets(byRank[r]).forEach(push); });
  for (let a = 0; a <= 11; a++) {
    for (let b = a + 2; b <= 11; b++) {
      const win = [];
      for (let r = a; r <= b; r++) win.push(r);
      if (win.every((r) => byRank[r])) {
        push(win.map((r) => byRank[r][0]));
        push(win.map((r) => (r === b ? byRank[r][byRank[r].length - 1] : byRank[r][0])));
      }
      if (win.every((r) => (byRank[r] || []).length >= 2)) {
        const cheap = []; win.forEach((r) => { cheap.push(byRank[r][0], byRank[r][1]); });
        push(cheap);
        const strong = [];
        win.forEach((r) => {
          if (r === b) { const gr = byRank[r]; strong.push(gr[gr.length - 2], gr[gr.length - 1]); }
          else strong.push(byRank[r][0], byRank[r][1]);
        });
        push(strong);
      }
    }
  }
  return out;
}
// A candidate "breaks a bomb" when it spends some — but not all — of
// a held quad's cards, or pair-cards of a held double-sequence run,
// without being that bomb itself. Vừa/Khó sort such candidates last:
// a human guards their hàng the same way.
function tlBreaksBomb(hand, candCards) {
  const byRank = tlRankGroups(hand);
  const cand = new Set(candCards);
  const ranks = Object.keys(byRank).map(Number);
  for (const r of ranks) {
    if (byRank[r].length === 4) {
      const used = byRank[r].filter((c) => cand.has(c)).length;
      if (used > 0 && used < 4) return true;
    }
  }
  const pairRanks = ranks.filter((r) => byRank[r].length >= 2 && r <= 11).sort((a, b) => a - b);
  let run = [];
  const runs = [];
  pairRanks.forEach((r) => {
    if (run.length && r === run[run.length - 1] + 1) run.push(r);
    else { if (run.length >= 3) runs.push(run); run = [r]; }
  });
  if (run.length >= 3) runs.push(run);
  for (const rn of runs) {
    const bombCards = [];
    rn.forEach((r) => { bombCards.push(byRank[r][0], byRank[r][1]); });
    const used = bombCards.filter((c) => cand.has(c)).length;
    if (used > 0 && used < bombCards.length) return true;
  }
  return false;
}
function tlBotFollow(room, seat, diff) {
  const tl = room.game.tl;
  const hand = tl.hands[seat];
  const beaters = tlCombosOf(hand).filter((c) => tlBeats(c.combo, tl.table));
  if (!beaters.length) return null;
  const nonBombs = beaters.filter((c) => c.combo.tier === 0);
  if (diff === 'de') {
    if (Math.random() < 0.25) return null;
    return pick(nonBombs.length ? nonBombs : beaters);
  }
  const key = (c) => (tlBreaksBomb(hand, c.cards) ? 1000000 : 0) + tlStrength(c.combo.top);
  if (diff === 'vua') return beaters.slice().sort((a, b) => key(a) - key(b))[0];
  // kho: cheapest ordinary beater first; bombs are a last resort with
  // discipline (see TIEN_LEN_NOTES.md).
  if (nonBombs.length) return nonBombs.slice().sort((a, b) => key(a) - key(b))[0];
  const tableCount = tl.hands[tl.table.seat].length;
  const isTwo = tlRank(tl.table.top) === 12 && (tl.table.kind === 'single' || tl.table.kind === 'pair');
  if (isTwo) {
    if (hand.length <= 6 || tableCount <= 2) {
      return beaters.slice().sort((a, b) => (a.combo.tier - b.combo.tier) || (tlStrength(a.combo.top) - tlStrength(b.combo.top)))[0];
    }
    return null;
  }
  if (hand.length <= 4 || tableCount <= 2) return beaters.slice().sort((a, b) => key(a) - key(b))[0];
  return null;
}
function tlBotLead(room, seat, diff) {
  const tl = room.game.tl;
  const hand = tl.hands[seat];
  let all = tlCombosOf(hand);
  if (tl.firstPlay) all = all.filter((c) => c.cards.indexOf(0) >= 0);
  if (!all.length) return null;
  if (diff === 'de') return pick(all);
  const twoLead = (c) => (tlRank(c.combo.top) === 12 && (c.combo.kind === 'single' || c.combo.kind === 'pair')) ? 1 : 0;
  return all.slice().sort((a, b) =>
    (twoLead(a) - twoLead(b)) || (b.cards.length - a.cards.length) || (tlStrength(a.combo.top) - tlStrength(b.combo.top)))[0];
}
function tlBotTurn(room, t) {
  const tl = room.game.tl;
  const seat = tl.turn;
  const p = playerAt(room, seat);
  if (!p || p.type !== 'bot') return;
  const chosen = tl.table ? tlBotFollow(room, seat, p.difficulty) : tlBotLead(room, seat, p.difficulty);
  if (chosen) tlPlayCards(room, seat, chosen.cards, t);
  else tlPassTurn(room, seat, t);
}

// --- Game 20: Thủ Thành (COOP tick arena defence) --------------------------
// Slimes spawn at the rim and march straight at the crystal; players
// shoot them with the shared shell sim. Surviving DEF_MS pays the tier
// of the crystal's remaining HP; losing the crystal ends the game at
// once with the participation tier. Team score = slimes destroyed.
function stepDefend(room, t) {
  const g = room.game;
  if (g.phase !== 'defend') return false;
  if (t >= g.endsAt) { finishCoop(room, g.kills, coopTier(g.crystal.hp, DEF_TIERS), 'slime bị hạ'); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'defend') {
      simulateDefendTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
// --- Thủ Thành (Round 41): Bloons-style waves + build economy ------
// Six 15s waves with COMPOSITIONS, not just a spawn ramp: fast (W2),
// armoured (W3), splitters (W4), ghosts that can only be hit while
// flickered visible (W5), and a BOSS at W6 that splits into mediums
// and shatters the crystal outright if it leaks. Kills earn xu into a
// SHARED pool; any human standing on a build pad presses X to build
// or upgrade that pad's turret (gun / cannon / ice) mid-wave — the
// Bloons spend decision compressed into real time (no build pause,
// the match stays 90s).
const DEF_WAVE_TICKS = 900; // Round 98: 240 ticks x3.75 (same 15s per wave)
const DEF_WAVE_NAMES = ['Slime thường', 'Slime nhanh', 'Slime giáp', 'Slime tách đôi', 'Slime ma', 'BOSS — Slime Khổng Lồ'];
const DEF_SLIME_TYPES = {
  basic: { hp: 1, r: 0.7, speed: 0.0186667, xu: 1, leak: 1 }, // Round 98: slime speeds are per-tick velocities x(16/60) (basic 0.07 -> same 1.12 u/s)
  fast: { hp: 1, r: 0.5, speed: 0.0306667, xu: 1, leak: 1 },
  armor: { hp: 3, r: 0.85, speed: 0.0146667, xu: 2, leak: 2 },
  split: { hp: 2, r: 1.0, speed: 0.0133333, xu: 2, leak: 2 },
  small: { hp: 1, r: 0.45, speed: 0.0266667, xu: 1, leak: 1 },
  med: { hp: 2, r: 0.85, speed: 0.016, xu: 2, leak: 1 },
  ghost: { hp: 2, r: 0.7, speed: 0.02, xu: 2, leak: 1 },
  boss: { hp: 14, r: 1.6, speed: 0.008, xu: 10, leak: 99 },
};
const DEF_WAVE_MIX = [
  [['basic', 100]],
  [['basic', 70], ['fast', 30]],
  [['basic', 55], ['fast', 25], ['armor', 20]],
  [['basic', 45], ['fast', 25], ['armor', 15], ['split', 15]],
  [['basic', 35], ['fast', 25], ['armor', 15], ['split', 10], ['ghost', 15]],
  [['basic', 30], ['fast', 25], ['armor', 15], ['split', 10], ['ghost', 20]],
];
// Round 47: variant 3 'Slime tách đôi' ignores the wave table — every
// wave rolls on this split-heavy mix, so the field floods with smalls.
const DEF_MIX_SPLIT = [['basic', 40], ['fast', 20], ['split', 40]];
// Round 49: variant 4 'Bầy đàn' — a fast-heavy swarm mix on every wave.
const DEF_MIX_SWARM = [['basic', 25], ['fast', 35], ['armor', 10], ['split', 15], ['ghost', 15]];
const DEF_PADS = [
  { x: -2.3, y: -2.3, type: 'gun' }, { x: 2.3, y: -2.3, type: 'cannon' },
  { x: -2.3, y: 2.3, type: 'ice' }, { x: 2.3, y: 2.3, type: 'gun' },
];
const DEF_BUILD_COST = 30, DEF_UPGRADE_COST = 50;
function defGhostVis(sl, tick) { return ((tick + sl.id * 19) % 113) < 68; } // Round 98: flicker 30/18 ticks + id*5 phase -> 113/68 + id*19 (same 1.875s period, 1.125s visible)
function defWaveOf(g) { return Math.min(5, Math.floor(g.tickCount / DEF_WAVE_TICKS)); }
function defSpawnSlime(room, type, x, y) {
  const g = room.game;
  const T = DEF_SLIME_TYPES[type];
  g.slimeSeq += 1;
  const sl = {
    id: g.slimeSeq, type, x, y,
    hp: T.hp + (g.defVar === 2 && (type === 'armor' || type === 'boss') ? 1 : 0),
    r: T.r, speed: T.speed, xu: T.xu, leak: T.leak, big: type === 'split' || type === 'boss',
  };
  sl.maxHp = sl.hp;
  g.slimes.push(sl);
  return sl;
}
function defPickType(g) {
  const mix = g.defVar === 3 ? DEF_MIX_SPLIT : (g.defVar === 4 ? DEF_MIX_SWARM : DEF_WAVE_MIX[defWaveOf(g)]);
  let roll = Math.random() * 100, acc = 0;
  for (const [type, w] of mix) { acc += w; if (roll < acc) return type; }
  return 'basic';
}
function simulateDefendTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const moves = collectMoves(room, botBrainDefend);
  room.players.forEach((p) => {
    const mv = moves[p.seat]; const pad = g.pad[p.seat];
    if (mv && pad && pad.y && (mv.x || mv.y)) { mv.aimx = mv.x; mv.aimy = mv.y; mv.x = 0; mv.y = 0; if (g.aimMouse) delete g.aimMouse[p.seat]; }
  });
  moveBlobsWalled(room, moves, null, 0);
  separateBlobs(room);
  processGuns(room, moves);
  stepShells(room, { hitSlimes: true });
  // Splitters burst where they died (never when they leaked).
  if (g.slimes.some((sl) => sl.dead)) {
    const born = [];
    g.slimes.forEach((sl) => {
      if (!sl.dead || sl.leaked) return;
      if (sl.type === 'split') [[0.7, 0], [-0.7, 0], [0, 0.7]].forEach((o) => born.push(['small', sl.x + o[0], sl.y + o[1]]));
      if (sl.type === 'boss') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((o) => born.push(['med', sl.x + o[0], sl.y + o[1]]));
    });
    g.slimes = g.slimes.filter((sl) => !sl.dead);
    born.forEach((b) => defSpawnSlime(room, b[0], b[1], b[2]));
  }
  // Wave tracking + the W6 boss entrance.
  g.wave = defWaveOf(g);
  if (g.wave >= 5 && !g.bossSpawned) {
    g.bossSpawned = true;
    const ang = rand(0, Math.PI * 2);
    defSpawnSlime(room, 'boss', Math.round(Math.cos(ang) * 14.1 * 100) / 100, Math.round(Math.sin(ang) * 7.95 * 100) / 100);
  }
  g.spawnIn -= 1;
  if (g.spawnIn <= 0) {
    const ang = rand(0, Math.PI * 2);
    defSpawnSlime(room, defPickType(g), Math.round(Math.cos(ang) * 10.6 * (4 / 3) * 100) / 100, Math.round(Math.sin(ang) * 10.6 * (3 / 4) * 100) / 100);
    const spBase = Math.max(60, Math.round(150 - 98 * (g.tickCount / (DEF_MS / TICK_MS)))); // Round 98: was max(16, 40 -> 14 ticks); same 2.5s -> 0.87s ramp // Round 43: denser waves (was 48->20)
    g.spawnIn = (g.defVar === 1 || g.defVar === 4) ? Math.max(45, Math.round(spBase * 0.78)) : spBase; // Round 98: variant floor 12 ticks x3.75
  }
  // Build / upgrade: a human on a pad presses X (edge). Bots never
  // spend — the pool is the humans' decision.
  room.players.forEach((p) => {
    if (p.type !== 'human') return;
    const b = g.blobs[p.seat];
    const xNow = !!((g.pad[p.seat] || {}).x);
    const edge = xNow && !(g.buyPrevX || {})[p.seat];
    if (!g.buyPrevX) g.buyPrevX = {};
    g.buyPrevX[p.seat] = xNow;
    if (!edge || !b || !b.alive) return;
    const pad = (g.pads || []).find((pd) => Math.hypot(pd.x - b.x, pd.y - b.y) <= 0.95); // Round 88B: was 1.4 — the pad is drawn 1.0u wide (half 0.5) + body 0.42; building from 0.5u off the pad looked wrong
    if (!pad) return;
    if (pad.level === 0 && g.xu >= DEF_BUILD_COST) { pad.level = 1; g.xu -= DEF_BUILD_COST; g.lastBuyAt = g.tickCount; }
    else if (pad.level === 1 && g.xu >= DEF_UPGRADE_COST) { pad.level = 2; g.xu -= DEF_UPGRADE_COST; g.lastBuyAt = g.tickCount; }
  });
  // Turrets: ice slows by aura; gun/cannon fire real shells.
  (g.pads || []).forEach((pd) => {
    if (!pd.level) return;
    if (pd.type === 'ice') {
      const rad = pd.level === 2 ? 3.8 : 3.2, mul = pd.level === 2 ? 0.45 : 0.6;
      g.slimes.forEach((sl) => {
        if (Math.hypot(sl.x - pd.x, sl.y - pd.y) <= rad) { sl.slowUntil = g.tickCount + 23; sl.slowMul = mul; } // Round 98: slow freshness 6 ticks x3.75 (refreshed per tick in aura)
      });
      return;
    }
    pd.cd = (pd.cd || 0) - 1;
    if (pd.cd > 0) return;
    let tgt = null, td = 1e9;
    g.slimes.forEach((sl) => {
      if (sl.type === 'ghost' && !defGhostVis(sl, g.tickCount)) return;
      const d = Math.hypot(sl.x - pd.x, sl.y - pd.y);
      if (d < td) { td = d; tgt = sl; }
    });
    const range = pd.type === 'cannon' ? 7 : 7.5;
    if (!tgt || td > range) return;
    const spd = pd.type === 'cannon' ? 0.2933333 : 0.4266667; // Round 98: turret shell speeds 1.1/1.6 per tick x(16/60)
    const lead = td / spd;
    const tx = tgt.x + (tgt.vx || 0) * lead - pd.x, ty = tgt.y + (tgt.vy || 0) * lead - pd.y;
    const tl = Math.hypot(tx, ty) || 1;
    g.shells.push({
      x: pd.x, y: pd.y, vx: (tx / tl) * spd, vy: (ty / tl) * spd, owner: 0, age: 0, bounces: 0,
      dmg: pd.type === 'cannon' ? (pd.level === 2 ? 3 : 2) : 1,
      splash: pd.type === 'cannon' ? (pd.level === 2 ? 2.1 : 1.7) : 0,
    });
    pd.cd = pd.type === 'cannon' ? 98 : (pd.level === 2 ? 23 : 38); // Round 98: 26/6/10 ticks x3.75 (1625/375/625ms -> 1633/383/633)
  });
  let crystalDown = false;
  g.slimes.forEach((sl) => {
    const d = Math.hypot(sl.x, sl.y) || 1;
    const spd = sl.speed * (g.tickCount < (sl.slowUntil || 0) ? (sl.slowMul || 1) : 1);
    sl.vx = -(sl.x / d) * spd; sl.vy = -(sl.y / d) * spd;
    sl.x += sl.vx; sl.y += sl.vy;
    // Round 88B: the crystal is drawn as a RECT ~1.97 x 1.42u, but
    // the leak test was a 1.35 radial around its centre — slimes
    // vanished into the crystal up to 0.38u before touching it on
    // x-approaches. Leak now when the slime's circle reaches the
    // crystal rect (half extents 0.99 x 0.71, as drawn).
    const cdx = Math.max(Math.abs(sl.x) - 0.99, 0), cdy = Math.max(Math.abs(sl.y) - 0.71, 0);
    if (Math.hypot(cdx, cdy) <= sl.r + 0.05) {
      sl.dead = true; sl.leaked = true;
      g.crystal.hp -= sl.leak;
      if (g.crystal.hp <= 0) crystalDown = true;
    }
  });
  if (g.slimes.some((sl) => sl.dead)) g.slimes = g.slimes.filter((sl) => !sl.dead);
  snapshotPad(room);
  if (crystalDown) finishCoop(room, g.kills, 'none', 'slime bị hạ');
}
function botBrainDefend(room, p) {
  const g = room.game;
  const cached = cachedIntent(room, p);
  if (cached) return cached;
  const me = g.blobs[p.seat];
  let sl = null, sd = 1e9;
  (g.slimes || []).forEach((s) => {
    const d = Math.hypot(s.x - me.x, s.y - me.y);
    if (d < sd) { sd = d; sl = s; }
  });
  let tx = 0, ty = 0, burst = false;
  if (sl) {
    tx = sl.x - me.x; ty = sl.y - me.y;
    const f = g.facing[p.seat] || { x: 1, y: 0 };
    const dd = Math.hypot(tx, ty) || 1;
    if ((tx / dd) * f.x + (ty / dd) * f.y > 0.92 && sd < 12) burst = true;
    if (sd < 2.4) { tx = -tx; ty = -ty; }
  } else { tx = -me.x; ty = -me.y; }
  const intent = Object.assign(dirIntent(tx, ty), { burst });
  g.botIntent[p.seat] = intent;
  return intent;
}

// --- Game 21: Giải Mã Chung (COOP phase puzzle) ----------------------------
// A level deals a secret step sequence round-robin across the seats;
// only the owner's phone lists their steps. A press is right iff the
// presser owns the current step AND the symbol matches; anything else
// costs the team a heart. Bots press their own step correctly ~800ms
// after it becomes current and never press otherwise.
function platOverlap(e, s) {
  return e.x - PLAT_HW < s.x + s.w && e.x + PLAT_HW > s.x
    && e.y - PLAT_HH < s.y + s.h && e.y + PLAT_HH > s.y;
}
function platStep(e, solids, grav, maxFall) {
  e.vy = Math.min(maxFall, e.vy + grav);
  e.x += e.vx;
  for (const s of solids) {
    if (s.oneWay) continue;
    if (!platOverlap(e, s)) continue;
    if (e.vx > 0) e.x = s.x - PLAT_HW;
    else if (e.vx < 0) e.x = s.x + s.w + PLAT_HW;
    else {
      // No horizontal motion but already inside (a gate slab closed
      // onto the entity): leave by the shorter side, never stay buried.
      const dl = (e.x + PLAT_HW) - s.x, dr = (s.x + s.w) - (e.x - PLAT_HW);
      e.x = dl < dr ? s.x - PLAT_HW : s.x + s.w + PLAT_HW;
    }
    e.vx = 0;
  }
  const prevFeet = e.y + PLAT_HH;
  e.y += e.vy;
  e.ground = false;
  for (const s of solids) {
    if (!platOverlap(e, s)) continue;
    if (e.vy >= 0 && prevFeet <= s.y + 0.05) { e.y = s.y - PLAT_HH; e.vy = 0; e.ground = true; }
    else if (e.vy < 0 && !s.oneWay) { e.y = s.y + s.h + PLAT_HH; e.vy = 0; }
  }
}

// --- Game 22: Người Que Đại Chiến (versus platform fighter) -------------
// Stick fighters on an open stage: run, double jump, dash, and a melee
// swing whose knockback scales with the VICTIM's damage %. Blast
// bounds on every side (past |x| 13, below y 12.5, above y -15) cost a
// life; the last fighter standing wins, and at the 90s cap the ranking
// is lives first, then LOWEST damage. Placement 300/200/100/50 once.
function stepFight(room, t) {
  const g = room.game;
  if (g.phase !== 'fight') return false;
  if (t >= g.endsAt) {
    // Round 100 FORCE (damloan format): the 30s round cap — the
    // round goes to the least-damaged standing fighter.
    let winSeat = null, winDmg = 1e9, winDealt = -1;
    room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      if (b && b.alive) {
        const d = g.dmg[p.seat] || 0, dealt = g.dmgDealt[p.seat] || 0;
        if (d < winDmg || (d === winDmg && dealt > winDealt)) { winDmg = d; winDealt = dealt; winSeat = p.seat; }
      }
    });
    fightRoundEnd(room, winSeat);
    return true;
  }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'fight') {
      simulateFightTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function fightIntent(room, p) {
  const g = room.game;
  if (p.type === 'human') {
    const pad = g.pad[p.seat] || {};
    const prev = g.padPrev[p.seat] || {};
    return {
      x: (pad.r ? 1 : 0) - (pad.l ? 1 : 0),
      // Round 61: every fight verb also accepts its buffered press
      // (stamped up to 3 ticks ago) — a swing pressed during the
      // previous swing's recovery, or a jump pressed just before
      // landing, now lands instead of vanishing. The fire sites
      // below take the stamp, and their cooldowns still pace the
      // actions themselves.
      jump: (!!pad.u && !prev.u) || (!!pad.y && !prev.y) || bufHit(g, p.seat, 'u') || bufHit(g, p.seat, 'y'),
      atk: (!!pad.a && !prev.a) || bufHit(g, p.seat, 'a'),
      hvy: (!!pad.x && !prev.x) || bufHit(g, p.seat, 'x'),
      dash: (!!pad.b && !prev.b) || bufHit(g, p.seat, 'b'),
    };
  }
  return botDecide(room, p, () => botBrainFight(room, p));
}
// One melee swing from `seat`: the arc reaches FIGHT reach in the
// facing direction and a full body height up/down, same test either
// way. A heavy swing adds FIGHT_HVY_DMG instead of FIGHT_DMG and
// multiplies the knockback force (computed AFTER the damage lands,
// exactly like a normal hit) by 1.5.
function fightSwing(room, seat, heavy, o) {
  const g = room.game;
  const b = g.blobs[seat];
  const face = g.face[seat] || 1;
  const range = o && o.range ? o.range : 2.1;
  room.players.forEach((q) => {
    if (q.seat === seat) return;
    const qb = g.blobs[q.seat];
    if (!qb || !qb.alive || (g.invuln[q.seat] || 0) > 0) return;
    const dx = qb.x - b.x, dy = qb.y - b.y;
    if (Math.abs(dy) > 1.7 || Math.abs(dx) > range || (Math.abs(dx) > 0.3 && Math.sign(dx) !== face)) return;
    g.dmg[q.seat] = (g.dmg[q.seat] || 0) + (o && o.dmg ? o.dmg : (heavy ? FIGHT_HVY_DMG : FIGHT_DMG));
    let force = 0.04 + g.dmg[q.seat] * 0.0033333; // Round 98: knockback is a velocity SET: 0.15/0.0125 x(16/60). AFTER the damage lands
    if (heavy) force *= 1.5;
    if (o && o.kb) force *= o.kb;
    qb.vx = face * force;
    qb.vy = -force * 0.55;
    qb.ground = false;
    g.hitT[q.seat] = FIGHT_HITSTUN;
    g.dashT[q.seat] = 0;
  });
}
const WPN_AMMO = { gun: 6, shotgun: 4, heavy: 3, grenade: 3 };
function fightShoot(room, seat, burst) {
  const g = room.game;
  const b = g.blobs[seat];
  const wpn = g.weapon[seat];
  if (!wpn || wpn.kind === 'sword' || (wpn.ammo || 0) <= 0) return;
  const face = g.face[seat] || 1;
  const sx = Math.round((b.x + face * 1.3) * 100) / 100, sy = Math.round((b.y - 0.5) * 100) / 100;
  if (wpn.kind === 'gun') {
    const n = burst ? Math.min(3, wpn.ammo) : 1;
    for (let i = 0; i < n; i++) {
      g.bullets.push({ id: ++g.bulletSeq, kind: 'gun', x: sx, y: sy, vx: face * BULLET_SPEED, vy: burst ? (i - (n - 1) / 2) * 0.0186667 : 0, owner: seat, dmg: GUN_DMG }); // Round 98: burst spread 0.07 x(16/60)
    }
    wpn.ammo -= n;
  } else if (wpn.kind === 'shotgun') {
    for (let i = -1; i <= 1; i++) g.bullets.push({ id: ++g.bulletSeq, kind: 'shotgun', x: sx, y: sy, vx: face * 0.36, vy: i * 0.0426667, owner: seat, dmg: 5 }); // Round 98: 1.35/0.16 x(16/60)
    wpn.ammo -= 1;
    b.vx -= face * 0.24; // Round 98: recoil velocity change 0.9 x(16/60)
  } else if (wpn.kind === 'heavy') {
    g.bullets.push({ id: ++g.bulletSeq, kind: 'heavy', x: sx, y: sy, vx: face * 0.5066667, vy: 0, owner: seat, dmg: 16, kbMul: 1.8 }); // Round 98: 1.9 x(16/60)
    wpn.ammo -= 1;
    b.vx -= face * 0.5333333; // Round 98: 2.0 x(16/60) — heavy recoil
    if (!b.ground) b.vy -= 0.1333333; // Round 98: 0.5 x(16/60) — recoil hop
  } else if (wpn.kind === 'grenade') {
    g.bullets.push({ id: ++g.bulletSeq, kind: 'grenade', x: sx, y: sy, vx: face * 0.2266667, vy: -0.2133333, owner: seat, dmg: 14, age: 0 }); // Round 98: 0.85/-0.8 x(16/60)
    wpn.ammo -= 1;
  }
  // An empty gun STAYS in hand now (Stick Fight rule): A pistol-whips
  // with it and X throws it — see the combat branches below.
}
function fightExplode(room, bl) {
  const g = room.game;
  if (!g.booms) g.booms = [];
  g.booms.push({ id: bl.id, x: bl.x, y: bl.y, until: now() + 320 });
  if (g.booms.length > 4) g.booms = g.booms.slice(-4);
  room.players.forEach((q) => {
    const qb = g.blobs[q.seat];
    if (!qb || !qb.alive || (g.invuln[q.seat] || 0) > 0) return;
    const d = Math.hypot(qb.x - bl.x, qb.y - bl.y);
    if (d > 3.1) return;
    g.dmg[q.seat] = (g.dmg[q.seat] || 0) + (bl.dmg || 14);
    const force = (0.15 + g.dmg[q.seat] * 0.0125) * 1.1;
    qb.vx = (qb.x === bl.x ? Math.sign(bl.vx) || 1 : Math.sign(qb.x - bl.x)) * force;
    qb.vy = -force * 0.6;
    qb.ground = false;
    g.hitT[q.seat] = 8;
    g.dashT[q.seat] = 0;
  });
}
function fightBulletsTick(room) {
  const g = room.game;
  if (!g.bullets || !g.bullets.length) return;
  const keep = [];
  g.bullets.forEach((bl) => {
    if (bl.kind === 'grenade') { bl.vy += 0.0039111; bl.age = (bl.age || 0) + 1; } // Round 98: grenade gravity 0.055 x(16/60)^2
    if (bl.kind === 'thrown') bl.vy += 0.0032; // Round 98: 0.045 x(16/60)^2
    bl.x += bl.vx; bl.y += bl.vy;
    if (Math.abs(bl.x) > 18 || Math.abs(bl.y) > 12) return;
    if (bl.kind === 'grenade' && bl.age > 165) { fightExplode(room, bl); return; } // Round 98: fuse 44 ticks x3.75 (same 2.75s)
    let hit = false;
    room.players.forEach((q) => {
      if (hit || q.seat === bl.owner) return;
      const qb = g.blobs[q.seat];
      if (!qb || !qb.alive || (g.invuln[q.seat] || 0) > 0) return;
      if (Math.abs(qb.x - bl.x) < 0.55 && Math.abs(qb.y - bl.y) < 1.1) { // Round 76: was 1.0/1.5 — bullets hit ~22px before touching the drawn fighter (body 0.40 + bullet 0.12)
        hit = true;
        if (bl.kind === 'grenade') { fightExplode(room, bl); return; }
        g.dmg[q.seat] = (g.dmg[q.seat] || 0) + (bl.dmg || GUN_DMG);
        const force = (0.15 + g.dmg[q.seat] * 0.0125) * 0.55 * (bl.kbMul || 1);
        qb.vx = Math.sign(bl.vx) * force;
        qb.vy = -force * 0.4;
        qb.ground = false;
        g.hitT[q.seat] = 23; // Round 98: bullet hitstun 6 ticks x3.75 (375ms -> 383ms)
        g.dashT[q.seat] = 0;
      }
    });
    if (!hit) keep.push(bl);
  });
  g.bullets = keep;
}
function fightWeaponsTick(room) {
  const g = room.game;
  if ((g.wpnIn -= 1) <= 0) {
    g.wpnIn = g.wpnEvery || WPN_SPAWN_TICKS;
    const onField = (g.weapons || []).filter((w) => !w.taken).length;
    if (onField < WPN_MAX_FIELD) {
      const plats = g.plats || FIGHT_PLATFORMS;
      const plat = plats[randInt(1, plats.length - 1)]; // floaters only — climbing for a weapon is the risk/reward
      const roll = Math.random();
      const kind = roll < 0.24 ? 'sword' : roll < 0.52 ? 'gun' : roll < 0.72 ? 'shotgun' : roll < 0.86 ? 'heavy' : 'grenade';
      g.weapons.push({ id: ++g.wpnSeq, kind, x: Math.round((plat.x + 1 + Math.random() * Math.max(1, plat.w - 2)) * 10) / 10, y: Math.round((plat.y - 0.8) * 10) / 10, taken: false });
    }
  }
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive || g.weapon[p.seat]) return;
    (g.weapons || []).forEach((w) => {
      if (w.taken || g.weapon[p.seat]) return;
      if (Math.abs(w.x - b.x) < 1.2 && Math.abs(w.y - b.y) < 1.7) {
        w.taken = true;
        g.weapon[p.seat] = { kind: w.kind, ammo: w.kind === 'sword' ? 999 : (WPN_AMMO[w.kind] || 6) };
      }
    });
  });
}
function simulateFightTick(room) {
  const g = room.game;
  g.tickCount += 1;
  fightWeaponsTick(room);
  fightBulletsTick(room);
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b || !b.alive) return;
    const seat = p.seat;
    if (g.atkCd[seat] > 0) g.atkCd[seat] -= 1;
    if (g.atkT[seat] > 0) g.atkT[seat] -= 1;
    if ((g.hvyCd[seat] || 0) > 0) g.hvyCd[seat] -= 1;
    if ((g.hvyT[seat] || 0) > 0) g.hvyT[seat] -= 1;
    if (g.dashCd[seat] > 0) g.dashCd[seat] -= 1;
    if ((g.invuln[seat] || 0) > 0) g.invuln[seat] -= 1;
    const stunned = (g.hitT[seat] || 0) > 0;
    if (stunned) g.hitT[seat] -= 1;
    const it = fightIntent(room, p);
    // Dash start (fresh press, off cooldown, not stunned).
    if (!stunned && it.dash && g.dashCd[seat] <= 0 && (g.dashT[seat] || 0) <= 0) {
      g.dashDir[seat] = it.x !== 0 ? it.x : (g.face[seat] || 1);
      g.dashT[seat] = FIGHT_DASH_TICKS;
      g.dashCd[seat] = FIGHT_DASH_CD;
      bufTake(g, seat, 'b');
    }
    if ((g.dashT[seat] || 0) > 0) {
      g.dashT[seat] -= 1;
      b.vx = g.dashDir[seat] * FIGHT_DASH_SPEED;
      b.vy = -FIGHT_GRAV; // pre-cancel gravity: the dash flies level
      g.face[seat] = g.dashDir[seat];
    } else if (stunned) {
      b.vx *= b.ground ? 0.96657 : 0.99150; // Round 98: friction factors f^(16/60) of 0.8803/0.9685 — knockback slide
    } else {
      if (it.x !== 0) {
        g.face[seat] = it.x;
        if (Math.abs(b.vx) <= FIGHT_RUN || Math.sign(b.vx) !== it.x) b.vx = it.x * FIGHT_RUN;
        else b.vx *= b.ground ? 0.98994 : 0.99799; // Round 98: f^(16/60) of 0.9628/0.9925 — launched bleed
      } else {
        b.vx *= b.ground ? 0.96100 : 0.99305; // Round 98: f^(16/60) of 0.8614/0.9742
        if (Math.abs(b.vx) < 0.004) b.vx = 0; // Round 98: zero threshold 0.015 x(16/60)
      }
      if (it.jump && (g.jumps[seat] || 0) < 2) {
        b.vy = (g.jumps[seat] || 0) === 0 ? -FIGHT_JUMP : -FIGHT_DJUMP;
        g.jumps[seat] = (g.jumps[seat] || 0) + 1;
        b.ground = false;
        bufTake(g, seat, 'u'); bufTake(g, seat, 'y');
      }
    }
    // Melee: a fresh A press swings at once. A fresh X press is the
    // heavy swing — its own longer cooldown, +16% and 1.5x knockback,
    // and a longer recovery pose. If both edges land on the same
    // tick the heavy wins and the normal swing is skipped.
    const wpn = g.weapon[seat];
    const gunKind = wpn && wpn.kind !== 'sword';
    if (!stunned && it.hvy && (g.hvyCd[seat] || 0) <= 0) {
      bufTake(g, seat, 'x');
      g.hvyT[seat] = FIGHT_HVY_ATK_T;
      if (gunKind && (wpn.ammo || 0) <= 0) {
        // THROW the empty gun (Stick Fight's desperation move): the
        // weapon itself becomes a heavy projectile, hands are free.
        const faceT = g.face[seat] || 1;
        g.bullets.push({ id: ++g.bulletSeq, kind: 'thrown', x: Math.round((b.x + faceT * 1.2) * 100) / 100, y: Math.round((b.y - 0.6) * 100) / 100, vx: faceT * 0.4, vy: -0.0933333, owner: seat, dmg: 10, kbMul: 1.3 }); // Round 98: thrown velocities 1.5/-0.35 x(16/60)
        g.weapon[seat] = null;
        g.hvyCd[seat] = FIGHT_HVY_CD;
      }
      else if (gunKind) { g.hvyCd[seat] = GUN_HVY_CD; fightShoot(room, seat, true); }
      else { g.hvyCd[seat] = FIGHT_HVY_CD; fightSwing(room, seat, true, wpn && wpn.kind === 'sword' ? { range: 3.2, dmg: SWORD_HVY_DMG, kb: 1.15 } : null); }
    } else if (!stunned && it.atk && g.atkCd[seat] <= 0) {
      bufTake(g, seat, 'a');
      g.atkT[seat] = 30; // Round 98: attack pose 8 ticks x3.75 (same 500ms)
      if (gunKind && (wpn.ammo || 0) > 0) { g.atkCd[seat] = (wpn.kind === 'heavy' || wpn.kind === 'grenade') ? GUN_HVY_CD : GUN_CD; fightShoot(room, seat, false); }
      else { g.atkCd[seat] = FIGHT_ATK_CD; fightSwing(room, seat, false, wpn && wpn.kind === 'sword' ? { range: 3.0, dmg: SWORD_DMG, kb: 1.25 } : null); }
    }
    platStep(b, g.plats || FIGHT_PLATFORMS, FIGHT_GRAV, PLAT_MAXFALL);
    if (b.ground) g.jumps[seat] = 0;
    // Ring-out past the blast bounds (widened with the 16:9 stage:
    // the floor now spans +-11.3, the field +-16 x +-9).
    if (b.x < -17.5 || b.x > 17.5 || b.y > 10.5 || b.y < -11.5) {
      b.lives -= 1;
      if (b.lives > 0) {
        b.x = 0; b.y = (g.plats || FIGHT_PLATFORMS)[3].y - PLAT_HH - 0.6; b.vx = 0; b.vy = 0; b.ground = false;
        g.dmg[seat] = 0; g.jumps[seat] = 0; g.hitT[seat] = 0; g.dashT[seat] = 0; g.hvyT[seat] = 0; g.weapon[seat] = null;
        g.invuln[seat] = INVULN_TICKS; // 2s of cover on the way back in
      } else {
        b.alive = false;
        g.elimOrder.push(seat);
        g.elimTick[seat] = g.tickCount;
      }
    }
  });
  snapshotPad(room);
  const aliveCount = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive).length;
  if (aliveCount <= 1) {
    // Round 100 FORCE (damloan format): the round ends; the match
    // ends in fightRoundEnd after FIGHT_ROUNDS rounds.
    const winner = room.players.find((p) => g.blobs[p.seat] && g.blobs[p.seat].alive);
    fightRoundEnd(room, winner ? winner.seat : null);
  }
}
// Round 100 FORCE — Bloop damloan match format {rounds:3,
// roundTime:30}: three rounds of FIGHT_ROUND_MS, one ring-out
// eliminates for the round, match ranked by round-wins (tiebreak:
// total damage dealt across the match, then seat). A round that
// reaches the 30s cap goes to the least-damaged standing fighter
// (our tiebreak — the dossier does not extract theirs).
function fightRoundEnd(room, winnerSeat) {
  const g = room.game;
  if (!g.roundWins) { g.roundWins = {}; room.players.forEach((p) => { g.roundWins[p.seat] = 0; }); }
  if (winnerSeat) g.roundWins[winnerSeat] = (g.roundWins[winnerSeat] || 0) + 1;
  g.lastRound = { round: g.round, entries: room.players.map((p) => ({ seat: p.seat, points: 0, wins: g.roundWins[p.seat] || 0, winner: p.seat === winnerSeat })) };
  if (g.round >= FIGHT_ROUNDS) { finishFight(room); return; }
  g.round += 1;
  setupCountdown(room);
}
function botBrainFight(room, p) {
  const g = room.game;
  const me = g.blobs[p.seat];
  const intent = { x: 0, jump: false, atk: false, hvy: false, dash: false };
  if (!me || !me.alive) return intent;
  // Recovery first — checked every tick, it is life-critical: airborne,
  // low or out past the floor's edge, so steer home and spend jumps /
  // the dash to get back over the stage.
  if (!me.ground && (me.y > 1 || Math.abs(me.x) > 11.3)) {
    intent.x = me.x > 0 ? -1 : 1;
    if (me.vy > 0.0267 && me.y > -1.1 && (g.jumps[p.seat] || 0) < 2) intent.jump = true; // Round 98: vy threshold 0.1 x(16/60) (same 1.6 u/s)
    else if (Math.abs(me.x) > 12.7 && (g.dashCd[p.seat] || 0) <= 0) intent.dash = true;
    return intent;
  }
  // Combat steering. Round 100: the per-difficulty cadence cache
  // is gone — botDecide owns think/react timing; steer fresh.
  const nearS = nearestFoe(room, p);
  let dir = nearS.foe ? (Math.abs(nearS.foe.x - me.x) > 0.3 ? Math.sign(nearS.foe.x - me.x) : 0) : 0;
  // Never chase a foe off the edge: near the rim, hold inward.
  if (Math.abs(me.x) > 10.4 && dir === Math.sign(me.x)) dir = -Math.sign(me.x);
  g.botIntent[p.seat] = { x: dir, y: 0 };
  intent.x = dir;
  const nearW = nearestFoe(room, p);
  // Unarmed bots detour to a weapon pickup when no foe is on top of
  // them — a sword or gun is worth two seconds of travel.
  if (!g.weapon[p.seat] && g.weapons && nearW.foe && Math.hypot(nearW.foe.x - me.x, nearW.foe.y - me.y) > 5) {
    let bw = null, bd = 1e9;
    g.weapons.forEach((w) => { if (!w.taken) { const d = Math.hypot(w.x - me.x, w.y - me.y); if (d < bd) { bd = d; bw = w; } } });
    if (bw && bd < 10) {
      intent.x = Math.abs(bw.x - me.x) > 0.4 ? Math.sign(bw.x - me.x) : 0;
      if (me.ground && bw.y < me.y - 2 && Math.abs(bw.x - me.x) < 2.2) intent.jump = true;
    }
  }
  const near = nearestFoe(room, p);
  if (near.foe) {
    const dx = near.foe.x - me.x, dy = near.foe.y - me.y;
    if (me.ground && dy < -2 && Math.abs(dx) < 2.2) intent.jump = true; // hop up to their platform
    if (Math.abs(dx) <= 2.0 && Math.abs(dy) <= 1.6) {
      // Finisher: against a badly hurt foe (>= 50%), Khó/Vừa bots
      // sometimes spend the heavy swing instead of a normal one —
      // only when its own cooldown is ready. Dễ bots never heavy.
      const foeDmg = near.foeSeat != null ? (g.dmg[near.foeSeat] || 0) : 0;
      const hvyProb = p.difficulty === 'kho' ? 0.0559 : p.difficulty === 'vua' ? 0.0214 : 0; // Round 98: per-tick rolls rescaled 1-(1-p)^(16/60) of 0.194/0.078 — same per-second rate
      if (hvyProb > 0 && foeDmg >= 50 && (g.hvyCd[p.seat] || 0) <= 0 && Math.random() < hvyProb) {
        intent.hvy = true;
      } else {
        const prob = p.difficulty === 'kho' ? 0.2647 : p.difficulty === 'vua' ? 0.1152 : 0.0559; // Round 98: 1-(1-p)^(16/60) of 0.684/0.368/0.194
        if (Math.random() < prob) intent.atk = true;
      }
    } else if (Math.abs(dx) > 6 && p.difficulty !== 'de' && Math.random() < 0.0376) { // Round 98: dash roll 0.134 rescaled per-tick
      intent.dash = true;
    }
  }
  return intent;
}
function finishFight(room) {
  const g = room.game;
  // Round 100 FORCE (damloan format): when the match ran its
  // rounds, rank by round-wins (tiebreak: match damage dealt,
  // then seat). The legacy single-match ranking stays as a
  // fallback for any path that ends a fight without rounds.
  if (g.roundWins) {
    const ranking = room.players.slice().sort((a, b) => ((g.roundWins[b.seat] || 0) - (g.roundWins[a.seat] || 0))
      || ((g.dmgDealt[b.seat] || 0) - (g.dmgDealt[a.seat] || 0)) || (a.seat - b.seat));
    const entries = ranking.map((p, i) => ({
      seat: p.seat, points: placementAt(i), wins: g.roundWins[p.seat] || 0,
      dmg: g.dmg[p.seat] || 0, alive: g.blobs[p.seat] ? g.blobs[p.seat].alive : false,
    }));
    entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
    g.lastRound = { round: g.round, entries };
    endGame(room);
    return;
  }
  const aliveRanked = room.players.filter((p) => g.blobs[p.seat] && g.blobs[p.seat].alive)
    .sort((a, b) => (g.blobs[b.seat].lives - g.blobs[a.seat].lives)
      || ((g.dmg[a.seat] || 0) - (g.dmg[b.seat] || 0)) || (a.seat - b.seat));
  const elimRanked = g.elimOrder.slice().reverse().map((seat) => playerAt(room, seat)).filter(Boolean);
  const ranking = aliveRanked.concat(elimRanked);
  const entries = ranking.map((p, i) => ({
    seat: p.seat, points: placementAt(i),
    lives: g.blobs[p.seat].lives, dmg: g.dmg[p.seat] || 0, alive: g.blobs[p.seat].alive,
  }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

// --- Game 23: Đền Lửa & Nước (COOP temple platformer) -------------------
// Elements by seat parity (odd = Lửa, even = Nước). Pools kill by
// element: red is safe only for Lửa, blue only for Nước, green kills
// both — tested against the character's feet box so a clean jump over
// a pool never clips it. Gems are colour-locked the same way. The two
// portcullis gates share one open state, driven by either pressure
// button. "Home" is positional: a character is home while standing in
// its own door zone, and the level completes the tick EVERY character
// is home at once (someone who rushed home can step back out to hold
// the balcony button for a partner who fell behind).
function poolLethal(kind, el) {
  if (kind === 'green') return true;
  if (kind === 'red') return el === 'nuoc';
  return el === 'lua'; // blue
}
function stepTemple(room, t) {
  const g = room.game;
  if (g.phase !== 'temple') return false;
  if (t >= g.endsAt) { finishTemple(room, false); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'temple') {
      simulateTempleTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function templeIntent(room, p) {
  const g = room.game;
  if (p.type === 'human') {
    const pad = g.pad[p.seat] || {};
    const prev = g.padPrev[p.seat] || {};
    return {
      x: (pad.r ? 1 : 0) - (pad.l ? 1 : 0),
      // Round 61: held level + buffered press join the raw edges;
      // the consumer fires only while grounded, so holding hops on
      // landing and an early press is remembered (see bufHit).
      jump: !!pad.u || !!pad.a || !!pad.y || bufHit(g, p.seat, 'u') || bufHit(g, p.seat, 'a') || bufHit(g, p.seat, 'y'),
    };
  }
  return botDecide(room, p, () => botBrainTemple(room, p));
}
const TEMP_CRATE_HW = 0.45, TEMP_CRATE_HH = 0.45;
function crateOnButton(crate) {
  return TEMPLE_LEVEL.buttons.some((bt) => crate.x + TEMP_CRATE_HW > bt.x && crate.x - TEMP_CRATE_HW < bt.x + bt.w
    && crate.y + TEMP_CRATE_HH > bt.y && crate.y - TEMP_CRATE_HH < bt.y + bt.h);
}
function templeCrateStep(crate, solids) {
  crate.vy = Math.min(PLAT_MAXFALL, crate.vy + TEMP_GRAV);
  crate.x += crate.vx;
  for (const s of solids) {
    if (s.oneWay) continue;
    if (crate.x + TEMP_CRATE_HW > s.x && crate.x - TEMP_CRATE_HW < s.x + s.w && crate.y + TEMP_CRATE_HH > s.y && crate.y - TEMP_CRATE_HH < s.y + s.h) {
      if (crate.vx > 0) crate.x = s.x - TEMP_CRATE_HW;
      else if (crate.vx < 0) crate.x = s.x + s.w + TEMP_CRATE_HW;
      crate.vx = 0;
    }
  }
  const prevFeet = crate.y + TEMP_CRATE_HH;
  crate.y += crate.vy;
  for (const s of solids) {
    if (crate.x + TEMP_CRATE_HW <= s.x || crate.x - TEMP_CRATE_HW >= s.x + s.w) continue;
    const top = s.y;
    if (crate.vy >= 0 && prevFeet <= top + 0.001 && crate.y + TEMP_CRATE_HH >= top) { crate.y = top - TEMP_CRATE_HH; crate.vy = 0; }
  }
  if (crate.y > 8.6) { crate.y = 8.6; crate.vy = 0; }
}
function simulateTempleTick(room) {
  const g = room.game;
  g.tickCount += 1;
  // Gate state is read from where everyone stands BEFORE this tick's
  // movement: a holder stepping off closes the slabs for the next tick.
  // The crate counts as a holder — park it on a button and the gates
  // stay open with nobody standing there.
  g.gateOpen = (g.crateT && crateOnButton(g.crateT)) || room.players.some((p) => {
    const c = g.chars[p.seat];
    return c && TEMPLE_LEVEL.buttons.some((bt) => platOverlap(c, bt));
  });
  const solids = g.gateOpen ? TEMPLE_LEVEL.solids : TEMPLE_LEVEL.solids.concat(TEMPLE_LEVEL.gates);
  // Crate: pushed by any character walking into it.
  if (g.crateT) {
    const crate = g.crateT;
    crate.vx = 0;
    room.players.forEach((p) => {
      const c = g.chars[p.seat];
      if (!c) return;
      const overlap = Math.abs(c.x - crate.x) < PLAT_HW + TEMP_CRATE_HW - 0.03 && Math.abs(c.y - crate.y) < PLAT_HH + TEMP_CRATE_HH - 0.1;
      if (!overlap) return;
      const it = templeIntent(room, p);
      if (it.x !== 0 && Math.sign(crate.x - c.x) === it.x) crate.vx = it.x * TEMP_RUN * 0.8;
    });
    templeCrateStep(crate, solids);
  }
  let heartsGone = false;
  room.players.forEach((p) => {
    const c = g.chars[p.seat];
    if (!c) return;
    const it = templeIntent(room, p);
    if (it.jump && c.ground) { c.vy = -TEMP_JUMP; c.ground = false; bufTake(g, p.seat, 'u'); bufTake(g, p.seat, 'a'); bufTake(g, p.seat, 'y'); }
    c.vx = it.x * TEMP_RUN;
    platStep(c, solids, TEMP_GRAV, PLAT_MAXFALL);
    // Pools: only the feet box counts, so jumping a pool is safe.
    for (const pool of TEMPLE_LEVEL.pools) {
      const inX = c.x + 0.25 > pool.x && c.x - 0.25 < pool.x + pool.w;
      const inFeet = c.y + PLAT_HH > pool.y && c.y + PLAT_HH - 0.5 < pool.y + pool.h;
      if (inX && inFeet && poolLethal(pool.kind, c.el)) {
        g.hearts -= 1;
        const st = TEMPLE_LEVEL.starts[c.el];
        c.x = st.x; c.y = st.y; c.vx = 0; c.vy = 0;
        if (p.type === 'bot') { g.wpIdx[p.seat] = 0; g.wpAt[p.seat] = 0; }
        if (g.hearts <= 0) heartsGone = true;
        break;
      }
    }
    if (heartsGone) return;
    (g.gems || []).forEach((gm) => {
      if (!gm.taken && gm.el === c.el && Math.hypot(gm.x - c.x, gm.y - c.y) < 0.95) { // Round 88B: was 1.15. The pool gems float 0.8 above the standing centre to be grabbed MID-JUMP: on the design jump trajectory the closest centre approach is 1.02 (measured), where the char's head/shoulder (AABB top corner) is ~0.5 from the gem centre. 0.95 collects on that jump with the pictures nearly touching; a ground run still cannot collect (centre distance 0.8 but the ground there is the lethal pool itself, and the side gems sit 0.2 off their floors' centres). A first-pass 0.68 (gem r + half-width) made the pool gems effectively uncollectable — corrected to 0.95.
        gm.taken = true;
        g.gemCount[c.el] = (g.gemCount[c.el] || 0) + 1;
      }
    });
    c.home = platOverlap(c, TEMPLE_LEVEL.doors[c.el]);
  });
  // Characters never end a tick buried in the crate: slide them out
  // sideways (a character passing OVER the crate mid-jump is exempt).
  if (g.crateT) {
    const crate = g.crateT;
    room.players.forEach((p) => {
      const c = g.chars[p.seat];
      if (!c) return;
      if (c.y + PLAT_HH <= crate.y - TEMP_CRATE_HH + 0.3) return;
      if (Math.abs(c.x - crate.x) < PLAT_HW + TEMP_CRATE_HW - 0.03 && Math.abs(c.y - crate.y) < PLAT_HH + TEMP_CRATE_HH - 0.1) {
        // Resting distance (0.84) stays INSIDE push range (0.87) so a
        // held direction keeps shoving every tick instead of wedging.
        c.x = crate.x + (c.x < crate.x ? -1 : 1) * (PLAT_HW + TEMP_CRATE_HW - 0.06);
      }
    });
  }
  snapshotPad(room);
  if (heartsGone) { finishTemple(room, false); return; }
  if (room.players.every((p) => g.chars[p.seat] && g.chars[p.seat].home)) finishTemple(room, true);
}
function botBrainTemple(room, p) {
  const g = room.game;
  const c = g.chars[p.seat];
  const intent = { x: 0, jump: false };
  if (!c || c.home) return intent;
  const route = TEMPLE_WP[c.el] || [];
  const idx = g.wpIdx[p.seat] || 0;
  if (idx >= route.length) return intent;
  const wp = route[idx];
  if (Math.abs(c.x - wp.x) < 0.4 && Math.abs(c.y - wp.y) < 0.75) {
    if (wp.holdBtn) {
      if (!g.wpAt[p.seat]) g.wpAt[p.seat] = g.tickCount;
      const partnersIn = room.players.every((q) => q.seat === p.seat
        || (g.chars[q.seat] && (g.chars[q.seat].home || g.chars[q.seat].y < -1.5)));
      if (!partnersIn && g.tickCount - g.wpAt[p.seat] < 1800) return intent; // Round 98: 480 ticks x3.75 (same 30s hold)
    }
    g.wpIdx[p.seat] = idx + 1;
    g.wpAt[p.seat] = 0;
    return intent;
  }
  const dx = wp.x - c.x;
  intent.x = Math.abs(dx) > 0.3 ? Math.sign(dx) : 0;
  if (c.ground) {
    if (wp.y < c.y - 0.8 && Math.abs(dx) < 2.4) intent.jump = true; // climb toward the waypoint
    if (!intent.jump && intent.x !== 0) {
      const aheadX = c.x + intent.x * 0.95;
      for (const pool of TEMPLE_LEVEL.pools) {
        if (poolLethal(pool.kind, c.el)
          && aheadX > pool.x - 0.2 && aheadX < pool.x + pool.w + 0.2
          && Math.abs((c.y + PLAT_HH) - (pool.y + pool.h)) < 0.75) { intent.jump = true; break; }
      }
    }
  }
  return intent;
}
function finishTemple(room, completed) {
  const g = room.game;
  const total = (g.gemCount.lua || 0) + (g.gemCount.nuoc || 0);
  let tier = 'none';
  if (completed && total >= TEMP_GEMS_TOTAL) tier = 'vang';
  else if (completed) tier = 'bac';
  else if (total * 2 >= TEMP_GEMS_TOTAL) tier = 'dong';
  finishCoop(room, total, tier, 'viên ngọc');
}

// --- Game 24: Đá Bóng Đầu To (versus team soccer) ------------------------
// Odd seats = Đỏ (defend left), even seats = Xanh. The deepest player
// of each team spawns in goal; everyone resets there after each goal
// while the match clock is banked (remainMs), so celebrations are
// free. Scoring is the tug-of-war team path (not placement): winners
// 300 each, draw 150 each, losers 50 each. Own goals count — the
// scoreboard credits the TEAM, and goalInfo.by keeps the culprit.
function soccerTeam(seat) { return seat % 2 === 1 ? 'do' : 'xanh'; }
function soccerKickoff(room) {
  const g = room.game;
  const byTeam = { do: [], xanh: [] };
  room.players.forEach((p) => { byTeam[soccerTeam(p.seat)].push(p.seat); });
  g.goalieSeat = {};
  ['do', 'xanh'].forEach((tm) => {
    const seats = byTeam[tm];
    const flip = tm === 'do' ? 1 : -1; // SOCCER_FWD_X is written for the left side
    g.goalieSeat[tm] = seats.length >= 2 ? seats[seats.length - 1] : null;
    seats.forEach((seat, i) => {
      const b = g.blobs[seat];
      if (!b) return;
      const isG = g.goalieSeat[tm] === seat;
      b.x = flip * (isG ? -SOCCER_GOALIE_X : SOCCER_FWD_X[Math.min(i, SOCCER_FWD_X.length - 1)]);
      b.y = 7.1; b.vx = 0; b.vy = 0; b.ground = true;
      g.face[seat] = tm === 'do' ? 1 : -1;
      g.dashT[seat] = 0; g.kickCd[seat] = 0;
    });
  });
  g.ball = { x: 0, y: 8 - SOCCER_BALL_R, vx: 0, vy: 0 };
}
function stepSoccer(room, t) {
  const g = room.game;
  if (g.phase === 'goal') {
    if (t >= g.endsAt) {
      if (g.goldenScored) { finishSoccer(room); return true; }
      soccerKickoff(room);
      g.phase = 'soccer';
      g.endsAt = t + Math.max(1000, g.remainMs || SOCCER_MS);
      g.nextTickAt = t + TICK_MS;
      return true;
    }
    return false;
  }
  if (g.phase !== 'soccer') return false;
  if (t >= g.endsAt) {
    const tied = (g.score.do || 0) === (g.score.xanh || 0);
    if (tied) {
      // Golden goal (Round 41): a draw never ends the match. Play
      // 20s overtime chunks, ball back to the centre each chunk,
      // until somebody scores.
      g.goldenGoal = true;
      soccerKickoff(room);
      g.endsAt = t + 20000;
      g.nextTickAt = t + TICK_MS;
      return true;
    }
    finishSoccer(room); return true;
  }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'soccer') {
      simulateSoccerTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function soccerIntent(room, p) {
  const g = room.game;
  if (p.type === 'human') {
    const pad = g.pad[p.seat] || {};
    const prev = g.padPrev[p.seat] || {};
    return {
      x: (pad.r ? 1 : 0) - (pad.l ? 1 : 0),
      // Round 61: buffered presses join the raw edges (jump also
      // accepts the held level; its consumer is ground-gated).
      jump: !!pad.u || !!pad.y || bufHit(g, p.seat, 'u') || bufHit(g, p.seat, 'y'),
      kick: (!!pad.a && !prev.a) || bufHit(g, p.seat, 'a'),
      dash: (!!pad.b && !prev.b) || bufHit(g, p.seat, 'b'),
    };
  }
  return botDecide(room, p, () => botBrainSoccer(room, p));
}
function simulateSoccerTick(room) {
  const g = room.game;
  g.tickCount += 1;
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b) return;
    const seat = p.seat;
    if (g.dashCd[seat] > 0) g.dashCd[seat] -= 1;
    if (g.kickCd[seat] > 0) g.kickCd[seat] -= 1;
    const it = soccerIntent(room, p);
    if (it.x !== 0) g.face[seat] = it.x;
    if (it.dash && g.dashCd[seat] <= 0 && (g.dashT[seat] || 0) <= 0) {
      g.dashDir[seat] = it.x !== 0 ? it.x : (g.face[seat] || 1);
      g.dashT[seat] = SOCCER_DASH_TICKS;
      g.dashCd[seat] = SOCCER_DASH_CD;
      bufTake(g, seat, 'b');
    }
    if ((g.dashT[seat] || 0) > 0) {
      g.dashT[seat] -= 1;
      b.vx = g.dashDir[seat] * SOCCER_DASH_SPEED;
    } else {
      b.vx = it.x * SOCCER_RUN;
    }
    if (it.jump && b.ground) { b.vy = -SOCCER_JUMP; b.ground = false; bufTake(g, seat, 'u'); bufTake(g, seat, 'y'); }
    if (it.kick && g.kickCd[seat] <= 0) { soccerKick(room, seat); bufTake(g, seat, 'a'); }
    platStep(b, SOCCER_SOLIDS, g.soccerVar === 3 ? SOCCER_GRAV * 0.45 : (g.soccerVar === 2 ? SOCCER_GRAV * 0.6 : SOCCER_GRAV), PLAT_MAXFALL); // Round 49: variant 3 'Siêu trăng' — even floatier // Round 47: variant 2 'Mặt trăng' — low gravity, floaty jumps
  });
  stepSoccerBall(room);
  snapshotPad(room);
  const ball = g.ball;
  if (ball && ball.y > 4.6) {
    if (ball.x < -16.6) soccerGoal(room, 'xanh');
    else if (ball.x > 16.6) soccerGoal(room, 'do');
  }
}
function soccerKick(room, seat) {
  const g = room.game;
  const b = g.blobs[seat]; const ball = g.ball;
  if (!b || !ball) return;
  if (Math.hypot(ball.x - b.x, ball.y - b.y) > 2.3) return; // out of reach: no kick, no cooldown
  g.kickCd[seat] = SOCCER_KICK_CD;
  const pad = g.pad[seat] || {};
  let vx = SOCCER_KICK_VX, vy = SOCCER_KICK_VY;
  if (pad.u) { vx *= 0.8; vy = 0.1133333; } // Round 98: lob 0.425 x(16/60)
  else if (pad.d) { vx *= 1.15; vy = 0.0333333; } // Round 98: low drive 0.125 x(16/60)
  else {
    // Round 88B: a BOT shooting in the attacking third uses the low
    // drive. Bot pads carry no u/d, so bots only ever lobbed — and
    // on the old build bot matches were actually decided by a
    // wall-clip teleport exploit (ball centre entering the goal's
    // side wall reappeared on top of the arena; every sampled
    // pristine bot goal was that own-goal). With the ball at its
    // true radius the exploit is closed, so bots need a legitimate
    // finish: the low drive stays in the goal mouth's true window
    // (under the bar, past a drawn-out goalie).
    const pl = playerAt(room, seat);
    if (pl && pl.type === 'bot') {
      const atk = soccerTeam(seat) === 'do' ? 1 : -1;
      if ((g.face[seat] || 1) === atk && Math.abs(ball.x) > 7) { vx *= 1.15; vy = 0.0333333; } // Round 98: bot low drive x(16/60)
    }
  }
  ball.vx = (g.face[seat] || 1) * vx;
  ball.vy = -vy;
  g.lastTouch = seat;
}
function stepSoccerBall(room) {
  const g = room.game;
  const ball = g.ball;
  if (!ball) return;
  ball.vy = Math.min(0.1733333, ball.vy + (g.soccerVar === 3 ? SOCCER_BALL_GRAV * 0.35 : (g.soccerVar === 2 ? SOCCER_BALL_GRAV * 0.5 : SOCCER_BALL_GRAV))); // Round 98: ball fall cap 0.65 x(16/60) // Round 47: moon board
  ball.x += ball.vx;
  ball.y += ball.vy;
  for (const s of SOCCER_SOLIDS) {
    const nx = Math.max(s.x, Math.min(ball.x, s.x + s.w));
    const ny = Math.max(s.y, Math.min(ball.y, s.y + s.h));
    const dx = ball.x - nx, dy = ball.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= SOCCER_BALL_R * SOCCER_BALL_R) continue;
    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const ux = dx / d, uy = dy / d;
      ball.x = nx + ux * SOCCER_BALL_R;
      ball.y = ny + uy * SOCCER_BALL_R;
      const vn = ball.vx * ux + ball.vy * uy;
      if (vn < 0) {
        if (vn > -0.024) { ball.vx -= vn * ux; ball.vy -= vn * uy; } // Round 98: settle threshold -0.09 x(16/60)
        else {
          ball.vx -= (1 + SOCCER_BALL_REST) * vn * ux;
          ball.vy -= (1 + SOCCER_BALL_REST) * vn * uy;
          ball.vx *= 0.98; ball.vy *= 0.98;
        }
      }
    } else {
      // Centre INSIDE the rect: eject along the smallest penetration
      // axis. Round 88B: the old code always teleported the ball to
      // the rect's TOP (ball.y = s.y - R) — a ball clipping into the
      // goal's side wall reappeared on top of the arena wall and the
      // ensuing chaos was, measurably, how most bot-match "goals"
      // happened on the old build. With the ball at its true radius
      // the centre can no longer enter, the exploit closed, and this
      // branch is now just a safety net with sane physics.
      const penL = ball.x - s.x, penR = (s.x + s.w) - ball.x, penT = ball.y - s.y, penB = (s.y + s.h) - ball.y;
      const m = Math.min(penL, penR, penT, penB);
      if (m === penL) { ball.x = s.x - SOCCER_BALL_R; if (ball.vx > 0) ball.vx = -ball.vx * SOCCER_BALL_REST; }
      else if (m === penR) { ball.x = s.x + s.w + SOCCER_BALL_R; if (ball.vx < 0) ball.vx = -ball.vx * SOCCER_BALL_REST; }
      else if (m === penT) { ball.y = s.y - SOCCER_BALL_R; if (ball.vy > 0) ball.vy = -ball.vy * SOCCER_BALL_REST; }
      else { ball.y = s.y + s.h + SOCCER_BALL_R; if (ball.vy < 0) ball.vy = -ball.vy * SOCCER_BALL_REST; }
    }
  }
  // Player contact: dribble pushes, body blocks and jumping headers.
  // Round 88B: the contact box is the DRAWN mascot, not the shared
  // PLAT AABB. Soccer players are drawn 0.95 wide x 1.2 tall with
  // their feet at the AABB's bottom (centre +0.9) — the old contact
  // box reached 0.6u above the visible head, so with the ball at its
  // true radius (0.72) shots died on empty air over the goalie and
  // bot matches stopped scoring (controlled A/B: pristine finished
  // 3/4 bot matches, the radius-only build 1/6; the ball never got
  // past |x| 15.7 in the goal band). Contact box now: half-width
  // 0.48, from centre -0.3 (head top) to centre +0.9 (feet).
  room.players.forEach((p) => {
    const b = g.blobs[p.seat];
    if (!b) return;
    const nx = Math.max(b.x - 0.48, Math.min(ball.x, b.x + 0.48));
    const ny = Math.max(b.y - 0.3, Math.min(ball.y, b.y + PLAT_HH));
    const dx = ball.x - nx, dy = ball.y - ny;
    const d = Math.hypot(dx, dy);
    if (d >= SOCCER_BALL_R) return;
    if (d < 0.001) { ball.x = b.x + (g.face[p.seat] || 1) * (0.48 + SOCCER_BALL_R); return; }
    const ux = dx / d, uy = dy / d;
    ball.x = nx + ux * SOCCER_BALL_R;
    ball.y = ny + uy * SOCCER_BALL_R;
    const vn = ball.vx * ux + ball.vy * uy;
    if (vn < 0.0533333) { // Round 98: dribble push target 0.2 x(16/60)
      ball.vx += (0.0533333 - vn) * ux + b.vx * 0.55;
      ball.vy += (0.0533333 - vn) * uy + (b.vy < 0 ? b.vy * 0.35 : 0);
    }
    if (uy < -0.5 && b.vy < -0.0267) { ball.vy = Math.min(ball.vy, -0.0733333); g.lastHeader = { seat: p.seat, tick: g.tickCount }; } // Round 98: header thresholds/pop -0.1/-0.275 x(16/60)
    g.lastTouch = p.seat;
  });
  // Rolling friction once the ball is basically resting on the ground.
  if (ball.y >= 8 - SOCCER_BALL_R - 0.03 && Math.abs(ball.vy) < 0.0133) { // Round 98: rest threshold 0.05 x(16/60)
    ball.vy = 0;
    ball.y = 8 - SOCCER_BALL_R;
    ball.vx *= g.ice ? 0.99786 : 0.99177; // Round 98: rolling friction f^(16/60) of 0.992/0.9695
    if (Math.abs(ball.vx) < 0.0027) ball.vx = 0; // Round 98: 0.01 x(16/60)
  }
}
function soccerGoal(room, team) {
  const g = room.game;
  // Endgame rules (Round 41, Bloop Soccer): goals in the last 25s
  // of regulation count DOUBLE; in golden-goal overtime the goal
  // simply wins. A goal whose last touch was a header pop gets the
  // ĐÁNH ĐẦU stamp (status, not extra score).
  const remain = Math.max(0, g.endsAt - now());
  const isDouble = !g.goldenGoal && remain <= 25000;
  g.score[team] = (g.score[team] || 0) + (isDouble ? 2 : 1);
  const scorer = g.lastTouch != null ? playerAt(room, g.lastTouch) : null;
  const header = !!(g.lastHeader && g.lastHeader.seat === g.lastTouch && (g.tickCount - g.lastHeader.tick) <= 24);
  g.goalInfo = { team, by: g.lastTouch, ownGoal: !!scorer && soccerTeam(scorer.seat) !== team, double: isDouble, header, golden: !!g.goldenGoal };
  if (g.goldenGoal) g.goldenScored = true;
  g.remainMs = remain;
  g.phase = 'goal';
  g.endsAt = now() + SOCCER_GOAL_MS;
}
function botBrainSoccer(room, p) {
  const g = room.game;
  const me = g.blobs[p.seat];
  const intent = { x: 0, jump: false, kick: false, dash: false };
  if (!me || !g.ball) return intent;
  // Round 98 BOT RETUNE (logged in ROUND98_NOTES): soccer was the
  // only bot brain re-deciding EVERY tick. At 62.5ms that was a
  // 62.5ms reaction; at 1/60s it became 16.7ms — defenders and the
  // goalie tracked the ball's descent perfectly, every attack died
  // in a sustained mid-air volley at the goal wall (0/16 bot matches
  // finished vs ~1/3 on the 62.5ms build; the ball never crossed
  // |x| 15.3). Soccer bots now use the shared brainCadence like
  // every other game (kho 30 / vua 60 / de 90 ticks): with it, 6/6
  // sampled bot matches finish with sane scores (2-1).
  // Round 100 SUPERSEDED: the cadence is replaced by the SKILL
  // pipeline (botDecide: 50 ms think + react delay + aim/slip
  // error channels, their exact tier values) — see the SKILL
  // block. The retune's lesson is preserved in the acceptance
  // battery: if a tier cannot terminate soccer under the new
  // architecture it is recorded as a GAP, never shipped silently.
  // Round 100: the cadence gate is gone — botDecide owns the
  // timing, and the SKILL look factor scales the ball lead below.
  const ball = g.ball;
  const tm = soccerTeam(p.seat);
  const atk = tm === 'do' ? 1 : -1;
  const isGoalie = !!(g.goalieSeat && g.goalieSeat[tm] === p.seat);
  let tx;
  if (isGoalie) {
    const home = -atk * 15.0;
    tx = home + Math.max(-2.2, Math.min(2.2, (ball.x - home) * 0.3));
    if (Math.abs(ball.x - me.x) < 2.6 && Math.abs(ball.y - me.y) < 3) tx = ball.x; // charge a close ball (Round 88B: 3.2 -> 2.6 — with legitimate finishes replacing the old wall-clip exploit, a goalie that commits at 3.2 smothers every attack; committing later leaves the far corner open more often)
  } else {
    let closest = true;
    room.players.forEach((q) => {
      if (q.seat === p.seat || soccerTeam(q.seat) !== tm) return;
      if (g.goalieSeat && g.goalieSeat[tm] === q.seat) return;
      const qb = g.blobs[q.seat];
      if (qb && Math.hypot(ball.x - qb.x, ball.y - qb.y) < Math.hypot(ball.x - me.x, ball.y - me.y)) closest = false;
    });
    tx = closest ? ball.x + ball.vx * Math.round(27.3 * skillOf(p).look) : ball.x * 0.45 - atk * 2; // Round 98: kho ball-lead 8 ticks -> 30 (same 0.5s). Round 100 FORCE: the lead is now look-scaled for every tier — lead ticks = 27.3 x SKILL.look (de 10, vua 19, kho 30 — the kho value is unchanged, the lower tiers gain their share of prediction instead of none).
  }
  if (Math.abs(tx - me.x) > 0.35) intent.x = Math.sign(tx - me.x);
  const dBall = Math.hypot(ball.x - me.x, ball.y - me.y);
  if (dBall < 2.3 && (g.kickCd[p.seat] || 0) <= 0) {
    const blunder = p.difficulty === 'de' && Math.random() < 0.22;
    const wantFace = blunder ? -atk : atk;
    if ((g.face[p.seat] || 1) === wantFace) intent.kick = true;
    else intent.x = wantFace;
  }
  if (ball.y < me.y - 1.6 && dBall < 2.6 && me.ground) intent.jump = true;
  if (!isGoalie && dBall > 7 && intent.x !== 0 && p.difficulty !== 'de' && Math.random() < 0.00822) intent.dash = true; // Round 98: per-tick roll 1-(1-0.0305)^(16/60)
  g.botIntent[p.seat] = intent;
  return intent;
}
function finishSoccer(room) {
  const g = room.game;
  const d = g.score.do || 0, x = g.score.xanh || 0;
  const winner = d > x ? 'do' : x > d ? 'xanh' : null;
  const entries = room.players.map((p) => {
    const tm = soccerTeam(p.seat);
    return { seat: p.seat, team: tm, points: winner === null ? 150 : tm === winner ? 300 : 50 };
  });
  entries.forEach((e) => { g.points[e.seat] = e.points; });
  g.lastRound = { round: 1, entries, score: { do: d, xanh: x }, winnerTeam: winner };
  endGame(room);
}

// --- Game 25: Ếch Ộp Phiêu Lưu (co-op swallow-carry platformer) ----------
// Frogs are temple-style AABBs in the shared 24 x 24 space. The belly
// rules: B/X edge near a free, non-carrying teammate swallows them
// (they freeze, glued to the carrier); B/X again spits them out ahead
// with a hop. A carrier jumps with FROG_JUMP_CARRY — that boost is
// the whole point: the 5.2u spike strips fit between the solo and
// carrier clearances. Spikes use the temple feet-box test. Crates are
// pushed by contact (they inherit the pusher's run speed) and glide
// on with friction once released, so a crate can be shoved INTO a
// spike strip and hopped across; frogs stand on crates (they join the
// solids list), crates themselves ignore spikes.
function loadFrogChamber(room, idx, t) {
  const g = room.game;
  const L = FROG_LEVELS[idx - 1];
  g.chamber = idx;
  // Round 41 (additive only — the game is a co-op platformer, not
  // the tongue-arcade the old spec imagined): the last fly of each
  // chamber is GOLDEN. Eating it still counts as one fly, and it
  // also restores one team heart.
  g.flies = L.flies.map((f, i) => ({ x: f.x, y: f.y, taken: false, gold: i === L.flies.length - 1 }));
  g.crates = L.crates.map((c) => ({ x: c.x, y: c.y, vx: 0, vy: 0, ground: true }));
  room.players.forEach((p, i) => {
    const st = L.starts[i % L.starts.length];
    const f = g.frogs[p.seat];
    if (!f) return;
    f.x = st.x; f.y = st.y; f.vx = 0; f.vy = 0; f.ground = true; f.belly = null; f.by = null;
    g.wpIdx[p.seat] = 0; g.wpAt[p.seat] = 0;
  });
  g.endsAt = t + FROG_PER_MS;
}
function frogSolids(room) {
  const g = room.game;
  const L = FROG_LEVELS[g.chamber - 1];
  let solids = FROG_WALLS.concat(L.solids);
  (g.crates || []).forEach((c) => { solids = solids.concat([{ x: c.x - 0.6, y: c.y - 0.6, w: 1.2, h: 1.2 }]); });
  return solids;
}
function stepFrog(room, t) {
  const g = room.game;
  if (g.phase === 'frogClear') {
    if (t >= g.endsAt) {
      loadFrogChamber(room, g.chamber + 1, t);
      g.phase = 'frog';
      g.nextTickAt = t + TICK_MS;
      return true;
    }
    return false;
  }
  if (g.phase !== 'frog') return false;
  if (t >= g.endsAt) { finishFrog(room); return true; }
  if (t >= g.nextTickAt) {
    // Catch-up (see stepArena): up to 8 missed ticks, then resync.
    let nCU = 0;
    while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'frog') {
      simulateFrogTick(room);
      if (room.game !== g) return true; // the tick ended the game
      g.nextTickAt += TICK_MS;
      nCU++;
    }
    if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
    return true;
  }
  return false;
}
function frogIntent(room, p) {
  const g = room.game;
  const f = g.frogs[p.seat];
  if (f && f.by != null) return { x: 0, jump: false, gulp: false }; // a passenger has no controls
  if (p.type === 'human') {
    const pad = g.pad[p.seat] || {};
    const prev = g.padPrev[p.seat] || {};
    return {
      x: (pad.r ? 1 : 0) - (pad.l ? 1 : 0),
      // Round 61: held level + buffered press join the raw edges
      // (jump is ground-gated at the consumer; gulp takes its stamp
      // when it fires).
      jump: !!pad.u || !!pad.a || !!pad.y || bufHit(g, p.seat, 'u') || bufHit(g, p.seat, 'a') || bufHit(g, p.seat, 'y'),
      gulp: (!!pad.b && !prev.b) || (!!pad.x && !prev.x) || bufHit(g, p.seat, 'b') || bufHit(g, p.seat, 'x'),
    };
  }
  return botDecide(room, p, () => botBrainFrog(room, p));
}
function crateStep(c, solids) {
  // platStep's axis-separated resolution with the crate's own 0.6 half extents.
  const HW = 0.6, HH = 0.6;
  c.vy = Math.min(PLAT_MAXFALL, c.vy + TEMP_GRAV);
  c.x += c.vx;
  for (const s of solids) {
    if (s.oneWay) continue;
    if (c.x - HW < s.x + s.w && c.x + HW > s.x && c.y - HH < s.y + s.h && c.y + HH > s.y) {
      if (c.vx > 0) c.x = s.x - HW;
      else if (c.vx < 0) c.x = s.x + s.w + HW;
      c.vx = 0;
    }
  }
  const prevFeet = c.y + HH;
  c.y += c.vy;
  c.ground = false;
  for (const s of solids) {
    if (!(c.x - HW < s.x + s.w && c.x + HW > s.x && c.y - HH < s.y + s.h && c.y + HH > s.y)) continue;
    if (c.vy >= 0 && prevFeet <= s.y + 0.05) { c.y = s.y - HH; c.vy = 0; c.ground = true; }
    else if (c.vy < 0 && !s.oneWay) { c.y = s.y + s.h + HH; c.vy = 0; }
  }
}
function simulateFrogTick(room) {
  const g = room.game;
  g.tickCount += 1;
  const L = FROG_LEVELS[g.chamber - 1];
  const staticSolids = FROG_WALLS.concat(L.solids);
  const intents = {};
  room.players.forEach((p) => { intents[p.seat] = frogIntent(room, p); });
  // Crates first: a pushing frog lends its run speed; a released crate
  // glides with friction. Crates then join the frogs' solids list.
  (g.crates || []).forEach((c, ci) => {
    let push = 0;
    room.players.forEach((p) => {
      const f = g.frogs[p.seat]; const it = intents[p.seat];
      if (!f || f.by != null || !it || it.x === 0) return;
      const dx = c.x - f.x;
      if (Math.sign(dx) === it.x && Math.abs(dx) <= 1.25 && Math.abs(f.y - c.y) < 1.1) push = it.x;
    });
    if (push !== 0) c.vx = push * FROG_RUN;
    // SMOOTH3: the glide decrement is acceleration-class — with the
    // release speed halved it must QUARTER (0.03 -> 0.0075) or the
    // glide distance (v^2 / 2a) halves. The 0.015 stop threshold is
    // a velocity and simply halves.
    else if (c.ground) c.vx = Math.abs(c.vx) <= 0.004 ? 0 : c.vx - Math.sign(c.vx) * 0.0005333; // Round 98: glide decrement 0.0075 x(16/60)^2, stop threshold 0.015 x(16/60)
    crateStep(c, staticSolids);
    if (c.y > 10.5) { c.x = L.crates[ci].x; c.y = L.crates[ci].y; c.vx = 0; c.vy = 0; }
  });
  const solids = frogSolids(room);
  room.players.forEach((p) => {
    const f = g.frogs[p.seat];
    if (!f) return;
    const seat = p.seat;
    if (f.by != null) {
      const carrier = g.frogs[f.by];
      if (carrier) { f.x = carrier.x; f.y = carrier.y; }
      return;
    }
    const it = intents[seat];
    if (it.x !== 0) g.face[seat] = it.x;
    if (it.gulp) {
      bufTake(g, seat, 'b'); bufTake(g, seat, 'x');
      if (f.belly != null) {
        const pas = g.frogs[f.belly];
        if (pas) {
          pas.by = null;
          pas.x = f.x + (g.face[seat] || 1) * 1.15;
          pas.y = f.y - 0.3;
          pas.vx = (g.face[seat] || 1) * 0.0666667; // Round 98: launch velocities 0.25/-0.5 x(16/60)
          pas.vy = -0.1333333;
          pas.ground = false;
          const pasP = playerAt(room, f.belly);
          if (pasP && pasP.type === 'bot') {
            g.wpIdx[f.belly] = Math.max(g.wpIdx[f.belly] || 0, g.wpIdx[seat] || 0);
          }
        }
        f.belly = null;
      } else {
        let best = null, bd = 1.7;
        room.players.forEach((q) => {
          if (q.seat === seat) return;
          const qf = g.frogs[q.seat];
          if (!qf || qf.by != null || qf.belly != null) return;
          const d = Math.hypot(qf.x - f.x, qf.y - f.y);
          if (d <= bd) { bd = d; best = q.seat; }
        });
        if (best != null) {
          g.frogs[best].by = seat;
          g.frogs[best].vx = 0; g.frogs[best].vy = 0;
          f.belly = best;
        }
      }
    }
    if (it.jump && f.ground) {
      f.vy = -(f.belly != null ? FROG_JUMP_CARRY : FROG_JUMP);
      f.ground = false;
      bufTake(g, seat, 'u'); bufTake(g, seat, 'a'); bufTake(g, seat, 'y');
    }
    f.vx = it.x * FROG_RUN;
    platStep(f, solids, TEMP_GRAV, PLAT_MAXFALL);
    for (const sp of L.spikes) {
      // Spikes kill only once the feet are essentially ON the strip
      // (within 0.15 of the floor): a frog arcing over the far edge
      // with its feet still high is clearing it, not landing in it.
      // Standing in the strip (feetY = floor top) always dies.
      const inX = f.x + 0.25 > sp.x && f.x - 0.25 < sp.x + sp.w;
      const inFeet = f.y + PLAT_HH > sp.y + sp.h - 0.15;
      if (inX && inFeet) { frogDie(room, seat); break; }
    }
    if (g.frogs[seat] === f && f.y > 10.5) frogDie(room, seat);
  });
  (g.flies || []).forEach((fl) => {
    if (fl.taken) return;
    room.players.forEach((p) => {
      if (fl.taken) return;
      const f = g.frogs[p.seat];
      if (f && f.by == null && Math.hypot(fl.x - f.x, fl.y - f.y) < FROG_EAT_R) {
        fl.taken = true;
        g.fliesEaten = (g.fliesEaten || 0) + 1;
        if (fl.gold) { g.hearts = Math.min(FROG_HEARTS, (g.hearts || 0) + 1); g.goldFlies = (g.goldFlies || 0) + 1; }
      }
    });
  });
  snapshotPad(room);
  if (g.hearts <= 0) { finishFrog(room); return; }
  const allHome = room.players.every((p) => {
    const f = g.frogs[p.seat];
    if (!f) return false;
    if (f.by != null) return true; // a passenger is wherever its carrier is
    return platOverlap(f, L.door);
  });
  if (allHome) {
    g.chambersDone = Math.max(g.chambersDone || 0, g.chamber);
    if (g.chamber >= FROG_LEVELS.length) { finishFrog(room); return; }
    g.phase = 'frogClear';
    g.endsAt = now() + 2000;
  }
}
function frogDie(room, seat) {
  const g = room.game;
  const L = FROG_LEVELS[g.chamber - 1];
  const idx = room.players.findIndex((p) => p.seat === seat);
  const st = L.starts[Math.max(0, idx) % L.starts.length];
  const f = g.frogs[seat];
  if (!f) return;
  // A passenger dies with its carrier: both restart for ONE heart.
  const rider = f.belly;
  f.x = st.x; f.y = st.y; f.vx = 0; f.vy = 0; f.belly = null;
  if (rider != null) {
    const rf = g.frogs[rider];
    if (rf) { rf.by = null; rf.x = st.x + 0.8; rf.y = st.y; rf.vx = 0; rf.vy = 0; }
    const rp = playerAt(room, rider);
    if (rp && rp.type === 'bot') g.wpIdx[rider] = 0;
  }
  const me = playerAt(room, seat);
  if (me && me.type === 'bot') g.wpIdx[seat] = 0;
  g.hearts -= 1;
}
function botBrainFrog(room, p) {
  const g = room.game;
  const f = g.frogs[p.seat];
  const intent = { x: 0, jump: false, gulp: false };
  if (!f || f.by != null) return intent;
  const L = FROG_LEVELS[g.chamber - 1];
  const route = FROG_WP[g.chamber - 1] || [];
  const idx = g.wpIdx[p.seat] || 0;
  if (idx >= route.length) return intent;
  const wp = route[idx];
  const dx = wp.x - f.x;
  const dy = (wp.y != null ? wp.y : f.y) - f.y;
  // Round 100: the timed actions (gulp/spit) are EXECUTION-OBSERVED,
  // not decision-assumed. Under the SKILL pipeline a decided gulp
  // executes reactTicks later; the old brain advanced the route at
  // decide time, so the gulp fired late at the wrong place and the
  // route had already moved on (the carry never happened). The
  // brain now re-issues the gulp while its conditions hold and
  // advances the route only when the effect is visible in state.
  if (wp.swallow && f.belly != null) { g.wpIdx[p.seat] = idx + 1; g.wpAt[p.seat] = 0; return intent; } // the swallow landed — take the carry route
  if (wp.swallow && f.belly == null) {
    // Park at the swallow point until a free teammate is in range to
    // gulp down; a 20s timeout keeps a lone bot from freezing the run.
    if (!g.wpAt[p.seat]) g.wpAt[p.seat] = g.tickCount;
    let mateNear = false;
    room.players.forEach((q) => {
      if (q.seat === p.seat) return;
      const qf = g.frogs[q.seat];
      if (qf && qf.by == null && qf.belly == null && Math.hypot(qf.x - f.x, qf.y - f.y) <= 1.7) mateNear = true;
    });
    if (mateNear && Math.abs(dx) < 1.2) { intent.gulp = true; return intent; }
    if (g.tickCount - (g.wpAt[p.seat] || 0) > 320) { g.wpIdx[p.seat] = idx + 1; g.wpAt[p.seat] = 0; return intent; }
    if (Math.abs(dx) >= 0.45) intent.x = Math.sign(dx);
    return intent;
  }
  if (wp.spit && f.belly == null && Math.abs(dx) < 0.6) { g.wpIdx[p.seat] = idx + 1; return intent; } // the spit landed — route on
  if (wp.spit && f.belly != null && f.ground && Math.abs(dx) < 0.6) {
    intent.gulp = true;
    return intent;
  }
  if (Math.abs(dx) < 0.45 && (wp.y == null || Math.abs(dy) < 0.8)) { g.wpIdx[p.seat] = idx + 1; return intent; }
  intent.x = Math.abs(dx) > 0.3 ? Math.sign(dx) : 0;
  if (f.ground && intent.x !== 0) {
    if (wp.y != null && dy < -0.8 && Math.abs(dx) < 3.0) intent.jump = true;
    else {
      // Hazard probe: jump as the near edge of a spike strip comes
      // underfoot — a carrying bot leaves it later (0.5) because its
      // boosted jump needs the latest safe takeoff. Round 100: the
      // SKILL pipeline executes the jump reactTicks AFTER this
      // decision, so the decision lead grows by react x run speed —
      // the EXECUTION point stays at the tuned base lead (a vua
      // carry jump decided at 1.03 still takes off at 0.6). Without
      // the compensation the reaction delay eats the whole lead
      // and the carrier walks into the strip (r100-frog-diag2).
      const lead = (f.belly != null ? 0.6 : 1.15) + skillOf(p).reactTicks * FROG_RUN;
      for (const sp of L.spikes) {
        const edge = intent.x > 0 ? sp.x : sp.x + sp.w;
        const dist = (edge - f.x) * intent.x;
        if (dist > 0 && dist < lead && f.y + PLAT_HH > sp.y - 1.2) { intent.jump = true; break; }
      }
    }
  }
  return intent;
}
function finishFrog(room) {
  const g = room.game;
  const done = g.chambersDone || 0;
  const flies = g.fliesEaten || 0;
  let tier = 'none';
  if (done >= FROG_LEVELS.length && flies >= FROG_LEVELS.length * 3) tier = 'vang';
  else if (done >= FROG_LEVELS.length) tier = 'bac';
  else if (done >= 1) tier = 'dong';
  finishCoop(room, flies, tier, 'con ruồi');
}

// --- Game 26: Đại Bác Căn Góc (turn-based artillery) ----------------------
// One cannon takes the whole 'aim' phase (30s): its owner sweeps
// angle/power with the pad (2.5 deg / 3 power per tick), flips with
// X, fires with A; an idle human simply passes. Bots solve the
// ballistic equation (ignoring wind), walk their correction from
// their last landing offset, then add difficulty error. The boom
// carves the heightmap in a circle and every cannon settles onto the
// new surface; falling out of the world never happens (the carve is
// capped), so elimination is HP-only. Placement: survivors by HP,
// then reverse elimination order — all through placementAt().
function cannonColAt(x) { return Math.max(0, Math.min(CANNON_COLS - 1, Math.floor((x + 16) / 0.2))); }
function cannonNextTurn(room, t, afterSeat) {
  const g = room.game;
  const seats = room.players.map((p) => p.seat).sort((a, b) => a - b);
  let next = null;
  if (afterSeat == null) next = seats.find((s) => g.cannons[s] && g.cannons[s].alive);
  else {
    const i = seats.indexOf(afterSeat);
    for (let k = 1; k <= seats.length; k++) {
      const s = seats[(i + k) % seats.length];
      if (g.cannons[s] && g.cannons[s].alive) { next = s; break; }
    }
  }
  g.turnSeat = next;
  g.turnNo = (g.turnNo || 0) + 1;
  // Sudden death (Round 41): from turn 13 on, every turn start
  // drains 5 HP from every living tank — campers cannot stall.
  if (g.turnNo > 12 && next != null) {
    let aliveN = 0;
    room.players.forEach((p) => {
      const c = g.cannons[p.seat];
      if (!c || !c.alive) return;
      c.hp -= 5;
      if (c.hp <= 0) { c.alive = false; c.hp = 0; g.elimOrder.push(p.seat); }
      else aliveN += 1;
    });
    if (aliveN <= 1) { finishCannon(room); return; }
    if (next != null && (!g.cannons[next] || !g.cannons[next].alive)) { cannonNextTurn(room, t, next); return; }
  }
  g.wind = randInt(-6, 6);
  g.phase = 'aim';
  g.endsAt = t + CANNON_AIM_MS;
  g.nextTickAt = t + TICK_MS;
  const cp = next != null ? playerAt(room, next) : null;
  g.botFireAt = cp && cp.type === 'bot' ? t + Math.round(rand(1000, 2000)) : 0;
  snapshotPad(room);
}
function cannonFire(room, seat) {
  const g = room.game;
  const c = g.cannons[seat];
  if (!c || !c.alive) return;
  const shooter = playerAt(room, seat);
  let kind = (shooter && shooter.type === 'bot') ? 'std' : ((g.weaponSel || {})[seat] || 'std');
  if (kind !== 'std') {
    if (!g.ammo[seat] || (g.ammo[seat][kind] || 0) <= 0) kind = 'std';
    else { g.ammo[seat][kind] -= 1; g.weaponSel[seat] = 'std'; }
  }
  const rad = (c.angle * Math.PI) / 180;
  const v = Math.max(4, c.power) / 100 * BALLISTICS.maxV;
  const dx = c.face * Math.cos(rad), dy = -Math.sin(rad);
  g.shell = {
    x: Math.round((c.x + dx * 1.0) * 1000) / 1000,
    y: Math.round((c.y - 0.4 + dy * 1.0) * 1000) / 1000,
    vx: dx * v, vy: dy * v, by: seat, kind, trail: [], born: now(),
  };
  g.phase = 'shell';
  g.nextTickAt = now() + TICK_MS;
}
function stepCannon(room, t) {
  const g = room.game;
  if (g.phase === 'aim') {
    if (t >= g.matchEndsAt) { finishCannon(room); return true; }
    const seat = g.turnSeat;
    const c = seat != null ? g.cannons[seat] : null;
    if (!c || !c.alive) { cannonNextTurn(room, t, seat); return true; }
    const cp = playerAt(room, seat);
    if (cp && cp.type === 'bot') {
      if (t >= g.botFireAt) { cannonBotAim(room, cp); cannonFire(room, seat); return true; }
      return false;
    }
    if (t >= g.endsAt) { cannonNextTurn(room, t, seat); return true; } // idle: the turn passes
    if (t >= g.nextTickAt) {
      // Catch-up (see stepArena): a held pad applies once per missed
      // tick, up to 4 — exactly what four on-time ticks would do.
      // Edges still fire once: padPrev tracks the pad after the first
      // sub-tick, so the A fire / X flip cannot repeat inside the loop.
      let nCU = 0;
      while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'aim') {
        const pad = g.pad[seat] || {};
        const prev = g.padPrev[seat] || {};
        if (pad.u) c.angle = Math.min(85, c.angle + 0.4666667); // Round 98: aim rate 1.75/tick x(16/60) (same 105 deg/s) // Round 44: faster aim
        if (pad.d) c.angle = Math.max(5, c.angle - 0.4666667);
        if (pad.l) c.power = Math.max(0, c.power - 0.5866667); // Round 98: power rate 2.2/tick x(16/60) (same 132/s)
        if (pad.r) c.power = Math.min(100, c.power + 0.5866667);
        if (pad.x && !prev.x) c.face = -c.face;
        if (pad.y && !prev.y) {
          // Y cycles the weapon hand to the next kind still in ammo.
          const order = ['std', 'cluster', 'dig', 'dirt', 'mega'];
          let cur = order.indexOf((g.weaponSel || {})[seat] || 'std');
          for (let k = 1; k <= order.length; k++) {
            const cand = order[(cur + k) % order.length];
            if (cand === 'std' || ((g.ammo[seat] || {})[cand] || 0) > 0) { g.weaponSel[seat] = cand; break; }
          }
        }
        g.padPrev[seat] = Object.assign({}, pad);
        g.nextTickAt += TICK_MS;
        nCU++;
        if (pad.a && !prev.a) { cannonFire(room, seat); return true; }
      }
      if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
      return true;
    }
    return false;
  }
  if (g.phase === 'shell') {
    if (t >= g.nextTickAt) {
      // Catch-up (see stepArena): up to 8 missed ticks, then resync.
      let nCU = 0;
      while (nCU < subCapNow && t >= g.nextTickAt && g.phase === 'shell') {
        simulateShellTick(room);
        if (room.game !== g) return true; // the tick ended the game
        g.nextTickAt += TICK_MS;
        nCU++;
      }
      if (g.nextTickAt <= t) g.nextTickAt = t + TICK_MS; // resync the remaining backlog
      return true;
    }
    return false;
  }
  if (g.phase === 'boom') {
    if (t >= g.endsAt) {
      const alive = room.players.filter((p) => g.cannons[p.seat] && g.cannons[p.seat].alive);
      if (alive.length <= 1 || t >= g.matchEndsAt) { finishCannon(room); return true; }
      cannonNextTurn(room, t, g.turnSeat);
      return true;
    }
    return false;
  }
  return false;
}
function simulateShellTick(room) {
  const g = room.game;
  const sh = g.shell;
  if (!sh) { g.phase = 'aim'; return; }
  const B = BALLISTICS;
  const dt = 1 / B.sub;
  for (let i = 0; i < B.sub; i++) {
    sh.vy += B.grav * dt;
    sh.vx += g.wind * B.windK * dt;
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    let direct = false;
    room.players.forEach((p) => {
      const c = g.cannons[p.seat];
      if (c && c.alive && Math.hypot(sh.x - c.x, sh.y - (c.y - 0.4)) < 0.85) direct = true;
    });
    if (direct) { resolveBoom(room, sh.x, sh.y); return; }
    if (sh.x < -16.6 || sh.x > 16.6) { // sailed out of the world: no boom
      g.shell = null;
      g.boomFx = null;
      g.phase = 'boom';
      g.endsAt = now() + 300;
      return;
    }
    if (sh.y >= g.heights[cannonColAt(sh.x)]) { resolveBoom(room, sh.x, g.heights[cannonColAt(sh.x)]); return; }
  }
  sh.trail.push({ x: Math.round(sh.x * 100) / 100, y: Math.round(sh.y * 100) / 100 });
  if (sh.trail.length > 300) sh.trail = sh.trail.slice(-300); // Round 98: trail cap 80 ticks x3.75 (same ~5s of flight)
  if (now() - sh.born > 12000) {
    g.shell = null;
    g.boomFx = null;
    g.phase = 'boom';
    g.endsAt = now() + 300;
  }
}
// Weapon hand (Round 41, Pocket Tanks compressed): standard is
// infinite; cluster/dig/dirt/mega are limited per match. Y cycles the
// hand during aim; the phone picks directly (setWeapon).
const CANNON_WEAPONS = {
  std: { blastR: 2.2, dmgMax: 60 },
  cluster: { blastR: 1.5, dmgMax: 36 },
  dig: { blastR: 3.3, dmgMax: 24 },
  dirt: { blastR: 2.6, dmgMax: 0 },
  mega: { blastR: 4.2, dmgMax: 102 },
};
const CANNON_AMMO_START = { cluster: 2, dig: 2, dirt: 1, mega: 1 };
function resolveBoom(room, ix, iy) {
  const g = room.game;
  const B = BALLISTICS;
  const by = g.shell ? g.shell.by : null;
  const kind = (g.shell && g.shell.kind) || 'std';
  const W = CANNON_WEAPONS[kind] || CANNON_WEAPONS.std;
  const hits = {};
  const oldY = {};
  room.players.forEach((p) => { const c = g.cannons[p.seat]; if (c) oldY[p.seat] = c.y; });
  const boomAt = (bx, by2, R, dmgMax, carve) => {
    room.players.forEach((p) => {
      const c = g.cannons[p.seat];
      if (!c || !c.alive) return;
      const d = Math.hypot(bx - c.x, by2 - (c.y - 0.4));
      if (d < R) {
        const dmg = Math.round(dmgMax * (1 - d / R));
        if (dmg > 0) {
          hits[p.seat] = (hits[p.seat] || 0) + dmg;
          c.hp -= dmg;
          if (by != null && by !== p.seat) g.dmgDealt[by] = (g.dmgDealt[by] || 0) + dmg;
        }
      }
    });
    if (carve > 0) {
      for (let i = 0; i < CANNON_COLS; i++) {
        const cx = -16 + (i + 0.5) * 0.2;
        const dx = Math.abs(cx - bx);
        if (dx < R) {
          const depth = Math.sqrt(R * R - dx * dx);
          const target = Math.min(7.6, by2 + depth);
          if (target > g.heights[i]) g.heights[i] = Math.round(target * 100) / 100;
        }
      }
    } else if (carve < 0) {
      // Dirt shell: RAISE the ground — build a mound, bury a lane,
      // lift yourself out of a crater.
      for (let i = 0; i < CANNON_COLS; i++) {
        const cx = -16 + (i + 0.5) * 0.2;
        const dx = Math.abs(cx - bx);
        if (dx < R) {
          const depth = Math.sqrt(R * R - dx * dx);
          const target = Math.max(-7.6, by2 - depth);
          if (target < g.heights[i]) g.heights[i] = Math.round(target * 100) / 100;
        }
      }
    }
  };
  if (kind === 'cluster') {
    // Three bursts in a row along the ground line.
    [-1.3, 0, 1.3].forEach((off) => {
      const bx = Math.max(-15.8, Math.min(15.8, ix + off));
      boomAt(bx, g.heights[cannonColAt(bx)], W.blastR, W.dmgMax, 1);
    });
  } else if (kind === 'dirt') {
    boomAt(ix, iy, W.blastR, 0, -1);
  } else {
    boomAt(ix, iy, W.blastR, W.dmgMax, 1);
  }
  // Mega kick: the blast physically throws tanks sideways.
  if (kind === 'mega') {
    room.players.forEach((p) => {
      const c = g.cannons[p.seat];
      if (!c || !c.alive) return;
      const d = Math.hypot(ix - c.x, iy - (c.y - 0.4));
      if (d < W.blastR) {
        const push = (1 - d / W.blastR) * 2.4 * (c.x === ix ? 1 : Math.sign(c.x - ix));
        c.x = Math.round(Math.max(-15.5, Math.min(15.5, c.x + push)) * 100) / 100;
        c.col = cannonColAt(c.x);
      }
    });
  }
  room.players.forEach((p) => {
    const c = g.cannons[p.seat];
    if (!c || !c.alive) return;
    c.y = g.heights[c.col];
    // Fall damage: a tank dropped more than 3u by carved terrain
    // takes (drop - 3) x 8 — craters are weapons, not just scenery.
    const drop = c.y - (oldY[p.seat] || c.y);
    if (drop > 3 && c.hp > 0) {
      const fd = Math.round((drop - 3) * 8);
      c.hp -= fd;
      hits[p.seat] = (hits[p.seat] || 0) + fd;
      if (by != null && by !== p.seat) g.dmgDealt[by] = (g.dmgDealt[by] || 0) + fd;
    }
    if (c.hp <= 0) {
      c.alive = false;
      c.hp = 0;
      g.elimOrder.push(p.seat);
    }
  });
  g.lastImpact = { x: Math.round(ix * 100) / 100, y: Math.round(iy * 100) / 100, by };
  g.boomFx = { x: g.lastImpact.x, y: g.lastImpact.y, hits, at: now() };
  g.shell = null;
  g.phase = 'boom';
  g.endsAt = now() + CANNON_BOOM_MS;
}
function cannonBotAim(room, p) {
  const g = room.game;
  const c = g.cannons[p.seat];
  if (!c) return;
  let tgt = null, td = 1e9;
  room.players.forEach((q) => {
    if (q.seat === p.seat) return;
    const qc = g.cannons[q.seat];
    if (qc && qc.alive && Math.abs(qc.x - c.x) < td) { td = Math.abs(qc.x - c.x); tgt = qc; }
  });
  if (!tgt) return;
  const B = BALLISTICS;
  const ox = c.x, oy = c.y - 0.4;
  const R = Math.abs(tgt.x - ox), dy = (tgt.y - 0.4) - oy; // +dy: the target sits lower
  let solved = null;
  for (const deg of [45, 55, 65, 35]) {
    const rad = (deg * Math.PI) / 180;
    const denom = Math.cos(rad) * Math.cos(rad) * (dy + R * Math.tan(rad));
    if (denom <= 0.01) continue;
    const v2 = (0.5 * B.grav * R * R) / denom;
    if (v2 <= 0) continue;
    const v = Math.sqrt(v2);
    if (v <= B.maxV * 1.02) { solved = { angle: deg, v }; break; }
  }
  if (!solved) solved = { angle: 45, v: B.maxV };
  let angle = solved.angle;
  let power = Math.max(4, Math.min(100, Math.round((solved.v / B.maxV) * 100)));
  // Shot-walking: correct by my last shot's landing offset (the
  // memory is only honoured against the same intended target area).
  const li = g.lastImpact;
  if (li && li.by === p.seat && p.difficulty !== 'de') {
    const off = li.x - tgt.x;
    const fix = p.difficulty === 'kho' ? 1 : 0.5;
    power = Math.max(4, Math.min(100, Math.round(power - off * 2.2 * fix)));
  }
  const err = p.difficulty === 'kho' ? [2, 3] : p.difficulty === 'vua' ? [5, 6] : [10, 12];
  angle = Math.max(5, Math.min(85, angle + rand(-err[0], err[0])));
  power = Math.max(4, Math.min(100, power + rand(-err[1], err[1])));
  c.face = tgt.x >= c.x ? 1 : -1;
  c.angle = Math.round(angle * 10) / 10;
  c.power = Math.round(power);
}
function finishCannon(room) {
  const g = room.game;
  const aliveRanked = room.players.filter((p) => g.cannons[p.seat] && g.cannons[p.seat].alive)
    .sort((a, b) => (g.cannons[b.seat].hp - g.cannons[a.seat].hp)
      || ((g.dmgDealt[b.seat] || 0) - (g.dmgDealt[a.seat] || 0)) || (a.seat - b.seat));
  const elimRanked = g.elimOrder.slice().reverse().map((seat) => playerAt(room, seat)).filter(Boolean);
  const ranking = aliveRanked.concat(elimRanked);
  const entries = ranking.map((p, i) => ({
    seat: p.seat, points: placementAt(i),
    hp: Math.max(0, g.cannons[p.seat].hp), dmgDealt: g.dmgDealt[p.seat] || 0, alive: g.cannons[p.seat].alive,
  }));
  entries.forEach((e) => { g.points[e.seat] = (g.points[e.seat] || 0) + e.points; });
  g.lastRound = { round: 1, entries };
  endGame(room);
}

function blobsView(room) {
  const g = room.game;
  const out = {};
  room.players.forEach((p) => {
    const b = g.blobs ? g.blobs[p.seat] : null;
    if (b) { out[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, vx: b.vx || 0, vy: b.vy || 0 }; if (b.out) out[p.seat].o = 1; if (p.type === 'human') out[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
  });
  return out;
}
function facingView(room) {
  const g = room.game;
  const out = {};
  room.players.forEach((p) => {
    const f = g.facing ? g.facing[p.seat] : null;
    if (f) out[p.seat] = { x: Math.round(f.x * 100) / 100, y: Math.round(f.y * 100) / 100 };
  });
  return out;
}
function shellsView(room) {
  const g = room.game;
  return (g.shells || []).map((s) => ({ id: s.id, x: Math.round(s.x * 100) / 100, y: Math.round(s.y * 100) / 100, vx: s.vx, vy: s.vy }));
}

function gameView(room, role, seat, t) {
  const g = room.game;
  const v = {
    id: g.id, name: GAMES[g.id].name, round: g.round, totalRounds: g.totalRounds,
    phase: g.phase, endsAt: g.endsAt, finalRound: isFinalRound(g), points: g.points, lastRound: g.lastRound,
  };
  if (g.id === 'do-vui') {
    if (g.phase === 'question' || g.phase === 'reveal') {
      v.question = g.current.q; v.options = g.current.options; v.double = g.double ? 1 : 0;
      const answered = {};
      room.players.forEach((p) => {
        if (p.type === 'human') answered[p.seat] = !!g.inputs[p.seat];
        else { const plan = g.botPlan[p.seat]; answered[p.seat] = !!plan && plan.at <= t; }
      });
      v.answered = answered;
    }
    if (g.phase === 'reveal') v.reveal = g.reveal;
    if (seat) { const inp = g.inputs[seat]; v.mine = inp ? inp.choice : null; v.myStreak = g.streaks[seat] || 0; }
  } else if (g.id === 'day-ra') {
    v.arenaR = g.arenaR;
    v.roundWins = g.roundWins || {}; // Round 100 FORCE: sumo round-win tally is the match score now
    v.roundTarget = SUMO_TARGET; // Round 102: the win condition the page's round label states in words (the match has no fixed round total — rounds replay until a seat reaches this tally, so "Vòng N/1" read as corrupt data)
    v.pillar = g.pillar || 0;
    v.arenaVariant = g.arenaVariant || 0;
    v.layoutName = ['Cổ điển', 'Vòng nhỏ', 'Trụ giữa', 'Trụ lớn', 'Chảo lửa', 'Bão lửa'][g.arenaVariant || 0];
    v.blobs = {};
    room.players.forEach((p) => {
      const b = g.blobs ? g.blobs[p.seat] : null;
      if (b) { v.blobs[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, vx: b.vx || 0, vy: b.vy || 0 , o: b.out ? 1 : 0 }; if (p.type === 'human') v.blobs[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
    });
  } else if (g.id === 'ne-dan') {
    v.arenaR = ARENA_R0;
    v.blobs = {};
    room.players.forEach((p) => {
      const b = g.blobs ? g.blobs[p.seat] : null;
      if (b) { v.blobs[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, air: (b.air || 0) > 0, vx: b.vx || 0, vy: b.vy || 0 }; if (p.type === 'human') v.blobs[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
    });
    v.lasers = (g.lasers || []).map((L) => ({ id: L.id, axis: L.axis, pos: L.pos, kind: L.kind, state: L.state, track: L.track || 0 }));
    v.star = g.star ? { x: g.star.x, y: g.star.y } : null;
    v.storm = g.tickCount > 1440;
    v.layoutName = ['Cổ điển', 'Dồn dập', 'Chớp nhoáng', 'Song tia', 'Mưa tia'][g.dodgeVar || 0];
  } else if (g.id === 'cuop-sao') {
    v.arenaR = ARENA_R0;
    v.blobs = {};
    room.players.forEach((p) => {
      const b = g.blobs ? g.blobs[p.seat] : null;
      if (b) { v.blobs[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, vx: b.vx || 0, vy: b.vy || 0 }; if (p.type === 'human') v.blobs[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
    });
    v.stars = (g.stars || []).map((s) => ({ id: s.id, x: s.x, y: s.y, gold: s.gold }));
    v.starStorm = g.stealVar === 4 || g.tickCount > 880;
    v.layoutName = ['Cổ điển', 'Sao bay', 'Mưa sao', 'Sao trôi', 'Bão sao'][g.stealVar || 0];
    v.banked = g.banked;
    if (seat) v.mine = g.banked[seat] || 0;
  } else if (g.id === 'giu-vuong-mien') {
    v.arenaR = ARENA_R0;
    v.blobs = {};
    room.players.forEach((p) => {
      const b = g.blobs ? g.blobs[p.seat] : null;
      if (b) { v.blobs[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, vx: b.vx || 0, vy: b.vy || 0 }; if (p.type === 'human') v.blobs[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
    });
    v.hold = g.hold;
    v.crown = g.crown ? { holder: g.crown.holder, x: Math.round(g.crown.x * 100) / 100, y: Math.round(g.crown.y * 100) / 100, rush: g.crown.rush ? 1 : 0 } : null;
    v.layoutName = 'Cổ điển';
    if (seat) { v.mine = g.hold[seat] || 0; v.myCrown = !!g.crown && g.crown.holder === seat; }
  } else if (g.id === 'chung-mot-than') {
    v.arenaR = ARENA_R0;
    v.owners = g.owners;
    v.shared = g.shared ? { x: Math.round(g.shared.x * 100) / 100, y: Math.round(g.shared.y * 100) / 100, vx: g.shared.vx || 0, vy: g.shared.vy || 0 } : null;
    v.star = g.star ? { x: g.star.x, y: g.star.y } : null;
    v.hearts = g.hearts;
    v.checks = g.checks;
    v.walls = g.mazeWalls || null;
    v.layoutName = ['Cổ điển', 'Rào chữ thập', 'Đường xoáy', 'Rào chữ T', 'Cột so le', 'Ốc đảo', 'Xoắn ốc'][g.mazeVar || 0];
    v.swapFlash = g.swapFlashUntil > g.tickCount ? 1 : 0;
    v.crashSeats = g.lastCrash && g.lastCrash.until > g.tickCount ? g.lastCrash.seats : null;
    v.balls = (g.balls || []).map((b) => ({ x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, vx: Math.round(b.vx * 100) / 100, vy: Math.round(b.vy * 100) / 100 }));
    if (seat) v.myDirs = ['u', 'r', 'd', 'l'].filter((d) => g.owners && g.owners[d] === seat);
  } else if (g.id === 'day-hop') {
    v.arenaR = ARENA_R0;
    v.blobs = {};
    room.players.forEach((p) => {
      const b = g.blobs ? g.blobs[p.seat] : null;
      if (b) { v.blobs[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive, vx: b.vx || 0, vy: b.vy || 0 }; if (p.type === 'human') v.blobs[p.seat].pm = padMask(g.pad && g.pad[p.seat]); }
    });
    v.crate = g.crate ? { x: g.crate.x, y: g.crate.y, vx: g.crate.vx || 0, vy: g.crate.vy || 0 } : null;
    v.goal = g.goal;
    v.walls = g.walls;
    v.layout = g.layout;
    v.layoutCount = BOX_LAYOUTS.length;
    v.deliveries = g.deliveries;
    v.crateStuck = !!g.crateStuck;
    v.parBeaten = g.parBeaten || 0;
    v.parFlash = g.tickCount - (g.lastParAt || -999) < 180; // Round 98: 48 ticks x3.75 (same 3s)
    v.resetFlash = g.tickCount - (g.resetFlashAt || -999) < 48;
    v.phaseDur = BOX_MS;
  } else if (g.id === 'cheo-thuyen') {
    const el = Math.max(0, t - g.rowStart);
    v.distance = Math.round(g.distance * 10) / 10;
    v.course = ROW_COURSE;
    v.perfect = ROW_PERFECT;
    v.beat = Math.min(ROW_BEATS, Math.floor(el / ROW_BEAT_MS) + 1);
    v.beats = ROW_BEATS;
    v.rowStart = g.rowStart;
    v.nextBeatAt = Math.min(g.endsAt, g.rowStart + (Math.floor(el / ROW_BEAT_MS) + 1) * ROW_BEAT_MS);
    v.hits = g.hits;
    v.splash = g.splash;
    v.sprint = g.distance >= ROW_COURSE * 0.8;
    v.syncFlash = !!g.lastSyncAt && (t - g.lastSyncAt) < 900;
    v.syncCount = g.syncCount || 0;
    if (seat) { v.mine = g.hits[seat] || 0; v.mySplash = g.splash[seat] || 0; }
  } else if (g.id === 'xe-tank') {
    v.arenaR = ARENA_R0;
    v.blobs = blobsView(room);
    v.facing = facingView(room);
    v.blocks = g.tankBlocks || TANK_BLOCKS;
    v.layoutName = ['Cổ điển', 'Mê cung', 'Pháo đài', 'Kho gỗ', 'Đại mê cung', 'Chữ thập', 'Hai hào', 'Mê cung kép'][g.tankLayout || 0];
    v.tankLayout = g.tankLayout || 0;
    v.shells = shellsView(room);
  } else if (g.id === 'dat-bom') {
    v.arenaR = ARENA_R0;
    v.blobs = blobsView(room);
    v.hard = g.hardCells;
    v.bomLayout = g.bomLayout || 0;
    v.layoutName = ['Cổ điển', 'Lệch cột', 'Sân mở', 'Vòng vây', 'Xương cá', 'Kim tự tháp', 'Hành lang', 'Chữ thập'][g.bomLayout || 0];
    v.soft = g.softCells;
    v.doom = (g.doomCells || []).map(([c, r]) => ({ id: c + ',' + r, x: bomCellX(c), y: bomCellY(r) }));
    v.bombs = (g.bombs || []).map((b) => ({ id: b.id, x: b.x, y: b.y, left: Math.max(0, (b.boomTick - g.tickCount) * TICK_MS), cells: blastCells(room, b) })); // Round 76: cells = the blast cross, drawn as a faint preview so deaths are readable
    v.blasts = (g.blasts || []).filter((bl) => bl.until > t).map((bl) => ({ cells: bl.cells }));
    v.items = (g.items || []).map((it) => ({ id: it.id, kind: it.kind, x: it.x, y: it.y }));
    v.stats = g.stats || {};
  } else if (g.id === 'ma-soi') {
    // SECRECY (hard rule, asserted in tests by string search): before
    // the wolfEnd phase NO view — host or player — may carry another
    // player's role or any night choice. Public facts only: who is
    // alive, the death record (roles are public FROM DEATH ON), the
    // day's chat, vote-cast flags, and after the vote the tally + the
    // execution. A phone additionally sees ONLY its own private kit:
    // its role; a wolf sees the pack list + pack votes-in count; the
    // guard its own pick; the seer its own notes; the witch (once the
    // pack has locked) the victim + her own potion state. Death cuts
    // a phone back to its role card + public facts.
    const w = g.wolf;
    v.phaseDur = g.phase === 'night' ? WOLF_NIGHT_MS : g.phase === 'dawn' ? WOLF_DAWN_MS
      : g.phase === 'discuss' ? WOLF_DISCUSS_MS : g.phase === 'vote' ? WOLF_VOTE_MS
      : g.phase === 'execute' ? WOLF_EXEC_MS : g.phase === 'hunterShot' ? WOLF_HUNTER_MS : WOLF_END_MS;
    v.night = g.round;
    // The Hunter is public from death on (like every death record):
    // everyone may know WHO is about to shoot; the target stays secret
    // until the shot lands (it resolves in the same action).
    v.hunterSeat = w && g.phase === 'hunterShot' ? w.pendingHunter : null;
    v.lastShot = w ? w.lastShot : null;
    v.aliveMap = {};
    room.players.forEach((p) => { v.aliveMap[p.seat] = w ? !!w.alive[p.seat] : true; });
    v.deadList = w ? w.deaths.map((d) => ({ seat: d.seat, role: d.role, cause: d.cause, night: d.night })) : [];
    v.dawnDeaths = w ? w.dawnDeaths.map((d) => ({ seat: d.seat, role: d.role })) : [];
    v.wolfCount = w ? room.players.filter((p) => w.roles[p.seat] === 'soi').length : 0;
    if (g.phase === 'discuss' || g.phase === 'vote' || g.phase === 'execute' || g.phase === 'wolfEnd') v.chatLog = g.chatLog || [];
    if (g.phase === 'vote') {
      v.voted = {};
      room.players.forEach((p) => { v.voted[p.seat] = g.votes[p.seat] != null; });
    }
    if (g.phase === 'execute' || g.phase === 'wolfEnd') { v.exec = w.exec; v.voteTally = w.voteTally || {}; }
    if (g.phase === 'wolfEnd') { v.winner = w.winner; v.roles = Object.assign({}, w.roles); }
    if (seat && w) {
      v.myRole = w.roles[seat];
      v.myAlive = !!w.alive[seat];
      if (w.alive[seat]) {
        if (w.roles[seat] === 'soi') {
          v.wolfTeam = room.players.filter((p) => w.roles[p.seat] === 'soi').map((p) => p.seat);
          v.myWolfVote = w.wolfVotes[seat] != null ? w.wolfVotes[seat] : null;
          v.wolfVotesIn = Object.keys(w.wolfVotes).length;
        } else if (w.roles[seat] === 'bao-ve') {
          v.myGuardPick = w.guardPick;
          v.myGuardLast = w.guardLast;
        } else if (w.roles[seat] === 'tien-tri') {
          v.mySeerPick = w.seerPick;
          const notes = w.seerNotes[seat] || {};
          v.mySeerNotes = Object.keys(notes).map((s) => ({ seat: +s, wolf: !!notes[s] }));
        } else if (w.roles[seat] === 'phu-thuy') {
          v.mySaveLeft = w.saveLeft;
          v.myPoisonLeft = w.poisonLeft;
          v.myWitchSave = w.witch.save;
          v.myWitchPoison = w.witch.poison;
          v.myWitchDone = w.witch.done;
          v.wolvesIn = wolfWolvesIn(room);
          v.myVictim = v.wolvesIn ? wolfVictim(room) : null;
        }
      }
    }
  } else if (g.id === 'ca-ngua') {
    const ng = g.ng;
    v.phaseDur = NGUA_TURN_MS;
    v.board = { loop: NGUA_LOOP, stretch: NGUA_STRETCH, stable: NGUA_STABLE, safe: Array.from(NGUA_SAFE) };
    v.horses = ng ? ng.horses : {};
    v.boards = ng ? ng.boards : {};
    v.turn = ng ? ng.turn : null;
    v.dice = ng ? ng.dice : null;
    v.winner = ng ? ng.winner : null;
    v.last = ng ? ng.last : null;
    v.log = ng ? ng.log : [];
    v.progress = {};
    if (ng) room.players.forEach((p) => { v.progress[p.seat] = nguaProgress(room, p.seat); });
    if (seat) {
      v.myTurn = !!ng && ng.turn === seat;
      v.myLegal = (ng && g.phase === 'pick' && ng.turn === seat)
        ? ng.legal.map((h) => ({ horse: h, hint: nguaHint(room, seat, h), from: ng.horses[seat][h] }))
        : [];
    }
  } else if (g.id === 'dua-may-bay') {
    v.planes = {}; v.gatesMap = {}; v.gatesDone = {};
    v.layoutName = ['Cổ điển', 'Nhiều mây', 'Cổng xa', 'Bão tố', 'Mây dày', 'Siêu bão'][g.flyVar || 0];
    if (g.blobs) room.players.forEach((p) => { const b = g.blobs[p.seat]; if (b) { v.planes[p.seat] = { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, vx: b.vx || 0, vy: b.vy || 0, gates: b.gates, boost: Math.round(b.boost), stun: b.stun || 0, fin: b.fin || 0 }; v.gatesDone[p.seat] = b.gates; } });
    if (g.fly) { v.clouds = g.fly.clouds; room.players.forEach((p) => { if (g.fly.gates[p.seat]) v.gatesMap[p.seat] = g.fly.gates[p.seat]; }); v.finOrder = g.fly.finOrder; v.rings = g.fly.rings || []; v.leadSeat = g.fly.leadSeat || null;
      v.positions = room.players.map((p) => p.seat).sort((a, b2) => flyCourseDist(room, b2) - flyCourseDist(room, a)); }
    v.blobs = v.planes;
    if (seat) v.myGate = g.fly ? g.fly.gates[seat] : null;
  } else if (g.id === 'co-vua') {
    const ch = g.ch;
    v.phaseDur = CHESS_TURN_MS;
    v.board = ch ? ch.board : null;
    v.turn = ch ? ch.turn : null;
    v.colors = ch ? ch.colors : {};
    v.lastMove = ch ? ch.lastMove : null;
    v.capByW = ch ? ch.capByW : [];
    v.capByB = ch ? ch.capByB : [];
    v.result = ch ? ch.result : null;
    v.log = ch ? ch.log.slice(-14) : [];
    v.check = ch && !ch.result ? chessAttacked(ch.board, chessKingSq(ch.board, ch.colors[ch.turn]), chessOpp(ch.colors[ch.turn])) : false;
    if (seat) {
      v.myColor = ch ? ch.colors[seat] : null;
      v.myLegal = (ch && g.phase === 'chess' && ch.turn === seat)
        ? chessLegal(ch.board, ch.colors[seat], ch.castling, ch.ep).map((m) => ({ from: m.from, to: m.to, promo: m.promo ? m.promo.toUpperCase() : null }))
        : [];
    }
  } else if (g.id === 'co-caro') {
    const cr = g.cr;
    v.phaseDur = CARO_TURN_MS;
    v.board = cr ? cr.board : null;
    v.turn = cr ? cr.turn : null;
    v.marks = cr ? cr.marks : {};
    v.lastMove = cr ? cr.lastMove : -1;
    v.moves = cr ? cr.moves : 0;
    v.result = cr ? cr.result : null;
    v.winLine = cr ? cr.winLine : null;
    if (seat) v.myTurn = !!cr && g.phase === 'caro' && cr.turn === seat;
  } else if (g.id === 'o-an-quan') {
    const oq = g.oq;
    v.phaseDur = OAQ_TURN_MS;
    v.cells = oq ? oq.cells : null;
    v.piles = oq ? oq.piles : {};
    v.sides = oq ? oq.sides : {};
    v.sideOf = oq ? oq.sideOf : {};
    v.turn = oq ? oq.turn : null;
    v.result = oq ? oq.result : null;
    v.lastEvent = oq ? oq.lastEvent : '';
    v.moves = oq ? oq.moves : 0;
    if (seat) {
      v.myTurn = !!oq && g.phase === 'oaq' && oq.turn === seat;
      v.mySide = oq && oq.sideOf ? oq.sideOf[seat] : 0;
      v.myMoves = v.myTurn ? oaqLegalMoves(oq, seat) : [];
    }
  } else if (g.id === 'co-hum') {
    const hm = g.hm;
    v.phaseDur = HUM_TURN_MS;
    v.pts = hm ? hm.pts : null;
    v.turn = hm ? hm.turn : null;
    v.cap = hm ? hm.cap : 0;
    v.result = hm ? hm.result : null;
    v.lastMove = hm ? hm.lastMove : null;
    v.linhSeat = hm ? hm.linhSeat : null;
    v.humSeat = hm ? hm.humSeat : null;
    v.graph = { pos: HUM_POS, edges: HUM_EDGES };
    if (seat) {
      v.mySide = hm ? (seat === hm.linhSeat ? 'linh' : 'hum') : null;
      v.myLegal = (hm && g.phase === 'hum' && hm.turn === seat) ? humLegalMoves(hm.pts, v.mySide) : [];
    }
  } else if (g.id === 'chieu-tuong') {
    const ct = g.ct;
    v.phaseDur = CTU_TURN_MS;
    v.pts = ct ? ct.pts : null;
    v.turn = ct ? ct.turn : null;
    v.result = ct ? ct.result : null;
    v.lastMove = ct ? ct.lastMove : null;
    v.sideOf = ct ? ct.sideOf : {};
    v.check = ct && g.phase === 'ctu' ? ctInCheck(ct.pts, ct.sideOf[ct.turn]) : false;
    if (seat) {
      v.mySide = ct ? ct.sideOf[seat] : 0;
      v.myLegal = (ct && g.phase === 'ctu' && ct.turn === seat) ? ctLegalMoves(ct.pts, v.mySide) : [];
    }
  } else if (g.id === 'tien-len') {
    // SECRECY: hand contents exist ONLY in the seat's own branch
    // below. Every other field is public table talk: how many cards
    // each player holds, the face-up table play, who passed, who
    // finished, and the log.
    const tl = g.tl;
    v.phaseDur = TL_TURN_MS;
    v.counts = {};
    if (tl) room.players.forEach((p) => { v.counts[p.seat] = (tl.hands[p.seat] || []).length; });
    v.table = tl && tl.table ? { seat: tl.table.seat, cards: tl.table.cards.slice(), kind: tl.table.kind, len: tl.table.len, top: tl.table.top } : null;
    v.turn = tl ? tl.turn : null;
    v.leader = tl ? tl.leader : null;
    v.passed = tl ? Object.assign({}, tl.passed) : {};
    v.finished = tl ? tl.finished.slice() : [];
    v.log = tl ? tl.log.slice() : [];
    v.firstPlay = tl ? !!tl.firstPlay : false;
    v.turnEndsAt = tl ? tl.turnEndsAt : 0;
    v.instantWin = tl && tl.instantWin ? { seat: tl.instantWin.seat, kind: tl.instantWin.kind } : null;
    v.thoi = tl && tl.thoi ? Object.assign({}, tl.thoi) : {};
    v.winner = tl ? tl.winner : null;
    if (seat) {
      v.myHand = tl && tl.hands[seat] ? tl.hands[seat].slice() : [];
      v.myTurn = !!tl && g.phase === 'cards' && tl.turn === seat;
      v.myPassed = !!tl && !!tl.passed[seat];
      v.mustInclude3 = !!tl && tl.firstPlay && tl.turn === seat && (tl.hands[seat] || []).indexOf(0) >= 0;
      const fi = tl ? tl.finished.indexOf(seat) : -1;
      v.myRank = fi >= 0 ? fi + 1 : null;
    }
  } else if (g.id === 'thu-thanh') {
    v.arenaR = ARENA_R0;
    v.blobs = blobsView(room);
    v.facing = facingView(room);
    v.shells = shellsView(room);
    v.slimes = (g.slimes || []).map((s) => ({ id: s.id, x: Math.round(s.x * 100) / 100, y: Math.round(s.y * 100) / 100, hp: s.hp, maxHp: s.maxHp, big: s.big, type: s.type || 'basic', vis: s.type === 'ghost' ? defGhostVis(s, g.tickCount) : true, vx: Math.round((s.vx || 0) * 100) / 100, vy: Math.round((s.vy || 0) * 100) / 100 }));
    v.layoutName = ['Cổ điển', 'Slime nhanh', 'Slime giáp nặng', 'Slime tách đôi', 'Bầy đàn'][g.defVar || 0];
    v.crystal = g.crystal ? { hp: g.crystal.hp, max: DEF_CRYSTAL_HP } : null;
    v.kills = g.kills;
    v.xu = g.xu || 0;
    v.wave = (g.wave || 0) + 1;
    v.waveName = DEF_WAVE_NAMES[g.wave || 0];
    v.pads = (g.pads || []).map((pd) => ({ x: pd.x, y: pd.y, type: pd.type, level: pd.level, cost: pd.level === 0 ? DEF_BUILD_COST : pd.level === 1 ? DEF_UPGRADE_COST : 0 }));
  } else if (g.id === 'nguoi-que') {
    v.phaseDur = FIGHT_ROUND_MS; // Round 100 FORCE: the phase clock is the 30s round now
    v.roundWins = g.roundWins || {}; // Round 100 FORCE: damloan round-win tally is the match score
    v.totalRounds = FIGHT_ROUNDS; v.finalRound = g.round >= FIGHT_ROUNDS; // Round 102: the match runs exactly FIGHT_ROUNDS rounds (fightRoundEnd) — the meta total of 1 made the counter read "Vòng 2/1", "Vòng 3/1"
    v.platforms = g.plats || FIGHT_PLATFORMS;
    v.fightLayout = g.layout || 0;
    v.blobs = {};
    if (g.blobs) room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      if (!b) return;
      v.blobs[p.seat] = {
        x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, lives: b.lives, alive: b.alive,
        dmg: g.dmg[p.seat] || 0, face: g.face[p.seat] || 1,
        vx: Math.round((b.vx || 0) * 100) / 100, vy: Math.round((b.vy || 0) * 100) / 100, ground: !!b.ground,
        atk: (g.atkT[p.seat] || 0) > 0, hvy: (g.hvyT[p.seat] || 0) > 0, hit: (g.hitT[p.seat] || 0) > 0,
        invuln: (g.invuln[p.seat] || 0) > 0, dash: (g.dashT[p.seat] || 0) > 0,
        wpn: g.weapon && g.weapon[p.seat] ? g.weapon[p.seat].kind : null,
        ammo: g.weapon && g.weapon[p.seat] && g.weapon[p.seat].kind !== 'sword' ? g.weapon[p.seat].ammo : null,
      };
    });
    v.weapons = (g.weapons || []).filter((w) => !w.taken).map((w) => ({ id: w.id, kind: w.kind, x: w.x, y: w.y }));
    v.booms = (g.booms || []).filter((bo) => bo.until > t).map((bo) => ({ id: bo.id, x: Math.round(bo.x * 100) / 100, y: Math.round(bo.y * 100) / 100 }));
    v.layoutName = ['Cổ điển', 'Sàn lệch', 'Sàn hẹp', 'Sàn bậc thang', 'Tháp đôi', 'Cầu vồng', 'Tháp xoắn'][g.layout || 0];
    v.bullets = (g.bullets || []).map((bl) => ({ id: bl.id, x: Math.round(bl.x * 100) / 100, y: Math.round(bl.y * 100) / 100, vx: bl.vx, vy: bl.vy }));
    if (seat != null) v.myDmg = g.dmg[seat] || 0;
  } else if (g.id === 'den-lua-nuoc') {
    v.phaseDur = TEMP_MS;
    v.solids = TEMPLE_LEVEL.solids;
    v.pools = TEMPLE_LEVEL.pools;
    v.gates = TEMPLE_LEVEL.gates;
    v.buttons = TEMPLE_LEVEL.buttons;
    v.doors = TEMPLE_LEVEL.doors;
    v.gateOpen = !!g.gateOpen;
    v.crateT = g.crateT ? { x: Math.round(g.crateT.x * 100) / 100, y: Math.round(g.crateT.y * 100) / 100 } : null;
    v.hearts = g.hearts;
    v.gemCount = g.gemCount || { lua: 0, nuoc: 0 };
    v.gemsTotal = TEMP_GEMS_TOTAL;
    v.gems = (g.gems || []).map((gm, i) => ({ id: i, x: gm.x, y: gm.y, el: gm.el, taken: !!gm.taken }));
    v.chars = {};
    if (g.chars) room.players.forEach((p) => {
      const c = g.chars[p.seat];
      if (c) v.chars[p.seat] = { x: Math.round(c.x * 100) / 100, y: Math.round(c.y * 100) / 100, el: c.el, home: !!c.home, ground: !!c.ground, vx: Math.round((c.vx || 0) * 100) / 100, vy: Math.round((c.vy || 0) * 100) / 100 };
    });
    if (seat != null) {
      v.myEl = g.elOf[seat] || null;
      v.myHome = !!(g.chars && g.chars[seat] && g.chars[seat].home);
    }
  } else if (g.id === 'da-bong') {
    v.phaseDur = SOCCER_MS;
    v.solids = SOCCER_SOLIDS;
    v.teams = {};
    v.blobs = {};
    if (g.blobs) room.players.forEach((p) => {
      const b = g.blobs[p.seat];
      v.teams[p.seat] = soccerTeam(p.seat);
      if (b) v.blobs[p.seat] = {
        x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, alive: true,
        face: g.face[p.seat] || 1, ground: !!b.ground, dash: (g.dashT[p.seat] || 0) > 0,
        team: soccerTeam(p.seat), vx: Math.round((b.vx || 0) * 100) / 100, vy: Math.round((b.vy || 0) * 100) / 100,
      };
    });
    v.ball = g.ball ? { x: Math.round(g.ball.x * 100) / 100, y: Math.round(g.ball.y * 100) / 100, vx: Math.round(g.ball.vx * 100) / 100, vy: Math.round(g.ball.vy * 100) / 100 } : null;
    v.scoreboard = { do: (g.score && g.score.do) || 0, xanh: (g.score && g.score.xanh) || 0 };
    v.ice = !!g.ice; v.layoutName = g.ice ? 'Sân băng' : (g.soccerVar === 3 ? 'Siêu trăng' : (g.soccerVar === 2 ? 'Mặt trăng' : 'Cổ điển'));
    v.goalInfo = g.phase === 'goal' ? g.goalInfo : null;
    v.goldenGoal = !!g.goldenGoal;
    v.doubleTime = !g.goldenGoal && g.phase === 'soccer' && (g.endsAt - t) <= 25000 && (g.endsAt - t) > 0;
    if (seat != null) v.myTeam = soccerTeam(seat);
  } else if (g.id === 'ech-op') {
    const L = FROG_LEVELS[(g.chamber || 1) - 1];
    v.phaseDur = FROG_PER_MS;
    v.chamber = g.chamber || 1;
    v.chambersTotal = FROG_LEVELS.length;
    v.solids = FROG_WALLS.concat(L.solids);
    v.spikes = L.spikes;
    v.door = L.door;
    v.hearts = g.hearts;
    v.fliesEaten = g.fliesEaten || 0;
    v.fliesTotal = FROG_LEVELS.length * 3;
    v.flies = (g.flies || []).map((fl, i) => ({ id: i, x: fl.x, y: fl.y, taken: !!fl.taken, gold: !!fl.gold }));
    v.goldFlies = g.goldFlies || 0;
    v.crates = (g.crates || []).map((c, i) => ({ id: i, x: Math.round(c.x * 100) / 100, y: Math.round(c.y * 100) / 100, vx: Math.round((c.vx || 0) * 100) / 100, vy: Math.round((c.vy || 0) * 100) / 100 }));
    v.frogs = {};
    if (g.frogs) room.players.forEach((p) => {
      const f = g.frogs[p.seat];
      if (!f) return;
      v.frogs[p.seat] = {
        x: Math.round(f.x * 100) / 100, y: Math.round(f.y * 100) / 100, vx: Math.round((f.vx || 0) * 100) / 100, vy: Math.round((f.vy || 0) * 100) / 100,
        face: g.face[p.seat] || 1, ground: !!f.ground,
        state: f.by != null ? 'in' : f.belly != null ? 'carry' : 'free',
        bellySeat: f.belly != null ? f.belly : null,
        carrierSeat: f.by != null ? f.by : null,
        atDoor: f.by == null && platOverlap(f, L.door),
      };
    });
    if (seat != null && g.frogs && g.frogs[seat]) {
      const mf = g.frogs[seat];
      v.myState = mf.by != null ? 'in' : mf.belly != null ? 'carry' : 'free';
      v.myCarrierSeat = mf.by != null ? mf.by : null;
      v.myPassengerSeat = mf.belly != null ? mf.belly : null;
      v.myDoor = v.myState !== 'in' && platOverlap(mf, L.door);
    }
  } else if (g.id === 'can-goc') {
    v.phaseDur = CANNON_AIM_MS;
    v.heights = g.heights || [];
    v.wind = g.wind || 0;
    v.turn = g.turnSeat;
    v.cannons = {};
    if (g.cannons) room.players.forEach((p) => {
      const c = g.cannons[p.seat];
      if (c) v.cannons[p.seat] = {
        x: c.x, y: c.y, hp: Math.max(0, c.hp), alive: !!c.alive,
        face: c.face, angle: Math.round(c.angle * 10) / 10, power: Math.round(c.power),
      };
    });
    v.shell = g.shell ? {
      x: Math.round(g.shell.x * 100) / 100, y: Math.round(g.shell.y * 100) / 100,
      vx: Math.round(g.shell.vx * 100) / 100, vy: Math.round(g.shell.vy * 100) / 100,
      trail: g.shell.trail || [],
    } : null;
    // Round 62 (Gunny-style aim guide): the predicted flight of the
    // CURRENT aim, integrated with the very constants and sub-step
    // order simulateShellTick uses, so the dotted line the player
    // reads is the line the shell will fly (terrain stop included).
    // Public on purpose: the aim itself is already public in
    // v.cannons — this only draws its consequence.
    v.aimDots = null;
    if (g.phase === 'aim' && g.turnSeat != null && g.cannons && g.cannons[g.turnSeat] && g.cannons[g.turnSeat].alive) {
      const c62 = g.cannons[g.turnSeat];
      const B62 = BALLISTICS;
      const rad62 = (c62.angle * Math.PI) / 180;
      const v62 = Math.max(4, c62.power) / 100 * B62.maxV;
      let dx62 = c62.face * Math.cos(rad62), dy62 = -Math.sin(rad62);
      let x62 = c62.x + dx62 * 1.0, y62 = c62.y - 0.4 + dy62 * 1.0, vx62 = dx62 * v62, vy62 = dy62 * v62;
      const dt62 = 1 / B62.sub;
      const dots62 = [];
      for (let tk62 = 0; tk62 < 450; tk62++) { // Round 98: preview horizon 120 ticks x3.75
        for (let sb62 = 0; sb62 < B62.sub; sb62++) {
          vy62 += B62.grav * dt62;
          vx62 += (g.wind || 0) * B62.windK * dt62;
          x62 += vx62 * dt62;
          y62 += vy62 * dt62;
        }
        if (tk62 % 11 === 0) dots62.push({ x: Math.round(x62 * 100) / 100, y: Math.round(y62 * 100) / 100 }); // Round 98: dot spacing 3 ticks -> 11 (same density)
        if (x62 < -16.6 || x62 > 16.6 || y62 < -13) break;
        if (y62 >= (g.heights || [])[cannonColAt(x62)]) break;
      }
      v.aimDots = dots62;
    }
    v.boom = g.phase === 'boom' && g.boomFx ? { x: g.boomFx.x, y: g.boomFx.y, hits: g.boomFx.hits, at: g.boomFx.at } : null;
    v.turnNo = g.turnNo || 1;
    v.suddenDeath = (g.turnNo || 0) > 12;
    v.ammo = g.ammo || {};
    v.weaponSel = g.weaponSel || {};
    if (seat != null) {
      v.myTurn = g.turnSeat === seat && g.phase === 'aim';
      const mc = g.cannons ? g.cannons[seat] : null;
      v.myCannon = mc ? { angle: Math.round(mc.angle * 10) / 10, power: Math.round(mc.power), face: mc.face, hp: Math.max(0, mc.hp), alive: !!mc.alive } : null;
      v.myWeapon = (g.weaponSel || {})[seat] || 'std';
      v.myAmmo = (g.ammo || {})[seat] || {};
    }
  }
  return v;
}
function buildView(room, role, seat) {
  const t = now();
  const st = standingsOf(room);
  const players = room.players.map((p) => ({
    seat: p.seat, name: p.name, type: p.type,
    difficulty: p.type === 'bot' ? p.difficulty : undefined,
    diffLabel: p.type === 'bot' ? DIFF_LABELS[p.difficulty] : undefined,
    color: SEAT_COLORS[p.seat - 1], score: p.score, liveScore: liveScore(room, p), mood: moodOf(room, p),
    local: p.local ? true : undefined,
    scheme: p.local ? p.scheme : undefined,
    hostSeat: p.hostSeat ? true : undefined,
    pref: p.pref || undefined,
  }));
  let gap = null;
  if (st.length >= 2) {
    gap = { topSeat: st[0], secondSeat: st[1], diff: liveScore(room, playerAt(room, st[0])) - liveScore(room, playerAt(room, st[1])) };
  }
  const view = {
    ok: true, serverNow: t, code: room.code, phase: room.phase, guide: room.guide || null, localPlay: room.localPlay ? true : undefined, hostRun: room.hostRun ? { game: room.hostRun.game } : undefined, screen: room.screen || 'tv', mode: room.mode || (room.screen === 'none' ? 'online' : 'tv'), players, standings: st, gap,
    bubble: room.bubble && room.bubble.until > t ? { seat: room.bubble.seat, text: room.bubble.text } : null,
    // The 25-game catalog is chooser furniture (lobby/choosing and the
    // results/podium/final screens that lead back to it). During play
    // it is half the state payload and nothing reads it — every
    // playing-phase read goes through v.game — so it ships empty and
    // returns the moment the phase leaves 'playing'.
    games: room.phase === 'playing' ? [] : Object.keys(GAMES).map((id) => ({ id, name: GAMES[id].name, desc: GAMES[id].desc, rounds: GAMES[id].rounds, cat: GAMES[id].cat, min: minSeats(id), max: maxSeats(id) })),
    playlist: playlistView(room, t),
    game: room.game ? gameView(room, role, seat, t) : null,
    lastGame: room.lastGame,
    // Round 92: mid-match spectators are public facts (names only —
    // they hold no seat and no secrets); the lobby and host views
    // show who is waiting to play from the next match.
    spectators: (room.spectators || []).map((s) => ({ name: s.name })),
    you: seat ? { seat } : (role === 'spectator' ? { spectator: true } : null),
  };
  // Round 92 — THE SPECTATOR PROJECTION: a spectator's view is the
  // host's public view and nothing else. It is built by this very
  // call with seat null, so gameView never enters a per-seat secret
  // branch, and the host-only attachments below (locals, localViews,
  // myView — which DO carry other seats' secrets) are never added
  // because they are gated on role === 'host'. tests/spectator-
  // check.mjs proves the projection deep-equals the host public
  // view for the secret games.
  if (role === 'spectator') view.spectator = true;
  if (role === 'host') {
    // Keyboard ("local") seats live on THIS screen, so the host view
    // carries their mapping (all phases) and — while a game runs — each
    // local seat's own player view, built by the very same gameView a
    // phone would get: their secret question/role/legal moves are theirs
    // to peek at on the big screen. SECRECY INVARIANT: localViews keys
    // are exactly the local seats; a PHONE player's private view is
    // never built for the host.
    view.locals = room.players.filter((p) => p.local).map((p) => ({ seat: p.seat, scheme: p.scheme }));
    if (room.game) {
      view.localViews = {};
      room.players.forEach((p) => {
        if (p.local) view.localViews[p.seat] = gameView(room, 'player', p.seat, t);
      });
      // Phone mode: the host may also SIT in the room (hostSeat — the
      // room was created on their phone and they play from the same
      // screen). Their own player view rides along under the same
      // gating as localViews, so the host page can render a "my seat"
      // section. SECRECY INVARIANT: myView is built for the hostSeat
      // ONLY — no other player's private view is ever attached here.
      const hs = room.players.find((p) => p.hostSeat);
      if (hs) view.myView = gameView(room, 'player', hs.seat, t);
    }
  }
  // Round 70 (hybrid rooms): the screen a PLAYER plays on is the
  // player's own choice, not the room's — in a shared-screen or
  // mix room a player may watch the common screen (controller
  // only, screen stays 'tv') or play on their own device (their
  // view's screen becomes 'none', and every page gate that keys
  // off it follows). Online rooms force 'none' for everyone.
  if (role !== 'host' && seat) {
    const meP = room.players.find((p) => p.seat === seat);
    if (meP && meP.type === 'human' && !meP.local && !meP.hostSeat) {
      const own = room.mode === 'online' || meP.pref === 'own';
      view.screen = own ? 'none' : 'tv';
      view.as = own ? 'own' : 'ctrl';
    }
  }
  // Round 91: the seat's latest discrete-command verdict rides its
  // own view (see playerActionAck) — the issuing page matches ackOf
  // against the commands it still awaits and toasts a rejection
  // exactly once. Host views never carry it: a host's own commands
  // are answered synchronously in the action response.
  if (role !== 'host' && seat && room._ackLast && room._ackLast[seat]) view.ack = room._ackLast[seat];
  return view;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
function startCheck(room) {
  if (humanCount(room) < 1) return 'Cần ít nhất 1 người chơi bằng điện thoại mới bắt đầu được.';
  if (room.players.length < 2) return 'Cần ít nhất 2 người chơi (thêm Máy hoặc rủ thêm bạn).';
  return null;
}
// Seat gate per game: every game declares [min, max] in GAMES (Kẻ Giả
// Mạo needs a real vote so 3 minimum; Ma Sói needs a village so 4;
// arenas cap at 8; Cờ Cá Ngựa is a 4-colour board…).
function minSeats(id) { return GAMES[id] ? GAMES[id].min : 2; }
function maxSeats(id) { return GAMES[id] ? GAMES[id].max : MAX_SEATS; }
// Could this game start right now in this room? Used by playlist
// queueing (filter) and by the intermission auto-start (skip).
function gamePlayable(room, id) {
  if (!GAMES[id]) return false;
  if (room.players.length < minSeats(id) || room.players.length > maxSeats(id)) return false;
  return !startCheck(room);
}
function clearPlaylist(room) { room.playlist = null; room.playlistNextAt = null; }
// Playlist progress for the room view (both roles read the same shape;
// additive only — older clients just ignore it). pos is the 1-based
// position of the game playing now, or of the one about to auto-start
// during the intermission; nextName skips entries that are no longer
// playable so the TV never promises a game that will be skipped.
function playlistView(room, t) {
  const pl = room.playlist;
  if (!pl || !pl.queue || !pl.queue.length) return { active: false };
  let nextIdx = -1;
  for (let i = pl.idx + 1; i < pl.queue.length; i++) {
    if (gamePlayable(room, pl.queue[i])) { nextIdx = i; break; }
  }
  const intermission = !!room.playlistNextAt;
  return {
    active: true,
    pos: Math.min((intermission && nextIdx >= 0 ? nextIdx : pl.idx) + 1, pl.queue.length),
    total: pl.queue.length,
    nextName: nextIdx >= 0 ? GAMES[pl.queue[nextIdx]].name : null,
    nextInSec: intermission ? Math.max(0, Math.ceil((room.playlistNextAt - t) / 1000)) : null,
  };
}
// Host-relayed input for a seat that lives on the host screen: when
// the host page sends an action with body.forSeat set, it lands on that
// seat via playerAction. Relayable seats are the keyboard ("local")
// seats and the host's OWN seat (hostSeat, phone mode) — never a bot
// (bots take no input) and NEVER a phone player's seat (their inputs
// are theirs alone; the host token must not become a skeleton key for
// every seat in the room). Host actions without forSeat go to
// hostAction exactly as before. The rejection text mentions keyboards
// because that is the original relay; it only ever fires for
// phone/bot/empty targets, never for the host's own seat.
// ---------------------------------------------------------------------------
// Round 86 — HOST-RUN matches (the Bloop model): when a room has a real
// host page AND remote humans, the match itself runs in the host
// browser's in-page engine; this server room stays the membership
// shell + relay + scorekeeper. room.hostRun marks the arrangement;
// NO room.game is ever created server-side for such a match. Remote
// inputs queue in room._hrQueue (entries {id, seat, body}, ids from
// room._hrSeq) and the host applies them to its mirror via the very
// same playerAction every input already flows through; the host
// pushes per-seat buildView results back for fan-out and folds the
// final scores in through syncLocalResults (extended below).
// ---------------------------------------------------------------------------
// May a start engage host-run right now? Playlist rooms are excluded
// (their intermission auto-start lives in advance() on a server-side
// game), as is a room already playing or already host-running.
function hrGate(room) {
  return !room.game && !room.playlist && !room.playlistNextAt && !room.hostRun;
}
function hrSetup(room, gameId, prevPhase) {
  room.hostRun = { game: gameId, startedAt: now(), beatAt: now(), prev: prevPhase || room.phase };
  room._hrSeq = 0;
  room._hrQueue = [];
  room._sig = { host: [], seats: {} }; // Round 88B: fresh peers per match — stale signaling never crosses matches
  room.guide = null; // the start consumed the how-to screen, like createGame
  room.phase = 'playing';
  teleReset(room); // Round 93: latency samples are per-match
}
// Append one remote player's input to the relay queue. Pads are
// state snapshots and the only high-frequency entries; when the cap
// is exceeded the oldest pads drop first, discrete actions last —
// a dropped pad costs one snapshot, a dropped answer costs a turn.
function hrEnqueue(room, seat, body) {
  if (!room.hostRun) return null;
  if (!Array.isArray(room._hrQueue)) room._hrQueue = [];
  const entry = { id: (room._hrSeq = (room._hrSeq || 0) + 1), seat, body };
  room._hrQueue.push(entry);
  if (room._hrQueue.length > 600) {
    const kept = [];
    let drop = room._hrQueue.length - 600;
    for (const e of room._hrQueue) {
      if (drop > 0 && e.body && e.body.action === 'pad') { drop--; continue; }
      kept.push(e);
    }
    room._hrQueue = kept.length > 600 ? kept.slice(kept.length - 600) : kept;
  }
  return entry;
}
// Drop every queued input the host has confirmed applying.
function hrPrune(room, ack) {
  if (!Array.isArray(room._hrQueue) || !Number.isInteger(ack)) return;
  if (room._hrQueue.length && room._hrQueue[0].id <= ack) {
    room._hrQueue = room._hrQueue.filter((e) => e.id > ack);
  }
}
// ---------------------------------------------------------------------------
// Round 88B — WebRTC signaling queues + the pad sequence guard.
// Signaling (SDP offer/answer, ICE candidates) rides the EXISTING
// room channel as addressed frames: `to` is 'host' or a seat number.
// Two delivery lanes carry the same frames — the Durable Object
// forwards them socket-to-socket when both pages have live sockets,
// and this storage queue is the guaranteed lane (drained by the
// host's hrPull and by a player's /state, piggybacked as `_sig`).
// Every frame carries the sender's monotonic `sid`; receivers dedupe
// by sid, so a frame delivered by both lanes is applied once.
// Queues live on the room record exactly like _hrQueue (the worker
// and the DO both append; drains persist through the normal saves).
// ---------------------------------------------------------------------------
export function sigPush(room, to, frame) {
  if (!room || !frame || typeof frame !== 'object') return null;
  if (!room._sig || typeof room._sig !== 'object' || Array.isArray(room._sig)) room._sig = { host: [], seats: {} };
  if (!Array.isArray(room._sig.host)) room._sig.host = [];
  if (!room._sig.seats || typeof room._sig.seats !== 'object') room._sig.seats = {};
  const q = to === 'host' ? room._sig.host : (room._sig.seats[to] || (room._sig.seats[to] = []));
  q.push(frame);
  // Signaling is a burst protocol (one SDP + a handful of ICE per
  // peer); a queue longer than this is a dead conversation, and the
  // oldest frames are the stalest — drop from the front.
  if (q.length > 120) q.splice(0, q.length - 120);
  return frame;
}
export function sigDrain(room, to) {
  if (!room || !room._sig || typeof room._sig !== 'object') return [];
  if (to === 'host') {
    const q = Array.isArray(room._sig.host) ? room._sig.host : [];
    room._sig.host = [];
    return q;
  }
  const seats = room._sig.seats && typeof room._sig.seats === 'object' ? room._sig.seats : {};
  const q = Array.isArray(seats[to]) ? seats[to] : [];
  delete seats[to];
  return q;
}
export function sigClear(room) {
  if (room) delete room._sig;
}
// The cross-transport pad guard (Bloop's rule, forensics §2.3): a
// pad STATE message carries the sender's per-seat monotonic seq;
// the host applies a pad only when its seq is newer than the last
// applied one for that seat — a stale snapshot arriving late over
// the relay can never rewind a fresher state that came over RTC,
// and head-of-line blocking is designed out (no acks, no resends).
// `map` is a plain object owned by the caller (the host page's
// mirror state), mutated in place: seat -> { seq, sig }, where sig
// is the pad's bit pattern — the HTTP pad queue can deliver two
// DIFFERENT snapshots under one seq (its edge-merge drain reuses
// the latest base), so an equal seq with a different pattern is a
// new state, not a duplicate. Unsequenced pads (older clients)
// always pass and are not recorded.
export function rtcSeqAccept(map, seat, seq, sig) {
  if (!map || typeof seq !== 'number' || !isFinite(seq)) return true;
  const cur = map[seat];
  if (!cur) { map[seat] = { seq: seq, sig: sig || '' }; return true; }
  if (seq > cur.seq) { cur.seq = seq; cur.sig = sig || ''; return true; }
  if (seq === cur.seq && (sig || '') !== cur.sig) { cur.sig = sig || ''; return true; }
  return false;
}
// ---------------------------------------------------------------------------
// Round 93 — latency telemetry (CrowdParty's LATENCY_REPORT pattern,
// adapted to this topology). During a match, each remote player's
// page reports one compact sample about every 5 s, piggybacked on
// traffic that already exists (the WS ping; the /state poll on the
// HTTP lane — see roomstore/main). Samples collect on the room
// record (room._tele, reset by createGame/hrSetup, capped per
// seat) and are aggregated ONCE, at match end, into lastGame.net:
// median + p90 per seat plus the path the latest samples rode
// ('rtc-direct' | 'rtc-relay' | 'ws' | 'http'). The results screen
// renders one honest line per player from it. Host-run rooms: the
// host page measures the real game path itself (its RTC stats) and
// its summary rides syncLocalResults as body.net — it wins per
// seat in the merge there; these DO-collected samples fill the
// seats the host could not measure (whose game traffic really did
// ride this relay, so their numbers stay honest).
// ---------------------------------------------------------------------------
const TELE_PATHS = { 'rtc-direct': true, 'rtc-relay': true, ws: true, http: true };
const TELE_CAP = 90; // ~7.5 minutes of 5 s samples — longer than any match
export function teleReset(room) { if (room) delete room._tele; }
export function teleReport(room, seat, sample) {
  if (!room || !Number.isInteger(seat) || !sample || typeof sample !== 'object') return false;
  const p = playerAt(room, seat);
  if (!p || p.type !== 'human' || p.local || p.hostSeat) return false;
  const rtt = Math.round(Number(sample.rtt));
  if (!Number.isFinite(rtt) || rtt < 0 || rtt > 60000) return false;
  if (!TELE_PATHS[sample.path]) return false;
  if (!room._tele || typeof room._tele !== 'object' || Array.isArray(room._tele)) room._tele = {};
  let e = room._tele[seat];
  if (!e || typeof e !== 'object' || !Array.isArray(e.samples)) { e = { path: sample.path, samples: [] }; room._tele[seat] = e; }
  e.path = sample.path;
  e.samples.push(rtt);
  if (e.samples.length > TELE_CAP) e.samples.splice(0, e.samples.length - TELE_CAP);
  return true;
}
// Median + nearest-rank p90 of one sample list. The host page's
// hrTeleSummary mirrors this math exactly for its own samples.
export function teleAgg(samples) {
  if (!samples || !samples.length) return null;
  const b = samples.slice().sort((x, y) => x - y);
  const n = b.length;
  const med = n % 2 ? b[(n - 1) / 2] : Math.round((b[n / 2 - 1] + b[n / 2]) / 2);
  const p90 = b[Math.max(0, Math.ceil(0.9 * n) - 1)];
  return { n, med, p90 };
}
export function teleSummary(room) {
  const out = {};
  if (!room || !room._tele || typeof room._tele !== 'object') return out;
  for (const k of Object.keys(room._tele)) {
    const e = room._tele[k];
    if (!e || !Array.isArray(e.samples) || !e.samples.length) continue;
    const a = teleAgg(e.samples);
    if (a) out[k] = { path: TELE_PATHS[e.path] ? e.path : 'ws', med: a.med, p90: a.p90, n: a.n };
  }
  return out;
}
// Attach the aggregated summary to the just-finished match.
function teleAttach(room) {
  if (!room || !room.lastGame) return;
  const net = teleSummary(room);
  if (Object.keys(net).length) room.lastGame.net = net;
}
// Validate one host-reported summary entry (syncLocalResults
// body.net): the host page is trusted with scores already, but a
// malformed entry must never reach a results view.
function teleEntryOk(e) {
  return !!e && typeof e === 'object' && TELE_PATHS[e.path]
    && Number.isFinite(e.med) && e.med >= 0 && e.med <= 60000
    && Number.isFinite(e.p90) && e.p90 >= 0 && e.p90 <= 60000
    && Number.isInteger(e.n) && e.n > 0;
}

// The host page vanished mid-match (no heartbeat for over 3 s):
// end the match where it stands rather than freezing the room.
// Points are NOT banked — in this engine points only ever move via
// endGame (server matches) or syncLocalResults (host-reported
// deltas), and a dead host reported nothing, so the standings are
// literally the current totals. Returns true when it fired.
function hrReap(room) {
  if (!room || !room.hostRun) return false;
  if (now() - (room.hostRun.beatAt || 0) <= 3000) return false;
  const gameId = room.hostRun.game;
  room.lastGame = { id: gameId, name: GAMES[gameId] ? GAMES[gameId].name : gameId, points: {}, standings: standingsOf(room), teamResult: null, aborted: true };
  teleAttach(room); // Round 93: even an aborted match reports its connection summary
  snapshotRanks(room);
  delete room.hostRun;
  room._hrQueue = [];
  sigClear(room);
  room.phase = 'results';
  promoteSpectators(room); // Round 92: the match is over — spectators are members now
  return true;
}
function hostDispatch(room, body) {
  if (Number.isInteger(body.forSeat)) {
    const target = room.players.find((p) => p.seat === body.forSeat && (p.local || p.hostSeat));
    if (!target) return 'Ghế này không phải người chơi bàn phím.';
    return playerAction(room, target, body);
  }
  return hostAction(room, body);
}
function hostAction(room, body) {
  const a = body.action;
  if (a === 'localPlay') {
    // LOCAL PLAY marker: the host page is running the current game
    // in-page (rooms with no remote players). The server room stays
    // the membership shell; the flag only informs other surfaces.
    if (body.on === true) room.localPlay = true; else if (body.on === false) delete room.localPlay;
    return null;
  }
  if (a === 'hrPush') {
    // Round 86: a host-run view push doubles as the runner's
    // heartbeat and its input acknowledgement. The views themselves
    // are fanned out by the transport layer (the Durable Object's
    // in-memory relay store, fed by main.mjs / roomstore) — the
    // engine only owns the beat and the queue pruning.
    if (!room.hostRun) return 'Không có ván máy chủ nào đang chạy.';
    room.hostRun.beatAt = now();
    hrPrune(room, body.ack);
    return null;
  }
  if (a === 'hrAbort') {
    // Round 86: the host page engaged host-run but its in-page
    // engine could not start the match (or the host backed out
    // before the first frame): hand the room back to the phase it
    // was in, so the next start tap is an ordinary server start.
    // Idempotent — a late or duplicate abort is a no-op.
    if (room.hostRun) {
      const prev = room.hostRun.prev;
      delete room.hostRun;
      room._hrQueue = [];
      sigClear(room);
      if (room.phase === 'playing' && !room.game) room.phase = (prev === 'lobby' || prev === 'choosing' || prev === 'results' || prev === 'podium') ? prev : 'choosing';
      if (room.phase !== 'playing') promoteSpectators(room); // Round 92: no match running — spectators are members
    }
    return null;
  }
  if (a === 'syncLocalResults') {
    // A locally-played game finished on the host page: fold its
    // per-seat score deltas into the room totals and mirror the
    // results phase, so every surface agrees on the standings.
    if (room.game) return 'Đang có ván trên máy chủ.';
    // Only a room whose host page actually ran the game in-page may
    // sync one — a pure local game (localPlay) or a Round-86
    // host-run match (hostRun) — same trust model, same folding.
    // Without this gate any stray or repeated call (the page
    // retries up to 5x on a lost response!) would fold the deltas
    // AGAIN or shove a fresh room into a fake results phase.
    if (!room.localPlay && !room.hostRun) return 'Không có ván tại chỗ nào đang chờ đồng bộ.';
    // Bots the local game added (quickStart fill) join the server
    // roster first, so their deltas land and a rematch sees the
    // same headcount the local game played with.
    if (Array.isArray(body.bots)) {
      for (const b of body.bots) {
        const seat = b && b.seat;
        if (!Number.isInteger(seat) || seat < 2 || seat > MAX_SEATS || playerAt(room, seat)) continue;
        room.players.push({ seat, type: 'bot', name: 'Máy', difficulty: DIFFS.includes(b.difficulty) ? b.difficulty : 'vua', score: 0 });
      }
      room.players.sort((x, y) => x.seat - y.seat);
    }
    const deltas = body.deltas && typeof body.deltas === 'object' ? body.deltas : {};
    for (const seatKey of Object.keys(deltas)) {
      const seat = parseInt(seatKey, 10);
      const d = Math.round(Number(deltas[seatKey]) || 0);
      if (!Number.isInteger(seat) || !d) continue;
      const p = playerAt(room, seat);
      if (p) p.score += Math.max(-100000, Math.min(100000, d));
    }
    if (body.lastGame && typeof body.lastGame === 'object' && typeof body.lastGame.id === 'string') room.lastGame = body.lastGame;
    // Round 93: fold the connection summaries into the results —
    // the host page's own RTC measurements (body.net, validated
    // entry by entry) win per seat; the samples players reported
    // to this room all match (teleSummary) fill the seats the host
    // could not measure.
    if (room.lastGame) {
      const net = teleSummary(room);
      if (body.net && typeof body.net === 'object') {
        for (const nk of Object.keys(body.net)) {
          const ns = parseInt(nk, 10);
          // Seat discipline, same as teleReport: a summary entry is
          // only meaningful for a REMOTE HUMAN seat — bots, keyboard
          // (local) seats, the host's own seat and unknown seats have
          // no network path, so a well-formed entry naming one is
          // still dropped (telemetry-verify-check §d).
          const np = Number.isInteger(ns) ? playerAt(room, ns) : null;
          if (np && np.type === 'human' && !np.local && !np.hostSeat && teleEntryOk(body.net[nk])) net[ns] = { path: body.net[nk].path, med: Math.round(body.net[nk].med), p90: Math.round(body.net[nk].p90), n: body.net[nk].n };
        }
      }
      if (Object.keys(net).length) room.lastGame.net = net;
    }
    room.guide = null; // the local match consumed the how-to screen
    room.phase = 'results';
    promoteSpectators(room); // Round 92: a host-run/local match ended — spectators are members from here on
    room.playlistNextAt = null;
    delete room.localPlay;
    // Round 86: a host-run match is fully folded in — the relay
    // state (marker + any un-acked input tail) goes with it.
    delete room.hostRun;
    room._hrQueue = [];
    sigClear(room);
    return null;
  }
  if (a === 'addBot') {
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ thêm Máy được khi đang ở sảnh chờ.';
    const seat = body.seat;
    if (!Number.isInteger(seat) || seat < 2 || seat > MAX_SEATS) return 'Chỉ thêm Máy vào các ô P2 đến P' + MAX_SEATS + '.';
    if (playerAt(room, seat)) return 'Ô này đã có người.';
    room.players.push({ seat, type: 'bot', name: 'Máy', difficulty: 'vua', score: 0 });
    room.players.sort((x, y) => x.seat - y.seat);
    return null;
  }
  if (a === 'addLocal') {
    // A keyboard seat at the host screen: a human with NO token (so no
    // phone can ever claim it — see the !local guards on every token
    // lookup) and a keyboard scheme (0..3, lowest unused). All input
    // paths key on type 'human', so locals play every game untouched;
    // the host page relays their actions with body.forSeat (hostDispatch).
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ thêm người chơi bàn phím được khi đang ở sảnh chờ.';
    const seat = body.seat;
    if (!Number.isInteger(seat) || seat < 2 || seat > MAX_SEATS) return 'Chỉ thêm người chơi bàn phím vào các ô P2 đến P' + MAX_SEATS + '.';
    if (playerAt(room, seat)) return 'Ô này đã có người.';
    const locals = room.players.filter((p) => p.local);
    if (locals.length >= 4) return 'Tối đa 4 người chơi bằng bàn phím trong một phòng.';
    let scheme = 0;
    while (locals.some((p) => p.scheme === scheme)) scheme += 1;
    room.players.push({ seat, type: 'human', local: true, scheme, name: 'Phím ' + (scheme + 1), score: 0 });
    room.players.sort((x, y) => x.seat - y.seat);
    return null;
  }
  if (a === 'hostJoin') {
    // Phone mode: the host sits down in their own room. The seat is a
    // human with NO token — exactly the local-seat shape discipline, so
    // no phone can ever claim it (every token lookup rejects tokenless
    // seats via the !local / !hostSeat guards) — and the host page
    // drives it through the same forSeat relay the keyboard seats use
    // (hostDispatch). At most ONE host seat per room: it is the room
    // owner's own chair, not a batch of seats.
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ nhận ghế chủ phòng được khi đang ở sảnh chờ.';
    if (room.players.some((p) => p.hostSeat)) return 'Chủ phòng đã có ghế rồi.';
    if (room.players.length >= MAX_SEATS) return 'Phòng đã đủ ' + MAX_SEATS + ' người.';
    let name = typeof body.name === 'string' ? body.name.trim().slice(0, 14) : '';
    if (!name) name = 'Chủ phòng';
    let seat = 1;
    while (playerAt(room, seat)) seat += 1;
    room.players.push({ seat, type: 'human', hostSeat: true, name, score: 0 });
    room.players.sort((x, y) => x.seat - y.seat);
    return null;
  }
  if (a === 'hostLeave') {
    // The host gives their own seat back (lobby only, like every seat
    // change). Deliberately a separate action from removeBot: that
    // wire is for bots/keyboard seats and structurally refuses human
    // phone seats, and the host seat must only ever be removable by
    // this path — it names no seat, so it can only ever free the one
    // hostSeat in the room.
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ rời ghế được khi đang ở sảnh chờ.';
    const hs = room.players.find((p) => p.hostSeat);
    if (!hs) return 'Chủ phòng chưa có ghế.';
    room.players = room.players.filter((x) => x.seat !== hs.seat);
    return null;
  }
  if (a === 'removeBot') {
    // Same phase gate as addBot: removing a bot mid-game (or at results)
    // would strand its seat inside the running game's snapshots and break
    // the results/podium views, so seat changes are lobby-only, exactly
    // like the buttons the UI shows. Also removes LOCAL (keyboard) seats:
    // same lobby-only seat management, same button in the UI.
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ xoá Máy được khi đang ở sảnh chờ.';
    const p = playerAt(room, body.seat);
    if (!p || (p.type !== 'bot' && !p.local)) return 'Ô này không phải Máy.';
    room.players = room.players.filter((x) => x.seat !== body.seat);
    return null;
  }
  if (a === 'cycleBot') {
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ đổi mức Máy được khi đang ở sảnh chờ.';
    const p = playerAt(room, body.seat);
    if (!p || p.type !== 'bot') return 'Ô này không phải Máy.';
    p.difficulty = DIFFS[(DIFFS.indexOf(p.difficulty) + 1) % DIFFS.length];
    return null;
  }
  if (a === 'cycleScheme') {
    // A local seat's keyboard layout rotates to the next scheme no
    // other local seat uses, so two people at the big screen never
    // share a key set. The seat's NAME is creation-order naming and
    // deliberately does NOT follow the scheme (Phím 2 keeps its name
    // even on scheme 0).
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Chỉ đổi bộ phím được khi đang ở sảnh chờ.';
    const p = playerAt(room, body.seat);
    if (!p || !p.local) return 'Ghế này không phải người chơi bàn phím.';
    const used = new Set(room.players.filter((x) => x.local && x.seat !== p.seat).map((x) => x.scheme || 0));
    for (let k = 1; k <= 3; k++) {
      const cand = ((p.scheme || 0) + k) % 4;
      if (!used.has(cand)) { p.scheme = cand; return null; }
    }
    return 'Cả 3 bộ phím còn lại đều đang có người dùng.';
  }
  if (a === 'pickGame') {
    // How-to screen (Round 41): picking a game no longer starts it —
    // the room carries the picked id and every surface renders the
    // guide until the host starts (startGame/quickStart clear it via
    // createGame) or backs out (unpick).
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Đang chơi, không chọn game khác được.';
    if (!GAMES[body.game]) return 'Không có game này.';
    room.guide = body.game;
    return null;
  }
  if (a === 'unpick') { room.guide = null; return null; }
  if (a === 'startGame') {
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Đang chơi, không chọn game khác được.';
    if (!GAMES[body.game]) return 'Không có game này.';
    const err = startCheck(room);
    if (err) return err;
    const nSeats = room.players.length;
    if (nSeats < minSeats(body.game)) return GAMES[body.game].name + ' cần ít nhất ' + minSeats(body.game) + ' người chơi mới chơi được (thêm Máy hoặc rủ thêm bạn).';
    if (nSeats > maxSeats(body.game)) return GAMES[body.game].name + ' chỉ chơi được tối đa ' + maxSeats(body.game) + ' người chơi — phòng đang có ' + nSeats + ' người, xoá bớt Máy hoặc chọn game khác nhé.';
    // Round 86: an eligible host page asked to run this match in
    // its own engine (hr: 1) — set the relay marker instead of a
    // server game. Checked BEFORE clearPlaylist: a playlist room
    // must never slip into host-run via the clear below.
    if (body.hr === 1 && hrGate(room)) { hrSetup(room, body.game, room.phase); return null; }
    clearPlaylist(room); // manual navigation cancels any playlist
    createGame(room, body.game);
    return null;
  }
  if (a === 'quickStart') {
    // One-tap start from the chooser: the host tapped a game the room
    // is short of players for, so fill empty seats with bots (Vừa)
    // up to the game's minimum and start immediately — nobody should
    // have to walk the seat grid adding bots by hand first.
    if (room.phase !== 'lobby' && room.phase !== 'choosing') return 'Đang chơi, không chọn game khác được.';
    if (!GAMES[body.game]) return 'Không có game này.';
    // Only startCheck's human half applies here — its "at least 2
    // players" half is exactly what the fill below provides.
    if (humanCount(room) < 1) return 'Cần ít nhất 1 người chơi bằng điện thoại mới bắt đầu được.';
    if (room.players.length > maxSeats(body.game)) return GAMES[body.game].name + ' chỉ chơi được tối đa ' + maxSeats(body.game) + ' người chơi — phòng đang có ' + room.players.length + ' người, xoá bớt Máy hoặc chọn game khác nhé.';
    for (let s = 2; s <= MAX_SEATS && room.players.length < minSeats(body.game); s++) {
      if (!playerAt(room, s)) room.players.push({ seat: s, type: 'bot', name: 'Máy', difficulty: 'vua', score: 0 });
    }
    room.players.sort((x, y) => x.seat - y.seat);
    if (room.players.length < minSeats(body.game)) return GAMES[body.game].name + ' cần ít nhất ' + minSeats(body.game) + ' người chơi mới chơi được (thêm Máy hoặc rủ thêm bạn).';
    // Round 86: host-run, as in startGame — the bot fill above has
    // already finalized the roster the host's mirror will copy.
    if (body.hr === 1 && hrGate(room)) { hrSetup(room, body.game, room.phase); return null; }
    clearPlaylist(room);
    createGame(room, body.game);
    return null;
  }
  if (a === 'playlistStart') {
    if (room.phase !== 'choosing' && room.phase !== 'lobby' && room.phase !== 'results' && room.phase !== 'podium') return 'Đang chơi, không bắt đầu liên hoàn được.';
    const err = startCheck(room);
    if (err) return err;
    const ids = Array.isArray(body.games) ? body.games : [];
    const queue = [];
    ids.forEach((id) => {
      if (typeof id === 'string' && queue.indexOf(id) < 0 && gamePlayable(room, id)) queue.push(id);
    });
    if (queue.length < 2) return 'Liên hoàn cần ít nhất 2 game đủ người chơi (game thiếu người đã bị lọc ra).';
    room.playlist = { queue, idx: 0 };
    room.playlistNextAt = null;
    createGame(room, queue[0]);
    return null;
  }
  if (a === 'playlistStop') {
    if (!room.playlist && !room.playlistNextAt) return 'Chưa bật chế độ liên hoàn.';
    clearPlaylist(room);
    return null;
  }
  if (a === 'quitToChoosing') {
    // Round 86: abandoning a host-run match — there is no server
    // game to drop, just the relay marker and its input queue.
    if (room.hostRun && !room.game && room.phase === 'playing') {
      delete room.hostRun;
      room._hrQueue = [];
      sigClear(room);
      room.phase = 'choosing';
      return null;
    }
    // Host-only mid-game escape: abandon the running game and land the
    // whole room on the chooser. Points are banked ONLY in endGame, so
    // dropping room.game here leaks nothing into cumulative scores —
    // the abandoned game simply never happened, score-wise.
    if (room.phase !== 'playing' || !room.game) return 'Chưa vào game.';
    room.game = null;
    clearPlaylist(room);
    room.phase = 'choosing';
    return null;
  }
  if (a === 'continue') {
    if (room.phase !== 'results') return 'Chưa có kết quả để xem tiếp.';
    room.phase = 'podium';
    return null;
  }
  if (a === 'replay') {
    if ((room.phase !== 'results' && room.phase !== 'podium') || !room.lastGame) return 'Chưa có game nào để chơi lại.';
    // Seats may have changed since the game was played (spectators
    // join at results): the rematch must still fit the game's range.
    if (room.players.length < minSeats(room.lastGame.id) || room.players.length > maxSeats(room.lastGame.id)) {
      return 'Số người trong phòng đã thay đổi — ' + GAMES[room.lastGame.id].name + ' cần ' + minSeats(room.lastGame.id) + '–' + maxSeats(room.lastGame.id) + ' người chơi.';
    }
    // Round 86: host-run rematch — same gate as startGame.
    if (body.hr === 1 && hrGate(room)) { hrSetup(room, room.lastGame.id, room.phase); return null; }
    clearPlaylist(room); // manual navigation cancels any playlist
    createGame(room, room.lastGame.id);
    return null;
  }
  if (a === 'toChoosing') {
    // One tap from results OR the podium: the room, its players and
    // the cumulative scores all stay exactly as they are.
    if (room.phase !== 'podium' && room.phase !== 'results') return 'Chưa chọn game khác được.';
    clearPlaylist(room); // manual navigation cancels any playlist
    room.phase = 'choosing';
    return null;
  }
  if (a === 'finish') {
    if (room.phase !== 'podium' && room.phase !== 'choosing') return 'Chưa kết thúc được.';
    clearPlaylist(room); // manual navigation cancels any playlist
    room.phase = 'final';
    return null;
  }
  if (a === 'playAgain') {
    if (room.phase !== 'final') return 'Chưa ở màn kết thúc.';
    room.players.forEach((p) => { p.score = 0; });
    room.resultsLog = []; room.lastGame = null; room.prevRanks = null;
    clearPlaylist(room);
    room.phase = 'lobby';
    return null;
  }
  return 'Hành động không hợp lệ.';
}
// --- Onset nudge (smoothness wave) ---------------------------------------
// A pad's first effect used to wait for the next 125ms tick boundary:
// the pipeline advances the sim BEFORE dispatch, so a direction change
// landing mid-tick moved nothing until (nextTickAt - t) had elapsed.
// For the games whose movement is a clean positional step, the pad
// handler now applies that fraction of ONE step immediately — dir *
// step * frac, frac = elapsed fraction of the current tick — under the
// stepper's own bounds. The nudge runs NO game logic (no collisions,
// deaths, ring-outs, pickups, painting, scoring, bots, facing) and the
// next regular tick proceeds from the nudged position: a one-off head
// start of < 1 step that makes input feel instant without changing any
// rule. Base step only: dash multipliers/cooldowns are tick business.
const NUDGE_PHASES = {
  'day-ra': 'arena', 'ne-dan': 'dodge', 'cuop-sao': 'steal',
  'giu-vuong-mien': 'crown', 'xe-tank': 'tank',
  'thu-thanh': 'defend', 'chung-mot-than': 'shared',
};
function padNudge(room, seat, prev, np, t) {
  const g = room.game;
  const phase = NUDGE_PHASES[g.id];
  if (!phase || g.phase !== phase) return; // live play phase only (never 'countdown')
  if (g.nextTickAt == null || g.nextTickAt <= t) return; // a due tick fires in this request's trailing advance, with this pad
  const frac = Math.min(1, Math.max(0, 1 - (g.nextTickAt - t) / TICK_MS));
  if (frac <= 0) return;
  const dirChanged = !!prev.u !== !!np.u || !!prev.d !== !!np.d || !!prev.l !== !!np.l || !!prev.r !== !!np.r;
  if (!dirChanged) return;
  const dx = (np.r ? 1 : 0) - (np.l ? 1 : 0);
  const dy = (np.d ? 1 : 0) - (np.u ? 1 : 0);
  if (g.id === 'chung-mot-than') {
    // The shared blob: only the axes the SENDER owns move, gated
    // exactly as simulateSharedTick gates them; other players' inputs
    // are not re-applied here.
    let mx = 0, my = 0;
    if (dx > 0 && g.owners.r === seat) mx = 1;
    if (dx < 0 && g.owners.l === seat) mx = -1;
    if (dy > 0 && g.owners.d === seat) my = 1;
    if (dy < 0 && g.owners.u === seat) my = -1;
    if (!mx && !my) return;
    const b = g.shared;
    if (!b) return;
    b.x += mx * STEP_X * frac; b.y += my * STEP_Y * frac;
    clampRect(b);
    b.x = Math.round(b.x * 10000) / 10000; b.y = Math.round(b.y * 10000) / 10000; // Round 98: 4dp, matches simulateSharedTick
    return;
  }
  if (!dx && !dy) return;
  const b = g.blobs && g.blobs[seat];
  if (!b || !b.alive) return;
  if (g.id === 'xe-tank') {
    // The stepper's own wall slide (cover blocks + rect clamp);
    // facing deliberately untouched — ticks own it.
    slideCircle(b, dx * STEP_X * frac, dy * STEP_Y * frac, 0.65, TANK_BLOCKS, FIELD_HW - 0.65, FIELD_HH - 0.65); // Round 88B: was rad 0.8 + blob clamp — the nudge path now matches the tank stepper's own 0.65 hull radius
    return;
  }
  b.x += dx * STEP_X * frac; b.y += dy * STEP_Y * frac;
  // day-ra mirrors its stepper exactly: no positional clamp — the
  // ring-out verdict belongs to the next regular tick.
}
// ---------------------------------------------------------------------------
// Round 91 — ACKED discrete commands (adopts forensics B1: CrowdParty's
// {ok, errorCode} authority replies + Jackbox's typed error table).
// A DISCRETE player command (a board move, a vote, a card play, an
// answer — anything that is not a continuous pad/aim level) may carry
// a client-generated `aid`. The authority then records the verdict
// for (seat, aid) on the room — { err, code } in room._ackCache, the
// latest per seat in room._ackLast — and buildView attaches that
// latest verdict to the seat's OWN view as view.ack, so it rides
// every transport the view already rides (the HTTP action response,
// WS state pushes, /state polls, and the Round-86 host-run view
// relay) with no new lane. A REPEATED aid returns the recorded
// verdict with already:true and NEVER re-dispatches: a retry of a
// command that already applied cannot double-apply it (a second chat
// line, a second dice roll, a second rowing splash), and a command
// rejected the first time is rejected identically instead of earning
// a misleading second verdict (NOT_YOUR_TURN after your own move
// landed). Commands without an aid — and pads/aim, which are levels,
// not commands — take the plain path and are never recorded. The
// cache is bounded (12 verdicts per seat). In a host-run room the
// "room" here is the host page's mirror: the same wrapper records
// the verdict there and the mirror's buildView carries it into the
// pushed views, which is exactly the feedback Round 86 left silent.
// ---------------------------------------------------------------------------
const ACK_DISCRETE = { setAim: 1, setWeapon: 1, chat: 1, tap: 1, answer: 1, vote: 1, wolfShoot: 1, wolfVote: 1, wolfGuard: 1, wolfSeer: 1, wolfWitch: 1, roll: 1, move: 1, chessMove: 1, caroMove: 1, oaqMove: 1, humMove: 1, ctMove: 1, play: 1, pass: 1 };
// The typed vocabulary over playerAction's Vietnamese verdicts. The
// player still SEES the engine's own sentence (ack.msg); the code is
// for machines, tests and future UIs. First matching rule wins.
export function ackClassify(a, err) {
  if (!err) return 'OK';
  if (err === 'Chưa vào game.') return 'GAME_OVER';
  if (err.indexOf('đã chết') >= 0) return 'GAME_OVER';
  if (err.indexOf('tới lượt') >= 0) return 'NOT_YOUR_TURN';
  if (err.indexOf('Chưa đến lúc') >= 0 || err.indexOf('Chỉ trò chuyện') === 0 || err.indexOf('chưa chọn') >= 0) return 'WRONG_PHASE';
  if (err.indexOf('dùng hết') >= 0 || err.indexOf('hết loại đạn') >= 0) return 'NOT_ENOUGH';
  return 'ILLEGAL_MOVE';
}
export function playerActionAck(room, player, body) {
  const aid = body && typeof body.aid === 'string' && body.aid ? body.aid.slice(0, 48) : null;
  if (!aid || !body || !ACK_DISCRETE[body.action]) return { err: playerAction(room, player, body), ack: null };
  const seat = player.seat;
  if (!room._ackCache) room._ackCache = {};
  const mine = room._ackCache[seat] || (room._ackCache[seat] = {});
  const prev = mine[aid];
  if (prev) return { err: prev.err, ack: { ackOf: aid, ok: !prev.err, code: prev.code, msg: prev.err || '', already: true } };
  const err = playerAction(room, player, body);
  const code = ackClassify(body.action, err);
  mine[aid] = { err: err || null, code };
  const keys = Object.keys(mine);
  if (keys.length > 12) for (let i = 0; i < keys.length - 12; i++) delete mine[keys[i]];
  if (!room._ackLast) room._ackLast = {};
  const ack = { ackOf: aid, ok: !err, code, msg: err || '' };
  room._ackLast[seat] = ack;
  return { err, ack };
}
function playerAction(room, player, body) {
  // Round 70: a player's own display choice in hybrid rooms —
  // settable in any phase, takes effect on their next view.
  if (body.action === 'setPref') { player.pref = body.pref === 'own' ? 'own' : 'ctrl'; return null; }
  const g = room.game;
  if (room.phase !== 'playing' || !g) return 'Chưa vào game.';
  const seat = player.seat; const t = now(); const a = body.action;
  if (a === 'pad') {
    if (g.id !== 'day-ra' && g.id !== 'ne-dan'
      && g.id !== 'cuop-sao' && g.id !== 'giu-vuong-mien'
      && g.id !== 'chung-mot-than' && g.id !== 'day-hop'
      && g.id !== 'xe-tank' && g.id !== 'dat-bom' && g.id !== 'thu-thanh'
      && g.id !== 'nguoi-que' && g.id !== 'den-lua-nuoc'
      && g.id !== 'da-bong' && g.id !== 'ech-op' && g.id !== 'can-goc' && g.id !== 'dua-may-bay') return null;
    const pd = body.pad || {};
    const np = { u: !!pd.u, d: !!pd.d, l: !!pd.l, r: !!pd.r, a: !!pd.a, b: !!pd.b, x: !!pd.x, y: !!pd.y };
    const prev = g.pad[seat] || {};
    // Kéo Co: a press is the rising edge of B, counted the moment it lands.
    // Chia Hay Cướp on the gamepad: A (the X position) = Chia, B = Cướp,
    // rising edge only, and only for the pair during the choose phase.
    g.pad[seat] = np;
    if (!g.padEdge) g.padEdge = {};
    if (!g.padPhys) g.padPhys = {};
    // Round 88A fix: padPhys must be a COPY of np, never the same
    // object. padEdgeApply raises latched bits by mutating the
    // stored pad; with both fields pointing at one object, the
    // mutation also rewrote the "physical" state, so
    // padEdgeConsume restored the bit to the LATCHED value — a
    // tapped-and-released bit stayed stuck as a phantom held level
    // in g.pad until the seat's next pad message (auto-rejump in
    // dodge, stuck fire in the gun games). Found by the edge-carry
    // audit: one tap produced a second jump 15 ticks later with an
    // empty press queue.
    g.padPhys[seat] = { u: np.u, d: np.d, l: np.l, r: np.r, a: np.a, b: np.b, x: np.x, y: np.y };
    const pe = g.padEdge[seat] || (g.padEdge[seat] = {});
    if (np.u && !prev.u) pe.u = 1;
    if (np.a && !prev.a) pe.a = 1;
    if (np.b && !prev.b) pe.b = 1;
    if (np.x && !prev.x) pe.x = 1;
    if (np.y && !prev.y) pe.y = 1;
    // Round 58: direction bits are latched too. They used to be
    // level-only, so a tap shorter than one tick (press + release
    // between two ticks) moved the blob by only the padNudge
    // fraction — as little as ~0.02u when the press landed just
    // after a tick: the key felt dead ("phím không nhạy"). With the
    // latch, padEdgeApply raises the bit for the first tick after
    // the tap, so any tap, however quick, yields one full tick of
    // movement; a held key is unaffected (phys state wins).
    if (np.l && !prev.l) pe.l = 1;
    if (np.r && !prev.r) pe.r = 1;
    if (np.d && !prev.d) pe.d = 1;
    // Round 61: stamp every rising edge of the action bits (and U,
    // the jump bit in the platform games) into the input buffer.
    // Intent builders consult the stamp next to the raw edge, so a
    // press that lands a few ticks before the character can act
    // (still airborne, mid-swing, cooldown running) is remembered
    // instead of eaten by the one tick that saw it.
    // Round 88A: stamps are queue pushes (see bufPush) — a second
    // press inside the window no longer overwrites the first.
    if (!g.pressBuf) g.pressBuf = {};
    const pb = g.pressBuf[seat] || (g.pressBuf[seat] = {});
    if (np.u && !prev.u) bufPush(pb, 'u');
    if (np.a && !prev.a) bufPush(pb, 'a');
    if (np.b && !prev.b) bufPush(pb, 'b');
    if (np.x && !prev.x) bufPush(pb, 'x');
    if (np.y && !prev.y) bufPush(pb, 'y');
    padNudge(room, seat, prev, np, t);
    return null;
  }
  if (a === 'aim') {
    // Mouse aim (Round 44b, user: the Y-key aim was awkward — the
    // mouse must aim): a unit vector the big screen sends for its
    // local seats in the two gun games. processGuns applies it as
    // the facing while it is fresh; hull motion is unaffected.
    if (g.id !== 'xe-tank' && g.id !== 'thu-thanh') return null;
    const ax = Number(body.x), ay = Number(body.y);
    if (!Number.isFinite(ax) || !Number.isFinite(ay)) return null;
    const len = Math.hypot(ax, ay);
    if (len < 0.2) return null;
    if (!g.aimMouse) g.aimMouse = {};
    g.aimMouse[seat] = { x: Math.round(ax / len * 100) / 100, y: Math.round(ay / len * 100) / 100, tick: g.tickCount };
    return null;
  }
  if (a === 'setAim') {
    // Đại Bác Căn Góc: exact aim for slider-style clients (and tests).
    // Only the cannon whose turn it is, only during the aim phase;
    // the pad sweep writes the very same fields.
    if (g.id !== 'can-goc' || g.phase !== 'aim' || g.turnSeat !== seat) return 'Chưa tới lượt bạn căn góc.';
    const c = g.cannons[seat];
    if (!c || !c.alive) return 'Pháo của bạn đã bị phá huỷ.';
    if (typeof body.angle === 'number' && isFinite(body.angle)) c.angle = Math.max(5, Math.min(85, body.angle));
    if (typeof body.power === 'number' && isFinite(body.power)) c.power = Math.max(0, Math.min(100, body.power));
    if (body.face === 1 || body.face === -1) c.face = body.face;
    return null;
  }
  if (a === 'setWeapon') {
    if (g.id !== 'can-goc' || g.phase !== 'aim' || g.turnSeat !== seat) return 'Chưa tới lượt bạn chọn đạn.';
    const kind = body.weapon;
    if (!CANNON_WEAPONS[kind]) return 'Loại đạn không hợp lệ.';
    if (kind !== 'std' && ((g.ammo[seat] || {})[kind] || 0) <= 0) return 'Đã hết loại đạn này.';
    g.weaponSel[seat] = kind;
    return null;
  }
  if (a === 'chat') {
    if (g.id === 'ma-soi') {
      // Day discussion is public — but the dead only watch: a ghost
      // who could still talk could leak night knowledge.
      if (g.phase !== 'discuss') return 'Chỉ trò chuyện được trong lúc bàn luận ban ngày.';
      if (!g.wolf.alive[seat]) return 'Bạn đã chết — chỉ theo dõi thôi nhé.';
      const text = String(body.text || '').trim().slice(0, 60);
      if (!text) return 'Hãy nhập lời nhắn.';
      g.chatLog.push({ seat, text, at: t });
      if (g.chatLog.length > 40) g.chatLog = g.chatLog.slice(-40);
      return null;
    }
    return 'Game này không có trò chuyện.';
  }
  if (a === 'tap') {
    if (g.id === 'cheo-thuyen') {
      if (g.phase !== 'row') return null;
      // A press is an in-window stroke when its server receipt time is
      // within +-ROW_WINDOW_MS of the nearest beat; one stroke per
      // player per beat. Anything else is a splash (miss, no penalty).
      const k = Math.round((t - g.rowStart) / ROW_BEAT_MS);
      const key = seat + ':' + k;
      if (k >= 0 && k < ROW_BEATS && Math.abs(t - (g.rowStart + k * ROW_BEAT_MS)) <= rowWindowMs(room) && !g.stroked[key]) {
        g.stroked[key] = 1;
        addRowDistance(room, seat, k, t);
      } else {
        g.splash[seat] = (g.splash[seat] || 0) + 1;
      }
      return null;
    }
    return 'Game này không dùng nút bấm.';
  }
  if (a === 'answer') {
    if (g.id !== 'do-vui' || g.phase !== 'question') return 'Chưa đến lúc trả lời.';
    if (g.inputs[seat]) return null;
    const c = body.choice;
    if (!Number.isInteger(c) || c < 0 || c > 3) return 'Đáp án không hợp lệ.';
    g.inputs[seat] = { choice: c, at: t };
    return null;
  }
  if (a === 'vote') {
    if (g.id === 'ma-soi') {
      if (g.phase !== 'vote') return 'Chưa đến lúc bỏ phiếu.';
      if (!g.wolf.alive[seat]) return 'Bạn đã chết — chỉ theo dõi thôi nhé.';
      if (g.votes[seat] != null) return null;
      const target = body.seat;
      if (!Number.isInteger(target) || target === seat || !playerAt(room, target) || !g.wolf.alive[target]) return 'Không bỏ phiếu cho người này được.';
      g.votes[seat] = target;
      return null;
    }
    return 'Chưa đến lúc bỏ phiếu.';
  }
  if (a === 'wolfShoot') {
    if (g.id !== 'ma-soi' || g.phase !== 'hunterShot') return 'Chưa đến lúc bắn.';
    const w = g.wolf;
    if (w.pendingHunter !== seat) return 'Chỉ Thợ Săn mới được bắn phát này.';
    const target = body.seat;
    if (!Number.isInteger(target) || target === seat || !playerAt(room, target) || !w.alive[target]) return 'Không bắn được người này.';
    resolveHunterShot(room, t, target);
    return null;
  }
  if (a === 'wolfVote' || a === 'wolfGuard' || a === 'wolfSeer' || a === 'wolfWitch') {
    if (g.id !== 'ma-soi' || g.phase !== 'night') return 'Chưa đến lúc hành động ban đêm.';
    const w = g.wolf;
    if (!w.alive[seat]) return 'Bạn đã chết — chỉ theo dõi thôi nhé.';
    const role = w.roles[seat];
    const target = body.seat;
    const targetOk = Number.isInteger(target) && !!playerAt(room, target) && !!w.alive[target];
    if (a === 'wolfVote') {
      if (role !== 'soi') return 'Chỉ có sói mới chọn con mồi.';
      if (w.wolfVotes[seat] != null) return null;
      if (!targetOk || target === seat) return 'Không chọn được người này.';
      w.wolfVotes[seat] = target;
      return null;
    }
    if (a === 'wolfGuard') {
      if (role !== 'bao-ve') return 'Chỉ có Bảo Vệ mới chọn người để bảo vệ.';
      if (w.guardPick != null) return null;
      if (!targetOk) return 'Không chọn được người này.';
      if (target === w.guardLast) return 'Đêm qua bạn đã bảo vệ người này rồi — luật không cho bảo vệ cùng một người hai đêm liền.';
      w.guardPick = target;
      return null;
    }
    if (a === 'wolfSeer') {
      if (role !== 'tien-tri') return 'Chỉ có Tiên Tri mới soi được người khác.';
      if (w.seerPick != null) return null;
      if (!targetOk || target === seat) return 'Không soi được người này.';
      wolfSeerApply(room, seat, target);
      return null;
    }
    // wolfWitch: incremental — set the save flag and/or a poison
    // target first, then confirm with done:true (the phone renders
    // her current choices back from the view between steps).
    if (role !== 'phu-thuy') return 'Chỉ có Phù Thủy mới dùng thuốc được.';
    if (w.witch.done) return null;
    if (body.done === true) { w.witch.done = true; return null; }
    if (typeof body.save === 'boolean') {
      if (body.save) {
        if (w.saveLeft <= 0) return 'Thuốc cứu đã dùng hết rồi.';
        if (!wolfWolvesIn(room)) return 'Sói chưa chọn xong con mồi — đợi một chút.';
        if (wolfVictim(room) == null) return 'Đêm nay sói chưa chọn được ai.';
      }
      w.witch.save = body.save;
      return null;
    }
    if (body.poison === null) { w.witch.poison = null; return null; }
    if (body.poison !== undefined) {
      if (w.poisonLeft <= 0) return 'Thuốc độc đã dùng hết rồi.';
      const pt = body.poison;
      if (!Number.isInteger(pt) || !playerAt(room, pt) || !w.alive[pt] || pt === seat) return 'Không đầu độc được người này.';
      w.witch.poison = pt;
      return null;
    }
    return null;
  }
  if (a === 'roll') {
    if (g.id !== 'ca-ngua' || g.phase !== 'roll') return 'Chưa đến lúc thảy xúc xắc.';
    if (g.ng.turn !== seat) return 'Chưa tới lượt của bạn.';
    nguaRoll(room, t);
    return null;
  }
  if (a === 'move') {
    if (g.id !== 'ca-ngua' || g.phase !== 'pick') return 'Chưa đến lúc đi ngựa.';
    if (g.ng.turn !== seat) return 'Chưa tới lượt của bạn.';
    const h = body.horse;
    if (!Number.isInteger(h) || g.ng.legal.indexOf(h) < 0) return 'Ngựa này đi không được.';
    nguaMove(room, seat, h, t);
    return null;
  }
  if (a === 'chessMove') {
    if (g.id !== 'co-vua' || g.phase !== 'chess') return 'Chưa đến lúc đi cờ.';
    const ch = g.ch;
    if (ch.turn !== seat) return 'Chưa tới lượt của bạn.';
    const from = body.from, to = body.to;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 63 || to < 0 || to > 63) return 'Nước đi không hợp lệ.';
    const legal = chessLegal(ch.board, ch.colors[seat], ch.castling, ch.ep);
    const promoWant = typeof body.promo === 'string' ? body.promo.toUpperCase() : 'Q';
    const m = legal.find((mv) => mv.from === from && mv.to === to && (!mv.promo || mv.promo.toUpperCase() === promoWant));
    if (!m) return 'Nước đi không hợp lệ.';
    chessApplyMove(room, seat, m, t);
    return null;
  }
  if (a === 'caroMove') {
    if (g.id !== 'co-caro' || g.phase !== 'caro') return 'Chưa đến lúc đi caro.';
    const cr = g.cr;
    if (cr.turn !== seat) return 'Chưa tới lượt của bạn.';
    const cell = body.cell;
    if (!Number.isInteger(cell) || cell < 0 || cell > 224) return 'Nước đi không hợp lệ.';
    if (cr.board[cell] !== 0) return 'Ô này đã có quân rồi.';
    caroApplyMove(room, seat, cell, t);
    return null;
  }
  if (a === 'oaqMove') {
    if (g.id !== 'o-an-quan' || g.phase !== 'oaq') return 'Chưa đến lúc rải quân.';
    const oq = g.oq;
    if (oq.turn !== seat) return 'Chưa tới lượt của bạn.';
    const cell = body.cell, dir = body.dir;
    if (!Number.isInteger(cell) || (dir !== 1 && dir !== -1)) return 'Nước đi không hợp lệ.';
    if (!oq.sides[seat] || oq.sides[seat].indexOf(cell) < 0) return 'Chỉ rải được ô dân của bạn.';
    if (!oq.cells[cell] || oq.cells[cell].dan <= 0) return 'Ô này không còn dân để rải.';
    oaqApplyMove(room, seat, cell, dir, t);
    return null;
  }
  if (a === 'humMove') {
    if (g.id !== 'co-hum' || g.phase !== 'hum') return 'Chưa đến lúc đi.';
    const hm = g.hm;
    if (hm.turn !== seat) return 'Chưa tới lượt của bạn.';
    const from = body.from, to = body.to;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 44 || to < 0 || to > 44) return 'Nước đi không hợp lệ.';
    const side = seat === hm.linhSeat ? 'linh' : 'hum';
    const m = humLegalMoves(hm.pts, side).find((mv) => mv.from === from && mv.to === to);
    if (!m) return 'Nước đi không hợp lệ.';
    humApplyMove(room, seat, m, t);
    return null;
  }
  if (a === 'ctMove') {
    if (g.id !== 'chieu-tuong' || g.phase !== 'ctu') return 'Chưa đến lúc đi.';
    const ct = g.ct;
    if (ct.turn !== seat) return 'Chưa tới lượt của bạn.';
    const from = body.from, to = body.to;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 24 || to < 0 || to > 24) return 'Nước đi không hợp lệ.';
    const m = ctLegalMoves(ct.pts, ct.sideOf[seat]).find((mv) => mv.from === from && mv.to === to);
    if (!m) return 'Nước đi không hợp lệ.';
    ctApplyMove(room, seat, m, t);
    return null;
  }
  if (a === 'play') {
    if (g.id !== 'tien-len' || g.phase !== 'cards') return 'Chưa tới lượt bạn.';
    const tl = g.tl;
    if (tl.finished.indexOf(seat) >= 0) return 'Chưa tới lượt bạn.';
    if (tl.passed[seat]) return 'Bạn đã bỏ lượt vòng này rồi.';
    if (tl.turn !== seat) return 'Chưa tới lượt bạn.';
    const cards = body.cards;
    if (!Array.isArray(cards) || !cards.length) return 'Bài không hợp lệ.';
    const hand = tl.hands[seat] || [];
    const seenC = new Set();
    for (const c of cards) {
      if (!Number.isInteger(c) || c < 0 || c > 51 || seenC.has(c) || hand.indexOf(c) < 0) return 'Bài không hợp lệ.';
      seenC.add(c);
    }
    if (tl.firstPlay && cards.indexOf(0) < 0) return 'Lượt đầu phải có lá 3♠.';
    const combo = tlComboOf(cards);
    if (!combo) return 'Bộ bài này không hợp lệ.';
    if (tl.table && !tlBeats(combo, tl.table)) return 'Chưa chặn được. Đánh bộ mạnh hơn hoặc bỏ lượt.';
    tlPlayCards(room, seat, cards, t);
    return null;
  }
  if (a === 'pass') {
    if (g.id !== 'tien-len' || g.phase !== 'cards') return 'Chưa tới lượt bạn.';
    const tl = g.tl;
    if (tl.finished.indexOf(seat) >= 0) return 'Chưa tới lượt bạn.';
    if (tl.passed[seat]) return 'Bạn đã bỏ lượt vòng này rồi.';
    if (tl.turn !== seat) return 'Chưa tới lượt bạn.';
    if (!tl.table) return 'Bạn đang cầm cái, phải đánh bài.';
    tlPassTurn(room, seat, t);
    return null;
  }
  return 'Hành động không hợp lệ.';
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
