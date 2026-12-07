# Round 92 — Session recovery + mid-match spectator (B2/B3/B5)

Status: **BUILT + VERIFIED, NOT deployed, NOT committed** (parent reviews and ships).
Build: `a0c656ccf8` (rig). Sources: `src/engine2.mjs`, `src/main.mjs`, `src/roomstore.mjs`, `src/page.mjs`; tests: new `tests/spectator-check.mjs`, two expectation updates in `tests/local-test.mjs` (Audit D + Audit F, each with a Round-92 comment — both encode user-visible rule changes from this round's spec, no physics numbers touched).

Design sources: FORENSICS_SYNTHESIS.md Round 92 (adopts B2/B3/B5); Kahoot dossier §2.4 (4-layer session recovery — this round implements layers 1+3+4 adapted: durable copy, stored-session restore, liveness probe before trusting it); CrowdParty same-tab protections. Builds ON Round 80's never-disconnect design — the watchdog stays a no-op; takeover parking is a separate, deliberate stop, not a disconnect path.

## A. Session recovery

- `saveSession()` now writes the session to BOTH sessionStorage and localStorage under `np_session` (same payload). `clearSession()` removes both.
- On load with NO tab session but a durable one, the page PROBES first: a plain `/state` read with the saved token (200 = seat alive / 403 'Phiên…' = seat gone / 404 = room gone — no new endpoint needed). Seat alive → the home screen shows a green offer card: "🎟️ Phòng XXXXXX đang chờ bạn — Ghế của <name> vẫn còn nguyên · đang có <score> điểm" with the button **"Vào lại ghế của bạn ở phòng XXXXXX"** (+ "Bỏ qua" dismisses and drops the durable copy). Room/seat gone → the durable copy is cleared quietly. Network failure → the copy is kept for the next visit, no banner.
- Host sessions get the same treatment (offer wording switches to the big screen returning). Spectator sessions too (name from the saved identity).
- The sessionStorage restore path also re-writes the durable copy and claims (below), so older-build sessions migrate on first load.

## B. Takeover — never two live controllers per seat

- Every page load mints an instance id `NP_INST`. Adoption points (fresh join/create, recent-room rejoin, tab restore, resume tap) post a CLAIM: a `BroadcastChannel('np_seat')` message (same-browser fast path) + `claimNext`, which stamps `claim=1` on the next state read / WS connect / action.
- The server stamps the current holder per identity in `room._inst` (keys: `host`, `s<seat>`, `x<token>` for spectators), persisted with the room. Newest claim wins.
- A stale instance is parked on every lane: state views carry `takenOver: true`, actions answer `{code:'SESSION_TAKEN'}`, the DO sends `{type:'takenover'}` on the socket (once per socket). The parked page drops its socket, removes ONLY its sessionStorage copy (the durable copy belongs to the winner), gates poll/act/pads, and renders one notice: "🪑 Ghế này đã được mở ở nơi khác" + "Về trang chính" (a soft home that does not clear the winner's durable session).
- Requests with NO instance id (older builds) are never stamped and never blocked — mixed-version rooms keep working.

## C. Mid-match spectator

- `room.spectators`: `[{name, token, joinedAt, pref}]` — deliberately NOT in `room.players` (no seat, no score, no roster mutation mid-sim). Join cap counts players + spectators ≤ `MAX_SEATS` (12), so promotion at match end always fits.
- Joining while `phase === 'playing'` creates a spectator and returns `{ok:true, spectator:true, specToken}`. Promotion (`promoteSpectators` in engine2) runs at every match-end path: `endGame`, `hrReap`, `hrAbort` (when it restores a non-playing phase), and `syncLocalResults` — lowest free seats, SAME token, display pref carried over. The spectator page upgrades itself in place the first time a state answer carries `you.seat`.
- The spectator view is `buildView(room, 'spectator', null)`: the seat-null game view — verified by grep + test to be exactly the host's public projection (`gameView` gates every secret branch on `seat`; host-only attachments `locals`/`localViews`/`myView` are gated on `role === 'host'`). In host-run rooms the spectator view rides the host's view push under **key 0** (hrViews keys parse as integers; seats start at 1, so 0 was free with zero protocol changes); the host page builds it only when the hrPull response reports `spec > 0`. On the DO socket lane, spectator sockets get the same projection (host-run: `hrViews.get(0)`; DO-run: built live).
- Spectator sockets/actions are inert: the only accepted spectator action is `specLeave`; WS messages from spectators are never dispatched (pings still answer — Round 80 liveness preserved).
- Page: `specHTML` = the banner "👀 Đang xem — bạn sẽ vào chơi từ ván sau" + score strip + the host public stage, with NO pad/controls (only "Rời phòng"). Lobby (host + player views) lists spectators as chips "👀 <name> đang xem — chơi từ ván sau"; every view carries `view.spectators` (names only).

## D. Join errors with codes (B5)

Join failures now return `{ok:false, code, error}`: `ROOM_NOT_FOUND` (404), `NAME_EMPTY` (400), `NAME_TAKEN` (400 — names are unique per room across players AND spectators, case-insensitive; a name is now an identity because of recovery), `ROOM_FULL` (400). **No MATCH_LOCKED case exists**: every game's host view is already a public projection, so spectating is safe for the whole catalogue — proven for the secret games by the gate below. The page's join retry keys on the `ROOM_NOT_FOUND` code (prose match kept as fallback).

## Secrecy gate — tests/spectator-check.mjs (108 assertions)

- Ma Sói at NIGHT (the most secret phase): spectator game view **deep-equals** the host game view; none of the 17 secret keys present (`myRole`, `wolfTeam`, `mySeerNotes`, `myGuardPick`, `myWitch*`, `wolvesIn`, …); no `locals`/`localViews`/`myView` on the spectator view; a seat's own player view DOES carry its role (contrast). Deep-equal re-checked in the post-night phase.
- Tiến Lên: deep-equal again; no `myHand`; public counts match real hand sizes; no seat's full hand appears anywhere in the serialized spectator view; each seat's own view DOES carry its hand (contrast).
- **Finding on the host public view itself: it does NOT leak.** The spectator projection could therefore be exactly the host projection — no stricter projection was needed.
- Worker level: typed join errors incl. ROOM_FULL at 12 and mid-match; spectator lifecycle (join → state shape → actions 403 → specLeave → token dead); takeover stamps (claim / takenOver / SESSION_TAKEN / inst-less immunity); promotion on the host-run reap path (dead host → results → the spectator's next state IS their player view).

## Battery (final build)

local-test **702** ✓ (soccer golden-goal flake at line 2772 hit twice, green on re-run — the documented Round-69 harness bound, unrelated: this round touches no soccer code) · deep-drive **589/0** ✓ · hostile **125/0** ✓ · hostrun **39** ✓ · ack **54** ✓ · rtc **39** ✓ · spectator **108** ✓ · extracted page script `node --check` ✓.

## Rig proof — boottest/probe92.mjs: 32/32, screenshots viewed

1. **Rejoin** (`r92/rejoin.png`): player banks 200 in match 1 (host-run day-ra, walked off ×3), match 2 starts, player page CLOSED; a fresh page (same context — localStorage intact, sessionStorage empty) probes, shows the offer with the same room/seat/score; one tap rejoins the LIVE match with seat + 200 points intact.
2. **Spectator** (`r92/spectator.png`): fresh page joins mid-match via the page's own `tryJoin` → banner + public stage (screenshot catches the countdown on the public projection, join toast still visible), no pad controls, view keeps updating; at match end the page upgrades itself to seat 4.
3. **Takeover** (`r92/takeover.png`): tab B probes, taps resume → tab A parks with the notice; A's view serverNow is frozen across 2.6 s.

Probe-writing lessons recorded for future rig work (all probe bugs, not product): (a) never pass `hr: 1` in an `act()` body — act adds it to the server copy itself; a caller-supplied flag poisons the mirror's localDispatch into hrSetup and the start aborts; (b) values from Node scope must ride `until()`'s arg — an evaluate closure over a Node variable throws inside the page and the wait silently times out; (c) scenarios that exercise localStorage must run in separate browser contexts; (d) act() chooses local-vs-host-run from the host page's CURRENT view — wait until that view actually contains the remote joiner before starting; (e) end day-ra matches deterministically by latching a direction pad (API or keyboard) instead of waiting on passive bot play.

## NOT proven here (state plainly)

- The WS lane end-to-end: the rig has no WebSocket support in its fake DO (standing limitation since Round 79) — the takenOver state stamp and SESSION_TAKEN action code are proven on the HTTP lane; the WS `{type:'takenover'}` message shares the same server stamp (`room._inst`) and gate code in roomstore, but a live two-tab WS check on the real link remains for the parent/user environment.
- Real-device feel (a phone killing the tab/browser and returning) is the user's verdict, as always.
- Cross-device recovery (same account on a second device) is out of scope by design: the durable copy is per-browser localStorage; a second device takes over only if it somehow holds the token (recent-room links already behaved that way).

## Files

- `src/engine2.mjs` — `room.spectators`, `promoteSpectators`, end-path hooks, `buildView` spectator projection + `view.spectators`.
- `src/main.mjs` — typed join + spectator join, spectator identity on /state, takeover stamps on /state + /action, spectator action branch, hrPull `spec` count, ROOM_NOT_FOUND code on the shared not-found answer.
- `src/roomstore.mjs` — spectator sockets (projection fan-out), `_inst` claim stamping from WS headers, spectator identity revalidation + takeover gate in `webSocketMessage`.
- `src/page.mjs` — durable session + probe + resume offer, `NP_INST` claims (state URL, WS URL, act, tlSend, hr lanes), park + park notice, `specHTML`, spectator lobby chips, join spectator branch, pad gates.
- `tests/spectator-check.mjs` (new), `tests/local-test.mjs` (Audit D/F expectation updates), `~/workspace/boottest/probe92.mjs`, screenshots in `~/workspace/nay-party-shots/r92/`.
