# FORENSICS SYNTHESIS — Adoption plan for Nảy Party from 10 competitor dossiers

Written 2026-12-07. Sources: the 10 dossiers in `~/workspace/*-forensics/`
(Bloop ×2 files, AirConsole, Jackbox, Kahoot, Blooket, Gartic, skribbl,
CrowdParty, Netflix, Portals) reconciled against Nảy Party's actual current
state as documented in `ROUND86_NOTES.md`, `ROUND88B_NOTES.md`, and the live
engine constants in `src/engine1.mjs` / `src/engine2.mjs` (spot-checked for
this synthesis: BOT table engine1.mjs:128–132, quiz scoring engine2.mjs:725,
per-game `*_MS` constants). Nothing already adopted in Rounds 86–88B is
proposed again; where a dossier's own fit-line judged an item, this document
reconciles it against the others and against our code rather than copying it.

---

## 1. Master comparison table

Dimensions chosen for what decides Nảy Party's two user criteria — no lag,
easy to see — plus the operational dimensions the dossiers actually measured.

| Platform | Transport model | Who holds truth | Input delivery semantics | Reconnect / session recovery | Rate budgets | Rendering | Secrets handling | Scale model | Latency telemetry |
|---|---|---|---|---|---|---|---|---|---|
| **Bloop** | WebRTC P2P per pad (host is offerer); WS only for signaling | Host browser simulates everything | `input` ch. unordered + unreliable, per-type seq, stale dropped; `control` ch. ordered; edge-carry 1/frame | Racing parallel sockets (spawn 2.5/4/6 s), ping 20 s / dead 45 s, fatal code 4409; pad re-announces, slot re-assigned by padId | None published; host-side seq only | One canvas 2D + adaptive resolution governor (draw budget 8 ms, scale ×0.75 → 0.5) | Pads receive **no game state** — host-composed `ui:context` + haptics only | Max 4 pads, 1 shared screen | Per-pad RTT (pad-reported, 600 ms = degraded) + ICE path classification (direct/relay) via getStats ~30 s |
| **AirConsole** | WebRTC preferred; App Engine server relay fallback (zone-pinned; relay disables WebRTC) | Server holds device/session state; game (iframe) holds sim | **Guaranteed ordered, never lost** — excess queued, never dropped | Shell-owned (not public); platform `onPause` on degradation + 3 s resume countdown | **25 msg/s per pair; 25 events/s broadcasts+state per device**; official merge-throttle (shallow-merge, last-write-wins) | Game renders itself in iframe (DOM/canvas/WebGL/Unity); platform does one-time capability test + 1 s performance telemetry | None — every device can read every device's custom state | 16/game in catalogue; free tier caps session at 2 players, Hero unlimited | Certification targets (<100 ms input, ≥30 FPS); per-game FPS/msg telemetry to platform every 1 s |
| **Jackbox** | One WebSocket client⇄server (ecast) for everything; host is also a client | **Server** entity store (typed, keyed, versioned, ACL'd entities); welcome = full snapshot | Discrete request/reply ops (`{seq, opcode}` → `{re: seq}`) + notifications; server validates (ACL, filters, restrictions) | Server-issued **id + secret** in localStorage; REST revalidation on reload; reconnect only on close 1006, jitter→×2, **30 s total budget then visible failure**; server can **migrate a room** mid-session | Server-side rate limiter exists (error 2420); thresholds not public | Vue DOM per-game controller bundles; state→UI sync throttled to 50 ms | Per-entity ACLs (owner+host readable); server-side text filters + image moderation pipeline | Mostly 3–8 (max 16; legacy 100) + separate **audience** class (own host/endpoint/id space, aggregate-only primitives) | None in client (GA/Mixpanel join analytics + Sentry state dumps for support) |
| **Kahoot** | CometD (Bayeux) over WebSocket, long-polling fallback; per-session server | Central game server; presenter is just another client (and the flow *driver*) | Discrete events, numeric-coded (107 controller-visible codes); **two-phase answer**: potential (6) then final (45); `ack` + `timesync` extensions | **4-layer stack**: transport backoff (1 s→60 s, escalate to re-handshake) → app relogin (cid + hashed participant id, 20 s wait) → localStorage snapshot reload recovery → server-side liveness **probe** before trusting a stored seat (10 s); connection-hijack handoff between tabs | Outgoing Bayeux batches capped 256 KB; no msg/s published | React DOM; phone renders answer *shapes* only in Classic; Pixi mini-games in newer modes | Question/answer texts never sent to phones in Classic (anti-lookup by design); challenge-obfuscated session token; hCaptcha; optional 2-step shape join | 10 free … 5000 top tier per session (commercial caps on a relay) | Timesync network-lag gauge; **≥500 ms = "slow connection"** user warning, polled every 5 s |
| **Blooket** (2022 client — the only public one) | Firebase RTDB (36 shards) for reads; REST API mediates **all writes** | Server-side RTDB state tree; every client renders its own full view | Managed SDK sync; writes validated server-side one call per write | SDK-managed; semantic liveness (game node null ⇒ self-eject to lobby); auth persistence = SESSION (dies with tab); **no rejoin token** — rejoin = join again | None published; join gate sends an `attempts` counter (brute-force signal) | React DOM, full game per device | Custom-token read auth + RTDB rules; players subscribe only to narrow paths (stage + own node + event node) | 60 free / 300 Plus per game, no shared screen needed | None client-side (Sentry in gate) |
| **Gartic Phone** | Socket.IO to a per-room **assigned server** (`/api/server?code=`); no P2P | Central server state machine ("which screen" + full-state syncs) | Discrete messages on 5 numeric channels, one shared ~47-code enum for wire + local reducer; content **streamed incrementally** (per-keystroke text; draw ops: header instant, update 1/s, final on pointer-up) | Socket.IO defaults (∞ attempts, 1→5 s jittered); persistent per-browser **UUID** re-seats on every reconnect; second tab refused | None published; draw stream self-limits to ~1 msg/s per drawer | DOM/React screens; canvas only for drawing = **op-log replayer** with snapshots every ≥1000 ops (keep 3) | No live view of others' turns; moderator/mirror links are bearer capabilities | Up to 50/room, no shared screen; rooms sticky to one server | None (server owns all clocks; client rebases elapsed time onto `performance.now()`) |
| **skribbl** | One Socket.IO connection to a matchmaking-assigned node (`POST /api/play` → node URL) | Server (word, scores, judging) | Single `data` event, ~25 numeric packet types; chat = guesses (server-judged); draw stream: 90 Hz pointer sampling → 50 ms flush, ≤8 commands/packet | **None** — disconnect = teardown + modal; manual fresh rejoin; no seat reclaim | Server-side chat spam limit (packet 32 warning; thresholds not public); draw stream self-caps at ≤160 cmd/s | Pixel renderer (ImageData) replaying an **append-only command log**; receivers play back 1 command / 1 ms tick (jitter → speed variation) | Word never sent to guessers (lengths + progressive hints only); drawer/guessed players' chat hidden from active guessers server-side | Private rooms 2–20; public cap server-side | None |
| **CrowdParty** | Socket.IO **WebSocket-only** to a regional server chosen by a **locator API** (`GET /api/locate/rooms/{id}` → `wsUrl`; NYC + Singapore) | Server owns room state; **full-state JSON pushes** (`host:{id}`), per-player projections (`player:{id}`) | Small command events; player state pushes are **acked by the client**; authority/money commands acked with `{ok, errorCode}` | Finite: 5 attempts, 1→5 s, then hard-fail UI; host re-inits (server designates one host socket of record) | None published | React DOM (Konva only for the drawing game, strokes streamed as data) | Per-player projections only; phones never see others' inputs or full state | 10 free … **1500**/room (billing table) — boring architecture at scale | **Protocol-level**: host emits `LATENCY_REPORT:START/END` at round transitions; server aggregates `hostLatencyStats` per room; host diagnostics (viewport/DPR/UA) pushed at init + round start |
| **Netflix** | Cloud streaming: game executes on Netflix GPU servers (Open Connect), TV receives **video**; phone pairs via QR | Netflix's server — neither TV nor phone runs the game | Undisclosed (no public protocol at all) | Undisclosed | Undisclosed | Server-rendered video to TV; rich per-game controller UI on phone (second screen) | Per-seat private content on phones (deduction games); account-bound pairing, QR-only join, no code | Up to 10 (word/deduction games); ~1/3 of members had access Jan 2026 | None public — CTO names latency as the model's standing problem |
| **Poki / CrazyGames / Discord** (portal dossier) | No game transport provided (Poki **Netlib** is the exception: optional WebRTC P2P library); Discord Activities: WebSocket only through Discord's proxy, WebRTC explicitly unsupported | Developer's own server / host peer; platform provides identity, roster, presence, distribution | SDK = tiny postMessage RPC stub to the shell; Netlib: unreliable + reliable channel pair (Bloop's shape) | Netlib: built-in connection-quality monitoring + auto-reconnect; portals: lifecycle-event treaty (`gameplayStart/Stop`) | CrazyGames: centrally-owned interruption cadence (ad cooldown 3 min, machine-readable error); Discord: platform REST limits | Game renders itself in an iframe; shells enforce size/time budgets (Poki C2P metric; CrazyGames ≤50 MB initial, 20 s to gameplay, 4 GB Chromebook gate) | 1-minute JWT → server verify → immutable per-game id (all three); "never authenticate with a client-visible id" | Portal scale (thousands of games); Netlib lobbies by short code | Netlib connection-quality monitoring; portals measure **time-to-first-input** as the headline funnel |
| **Nảy Party (today, for reference)** | Host-run rooms: WebRTC (STUN-only, **no TURN**) + DO relay queue; phone-only rooms DO-run; WS + serialized HTTP shadow lane | Host browser (host-run) or DO (phone-only); DO keeps roster/scores | RTC `input` unordered/seq-drop (Bloop's) + RTC `control` ordered; relay queue single-ordered with ids, pads drop first at cap 600 | Never-drop watchdog (R80); session in **sessionStorage** (`np_session`); host page adopts runner role after reload; **no tab-death seat reclaim, no same-seat tab guard** | None formalised | Canvas mover layer + adaptive governor (R88A) for 15 real-time games; DOM elsewhere | Per-seat secret views built by the same buildView on both paths; secrets behind hold-Y peek | Max 12 seats, 5 play modes | Netmeter (fps + push gaps); per-player RTC path/RTT text (R88B, ~5 s getStats); **no per-room latency history** |

**Reading of the table.** The field splits into three religions: Bloop's
(host-is-God P2P), Kahoot/Jackbox/CrowdParty's (server-is-God relay), and
Netflix's (cloud renders video). Nảy Party already converted to Bloop's
religion for rooms with a host screen (R86 + R88B) and kept the relay
religion for phone-only rooms — which the Kahoot dossier independently
validates (relay is not the bottleneck for event-rate inputs; their caps
are commercial, not technical). Everything below is therefore about
*completing* the Bloop conversion and importing the relay world's
operational discipline (recovery, acks, telemetry), not re-litigating
the architecture.

---

## 2. Adoption candidate list

Verdicts: **ADOPT** (schedule it), **CONSIDER** (real value, wrong moment
or needs a scoped-down form), **SKIP** (judged and rejected, reason given).
Impact is judged against the user's two criteria — không lag, dễ nhìn —
and their standing complaints (the 2026-12-06 23:06 "vẫn lag và kém lắm"
verdict above all).

### A. Transport completion

#### A1. TURN for our WebRTC, via an ICE-credential service we mint ourselves — **ADOPT · impact HIGH**
- **Sources**: Bloop §2.2 (ICE credential service: `GET /ice?id=tv:<code>`
  → short-lived TURN credentials, cached with 6 h prefetch horizon / 1 h
  validity margin, Google STUN always appended, `iceReady(3000)` so setup
  never blocks > 3 s); Poki Netlib (portals dossier §2.4a: two-channel
  WebRTC library, Google STUN default, **Cloudflare TURN** on the hosted
  version, connection-quality monitoring, self-hostable).
- **Our problem, concretely**: Round 88B shipped WebRTC with public STUN
  only and *no TURN* — its own honesty box states the consequence:
  households whose NAT refuses peer connections silently stay on the
  Round 86 relay, i.e. exactly the two-internet-hop path the user still
  feels as lag. We cannot even count how many households those are (see
  C1). TURN is the only missing piece of Bloop's transport; Bloop's own
  telemetry design (path classification) exists precisely because the
  direct/relay split is a per-household fact, not a global one.
- **Free path**: we already run on Cloudflare. Cloudflare operates a
  TURN service whose credentials are minted via API — the worker/DO can
  mint short-lived per-room credentials exactly like Bloop's `/ice`,
  so no credential ever ships in the page. Data-channel-only TURN
  traffic is kilobytes per match (inputs, not media), so even a metered
  allowance is effectively free at our scale; the exact current
  free-tier terms must be re-verified on implementation day. Fallbacks
  if Cloudflare TURN terms don't fit: none credible — public community
  TURN servers are not production infrastructure, and self-hosting
  coturn needs a UDP-capable host, which Workers/DO are not. This is a
  one-vendor decision and should be made with eyes open.
- **Effort/risk**: small–medium. Worker endpoint (mint + cache per
  room), page change (fetch before first offer, 3 s race cap, STUN
  always appended — Bloop's discipline verbatim), rtc-check additions.
  Risk: low — pairs that fail today keep the relay; TURN only adds
  paths. **The sandbox still cannot prove NAT traversal** (all UDP is
  dropped here); the live verdict stays the user's households, now with
  C1's telemetry to see the direct/relay split for real.

#### A2. AirConsole's 25 msg/s rate budget + state-merge limiter — **CONSIDER · impact LOW today**
- **Source**: AirConsole §2.3 (25 msg/s per pair; 25 events/s broadcasts
  + state changes per device; official RateLimiter shallow-merges state
  updates, last-write-wins, first 2 calls/s pass instantly).
- **Our problem**: none measured. Our pad sends are change-driven
  (8-way disc = sector changes only), the HTTP lane is already a
  serialized edge-preserving queue (R59), and the RTC input channel is
  seq-guarded. AirConsole needs the budget because its API invites
  arbitrary third-party games to stream state; we have one client —
  ours — and it is already disciplined. The budget's real value to us
  is as a *guard* against a pathological client (a stuck tilt sensor
  at full deflection still only changes sectors) and as the merge
  semantics if an analogue input ever lands.
- **Verdict reasoning**: adopt the *number* as a documented design
  budget and the merge rule if/when analogue input ships; do not spend
  a round enforcing a limit nothing currently approaches. Revisit if
  C1 telemetry ever shows a seat flooding the relay queue (the queue
  cap-600 pad-drop already bounds the blast radius).

#### A3. AirConsole's rewind recipe (timestamp input → rewind sim → apply → fast-forward) — **SKIP**
- **Source**: AirConsole §2.4 (their official latency doctrine, because
  their transport is reliable-queued and inputs arrive late).
- **Why not**: the recipe compensates for a problem our topology does
  not have. In host-run rooms the host *is* the sim: inputs apply on
  arrival into `playerAction`, and fairness-critical timing (quiz
  answers) is already measured on the authority's clock
  (`ans.at − g.qStart` in engine2.mjs). In DO-run rooms the DO is the
  authority the same way. Rewinding a 62.5 ms tick engine with per-seat
  secret state (Ma Sói) would buy nothing and risks the protected
  discrim numbers. Kahoot's presenter dossier (§10.5) confirms the
  pattern from the other side: the authority's timestamp on the
  command echo is what anchors time — which is already our design.

#### A4. CrowdParty's regional server placement (locator → regional socket server) — **SKIP**
- **Source**: CrowdParty §2.1/§3.4 (locator returns a per-room `wsUrl`;
  droplets in NYC + Singapore; this is their whole latency strategy).
- **Honest judgment vs Cloudflare**: their locator exists because they
  self-host stateful servers in two cities. Our stateful unit is a
  Durable Object, which Cloudflare already places and anycasts to; a
  locator would route to the same DO. More importantly, our latency
  strategy is strictly stronger than placement: in host-run rooms the
  sim sits *in a player's house*, and A1's TURN attacks the remaining
  relay cases. Placement becomes relevant only if we ever self-host
  realtime servers — the dossier's own fit-line rates it LOW for today,
  and the synthesis agrees.

### B. Feedback, recovery, and joining

#### B1. Acked discrete commands with error codes — closes the Round 86 gap — **ADOPT · impact HIGH**
- **Sources**: CrowdParty §2.2 (authority commands acked with
  `{ok, errorCode}` — their raffle draw); Jackbox §2.2/§2.7 (every
  request is `{seq, opcode}` with a matched reply and a typed error
  table 1000–2420 — errors are a protocol feature, not a log line).
- **Our problem, concretely**: ROUND86_NOTES.md states it in its own
  verification section: *"Rule-rejection feedback for remote players
  (e.g. an illegal-move toast) is not relayed back in this round — a
  rejected action simply does not change the state, same as a silent
  no-op."* In DO-run rooms the same silence exists in weaker form (the
  view just doesn't change). For a user whose standing complaint is
  "bấm mà không biết có ăn không", a silent rejection is the worst
  failure shape there is: it reads as lag.
- **Shape**: discrete actions on the ordered lanes (RTC `control`,
  relay queue, DO actions) carry a client-generated action id; the
  authority's per-seat view (or a tiny ack frame on the same lane)
  returns `{ackOf, ok | errorCode}` with a small typed vocabulary
  (NOT_YOUR_TURN, ILLEGAL_MOVE, STALE_STATE, RATE, GAME_OVER). The page
  renders one toast per rejection, throttled. Pads (level state) are
  explicitly NOT acked — Bloop's fire-and-forget stays for the hot path.
- **Effort/risk**: medium. Touches engine2 (playerAction result),
  roomstore relay, page toast path; needs an ack-check test mirroring
  rtc-check. Risk: ack spam — bounded by acking only discrete actions,
  which are human-rate by definition.

#### B2. Kahoot's session-recovery layers we lack — **ADOPT (scoped) · impact MEDIUM-HIGH**
- **Source**: Kahoot §2.4 — the 4-layer stack. We already have layer 1
  equivalents (never-drop watchdog R80, shadow HTTP lane) and a
  host-side adoption path (R86). What we concretely lack:
  1. **A session that survives the tab.** Ours lives in
     `sessionStorage` (`np_session`) — close the tab, open a new one,
     and the seat + score are gone; Kahoot persists the snapshot in
     localStorage precisely so a dead tab is recoverable. This is the
     single most likely real-world loss in a household (a kid closes
     the browser; a phone browser purges the tab).
  2. **A server-side probe before trusting the stored seat.** Kahoot
     opens a throwaway connection and relogins to learn whether the
     seat is alive before presenting "Resume as …". Our `/state`
     revalidation is close but conflates "room exists" with "this seat
     is still yours"; a dedicated probe answer (seat alive / seat gone
     / room gone — Jackbox's typed errors again) makes the resume UI
     honest.
  3. **Same-seat second-tab handling.** Kahoot: BroadcastChannel
     single-tab guard + a hijack handoff where the new tab requests
     the old tab's recovery data through the server. CrowdParty §2.4
     independently ships the same idea ("already joined in another
     tab → *Use this tab*" re-emits CONNECT). We have neither: two tabs
     with one token currently fight silently.
- **Scoped adoption**: localStorage persistence for `np_session`
  (+ sessionStorage mirror for the current tab), a `probeSeat` answer
  in the state response, and a takeover rule (newest tab wins, old tab
  shows "đã chuyển sang tab khác" and stops sending). NOT adopted:
  Kahoot's challenge-obfuscated token (our tokens are already
  server-issued secrets; obfuscation theatre adds nothing) and
  hCaptcha (no public sign-up surface to protect).
- **Effort/risk**: medium, page + main.mjs mostly. Risk: a takeover
  bug could kick a legitimate player — gate it behind the probe and
  test with the two-tab rig pattern that already exists (probe88b
  style).

#### B3. Mid-round joiners: silencing → spectator → play next round — **ADOPT · impact MEDIUM**
- **Sources**: AirConsole §3 (player silencing: while a round is
  active, late joiners are queued by the platform and their updates
  buffered until the round ends); CrazyGames multiplayer requirements
  (portals §3.5: "players can preferably join at all times — mid-round
  joiners go into spectator mode"; keep the party together across
  rounds); skribbl §2.3 (a mid-game joiner lands directly in the live
  turn — the lobby snapshot includes current game state).
- **Our problem, concretely**: today joins are **rejected** while
  phase is 'playing' (R86 design note states this as the safety
  invariant). A friend who arrives mid-match gets a refusal and waits
  outside — the opposite of the user's "cực tiện lợi" standard and of
  every platform above. The invariant the rejection protects (no
  roster mutation mid-sim) is real, but spectator seats don't mutate
  the sim roster.
- **Shape**: join during play creates a *spectator seat*: receives the
  host view (never per-seat secrets — for Ma Sói a spectator sees the
  public table only), is listed in the lobby as "đang xem — chơi từ
  ván sau", and is promoted into the roster automatically at results.
  AirConsole's silencing is the same idea from the update side: the
  joiner exists but the round doesn't hear from them.
- **Effort/risk**: medium. Roster/phase logic in engine2 + buildView
  spectator variant + page join flow. Risk: secret leakage via a
  spectator view — the per-game secret audit (the R53-style by-effect
  checklist) must include the spectator view for Ma Sói / Tiến Lên /
  Kẻ Giả Mạo-class games before this ships.

#### B4. Kahoot's potential-answer intent message — **CONSIDER · impact LOW-MEDIUM**
- **Source**: Kahoot §3.3 (`POTENTIAL_GAME_BLOCK_ANSWER` code 6 sent
  ~300 ms before the locked answer 45 — the host sees intent forming
  without commitment).
- **Fit**: for Đố Vui and Ma Sói votes, a live "4/9 đã chọn" counter on
  the host screen (never *what* they chose) is cheap, purely additive
  feedback that makes a room feel responsive while answers are still
  private. It rides B1's ack lane naturally. Not worth its own round;
  fold into B1's round as a stretch item.

#### B5. Jackbox's join error-code → UX mapping — **CONSIDER · impact LOW**
- **Source**: Jackbox §2.3/§2.7 (2010 full → offer audience; 2018 wrong
  password → clear + re-prompt; 2021 name rejected → say so).
- **Fit**: our join failures are comparatively blunt. Typed join
  errors (ROOM_FULL, ROOM_GONE, NAME_TAKEN, NAME_REJECTED,
  GAME_RUNNING→spectator per B3) cost a page pass and remove a class
  of "không vào được, không biết vì sao" moments. Fold into B3's round.

### C. Telemetry and calibration

#### C1. CrowdParty's latency-report protocol + per-room latency history — **ADOPT · impact MEDIUM-HIGH**
- **Sources**: CrowdParty §2.3 (`LATENCY_REPORT:START/END` emitted by
  the host at round transitions; server aggregates `hostLatencyStats`
  per room; host diagnostics — viewport/DPR/UA — pushed at init and
  round start); AirConsole §5 (platform grades every game every 1 s:
  FPS, longest no-paint, message counts); Kahoot §2.5 (one user-facing
  threshold: ≥500 ms = "slow connection", checked every 5 s).
- **Our problem, concretely**: after 88 rounds, our latency knowledge
  is still anecdote-shaped. The netmeter shows the current page's fps
  and push gaps; R88B added per-player RTC path/RTT text — visible
  only live, only to the host, and gone when the match ends. When the
  user says "vẫn lag", there is no per-room history to answer with:
  which seats, which path (direct/relay), what RTT distribution, on
  which host device. CrowdParty's pattern is the cheapest fix in this
  whole document: the host already observes every transition; have it
  *report* command→state and push-cadence timings, and let the DO
  aggregate per room (median/p90 per seat, path split direct vs
  relay). Kahoot's threshold-and-label pattern then turns the
  netmeter's raw numbers into one honest label ("mạng chậm") at a
  stated threshold, with the numbers kept one tap away.
- **Effort/risk**: small–medium. Page emit points + DO counters +
  a host-visible summary line at results. Risk: negligible (telemetry
  must be fire-and-forget, never on the input path; cap stored
  samples per room).

#### C2. Đố Vui scoring: adopt Kahoot's published formula — **ADOPT · impact MEDIUM**
- **Source**: Kahoot §3.3 — `points = round((1 − (t/T)/2) ×
  pointsPossible)`; a correct answer can never score below **50%**;
  answering correctly in **< 0.5 s bypasses the speed reduction
  entirely** (explicit anti-luck guard: a guess that fast wasn't read,
  so it shouldn't also win the speed lottery — it just gets full
  marks); streaks shown but no longer bonus-bearing.
- **Our problem, concretely**: our formula (engine2.mjs:725) is
  `100 × max(0, 1 − elapsed/QUIZ_MS)` — linear decay to **zero**. A
  correct answer at 14 s of a 15 s question earns ~7 points; at the
  buzzer, 0 — a correct answer that scores nothing reads as a bug to
  players, and it punishes exactly the slow-but-right household
  players a party game exists for. Kahoot's floor fixes the feel with
  a one-line change; the <0.5 s rule fixes the opposite exploit
  (mashing a shape before reading). Publishing the formula in Đố
  Vui's guide text matches Kahoot's transparency and our guide-text
  discipline.
- **Effort/risk**: tiny (one formula + guide text + local-test
  expectations). Note honestly: this changes Đố Vui's scoring spec —
  a user-visible gameplay rule — so it ships flagged in the round
  report, not silently.

#### C3. Bloop's bot model (SKILL: react .32/.16/.05 s, aim, slip, look) vs ours — **CONSIDER (partial) · do NOT adopt exactly**
Measured comparison, both sides from code:
- **Bloop** (configs dossier): one shared SKILL table — L1
  {react .32 s, aim err .35, slip .25, look .35}, L2 {.16, .15, .08,
  .7}, L3 {.05, .04, slip 0, look 1.1}; brains re-think every 50 ms
  (or every frame for flagged games). Difficulty = reaction point
  value + aim error + mistake probability + perception strength.
- **Ours** (engine1.mjs:128–132 + SMOOTH3 notes): plan-based bots.
  Difficulty = re-decision **cadence** 8/16/24 ticks (0.5/1.0/1.5 s at
  62.5 ms) for continuous games, plus `reactMs` *ranges* for discrete
  reaction moments — de [550,1200], vua [320,700], kho [170,370] ms —
  plus quiz channels (`quizCorrect` .45/.65/.88, `quizDelay`).
- **Would adopting their exact model change anything measurable?**
  Mostly no, and where yes, for the worse:
  1. In continuous games our dominant term is the re-decision
     cadence (500–1500 ms), an order of magnitude above Bloop's 50 ms
     think — swapping react values wouldn't move bot behaviour there
     at all; the cadence *is* our reaction model.
  2. In discrete reaction moments, Bloop's L3 point value (50 ms) is
     far below human reaction (~200 ms): adopted exactly, Khó bots
     become superhuman in a way players feel as cheating. Bloop gets
     away with it because aim error (.04) and slip (0) are tuned as a
     *package* with per-game bot brains reading the same table; our
     bots have no aim-error channel to compensate with.
  3. What *would* transfer measurably: the **aim-error and slip
     channels themselves**. Our Khó bots are strong only by being
     fast and accurate; adding a small aim error (their .04–.15
     band) and a slip probability (their .08 at mid) makes higher
     difficulties feel human-strong instead of robot-strong, and
     gives de/vua a mistake texture they currently get only from
     cadence. This is a feel change, measurable in bot-match outcome
     distributions (the R88B soccer A/B harness is the template).
- **Verdict**: SKIP the exact table (50 ms floor, point values);
  CONSIDER adding aim/slip channels to the bot plan generator in a
  future feel round, validated by bot-match A/B distributions, never
  by assertion.

#### C4. Kahoot's Replay Engine as a QA tool — **CONSIDER · impact MEDIUM (engineering, not player-facing)**
- **Source**: Kahoot §10.7 — the presenter ships a replay engine:
  feed it an exported message log and it re-dispatches the messages
  (deduped, re-anchored to START_QUESTION timestamps, fast-forward)
  and *clicks the real UI*, proving the state machine is a pure
  function of the log.
- **Fit**: our host-run rooms already produce the raw material — the
  R86 relay queue is an ordered input log per match. Exporting it
  (host action, JSON download) and replaying it through a rig page
  would give us deterministic reproduction of "ván đó bị thế này"
  reports — the class of bug that today costs a full manual repro
  round (the R77 bomb trap, the R88B soccer exploit were both found
  by exactly this kind of trace work, done by hand). Scoped form:
  input-log export + a replay probe for host-run matches only.
  Not player-facing; schedule only if a future bug demands it.

### D. Structure and scope items

#### D1. Jackbox's room migration — **SKIP**
- **Source**: Jackbox §2.4 (`room/migrate {host, code, password}` —
  server moves a live room between ecast hosts).
- **Why not**: migration exists because their rooms live on specific
  server processes. Our room *is* a Durable Object; Cloudflare owns
  its placement and lifetime, and in host-run rooms the sim isn't on
  Cloudflare at all. There is no second host to migrate to and no
  failure mode this solves that hrReap + B2 recovery don't already
  cover. The dossier's own fit-line agrees ("no near-term fit").

#### D2. Jackbox's controllerBranch version pinning — **CONSIDER · impact LOW**
- **Source**: Jackbox §3.1 (a room pins the controller bundle branch
  its host build expects; the manifest pins per-app versions; version
  skew is designed out).
- **Our position**: every client loads the same worker-served page,
  so a mid-room deploy can mix page builds inside one room (the DO
  protocol tolerates this by additive fields, and PAGE_VER's update
  badge nags everyone equally). Pinning per room would mean serving
  versioned page bundles — real build complexity for a failure mode
  that has never bitten (our deploys are backward-compatible by the
  additive-field rule). The cheap kernel worth taking: stamp the
  room with the build that created it and have the page warn *only*
  when its build differs from the room's in a protocol-relevant way.
  Defer until a deploy actually breaks a live room.

#### D3. Jackbox's audience subsystem — **SKIP (for now)**
- **Source**: Jackbox §2.6 (separate host/endpoint/id space;
  aggregate-only primitives: counters, tallies, text ring).
- **Why not**: audience is a streaming-era feature (thousands of
  watchers voting). Our rooms are ≤12 friends; B3's spectator seat
  covers the real household case (a late friend watching one round).
  If a classroom/event use ever appears, their aggregate-only design
  is the right blueprint — noted, not scheduled.

#### D4. Blooket's shard-by-code routing — **SKIP (already equivalent)**
- **Source**: Blooket §3.2 (shard = pure function of the game code
  across 36 RTDBs; any client computes its database with no lookup).
- **Why not**: our routing is already code→DO with no directory
  round-trip (the worker addresses the room's DO by name from the
  code). The technique solved a Firebase problem we don't have.

#### D5. Blooket's narrow per-seat subscriptions + write/read split — **SKIP (already our design)**
- **Source**: Blooket §3.2/§8 (players listen to stage + own node +
  one event node, never the whole tree; all writes mediated by a
  validated REST API, reads go direct).
- **Why not**: this is a description of what we already do — per-seat
  buildView projections with serialized-diff push dedupe on the read
  side; every write funnelled through validated `playerAction` /
  host actions on the write side. The dossier's "Adopt" lines were
  written against a generic reader; against our code there is
  nothing left to adopt. (Their one extra discipline — the join
  gate's `attempts` counter as a brute-force signal — is worth the
  one line it costs if B5's typed join errors land; 6-digit codes
  are the only guessable surface we have.)

#### D6. Drawing-game op-log model (Gartic + skribbl) — **CONSIDER (future, conditional)**
- **Sources**: Gartic §4 (op log: delta-encoded points, per-player
  seqIds, streamed header/update-1s/final, checkpointed replay —
  snapshot every ≥1000 ops, keep 3 — giving moderation, reconnect
  recovery, stroke replay and GIF export from one structure);
  skribbl §4 (the leaner variant: 90 Hz pointer sampling, segment
  commands as bare arrays, 50 ms flush ≤8 commands, receivers play
  back 1 command/1 ms so jitter becomes speed variation, undo =
  log truncation + snapshot every 50 commands, late-join catch-up =
  ship the whole log).
- **Judgment**: both dossiers converge on the same architecture, and
  it is the correct one *if* a drawing game is ever built. Today
  Nảy Party has no drawing game, so there is nothing to adopt into.
  When/if one is proposed, the recipe is: skribbl's wire discipline
  (array commands, batch cap, 1-per-ms playback, server keeps the
  word) + Gartic's checkpointed replay and streamed-to-server ops
  (so a dropped drawer loses ≤1 s of stroke). Recorded here so the
  design starts from evidence, not from scratch.

#### D7. skribbl's server-side chat filter + "close!" feedback — **SPLIT: filter CONSIDER · "close!" SKIP (until a guessing game exists)**
- **Sources**: skribbl §5 (chat from the drawer / already-guessed
  players is hidden from active guessers *server-side*; guesses are
  ordinary chat judged server-side; near-miss gets packet 16
  "`$` is close!"); Jackbox §2.8 (text filters are server-side
  accept/reject hooks; the client filter is only a UX pre-check).
- **Our position**: our name/chat text hygiene is client-side; the
  authority lesson (filters belong on the server, where a hostile
  client can't skip them) is correct and cheap for names + chat —
  CONSIDER as a small hardening item riding with B5. The anti-spoiler
  gating and "close!" primitive are excellent but have no home
  today: Đố Vui is multiple-choice, Ma Sói has no text guessing.
  They belong to D6's future drawing/guessing game, where they are
  part of the recipe (guesser sees lengths + hints + "close!", never
  the word).

#### D8. Per-game tuning audit vs Bloop's 86 configs — **no round-length outliers worth a change; lerp not comparable**
Computed from the configs dossier's pattern section against our
`src/engine1.mjs` constants:
- **Bloop's proven band**: match lengths (DEFAULT_CFG.round, 47
  games) cluster hard at **90 s**, range 22 s (SUMO) – 180 s (GOLF);
  the 60–150 s band covers all but the extremes. Lerp: 27 `*_LERP`
  constants, range 1.5–16/s, median 8; movement cluster 10–16/s, air
  4–5/s. Countdown is 3 in 64 games (ours is also 3 s — matches).
- **Our real-time durations**: day-ra 90 s, cuop-sao 75 s, giu-vuong-mien
  75 s, chung-mot-than 90 s, dua-may-bay 90 s, thu-thanh 90 s,
  nguoi-que 90 s, dat-bom 105 s, xe-tank 105 s, day-hop 105 s,
  da-bong 120 s — **the entire real-time catalogue sits inside
  Bloop's band, centred on the same 90 s**. No game needs retiming
  on this evidence.
- **Apparent outliers, judged individually**:
  - *den-lua-nuoc* TEMP_MS 200 s — above Bloop's 180 s max, but it is
    a co-op level-traversal budget scaled by level width (the
    constant's own comment), not a round timer; Bloop has no co-op
    traversal counterpart. **Keep.**
  - *can-goc* CANNON_MATCH_MS 360 s — a hard cap on a turn-based
    artillery match (30 s/turn), not a typical length; matches end by
    elimination. For its genre the reference is Jackbox (matches
    5–30 min), not Bloop. **Keep.**
  - *do-vui* ≈ 8 rounds × (15 s + 4 s reveal) ≈ 152 s + transitions —
    a hair over the 150 s band edge; quiz pacing, Kahoot sessions run
    far longer. **Keep.**
  - *ech-op* 120 s per co-op level, *ma-soi* ~2.5–3 min per
    night/day cycle — co-op and social-deduction shapes with no
    Bloop counterpart. **Keep.**
- **Lerp**: we have no sim-side `*_LERP` velocity-approach constants
  to compare — our movers are direct-velocity per tick (with per-game
  gravity/friction families in the platformers), and the smoothing
  role is played by the page-side interpolation/prediction stack
  (R52–R88A). Mapping Bloop's 10–16/s onto our engine would mean
  re-tuning movement physics against the protected discrim numbers
  (tank dx, stickman/temple apexes) for no measured defect. **No
  action** — recorded so the question is closed with evidence, not
  left open.

---

## 3. Proposed implementation order

Ordered by impact on the user's two criteria and their standing
complaints (lag verdict first, silent failures second, join friction
third, measurement last-but-continuous). Four rounds; each follows the
established verification style: node-level checks in `tests/`, rig
proofs in `~/workspace/boottest/` on the HTTP lane, live checks via
the cloud browser for anything the rig cannot carry (WS/RTC), battery
green before deploy, and the honesty box stated up front — the rig
cannot prove real NAT behaviour, and real-device feel remains the
user's verdict.

### Round 90 — TURN: finish the direct-connection story (adopts A1)
- **Scope**: worker endpoint minting short-lived Cloudflare TURN
  credentials per room (Bloop's `/ice` contract: per-room client id,
  cache with validity margin, credentials never in the page bundle);
  page fetches ICE config before creating peer connections with a
  3 s race cap; Google STUN always appended; `iceReady`-style
  prefetch after each peer connects so the next seat is warm.
- **Files**: `src/main.mjs` (endpoint), `src/page.mjs` (ICE fetch +
  peer setup), `build.mjs` only if exports change; `tests/rtc-check.mjs`
  extended (credential-shape, cache, fallback ordering, page-source
  contract: no credential literals in the page).
- **Verification**: rtc-check green; rig proof that a peer setup with
  a (mock) TURN config still connects/falls back exactly as in
  probe88b; live cloud-browser check that offers now carry relay
  candidates when forced (`iceTransportPolicy: 'relay'` in a test
  page proves the TURN path end-to-end without NAT luck); battery.
  Stated limit: which real households go direct stays their NAT's
  decision — C1/Round 93 telemetry is what will make the split
  visible after this ships.

### Round 91 — Không bấm hụt: acks + error codes for discrete actions (adopts B1, stretch B4)
- **Scope**: action ids on discrete actions across all three lanes
  (RTC control, R86 relay queue, DO actions); authority returns
  `{ackOf, ok|errorCode}` in the per-seat view / ack frame; typed
  error vocabulary (NOT_YOUR_TURN, ILLEGAL_MOVE, STALE_STATE, RATE,
  GAME_OVER); page renders a single throttled toast per rejection.
  Pads stay unacked. Stretch: Đố Vui / Ma Sói "n/N đã chọn" intent
  counter on the host screen (B4).
- **Files**: `src/engine2.mjs` (playerAction result plumbing),
  `src/roomstore.mjs` (relay ack carriage), `src/page.mjs` (toast +
  intent counter), new `tests/ack-check.mjs`.
- **Verification**: ack-check (legal action acked ok; illegal move in
  caro/co-vua acked ILLEGAL_MOVE with state unchanged; ack dedupe
  across the relay's dual delivery); rig proof in a host-run board
  game — remote player attempts an illegal move and *sees* the toast;
  live two-tab check on the WS lane; battery. This round closes the
  gap ROUND86_NOTES.md explicitly left open.

### Round 92 — Vào lại là vào được: recovery + spectator joins (adopts B2, B3, B5)
- **Scope**: session persistence to localStorage (+ sessionStorage
  mirror); `probeSeat` answer distinguishing seat-alive / seat-gone /
  room-gone; "Resume as <name>" flow with score intact after tab
  death; same-seat second-tab takeover (newest wins, old tab parks
  with a clear message and stops sending); mid-round join creates a
  spectator seat (public view only, auto-promoted at results);
  typed join errors surfaced in the join UI.
- **Files**: `src/page.mjs` (session, resume UI, takeover guard,
  spectator rendering), `src/main.mjs` (probe), `src/engine2.mjs`
  (spectator seat + promotion), `src/roomstore.mjs` (state answers).
- **Verification**: rig proofs — kill the player tab mid-match,
  reopen, resume with score; open the same seat in two tabs and
  assert exactly one sender survives; join during a live Đẩy Ra and
  assert spectator view + promotion at results; **secret-leak audit
  of the spectator view** for Ma Sói / Tiến Lên by effect (the
  R53-style checklist), since a spectator who can see secrets breaks
  the product's core promise; battery.

### Round 93 — Đo bằng số + điểm Đố Vui công bằng (adopts C1, C2)
- **Scope**: host-side latency reports at round transitions
  (command→state timings, push cadence, per-seat RTC path/RTT
  snapshots) aggregated in the DO per room (median/p90, direct vs
  relay split), summarised on the results screen ("Ghế 3: qua máy
  chủ, p90 210 ms"); netmeter gains Kahoot-style threshold labelling
  (one honest label at a stated threshold, numbers one tap away);
  Đố Vui adopts Kahoot's formula (50% floor, <0.5 s full points,
  formula published in the guide text).
- **Files**: `src/page.mjs` (report emit points, netmeter label,
  results summary), `src/roomstore.mjs` (aggregation + storage
  caps), `src/engine1.mjs`/`src/engine2.mjs` (quiz formula),
  `tests/local-test.mjs` (scoring expectations, commented as a
  user-visible rule change).
- **Verification**: local-test + discrim green (formula change is
  quiz-only; protected physics numbers untouched); rig proof that a
  played match leaves a correct per-room latency summary; live check
  of the results summary on a real two-tab room; battery. After this
  round, every future "vẫn lag" conversation starts from per-room
  numbers instead of impressions — on both sides.

**Explicitly not scheduled** (with their sections above): A2 rate
budget (guard only, revisit if telemetry shows flooding), A3 rewind,
A4 regional placement, C3 bot exact model (aim/slip channels remain a
CONSIDER for a future feel round), C4 replay engine (build when a bug
demands it), D1 migration, D2 version pinning, D3 audience, D6/D7
drawing-game items (conditional on a game that doesn't exist yet).

*End of synthesis.*
