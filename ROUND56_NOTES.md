# Round 56 — desync measurement (user's diagnosis, 2026-12-02)

Question: FPS reads fine, yet motion feels jerky — the user diagnosed
desynchronization between frames, speeds and rhythms. Metric owed:
rendered position vs engine-true position at the same wall-clock
instant, on the local-play path. FPS not used as evidence.

## Method (rig r56-sync.mjs + r56-analyse.py)

Local play, day-ra, 2 keyboard seats + 2 kho bots, weak profile
(SwiftShader + CDP CPU throttle 4x), ~16.5 s of arena play.
Per rAF frame: every view snapshot the render layer received
(serverNow changes) and each mover's DOM-rendered centre converted
to world units. Truth at an instant = linear interpolation between
the snapshots bracketing it (teleports excluded).

## Results

- Snapshot (tick) delivery: metronomic. Inter-arrival mean 62.5 ms,
  p10 50 / p50 66 / p90 68 / p99 73 ms. Bunched pairs (<35 ms): 0.
  Starved gaps (>95 ms): 0.
- Frame delivery: metronomic. dt mean 16.7 ms, p99 22 ms, frames
  >34 ms: 0.2%. Longtasks: 0.
- Render offset vs truth: STEADY trailing lag, mean 0.18u (own seat,
  predicted) / 0.24u (bots) — exactly the deliberate ~75 ms smoothing
  delay from Round 52 at arena speed (~2.7 u/s). p90 0.22–0.38u.
- Oscillation hunt: offset autocorrelation decays monotonically
  (0.80 → 0.51 over lags 2–5); NO periodic peak at the tick period
  or anywhere else. Residual offset std after trend removal:
  0.13–0.16u — interpolation curvature as bots change direction,
  not a rhythm.
- p99 offset spikes (0.76–1.47u) occur only around instantaneous
  displacements (shove lunges / knockbacks), where the engine moves
  a body 1.2u+ in a single tick and any interpolation must guess.

## Conclusion

On the local path there is NO rhythm mismatch to fix: tick cadence,
frame cadence and render motion are synchronized; the only systematic
offset is the constant, deliberate smoothing lag. Removing that lag
re-creates the Round 52 sawtooth (proven then), so the render code is
NOT churned on this evidence.

## CORRECTION (Round 57, 2026-12-03) — this conclusion was WRONG

The user replied "playing alone on my machine also jerks". Re-measuring
with a per-frame stall/leap metric across three games in one session
found the real defect: the render delay is sized from the network
push-gap history, which local play poisons (slow lobby polls, idle
server-room WS pushes); at the 240 ms cap every non-predicted mover
moves in 16 Hz steps. This round measured only day-ra, as the FIRST
game of a fresh page, before the history accumulated — so it saw the
one clean configuration. See ROUND57_NOTES.md. Lesson: a smoothness
measurement must cover later games in a session, not just the first,
and must count frozen frames per mover, not just offsets.

Still unmeasured (cannot be reproduced in the sandbox): remote play
from friends' houses over residential Wi-Fi (bursty packet arrival —
the Round 50 path), and the user's own machine/display. The fork
question has been put to the user: does the jerk appear when playing
alone on their machine, or only when friends join remotely?
