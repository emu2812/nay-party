# ROUND 104 — Render-path rebuild (paint path), R103 leftovers closed

Status: **LOCAL ONLY — not deployed, not committed.** Live is still build
`5dd53b5679` (Round 103). This round's build: `ed1d8adccc` (worker.mjs
rebuilt from src/, rig-verified only).

Trigger: 2026-12-08 23:02–23:03 the user reported everything still lags
heavily on their real machine and authorized tearing down / rebuilding
whatever is needed ("nếu cần phá đi làm lại cái gì bạn cứ làm đến khi nào
hết lag thực sự", "Làm cực kỹ check cực nhiều và bạn trải nghiệm bạn quyết
hết"). The steer folded this into R104 as the MAIN item: rebuild the
render pipeline of the 16 real-time games toward one full-canvas
renderer, engine/sim untouched, discrim as the hard gate. The original
R104 items (soccer goal spike, fly own-screen sprite, own-screen
overflow, verify items 4–6) remain and are closed below.

## Decision taken from the Phase-A measurements (read this first)

The steer presumed the DOM is the problem. Phase A measured where the
main-thread time actually goes on the weak profile at ×8 throttle, and
the answer is narrower: **the per-frame canvas paint path was the #1 JS
sink in every game measured** — specifically `cvTag`, which re-measured
and re-filled every mover's name/lives/damage text on every frame
(measureText + fillText per tag per mover per frame; the top named
function in the whole CPU profile at 5–12% of all CPU, in every game).
The DOM side the steer suspected (per-frame style/class writes via
`syncDyn`, descriptor geometry reads) measured small in JS terms
(syncDyn 0–8.5 ms/s; describes happen at match start / rebuilds only).

So the rebuild was concentrated where the cost is:

1. **Tag sprites**: each mover's whole tag stack (name pill, lives,
   damage %, hand/ammo glyph excluded — it animates) is pre-rendered
   once to an offscreen canvas at 3× supersample and drawn per frame
   with a single `drawImage`. It is rebuilt only when its key changes
   (texts, damage colour, style signature, sprite height).
   `measureText` results are cached per (font, text).
2. **Descriptor cache**: `cvDescribe` results (rasterized sprite,
   captured tag styles, geometry) are cached per mover id and rebound
   to the fresh DOM nodes after a rebuild instead of re-rasterizing.
   Guards: kind match, name match, viewport-size signature match,
   stick-pose rekey match, and the mover sub-type is re-derived from
   the rebound node's structure (a seat id is a plane in one game and
   an orb in another — a stale sub was caught this way in soccer and
   the guard added).
3. **Canvas adoption across rebuilds**: when `render()` rebuilds the
   page, the existing canvas node is moved into the new field instead
   of being discarded — no backing-store realloc, no first-paint
   re-raster at rebuild frames (goal transitions, phase changes).
4. **No per-frame DOM queries**: the per-frame `querySelector('.aname')`
   name re-capture in `cvFlush` is staggered to every 30th frame per
   mover (names change on events, not per frame); the pose family's
   per-frame `className` scan is cached on the entry.

What was deliberately NOT rebuilt, with the measurement that justifies
it: the static field layer (walls, platforms, pitch, maze) stays DOM —
it is written once per rebuild, not per frame, and its JS cost measured
~0 in the windows; its sandbox paint cost is SwiftShader software
raster, which does not transfer to a real GPU laptop. Projectiles and
effects were already canvas/DOM-light. A literal "everything on one
canvas" rewrite of the static layer would have cost visual-parity risk
across 25 games for no measured JS gain. This deviation from the
steer's literal wording is a measured decision, stated here openly.

## Phase A — before table (weak profile, throttle ×8, 15 s, local mode)

Per-second main-thread JS cost (ms/s) and frame-budget proxy. The proxy
budget: the sandbox caps rAF at 60 Hz, so 144 Hz cannot be measured
directly; the proxy buckets the five big JS sinks ×2.5 (sandbox→user
CPU factor used since R101) ÷8 (throttle) and counts frames over a
6.9 ms (144 Hz) budget. It is a proxy, stated as such.

| game | cvFlush | localTick (sim) | localApply | poseTick | writePos | syncDyn | longtasks | frames over 6.9 ms proxy |
|---|---|---|---|---|---|---|---|---|
| day-ra | 199.6 | 94.4 (28.2) | 51.4 | 19.5 | 22.4 | 0 | 16 / 1179 ms | 10/570 |
| dua-may-bay | 141.3 | 101.7 (26.4) | 54.5 | 4.8 | 16.8 | 6.6 | 4 / 228 ms | 3/791 |
| da-bong | 212.1 | 82.2 (27.6) | 38.3 | 18.2 | 31.3 | 0 | 11 / 653 ms | 4/671 |
| dat-bom | 143.1 | 160.9 (81.8) | 66.9 | 11.0 | 16.9 | 4.5 | 18 / 1268 ms | 11/695 |
| xe-tank | 159.7 | 120.6 (45.7) | 61.2 | 14.9 | 28.8 | 8.5 | 16 / 1153 ms | 10/755 |
| ech-op | 138.1 | 95.8 (30.2) | 50.3 | 14.3 | 20.2 | 2.2 | 2 / 138 ms | 3/829 |

Findings: cvFlush is the #1 sink in all six; `cvTag` alone is the top
profile function everywhere (5–12% of total CPU) and its cost scales
linearly with refresh rate — at 144 Hz it would run 2.4× more often
than at 60 Hz, which is the single most plausible mechanism for "fine
in the sandbox, heavy on the user's 144 Hz laptop". Sim (`advance`) is
cheap (26–82 ms/s). Mutations 36–256/s.

## Phase C — after table (same probe, first R104 build `4ceaa1ea43`)

| game | cvFlush before → after | longtask total before → after | frames over budget before → after |
|---|---|---|---|
| day-ra | 199.6 → 74.0 (−63%) | 1179 → 602 ms | 10 → 3 |
| dua-may-bay | 141.3 → 88.0 (−38%) | 228 → 254 ms (noise) | 3 → 5 (noise band) |
| da-bong | 212.1 → 73.6 (−65%) | 653 → 525 ms | 4 → 2 |
| dat-bom | 143.1 → 46.4 (−68%) | 1268 → 723 ms | 11 → 9 |
| xe-tank | 159.7 → 63.8 (−60%) | 1153 → 726 ms | 10 → 6 |
| ech-op | 138.1 → 80.0 (−42%) | 138 → 288 ms (small numbers, session noise band 0–7 tasks established R102/R103) | 3 → 3 |

`cvTag` no longer appears in the top profile functions in any game.
0 page errors in every run. poseTick barely moved — its cost is
per-frame math/classList work, not the className string scan that was
cached; stated honestly, that micro-cache was not the win it was
expected to be. The after table was measured on the first R104 build;
the later fixes (viewport-signature cache key, canvas adoption, soccer
own branch) only remove rebuild-frame costs, and the goal-transition
numbers below were re-measured on the final build.

Visual parity: before/after host screenshots for all six diag games
plus own-screen shots were viewed side by side — same art, layout,
labels; tag pills render identically (the sprite is a capture of the
same drawing code). The only intentional visual change is item 2/3
below. Shots: `~/workspace/nay-party-shots/r104/`.

## Deviation re-measurement (probe101, local weak, final build)

Must not regress vs R103 — it does not:

| game | own mover med / p90 | R103 band | bots p90 | frozen |
|---|---|---|---|---|
| dua-may-bay | 0.149 / 0.188 | med 0.141–0.151, p90 0.182–0.195 | 0.159–0.236 (R103: 0.199–0.235) | 0–0.4% |
| da-bong | 0.041 / 0.180 | med 0.035–0.070, p90 0.151–0.177 | 0.149–0.197 | 0–1.8% |
| day-ra | 0.036 / 0.057 | — | 0.047–0.051 | 0–2.7% |
| dat-bom | 0.057 / 0.093 | — | 0.040–0.085 | 0–0.8% |
| xe-tank | 0.035 / 0.060 | — | 0.053 | 0–0.3% |
| ech-op | 0.029 / 0.090 | — | 0.051–0.094 | 0.2–1.4% |

Day-ra bot frozen 2.0–2.7% sits slightly above the R102 post-fix band
(0.7–1.5%) — same order of magnitude, no material regression; reported
as observed, not smoothed over. 0 page errors.

## Item 1 — soccer goal→kickoff spike

R103 trace: cluster 85–117 ms per goal; at the goal frame render
rebuild 27.8 ms, rafLoop 73.4 ms, cvFlush 41 ms (fresh canvas +
cvDescribe re-reading geometry). Three runs on R104 builds
(probe103-attr, throttle ×4):

| run | goal frame: render / cvFlush / rafLoop | kickoff frame: render / cvFlush / rafLoop | longtasks at transitions |
|---|---|---|---|
| R103 baseline | 27.8 / 41 / 73.4 | 17.3 / 40.8 / 60.3 | cluster 85–117 ms/goal |
| attr104 (tag sprites + desc cache) | 29.4 / 32.7 / 68.2 | 17.7 / 25.9 / 45.6 | 136/116/112 + 75/117 |
| attr104b (+ viewport-sig cache key) | 24.8 / 27.5 / 57.7 | 23.2 / 34.8 / 62.0 | 90/100 + 105/84 |
| attr104d (final: + canvas adoption) | 32.8 / **8.7** / 46.5 | 18.7 / **7.9** / 29.6 | 59/111 + 98 |

A dedicated probe proved the descriptor cache hits 4/4 at the goal
rebuild and describe cost is trivial (2.6 ms full / 7.9 ms cached per
4 movers at ×4) — the residual rebuild-frame cvFlush cost was canvas
recreation + first paint, which the adoption fix removed.

**Verdict, stated precisely:** the canvas-side spike is gone — cvFlush
at both transitions is now 7.9–8.7 ms, ordinary-frame level (target
met for the component R103 traced). rafLoop at the transitions fell
37–51%. What remains is the `render()` full-page innerHTML rebuild
itself (18.7–32.8 ms JS) plus the browser's style/layout/paint of the
rebuilt page, which keeps whole-task longtask durations at the two
transitions in the 59–111 ms band at ×4 throttle — the same band as
R103's raw longtasks, even though every JS-attributable component
inside them shrank. Removing the rebuild itself (phase-aware partial
render) was NOT done: gameplay is frozen during the ~2.5 s goal phase,
and render() is shared by all 25 games — rewriting it is a separate
round's risk, not this one's. Named here as the known residual.

## Item 2 — fly own-screen sprite — CLOSED

Root: `pfieldHTML` had no fly branch, so the own surface fell through
to the default orb-in-blob markup whose descriptor finds no
rasterizable sprite → "tags only" mover. Fix: the fly branch now emits
the host-style markup (`.aplane` + `planeArt(color, 57)` span +
`.aname` + `.aboost`). Verified: own page has 5 `.aplane` elements
with 5 plane images (was 0); `after-dua-may-bay-own.png` viewed — real
plane sprites at true positions with name pills.

Same defect class found during verification and fixed in the same
pass: the soccer own surface had no `pfieldHTML` branch either and
showed name pills only. It now emits the host-stage big-head markup
(`bigHeadSVG(color, team)`); `after-da-bong-own.png` re-shot and
viewed — big-head players with team shirts on the pitch line.

## Item 3 — own-screen vertical overflow — CLOSED

Was: `.afield.pfield { width: 100% }` → at 1920×1017 the 16:9 field
rendered 1882×1059, bottom off-screen. Fix (CSS only, host geometry
untouched, phone floors kept): width is now capped by viewport height —
`min(100%, max(340px, calc((100dvh - 230px) * 16 / 9)))`, wide variant
`× 95 / 48`, with a vh fallback line. Measured after: fields
1399×787 (fly/bomber/ech-op/temple) and 1558×787 (soccer wide),
bottom edge at 875 < 1017 — the whole field is visible without
scrolling for all four named games; screenshots viewed for each. (The
page still scrolls for the control panels below the field; the
requirement was the field itself fitting, and it does.)

## Item 4 — temple 'home' + frog state-change moments — CLOSED

Natural play did not produce either moment in 120 s of polling (temple
`home` is positional and bots never stood in a door; one probe bug —
reading `state` on engine frogs, which carry `belly`/`by` instead —
hid frog swallows until corrected). Both moments were then produced
deterministically through the exposed local engine state (the
class-write path under test is identical whether the state is forced
or organic):

- Temple: char teleported into its door → `home=true` → the element's
  class at that moment: `"achar home cvhide pose-r2"`, computed
  visibility `hidden`, canvas entry `_cvReady=true`.
  `temple-home.png` viewed: the water char stands in its door drawn
  exactly once, no ghost twin.
- Frog: bot frog parked adjacent + real B presses → swallow fired.
  Carrier (seat 2): class `"afrog carry cvhide"`, `_cvReady=true`,
  descriptor belly = `rgb(88, 196, 114)` (the passenger's colour — the
  canvas paints the belly tint). Passenger (seat 3): class
  `"afrog cvhide"`, `display:none`. `frog-state.png` viewed: exactly
  3 frogs visible, no double-draw.

The R103 cvhide re-assert fix covers both class-rewrite paths, now
proven at the activation moment, not just structurally.

## Item 5 — Cờ Caro with real stones — CLOSED

Five real button clicks on rendered cells (probe104-verify caro mode):
8 stones on the board (the probe counted 10 `.crmk` including the 2
side-panel legend marks), all centred in their cells, last-move
highlight present. A click on a bot-occupied cell fired the R91 ack
toast live: "Ô này đã có quân rồi." `caro-stones.png` viewed.

## Item 6 — Ếch Ộp frog count — CLOSED (no defect)

Spawn census on a fresh match (engine `L.room.game.frogs`): exactly 4
frogs, seats 2/3/4/5, all free (`belly=null`, `by=null`), at four
distinct spawn points; 4 `.afrog` DOM nodes; `frog-spawn.png` shows 4
frogs with name pills. After the forced swallow (item 4): 3 visible +
1 passenger `display:none` inside the carrier, whose belly shows the
passenger's colour. The R103 3-frog frame was carry mechanics, proven
both at spawn and after a swallow.

## Extreme check — real-key play pass, all 16 real-time games

probe104-play: local mode, weak profile (SwiftShader + ×4), local seat
+ 3 kho bots, ~7 s of real WASD/F/G key events per game, health sample
at the end (canvas-ready coverage + visible-twin check):

16/16 games reached their play phase, **0 page errors in all 16**,
every canvas mover `_cvReady`, **visible DOM twins = 0 in all 16** —
no double-draw, no missing hide introduced by items 1–3. Two games
report "movers 0" from the sampler (can-goc, cheo-thuyen): their
movers live outside the canvas id families the sampler scans
(pre-existing structure — can-goc sampled mid-'boom' phase, cheo
boat is a 'pct' mover); both were verified by screenshot instead —
`play-can-goc.png` (tanks, HP bars, explosion flash, shell fired by
real F presses) and `play-cheo-thuyen.png` (boat rowing, beat ring,
48/400 m progress, real F presses registered as beat hits). All 16
play screenshots are in the r104 folder; the touched games (soccer,
fly, bomb, ech-op, temple) were re-shot and viewed.

## Battery — full green (19/19 suites)

local-test (705 assertions on the passing run — see flake note),
deep-drive (588 checks, 0 failures), discrim-check (the hard gate:
engine equivalence intact — the sim was not touched), hostile (125),
hostrun (39), rtc (39), ack (68), spectator (108), spectator-sweep
(1714 assertions, 27 checkpoints, 25 games, 0 leaks), telemetry (45),
telemetry-verify (56), edge-carry (20), caro (34), chess (21), ctu
(32), hum (23), oaq (27), laser (21), r100-clamp (all passed).

Flake note, recorded not hidden: the first battery run's local-test
stopped on one Tiến Lên phone-mode assertion ("host seat banks its
200 points", got a banked score of 400 — a second hand completed
inside the pump window). This round's diff is confined to the client
paint path (src/page.mjs) and cannot influence DO-side card scoring;
the suite was re-run in full and passed all 705 assertions. This is
the known timing-sensitive Tiến Lên family (deep-drive carries a
documented intermittent TL pump timeout of the same kind).

Syntax: `node --check` passes for src/page.mjs, src/engine1.mjs,
src/engine2.mjs, src/main.mjs, src/roomstore.mjs, worker.mjs, and the
page script as actually served by the rig (553,655 chars extracted
from the served HTML).

## Files changed

- `src/page.mjs`: CV state (frameNo, descCache), measureText cache,
  `cvTagSprite` + sprite path in `cvDrawMover`, `cvDescribeCached` +
  cache store in `cvDescribe`, `cvAttach` cache-first, cvFlush
  frameNo + staggered name re-capture + canvas adoption in prune,
  poseTick family cache, `pfieldHTML` fly + soccer branches,
  `.afield.pfield` CSS height cap. Then `node build.mjs`.
- Probes (boottest, not shipped): probe104-diag.mjs,
  probe104-verify.mjs, probe104-goal.mjs, probe104-force.mjs,
  probe104-play.mjs. Evidence: `~/workspace/nay-party-shots/r104/`
  (diag JSONs, before/after host + own screenshots, state-moment
  screenshots, caro, play pass).

## Bị quên / Chưa kiểm chứng được

- **144 Hz behaviour**: the sandbox caps rAF at 60 Hz. The 144 Hz
  argument rests on the proxy table and on the mechanism (per-frame
  text repaints scale linearly with refresh rate; that cost is now
  paid once per change instead of per frame). Not directly proven.
- **The user's felt verdict on their own machine** remains the final
  acceptance test, as always. Nothing here claims "hết lag".
- **Item 1 residual**: the render() full-page rebuild at goal/kickoff
  transitions remains (18.7–32.8 ms JS at ×4 + browser style/layout);
  whole-transition longtasks stayed in the 59–111 ms band at ×4
  throttle. The canvas component R103 traced (41 ms cvFlush) is
  eliminated; the rebuild component is named, measured, and left for
  a possible phase-aware partial-render round.
- **After-diag table** was measured on the first R104 build
  (`4ceaa1ea43`), not re-run in full on the final build; the final
  build's added fixes only remove rebuild-frame costs, and its
  goal-transition and deviation numbers were measured directly
  (attr104d, probe101) — but a full six-game after-table on
  `ed1d8adccc` was not re-run.
- **Host-run / WebRTC lanes under the new paint path**: verified only
  through the battery's hostrun/rtc suites on the rig (HTTP polling,
  no real WS/RTC — the sandbox drops UDP). Real-network magnitude
  remains unproven, as in every prior round.
- **poseTick** cost did not materially drop (its cost is math, not the
  cached string scan) — left as is, measured, not hidden.
- Phone-surface (APK controller) feel with the new tag sprites: not
  re-verified on a real device; the own-screen web surface at desktop
  size was the verified proxy.
- Not deployed, not committed — per the task gates. Live remains
  `5dd53b5679`.
