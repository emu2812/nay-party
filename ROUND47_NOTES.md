# Round 47 — more boards, interesting terrain (user order 2026-11-29 16:46)

"Tăng thêm các màn chơi, chọn địa hình cho thú vị" — 17 new boards/variants across 12 games, all appended at NEW indices (existing boards/tests never shift; rotation reaches them on rematches in the same room).

## New boards

- **xe-tank** (5→7): L5 "Chữ Thập" — plus fortress at centre, corner stones, 2 crates. L6 "Hai Hào" — two trench walls with centre gates, three horizontal bands.
- **dat-bom** (5→7): L5 "Kim Tự Tháp" — diamond ring of pillars around the centre (diagonal gates) + corner pillars, 16 hard cells. L6 "Hành Lang" — two corridor walls with centre gates + 3 mid posts, 23 hard cells. Spawn cells verified hard-free.
- **nguoi-que** (4→6): L4 "Tháp Đôi" — twin platform towers + centre stage/perch. L5 "Cầu Vồng" — rainbow arc to a centre peak. Every platform proven reachable (rise ≤ 4.2 = jump apex, gap ≤ 5.2) by probe.
- **chung-mot-than** (4→6 mazes): M4 "Cột So Le" — two offset columns force an S-route. M5 "Ốc Đảo" — three-sided island vault, open on the right.
- **day-hop** (7→9): L7 "Chữ Z" (par 44) — two long bars, alternating end gaps, crate rides three lanes. L8 "Đảo" (par 30) — centre island block + side posts, goal at the top.
- **day-ra** (4→5 variants): V4 "Chảo Lửa" — mid-size ring (R0−1.5), thin centre pillar (1.8), fast shrink (20). View now also names variants 1–3 (Vòng nhỏ / Trụ giữa / Trụ lớn) — day-ra never had a layoutName before.
- **ne-dan** (3→4): V3 "Song Tia" — double beams from the first spawn (dblAt 0, dblP 0.35), classic cadence/warn.
- **cuop-sao** (3→4): V3 "Sao Trôi" — EVERY star drifts on a circular anchor (var 1 drifted gold only); spawnStar anchors all stars, the tick drift branch admits normal stars on var 3.
- **thu-thanh** (3→4): V3 "Slime Tách Đôi" — DEF_MIX_SPLIT (40/20/40 basic/fast/split) replaces the wave table; splits flood from wave 0 (probe-verified).
- **dua-may-bay** (4→5): V4 "Mây Dày" — 16 storm clouds (was max 13).
- **da-bong** (2→3): V2 "Mặt Trăng" — player gravity ×0.6, ball gravity ×0.5 (vy slope measured 0.0225 → 0.0112/tick).

## Shipped bugs found by the route audit (Đẩy Hộp) — fixed

The new-board work required a crate-route audit (BFS over the crate's real movement model). It caught THREE defects in boards shipped since Round 41/42:

1. **Layout 4 goal unreachable**: goal band y ∈ [−9, −6.75] but the crate centre caps at |y| ≤ 6.6 (FIELD_HH = 9 → CLAMP_Y 8.2 − crate R 1.6). Goal moved to y −8.2.
2. **Layout 5 crate wedged at spawn**: crate spawned at (−14.5, 7) — outside its own push clamp (13.6) AND overlapping its wall's collision radius (dist 1.5 < 1.6). Crate moved to (−13.4, 7); the wall became a shelf at (−10.5, 3.6) that the bottom lane passes under (inflated bottom 6.05 < 6.6); goal band widened (−8.8 → −8.4).
3. **Layout 6 sealed + goal unreachable**: the three walls' inflated zones joined into one barrier (no crate crossing existed), and its goal band [6.8, 9] sat beyond the 6.6 cap. Bottom post shortened/moved (2, 1.2, 0.9×3.4) opening a slot under it; goal moved to y 4.6.
   New layouts 7/8 got the same audit (goal bands widened to −8.2). A goal-band assertion (goal ∩ crate-reachable field ≥ 0.3 × 0.3) now runs in probe-r47 for ALL 9 layouts.

Lesson recorded: box geometry must be audited against FIELD_HH = 9 (crate centre |x| ≤ 13.6, |y| ≤ 6.6) — not the 19.2-tall arena view. Pars/layouts that "look right" on the render can be off-field in the sim.

## Latent crash fixed (Đặt Bom doom rings)

deep-drive flaked once: `g.doomSet.has is not a function` in a long @max bomber match. Root cause: `g.doomSet` was a JS **Set** stored on game state; a JSON save/restore (DO hibernation, reproduced deterministically in probe-r47b) returns it as `{}` and the tick crashes. It was the only Set/Map on game state. Replaced with a plain object map `g.doomMap`. probe-r47b: restore at tick 1312 with 44 doom cells → rings keep landing to 100 cells, no error.

## Verification

- probe-r47 ALL PASS: every new board materialises with the right name (view.game.layoutName), tank spawns no worse than the shipped baseline, bomber spawns hard-free, fight platforms reachable, box BFS routes + goal bands + real 2-human push tests on the fixed layouts 5/6 (crate moves 1.2u+/2.26u), moon-gravity slope, steal-3 drift anchors on normal stars, defend-3 splits in early waves, fly-4 = 16 clouds.
- probe-r47b PASS (doom restore).
- Battery: local-test 699, deep-drive 504/0 (the earlier doom flake explained + fixed), discrim 7 PASS, laser 21/21, chess 21/21, hostile 105/0; extracted page script node --check OK.
- Screenshots personally viewed: tank 5 (plus fortress renders), bomber 5 (diamond ring), bomber 6 (corridor walls + gates), fight 5 (arc + peak), chung 5 (island vault), day-ra 4 (centre pillar in the ring) — all in ~/workspace/nay-party-shots/r47/, board names confirmed live in the page for all 9 forced boards.
- Deploy: commit 3c77746, deployment 7fd26c8d; live build 0d9288545b; live page sha256 == rig page sha256.
- Not verified here: how the new boards FEEL in real matches (user's verdict), and box layouts 7/8 in a rendered page (they load by delivery count inside a match; geometry + loading proven at engine level, rendering uses the same view path as layouts 0–6).
