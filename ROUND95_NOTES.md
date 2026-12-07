# ROUND 95 — Visual + layout overhaul: Cờ Caro / Cờ Hùm / Cờ Chiếu Tướng

Trigger: user verdict — the new games' graphics are "cực xấu", layouts
bad. Ô Ăn Quan is redone separately in Round 94; this round holds the
other three Round-85 games to the same standard. Layout/graphics ONLY:
engine, rules and the Round 89 piece-size ratios are untouched.

## PHASE 1 — AUDIT (baseline build ea2ecd65fb, rig)

Screenshots (1920×1017, mid-play, viewed by the agent):
`~/workspace/nay-party-shots/r95/audit-{caro,hum,ctu}-{host,own}.png`
(the ctu-own frame is the debug re-run of the same flow — the first
pass raced the countdown; the game itself rendered correctly).

DOM geometry (host stage 1760px wide in all shots):

| surface | board | board/stage area | side panel |
|---|---|---|---|
| caro host | 712×712 | 34.5% | 264×712, content ~35% |
| hum host | 559×776 | 27.4% | 264×776, content ~25% |
| ctu host | 600×600 | 27.8% | 264×600, content ~55% |
| caro own | 430×430 (small cap) | 18.2% | — |
| hum own | 400×555 (small cap) | 17.9% | — |
| ctu own | 400×400 (small cap) | ~13% | — |

Measured baselines (PIL, audit screenshots): caro banner-zone bg
rgb(16,45,53) → white text 14.49:1; caro panel bg rgb(50,74,81) →
cream 7.35:1; hum grid lines #101018 on the rendered sage composite
rgb(98,110,86) ≈ 3.4:1 (matches Round 87's 3.52).

### Shared defects (all three games)

- **S1 — Cavernous side panels.** `.chrow` stretches `.chside` to the
  full board height; the panel content is a few lines at the top, so
  45–75% of every panel is an empty translucent slab (worst: hum ~75%
  empty, caro ~65%).
- **S2 — Dead stage margins.** Board + panel group spans only
  ~990–1050px of the 1760px stage. Where the tint hides the art
  (caro, hum) the margins are flat colour voids; the composition
  never fills the screen the way the chess stage does.
- **S3 — Own-screen boards are phone-capped on desktop.** The player
  surface always uses the `small` board variant (caro ≤430px,
  hum/ctu ≤400px) even on a 1920px-wide desktop page: the board sits
  at 13–18% of the stage area and caro's marks shrink to 15px specks.
  This is the exact failure in the user's Round 94 screenshot,
  present on all three games here.

### Cờ Caro

- **C1 — Backdrop art is invisible.** The stage tint is .94 over the
  centre (Round 87 protected text by darkening everything); the stage
  reads as a flat dark-teal slab with faint leaves in one corner.
  Chiếu Tướng proves the better pattern: light tint (.42) + dark
  pills under the title/banner text.
- **C2 — Banner/title are bare text** on the tint (no pill), which is
  what forced the .94 tint in the first place. Give them the ctu pill
  treatment, then the tint can ease and the art can read.

### Cờ Hùm

- **H1 — The board backing is a washed-out sage slab.** The SVG's
  inline `background:rgba(255,255,255,.28)` over the dark jungle tint
  renders as a flat grey-green rectangle — the cheapest-looking
  element in any of the four new games. It clashes with the jungle
  art around it and with the rich dark board of Chiếu Tướng.
- **H2 — Board is small for its stage**: wrapper caps at
  min(100%,55vh,600px) → 559px wide while the stage is 900px tall.
- **H3 — Pen diamond reads as empty wireframe** once the tiger
  leaves it (~35% of board height). Inherent to the game's geometry
  (the pen is real board), so NOT fixable by layout — mitigated by
  H1: on a rich board surface the pen reads as part of the board,
  not as a void. Justified, no structural change.

### Cờ Chiếu Tướng

- **T1 — The best of the three** (art reads, board rich, pills in
  place). Remaining: S1 panel slab (~45% empty) and a modest board
  (600px cap vs chess's 712px at the same viewport) — raise toward
  chess parity.
- **T2 — Gold rings at edge points overhang the board edge.**
  Checked on the host shot: the rings render fully (SVG overflow is
  visible, they draw over the art, not clipped) and read as
  intentional markers. NOT a defect — no change (adding SVG padding
  would rescale every Round 89 ratio for zero visual gain).

### Glyphs / tofu risk

All emoji in these three games' stages are BMP-era (🐷 U+1F437,
🐯 U+1F42F, ⭐ U+2B50, 🌙 U+1F319, 🏆, 🤝) — covered by stock
Windows emoji fonts; no □ seen in any audit shot. No glyph changes
needed in this round (Round 94's sibling-glyph list to be re-checked
before Phase 2 edits).

## PHASE 2 — FIXES

(pending the Round 94 sequencing gate — filled in after the fixes)
