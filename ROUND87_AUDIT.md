# Round 87 — Baseline visual audit of the 4 new games (AUDIT ONLY, no code changed)

Build audited: live build `f26aa97c7f` (rig served the same build).
Screenshots (1920×1080, fresh local room, host keyboard seat + bot, driven
through the real UI into genuinely mid-game states):

- `~/workspace/nay-party-shots/r87/audit-co-caro.png` — 16 board stones, bot to move
- `~/workspace/nay-party-shots/r87/audit-co-caro-win.png` — win state (for the win-line pair)
- `~/workspace/nay-party-shots/r87/audit-o-an-quan.png` — 8 sows played, counts [9,2,3,0,0,1 | 9,1,0,1,0,0]
- `~/workspace/nay-party-shots/r87/audit-co-hum.png` — 3 tiger moves + 3 lính replies
- `~/workspace/nay-party-shots/r87/audit-chieu-tuong.png` — 3 moves each side

Probes: `boottest/shot-r87.mjs`, `shot-r87-oaq2.mjs`, `shot-r87-caro3.mjs`,
`shot-r87-carowin.mjs`. Measurements: `boottest/measure-r87.py`,
`measure-r87b.py` (PIL pixel sampling + WCAG ratios). Sampled flat colours
matched the CSS/analytic blends exactly (hum board panel #52722A, ctu board
panel #693393, OAQ dead cell #BB813A, OAQ label blend #6C5646), so the
sampled values below are trustworthy. Pairs marked "(effective)" are
rgba/opacity stacks computed from the code colour over the *sampled*
background — used only where the element wasn't active in the frame
(selection dots, in-board CHIẾU!).

Reference sizes at 1920×1080: stage is 1760px wide. Screen area = 2,073,600px².

---

## 1. Cờ Caro (co-caro)

### Already fine
- Board 756×756px = 39% of screen width, 27.5% of screen area, 88% of stage
  height. Cells 50×50px, marks 30px bold — comfortably readable from a sofa.
- Marks on normal cells: X #D81F3C on #F3D189 = **3.42:1**, O #1565D8 =
  **3.68:1** (fine for 30px bold glyphs). On the last-move cell (#FFE066):
  O **4.15:1**, X **3.85:1**; the last-move highlight is clearly visible.
- Turn banner white on stage #0F4C5C = **9.51:1**; side-panel white text on
  sampled panel #306573 = **6.49:1**.

### Defects
1. **Side-panel rules text is garbled.** `.chatrow` is `display:flex`, and
   the rules sentence in `caroSideHTML` ('Nối đủ <b>5 quân</b> thẳng hàng
   (ngang · dọc · chéo) là thắng — thừa hơn 5 vẫn thắng.') becomes three
   separately-wrapping flex items — in the screenshot it reads as
   interleaved columns ("Nối 5 / đủ quân / thẳng hàng (ngang · / dọc ·
   chéo) là thắng / — thừa hơn 5 vẫn / thắng."). The 'Đã đi: 16 nước' row
   spreads the same way. Fix (CSS/markup): render prose rows as one flowing
   block — wrap the whole sentence in a single `<span>`, or add a prose
   variant `.chatrow{display:block}`. 
2. **Side-panel legend marks are the palest text in the game.** X #D81F3C on
   the chatrow pill (sampled #5D8691) = **1.26:1**; O #1565D8 = **1.36:1**
   (19px glyphs; white names on the same pill = 3.97:1). Hue carries them,
   luminance doesn't. Fix: darken the pill behind the legend (e.g.
   `background:rgba(0,0,0,.25)` for the legend rows) or use darker mark
   colours in the panel.
3. **Winning-line X is weak at the climax moment.** X #D81F3C on win cell
   #FF9F1C = **2.45:1** (measured on the win-state shot) — the weakest pair
   on the board. Fix: deepen `.crsq.win` toward #D97706 and re-measure
   (target ≥3.5:1), or give `.crsq.win .crmk` a dark outline.
4. **Turn-banner side spans are borderline.** 'X đỏ' #FF8A8A on stage =
   **4.19:1**, 'O xanh' #7FB2FF = **4.40:1** (24px text — passes large-text
   AA, under the 4.5 normal bar). Fix: brighten to #FFB3B3 / #A8C8FF.
5. Grid lines are faint: effective rgba(93,58,26,.35) on the cell = **1.76:1**.
   Acceptable for a grid, but one step darker (alpha .5) would help scanning
   long lines. Minor.
6. Cosmetic: the side panel stretches the full 756px board height while its
   content fills only the top third — a tall empty slab.

### Canva backdrop tone needed
Board is LIGHT warm wood (#F3D189). Backdrop must stay **dark** — deep teal /
ink family, low detail in the centre behind the board, so the light board
keeps popping. No light or busy centre.

---

## 2. Ô Ăn Quan (o-an-quan)

### Already fine
- Stone counts #3E2723 on cell #F7E3B0 = **10.91:1** — excellent; the count
  is the game's core information and it is the strongest pair measured.
- Stone dots #8A5A2B on cell = **4.63:1** (they only echo the number).
  'dân' labels, effective #3E2723 @ .75 opacity = **5.42:1**. Quan label on
  gold #EFC65C = **4.70:1**. White row labels and turn banner on stage
  #7C2D12 = **9.37:1**.
- Row-owner labels sit directly above/below their own rows, with scores and
  the '◀ đang rải' marker — ownership is unambiguous.

### Defects
1. **The board is far too short for the screen.** Board 1060×162px = 55% of
   screen width but only 15% of screen height — **8.3% of screen area**. The
   stage itself is only 400px tall, so ~55% of the TV screen below the stage
   is empty page background. Cells are wide-flat 153×78px (≈2:1). Fix
   (CSS-only): raise `.oqcell` min-height 78px → ~120px, widen the board
   container 1060px → ~1240px, and grow `.oqnum` 21px → 28px and `.oqquan`
   36px → 48px to match.
2. **Dead-quan label is hard to read.** 'quan đã bị ăn' is 12px text inside a
   cell dimmed to `opacity:.55`: measured **2.58:1** (darkest glyph pixel)
   to **3.54:1** (analytic opacity stack) against its own dimmed cell
   (#BB813A sampled). Fix: don't dim the text with the cell — dim only the
   cell background (background layer / pseudo-element), keep the label at
   full opacity, and bump it to 13px.
3. Core information is small relative to the cells (consequence of defect 1):
   the count renders at 21px inside a 153px-wide cell; the quan rock is 36px
   inside a 162px-tall cell. Fixed by the proportional growth in fix 1.

### Canva backdrop tone needed
Cells are LIGHT cream (#F7E3B0) and gold (#EFC65C); the row labels are WHITE
text sitting directly on the stage. Backdrop must stay **dark warm
brown / red-brown**, darkest and quietest in the centre band behind the
board and the two label lines. No light patches behind the labels.

---

## 3. Cờ Hùm (co-hum)

### Already fine
- Pieces are big in absolute terms: lính Ø68px, tiger Ø91px, grid step 91px.
  Tiger 'H' #111111 on #F59E0B = **8.79:1**. Tiger vs lính can never be
  confused (one large orange 'H' vs sixteen seat-colour 'L').
- Side panel white on sampled #5A7833 = **5.04:1**; turn banner white on
  stage #3F6212 = **7.08:1**; selection ring #FFC93D on board panel =
  **3.60:1**.

### Defects
1. **Pieces overlap in the centre cluster.** The closest graph points
   (grid intersections ↔ square centres) are 12 units apart ≈ **45px**, but
   lính discs are Ø68px — neighbours overlap by up to ~23px (34% of the
   diameter). In the screenshot the lính pile around the tiger is a merged
   blob; individual pieces cannot be counted exactly where the position
   matters most. Fix (render-only, graph untouched): shrink piece radii —
   lính r9 → r7 (≈Ø53px), tiger r12 → r10 (≈Ø76px) — overlap drops to ~8px.
2. **White 'L' letters are weak on every seat colour.** Measured **2.44:1**
   on the pink #F77FB0 in the shot; across the 12-colour palette white
   letters run **1.54:1 (yellow) – 3.83:1 (magenta)** — all under 4.5, most
   under 3. The 38px bold letter reads today, but a yellow/orange/silver
   lính would be genuinely hard to read. Fix: fill piece letters #1A1A1A
   instead of #FFF → **4.54–11.33:1 on every palette colour** (one-line
   change in the SVG builders; shared with chieu-tuong).
3. **Grid lines are faint.** Effective rgba(20,20,30,.35) over the sampled
   board panel #52722A = **1.58:1**. The graph IS the board; with pieces
   overlapping (defect 1), faint lines make paths hard to trace. Fix: raise
   line alpha to ~.55 (target ≥2.2:1).
4. **Capture-target dot is nearly invisible.** Effective rgba(255,80,80,.55)
   over the panel = **1.21:1**; the plain move dot is 2.13:1 (both
   effective/code-derived — no selection was active in the audit frame).
   These dots are the only affordance showing where the tiger can move or
   jump-capture. Fix: draw targets as solid filled circles with a dark
   outline (like the pieces) instead of translucent fills. Shared with
   chieu-tuong.
5. **Last-move highlight is a muddy olive blob.** Effective #A09933 vs panel
   = **1.87:1**, and in the shot it sits half-hidden under the piece cluster.
   Fix: smaller radius and purer gold at higher alpha, or a ring instead of
   a filled disc. Shared treatment with chieu-tuong defect 3.
6. **Board is narrow on a TV.** 470px = 24.5% of screen width (27% of the
   stage); board + panel leave ~500px of empty stage on each side. The
   binding constraint is `width:min(100%,52vh,470px)`. Compare chess/caro at
   756px. Fix: raise the cap to ~540px / 58vh (height 652 → ~750px still
   fits the stage).
7. Cosmetic: in the side panel, '◀ đang đi' wraps onto its own line under
   '🐯 HÙM — Phím 1' (the 19px baloo line is too long for the 264px panel).
   Put the turn marker on its own line by design or shorten the line.

### Canva backdrop tone needed
Board panel is a LIGHT translucent green (effective #52722A — white at 10%
over olive). Backdrop must stay **dark forest / olive**, centre behind the
board mid-dark and quiet — the panel wash is thin, so a busy or light
centre would wash the graph out. Keep the pen area (bottom) equally dark.

---

## 4. Cờ Chiếu Tướng (chieu-tuong)

### Already fine
- Board 600×600px = 31% of screen width, 56% of screen height, 17.4% of
  screen area. Points 116px apart; quân Ø87px, tướng Ø116px — big and clear.
- The two sides are unmistakable: green vs pink fills (**3.83:1** / **3.45:1**
  against the panel) plus gold tướng rings (**5.48:1**).
- Side panel white on sampled #6F3C98 = **7.57:1**; turn banner white on
  stage #581C87 = **10.88:1**; banner 'CHIẾU!' #FF8A8A = **4.79:1**.

### Defects
1. **White 'Q'/'T' letters on seat fills** — **2.20:1** on green #58C472,
   **2.44:1** on pink #F77FB0 in the shot; palette-wide 1.54–3.83:1. Same
   fault and same fix as co-hum defect 2: dark #1A1A1A letters
   (4.54–11.33:1 everywhere).
2. **Diagonal lines are nearly invisible.** Effective **1.23:1** over the
   panel #693393; grid lines **1.38:1**. Diagonals are legal move paths in
   this game — a player cannot see which points connect diagonally. Fix:
   raise diagonal alpha .22 → ~.45 and grid alpha .35 → ~.5 (target ≥2:1),
   or lighten the panel wash.
3. **Last-move highlight looks like a stray dirty piece.** Effective #AC766C
   vs panel = **2.23:1**, a Ø≈106px muddy tan disc sitting on an empty
   point (centre of the board in the shot), hiding the line crossings under
   it. Fix: shrink to r≈7 units and/or use a ring; keep the gold purer.
4. **Capture-target dot is the faintest interactive element:**
   effective **1.67:1** (move dot 2.70:1), code-derived over the sampled
   panel. Same fix as co-hum defect 4: solid dot + dark outline.
5. **In-board 'CHIẾU!' text is weak:** #FF5252 on the panel = **2.64:1** at
   11px (the banner version is fine at 4.79:1). Fix: 13px and #FF8A8A
   (≈4.4:1 on the panel), or put a dark pill behind it.
6. **Tướng touches its neighbours.** Tướng Ø116px equals the 116px point
   spacing exactly — in the shot the gold rings graze adjacent quân. Fix:
   tướng r12 → r11 (Ø≈106px) leaves a ~10px gap.
7. Cosmetic: side-panel turn line wraps mid-phrase ('🌙 Phím 1 ◀ đang /
   đi'). Same fix family as co-hum defect 7.

### Canva backdrop tone needed
Board panel is a light translucent purple (effective #693393 — white at 10%
over deep purple). Backdrop must stay **dark purple**, centre quiet and
dark. Avoid magenta/pink art behind the board — it would fight the pink
side's pieces.

---

## Cross-game summary

- **One shared fault, one shared fix:** both SVG games print white letters
  on seat-colour fills. White on the 12-colour palette = **1.54–3.83:1**
  (worst: yellow 1.54, silver 1.78, orange 1.77); dark #1A1A1A letters =
  **4.54–11.33:1** on all twelve. Change the text fill in `humBoardHTML`
  and `ctuBoardHTML`.
- **Translucent target dots** are the weakest interactive elements in both
  SVG games (1.21–2.70:1 effective). Make them solid with a dark outline.
- **Last-move highlights** in both SVG games are large translucent gold
  discs that render muddy (1.87 / 2.23:1 against their panels). Smaller +
  purer, or rings.
- All four turn banners pass comfortably (white on stage 7.08–10.88:1).
- All four stages are still flat solid colours — no backdrop art yet. In
  every case the Canva backdrop must be **dark with a quiet centre**,
  because every board and label on top of it is a light element.

### Suggested fix order
1. Dark piece letters (hum + ctu) — one-line, kills the worst text fault.
2. Hum piece radii shrink (overlap).
3. OAQ board height/size growth (board is 8.3% of the screen).
4. Ctu diagonal/grid line alpha up.
5. Solid target dots (hum + ctu).
6. Caro rules-row prose fix + legend pill darkening.
7. Last-move highlight reshape (hum + ctu).
8. OAQ dead-quan label un-dim.
9. Caro win-cell deepening (X 2.45:1).
10. Hum board cap raise; ctu tướng radius; in-board CHIẾU!; banner span
    brightening; side-panel turn-line wraps.
