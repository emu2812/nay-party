# Round 82 (DONE 2026-12-05) — Cờ Cá Ngựa colour contrast

Close-out: fix applied as specced, plus one catch during photo
verification — the per-player progress lines sit inside WHITE .rrow
cards, so the panel-scoped cream .muted would have washed them out;
added `.ngside .rrow .muted { color: #7C4A1E }` (dark on the white
rows) while direct panel text keeps #EFE3C0. Yellow-stretch question
closed by photo: the 4-seat palette is pink/green/orange/purple (no
yellow seat exists); every home stretch reads clearly by tint + cell
borders, palest (orange) included — no change, per the measure-first
rule. Verified: local-test 698 + deep-drive 505/0, deployed, live
page carries both new rules (build f07f4fcd5a, commit 9c0d2cd),
screenshot ~/workspace/nay-party-shots/r82/ca-ngua.png viewed good.

User order (2026-12-04 16:18 local, main chat): "đổi màu giao diện sao cho dễ
nhận biết đối thủ quân cờ và bàn cờ. tất cả các game khác cũng thế chứ giờ
màu sắc loạn cực khó nhìn cực". Round 81 did Cờ Vua only; this is the next
game in that round, same method: measure from a real photo, fix CSS only,
verify on the live link with a photo before reporting.

## Diagnosis — measured from the real photo + code

Photo: ~/workspace/nay-party-shots/r75/game-ca-ngua.png (Round 75 audit,
2026-12-04; board since enlarged to 834px in Round 76, colours unchanged).

Stage background `.g-ca-ngua` is #B45309. The two side panels `.ngside`
are `rgba(255,255,255,.14)` over it, blending to **#BE6B2B**.

1. Side-panel muted text — effectively invisible, same fault class as chess:
   - `.muted` is #9C744C (global, line 821 of src/page.mjs).
   - #9C744C vs panel #BE6B2B = **1.06:1**.
   - Hits: "Chưa có diễn biến nào…" (line 2899) and every per-player
     "🐴 về đích x/4 · tiến độ y" line (line 2893). In the photo the
     "Diễn biến" text is unreadable.
   - Whole panel is weak, not just muted: white body text vs #BE6B2B =
     **3.94:1** (below 4.5:1). Light text cannot reach 4.5:1 on this
     panel at all — the panel itself must get darker.
2. Horse number badges `.ngnum` (line 208): white digit on the bright
   seat colour = **1.54–3.71:1** (yellow 1.54, orange 1.77, cyan 2.05,
   green 2.20, pink 2.44, blue 2.59, purple 2.72, red 3.71). Visible in
   the photo only because the digits are tiny and the badge has a white
   rim; at a glance the number is unreadable, worst on yellow.

## Fix (src/page.mjs, CSS only; engine untouched)

- `.ngside`: background `rgba(255,255,255,.14)` → `rgba(0,0,0,.28)`.
  Blends to #823C06 over the #B45309 stage.
- `.ngside .muted` (new, scoped like `.chside .muted` in Round 81):
  color #EFE3C0 → **6.32:1** on the darkened panel.
  (White body text on the darkened panel becomes 8.08:1.)
- `.ngnum`: color #fff → **#1A1A1A** (keep the white rim border).
  Dark digits on every seat badge: 4.69–11.33:1 (red 4.69 is the lowest,
  still passes 4.5:1).

## NOT confirmed — verify live, do not claim yet

- Yellow home stretch: LIGHT yellow #FFE28A vs board cream #FDF6E3 =
  1.18:1. The stretch is a contiguous region, not text, so judge it from
  a live 4-player screenshot (yellow player present); if the yellow
  stretch vanishes against the board, deepen LIGHT yellow or add a cell
  border — do not change it on the ratio alone.
- Ma Sói `.muted` lines ("Thuốc cứu đã dùng hết", dawn-death notes,
  lines 2311–2327, 2832, 5382) sit on the dark wolf scene; rough ratio
  ≈ 4.2:1 — borderline, leave for the Ma Sói round, measure from its
  own photo.

## Verification checklist (same bar as Round 81)

- node --check worker.mjs; run the ngua tests + full local-test suite.
- Live link: start Cờ Cá Ngựa (4 players incl. a yellow seat if possible),
  photograph side panels + number badges + yellow stretch, compare
  against r75/game-ca-ngua.png. Report only with the photo.
- Do NOT report the other 19 games as done; each gets its own round.
