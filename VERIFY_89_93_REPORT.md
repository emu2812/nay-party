# VERIFY 89–93 — EXTREME VERIFICATION REPORT

Campaign: re-verify EVERYTHING added in Rounds 89–93 (the forensic-adoption
program), run 2026-12-07 on the coordinator's order "TEST CỰC KỸ XEM KỸ
MỌI ĐÓNG GÓP". Method discipline (Round 91B lesson, applied everywhere):
every UI assertion was made with REAL pointer/keyboard events on RENDERED
elements; `evaluate()` was used only to READ state. The rig was serialised
(one heavy rig run at a time). Live build at campaign start: `92541b561f`.
Final tree build after all campaign fixes: **`ea2ecd65fb`** (rig-verified;
**NOT deployed, NOT committed** — the wave-1/ledger fixes are in the
working tree, see §9).

## 0. Totals

| Track | Result |
|---|---|
| 1. Full battery (17 suites) | **PASS** — all green; only the documented pre-existing soccer harness flake (see §8.1) |
| 2. Ack coverage audit (25 games) | **PASS after 3 defects fixed** (D1, D2, D3) |
| 3. Spectator secrecy sweep (25 games) | **PASS** — 1714 assertions, zero leaks |
| 4. Session recovery gauntlet | **PASS** — 4(a)–(e) all pass (4(d-iii) at worker level, by design) |
| 5. Telemetry | **PASS** — 1 defect fixed (T1); node 45+56, UI card verified from real play |
| 6. Đố Vui scoring boundary sweep | **PASS** — 12/12, guide text matches implementation |
| 7. Round 89 geometry | **PASS** — all four ratios in target, hit targets intact |
| 8. Regression play (25 games) | **PASS** — 24/25 to results in browser, 0 page errors everywhere; chieu-tuong past mid-match in browser + full-match covered by deep-drive |
| Ledger (§10) | ADOPT: OK 4 · OK-caveats 1 · GAP-by-decision 1 (TURN) — CONSIDER/SKIP: no accidental implementations |

**Defects found in the whole campaign: 6** (3 product UI defects in Track 2,
1 product data defect in Track 5, 2 test-suite defects in the ledger) —
**all fixed and retested green.** Nothing is left red.

---

## 1. Track 1 — Full battery (node suites, from `tests/`)

| Suite | Result |
|---|---|
| local-test | PASS — 708 ALL PASSED (see §8.1 for the intermittent soccer flake) |
| deep-drive | PASS — 588–589 passed, 0 failed (count varies by design) |
| discrim-check | PASS — 7/7 (tank dx 5.330, bomb fuse 3000 ms, stickman apex 4.20/air 1875 ms, temple apex 3.15/air 1750 ms, temple run 5.200…) — protected physics numbers unchanged |
| hostile-check | PASS — 125/0 |
| laser-check | PASS — 21 |
| chess-check | PASS — 21 |
| caro-check | PASS — 34 |
| oaq-check | PASS — 27 |
| hum-check | PASS — 23 |
| ctu-check | PASS — 32 |
| hostrun-check | PASS — 39 |
| edge-carry-check | PASS — 20 |
| rtc-check | PASS — 39 (includes the assertion that NO TURN server is configured) |
| ack-check | PASS — 54 at battery time → **68** after the ledger's §E extension (§10.5) |
| spectator-check | PASS — 108 |
| telemetry-check | PASS — 45 |
| rig-local-all | Not present as a node suite in `tests/` (16 suites exist); the browser-rig equivalent is Tracks 2/4/8 of this campaign |

Embedded page script: extracted from the *served* page (single script
block, 518,912 chars) → `node --check` **OK**; `node --check worker.mjs` OK.

## 2. Track 2 — Ack coverage audit (the big one)

Discrete commands were enumerated from `ACK_DISCRETE` + `playerAction`:
**11 games have discrete commands; 14 are pad/aim-level only** (day-ra,
ne-dan, cuop-sao, giu-vuong-mien, xe-tank, dat-bom, dua-may-bay,
chung-mot-than, day-hop, thu-thanh, nguoi-que, den-lua-nuoc, da-bong,
ech-op — their only inputs are `pad` levels and, for xe-tank/thu-thanh,
mouse `aim` vectors; both are deliberately un-aided and un-acked, asserted
in ack-check). For each discrete-command game: one LEGAL command (applied,
no error toast), one ILLEGAL command (Vietnamese reason toast on the player
page + state unchanged), and a rapid DOUBLE-SEND (applied exactly once) —
all by real taps on rendered elements, in DO-run and/or host-run as tabled.

| Game | Commands | Modes driven on real UI | Legal | Illegal → toast + state intact | Double → once |
|---|---|---|---|---|---|
| co-caro | caroMove | DO + host-run | ✅ | ✅ "Ô này đã có quân rồi." | ✅ |
| co-vua | chessMove | host-run | ✅ | ✅ after D1 fix: "Nước đi không hợp lệ." | ✅ |
| co-hum | humMove | host-run | ✅ | ✅ after D1 fix: "Nước đi không hợp lệ." | ✅ |
| chieu-tuong | ctMove | host-run | ✅ | ✅ after D1 fix: "Nước đi không hợp lệ." | ✅ |
| o-an-quan | oaqMove | host-run | ✅ | ✅ after D2 fix: "Chỉ rải được ô dân của bạn." | n/a (select-then-sow; aid dedupe at engine, ack-check) |
| tien-len | play/pass | DO | ✅ | ✅ after D3 fix: "Chưa chặn được. Đánh bộ mạnh hơn hoặc bỏ lượt." | ✅ double Pass → 1 |
| do-vui | answer | DO | ✅ | By design: re-answer is locked by the engine (first answer stands, choice unchanged); feedback = answered state + n/N count | ✅ still 1 answer |
| ca-ngua | roll/move | DO (roll UI) + engine (move) | ✅ | Engine: "Ngựa này đi không được." (ILLEGAL_MOVE) | ✅ double-click roll → exactly 1 die; same-aid retry → `already:true` |
| can-goc | setAim/setWeapon | engine (host-run mirror path) | ✅ | ✅ "Chưa tới lượt bạn chọn đạn." / "Loại đạn không hợp lệ." / "Chưa tới lượt bạn căn góc." | ✅ same-aid setAim retry does not re-aim |
| ma-soi | vote, night picks, chat | engine (host-run mirror path) | ✅ (ack-check + deep-drive) | ✅ "Chưa đến lúc bỏ phiếu." / night chat "Chỉ trò chuyện được trong lúc bàn luận ban ngày." / non-wolf wolfVote "Chỉ có sói mới chọn con mồi." | ✅ same-aid chat retry replays, never double-posts |
| cheo-thuyen | tap | engine | ✅ 1 tap = 1 stroke | No rejection semantics by design: off-beat tap = splash, and the on-screen splash counter IS the feedback; engine returns OK | ✅ same-aid retry not double-counted |

Sampling honesty: host-run for tien-len/do-vui/ca-ngua and DO-run for the
remaining board games were sampled by command-path family — they share the
single funnel `act/tlSend → aid → playerActionAck → view.ack`, which was
proven end-to-end on real UI for Caro in BOTH modes and for four board
games in host-run, plus ack-check 68/68 at worker level for both modes.

Evidence screenshots (`~/workspace/nay-party-shots/verify91/`):
`tien-len-do.png`, `co-caro-do.png`, `do-vui-do.png`, `ca-ngua-do.png`,
`co-vua-hostrun.png`, `co-hum-hostrun.png`, `chieu-tuong-hostrun.png`,
`o-an-quan-hostrun.png` — all viewed by the testing agent.

### Defects found and fixed in Track 2

**D1 — co-vua / co-hum / chieu-tuong: illegal move attempts were silently
swallowed client-side (the 91B defect class).** The cell handlers
(`chSq`/`hmSq`/`ctSq` in `src/page.mjs`) pre-filtered legal destinations
in the page: select a piece, tap a non-destination cell → the command never
left the page, selection just cleared, no toast, no reason. **Fix:** with a
piece selected, tapping a cell that is neither a legal destination nor
another own piece now dispatches the real command (`chessMove`/`humMove`/
`ctMove`) so the engine verdict returns through the Round 91 ack path.
Tapping another own piece still re-selects; no selection → tap still just
browses. **Retest:** all three games show "Nước đi không hợp lệ.", board
and turn unchanged, legal + double-send still pass, 0 page errors
(`verify-boards` 4/4 on the final build).

**D2 — o-an-quan: opponent/empty/quan cells rendered as plain `<div>`s
(exactly the Round 91B Caro bug).** `oaqCellHTML` only built buttons for
currently-legal cells; tapping a wrong cell dispatched nothing — total
silence. **Fix:** every cell is a button on your turn; `oaqSq` dispatches
`oaqMove` for illegal cells (verdict → toast) and selects as before for
legal ones. **Retest:** 12/12 cells are BUTTONs on turn, toast "Chỉ rải
được ô dân của bạn.", state unchanged, legal sow passes.

**D3 — tien-len: the hand overflowed phone screens; edge cards were
untappable.** `.tlhand` was redefined later in the stylesheet with
`flex-wrap: nowrap`, overriding the earlier `wrap` → 13 cards × 50 px =
650 px on a 430 px viewport, first card centre at x = −103 (off-screen).
**Fix:** removed `flex-wrap: nowrap` from the overriding rule (the keyboard
panel's `.tlp` chips keep their own one-row flex). **Retest:** 13/13 card
centres inside the viewport, hand wraps to two tidy rows (screenshot
viewed), real-tap card selection works, illegal play toasts the engine's
reason, double Pass applies exactly once.

## 3. Track 3 — Spectator secrecy sweep (ALL 25 games)

New persistent suite `tests/spectator-sweep-check.mjs`: **1714 assertions,
27 checkpoints, all PASS, zero leaks.** The leak-key list (53 keys) was
grepped from every seat-gated branch of `gameView` (41 seat keys: `myHand`,
`myRole`, `wolfTeam`, `mySeerNotes`, `myWitch*`, `myLegal`, `myGate`,
`myCannon`/`myWeapon`/`myAmmo`, … plus 12 raw-container keys: `hands`,
`wolf`, `botPlan`, `inputs`, `votes`, `correct`, `choice`…). Each game was
driven to a realistic mid-match state with real actions before projecting.
Per checkpoint: spectator game view **deep-equals** the host game view;
whole-view equality after stripping only by-design fields (`you`,
`spectator` flag, host attachments); no `locals`/`localViews`/`myView`/
`ack`; no scanned key at any depth; contrast checks (a real player's view
DOES carry that game's private kit); value scans (tien-len full hands
never serialise and counts match; ma-soi no role value serialises at
night, ballot target never serialises at vote; do-vui correct index and
choices never serialise pre-reveal).

Per-game: private fields present in 17 games, absent in 8 (day-ra,
ne-dan, xe-tank, dat-bom, day-hop, thu-thanh + 2 more level-only games) —
**spectator == host PASS for all 25.** Notes: can-goc aim/ammo of all seats
are public in the host projection BY DESIGN (drawn on the big screen since
Round 62); only the `my*` convenience copies are seat-gated and they are
absent for spectators. Not swept: ma-soi dawn/discuss/execute/hunterShot
phases (public by design; Round 92's suite already deep-equals a
post-night phase). The host-run spectator lane (hrViews key 0) is built by
the host page from this same `buildView(room,'spectator',null)`, so the
node proof carries to it (see also §11).

## 4. Track 4 — Session recovery gauntlet (rig, real browser contexts)

| Item | Verdict | Evidence |
|---|---|---|
| (a) Tab closed mid-match → new page, same context → rejoin card → same seat/score/state | **PASS** | probe92 §1, 11/11: 200 pts banked, card "Vào lại ghế của bạn ở phòng 161600", real click on the resume button restored the same seat, liveScore 200, phase playing, 0 errors. `verify92/rejoin.png` viewed |
| (b) Fresh context with ONLY localStorage `np_session` (sessionStorage verified null before and after seeding) | **PASS** | probe-wave2 4b2, 11/11: card offered from localStorage alone, same room/seat/score, real-click rejoin into the live match. `verify92/rejoin-localstorage.png` |
| (c) Takeover: second page claims the seat | **PASS** | probe92 §3 + probe-wave2 4c-act in a live chess match, 11/11: first page parked with "Ghế này đã được mở ở nơi khác" (`verify92/takeover.png` viewed), renders ZERO chess squares, real clicks + Enter/Space on the parked page left the host board byte-identical; the claiming page then played e2–e4 with real clicks and the move landed |
| (d-i) Spectator promotion — normal finish | **PASS** | probe92 §2, 15/15: banner "Đang xem — bạn sẽ vào chơi từ ván sau", no controls, view kept advancing; at results the page self-upgraded to the lowest free seat |
| (d-ii) Spectator promotion — host vanishes (reap) | **PASS** | probe-wave2 4d-ii, 8/8, browser-level: host context closed mid host-run match; the spectator's own polling reaped the room (phase `results`, `lastGame.aborted === true`); spectator self-upgraded to a seated player, spectators list empty. `verify92/spectator-reap-promoted.png` viewed |
| (d-iii) Spectator promotion — hrAbort path | **PASS at worker level; not UI-drivable by design** | `hrAbort` fires only when the host page's in-page engine fails to start a host-run match — no legitimate UI action on a healthy build triggers it. Covered by a dedicated worker-level check (9/9): spectator waiting → `hrAbort` → marker cleared, room back to lobby, spectator promoted with the same token, promoted `/state` is the player view, duplicate `hrAbort` is a no-op. The results-sync path (`syncLocalResults → promoteSpectators`) is the same code path exercised live in (d-i); spectator-check 108/108 covers reap promotion |
| (e) Join error codes via real UI (digits typed key-by-key, real button, rendered toast text asserted) | **PASS** | probe-wave2 4e, 4/4: wrong code → "Không thấy phòng này. Kiểm tra lại mã nhé."; duplicate name → "Tên \"TrungTen\" đã có người dùng trong phòng — chọn tên khác nhé."; full room (12) → "Phòng đã đủ 12 người." Screenshots in `verify92/err-*.png`, viewed |

## 5. Track 5 — Telemetry

Node level (new persistent suite `tests/telemetry-verify-check.mjs`, 56
assertions, + the original telemetry-check 45):
- (a) Aggregation math **PASS**: odd/even/single/pair/duplicate sample
  sets; n=20 → median 11, p90 = 18th rank (nearest-rank); input not
  mutated; empty → null.
- (b) Validation **PASS**: rtt 0 and 60000 accepted (boundaries),
  NaN/Infinity/60001 rejected; path set closed and case-sensitive
  (`WS`, ``, `rtc` rejected); non-object sample / non-integer seat / null
  room rejected; corrupted `_tele` summarises defensively.
- (c) Reset between matches **PASS**: match 2's `lastGame.net` contains
  ONLY match-2 samples, on both the DO-run lane and the host-run rematch
  lane (`replay` + `hr:1` → `hrSetup` empties the bucket).
- (d) Host-run merge: **DEFECT T1 found + fixed** (below); after the fix,
  host entry wins per seat (floats rounded), invalid host entries drop
  and DO samples fill the seat, n=0 fabricates nothing.
- (e) Results view data **PASS**: one match with every seat kind —
  `lastGame.net` carries exact `{path, med, p90, n}` for rtc-direct,
  rtc-relay, ws, http; local seat flagged `local:true` and host seat
  `hostSeat:true` with NO net entry (the data the page renders as
  "📶 tại chỗ"); bot seat has no entry; the player results view's
  `lastGame` is byte-identical to the host's.

**Defect T1 — host-merge seat discipline missing (FIXED).** In
`syncLocalResults` (`src/engine2.mjs`), host-reported `net` entries were
validated by shape only (`teleEntryOk`): a well-formed entry naming a bot
seat, a local seat, the host seat, or an unknown seat (99) was accepted
into `lastGame.net` — violating "bots get no telemetry" and the discipline
`teleReport` enforces on the DO lane. (The Round 93 suite had only probed
a bot entry with an invalid *path*.) Impact was data-level — the results
page skips those seats when rendering, but the stored record was wrong.
**Fix:** a host entry now also requires `playerAt(room, ns)` to be a
remote human (`type==='human' && !local && !hostSeat`) — the same rule as
`teleReport`. **Retest:** telemetry-verify 56, telemetry-check 45,
spectator suites, hostrun 39, ack, rtc, hostile, deep-drive, local-test
708 — all green.

UI level (rig): probe93 §1, 6/6 — a real host-run Đẩy Ra match with one
remote player driven to results; the "Kết nối ván này" card renders
**BanXa — "📶 qua máy chủ · giữa 6ms · cao 6ms"** (median/p90 from the
player's own reported samples on the rig's HTTP lane) and **Phím 1 —
"📶 tại chỗ"**. Screenshot `verify93/results-net.png` viewed.

## 6. Track 6 — Đố Vui scoring boundary sweep

New test `~/workspace/boottest/quiz-boundary-sweep.mjs` driving the real
engine (fake clock, exact offsets from `qStart`, QUIZ_MS = 15000):
**12/12 PASS.** Implemented formula (`src/engine2.mjs:757`):
`earned = dt < 500 ? 200 : round((1 − (dt/QUIZ_MS)/2) × 200)`, then
streak bonus added, then ×2 where applicable.

| Case | Measured | Expected |
|---|---|---|
| Correct at 0.4 s | 200 | 200 (full — <0.5 s anti-luck rule) |
| Correct at exactly 0.5 s | 197 | 197 (window is strict `<500` ms) |
| Correct at 0.51 s | 197 | 197 |
| Correct at ~7.5 s | 150 | 150 |
| Correct at 14.99 s / 14.999 s | 100 | 100 (50% floor) |
| Wrong at 0.2 s / 0.4 s | 0 | 0 |
| Streak Q2 (7.5 s correct) | 175 | 150 + 25 bonus |
| Streak Q3 (0.4 s correct) | 250 | 200 + 50 bonus |
| ×2 double Q4 (7.5 s correct) | 450 | (150 + 75) × 2 |

Guide text (`src/page.mjs`, GUIDE `do-vui`): "đúng được 100–200 điểm —
càng nhanh càng gần 200, đúng trong 0,5 giây đầu được trọn 200, đúng lúc
hết giờ vẫn còn 100" + streak and Q4 ×2 lines — **matches the
implementation point for point.** No discrepancy.

## 7. Track 7 — Round 89 geometry re-measure (1920×1080, mid-match)

| Game | Piece | Measured | Target | Verdict |
|---|---|---|---|---|
| Cờ Hùm | lính Ø54.6 px / closest point distance 81.3 px | **67.2%** | ≤70% | ✅ |
| Cờ Hùm | hùm Ø67.1 px / 81.3 px | **82.5%** | ≤85% | ✅ |
| Chiếu Tướng | quân Ø66.8 px / spacing 116.1 px | **57.5%** | 55–60% | ✅ |
| Chiếu Tướng | tướng Ø81.3 px / 116.1 px | **70.0%** | 68–72% | ✅ |

Click targets: all 45 Hùm points and 25 Chiếu Tướng points keep the
invisible hit circles **r=12 SVG units** — larger than the biggest disc
(hùm r=7, tướng r=8.4). Screenshots `verify89/hum.png`, `verify89/ctu.png`
viewed: grid and diagonals clearly visible between pieces, no disc
touching another. Raw measurements: `verify89/geometry.json`.

## 8. Track 8 — Regression play (all 25 games, rig, real UI flow)

Fresh room per game, 1 local keyboard seat + bots at minimum size, driven
through lobby → pick → start → play → results with real keyboard/pointer
events. **Zero page errors on the host page in every game.**

24 games reached the RESULTS screen in the browser: day-ra (40 s),
cuop-sao (80 s), ne-dan (49 s), giu-vuong-mien (80 s), xe-tank (22 s),
dat-bom (14 s), nguoi-que (88 s), da-bong (191 s), dua-may-bay (95 s),
can-goc (41 s), thu-thanh (49 s), do-vui (108 s), ma-soi (163 s),
ca-ngua (65 rolls on re-drive), tien-len (33 s), co-vua (191 s),
chung-mot-than (96 s), day-hop (110 s), cheo-thuyen (66 s),
den-lua-nuoc (206 s), ech-op (101 s), co-caro (18 s), o-an-quan (41 s),
co-hum (264 s).

chieu-tuong: **PROGRESS** — 23 real local moves landed past mid-match
(real clicks on the rendered SVG points, turns alternating with the bot,
0 errors), but a full match (200-ply draw rule) did not finish inside the
280 s window. Full-match-to-results for chieu-tuong (and ca-ngua) is
covered at engine level by deep-drive (588/0 this campaign, full-match
matrix at min+max sizes for all 25 games) + ctu-check 32/32.

Two first-pass stalls (ca-ngua, chieu-tuong) were proven **driver faults,
not product faults**: the generic clicker didn't use each game's input
model (ca-ngua was correctly waiting for the local seat's roll — state
frozen on `roll`, 0 errors; re-driven with the game's guide inputs →
results). No Rounds 89–93 regression was found in this track.

### 8.1 The local-test soccer flake (documented, pre-existing)
local-test intermittently fails ONE assertion — `soccer: a 1-human +
3-bot match reaches results` (local-test.mjs:2812), immediately after the
golden-goal overtime assertion. This is the harness pump-bound flake
documented since Round 69 (a tied bot match's golden-goal overtime is
unbounded by design; the test pumps a fixed budget). In this campaign it
appeared in roughly 1-in-3 to 3-in-4 runs depending on the session, always
at the identical assertion, and the suite passes fully (708) on re-runs.
Wave-1 additionally proved it fails identically on the pristine baseline
(git stash → rebuild → same failure). No soccer code was touched by
Rounds 89–93. **Not a regression; not fixed** (fixing = changing the
test's budget or the game's overtime rule — outside this campaign's
mandate; see §11).

## 9. Tree state after the campaign

Changed vs live build `92541b561f` (all built via `node build.mjs`,
`worker.mjs` regenerated, never hand-edited; **uncommitted, undeployed**):
- `src/page.mjs` — D1 (chess/hum/ct illegal-attempt dispatch), D2 (oaq
  cells are buttons), D3 (tien-len hand wrap).
- `src/engine2.mjs` — T1 (telemetry host-merge seat discipline).
- `tests/ack-check.mjs` — §E extension (54 → 68 assertions).
- `tests/spectator-sweep-check.mjs` — NEW (1714 assertions) + flake fixes
  (§10.5).
- `tests/telemetry-verify-check.mjs` — NEW (56 assertions).
- Final battery on this tree (coordinator re-run): ack 68 ✓,
  spectator-sweep 1714 ✓, telemetry-verify 56 ✓, spectator 108 ✓,
  telemetry 45 ✓, hostrun 39 ✓, rtc 39 ✓, rig `/api/version` =
  `ea2ecd65fb`.

## 10. Completeness ledger (reconciliation — full text in VERIFY_89_93_LEDGER.md)

Method: every claim checked against the code (`grep` over `src/*.mjs`),
the git history, and node suites re-run in the session — round notes were
treated as claims, not evidence. Commit map: R89 `3ec16a1`, R91 `5be2a5b`,
R92 `9371ad7`, R93 `72b6b4b`, R91B `fa8d80b`, R90 no commit (gate stopped
before any code). (The `7088714ce4`-style hashes in the round notes are
rig build stamps, a different system from git commits.)

### 10.1 ADOPT items (6) → implemented + tested?

| Item | Verdict | Evidence |
|---|---|---|
| A1 — TURN via self-minted ICE credentials | **GAP — closed by the Round 90 SKIP decision, NOT by implementation** | No `/api/ice`, no TURN credentials; `RTC_ICE` (`src/page.mjs:1957`) is STUN-only, unchanged from 88B; rtc-check 39/39 actively asserts "no TURN server is configured". See §11.1 |
| B1 — Acked discrete commands + error codes | **OK** (caveats §11.2) | `playerActionAck`/`ackClassify`/`ACK_DISCRETE` at `src/engine2.mjs:7712–7745`; `view.ack` seat-gated at :7030 (host views never carry it); lanes: DO-run HTTP (`main.mjs:382`), DO-run WS frame (`roomstore.mjs:466–470`), host-run mirror funnel + ack-dirty push (`page.mjs:1834,1891`). Shipped vocabulary: OK / NOT_YOUR_TURN / ILLEGAL_MOVE / WRONG_PHASE / NOT_ENOUGH / GAME_OVER (the synthesis sketch's STALE_STATE/RATE codes do not exist; every engine verdict classifies into the six — ack-check §A). Tested: ack-check 68, Track 2 |
| B2 — Kahoot session-recovery layers (scoped) | **OK** (one honest shape difference) | `saveSession()` writes `np_session` to sessionStorage AND localStorage (`page.mjs:7378`); takeover via `NP_INST` + BroadcastChannel + server `room._inst` stamps, parked page, `SESSION_TAKEN`. **There is no `probeSeat` endpoint/function** (grep: zero) — the probe reuses the `/state` read and maps 200/403/404 to seat-alive/gone/room-gone; functionally equivalent, different in shape. Kahoot's obfuscated token + hCaptcha correctly NOT adopted. Tested: Track 4, spectator-check |
| B3 — Mid-round spectator joins | **OK** | `room.spectators` (engine2.mjs:3), `promoteSpectators` hooked at every match-end path, join cap players+spectators ≤ MAX_SEATS, spectator view = `buildView(room,'spectator',null)`, host-run carriage under hrViews key 0. Tested: spectator-check 108, sweep 1714 (Track 3), Track 4(d) |
| C1 — Latency telemetry + per-room history | **OK** | `teleReport`/`teleSummary` (engine2.mjs:7221–7275) with hard validation; intake via WS ping (roomstore.mjs:323) + HTTP `/state` tr/tp (main.mjs:166); page sampling + host `hrTele` merge; results card + netmeter labels. Tested: telemetry 45 + verify 56 (Track 5), probe93 UI |
| C2 — Đố Vui scoring = Kahoot formula | **OK** | `src/engine2.mjs:757`; guide text publishes the rule (page.mjs:2686). Honest delta vs the old formula: the old total was already 100 base + 100→0 speed; the measurable changes are the <0.5 s full-points rule, single rounding, and the published expression. Tested: Track 6 (12/12) + local-test Audit Q93 |

### 10.2 CONSIDER items (8) → not half-implemented?

CLEAN ×6: **A2** (AirConsole 25 msg/s budget — no rate limiter anywhere,
grep zero), **C3** (Bloop bot aim/slip channels — bot table untouched,
engine1.mjs:128–132, reactMs [550,1200]/[320,700]/[170,370]), **C4**
(Kahoot replay engine — not built), **D2** (controllerBranch pinning —
not even the cheap per-room build stamp), **D6** (drawing-game op-log —
no drawing game exists), **D7a** (server chat/name filter — not
implemented, not half-done; open option §11.6).

FOUND ×2 — both deliberate, documented fold-ins, neither a problem:
**B4** folded into R91 as scoped (`pickedCount` for Đố Vui answers + Ma
Sói DAY votes; night count deliberately excluded — it would leak living
roles). **B5** folded into R92 (typed join codes ROOM_NOT_FOUND /
NAME_EMPTY / NAME_TAKEN / ROOM_FULL in main.mjs:65–107; MATCH_LOCKED
deliberately absent — superseded by spectating).

### 10.3 SKIP items (9 rows) → clean?

**CLEAN ×9, problem traces 0.** TURN absence is test-locked (§10.1-A1);
AirConsole rewind — the only "rewind" grep hits are comments about NOT
rewinding fresher RTC state (the opposite mechanism); Jackbox room
migration — grep `migrat` zero; CrowdParty locator — none; Bloop SKILL
.32/.16/.05 constants — absent, our react ranges intact; Jackbox audience
subsystem — none (B3's spectator is the shipped answer); Blooket
shard-by-code / narrow subscriptions — already-equivalent pre-existing
design, nothing added; skribbl "close!" — no such primitive, no guessing
game; D8 per-game tuning audit (no-action verdict) — **engine1.mjs was
touched by NO 89–93 commit** (TEMP_MS 200000, CANNON_MATCH_MS 360000,
QUIZ_MS 15000 all intact; no `*_LERP` introduced).

### 10.4 User orders of 2026-12-07 → delivered state

| Order | State |
|---|---|
| (i) Shrink co-hum + chieu-tuong pieces | **DELIVERED** — R89 commit `3ec16a1`, page-only diff; radii in current tree: lính r=5.7 (page.mjs:4186), tướng r=8.4 / quân r=6.9 (:4247–48), hit circles r=12; re-measured in Track 7 — PASS |
| (ii) Dissect all platforms 100% | **DELIVERED** — 10 dossiers verified on disk with sizes: Bloop (FORENSICS 31,898 B + GAME_CONFIGS 171,166 B + WEB_FULL 206,760 B + STORES 8,086 B), AirConsole 23,839 B, Jackbox 34,639 B, Kahoot 38,923 B, Blooket 19,730 B, Gartic 27,880 B, skribbl 20,464 B, CrowdParty 27,939 B, Netflix 29,620 B, Portals 36,623 B; synthesis at FORENSICS_SYNTHESIS.md |
| (iii) Apply what fits, in order 90→93 | **DELIVERED with the 90 exception** — 91 `5be2a5b`, 91B `fa8d80b`, 92 `9371ad7`, 93 `72b6b4b`, all deployed in their rounds; this campaign's fixes (§9) are built but uncommitted/undeployed |
| (iv) TURN decision (delegated: "tôi cho bạn quyết hoàn toàn") | **DELIVERED as a reasoned SKIP** — ROUND90_NOTES.md: metered product vs the absolute-free rule + token lacks Calls permission (403/10000) + dashboard unreachable from the sandbox. Reopen paths enumerated there |

### 10.5 Defects found by the ledger itself (both test-side; 0 product-code)

**L1 — spectator-sweep-check was flaky AND silently truncating the
secrecy gate.** Ma Sói block failed ~35% of runs: the sweep had the seer
scry the lowest-seated non-wolf — sometimes the seer herself; the engine
correctly rejects self-scry (engine2.mjs:7932), the ground-truth assert
threw, and the 17 games after Ma Sói never ran (reproduced 21/60). Tiến
Lên block failed ~6%: a dealt *tới trắng* legitimately ends the match at
the deal (engine2.mjs:523–534), so the phase was `tlWin`, not `cards`
(reproduced 5/80). **Fix (test only):** all living wolves vote + seer
scries a wolf; re-deal bounded ×40 until a normal deal. **Retest: 20/20
consecutive sweep runs green, 1714 each.** Root-cause class: test
preconditions fighting the game's own rules/RNG — the engine was right
both times.

**L2 — ack coverage gap for ma-soi / can-goc / cheo-thuyen.** At audit
start these had only classifier-string coverage in ack-check. **Fix
(test only):** ack-check §E (+14 → 68, 3/3 green): villager wolfVote →
ILLEGAL_MOVE with per-seat view carriage + retry dedupe; cannon
out-of-turn setWeapon → NOT_YOUR_TURN, spent mega → NOT_ENOUGH with the
selection unchanged, legal pick → OK; rowing tap dedupe proven against
distance+splash totals.

**Claim corrected by the ledger:** "local keyboard seats get no ack
toast" is wrong as a user-visible statement. Host views indeed never
carry `view.ack` (engine2.mjs:7030), but `localAct` (page.mjs:8606)
toasts the authority's error string directly on both paths — local seats
DO get rejection feedback, just not via the ack machinery (no aid, no
dedupe, no typed code). Not a defect.

## 11. FORGOTTEN / UNVERIFIED — nothing below silently passes

1. **A1 TURN is NOT implemented** (§10.1). It is the one ADOPT item the
   program did not deliver as a feature — closed by an explicit,
   evidenced decision (Round 90 SKIP), with STUN-only WebRTC + the
   Round 86 relay lane as the standing posture for hard-NAT households.
   Reopening requires the user to create a TURN key or extend the API
   token (ROUND90_NOTES.md §3).
2. **WS-lane frames were never driven on a real socket locally.** The
   rig's fake DO has no WebSocket (standing limitation since Round 79),
   so `{type:'error', error, ack}` (roomstore.mjs:466–470),
   `{type:'takenover'}` (R92), and WS-ping telemetry intake
   (roomstore.mjs:323) are code-verified only; the HTTP lane proves the
   same server code paths, and the parent's earlier live-link Caro tap
   proof covers the ack's return trip in production for one game.
   **Exact retest needed (live link, two tabs):** DO-run room over WS,
   illegal move → toast; second-tab takeover → park notice; play ~30 s
   → `lastGame.net` present in results. Not closable from node evidence.
3. **Ma Sói / Đại Bác ack at full UI level.** Engine-level coverage is
   now complete (ack-check §E, §10.5-L2), but: werewolf night roles are
   random, so a deterministic full-UI rig proof of night-pick rejection
   cannot be scripted; and the cannon's spent-ammo button renders
   `disabled`, so NOT_ENOUGH is reachable in production only via non-UI
   clients (the engine verdict itself is node-proven).
4. **Spectator in a host-run SECRET game** has no rig scenario of its
   own; it is covered by the projection identity (spectator view ≡ host
   view for all 25 games per the sweep, and probe92's spectator scenario
   WAS host-run for a non-secret game). Spectator promotion via the
   PLAYLIST path was not driven (host-run never engages for playlists by
   design; promotion there rides `endGame`, covered at engine level).
5. **hrAbort promotion** is proven at worker level only (§4(d-iii)) —
   by design it fires only when the host page's engine fails to start;
   browser-level proof would require deliberately breaking the product.
6. **Chiếu Tướng full match to the results screen in a browser** was
   not completed (§8) — 23 real moves past mid-match, 0 errors;
   full-match completion rests on the deep-drive engine matrix.
7. **Real-NAT WebRTC path split** (who gets rtc-direct vs relay in real
   households), the "trực tiếp" telemetry label on a real RTC lane, and
   **real-device feel** (phone sensors, tab-kill recovery on the user's
   own phone) are unprovable in this sandbox — the user's verdict, as
   stated in every round since 88B.
8. **Small open options, explicitly not taken** (not defects): D5's
   join-gate `attempts` counter (B5 landed without it — grep `attempts`
   over `src/` is zero); D7a server-side chat/name filter; A2's 25 msg/s
   design budget exists only as prose in the synthesis.
9. **The local-test soccer flake** (§8.1) remains as-is: documented
   harness bound, proven identical on the pristine baseline. Closing it
   would mean changing the test budget or the game's overtime rule —
   a decision for the parent/user, not this campaign.
10. **Deployment state:** all campaign fixes (D1, D2, D3, T1 + the two
    new suites + ack §E) are in the working tree at build `ea2ecd65fb`,
    battery-green, **uncommitted and undeployed**. Live is still
    `92541b561f` until the parent reviews and ships.
