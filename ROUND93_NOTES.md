# Round 93 — Đo bằng số + điểm Đố Vui công bằng (C1, C2)

Status: **BUILT + VERIFIED, NOT deployed, NOT committed** (parent reviews and ships).
Build: `bf62680b27` (rig). Sources: `src/engine2.mjs`, `src/roomstore.mjs`, `src/main.mjs`, `src/page.mjs`; tests: new `tests/telemetry-check.mjs`, `tests/local-test.mjs` (playQuiz wording + new Audit Q93); rig proof `~/workspace/boottest/probe93.mjs`, screenshots `~/workspace/nay-party-shots/r93/`.

Design sources: FORENSICS_SYNTHESIS.md Round 93 (adopts C1 + C2); CrowdParty dossier (LATENCY_REPORT pattern: participants report, the server aggregates per room, results carry the summary); Kahoot dossier §2.5/§3.3 (500 ms slow-connection label; the published scoring formula).

## A. Latency telemetry

**Reporting (page, remote players only).** While `phase === 'playing'`, a player page assembles one compact sample `{rtt, path}` about every 5 s (`teleTick`, driven from the existing 1 s ping block in `tick()` — no new timers, no new sockets). The sample rides traffic that already exists: the WS ping (`pingMsg.tele`, consumed there) or the `/state` poll URL (`&tr=&tp=`, consumed by `stateUrl()` when the socket is not the live lane). Whichever lane fires first delivers it; the other finds the slot empty.

- Sample content: if the page's own RTC peer is connected AND measured, the sample is the RTC pair RTT with path `rtc-direct`/`rtc-relay` (the lane its inputs actually ride in a host-run room; the player side now services its own `getStats` on the same cadence via the host's `rtcReadStats`). Else the WS pong median (`_rttH`) with path `ws`. Else the last `/state` poll round-trip (measured in `poll()`) with path `http`.

**Recording (server).** Two entry points, both keyed to an identity the server validated itself — never to a seat named by the sender:
- WS lane: `roomstore.webSocketMessage`'s ping branch still answers the pong FIRST; only then, if `body.tele` is present, it loads the room, re-finds the player from the socket's pinned attachment (seat + token), and calls `teleReport`. Contained in try/catch — telemetry can never break the ping path.
- HTTP lane: `main.mjs` `/state` records `tr`/`tp` against the identity that handler just validated (players only; spectators and the host are skipped).

**Storage + aggregation (engine).** `teleReport(room, seat, sample)` validates hard: an existing remote-human seat (bots, local seats, host seats, strangers rejected), rtt a finite number 0–60000, path in `{rtc-direct, rtc-relay, ws, http}`. Samples collect in `room._tele[seat] = {path (latest wins), samples[]}` capped at the latest 90 (~7.5 min of 5 s samples). `createGame` and `hrSetup` call `teleReset` — buckets are per-match. At match end, `endGame` (and `hrReap` for an aborted host-run match) aggregates ONCE via `teleSummary` → `lastGame.net[seat] = {path, med, p90, n}` (median = middle / rounded mean of the middle pair; p90 = nearest-rank). Only the tiny summary persists into results; the raw bucket dies with the next match.

**Host-run merge.** The host page accumulates its own per-seat RTC samples on every stats read (`hrTele`, gated by a `rtcPeers` identity check so player-side reads of the shared `rtcReadStats` never pollute it), aggregates them with the identical math (`hrTeleSummary`), and ships them as `net:` on `syncLocalResults`. The server merge: host entries (validated one by one by `teleEntryOk` — a malformed entry is dropped, never rendered) WIN per seat; the DO-collected summary fills the seats the host could not measure. That fallback is semantically honest: a seat with no RTC really did ride the relay the DO samples measure. `hrTele` resets in `localStop()`.

**Results rendering.** `resultsHTML` gains a compact card "Kết nối ván này" — rendered only when `lastGame.net` is non-empty — with one row per human who played: local/host seats read `📶 tại chỗ`; a measured seat reads `📶 trực tiếp · giữa <med>ms · cao <p90>ms` (rtc-direct) or `📶 qua máy chủ · …` (rtc-relay/ws/http); a remote seat with no samples reads `📶 chưa đo được`. Bots are skipped (no connection exists). The summary rides `lastGame`, so every surface (host, players, podium flow) sees the same lines and `viewSig` already covers re-rendering.

**DO budget.** One storage write per delivered sample at most (~0.2/s per remote player, only while playing, and `_saveIfChanged`/`saveRoom` dedupe still applies to everything else). No new loops: the DO alarm, the 30 ms host pump and the poll cadences are untouched.

## B. Netmeter quality label (Kahoot pattern)

The remote-page meter line gains one plain-language word at stated thresholds, computed from the page's own ping median (or, failing that, the push-cadence p90 it already displays): `< 150 ms` → `· mạng tốt`; `150–500 ms` → `· mạng hơi chậm`; `> 500 ms` (Kahoot's published slow-connection line) → `· mạng chậm`. Same pill, same position, numbers unchanged and still shown. Local/host pages (no network gauge) get no label.

## C. Đố Vui scoring (Kahoot formula)

`resolveQuiz` now computes, per correct answer:

```
dt     = max(0, ans.at − qStart)
earned = dt < 500 ? 200 : round((1 − (dt / QUIZ_MS) / 2) × 200)
```

i.e. Kahoot's published `round((1 − (t/T)/2) × pointsPossible)` with the question's value = 200: a correct answer at the buzzer still earns 100 (the 50% floor), and an answer inside the first 0.5 s earns the full 200 with no speed deduction (Kahoot's anti-luck guard). The streak bonus (+25 × (streak−1)), the ×2 double question and the final-round ×2 are separate rules and are unchanged, applied on top exactly as before. The GUIDE text for Đố Vui now publishes the rule in one plain line: "Điểm mỗi câu: đúng được 100–200 điểm — càng nhanh càng gần 200, đúng trong 0,5 giây đầu được trọn 200, đúng lúc hết giờ vẫn còn 100".

**Honest delta note.** The synthesis described the old code as "linear decay to zero" — that was the `speed` component alone. The old TOTAL was `100 (base) + speed (100→0)`, which traces the same 200→100 curve as Kahoot-on-200 at every instant; the shipped change's measurable deltas are exactly: (1) the <0.5 s full-points rule (a 0.4 s answer paid 197 before, pays 200 now), (2) rounding now happens once on the total instead of on the speed part, (3) the formula is a single published expression, stated in the guide. Audit Q93 locks all three behaviours with timed answers; playQuiz's instant-answer match is numerically unchanged (total still 2950) and its expectation comment was updated to say why, per the test-update rule. No protected physics/discrimination numbers were touched (quiz-only change).

## Verification

- `tests/telemetry-check.mjs` — **45 assertions**: aggregation math on known sets (even/odd/single/pair, cap keeps the LATEST 90: 0..119 → med 75, p90 110); report validation (bot/local/hostSeat/unknown seats, bad rtt, bad path all rejected, state unchanged); DO-run flow (samples via `/state` land in the stored bucket, junk dropped, results `lastGame.net` exact for ws + http seats, player view carries it, bucket resets on rematch, a sample-free match ends with NO net); host-run merge (host entry wins over the seat's own DO samples, DO samples fill an unmeasured seat, a `bogus` host entry is dropped).
- `tests/local-test.mjs` — **708 ALL PASSED**, including new **Audit Q93** (six timed-answer cases in fresh rooms, answering question 1 at exact fake-clock offsets: 0.4 s → 200, exactly 0.5 s → 197, 7.5 s → 150, 14.999 s → 100, monotonic chain, fast wrong answer → 0).
- Battery spot, all green: deep-drive **588/0**, hostile **125/0**, hostrun **39**, ack **54**, rtc **39**, spectator **108**; extracted page script `node --check` OK.
- **Rig proof** (`probe93.mjs`, **9/9**, screenshots viewed by me):
  - `r93/results-net.png` — a real host-run Đẩy Ra (host page + remote player page + keyboard seat; host-run proven server-side: marker + no server game + page flag) played to results; the results screen shows the card: Phím 1 `📶 tại chỗ`, BanXa `📶 qua máy chủ · giữa 6ms · cao 6ms` — BanXa's numbers are the real round-trips of their own page's polls on the rig (the rig has no WS, so the HTTP lane carried the samples; loopback RTC did not connect, so no host summary overwrote them).
  - `r93/quiz-score.png` — Đố Vui reveal on the big screen: correct option highlighted, Máy +184 / Máy +169 (Khó-bot delays ≈2.4 s / ≈4.7 s on the new curve), BanXa 0 (a wrong pick that run). An earlier run's reveal showed the player seat itself at 197 (≈0.5 s answer).

## NOT proven here (state plainly)

- The WS ping lane end-to-end: the rig's fake DO has no WebSocket support (standing limitation since Round 79). The ping-branch recording shares `teleReport` and the identity discipline with the HTTP lane proven above, and the pong ordering is code-reviewed, but a live two-tab WS check on the real link remains for the parent/user environment.
- Real RTC numbers (a `trực tiếp` line with a WAN RTT, an `rtc-relay` line) cannot exist in the sandbox (UDP dropped): the host-summary path is proven at worker level (telemetry-check §4 uses an rtc-direct host entry) and by the Round 88B stats pipeline it feeds on; which path a real household lands on is their NAT's verdict, as before.
- The netmeter label thresholds are Kahoot's published ones; whether "hơi chậm" at 150 ms matches the user's felt line on their machine is their call after playing.
