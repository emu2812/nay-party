# Round 102 — the 4 approved items from the Round 101 audit + the live-check finding

Working tree only — NOT deployed, NOT committed (parent ships after review).
Base: live build `6ba688762c`. Resulting local build: `d2804bffe5`.
Files changed: `src/page.mjs`, `src/engine2.mjs`, `src/main.mjs` (+ rebuilt `worker.mjs`).
Probes: `~/workspace/boottest/probe102-diag.mjs`, `probe102-shell.mjs`, `probe102-shellgeo.mjs`,
`probe102-hrprof.mjs`, `probe102-fetchbench.mjs`, `probe102-roundlabel.mjs`;
data in `~/workspace/nay-party-shots/r102/`.

## Item 1 — Host-run longtasks on a weak host page

### Profile first (weak profile = SwiftShader + 4× CPU throttle, 12 s host-run, per game)

Per-seat `buildView` and relay serialization — the named suspects — are **not** the cost
(Round 100's hrPump diet already killed them). The cost is **fetch initiation on the HTTP
lane**: `api()` is 93% of everything hrPump spends.

| day-ra, 12 s | before | after |
|---|---|---|
| hrPump total | 897 ms (74.8 ms/s) | 636 ms (53.0 ms/s) |
| …of which `api()` calls | 835 ms / 254 calls | 565 ms / 169 calls |
| …of which buildView inside pump | 21 ms (1.8 ms/s) | 25 ms (2.0 ms/s) |
| JSON.stringify inside pump | 32 ms / 313 KB | — (unchanged class) |
| rtcHostService | 18 ms (1.5 ms/s) | — |
| localApply (outside pump) | 347 ms, max 61 ms | 293 ms, max 29 ms |
| advance (outside pump) | 206 ms | 195 ms |

Micro-bench (same throttle): fetch() initiation ≈ 0.9–1.9 ms sync per call; a 2 KB
JSON.stringify ≈ 0.2 ms. At ~21 fetches/s (push 13/s + pull 8/s) transport initiation
alone is ~70 ms/s on a throttled host CPU — stacked into the same frames as localApply
and advance, that is the longtask recipe.

### Fix (no client receives anything different)

- Server (`src/main.mjs`): the `hrPush` response now also drains the relay queues —
  the same payload `hrPull` returns (`items`, `sig`, `spec`, `hostRun`) merged onto the
  host view the push already returned and the host page already ignored.
- Page (`hrPump`): the push response is applied by the shared `hrPullApply` (extracted
  from the pull callback — identical checks: SESSION_TAKEN, reap, sig scan, spec count,
  item apply with id dedupe). While pushes are flowing (< 250 ms since the last one) the
  standalone HTTP pull drops to the same 1 s backstop the WS lane already used; when
  pushes stall (quiet turn-based position) the 120 ms pull resumes unchanged. The WS
  lane is untouched.
- Net effect on the HTTP lane during active play: **fetches 254 → 169 per 12 s (−33%)**,
  hrPump −20…−29% across the three games (897/887/814 → 636/672/720 ms), and remote
  inputs now arrive on the 75 ms push cadence — faster than the 120 ms pull they
  replaced. dat-bom: hrPump 887 → 672 ms; dua-may-bay: 814 → 720 ms.

### Longtask counts — honest statement

The audit's 15 / 9 / 3 counts did **not** reproduce in this sandbox session: the pristine
build measured 2 / 2 / 2 (probe101, same session, before any Item 1 work), and the final
build measured 7 / 1 / 2 — counts swing 0–7 between runs of the *same* build on this
shared sandbox CPU, so no count victory is claimed. The hard evidence is the cost table
above (transport is the dominant, now-reduced term) plus the profiler runs (day-ra
longtasks 7 × 51–73 ms before vs 2 × 63–87 ms after — same noise band). On the live WS
lane the removed cost barely exists (pushes ride `ws.send`, pulls already 1 s), so the
live magnitude of problem #1 was probably always smaller than the rig suggested; the
rig is an HTTP-poll upper bound, as with the DO-run numbers in the audit.

## Item 2 — The 50 ms apply-clock hypothesis: CONFIRMED in mechanism, clock kept

### Diagnosis (probe102-diag, day-ra, fast profile, per-frame anchor trace)

Frozen frames sit **exactly one frame after an apply frame**. On an apply frame the
render snaps to the truth (deviation 0); the next frame it holds still; then it surges.
Cause: one engine state reaches `moveEl` through **two funnels in the same tick** —
`patchPositions` (the view's 2 dp-rounded position) and `liveFeed` (the raw position,
stamped ~0 ms later). The second funnel shifted the interpolation window, collapsing
the segment to ~0 ms wide; the render clock then snapped on the apply frame and
re-walked the next segment from its start. The apply cadence was the metronome, the
duplicate anchor was the poison.

### Fix

`moveEl`: a changed position landing **within 2 ms** of the current head anchor is that
same-state duplicate (genuine anchors are ≥ one substep apart) — refresh the head in
place (position, velocity, lastMove stamps) and keep the window intact. One place, all
call sites; remote/DO pages are unaffected (their anchors arrive ≥ 50 ms apart).

### A/B (fast profile, probe101 local, bots, frozen % / deviation med / applies per ~12 s)

| variant | day-ra frozen | fly frozen | dat-bom frozen | day-ra applies |
|---|---|---|---|---|
| A: 50 ms, no dedupe (before) | 24.8–26.3% | 12.1–14.4% | 8.8–14.5% | 255 |
| B: 50 ms + dedupe | **0.7–1.5%** | **0–0.1%** | **0–1.0%** | 257 |
| C: 25 ms + dedupe | 0.5–1.2% | 0% | 0–0.6% | 385 |
| D: 0 ms (every frame) + dedupe | 1.1–2.7% | 0–0.4% | 0–0.6% | 787 |

Deviations: medians essentially unchanged (day-ra bots 0.011–0.013 → 0.017–0.024 —
a hair higher because snap frames no longer fake a zero deviation; p90 identical
0.047–0.053; fly and dat-bom med/p90 unchanged). Weak profile with B: day-ra bots
0.4–2.3% frozen, fly 0% — no regression. **Ship B**: tightening the clock buys nothing
once the anchor stream is clean and costs up to 3× the apply work (the Round 99
lesson). The 50 ms clock stays; the duplicate anchor is gone.

## Item 3 — CSS display lag: transitions removed; two deeper causes found and fixed

### can-goc shell (before: dev med 0.131 / p90 0.219)

Diagnosis (probe102-shell/-shellgeo): on the host page the 0.18 s transition was
already dead (`transition-duration: 0s` under the `raf-on` rule) — the audit's
attribution was wrong for that path. The measured deviation decomposed into:
- **rect-vs-render 0.127 med — a constant ~5 px offset**: `#afield` has a 5 px border;
  movers are placed inside the *padding* box but `writePos` measured the *border* box,
  so **every mover on every field rendered ~5 px right/down of its world position**.
- render-vs-truth 0.110 med: the ballistic interpolation itself (1-tick delay on a
  fast projectile) — normal mover behaviour, not CSS.

Fixes: the `.ashell` transition is deleted outright (it was still live on the
no-rAF fallback path and on rebuild frames before `raf-on` lands); `fieldRectOf()`
now returns padding-box dims (`clientWidth/Height`) and is used by `writePos`, the
rafLoop cache and the cvFlush fallback — one basis for DOM and canvas movers alike.
After: **dev med 0.071 / p90 0.162** (probe101, same method as the audit);
rect-vs-render 0.127 → 0.054.

### cheo-thuyen boat (before: med ~0.003 / p90 1.575 course-%)

The boat was **not** in the rAF mover machinery at all: `patchPositions` wrote
`style.left` at patch cadence under a live `0.4s ease` — perpetual burst-trailing.
Fix: the `.aboat` transition is deleted; the boat is now a first-class mover
(new `pct` family: `famPct` passes percentages through, `writePos` writes the
interpolated `style.left` per frame, `moveEl` birth no longer zeroes `top` against
its bottom anchor). Anchors come from `liveFeed` on host/local pages (engine
distance) and from `patchPositions` on view pages — the same dual funnel as every
other mover, with the Item 2 dedupe keeping it clean.
After: **med 0.003 / p90 0.028 course-%**.

## Item 4 — Round counter "Vòng N/1"

### Semantics

The counter renders `'Vòng ' + g.round + '/' + g.totalRounds` at three sites in
`src/page.mjs` (countdown title, host-stage h2, player-page h2). `totalRounds` is a
true total for most games, but two Round 100 formats break it:
- **day-ra** (meta rounds 1): sumo format — rounds replay until a seat's round-win
  tally reaches `SUMO_TARGET` (5); `g.round` increments without bound (draws too).
  Live check saw "Vòng 11/1".
- **nguoi-que** (meta rounds 1): fight format — exactly `FIGHT_ROUNDS` (3) rounds
  run, so it rendered "Vòng 2/1", "Vòng 3/1".

Scoring is untouched: `roundPoints` (the only totalRounds-sensitive helper) is used
only by do-vui; `isFinalRound` feeds only the ×2 label, and day-ra/nguoi-que are both
in `noX2`, so the suffix never rendered for them anyway.

### Fix

- `gameView` (engine2): day-ra views now carry `roundTarget: SUMO_TARGET`;
  nguoi-que views carry the corrected `totalRounds: FIGHT_ROUNDS` and a consistent
  `finalRound`.
- Page: one `roundLabel(g)` helper used at all three sites — day-ra renders
  **"Vòng N · thắng 5 vòng là thắng trận"** (round number + win condition in words);
  every other game keeps "Vòng N/M" with its now-true denominator.
- Same-pattern sweep: the only other "X/Y" labels (fly gates, ca-ngua laps) are true
  totals; ma-soi uses "Đêm N" with no denominator. No other instances exist.

### Verified on the rendered page (rig, real matches)

- day-ra, two passive seats (drawn 22 s rounds): round 2 countdown shows
  "Vòng 2 · thắng 5 vòng là thắng trận" (screenshot `nay-party-shots/r102/dayra-round2.png`).
- nguoi-que vs bot: round 2 shows "Vòng 2/3".

## Gates — full battery green (tests/, final build)

local-test 706 ✓ · deep-drive 589 ✓ · discrim ✓ · hostile 125 ✓ · hostrun 39 ✓ ·
rtc 39 ✓ · ack 68 ✓ · spectator 108 ✓ · spectator-sweep 1714 ✓ · telemetry 45 ✓ ·
telemetry-verify 56 ✓ · edge-carry 20 ✓ · caro 34 ✓ · chess 21 ✓ · ctu 32 ✓ ·
hum 23 ✓ · oaq 27 ✓ · laser 21 ✓ · page script + worker `node --check` ✓.
(One first-run spectator-check invocation died with a Node banner and passed fully
twice on rerun — recorded as a flake, consistent with this suite's history.)
Round 98/100 equivalence untouched: no sim code changed — Items 2–3 are render-path
only, Item 1 is transport, Item 4 is view/label only. Discrim battery re-asserts the
physics targets and passes.

## Bị quên / Chưa kiểm chứng được

- **144 Hz**: the sandbox rAF is capped at 60 Hz, so the user's judder regime on
  their 144 Hz screen remains unprovable here. Item 2 removed the measured substrate
  (frozen 25% → ~1% at 60 Hz fast profile); whether the *feel* is fixed is the user's
  verdict on their machine, as always.
- **Item 1 live magnitude**: the rig has no WebSocket lane, so host-run was measured
  on the HTTP fallback only. On live (WS alive) the removed fetch cost mostly does
  not exist; the fix's live benefit is bounded to socket-dead/fallback periods and
  weaker host CPUs. Longtask counts in this sandbox are session-noise (0–7 on the
  same build); no count claim is made.
- **Item 1 remaining stack**: after the transport cut, the host page's biggest
  per-second costs are localApply (~22–44 ms/s) and advance (~12–49 ms/s, dat-bom
  heaviest) — the audit's problem #2 territory (weak-profile longtask tails in local
  fly/soccer), which was **not** in Round 102's scope and is not fixed here.
- **Item 3 residual**: the shell's remaining deviation (~0.07 med) is the standard
  1-tick interpolation lag on a fast projectile, shared by all movers; eliminating
  it would mean zero-delay extrapolation for ballistics (overshoot at bounces) —
  not attempted. The boat's fidelity on a *remote player's own screen* in a live
  host-run room is unmeasured (rig limit); the code path (moveEl/writePos 'pct')
  is the same one measured locally.
- **fieldRectOf basis change** shifts every mover on every bordered field by ~5 px
  to its true world position (DOM + canvas consistently). It is verified by the
  shell rect decomposition and the full battery, but no per-game visual pass over
  all 25 games was done — a sprite that was *tuned by eye* against the old offset
  (if any exists) would now sit 5 px off its tuned spot. None is known.
- **Item 4**: labels verified for day-ra and nguoi-que in local mode; the same
  `roundLabel` renders on host-run/DO pages from the same view fields (roundTarget
  rides the day-ra view, which the secrecy/hostrun checks cover), but a live
  host-run day-ra match past round 1 was not re-driven after the fix.
- The user's felt verdict on Rounds 97–102 remains outstanding, as before.
