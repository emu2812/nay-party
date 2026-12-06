# ROUND 86 — Bloop-model host-run matches (2026-12-06)

User demand: Bloop Party's model — "the game runs in the web browser
on the host machine; the server only matches rooms and relays".
Scope per brief: rooms WITH a host page. Phone-only rooms keep the
DO-run model this round.

## Design (written before implementation)

### Engagement
Host-run engages only when ALL hold, decided at the start tap:
- The starter is a real host page: role 'host', NOT the Round-68
  hostPlayer (online creator playing on their own player page —
  fallback (a): those rooms stay DO-run this round).
- The page has the engine bundle loaded (engReady()). If not, the
  page sends a plain startGame and the DO runs the match exactly as
  today — fallback (b) by construction.
- At least one remote human is in the room (type human, not local,
  not hostSeat). If none, the older pure-local mode engages instead
  (localEligible is checked first, unchanged).
- No playlist is active (playlist rooms stay DO-run this round: the
  intermission auto-start lives in advance() on the server room,
  which has no game in host-run; excluded rather than half-ported).

Wire-up: the host page sends startGame/quickStart/replay with
`hr: 1`. hostAction validates exactly as the normal start (phases,
startCheck, seat min/max, quickStart bot fill FIRST so the roster
the mirror copies is final), then — instead of createGame — sets:
  room.hostRun = { game, startedAt, beatAt, prev }   (prev = phase
  the room was in, for abort), room._hrSeq = 0, room._hrQueue = [],
  room.phase = 'playing', room.guide = null. NO room.game is ever
  created on the server for a host-run match.
The response view carries `hostRun: { game }` (additive buildView
field). On seeing it, the page builds the local mirror from that
view (same localMirror() as local play — it now includes the remote
humans), forces the mirror phase back to 'choosing' (or 'results'
for replay), dispatches the same start body into the mirror, and
sets S.localActive (reusing the entire local render/pad/panel
machinery) PLUS S.hostRun (the relay behaviours below). If the
mirror fails to start, the page sends hrAbort and the server
restores the pre-start phase — the room is never left in a
'playing' phase with no runner.
Adoption safety net: if the start response is lost, the next
polled/pushed view with hostRun set makes the host page adopt the
runner role (hostRunBegin with a synthesized startGame body).

### Relay protocol
Inputs (remote player -> host):
- Every player input is appended to room._hrQueue with a
  monotonically increasing id (room._hrSeq) BEFORE any fan-out, on
  BOTH lanes, so there is exactly one ordering and one dedup key.
  Entry: { id, seat, body } — body is the exact playerAction body
  the player sent (pad, aim, setAim, setWeapon, chat, tap, answer,
  vote, wolf*, roll, move, tl*, symbol, choose, setPref...). Because
  ALL game inputs in every game already flow through
  playerAction(room, player, body), routing them to the host
  mirror's playerAction covers every game — including all
  turn-based ones — by construction. (Audit result: no game input
  reaches the engine by any other path; host-local seats keep their
  existing forSeat/local paths into the same mirror.)
- WS lane: DO webSocketMessage, when room.hostRun is set and the
  sender is a player, queues instead of dispatching, then forwards
  the entry at once to the host socket as { type:'input', items }.
- HTTP lane: worker /action does the same queueing (playerAction is
  NOT called), pokes the DO, and the DO's /poke handler forwards
  the whole un-acked queue to the host socket. The host page ALSO
  pulls with a dedicated host action hrPull every ~120 ms (returns
  { ok, hostRun, items, seq }) and applies only ids greater than
  its last applied id — the WS forward and the HTTP pull are two
  deliveries of the same queue, deduped by id.
- Queue hygiene: the host includes `ack` (last applied id) in
  every view push; whoever handles the push prunes id <= ack.
  Cap 600 entries; on overflow the oldest PAD entries drop first
  (pads are state snapshots), discrete actions drop last.
Views (host -> remote players):
- The host builds each remote human seat's view with the very same
  buildView its engine bundle already ships (secrecy rules are
  therefore identical to DO-built views — a phone's private fields
  are built for that seat only) and pushes { type:'hrViews',
  views: { seat: view }, ack } over WS when the socket is open,
  else host action hrPush over HTTP. Cadence: at most one push per
  75 ms, only seats whose serialized view changed (serverNow
  neutralized, same diff rule as the DO's _sendState), gated by a
  cheap game-state signature so quiet turn-based positions cost
  nothing between moves. A beat-only push (empty views) goes out
  every 1 s regardless — it is the heartbeat.
- The DO keeps the latest pushed views ONLY in instance memory
  (this.hrViews, the same lifetime class as lastSent) — relayed
  views never touch DO storage. Fan-out: _sendState serves the
  relayed view for a player socket when hostRun is active; the
  worker /state handler asks the DO's internal /hrstate endpoint
  for the seat's relayed view and falls back to the buildView
  shell (phase 'playing', game null, hostRun marker) when the DO
  has none yet (cold instance / first seconds).
- Clock discipline: relayed views keep the HOST's clock in
  serverNow and in every anchor timestamp. They are never
  re-stamped: a receiving page derives its clock offset from the
  views it actually renders, so host-built views stay
  self-consistent exactly as DO-built ones are today. (Known
  cosmetic edge: if the host clock runs ahead of the server clock,
  the first server-built results view can read as "older" than the
  last host-built view for the poll path's viewStale check; the
  WS push path has no such check and lands it immediately, and
  polls catch up within the skew. Noted, not patched over.)
Heartbeat + results:
- beatAt (on the room record) is stamped by hrPush/hrViews
  handling, throttled to one storage write per >=500 ms of beat
  movement.
- Results reuse the localSyncResults trust model verbatim: the
  hostAction gate now accepts room.localPlay OR room.hostRun; the
  page's existing localSyncResults() (score deltas vs the start
  snapshot, locally-added bots — always empty for host-run since
  the roster is server-final before the mirror is built) folds the
  match into the room totals, sets phase 'results', clears the
  marker and the queue. No second sync mechanism exists.

### Fallbacks
(a) Phone-only rooms (screen 'none' / mode 'online', creator on a
    player page): hostRunEligible is false there by construction
    (no role-'host' non-hostPlayer page ever starts the match);
    even if a stray `hr: 1` arrived, nothing else changes — the
    start handlers only take the hr branch when the flag is set,
    and the flag is only ever sent by an eligible host page.
    Additionally the hr branch requires a remote human to exist?
    NO — see "engagement race" below.
(b) Host page not engine-capable / engine fails: the page only
    sends hr:1 when engReady(); if the mirror start throws, the
    page hrAborts and the NEXT start tap is a normal server start.
    If the host page dies BEFORE engaging (tab closed at the
    chooser), no hr:1 was ever sent — DO-run as today.
(c) Host vanishes mid-match: hrReap(room) runs on every contact
    path (worker /state + /action, DO /poke, webSocketMessage,
    alarm). If now - beatAt > 3000 the match ends where it stands:
    phase 'results', lastGame = { id, name, points: {},
    standings: current, aborted: true }, hostRun + queue cleared,
    broadcast. No points are banked for the aborted match (points
    only ever move via endGame/syncLocalResults) — "current
    standings" is literal. The DO alarm stays armed during hostRun
    (it is the reaper of last resort when every socket is gone but
    the room is polled later; _syncAlarm's driven-demotion keeps
    its cost at the 250 ms backstop while the host beats).
Engagement race (noted while designing): two host pages for one
room cannot exist (one host token, and a second tab's start tap
just re-sends the same actions). A remote human LEAVING between
the roster check and hr:1 landing is harmless: the mirror simply
includes a seat nobody drives (same as a disconnected player in
DO-run today). A remote human JOINING mid-match is impossible
(joins are rejected while phase is 'playing', and hostRun sets
'playing' before any join can slip in).

### Page-side gating reuse
S.hostRun rides on S.localActive: poll(), tick()'s stall-rescue,
the WS state handler, version checks and the gap histories all
already gate on !S.localActive, so a host-run match inherits the
whole "the engine in this page is the source of truth" discipline
unchanged. The differences are additive: hrPump() inside
localTick (input pull + view push), the WS 'input' frame handler,
hrAbort on quitToChoosing (routed to the server BEFORE localStop
so the room lands on 'choosing', not on reaped 'results'), and a
netmeter label that says this machine runs the match (the old
"TẠI CHỖ — không qua mạng" text would be a lie here).

### What the rig can and cannot prove
The rig's fake DO has no acceptWebSocket/getWebSockets, so the
WS relay (input forward + view fan-out over sockets) CANNOT be
exercised there — it is covered by code path symmetry with the
proven /poke broadcast and by the node-level tests of the queue.
The HTTP lane is fully provable and IS proven end-to-end in a
real browser on the rig (host page + player page, WS dead by
construction there): engagement, queueing, hrPull application,
hrPush fan-out via /hrstate + /state, results sync, reap.
Numbers are reported with the lane they were measured on.

## Implementation log (as landed, 2026-12-06)

Built exactly to the design above. Final web build (rig-verified): `f26aa97c7f`. NOT deployed, NOT committed — the parent agent reviews and ships.

- **src/engine2.mjs** — `hrGate` / `hrSetup` / `hrEnqueue` (cap 600, oldest pads drop first) / `hrPrune` / `hrReap` helpers beside hostDispatch; `hr: 1` branches in startGame (checked BEFORE clearPlaylist, so a playlist room can never slip in), quickStart (after the bot fill finalizes the roster) and replay; new host actions `hrPush` (beat + ack-prune) and `hrAbort` (idempotent, restores the pre-start phase); `syncLocalResults` gate extended to hostRun with marker + queue cleanup on success; `quitToChoosing` hostRun branch; buildView gains the additive `hostRun: { game }` field.
- **src/roomstore.mjs** — instance-local relay store `this.hrViews` (seat → host-pushed view; never written to DO storage); `_sendState` hostRun path (host socket gets nothing, player sockets get their relayed view or the buildView shell); `_forwardQueue` (queued inputs → host sockets as `{type:'input', items}`); webSocketMessage: host `{type:'hrViews'}` frames (beat re-stamp throttled to ≥500 ms of movement, ack prune, view store, broadcast) and the player queueing branch (no dispatch while hostRun); reap calls in webSocketMessage (AFTER the hrViews branch — a heartbeat frame is proof of life), fetch `/poke` (reap + queue drain), and `alarm()` (reap BEFORE the no-sockets disarm); `_syncAlarm` treats hostRun as active; new internal endpoints POST `/hrviews` and GET `/hrstate`.
- **src/main.mjs** — `/state`: reap on contact; a player's state during hostRun is the DO-relayed view returned VERBATIM (never re-stamped — the host's clock owns its anchors), shell as fallback. `/action`: reap on contact; host `hrPull` answered read-only before advance/dispatch; player actions during hostRun are queued (pad → tiny ack, discrete → relayed view or shell); host `hrPush` views are forwarded to the DO `/hrviews` endpoint before the poke.
- **src/page.mjs** — `hostRunEligible()` (real host page, engine ready, no playlist, ≥1 remote human; hostPlayer excluded); act() start branch sending `hr: 1` and falling back to the ordinary started view when the server declines; `hostRunBegin()` (mirror from the marker view, phase forced to choosing/results for the mirror's own start gate, hrAbort on any mirror failure); adoption via `hrMaybeAdopt()` from poll() and the WS state handler (with a 5 s post-quit guard); `hrPump()` inside localTick (HTTP pull every ~120 ms, view push ≤1/75 ms behind a game-state signature + per-seat serialized diff, 1 s beat-only pushes, WS `{type:'hrViews'}` when the socket is open); `hrApplyItems()` (id-ordered, deduped against L.hrAck, applied via E.playerAction); quitToChoosing fires the server action alongside the mirror dispatch; localStop clears all hr state; the netmeter tells the truth in host-run ("VÁN CHẠY TRÊN MÁY NÀY — bạn bè nối qua mạng", not the TẠI CHỖ text).
- **Backgrounded-host safeguard found by the rig proof**: a host tab that loses the foreground gets its rAF starved, which would stall the runner and trip the 3 s reap. hostRunBegin therefore also arms a 250 ms backup interval calling localTick (advance() is time-based, so while rAF is healthy the extra calls find nothing due; local play does NOT get this timer — Round 22's one-clock rule is untouched there). Cleared in localStop.

### Verification (final build f26aa97c7f)
- tests/hostrun-check.mjs (new): **39/39** — engagement, queue order + tiny ack, discrete actions queue, hrPull, ack prune, verbatim view relay on /state, results folding (exact 300/200) + repeat-sync refusal, reap on contact, reap on the DO alarm, beating host never reaped, plain start unchanged, hrAbort restore, quitToChoosing, playlist exclusion, queue-cap pad-drop order.
- Full battery: local-test **699**, deep-drive **588–589 / 0 failures** (two runs; the count varies with match outcomes), discrim PASS, laser 21/21, chess 21/21, hostile 125/0, caro 34/34, oaq 27/27, hum 23/23, ctu 32/32, extracted page script `node --check` OK.
- Rig browser proof `~/workspace/boottest/probe86.mjs`: **21 passed, 0 failed** (HTTP lane — the rig's fake DO has no WebSocket support). Day-ra: host-run engaged, the player's first relayed view arrived 456 ms after the start tap; a held remote pad first moved the blob on the host screen at 165 ms and travelled x 7.33 → 10.7; the player's own page showed their blob at 10.53; the player page received 25 distinct state updates in 3 s; a local keyboard seat's keydown became a rendered move on the host screen in 10 ms (in-page measure). Cờ Caro: the remote player's turn arrived through the relay and their stone landed on the host mirror board and in their own view with the same mark. Host vanish: closing the host page put the player on the aborted-results screen in 2,684 ms and settled the server room on results. Screenshots in `~/workspace/nay-party-shots/r86/` (host arena mid-match with the host-run netmeter label; the player's results screen after the vanish). 0 page errors throughout.
- **Not proven here**: the WebSocket relay lane (needs the live deployment — the rig cannot carry it; it shares hrEnqueue/hrPrune and the same queue ids as the proven HTTP lane), and any real-machine/real-network timing. Rule-rejection feedback for remote players (e.g. an illegal-move toast) is not relayed back in this round — a rejected action simply does not change the state, same as a silent no-op; surfacing it is a possible follow-up.

## Deploy (main agent, 2026-12-06)
Reviewed: host-run proof screenshot viewed (netmeter "VAN CHAY TREN
MAY NAY", remote player BanXa in arena); battery re-run independently
— hostrun-check 39/39, local-test 699, deep-drive 588/0. Deployed
build f26aa97c7f, commit 84354af. Live two-tab verification of the WS
relay lane requested via cloud browser (the rig cannot prove WS);
result recorded in the user report + MEMORY.
