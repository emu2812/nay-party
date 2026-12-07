export class RoomStore {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    // Diff memory for broadcasts: socket -> last serialized view sent.
    // Instance-local on purpose — hibernation may drop it, and the worst
    // case is one duplicate state message per socket after a wake.
    this.lastSent = new Map();
    // Round 86: host-run relay store — seat -> the latest per-seat
    // view the host page pushed for that seat. Instance-local like
    // lastSent on purpose: relayed views never touch DO storage (they
    // are big and churn at push cadence), and a cold instance simply
    // serves the buildView shell until the host's next push (<=75 ms
    // later) refills it.
    this.hrViews = new Map();
  }
  async fetch(request) {
    this._lastDrive = Date.now();
    const path = new URL(request.url).pathname;
    if (path === '/get' && request.method === 'GET') {
      const entry = await this.state.storage.get('room');
      if (!entry) return new Response(null, { status: 404 });
      if (entry.expiresAt <= Date.now()) {
        await this.state.storage.delete('room');
        return new Response(null, { status: 404 });
      }
      return new Response(entry.json, {
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }
    if (path === '/put' && request.method === 'PUT') {
      const text = await request.text();
      await this.state.storage.put('room', {
        json: text,
        expiresAt: Date.now() + ROOM_TTL_SECONDS * 1000,
      });
      return new Response(null, { status: 200 });
    }
    if (path === '/delete' && request.method === 'POST') {
      await this.state.storage.delete('room');
      return new Response(null, { status: 200 });
    }
    if (path === '/ws' && request.method === 'GET') return this._acceptWs(request);
    if (path === '/poke' && request.method === 'POST') {
      try {
        const loaded = await this._loadRoom();
        if (loaded) {
          // Round 86: a worker-side contact is also a reap chance,
          // and inputs that arrived over HTTP are sitting in the
          // storage queue — hand them to the host socket now (the
          // host dedupes by id against its HTTP hrPull lane).
          if (hrReap(loaded.room)) await this._saveIfChanged(loaded);
          if (loaded.room.hostRun) this._forwardQueue(loaded.room, loaded.room._hrQueue || []);
          this._broadcast(loaded.room); await this._syncAlarm(loaded.room);
        }
      } catch (e) { /* a poke must never fail the caller's request */ }
      return new Response(null, { status: 200 });
    }
    if (path === '/hrviews' && request.method === 'POST') {
      // Round 86: the worker's /action handler forwards a host-run
      // view push (host action hrPush) here so the fan-out lives in
      // exactly one place — this instance's relay store + broadcast.
      try {
        const data = await request.json().catch(() => null);
        const views = data && data.views && typeof data.views === 'object' ? data.views : {};
        for (const k of Object.keys(views)) {
          const s = parseInt(k, 10);
          if (Number.isInteger(s) && views[k] && typeof views[k] === 'object') this.hrViews.set(s, views[k]);
        }
        const loaded = await this._loadRoom();
        if (loaded && loaded.room.hostRun) this._broadcast(loaded.room);
      } catch (e) { /* a lost view push self-heals on the next one */ }
      return new Response(null, { status: 200 });
    }
    if (path === '/hrsignal' && request.method === 'POST') {
      // Round 88B: instant WebRTC signal delivery for the HTTP
      // lane — the worker validated the sender and queued a copy
      // already; this is only the fast path to the target's live
      // sockets. Identity of the TARGET is just an address (the
      // host, or one seat); a frame with nowhere to go is dropped
      // silently because the queued copy still delivers.
      try {
        const data = await request.json().catch(() => null);
        if (data && data.frame && typeof data.frame === 'object') {
          const msg = JSON.stringify(data.frame);
          for (const ws of this._sockets()) {
            try {
              const att = ws.deserializeAttachment() || {};
              if (data.target === 'host' ? att.role === 'host' : (att.role === 'player' && att.seat === data.target)) ws.send(msg);
            } catch (e) { /* one dead socket must not affect the others */ }
          }
        }
      } catch (e) { /* signaling fast path must never fail the caller */ }
      return new Response(null, { status: 200 });
    }
    if (path === '/hrstate' && request.method === 'GET') {
      // Round 86: the worker's /state handler asks for a seat's
      // relayed host-run view (its HTTP fallback lane). Identity was
      // already validated by the worker, exactly like /get and /put.
      const seat = parseInt(new URL(request.url).searchParams.get('seat') || '', 10);
      const vw = Number.isInteger(seat) ? this.hrViews.get(seat) : null;
      if (!vw) return new Response(null, { status: 404 });
      return new Response(JSON.stringify(vw), {
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }
    return new Response(null, { status: 404 });
  }
  // Load the room record exactly as /get sees it (same envelope, same key,
  // same logical expiry), plus the raw stored text for change detection.
  async _loadRoom() {
    const entry = await this.state.storage.get('room');
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      await this.state.storage.delete('room');
      return null;
    }
    let room = null;
    try { room = JSON.parse(entry.json); } catch (e) { return null; }
    return room ? { room, json: entry.json } : null;
  }
  // Persist only when the serialized room actually moved (mirrors the
  // intent of saveRoom's payload dedup on the worker side).
  async _saveIfChanged(loaded) {
    if (JSON.stringify(loaded.room) === loaded.json) return false;
    loaded.room.updatedAt = now();
    const text = JSON.stringify(loaded.room);
    await this.state.storage.put('room', {
      json: text,
      expiresAt: Date.now() + ROOM_TTL_SECONDS * 1000,
    });
    loaded.json = text;
    return true;
  }
  _sockets() {
    try {
      return this.state && typeof this.state.getWebSockets === 'function'
        ? this.state.getWebSockets() : [];
    } catch (e) { return []; }
  }
  _bye(ws) {
    try { ws.send(JSON.stringify({ type: 'bye' })); } catch (e) { /* already gone */ }
    try { ws.close(1001, 'Phòng đã đóng.'); } catch (e) { /* already gone */ }
  }
  // Send this socket its personalized view, but only when it changed.
  // The diff key is the serialized view with serverNow neutralized: the
  // clock field differs on every buildView call and would defeat the
  // compare, pushing every tick to every socket. A dead socket is
  // contained here — it can never break the broadcast or a save.
  // Round 86: relay queued inputs to every host socket. The host
  // applies only ids above its last applied one, so re-delivery of
  // the un-acked tail (poke drains, reconnects) is harmless.
  _forwardQueue(room, items) {
    if (!items || !items.length) return;
    let msg = null;
    try { msg = JSON.stringify({ type: 'input', items }); } catch (e) { return; }
    for (const ws of this._sockets()) {
      try {
        const att = ws.deserializeAttachment() || {};
        if (att.role === 'host') ws.send(msg);
      } catch (e) { /* one dead socket must not affect the others */ }
    }
  }
  _sendState(ws, room) {
    try {
      const att = ws.deserializeAttachment() || {};
      if (room.hostRun) {
        // Round 86: the match runs in the host's browser. The host
        // socket gets nothing (it renders its own engine locally);
        // a player socket gets its relayed view when the host has
        // pushed one, else the buildView shell (phase 'playing',
        // game null, hostRun marker) until the first push lands.
        // Round 92: a spectator socket gets the relayed PUBLIC view
        // (key 0), else the spectator shell built here.
        if (att.role === 'host') return;
        const view = att.role === 'spectator'
          ? (this.hrViews.get(0) || buildView(room, 'spectator', null))
          : ((att.seat != null && this.hrViews.get(att.seat)) || buildView(room, 'player', att.seat || null));
        const diffKey = JSON.stringify(Object.assign({}, view, { serverNow: 0 }));
        if (this.lastSent.get(ws) === diffKey) return;
        this.lastSent.set(ws, diffKey);
        ws.send(JSON.stringify({ type: 'state', view }));
        return;
      }
      const view = buildView(room, att.role === 'host' ? 'host' : (att.role === 'spectator' ? 'spectator' : 'player'), att.seat || null);
      const diffKey = JSON.stringify(Object.assign({}, view, { serverNow: 0 }));
      if (this.lastSent.get(ws) === diffKey) return;
      this.lastSent.set(ws, diffKey);
      ws.send(JSON.stringify({ type: 'state', view }));
    } catch (e) { /* one dead socket must not affect the others */ }
  }
  _broadcast(room) {
    const sockets = this._sockets();
    for (const ws of sockets) this._sendState(ws, room);
  }
  // Keep a TICK_MS alarm armed exactly while a game is active (or a
  // playlist intermission is pending) and at least one socket is
  // attached; disarm otherwise. Only arms when no alarm is pending,
  // so frequent calls never postpone a due tick.
  async _syncAlarm(room, base) {
    try {
      const st = this.state && this.state.storage;
      if (!st || typeof st.setAlarm !== 'function' || typeof st.getAlarm !== 'function') return;
      const want = !!((room && room.game) || (room && room.hostRun) || (room && room.phase === 'results' && room.playlistNextAt)) && this._sockets().length > 0;
      const current = await st.getAlarm();
      if (want && current === null) {
        // Metronome arming: the next wake is scheduled off the PREVIOUS
        // wake's target (base, threaded from alarm() via this._alarmFor),
        // not off whenever this handler happens to finish. Handler work
        // plus platform delivery latency used to inflate every cycle
        // from 62.5 ms to ~100 ms, and state pushes inherited the gap.
        // DRIVEN MODE: while any client is actively driving the loop
        // (the host page's tick pump, pad messages, polls — every
        // contact stamps _lastDrive), the alarm demotes itself to a
        // 1 s backstop. Alarm invocations are the free plan's scarcest
        // resource (each bills as a full request — a tick-rate alarm
        // is ~57,600 billed requests per room-hour against a 100,000
        // per DAY free budget, plus a billed row-write per setAlarm),
        // while incoming WebSocket messages bill at 20:1, so the pump
        // is ~50x cheaper per drive. If no client has driven for
        // 250 ms (old page build, frozen host tab), the alarm resumes
        // the full tick metronome — the game never depends on the pump.
        // Round 73: a single recent contact no longer counts as
        // "driven" — a stray poll or one pad message used to demote
        // the alarm to the 1 s backstop, and when the real pump then
        // faltered (background tab, stale socket, phone host), the
        // game advanced in one-second lumps. Demotion now requires
        // FREQUENT driving: the last two contacts less than 160 ms
        // apart and the latest less than 250 ms old.
        const driven = this._lastDrive && (Date.now() - this._lastDrive) < 250
          && this._drivePrev && (this._lastDrive - this._drivePrev) < 160;
        // Round 73: the driven backstop drops 1000 -> 250 ms. A
        // one-second hole whenever the pump hiccuped (tab jank, a
        // GC pause, a brief socket stall) froze every remote
        // player mid-game; 250 ms bounds the hole while the alarm
        // still costs ~7x less than the full metronome.
        let target = (base || Date.now()) + (driven ? 250 : ALARM_MS); // Round 98: wake cadence stays 62.5ms; advance() steps the due 1/60s substeps per wake
        const nowMs = Date.now();
        if (target <= nowMs) target = nowMs + 5;
        this._alarmFor = target;
        await st.setAlarm(target);
      }
      if (!want && current !== null && typeof st.deleteAlarm === 'function') { this._alarmFor = 0; await st.deleteAlarm(); }
    } catch (e) { /* best-effort: HTTP lazy advance still works without it */ }
  }
  async _acceptWs(request) {
    // Hibernation API unavailable (local test harness, exotic envs):
    // answer a clean JSON error so the worker passes it through and
    // clients stay on HTTP polling, completely unaffected.
    if (typeof WebSocketPair !== 'function' || !this.state || typeof this.state.acceptWebSocket !== 'function') {
      return fail('Kênh WebSocket chưa khả dụng.', 501);
    }
    const roleH = request.headers.get('x-np-role');
    let role = roleH === 'host' ? 'host' : (roleH === 'spectator' ? 'spectator' : 'player');
    const seatRaw = parseInt(request.headers.get('x-np-seat') || '', 10);
    let seat = role === 'player' && Number.isInteger(seatRaw) ? seatRaw : null;
    const token = request.headers.get('x-np-token') || '';
    const inst = request.headers.get('x-np-inst') || '';
    const loaded = await this._loadRoom();
    if (!loaded) return fail('Không thấy phòng này. Kiểm tra lại mã nhé.', 404);
    // The worker already validated this identity; re-check it against
    // the stored room anyway so the object never trusts headers alone.
    if (role === 'host') {
      if (token !== loaded.room.hostToken) return fail('Phiên màn hình lớn không hợp lệ.', 403);
    } else if (role === 'spectator') {
      // Round 92: a spectator token owns a spectator record — or,
      // after promotion at match end, a seat (then this socket is a
      // player socket in everything but the name it arrived with).
      if ((loaded.room.spectators || []).some((s) => s.token === token)) { /* spectator */ }
      else {
        const p = loaded.room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.token === token);
        if (!p) return fail('Phiên khán giả không hợp lệ.', 403);
        role = 'player'; seat = p.seat;
      }
    } else {
      const p = loaded.room.players.find((x) => x.type === 'human' && !x.local && !x.hostSeat && x.seat === seat && x.token === token);
      if (!p) return fail('Phiên tay cầm không hợp lệ.', 403);
    }
    // Round 92: a claiming socket (re)stamps its seat's live
    // instance on the stored room — the same stamp /state writes.
    if (inst && request.headers.get('x-np-claim') === '1') {
      const key = role === 'host' ? 'host' : (role === 'spectator' ? 'x' + token : 's' + seat);
      loaded.room._inst = loaded.room._inst || {};
      if (loaded.room._inst[key] !== inst) { loaded.room._inst[key] = inst; await this._saveIfChanged(loaded); }
    }
    const pair = new WebSocketPair();
    const client = pair[0]; const server = pair[1];
    this.state.acceptWebSocket(server, role === 'host' ? ['host'] : (role === 'spectator' ? ['spectator'] : ['player', 'seat-' + seat]));
    try { server.serializeAttachment({ role, seat, token, inst }); } catch (e) { /* tags still identify it */ }
    try {
      // Greet exactly like a /state poll would: advance the sim, persist
      // if it moved, then hand this socket its personalized view.
      advance(loaded.room);
      await this._saveIfChanged(loaded);
      this._sendState(server, loaded.room);
      await this._syncAlarm(loaded.room);
    } catch (e) { /* a failed greeting must not break the upgrade */ }
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, message) {
    try {
      if (typeof message !== 'string') return;
      let body = null;
      try { body = JSON.parse(message); } catch (e) { return; }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return;
      if (body.action === 'ping') {
        // App-level RTT probe for the on-screen meter: answer on
        // this socket immediately, without touching room state.
        try { ws.send(JSON.stringify({ type: 'pong', t: body.t || 0 })); } catch (e) {}
        // Round 93: about every fifth ping also carries a latency
        // sample (body.tele) for the results-screen telemetry. It
        // is recorded against the SOCKET'S OWN pinned identity —
        // never a seat named by the frame — and only after the pong
        // is already on its way; a telemetry hiccup must never
        // break the ping path, so the whole block is contained.
        if (body.tele && typeof body.tele === 'object') {
          try {
            const attT = ws.deserializeAttachment() || {};
            if (attT.role === 'player' && attT.seat != null) {
              const loadedT = await this._loadRoom();
              if (loadedT) {
                const plT = loadedT.room.players.find((p) => p.type === 'human' && !p.local && !p.hostSeat && p.seat === attT.seat && p.token === attT.token);
                if (plT && teleReport(loadedT.room, plT.seat, body.tele)) await this._saveIfChanged(loadedT);
              }
            }
          } catch (e) { /* telemetry is fire-and-forget */ }
        }
        return;
      }
      let att = {};
      try { att = ws.deserializeAttachment() || {}; } catch (e) { /* treated as bad identity below */ }
      const loaded = await this._loadRoom();
      if (!loaded) { this._bye(ws); return; }
      const room = loaded.room;
      // The identity pinned at accept time must still own its seat: a
      // socket never outlives the session it was opened for.
      let player = null;
      if (att.role === 'host') {
        if (!att.token || att.token !== room.hostToken) { this._bye(ws); return; }
      } else if (att.role === 'spectator') {
        // Round 92: the spectator record must still exist (a
        // promotion moves the token into players — the page then
        // upgrades and reconnects as a player; this socket's job
        // is done, so it is closed like any dead session).
        if (!(room.spectators || []).some((s) => s.token === att.token)) { this._bye(ws); return; }
      } else {
        player = room.players.find((p) => p.type === 'human' && !p.local && !p.hostSeat && p.seat === att.seat && p.token === att.token) || null;
        if (!player) { this._bye(ws); return; }
      }
      // Round 92 — takeover gate: if this socket's instance is not
      // the seat's stamped live instance, a newer tab owns the
      // seat. Tell this page once ({type:'takenover'} — it parks
      // itself) and never dispatch anything from it again.
      if (att.inst) {
        const iKey = att.role === 'host' ? 'host' : (att.role === 'spectator' ? 'x' + att.token : 's' + att.seat);
        if (room._inst && room._inst[iKey] && room._inst[iKey] !== att.inst) {
          if (!this._takenW) this._takenW = new WeakSet();
          if (!this._takenW.has(ws)) {
            this._takenW.add(ws);
            try { ws.send(JSON.stringify({ type: 'takenover' })); } catch (e) { /* socket dying */ }
          }
          return;
        }
      }
      // Spectators never dispatch: their socket exists to RECEIVE
      // the public view (and answer pings, handled above).
      if (att.role === 'spectator') return;
      this._drivePrev = this._lastDrive;
      this._lastDrive = Date.now();
      // Tick-pump rate gate: the host page drives the loop with
      // 'tick' messages every ~30 ms while playing; anything faster
      // than 20 ms spacing is redundant (the sim is time-based, so
      // extra advances add nothing) and is dropped before any work.
      if (body.action === 'tick') {
        const nowT = Date.now();
        if (this._lastPumpAt && nowT - this._lastPumpAt < 20) return;
        this._lastPumpAt = nowT;
      }
      // Round 86: a host-run view push from the host socket. It is
      // the runner's heartbeat + input acknowledgement + view
      // fan-out in one frame, and never dispatches into an engine —
      // there is no server-side game to dispatch into.
      if (body.type === 'hrViews' && att.role === 'host') {
        if (room.hostRun) {
          // The beat lives on the stored room (the reaper reads it
          // from every contact path); move it at most twice a second
          // so a 13 Hz push cadence does not become a write storm.
          if (Date.now() - (room.hostRun.beatAt || 0) >= 500) room.hostRun.beatAt = Date.now();
          hrPrune(room, body.ack);
          if (body.views && typeof body.views === 'object') {
            for (const k of Object.keys(body.views)) {
              const s = parseInt(k, 10);
              if (Number.isInteger(s) && body.views[k] && typeof body.views[k] === 'object') this.hrViews.set(s, body.views[k]);
            }
          }
          await this._saveIfChanged(loaded);
          this._broadcast(room);
          await this._syncAlarm(room);
        }
        return;
      }
      // Round 88B: WebRTC signaling frames ride this socket too
      // (Bloop's model: the signaling channel is otherwise idle).
      // A frame is forwarded to its addressee's sockets at once
      // AND queued on the room record, so the recipient's poll
      // lane (hrPull for the host, /state `_sig` for a player)
      // still delivers it if the instant forward found no socket;
      // receivers dedupe by sid. The sender's seat is stamped from
      // the socket attachment — a frame never names its own seat.
      // Signaling is not a game input: it never enters the relay
      // queue and never dispatches.
      if (body.type === 'rtc' && (body.kind === 'offer' || body.kind === 'answer' || body.kind === 'ice')) {
        const frame = { type: 'rtc', kind: body.kind, sid: Number.isInteger(body.sid) ? body.sid : 0 };
        if (typeof body.sdp === 'string' || (body.sdp && typeof body.sdp === 'object')) frame.sdp = body.sdp;
        if (body.candidate && typeof body.candidate === 'object') frame.candidate = body.candidate;
        let target = null;
        if (att.role === 'host') {
          const to = parseInt(body.to, 10);
          if (Number.isInteger(to)) target = to;
        } else {
          frame.seat = att.seat;
          target = 'host';
        }
        if (target !== null) {
          sigPush(room, target, frame);
          await this._saveIfChanged(loaded);
          const msg = JSON.stringify(frame);
          for (const s2 of this._sockets()) {
            try {
              const a2 = s2.deserializeAttachment() || {};
              if (target === 'host' ? a2.role === 'host' : (a2.role === 'player' && a2.seat === target)) s2.send(msg);
            } catch (e) { /* one dead socket must not affect the others */ }
          }
        }
        return;
      }
      // Round 86: every other contact is a reap chance — a host-run
      // match whose runner stopped beating ends here instead of
      // freezing. (The hrViews branch above runs first on purpose:
      // a heartbeat frame is itself proof of life and re-stamps the
      // beat before any reaper may look at it.)
      if (hrReap(room)) {
        await this._saveIfChanged(loaded);
        this._broadcast(room);
        await this._syncAlarm(room);
      }
      // The HTTP action pipeline, verbatim: advance, dispatch, advance,
      // save (even on error — the first advance may have moved the sim),
      // then push the fresh personalized views to every socket.
      advance(room);
      // A 'tick' message is a pure loop-driver: the sender noticed
      // state pushes had gone quiet (the alarm path can stall for
      // seconds at the platform level) and asks the object to advance
      // and broadcast NOW, inside this message handler — the handler
      // path has never shown the alarm path's stalls. No dispatch.
      // Round 86: while a match is host-run, a PLAYER's message is
      // not dispatched either — it is queued for relay to the host's
      // engine and forwarded to the host socket at once. The save +
      // broadcast below still run (the queue lives on the room).
      let err = null; let ack = null;
      if (body.action === 'tick') err = null;
      else if (att.role !== 'host' && room.hostRun) {
        const entry = hrEnqueue(room, player.seat, body);
        if (entry) this._forwardQueue(room, [entry]);
      } else if (att.role === 'host') err = hostDispatch(room, body);
      else { const ar = playerActionAck(room, player, body); err = ar.err; ack = ar.ack; }
      if (err) {
        await this._saveIfChanged(loaded);
        try { ws.send(JSON.stringify(ack ? { type: 'error', error: err, ack } : { type: 'error', error: err })); } catch (e) { /* socket dying */ }
        this._broadcast(room);
        await this._syncAlarm(room);
        return;
      }
      advance(room);
      await this._saveIfChanged(loaded);
      this._broadcast(room);
      await this._syncAlarm(room);
    } catch (e) { /* a bad message must never crash the object */ }
  }
  webSocketClose(ws) { this.lastSent.delete(ws); }
  webSocketError(ws) { this.lastSent.delete(ws); }
  async alarm() {
    try {
      const loaded = await this._loadRoom();
      const sockets = this._sockets();
      if (!loaded) {
        // The room was deleted/expired under live sockets: say bye first.
        for (const ws of sockets) this._bye(ws);
        return;
      }
      // Round 86: reap BEFORE the no-sockets disarm below — a
      // host-run match whose runner vanished must end even when
      // every socket has already gone (otherwise the room would sit
      // in 'playing' until its TTL with nobody left to notice).
      if (hrReap(loaded.room)) {
        await this._saveIfChanged(loaded);
        this._broadcast(loaded.room);
        await this._syncAlarm(loaded.room, this._alarmFor || 0);
        return;
      }
      if (sockets.length === 0) { await this._syncAlarm(null); return; }
      // A pending playlist auto-start also keeps the alarm alive: the
      // room sits in results with no game, but the intermission
      // deadline must fire on time even if nobody polls.
      const active = !!loaded.room.game || !!loaded.room.hostRun || (loaded.room.phase === 'results' && !!loaded.room.playlistNextAt);
      if (!active) { await this._syncAlarm(null); return; }
      advance(loaded.room);
      // Save BEFORE broadcasting: a broadcast failure (contained per
      // socket in _sendState) can never corrupt or block persistence.
      await this._saveIfChanged(loaded);
      this._broadcast(loaded.room);
      await this._syncAlarm(loaded.room, this._alarmFor || 0); // the fired alarm is spent: re-arm on the metronome base
    } catch (e) { /* an alarm must never throw */ }
  }
}
