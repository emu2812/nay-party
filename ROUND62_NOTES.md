# Round 62 — Tiến Lên bấm chuột/cảm ứng + Đại Bác làm lại kiểu Gunny

Trigger: user 2026-12-03 19:13 "game tiến lên cho nút chuột bấm cho dễ hoặc chọn cảm ứng điện thoại", then a screenshot of Đại Bác Căn Góc: "game đại bác căn góc cực xấu các nút cực khó chơi", then "game đại bác này phải giống như game gunny ấy".

Live: build `e550cea87a`, deployment `0106304ea458411b9644ae22516f954f`, live page byte-identical to rig page (sha256 `b0944308e738388b` both sides). Git `8e05cc8`.

## Tiến Lên (page.mjs only)

- Audit: phone player view and host #myseat panel ALREADY had clickable cards (tlHandHTML/tlBtnsHTML, 'tl'/'myTl' prefixes). The only non-clickable surface was the big-screen local-seat panel: display-only `<span class="tlp">` chips + keyboard cursor.
- Panel hand chips are now `<button class="tlp">` (data-cmd lkTlCard, data-seat, data-i) sharing the keyboard's `stl.tlSel`; clicking also moves `st.tlCur` onto the clicked card. On the seat's turn the panel shows Đánh (N) / Bỏ lượt / Bỏ chọn buttons (lkTlPlay/lkTlPass/lkTlClear in GAME_CMDS + runCmd). CSS: `button.tlp { pointer-events: auto; ... }`, `.lpanel .tlbtns`.
- Verified by real clicks (probe62 Part A, 7/7): card click → .sel; Bỏ chọn clears; Đánh plays (hand 13→12); Bỏ lượt passes.

## Đại Bác Căn Góc — Gunny-style rebuild

Engine (engine2.mjs, additive only):
- `v.aimDots`: predicted flight of the current aim during the aim phase, integrated with the same BALLISTICS constants and sub-step order as simulateShellTick (terrain stop included). Public like the aim itself.

Page (page.mjs):
- Scene: SVG sky gradient, sun, clouds, two layered hill silhouettes, terrain as corner-point RAMPS (smooth hills; tanks still placed from engine y so ramps never float them) with a dirt gradient body, a brown shade line and a grass-gradient rim — replacing the flat #3E6B35 stepped slab on #0E2233.
- Tanks: treads + wheels, coloured hull with a face (eyes follow facing), dome, barrel (id barrel-<seat>, pivot moved cy−4 → cy−6; patchPositions updated to match), muzzle (muzzle-<seat>), HP bar, name. Turn furniture: dashed ground ring, ticked angle gauge arc with a riding dot (aimdot-<seat>), overhead ▼ arrow. Aim dots polyline (id aimdots) refreshed per view apply in patchPositions.
- Controls, local panel (new lkPanelBody can-goc branch): angle/power steppers ±1/±5 (lkAim → setAim), weapon chips with ammo (lkWeapon → setWeapon), ⇋ Đổi hướng (lkFace), big red 🔥 BẮN (lkFire = a 110 ms pad-A pulse through sendLocalPad, so the edge queue carries it on mirror and server alike). Waiting/dead/shell states get one-line panels.
- Controls, phone: stepper row + ⇋ Hướng under the angle/power readout (aimStep/aimFace → setAim via act).
- Mouse aim REWORKED from hover to DRAG: the old hover handler re-aimed on ANY pointermove (no bounds check), so travelling across the stage to the panel buttons wrecked a set aim before BẮN could be clicked — proven by probe62's first run (45→33, 60→31). Now: stage press starts MS.dragAim (never fires on the way down, mouse and touch alike), drag moves the aim, release ends it, and only a press released WITHOUT dragging fires (pulse in the pointerup handler). GUIDE mouse text + panel footer updated to "Kéo chuột…".
- CSS trap hit and fixed: the pad `.abtn` rule (82 px circles) sits LATER in the sheet and silently overrode the new control buttons — renamed the new class to `.aimbtn` (with `.onlight` variant for the phone's light background).

## Verification

- probe62.mjs: 23/23 PASS (Tiến Lên clicks 7/7; host cannon: steppers 45→50 / 60→59, weapon chip, flip, drag-aim flips face without firing, plain click fires, BẮN button fires, aim dots present; phone steppers + flip). probe62b.mjs isolated the drag mechanism during diagnosis.
- Screenshots viewed by the agent (nay-party-shots/r62/): cangoc-aim.png (Gunny scene + compact panel), cangoc-mouseaim.png, cangoc-shell.png, cangoc-phone.png.
- Battery: local-test 698 ALL PASSED, discrim PASS, laser 21/21, chess 21/21, hostile 105/0, deep-drive 505/0, probe53-cannon 13/13, probe-r47 ALL PASS, probe-r47b PASS, rig-local-all FLAGGED 0, extracted page script node --check OK.

## Not verified here

- Physical touch feel on the user's phone/laptop (drag-aim with a real finger) — the user's check.
- Round 61 input-buffer verdict still pending from the user.
