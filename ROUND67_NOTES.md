# Round 67 — Đại Bác dead for a self-seated host: root cause found (2026-12-03)

The user's third cannon report ("không bấm được các phím chơi
tí nào") survived every rig reproduction because all my rigs
seated the host as a KEYBOARD seat (addLocal) or a phone
player. The broken entry is the HOST SEAT: "Ngồi vào ghế trên
màn hình này" (hostJoinBtn), and equally the online-mode
creator (createPhone), who is also a hostSeat. For that seat
the controls live in the "Ghế của tôi" panel (mySeatInner) —
and mySeatInner had NO can-goc branch, so it fell through to
the action-game refusal ("Game hành động cần bàn phím hoặc
điện thoại…"). Reproduced exactly (diag-cannon8): at their
turn the panel had 0 aim buttons, no BẮN, keyboard W/F did
nothing, drag-aim (local seats only) did nothing — every
input the user tried was dead by construction. The earlier
stale-tab hypothesis was wrong.

Fixes (page.mjs):
1. mySeatInner gains a full can-goc branch: aim readout,
   angle/power steppers, face flip, weapon grid, big red
   BẮN, wind/HP lines, and — in online rooms — the player's
   own battlefield (cgFieldHTML), destroyed and waiting
   states included. New cmds myAimStep / myAimFace /
   myWeapon / myFire, relayed for the seat via localAct
   (myFire = a 140 ms pad-A pulse through the same relay).
2. localMirror now copies the room's setup into the mirror
   (room.screen = phoneMode ? 'none' : 'tv') — an online
   room played locally no longer reports screen 'tv', so
   the field and the no-TV wording work there too.

Verification: diag-cannon9 (TV-room host seat): steppers
45→50 by click, weapon switches to cluster, BẮN fires
(phase → shell), 0 errors. diag-cannon10 (online creator):
screen 'none' in the mirror, steppers + BẮN present, field
renders inside the panel. Battery: local-test ALL PASSED
(698; two load-context pump crashes at the soccer golden-
goal drive — pre-existing unbounded-overtime pump, green
standalone repeatedly), discrim PASS, laser 21, chess 21,
hostile 105/0, deep-drive 504/0, probe62 23/23,
probe65 12/12, probe66 8/8.
