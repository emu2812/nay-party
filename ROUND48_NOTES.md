# Round 48 — per-game check of everything, one game at a time (user order 2026-11-29 22:09)

Method: rig-r48-sweep played EVERY game in local mode on the real page (2 keyboard seats + 2 bots): engage → main phase → mid-play screenshot → per-game state probe → seat-2 input effect (hold D, measure displacement) → frame time → page errors → quit-to-lobby disengage. All 21 screenshots personally viewed. Every failure was re-run carefully until its mechanism was proven (user order 22:19: "cứ có lỗi là chạy lại cực kỹ").

## Universal results (all 21 games)

- Engaged local play, reached the main phase, ZERO page errors, exited cleanly back to the lobby.
- Frame time ~17 ms (≈59 fps) on every game in the sweep environment. (The sweep's raw `S._fpsAvg` reading of "17" is a frame-TIME in ms — line 4283 converts `1000 / S._fpsAvg` — not an fps fault.)
- Input effect: in all 14 movement games the seat-2 pad registered (LK pad r=true) and the character moved +1.05…+3.18u in 0.9 s.
- Per-game state probes sane: quiz question + 4 options; bomber board fully rendered (101 stage nodes); defend crystal 10 HP + slimes spawning; rowing distance accruing (15 m by bots at capture); temple hearts 5, gem counters live; frog hearts 4, flies 3; chess board 64 + turn set; cannon turn set; chung shared body + 4 leg owners; box crate + goal + "Mê cung 1/9".
- Secrecy verified visually: Ma Sói big screen shows NO roles (village asleep); each local panel shows only its own seat's night prompt. Tiến Lên panels each show only their own 13 cards.

## REAL BUG found + fixed: panel hints named the WRONG key for arrows-scheme seats

`lkLocalizeKeys` rewrote 'phím A/B/X/Y' with chained `.split().join()` passes. The passes re-processed their own output: for the arrows scheme, A maps to the X key, so 'Phím A' first became 'Phím X' — and the later X pass rewrote it AGAIN to 'Phím C'. Every 'A' hint for an arrows seat (dice roll in Cá Ngựa, rowing in Chèo Thuyền, quiz answers, …) told the player to press C — their X button — which does nothing there. WASD seats were correct by luck (F collides with nothing).

Fix: single-pass regex replace (one alternation: the 'A/B/X/Y' token OR 'phím/phím X' with a letter guard). Two traps hit and recorded while fixing:
1. The first fix used backslash escapes (`\p{L}`, `\/`) — the page-script embedding eats backslashes, the served regex was garbage and the whole page script failed (caught instantly: rig's `act` never defined + extracted-script `node --check`). Final pattern is backslash-free (`[/]` classes, `[A-Za-z0-9]` guard).
2. The first backslash-free version dropped the `g` flag — only the FIRST 'phím …' per panel was localised. The careful re-run caught it on Tiến Lên's 3-button footer (B and X stayed unlocalised). Flag restored, re-verified.

## Second fix: Tiến Lên panel footer never localised

The footer used bare pad letters ('A lật chọn · B đánh · X bỏ lượt') that the localiser never rewrote — keyboard seats saw pad names, not their keys. Rewritten in 'phím …' phrasing; verified end-to-end.

## Verification of the fixes (rig-r48-keys, by reading the live panels)

- Chèo Thuyền: WASD 'Phím F = chèo', arrows 'Phím X = chèo' (was 'Phím C').
- Tiến Lên footer: WASD 'phím F lật chọn · phím G đánh · phím Q bỏ lượt'; arrows 'phím X lật chọn · phím Z đánh · phím C bỏ lượt'.
- Cá Ngựa: WASD 'nhấn phím F để thảy', arrows 'nhấn phím X để thảy' (turn advanced for real; the engine's 30 s idle auto-play confirmed present — a stalled seat can never freeze the game).
- Full battery on the final build: local-test 698, deep-drive 505/0, discrim PASS, laser 21/21, chess 21/21, hostile 105/0; extracted page script node --check OK.
- Deploy: build 78319adcd0, deployment c6986b77; live page sha256 == rig page sha256.

## Not found / not changed

No engine faults, no rendering faults, no completion faults in this sweep (deep-drive also plays every game min+max seats to results: 505/0). Known leftovers the user has not asked to change remain: fly planes smallish, chung classic walls plain, cheo-thuyen water plain. The user's felt verdict on their own machine is still the open item for Rounds 35–48.
