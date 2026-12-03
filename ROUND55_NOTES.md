# Round 55 — dead stationary presses + all-21-game visual/text sweep

Live build `570ac9f91b`, deployment `847b3ba0b0824ae4aa1a6e5198293f6b` (2026-12-03 ~00:05 +07).
Live page byte-identical to the rig-verified page (sha256 fda014c4f1110485 both sides).

## Trigger

User 2026-12-02 23:54: the 5 screenshots were SAMPLES — all 21 games share the faults;
keyboard schemes "don't match the instructions and can't be used in-game".

## Investigation result on "buttons can't be used"

- All 4 schemes' HELD movement keys verified working in-game (r54-schemes).
- The "eaten sub-tick tap" hypothesis was DISPROVEN: engine harness probe54-tap showed
  shoveCd firing on sub-tick taps; the first page probes measured lunge = 0 only because
  the test blob stood at the ring edge / stood still (see below). Instrument artifact.
- REAL defect found: in day-ra, a shove or dash pressed while STANDING STILL did
  literally nothing (lunge/dash direction came only from the currently held direction),
  while the game's own tip promises "xô hụt cũng lao người về phía trước". A stationary
  press spent the cooldown and moved 0.00u — the press reads as dead.

## Engine fix (engine2.mjs, simulateTick — day-ra only)

- Blobs remember their last movement direction (`b.dirX/dirY`, set in the movement loop).
- Shove with no direction held and no foe in reach now lunges toward facing
  (or toward ring centre before the first move). Stationary dash likewise.
- probe54-tap after fix: stationary tap AND hold both lunge 1.20u; shoveCd fires.
- Battery after the engine change: local-test 699 PASS, discrim PASS, laser 21/21,
  chess 21/21, hostile 105/0. rig-local-all FLAGGED 0. Page script node --check OK.

## Text fixes (page.mjs) — shared text must never name a pad key

- ne-dan stage banner: "bấm A để NHẢY qua" → key-free "NHẢY qua".
- ma-soi stage hints (night + vote): named abstract Y/A → key-free, pointing at the
  seat's own panel where the real keys are written.
- ma-soi panel pick footer: "· A: xác nhận" escaped lkLocalizeKeys (its regex needs
  "phím A") → changed to "· phím A: xác nhận"; verified live in panels as
  "phím F: xác nhận" (WASD) and "phím X: xác nhận" (arrows).
- GUIDE tips thu-thanh / nguoi-que: "bấm X" → action names (nút XÂY / nút ĐÒN MẠNH).
- Lobby seat-card scheme summaries: mapping-table language ("WASD · A=F B=G X=Q Y=E")
  → plain language ("WASD: di chuyển · F G Q E: các nút hành động", etc.).

## Visual sweep — all 21 games screenshotted mid-play (r54-sweep-*.png), viewed one by one

Fixed:
- do-vui: quiz stage ended under the answers leaving ~45% of the TV empty beige.
  `.stage.g-do-vui` is now a flex column with min-height calc(100dvh - 178px) and the
  answer grid stretches (grid-auto-rows: 1fr). Verified: stage 722px of 900px viewport,
  screenshot shows full-height Kahoot blocks.
- cheo-thuyen: `bg-cheo-thuyen.webp` existed in art/ but was never displayed (no CSS
  used it — same failure class as the Round 45 soccer backdrop). `.water` now uses it
  under a dark overlay. Verified by screenshot (river art with current streaks).
- xe-tank: cover blocks were flat grey steel slabs clashing with the illustrated
  battlefield → sandbag-tan gradient blocks matching the backdrop's sandbags.

Checked clean: day-ra, cuop-sao, ne-dan, giu-vuong-mien, dat-bom, nguoi-que (Round 54),
da-bong (Round 54), can-goc, thu-thanh, ma-soi, ca-ngua (Round 54), tien-len,
co-vua (Round 54), chung-mot-than, day-hop, den-lua-nuoc, ech-op.

Noted nits, not fixed: fly planes spawn partly under the corner panels for the first
moment; tien-len's last log line is half-clipped at the stage's bottom-left under the
Phím 1 panel.

## Still owed

- The desync measurement (user's diagnosis 2026-12-02): rendered position vs engine-true
  position at the same wall-clock instant on the local path; FPS is not evidence.
- User's felt verdict on their own machine remains the only final verdict.
