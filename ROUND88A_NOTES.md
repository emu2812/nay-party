# Round 88A — Canvas mover layer + adaptive quality governor + input edge-carry

Status: implemented in `src/page.mjs` + `src/engine2.mjs`, built (`node build.mjs`,
worker 1,515,600 chars), verified on the local rig. **NOT deployed, NOT committed**
(per task instructions — the parent agent reviews first).
Live build at round start: `c1f36eb896` (Round 87). Rig build at round end: `5bca846262`.

Techniques follow the Bloop Party client forensics
(`~/workspace/bloop-forensics/BLOOP_FORENSICS.md`): one canvas 2D for the whole
arena, an adaptive quality governor with Bloop's exact constants, a single
phase-ordered frame pipeline, and Bloop's input-draining rule (surplus edge
presses carry — never dropped, never doubled).

---

## 1. Canvas mover layer

### Design

- One `<canvas class="cvlay">` per field parent (host `#afield`, each `.pfield`),
  appended as the parent's last child, `position:absolute`, `pointer-events:none`,
  `z-index:3`. CSS size is pinned to the field rect plus a bleed (36 px sides,
  76 px top, 36 px bottom) so name pills of movers on the edge rows paint over
  the stage border, where the DOM tags floated. Backing store = CSS size ×
  min(devicePixelRatio, 2) × governor scale.
- A mover joins the canvas when its raf entry is born (`cvAttach` inside
  `moveEl`). Coverage is decided by element id: `ablob-*` (kind `blob`),
  `aplane-*` (`plane`), `achar-*` (`char`), `sharedblob` (`shared`),
  `afrog-*` (`frog`). Anything else (projectiles `ashell`/`aball`, props,
  boards) keeps the DOM path — they are few and cheap.
- `cvDescribe` snapshots everything the draw needs from the live twin node:
  sprite source (an `<img>`, or an inline SVG rasterised once at 3× via a Blob
  URL and cached by its markup string), box size measured from
  `getBoundingClientRect()` (so the pfield / deskplay / onstage CSS size
  variants carry over unchanged), name pill typography from computed style,
  and per-kind extras (see coverage table). When a mover is canvas-ready its
  twin gets `.cvhide` (`visibility:hidden`) and `writePos` stops writing DOM
  transforms for it — the DOM element is fully replaced as the visual, never
  duplicated. The twin stays in the DOM (invisible) as the data source for
  live text (hearts, damage %) and pose classes.
- Readiness is conservative: a mover only hides its twin once its current
  sprite is actually paintable; pose/belly sprite swaps keep the previous
  raster on screen until the new one loads, so swaps never blink.
- **Fallback**: if a 2D context cannot be created (`cvOK()` false, or any
  per-mover describe throws), that mover — or the whole layer — stays on the
  old DOM path automatically. Nothing about the DOM path was removed.
- Drawing (`cvFlush`, called at the end of `rafLoop`): movers are grouped by
  parent, sorted by (kind z, attach order) — plane 5, char/frog 3, blob/shared
  2 — and drawn with the same anchor maths (`famPct`) the DOM movers use, so
  positions are identical by construction. Poses (run/air/fall/dash squash,
  facing flip, pop-in grow, air ground shadow) are reproduced from the twin's
  pose state each frame; pose parameters are lerped with a ~70 ms tau in
  place of the DOM CSS transitions.
- Tags: name pill, hearts row and damage pill are drawn **above the head**
  (Round 78 placement), with the twin's live text and computed typography.
  The name pill is re-captured until its text lands (the twin's `.aname` can
  be empty at first describe — found live: some movers' pills silently never
  appeared until this re-capture was added).

### Per-game coverage

All 15 real-time games' character movers are on canvas:
day-ra, cuop-sao, ne-dan, giu-vuong-mien, xe-tank, dat-bom, nguoi-que,
da-bong, dua-may-bay, thu-thanh, chung-mot-than, day-hop, cheo-thuyen,
den-lua-nuoc, ech-op. Blob sub-kinds handled individually: plain mascot
(img), stick figure (SVG, re-described on `dataset.pose` change), tank
(body img rotated, barrel read from the twin's `.tankrot` transform),
defend (mascot + barrel), soccer (shirt colour block + head img).
Temple chars and the shared blob draw their SVG raster; the frog draws its
img plus the belly colour badge (re-described on `dataset.st` change); the
plane draws its img rotated by heading plus the boost bar.
Turn-based/board games (co-vua, ca-ngua, tien-len, ma-soi, do-vui, can-goc,
co-caro, o-an-quan, co-hum, chieu-tuong) use no raf movers — unchanged, all DOM.

### Visual differences vs the DOM version (complete list)

1. **Top-row name pill**: for a mover standing in the very top row, the name
   pill is painted in the canvas bleed but its top part passes under the
   stage's top frame (bottom half + hearts stay visible). DOM painted it
   fully over the frame. Bounded to the top row only; verified in the
   dat-bom after-screenshot.
2. **Layering**: canvas movers paint as one layer (z-3) instead of
   interleaving with props by DOM order: movers now paint above z-2 props
   (bombs, blasts, crates) and planes paint below the z-4/z-5 effect layers
   (sparks, blast flashes) instead of above some of them. No mover-vs-mover
   order changed (attach order preserved).
3. **Hitflash / home-glow filters are not reproduced** (`.ahit` brightness,
   temple `.achar.home` brightness(1.5)): the `#app.perf` blanket already
   strips all filters during play in the DOM version, so what players
   actually see in play is unchanged.
4. **Pose easing**: squash/stretch and flips lerp over ~70 ms instead of the
   CSS .09 s/.16 s transitions — visually near-equivalent.
5. **Tag text** is canvas `fillText`: emoji hearts render with the system
   emoji font, same as DOM text in practice; pill geometry comes from the
   twin's computed style, so sizes match.
6. Mover-vs-mover occlusion is identical in kind to DOM: a later-attached
   mover's body/shadow paints over an earlier mover's pill when they stack
   exactly (verified on canvas-only isolation shots — the pill is painted,
   then covered, exactly as the DOM sibling order covered it).

## 2. Adaptive resolution governor

Bloop's constants verbatim (their module 571): refresh = running minimum
rAF gap > 2 ms (reset per window, default 16.7 ms); a frame is SLOW when
gap > 25 ms **and** gap > 1.6 × refresh; gaps ≥ 250 ms are ignored (tab
switch); window = 60 frames; ≥ 45 slow frames **and** average canvas draw
≥ 8 ms → scale × 0.75, floor 0.5. The canvas backing store scales; the CSS
size never changes. DPR is capped at 2 (also Bloop).
**One addition of ours** (Bloop only steps down): a fully fast window
(≤ 6 slow frames and average draw < 4 ms) steps the scale back up one notch
(÷ 0.75, cap 1.0), so a transient hitch doesn't cost resolution forever.
Rig check: after 20 s of CPU-throttled (4×) Đặt Bom with 6 movers, the
governor correctly stayed at scale 1.0 and all 6 movers were canvas-drawn —
draw cost never approached the 8 ms threshold at this arena size.

## 3. Frame pipeline phase order

`rafLoop` now documents and follows Bloop's order: **INPUT** (event handlers
write LK/padState levels outside the frame; nothing is polled inside) →
**TICK** (`localTick` advances the local/host-run sim) → **DRAW** (mover
anchor evaluation, then `cvFlush`) → **OVERLAY**. Deliberately NOT moved:
the overlay work stays in the existing 150 ms `tick()` — it is read-only UI
text (meter, panels) and keeping it out of the frame keeps the frame budget
for sim+draw only; merging it into rAF would add DOM writes to every frame.
Server-driven (non-local) rooms have no local sim step; their DRAW phase is
unchanged apart from the canvas flush at its end.

## 4. Input edge-carry (engine2.mjs)

### Audit findings

1. **pressBuf collapsed double presses** (the deviation the task named):
   Round 61's buffer was one TTL stamp per bit (`pb[bit] = 4`); a second
   press inside the window overwrote the first — two presses, one action.
   Bloop's rule: surplus edges queue and carry.
2. **A real pre-existing bug — phantom held level**: the pad handler stored
   the SAME object in `g.pad[seat]` and `g.padPhys[seat]`. `padEdgeApply`
   raises latched bits by mutating the stored pad, so the mutation also
   rewrote the "physical" state, and `padEdgeConsume` then "restored" the
   bit to the latched value: a tapped-and-released bit stayed stuck as a
   held level in `g.pad` until that seat's next pad message (auto-rejump in
   dodge, stuck fire in level-read gun games). Reproduced in isolation:
   one tap → a second jump exactly 15 ticks later with an empty press
   queue. This is in scope for this round (the local keyboard path feeds
   the same handler) and is a plausible contributor to the long-standing
   "keys feel unresponsive / transmission feels broken" reports.

### Fixes

- `g.padPhys[seat]` is now a field-by-field COPY of the pad (one line +
  comment). The latch now raises for exactly one tick and restores to the
  true physical state.
- `pressBuf[seat][bit]` is now a **FIFO queue of presses**, each with its
  own TTL of **20 ticks (1.25 s)**. `bufPush` on every rising edge (cap 8
  pending per bit, oldest dropped past the cap — a sanity bound);
  `bufHit` = queue non-empty; `bufTake` consumes the OLDEST press.
  TTL sizing: ne-dan's jump gate (air 10 + cooldown 15, counted
  concurrently) reopens 15 ticks after a jump starts, so a same-button
  double press always carries; temple air (~28 ticks) carries when the
  second tap lands in the last ~20 ticks before landing; day-ra's 48-tick
  dash cooldown carries only across its tail — stated honestly rather than
  inflating the TTL (a longer TTL would fire stale presses noticeably
  late). Alias bits feeding ONE verb (temple/soccer/frog jump = u|a|y)
  still share the verb's slot: when the verb fires, one press is taken
  from each alias bit, as in Round 61 — the carry guarantee is per verb
  slot. Bomb-place and cannon fire remain deliberately unbuffered
  (Round 61 decision). No cooldown, physics constant, or discrimination
  number changed.
- New test `tests/edge-carry-check.mjs` (**20/20**): held-state resends
  don't double-queue; one press = exactly one jump and consumes its entry;
  **two press-release cycles with no advance between them queue two
  entries and produce exactly two jumps**; a mid-air press carries to
  landing; no third jump is ever manufactured.

## 5. Measurements (rig, weak profile, independent rAF logger)

Conditions: local rig, SwiftShader + CDP CPU throttle 4×, 1920×1080, local
keyboard seat driven by real key events, ~30 s per run, frame times logged
by an independent in-page rAF logger (not the page's meter).
Seat counts: the task said 12 seats — impossible for these games
(dat-bom caps at 6 players, day-ra at 8); each game ran at its **maximum
legal lobby** (dat-bom 6, day-ra 8: 1 local + bots).

| game | run | n | p50 | p90 | p99 | >50 ms | >100 ms | max |
|---|---|---|---|---|---|---|---|---|
| dat-bom | before | 1803 | 16.7 | 16.7 | 16.8 | 0 | 0 | 50.0 |
| dat-bom | after #1 | 1769 | 16.7 | 16.7 | 33.4 | 4 | 0 | 100.0 |
| dat-bom | after #2 | 1742 | 16.7 | 16.7 | 33.4 | 6 | 1 | 133.3 |
| day-ra | before | 1802 | 16.7 | 16.7 | 16.8 | 1 | 0 | 50.1 |
| day-ra | after #1 | 1710 | 16.7 | 16.8 | 33.4 | 6 | 0 | 83.3 |
| day-ra | after #2 | 1701 | 16.7 | 16.8 | 33.4 | 4 | 1 | 116.7 |

Honest read: **p50/p90 are identical** before and after. The tail is
slightly worse in the after runs (p99 33.4 vs 16.8; a handful of >50 ms
frames; ~4% fewer frames overall). The rig baseline was already near-clean
at p50/p90, so there was little headroom to show a win; the tail delta is
consistent across 2 runs × 2 games, so it is reported as measured, not
waved away as noise — on this shared-CPU sandbox the canvas's full-field
clear+composite each frame appears to cost about as much as the DOM
compositing it replaces at these mover counts. The structural benefit
(one canvas instead of dozens of per-frame DOM transform writes, plus the
governor for genuinely weak GPUs) stands, but **no frame-time improvement
is claimed from these numbers**, and the user's own machine remains the
verdict that matters. The round's concrete, test-proven wins are on the
input path (edge-carry + the phantom-level fix).

Screenshots (viewed): `~/workspace/nay-party-shots/r88a/shot-{before,after}-{day-ra,dat-bom,nguoi-que,den-lua-nuoc}.png`
— canvas sprites, name pills, hearts and damage tags match the DOM
reference; the two anomalies found during verification (late-landing name
text, top-row pill clipping) were fixed (re-capture; canvas bleed) and
re-shot. Note: the first "after" shots run overwrote the before files due
to a probe argv mistake; the before PNGs from the measurement runs
(`measure-before-*.png`, same build/conditions) remain as DOM references,
and all four before screenshots were viewed before being overwritten.

## 6. Battery (all green, final build)

- local-test: **ALL PASSED — 699 assertions** (no soccer flake this run)
- deep-drive: **588 passed, 0 failures**
- discrim-check: **PASS** (all physics/discrimination numbers unchanged)
- hostile-check: **125 passed, 0 failed**
- laser-check: **21/21** · chess-check: **21/21**
- caro-check: **34/0** · oaq-check: **27/0** · hum-check: **23/0** · ctu-check: **32/0**
- hostrun-check: **ALL PASSED — 39 assertions**
- edge-carry-check (new): **20 passed, 0 failed**
- probe-r47: **ALL PASS** · probe-r47b: **PASS**
- Extracted embedded page script `node --check`: **OK**; `node --check worker.mjs`: OK

## 7. Not done / not touched

- Transport untouched (WebRTC is Round 88B). Engine physics and all
  protected discrimination numbers untouched (discrim green).
- Not deployed, not committed. Files changed: `src/page.mjs` (canvas layer,
  governor, phase-order comments, name re-capture, canvas bleed),
  `src/engine2.mjs` (pressBuf FIFO queue + padPhys copy fix),
  `tests/edge-carry-check.mjs` (new). `worker.mjs` rebuilt by `node build.mjs`.
- Real-device feel (the user's own computer) is unverified — as always,
  that verdict belongs to the user.
