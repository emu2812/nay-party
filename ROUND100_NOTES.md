# ROUND 100 — completeness ledger

Scope: the Round 100 main work list (P1 hrPump diet, P2
catch-up clamp, TECHNIQUE_AUDIT items B1/B4 and every other
PARTIAL/DIVERGENT item) PLUS the parameter-conformance table,
which the user then overrode on 2026-12-07 23:18: **"cứ ép hết
theo họ, tôi chấp nhận thay đổi mọi thứ"** — force-match ALL
parameter rows to Bloop's extracted values, accepting gameplay
changes. The keep-our-values verdicts of the first conformance
pass are superseded by that order and are rewritten below as
MATCHED-BY-FORCE (or GAP with evidence). The two standing
exclusions that are NOT parameter values (TURN — Round 90 free
rule; mid-play kicks — Round 80 order) stay excluded. This is
conformance of techniques and tuning values only — no code
text was copied; every implementation is our own. Tree state:
NOT deployed, NOT committed (parent reviews and ships). Rig
build for the Round 100 verification: `05baf6798d`; the final
tree builds `6ba688762c` — the only delta is the page-only
prevImg guard found by the UI-flow sweep (engine hash
identical, `73411021c1`; ech-op re-verified on the new build,
below).

## MAIN WORK LIST

| Item | Verdict | Evidence |
|---|---|---|
| P0 — 50 ms apply clock (decouples view rate from sim rate) | DONE (shipped before Round 100; live `7fe6c49a29`) | Re-measured this round inside probe97 runs: `localApply` avg 0.97–2.83 ms across all 16 real-time games on the weak profile |
| P1 — hrPump diet | DONE | Dirty-flag change detection (`L.hrDirty`) replaces per-gate full-game `JSON.stringify` signatures; per-seat view stringify compares removed; spectator view rebuilt only on change. Weak-profile measurement (`probe100-hr.mjs`, JSONs in `nay-party-shots/r100/`): stringify 60.4→37.6 calls/s, 51,197→18,634 B/s, 6.8→3.5 ms/s; hrPump max single call 23→7.6 ms; longtasks 1×55 ms→0. Gates: hostrun 39 ✓, ack 68 ✓, spectator 108 ✓, sweep 1714 ✓, rtc 39 ✓. The pull-gate widening (120→1000 ms when WS is alive) is verified by code inspection only — the rig has no WebSocket upgrade, so it is named again under "Bị quên / Chưa kiểm chứng được" |
| P2 — per-call catch-up clamp | DONE | `advance(room, budget)` sets a module-level substep cap consumed by all 16 stepper catch-up loops. Drivers: host page healthy (gap ≤ 200 ms) → budget **3 substeps = Bloop MAXDT 0.05 s exactly** (forced per the override; the first P2 pass used 6); starved page driver and all server drivers → full 30 (arithmetic exception: a flat cap would run those drivers at a fraction of game speed — the DO alarm owes 3.75 substeps per 62.5 ms wake, state reads advance in 125 ms quanta). `tests/r100-clamp-check.mjs` ALL PASSED at budget 3: steady state bit-identical to unbudgeted; a 200 ms stall runs ≤3 substeps + resync, no spiral; starved driver reaches the same game time; bomb fuse still explodes at 180 ticks (3000 ms) under the budgeted driver |
| B1 — timer lanes | DONE | Measured first: the lanes (rAF, 30 ms WS pump, 250 ms hrTimer, 50 ms apply clock) are each load-bearing — the 250 ms lane is the background-tab lifeline (rAF stops in a hidden tab; the DO alarm cadence measured ~118 ms/cycle) and the WS pump carries inputs + RTC signaling. Consolidating them into one rAF would break background hosts, so the lanes stay. The applicable improvement shipped instead: **per-phase error containment** in localTick — a throwing frame is skipped with a strike counter; only 3 consecutive failures abort the local match (was: first throw aborts). Verified by fault injection on the rig (`probe100-contain.mjs`): transient throw → match survives, strikes reset; persistent throws → abort |
| B4 — smoothing location | DONE | Deep-compare first (`probe100-b4compare.mjs`): buildView mover fields ≡ engine fields modulo 2 dp rounding for blobs/chars/frogs/ball/shared/crate/crown; fly planes are view-only (engine blobs carry the same x/y/vx/vy). Shipped `liveFeed()` in page.mjs: after every stepped frame, localTick feeds moveEl directly from live engine state (same clock domain as buildView stamps), replicating patchPositions' element ids/scales. Own movers are EXCLUDED (they ride the tuned prediction/OWN_DELAY paths; the first A/B run showed the own fly plane getting slightly worse with dense anchors). Final A/B (probe97, weak profile, local): day-ra bots med 0.043–0.047 / p90 0.053–0.056 (vs R99-fixed 0.048–0.052 / 0.096–0.107); fly bots med 0.151–0.182 / p90 0.215–0.235 (vs 0.182–0.201 / 0.280–0.295); own fly 0.147/0.187 (vs baseline 0.150/0.200). One contaminated run (machine noise, 10 longtasks) was discarded and re-run clean |

## TECHNIQUE_AUDIT — all 22 items

| # | Technique | Round 100 verdict |
|---|---|---|
| A1 | Host-only simulation topology | EXCLUDED — product scope (5 play modes vs their 1); no technique transfer can erase it (audit's own words) |
| A2 | WebRTC dual channels per pad | MATCH (Round 88B; rtc-check 39 ✓ re-run this round) |
| A3 | Seq stale-drop, no acks | MATCH (unchanged) |
| A4 | TURN credential service | EXCLUDED — Round 90 decision under the user's absolute-free rule (metered past the free tier); the override brief names this exclusion as standing |
| A5 | Racing-socket signaling + heartbeat | GAP — not adopted. Our WS has reconnect + the 30 ms pump dedupes inputs/signaling; no measurement this round or in Round 99 showed signaling costing feel (audit rates it LOW). Named, not silently dropped |
| A6 | Per-pad liveness kicks | EXCLUDED — Round 80 order (never cut a match mid-play; the connection watchdog is a deliberate no-op during play); the override brief names this exclusion as standing |
| A7 | Per-pad path/RTT telemetry | DONE — Round 93 telemetry ships; telemetry-check 45 ✓ + telemetry-verify-check 56 ✓ re-run this round |
| A8 | Pad version handshake | GAP — not adopted. Web pads are version-locked to the served page by construction (no-store), and the controller APK has its own in-app updater (v2.8); a handshake would gate a mismatch that cannot occur on the web surface. Audit rates feel impact NONE |
| A9 | Dumb pads / host-composed UI | EXCLUDED — by design: secret games (Ma Sói, Tiến Lên hands) require private pad state; the override brief names this exclusion as standing |
| A10 | Server clock via signaling | PARTIAL (unchanged) — clock sync exists but is used for session/telemetry, not input timing; no feel cost identified, no change made |
| B1 | One prioritised rAF pipeline | DONE — see Main Work List B1 (lanes measured load-bearing; error containment shipped + fault-injection verified) |
| B2 | Fixed 60 Hz step, 50 ms clamp | DONE — 60 Hz sim (Round 98) + MAXDT budget 3 forced this round (see P2) |
| B3 | Single canvas for gameplay | PARTIAL (unchanged) — canvas mover layer for action games since Round 88A; DOM remains the shell and the board/quiz surfaces. No further change this round |
| B4 | Smoothing inside the sim | DONE — see Main Work List B4 (liveFeed) |
| B5 | Adaptive quality governor | MATCH (unchanged, canvas layer) |
| B6 | Frame-drain input + edge-carry | PARTIAL — the edge-carry half is MATCH and re-verified (edge-carry-check 20 ✓); level coalescing differs by design of our pad-state model (per-bit FIFO with TTL, Round 97) |
| B7 | Bots as pad-messages, ≤ 50 ms think | DONE-BY-FORCE — the SKILL rebuild (below): bots now decide through `botDecide` — a 50 ms think loop producing intents that enter the same intent path pads feed, with per-tier stimulus→action reaction delays and aim/slip error channels. Acceptance battery: 48/48 bot-vs-bot matches terminate with sane scores (below) |
| B8 | Motion sample protocol + detectors | GAP — not adopted beyond the basic tilt input that already ships (APK v2.8 + web tilt, Round 06/12 line). Audit feel impact: none for button play. Named, not silently dropped |
| B9 | Pure sim → typed events | PARTIAL (unchanged) — effect equivalent per the audit (steppers return acted flags; views are pure projections), mechanism differs |
| B10 | Seeded deterministic sims | GAP — not adopted (audit: feel impact NONE, QA only). Our QA uses fake clocks + scripted pads + the discrim battery instead; deterministic replay remains unavailable |
| B11 | Per-game config objects | PARTIAL (unchanged) — constants live in engine1.mjs per game; phases inside the sim match |
| B12 | Scope discipline (max 4 pads, 1 screen) | EXCLUDED — deliberate product scope (12 seats, 5 modes); see also the players-per-room row in Table 1 |

## PARAMETER TABLE — post-override verdicts (45 rows)

Reference values are Bloop's extracted values in
`~/workspace/bloop-forensics/BLOOP_GAME_CONFIGS.md` (public
client bundle, module + offset cited there). "Forced" means
our value was set to theirs exactly under the 2026-12-07
23:18 user order; where a forced value legitimately moved a
discrim outcome, the target was updated with the comment
"forced to Bloop value per user order Round 100" in the test.

### Table 1 — Shared engine / shell parameters (7 rows)

| Parameter | Bloop | Ours after Round 100 | Verdict |
|---|---|---|---|
| Sim step | fixed 1/60 s (module 572) | fixed 1/60 s substeps (Round 98) | MATCH |
| Frame-dt clamp | MAXDT 0.05 s, drop the rest | healthy host-page driver: budget 3 substeps = 0.05 s exactly; starved/server drivers keep full catch-up (arithmetic exception — see P2) | MATCHED-BY-FORCE |
| Countdown | COUNT_FROM 3 × COUNT_BEAT 1 s | 3 s countdown, wall-clock deadline | MATCH |
| Placement points | not extractable — computed at runtime, no literal in the bundle | [300, 200, 100, 50, 40, 30, 20, 10, …] | GAP — no reference value exists to force |
| Party sizes | PARTY_SIZES [5, 8, 10] presets (module 203) | free-form playlist builder **plus** one-tap preset buttons 5 ván / 8 ván / 10 ván (`plPreset`) that fill the queue with that many random seat-legal games | MATCHED-BY-FORCE (additive — free-form building kept) |
| Stage size | fixed 1280×720 CSS px (module 481) | responsive, full viewport on every surface | GAP — a fixed stage breaks phones and arbitrary TVs; Round 95 fluid layouts are built on responsive. Not a value that can be forced without deleting surfaces |
| Players per room | ALL_SLOTS [1,2,3,4], max 4 pads | up to 12 seats, per-game min/max | GAP — forcing max 4 deletes a user-facing feature (Round 85) and makes Ma Sói (min 5) unplayable. Not forced |

### Table 2 — Bot skill parameters (their SKILL table, module 207) (5 rows)

Tier mapping: their L1/L2/L3 ↔ our de/vua/kho. The whole
family was rebuilt to their architecture (the override's rule
2): `botDecide` runs a ~50 ms think loop (every 3 ticks,
seat-phased); a changed plan becomes a pending decision that
executes only after the tier's reaction delay; at execution a
slip roll can drop it to neutral, else the aim channel rotates
the direction by up to ±aim rad. The old per-brain cadence
gates (`brainCadence` call sites, `cachedIntent`) are removed
or neutralised. Two engineering adaptations the architecture
forced, both recorded: (a) one-shot edge fields (`gulp`) fire
only on the first tick after a plan matures — in their model
bot outputs are pad messages, and a persisted gulp read as a
level flickered the frog passenger in/out every tick
(measured, `r100-frog-diag2`); cooldown-gated edges
(kick/atk/shove/dash/burst) are safe held and stay levels.
(b) The frog brain now advances its route only when a gulp's
effect is visible in state (execution-observed), and its
spike-jump lead grows by reactTicks × run speed so the
EXECUTION point stays at the tuned lead — without this the
reaction delay eats the whole lead and the carrier walks into
the strip (measured at all 3 tiers; after the fix: swallow →
carry → spit on route, 0 deaths, all tiers).

| Parameter | Bloop (L1 · L2 · L3) | Ours after Round 100 | Verdict |
|---|---|---|---|
| react (response latency) | 0.32 · 0.16 · 0.05 s | stimulus→action delay 20 · 10 · 3 ticks = 0.333 · 0.167 · 0.050 s | MATCHED-BY-FORCE — tick-quantised to the nearest tick of the 60 Hz sim (0.32 s = 19.2 ticks cannot be represented exactly; theirs runs on a 60 Hz sim too) |
| think interval | 50 ms for all bots | 3 ticks = 50 ms, seat-phased | MATCHED-BY-FORCE |
| aim (execution error) | 0.35 · 0.15 · 0.04 | rotation by ±aim rad applied at execution (`aimPerturb`); 8-way intents re-quantised on the 0.4 dirIntent threshold, analogue intents keep rotated floats | MATCHED-BY-FORCE |
| slip (execution slip probability) | 0.25 · 0.08 · 0 | drop-to-neutral roll at execution with exactly these probabilities | MATCHED-BY-FORCE — the per-game attempt probabilities inside individual brains (shove/steal tries) are game logic, not this parameter, and remain |
| look (lookahead) | 0.35 · 0.7 · 1.1 | soccer ball-lead = look × 27.3 ticks → 10 · 19 · 30 ticks | MATCHED-BY-FORCE in ratio (10/30 ≈ 0.35/1.1, 19/30 ≈ 0.7/1.1); the absolute anchor (kho = the previously tuned 30-tick lead) is ours — their look unit is not extractable beyond the number itself |

**Acceptance (the override's gate):** `tests/r100-skill-battery.mjs`
— bot-vs-bot matches (1 idle human + 4 bots of the tier,
engine level, fake clock) for all 16 real-time games × 3
tiers: **48/48 TERMINATE with sane scores.** Soccer — the game
the old cadence-jam experiment killed (0/6 finishes) —
terminates at every tier (96–108 s, goals on the board).
Sumo-format day-ra terminates in 200–350 s (≤9 rounds by
construction); fight-format nguoi-que in ~99 s (3 rounds);
dat-bom de/vua end early by last-man-standing (11–14 s, weak
bots suicide on their own bombs) while kho runs 89 s — the
skill gradient points the right way.

### Table 3 — Match durations & formats (15 rows)

All duration constants carry a `FORCE` comment in
`src/engine1.mjs` naming the Bloop counterpart value.

| Game | Bloop counterpart | Ours after Round 100 | Verdict |
|---|---|---|---|
| Đẩy Ra (day-ra) | sumo {target 5, round 22 s, delay 30} | format rebuilt: rounds of 22 s, one fall eliminates for the round, first to 5 round-wins takes the match (`arenaRoundEnd`/`finishSumo`, placement by round-wins); timeout round → standing blob closest to centre wins it (our tiebreak — theirs not extractable) | MATCHED-BY-FORCE (target + round); the `delay: 30` sub-value is GAP — its semantics are not extractable from the dossier, no mapping invented |
| Cướp Sao (cuop-sao) | tromqua {target 5, round 90} | cap 90 s **and** first to bank 5 stars ends the match (`STEAL_TARGET` wired in stepSteal) | MATCHED-BY-FORCE |
| Né Đạn (ne-dan) | laser {round 90, lives 3} | 90 s (lives already 3) | MATCHED-BY-FORCE |
| Giữ Vương Miện (giu-vuong-mien) | vuongmien {duration 60} | 60 s | MATCHED-BY-FORCE |
| Xe Tank (xe-tank) | tank {target 5, round 60} | 60 s **and** first to 5 kills ends the match (`TANK_TARGET`; per-firer kill counts in stepShells, `finishTankTarget` ranks by kills then lives) | MATCHED-BY-FORCE |
| Đặt Bom (dat-bom) | daboom {round 90, fuse 3} | 90 s (fuse already exactly 3.000 s) | MATCHED-BY-FORCE |
| Người Que (nguoi-que) | damloan {rounds 3, roundTime 30} | format rebuilt: 3 rounds × 30 s, one ring-out loses the round, placement by round-wins (`fightRoundEnd`/`finishFight`); timeout round → least-damaged standing fighter (our tiebreak) | MATCHED-BY-FORCE |
| Đá Bóng (da-bong) | bongda {duration 90} | 90 s | MATCHED-BY-FORCE |
| Đua Máy Bay (dua-may-bay) | maybay {round 60, lives 3} | 60 s (gate-race ending kept — the extractable value is the 60 s cap) | MATCHED-BY-FORCE |
| Chung Một Thân (chung-mot-than) | bonchan {round 90, goal 15} | 90 s and goal 15 — both already ours before the round | MATCH |
| Đẩy Hộp (day-hop) | xephop {goal 10, round 150} | cap 150 s **and** 10 deliveries ends the match early (`BOX_GOAL` in stepBox) | MATCHED-BY-FORCE |
| Chèo Thuyền (cheo-thuyen) | thuyen: course 1450, no time value | 60 beats × 1 s race window (unchanged) | GAP — no duration value exists on their side to force |
| Đền Lửa & Nước (den-lua-nuoc) | blooppark: no duration key | 200 s completion cap (unchanged) | GAP — no reference value exists |
| Đại Bác (can-goc) | banphao {round 120, lives 3} | match cap 120 s (was 360 s); format stays turn-based — the extractable value is the 120 s, the format is not a parameter value | MATCHED-BY-FORCE |
| Đố Vui (do-vui) | cuatoan {round 90, think 3.2→1.8 s, finale 0.45 s} | per-question budget 11.25 s (= 90 s ÷ 8 questions); bot answer timing rebuilt to their think ramp: thinkMs = lerp(3200→1800 by question progress), last question 450 ms, ×rand(0.85, 1.15) jitter (ours) | MATCHED-BY-FORCE — the thinkFinale→last-question mapping is inference (named here); their per-tier correctness model is not extractable, ours (quizCorrect) stays |

### Table 4 — Thresholds & geometry (6 rows)

| Parameter | Bloop | Ours after Round 100 | Verdict |
|---|---|---|---|
| Bomb fuse | 3 s | 180 ticks = exactly 3.000 s (re-verified under the P2 budget: clamp check §4) | MATCH |
| Lives (ne-dan ↔ laser) | 3 | DODGE_LIVES 3 | MATCH |
| Crown scoring rate | SCORE_EVERY 1 (1 pt / 1 s held) | +1 pt per 1 s held (×2 in the rush phase — our addition, on record since Round 41) | MATCH |
| Platformer jump apex | JUMP_H 3.2 | temple jump forced ×√(3.2/3.15): discrete apex measured **3.19** (discrim target updated 3.15→3.20 with the mandated comment; air time 1750 ms ✓) | MATCHED-BY-FORCE |
| Soccer field crossing at run speed | 160 ÷ 31 ≈ 5.2 s | run speed forced: SOCCER_RUN 0.048→0.1033 u/tick (32 u field ÷ 6.2 u/s = 5.16 s); dash scaled by the same ×2.1528 factor, preserving the dash/run ratio | MATCHED-BY-FORCE — the row names the crossing; gravity/jump/kick values are outside its scope and were not forced (named here, not silently skipped) |
| Sumo ring radius (fraction of half-width) | R0 46 / CENTER 50 = 92 % | day-ra ring forced via a split constant: `SUMO_R0 = 14.72` (= 92 % of FIELD_HW 16) used only by day-ra's ring + spawns. `ARENA_R0 = 10` retained for its other roles | MATCHED-BY-FORCE for day-ra. Why the split: forcing ARENA_R0 itself moved xe-tank's spawns (they share ARENA_R0×0.55) into the wall — discrim tank dx broke 5.29→4.56 (wall-truncated); with the split, tank dx is back to 5.29 PASS and the sumo ring is at their 92 % |

### Table 5 — Our games with no counterpart in their catalogue (10 rows)

co-vua, co-caro, co-hum, chieu-tuong, o-an-quan, ca-ngua,
tien-len, ma-soi, thu-thanh, ech-op: their extraction covers
all 86 sims in their bundle and these games do not exist
there. There is no value to force; their only conformance
surface is Tables 1–2. Verdict for all 10: **NO-COUNTERPART**
(unchanged by the override — not GAPs: nothing on our side
failed; no reference exists).

### Rows 44–45 — the two section-level claims of the first pass

| # | Claim | Post-override state |
|---|---|---|
| 44 | FORENSICS_SYNTHESIS: "their bot tier values are superhuman under our cadence" (re-verified experimentally in the first pass: soccer 0/6 at their L3 react jammed into our cadence) | SUPERSEDED by the user order + the architecture rebuild: their values now ship inside their architecture (think loop + reaction delay + error channels), and the acceptance battery passes 48/48 including soccer at every tier. The experiment's narrower claim — the values cannot be jammed into a re-plan cadence — stands and is exactly why the override's rule 2 (rebuild the layer, don't jam the numbers) was followed |
| 45 | `BOT.reactMs` is dead config | Still true and still in place (cosmetic). The operative skill table is now `SKILL` in engine2.mjs (`skillOf`). Recorded, not wired, not deleted |

**Totals: 45 rows — 6 MATCH, 22 MATCHED-BY-FORCE (Table 1:
2 · Table 2: 5 · Table 3: 12 · Table 4: 3), 5 GAP
(placement points, stage size, players per room,
cheo-thuyen duration, den-lua-nuoc duration) + 1 GAP
sub-value (sumo `delay: 30`), 10 NO-COUNTERPART, 2 section
claims resolved (rows 44–45).**

## EXTREME VERIFICATION — results on the final tree

Engine gates (all re-run after the last edit; rig build
`05baf6798d`):

- discrim-check: ALL PASS (incl. temple apex 3.19 vs forced
  target 3.20, bomb fuse 180 ticks, tank dx 5.29 restored)
- local-test: **ALL PASSED — 706 assertions** (updated for the
  forced formats: sumo spawn lives 1, quiz 11.25 s budgets,
  sumo spawn geometry, fight round semantics, soccer scripted
  attack at the forced speed, temple route at the forced arc)
- deep-drive: **588 checks, 0 failures** (all 25 games, min
  and max seats, countdown + secrecy)
- hostile-check: 125 passed, 0 failed
- hostrun-check: 39 ✓ · rtc-check: 39 ✓ · ack-check: 68 ✓
- spectator-check: 108 ✓ · spectator-sweep: **1714 passed**,
  27 checkpoints across 25 games (secrecy intact after P1)
- telemetry-check: 45 ✓ · telemetry-verify-check: 56 ✓
- edge-carry-check: 20 ✓
- per-game: caro 34 ✓ · chess 21 ✓ · ctu 32 ✓ · hum 23 ✓ ·
  oaq 27 ✓ · laser 21 ✓
- r100-clamp-check: ALL PASSED (budget 3) · r100-skill-battery:
  48/48 terminate
- worker.mjs `node --check` ✓ · page script extracted from
  the rig-served page `node --check` ✓

UI flow (rendered elements only — create tile → addLocal →
addBot → game card → guide start; the server requires ≥1
human seat, so all-bot rooms cannot start through the real
path — verified directly; turn-based games are driven by a
generic rendered-element player for the local seat:
priority pass/roll buttons, then random legal-surface
clicks). Driver: `~/workspace/boottest/probe100-uiflow.mjs`;
logs in `~/workspace/nay-party-shots/r100/`. **21 of 25
games completed full matches to the results screen through
rendered clicks, zero page errors** (except ech-op, see the
defect below): day-ra 298 s · cuop-sao 21 s · ne-dan 54 s ·
giu-vuong-mien 66 s · xe-tank 66 s · dat-bom 15 s ·
nguoi-que 102 s · da-bong 102 s · dua-may-bay 66 s ·
can-goc 126 s · thu-thanh 63 s · do-vui 150 s (quiz scores
380/1129/1328 for the bots under the forced think ramp) ·
ma-soi 153 s · tien-len 252 s · chung-mot-than 97 s ·
day-hop 156 s · cheo-thuyen 66 s · den-lua-nuoc 207 s ·
ech-op 45 s · co-caro 20 s · o-an-quan 298 s.
**4 games did not finish under the random rendered-element
player** — all four started cleanly through the rendered
path and played the full budget in `playing` with no page
errors, but a random clicker cannot finish them: co-vua
(902 s), ca-ngua (1203 s), co-hum (903 s), chieu-tuong
(903 s). All four complete at engine level (deep-drive
588 ✓; all-bot drives: chess 139 s, ca-ngua 696 s;
hum-check 23 ✓; ctu-check 32 ✓). Recorded as UI-flow
partials, not passes — see the last section.
One transient: ca-ngua's first full-run attempt errored at
start ("did not reach playing"); two isolated re-tests of
the exact rendered path (guide button included) started
cleanly both times, and the recovery run started it fine —
a click/seat race under load in that single run, not
reproduced; the game then timed out as above on play length.
**Defect found by this sweep and fixed in-round:** the
canvas mover paint carried `prevImg` forward unconditionally
(cvDescribe); an errored sprite image is "complete" with
naturalWidth 0 and `drawImage` on it throws
InvalidStateError every frame — 2,086 page errors in one
45 s ech-op match in the sandbox (art unreachable there;
on a real connection the same flood hits any user whose
sprite file fails to load). Fix: prevImg now carries only
a verified-good image (`complete && naturalWidth > 0`).
Re-verified on build `6ba688762c`: ech-op UI match OK,
**0 page errors**; page script `node --check` ✓. The defect
predates Round 100 (canvas layer is Round 88A-era); the
sweep is what exposed it.

Smoothness re-measurement (probe97, weak profile =
SwiftShader + CPU throttle ×4, 1920×1080, local mode; sync
deviation in world units, rendered vs true engine position):

| Game | Own med/p90 | Bots med range | Bots p90 range | Frozen % max | Longtasks |
|---|---|---|---|---|---|
| day-ra | 0.040 / 0.063 | 0.017–0.022 | 0.052–0.057 | 3.3 | 0 |
| cuop-sao | 0.040 / 0.051 | 0.030–0.049 | 0.059–0.079 | 1.4 | 1×61 ms |
| ne-dan | 0.047 / 0.087 | 0.000–0.001 | 0.003–0.042 | 3.3 | 2×51 ms |
| giu-vuong-mien | 0.042 / 0.080 | 0.041–0.051 | 0.095–0.101 | 0.7 | 1×52 ms |
| xe-tank | 0.040 / 0.083 | 0.047–0.048 | 0.054–0.056 | 1.7 | 4×105 ms |
| dat-bom | 0.071 / 0.165 | 0.041–0.043 | 0.050–0.062 | 0.8 | 3×85 ms |
| nguoi-que | 0.025 / 0.119 | 0.046–0.063 | 0.098–0.139 | 1.8 | 0 |
| da-bong | 0.064 / 0.134 | 0.101–0.102 | 0.112–0.139 | 3.8 | 0 |
| dua-may-bay | 0.134–0.141 / 0.198–0.221 | 0.105–0.145 | 0.240–0.311 | 0.9 | 0 |
| thu-thanh | 0.035 / 0.065 | 0.047 | 0.054 | 1.2 | 2×73 ms |
| day-hop | 0.027 / 0.054 | 0.027–0.037 | 0.048–0.050 | 2.1 | 0 |
| cheo-thuyen | — (no S.raf movers) | — | — | — | 0 (gapMax 16.8 ms) |
| chung-mot-than | — | — | — | — | 0 (gapMax 33.4 ms) |
| den-lua-nuoc | — | — | — | — | 0 (gapMax 33.3 ms) |
| ech-op | — | — | — | — | 0 (gapMax 33.3 ms) |
| can-goc | — (turn-based aim) | — | — | — | 2×92 ms |

Against the baselines: day-ra bots — R97 med 0.091–0.112 →
R98 0.043–0.045 → R99-fixed med 0.047–0.051 / p90
0.096–0.107 → **R100 med 0.017–0.022 / p90 0.052–0.057 (best
on both)**. dua-may-bay bots — R97 p90 0.629–0.823 → R98 med
0.137–0.168 / p90 0.203–0.277 → R99-fixed med 0.162–0.187 /
p90 0.232–0.277 → **R100 med 0.105–0.145 (best) / p90
0.240–0.311 (inside the historical run-to-run band; not
better than the best single B4 A/B run's 0.215–0.235 — two
R100 samples taken, both reported)**. dat-bom bots med
0.041–0.043 / p90 0.050–0.062 vs the R97-era range
0.027–0.056 ✓. Soccer deviations (~0.10) are at the forced
2.15× run speed — deviation scales with speed; the match
itself is the acceptance evidence (battery). Longtasks now
cluster at phase transitions (tank 4×105 ms worst) — named,
not hidden.

## Bị quên / Chưa kiểm chứng được

- **4 turn-based games lack a UI-flow completion proof**:
  co-vua, ca-ngua, co-hum and chieu-tuong start and play
  through rendered clicks but did not reach results under
  the generic random rendered-element player within
  900–1200 s budgets (details in EXTREME VERIFICATION).
  Their completions are proven at engine level only. A
  legal-move-aware UI driver (or a human) would close this;
  it was not built this round.
- The first 25-game UI-flow run was interrupted by a
  sandbox service restart that wiped its /tmp log at game
  20/25; the 19 witnessed results were transcribed from the
  run's own output and the remaining 6 games were re-run in
  a recovery run (log preserved in the workspace this time).
  No result rests on the lost log alone beyond those
  transcribed lines.
- **144 Hz behaviour**: unmeasurable here — sandbox Chromium
  caps rAF at 60 Hz. The user's display is 144 Hz; the P2
  budget-3 path and the B4 feed have never run at 144 Hz.
- **Feel on the user's machine**: the final verdict is the
  user's, as always. All smoothness numbers above are from
  the sandbox weak profile, not their hardware.
- **Real-network host-run with a real friend**: unproven —
  sandbox drops UDP (no real WebRTC ICE/NAT) and the rig has
  no WebSocket upgrade, so host-run over a real network, the
  RTC "trực tiếp" path, and P1's pull-gating widening
  (120→1000 ms when WS is alive — code-inspection verified
  only) have never run end-to-end outside this sandbox.
- **Forced-format tiebreaks are ours**: sumo timeout rounds
  (closest-to-centre) and fight timeout rounds
  (least-damaged) — Bloop's tiebreaks are not extractable;
  the formats and headline values are theirs, these two
  rules are ours and are labelled as such in code comments.
- **Quiz thinkFinale mapping is inference**: cuatoan's
  thinkStart/thinkEnd/thinkFinale (3.2/1.8/0.45 s) were
  mapped onto our per-question bot answer timing with the
  finale applied to the last question; their exact semantic
  is not extractable. Their bot correctness model is not
  extractable either; ours stays.
- **look's absolute anchor is ours** (Table 2): ratios are
  forced exactly; the kho anchor (30-tick ball lead) is our
  previously tuned value because their look unit is not
  documented beyond the number.
- **react is tick-quantised**: 20/10/3 ticks =
  0.333/0.167/0.050 s vs their 0.32/0.16/0.05 s — a 60 Hz
  sim cannot represent 19.2 ticks; the difference is one
  tick at L1/L2.
- **5 games have no deviation samples**: cheo-thuyen,
  chung-mot-than, den-lua-nuoc, ech-op and can-goc expose no
  S.raf movers to probe97 (canvas/other render paths), so
  only frame pacing + longtasks were measured for them
  (all clean: gapMax ≤ 33.4 ms, longtasks 0 except can-goc
  2×92 ms). Their sync deviation is unmeasured, not zero.
- **Soccer gravity/jump/kick not forced**: the Table 4 row
  names the field crossing only; the other soccer physics
  constants keep our values (the forced run/dash speeds were
  re-verified by discrim + the battery + local-test's
  scripted attack).
- **Turn-based UI matches are driven by a generic
  rendered-element player** (priority pass/roll buttons, then
  random legal-surface clicks) — they prove the rendered
  path completes matches, not skilled human play.
- **Known harness flakes (not regressions)**: local-test's
  soccer drive can exceed its pump budget in unbounded
  golden-goal overtime (documented since Round 69; passes on
  standalone rerun); deep-drive has one known intermittent
  Tiến Lên pump timeout (passes on rerun). Neither appeared
  in this round's runs.
- **Nothing in Round 100 is deployed or committed.** Live is
  still `7fe6c49a29` (Round 98 sim + Round 99 P0). The parent
  agent reviews, deploys, and reports.
