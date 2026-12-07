# Round 97 — Smoothness / Bloop parity (NOT deployed, NOT committed)

User verdict that triggered this round (2026-12-07 20:49): "web tôi vẫn
lag lắm không mượt như boold party tý nào cả". Rounds 89–96 touched
features/visuals only; the motion pipeline had not changed since 88B.
Scope: page render/input path only. **The engine is untouched** —
engine hash before and after: `77c9b78fca`. Only `src/page.mjs` changed
(plus the rebuilt `worker.mjs`, build `cd56220a21`).

## Route decision for gap 1 (sim rate): fallback shipped, with proof

Bloop steps its sims at fixed 60 Hz. Ours steps at 16 Hz
(`TICK_MS = 62.5`). A naive retime was tested before touching anything:
a throwaway copy with ONLY `TICK_MS` changed to 16.6667, driven by the
same fake-DO harness and drives as `tests/discrim-check.mjs`:

| Protected outcome | Protected | Naive 60 Hz | Verdict |
|---|---|---|---|
| Tank 2000 ms drive right dx | 5.330 (tol 0.6) | 8.020 | FAIL |
| Bomb fuse | 3000 ms | 800 ms (48 ticks × 16.67 ms) | FAIL |
| Stickman jump air time | 2000 ms (tol 125) | 500 ms | FAIL |
| Stickman jump apex | 4.4 (tol 0.3) | 4.20 | pass |

Every stepper advances by per-tick increments and counts
cooldowns/fuses in ticks, so retiming alone silently rewrites the
physics of all 19 steppers. Re-basing every constant to true 60 Hz
equivalence is exactly the silent physics change the round forbids.
**Shipped route (the sanctioned fallback): keep the protected 16 Hz
authoritative sim; render host-page modes by true interpolation
between the last two physics states at a fixed one-tick (62.5 ms)
delay.** A Hermite velocity-blended interpolation was considered and
deferred — Rounds 35/52 showed this machinery punishes cleverness, and
the fly-game numbers below are the honest motivation to revisit it
later, not now.

## What changed (all in `src/page.mjs`)

1. **One-tick interpolation delay for non-own movers in host-page
   modes** (`rafLoop`): local delay 75 ms → `TICK_MS_CLIENT` (62.5 ms).
   Anchors in the mirror are metronomic (one per tick), so at exactly
   one tick of delay the render instant sits inside the newest anchor
   window essentially every frame — true interpolation, no
   extrapolation past the newest state, no stall-surge when a tick's
   work bunches. Server-run pages are unchanged (their floor stays
   75 ms; their anchors cross a network).
2. **Own movers keep the near-zero extrapolated path** — deliberately.
   First cut routed them through the one-tick interpolation too;
   measured on the weak profile (Đua Máy Bay) the own plane got WORSE
   (median deviation 0.166 → 0.374u, max 0.65 → 1.67u) while bots
   improved. Engine velocities are piecewise-constant between ticks,
   so extrapolating the newest anchor at `OWN_DELAY_MS` (12 ms) is
   exact between ticks for a mover whose input is on the same
   machine — the local analogue of Bloop drawing its in-process sim
   with no buffer. `moveEl`'s correction measurement follows the same
   per-mover delay rule as `rafLoop` (Round 52's two-clocks lesson).
3. **Pad applies publish immediately** (`sendLocalPad` local branch +
   host-seat branch of `sendPad`): after `E.playerAction(...)`, if the
   room is playing, `localApply()` runs synchronously in the key
   handler, so the engine's onset nudge lands in the anchor stream in
   the same task instead of waiting for the next tick. Input buffer
   semantics (FIFO per bit, 20-tick TTL) and the pad/padPhys
   separation are untouched — pads still flow through
   `playerAction`, never direct state writes.
4. **DOM churn cut** (`tick()`): the 150 ms timer no longer calls
   `patchPositions(v)` in host-page modes. `localApply` already
   patches the newest view on every tick (and now on every pad); the
   timer's patch re-ran the whole per-game sync against the same view.
   Measured: 293 patch calls per 13 s run before → 224 after, exactly
   the apply count (−24%; the redundant share was ~30% of calls).
   Server-run pages keep the timer patch.
   Audited and deliberately left alone: `hrPump`'s
   `JSON.stringify(L.room.game)` signature (turn-based host-run
   changes, e.g. a Caro move, do not bump `tickCount`, so a cheaper
   counter signature could silently miss them) and
   `renderLocalPanels()` (already gated by a stored-string compare;
   the profile did not indict it).

## Measurements (probe97: real keyboard holds on the host page, local
seat + bots; sync deviation = rendered vs true engine position at the
same instant, game units; weak = SwiftShader + 4× CPU throttle)

### Sync deviation — median / p90 per mover

| Game (profile) | Mover | Before | After |
|---|---|---|---|
| Đẩy Ra (weak) | own seat | 0.072 / 0.179 | 0.071 / 0.176 |
| Đẩy Ra (weak) | bots | 0.105–0.128 / ≈0.22 | 0.091–0.112 / 0.189–0.192 |
| Đua Máy Bay (weak) | own plane | 0.166 / 0.434 | 0.184 / 0.535 |
| Đua Máy Bay (weak) | bots | 0.397–0.431 / 0.766–0.803 | 0.289–0.369 / 0.629–0.823 |
| Đua Máy Bay (fast) | bots | 0.348–0.478 / 0.708–0.987 | 0.271–0.297 / 0.608–0.649 |
| Né Đạn (weak) | own seat (predicted) | 0.124 / — | 0.124 / 0.184 (unchanged path) |
| Đặt Bom (weak) | bots | 0.027–0.056 / ≈0.18 | 0.003–0.045 / 0.152–0.161 |
| Đặt Bom (weak) | own seat (predicted) | 0.118 / — | 0.106 / 0.183 |

Frozen frames while moving: ≤2.5% of frames before, ≤2% after, longest
frozen run 17 ms (one frame) in both. Frame gaps p50/p90 = 16.7 ms in
every run. Occasional longtasks (50–108 ms) appear in BEFORE runs too
(fly weak before: 108 ms) — sandbox noise on 1.5 shared CPUs, not a
regression signature. Single-frame `devMax` spikes (up to 31.9u on the
fast fly run) are lap/reset teleports where truth jumps and the render
snaps a frame later; median/p90 are the honest metrics.

**Honest read of the fly numbers:** bots improved ~15–30% on median
deviation. The own plane did not improve (0.166 → 0.184 median is run
variance; its path is intentionally the same extrapolation as before).
Đua Máy Bay remains the worst game by deviation (~0.3u median for
bots): planes curve continuously, so any one-tick-old linear
interpolation cuts corners on turns. That residual is the price of
the protected 16 Hz sim; closing it needs either the deferred Hermite
blend or a true 60 Hz re-base of the fly stepper alone — neither was
smuggled in.

### Input response (probe97-input, Đẩy Ra, real keydown → rendered move)

Median 15.2 ms before → 15.3 ms after (8 trials each, sandbox 60 Hz
frames). **No measurable change, stated plainly:** Đẩy Ra is a
prediction game — its rendered mover already read the live pad at
frame rate. Change 3's real effect is anchor freshness for the
non-prediction paths (shared blob, host-seat seat), not a latency cut
on predicted games. The structural point stands: keyboard state is
event-driven into `LK`/mirror pads, sampled by the render loop every
frame, never quantized to tick boundaries for rendering.

### Hot-path costs (weak profile, per 13 s run)

- `localApply` count 207 → 223–234 (the increase IS change 3: one
  apply per key event), avg 1.2–2.2 ms per apply depending on game.
- `patchPositions` calls now equal apply count (was +86 redundant).
- Mutations/s: day-ra 70 → 84 (more applies), fly 33 → 32, dat-bom
  103 → 109. No per-tick DOM rebuild exists in local play: `render()`
  is sig-gated (Round 20.3 discipline intact).

## High-refresh caveat (gap 4)

The sandbox's headless Chromium caps rAF at 60 Hz even with
`--disable-frame-rate-limit --disable-gpu-vsync` (measured: p50 gap
17.4 ms with flags vs 16.7 ms without). The "fast" profile is
therefore an unthrottled 60 Hz run, NOT a 144 Hz run. By construction
the render loop makes no 60 Hz assumption (all mover maths is
timestamp/dt-based; the governor measures refresh from rAF gaps), so
at 141–144 fps the same one-tick interpolation window is simply
sampled ~2.3× more finely — but that is an argument, not a
measurement. 144 Hz pacing is UNVERIFIED here.

## Battery (on the final build `cd56220a21`)

- local-test: **708 assertions PASS** (see flake note below)
- deep-drive: 589 checks, 0 failures
- discrim: 7 PASS, 0 FAIL (protected physics intact)
- hostile: 125 · hostrun: 39 · rtc: 39 · ack: 68 · spectator: 108
- spectator-sweep: 1714 (25 games, 0 leaks)
- telemetry: 45 + telemetry-verify: 56 · edge-carry: 20
- caro 34 · oaq 27 · hum 23 · ctu 32 · chess 21 · laser 21
- Extracted page script `node --check` OK; `node --check worker.mjs` OK

Flake note: local-test failed twice at "soccer: a 1-human + 3-bot
match reaches results" — then the PRISTINE HEAD build (Round 96,
currently live) was run as a control and failed the identical assert
in this environment; a further rerun on the Round 97 build passed
with 708 assertions. This is the documented Round 69 harness bound
(unbounded golden-goal overtime vs the fixed pump budget), not a
Round 97 regression — and this round cannot cause it anyway: the
engine bundle is byte-identical (hash `77c9b78fca`).

## What still differs from Bloop (honest)

1. **Sim rate: 16 Hz vs Bloop's 60 Hz.** Unchanged, by proof, not by
   oversight: retiming breaks protected physics (table above). Bloop
   integrates motion inside the sim at 60 Hz; we interpolate a 16 Hz
   sim on the render side. On fast curving motion (Đua Máy Bay) the
   difference remains measurable (~0.3u median bot deviation).
2. **Render delay: one tick (62.5 ms) vs Bloop's ~0.** Bloop's host
   IS the simulator, so it draws current state. Our host page draws
   non-own movers one tick behind truth. Own movers and predicted
   games effectively draw current state.
3. **DOM/CSS-transform movers vs Bloop's single canvas.** Round 88A
   put the mover layer on one canvas path for the canvas games, but
   several games still move DOM elements per frame. Per-frame cost
   measured here is small (patch avg 0.2–1.3 ms), so this is a
   structural difference, not a measured bottleneck on this profile.
4. **144 Hz behaviour unverified** (sandbox cap, above). The user's
   machine is the only place this can be settled.
5. **WebRTC/NAT in real homes** remains as it was after 88B:
   unprovable in this sandbox (UDP dropped).

## Bị quên / Chưa kiểm chứng được

- 144 Hz pacing and feel: cannot be measured in this sandbox (rAF
  capped at 60 Hz). The user's machine remains the verdict — this
  round does NOT claim "hết lag".
- Host-run mode with a real remote player: probe97 exercised local
  play (same `S.localActive` render path host-run uses). The
  host-run battery (39 assertions) is green, but no live two-client
  host-run smoothness run was done this round.
- Phone-as-controller path (server-run pages): untouched by design;
  the 75 ms floor and network regime there are unchanged.
- Đua Máy Bay residual deviation (~0.3u bots): documented above, not
  fixed; Hermite interpolation or a fly-only 60 Hz re-base are the
  candidate follow-ups, both needing their own round and proof.
- local-test soccer assert: green on final rerun + pristine-baseline
  control; the harness bound itself (fixed pump budget vs golden-goal
  overtime) is pre-existing and unfixed.
