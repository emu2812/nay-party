# Round 94 — Ô Ăn Quan visual overhaul

Trigger: the user's real screenshot (1920-wide, remote player's own-screen
view, room with "fsdf") judged "CỰC xấu". Four faults, all addressed in
`src/page.mjs` only (render/CSS; engine, rules and physics untouched).
Built as `2780036d14`. NOT deployed, NOT committed.

## 1. Broken glyphs (tofu)

Root cause: **U+1FAA8 🪨 ROCK** (Unicode 13.0, 2020) — absent from the
Segoe UI Emoji builds shipped with stock Windows 10, so it rendered as
"□" in the user's Windows Chrome, exactly where their screenshot shows
it: at the start of the turn banner and above "QUAN · 10 điểm" in the
right quan cell.

Replaced with **U+1F5FF 🗿 MOAI** (Unicode 6.0, 2010; in Segoe UI Emoji
since Windows 8.1) at all 3 sites (pre-edit line numbers):
- `src/page.mjs` ~3093 — host-seat panel turn banner "🪨 LƯỢT CỦA BẠN…"
- `src/page.mjs` ~4107 — `oaqCellHTML` quan cell glyph
- `src/page.mjs` ~7169 — player-stage turn banner

Whole-OAQ-surface audit (builders + stage branches + panel + guide +
engine strings): everything else is old/safe — 🏆 U+1F3C6 (6.0),
● U+25CF, ◀ U+25C0, ⬅ U+2B05, ➡ U+27A1, 📱 U+1F4F1 (guide line).
OAQ engine `lastEvent` strings are plain text (no emoji). One borderline
item kept and flagged: 🤝 U+1F91D HANDSHAKE (Unicode 10.0) in the
oaqEnd "HOÀ!" banners — present in Segoe UI Emoji since Windows 10
v1709 (2017), a much older class than the rock; not the proven tofu.

### Sibling Round-85 games — risky-codepoint list (NOT changed this round)
- **co-caro**: no emoji in its builders beyond ◀ U+25C0 — clean.
- **co-hum**: 🐯 U+1F42F / 🐷 U+1F437 (both Unicode 6.0) — safe class.
- **chieu-tuong**: ⭐ U+2B50 (5.2) / 🌙 U+1F319 (6.0) — safe class.
- **Shared flag for a follow-up round**: 🤝 U+1F91D (Unicode 10.0) is
  used in the end banners of all four Round-85 games (and many older
  games). It is the only codepoint in those games newer than the
  Unicode-6 set. It renders on Win10 ≥ v1709; decide in the follow-up
  whether to swap it for a pre-2017 alternative everywhere.
- Bonus observations OUTSIDE the Round-85 scope (same tofu class as
  the rock, not touched): 🪙 U+1FA99 COIN (Unicode 13) in the Tiến Lên
  score chip; 🪑 U+1FA91 CHAIR (Unicode 12) in the Round-92 takeover
  notice; 🫃 U+1FAC3 (Unicode 14) and 🪰 U+1FAB0 (Unicode 13) in Ếch Ộp.

## 2. Board too small — actual cause

The host stage already rendered the board at 1240px (`small=false`).
The user's surface — the own-screen player view (`playerStage`) — calls
`oaqBoardHTML(..., true)`, and `.oqboard.small` was hard-capped at
**max-width: 560px** with cells at min-height 58px / counts 19px /
quan glyph 27px. That cap, not the host CSS, produced the tiny board
floating in the huge stage. (The same `small` variant serves the host
seat panel `mySeatInner`, a control surface — deliberately left
compact.)

Fix (scoped to the player stage so the panel is untouched):
```css
.stage.pstage .oqboard.small { max-width: min(1240px, 100%); }
.stage.pstage .oqboard.small .oqcell { min-height: clamp(58px, 6.4vw, 120px); }
.stage.pstage .oqboard.small .oqnum  { font-size: clamp(19px, 1.7vw, 28px); }
.stage.pstage .oqboard.small .oqquan { font-size: clamp(27px, 2.7vw, 46px); }
.stage.pstage .oqboard.small .oqdots { font-size: clamp(10px, .8vw, 13px); }
```
At 1920px the player board now matches the Round-87 host geometry
exactly (board 1240, cells 180×120, count 28px, quan glyph 46px); at
390px it floors at the old phone sizes (cells 44×58, tappable).

## 3. Muddy brown slab

- Stage tint lightened: `.stage.g-o-an-quan` radial overlay
  rgba(40,16,5, **.46/.46/.32/.18**) → **.30/.30/.20/.10**, flat wash
  .10 → .05. The village backdrop (pot, fence, banana leaves, path)
  now reads around the board on all three surfaces.
- New board backing `.oqwrap` hugs the board group (row labels +
  board): rgba(56,30,10,.50), 2px rgba(255,205,120,.35) border,
  radius 24px, padding 16/20px (12/10px under 560px), max-width
  1288px, soft shadow. Both stage builders wrap `oaqBoardHTML` in it
  (host stage's old anonymous 1240px wrapper div replaced).
- Contrast: no text sits on the lightened tint or the backing — the
  turn banner, last-move line and both row labels keep their Round-87
  dark pills rgba(18,8,2,.84) (composite behind the glyphs is ~84%
  opaque black-brown, so the Round-87 ratios ≈17.6–19.3:1 stand);
  cell text is on the unchanged opaque cell fills. Screenshots confirm
  every label legible.

## 4. Composition

Both stage builders now wrap the OAQ in-game column (banner,
last-move line, board wrap, timer bar) in `.oqcol`, and
`.stage.g-o-an-quan:has(> .oqcol)` becomes a flex column with the
column vertically centred (`flex: 1 1 auto; justify-content: center`).
The dead empty area under the board inside the stage is gone: on the
own view the group fills y≈90–535 of the 536px-tall stage content;
the host stage group fills its stage the same way.

## Extra defect found during verification (fixed)

First phone shot showed the **right quan cell clipped off-screen**.
DOM geometry said the board fit (328px in a 378px stage) but the
grid's scroll width was **370px**: the `.oqboard` tracks
(`0.85fr repeat(5,1fr) 0.85fr`) have automatic minimums, and the dân
dots row (nowrap `●` string) plus the quan label inflated every track
~15% past its fr share; the stage's `overflow: hidden` then clipped
the last column. Latent at phone sizes whenever a cell holds ≥5–6
dân (desktop widths have enough slack to hide it). Fix:
`grid-template-columns: minmax(0, 0.85fr) repeat(5, minmax(0, 1fr))
minmax(0, 0.85fr)` + `.oqcell { min-width: 0; overflow: hidden;
box-sizing: border-box; }`. After: computed tracks are the exact fr
shares (37.03 / 43.59×5 / 37.05) and board scrollWidth = 328 = client
width. Debug probe: `~/workspace/boottest/debug-r94-phone.mjs`.

## Verification

Screenshots (`~/workspace/boottest/shot-r94-oaq.mjs`, rig build
2780036d14), all viewed by the agent:
- [oaq-host.png](sandbox://workspace/nay-party-shots/r94/oaq-host.png)
  — host stage 1920×1017, mid-game (Máy has captured 22 pts incl. a
  quan): board 1244×246, cells 180×120, wrap 1288×366.
- [oaq-own.png](sandbox://workspace/nay-party-shots/r94/oaq-own.png)
  — the user's surface (remote 'own' player, host-run room),
  mid-game after a real move played from that page (BanXa captured a
  quan, +11): board 1240×246, 🗿 in banner + live quan, no 🪨.
- [oaq-phone.png](sandbox://workspace/nay-party-shots/r94/oaq-phone.png)
  — same page at 390×844: board 328 wide, cells 44×58, right quan
  fully visible, no horizontal overflow (scrollW = 390).
- Every cell is still a real `<button data-cmd="oaqSq">` on the
  player's turn (the probe selects and taps `.play` cells and the
  direction buttons render and dispatch) — the Round-verify D2 fix
  is intact.

Tests: oaq-check **27/27**, spectator-check **108/108**, local-test
**ALL PASSED** (707–708 assertions; the run hit the documented
Round-69 soccer harness flake twice and passed on standalone re-runs
— the fixed pump budget vs unbounded golden-goal overtime, unrelated
to this render-only round), extracted page script `node --check` OK.

## Not proven here

Sandbox Chromium ships full emoji fonts, so 🗿 rendering in these
shots does not by itself prove the user's Windows build — the
argument is the Unicode age gap (U+1F5FF, 2010, in Segoe UI Emoji
since Windows 8.1) vs the codepoint their screenshot proved missing
(U+1FAA8, 2020). Their next play session is the final verdict, as
usual. Live-link check is the parent agent's step after deploy.

## Main-agent review fix (pre-deploy)
- Stage floated short in tall viewports (generic .stage min-height is only 400px): OAQ stage now min-height calc(100dvh - 178px) like do-vui, board column centres in a full frame. Re-shot at the users exact 1920x1017: stage 1760x839, board 1240 centred, moai present, no rock glyph, no h-scroll.
