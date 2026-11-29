# Round 41 — gameplay depth rebuild (user verdict 28/11 21:37: all games too simple/boring)

Spec: ROUND41_SPEC.md. Standing order: "càng giống tối đa càng tốt, cả cách chơi cả hình ảnh" + per-game character actions + pre-game how-to screen + discussion chat for discussion games + mouse controls on the big screen + ALL guide text effect-verified (21:43) + buttons must fit each game (23:23).

## Shared systems
- Pre-game guide screen for all 21 games (pickGame/unpick, Enter to start); guide content uses only effect-proven controls. One real text bug found: Căn Góc card omitted X flip — fixed.
- Mouse on big screen drives first keyboard seat: click = A, right-click = B; Căn Góc mouse aim via engine setAim (rig-measured exact: angle 34 / power 67).
- Character pose framework in writePos: run cycle / air / fall / dash from real rendered motion, facing flip on inner svg. No CSS animation (perf-safe).
- Ma Sói discussion chat: engine already had it (discuss-only, dead = read-only, 60-char cap). Prominence pass: labelled chat panel on the big screen (empty-state hint, last 10), phone panel wrapped the same, and the host's own seat panel gained the missing chat input (myChatSend relay + focus preservation existed with no UI). Enter sends. Verified by screenshot r41-wolf-chat.png.

## Wave 1
- Giữ Vương Miện: Bloop numbers ported — holder speed 0.85, +1 pt/s, RUSH ×2 from 70%, holder cannot shove, shove cd 21 (14 in rush), knock-off fly 6.4×3.84, loser-only lockout 0.8 s. Variants retired.
- Đố Vui: every 4th question ×2 (final round excluded), reveal shows per-option distribution + rank deltas.
- Đặt Bom: item economy — soft blocks drop flame/bomb/speed (35%), per-player stats (range cap 6, bombs cap 4, speed cap 1.36), bombs carry planter's range, chains ripple +2 ticks, bots hunt items.
- Xe Tăng: ricochet shells (true-angle bounce, die after 6 bounces / ~4 s), owner killable after first bounce, max 5 live shells per tank.
- Chung Một Thân: Bloop port — 15 stars early win, tiers 15/10/6, 3 mazes, wall crash −1 star with blamed seats named, leg-owner rotation every 20→14→8 s.
- Người Que: 5-weapon rain (sword, pistol, shotgun, heavy, grenade) with weighted spawn; empty gun stays in hand — A = butt strike, X = throw the gun.

## Wave 2
- Đẩy Ra: committed lunge shove (whiff can throw you out), knockback scales with victim's ring distance.
- Né Laze: parallel-pair and cross patterns, bonus star (+1 life, every ~15 s), BÃO LAZE final 15 s.
- Cướp Sao: gold stars spawn far from the leader, MƯA SAO final 20 s (floor 4 normals). Carry-and-bank deliberately NOT taken (would replace a user-verified game).
- Ma Sói: Hunter role (rooms ≥7) — one final shot on death (dawn or execution), 20 s phase, full view/page wiring.
- Tiến Lên: THỐI penalties settle when the first player goes out — red heo 30, black heo 15, quad 40, double-sequence 40; pool goes to the winner.
- Đẩy Hộp: 6 layouts with par times, +50 per par beaten, deadlock detection (5 s cornered) + team mercy reset (all humans hold X 1 s, −10 s).
- Chèo Thuyền: synchrony — two rowers within 120 ms on one beat = ×1.5; NƯỚC RÚT final 20% widens the beat window ×1.35.
- Thủ Thành: 6 Bloons-style waves (fast/armor/split/ghost/boss 14 HP), shared xu economy, build/upgrade turrets (gun/cannon/ice) on 4 pads with X, ghost visibility windows gate shell hits.
- Đền Lửa & Nước: pushable crate that can hold a gate button down (templeCrateStep; name collision with frog crateStep found by probe).
- Đại Bác Căn Góc: 5-kind weapon hand (std/cluster/dig/dirt/mega with ammo), fall damage, sudden death from turn 13 (−5 HP/turn).
- Cờ Cá Ngựa: capture and home-arrival grant an extra roll; two-horse blockade blocks landing and passing.
- Cờ Vua: material-difference display (rest of the spec list already existed).
- Đua Máy Bay: rubber-band catch-up (deficit >8 → ×1.06; leader ≥7 gates → ×0.97), 3 boost rings, live positions, gold gate ring for final 3.
- Đá Bóng: goals ×2 in the final 25 s, golden-goal overtime on a tie, header-goal callout.
- Ếch Ộp: last fly of each chamber is golden — eating it restores 1 team heart. (Spec §20 premise was wrong for this game; only the additive piece taken.)

## Button audit (user order 23:23)
All 21 games × 3 surfaces checked against actual engine pad reads.
- Đặt Bom: dead B removed (web + APK); card text fixed.
- Đại Bác: Y ĐỔI ĐẠN added to the web phone pad (rig-verified: Y press cycles std → cluster); APK aim screen gained the 5-weapon row with live counts.
- Người Que phone panel: weapon line no longer calls shotgun/heavy/grenade "bare hands"; help covers burst + throw.
- Đẩy Hộp phone help: team X reset mentioned.
- APK: Né Laze A relabelled ĐẨY → NHẢY (+hint), Thủ Thành X XÂY THÁP added, Đẩy Hộp X ĐẶT LẠI added, Chung Một Thân dead A/B removed.
- APK controller v2.2 built (86,517 B, sha256 34acc3a5…), user must uninstall the old one first if signature complains.

## Verification
- Standard battery green at every deploy: local-test (699 asserts at final), deep-drive 505/0, hostile 105/0, discrim 7 PASS, laser 21/21, chess 21/21.
- Per-slice engine probes in ~/workspace/boottest/probe-*.mjs proved each new mechanic with exact numbers; rig scripts proved guide, mouse aim, poses, wolf chat, button changes.
- Screenshots: nay-party-shots/r41/ all 21 games in real play + r41-wolf-chat.png + r41-guide-can-goc.png, viewed personally.
- Final live build: 38b71e3736 (deployment fe74c71a3ded4f76bcea335e9c630387), commit d859304.

## Deliberately deferred (honest list)
Tank round structure/maze-gen/weapon crates; bomber kick/sudden-death/skull/kill-feed; stick hazards/rounds/headshots; chung hazards/gold stars/end callouts/coloured legs; quiz question variety; wolf narrator cards/vote drama/ghost hints/MVP recap; box 2-crate layout + push preview; dodge near-miss/tracking beam; sumo round structure; chess party clock (deliberate — 120 s/turn idle rule is the party adaptation); soccer ball variants. Canva art: mascot/portraits/lobby background — login unblocked 29/11 (Environment 2), work in progress.

## Standing caveat
Nothing here proves the games feel good on the user's own machine. Their play verdict is the final one; rounds 22–41 feel remains unconfirmed by the user.

## Canva art integration (29/11, build 8d9cec847b)
All 29 assets generated in the user's Canva Pro (Magic Media, flat style, no text): mascot, 21 game cards, 6 wolf portraits, lobby background. Originals in art-src/ (PNG), served as WebP (720px, ~888 KB total) from the public repo under art/ via raw.githubusercontent URLs; every <img> carries onerror removal so a failed file never breaks layout. Placements: chooser cards (top art), guide screens (art under the title), home (lobby banner + mascot above the logo), wolf role chips on both phone panels (round portrait under "Vai của bạn"). In-arena art stays code-drawn per the standing agreement. Rig-verified with request interception (sandbox Chromium has no internet): home/chooser/guide screenshots viewed; all 21 card images loaded. Side find: GCOLORS had NO 'ne-dan' entry — its chooser card rendered white-on-white; added '#7C3AED'.
