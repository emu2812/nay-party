# Round 75 — Mode-clarity + full visual audit (2026-12-04)

Trigger: user 08:27 "check cực kỹ lại xem các chế độ chơi đã hợp lý rõ ràng chưa, ngoài ra xem kỹ giao diện bố cục màu sắc đã thú vị dễ nhìn chưa" + 08:29 "của từng game và tất cả mọi game".

## Method
Screenshot tour on the rig (tour75/tour75b/tour75c in ~/workspace/boottest, shots in ~/workspace/nay-party-shots/r75/): home at desktop + phone widths, all four host lobbies, player views (online own desktop, TV ctrl phone, mix own + mix ctrl phone), the Xe Tăng guide card, and an in-action stage shot of ALL 21 games. Every shot viewed by the agent; defects fixed, then re-shot and re-viewed.

## DEFECT 1 (real, modes): lobby shape keyed off session flags, not the room
Tour75's hand-injected host sessions (no S.phoneMode/S.kbRoom/S.mixRoom flags) rendered the TV lobby for online and kb rooms — giant code, QR, green host box in an online room. Real-world path: a host reopening a room in a fresh tab (session flags lost) gets the wrong lobby furniture. Round 68 already made the ROOM carry `mode` and buildView sends `view.mode`.
FIX (page.mjs render() head): on every host view, sync `S.phoneMode = mode==='online'`, `S.kbRoom = mode==='kb'`, `S.mixRoom = mode==='mix'` from `S.view.mode`. Verified: flag-less sessions now report {online: phone=true, qr=false}, {kb: kb=true, qr=false}, {mix: mix=true, qr=true}, and the re-shot lobbies match their modes.

## Visual fixes (all CSS/text in page.mjs, all re-shot and viewed)
1. Stage title: `#app.playhud .stage > h2` had z-index 8, same as the centre .baloo banner, and no background — long titles slid UNDER the banner (Xe Tăng "Vòng 1/1" tail hidden), Đại Bác's title was white-on-white sky (only "Đạ" visible), Giữ Vương Miện's title was low-contrast on the gold pillar. Now: dark pill (rgba(10,12,28,.55), radius 999) + z-index 10. All three games re-shot: titles fully readable.
2. Đá Bóng ball: black ball art on the stadium art's near-black pitch band = nearly invisible. `.sball` now has a white radial halo (radial-gradient white 52% → transparent 70%). Re-shot: ball pops clearly.
3. Cờ Vua board overflow: wrapper was min(100%, 82vh, 940px) — at 950px and 720px viewport heights the board's bottom rank slid under the fixed seat panel + netmeter. Now 70vh: at 1280×720 the full board fits, rank 1 clear, netmeter below the board edge; at 1080p the board is still ~756px.
4. Chung Một Thân "stray dark boxes": NOT stray UI and NOT in the art — they are `.ablock.hedge` maze walls (DOM probe: elementFromPoint hits .afield because the scorebar is pointer-events:none; the walls are afield children). Their flat #1E5631 fill read as empty panels. Now #256B3D + leaf-speckle radial gradients — re-shot reads as foliage blocks.
5. Đẩy Hộp walls `.awallseg`: flat near-black #3A2C1D bars clashed with the illustrated warehouse. Now wood planks (#8A5A33 + repeating plank lines + #5B3A1E border, same language as .ablock.soft).
6. Chèo Thuyền river: the art HAS green banks, but `.water` used background-size:cover → banks cropped out on wide fields, leaving flat blue (the emptiest-looking stage). Now background-size:100% 100% + overlay lightened .30→.10. Re-shot: banks + trees visible top and bottom, boat sits in the water above the lower bank.
7. Home mode tiles: all five were identical cream. Each icon now sits on a per-mode coloured disc (TV #D8ECFF, KB #DDF3DC, online #E6E1FF, phone #FFE0EE, mix #FFE9C4) via .mt-tv/.mt-kb/.mt-on/.mt-ph/.mt-mx.
8. KB lobby bottom chip: fell through to the generic "(điện thoại hoặc bàn phím)" text. Now has its own S.kbRoom branch: "Cần ít nhất 1 người chơi — thêm ghế phím ở các thẻ ghế phía dưới".

## Per-game stage verdicts (from the tour shots)
Good as-is: Đố Vui (Kahoot blocks, cleanest), Đặt Bom, Ma Sói, Tiến Lên, Cờ Cá Ngựa, Ếch Ộp, Đền Lửa & Nước, Thủ Thành, Người Que, Né Laze, Cướp Sao, Đua Máy Bay, Đẩy Ra. Fixed this round: Xe Tăng (title), Đại Bác (title), Giữ Vương Miện (title contrast), Đá Bóng (ball), Cờ Vua (fit), Chung Một Thân (hedges), Đẩy Hộp (walls), Chèo Thuyền (banks). Player lobby views (online own, mix ctrl with the pref switch) verified clean; online lobby (fixed) = link first + mini code, no QR/box; KB lobby = mini code, keyboard-only host box.

## Battery + deploy
local-test 699 ALL PASSED (one crash at :2733 in the combined run = the documented soccer golden-goal harness flake; standalone rerun green), deep-drive 504/0, discrim PASS, laser 21/21, chess 21/21, hostile 105/0, probes 74 ALL PASS, 70 13/13, 66 8/8, 68 8/8, 62 23/23, extracted page script node --check OK.
Deploy f4561f102fd34f6782fa2fc29be70364, commit c43c461, build 2ea97e76d0. Live page byte-identical to rig (sha c9ab4a8b6503), live /qrcode.js identical to vendored lib, markers live (qrImg, mt-tv, 70vh, ball halo).
