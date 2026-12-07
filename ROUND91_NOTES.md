# ROUND 91 — Acked discrete commands + error codes (2026-12-07)

User-approved plan (FORENSICS_SYNTHESIS.md Round 91, adopts B1 +
stretch B4): every DISCRETE player command gets an acknowledgement
with a typed error code, closing the gap ROUND86_NOTES.md stated in
its own verification section — in a host-run room a remote player's
rejected move was SILENT (the host applied playerAction and threw
the verdict away). Built, battery-verified and rig-proven. NOT
deployed, NOT committed — the parent agent reviews and ships.

## Design

### The verdict, recorded once at the authority
- A discrete command (board moves, votes, card plays, quiz answers,
  cannon aim/weapon, chat, rowing tap — the ACK_DISCRETE set in
  engine2.mjs) may carry a client-generated `aid` (page: a per-page
  random base + counter, stamped in act()/tlSend() before either
  lane carries the body).
- New engine wrapper `playerActionAck(room, player, body)`: on a
  first-seen aid it dispatches through the unchanged playerAction,
  classifies the Vietnamese verdict into a typed code
  (`ackClassify`: OK / NOT_YOUR_TURN / ILLEGAL_MOVE / WRONG_PHASE /
  NOT_ENOUGH / GAME_OVER) and records { err, code } in
  `room._ackCache[seat][aid]` (bounded, 12 per seat) plus the latest
  verdict in `room._ackLast[seat]`. On a REPEATED aid it returns the
  recorded verdict with `already: true` and NEVER re-dispatches.
- `buildView` attaches `room._ackLast[seat]` as `view.ack` to that
  seat's own player view only (host views never carry it). The
  verdict therefore rides every transport the view already rides —
  no new lane, no new frame type:
  - DO-run HTTP: a rejection answers `{ ok:false, error, ack }`
    directly (main.mjs); an ok verdict rides the returned view.
  - DO-run WS: rejections send `{ type:'error', error, ack }`
    (roomstore.mjs); ok verdicts ride the broadcast views.
  - Host-run: the body (with aid) queues exactly as before; the host
    page's single input funnel `hrApplyOne` now calls
    `E.playerActionAck` on the mirror, so the verdict is recorded on
    the mirror room and the mirror's own buildView carries it into
    the pushed per-seat views. RTC 'control'-channel commands cross
    the same funnel and get the same treatment.
  - hrPump gained an ack-dirty rule: a seat with an unpushed verdict
    forces its view into the next 75 ms push even when the game
    state stands still (a rejected move changes no state, so the
    old signature gate would never have shipped it).

### Page side
- `noteAck(view)` runs on every applied view (hooked in render())
  and on action-response / WS-error payloads: it matches ackOf
  against this page's pending map; a rejection toasts the engine's
  own sentence exactly once, an ok silently resolves the wait.
  Verdicts for aids this page never sent (another tab, a stale
  verdict from before a reload) are ignored — no stale toasts.
- Timeout: the poll() sweep forgets pending aids after 2.5 s,
  silently. No control is ever locked while awaiting a verdict in
  this UI, so there is nothing to re-enable; no resend is attempted
  (a re-tap is a fresh command with a fresh aid, and the authority's
  dedupe makes any transport-level retry safe).

### Idempotency audit (what a double-send did before this round)
- Already guarded inside the engine (second call is a no-op):
  do-vui answer, ma-soi vote + all night picks, witch flags.
- Would DOUBLE-APPLY or mislead on a retry, now guarded by the aid
  cache: chat (posted twice), ca-ngua roll (a retry after the dice
  landed earned a misleading WRONG_PHASE), board moves after the
  turn passed (a retry earned NOT_YOUR_TURN for a move that HAD
  landed), tien-len play/pass (same shape), cheo-thuyen tap (a
  retry inside the beat window added a second splash).
- Pads and mouse aim are levels, not commands: never stamped,
  never acked, never recorded (asserted in tests).

### Stretch (B4) — "n/N đã chọn" counts, with the leak analysis
Shipped for the two phases whose per-seat cast flags are ALREADY
public in every view, so the count summarises public data and
reveals nothing new:
- Đố Vui question phase: `answered` per-seat flags already render
  as ✓/… chips on the host stage; added the count chip on the host
  scorebar + a count line on the player stage.
- Ma Sói DAY vote: `voted` per-seat flags already render publicly;
  added the count on the host scorebar, the player stage and the
  host-seat panel. The denominator counts living players only.
NOT shipped: any Ma Sói NIGHT count. Night progress would leak
which roles are still alive and still deciding (a stalled count at
n−1 says the missing actor's role is alive), which is exactly the
secret the night phase exists to protect. The witch's wolves-in
flag and the pack's own votes-in count remain visible only to
their owners, as before.

## Verification
- tests/ack-check.mjs (new): **54/54** — classifier vocabulary;
  engine-level verdicts + per-seat carriage + dedupe (caro stones,
  ca-ngua dice, quiz answer); worker-level DO-run (response ack,
  /state ack, retried rejection replays with already:true and does
  not sneak the move in); worker-level host-run (aid survives the
  queue, mirror produces the verdict, pushed view shape carries it
  to the issuing seat only, dual delivery never double-applies).
- Battery: local-test **698 ALL PASSED** (count varies run to run
  by design; failures are the signal), deep-drive **589/0**,
  hostile **125/0**, hostrun-check **39/39**, rtc-check **39/39**,
  caro-check 34, chess-check 21, extracted page script
  `node --check` OK, worker `node --check` OK.
- Rig proof `~/workspace/boottest/probe91.mjs`: **10/10** — host-run
  Cờ Caro (HTTP lane; the rig cannot carry WS, same limit as
  probe86): legal move by real button press lands on the host
  mirror and its OK verdict reaches the player page; after the bot
  replies, the player replays into their own occupied cell → the
  mirror records ILLEGAL_MOVE, the verdict rides the pushed view
  back, the player page toasts "Ô này đã có quân rồi." (screenshot
  `~/workspace/nay-party-shots/r91/ack-toast.png`, viewed: toast
  visible over the live board with both stones on it), the board
  is unchanged, 0 page errors.
- Observed cosmetic note (pre-existing, not introduced here): on a
  short phone viewport the bottom-centred toast pill and the
  netmeter pill overlap slightly; the toast sentence stays
  readable. Left for a layout pass, not this round's scope.

## Not proven here
- The live WS lane carrying `{ type:'error', ack }` (the rig has
  no socket support; the frame shape is additive — older pages
  ignore the extra field — and the code path is the same one the
  HTTP lane proves).
- Real-device feel of the toast timing; the 2.5 s pending window
  is a page-side bookkeeping bound, not a measured network number.

## Main-agent review fix (pre-deploy)
- Toast overlapped the netmeter pill at phone viewports (both bottom-centre): the rejection reason was half-hidden in the probe screenshot. Fixed: #toast bottom 26px -> 48px (src/page.mjs), probe91 re-run 10/10, screenshot re-viewed — "Ô này đã có quân rồi." fully readable above the meter.
