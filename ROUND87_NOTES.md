# Round 87 — Canva backdrops + visual fixes for the 4 new games

Scope: co-caro, o-an-quan, co-hum, chieu-tuong. All changes are in
`src/page.mjs` (CSS + board HTML builders) — engine code and physics
untouched. Baseline audit: `ROUND87_AUDIT.md`. Screenshots:
`~/workspace/nay-party-shots/r87/` (`audit-*.png` before, `fixed-*.png`
after part 2, `polish-*.png` after part 3), all 1920×1080 mid-game,
driven through the real UI (probes `boottest/shot-r87*.mjs`,
measurements `boottest/measure-r87*.py`, PIL pixel sampling + WCAG
ratios throughout).

## Art (part 2)

Four Canva backdrops (light-toned, quiet centres), PNG sources kept in
`art-src/`, WebP served from `art/`:

| file | WebP | PNG source |
|---|---|---|
| bg-co-caro.webp | 21,920 B | bg-co-caro.png 1,573,146 B (cream paper, pencils) |
| bg-o-an-quan.webp | 55,622 B | bg-o-an-quan.png 1,797,235 B (sandy village courtyard, clay pots, banana leaves) |
| bg-co-hum.webp | 80,516 B | bg-co-hum.png 1,715,532 B (jungle frame, pale clearing) |
| bg-chieu-tuong.webp | 71,340 B | bg-chieu-tuong.png 2,172,880 B (terracotta courtyard, bamboo fences) |

Wiring pattern (same family as can-goc / do-vui / ma-soi): one rule per
game, `.stage.g-<id> { background-image: radial-gradient(<hue-matched
tint>), linear-gradient(<uniform wash>), url(".../art/bg-<id>.webp");
background-size: cover; background-position: center; }`. The art is
LIGHT and every board/label on top of it is a light element, so each
stage carries a deep tint in its own hue (dark teal / dark warm brown /
dark forest / dark purple). Part 2 set the tints near-full strength over
the centre; part 3 rebalanced OAQ/CTU (below).

## Audit fixes (part 2) — before (audit) → after (measured on fixed-*.png)

### Cờ Caro
- Side-panel rules prose garbled by `.chatrow` flex → prose rows now
  `.chatrow.block` (display:block); 'Đã đi' row same fix.
- Legend marks on translucent pill: X 1.26:1, O 1.36:1 → dark pill
  `rgba(8,16,20,.55)` + lightened marks (#FF9D9D / #A8C8FF):
  **7.55:1 / 8.84:1**.
- Win cell #FF9F1C → #FFC93D + 3px #D97706 inset outline: winning X
  2.45:1 → **3.27:1** (O 3.54:1), and the win line no longer blends
  into the pale last-move cell.
- Banner side spans brightened (#FF8A8A→#FFB3B3, #7FB2FF→#A8C8FF):
  4.19/4.40 → **8.63/8.64:1** on the tinted stage.
- Grid lines alpha .35 → .5.
- Held: white banner 9.51 → 14.67:1, side text 6.49 → 8.96:1 (tint
  darkened the sampled blends).

### Ô Ăn Quan
- Board far too short (1060×162, 8.3% of screen): cell min-height
  78 → 120px, board max-width 1060 → 1240px, count 21 → 28px,
  quan rock 36 → 46px. Board now 1240×246.
- Dead-quan label dimmed with its cell (opacity .55) 2.58:1 → dimming
  moved into the cell colour alone (#C99B4A), label full opacity at
  13px: **5.44:1**.
- Held: stone counts 10.91:1, white row labels 9.37 → 17.39:1.

### Cờ Hùm
- Board cap `min(100%,52vh,470px)` → `min(100%,55vh,600px)`: board
  470 → 594px wide.
- Piece overlap in the centre cluster (points ~45px apart, lính Ø68px):
  render radii lính r9 → r7, tiger r12 → r10 (graph/engine untouched).
- White 'L' letters 1.54–3.83:1 across the seat palette (2.44:1 on the
  pink in shot) → dark #1A1A1A letters: **7.14:1** on pink, 4.54–11.33:1
  palette-wide. Tiger 'H' unchanged (8.79:1).
- Grid lines rgba(20,20,30,.35) 1.58:1 → solid #101018 over a stronger
  board wash (white .10 → .28): **3.52:1**.
- Translucent target discs → solid with dark outline (part 3 shrinks
  them further, see below): capture 1.21 → 3.18:1, move 2.13 → 3.52:1.
- Last-move highlight: muddy filled disc 1.87:1 → gold ring
  (rgba(255,201,61,.16) fill + #FFC93D stroke): **3.52:1**.
- Side-panel '◀ đang đi' moved onto its own line (was wrapping
  mid-phrase in the 264px panel).

### Cờ Chiếu Tướng
- White 'Q'/'T' letters 2.20/2.44:1 → dark #1A1A1A: **7.92:1** on green.
- Grid lines dark .35 (1.38:1) and diagonals .22 (1.23:1) → white .55 /
  .45: diagonals **6.95:1** on the board panel (panel mode #693393 →
  #3F2B53 under the stage tint).
- Last-move highlight: muddy Ø≈106px disc 2.23:1 → same gold ring as hum.
- Move target: translucent dot 2.70:1 → solid r7 gold + dark outline
  (**8.13:1**). Capture target: covered dot 1.67:1 → ring r13.5
  #FF8A5C around the enemy piece (**5.38:1**).
- In-board 'CHIẾU!' #FF5252 bare 2.64:1 at 11px → 13px #FF8A8A on a
  dark pill `rgba(10,5,22,.85)`, placed above/below the tướng so it
  never clips the board edge: **8.46:1**.
- Tướng r12 → r11 (Ø116 → 106px vs 116px point spacing — rings no
  longer graze neighbours).
- Side-panel turn marker onto its own line (same fix as hum).

### Battery after part 2
local-test 699, deep-drive 589/0, hostile 125/0, caro 34/34,
oaq 27/27, hum 23/23, ctu 32/32, extracted page script `node --check`
OK. Full measurement table: `boottest/measure-r87final.py` —
FAILURES: none.

## Polish pass (part 3)

Two defects remained on the part-2 screenshots:

### 1. OAQ + CTU backdrops were buried
Their centre tints (radial alpha .93 / .95 over the centre 55%) reduced
the courtyard art to flat dark colour with corner hints. Fix — lighten
the tint substantially and take the text contrast off the art entirely:

- **OAQ**: centre tint .93 → .46 (78% stop .72 → .32, edge .40 → .18),
  uniform wash .25 → .10; `background-position: center 22%` so the
  bamboo fence + clay pot at the art's top-right enter the short stage's
  cover crop. Stage title, turn banner, last-event line and both row
  labels now sit on dark pills `rgba(18,8,2,.84)` (the `.aname`
  pattern). Measured on `polish-o-an-quan.png` (white on pill):
  title **19.34:1**, turn banner **17.71:1**, event line **17.71:1**,
  row labels **17.59:1 / 17.76:1** — all ≥ 4.5:1, and the sandy
  courtyard, worn circles, fence, clay pot and banana leaves are
  recognisable at a glance.
- **CTU**: centre tint .95 → .42 (78% stop .74 → .28, edge .40 → .15),
  wash .25 → .08. Title + turn banner on dark pills
  `rgba(14,5,30,.84)`: **18.88:1 / 17.17:1**. Side panel
  `rgba(255,255,255,.14)` → `rgba(24,9,48,.82)`: white text **15.74:1**
  (panel mode #2E1B3A). Board panel white .10 → `rgba(43,16,84,.93)`
  (mode #321756), so the part-2 in-board ratios (white lines, gold
  dots/rings, piece letters) sit on the deep panel they were tuned for,
  independent of the brighter stage. On `polish-chieu-tuong.png` the
  terracotta ground, bamboo fences and banana leaves read across the
  whole stage.
- Caro and hum stage tints untouched.

### 2. Cờ Hùm targets read as pieces
Part 2's solid target discs (move r7 gold Ø≈67px, capture r8.5
#FFB59D Ø≈81px) were piece-sized and merged with the lính discs into a
gold blob around the selected tiger. Fix — targets are now markers:
- move target: filled dot r4 #FFC93D + dark outline → Ø38px =
  **33% of the 115px point spacing**;
- capture target: ring r5 #FF6B4A (2.2 wide) + centre dot r2.2 →
  Ø48px = **42% of spacing** (cap was 45%);
- empty points get no disc; the selected piece's selection ring and
  the last-move rings are unchanged.
Measured from the DOM geometry of `polish-co-hum.png` (tiger selected,
2 capture + 4 move targets live): no #FFB59D disc remains, and the
centre cluster reads cleanly — 16 pink lính + 1 tiger + small markers.

### Battery after part 3 (spot-run)
local-test **700** ALL PASSED (the count moves 696–701 run to run —
conditional asserts, not a regression signal), hum-check 23/23,
oaq-check 27/27, ctu-check 32/32, extracted page script
`node --check` OK. Final rig build `c1f36eb896`. Measurements:
`boottest/measure-r87polish.py` — FAILURES: none.

Not deployed, not committed — review/deploy stays with the main agent.

## Deploy (main agent, 2026-12-06)
All 4 polish screenshots viewed by the main agent (OAQ courtyard +
pills crisp; CTU fences/leaves visible, board deep purple; hum
targets now small markers, centre cluster clean). Battery verified
independently before polish: local-test 699 x3 green (2 soccer-flake
crashes = documented harness bound), deep-drive 589/0, hostile
125/0, caro/oaq/hum/ctu 34+27+23+32. Art pushed first (raw URLs all
200), then deployed: build c1f36eb896, commit 1049428. Live page
verified to reference all 4 new backdrops.
