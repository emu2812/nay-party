/*__ENGINE_BUNDLE__*/
/*__PAGE_V__*/
/*__QR_BUNDLE__*/
export default {
  async fetch(request, env, ctx) {
    // A malformed request target must never escape as an unhandled
    // exception: unparseable URLs are served the game page, and every API
    // failure below is a clean JSON ok:false.
    let url = null;
    try { url = new URL(request.url); } catch (e) { /* fall through to the page */ }
    const path = url ? url.pathname : '/';
    if (path === '/engine.js') {
      // The shared game engine (constants, steppers, bots, views,
      // dispatch) served to the host page for LOCAL PLAY mode: rooms
      // with no remote players run the simulation in the page itself,
      // so home-network stalls cannot touch the picture. Versioned by
      // content hash in the URL, hence immutable caching.
      return new Response(ENGINE_JS, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } });
    }
    if (path === '/qrcode.js') {
      // QR Code Generator for JavaScript (Kazuhiko Arase, MIT),
      // vendored at vendor/qrcode.js and baked in by build.mjs.
      // The host page loads it lazily to draw the lobby invite QR.
      return new Response(QR_JS, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } });
    }
    if (path === '/api/version') {
      // Build fingerprint of the served page: open tabs poll this
      // between games and reload themselves when a new build ships,
      // so a stale tab can never keep running an old version.
      return new Response(JSON.stringify({ build: PAGE_V }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if (!path.startsWith('/api/')) {
      return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    }
    try {
      if (path === '/api/rooms' && request.method === 'POST') {
        let code = null;
        for (let i = 0; i < 10 && !code; i++) {
          const candidate = String(randInt(100000, 999999));
          if (!(await loadRoom(env, candidate))) code = candidate;
        }
        if (!code) return fail('Không tạo được phòng, thử lại nhé.', 500);
        const room = newRoom(code, makeToken());
        // Round 65: how the room is played — 'tv' (default: a big
        // screen hosts, phones are controllers) or 'none' (online:
        // everyone plays on their own device, there IS no TV).
        // Player-facing guidance reads room.screen and never tells
        // an online player to "watch the TV".
        const cbody = await request.clone().json().catch(() => null);
        if (cbody && cbody.screen === 'none') room.screen = 'none';
        // Round 68: the room carries its setup as a first-class
        // mode — 'tv' (shared screen + phone controllers), 'kb'
        // (one machine, keyboard seats) or 'online' (everyone on
        // their own device). Every screen keys off view.mode so
        // the three setups never share a page by accident.
        if (cbody && (cbody.mode === 'kb' || cbody.mode === 'online' || cbody.mode === 'tv' || cbody.mode === 'mix')) room.mode = cbody.mode;
        else if (room.screen === 'none') room.mode = 'online';
        await saveRoom(env, room);
        return json({ ok: true, code, hostToken: room.hostToken });
      }
      const m = path.match(/^\/api\/rooms\/(\d{6})\/(join|state|action|ws)$/);
      if (!m) return fail('Không tìm thấy đường dẫn.', 404);
      const code = m[1]; const kind = m[2];
      const room = await loadRoom(env, code);
      if (!room) return json({ ok: false, error: 'Không thấy phòng này. Kiểm tra lại mã nhé.', code: 'ROOM_NOT_FOUND' }, 404);

      if (kind === 'join' && request.method === 'POST') {
        const rawBody = await request.json().catch(() => null);
        const body = rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody) ? rawBody : {};
        // Round 92: join failures are TYPED (B5) — a machine code
        // rides next to the Vietnamese sentence so the page can tell
        // "room still propagating" (retry) from "name taken" (ask
        // for another name) without string-matching prose.
        const name = typeof body.name === 'string' ? body.name.trim().slice(0, 14) : '';
        if (!name) return json({ ok: false, error: 'Hãy nhập tên của bạn.', code: 'NAME_EMPTY' }, 400);
        const nameKey = name.toLowerCase();
        const nameTaken = room.players.some((p) => p.type === 'human' && (p.name || '').toLowerCase() === nameKey)
          || (room.spectators || []).some((s) => (s.name || '').toLowerCase() === nameKey);
        if (nameTaken) return json({ ok: false, error: 'Tên "' + name + '" đã có người dùng trong phòng — chọn tên khác nhé.', code: 'NAME_TAKEN' }, 400);
        const pref = (body.pref === 'own' || body.pref === 'ctrl') ? body.pref : undefined;
        // Round 92 (B3): joining MID-MATCH no longer refuses — the
        // newcomer becomes a SPECTATOR (public view only, no seat,
        // no score, no controls) and is promoted into the roster by
        // promoteSpectators() the moment the match ends. No game
        // needs MATCH_LOCKED: every game's host view is already a
        // public projection (proven for the secret games by
        // tests/spectator-check.mjs), so spectating is safe for the
        // whole catalogue. The cap counts players + spectators
        // together so promotion at match end always has seats.
        if (room.phase === 'playing') {
          if (room.players.length + (room.spectators || []).length >= MAX_SEATS) return json({ ok: false, error: 'Phòng đã đủ ' + MAX_SEATS + ' người.', code: 'ROOM_FULL' });
          if (!Array.isArray(room.spectators)) room.spectators = [];
          const spec = { name, token: makeToken(), joinedAt: now(), pref };
          room.spectators.push(spec);
          await saveRoom(env, room);
          pokeRoom(env, code, ctx);
          return json({ ok: true, spectator: true, specToken: spec.token });
        }
        // Joining is open in every other phase. Late joiners at
        // results/podium/final watch the finished game as ordinary
        // members: that is safe because endGame() has already banked
        // its points into p.score and snapshotted them into lastGame
        // (both immutable by now), and room.game is null in those
        // phases — so nothing the joiner does can touch the finished
        // game. They become a full player from the next createGame(),
        // which snapshots room.players.
        if (room.players.length >= MAX_SEATS) return json({ ok: false, error: 'Phòng đã đủ ' + MAX_SEATS + ' người.', code: 'ROOM_FULL' });
        let seat = 1;
        while (playerAt(room, seat)) seat += 1;
        const player = { seat, type: 'human', name, token: makeToken(), score: 0, pref };
        room.players.push(player);
        room.players.sort((x, y) => x.seat - y.seat);
        advance(room);
        await saveRoom(env, room);
        pokeRoom(env, code, ctx);
        return json({ ok: true, seat, playerToken: player.token, color: SEAT_COLORS[seat - 1] });
      }

      if (kind === 'state' && request.method === 'GET') {
        const role = url.searchParams.get('role');
        const token = url.searchParams.get('token') || '';
        let seat = null;
        let specRec = null;
        let instKey = null;
        if (role === 'host') {
          if (token !== room.hostToken) return fail('Phiên màn hình lớn không hợp lệ.', 403);
          instKey = 'host';
        } else if (role === 'spectator') {
          // Round 92: a spectator token resolves to its spectator
          // record — UNLESS the spectator has been promoted at match
          // end, in which case the token now owns a seat and this
          // very answer is the full player view (the page upgrades
          // itself the moment it sees you.seat).
          const p = room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === token);
          if (p) { seat = p.seat; instKey = 's' + seat; }
          else {
            specRec = (room.spectators || []).find((s) => s.token === token) || null;
            if (!specRec) return fail('Phiên khán giả không hợp lệ.', 403);
            instKey = 'x' + token;
          }
        } else {
          const p = room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === token);
          if (!p) return fail('Phiên tay cầm không hợp lệ.', 403);
          seat = p.seat;
          instKey = 's' + seat;
        }
        // Round 92 — TAKEOVER STAMP (Kahoot/CrowdParty pattern): a
        // page instance CLAIMS its seat (claim=1, sent once when a
        // session is adopted: fresh join, tab restore, resume tap).
        // The newest claim wins. A later request carrying a
        // DIFFERENT instance id and no claim is the stale holder:
        // its view is stamped takenOver and its page parks itself.
        // Requests without an inst (older builds) are never stamped
        // or blocked — the guard only arbitrates between claimants.
        const inst = url.searchParams.get('inst') || '';
        const claim = url.searchParams.get('claim') === '1';
        if (claim && inst && instKey) {
          room._inst = room._inst || {};
          if (room._inst[instKey] !== inst) { room._inst[instKey] = inst; await saveRoom(env, room); }
        }
        const takenOver = !!(inst && !claim && instKey && room._inst && room._inst[instKey] && room._inst[instKey] !== inst);
        // Round 93: a latency sample piggybacked on this poll (the
        // HTTP lane's half of the telemetry reports — the WS lane
        // rides the ping, see roomstore). It is recorded against
        // the identity this handler just validated above; junk
        // values are dropped inside teleReport.
        if (seat !== null && !specRec) {
          const trP = url.searchParams.get('tr'); const tpP = url.searchParams.get('tp');
          if (trP !== null && tpP && teleReport(room, seat, { rtt: Number(trP), path: tpP })) await saveRoom(env, room);
        }
        // Round 86: a poll is a reap chance, and while a match is
        // host-run a player's state IS the view the host pushed for
        // their seat (relayed through the Durable Object's memory) —
        // the server-side room has no game to build one from. The
        // relayed view is returned VERBATIM: it was built by the
        // host's own buildView on the host's clock, and re-stamping
        // it here would corrupt every mover anchor inside it.
        if (hrReap(room)) await saveRoom(env, room);
        // Round 88B: a host-run player's pending WebRTC signals
        // (the host's offer/ICE) piggyback on their state polls as
        // _sig — the guaranteed delivery lane when the player's
        // socket missed the instant forward. With nothing pending
        // the relayed view is returned byte-verbatim as before.
        // Round 92: a spectator's relayed view lives under key 0
        // (the public projection the host page pushes alongside the
        // per-seat views); spectators have no signals to drain.
        let stateSig = null;
        if (room.hostRun && role !== 'host') {
          if (!specRec) {
            const drained = sigDrain(room, seat);
            if (drained.length) { stateSig = drained; await saveRoom(env, room); }
          }
          try {
            const stub = roomStub(env, code);
            if (stub) {
              const r = await stub.fetch('https://room/hrstate?seat=' + (specRec ? 0 : seat));
              if (r.ok) {
                const text = await r.text();
                if (!stateSig && !takenOver) return new Response(text, { headers: { 'content-type': 'application/json; charset=utf-8' } });
                try {
                  const vw = JSON.parse(text);
                  if (stateSig) vw._sig = stateSig;
                  if (takenOver) vw.takenOver = true;
                  return json(vw);
                } catch (e) { return new Response(text, { headers: { 'content-type': 'application/json; charset=utf-8' } }); }
              }
            }
          } catch (e) { /* fall through to the shell below */ }
        }
        advance(room);
        await saveRoom(env, room);
        const stateView = buildView(room, specRec ? 'spectator' : (role === 'host' ? 'host' : 'player'), seat);
        if (stateSig) stateView._sig = stateSig;
        if (takenOver) stateView.takenOver = true;
        return json(stateView);
      }

      if (kind === 'ws' && request.method === 'GET') {
        // WebSocket live channel for this room. Identity is validated
        // exactly like /state (the host token, or the player token that
        // owns a seat) BEFORE any upgrade is attempted, so bad sessions
        // get the same JSON errors as every other route and a missing
        // room the shared 404 above. The room's Durable Object accepts
        // the socket itself (hibernation API): it re-checks the identity
        // headers against its stored room, greets with the personalized
        // view, and owns the tick alarm while a game runs.
        const role = url.searchParams.get('role');
        const token = url.searchParams.get('token') || '';
        let seat = null;
        let fwdRole = 'player';
        if (role === 'host') {
          if (token !== room.hostToken) return fail('Phiên màn hình lớn không hợp lệ.', 403);
          fwdRole = 'host';
        } else if (role === 'spectator') {
          // Round 92: spectator sockets are validated like /state —
          // a promoted spectator's token resolves to its seat and
          // the socket is forwarded as a plain player socket.
          const p = room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === token);
          if (p) { seat = p.seat; fwdRole = 'player'; }
          else if ((room.spectators || []).some((s) => s.token === token)) fwdRole = 'spectator';
          else return fail('Phiên khán giả không hợp lệ.', 403);
        } else {
          const p = room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === token);
          if (!p) return fail('Phiên tay cầm không hợp lệ.', 403);
          seat = p.seat;
        }
        if (!env.ROOMS_DO) return fail('Kênh WebSocket chưa khả dụng.', 501);
        if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') {
          return fail('Yêu cầu này phải là nâng cấp WebSocket.', 400);
        }
        const fwd = new Request('https://room/ws', {
          headers: {
            Upgrade: 'websocket',
            'x-np-role': fwdRole,
            'x-np-seat': seat === null ? '' : String(seat),
            'x-np-token': token,
            // Round 92: the takeover stamp rides the upgrade too —
            // the Durable Object re-stamps on claim and silences a
            // stale instance's socket (see roomstore._acceptWs).
            'x-np-inst': url.searchParams.get('inst') || '',
            'x-np-claim': url.searchParams.get('claim') === '1' ? '1' : '',
          },
        });
        return roomStub(env, code).fetch(fwd);
      }

      if (kind === 'action' && request.method === 'POST') {
        const rawBody = await request.json().catch(() => null);
        const body = rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody) ? rawBody : {};
        let seat = null; let player = null;
        let instKey = null;
        if (body.role === 'host') {
          if (body.token !== room.hostToken) return fail('Phiên màn hình lớn không hợp lệ.', 403);
          instKey = 'host';
        } else if (body.role === 'spectator') {
          // Round 92: a spectator's ONLY action is leaving the
          // spectator list (specLeave). Everything else is refused —
          // a spectator token must never become a control channel.
          const si = (room.spectators || []).findIndex((s) => s.token === body.token);
          if (si < 0) return fail('Phiên khán giả không hợp lệ.', 403);
          const sInst = typeof body.inst === 'string' ? body.inst : '';
          if (sInst && room._inst && room._inst['x' + body.token] && room._inst['x' + body.token] !== sInst && !body.claim) {
            return json({ ok: false, error: 'Ghế xem này đã được mở ở nơi khác.', code: 'SESSION_TAKEN' });
          }
          if (body.action === 'specLeave') {
            room.spectators.splice(si, 1);
            await saveRoom(env, room);
            pokeRoom(env, code, ctx);
            return json({ ok: true });
          }
          return fail('Khán giả chỉ xem thôi nhé.', 403);
        } else {
          player = room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === body.token) || null;
          if (!player) return fail('Phiên tay cầm không hợp lệ.', 403);
          seat = player.seat;
          instKey = 's' + seat;
        }
        // Round 92 — takeover enforcement, mirroring /state: a
        // claim (re)stamps the seat's live instance; an action from
        // a DIFFERENT stamped instance is the parked tab still
        // trying to drive — refuse it with a typed code. Actions
        // without an inst (older builds) pass, as before.
        {
          const aInst = typeof body.inst === 'string' ? body.inst : '';
          if (aInst && instKey) {
            if (body.claim) {
              room._inst = room._inst || {};
              if (room._inst[instKey] !== aInst) { room._inst[instKey] = aInst; await saveRoom(env, room); }
            } else if (room._inst && room._inst[instKey] && room._inst[instKey] !== aInst) {
              return json({ ok: false, error: 'Ghế này đã được mở ở nơi khác.', code: 'SESSION_TAKEN' });
            }
          }
        }
        // Round 86: an action POST is a reap chance too.
        if (hrReap(room)) await saveRoom(env, room);
        // Round 88B: WebRTC SIGNALING over the HTTP lane. An
        // rtcSignal POST is not a game action and must never reach
        // an engine or the input relay queue: the frame (SDP
        // offer/answer or one ICE candidate, stamped with the
        // sender's sid) joins the addressed signal queue — the
        // guaranteed delivery lane — and is ALSO pushed to the
        // target's live sockets through the Durable Object for
        // zero-poll latency when both pages are socket-connected.
        // Receivers dedupe by sid, so dual delivery is harmless.
        // The player's seat is stamped HERE from the validated
        // session, never taken from the frame.
        if (body.action === 'rtcSignal' && body.frame && typeof body.frame === 'object'
          && (body.frame.kind === 'offer' || body.frame.kind === 'answer' || body.frame.kind === 'ice')) {
          const fr = { type: 'rtc', kind: body.frame.kind, sid: Number.isInteger(body.frame.sid) ? body.frame.sid : 0 };
          if (typeof body.frame.sdp === 'string' && body.frame.sdp.length <= 16384) fr.sdp = body.frame.sdp;
          else if (body.frame.sdp && typeof body.frame.sdp === 'object') fr.sdp = body.frame.sdp;
          if (body.frame.candidate && typeof body.frame.candidate === 'object') fr.candidate = body.frame.candidate;
          let target = null;
          if (body.role === 'host') {
            const to = parseInt(body.to, 10);
            if (Number.isInteger(to) && room.players.some((p) => p.seat === to && p.type === 'human' && !p.local && !p.hostSeat)) { sigPush(room, to, fr); target = to; }
          } else {
            fr.seat = seat;
            sigPush(room, 'host', fr);
            target = 'host';
          }
          if (target !== null) {
            await saveRoom(env, room);
            try {
              const stub = roomStub(env, code);
              if (stub) await stub.fetch('https://room/hrsignal', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ target, frame: fr }) });
            } catch (e) { /* the queued copy still delivers — the socket push is only the fast path */ }
          }
          return json({ ok: true });
        }
        // Round 86: the host-run input PULL is read-only and must
        // bypass advance/dispatch entirely — it is the host page
        // asking for the relay queue, not a game action.
        // Round 88B: the pull also drains the host's SIGNAL queue
        // (WebRTC answers/ICE from players whose socket lane missed)
        // — drained signals persist only when the drain is saved,
        // which happens exactly when there was something to drain.
        if (body.role === 'host' && body.action === 'hrPull') {
          const sig = sigDrain(room, 'host');
          if (sig.length) await saveRoom(env, room);
          // Round 92: the spectator count rides the pull — it is
          // how the host page learns mid-match spectators exist and
          // starts pushing the public view (key 0) for them.
          return json({ ok: true, hostRun: !!room.hostRun, items: room._hrQueue || [], seq: room._hrSeq || 0, sig, spec: (room.spectators || []).length });
        }
        advance(room);
        // Round 86: while a match is host-run, a PLAYER's action is
        // not dispatched into an engine (there is no server game) —
        // it joins the relay queue for the host's in-page engine.
        // The poke below makes the Durable Object forward it to the
        // host socket; the host's hrPull lane is the second copy.
        let err = null; let ack = null;
        if (body.role !== 'host' && room.hostRun) {
          hrEnqueue(room, seat, body);
          err = null;
        } else if (body.role === 'host') {
          err = hostDispatch(room, body);
        } else {
          // Round 91: discrete player commands go through the ack
          // wrapper — a rejection's verdict rides this error JSON,
          // and every later view for the seat carries it as
          // view.ack (see playerActionAck in the engine).
          const ar = playerActionAck(room, player, body);
          err = ar.err; ack = ar.ack;
        }
        if (err) { await saveRoom(env, room); pokeRoom(env, code, ctx); return ack ? json({ ok: false, error: err, ack }) : fail(err); }
        advance(room);
        await saveRoom(env, room);
        // Round 86: a host-run VIEW PUSH (host action hrPush) carries
        // per-seat views that belong in the Durable Object's relay
        // store — forward them before the poke so the broadcast the
        // poke triggers already serves the fresh views.
        if (body.role === 'host' && body.action === 'hrPush' && body.views && typeof body.views === 'object') {
          try {
            const stub = roomStub(env, code);
            if (stub) await stub.fetch('https://room/hrviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ views: body.views }) });
          } catch (e) { /* a lost push self-heals on the next one */ }
        }
        pokeRoom(env, code, ctx);
        // Round 102: a host-run view push also drains the relay
        // queues on its way back — the same payload hrPull returns
        // (items + signals + spectator count) — so on the HTTP lane
        // the host page's inputs ride the push it was already making
        // at the 75 ms gate instead of a second fetch every 120 ms
        // (profiled: fetch initiation was ~70 of the ~75 ms/s the
        // host page spent in hrPump under CPU throttle; per-seat
        // buildView was under 6 ms/s). Entry ids dedupe against the
        // pull lane exactly as they dedupe the socket lane.
        if (body.role === 'host' && body.action === 'hrPush') {
          const sig2 = sigDrain(room, 'host');
          if (sig2.length) await saveRoom(env, room);
          const hv = buildView(room, 'host', seat);
          hv.items = room._hrQueue || []; hv.seq = room._hrSeq || 0; hv.sig = sig2; hv.spec = (room.spectators || []).length; hv.hostRun = !!room.hostRun;
          return json(hv);
        }
        // Pad snapshots are fire-and-forget: clients ignore this response
        // body (the web page's sendPad callback is empty; views arrive via
        // /state polling). Shipping the full ~3.4KB view here would make
        // the controller's serial pad channel wait for a whole download
        // after every snapshot on slow links, so a successful pad gets a
        // tiny ack instead. Errors above keep the existing error JSON.
        if (body.action === 'pad') return json({ ok: true, serverNow: now() });
        return json(buildView(room, body.role === 'host' ? 'host' : 'player', seat));
      }
      return fail('Không tìm thấy đường dẫn.', 404);
    } catch (e) {
      return fail('Lỗi máy chủ: ' + (e && e.message ? e.message : 'không rõ'), 500);
    }
  },
};

// ---------------------------------------------------------------------------
// The game page (single HTML document). NOTE: the client script below is
// written without template literals or backslashes on purpose — it lives
// inside this template literal.
// ---------------------------------------------------------------------------
