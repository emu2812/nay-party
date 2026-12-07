# VERIFY 89–93 — COMPLETENESS LEDGER (audit for omissions + correctness)

Written 2026-12-07 by the completeness-ledger agent (node/code level only;
the browser rig is owned by another agent in this campaign). Method: every
claim below was checked against the code (`grep` over `src/*.mjs`), the git
history, and node suites re-run in this session — the round notes were
treated as claims, not evidence.

## 0. Commit / build map (read this first — two hash systems)

The brief's hashes (`7088714ce4`, `6af1a20d93`, `a0c656ccf8`, `bf62680b27`,
`92541b561f`) are **rig build stamps** recorded in the round notes. The git
commits for the same rounds are:

| Round | Git commit | Rig build stamp (per notes) |
|---|---|---|
| 89 | `3ec16a1` | `7088714ce4` |
| 91 | `5be2a5b` | — |
| 92 | `9371ad7` | `a0c656ccf8` |
| 93 | `72b6b4b` | `bf62680b27` |
| 91B | `fa8d80b` | `92541b561f` |
| 90 | *(no commit — gate stopped before any code)* | — |

Uncommitted wave-1 verification fixes present in the tree during this
audit (still uncommitted at audit time): `src/page.mjs` "Round 91C" fixes
(Ô Ăn Quan / chess / Cờ Hùm / Chiếu Tướng illegal-attempt taps now dispatch
so the ack toast can fire — the same defect class as 91B — plus a Tiến Lên
hand-wrap CSS fix), `src/engine2.mjs` telemetry host-merge seat discipline,
`worker.mjs` rebuilt, and the two new suites `tests/spectator-sweep-check.mjs`
+ `tests/telemetry-verify-check.mjs`. This ledger's own fixes (§5) add:
`tests/spectator-sweep-check.mjs` flake fixes and `tests/ack-check.mjs`
§E. Nothing in `src/` was changed by this ledger.

Battery re-run in this session (after all fixes): ack-check **68** ✓
(was 54, +14 from §5.2), spectator-check **108** ✓, spectator-sweep
**1714** ✓ (20/20 consecutive runs after §5.1), telemetry-check **45** ✓,
telemetry-verify **56** ✓, hostrun **39** ✓, rtc **39** ✓, local-test
**708** ✓ (one intermittent failure observed — the documented soccer
golden-goal harness flake, §6.6), deep-drive **588–589/0** ✓ (count
varies by design), hostile **125/0** ✓.

---

## 1. ADOPT items → implemented + tested?

Six ADOPT items exist in FORENSICS_SYNTHESIS.md: A1, B1, B2 (scoped),
B3, C1, C2. Verdicts: **OK ×4, OK-with-caveats ×1 (B1), GAP-closed-by-decision ×1 (A1).**

### A1 — TURN for WebRTC via self-minted ICE credentials — **GAP (not implemented; closed by the Round 90 SKIP decision, not by implementation)**
- (a) Implemented? **No.** No `/api/ice` endpoint, no TURN credentials, no
  TURN `iceServers` entry anywhere: `src/page.mjs:1957` defines
  `RTC_ICE = { iceServers: [stun:stun.l.google.com:19302, stun:stun1.l.google.com:19302] }`
  — STUN-only, unchanged from Round 88B. `tests/rtc-check.mjs` actively
  asserts *"no TURN server is configured (free by construction)"* and
  passes (39/39).
- (b) Tested? The *absence* is test-locked (rtc-check above). The feature
  itself has zero implementation to test.
- Why this is a GAP-by-design, not a defect: Round 90's Step-0 gate failed
  on two independent grounds (metered product vs the user's absolute
  free rule; API token lacks Calls permission — 403/10000), and the user
  delegated the decision ("tôi cho bạn quyết hoàn toàn") → SKIP, recorded
  in ROUND90_NOTES.md and synthesis §D/§3. Reopen conditions are written
  in ROUND90_NOTES.md §3. **This is the single ADOPT item the campaign
  did not deliver as a feature, and the final report must say so plainly.**

### B1 — Acked discrete commands with error codes — **OK** (with two caveats in §6.3)
- (a) Implemented, Round 91 (commit `5be2a5b`), plus 91B (`fa8d80b`) and
  the uncommitted 91C page fixes:
  - Engine: `playerActionAck` + `ackClassify` + `ACK_DISCRETE` (20
    actions) at `src/engine2.mjs:7712–7745`; verdict cache
    `room._ackCache` (bounded 12/seat), `room._ackLast`; `buildView`
    attaches `view.ack` to the issuing seat's player view only —
    `src/engine2.mjs:7030` gates it `role !== 'host' && seat`, so host
    views never carry it (asserted in ack-check §B).
  - Lanes: DO-run HTTP response ack (`src/main.mjs:382`), DO-run WS
    `{type:'error', error, ack}` frame (`src/roomstore.mjs:466–470`),
    host-run mirror funnel `hrApplyOne → E.playerActionAck`
    (`src/page.mjs:1834`) + ack-dirty push rule (`src/page.mjs:1891`).
  - Page: `stampAid`/`ACK_DISCRETE_PAGE` (`src/page.mjs:1193`),
    `noteAck` (`src/page.mjs:1201`) hooked in `render()` and in the
    action/WS-error paths; 2.5 s pending sweep, no resend.
  - Typed vocabulary actually shipped: OK / NOT_YOUR_TURN /
    ILLEGAL_MOVE / WRONG_PHASE / NOT_ENOUGH / GAME_OVER — a superset of
    the synthesis sketch (STALE_STATE and RATE from the sketch do **not**
    exist; nothing in the engine produces them. Not a gap: the sketch
    said "small typed vocabulary (…)" as examples, and every engine
    verdict string classifies into the shipped six — ack-check §A.)
- (b) Tested: ack-check 54 → **68** after §5.2 (classifier vocabulary;
  engine verdicts + per-seat carriage + dedupe for caro, ca-ngua,
  do-vui, and now ma-soi / can-goc / cheo-thuyen; worker-level DO-run
  and host-run relay carriage). Rig Track 2 (per brief): 11
  discrete-command games covered, 14 pad-only games proven
  command-less. Rig proof probe91 10/10 + probe91b 11/11 (real taps).
  Caveats: WS lane never driven on a real socket locally (§6.1);
  chess/hum/ct/oaq illegal-attempt dispatch exists only as uncommitted
  91C code with no node test (§6.4).

### B2 — Kahoot session-recovery layers (scoped) — **OK**
- (a) Implemented, Round 92 (commit `9371ad7`):
  - Durable session: `saveSession()` writes `np_session` to BOTH
    sessionStorage and localStorage (`src/page.mjs:7378–7379`);
    `clearSession()` removes both (:7385–7386).
  - Probe: **scoped variant** — there is no `probeSeat` function or
    endpoint (grep: zero hits in `src/`/`tests/`); the page reuses the
    plain `/state` read with the saved token and maps 200/403/404 to
    seat-alive / seat-gone / room-gone, exactly as ROUND92_NOTES.md
    §A describes. The synthesis asked for "a `probeSeat` answer in the
    state response"; what shipped is the same information over the
    existing endpoint. Functionally equivalent, honestly different in
    shape — recorded here so nobody claims the named endpoint exists.
  - Takeover: `NP_INST` per page load (`src/page.mjs:1132`),
    `BroadcastChannel('np_seat')` fast path (:1134), `claim=1` stamped
    on state/WS/action, server-side `room._inst` stamps, parked page
    (`takenOver` view flag, `{type:'takenover'}` WS frame,
    `SESSION_TAKEN` action code) — grep-verified across page/main/
    roomstore. Inst-less (old-build) requests are never blocked.
  - NOT adopted, as scoped: Kahoot's obfuscated token and hCaptcha —
    correctly absent (grep: no captcha/obfuscation code).
- (b) Tested: spectator-check §takeover (108 suite), rig probe92 32/32
  (rejoin with score intact, takeover parking), 91B notes re-verify the
  resume-card trigger matrix case by case. WS `{type:'takenover'}`
  frame itself: code-path only (§6.1 class).

### B3 — Mid-round spectator joins — **OK**
- (a) Implemented, Round 92 (commit `9371ad7`): `room.spectators`
  (`src/engine2.mjs:3`), `promoteSpectators` (:108) hooked at every
  match-end path (`endGame` :133/:7291, `hrAbort` :7334,
  `syncLocalResults` :7393); join-during-play branch + cap
  players+spectators ≤ `MAX_SEATS` (`src/main.mjs:91–97`); spectator
  view = `buildView(room,'spectator',null)` (:6978–6986) with
  `view.spectators` names-only (:6975); host-run carriage under hrViews
  key 0; only accepted spectator action is `specLeave`
  (`src/main.mjs:275`).
- (b) Tested: spectator-check **108** (Ma Sói night deep-equal + 17
  secret keys absent; Tiến Lên deep-equal + hand-serialisation scan;
  worker lifecycle; takeover; promotion on the host-run reap path) and
  spectator-sweep **1714** (all 25 games, 27 checkpoints — after the
  §5.1 flake fixes). Rig probe92 spectator scenario 32/32 (banner,
  public stage, self-upgrade to seat 4 at match end). Host-run
  spectator lane: same `buildView` proof + key-0 carriage (§6.5).

### C1 — Latency telemetry + per-room history — **OK** (UI rig proof PENDING-WAVE2)
- (a) Implemented, Round 93 (commit `72b6b4b`), hardened by the
  uncommitted wave-1 merge fix:
  - Engine: `teleReset`/`teleReport`/`teleSummary`/`teleEntryOk`
    (`src/engine2.mjs:7221–7275`) — hard validation (remote-human seat
    only, rtt 0–60000, path ∈ {rtc-direct, rtc-relay, ws, http}),
    90-sample cap, aggregate-once into `lastGame.net` at `endGame`
    (:7261) and on the host-run merge in `syncLocalResults` (:7376–7389,
    now with the wave-1 seat discipline: host entries for bot/local/
    host/unknown seats are dropped even when well-formed).
  - Server intake: WS ping branch (`src/roomstore.mjs:323`, pong
    answered first, identity from the socket's pinned attachment),
    HTTP `/state` `tr`/`tp` (`src/main.mjs:166–169`).
  - Page: `teleTick` sampling ~5 s riding existing traffic, host-side
    `hrTele`/`hrTeleSummary` (`src/page.mjs:1963,2109,2120`), results
    card "Kết nối ván này" (:4384), netmeter Kahoot labels at
    <150 / 150–500 / >500 ms (:6607).
- (b) Tested: telemetry-check **45** (aggregation math, validation,
  DO-run flow, host-run merge) + telemetry-verify **56** (wave-1:
  median/p90 known sets, reset between matches, host-entry seat
  discipline §d, identical net lines on host and player results
  views). Rig probe93 9/9 (real host-run match → results card with a
  measured `qua máy chủ · giữa 6ms · cao 6ms` line). **PENDING-WAVE2**:
  the campaign's rig wave-2 telemetry-UI pass is still running; items
  depending on it are not guessed here. WS-ping lane end-to-end and
  real WAN RTC numbers remain unprovable locally (§6.1/§6.5).

### C2 — Đố Vui scoring = Kahoot formula — **OK**
- (a) Implemented, Round 93: `src/engine2.mjs:757` —
  `earned = dt < 500 ? 200 : Math.round((1 - (dt / QUIZ_MS) / 2) * 200)`;
  guide text publishes the rule (`src/page.mjs:2686`: "đúng được
  100–200 điểm — … đúng trong 0,5 giây đầu được trọn 200, đúng lúc hết
  giờ vẫn còn 100"). Streak/×2 rules untouched, applied on top.
  Honest delta (from ROUND93_NOTES, verified against the old formula's
  git diff): the old total was already 100 base + 100→0 speed; the
  measurable changes are the <0.5 s full-points rule, single rounding,
  and the published single expression.
- (b) Tested: local-test Audit Q93 (six timed answers: 0.4 s→200,
  0.5 s→197, 7.5 s→150, 14.999 s→100, monotonicity, fast-wrong→0) —
  local-test 708 green in this session; rig Track 6 quiz boundary
  sweep 12/12 (per brief).

---

## 2. CONSIDER + SKIP items → not half-implemented?

Verdicts: **CLEAN ×11, FOUND ×3** (all three FOUND items are deliberate,
documented fold-ins — none is an accident or a problem).

### CONSIDER items (8)
| Item | Verdict | Evidence |
|---|---|---|
| A2 — AirConsole 25 msg/s budget + merge limiter | **CLEAN** | No `RateLimiter`, no msg/s budget, no merge-throttle anywhere in `src/` (grep zero). Round commits 89–93 touch none. The only bound remains the pre-existing R86 relay queue cap, as the synthesis assumed. |
| B4 — Kahoot potential-answer intent | **FOUND (intentional, scoped)** | Folded into Round 91 as the stretch, exactly as the synthesis proposed: `pickedCount` progress counts for Đố Vui answers + Ma Sói **day** votes (`src/page.mjs:1208,3172,3703,7105`). Ma Sói **night** count deliberately NOT shipped — it would leak which roles are alive (ROUND91_NOTES leak analysis). Not a problem. |
| B5 — Jackbox join error→UX mapping | **FOUND (intentional)** | Folded into Round 92 as scoped: typed join codes `ROOM_NOT_FOUND`/`NAME_EMPTY`/`NAME_TAKEN`/`ROOM_FULL` in `src/main.mjs:65–107`, page retry keys on the code (`src/page.mjs:7405`). `MATCH_LOCKED` deliberately absent — superseded by B3 spectating (comment at `src/main.mjs:85`). Not a problem. |
| C3 — Bloop bot model, aim/slip channels (partial CONSIDER) | **CLEAN** | Bot table untouched: `src/engine1.mjs:128–132` still `de {quizCorrect .45, reactMs [550,1200]}`, `vua {.65, [320,700]}`, `kho {.88, [170,370]}`. No aim-error or slip channel exists in the bot plan generator (grep `aimErr`/`aimError`: zero; `slip` hits are gameplay prose). No future feel round has been started. |
| C4 — Kahoot replay engine (QA tool) | **CLEAN** | No input-log export, no replay probe in `src/` or `tests/` (round diffs contain none). Not built; synthesis said build only when a bug demands it. |
| D2 — Jackbox controllerBranch pinning (incl. cheap kernel: stamp room with creating build) | **CLEAN** | No per-room build stamp, no version-pinning, no `controllerBranch` (grep zero in `src/`). The cheap kernel was also not taken — rooms carry no build field. Consistent with the synthesis "defer until a deploy breaks a live room". |
| D6 — Drawing-game op-log model | **CLEAN** | No drawing game exists in the catalogue (25 games, grep of `GAMES` in `src/engine1.mjs`), and no op-log/stroke-stream machinery exists (grep hits for "stroke" are Chèo Thuyền rowing strokes, a different thing). Conditional item, condition never met. |
| D7a — Server-side chat/name filter | **CLEAN (not implemented)** | No server-side profanity/text filter was added in 89–93 (grep over engine2/main/roomstore: no filter hook on chat/name paths; chat passes through `playerAction` unfiltered as before). The CONSIDER hardening simply hasn't been picked up; it is not half-done. Listed as an open option in §6.7. |

### SKIP items (7, counting C3-exact and D8 as judged no-actions)
| Item | Verdict | Evidence |
|---|---|---|
| A1/TURN (ADOPT in §2 of the synthesis, re-judged SKIP in Round 90) | **CLEAN** | See §1-A1: STUN-only `RTC_ICE` (`src/page.mjs:1957`), no `/api/ice`, no TURN keys/secrets, rtc-check asserts the absence. The Round-90 gate's "nothing was done" claim is true in the current tree. |
| A3 — AirConsole rewind recipe | **CLEAN** | No rewind/fast-forward sim machinery. Grep hits for "rewind" are three comments about *not* rewinding fresher RTC state in view application (`src/engine2.mjs:7185`, `src/page.mjs:1819,8263`) — the opposite mechanism. |
| A4 — CrowdParty regional locator | **CLEAN** | No locator endpoint, no regional socket selection (grep zero); rooms remain code→DO. |
| C3-exact — Bloop SKILL table (.32/.16/.05) | **CLEAN** | See C3 above: no `.32/.16/.05` react constants; our ranges `[550,1200]/[320,700]/[170,370]` ms intact. |
| D1 — Jackbox room migration | **CLEAN** | Grep `migrat` over `src/`: zero hits. |
| D3 — Jackbox audience subsystem | **CLEAN** | No audience id space/endpoints/aggregate primitives. The single grep hit (`src/page.mjs:2734`, "the host keeps every audience's lines") is a Ma Sói chat-visibility comment, not the subsystem. B3's spectator seat is the shipped household-scale answer. |
| D4 — Blooket shard-by-code | **CLEAN (already equivalent)** | No shard code; routing is the pre-existing `idFromName(code)` DO addressing (`src/engine1.mjs:842` area, `roomFor`). Nothing added, nothing needed. |
| D5 — Blooket narrow subscriptions + write/read split | **CLEAN (already our design)** | Per-seat `buildView` projections + validated `playerAction` funnel pre-date the synthesis; 89–93 added nothing here. One sub-item did NOT land: the join-gate `attempts` counter the synthesis called "worth the one line it costs if B5 lands" — B5 landed (Round 92) but grep `attempts` over `src/` is zero. Minor open item, §6.7. |
| D7b — skribbl "close!" feedback | **CLEAN** | No near-miss primitive (grep zero); no guessing game exists for it to live in. |
| D8 — Per-game tuning audit | **CLEAN (no-action verdict holds)** | Constants unchanged: `TEMP_MS 200000` (`src/engine1.mjs:579`), `CANNON_MATCH_MS 360000` (:787), `QUIZ_MS 15000` (:135). Rounds 89–93 touched `src/engine1.mjs` in **no** commit (git show --stat for 3ec16a1/5be2a5b/9371ad7/72b6b4b/fa8d80b: engine2/main/page/roomstore/tests only), so no duration or physics constant moved and no `*_LERP` was introduced. |

---

## 3. User orders 2026-12-07 → delivered state

### (i) Shrink Cờ Hùm + Chiếu Tướng pieces — **DELIVERED**
Round 89, commit `3ec16a1` (`src/page.mjs` + rebuilt `worker.mjs` only;
engine/law/physics untouched — diff stat: page 29 lines). Code-verified
radii in the current tree: lính `r=5.7` (`src/page.mjs:4186`), tướng
`r=8.4` and quân `r=6.9` (`src/page.mjs:4247–4248`); invisible click
circles remain `r=12`. Rig Track 7 geometry re-measurement in this
campaign (per brief): lính 67.2% ≤70%, hùm 82.5% ≤85%, quân 57.5% ∈
55–60%, tướng 70.0% ∈ 68–72%, hit circles intact — **PASS**.

### (ii) Dissect all platforms 100% — **DELIVERED (10 dossiers on disk)**
Verified by directory listing 2026-12-07 (main dossier file sizes):
Bloop `~/workspace/bloop-forensics/` — BLOOP_FORENSICS.md 31,898 B +
BLOOP_GAME_CONFIGS.md 171,166 B + BLOOP_STORES.md 8,086 B +
BLOOP_WEB_FULL.md 206,760 B; AirConsole 23,839 B; Jackbox 34,639 B;
Kahoot 38,923 B; Blooket 19,730 B; Gartic 27,880 B; skribbl 20,464 B;
CrowdParty 27,939 B; Netflix 29,620 B; Portals (Poki/CrazyGames/
Discord) 36,623 B. Plus the synthesis itself,
`~/workspace/nay-party-cloudflare/FORENSICS_SYNTHESIS.md`.

### (iii) Apply what fits, in order 90→93 — **DELIVERED with the 90 exception**
90: gate-stopped, closed SKIP (see §1-A1, §3-iv). 91: commit `5be2a5b`.
91B (live-failure fix found by this campaign's own verification):
commit `fa8d80b`. 92: commit `9371ad7`. 93: commit `72b6b4b`. All four
rounds' notes exist and their battery claims were spot-reproduced in
this session (§0). Wave-1 verification fixes (§0) are built into
`worker.mjs` but **uncommitted** at audit time — the coordinator should
commit them with the campaign's fixes (§5) before calling the tree
final.

### (iv) TURN decision — **DELIVERED as a reasoned SKIP**
User delegated ("tôi cho bạn quyết hoàn toàn"); decision + evidence in
ROUND90_NOTES.md: (1) Cloudflare TURN is metered ($0.05/GB past a
1,000 GB/month shared allowance, no hard stop) vs the user's absolute
completely-free rule (2026-11-24); (2) independently blocked — the API
token has no Calls permission (403, code 10000) and the dashboard is
unreachable from the sandbox. Fallback posture unchanged: STUN-only
WebRTC + Round 86 relay for hard-NAT households. Reopen paths are
enumerated in ROUND90_NOTES.md §3 (user creates key / extends token /
accepts terms).

---

## 4–6. Forgotten / unverified — every known leftover, re-verified

### 6.1 WS-lane frames never driven on a real socket locally — **CONFIRMED OPEN**
The rig's fake DO has no WebSocket support (standing limitation since
Round 79). Two Round 91–93 frames are therefore code-verified only:
`{type:'error', error, ack}` (`src/roomstore.mjs:466–470` — shape and
`playerActionAck` call confirmed by reading) and `{type:'takenover'}`
(Round 92), plus WS-ping telemetry intake (`src/roomstore.mjs:323`).
The HTTP lane proves the same server code paths; the parent agent's
live-link Caro tap proof covers the ack's return trip in production.
**Exact rig retest needed:** none possible on the rig — this needs a
live-link two-tab check (DO-run room, WS connected, illegal move →
toast; second tab takeover → park notice; play 30 s → `lastGame.net`
present). Do not mark closed from node evidence.

### 6.2 "Local keyboard seats get no ack toast" — **CLAIM CORRECTED**
The mechanism claim is true: host views never carry `view.ack`
(`src/engine2.mjs:7030`). The user-visible conclusion is **wrong**:
`localAct` (`src/page.mjs:8606`) toasts the authority's error string
directly — in the localActive path from `localDispatch`'s return value,
in the server path from the action response's `v.error`. Local seats
DO get rejection feedback; it just doesn't travel via the ack/view
machinery (no aid, no dedupe, no typed code). No defect; the earlier
phrasing should not be repeated in the final report.

### 6.3 Ma Sói / Đại Bác / Chèo Thuyền ack coverage — **WAS partial; FIXED in §5.2**
At audit start, ack-check covered these games only via classifier
string mapping (§A). Now covered at engine level (ack-check §E).
Residual rig-side limits stand as stated in the brief: werewolf night
roles are random so a full-UI rig proof can't be scripted
deterministically, and the cannon's spent-ammo button renders disabled
in the UI, so the NOT_ENOUGH path is reachable in production only via
non-UI clients — the engine verdict is now node-proven regardless.

### 6.4 Round 91C (uncommitted) board-tap dispatch — **IMPLEMENTED, NODE-UNTESTED, RIG PENDING**
The wave-1 page fixes make chess/hum/ct/oaq illegal *attempts* dispatch
for a verdict (previously silent deselect / non-button cells — the 91B
class). They are page-side `runCmd` branches; no node suite exercises
`runCmd`, and the rig ack audit (Track 2) ran against the pre-91C or
91C tree depending on timing — **the coordinator must confirm Track 2 /
wave-2 used the current tree, or re-run the board-tap cases** (tap an
illegal destination with a piece selected in chess/hum/ct; tap an
opponent/empty pit in oaq) on the rig. This is the one place where a
91-class silence may still exist unproven.

### 6.5 Host-run spectator lane + real-NAT WebRTC + real-device feel — **UNPROVABLE LOCALLY (unchanged)**
Host-run spectator carriage (hrViews key 0) is proven by the shared
`buildView` deep-equal gate + worker-level spectator tests, not by a
rig spectator-in-host-run-room scenario of its own — probe92's
spectator scenario *was* host-run (day-ra), which covers it; the
remaining unproven slice is a spectator in a host-run *secret* game,
covered only by the projection identity (spectator view ≡ host view,
and the host view is proven leak-free for all 25 games by the sweep).
Real-NAT WebRTC path split and real-device feel remain the user's
verdict, as every round since 88B has stated.

### 6.6 local-test soccer flake — **PRE-EXISTING, NOT a 89–93 regression**
Observed once in this session: `soccer: a 1-human + 3-bot match reaches
results` (local-test.mjs:2812) — the golden-goal overtime bot match
exceeding the harness tick bound; documented in ROUND92_NOTES (line
2772 in that build) and attributable to Round 69's harness bound.
Green on re-run (708). No soccer code was touched by rounds 89–93.

### 6.7 Small open options (not defects)
- D5's join-gate `attempts` counter: not implemented (§2-D5). One-line
  hardening against code guessing; take it or close it explicitly.
- D7a server-side chat/name filter: not implemented (§2-D7a).
- A2's documented 25 msg/s design budget: never written down in code
  or docs beyond the synthesis itself.

### 6.8 PENDING-WAVE2 (per brief — not guessed)
Rig wave 2 (session gauntlet + telemetry UI + 25-game regression) was
still running at audit time. Anything whose only proof would come from
it — notably the telemetry results-card UI on the rig and the full
session-recovery gauntlet — is **PENDING-WAVE2**, to be merged by the
coordinator.

---

## 5. Defects found by this ledger and fixed

### 5.1 spectator-sweep-check was flaky — two test-precondition bugs (FIXED, test file only)
The wave-1 secrecy sweep (the B3 gate for all 25 games) aborted
intermittently, silently skipping every game after the failing one:
- **Ma Sói (~35% of runs):** the sweep made the seer scry `victim` —
  the lowest-seated non-wolf — who is sometimes the seer herself; the
  engine correctly rejects a self-scry ("Không soi được người này.",
  `src/engine2.mjs:7932`), so `seerNotes` stayed empty and the
  ground-truth assert threw. Reproduced 21/60 in isolation. Fix: all
  living wolves now vote (the pack vote the witch gate expects) and
  the seer scries a wolf — always legal, and the note written is the
  secret the sweep exists to hide.
- **Tiến Lên (~6% of deals):** the sweep asserted phase `cards` after
  the countdown, but a dealt **tới trắng** (instant-win hand,
  `src/engine2.mjs:523–534`) legitimately ends the match at the deal
  (phase `tlWin`). Reproduced 5/80 in isolation. Fix: re-deal (bounded
  40) until a normal deal lands.
- Retest: **20/20 consecutive sweep runs green** (1714 assertions
  each); before the fixes the same loop failed ~1 run in 3.
- Root cause class: test preconditions that fight the game's own
  rules/RNG — the engine was right both times. No `src/` change.

### 5.2 ack coverage gap for Ma Sói / Đại Bác / Chèo Thuyền (FIXED, test file only)
Added ack-check §E (+14 assertions, 54 → **68**, 3/3 runs green):
villager `wolfVote` → ILLEGAL_MOVE with per-seat view carriage and
retry dedupe; cannon out-of-turn `setWeapon` → NOT_YOUR_TURN, spent
`mega` (ammo zeroed to simulate a spent stock) → NOT_ENOUGH with the
selection unchanged, legal pick → OK; rowing `tap` ack-ok with retry
dedupe proven against distance+splash totals.

### 5.3 No product-code defect found
Every ADOPT item that was scheduled for implementation (B1, B2, B3,
C1, C2) is present in the code at the locations cited, and no
CONSIDER/SKIP item is secretly half-built. The only undelivered ADOPT
item is A1/TURN, undelivered by an explicit, evidenced decision
(§1-A1). No `src/*.mjs` edit was warranted; `worker.mjs` therefore
needed no rebuild from this ledger.

---

## Verdict counts (for the coordinator)

- §1 ADOPT (6): OK 4 (B2, B3, C1, C2) · OK-with-caveats 1 (B1) ·
  GAP-closed-by-decision 1 (A1).
- §2 CONSIDER (8): CLEAN 6 · FOUND-intentional 2 (B4, B5).
- §2 SKIP (9 rows incl. A1-cleanliness, D4, D5, D7b, D8): CLEAN 9 ·
  problem traces 0.
- §3 user orders (4): DELIVERED 3 · DELIVERED-as-SKIP-decision 1 (iv,
  with iii's Round-90 exception noted).
- §6 open items: WS-lane live check (6.1) · 91C rig retest (6.4) ·
  PENDING-WAVE2 merges (6.8) · two optional hardenings (6.7).
- Defects fixed by this ledger: 2 test-side (5.1, 5.2) · product-code
  defects found: 0.
