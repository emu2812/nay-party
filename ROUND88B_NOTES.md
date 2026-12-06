# Round 88B — WebRTC direct transport (host-run rooms) + "CÁC KHỐI PHẢI ĐÚNG" hitbox exactness

Status: COMPLETE in the working tree. **NOT deployed, NOT committed** (parent reviews and ships).
Build: worker.mjs assembled from src; rig-verified build `3efa6b86c7`.
Brief: (1) Bloop-style WebRTC for remote players in host-run rooms; (2) hitbox/visual
exactness audit across all 15 real-time games, target |gap| ≤ 0.15u between the
collision and the picture.

---

## Part 1 — WebRTC direct transport

### Design (as built)
- Signaling rides the EXISTING room channel (DO WebSocket + the Round 86 HTTP relay).
  SDP offer/answer and ICE candidates are new relayed message kinds; no new server,
  no new endpoint family. Frames are queued server-side as a backup copy
  (`sigPush`/`sigDrain`/`sigClear` on the room record, cap 120/queue) AND pushed
  instantly to the addressee's sockets when available. The player's seat is stamped
  server-side from the validated session, never taken from the frame.
- Topology is Bloop's: the HOST page creates one `RTCPeerConnection` per remote
  player and is the offerer. ICE is public STUN only
  (`stun:stun.l.google.com:19302`, `stun:stun1.l.google.com:19302`) — completely
  free, **no TURN**. Pairs that cannot connect keep the Round 86 relay seamlessly.
- Two data channels per peer, Bloop's exact configs:
  - `input` `{ordered:false, maxRetransmits:0}` — pad STATE messages with a per-seat
    monotonic seq. The host drops seq ≤ last applied for that seat
    (`rtcSeqAccept`, exported via `__NP_ENGINE`); equal seq with a different pad
    bit-pattern still applies (the HTTP lane's edge-merge can legitimately produce
    two snapshots under one base seq). The seq counter persists in sessionStorage
    (`np_padseq`) so a page reload cannot restart below the host's applied seq.
  - `control` `{ordered:true}` — discrete actions (board moves, votes, chat, cannon
    aim/fire, quiz answers). Membership actions (leave/closeRoom/setPref) are
    refused on this lane and stay on the server lane.
- RTC inputs feed the SAME funnel as the relay queue (`hrApplyOne` → `playerAction`),
  so cross-transport dedupe is the seq guard and nothing else. The player sends via
  RTC when the input channel is open, else WS, else the serialized HTTP lane.
- RTC failure/close NEVER counts as a disconnect (Round 80 rules stand): a dead peer
  is closed, forgotten, and re-offered after a 15 s backoff; play continues on the
  relay throughout.
- Telemetry: the host reads `getStats` ~every 5 s per peer; the netmeter line
  appends per-player path text — "Tên: trực tiếp 12ms" / "Tên: qua máy chủ"
  (`rtcTeleText()`). No new panels.
- APK: no native change and no rebuild — the controller APK is a WebView shell
  loading the same player page; modern Android WebView supports RTCPeerConnection
  data channels, so the APK gains the direct path by loading the new page.

Files: `src/engine2.mjs` (sig queues, `rtcSeqAccept`, wired into hrSetup/hrReap/
hrAbort/syncLocalResults), `src/main.mjs` (`rtcSignal` action intercept, `sig`
piggyback on hrPull and on player `/state` as `_sig`), `src/roomstore.mjs`
(`/hrsignal` instant push + WS `rtc` frame intercept), `src/page.mjs` (peer
management both sides, send-path preference, netmeter telemetry), `build.mjs`
(`rtcSeqAccept` added to the `__NP_ENGINE` exports — now six entry points),
`tests/rtc-check.mjs` (new).

### Proof
- `tests/rtc-check.mjs` — **39/39**: seq accept/drop rules incl. equal-seq-different-
  signature; sig queue addressing/drain/cap; worker lanes (offer queued for the seat,
  never entering `_hrQueue`; `_sig` delivered exactly once; answer drained by hrPull
  with the seat stamped server-side; misaddressed/bogus frames dropped); DO socket
  lane with fake sockets (frames forwarded with the TRUE seat even when the frame
  claims another; normal pads still queue with seq intact); page-source contract
  (both channel configs + both STUN URLs present, no `turn:`/`turns:` anywhere).
- Rig proof `~/workspace/boottest/probe88b.mjs` — **25/25** (re-run green on the
  final build): real signaling completed over the product HTTP lanes (offer/answer
  exchanged, both peers stable, channel configs read back from the live
  RTCDataChannel objects: input ordered=false/maxRetransmits=0, control
  ordered=true); ICE candidates flowed and were applied; at the channel boundary,
  pads sent ONLY via the (mock-installed) input channel moved the player's blob on
  the host screen (x 7.33 → 9.73) with the relay ack unmoved; a replayed stale press
  was dropped by the seq guard; a caro move sent via the control channel landed on
  the host mirror board without touching the relay queue; killing the RTC path
  mid-match continued inputs over the relay with no disconnect; 0 page errors.
  Screenshot: `~/workspace/nay-party-shots/r88b/rtc-wiring-dayra.png`.

### What the rig CANNOT prove (user-verdict territory)
- **An actual ICE connection / NAT traversal**: this sandbox drops ALL UDP — proven
  directly (a raw Node dgram send to 127.0.0.1 never arrives), so no ICE pair can
  ever connect between rig pages. Whether a given household's phones connect
  directly or fall back to the relay is decided by their NAT; the relay fallback is
  the guarantee, and it is seamless by construction. No claim is made that any
  specific player's connection will be direct.

---

## Part 2 — Hitbox exactness ("các khối phải đúng")

Method: scripted rig probes (`~/workspace/boottest/hitbox-audit.mjs`,
`hitbox-audit2.mjs`, `hitbox-numeric.mjs`) driving movers into every obstacle/wall
type on the real page; the visible edge is the sprite metric the renderer uses
(canvas sprite rect + the sprite image's opaque alpha bbox). Gap = physics −
picture; target |gap| ≤ 0.15u. Fixes align the COLLISION to the PICTURE.

### The systemic finding
The mascot's opaque body is **0.384u half-width** (alpha bbox 42..214 of 256,
identical for every colour), but the engine assumed a **0.8u** blob radius
everywhere: field clamps, wall slides, blob separation (1.6), pillar stops, crate
body-block. Characters stopped ~0.42u before touching anything, and two characters
floated ~0.83u apart at "contact" (screenshot-verified). Fix: `BLOB_R = 0.42`
(visible radius + clearance) applied at every blob-vs-world contact; per-game
exceptions noted below (tank hull 0.65/1.15, shared blob 0.55).

### Per-game table (gap before → fix → gap after)
| Game | Item | Before | Fix | After |
|---|---|---|---|---|
| ALL blob games | field clamp / wall slide radius | +0.416 | BLOB_R 0.42 replaces 0.8 (CLAMP_X/Y, slideCircle defaults, box/bomber/shared callers) | bomber clamp +0.036, face stop +0.049 (measured) |
| ALL blob games | blob-vs-blob separation 1.6 | +0.832 | separation = 2·BLOB_R = 0.84 (day-ra/fly inline copies too) | stop exactly 0.84 → +0.07 (measured; contact screenshot viewed) |
| day-ra | arena ring vs physics ellipse | −0.077 PASS | — | — |
| day-ra | centre pillar stop (pillar + 0.8) | +0.42 | pillar + BLOB_R | follows BLOB_R |
| dat-bom | hard/soft cell face stop | +0.416 | rad/clamp → BLOB_R (14.58/8.58) | +0.049 (measured) |
| dat-bom | solid bomb vs cell | picture 0.41u in a 1.9u blocking cell | bomb emoji 30→54px (glyph now 0.74u). Solid NOT shrunk: it blocks its cell (genre rule) and Round 77's escape tuning derives from it | residual flagged: picture 0.74u vs 1.9u cell; blast preview + countdown badge carry the rest |
| dat-bom | blast kill | cell-centre rule, cells drawn ≈2×2u | construction-verified | PASS |
| xe-tank | hull vs blocks (rad 0.65, drawn half ≈0.55) | +0.10 PASS | kept; own clamp (FIELD−0.65) so the BLOB_R clamp change can't push hulls past the edge | +0.10 |
| xe-tank | tank separation 1.6 / padNudge rad 0.8 | +0.5 / mismatch | separation 1.15 (two drawn hulls); nudge rad 0.8 → 0.65 = the stepper's own radius | aligned |
| xe-tank | shell→tank (SHELL_HIT_DIST 0.75 vs touch ≈0.71) | +0.04 PASS | — | — |
| thu-thanh | shell→slime (sl.r + 0.35 vs drawn shell r 0.157) | +0.19 | sl.r + 0.2 | ≈ +0.04 |
| thu-thanh | slime→crystal leak (radial 1.35 vs drawn rect 1.97×1.42) | −0.38 early on x | leak = circle-vs-rect distance to the drawn rect ≤ sl.r + 0.05 | flips measured EXACT: x 1.74, y 1.46 (= touch + 0.05) |
| thu-thanh | build-pad reach 1.4 (pad drawn half 0.5) | +0.516 | 0.95 | ≈ +0.03 |
| ne-dan | laser band vs drawn beam + body | −0.059 PASS (Round 63) | — | — |
| ne-dan | bonus-star pickup 1.1 | +0.326 | 0.85 | ≈ +0.04 |
| cuop-sao | star pickup 1.3 (star r 0.39) | +0.527 | 0.85 | flip 0.83 → ≈ +0.06 |
| giu-vuong-mien | crown pickup 1.3 (crown r 0.33) | +0.583 | 0.78 | flip 0.67 → within step quantisation |
| chung-mot-than | maze wall slide 0.8 (shared drawn r 0.53) | +0.265 | 0.55 | +0.02 |
| chung-mot-than | cannonball hit BALL_HIT_DIST 1.35 (ball r 0.31) | +0.51 | 0.88 | +0.04 |
| chung-mot-than | star touch 1.3 | +0.38 | 0.95 | +0.03 |
| day-hop | player vs wall (rad 0.8, body 0.359) | +0.529 | BLOB_R | ≈ +0.11 (incl. one-step quantisation) |
| day-hop | crate body-block 2.4 (crate face 1.59 + body 0.36 = 1.95) | +0.45 | BOX_CRATE_R + BLOB_R = 2.02 | +0.07 |
| day-hop | crate corners | collision is a circle R 1.6; the crate is DRAWN as a 3.18u square — face-exact, corners poke to 2.25 | NOT restructured to AABB (corner/deadlock/goal logic is tuned around the circle) — reported as a known caveat | caveat stands |
| dua-may-bay | gate capture FLY_GATE_R 6.5 (ring drawn r 0.75) | +5.75 | 2.2 AND the page draws the capture zone at exactly 2.2 (dashed seat-colour disc, `.agatezone`) | 0 by construction; banks at 2.1, not at 2.3 (measured) |
| dua-may-bay | boost-ring pickup 1.8 (ring r 0.5) | +1.3 | 1.0 | +0.09 |
| dua-may-bay | storm-cloud stun r 3.6 (drawn r 0.55) | +3.05 | 1.0 | +0.04 |
| nguoi-que | body vs PLAT box (content half 0.431 vs HW 0.45) | −0.019 PASS | — | — |
| nguoi-que | melee reach 2.1 vs fist picture (≈1.23 to victim edge) | damage landed ~0.87u before contact | PICTURE aligned to collision: swing poses render a wide SVG (`swsvg`, viewBox −26..74) with a swoosh arc whose tip reaches 1.68u — what connects is now visible. Screenshot: hit lands with the arc on the victim (10% + hit pose) | arc tip = hit range − victim half-width |
| nguoi-que | feet "float" +0.185 by SVG-bbox math | — | NO CHANGE: contact screenshots show the boots resting on the platform (the bbox method misreads the twin layout; screenshots are decisive) | PASS by screenshot |
| nguoi-que | bullets (|dx|<0.55, |dy|<1.1 vs drawn 0.57/1.02) | ≤ +0.08 PASS | — | — |
| den-lua-nuoc | char vs PLAT box | PASS | — | — |
| den-lua-nuoc | feet "float" +0.268 by bbox math | — | NO CHANGE: screenshot shows the drops resting on the floor (a lower shadow element closes the gap) | PASS by screenshot |
| den-lua-nuoc | gem pickup 1.15 (gem r 0.20) | +0.509 | 0.95 — see the saga note below | collects on the design jump (closest pass ≈0.84–1.02) |
| da-bong | ball radius 0.55 vs drawn opaque r 0.72 | ball sank 0.17 into pitch/posts | SOCCER_BALL_R 0.72; goal rule becomes whole-ball-over-the-line (post plane −16 vs flip −16.6, Δ0.12) | rest height measured EXACT: y = 7.28, bottom on the line (screenshot) |
| da-bong | crossbar slab 0.6 thick vs drawn thin line | invisible slab | 0.25 thick, top unchanged at 4.8 | drawn size |
| da-bong | ball-vs-player contact used PLAT AABB (0.9×1.8); drawn mascot is 0.95×1.2, feet at the box bottom | headers/blocking on 0.6u of air over the head | contact box = the drawn mascot (half-width 0.48, head at centre −0.3, feet at +0.9) | picture box |
| da-bong | ball centre inside a solid teleported to the solid's TOP | (latent bug) | minimum-penetration-axis eject | sane physics — see the soccer saga below |
| da-bong | kick reach 2.3 | — | INTENTIONALLY untouched: there is no kick pose to measure against, and it is a tuned gameplay value | — |
| ech-op | fly eat FROG_EAT_R 1.25 (fly r 0.25 + frog 0.42) | +0.581 | 0.95 — see the saga note below | ground flies collect by design |
| ech-op | spikes (feet-box test) / frog picture vs PLAT box | PASS by construction; frog grounded in screenshot | — | — |
| cheo-thuyen | — | no spatial mover-vs-obstacle collision exists (beat/timing game) | nothing to audit | — |

### Two radius sagas (measured, not guessed)
- **Temple gems**: a first-pass 0.68 (gem r + char half-width) made the two pool
  gems effectively uncollectable — they float 0.8 above the standing centre to be
  grabbed MID-JUMP, and the design jump's closest centre approach is 1.02
  (trajectory logged tick by tick). At 0.95 the jump collects (pass ≈0.84 from the
  test's takeoff), a ground run still cannot (the ground there is the lethal pool).
  local-test's four approach legs were re-based to the new radius with comments.
- **Frog flies**: same shape — the chamber flies float 0.9 above the floor as
  ground-pass pickups; 0.72 made them hop-only, and a carrier cannot short-hop
  (its jump carries 6.1u, onto the spikes), breaking chamber 1's route. 0.95 =
  the frog's upward snap (picture touch at its top is 0.71, so a fly is eaten up
  to ~0.24u before literal contact — the cost of the level's fly placement).

### The soccer saga (the round's biggest find)
Putting the ball at its true radius (0.72) collapsed bot-match scoring
(controlled A/B with the test's own harness: pristine replica finished 7/8 bot
matches, radius-only build 1/6, and the ball never passed |x| 15.7 in the goal
band). Capturing pristine goal trails showed why: **essentially every bot-match
goal on the old build was a physics exploit** — the ball's centre clipped into
the goal's side wall, the centre-inside-solid branch teleported it to the wall's
top (y = −9.55), and the ensuing chaos produced own-goals (all sampled goals:
ownGoal by the defending goalie, near-identical trails). Legitimate bot goals
essentially never happened; the bug was load-bearing.
Resolution, keeping the physics honest:
1. centre-inside-solid now ejects along the minimum-penetration axis (the bug
   itself, fixed);
2. the ball-vs-player contact box is the drawn mascot (above);
3. the crossbar rect is its drawn thickness (above);
4. bots got a legitimate finish: a bot shooting in the attacking third uses the
   low drive (previously bots only ever lobbed — their pads carry no u/d), and
   the goalie bot commits to a charge at 2.6 instead of 3.2 (it was tuned in a
   world where finishes were exploits).
Final A/B on the same replica: **6/8 bot matches finish, 5 of them in regulation
with real scorelines** (0-1, 0-2) — the pristine completion class, now earned
legitimately. The all-xanh lean in the replica is the test setup (seat 1 is an
idle Đỏ forward). The remaining golden-goal stalemates are the same failure
mode the pristine build had (~1/8 beyond budget).

### Protected numbers — untouched, proven
`tests/discrim-check.mjs` PASS (7/7): tank dx 5.330 @2000ms, stickman apex 4.20 /
air 1875ms, temple apex 3.15 / air 1750ms / run 5.200, box dx 3.20 / 4.80.
Bomb fuse 3000ms untouched. No fix in this round required moving a protected
number, so the brief's stop-and-report branch never triggered.

### Test updates (per the test-update rule — user-ordered spec changes only)
`tests/local-test.mjs`, each with an in-code Round 88B comment: steal star drive
3→4 ticks (radius 1.3→0.85) + header comment; crown pickup window and the
cascade positions (grab 1.3→0.78: stop x 0.66, holder run 6.69→6.33, shove drop
13.09→12.73); box aligned-push expectation +2.8→+3.4 (body-block 2.4→2.02 —
spots now start outside contact, close, then push); box separation comments
(1.6→0.84); temple gem approach legs ×4 (−2.2→−2.0/−2.05, 2.2→2.0, 2.15→2.05);
soccer kickoff ball height 7.45→7.28 (×2, = 8 − SOCCER_BALL_R).

### Screenshots (all viewed)
`~/workspace/nay-party-shots/r88b/`: before — dayra-blob-contact.png (the 0.83u
air gap), shot-{xe-tank,den-lua-nuoc,ech-op,da-bong,dua-may-bay,nguoi-que}.png
(decision shots); after — after-{day-ra (bodies touching), dat-bom (crate contact
+ 54px bomb), dua-may-bay (gate zones visible), nguoi-que (swing arc + hit),
da-bong (ball resting on the line), day-hop (crate flush at the wall),
chung-mot-than (ball touching the shared blob), thu-thanh (staging-limited:
the page drew the synthetic slime at boss scale — the leak fix is proven
numerically instead: flips exact at 1.74/1.46)}.

### Battery (final build 3efa6b86c7)
- local-test **ALL PASSED** — 699 assertions (×3 runs: 699/699/698; the count
  varies by conditional asserts, as documented)
- deep-drive 588 passed, 0 failures
- discrim PASS (7/7, no FAIL)
- hostile-check 125/0 · laser 21 · chess 21 · caro 34/0 · oaq 27/0 · hum 23/0 ·
  ctu 32/0 · hostrun-check 39 · edge-carry-check 20/20 · rtc-check 39/39
- probe-r47 ALL PASS · probe-r47b PASS · probe88b 25/25 · rig-local-all FLAGGED 0
- extracted page script (rig-served) `node --check` OK · `node --check worker.mjs` OK
- hitbox-numeric: leakX 1.74 = expected, leakY 1.46 = expected, ballRestY 7.28 =
  expected, blobSep 0.84 = expected, flyGate banks at 2.1 / not at 2.3

### Honesty box
- WebRTC: the data plane across real NATs is unproven here (sandbox drops all
  UDP by construction). Direct-vs-relay per household is NAT's decision; the
  Round 86 relay remains the guarantee and the fallback is seamless.
- Soccer bot matches: completion restored to the pristine class on the replica,
  but golden-goal stalemates still occur at roughly the pristine rate; a match
  with an idle human forward leans xanh for structural reasons.
- dat-bom bomb picture (0.74u) still underfills its blocking cell (1.9u) — the
  cell-block is the genre rule and Round 77's escape tuning depends on it; the
  blast preview column communicates the danger zone.
- day-hop crate corners: circle collision vs a square picture — face-exact,
  corners generous by up to ~0.66u at 45°. Not restructured this round.
- Real-device feel (all games) remains the user's verdict, as always.
