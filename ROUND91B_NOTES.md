# Round 91B — the missing rejection toast: root cause + fix

Live failure (reproduced twice on the live link, room 613212): TV
room, host-run; a remote player who joined with pref 'own' plays
Cờ Caro and taps an OCCUPIED cell on their turn — no rejection
toast, board and turn unchanged. The rig probe91 had PASSED the
same scenario. probe91's illegal move, however, was dispatched by
calling `act({action:'caroMove'})` from page.evaluate — it never
touched the rendered board. The live player tapped the board.

## Root cause (client-side swallow — NOT the WS lane, NOT the ack)

`caroBoardHTML` (src/page.mjs) rendered a cell as a tappable
`<button data-cmd="crSq">` only when `playable && !mk` — an
occupied cell rendered as a plain `<div>`. A tap on it therefore
dispatched NOTHING: no caroMove left the page, no aid was
stamped, no verdict could ever come back. The engine's rejection
('Ô này đã có quân rồi.', engine2.mjs caroMove) and the whole
Round-91 ack pipeline behind it were never reached.

Caro was the ONLY board with this gate: chess, cờ hùm and chiếu
tướng render every point as a click target on the player's turn
(their handlers then select-or-send). The bug existed on every
surface that uses caroBoardHTML (host stage, own-screen player
stage, my-seat panel), in DO-run rooms too — any real tap on an
occupied caro cell was always silent; only programmatic act()
calls (probe91) ever produced the verdict.

Bisect evidence (new probe: ~/workspace/boottest/probe91b.mjs —
TV room via API, join with pref 'own', host-run, REAL pointerdown
on the rendered cell):
- pre-fix build bf62680b27: 6 pass / 5 FAIL — occupied cell
  renders as {tag: DIV, data-cmd: null}; no ILLEGAL_MOVE on the
  host mirror; no view.ack; no toast. Reproduces the live case
  exactly, on the rig, HTTP lane.
- The ack chain itself was verified sound end to end by code:
  buildView attaches view.ack AFTER the per-player 'own'
  override (engine2.mjs, top-level field, never stripped);
  the host push diff (hrPump) includes ack; the DO stores
  hrViews verbatim and its _sendState diff includes ack; the
  player page's WS handler applies the view through render(),
  which calls noteAck(v) before the signature gate. No WS-side
  change was needed.

## Second defect found in the same composition path

probe91b also asserted the 'own' composition — and pre-fix the
relayed view said as:'ctrl', screen:'tv' for a pref:'own'
player. Cause: `localMirror()` (src/page.mjs) rebuilt the
mirror's player records from the host view WITHOUT copying
`pref` (the host view's player projection does carry it,
engine2.mjs). In host-run rooms the host page's buildView then
fell back to 'ctrl'/'tv' for every remote player in tv/mix
rooms — the composition flag (and everything keying off
view.as / view.screen, incl. the setPref toggle state) was
wrong on every relayed view. DO-run rooms were unaffected
(the server room stores pref at join). Fix: localMirror copies
`pref: p.pref || undefined`, mirroring the engine projection.

## Fixes (src/page.mjs only, then build.mjs)

1. caroBoardHTML: `if (playable && !mk)` → `if (playable)` —
   every cell is a button on the player's turn; an occupied-cell
   tap now dispatches caroMove, the engine rejects it, and the
   Round-91 ack carries the sentence back to the toast. A
   comment at the builder records why.
2. localMirror: copy `pref` into mirror player records.

## Verification (rig build 92541b561f)

- probe91b: **11/11** — host-run engaged; view is the 'own'
  composition (as=own, screen=none); legal tap lands; occupied
  cell is a BUTTON[data-cmd=crSq]; ILLEGAL_MOVE recorded on the
  host mirror; verdict rides the pushed view back; toast shows
  "Ô này đã có quân rồi."; board unchanged (2 stones); 0 page
  errors. Screenshot viewed:
  ~/workspace/nay-party-shots/r91b/ack-toast-live-config.png
  (own-screen stage "LƯỢT CỦA BẠN (X đỏ)" + the toast).
- probe91 (original, act-dispatched): still 10/10.
- Battery: ack-check 54, hostrun-check 39, rtc-check 39,
  spectator-check 108, telemetry-check 45, local-test 708,
  deep-drive 589/0 — all green. Extracted page script
  node --check OK.
- NOT covered here (by construction): the live WS lane itself —
  the rig has no WebSocket. The fix removes the failure at its
  source (the command now leaves the page on every lane: HTTP,
  WS-relayed and RTC-control all funnel into the same act() →
  aid → verdict path, and the verdict's return path over WS was
  verified by code as above). A live re-check of the same tap
  on the live link remains the parent agent's step after deploy.

## Round 92 rejoin card — verdict: correct by design, no fix

Exact trigger conditions, from init() in src/page.mjs:
- The probe runs ONLY when sessionStorage has no np_session at
  page load (restored=false) AND localStorage.np_session holds
  a session. It probes /state: alive → S.resumeOffer → the
  green "Vào lại ghế của bạn ở phòng X" card in homeHTML;
  room/seat gone → the saved copy is cleared quietly; network
  failure → kept for next time.
- Same-tab reload and browser-restart WITH tab restore:
  sessionStorage survives → restored=true → the session
  auto-resumes straight into the room (no card needed — the
  card's case never arises).
- Tab closed / browser restart without restore / phone browser
  kills the tab: sessionStorage is empty in the new tab,
  localStorage np_session survives → probe → card. Covered.
- Deliberate leave (the live run's path): clearSession()
  removes np_session from BOTH stores but deliberately leaves
  np_recent — a user who left on purpose gets the quieter
  "Phòng gần đây" chip, whose tap runs its own /state probe
  and re-seats in one tap (observed live: correct seat). The
  big resume card is reserved for ACCIDENTAL session loss;
  showing it after an intentional leave would contradict the
  leave the user just performed.
No real case falls through: every accidental-loss path reaches
the probe, every intentional-exit path reaches the recents
chip, and every still-alive-tab path auto-resumes.
