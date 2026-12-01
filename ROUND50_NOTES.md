# Round 50 — Played every game as a player (video + eyes), three render mechanisms fixed

User verdict on Round 49 (2026-12-01 23:12): still poor quality, still
vanishing/reappearing and jerking. Order: play WITH players using images
and video on the web, check over and over, optimise to the maximum, full
authority. Follow-up order: play substantively EVERY game, not just code.

Method this round: full matches played on the real page (keyboard seats
driven to win + kho bots), CDP screencast video of every session, the
videos watched frame-by-frame at the measured worst moments, screenshots
of all 21 games viewed one by one. Instruments only pointed the eyes;
every claim below was seen on film or in a screenshot.

## Bug 1 — respawns glided across the arena (Đẩy Ra, filmed)

The Round 49 teleport snap tested the anchor jump PER AXIS (> 3u on x
OR y). A diagonal respawn of (2.40, 2.35) = 3.36u total slipped under
both per-axis thresholds, so the character slid at full size from the
fall spot to the centre over ~200 ms instead of popping in. Filmed
pre-fix (seat 7, div peak 2.27u). First fix: hypotenuse > 3 / > 2.5.
Re-play caught two more glides (2.84u, 2.91u jumps) — distance alone
cannot be the gate, because respawn distance varies 1–9u. Final rule:
anchor jump (hypotenuse) > 1.0u AND the isTeleportJump speed gate
(a shove victim's anchor velocity IS its displacement — hot; a
respawn arrives at exactly 0 because trackEnd runs before the
ring-out teleport; contact separation tops out ~0.8u, under the 1.0
threshold). Verified across 4 filmed matches: respawns 11/11, 10/10,
12/12, 12/12 snapped the same frame, 0 glided. R49 shove rig still
passes (fall visible 16 ticks, only jump is the respawn).

## Bug 2 — prediction ran away without limit when pressing into a wall

The predicted branch integrates the held pad every frame; moveEl only
reconciles when an anchor MOVES (the `x === e.tx && y === e.ty` early
return skips the reconcile). Press into a wall/block/body and the
anchor freezes — so the render integrated the pad forever. Measured
on dat-bom: the blob wedged on a block at x −11.83 while its render
walked to +2.40 (14.2u past the truth, still walking). This affected
every predicted game (day-ra, ne-dan, cuop-sao, giu-vuong-mien,
xe-tank, thu-thanh, dat-bom) whenever a player held a direction
against an obstacle — on screen their character left its real body
behind and later snapped back: a core "biến mất / hiện lên / giật"
mechanism. Fix in rafLoop: after integration + the corr spring,
project the anchor segment at now (extrapolation past the newest
anchor capped at 2 ticks) and clamp the render's per-axis lead over
that projection to 0.6u, cancelling any outward corr. Wall-press rig
(rig-r50-wall): 5 s into a block → max lead 0.60 (was 14.2 and
growing); free walk still tracks at ≤ 0.60 lead, input still answers
next frame. Đẩy Ra worst divergence across a full match fell from
~2.5u to 1.57u after the clamp.

## Bug 3 — remote humans were never pad-predicted (key-name mismatch)

predPadFor built the remote pad from the view's pm bitmask with keys
{up, down, left, right}, but the integrator reads {u, d, l, r} — the
pad always read as all-released, so remote humans silently fell back
to anchor-velocity following with a freshness fade: a rubber-band on
every turn for anyone playing from another house. Keys fixed to
u/d/l/r. Also added: a dead blob (alive === false) is no longer
predicted (its corpse wandered off its death spot while the key
stayed held). Verified on the real server path (rig-r50-remote: a
phone page joined as a remote human, played Đẩy Ra by holding
directions on its DiscPad, host screen sampled): 2516 frames,
maxDiv 1.12, zero frames above 1.2, 2 respawns both snapped.

## All 21 games played + watched (sweep, rig-r50-sweep)

Every game engaged, played a real session (2 driven keyboard seats +
bots), was screenshotted 3× and the shots viewed; mover games also
carried the render/truth sampler.

- day-ra: see bugs 1–2. Post-fix matches clean.
- ne-dan: clean. The early "maxDiv 7.24" alarm was a sampler artefact
  pair (dead-blob rows + results transition); death transitions show
  the render tracking until the engine parks the corpse.
- cuop-sao: clean on film. Its 12 "teleports" are shove flights —
  the truth itself jumps up to 6u in one tick; the render bends in
  ~4 frames and lands within 0.1u. By design.
- giu-vuong-mien: clean. One filmed knockback overshoot of ~1.4u past
  the landing, settling in ~150 ms — the anchor-velocity
  extrapolation over a hot landing; bounded, self-correcting.
- xe-tank: clean (dead tank stays as a 0.25 ghost — by design).
- dat-bom: origin of bug 2; post-fix wall-press rig passes.
- thu-thanh: clean (maxDiv 1.01).
- nguoi-que: respawns verified from the log — 7 respawn events, 6
  snapped the same frame (12–19u jumps, the > 8u rule), 1 small jump
  settled in 5 frames. The 53 sweep "glides" are knockback flights.
  The two driven seats died early because the random driver is bad
  at the game, not a product fault.
- da-bong: clean (maxDiv 0.89). One screenshot frame hides Phím 2
  behind the goal post — sampler shows its render tracked fine.
- dua-may-bay: clean (teleports are cloud-stun/gate events ≤ 1.49u).
- can-goc: clean, 60 fps, dead cannon marked with an X as designed.
- chung-mot-than: clean (shared body rides the same moveEl path).
- day-hop: clean (maxDiv 0.74).
- cheo-thuyen: clean; beat inputs from both keyboard seats registered
  (panel hints correctly localised per scheme).
- den-lua-nuoc: clean.
- ech-op: clean; the "missing" frogs are inside bellies (gulp/carry)
  as designed — the carrier's pink belly is visible in the shot.
- do-vui: clean, round 3/8, scores live.
- ma-soi: clean; the only role shown on the big screen belongs to a
  DEAD player (revealed on death, standard). Peek hints localised
  correctly per seat scheme.
- ca-ngua: clean; movable-horse highlights match the turn player.
- tien-len: clean; each panel shows only its own cards; key hints
  localised per scheme (F/G/Q vs X/Z/C verified in the shot).
- co-vua: board renders, turn banner correct. By design there is no
  move input on the big screen — seats play on their own screen's
  board (guide text says so on every surface). The sweep's first
  chess failure was a rig bug (it seated only 1 player; chess needs
  2) — fixed in the rig and re-run clean.

## Not verified here (stated plainly)

- The phone page's own-blob sampler starved because the rig
  backgrounded that tab (rAF suspends); its prediction is the same
  integrator + clamp verified on the local seats, and its DiscPad
  input demonstrably drove its blob on the server (seen on the host
  screen, falls and respawns included).
- Feel on the user's own machine remains the only final verdict.

## Battery

local-test 699 · deep-drive 504/0 · discrim PASS · laser 21/21 ·
chess 21/21 · hostile 105/0 · probe-r47 ALL PASS · probe-r47b PASS ·
extracted page script node --check OK · rig-r49-shove PASS ·
rig-r50-wall PASS · rig-r50-remote PASS.
