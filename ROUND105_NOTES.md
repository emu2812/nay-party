# ROUND 105 — Full-catalogue lag census + Người Que root-cause fix

Trigger: 2026-12-09 17:44 user reported terrible judder in Người Que Đại
Chiến (nguoi-que) on live build `ed1d8adccc` (Round 104); 17:47 they
escalated: **every game lags, unplayable**. Scope was expanded to a
full-catalogue census with nguoi-que as the named priority case.

Local build after this round: **`68679a4860`** (worker.mjs 1,726,667
chars, engine hash a790014016). **Engine/sim untouched** — every edit is
in `src/page.mjs`. **NOT deployed, NOT committed** (parent ships after
its own spot-checks, as in Rounds 102–104).

Harness: local rig `http://127.0.0.1:8791` (restarted after each build —
it loads worker.mjs at start), Puppeteer + SwiftShader, weak profile =
CDP CPU throttle ×4, fast = unthrottled, 1920×1080, headless DPR 1.
Probes: `~/workspace/boottest/probe105.mjs` (nguoi-que deep),
`probe105-census.mjs` (all 25 games, modes rt|tb), `probe105-style.mjs`
(style-invalidation attribution), `probe105-tap.mjs` (TB real-element
taps), `probe105-play.mjs` (full nguoi-que match by real keys),
`probe105-shot.mjs` (visual smoke). Data: `~/workspace/nay-party-shots/r105/`
(`before/` = 50 census files on ed1d8adccc; `census-*.json` = after).

---

## 1. Diagnosis — why "every game" lagged, and why Người Que was worst

### 1a. The global sink (all canvas-mover games)

CDP tracing on build ed1d8adccc showed **style recalc (UpdateLayoutTree)
at 46–112 ms/s in nearly every real-time game** — the #2 cost stage
everywhere, behind only scripting. Rounds 97–104 profiled JS functions
almost exclusively; this stage was never attributed. The style probe
(`probe105-style.mjs`, day-ra, weak, 12 s) found it:

- 422 recalcs, 631 ms total. Top invalidation entries:
  `StyleRecalc "Animation" ×1545` (mascot sprites, the shrinking ring),
  and `ScheduleStyle ×680` / `StyleInvalidator ×446` on nodes like
  `DIV id='ablob-N' class='ablob cvhide pose-*'` — **the canvas-hidden
  DOM twins of canvas movers**.
- Mechanism: every blob mover keeps a DOM twin (`visibility:hidden` via
  `.cvhide`) for the DOM-fallback path. `poseTick()` rewrote the twin's
  pose **class** and facing **inline `scale`** every frame, and the CSS
  `.ablob.pose-*.mascotimg { transition: transform .16s linear }` (plus
  `.aring.dynring { transition: transform .13s linear }`) kept those
  class/style changes perpetually "animating" from the style engine's
  point of view — forcing full style recalcs and invalidations across
  the twin subtree **every frame, for a node nobody can see**. The
  `#app.perf *` blanket rule already killed animations/shadows/filters
  during play, but **not transitions**.
- Diagnostic confirmations: `dua-may-bay` (movers are `.aplane`, outside
  poseTick's class family) had style 20.7 ms/s vs 46–112 for blob games;
  `cheo-thuyen` (single 'pct' mover, no pose classes) had 14.6 ms/s.

### 1b. Người Que's own amplifiers (why it was the worst by far)

nguoi-que IS on the canvas mover layer (kind 'blob', sub 'stick'), and
it did inherit the R102 anchor-dedupe and R104 tag sprites — but three
game-specific paths bypassed the R104 discipline:

1. **Full describe per pose change.** Fighters change pose constantly
   (idle/run/air/atk/atkh/hit). `cvFlush` answered every pose change
   with a full `cvDescribe`, whose stick branch calls `stickSVG()` and
   then **3× `getComputedStyle` + multiple `getBoundingClientRect`** —
   forced synchronous layout inside the flush. Before: 177 describes in
   20 s = **68.8 ms/s**, and `getBoundingClientRect` was the #1 CPU
   function in the whole profile (737 ms self). One describe spiked to
   293.8 ms (a single 350 ms longtask in the deep probe).
2. **DOM-twin SVG regeneration.** `patchPositions` regenerated the
   hidden twin's stick figure via `fg.innerHTML = stickSVG(...)` on
   every pose/facing change — a full SVG subtree rebuild + style/layout
   invalidation for an invisible node, ~9×/s.
3. **Damage-% tag-sprite churn.** The R104 tag sprite key includes the
   dmg text; dmg changes on nearly every hit, so the 3× sprite was
   fully re-rendered 133× in 20 s (27.6 ms/s).

Deep probe BEFORE (weak ×4, 20 s, local seat + 3 khó bots): 720 frames
(≈36 fps), frame-gap p50 33.3 ms / p90 49.9 ms, **24 longtasks, 1860 ms
total, max 350 ms**; cvFlush 170.1 ms/s (max single call 293.8 ms).
Sync deviation medians looked fine (own 0.063 / p90 0.188) — the judder
was **frame-rate collapse + longtasks**, not deviation. Census: nguoi-que
was the worst RT game on both profiles (weak fps 38.3; fast 7.8% of
frames over the 6.9 ms proxy budget vs 0.3–1.8% for everything else).

### 1c. What the sandbox cannot see (honesty)

- **Composite reads 0 in every trace** and canvas backing store measured
  at DPR 1 — headless SwiftShader has no real GPU compositor. The user's
  machine composites at 144 Hz with a real DPR (likely 1.25–1.5 on
  Windows scaling). The 6.9 ms "over-budget" proxy (frame CPU work vs
  the 144 Hz frame interval) is the stand-in metric, not a measurement
  of their composite cost.
- The sandbox rAF caps at 60 Hz; per-frame costs that scale with refresh
  rate (the R104 finding) can only be extrapolated, not observed.
- The census therefore proves *relative* sinks and their removal; it
  does **not** prove the user's machine now feels smooth. Their verdict
  remains the final one, as always.

---

## 2. Census BEFORE (build ed1d8adccc) — ranked

Real-time, weak ×4 (12 s drive, local seat + khó bots). Stages in ms/s.

| game | fps | script | style | layout | paint | cvFlush | over6.9% (weak/fast) | LT n/tot/max |
|---|---|---|---|---|---|---|---|---|
| nguoi-que | 38.3 | 252.6 | 59.8 | — | — | 141.5 | 13.9 / 7.8 | 11/824/132 |
| thu-thanh | 49.3 | 202.1 | 112.5 | — | — | — | — | 9/758/224 |
| giu-vuong-mien | 52.4 | — | 101.9 | 20.9 | 20.1 | — | — | — |
| day-ra | 53.5 | 184.5 | 59.1 | — | — | — | — | 11/720/87 |
| dat-bom | 53.9 | — | 84 | — | — | — | — | — |
| cuop-sao | 54.6 | — | 93 | 18.2 | 16.8 | — | — | — |
| den-lua-nuoc | 55.2 | — | 56.6 | — | — | — | — | — |
| da-bong | 55.8 | — | 99.9 | — | — | — | — | 10/868/272 |
| day-hop | 56.8 | — | 82.7 | 18.3 | — | — | — | — |
| xe-tank | 57.5 | 215.6 | 69.9 | — | — | — | — | — |
| ne-dan | 59.4 | — | 46.2 | — | — | — | — | 2/115/— |
| ech-op | 61.1 | — | 28.1 | 26.3 | — | — | — | — |
| chung-mot-than | 61.2 | — | 77.6 | 27.6 | — | — | — | — |
| dua-may-bay | 61.8 | — | 20.7 | — | — | — | — | — |
| can-goc | 62.0 | — | 33.4 | — | — | — | 0 LT | — |
| cheo-thuyen | 62.1 | 77 | 14.6 | — | — | — | 0 LT | — |

Dominant stage: scripting everywhere; **style recalc #2 in 13 of 16**
(the exceptions are the two diagnostic controls above). Paint small in
sandbox (1–20 ms/s); composite unmeasurable (see 1c).

Turn-based (9 games): quiet-phase idle cost script ~37–54 ms/s weak /
~11–15 ms/s fast; style ~5–6, layout ~6–8, paint ≤18.1 (ca-ngua weak).
No TB game showed an idle-cost problem. **The census's own tap numbers
were invalid for 8 of 9 games** — the selector cascade fell through to
the chrome "Tắt tiếng" button. Corrected taps in §5.

---

## 3. Fixes (all in `src/page.mjs`; engine untouched)

**G1 — kill transitions/animations inside canvas-hidden twins.**
New CSS: `.cvhide,.cvhide * { transition: none!important; animation: none!important; }`
A hidden twin is never seen; its transitions must not run.

**G2 — poseTick stops writing the DOM while canvas owns the mover.**
While `e.cv && e._cvReady`, poseTick updates only bookkeeping
(`e._pose`/`e._face`, which the canvas path reads); DOM class/scale
writes are skipped. On DOM fallback the writes resume via
`_poseDom`/`_faceDom` tracking, and the contains-check still repairs
wholesale className rewrites (the R103 lesson is preserved).

**G3 — the shrinking ring stops transitioning during play.**
New CSS: `#app.perf .aring.dynring { transition: none!important; }` —
its transform is rewritten every apply; during play it now follows
writes exactly (day-ra, ne-dan).

**NQ-1 — stick pose swap without describe.** New `cvStickSwap(e)`:
on a stick pose change, rasterize `stickSVG(colour, pose, face)`
directly through the new string-keyed `cvRasterStr` (cvRaster refactored
to delegate; cache keyed by markup string), scale display w/h by the
intrinsic-size ratio (constant across poses/contexts), keep the previous
raster as stand-in until the new one is ready (`cvRefreshReady`).
`cvDescribe`'s stick branch now records `d.iw/d.ih` (intrinsic SVG size)
and `d.stickColor`; both are carried through the descriptor cache, which
also refuses reuse if the fighter colour changed for the seat. The
per-pose full describe — with its forced-layout reads — is gone.

**NQ-2 — no twin SVG regeneration while canvas-ready.**
`patchPositions`' nguoi-que branch skips `fg.innerHTML` regeneration
while the mover is canvas-ready (only `dataset.pose` bookkeeping
updates). DOM fallback regenerates exactly as before.

**NQ-3 — dmg% leaves the tag sprite.** For sub 'stick', the tag-sprite
key no longer includes the dmg line (no more per-hit sprite rebuilds);
`cvDrawMover` paints the dmg text live at the same slot (bottom edge)
when a tag sprite exists. nguoi-que is the only blob game with a
`dmg-<seat>` element, so the `sub==='stick'` gate is precise.

---

## 4. AFTER — nguoi-que deep probe (weak ×4, 20 s, same probe)

| metric | before | after |
|---|---|---|
| frames in 20 s | 720 (≈36 fps) | **886** |
| frame-gap p50 / p90 | 33.3 / 49.9 ms | **16.7 / 33.4 ms** |
| longtasks n / total / max | 24 / 1860 / 350 ms | **10 / 631 / 87 ms** |
| cvFlush | 170.1 ms/s, max 293.8 ms | **99.7 ms/s, max 34.6 ms** |
| stick cvDescribe calls | 177 (68.8 ms/s) | **0** |
| tag-sprite builds | 133 | **0** |
| patchPositions | 29.7 ms/s | 13.7 ms/s |
| DOM mutations | 133/s | 22/s |
| deviation own med / p90 | 0.063 / 0.188 | 0.062 / 0.197 (no regression) |
| frozen % (worst mover) | 2.4% | 0.9% |

Fast profile deep probe: 1242 frames, gap p50 = p90 = 16.7 ms.
Census: weak fps 38.3 → **52.8**, style 59.8 → **6.3 ms/s**, over-budget
13.9% → **1.4%**; fast over-budget 7.8% → **2.2%**, style 16.8 → 3.3.

nguoi-que is now in day-ra's smoothness class on every sandbox metric
(day-ra after: weak style 2.9, over-budget ~0.1–1%; nguoi-que retains a
higher script floor — cvFlush 99.7 ms/s — because a fighting game
redraws four articulated figures per frame; see residuals).

## 5. AFTER — census deltas (weak style ms/s, before → after)

| game | style | mutations/s | note |
|---|---|---|---|
| day-ra | 59.1 → **2.9** | 109 → 3 | G1+G2+G3 |
| den-lua-nuoc | 56.6 → **2.2** | 157 → 38 | G1+G2 |
| nguoi-que | 59.8 → **6.3** | 133 → 22 | G1+G2+NQ-1..3 |
| ne-dan | 46.2 → **5.5** | — | G1+G2+G3 |
| da-bong | 99.9 → 34.3 | 272 → 57 | partial (DOM-mover floor) |
| cuop-sao | 93 → 34.2 | — | layout 24.3 / paint 21.2 remain |
| dat-bom | 84 → 55.5 | 112 → 27 | partial |
| day-hop | 82.7 → 48.5 | — | layout 22.4 remains |
| giu-vuong-mien | 101.9 → 68 | 552 → 298 | residual, §7 |
| thu-thanh | 112.5 → 75.1 | — | residual, proven cause, §7 |
| chung-mot-than | 77.6 → 77.3 | — | layout 32; unchanged |
| xe-tank | 69.9 → 70.6 | — | unchanged; script 214.7 is its floor |
| ech-op | 28.1 → 27.3 | — | layout 28.4 |
| can-goc | 33.4 → 32.5 | — | turn-based artillery; was already 0 LT |

Fast profile after: style ≈ 0–3 ms/s for day-ra, den-lua-nuoc,
nguoi-que, ne-dan; 7–25 ms/s for the DOM-mover-floor games.

Longtask totals are **noisy run-to-run** in this harness (documented
since R101): several games rose in the after run (day-hop weak
221 → 953 ms) and a same-day re-run of day-hop weak gave fps 61.1,
LT 3/178/76 — the first after-sample was an outlier (box-jam state +
GC), not a regression. LT deltas are therefore NOT presented as
per-game verdicts; fps/style/mutation deltas are the stable signals.

Deviation/frozen spot deltas (single runs, flagged not settled):
ne-dan weak frozenMax 1 → 8.3%; ech-op weak devP90 0.138 → 0.173;
dat-bom weak devP90 0.163 → 0.234; da-bong fast devP90 0.151 → 0.243.
Improvements: day-ra fast devP90 0.225 → 0.103; nguoi-que weak frozen
2.4 → 0.9%. These need a repeat-run round to settle (§8).

**Turn-based taps (corrected probe, real rendered elements, weak ×4):**
click→first-mutation / click→next-painted-frame — do-vui `.opt` 98/~0 ms
(census run measured 19 ms; noisy), ca-ngua `.ngcell` 50/20, co-vua
`chSq` 67/18, co-caro `crSq` 2/175, o-an-quan `oaqSq` 1/~0, tien-len
`lkTlCard` 84/14, co-hum `hmSq` (SVG) 102/119, chieu-tuong `ctSq` (SVG)
91/93. At ×4 throttle these are ≈¼ unthrottled — sub-frame to ~2 frames.
No TB game showed a tap stall. ma-soi: no actionable element exists on
the host page during 'discuss' (the local seat's surface there is chat
only); its vote/night tap latency is unmeasured (§8).

## 6. Verification

- **Battery, all green:** local-test 706 assertions; discrim PASS
  (incl. STICKMAN air time = **1875 ms** exactly, apex 4.19 vs 4.20);
  hostile 125/125; deep-drive 588/0; hostrun 39; rtc 39; ack 68;
  spectator 108; spectator-sweep 1714 (25 games, 0 leaks);
  telemetry 45 + verify 56; edge-carry 20; per-game: caro 34, chess 21,
  ctu 32, hum 23, oaq 27, laser 21. `node --check` on engine1/engine2/
  roomstore/main/page + built worker.mjs + the served page's extracted
  script block (557,699 chars) — all pass.
- **Real-key play pass:** full nguoi-que match by real keys — 99 s,
  rounds 1–3 all played, reached results, **0 page errors**. Census RT
  runs drove all 16 RT games by real keys on both profiles (errs 0);
  tap probe clicked real elements in 8/9 TB games (errs 0).
- **Visual parity (viewed):** nguoi-que before/after fight screenshots —
  same arena, stick fighters in correct colours, name pills, hearts,
  dmg% labels (after paints 33%/26% live), weapon glyphs, platforms,
  scoreboard. After-shots for day-ra (ring rendering, single-drawn
  blobs), giu-vuong-mien (crown + single-drawn blobs — the R103
  double-draw class is not back), thu-thanh (guns, build pads, crystal)
  — all correct, in-game meter 60 fps.

## 7. Residual sinks — named, not fixed this round

1. **thu-thanh style 75.1 ms/s weak (proven):** its movers (`.aslime`,
   `.abarrel`, `.ashell`) are **DOM movers, not canvas** — per-frame
   inline-style writes ("Inline CSS style declaration was mutated"
   ×1781 in the style probe) plus `:has()` recalcs on `#app`/`.stage`
   ×86. Same defect *family* as G1/G2 but a different code path
   (DOM-mover writePos), so per the round's scope rule it is named,
   not fixed. Fix direction: canvas-adopt these movers or throttle
   their non-transform writes.
2. **giu-vuong-mien style 68 + layout 24.5 + paint 21 (weak):**
   census fns localTick 64.4, cvFlush 54.8, cvDrawMover 37.9,
   patchPositions 20.3 ms/s; the crown is a DOM mover written per
   frame. Style-probe attribution returned all-zero traces twice
   (harness artifact), so the split between crown writes and blob
   subtree recalcs is **not proven**.
3. **xe-tank style 70.6 unchanged, script 214.7 (weak):** localTick
   85.5, cvDrawMover 52.6, writePos 24.5 ms/s; render max 101.4 ms.
   Its style probe also returned zeros (artifact) — attribution open.
   Scripting, not style, is its dominant stage.
4. **DOM-mover floor (da-bong, dat-bom, day-hop, cuop-sao,
   chung-mot-than, ech-op):** style 27–77 and/or layout 22–32 ms/s
   weak remains, from per-frame `writePos`/`moveEl` inline-transform
   writes on DOM movers and their subtree recalcs. On the fast profile
   this floor is 7–25 ms/s (≤2.5% of a 60 fps frame budget).
5. **nguoi-que script floor:** cvFlush 99.7 ms/s weak (≈25 ms/s
   unthrottled ≈ 42% of one core at 60 fps on a weak machine) — the
   cost of redrawing four articulated SVG-raster figures per frame.
   Further cuts would need pose-raster caching across frames (poses
   already cached; the draw itself is the floor).

## 8. Bị quên / Chưa kiểm chứng được

- **144 Hz behaviour: unprovable here.** Sandbox rAF caps at 60 Hz,
  DPR 1, no GPU compositor (composite = 0 in every trace). The fixes
  remove per-frame work that *scales* with refresh rate, but the
  user's felt verdict on their 144 Hz machine is the only real test.
  **"Hết lag" is not claimed.**
- **Host-run / real-network play:** census and probes are local-mode on
  the rig (HTTP polling, no WebSocket upgrade, no DO alarms). Host-run
  magnitudes for the fixed paths are covered by the hostrun battery
  suite only, not re-measured per game.
- **ma-soi tap latency unmeasured** (no actionable host-page element
  during discuss within 60 s; chat excluded by design). Its idle cost
  is measured and small (script ~12–15 ms/s fast).
- **Style-probe zero-return artifact:** the attribution probe returned
  all-zero traces for nguoi-que, giu-vuong-mien and xe-tank runs —
  a tracing-capture failure, not evidence of zero cost. Residuals #2/#3
  above are attributed by census function timings only.
- **Single-run deviation/frozen deltas** flagged in §5 (ne-dan frozen,
  ech-op/dat-bom/da-bong devP90) are one sample each, inside this
  harness's known run variance; not settled as regressions or cleared.
- **day-hop weak after-sample:** first after run (fps 50.7, LT
  14/953/174) was superseded by a re-run (fps 61.1, LT 3/178/76);
  both are recorded in the data dir history — the census file holds
  the second sample.
- **Census `metricsDelta` is empty** (Performance.getMetrics needs
  Performance.enable first) — tracing buckets were used instead; no
  metric depended on it.
- **Phone/APK surfaces:** not re-checked this round (the changed paths
  are shared page code; the private/phone surfaces ride the same
  poseTick/cvFlush code, but no phone-profile run was made).
- **Not deployed, not committed** — by instruction. Live is still
  `ed1d8adccc` until the parent ships `68679a4860`.
