# Round 53 — Full per-game GAMEPLAY audit (2026-12-02)

Trigger: the user rejected Round 52's motion-only audit — "check từng game
một... cách chơi, vận hành... nó cứ bị thiếu" and "check càng kỹ càng tốt,
lâu cũng được chứ đừng làm nhanh vù vù mà vẫn sai". So this round played
every game end-to-end and verified EVERY mechanic the game's own GUIDE
promises, by effect: buttons by what they do to the engine, phases, special
events (storms, items, variants, sudden death, tiebreaks), scoring
arithmetic, win AND lose paths, match end and rematch.

Method per game: a page rig on the real local rig page (local mirror, real
keyboard events, screenshots) + a deterministic engine probe with a fake
clock for the mechanics a page rig cannot stage precisely. Checklist:
ROUND53_CHECKLIST.md — 94 items, all checked with evidence notes.

## Result: 20 of 21 games were already operating exactly as promised.
One real defect found and fixed — in Né Laze (ne-dan):

* Vertical escape speed: dodge movement stepped y at STEP_Y (0.094/tick)
  while every other arena game effectively escapes faster. Clearing the
  1.0u hit band of a centred horizontal beam took ~11 ticks ≈ the entire
  12-tick warning, so centred beams were practically unescapable by
  running (only jumping helped, and only vs low beams). Bots on Khó died
  in 36–48s; the storm phase (tick 1440) was never reached in real play.
  Fix: dodge now steps y at STEP_X like x.
* Spawn cadence softened so a good run can reach the finale: classic gap
  max(20, 34 − 2·⌊tick/260⌋), doubles from tick 480 @0.4, parallel pairs
  from tick 900 @0.25, crosses from tick 1100 @0.25, targeted spawns
  0.55 → 0.4. After the fix Khó-bot matches run 55–88s, deaths come
  later, and the storm zone is reachable; heal stars extend human runs
  further (bots deliberately still don't chase stars).

Everything else verified working by effect, including the easy-to-miss
ones: soccer golden-goal overtime (a tie NEVER ends the match), bomber
chain ripple ~120ms and doom rings, tank self-kill by own ricochet after
a bounce, cannon fall damage exactly (drop−3)×8 and the turn-13 death
hour, chess idle auto-move at 2:00 and promotion choice, Tiến Lên THỐI
settlement to the point (360/170/70), Cá Ngựa third-six forfeit and
blockades, Ma Sói full night/day cycle incl. guard-repeat rejection and
the hunter's dying shot, Đẩy Hộp solo-push impossibility and the X-hold
crate rescue at −10s, Chèo Thuyền sync pairing within 120ms, Đền crate
holding a gate button hands-free, Ếch Ộp passenger dying with its
carrier for ONE heart.

## Instrument lessons (rigs wrong, product right — again)
* View field names differ per game (soccer score = v.scoreboard; fly
  progress = p.gates count; defender facing = g.facing).
* layoutName is meaningless during the countdown; wait for the game phase.
* Conditioned rate metrics lie — accumulate Σpoints/Σtime per phase.
* A respawning victim teleports: attribute kills by LAST KNOWN position.
* trackEnd rewrites vx/vy as per-tick displacement — never read velocity
  right after a staging teleport.
* Edge systems need a released tick between presses.
* A leaked entity leaves its array — re-grab fresh references.
* Long waits inside a probe let the live game act — snapshot at fire time.
* The rowing beat COUNTER in the view flips ~280ms late on a slow box;
  players follow the rAF-interpolated beat ring / glowing button, which
  are timestamp-accurate. Tapping on the counter = guaranteed splashes.
* Frog staging: centre height is 6.6 (PLAT_HH 0.9); staging at temple
  height buries the body and platStep ejects it sideways out of the arena.
* Chess input for local/host seats lives on the big board by design
  (host stage renders it playable for the seat to move) — e2→e4 by click
  proven; the seat panel is header-only, same as pad games.

## Verification
* 21 page rigs (r53-*.mjs) + 15 deterministic probes (probe53-*.mjs),
  all PASS, zero page errors.
* Full battery green: local-test 699 assertions, deep-drive 504/0,
  discrim PASS, laser 21/21, chess 21/21, hostile 105/0,
  probe-r47 + r47b PASS, rig-local-all FLAGGED 0, page script node --check OK.
* Deployed: commit 6d63c20, deployment 690ab44d4d1d4c838c43d97d257d938b,
  build 035a025176. Live page sha256 == rig page sha256 (7e05d6f51a39fe12…).
  Live API match of ne-dan started and spawned lasers.
* NOT verified here: the feel of the rebalanced Né Laze on the user's own
  machine — that verdict is theirs, as always.
