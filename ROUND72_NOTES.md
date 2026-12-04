# Round 72+73 — 360° disc, mode 5, remote-play lag hunt

## Round 72 (user 2026-12-03 23:05 + 23:07)
- Phone web pad: the 4-direction buttons are now a 360° DISC — 8 wedge
  sectors (45°), a thumb-tracking knob, sector from atan2; dead zone
  0.18R. probe72 11/11 (presses at 0/45/90/200/250/315° give exact
  bits + sectors; centre emits nothing; no .lrbtn left anywhere).
- Home: FIVE mode tiles — the 🌐 tile renamed "Mỗi người một máy
  tính", new 📱 "Mỗi người một điện thoại" tile (same online room,
  presented as the user defined it), 🔀 Giao thoa spans 2 columns.
- APK v2.7 (versionCode 18): DiscPad redrawn the same way (lit 45°
  wedge, 8 separators, tracking knob); LR buttons removed in every
  game. 90,613 B, sha256 84328ce51133a4bfa1df86621fa7dfcab3b0acc82638a8
  d0392719b105081780, repo commit ea6a326.

## Round 73 (user 23:02–23:14: solo fine, with friends on other
## machines EXTREMELY laggy in all games; "check with real players,
## not fps or code")
Diagnosis path:
- Local-path A/B vs Round 69: no regression (page diff touched no
  render/poll hot path). The fault lives on the server path, which
  solo play never uses.
- Live measurement with a REAL browser session (cloud browser, real
  WebSocket to the live DO, room 957829, Đẩy Ra, host + remote
  player + 2 bots): WS connects fine; push cadence ("nhịp") was
  ~120 ms on BOTH pages at ping ~135 ms; host showed 38 hitches.
- Structure found fragile: game smoothness depended on ONE client's
  30 ms tick pump. The DO alarm demoted itself to a 1 s backstop
  after ANY single contact within 250 ms, so a faltering pump (tab
  jank, phone host, stale socket) dropped the whole room into
  ~1 s lumps; the render delay then ballooned to its 240 ms cap on
  the lumpy stream.
Fixes (roomstore.mjs + page.mjs):
1. Alarm demotion now requires FREQUENT driving: last two contacts
   <160 ms apart AND latest <250 ms old (_drivePrev stamped in the
   WS handler). Otherwise the alarm runs the 62.5 ms metronome.
2. Driven backstop 1000 → 250 ms (bounds pump-hiccup holes).
3. Render-delay cap 240 → 160 ms.
4. Player stall-rescue tick threshold 250 → 130 ms of push silence
   (every connected page is now a backup driver).
Verification:
- Battery: local-test 698, deep-drive 504/0, discrim PASS, laser 21,
  chess 21, hostile 105/0; probes 70 13/13, 72 11/11, 68 8/8,
  66 8/8, 65 12/12, 62 23/23; page script node --check OK.
- Live byte-identical (sha 59e61e9fa861), deployment
  a3845c25f6484949b12de709061c41e7, git 60a9903.
- diag-live3 (poll-driven sim smoothness) before: zero-step 2.3%,
  step CV 0.38 → after: zero-step 0.0%, CV 0.39 (no regression).
- REAL-BROWSER re-measurement on the new build (room 971713, ping
  HIGHER this run: 159/164 ms vs 141/131 before): player push
  cadence 124 → 91 ms with ZERO hitches; host hitches 38 → 28.
  Not a claim of "no lag": the user's own session with real
  friends is the verdict, as always.
