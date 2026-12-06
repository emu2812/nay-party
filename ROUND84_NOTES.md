# ROUND 84 — Colour audit: the remaining 18 games (2026-12-06)

Trigger: user asked why the colour round had stopped after 3 games
("bạn không làm tiếp các game khác ak"). Full authority stands; the
round now covers all 21 games.

## Method
tour84.mjs: fresh local room per game (1 keyboard seat + 3 bots),
screenshot mid-play at 1920x1080 on the current live build
(3a3908a747), every shot viewed by the agent. Verdict per game from
the photo + the CSS behind it.

## Result: 15 of 18 already pass
day-ra, cuop-sao, ne-dan, giu-vuong-mien, xe-tank, dat-bom, da-bong,
dua-may-bay, can-goc, do-vui, tien-len, chung-mot-than, cheo-thuyen,
den-lua-nuoc, ech-op — in every one the players are saturated sprites
carrying the dark name pill (.aname, white on near-black), and every
HUD/score element is either white-on-dark or dark-on-white pills.
No change made (measure-first rule: never fix on suspicion).

## 3 fixes — the same pale-label fault class as Rounds 81-83
1. nguoi-que: damage % (.admg, dmgColor pastels) sat bare on the sky
   (~2.3:1). Now on the standard dark pill rgba(8,8,20,.68).
2. thu-thanh: build-pad cost label (.apadlv "30 xu", #FDEBD0) bare
   on the grass field. Same dark pill.
3. day-hop: goal label (.agoal "DICH") was pale green #8FF5B8 over
   busy crate art. Now dark green #0B3D21 (text-shadow not used —
   the perf blanket strips it during play).
CSS only in src/page.mjs; engine bundle hash unchanged (2e82412032).

## Verification
Re-shot all 3 fixed games on the new build: % labels read at a
glance (30%/10%/0% on pills), "30 xu" pills visible under every pad,
"DICH" dark and legible. local-test 697 ALL PASSED, deep-drive
504/0. Deploy: build 7ba18da268, commit 5d16517; live page verified
to carry both new rules.

## Colour round status: 21/21 games done
Chess (81), ca-ngua (82), ma-soi (83), the 15 passes + 3 fixes here.
The user's own play remains the final verdict on feel.
