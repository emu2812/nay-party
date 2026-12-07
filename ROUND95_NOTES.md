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

All emoji rendered in these three games' stages are old enough for
stock Windows emoji fonts (🐷 U+1F437, 🐯 U+1F42F, ⭐ U+2B50,
🌙 U+1F319, 🏆 — all Unicode ≤6.x); no □ seen in any audit shot.
(Erratum: the first draft of this section also listed 🤝 — that was
wrong, 🤝 is U+1F91D / Unicode 10.0. It appears in the END banners,
not the mid-play stages audited here; the parent's scope addition
folded it into Phase 2 — see the glyph table there.)

## PHASE 2 — FIXES (gate opened by Round 94 deploy, HEAD 8a81580)

All changes are in `src/page.mjs` (plus two icon strings in
`src/engine1.mjs`, noted below). Engine, rules and Round 89 piece
ratios untouched. Final rig build: `4232822005`.

### Layout / graphics

1. **S3 — player-stage boards scale** (scoped `.stage.pstage`, the
   Round 94 pattern; the host seat panel keeps the compact caps):
   `.crboard.small` cap 430px → `min(660px,100%)` with mark font
   `clamp(15px,3.2vw,25px)`; `.hmboard.small` cap 400px →
   `min(560px,100%)`. Result (own screen, 1920×1017): caro board
   430→660px (18.2%→30% of stage), hum 400→560 (17.9%→26.2%),
   ctu 400→560 (~13%→24.5%).
2. **S1 — side panels hug content**: `.g-co-caro .chside,
   .g-co-hum .chside, .g-chieu-tuong .chside { align-self:
   flex-start; }` (chess keeps the stretched panel — its content
   fills it). Panels: caro 712→240px tall, hum 776→173, ctu 600→237.
3. **C1+C2 — caro stage**: tint centre .94→.80 (76% stop .78→.62,
   edge .58→.42, wash .30→.18) + the CTU pill treatment: title and
   banner on `rgba(6,26,34,.85)` pills. The art (pencils/leaves) now
   reads around the board; pill contrast measured 16.8:1.
   **Measured side effect, fixed in the same round**: easing the
   tint dropped the shared translucent side panel to 3.1–5.2:1
   where the light pencil art sits behind it (Phase-1 baseline
   7.35:1) → caro's panel gets a deep backing
   `rgba(8,30,40,.82)` (the Round 87 CTU pattern). Re-measured:
   7.95–12.4:1 across the panel. Hum's panel was re-measured too
   (7.3–9.0:1 over the uniformly dark jungle) and keeps the shared
   panel — no change.
4. **Hum stage**: tint centre .88→.82 (wash .20→.14) + pills
   `rgba(14,26,6,.85)` (measured 17.1:1). Host wrapper
   min(100%,55vh,600px) → min(100%,57vh,620px) (H2): board
   559×776 → 580×804.
5. **H1 — hum board backing**: the washed sage slab
   (`background:rgba(255,255,255,.28)`) → warm sand
   `linear-gradient(160deg,#ECCF8F,#DBB26A)`. Grid lines #101018 on
   sand measure **12.18:1** (baseline 3.4:1). The gold selection /
   last-move rings are ~1:1 against sand by themselves, so each got
   a dark underlay ring (stroke #7C2D12, width 5 / 5.5, SAME radii —
   Round 89 ratios untouched); the capture marker deepened
   #FF6B4A → #D63A1F (1.7 → 2.83:1 on sand). H3 is mitigated as
   planned: on the sand surface the pen reads as board, not void.
6. **T1 — ctu host wrapper** min(100%,62vh,600px) →
   min(100%,68vh,680px): board 600→680px (27.8%→32.2% of stage).
   T2: no change, as audited.
7. **S2**: with the boards grown, panels hugging and the tints
   eased, the remaining stage margins are backdrop art (caro
   pencils/leaves, hum jungle, ctu courtyard) — the composition now
   matches the chess/ca-ngua stages. No further change.

### Glyph sweep (scope addition — Round 94's tofu class, whole page)

Full sweep of `src/page.mjs` for codepoints ≥ U+1FA70 or in
U+1F900–U+1FAFF found exactly 10 distinct codepoints; ALL replaced
with Unicode ≤6.x / BMP-era equivalents (display strings only, no
behaviour change). Post-replacement sweep: **zero** codepoints in
the risky ranges remain in page.mjs.

| was | Unicode | → | sites | where |
|---|---|---|---|---|
| 🤝 U+1F91D | 10.0 | ⚖️ U+2696+FE0F | 15 | "HOÀ" draw banners, all games incl. the 4 Round-85 games |
| 🤝 U+1F91D | 10.0 | 👥 U+1F465 (6.0) | 1 | catalogue header "Hợp tác" (co-op) — a scale would be wrong here |
| 🪙 U+1FA99 | 12.0 | 💰 U+1F4B0 (6.0) | 2 | Tiến Lên `.tlcoin` chip; Thủ Thành "Xu chung" chip |
| 🪑 U+1FA91 | 12.0 | 🔄 U+1F504 (6.0) | 1 | Round 92 takeover notice heading |
| 🪰 U+1FAB0 | 13.0 | 🐝 U+1F41D (6.0) | 2 | Ếch Ộp scorebar "Ruồi" chip + player header |
| 🫃 U+1FAC3 | 14.0 | 🐸 U+1F438 (6.0) | 2 | Ếch Ộp "trong bụng" (carried-in-belly) status lines |
| 🧙 U+1F9D9 | 10.0 | 🌙 U+1F319 (6.0) | 7 | Ma Sói witch lines (role name + night panels) |
| 🧪 U+1F9EA | 11.0 | ⚗️ U+2697+FE0F (BMP) | 8 | Ma Sói witch potion lines/buttons |
| 🧑‍🌾 U+1F9D1 ZWJ seq | 10.0 | 🌾 U+1F33E (6.0) | 1 | Ma Sói "Dân Làng" role name |
| 🧱 U+1F9F1 | 11.0 | ⛰️ U+26F0+FE0F (BMP) | 3 | Đại Bác dirt-weapon label (WLAB/WLAB2/W62) |
| 🧱 U+1F9F1 | 11.0 | 📦 U+1F4E6 (6.0) | 1 | Đẩy Hộp "Thùng kẹt góc!" stuck-crate chip |
| 🤫 U+1F92B | 10.0 | 🔒 U+1F512 (6.0) | 1 | Ma Sói local panel "Giữ phím Y để xem vai trò" |

Same class found in `src/engine1.mjs` (the engine's Ma Sói role
table feeds the same UI): `icon: '🧙'` → '🌙' and `icon: '🧑‍🌾'` →
'🌾', so the engine-carried and page-carried role labels agree. No
test asserts those icon strings (grep-verified). engine2/main/
roomstore swept clean.

Screenshot proofs (`~/workspace/nay-party-shots/r95/`):
`proof-tienlen.png` (💰 chips on the felt; DOM assert '💰 0'),
`proof-echop.png` (scorebar '🐝 Ruồi: 0/9'; DOM-asserted),
`proof-takeover.png` ('🔄 Ghế này đã được mở ở nơi khác';
DOM-asserted via the probe92 takeover flow).

### Verification

- After-shots (host + own 1920×1017, phone 390×844, all three
  games) in `~/workspace/nay-party-shots/r95/{caro,hum,ctu}-*.png`,
  all viewed and judged against the Phase 1 list: every defect
  closed or justified above (H3, T2).
- Tappability (real rendered elements): caro 225/225 cells are
  `button[data-cmd="crSq"]` on own + phone; hum 45/45, ctu 25/25
  `g[data-cmd]` hit targets — the verify-campaign fixes hold.
  Phone boards fit the viewport (no overflow) in all three games.
- Tests on the final build: caro-check 34/34, hum-check 23/23,
  ctu-check 32/32, spectator-check 108/108, extracted page script
  `node --check` OK, local-test ALL PASSED (708–709 assertions, two
  consecutive green runs; two earlier runs flaked at two DIFFERENT
  full-match drive asserts — the documented harness flake class,
  also present on the pristine baseline per the verify campaign).
- Contrast re-measured from the new screenshots (PIL): caro pill
  16.8:1, caro panel 7.95–12.4:1 (baseline 7.35), hum pill 17.1:1,
  hum panel 7.3–9.0:1, hum grid 12.18:1 (baseline 3.4).

### Not proven / left for the user

- Sandbox Chromium ships full emoji fonts, so the replacement
  glyphs rendering here does NOT prove they render on the user's
  Windows build — the argument is Unicode age (every replacement
  is ≤6.x or BMP, present in Segoe UI Emoji since Windows 8/10
  launch-era fonts). The user's next session is the verdict, same
  as Round 94's 🗿.
- The Ếch Ộp 🐸 belly lines render only while a frog is carrying
  a teammate; they are string-verified (codepoint sweep + exact
  replacement counts), not screenshot-staged. The 🐝 chip and the
  Tiến Lên 💰 chip ARE screenshot-proven.
- Feel of the enlarged boards in real play is the user's verdict.
- NOT deployed, NOT committed (per task). Working tree: modified
  `src/page.mjs`, `src/engine1.mjs`, `worker.mjs` (build output),
  this notes file untracked.
