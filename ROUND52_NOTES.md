# Round 52 — the 16 Hz stall-surge sawtooth (build a1f06c2388, deployment be3844329a404e10ac95a908f03795ea)

User order 2026-12-02 19:35: still very jerky in all the other games;
check every game as carefully as the Đẩy Ra video work, and experience
it as a real player.

## Method

rig-r52-jerk.mjs: every mover game played for real on the page (two
keyboard seats driven by an objective-chasing autopilot + 'kho' bots),
logging EVERY mover's render position (S.raf) and the view truth per
frame, plus frame cadence and longtasks. No screencast (it contaminates).
Metrics (r52-analyse.py / r52-ripple.py / r52-trace.py): divergence,
steppiness (render near-stopped while truth moves), velocity reversals,
and speed-ripple CV — the render speed's coefficient of variation over
500 ms windows where the truth's path speed is steady. A smooth render
has CV near the measurement floor (~0.15 from 0.01u log rounding).

## Baseline findings (Round 51 build 9b7e677ef9)

- Frame cadence PERFECT in every game: dt median/p90/p99 = 17 ms,
  0% frames > 25 ms, ZERO longtasks. The jerk is not dropped frames.
- Render speed ripple CV 0.39–0.56 for bots in EVERY mover game
  (locals up to 0.82 in day-ra). Frame-by-frame trace (cuop-sao bot,
  truth steady at 3.13 u/s): render speed collapses to 0.59–1.86 for
  one frame at each anchor arrival, then surges to 4.2–4.5 — a stall-
  surge sawtooth at exactly the 16 Hz tick cadence. Divergence stayed
  tiny (0.03–0.12u), which is why position-based checks never saw it:
  the path was right, the SPEED along it pulsed.
- Mechanism: at render delay 0 the render clock sits past the newest
  anchor, so movers are drawn by extrapolation; each arrival re-bases
  them via the corr offset, producing the pulse.
- nguoi-que divergence elevated (bots 0.93 mean / 3.30 p90) from
  constant-velocity extrapolation of fast platformer motion.
- Instrument artefacts disposed of along the way: fly pairing grabbed
  gate markers at frame 1 (planes actually track at 0.11u); ech-op's
  big bot divergence is the swallowed frog riding in a belly (by
  design); temple local CV is inflated by the engine's own stair-step
  displacement pattern (divergence tight at 0.21u).

## Fixes (all in src/page.mjs, render path only)

1. **75 ms render-delay floor** for non-ballistic movers on every
   channel (ballistic movers cap the delay at 25 ms where rt is
   computed, and moveEl measures their offset on the same clock).
   The render instant now sits INSIDE the anchor window; movers
   follow the true segment by interpolation. Own blob unaffected
   (predicted branch). Cost: other movers render 75 ms late — the
   standard trade in every networked game.
2. **Two anchors of history (px2/atP2).** With a 75 ms delay and a
   ~62 ms window, the render instant regularly falls BEFORE the
   newest window; both the render and moveEl's offset measurement
   used to clamp to the window start — a ~12 ms freeze per tick and
   a false offset of ~−v·60 ms injected per arrival (anchor probe:
   corrX pinned at −0.10…−0.15 on a bot flying perfectly straight).
   Both now evaluate the older segment in that region. Teleport
   branch resets px2 too.
3. **Offset measured from the render's projected position**: the old
   segment evaluated at the render instant plus the offset still
   riding on it — not from e.x (last frame's write). That one frame
   of staleness alone kept corrX at −0.07 after fix 2. After fix 3,
   the anchor probe shows **corrX = corrY = 0 at every arrival** on
   a straight constant-speed run.
4. **Predicted reconcile spring tau 80 → 150 ms** (own character's
   divergence sawtooth 0→0.21u at 16 Hz; the Round 50 lead clamp
   still bounds total error).

An intermediate build (floor only) measured first: CV barely moved
(0.42→0.38) — the floor alone moved the defect into the offset path,
which is what fixes 2+3 then removed. Data decided each step.

## Measured after (same rigs, final build)

Bot speed-ripple CV, baseline → final:
cuop-sao 0.42→0.18 · day-ra 0.56→0.29 · nguoi-que 0.42→0.21 ·
giu-vuong-mien 0.43→0.22 · da-bong 0.48→0.28 · thu-thanh 0.39→0.18 ·
dua-may-bay 0.43→0.20 · ne-dan →0.21 · xe-tank →0.20 ·
chung-mot-than →0.18 · day-hop →0.21 · den-lua-nuoc →0.22 · ech-op →0.24.
Locals: day-ra 0.82→0.52 (shove chaos + predicted branch), others
0.19–0.29. Steppiness 1–4% everywhere. Divergence: nguoi-que locals
0.45→0.24 mean (intermediate spring-only build had regressed to 1.52;
the exact offset path fixed that too); nguoi-que bots 0.93→0.67 mean
(p90 2.08 = genuine knockback flights rendered 75 ms late).
Frame cadence unchanged: dt p99 17 ms, 0 longtasks, 0 page errors.

Regression rigs on the new render path: rig-r49-shove PASS (fall
visible, respawn clean, max divergence 0.23u, no rocketing);
rig-r50-wall PASS (lead clamp 0.60 intact); rig-r50-remote: host view
of a real remote phone blob — 5233 frames, maxDiv 0.94 (Round 50:
1.12), 0 frames > 1.2u. Video session (no throttle, real-cadence
assembly, 60 fps CFR): 11 respawns, 11 snapped, 0 glided.

Battery: local-test 699, deep-drive 505/0, discrim 7 PASS, laser
21/21, chess 21/21, hostile 105/0, probe-r47 ALL PASS, probe-r47b
PASS, extracted page script node --check OK. Live /api/version =
a1f06c2388; live page sha256 == rig page sha256 (ed8b0ed1…).

## Honest limits

- day-ra remains the roughest (CV 0.29 bots / 0.52 locals): its truth
  is violent — shove flights with per-tick decaying velocity — and
  the predicted branch still wobbles under constant shove chaos.
  The render path itself is now provably exact on steady motion.
- The 75 ms delay is a real trade: opponents/bots render 75 ms
  behind the truth. Own character is predicted and unaffected.
- Sandbox recording still contends for 1.5 shared CPUs; the attached
  video (r52-day-ra.mp4) is assembled at true cadence but the
  trajectory logs (recorded without screencast) are the primary
  evidence. The user's feel on their own machine remains the verdict.
