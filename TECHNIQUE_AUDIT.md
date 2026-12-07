# TECHNIQUE AUDIT — Bloop Party techniques vs Nảy Party (live build)

Round 99, Part 2. Ordered by the user: "check kỹ từng cái một"
(check every single one). Method: every motion / network / render
technique documented in `~/workspace/bloop-forensics/BLOOP_FORENSICS.md`
(the dossier, cited as §) is compared against our **current live
build — Round 97, `cd56220a21`** (Round 98 is rolled back; its own
regression is diagnosed in ROUND99_NOTES.md). This is an audit of
techniques, not a copy of their code: Bloop's code was never read
into our tree; every "ours" entry below is our own implementation,
most of it written from the dossier's *descriptions* in Rounds
86–93.

Verdicts: **MATCH** (same technique, equivalent effect) ·
**DIVERGENT** (we do something materially different) ·
**NOT-ADOPTED** (we don't do it at all). Deliberate divergences
(user rules, synthesis decisions) are marked as such — a divergence
is a fact, not automatically a defect.

---

## A. Topology & networking

### A1. Host browser is the sole simulator/renderer; server only signals
- **Bloop** (§1, §2.1): the TV/laptop browser simulates and renders
  everything; the server is a signaling relay + ICE/config service.
  Game traffic never touches a server.
- **Ours**: two simulation topologies coexist. Host-run (Round 86):
  the host page simulates in-page, the DO relays inputs/views and
  keeps score — close to Bloop. DO-run: phone-only rooms (no host
  page) simulate **inside the Cloudflare Durable Object** at a
  62.5 ms alarm — a topology Bloop doesn't have, required by our
  "each on their own phone, no common screen" mode.
- **Verdict: DIVERGENT** (by product scope — 5 play modes vs
  Bloop's 1). **Feel impact: MEDIUM** — in host-run rooms the
  topologies are equivalent; in DO-run rooms every input and view
  crosses the internet twice, which no client technique can hide.

### A2. WebRTC per pad: two data channels (control ordered / input unreliable)
- **Bloop** (§2.3): one RTCPeerConnection per pad;
  `control {ordered:true}`, `input {ordered:false,
  maxRetransmits:0}`; host is offerer.
- **Ours**: Round 88B, host-run rooms only — one PC per remote seat,
  host offerer, `input {ordered:false, maxRetransmits:0}` for pads,
  `control {ordered:true}` for discrete actions. Plus fallback
  lanes Bloop doesn't need (DO relay queue, HTTP) that stay live
  when RTC fails.
- **Verdict: MATCH** (in host-run rooms). **Feel impact: HIGH when
  direct** — this is the single biggest input-latency technique;
  where NAT refuses, we fall back to relay (see A4).

### A3. Sequence stale-drop for state inputs; no acks, no retransmit
- **Bloop** (§2.3): per-type, per-pad monotonic seq; `seq <= last`
  is silently dropped; the unreliable channel + seq is the whole
  design.
- **Ours**: `rtcSeqAccept` — per-seat monotonic seq guard shared
  across BOTH lanes (RTC + relay), so a relayed older pad can never
  rewind a fresher RTC pad and a duplicate can never double-latch
  an edge. Same effect, slightly wider guard.
- **Verdict: MATCH.** **Feel impact: MEDIUM** — stale inputs die
  instead of arriving late; this is designed-in in both.

### A4. ICE credential service (TURN), cache discipline, iceReady ≤ 3 s
- **Bloop** (§2.2): TURN credentials fetched per client id
  (`tv:<code>`), cached (6 h prefetch horizon, 1 h validity
  margin, 4 s abort, 15 s failure back-off), Google STUN fallback
  always appended, peer creation waits ≤ 3000 ms for ICE.
- **Ours**: Google STUN only. No TURN, no credential service, no
  cache discipline (nothing to cache).
- **Verdict: DIVERGENT — deliberate.** Round 90 skipped TURN:
  Cloudflare TURN is metered past its free tier with no hard stop,
  which violates the user's absolute-free rule; the API token also
  lacked Calls permission. **Feel impact: MEDIUM** — only for
  players behind hostile NATs, who ride the DO relay instead of a
  TURN relay (more hops, more jitter). Reopen condition is on
  record in ROUND90_NOTES.md.

### A5. Signaling: racing-socket reconnect + raw-frame heartbeat
- **Bloop** (§2.1): dedicated signaling WS; on trouble, parallel
  sockets spawn at [2.5 s, 4 s, 6 s] (max 3, first to open wins);
  reconnect delay 1 s doubling to 10 s; raw `'ping'` every 20 s,
  dead at 45 s silence; fatal close 4409 stops reconnecting;
  `wake()` on visibility return.
- **Ours**: signaling rides the room WebSocket to the DO plus HTTP
  actions. No racing sockets. The connection watchdog is a
  deliberate no-op during play (Round 80, user order: never cut a
  match) — silence only re-routes between WS and the serialized
  HTTP lane.
- **Verdict: DIVERGENT** (partly deliberate). **Feel impact: LOW**
  during play (nothing is cut, by design); **MEDIUM** for recovery
  speed after a genuinely dead path — our recovery is a re-route,
  theirs is a race.

### A6. Liveness: host sweep, per-pad kicks, quality states
- **Bloop** (§2.3): 2 s sweep; no-hello kick at 15 s; silence kick
  60 s (300 s while a match flag is set); `lost` at 5 s silence;
  ICE failed/closed → lost immediately.
- **Ours**: nobody is kicked mid-play (Round 80 user order). The
  opposite edge is guarded instead: if the HOST page stops beating
  for > 3 s, the server ends the match at current standings. Dead
  player sessions are handled by takeover (Round 92), not kicks.
- **Verdict: DIVERGENT — deliberate.** **Feel impact: LOW** — a
  frozen phone never stalls our sim (host-run ignores it; DO-run
  treats it as idle input). The 3 s host-reap is harsher than
  anything Bloop does to pads, but it targets the runner, not a
  player.

### A7. Per-pad connection telemetry (path, RTT, quality)
- **Bloop** (§2.3, §5): `getStats` ~every 30 s once the path is
  known; path classified direct/relay + candidate types +
  protocol; pads self-report RTT in `ping`; `rtt > 600 ms` →
  `degraded`; quality good/degraded/lost shown in host UI.
- **Ours**: Round 88B/93 — host reads `getStats` every **5 s** per
  connected peer (more frequent than Bloop), classifies relay vs
  direct from the local candidate type, RTT from the candidate
  pair; per-player samples are aggregated (median/p90) into the
  results-screen connection card, and the netmeter shows the
  direct/through-server path live. Differences: no candidate-pair
  protocol/type detail, RTT is host-measured only (no pad-reported
  RTT), the "slow" label uses 500 ms (adopted from Kahoot, not
  Bloop's 600 ms), and there are no live per-pad quality states in
  the host UI during play — attribution is fullest after the match.
- **Verdict: PARTIAL MATCH.** **Feel impact: LOW** for motion;
  **MEDIUM** for diagnosis — when a friend lags we can name their
  path/RTT after the match, less completely during it.

### A8. Pad handshake: version gate + device info
- **Bloop** (§2.4): `pad:hello {version}`; below MIN_PAD_VERSION →
  `error/version-mismatch` + kick after 1 s; `pad:info` carries
  OS/sensors/model for the host UI.
- **Ours**: no protocol version gate. Our versioning problem is
  different (web pads always load the current page): a build
  version check + update badge, and the APK is a WebView shell
  over the same page. Identity is a session token with takeover
  semantics (Round 92).
- **Verdict: DIVERGENT.** **Feel impact: NONE** — no native pad
  app exists to skew.

### A9. Dumb pads, host-composed UI (`ui:context`), no game state to pads
- **Bloop** (§2.4): the host tells each pad which buttons exist,
  their labels, the screen title; **pads receive no game state at
  all** (full send-site audit in the dossier).
- **Ours**: phone pages render full per-seat views, including
  secret state (Ma Sói roles, Tiến Lên hands) — required by our
  own-screen modes and secret-information games, which Bloop's
  scope (4 pads, one shared screen, no secrets) never needs.
  Controller-preference phones still receive their seat view.
- **Verdict: NOT-ADOPTED — by design.** **Feel impact: HIGH,
  structural** — this is the root reason our sync budget is
  larger: every seat's view is built, serialized, pushed and
  rendered. It is a product-scope difference, not an oversight.

### A10. Server clock via signaling (`server-time`)
- **Bloop** (§2.4): signaling `server-time {now}` → extrapolated
  server clock; used for config/license timing, not gameplay.
- **Ours**: views carry `serverNow`; pages track the offset
  (`noteServerTime`) and use it for anchor timing on remote views.
- **Verdict: PARTIAL MATCH** (different use). **Feel impact: LOW.**

---

## B. Simulation & rendering

### B1. One rAF, four ordered phases (INPUT → TICK → DRAW → OVERLAY)
- **Bloop** (§3.1): a single `requestAnimationFrame` loop;
  callbacks sorted by (order, seq); per-callback errors caught and
  logged ≤ 1/s; the loop stops when no callbacks remain.
- **Ours**: on the host page, ONE rAF loop (`rafLoop`) drives
  `localTick` (sim) + interpolation/draw — the Round 22 one-clock
  discipline. But around it run independent timers: poll 800 ms,
  tick 150 ms, a 250 ms host-run backup timer, `hrPump`'s internal
  gates (75/120/1000 ms), netmeter timers. There is no input-drain
  phase and no phase ordering; a throwing `localTick` aborts the
  whole local match to the server path (`localAbort`) instead of
  being contained per callback.
- **Verdict: DIVERGENT.** **Feel impact: MEDIUM** — the extra
  timer lanes interleave with frame work; Part 1 measured
  `hrPump`'s gated calls (~5 ms at the sandbox weak profile)
  landing inside frame time in host-run rooms.

### B2. Fixed timestep 60 Hz, dt clamp 50 ms (max 3 steps, drop the rest)
- **Bloop** (§3.2): `FRAME = 1/60`, `MAXDT = 0.05`; a hitching
  frame runs at most 3 steps and **drops** the remainder — no
  spiral of death, ever.
- **Ours (live)**: fixed step too, but 16 Hz (62.5 ms); steppers
  catch up ≤ 8 ticks (500 ms of sim) per call, then resync-drop
  the backlog; `advance()` guard 40. Round 98 converted the sim
  to 1/60 substeps (catch-up cap 30) — and regressed feel on the
  user's machine for reasons diagnosed in ROUND99_NOTES.md (the
  steppers were NOT the expensive part).
- **Verdict: DIVERGENT.** **Feel impact: HIGH** — the core motion
  gap: at 16 Hz, fast curving motion is integrated coarsely
  (Đua Máy Bay bot deviation ~0.3 u at Round 97) and every
  tick-domain guarantee (B4) inherits the 62.5 ms quantum.

### B3. Single canvas 2D for all gameplay; DOM is only the shell
- **Bloop** (§3.3): one canvas per game screen, `getContext('2d')`
  everywhere, no WebGL; draw in CSS pixels, DPR ≤ 2.
- **Ours**: Round 88A put the *mover layer* of the canvas games
  on one canvas with raster-cached sprites; the stage/field is
  still DOM-built per game, and several games still move DOM
  elements per frame (Round 97 notes, honest list). DPR is capped
  at 2 in the canvas layer (same value).
- **Verdict: PARTIAL MATCH.** **Feel impact: MEDIUM** — DOM
  movers pay layout/paint per frame on weak GPUs; on the sandbox
  profile the patch cost measured small (0.2–1.3 ms/frame), so
  this is structural debt, not today's bottleneck.

### B4. Smoothing inside the sim (per-game exponential approach rates)
- **Bloop** (§3.4): there is nothing to interpolate — all entities
  are local. Feel comes from physics: velocity approaches target
  with `min(1, h × lerp)` exponential factors, per-game constants
  (MOVE_LERP 11, AIR_LERP 4, …), substeps with swept collision,
  impulses decay `exp(−k·dt)`.
- **Ours**: smoothing lives in the **render layer** because state
  crosses a network in our other topologies: server-clock anchor
  pairs, one-tick (62.5 ms) interpolation for non-own movers, 12 ms
  extrapolation for own movers, client prediction in 7 games,
  blocked-axis detectors. In-sim, our steppers integrate with
  per-tick increments; some games shape velocity, but there is no
  uniform per-second exponential-approach idiom and no substepped
  swept collision (per-tick discrete collision + per-game
  corrections instead — e.g. the Round 77/88B bomb and hitbox
  work).
- **Verdict: DIVERGENT.** **Feel impact: HIGH** — render-side
  smoothing costs one tick of delay for other players' movers and
  cuts corners on curves; in-sim shaping has neither problem but
  needs the physics expressed per-second (the Round 98 lesson:
  the re-base is possible, the *page pipeline* around it is what
  broke).

### B5. Adaptive quality governor (draw-budget resolution stepping)
- **Bloop** (§3.3): detector over (frame gap, draw duration):
  slow = gap > 25 ms AND > 1.6× measured refresh; ignore gaps
  ≥ 250 ms; 60-frame window, ≥ 45 slow AND avg draw ≥ 8 ms →
  scale ×0.75, floor 0.5; steps down only; refresh is measured
  (smallest rAF gap > 2 ms).
- **Ours**: Round 88A ported this detector with its exact
  constants (`cvGovern`), plus one addition — a fully fast window
  steps the scale back up. It governs the canvas layer only;
  DOM-mover games have no draw budget.
- **Verdict: MATCH** (for the canvas layer). **Feel impact:
  LOW–MEDIUM** — it protects weak GPUs in canvas games; it cannot
  help CPU-bound frame loss (Part 1's regime).

### B6. Input application: per-frame drain, level coalescing, edge-carry
- **Bloop** (§3.5): each frame drains each pad's queue; level
  inputs coalesce (latest wins); a slot consumes **at most one
  edge per frame** — further edges are carried to the next frame,
  never dropped or doubled; `input:state` snapshots are diffed
  against the previous held set to synthesize edges.
- **Ours**: the guarantee is equivalent, the mechanism is
  tick-domain: padEdge latch + a per-bit FIFO press buffer (TTL
  20 ticks = 1.25 s, cap 8, alias bits share a verb slot) inside
  the engine; presses are carried until a stepper consumes them,
  never collapsed (Rounds 61/65). Level pads are latest-wins
  snapshots, sampled by the render loop every frame for predicted
  movers.
- **Verdict: PARTIAL MATCH.** **Feel impact: LOW–MEDIUM** — a
  carried press can wait up to one tick (62.5 ms) instead of one
  frame (16.7 ms); folds into B2's quantum.

### B7. Bots through the same input pipe; think ≤ 50 ms
- **Bloop** (§3.5): `botTick` produces pad-shaped messages into
  the same drain; ordinary bots think at most every 50 ms, games
  flagged `everyFrame` think every frame; difficulty lives in the
  plan (reaction/aim/slip per the synthesis dossier).
- **Ours**: bots are engine-internal brains (`botPlan` +
  `brainCadence` 8/16/24 ticks = 0.5/1.0/1.5 s by difficulty)
  evaluated inside the steppers — no pad-shaped messages, no
  every-frame tier. The FORENSICS_SYNTHESIS (C3) deliberately did
  NOT adopt Bloop's reaction table (0.32/0.16/0.05 s).
- **Verdict: DIVERGENT — deliberate.** **Feel impact: LOW** for
  smoothness; **MEDIUM** for bot character (ours react slower and
  more uniformly — a tuning choice on record, not a bug).

### B8. Motion input as a protocol (batched samples, host-side detectors)
- **Bloop** (§2.4, §3.6): timestamped gravity/accel/rotation
  samples in batches ≤ 8; host-side tilt (35° = full deflection,
  linear, no dead zone in the helper), step detector
  {up 0.18, rearm 0.05, min 200 ms}, flick detector {up 1.2,
  rearm 0.45, min 350 ms}.
- **Ours**: tilt is a local phone-page feature (Round 85):
  calibration pose at enable, dead zone 7° / 0.12 g, mapped to a
  synthetic disc position through the same disc path as touch.
  No sample batches, no step/flick detectors, nothing processed
  host-side.
- **Verdict: NOT-ADOPTED** (except basic tilt). **Feel impact:
  LOW** — we have no motion games (pump/step/flick) in the
  catalogue for the detectors to serve.

### B9. Pure sim modules → typed events; sim/presentation separated
- **Bloop** (§3.7): `tick(state, dt, inputs, config) → events[]`;
  the shell consumes typed events for sfx/haptics/score.
- **Ours**: steppers mutate room state; the page diffs successive
  views (signature-gated render) and derives sfx/vibration from
  the diffs (`vibrate()`, sfx hooks on view changes).
- **Verdict: PARTIAL MATCH** (effect equivalent, mechanism
  different). **Feel impact: NONE** — presentation parity;
  engineering cleanliness only.

### B10. Seeded RNG → deterministic sims
- **Bloop** (§3.7): mulberry32 seeded RNG; sims deterministic
  given seed + inputs.
- **Ours**: the engine uses `Math.random` (no seeded RNG found
  in engine1/engine2). No deterministic replay exists.
- **Verdict: NOT-ADOPTED.** **Feel impact: NONE.** (QA impact:
  MEDIUM — their replay-style regression testing is impossible
  here; synthesis C4 rated a replay engine CONSIDER, unbuilt.)

### B11. Per-game config objects; phases inside the sim
- **Bloop** (§3.7): each game = pure module + one config object
  of tuned constants; phases `count → play → result → over`
  live inside the sim with per-game timing constants.
- **Ours**: per-game constants exist as module-level consts in
  the engine (not a config object passed to a pure tick);
  countdown/play/results phases exist but are managed across
  engine + page + server.
- **Verdict: PARTIAL MATCH.** **Feel impact: LOW.**

### B12. Scope discipline as a performance technique (max 4 pads, 1 screen)
- **Bloop** (§5, §7.12): max 4 pads, one shared screen, short
  rounds — the small sync/render budget is a *scope choice*.
- **Ours**: up to 12 seats, five play modes, per-seat secrets,
  playlists. Every budget Bloop keeps small, we multiply.
- **Verdict: NOT-ADOPTED — deliberate product scope.** **Feel
  impact: structural** — it is the reason A9/B4 cannot transfer
  1:1, and why our per-frame costs scale with seats in a way
  Bloop's never do.

---

## Summary

| # | Technique | Verdict |
|---|---|---|
| A1 | Host-only simulation topology | DIVERGENT (scope) |
| A2 | WebRTC dual channels per pad | MATCH (host-run) |
| A3 | Seq stale-drop, no acks | MATCH |
| A4 | TURN credential service | DIVERGENT (deliberate, free rule) |
| A5 | Racing-socket signaling + heartbeat | DIVERGENT |
| A6 | Per-pad liveness kicks | DIVERGENT (deliberate) |
| A7 | Per-pad path/RTT telemetry | PARTIAL MATCH |
| A8 | Pad version handshake | DIVERGENT |
| A9 | Dumb pads / ui:context / no state | NOT-ADOPTED (design) |
| A10 | Server clock sync | PARTIAL MATCH |
| B1 | One prioritised rAF pipeline | DIVERGENT |
| B2 | Fixed 60 Hz step, 50 ms clamp | DIVERGENT |
| B3 | Single canvas for gameplay | PARTIAL MATCH |
| B4 | Smoothing inside the sim | DIVERGENT |
| B5 | Adaptive quality governor | MATCH (canvas layer) |
| B6 | Frame-drain input + edge-carry | PARTIAL MATCH |
| B7 | Bots as pad-messages, ≤ 50 ms think | DIVERGENT (deliberate) |
| B8 | Motion sample protocol + detectors | NOT-ADOPTED |
| B9 | Pure sim → typed events | PARTIAL MATCH |
| B10 | Seeded deterministic sims | NOT-ADOPTED |
| B11 | Per-game config objects | PARTIAL MATCH |
| B12 | Scope discipline (4 pads, 1 screen) | NOT-ADOPTED (scope) |

**The three divergences that actually cost feel**, in order:
B2 (sim quantum 62.5 ms vs 16.7 ms — but Round 98 proved the
quantum alone wasn't the user's regression; see ROUND99_NOTES),
B4 (render-side smoothing vs in-sim shaping), B1 (extra timer
lanes interleaving with frame work). Everything else is either
matched, deliberately different under a recorded user rule
(A4/A6/B7), or a product-scope difference (A1/A9/B12) that no
technique transfer can erase.
