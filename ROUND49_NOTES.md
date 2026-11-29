# Round 49 — 2026-11-29 (live build 3968bd7a64, deployment e96a0a0b37fb4eedbe4f3689bfc3c481)

User orders: (1) 23:03 "game đẩy ra vẫn bị lúc đẩy ra bị giật mất
hình người"; (2) 23:05 full player-perspective audit of every game:
extremely fun, extremely smooth, buttons exactly right, excellent
interface, NO overlapping content, more stages + extremely hard ways
to play, all three surfaces (desktop web, phone web, big screen +
phone controller) coordinating seamlessly.

## 1. Đẩy Ra push-out vanish — root-caused, fixed, re-proven

Staged-shove rig (rig-r49-shove.mjs): a real shove at the ring edge
produced a 11.13u one-frame render jump. Mechanism (proven by frame
trace): the engine ran shove-flight + ring-out + respawn inside ONE
tick — trackEnd ran before the ring-out block, which zeroed velocity
and teleported the blob to centre, so the view only ever carried the
end state. The victim vanished at the edge and popped at centre.
Round 36's intended materialisation (fxPop → .pop class → spawnPop
animation) NEVER ran during play: the perf blanket sets
`animation: none!important`, and the "exception" rule could not
revive a `none` animation — fxPop was dead code in perf mode.

Fixes:
- Engine: ring-out is now a visible fall. New ARENA_OUT_TICKS = 16:
  the blob freezes at its landing spot for 16 ticks with `b.out` set
  (lives decremented immediately), THEN respawns at centre (or is
  eliminated at 0 lives). Movement/contact/shove/bot targeting all
  skip out blobs. JSON-safe (plain number).
- View: `o: b.out?1:0` added to day-ra's INLINE blob builder in
  gameView (day-ra does not use blobsView — the first verification
  round failed for exactly this reason).
- Page: the dyn loop toggles an `out` class (scale .45, rotate −16°,
  opacity .35 via transitions, which the blanket does not strip).
  fxPop REWORKED to inline styles + transitions (same reason).
  predPadFor returns null for falling blobs (the victim's render had
  kept WALKING in the held direction during the fall, drifting up to
  2.72u from truth). lastSpd memory clamped to 0.6 (knockback
  displacements up to ~7u/tick are not self-speeds); in the predicted
  branch an axis whose latest anchor |v| > 0.6 follows the anchor.
- Re-proof (same rig): fall visible for exactly 60 frames (16
  ticks), respawn teleport is the ONLY big jump, max other jump
  0.07u, max divergence excl. respawn 0.20u, 0 off-ring/rocket
  frames, 0 page errors. Screenshots viewed: victim tiny/faded/
  tilted on the water outside the ring; respawn at centre clean.

## 2. Phone host view — real overlaps (screenshots beat the checker)

rig-r49-overlap reported all-clean on 21 games × 2 viewports while
its own phone screenshots showed blatant overlaps. Screenshots
govern; the geometry checker is not trusted for this class.
Confirmed + fixed (all in a ≤1099px / ≤820px CSS block in page.mjs):
- Title × banner garble on every field game below 1100px (the h2
  floats at ALL widths; .baloo only floats ≥1100px): stage gets
  padding-top 42px + min-height 0, baloo becomes a static pill.
- In-stage .scorebar (Chung, Thủ Thành) floated over the title:
  now static, stacked above the field, smaller chips.
- Dead letterbox: stage min-height 400px vs ~213px phone field —
  removed below 1100px.
- Tiến Lên panels overlapped each other + covered the table, card
  chips spilled, footer cut: panels 47vw/12.5px, bottom 46px (clear
  of the netmeter), .tlp chips 12.5px.
- Title shrinks to 16.5px/74vw (full "Chung Một Thân · Vòng 1/1"
  fits one line).
Re-shot and VIEWED: day-ra, chung-mot-than, thu-thanh, tien-len —
all clean stacks, no dead block, footers visible.

## 3. Phone player view — audited, clean

rig-r49-player.mjs: a 390×844 page joins as a remote player.
day-ra: mini-arena with all players + own blob labelled, DiscPad +
A ĐẨY / B Lướt (labels match the engine), lives line. tien-len:
own 13 cards tappable, Đánh bài button, turn banner, counts.
do-vui: answer surface present. No overlaps, no page errors.

## 4. APK audit — one gap fixed (APK v2.5)

gameScreen dispatch covers all 21 games EXCEPT co-vua, which hit
the bare "Đang chơi" fallback. Chess is browser-board by design;
the APK now has a chessInfo screen saying so (with the room code
and the live turn, incl. "là BẠN" when it's the phone owner's
turn). v2.5: versionCode 16, 86,517 B, sha256 f066836a…, Actions
run 46284507394. (Two failed builds first: a `NL` identifier that
is not a Java constant — the file needs literal backslash-n
escapes; fixed and rebuilt.)

## 5. Harder stages / hard variants — 11 appended, none shifted

All append-only; existing indices and every physics/discrimination
number untouched (discrim PASS, tank dx still measured on layout 0).
- day-ra var 5 'Bão lửa': ring −2.5, pillar 1.8, shrink every 16.
- ne-dan var 4 'Mưa tia': doubles from tick 0 at P 0.6, fast ramp.
- cuop-sao var 4 'Bão sao': storm (floor 4) from tick 0 + all drift.
- thu-thanh var 4 'Bầy đàn': DEF_MIX_SWARM on every wave, spawn ×0.78.
- dua-may-bay var 5 'Siêu bão': 20 storm clouds.
- da-bong var 3 'Siêu trăng': player gravity ×0.45, ball ×0.35.
- xe-tank layout 7 'Mê cung kép' (centre pair + gates + crates).
- dat-bom layout 7 'Chữ thập' (18 hard cells, spawns clear).
- nguoi-que layout 'Tháp xoắn' (zigzag tower, every rise ≤ 3.6).
- chung-mot-than maze 6 'Xoắn ốc' (spiral, passages ≥ 3.2).
- day-hop layout 9 'Đường hẹp' (par 36; probe-r47: goal ∩
  reachable 3.1×1.4, BFS route exists).
Rotation verified on the real page for day-ra: matches 1–6 cycle
Cổ điển → Vòng nhỏ → Trụ giữa → Trụ lớn → Chảo lửa → Bão lửa, and
the Bão lửa arena was screenshot-viewed (small ring + centre
pillar, correct geometry).
Games with no variant slot (temple, frog, rowing, cannon, quiz,
wolf, horses, tien-len, chess, crown) got none — temple/frog
routes are hand-proven; their Vàng tiers are the hard mode.

## Battery (final build)

local-test 700 (one rerun: the known soccer golden-goal flake),
deep-drive 504/0, discrim PASS, laser 21/21, chess 21/21,
hostile 105/0, probe-r47 ALL PASS, probe-r47b PASS, extracted
page script node --check OK. Live: /api/version 3968bd7a64,
live page sha256 == rig page sha256.

## Not verified here

How any of it FEELS on the user's machine (the fall animation,
the new hard boards in real play, phone panels with real thumbs)
— the user's verdict is the only one that counts, as always.
