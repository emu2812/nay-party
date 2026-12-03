# Round 61 — Input buffer: presses are remembered, holds work

Trigger (user, 2026-12-03 18:42): "các nút bấm được nhận được nhưng
không bấm liên tiếp, không bấm giữ được và sự phối hợp các nút chưa
nhịp nhàng" — buttons ARE received, but repeated presses fail, holds
fail, combos are uncoordinated. Playing alone.

## Root cause (engine, both surfaces, every scheme)

Every action verb in the engine was a bare per-tick edge
(`pad.a && !padPrev.a`) with NO memory and NO held-level acceptance:
- ne-dan jump: edge only, gated by air<=0 && jumpCd<=0 — a press
  while airborne or during the 15-tick cooldown was consumed by
  that one tick and lost.
- nguoi-que: jump/atk/hvy/dash all bare edges (fightIntent).
- den-lua-nuoc, da-bong, ech-op: same pattern for jump/kick/gulp.
Mashing at 4-5 presses/s mostly landed inside unready windows and
vanished; holding an action button did nothing after the first
press; in a combo, whichever half arrived during the other half's
recovery was dropped. The presses were received perfectly — the
game threw them away. This is the classic missing input buffer.

## Fix (src/engine2.mjs only)

- `g.pressBuf` (createGame state): playerAction stamps every
  rising edge of u/a/b/x/y with a 4-tick memory (~250 ms).
  snapshotPad ages the stamps once per simulated tick (it runs at
  the end of every simulate*Tick, inner catch-up loops included).
- bufHit/bufTake helpers: intent builders consult the stamp next
  to the raw edge; the firing site takes the stamp, so one press
  can never fire twice.
- Jumps additionally accept the HELD level wherever the consumer
  is ground/cooldown gated: dodge (air+jumpCd gates), temple,
  soccer, frog — holding the button hops again on landing.
- Fight keeps edge+buffer only (its double-jump counter would
  merge held jumps); atk/hvy/dash take their stamps on firing and
  stay paced by atkCd/hvyCd/dashCd.
- Arena/bomber dash (collectMoves) accepts the buffered B press.
- NOT buffered, deliberately: bomber burst (a remembered press
  could place a second bomb on the next cell), cannon fire
  (turn-based), level-read verbs (shove, tank/defend fire) which
  already repeat on hold.
- Cooldowns unchanged: the buffer widens WHEN a press may arrive,
  never how often an action repeats.

## Proof

- probe61-buffer.mjs ALL PASS: dodge press 2 ticks before cooldown
  end fires on expiry; held A re-jumps; fight attack pressed during
  the previous swing's cooldown swings on expiry; frog press just
  before landing jumps on landing.
- Bug caught by the battery: the temple fire site used `seat`
  where the stepper's variable is `p.seat` — ReferenceError inside
  the tick killed the temple game (hostile-check named it). Fixed.
- Battery: local-test PASS x4 (698-700 assertions; one earlier
  failure at the soccer 1-human+3-bot match assert — idle humans,
  bot brains untouched by this change, 4 green reruns), discrim
  7 PASS (apex/air/discrimination numbers unchanged), laser 21/21,
  chess 21/21, hostile 105/0, deep-drive 504/0, probe58 ALL PASS,
  probe-r47 ALL PASS, r47b PASS, rig-local-all FLAGGED 0,
  r59-input 8/8, extracted page script node --check OK,
  r57-jerk stalls xe-tank 1.4-1.8% / nguoi-que 1.0% (no regression).

## Deploy

Build 56c942dff4, deployment 87bf0c4b04f3493387cc61ef921e1d77.
Live page byte-identical to the rig-verified page (sha256
753499a1e247c4d8 both sides); live /api/version = 56c942dff4.
