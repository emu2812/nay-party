# ROUND 85 — 4 new games + tilt control + APK v2.8 (2026-12-06)

User orders: add Co Caro + O An Quan (20:57), then Co Hum + Co Chieu
Tuong (21:07), Bloop-style tilt control (21:13), in-app APK update
button (21:15). Built by a delegated agent, reviewed + deployed by
the main agent (screenshots viewed, battery re-run independently).

## Web — catalog now 25 games (build 2c650cc6d3, commit 92c00a7)
- co-caro: 15x15, X first, run >=5 wins (overline counts, full run
  highlighted), draw at 225, bot win/block tiers, 2-min auto-move.
  caro-check 34/34.
- o-an-quan: ring idx 0 left quan, 1-5 top (seats[1]), 6 right quan,
  7-11 bottom right-to-left (seats[0]); sow through quan cells,
  relay, empty-then-filled chain captures incl. quan; auto re-seed
  (pile dan < 5 ends the game); finish collects own-side dan only,
  dan in quan cells scores for nobody, quan = 10. First-move trace
  hand-verified. oaq-check 27/27 (end totals 32 vs 8 case exact).
- co-hum: 45-point graph (25 grid + 16 centres + 4 pen), 16 linh on
  centres, hum on pen centre; linh side moves first; hum single
  jump capture, wins at 8 captures; linh win by trapping; 300-ply
  draw. hum-check 23/23. VARIANT FLAGGED to user.
- chieu-tuong: 5x5 points, ortho + both diagonals; 1 tuong + 9 quan
  per side; only tuong captures, by jumping an adjacent OWN piece
  (dem) onto an enemy QUAN; enemy tuong uncapturable; check =
  [enemy tuong][enemy dem][your tuong] line; moves leaving own
  tuong in check illegal; no-legal-move side loses; 200 plies
  without capture = draw. ctu-check 32/32. VARIANT FLAGGED to user.
- Battery: local-test 699 ALL PASSED, deep-drive 589/0, discrim
  PASS, laser 21/21, chess 21/21, hostile 125/0, page script OK.
- Tilt-to-move (web phone pad): toggle under the pad, calibration
  pose on enable, dead zone 7 deg, full at 24 deg, feeds the disc
  bit path (zero engine change), touch overrides, iOS permission in
  the tap gesture, np_tilt persisted. probe-tilt 11/11 incl. a mover
  actually travelling in day-ra. Real-device feel NOT verified.

## APK v2.8 (emu2812/nay-party-android, commit 23511bd)
- Tilt via accelerometer (dead zone 0.12g, full 0.45g, calibrated,
  same pad path as touch).
- STABLE signing key (alias nayparty) as Actions secrets only;
  two-build cert proof: B6:C5:65:CC...0C:57 identical across runs
  47662375175 + 47662447483 (v2.7 ephemeral cert differed).
- In-app updater: launch-time fetch of apk-version.json from the
  repo, Update button states, DownloadManager + FileProvider
  install intent, REQUEST_INSTALL_PACKAGES only. Release workflow
  maintains the Release + apk-version.json ({versionCode 19,
  versionName 2.8, release asset URL}).
- v2.8 APK: 94,709 B, sha256 d5490ccc... (verified before sending).
  v2.7 -> v2.8 needs ONE last uninstall (key change); from v2.8 on,
  in-app Update installs in place.

## Next (promised to user): Bloop-model smoothness round — the host
browser runs the match for online rooms too; the DO becomes relay +
scorekeeper only. Then measure with real two-machine sessions.
