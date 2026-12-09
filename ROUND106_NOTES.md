# ROUND 106 — "sửa hết đi chứ": every residual named after Round 105, plus the Round 104 leftover

Local tree only — NOT deployed, NOT committed. Live remains `68679a4860`; this round's build is **`c4f7561c4f`**.
Code delta: `src/page.mjs` only (worker.mjs re-assembled by `node build.mjs`). Engine/sim untouched — discrim is the hard gate and it passes with the Round 98/100 targets intact.
Evidence: `~/workspace/nay-party-shots/r106/` (census JSONs, attr JSONs, wiggle runs, hrprof JSONs, after-shots). Method = Round 105 census (CDP timeline buckets + Performance metrics, weak = SwiftShader + 4× CPU throttle, fast = unthrottled, 1920×1080, 12 s real-key drive for RT, quiet-window + tap for TB).

## What was fixed (fixes phase, verified in this phase)

- **Canvas adoption for the remaining DOM movers**: crown (giu-vuong-mien), balls (da-bong + ne-dan), barrels + cannon shells + slimes (thu-thanh), stars (cuop-sao), temple gems (chung-mot-than), flies (dua-may-bay). These movers now draw on the canvas layer; their DOM twins stay hidden (`twinVisible = 0` in the play pass, all games).
- **Unconditional class/text write loops killed**: giu-vuong-mien (~182 mut/s), cuop-sao (~182 text nodes/s), ech-op, dat-bom (bomb preview cells). Writes now happen on change only.
- **Soccer phase-aware partial render** for goal→kickoff: opt-in for soccer only, the field + canvas survive the phase change, only the phase delta re-renders; any error falls back to the full `render()`. The other 24 games keep the full-rebuild path untouched.
- **Two pre-existing bugs found by the fix work and fixed** (both proven on the old build first): collected temple gems still displayed on the field; ghost slimes never blinked invisible as the game rules require.

## Item 1 — thu-thanh (Thủ Thành)

Attribution from Round 105 was proven: slimes/barrels/shells were real DOM movers (inline-style writes ×1781 + `:has()` recalcs).

| metric (weak) | R105 census | R106 census | interim attr probe |
|---|---|---|---|
| style ms/s | 75.1 | **11.7** | 60.2 → 10.1 |
| mutations /s | 313 | **21** | 202 → 14 |
| fps | 56.4 | **61.1** | — |
| own dev med/p90 | 0.037/0.080 | 0.031/0.076 | — |

Residual: script is now the dominant stage (214.8 ms/s weak) — that is engine simulation of the wave field at 4× throttle, the same proxy caveat as every round; style/layout/paint are all in the day-ra band. Fast profile: style 24.5 → 2.2, mutations 322 → 18.

## Item 2 — giu-vuong-mien (Giữ Vương Miện)

R105's style probe returned all-zero traces for this game (harness artifact, disclosed then). The R106 attr probe (MutationObserver + timeline buckets) attributed it properly: the crown mover was DOM, and an unconditional class/text write loop ran at ~182 mut/s.

| metric (weak) | R105 census | R106 census |
|---|---|---|
| style ms/s | 68 | **3.7** |
| layout ms/s | 24.5 | **3.1** |
| paint ms/s | 21 | **2.4** |
| mutations /s | 298 | **4** |
| fps | 56.5 | **61.9** |

## Item 3 — xe-tank (Xe Tank)

Re-attributed with the working probe. The mutation churn collapsed (316 → 9/s attr; census 258 → 23/s weak, 251 → 22/s fast) once the per-frame class writes stopped.

**Settling the interim's open question**: the attr probe's residual "style 40.2" did **not** reproduce under the census method — census style is **13.6 weak / 3.1 fast** (R105 census: 70.6 / 17). What actually remains for xe-tank is script (200.1 weak / 55 fast), dominated by `cvDrawMover` (57.2 ms/s weak) — per-frame rotated-sprite canvas draws. In this sandbox those draws rasterize in SwiftShader on CPU; a real GPU executes them in hardware, and the composite stage reads 0 in every sandbox trace, so the GPU path is unobservable here. That is the mechanism statement for xe-tank's remainder: it is a software-raster artifact of the rig, not a page-side style/layout cost. fps 56.3 → 59.9 weak; deviation med/p90 0.044/0.097 → 0.039/0.081.

## Item 4 — DOM-mover floor (da-bong, dat-bom, day-hop, cuop-sao, chung-mot-than, ech-op)

Census, weak profile (style / layout / mutations per s, R105 → R106):

| game | style | layout | mut/s | fps |
|---|---|---|---|---|
| da-bong | 34.3 → **0.3** | 4.4 → 1.9 | 57 → **2** | 55 → 61.7 |
| ech-op | 27.3 → **1.4** | 28.4 → **2.5** | 107 → **3** | 57.5 → 62.1 |
| day-hop | 44.1 → **4.0** | 18.4 → 5.3 | 46 → **9** | 61.1 → 61.8 |
| chung-mot-than | 77.3 → **5.6** | 32 → 7.0 | 174 → **10** | 57.1 → 61.6 |
| cuop-sao | 34.2 → 28.3 | 24.3 → **7.3** | 99 → **18** | 60 → 61.2 |
| dat-bom | 55.5 → 38.7 | 9.3 → 8.5 | 27 → 26 | 59.6 → 60.5 |

Four of six are fully in the day-ra band. Two partials, named honestly:
- **dat-bom style 38.7** — the highest remaining RT style number. The bomb-preview write loop is dead (mutations flat at 26/s, mostly the netmeter), but the maze is a DOM grid whose cell classes flip on bomb/explosion state changes, and each flip recalcs against the grid's selectors. Improved from 55.5, not eliminated.
- **cuop-sao style 28.3** — layout and paint collapsed (24.3 → 7.3, 21.2 → 5) and the text loop is dead (99 → 18 mut/s), but a style remainder persists around star-state class changes.

## Item 5 — the three Round 105 wiggles, settled ×3 (fixes phase, re-confirmed by census)

- **ne-dan frozen 1 → 8.3%**: noise. Three repeat runs on the fixed build: 0–2.5%; census weak frozen worst-mover 8.3 → **0.8%**.
- **dat-bom devP90 0.163 → 0.234**: inside the old variance band across ×3 runs; census weak own p90 **0.162**, worst-mover p90 0.234 → 0.162.
- **da-bong fast devP90 0.151 → 0.243**: the elevation is **post-goal repositioning contaminating the sample** — at kickoff the engine teleports players to formation, the sampler scores the teleport as deviation (this census run shows the same signature: p90 = max = 3.003, the teleport distance, while the median stays at 0.074). Not a render defect; the partial render handled a goal→kickoff transition during the census/play samples with 0 page errors.

## Item 6 — soccer goal→kickoff partial render (Round 104 leftover)

The Round 104 residual was the full-page `render()` rebuild (18.7–32.8 ms JS) at every goal. The partial path is live for soccer only, opt-in, with full-render fallback. Exercised end-to-end in this phase: bot play in the census and play-pass samples produced goals + kickoffs on the new build with **0 page errors**, correct repositioning (the teleport signature above), and no double-draw (parity shot + play-pass health: movers 4, ready 4, twinVisible 0). Soccer weak census: style 34.3 → 0.3, mutations 57 → 2, fps 55 → 61.7, longtasks 8/max 78 → 3/max 92 (totals are session noise per R105's finding; the per-transition rebuild cost is what the partial render removes, and it no longer appears as a `render()` spike in the attr traces).

## Census after-table — all 25 games × both profiles

RT games, weak (R106; R105 in the item tables above where a game was named): fps 58.3–62.3 for all 16 (R105 range was 52.8–62.7; the bottom four — nguoi-que 58.3, xe-tank 59.9, dat-bom 60.5, den-lua-nuoc 60.6 — are script-bound at 4× throttle, style ≤ 13.6 except dat-bom 38.7 and can-goc below). Frames over the 6.9 ms proxy budget, weak: ≤ 1.7% everywhere except thu-thanh 3.8% and cuop-sao 2.9% (both script-stage, see items 1/4). Fast profile: fps ~62 everywhere, style ≤ 12.7, over-budget ≤ 3.2%.

Special cases, stated plainly:
- **can-goc** (untouched this round): style 35.5 weak in the **aim** phase — that is the aiming UI (trajectory dots + angle/power readouts updating while the player aims), not a mover path; fps 62, 0 longtasks, over-budget 1.4%. It is a turn-based artillery game; there is no per-frame mover cost to adopt.
- **cheo-thuyen**: style 16.4 / paint 15.1 weak — the boat is a single pct mover (R102) and the course is a wide scrolling field; unchanged by this round, fps 61.6, over-budget 0%.

TB games, quiet-phase cost (census tb mode): weak script 26–44 ms/s, style 5–8, layout 6–9, paint 5–18, mutations ~9–10/s — the ~9/s floor is the page's shared timers/netmeter, identical across all nine. Fast: script ~10 ms/s, everything else ≤ 4. Longtasks inside the weak TB windows (bot-think bursts at 4× throttle): co-hum max 225 ms, o-an-quan 163, co-caro 160 — recorded, not hidden; fast profile has zero longtasks in all nine.

## Host-run after-checks (rig host-run path, ×4 throttle, 12 s)

Worst census games re-checked in host-run rooms (host page + remote player, hostRun engaged, play phase reached):

| game | hrPump ms/s | localApply ms/s | advance ms/s | longtasks |
|---|---|---|---|---|
| thu-thanh | 58.7 | 33.5 | 21.3 | 1 (56 ms) |
| xe-tank | 49.9 | 31.8 | 24.2 | 1 (69 ms) |
| cuop-sao | 59.6 | 30.5 | 26.0 | 0 |

Reference: Round 102's post-fix day-ra/dat-bom/fly band was hrPump 53–60 ms/s. All three sit in that band. (Rig host-run uses the HTTP relay lane — no WebSocket in the rig; the live WS lane never carried the fetch cost, per R102.)

## Tap → effect latency, 9 turn-based games (corrected probe, real rendered elements, weak)

| game | target | click → mutation | click → paint |
|---|---|---|---|
| do-vui | quiz option div | 28.8 ms | 21.6 ms |
| ca-ngua | board cell | 38.6 | 42.2 |
| tien-len | card button | 86.9 | 20.0 |
| co-vua | board square button | 55.3 | 59.5 |
| co-caro | cell button | ~0 | 3.6 |
| o-an-quan | cell button | 29.1 | immediate |
| co-hum | board point (SVG g) | ~0 | 11.2 |
| chieu-tuong | board point (SVG g) | 93.9 | 101.8 |
| ma-soi | — | **unmeasured** | — |

All measured games ≤ ~102 ms at 4× throttle on real elements. ma-soi: during the discuss phase the host page exposes no actionable game element for the local seat (chat-only surface) — same gap as R105, recorded again rather than papered over. (The census tb-mode tap fell through to the chrome sound button for 8/9 games — the known invalid selector from R105; those numbers were discarded, only the dedicated probe's count.)

## Visual parity — screenshots viewed, 10/10 touched games (+ day-hop)

`after-<game>.png` in the evidence dir, each viewed in this phase: giu-vuong-mien (5 characters once each, crown on the holder, scoreboard crowns), thu-thanh (slime + shells + build pads + crystal, single draws), da-bong (ball + 4 players once each, both goals, full field), xe-tank (4 tanks + shells + hearts), ne-dan (laser + warning + 4 characters), cuop-sao (3 field stars + star counts), chung-mot-than (shared body + uncollected gem visible — the gem-display fix reads correctly), dua-may-bay (4 plane sprites, rings), ech-op (4 frogs on pads, spikes, HUD), dat-bom (maze, bombs with fuse badges, 4 characters), day-hop (crate + goal zone + 4 characters). No double-draws, no missing sprites, no new clipping.

## Battery — all green

local-test **706** · deep-drive **589, 0 failures** · discrim **PASS** (engine untouched; stickman airtime exactly 1875 ms, temple dx in tolerance) · hostile **125** · hostrun **39** · rtc **39** · ack **68** · spectator **108** · spectator-sweep **1714, 0 leaks** · telemetry **45 + 56** · edge-carry **20** (see flake note) · caro 34 · chess 21 · ctu 32 · hum 23 · oaq 27 · laser 21 · r100-clamp PASS · `node --check` clean on all sources, worker.mjs, and the page script as actually served by the rig.

Flake note: the first edge-carry run in the battery loop failed 3 assertions ("mid-air press carries and fires on landing"); two immediate full re-runs passed 20/20. The R106 delta is client paint path only and cannot reach the engine input buffer this suite tests; recorded as a timing flake with the green re-runs as evidence, not silently dropped.

## Real-key play pass (weak profile, all 16 RT games — superset of the 10 touched)

16/16 reached play phase, **0 page errors**, every canvas mover ready, visible DOM twins = 0 in every game (can-goc/cheo-thuyen report 0 movers — their mover families are outside the sampler's id set, a pre-existing harness structure already noted in R104; both were verified by their parity/census shots instead).

## Decisions taken in this round

- xe-tank's leftover is declared a **sandbox-raster artifact by mechanism** (above), not chased further in code.
- dat-bom's grid style remainder and cuop-sao's style remainder are **left as named residuals**, not silently absorbed: both games' felt-path costs (mutations, layout, paint, deviation, fps) are in class; the remaining style number comes from state-change class flips on DOM structures that are the games' boards, and re-platforming the boards onto canvas is a visual-parity risk disproportionate to a style-stage remainder at 60+ fps.
- Longtask totals were not used as verdicts anywhere (R105 proved them session-noisy); stage costs, mutations, deviation and over-budget share were.

## Bị quên / Chưa kiểm chứng được

- **144 Hz behaviour, real-GPU composite, real devicePixelRatio**: unprovable in this sandbox (rAF caps at 60 Hz, DPR is 1, composite reads 0 in every trace). The 6.9 ms figure is a proxy stand-in. **"Hết lag" is not claimed** — the user's felt verdict on their own machine remains the acceptance test.
- **ma-soi tap latency** on the host page during discuss: unmeasured (no actionable element exists on that surface/phase), same as R105.
- **Host-run magnitudes on a real network** (real WebSocket lane, real friend, WebRTC path): battery + rig-relay checks only; the sandbox has no WS in the rig and drops UDP.
- **Phone/APK surfaces** were not re-run this round; the APK loads the same page, but touch-path feel is unverified here.
- **dat-bom style 38.7 / cuop-sao style 28.3 (weak)** remain above the day-ra band as named residuals (mechanisms above); if the user's machine still shows judder in those two games specifically, the next step is board-to-canvas re-platforming, which this round deliberately did not do.
- **thu-thanh script 214.8 ms/s (weak)** is engine simulation under 4× throttle; whether it binds on the user's machine at real speed cannot be separated from the throttle proxy in-sandbox.
- The six-game R104 after-table caveat no longer applies (this round re-measured everything), but all census numbers are **single runs**; the round's own history says single-run longtask/deviation wiggles occur, and only the items settled ×3 above should be read as stable.
