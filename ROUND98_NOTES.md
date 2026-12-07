# ROUND 98 — the 60Hz physics rewrite

User authorization (2026-12-07 21:09, Asia/Bangkok): "thế thì cứ phá
vỡ đi để làm mượt hơn" — break the 16Hz physics architecture to make
it smoother. This round converts the real-time games' simulation from
per-tick constants at 62.5ms steps to per-second constants stepped at
a fixed 1/60s. GAMEPLAY OUTCOMES are the contract, not the old code:
speeds, jump apex/air times, fuse durations, accelerations and match
feel reproduce the measured 62.5ms-build targets within the stated
tolerances. NOT deployed, NOT committed — parent reviews and ships.

## Architecture decisions (owned per the mandate)

1. **Fixed 1/60 substeps inside the existing advance()** — no new step
   signature. `TICK_MS = 1000/60` in engine1; every stepper keeps its
   shape; `advance()` steps as many 1/60 ticks as are due (catch-up
   cap 8 → 30 per call = the same 500ms wall-clock budget).
2. **DO-run rooms: alarm cadence UNCHANGED at 62.5ms.** New constant
   `ALARM_MS = 62.5` drives `_syncAlarm`; each DO wake calls
   `advance()`, which steps the ~3.75 due 1/60 substeps. Same engine,
   same behaviour, same billed-alarm budget as before. (The mandate's
   preferred option.)
3. **Host-page modes** run the same engine in-page at 1/60;
   `TICK_MS_CLIENT = 1000/60`, so Round 97's interpolation delay for
   non-own movers becomes one 16.7ms step automatically; own movers
   keep the Round 97 extrapolation path.
4. **Rescaling playbook** (the codebase was retimed 500→250→125→62.5ms
   before with exactly this method): ratio k = 16/60 ≈ 0.26667;
   3.75 new steps per old tick. Per-step displacements/velocities ×k;
   per-step velocity increments (gravity, acceleration) ×k²;
   multiplicative decay f → f^k; tick-count durations ×3.75 (rounded,
   several exact: 48→180, 16→60, 8→30, 20→75); per-step probabilities
   p → 1−(1−p)^k; rotation increments ×k. **Instantaneous position
   offsets (shove/lunge/knockback teleports) are NOT rates — values
   unchanged** (SHOVE_FORCE 2.7, crown knock-off 6.4, arena lunge 0.9).
   Platformer families re-derived in the documented discrete form
   (semi-implicit Euler, V = (k′+0.5)·G): stickman k′=56, temple/frog
   k′=52, soccer k′=52, frog-carry k′=71, fight double-jump k′=49 —
   jump velocities shaved so the return tick penetrates by the same
   amount as the old build.

## Equivalence table (probe: tests/r98-probe.mjs, run with
## TICK_MS=16.667 on the converted build; baselines measured on the
## 62.5ms build 2026-12-07 evening; discrim targets updated to the
## measured old-build values with tolerances ±3% distances/apexes,
## air ±3% or one old read quantum, fuse near-exact)

| Game | Metric | 16Hz | 60Hz | Δ |
|---|---|---|---|---|
| day-ra | dx in 2000ms | 5.33 | 5.33 | 0.0% |
| cuop-sao | dx in 2000ms | 5.33 | 5.33 | 0.0% |
| ne-dan | dx in 2000ms | 5.33 | 5.33 | 0.0% |
| ne-dan | jump air | 633ms | 633.3ms | identical |
| ne-dan | laser warn (durations) | 750/562.5ms | 750.0/566.7ms | ≤0.7% |
| giu-vuong-mien | dx in 2000ms | 5.33 | 5.33 | 0.0% |
| giu-vuong-mien | crown hold (discrim) | +10 pts/10s | +10 pts/10s | exact |
| chung-mot-than | dx in 2000ms | 5.44 | 5.33 | −2.0% (baseline's excess was the old nudge bonus) |
| day-hop | path in 1500ms | 4.0 | 4.0 | 0.0% |
| xe-tank | dx in 2000ms | 5.33 | 5.33 | 0.0% |
| xe-tank | shell speed | 4.8 u/s | 4.8 u/s | exact |
| dat-bom | path in 1500ms | 3.11–3.21 (layout noise) | 3.118 | in band |
| dat-bom | bomb fuse (discrim) | 3000ms | 3000ms | exact |
| thu-thanh | path in 1500ms | 4.0 | 4.0 | 0.0% |
| thu-thanh | slime approach 2s | 2.24 | 2.238 | −0.1% |
| nguoi-que | dx in 1000ms | 2.72 | 2.72 | 0.0% |
| nguoi-que | jump apex (discrim) | 4.20 | 4.19 | −0.2% |
| nguoi-que | jump air (discrim) | 1875ms | 1875ms | exact |
| den-lua-nuoc | apex (discrim) | 3.15 | 3.14 | −0.3% |
| den-lua-nuoc | air (discrim) | 1750ms | 1750ms | exact |
| den-lua-nuoc | run dx (discrim) | 5.20 | 5.160 | −0.8% |
| da-bong | dx in 1000ms | 2.88 | 2.88 | 0.0% |
| da-bong | jump apex | 3.5 | 3.49 | −0.3% |
| da-bong | jump air | 1683ms (probe read) | 1716.7ms | +2.0% (family-true 1750 → −1.9%) |
| dua-may-bay | dx in 3000ms | 26.85 | 26.54 | −1.2% |
| dua-may-bay | mean vx 1000–2000ms | ~13.25 u/s (analytic) | 13.06 u/s | −1.4% |
| ech-op | dx in 1000ms | 2.6 | 2.6 | 0.0% |
| ech-op | hop apex | 3.15 | 3.14 | −0.3% |
| ech-op | hop air | 1683ms (probe read) | 1716.7ms | +2.0% (same soccer/temple family read effect) |
| cheo-thuyen | distance, 10 beats | 150 | 150 | exact (audit-only: beat/window are wall-clock, unchanged) |
| can-goc | arc apex height | 3.37 | 3.4 | +0.9% |
| can-goc | time to apex | 883ms | 833ms | −5.7% = peak-sampling phase; the arc itself is the identical continuous ballistic (v 12.8 u/s, g 6.4 u/s² at both rates) — height is the physical invariant |

No game needed the old-rate fallback flag. All 16 in-scope games
landed inside tolerance.

## Sync deviation re-measured (probe97 harness, weak profile =
## SwiftShader + 4× CPU throttle, local host page; median / p90,
## game units; Round 97 after-values in brackets)

| Game | Mover | R98 | (R97) |
|---|---|---|---|
| Đẩy Ra | own seat | 0.032 / 0.049 | (0.071 / 0.176) |
| Đẩy Ra | bots | 0.043–0.045 / ~0.054 | (0.091–0.112 / 0.189–0.192) |
| Đua Máy Bay | own plane | 0.123 / 0.159 | (0.184 / 0.535) |
| Đua Máy Bay | bots | 0.137–0.168 / 0.203–0.277 | (0.289–0.369 / 0.629–0.823) |
| Đặt Bom | own seat | 0.049 / 0.083 | (0.106 / 0.183) |
| Đặt Bom | bots | 0–0.015 / 0–0.052 | (0.003–0.045 / 0.152–0.161) |
| Né Đạn | own seat | 0.045 / 0.046 | (0.124 / 0.184) |
| Né Đạn | bots | 0.003–0.004 / 0.045–0.046 | — |

Frame gaps p50/p90 = 16.7ms in every run; frozen frames ≤1.4%,
longest frozen run 33ms; advance() avg 0.16–0.26ms per frame on the
weak profile; 0 page errors. The flagship curved-flight case (Đua
Máy Bay) improved ~2× median / ~3× p90 — the residual deviation is
now dominated by the render sampling, not the sim rate. 144Hz
remains unmeasurable in the sandbox (Chromium rAF capped at 60Hz).

## Bot changes (all logged; mandate: re-check competence per game)

- Shared `brainCadence` 8/16/24 → 30/60/90 ticks (same 0.5/1.0/1.5s
  reactions). Arena (day-ra) and dodge bot cadences likewise.
- Fly bot cadence 6/12/20 → 23/45/75; brake threshold rescaled.
- Fight bot per-decision probabilities rescaled p → 1−(1−p)^k.
- Soccer bot dash roll rescaled; kho ball-lead 8 → 30 ticks.
- **Soccer bot RETUNE (behaviour change, deliberate):** soccer was
  the only brain re-deciding every tick — a 62.5ms reaction at the
  old rate became 16.7ms at 60Hz; defenders/goalie tracked the
  ball's descent perfectly and every attack died in a sustained
  mid-air volley at the goal wall (ball never crossed |x| 15.3;
  0/16 sampled bot matches finished, vs ~1/3 finishing on the
  62.5ms build — itself marginal, and local-test's soccer
  assertion fails stochastically there too). Soccer bots now use
  the shared `brainCadence` like every other game. With it, 6/6
  sampled matches finish (2-1) and local-test's assertion passes.
- All other games' full-match bot drives complete with sane scores
  (deep-drive 589 checks, 0 failures; local-test 707 assertions).

## Quantization fixes (2dp state rounding breaks at 60Hz)

Per-tick state rounded to 2dp silently ate small per-step deltas at
1/60s. Raised to 4dp: shared-blob position (was eating ~10% of the
shared blob's step), box crate position, shared vx, and fly's
`trackEnd` velocity derivation (at 2dp it zeroed fly acceleration —
planes crept at one acceleration-step per tick).

## Late catch

`INVULN_TICKS 32 → 120` — missed in the first pass; at 32 ticks
post-hit invulnerability was 0.53s instead of 2s (an idle human died
to a bot tank in <5s). Affects every damageBlob user. `BALL_SPEED`
on the same line is a dead constant (no users since the laser
redesign) — left as-is, noted in a comment.

## Test-battery changes (assertions re-derived, never loosened
## silently — each carries a Round 98 comment)

- `discrim-check.mjs`: targets = measured 62.5ms-build values,
  tolerances tightened (±3%); header records the user's Round 98
  authorization.
- `laser-check.mjs`: three injected warn tLeft values rescaled
  (12→45, 2→8).
- `local-test.mjs`: crown assertions → rate-free invariants (travel
  distance; knock-off distance from pre-shove position); driveShared
  per-tick reads (shared star respawns instantly — at 3.75
  ticks/read a parked blob collected ~5); boxSpot stuck-escape
  (proven not a physics change: the pristine build ratchets to the
  same wall lane; the finer lattice stops 0.10u earlier, inside a
  wall corner's graze shadow); box push tolerance 0.05→0.12 (push
  travel −1.8%: formation close-in lands ~2 ticks later; push speed
  is the exact converted constant); bomber chain-ripple reads
  per-tick (ripple is 116.7ms < the old 125ms read cadence);
  Audit L exact lattice equalities → ±0.05/±0.14 bands; fight
  jump-arc exact y → family-derived band [1.64, 1.78] (converted
  build matched y(14) exactly); leg() per-tick reads; dash vx
  threshold re-based (per-tick vx); temple Y-jump band re-derived;
  nudge audit re-based to the 1/60 tick (sync step, frac 0.498,
  STEP_X mirror); Audit W tick counts 4→30 (distance ranges
  unchanged and still asserted).

## Final battery (all green on the converted build)

local-test 707 · deep-drive 589/0 · discrim all-pass ·
r98-probe all within tolerance · laser 21 · hostile 125 ·
hostrun 39 · rtc 39 · ack 68 · spectator 108 ·
spectator-sweep 1714 · telemetry 45 · telemetry-verify 56 ·
edge-carry 20 · caro 34 · chess 21 · ctu 32 · hum 23 · oaq 27 ·
node --check on engine1/engine2/page/roomstore/worker.

Out-of-scope games (caro, o-an-quan, co-hum, chieu-tuong, co-vua,
tien-len, ca-ngua, do-vui, ma-soi): logic untouched — verified
their steppers use no tick-based gameplay timing; their checks all
pass unchanged.

## Bị quên / Chưa kiểm chứng được

- **Not deployed, not committed** (per mandate) — the parent
  reviews, deploys, and live-spot-checks. Nothing here has run on
  the live link yet.
- **Feel on the user's machine is unverified** — all smoothness
  numbers are sandbox weak-profile measurements; the user's felt
  verdict remains the final test, as always.
- **Host-run mode with a real remote player at 60Hz**: exercised by
  hostrun-check (39) and the local host page, but a real two-device
  session over the network has not been run.
- **144Hz displays**: unmeasurable in the sandbox (rAF capped at
  60Hz); the 1/60 sim + one-step interpolation should present the
  same as Round 97 there, but this is inference, not measurement.
- **Soccer bot balance** is now cadence-based like the other games;
  sampled 6/6 finishes in the replica + local-test green, but long
  bot-vs-bot soccer sessions (playlists, max seats) were not
  separately sampled beyond deep-drive/local-test coverage.
- **DO alarm batching under real Cloudflare load**: the 62.5ms
  alarm stepping ~3.75 substeps per wake is verified in the fake-DO
  harness only; real-DO alarm jitter behaviour is unchanged from
  previous rounds by construction (same cadence, same advance()).
- Đua Máy Bay mean-vx baseline is analytic (~13.25 u/s), not a
  direct old-build sample — the probe's single-tick vx sample was
  noise-dominated at both rates; dx3000 (−1.2%) is the direct
  measured comparison.
