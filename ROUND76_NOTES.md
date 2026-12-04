# Round 76 — Three live-play complaints: Cá Ngựa board size, hitbox truth, Đặt Bom escapes (2026-12-04)

Triggers (user, playing live): 17:35 "game đặt bom ấy cảm giác đặt bom kiểu gì cũng chết thế"; 17:36 screenshot "bàn cờ cá ngựa quá nhỏ, khó nhìn"; 17:39 "các bậc, các khối chắn chưa link được với nhân vật — chưa chạm tới đã bị cản, chưa nhảy qua đã chạm vào bậc"; 17:40 "đạn cũng thế chưa chạm tới người đã mất máu".

## 1. Cờ Cá Ngựa board (page.mjs, CSS only)
Root cause: `.ngrow .ngmid` width was calc(100vh − 215px) capped at 50%, and the board-game stage is NOT playhud, so the h2 + turn banner flowed in the page and ate ~90px of height. On the user's window (vh≈915) the board was ~700px.
Fix: float the title + banner over ngrow stages (new @media ≥1100px rules scoped `.stage:has(> .ngrow)` — the first attempt targeted #app.playhud and silently never matched, caught by a DOM probe: appClass was "wrap perf vin"), board width calc(100vh − 166px), max-width 58%. Measured on the rig: 834px at 1920×1000, 749px at 1920×915, board bottom inside the viewport in both (993/1000, 908/915). Viewed: title pill + banner pill across the top, board fills the frame.

## 2. Hitbox vs visual (independent audit, PIL-measured art + engine constants)
ROOT CAUSE (shared): movers were centred on the physics point as a WHOLE ELEMENT (sprite + name tag + hearts + damage % stacked in flow), so the visible body floated up to ~20px above the physics point. Platforms/blocks were always drawn at their exact physics rects — the mismatch was always the character/projectile.
Measured gaps (1500px field, 1u = 46.9px): temple feet hovered ~38px above surfaces (pool/step hits ~38px early — the user's exact complaint), stickman boots ~24px hover + bullets hit ~22px early (|dx|<1.0,|dy|<1.5 vs visual 0.52u), tank shells ~21px early from the side (SHELL_HIT_DIST 1.0 vs contact 0.55u) + hull offset 0.46u, Thủ Thành slimes 23–40px early on EVERY type (engine radii 0.45–1.6u vs 24–92px fixed sprites; boss drew as a plain red square — `.t-boss` background shorthand overrode its webp). Né Laze was fine sideways (mascot half-width 0.44u vs the 0.45 allowance) but 18px early from below due to the same stacking. All slime webps share one canvas geometry (body = 0.523 of canvas, centred — PIL-verified), so box width % = r × 11.95 makes the drawn body exactly 2r wide.
Fixes:
- CSS: `.ablob/.achar/.afrog .aname`, `.ablob .alives`, `.ablob .admg` are now position:absolute — the SPRITE centres on the physics point (same pattern .aplane already used).
- stickSVG 77→95px; charSVG 52×57→95×104 (figures now fill the 1.8u platformer box; physics untouched so jump/step tuning is unchanged).
- SHELL_HIT_DIST 1.0→0.75; tanks get their own slideCircle radius 0.65 via a new optional `rad` param on moveBlobsWalled (bomber/box keep 0.8).
- Fight bullets: hit box |dx|<0.55, |dy|<1.1 (engine2 fightBulletsTick).
- .aslime sizes are now % of field from the engine radii (basic 8.4%, armor/med 10.2%, fast 6%, small 5.4%, split/big 12%, boss 19.1% + its webp restored). Slimes are much bigger on screen — that IS their real size.
- NOT changed: day-ra separation/shove (audit flagged 34px of air, but it's a lunge-feel design point and the user didn't name it); fight melee range (lunge arc by design).
Verified by tour76 screenshots (temple feet on platforms, stickman boots on the ground, tank hull at blocks, slimes at full size, laser mascots centred) + full battery green.

## 3. Đặt Bom escapes (two independent Dijkstra sims agreed)
At the old spec (fuse 32 ticks = 2.0s, crates BOM_SOFT_P 0.78, STEP_Y = 9/16 × STEP_X): 46.7% of open cells had NO escape route within the fuse even with perfect instant play. Vertical escape was mathematically impossible (5u at STEP_Y = 53 ticks > 32). The bomb also gave no readability: no countdown, no blast preview.
Fixes (engine1/engine2/page):
- BOM_FUSE_TICKS 32→48 (3.0s); BOM_SOFT_P 0.78→0.50.
- Bomber-only square step: moveBlobsWalled gained `sqStep`; the bomber call passes it so vertical speed = horizontal (cells are 2×2u squares). Shared STEP_Y untouched for the other 13 games.
- Readability: the view now carries each bomb's blast cross (`cells: blastCells(room, b)`); the page draws it as a faint orange preview (.abpv) while the fuse runs + a seconds badge (.bsec) on the bomb.
- Post-fix sim (~/workspace/boottest/bomber-sim76.mjs): unwinnable cells 46.7% → 18.6% (the remaining pockets are genuine dead ends, now visible via the preview); straight escape needs 1875ms of the 3000ms fuse in both axes (18 ticks of slack).
- Tests updated per the test-update rule (user-ordered spec change): discrim-check bomb fuse 2000→3000ms; local-test chain-ripple window steps 16–19 → 23–26 + loop cap 24→32. The queued-layout crate assertion passed unchanged at 0.50 (its 0.1/0.99 queue straddles both densities).
- BUILD INCIDENT caught by the extracted-script gate: the first page build had a missing `}` in the countdown loop (5 opens / 4 closes on the line) → rig-served script failed node --check with "Unexpected end of input". Fixed before deploy; nothing broken shipped.
- Live verification after deploy: page byte-identical to rig (sha 4d1d6cc04b72); a live API-driven bomber game showed 46 soft crates (≈50% density) and a planted bomb with left=2688ms + 5 preview cells.

## Battery + deploy
local-test 699–700 ALL PASSED (count varies as documented), deep-drive 504/0, discrim PASS (fuse exactly 3000ms), laser 21/21, chess 21/21, hostile 105/0, probes 74/70/66/68 green, extracted page script node --check OK.
Deploy ad50d53d97694a1db12b55c00d840663, commit 806e9cd, build 8bbbd28658.
Feel verdict still belongs to the user playing live.
