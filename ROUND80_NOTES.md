# Round 80 — The connection is never dropped (user order 23:19)

User: "kết nối kia của web nảy party phải không được ngắt bất kỳ khi
nào khi trong chơi game chứ" — the connection must not be interrupted
at any time while in a game.

Design change (src/page.mjs only; engine hash unchanged):
- wsWatchdog() no longer closes anything. The only remaining wsDrop()
  call is clearSession() — the user themselves leaving the room.
- wsAlive(): open + any traffic within 1.5 s (the 1 s in-play ping
  re-proves it ~every second). wsStale() is now exactly !wsAlive()
  (keeping its playing/countdown phase gates) — a ROUTING signal:
  send sites (pads, aim, rescue tick, host pump) already keyed on
  `wsOpen() && !wsStale()`, so a silent socket automatically routes
  over the serialized HTTP lane, and is preferred again the moment
  traffic resumes. Nothing reconnects; nothing is torn down.
- poll() demotion gate during play: 900 ms when the socket is
  provably alive, ~150 ms when it is not — the HTTP shadow lane runs
  in parallel for EVERY game in play (the 120 ms fast-poll interval
  gained a general `phase==='playing' && !wsAlive()` clause instead
  of only the action-game list), so even a genuinely dead return
  path cannot freeze a turn-based game.
- A socket the BROWSER closes still reconnects via onclose.

Verification: local-test 698 ALL PASSED (after the documented soccer
harness flake at :2736 on the first run), deep-drive 504/0, extracted
page script node --check OK. The rig has no WebSocket path (Round 79
finding), so the socket behaviour itself is verifiable only live;
the user's real sessions remain the verdict on feel.
Deploy: build a28bef1611, commit c33e8b0.
