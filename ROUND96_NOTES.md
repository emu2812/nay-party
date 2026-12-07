# Round 96 — Ô Ăn Quan: Canva Pro artwork integrated

User verdict on the Round 94 result was still "xấu lắm — dùng Canva Pro edit
thêm". Four Canva exports (woven bamboo texture, mandarin figure, pebble,
carved-board photo) were processed and integrated into the OAQ board.
Render/CSS only (src/page.mjs + new art files); the engine is untouched —
the build's engine hash is identical before and after this round
(77c9b78fca). Build: 7854250764. NOT deployed, NOT committed (the parent
commits art + code together: the page references the art by
raw.githubusercontent URL, so the art files must be pushed before/with the
deploy or the images 404 on the live link).

## Art processing (Pillow)

Sources in ~/workspace/browser_downloads/sess-2083637801/ (5000×5000 /
6000×3375 PNGs). Quan and pebble were cropped to their alpha bounding
boxes (+40px padding) before resizing:

| file | size on disk | dimensions | source crop |
|---|---|---|---|
| art/oaq-quan.png | 162 KB | 309×480 RGBA | alpha bbox (1611,1095)–(3389,3905) |
| art/oaq-pebble.png | 26 KB | 128×103 RGBA | alpha bbox (1097,1380)–(3905,3620) |
| art/oaq-mat.webp | 36 KB | 640×640, q80 | full texture downscaled (fine weave at cell scale) |
| art/oaq-boardscene.webp | 241 KB | 1920×1080, q80 | full photo resized |

All four under the 300 KB target.

## Integration (src/page.mjs, OAQ only)

1. **Dân cells** — flat #F7E3B0 replaced by the woven bamboo texture
   (oaq-mat.webp, background-size 150px, repeat) over the same cream
   fallback colour; the 2px brown border and dark count numbers are
   unchanged. The weave is light and regular, so NO softening overlay was
   needed: digits sit cleanly on the weave in every screenshot (counts
   0–9, host + own + phone). Quan cells keep their solid gold (the
   .oqcell.quan shorthand background overrides the texture, by design).
2. **Dân dots** — the '●' text-dot rows are gone. oaqCellHTML now emits
   oaq-pebble.png stones in a centred flex-wrap container (.oqdots),
   capped at 12 per cell as specified; the big count number remains the
   source of truth. Sizes: 16px desktop, clamp(10px, 1vw, 16px) on the
   player stage, 10px in the small panel variant. pointer-events: none so
   taps always land on the cell button.
3. **Quan cells** — the 🗿 glyph is replaced by the oaq-quan.png mandarin
   figure when the quan is alive: 92px tall on host/own-screen desktop,
   clamp(54px, 8vw, 92px) on the player stage (54px at phone width), 40px
   in the small panel variant (.oqboard.small .oqfig). The
   "QUAN · 10 điểm" label and the dân count stay beneath it. A captured
   quan keeps the existing "quan đã bị ăn" state with no figure.
   The 🗿 in the two "LƯỢT CỦA BẠN" turn banners was KEPT: it is a small
   marker inside a text pill, U+1F5FF is safe on stock Windows (2010),
   and the prominent surface (the cell) now carries the real figure.
4. **Backdrop decision** — the board-scene photo was tried as the stage
   background first (screenshots in nay-party-shots/r96/scene/): REJECTED.
   The photo is itself a complete OAQ board; its carved pits and its own
   pebbles sit misaligned behind the functional grid, so the stage reads
   as two boards stacked on each other and the eye cannot tell which one
   is the game. Final arrangement: the stage keeps the Round 94 village
   scene, and the board-scene photo is the .oqwrap background under its
   translucent brown layer (linear-gradient rgba(56,30,10,.55) over the
   photo, cover). At wrap scale only the photo's wood grain and bamboo
   mat show — through the padding rim and the 6px gaps between cells —
   so the grid sits in a carved wooden tray instead of on a flat slab.

## No-regression checks

- Every cell is still a real <button> on the player's turn (verify
  campaign D2): the shot probe's HOST measure shows 12/12 BUTTON tags,
  and the own-screen flow made its move by tapping a rendered
  [data-cmd="oaqSq"] button (the post-move measure shows DIVs only
  because the turn had passed to the opponent — correct behaviour).
- Round 94 fluid sizing + stage min-height intact: own-screen board
  1240px wide in a 1760×839 stage at 1920×1017; phone board 328px,
  scrollW = 390 (no horizontal overflow), right quan cell fully visible
  with the figure inside it.
- All art loads locally in the probe (fig naturalHeight 480, every
  pebble img loaded: 48/48 own-screen, 30/30 host mid-game).

## Screenshots (viewed and judged)

- nay-party-shots/r96/oaq-host.png, oaq-own.png, oaq-phone.png — FINAL.
  The board now reads as a crafted folk-game set: woven bamboo pits with
  real stones, a mandarin figure standing in the gold quan pit, the grid
  seated in a wooden tray, village yard behind. Digits and labels are
  crisp on every surface.
- nay-party-shots/r96/village/ — the same build with a plain wrap
  (backdrop experiment, step 1).
- nay-party-shots/r96/scene/ — the rejected stage-backdrop variant.
- Probe: ~/workspace/boottest/shot-r96-oaq.mjs (r94 probe adapted: art
  interception serves local files with correct per-extension content
  types, plus figure/pebble/tag measurements).

## Tests

- oaq-check: 27/27.
- spectator-check: 108/108.
- local-test: ALL PASSED (708 assertions) on the third run. The first
  two runs hit the known soccer harness flake (Round 69: the 1-human +
  3-bot soccer drive can exceed its fixed pump budget in unbounded
  golden-goal overtime) — proven not a regression: a pristine HEAD
  worktree (848e078, before any Round 96 change) failed the identical
  assertion in the same environment, and the engine hash is unchanged.
- Extracted page script (521,779 chars from the rig-served page):
  node --check OK.

## Not separately verified

- The host seat-panel mini board (small variant) carries the figure at
  40px by its CSS rule; this round's host flow played on the stage board
  (hostPlayKb), so the panel variant was not screenshot in isolation.
  The figure is a plain fixed-height <img>, so the risk is cosmetic only.
- Live-link appearance after deploy (art served from GitHub) is the
  parent's post-deploy check, as in Round 94.
