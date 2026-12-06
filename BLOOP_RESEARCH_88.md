# Round 88 research — How Bloop Party (bloopparty.com) actually achieves its smoothness

Read-only research, 2026-12-06. Sources: bloopparty.com public pages/FAQ, its publicly
served web client bundle, and app-store listing mirrors. Every claim below is labelled
**EVIDENCE** (seen in a public page or in the shipped client code) or **GUESS**
(inference, no direct proof). No account/login was used.

Main sources:
- https://bloopparty.com/ (homepage + FAQ, crawled 2026-12-06)
- https://bloopparty.com/en/games/blooppark (per-game page FAQ)
- Web client bundle: https://bloopparty.com/_expo/static/js/web/index-8c4a538e5a0f3eb1485013812e379470.js
  (the site is an Expo / React Native Web app; script tags in the homepage HTML point to
  `/_expo/static/js/web/…`. The same codebase ships as the phone controller app.)
- https://indietower.com/apps/android/com.bloopparty.gamepad (Play Store listing mirror)

---

## 1. Rendering

**EVIDENCE — one HTML canvas, 2D context, custom engine.**
The shipped client bundle contains `getContext('2d')` ×23, `fillRect` ×422, `arc(` ×1001,
`drawImage` ×17. There are **no** hits for Phaser, Matter, Box2D, planck, Pixi, or WebGL
(`webgl`: 0). So gameplay is drawn onto a single canvas 2D surface by their own engine —
not DOM elements, not WebGL. The bundle has its own small arcade-engine module (draw
helpers, `rng`, light effects) with frame constants `16.666…` ms and a `SLOW_FRAME_MS: 25`
slow-frame threshold.

**EVIDENCE — the site/app shell is React Native Web (Expo).** Menus/lobby are RN views;
the game stage itself is the canvas. This split (DOM for UI chrome, canvas for gameplay)
is the standard pattern and matches what the code shows.

## 2. Transport — phone inputs → host screen

**EVIDENCE — WebRTC peer connections, phone ⇄ host directly, star topology.**
The bundle constructs `new RTCPeerConnection({ iceServers: currentIceServers() })` with
`prefetchIceServers()` (ICE servers fetched from their backend, `api.bloopparty.com` is
referenced in the bundle), and tags the host peer with an ICE client id of the form
`tv:<id>` — the TV/host browser is one end of every connection; each phone is a peer of
the host, not of a game server.

**EVIDENCE — two data channels per phone, split by reliability:**
- Control channel: `createDataChannel(DC_LABEL_CONTROL, { ordered: true })` — reliable,
  ordered (lobby/control messages, phone-screen state, ping/pong).
- Input channel: `createDataChannel(DC_LABEL_INPUT, { ordered: false, maxRetransmits: 0 })`
  — fully unreliable, unordered, fire-and-forget. This is the classic low-latency game
  input pattern: a lost packet is never retransmitted; the next state supersedes it.

**EVIDENCE — inputs are sequence-numbered state messages.** Inbound messages are typed
`input:dpad` / `input:motion` and carry a `seq`; the host drops any message with
`seq <= lastDpadSeq` / `lastMotionSeq`. So the phone streams its *current pad state*
(not discrete events) and stale states are discarded — no head-of-line blocking, ever.

**EVIDENCE — WebSocket also exists, most plausibly signaling/lobby.** There is one
`new WebSocket` site; the surrounding code races a pool of sockets and logs (in
Vietnamese) how many ms each socket took to open on each connection round. Combined with
the FAQ ("every device needs an internet connection"), the sensible reading is:
WebSocket to their API for signaling/room matching, WebRTC for the actual game traffic.
**GUESS** on the exact split — the bundle proves both transports exist and that game
inputs have a dedicated WebRTC channel; it does not prove the socket never carries
fallback game traffic.

**EVIDENCE — no same-Wi-Fi requirement, but the direct path is the prize.** FAQ: "You
only need a device with a web browser… Every device needs an internet connection."
Listing mirror: "Works over the internet — phone and computer only need a connection" and
"reconnects automatically if Wi-Fi drops". Internet is needed for signaling; once
connected, WebRTC picks the best ICE candidate pair — on the same home network that is a
direct phone→host path over the LAN (single-digit ms), with TURN relay only as fallback.

## 3. Architecture — what runs where

**EVIDENCE — the host browser runs and owns the game.** Homepage: "The game runs in the
web browser on a TV, laptop or computer at bloopparty.com, and everyone uses their own
smartphone as the gamepad." Bloop Park FAQ: progress is saved "in the browser on the
computer running the game". Phones are dumb pads: they send pad/motion state and receive
only small control-channel state (e.g. Pad Swap's phone screen reading "DRIVING <color>",
buzzes before a swap — described on https://bloopparty.com/en/games/doitaycam). No game
state is rendered on phones.

**EVIDENCE — per-pad connection telemetry on the host.** Each pad connection object
carries `quality: 'good' | 'degraded'`, `rttMs`, `path`, `connected`, plus the seq
counters. RTT is measured by ping/pong over the control channel; quality flips to
`degraded` when `rtt > DEGRADED_RTT_MS`. The host also calls `getStats()` /
`selectedCandidatePair` — i.e. it knows whether each pad is on a direct or relayed path
and how fast it is.

**No public evidence found** for: host-tab-backgrounded behaviour, host-disconnect
recovery, or late-joiner mid-game sync. **GUESS:** backgrounding barely matters in their
model (the host is a TV screen, kept visible/fullscreen), and with the host as the only
simulation there is nothing to hand over — if the host dies, the room dies. Their design
avoids the problem by scope rather than solving it.

## 4. Input / render tricks

**EVIDENCE — movement smoothing is tuned inside the simulation, per game.** Game configs
in the bundle carry per-game constants such as `MOVE_LERP` / `AIR_LERP` (e.g. the cannon
games), and the engine's own `lerp` helper is used in game logic/drawing. Motion is
smoothed by the sim itself, so irregular input arrival doesn't translate into jerky
movement.

**EVIDENCE — input model is "stream latest state, drop stale"** (see §2): on an
unreliable channel with sequence numbers. There is nothing to "catch up" — the newest
pad state is always the truth.

**Not found / do not overclaim:** the bundle's many `extrapolate`/`interpolation` strings
are React Native Animated's `interpolate()` API, **not** netcode. There is no public
evidence of client-side prediction or snapshot interpolation in the game netcode — and in
their topology there is little need for it: the only screen that renders the game is the
host, and the host *is* the simulation. Tick rate: no provable constant in the bundle
(no `STEP_MS`/`accumulator` strings); the engine works in 16.666 ms frame units with a
25 ms slow-frame threshold. **GUESS:** fixed 60 Hz rAF-driven loop.

**EVIDENCE — scope discipline as a performance feature.** Max 4 players, one shared
screen, short rounds, no per-player secret views, no 12-seat rooms. The total entity and
sync budget is small by design.

## 5. Performance targets / supported hardware

**EVIDENCE:** any device with a web browser for the big screen (smart TV, laptop,
computer); free controller app for iPhone/iPad/Android; no account, no console. No
published fps/latency targets, no minimum-spec page found. The only numeric performance
artefacts anywhere are in the code: 16.666 ms frame unit, `SLOW_FRAME_MS: 25`,
`DEGRADED_RTT_MS` threshold for pad quality.

---

## What this means for us (Nảy Party) — techniques NOT yet adopted, ranked by likely impact

Our current state (after Round 86): host browser runs the match when a host page exists;
remote inputs still travel phone → Cloudflare Durable Object → host page; every screen
renders DOM elements; player phones render full per-seat game views pushed at ≤75 ms
cadence; prediction exists for only 7 games.

1. **WebRTC data channels between each phone and the host browser (direct P2P).**
   The single biggest structural difference. On the user's home network this turns a
   phone→Cloudflare→host round trip (internet latency + jitter, twice) into a direct
   LAN path of a few ms. Copy their channel split exactly: one reliable ordered control
   channel + one unreliable unordered input channel (`maxRetransmits: 0`) carrying
   sequence-numbered *pad-state* messages, stale ones dropped. Needs: signaling (we
   already have the DO/WebSocket for that), ICE servers (public STUN is free; TURN is
   the only piece that may cost money — needed only for hostile NATs), and keeping the
   current DO relay as the fallback path when P2P fails. This also fixes the "remote
   friend" case less than the "same-room" case — be honest about that.

2. **Canvas 2D rendering for the game stage instead of DOM.**
   Our stage is hundreds of DOM nodes re-transformed every frame, under a `#app.perf`
   blanket that already strips shadows/filters to survive. Bloop draws everything into
   one canvas: no layout, no style recalc, no per-node compositing. On the user's real
   machine (Chrome, not always fullscreen) this is the most likely source of the
   remaining frame-time ripple in purely local play — where networking is not involved
   at all and the user *still* feels lag. Big refactor; can be staged game-family by
   game-family (movers first).

3. **Make remote phones dumb pads in host-run rooms (no full view rendering on phones).**
   Bloop phones render no game state. Ours render the full stage from pushed views —
   that costs phone CPU/battery and forces the host to serialize per-seat views. In
   host-run rooms the phone only needs its pad + tiny status (its colour, "your turn",
   buzz) over the control channel. Cuts host upload and removes a whole class of
   phone-side jank. (Turn-based/secret games are the exception — they genuinely need
   per-seat views; keep view push for those.)

4. **Per-pad connection telemetry + visible quality state (rttMs, path, degraded flag).**
   Cheap to add once WebRTC exists (getStats is free), and it converts "game lag" from
   an argument into a number on screen: direct vs relayed path, per-pad RTT. Also lets
   the host adapt (e.g. warn, or prefer relay) instead of silently degrading.

5. **Per-game movement smoothing constants inside the sim (their MOVE_LERP pattern).**
   Tune acceleration/approach curves per game so motion *feels* smooth even when inputs
   arrive irregularly, instead of relying only on render-side interpolation. Small,
   per-game, testable with the existing discrimination suites (careful: changes felt
   physics — needs the by-effect checks, and physics numbers only move with a comment).

6. **Prediction for all real-time games** (already on our list; Bloop doesn't need it
   because of topology, but our remote screens do). Lower priority than 1–3 because
   with WebRTC + host-run, the host screen — the one everyone watches — needs no
   prediction at all; prediction only helps a remote player's *own* screen in
   phone-only/online rooms.

Explicitly NOT Bloop techniques (checked, absent): WebGL, a game-engine framework,
LAN-only/offline mode, published latency targets.
