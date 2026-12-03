# Round 68 — the three setups are separate, end to end (2026-12-03)

User order (22:17, repeating 21:08 with emphasis): "tách
riêng biệt 3 chế độ chơi cho tôi". Round 66 had split the
lobbies and the player pages, but the ONLINE creator still
landed on the TV host page (stage + a bolted-on seat panel) —
the modes were still sharing the biggest screen of all.

1. The room itself now carries its setup: room.mode is
   'tv' | 'kb' | 'online' (set at creation, exposed on every
   view, copied into the local mirror). Screens key off
   view.mode instead of page-side flags.
2. ONLINE: the creator is a player like everyone else.
   During a match and at results their page IS the player
   page — their own onstage field, their own controls, sized
   for their device — rendered from their seat view, with
   their pad relayed for their seat (sendPad hostPlayer
   branch), their game verbs routed to their seat (act()
   PLAYER_VERBS -> localAct), desktop keyboard driving their
   pad too (pkActive/pkTranslate read myView), and a slim
   host strip on the results screen (Chơi lại / Chọn game
   khác / Bục vinh quang). The lobby stays the host lobby —
   that is where the host powers live. The "Ghế của tôi"
   panel no longer appears in online rooms.
3. The aim steppers read the cannon from myView when the
   creator plays (they read the host view before and silently
   did nothing — found by probe68).
4. Đại Bác no longer renders the generic pfield (an empty
   sky box) above its real field on player pages.

Verification: probe68 8/8 (online lobby grid; in-game
player page with field+pad and NO stage; disc hold moves
the creator's blob; cannon steppers move their cannon
45->50; pad A fires). probe66 8/8, probe65 12/12,
probe62 23/23, local-test 699 ALL PASSED, discrim PASS,
laser 21, chess 21, hostile 105/0, deep-drive 505/0.
Screenshots: online-creator-dayra.png (player page),
online-creator-cannon.png (own field after firing).
