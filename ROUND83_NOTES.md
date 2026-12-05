# Round 83 (DONE 2026-12-05) — Ma Sói colour contrast

Third game in the colour round (user order 2026-12-04 16:18 local:
"đổi màu giao diện sao cho dễ nhận biết đối thủ quân cờ và bàn cờ.
tất cả các game khác cũng thế"). Same method as Rounds 81–82:
measure from a real photo + code, fix CSS only, verify on the live
link with a photo before reporting.

## Diagnosis — measured from the real photo + code

Photo: ~/workspace/nay-party-shots/r75/game-ma-soi.png (Round 75 audit,
2026-12-04; Ma Sói colours unchanged since). The night scene reads
well in the photo — and the numbers confirm it is not the problem:

- Name pills `.wname` (#fff on #0B0E1A): ~19:1. Status pills
  `.wstat` (#DFF5E5 on dark pill): 16.54:1 at night, 11.29:1 on the
  light-blue day scene (#7FB2E0) — the dark pill carries it in both.
- Centre text `.wctext` (#fff on dark pill): 13.52:1 even on day.
- Dead-role chip `.wstat.role` (#FFE9EC on #7A1F2B): 8.80:1.
- Discuss `.chatrow` (white on translucent pill over the dark stage):
  6.96:1. Role chips (#fff on #312E81): 11.42:1. Role cards
  (#4A3226 on near-white): 10.20:1. Banner / instruction lines are
  white on the dark stage image — readable in the photo.
- No change to any of the above.

The real fault is the global `.muted` #9C744C, in all three places
it appears in this game — the same fault class as chess (1.5:1) and
Cờ Cá Ngựa (1.06:1), just less extreme:

1. Keyboard seat panel `.lpanel` (bg rgba(17,12,30,.9) over the dark
   stage ≈ #120F23): **4.49:1** — just under 4.5:1. Hits the witch
   lines "Thuốc cứu đã dùng hết." / "Thuốc độc đã dùng hết."
   (page.mjs:2313, 2317) and the dead-player note "Bạn đã chết — chỉ
   theo dõi bàn luận thôi." (:2329).
2. Phone seat card `#myseat` (.card, bg #fff): **4.18:1**. Same witch
   lines in the "Ghế của tôi" panel (:5384, 5390).
3. Dawn-death rows `.rrow` (bg #FFFDF8): **4.12:1**. Hits "Một con
   sói đã gục ngã!" / "Một người vô tội ra đi…" (:2834).

## Fix (src/page.mjs, CSS only; engine untouched)

- `.lpanel .muted`: #9C744C → **#EFE3C0** (the cream already used for
  the chess / cá-ngựa scoped muted) → **14.68:1** on the dark panel.
- `#myseat .muted`: → **#7C4A1E** (the dark brown from the cá-ngựa
  row fix) → **~7.3:1** on white.
- `.stage.g-ma-soi .rrow .muted`: → **#7C4A1E** → **7.23:1** on the
  white rows.

Scoping note: the only `.muted` lines inside `.lpanel` / `#myseat`
today are Ma Sói's (checked: mySeatInner uses `.muted` only at
2313/2317/2329), so the panel rules touch this game only. The lobby
`.nm.muted` ("P·Trống") and `.small.muted` scheme summary lines are
NOT touched — different surface, left for a lobby pass.

## Verification

- node build.mjs OK; node --check worker.mjs OK; all 3 new rules
  present in the assembled worker.mjs.
- tests/local-test.mjs: **698/698 ALL PASSED**.
- tests/deep-drive.mjs: **504/0** (R82 recorded 505/0; count varies
  by run, 0 failures in both).
- Live link: TODO in this round — open the live link, start Ma Sói,
  photograph (a) the night scene + seat panel, (b) a dawn with a
  death, so the dawn-row line is seen on the white card, and (c) the
  witch panel after both potions are spent if reachable. Report only
  with the photo(s).

## Deploy status — LIVE (2026-12-05, main agent)

- Push was blocked in the background run (egress denied); the main
  agent pushed from the foreground (8e128eb..a95ad9a), deployed via
  cf.py, and byte-checked the live page: all three new rules present,
  build 3a3908a747.
- Photo check on the identical build (rig, 4 seats): night scene —
  name/status pills crisp (unchanged, as diagnosed); dawn after a
  night kill — the death row "Một người vô tội ra đi…" now reads in
  dark brown on the white card (~/workspace/nay-party-shots/r83/
  ma-soi-dawn.png, viewed good), and the dead player's dark panel
  note is cream and readable. The witch potion lines were not
  photographed (needs a witch with both potions spent); they ride
  the same two scoped rules that are byte-verified live and seen
  working on the other two surfaces. Count is now 3 of 21.

## Remaining — the rest of the colour round

18 games left (Cờ Vua, Cờ Cá Ngựa, Ma Sói done). Each gets its own
round with its own photo + measured fix, same as Rounds 81–83.
