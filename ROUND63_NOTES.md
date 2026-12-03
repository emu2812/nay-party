# Round 63 — layout widths, Né Laze readability, Canva cannon backdrop (2026-12-03)

User burst, four items in one session:
1. "dùng canva làm lại đồ họa cực đẹp cho game đại bác" — Canva Pro
   (Magic Media, account Nguyễn Hải Linh) landscape: castle hill,
   lake, windmills, layered mountains (5760×3240 PNG in art-src/,
   1920×1080 WebP 109 KB at art/bg-can-goc.webp). Wired as the
   .artwrap.cgbg background; the SVG sky/sun/clouds/hill silhouettes
   from Round 62 removed — the dirt terrain, tanks, gauge and aim
   dots now play in front of the painting. NOTE: Canva ignored the
   "empty pale sky lower half" instruction in all 3 generations
   (its own foreground cliffs sit at the bottom); in-game the game
   terrain covers them on classic layouts and the shelves read as
   distant meadow — verified by screenshot (r63/cangoc-canva.png).
2. Tiến Lên local panel "quá hẹp" (user screenshot: 13 cards wrapped
   into 2 rows in the 326 px corner panel) — panel gets .tlwide
   (512 px) during tien-len, the hand is one flex row (.tlhand),
   13 cards on ONE row, chip 34 px (probe63).
3. Cờ Vua: "bàn cờ phải rộng hơn, chỗ bình luận quá rộng" — board
   wrapper min(100%, 82vh, 940px), .chside fixed 264 px (was flex
   1 1 0 eating half the stage). Board now 886×886 at 1920×1080.
4. Né Laze "không phát hiện được khi nào là nhảy lên khi nào không
   nhảy": (a) the .air lift targeted only `svg` children while the
   blobs are .mascotimg images, and the pose rules out-specified it
   — rule is now .ablob.air.air covering both children, lift 26 px,
   peak measured 30 px (probe63b 5/5). (b) Every warning beam now
   carries its own instruction pill: low → red "⬆ NHẢY!", high →
   violet "⬇ ĐỨNG YÊN" (syncLasers rebuilds children on the
   warn/fire key change). (c) "chạm vào chưa đúng thực tế": the hit
   test was centre-point vs the beam band while the bot brain
   already respected a +0.45 body radius — hit band is now
   LASER_HIT + 0.45, so a life is lost exactly when the light
   touches the character's picture. laser-check 21/21 unchanged
   (its cases sit at distance 0 and 5).
   Picture-vs-hitbox sweep of 12 games (probe64-sizes): element
   boxes mix picture + name + hearts and land in the same range as
   the engine radii (0.8–1.1) — no other gross mismatch convicted;
   no other physics touched.

Battery: local-test 699 ×3 green (one earlier run crashed with a
stack tail at local-test.mjs:2733 while the sandbox was under
probe64 + rig-restart load; three clean full runs followed),
discrim 7 PASS, laser 21/21, chess 21/21, hostile 105/0,
deep-drive 504/0, rig-local-all FLAGGED 0, probe62 23/23,
probe63 6/6, probe63b 5/5, page script OK.
