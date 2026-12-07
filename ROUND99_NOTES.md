# ROUND 99 — Round 98 regression diagnosis + technique audit + fix

Trigger: Round 98 (60 Hz dt physics, commit `35977d4`, build
`d440700ee0`) shipped; the user reports it is **much laggier** on
their real machine ("Lag hơn rất nhiều"). The parent rolled the
live worker back to the Round 97 build (`cd56220a21`) before this
round began. This round: (1) diagnose with measurements, (2) audit
every Bloop technique against the live build
(→ `TECHNIQUE_AUDIT.md`), (3) propose the fix — and implement the
one remedy the diagnosis proved (below). **Nothing deployed,
nothing committed.** The tree now contains Round 98 + the P0 fix;
rig build of the fixed tree: `7fe6c49a29`.

---

## PART 1 — DIAGNOSIS

### Method

A/B in the local rig, real bot matches on the host page, both
builds from identical harnesses:

- R98 rig: port 8791 (package tree at `35977d4`).
- R97 rig: port 8792 (git worktree of `439a947`).
- `~/workspace/boottest/probe99.mjs` — local play: 1 local keyboard
  seat driven with real key holds + hard bots (day-ra ×5, fly ×3,
  soccer ×5), 15 s of live play per run. Wraps and times
  `advance / buildView / localApply / patchPositions / render /
  rafLoop / localTick`, records longtasks, rAF gap histograms,
  heap samples, game/view JSON sizes.
- `~/workspace/boottest/probe99hr.mjs` — host-run: host page +
  one real remote player page + 2 bots, host page instrumented
  (adds `hrPump`).
- CPU profiles: unthrottled (t0), CDP throttle ×4 (t4 — the
  "weak profile" Round 98 was validated on), ×10 (t10).
- `probe99fix.mjs` — same probe + sync-deviation sampler + an
  optional runtime intervention (used for the causality test).

### Headline numbers (local play, day-ra, throttle ×4)

Per-second main-thread cost, ms/s (sub-calls are inside
`localApply`, don't sum them):

| | R97 | R98 | × |
|---|---|---|---|
| applies (`localApply` calls/s) | 17.2 | 59.5 | 3.5 |
| `localApply` total (buildView+render+patch) | 22.5 | 60.5 | 2.7 |
| — of which `patchPositions` | 10.4 | 30.8 | 3.0 |
| — of which `render` | 7.2 | 20.2 | 2.8 |
| — of which `buildView` | 4.3 | 8.4 | 2.0 |
| `advance` (the steppers) | 6.8 | 17.5 | 2.6 |
| `localTick` total | 30.0 | 78.6 | 2.6 |
| `rafLoop` total | 205.5 | 243.7 | 1.2 |
| longtasks in 15 s | 0 | 3 (max 60 ms) | — |

Other games/profiles, same direction:

- **fly, t4**: localTick 28.7 → 61.3 ms/s; applies 17.2 → 59.2/s.
- **soccer, t4**: longtasks **0 → 4** (392 ms total, max 129 ms);
  applies 17.2 → 46.9/s; game JSON 3121 → 3413 bytes (+9.4%).
- **day-ra, unthrottled**: apply pipeline 5.0 → 14.6 ms/s;
  rafLoop 43.0 → 58.4 ms/s. On a fast CPU R98 is *fine* — the
  regression needs a CPU-bound regime to bite.
- **day-ra, t10**: both builds degrade (~30 fps), R98 worse:
  longtasks 15 (1290 ms) → **21 (1429 ms)**; rafLoop 356 →
  417 ms/s; single `advance()` max **11.4 → 22.1 ms**.
- **host-run, day-ra, t4**: localTick 88.6 → 115.2 ms/s;
  `advance` 4.5 → 11.7 ms/s with max single call **2.4 →
  18.1 ms**; buildView 28.1 → 70 calls/s (the delta is exactly
  the localApply rate); `hrPump` ≈ **67–69 ms/s in BOTH builds**
  (its gated work — full `JSON.stringify(game)` signature + a
  buildView and a stringify per remote seat every 75 ms — is a
  fixed tax Round 98 didn't create and didn't raise).

### The mechanism (why R98 got slower while its sim got better)

`localTick()` — the per-frame driver on the host page — calls
`localApply()` **whenever `advance()` stepped**. `localApply()` is
the full view pipeline: `buildView` (a fresh view object graph:
players, standings, the game view, one private view per seat) +
`render()` (signature + DOM work) + `patchPositions()` (per-mover
DOM/canvas sync).

- At 16 Hz, stepped frames were ~1 in 4: the pipeline ran ~17×/s,
  and the render interpolation bridged the gaps. That split —
  **cheap view sync at sim rate, smooth motion at display rate** —
  is the Round 88A/97 architecture.
- At 60 Hz, stepped frames are *every* frame: the pipeline runs
  ~60×/s. Nothing visual needed that: positions are interpolated
  from anchors by `rafLoop` anyway. Round 98 **coupled the view
  rate to the sim rate**, and the view pipeline — not the physics
  — is the expensive part (60.5 vs 17.5 ms/s at t4).
- Two amplifiers ride on top:
  1. **Pad-publish paths**: `sendPad`/`sendLocalPad` call
     `localApply()` on *every key event* during play (Round 97's
     instant-nudge publish). A real keyboard's auto-repeat (~30/s
     during a hold) therefore re-drives the full pipeline between
     tick applies. (The sandbox's synthetic keys don't
     auto-repeat, so the rig *understates* this — see below.)
  2. **Catch-up bunching**: after any busy frame (an apply, an
     `hrPump` gated call ≈5 ms, a GC pause), the next `advance()`
     must step all elapsed substeps at once — measured single-call
     spikes of 18–22 ms in R98 vs 2–11 ms in R97 — and the apply
     for those steps lands in the same frame. Not a true spiral
     (steppers resync-drop backlog past 500 ms, trading slowdown
     for stability), but a hitch amplifier.

### Causality proof (intervention, before touching the code)

On the **unmodified R98 build**, a runtime wrapper capped
`localApply` at one per 50 ms during play (probe99fix,
`NP_FIX_MS=50`; 706 of ~967 applies dropped in day-ra t4):

| day-ra t4 | R98 | R98 + cap | R97 (ref) |
|---|---|---|---|
| localTick ms/s | 78.6 | **36.2** | 30.0 |
| rafLoop ms/s | 243.7 | **174.7** | 205.5 |
| longtasks | 3 | 1 | 0 |
| bot sync deviation, median | 0.043–0.045 | 0.048–0.052 | 0.091–0.112 |
| own-seat deviation, median | 0.032 | 0.029 | 0.071 |

The thread load returns to R97 levels while the 60 Hz sync
deviation win is **kept** (deviation comes from the sim rate and
the anchor stream, not from how often the view is rebuilt). At
t10 the cap likewise cut longtask total 1429 → 1173 ms. Cause
proven; remedy validated in place before implementation.

### Suspect verdicts (from the task brief)

- **(a) 3.75× physics steps past the frame budget** — REAL but
  SECONDARY. `advance` is 2.6× its old cost yet only 17.5 ms/s
  at t4 (day-ra). Bloop pays the same 60 Hz sim cost; what Bloop
  doesn't do is rebuild the world view on every step.
- **(b) Catch-up cap / spiral of death** — PARTIALLY CONFIRMED as
  bunching (above), not a spiral: the 500 ms resync-drop bounds
  it. It amplifies hitches; it doesn't create them.
- **(c) 4dp state growth inflating serialization** — MINOR.
  Game JSON +0.5% (day-ra) to +9.4% (soccer); stringify cost
  unchanged within noise. Not a cause.
- **(d) Interpolation bookkeeping at the new rate** — NOT A
  CAUSE. `rafLoop` is byte-identical between builds (the R98
  page diff is 2 lines); its delta is fully explained by the
  `localTick` it contains. (Its *base* cost — 124–206 ms/s at
  t4 — is the largest single consumer in BOTH builds under
  SwiftShader; that's the canvas layer on software raster, a
  separate, pre-existing item.)
- **(e) The actual primary cause** — the view-apply coupling
  described above, plus its auto-repeat amplifier. Neither was
  on the suspect list; both are direct consequences of reading
  Round 98's diff against `localTick`'s apply condition.

### What the sandbox weak profile FAILED to model about the user's machine

Round 98 was validated at "SwiftShader + 4× throttle, 60 Hz" —
and passed. The user's machine differs in ways that all point
the same direction:

1. **Frame budget, not throughput.** The sandbox runs rAF at
   60 Hz: budget 16.7 ms/frame. The user's display is 144 Hz:
   budget **6.9 ms/frame**, and every rAF-driven cost is invoked
   2.4× more often per second. Measured unthrottled per-call
   costs (sandbox CPU): an R98 frame carrying an apply runs
   ~1 ms of JS before paint; on a CPU 2–3× slower that's a
   3–5 ms frame — inside a 16.7 ms budget, *at the edge of* a
   6.9 ms one, where a single `hrPump` gated call (~5 ms at t4)
   or GC pause blows the frame. R97 blows it 3.75× less often
   because applies are rare. Averages looked fine in the sandbox;
   per-frame budget compliance at 144 Hz is what the user feels,
   and headless Chromium here **cannot run rAF above 60 Hz at
   all** (established in Round 97) — the failure regime is
   structurally invisible to the rig.
2. **CPU class.** The sandbox host is a server CPU; ×4 CDP
   throttle still leaves throughput ≈ a decent desktop. The t10
   runs show the shape of a weaker CPU: both builds degrade,
   R98 first and harder.
3. **Real keyboards auto-repeat** (~30 events/s on a hold);
   synthetic probe keys don't. Amplifier (1) above is
   user-machine-only.
4. **GPU path.** SwiftShader software raster ≠ the user's GPU/
   driver for the canvas layer; unmodelled in either direction.
5. **Network.** The host-run probe used localhost + the HTTP
   lane (the rig has no WebSocket upgrade); a real remote player
   adds the RTC/relay behaviour on top of the same host-page
   costs.

**What would settle it on the user's machine**: the fixed build
(Part 3, P0) A/B'd in the user's own session — same games, same
seats — against the rolled-back R97 build, reading the in-page
netmeter plus a longtask tally. The parent owns that live test;
the design is in Part 3.

### Ranked causes

1. **View-apply rate coupled to sim rate** (proven, primary) —
   ~3.5× the buildView/render/patch pipeline per second.
2. **Pad-publish on every key event** (auto-repeat amplifier) —
   same pipeline, user-machine-only multiplier.
3. **Stepper CPU ×3.75** (real, secondary) — the honest price of
   60 Hz; affordable once (1) is removed.
4. **Catch-up bunching** after busy frames (spikes 18–22 ms) —
   hitch amplifier, bounded by the resync-drop.
5. **`hrPump` fixed tax** (~67 ms/s at t4, both builds) — not a
   regression, but it eats the same budget and feeds (4).
6. **4dp JSON growth** — negligible.

---

## PART 3 — FIX PLAN

### P0 — IMPLEMENTED this round (the proven remedy)

**Decouple the view-apply rate from the sim rate.** All in
`src/page.mjs` (engine untouched; physics equivalence is
Round 98's, unchanged):

- `localApply()` stamps a shared clock, `L._applyAt`, on every
  call — every publish path resets it.
- `localTick()`: during play, a stepped apply fires only if
  ≥ 50 ms since the last apply. Phase changes (`akey` — results,
  countdown→play, playlist auto-start, lobby) still apply
  instantly; the countdown is uncapped; non-playing phases keep
  their 1/s re-apply.
- `sendPad` (host-seat branch) and `sendLocalPad`: the Round 97
  instant-nudge publish now respects the same 50 ms clock. The
  `playerAction` itself is still applied synchronously in the
  handler — the nudge lands in the mirror immediately and the
  next capped apply (≤ 50 ms later, the same freshness R97
  shipped with) publishes it. Discrete actions keep their own
  immediate `localApply` via `localDispatch`; remote discrete
  actions/acks via `hrApplyOne`/`rtcHostControl` are untouched
  and stay instant.

Why 50 ms: it restores roughly the R97 view cadence (16 Hz →
20 Hz) that the interpolation anchors were designed around, and
it is the exact value the intervention validated.

**Verification of the in-build fix** (rig build `7fe6c49a29`,
probe99fix with no runtime intervention):

| run | metric | R98 unfixed | R99 fixed | R97 ref |
|---|---|---|---|---|
| day-ra t4 | applies/s | 59.5 | **18.4** | 17.2 |
| day-ra t4 | localApply ms/s | 60.5 | **23.0** | 22.5 |
| day-ra t4 | localTick ms/s | 78.6 | **38.6** | 30.0 |
| day-ra t4 | longtasks | 3 | **0** | 0 |
| day-ra t4 | bot deviation med | 0.043–0.045 | 0.047–0.051 | 0.091–0.112 |
| fly t4 | localTick ms/s | 61.3 | **31.6** | 28.7 |
| fly t4 | bot deviation med | 0.137–0.168 | 0.162–0.187 | 0.289–0.369 |
| fly t4 | bot deviation p90 | 0.203–0.277 | 0.232–0.277 | 0.629–0.823 |
| day-ra t10 | longtasks / total | 21 / 1429 ms | **8 / 520 ms** | 15 / 1290 ms |

At the extreme throttle the fixed R98 is now *better* than R97,
while keeping most of the 60 Hz deviation win at normal
throttle. Battery on the fixed build: local-test **708 PASS**,
discrim **PASS** (all Round 98 targets), hostrun **39 PASS**,
`node --check` on the rebuilt worker OK. (Full battery re-run is
part of the ship gate, below.)

### P1 — hrPump diet (host-run; proposed, not implemented)

Replace the per-gate full `JSON.stringify(L.room.game)`
signature with a cheap dirty check: a monotonic change counter
the engine bumps on any state mutation (or, cheaper, a hash of
tickCount + scores + ack ids — positions change every step, so
during active play the sig *always* differs and the stringify is
pure waste: the pump can skip the sig entirely while
`phase==='playing'` and rely on the 75 ms gate + ack-dirty +
heartbeat logic). Per-seat, replace the stringify-compare of
each view with a per-seat version counter incremented when
buildView's inputs change. Expected saving: most of the ~5 ms
gated spikes (~67 ms/s at t4) in host-run rooms. Risk: a missed
push class (the Round 91 ack lesson) — gate it behind the ack
suite + hostrun suite + a live two-client check.

### P2 — Bloop-style catch-up clamp (proposed, not implemented)

Cap the work per `advance()` call the way Bloop caps frame dt
(50 ms → ≤ 3 steps at 60 Hz): convert the steppers' internal
catch-up loops (currently ≤ 30 substeps = 500 ms) to a per-call
budget of ~3–4 substeps with resync-drop. Converts hitch
amplification into a brief slow-motion frame. Touches every
stepper's loop header — do it as one mechanical pass with the
discrim battery + a *loaded* equivalence probe (discrim under
CPU throttle, not just steady state) as the gate. This changes
behaviour only in frames that are already lost.

### P3 — keep the audit's other feel items for their own rounds

- B4 (in-sim exponential approach rates) and the fly Hermite
  blend: deferred since Round 97; they belong with any future
  physics-feel round, not this one.
- B3 (DOM-mover games → canvas layer): separate round.
- B1 (timer-lane consolidation): P1 removes the worst offender;
  a full phase-ordered loop is a page-architecture round.

### Ship gate + multi-client live-link test design

1. Full battery on the fixed tree (local-test, deep-drive,
  discrim, hostile, hostrun, rtc, ack, spectator + sweep,
  telemetry, edge-carry, per-game checks, page/worker
  `node --check`).
2. Deploy the fixed build; verify `/api/version`.
3. **Live A/B on the user's own setup** (the only court for
   feel): host on the user's machine at 144 Hz, one remote
   friend (the fsdf seat) joining — run a 3-game playlist
   (Đẩy Ra → Đua Máy Bay → Đá Bóng, the three measured games)
   twice: once on the rolled-back R97 build, once on the fixed
   build. Record per run: the host page's netmeter line at
   30 s intervals, results-card telemetry for the remote seat
   (Round 93 lines), and the user's felt verdict per game.
   Success = fixed build feels ≥ R98's smoothness to the user
   with R97-level frame health; any game that feels worse gets
   named and investigated per-game, not averaged away.
4. If the live A/B fails: keep the rollback, and P1/P2 land
   before any second attempt at the 60 Hz sim.

### Bị quên / Chưa kiểm chứng được

- **144 Hz remains unmeasured** — the sandbox caps rAF at
  60 Hz; the 144 Hz analysis above is arithmetic on measured
  per-call costs, labelled as such, not a measurement.
- **The fixed build has not run on the live link or the user's
  machine.** All fix numbers are rig numbers (localhost, HTTP
  lane, synthetic keys without auto-repeat).
- **Host-run fix verification is indirect**: the apply cap lives
  in `localTick`, which host-run shares, and hostrun-check (39)
  passes — but the two-page host-run probe was run on the
  *unfixed* builds only (its role was measuring the `hrPump`
  tax). A fixed-build host-run probe is a 10-minute follow-up
  if the parent wants it before the live A/B.
- **Soccer at t4 on the fixed build** was not re-probed (the
  day-ra/fly pair + t10 recovery carried the proof); soccer was
  the game with the 129 ms longtask on unfixed R98.
- **GC attribution**: heap sampling shows similar GC drop
  totals for both builds; the 129 ms soccer longtask could not
  be attributed between bunched apply+advance and a GC pause
  with the tooling used here.
- Part 2's audit is against the **live R97** code as instructed;
  where Round 98 changed a technique's status (B2's step rate),
  the audit says so inline.
