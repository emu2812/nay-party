# SMOOTH_AUDIT_101 — Extreme smoothness audit, Round 100 build

Build audited: `6ba688762c` (working tree = live). Measurement only —
no code changed, nothing deployed, nothing committed.
Data: `~/workspace/nay-party-shots/r101/` (one JSON per run).
Probe: `~/workspace/boottest/probe101.mjs` (+ `probe101-hrlag.mjs`,
`probe101-flydiag.mjs`).

Method: sync deviation = distance between the rendered mover position
(`S.raf`, DOM-rect for the can-goc shell and the cheo-thuyen boat) and
the true engine position, sampled on the same clock per rAF frame.
Frozen frame = truth moved >0.003 while rendered moved <0.003, as % of
moving frames. Profiles: **weak** = SwiftShader + 4× CPU throttle,
**fast** = unthrottled; both 1920×1080, sandbox Chromium (rAF capped
at 60 Hz — 144 Hz behaviour is not measurable here). Local protocol:
local seat 2 driven by real CDP keyboard holds, bots 'kho'. History
columns are the recorded weak/local numbers from R97/R98/R99-fixed
(where they exist) and the R100 table in `ROUND100_NOTES.md`.

## 1. Local mode — all 16 real-time games (deviation med / p90, world units)

| Game | R101 weak own | R101 weak bots (med range / p90 range) | R101 fast own | R101 fast bots (med / p90 range) | R100 weak own | R100 weak bots p90 | Longtasks weak → fast |
|---|---|---|---|---|---|---|---|
| day-ra | 0.029 / 0.081 | 0.012–0.025 / 0.051–0.056 | 0.027 / 0.045 | 0.007–0.015 / 0.044–0.049 | 0.040 / 0.063 | 0.052–0.057 | 0 → 0 |
| cuop-sao | 0.039 / 0.052 | 0.034–0.039 / 0.054–0.055 | 0.036 / 0.056 | 0.046–0.049 / 0.053 | 0.040 / 0.051 | 0.059–0.079 | 1×64 → 0 |
| ne-dan | 0.048 / 0.078 | 0.001–0.002 / 0.030–0.044 | 0.044 / 0.057 | 0.000 / 0.003–0.044 | 0.047 / 0.087 | 0.003–0.042 | 0 → 0 |
| giu-vuong-mien | 0.039 / 0.084 | 0.034–0.037 / 0.081–0.107 | 0.038 / 0.047 | 0.023–0.025 / 0.049–0.054 | 0.042 / 0.080 | 0.095–0.101 | 0 → 0 |
| xe-tank | 0.038 / 0.083 | 0.043–0.047 / 0.054–0.057 | 0.029 / 0.054 | 0.036–0.046 / 0.052–0.053 | 0.040 / 0.083 | 0.054–0.056 | 1×52 → 1×68 (R100: 4×105) |
| dat-bom | 0.077 / 0.173 | 0.038–0.044 / 0.077–0.083 | 0.080 / 0.166 | 0.038–0.067 / 0.106–0.130 | 0.071 / 0.165 | 0.050–0.062 | 2×124 → 0 (R100: 3×85) |
| nguoi-que | 0.027 / 0.112 | 0.045–0.052 / 0.103–0.146 | 0.027 / 0.113 | 0.044 / 0.082–0.103 | 0.025 / 0.119 | 0.098–0.139 | 1×67 → 0 |
| da-bong | 0.063 / 0.158 | 0.101–0.103 / 0.120–0.151 | 0.070 / 0.125 | 0.101–0.102 / 0.108–0.144 | 0.064 / 0.134 | 0.112–0.139 | **5×188 → 1×56 (R100: 0)** |
| dua-may-bay | 0.143 / 0.190 | 0.119–0.142 / 0.208–0.227 | 0.141 / 0.180 | 0.066–0.142 / 0.188–0.220 | 0.134–0.141 / 0.198–0.221 | 0.240–0.311 | **5×165 → 0 (R100: 0)** |
| thu-thanh | 0.035 / 0.059 | 0.047 / 0.054–0.056 | 0.044 / 0.082 | 0.043–0.047 / 0.052–0.053 | 0.035 / 0.065 | 0.054 | 0 → 1×59 |
| day-hop | 0.025 / 0.060 | 0.026–0.030 / 0.056–0.063 | 0.028 / 0.060 | 0.025–0.033 / 0.046–0.050 | 0.027 / 0.054 | 0.048–0.050 | 0 → 0 |
| den-lua-nuoc † | 0.032 / 0.125 | 0.042–0.043 / 0.102–0.109 | 0.033 / 0.095 | 0.041–0.042 / 0.101–0.102 | — unmeasured | — | 1×54 → 0 |
| ech-op † | 0.031 / 0.097 | 0.003–0.041 / 0.053–0.110 | 0.033 / 0.092 | 0.000–0.042 / 0.045–0.105 | — unmeasured | — | 1×60 → 1×102 |
| chung-mot-than † | shared blob 0.020 / 0.067 | (one shared mover) | shared blob 0.032 / 0.074 | (one shared mover) | — unmeasured | — | 0 → 0 |
| can-goc † | shell 0.131 / 0.219 | (projectile, DOM-rect method) | shell 0.142 / 0.218 | (same) | — unmeasured | — | 2×61 → 0 (R100 frame-only: 2×92) |
| cheo-thuyen † | boat 0.003 / 1.575 ‡ | (one boat, % of course) | boat 0.010 / 2.501 ‡ | (same) | — unmeasured | — | 0 → 0 |

† First deviation measurement ever for these 5 games (R100 could only
measure frame pacing for them). Methods: den-lua-nuoc = `achar-` chars,
ech-op = `afrog-` frogs, chung-mot-than = `sharedblob` vs `g.shared`,
can-goc = `#shellpt` DOM rect inverted through the field transform,
cheo-thuyen = `#aboat` rect % vs `g.distance/400×100`.
‡ Boat deviation is in course-% points, not world units. The boat's
median is ~0 but p90 is large: truth advances in stroke bursts while
the render eases (0.4 s CSS transition + patch cadence), so the
rendered boat trails after each burst and catches up between them.
Its "frozen 72–83 %" is an artifact of that stepped-truth/eased-render
pairing, **not** mover freezing. Same caution for can-goc: the shell's
0.13–0.14 median on both profiles is the measured cost of its 0.18 s
CSS `left/top` transition smoothing.

Frame gaps: gapP50 = gapP90 = 16.7 ms in every local run (sampler is
the 60 Hz rAF cap); gapP99 and over-50 ms counts are in the JSONs.
Frozen % (weak): own 0–2 % everywhere; bots 0.4–6.7 %. Frozen %
(fast): own 0–2 %, but **bots 14–27 %** — see ranked problem 3.

Verdict vs history: deviations are at or better than R100 in nearly
every row (day-ra bots hold the R100 best; fly bots p90 improved
0.240–0.311 → 0.208–0.227). The exceptions are longtask tails, below.
History for the flagship bots: day-ra med R97 0.091–0.112 → R98
0.043–0.045 → R99-fixed 0.048–0.052 → R100 0.017–0.022 → **R101
0.012–0.025**; fly p90 R97 0.629–0.823 → R98 0.203–0.277 → R99-fixed
0.232–0.277 → R100 0.240–0.311 → **R101 0.208–0.227**.

**da-bong outlier run (shown, not hidden):** the first weak sweep run
showed own devP90 = devMax = 2.997 and bots p90 ≈ 1.85 (a constant-
offset plateau). Three subsequent runs did not reproduce it; the
saved rerun (`local-weak-da-bong.json`, = run 2) shows own 0.063 /
0.158, bots p90 0.120–0.151, with only a brief spawn/kickoff transient
(truth teleports to formation, render converges in ~70 ms, spike
≤1.72 for ~4 frames). The outlier's raw JSON was overwritten by the
rerun; only its printed summary survives. The outlier window is the
same batch window in which the sandbox service later restarted, so a
one-off environment stall is the consistent explanation — unproven.

## 2. Host-run mode — host screen (flagships, remote seat = real second page)

Deviation med / p90 on the host page; remote = the relayed human seat.

| Profile | Game | Own | Remote | Bots p90 max | Host longtasks |
|---|---|---|---|---|---|
| weak | day-ra | 0.070 / 0.172 | 0.055 / 0.120 | 0.202 | **15×≤70 ms** |
| weak | dua-may-bay | 0.130 / 0.236 | 0.107 / 0.255 | 0.289 | 3×≤147 ms |
| weak | dat-bom | 0.082 / 0.222 | 0.080 / **0.446** | 0.143 | **9×≤129 ms** |
| fast | day-ra | 0.030 / 0.060 | 0.028 / 0.054 | 0.053 | 0 |
| fast | dua-may-bay | 0.142 / 0.202 | 0.073 / 0.205 | 0.259 | 0 |
| fast | dat-bom | 0.080 / 0.165 | 0.052 / **0.447** | 0.063 | 2×≤57 ms |

Remote-page feed fidelity (day-ra, separate run): the relayed view on
the remote page matched host truth within 2 dp rounding in sampled
triples, and the fed mover target (`S.raf tx/ty`) deviated from host
truth by med **0.178** / p90 **0.398** over 314 samples
(`hr-remotefeed-day-ra.json`). The remote page's *painted* position
could not be sampled in the rig: an unfocused page's rAF-driven
render loop halts, so its `S.raf x/y` and DOM rect sit frozen at
spawn while its view data keeps updating — a harness artifact,
confirmed by the focused DO-run page below, where the same machinery
paints and samples normally. It is not a product defect.

## 3. DO-run mode — own-screen fidelity (day-ra, focused player page)

Rig transport is HTTP polling (no WS upgrade in the rig), so view
updates arrive in ~125 ms+ quanta. Rendered vs the page's own view:

| Profile | Own seat med/p90 | Other seats med/p90 | Frozen % | Longtasks |
|---|---|---|---|---|
| weak | 0.109 / 0.402 | 0.182–0.242 / 0.501–0.602 | 0 | 6 |
| fast | 0.145 / 0.501 | 0.169–0.178 / 0.514–0.534 | 0–1.9 | 0 |

Interpolation keeps every mover gliding between sparse view updates
(frozen ≈ 0 %) — the deviation here is view staleness made visible,
not render error: the render moves in the same frame the view lands
(see latency table, viewChange = renderChange in every trial).

## 4. Input latency (end-to-end, distributions)

| Mode | Path | Median | p90 | n / notes |
|---|---|---|---|---|
| Local keyboard | keydown → engine truth moves | 3.5 ms (weak) / 9.7 ms (fast), day-ra | 60.7 / 14.8 | 18–19 trials; rendered move = truth move in nearly every trial (same sampled frame) |
| Local keyboard | keydown → rendered move, dat-bom | 10.5 ms (weak) / 13.5 ms (fast) | 19.1 / 13.6 | only 4–6 of 20 trials valid — most presses were maze-blocked directions (probe-design artifact, reported as-is) |
| Local keyboard | keydown → rendered move, dua-may-bay | 5.8 ms (weak) / 10.1 ms (fast) | 15.9 / 71.4 | 19–20 trials, y axis |
| Host-run remote | pad event → host engine pad bit set | 88–164 ms | 135–369 | rig HTTP relay cadence; live WS/RTC path is faster — this is an upper bound for the fallback lane only |
| Host-run remote | pad event → mover changes on host screen, day-ra | 129 ms (fast) / 217 ms (weak) | 213 / 901 | render follows pad by ~40–50 ms once the pad lands |
| Host-run remote | pad event → rendered y change, dua-may-bay | 758–772 ms | 998–1091 | **dominated by flight physics, not lag**: reversing vertical momentum (vy must cross zero, position travel back) takes ~700 ms; during the same presses the rendered plane tracked engine truth within ~0.1–0.3 (`flydiag.json`) |
| DO-run own-screen | pad → own screen change | 428 ms (fast) / 471 ms (weak) | 727 / 567 | rig HTTP-poll path; view change and render change identical in every trial; one 2261 ms outlier trial (poll stall). Live uses WS push — upper bound only |

Slow local trials were traced to physical pinning (blob held at the
ring edge by the bot, pressing outward) — truth itself was slow
(485–499 ms) in those trials, not the render pipeline. One trial
showed a ~200 ms-delayed rendered displacement while truth never
crossed threshold in the pressed direction (prediction overshoot
while pinned) — noted, minor.

## 5. Live-link spot check

Node-level, against the real worker (this agent cannot operate the
live browser — see the unverified section):

- `GET /api/version` → `{"build":"6ba688762c"}` ✓ live = audited tree.
- Full API session: room created (569320), player joined (seat 1,
  `playerToken` issued), bots added, `startGame day-ra` accepted,
  state phase `playing` → game phase `arena`.
- A second session ran DO-run on the server (no host page): a player
  pad input `{r:true}` moved blob 1 from x 10.79 → 12.13 with
  vx 0.0444 — the live input→engine path responds.
- The rendered multi-tab observation (host tab + remote own-screen
  tab + controller tab, netmeter pills, results-screen telemetry
  card) was **not** done — it requires a browser-task agent.

## 6. Worst remaining smoothness problems (ranked)

1. **Host-run on a weak host page is longtask-prone.** 15 longtasks
   (day-ra), 9 (dat-bom, max 129 ms), 3 (fly, max 147 ms) in 12 s
   windows on the weak profile, vs 0–5 in local mode. The host page
   carries engine + render + relay; a weak host makes the whole room
   judder. Fast profile is clean (0–2), so this is a host-CPU budget
   problem, not a transport problem.
2. **Weak-profile longtask tails in local fly and soccer regressed
   vs R100** (fly 5×165 ms, soccer 5×188 ms; R100 recorded 0 for
   both). Deviations did not regress — this is main-thread burst
   cost, possibly phase-transition work. Run-to-run variance exists
   (R100 itself discarded one contaminated run), but as measured
   these are the worst local tails in the build.
3. **Fast-profile single-frame frozen pattern on bot/remote
   movers.** Frozen % is 14–27 % on fast vs 0.4–6.7 % on weak at
   identical sampler cadence and identical gap distribution (769 vs
   770 frames, longest frozen run 17 ms in both) — while deviation
   medians are simultaneously *better* on fast. Mechanism
   (hypothesis, not proven): the shared 50 ms apply clock's anchor
   cadence shows through interpolation as single-frame pauses. On a
   144 Hz display this anchor-step pattern is the likely substrate
   of the user's judder reports; the sandbox cannot render above
   60 Hz to confirm it.
4. **Host-run remote bomber converges slowly on the host screen:**
   remote-class p90 0.446–0.447 on *both* profiles vs bots p90
   0.054–0.143. Relayed inputs arrive in batches; the bomber's
   rendered position lurches to catch up after each batch. Partly a
   rig HTTP-relay artifact — live WS/RTC batching is finer — but the
   burst-converge pattern is inherent to batched relay input and its
   live magnitude is unmeasured.
5. **Display-lag-by-design movers:** can-goc shell (0.18 s CSS
   transition → 0.13–0.14 med deviation on both profiles) and
   cheo-thuyen boat (0.4 s CSS ease → p90 1.6–2.5 course-% after
   stroke bursts). Cosmetic smoothing choices with a measured cost;
   the boat's median is ~0, so this is a burst-trailing effect, not
   constant lag.
6. **Soccer tail risk (single observation):** the non-reproduced
   outlier run (own p90 = max 2.997 plateau) plus the reproduced
   kickoff transient (≤1.72 for ~4 frames). Representative values
   are clean; the outlier is unexplained beyond the environment
   coincidence noted in §1.

No defect found met the fix bar (unambiguous + low-risk + re-
measurable): every item above is architectural, environmental, or a
deliberate design choice. Nothing was changed.

## Bị quên / Chưa kiểm chứng được

- **144 Hz behaviour** — sandbox Chromium caps rAF at 60 Hz; the
  user's monitor runs 141–144 Hz. The fast-profile anchor-step
  pattern (problem 3) is the prime suspect for what the user feels,
  and it cannot be confirmed or cleared here.
- **The user's own machine and felt experience** — all numbers are
  from this sandbox (SwiftShader software rendering, 1.5 shared
  CPUs). No claim here overrides what the user feels on their
  machine.
- **Real-friend network play** — no real NAT, no real WebRTC
  ICE/relay, no phone on a real network. Sandbox drops UDP; the
  rig has no WebSocket upgrade. Every network-mode number in this
  audit is from the rig's HTTP-poll/relay path and is an upper
  bound, not the live WS/RTC path.
- **Live multi-tab rendered spot check** — not done: netmeter
  pills and the results-screen telemetry card on the real live
  build, with host + remote + controller tabs, require a
  browser-task agent. Only the Node/API-level live check (§5) was
  performed.
- **Remote page's painted fidelity on its own focused screen**
  (host-run) — unmeasurable in the rig (unfocused pages halt
  rAF). Feed-target fidelity was measured instead (med 0.178 /
  p90 0.398); the painting machinery is the same as the host
  page's, which is measured, but the remote screen itself was
  never directly sampled while focused.
- **Host-run and DO-run for the other 13 real-time games** — only
  the flagships (day-ra, dua-may-bay, dat-bom) were measured in
  network modes, per the audit scope; the rest are local-only.
- **Live-transport latency** — DO-run and host-run latency on the
  real worker with real WS/RTC connections is unmeasured; §4's
  network rows are rig-path upper bounds.
- **da-bong outlier run** — cause unproven; raw JSON overwritten
  by the rerun (only the printed summary survives).
- **dat-bom local latency sample size** — 4–6 valid trials of 20
  (maze-blocked presses); medians rest on few samples.
- **cheo-thuyen / can-goc in network modes** — measured locally
  only; their DOM-based movers were not sampled on remote or
  DO-run pages.
