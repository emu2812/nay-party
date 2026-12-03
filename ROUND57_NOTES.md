# Round 57 — the real jerk, found and fixed: local play read the network's gap history

Live build `90a4a68472`, deployment `595c2764cdc84a989a0a8bcf442a7fb5` (2026-12-03).
Live page byte-identical to the rig-verified page (sha256 cd3d889a57d83185).

## Trigger

User 2026-12-03 06:54: "chơi một mình trên máy cũng giật" — playing ALONE,
on their own machine, it still jerks. So the fault is on the local path,
on a real machine — not the network, not remote friends.

## Why Round 56 missed it

Round 56 measured day-ra in a FRESH page (first game of the session)
and found metronomic cadence everywhere. The defect below needs the
gap history to accumulate first — it poisons every game AFTER the
first, and on the user's machine (long sessions, many matches) it is
the normal state, not the exception.

## The defect (mechanism proven frame by frame, r57-probe.mjs)

The render delay for non-predicted movers is sized from the p90 of
the state-push gap history (`S._gapWs`/`S._gapH`), capped at 240 ms.
That history is written by the SERVER room's channel — but in local
play the game on screen is the local mirror, whose snapshots arrive
every 62.5 ms. Two poisoning sources:

1. Before the match: lobby-phase polls run at a slow cadence, and
   their multi-hundred-ms gaps sit in the 20-sample history.
2. During the match (live site): the WS handler recorded gap samples
   for pushes of the IDLE server room even though it (correctly)
   ignored their views — pushes seconds apart wrote giant "gaps".
   (The HTTP poll handler already gated on !S.localActive; the WS
   handler did not.)

With the delay at its 240 ms cap, the render clock sits ~3.6 anchor
windows in the past; rt falls before the oldest kept anchor, so the
mover HOLDS at the oldest anchor for 3 of 4 frames and then jumps a
full tick: motion in 16 Hz steps at a clean 60 fps frame rate. The
player's own character is predicted separately and stays smooth —
everything else steps. That is precisely the user's report: fps fine,
motion not synchronized.

Measured before the fix (r57-jerk.mjs, 1920x1080, CPU throttle 8x,
30 s per game): xe-tank bots frozen on 72.6% of moving frames, leaps
26.0%; nguoi-que all seats ~70-73% frozen, ~23-25% leaps. Probe of a
single tank bot: 175/240 frames frozen, every move a full-tick step,
S._rDelayCur = 240. In the same session day-ra (first game, short
history) ran at delay 75 and moved 239/240 frames.

## The fix (page.mjs only)

1. rafLoop: when `S.localActive`, the render delay is the 75 ms
   floor — the network gap history is meaningless for the mirror —
   and `_rDelayCur` snaps to it instead of gliding (the 2 ms/frame
   glide would leave ~1.4 s of stepping at every match start).
2. WS onmessage: gap samples are no longer recorded while
   `S.localActive` (mirrors the poll handler's existing gate).

Remote play is untouched: its delay still sizes from real push gaps.

## Verification

- r57-probe after fix: xe-tank bot rd=75, moved 239/240 frames,
  frozen 0, no step >0.08u — same profile as day-ra.
- r57-jerk after fix (same harsh profile): xe-tank stalls 72.6% ->
  1.2%, leaps 26.0% -> 0.6%; nguoi-que bots stalls ~73% -> ~1%,
  leaps ~25% -> ~0.3%; day-ra unchanged (was on the good path).
  Mean render offset fell too (xe-tank 0.35 -> 0.20u).
- Battery: local-test 699 PASS, discrim PASS, laser 21/21,
  chess 21/21, hostile 105/0, rig-local-all FLAGGED 0,
  extracted page script node --check OK.
- Live byte-identity verified (above).

## Still the user's verdict

The mechanism is proven and removed on the test rig; whether the
game now FEELS smooth on the user's own machine is theirs to say.
If stepping persists there, the next suspects are per-machine
(display/compositor), and the in-page meter's "khựng" counter plus
the game/moment named by the user are the evidence to start from.
