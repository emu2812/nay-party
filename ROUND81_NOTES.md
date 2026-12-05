# Round 81 — Chess colour contrast (user order 23:18, 4 Dec)

User: "đổi màu giao diện sao cho dễ nhận biết đối thủ quân cờ và bàn cờ.
tất cả các game khác cũng thế chứ giờ màu sắc loạn cực khó nhìn cực"
(screenshot: Cờ Vua, white pieces unreadable on the board).

## Diagnosis — measured, from the user's own screenshot

White pieces are solid glyphs filled #FAFAF5. Measured contrast:
- white fill vs light square #EEEED2: **1.13:1** — effectively invisible;
  the piece was only its 1.6px dark outline.
- white fill vs last-move yellow #F6F669: **1.10:1**; vs dark-last #BACA2B: 1.73:1.
- black pieces are fine (5.4:1 on dark squares, 15.3:1 on light) — the
  fault is one-sided, white only.
- Side panel on the dark-green stage: "Chưa có nước đi nào…" in .muted
  #9C744C vs panel #356B4A ≈ **1.5:1**; material-diff gold #B7791F ≈ 1.72:1.

## Fix (src/page.mjs, CSS only; engine untouched)

- `.chpc.w`: text-stroke 1.6px → **2.8px** #191919, plus
  `paint-order: stroke fill` so the thicker stroke does not eat the fill,
  and a stronger shadow (0 0 6px rgba(0,0,0,.7)). The dark outline now
  carries the piece on every square: stroke vs light square 14.9:1,
  vs last-move yellow 15.3:1. Board square colours unchanged (classic
  chess.com green — user asked for readability, not a new palette).
- `.chside .muted` (scoped to the chess side panel only; global .muted
  stays #9C744C for the cream pages): #EFE3C0 → **4.9:1** on the panel.
- Material-diff gold in chessSideHTML #B7791F → #FFC93D → **4.08:1**.

## Verification

- node --check worker.mjs OK; tests/chess-check.mjs 21/21;
  tests/local-test.mjs 699/699 ALL PASSED.
- Live-link photo check: TODO in this round — open the live link, start
  Cờ Vua, photograph the board (white pieces on light squares, on dark
  squares, on a last-move yellow square) and compare against the user's
  screenshot image-526aeb86.png.

## Remaining — the rest of the colour round (user: "tất cả các game")

Not done here: the same photo-audit for the other 20 games. Each needs
its own screenshot + measured fix (arena background vs player colours
from the shared COLORS map vs bullets/obstacles). Scoped plan to follow
in the main chat; this round ships chess first because that is the game
the user photographed.

Deploy: commit 0903c7a (the note's earlier "deaf993" hash was stale).
Push to origin/main was BLOCKED in the overnight background run
(egress denied) — retried in the morning and went through
(8df3d41..0903c7a). Deployed via cf.py; live page byte-verified
(FFC93D + 2.8px outline present, build 06342b4c1b).

## Live verification (2026-12-05 06:44–07:17)
Cloud-browser check on the live link (room 402851, kb mode, bot):
white pieces clearly visible on light squares, dark squares and the
yellow last-move highlight (e2–e4) — both checks YES. Rig screenshot
of the identical page bytes (~/workspace/nay-party-shots/r81/)
viewed: same result — every white piece reads with its dark outline,
and the white pawn on the yellow a4 square stays clear.
INCIDENT during that live check (~00:00–00:13 UTC): room creation
repeatedly failed with "Exceeded allowed volume of requests in
Durable Objects free tier"; recovered after the UTC midnight reset.
Heavy overnight test traffic contributes — keep test volume in mind
near the UTC day boundary. First DO-quota exhaustion seen; recorded
here, not raised to the user as an alarm.
