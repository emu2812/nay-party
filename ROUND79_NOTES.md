# Round 79 — Socket liveness: pongs count (the "nhịp 2012ms" defect)

Trigger: user 2026-12-04 22:52 "khi nhiều người chơi với nhau nó vẫn giật và
ping cao lắm", then 23:02 a screenshot from their machine of Cờ Vua with the
meter reading "⚡ 60 fps · ping 68ms · nhịp 2012ms · ws", captioned "cực lag".
23:14 clarification: ALL games lag like that when played together online.

## Live measurement BEFORE the fix (cloud browser, two real sessions, room 966216)
- Chess, both tabs idle ~25 s: nhịp stable 1602–1634 ms on both tabs
  (2390–2409 ms right after the board appeared); ping 105–118 ms.
- The channel label (S._lastSrc) FLIPPED between 'ws' and 'http' on both
  tabs between readings — states were arriving via the slow HTTP poll
  roughly as often as via the socket.
- A move (e2–e4) was visible on the other tab by the first check.

## Root cause (code-proven)
`wsStale()` judged the socket by the last STATE PUSH: no push for >2000 ms
⇒ stale ⇒ `wsWatchdog()` dropped the socket and the page fell back to HTTP.
In turn-based games (co-vua, tien-len, ca-ngua, ma-soi) the view changes
only on moves, so a perfectly healthy socket pushes nothing for minutes:
it was dropped every ~2 s, the page ran on the 800 ms poll, moves confirmed
at poll cadence, and the meter's gap history filled with poll-era samples
(nhịp ≈ 1600–2000 ms). The same churn hit any quiet stretch of any online
game, and while a socket flapped, `_gapWs` starved (<6 samples) so the
render delay fell back to the mixed poll history and ballooned — one shared
defect in the connection layer, felt in every game, worst in turn-based
ones. The rig cannot exercise this path (its fake DO has no WebSocket
support at all; pages there run on HTTP by design) — proven by probe79b:
on the rig the player page never opens a socket. Verification of the fix
therefore had to be live.

## Fix (src/page.mjs only; engine bundle hash unchanged 2e82412032)
1. Liveness ≠ push freshness. `S.lastWsMsgAt` is stamped on EVERY socket
   message (state, pong, error, bye) and at open. `wsStale()` now means
   TOTAL socket silence > 3500 ms. The blackhole case the old guard was
   built for is still caught: a dead return path never delivers a pong.
2. The app-level ping (the liveness prover) now fires every 1000 ms while
   playing (was 2000 ms) and was hoisted out of the meter-visibility
   block, so hiding the meter no longer stops it.
3. The stall-rescue 'tick' now keys on `S.lastStateAt` (state freshness
   from ANY source) instead of `S.lastWsAt` (pushes only), so it can fire
   before the first push of a fresh socket.
4. Gap samples carry timestamps (`_gapHT`/`_gapWsT`) and expire after
   12 s (`freshGaps()`), consumed by both the rafLoop render delay and
   the meter — the lobby/countdown era no longer poisons either for
   minutes into a quiet game.

## Verification
- Battery: deep-drive 505/0, discrim PASS, laser 21/21, chess 21/21,
  hostile 105/0, probe-r47 + probe-r47b PASS, extracted page script
  node --check OK. local-test: the two documented harness flakes fired
  (soccer golden-goal bound at :2736, Tiến Lên phone-mode points at
  :3801); standalone reruns green (698 ALL PASSED ×3). Round 79 touches
  no engine code, so engine-suite flakes are independent by construction.
- probe79/probe79b (rig): confirmed the rig has no WS path (documented
  above) — rig results used only as HTTP-path regression evidence.
- Live AFTER: cloud-browser two-session check (chess idle 40 s + move +
  Xe Tăng cadence) — see deployment record below.

Deploy: commit 591dd0c (also carried the previously uncommitted
ROUND78_NOTES.md). Live page byte-check + the two-session measurement
are the closing evidence; the user's own session with friends remains
the final verdict on feel, as always.

## Live AFTER measurement (cloud browser, two sessions, 23:15–23:18)
- Chess room 661168: the e2–e4 move appeared on the other tab
  IMMEDIATELY, turn passed — the gameplay defect (moves confirming at
  poll cadence) is gone.
- Xe Tăng room 951249: driving/shooting synced across tabs, a hit
  registered on both; one mid-action reading showed "nhịp 163ms · ws".
- Caveat: the meter still often read 'http' with high nhịp in this
  setup. In a two-tab single window one tab is ALWAYS backgrounded and
  the browser throttles it (the host tab's 30 ms pump included), so
  states arrived via the poll lane — an artifact of the measurement
  rig, not of two machines each playing in the foreground. Superseded
  the same evening by Round 80's never-drop + shadow-lane design,
  which makes the distinction invisible to players anyway.
