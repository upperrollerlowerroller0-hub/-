(() => {
  "use strict";
  const ORIGIN = "https://www.free4talk.com";
  const $ = id => document.getElementById(id);
  const game = $("game"), world = $("world"), startButton = $("startButton");
  if (!game || !world || !startButton) return;

  const state = {
    client: null, me: null, participants: [], roster: [], opponentId: null,
    hostId: null, isHost: false, sdkReady: false, started: false,
    matchId: null, hp: {}, positions: new Map(), lastSend: 0,
    attackAt: new Map(), seenAttacks: new Set(), attackSeq: 0, invulnerableUntil: {}, rematchVotes: new Set(),
    displayMode: "NORMAL", authorizedStart: false, result: false,
    lastStateBroadcast: 0
  };
  const panel = document.createElement("section");
  panel.id = "f4tPvpPanel";
  panel.innerHTML = `
    <div class="f4t-pvp-heading">FIN SAMURAI <span id="f4tPvpStatus">CONNECTINGâ€¦</span></div>
    <div class="f4t-pvp-versus">
      <div class="f4t-pvp-side"><div class="f4t-pvp-name" id="f4tP1Name">PLAYER 1</div><div class="f4t-pvp-track"><i id="f4tP1Hp"></i></div><small id="f4tP1Value">100 HP</small></div>
      <b>VS</b>
      <div class="f4t-pvp-side"><div class="f4t-pvp-name" id="f4tP2Name">PLAYER 2</div><div class="f4t-pvp-track"><i id="f4tP2Hp"></i></div><small id="f4tP2Value">100 HP</small></div>
    </div>`;
  game.appendChild(panel);
  const css = document.createElement("style");
  css.textContent = `
    #f4tPvpPanel{position:absolute;z-index:40;top:88px;left:50%;transform:translateX(-50%);width:min(660px,94vw);padding:10px 14px;background:linear-gradient(110deg,#080d19ed,#172235ed,#080d19ed);border:1px solid #cba45d;border-radius:9px;box-shadow:0 5px 25px #0009;color:#fff;font-family:Arial,sans-serif;pointer-events:none}
    .f4t-pvp-heading{display:flex;justify-content:space-between;align-items:center;color:#f5d58f;font-size:11px;font-weight:900;letter-spacing:2px;margin-bottom:8px}.f4t-pvp-heading span{color:#8ceaff;font-size:10px;letter-spacing:1px}
    .f4t-pvp-versus{display:grid;grid-template-columns:1fr 48px 1fr;align-items:center;gap:10px}.f4t-pvp-versus>b{text-align:center;color:#ffcf62;font-size:20px;text-shadow:0 0 12px #ff7b25}.f4t-pvp-side:last-child{text-align:right}.f4t-pvp-name{font-size:11px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px}.f4t-pvp-track{height:11px;background:#1b1018;border:1px solid #b99a61;border-radius:10px;overflow:hidden}.f4t-pvp-track i{display:block;width:100%;height:100%;background:linear-gradient(90deg,#9c142c,#ff405d,#ff9b82);transition:width .16s}.f4t-pvp-side:last-child .f4t-pvp-track i{margin-left:auto;background:linear-gradient(90deg,#1684bc,#43d5ff,#b9f5ff)}.f4t-pvp-side small{font-size:9px;color:#c9d7e8}
    .f4t-pvp-profile{display:inline-block;width:100%;height:16px;border:0;background:transparent;pointer-events:none;vertical-align:middle}
    #f4tPvpPanel~#message{z-index:50}
    @media(max-width:560px){#f4tPvpPanel{top:72px;padding:7px 9px}.f4t-pvp-versus{grid-template-columns:1fr 30px 1fr;gap:6px}.f4t-pvp-name{font-size:9px}}
  `;
  document.head.appendChild(css);
  const statusEl = $("f4tPvpStatus");
  const p1Name = $("f4tP1Name"), p2Name = $("f4tP2Name");
  const hpEls = { p1: $("f4tP1Hp"), p2: $("f4tP2Hp") };
  const hpText = { p1: $("f4tP1Value"), p2: $("f4tP2Value") };

  function status(text) { statusEl.textContent = text; }
  function safeText(v) { return String(v || "").replace(/[<>]/g, "").slice(0, 32); }
  function participants() {
    const map = new Map();
    if (state.me && state.me.id) map.set(state.me.id, { id: state.me.id, role: state.me.role || "GUEST" });
    for (const p of state.participants) if (p && typeof p.id === "string" && p.id) map.set(p.id, p);
    return [...map.values()];
  }
  function send(to, data, protocol = "TCP") {
    if (!state.client || !to) return;
    const payload = { v: 1, game: "FIN_SAMURAI_PVP", matchId: state.matchId, type: data.type, ...data };
    if (protocol === "UDP") state.client.sendUdpMessage(to, payload);
    else state.client.sendTcpMessage(to, payload);
  }
  function sendOpponent(data, protocol = "TCP") { if (state.opponentId) send(state.opponentId, data, protocol); }
  function local() { return typeof window.getSamuraiLocalState === "function" ? window.getSamuraiLocalState() : { x: 12, y: 0, facing: 1 }; }
  function validNumber(n, min, max) { return typeof n === "number" && Number.isFinite(n) && n >= min && n <= max; }
  function setHp(id, hp) {
    state.hp[id] = Math.max(0, Math.min(100, Math.round(hp)));
    const ids = state.roster;
    const idx = ids.indexOf(id);
    const side = idx === 0 ? "p1" : "p2";
    if (idx >= 0) {
      hpEls[side].style.width = state.hp[id] + "%";
      hpText[side].textContent = state.hp[id] + " HP";
    }
    if (state.me && id === state.me.id && typeof window.applySamuraiPvpHealth === "function") window.applySamuraiPvpHealth(state.hp[id]);
  }
  function updateNames() {
    const ids = state.roster;
    p1Name.textContent = ids[0] === (state.me && state.me.id) ? "YOU" : "PLAYER 1";
    p2Name.textContent = ids[1] === (state.me && state.me.id) ? "YOU" : "PLAYER 2";
    if (state.client && typeof state.client.createClientIframe === "function") {
      [p1Name, p2Name].forEach((el, i) => {
        const id = ids[i];
        if (!id) return;
        const frame = state.client.createClientIframe("name", id, { fontSize: "11px", fontWeight: "bold", color: "#f5d58f", width: "150px", height: "16px" });
        frame.className = "f4t-pvp-profile";
        frame.style.cssText = "display:inline-block;width:100%;height:16px;border:0;background:transparent;pointer-events:none;vertical-align:middle";
        el.replaceChildren(frame);
      });
    }
  }
  function chooseRoster() {
    const all = participants();
    // Lock the two-player roster for the duration of a live round; late joiners cannot replace either fighter.
    if (state.started && state.roster.length === 2) {
      status("LIVE 1v1 MATCH Â· SPECTATORS LOCKED OUT");
      return;
    }
    const owner = all.find(p => p.role === "OWNER");
    const guest = all.filter(p => p.id !== (owner && owner.id)).sort((a,b) => a.id.localeCompare(b.id))[0];
    state.roster = owner && guest ? [owner.id, guest.id] : [];
    state.hostId = owner ? owner.id : null;
    state.isHost = !!(state.me && state.hostId === state.me.id);
    state.opponentId = state.roster.find(id => id !== (state.me && state.me.id)) || null;
    updateNames();
    if (all.length > 2) status("1v1 MATCH FULL Â· OTHERS SPECTATE");
    else if (state.roster.length !== 2) status("WAITING FOR SECOND PLAYERâ€¦");
    else if (!state.isHost) status("PLAYER FOUND Â· WAITING FOR HOST");
    else status("OPPONENT READY Â· PRESS ENTER THE BATTLE");
    startButton.disabled = !state.sdkReady || (state.roster.length === 2 && !state.isHost) || state.started;
    startButton.textContent = state.roster.length === 2 ? (state.isHost ? "START 1v1 MATCH" : "WAITING FOR HOST") : "WAITING FOR OPPONENT";
    if (state.started && state.opponentId && state.hp[state.opponentId] === undefined) setHp(state.opponentId, 100);
  }
  function matchState() {
    return { type: "PVP_STATE", hp: { ...state.hp }, positions: { [state.me.id]: local(), [state.opponentId]: state.positions.get(state.opponentId) || { x: 80, y: 0, facing: -1 } }, started: state.started, result: state.result };
  }
  function beginMatch(matchId) {
    state.matchId = matchId || `${state.hostId}-${Date.now()}`;
    state.started = true; state.result = false; state.rematchVotes.clear();
    state.hp = { [state.roster[0]]: 100, [state.roster[1]]: 100 };
    state.attackAt.clear(); state.seenAttacks.clear(); state.invulnerableUntil = {};
    window.setSamuraiPvpMode && window.setSamuraiPvpMode(true);
    setHp(state.roster[0], 100); setHp(state.roster[1], 100);
    if (typeof window.restartSamuraiGame === "function") {
      window.restartSamuraiGame();
    } else {
      console.error("PvP game restart function is unavailable.");
    }
    if (typeof window.setSamuraiPvpSpawn === "function") {
      window.setSamuraiPvpSpawn(state.isHost ? 12 : 75, state.isHost ? 1 : -1);
    }
    status("ROUND START Â· 3");
    [2, 1].forEach((n, i) => setTimeout(() => { if (state.started && !state.result) status(`ROUND START Â· ${n}`); }, (i + 1) * 700));
    setTimeout(() => { if (state.started && !state.result) status("LIVE MATCH Â· FIGHT!"); }, 2100);
    if (state.isHost) sendOpponent({ type: "PVP_START", matchId: state.matchId, roster: state.roster, hp: { ...state.hp } });
  }
  function finish(winnerId, reason = "KNOCKOUT") {
    if (state.result) return;
    state.result = true; state.started = false;
    const winnerName = winnerId === state.me.id ? "YOU WIN!" : "YOU LOSE";
    const detail = `${winnerId === state.me.id ? "VICTORY" : "DEFEAT"} Â· ${reason}`;
    status(winnerName);
    if (window.showSamuraiPvpResult) window.showSamuraiPvpResult(winnerName, detail, requestRematch);
  }
  function broadcastState() { if (state.isHost && state.opponentId) sendOpponent({ ...matchState() }); }
  function hostApplyAttack(attackerId, action, attackId) {
    if (!state.isHost || !state.started || state.result || !state.roster.includes(attackerId) || !["J","K","Q"].includes(action) || typeof attackId !== "string" || attackId.length > 100) return;
    if (state.seenAttacks.has(attackId)) return;
    const defenderId = state.roster.find(id => id !== attackerId);
    const attacker = attackerId === state.me.id ? local() : state.positions.get(attackerId);
    const defender = defenderId === state.me.id ? local() : state.positions.get(defenderId);
    if (!attacker || !defender || !validNumber(attacker.x,0,88) || !validNumber(defender.x,0,88)) return;
    const now = Date.now();
    const cooldown = action === "J" ? 280 : action === "K" ? 750 : 1050;
    if (now - (state.attackAt.get(attackerId) || 0) < cooldown) return;
    const range = action === "J" ? 18 : action === "K" ? 24 : 35;
    const dx = defender.x - attacker.x;
    const directionOK = (attacker.facing === 1 && dx > 0) || (attacker.facing === -1 && dx < 0);
    if (!directionOK || Math.abs(dx) > range || Math.abs((attacker.y || 0) - (defender.y || 0)) > (action === "Q" ? 95 : 70)) return;
    if (now < (state.invulnerableUntil[defenderId] || 0)) return;
    state.seenAttacks.add(attackId);
    state.attackAt.set(attackerId, now);
    const damage = action === "J" ? 12 : action === "K" ? 24 : 18;
    state.hp[defenderId] = Math.max(0, state.hp[defenderId] - damage);
    state.invulnerableUntil[defenderId] = now + 360;
    if (defenderId === state.me.id && window.applySamuraiPvpKnockback) window.applySamuraiPvpKnockback(Math.sign(dx) * 3.5);
    if (defenderId !== state.me.id) {
      const pos = state.positions.get(defenderId);
      if (pos) pos.x = Math.max(0, Math.min(88, pos.x + Math.sign(dx) * 3.5));
    }
    setHp(defenderId, state.hp[defenderId]);
    sendOpponent({ type: "PVP_HIT", attackerId, defenderId, damage, hp: { ...state.hp }, knockback: Math.sign(dx) * 3.5 });
    if (state.hp[defenderId] <= 0) {
      sendOpponent({ type: "PVP_END", winnerId: attackerId, hp: { ...state.hp }, reason: "KNOCKOUT" });
      finish(attackerId, "KNOCKOUT");
    } else broadcastState();
  }
  function requestAttack(action) {
    if (!state.started || state.result || !state.opponentId) return;
    const attackId = `${state.me.id}-${Date.now()}-${++state.attackSeq}`;
    if (state.isHost) {
      sendOpponent({ type:"PVP_ANIM", action }, "TCP");
      hostApplyAttack(state.me.id, action, attackId);
    }
    else sendOpponent({ type: "PVP_ATTACK", action, attackId }, "TCP");
  }
  function requestRematch() {
    if (!state.result || !state.opponentId) return;
    state.rematchVotes.add(state.me.id);
    status("REMATCH REQUEST SENT Â· WAITING FOR OPPONENT");
    sendOpponent({ type: "PVP_REMATCH", matchId: state.matchId });
    if (state.isHost && state.rematchVotes.has(state.opponentId)) {
      beginMatch(`${state.hostId}-${Date.now()}`);
    }
  }
  function handlePayload(from, data) {
    if (!data || typeof data !== "object" || data.v !== 1 || data.game !== "FIN_SAMURAI_PVP" || from !== state.opponentId) return;
    if (data.type !== "PVP_START" && data.matchId !== state.matchId) return;
    if (data.type === "PVP_POS") {
      if (!validNumber(data.x,0,88) || !validNumber(data.y,0,500) || ![-1,1].includes(data.facing)) return;
      const prev = state.positions.get(from);
      if (prev && Math.abs(data.x - prev.x) > 18) return;
      const pos = { x: data.x, y: data.y, facing: data.facing, receivedAt: Date.now() };
      state.positions.set(from, pos);
      if (window.setSamuraiRemoteState) window.setSamuraiRemoteState(pos.x, pos.y, pos.facing);
      return;
    }
    if (data.type === "PVP_START" && !state.isHost && state.roster.length === 2 && data.roster && data.roster.length === 2 && data.roster.includes(state.me.id) && data.roster.includes(from)) {
      state.matchId = data.matchId;
      state.hp = { ...data.hp };
      beginMatch(data.matchId);
      return;
    }
    if (data.type === "PVP_ATTACK" && state.isHost) {
      if (window.playSamuraiRemoteAttack) window.playSamuraiRemoteAttack(data.action);
      hostApplyAttack(from, data.action, data.attackId);
      return;
    }
    if (data.type === "PVP_ANIM" && !state.isHost && ["J","K","Q"].includes(data.action)) {
      if (window.playSamuraiRemoteAttack) window.playSamuraiRemoteAttack(data.action);
      return;
    }
    if (data.type === "PVP_HIT" && !state.isHost && data.hp && typeof data.hp === "object") {
      for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id, data.hp[id]);
      if (data.defenderId === state.me.id && window.applySamuraiPvpKnockback) window.applySamuraiPvpKnockback(data.knockback || 0);
      return;
    }
    if (data.type === "PVP_STATE" && !state.isHost && data.hp && typeof data.hp === "object") {
      for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id,data.hp[id]);

      const opponentPos = data.positions && data.positions[state.opponentId];
      if (opponentPos && validNumber(opponentPos.x,0,88) && validNumber(opponentPos.y,0,500) && [-1,1].includes(opponentPos.facing) && window.setSamuraiRemoteState) {
        state.positions.set(state.opponentId, opponentPos);
        window.setSamuraiRemoteState(opponentPos.x, opponentPos.y, opponentPos.facing);
      }
      return;
    }
    if (data.type === "PVP_END") {
      if (data.hp) for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id,data.hp[id]);
      finish(data.winnerId, data.reason || "KNOCKOUT"); return;
    }
    if (data.type === "PVP_REMATCH" && state.isHost && state.result) {
      state.rematchVotes.add(from);
      if (state.rematchVotes.has(state.me.id)) beginMatch(`${state.hostId}-${Date.now()}`);
    }
  }
  function onParentMessage(event) {
    if (event.source !== window.parent || event.origin !== ORIGIN) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.cmd === "ME") { state.me = msg.data || null; chooseRoster(); }
    else if (msg.cmd === "PARTICIPANT_LIST") {
      const oldOpponent = state.opponentId;
      state.participants = Array.isArray(msg.data) ? msg.data : [];
      chooseRoster();
      if (state.started && oldOpponent && !participants().some(p => p.id === oldOpponent)) {
        if (state.isHost) { sendOpponent({ type:"PVP_END", winnerId:state.me.id, reason:"OPPONENT DISCONNECTED", hp:{...state.hp} }); finish(state.me.id,"OPPONENT DISCONNECTED"); }
        else finish(state.me.id,"HOST DISCONNECTED");
      }
    } else if (msg.cmd === "DISPLAY_MODE") {
      state.displayMode = msg.data === "MINIMIZED" ? "MINIMIZED" : "NORMAL";
      if (typeof window.setGameAudioMuted === "function") window.setGameAudioMuted(state.displayMode === "MINIMIZED");
      if (state.displayMode === "MINIMIZED") document.querySelectorAll("audio").forEach(a => { a.muted = true; });
    } else if (msg.cmd === "READY") { state.sdkReady = true; chooseRoster(); }
    else if (msg.cmd === "MESSAGE") handlePayload(msg.from, msg.data);
  }
  window.addEventListener("message", onParentMessage);

  const message = $("message");
  if (message) {
    message.addEventListener("click", event => {
      const restart = event.target.closest && event.target.closest("#restartButton");
      if (!restart || state.roster.length !== 2) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      if (!state.sdkReady || !state.isHost) {
        status("WAITING FOR HOST");
        return;
      }

      if (!state.started) beginMatch();
    }, true);
  }

  startButton.addEventListener("click", event => {
    if ((state.roster.length === 2 && (!state.sdkReady || !state.isHost)) || (!state.authorizedStart && state.started)) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (!state.sdkReady) status("CONNECTING TO FREE4TALKâ€¦");
      else if (state.roster.length !== 2) status("WAITING FOR SECOND PLAYERâ€¦");
      else if (!state.isHost) status("WAITING FOR HOST");
      return;
    }
  }, true);
  startButton.addEventListener("click", () => {
    if (!state.sdkReady || !state.isHost || state.roster.length !== 2 || state.started) return;
    beginMatch();
  });

  function init() {
    try {
      if (typeof window.Free4Talk !== "function") { status("FREE4TALK SDK NOT FOUND"); return; }
      state.client = window.free4talkClient || window.Free4Talk();
      window.free4talkClient = state.client;
      // index.html sends READY after registering this bridge; the SDK delivers ME/LIST/DISPLAY/READY.
    } catch (e) { status("SDK CONNECTION ERROR"); console.error("FIN SAMURAI PvP:", e); }
  }
  function tick(now) {
    if (state.started && state.opponentId && state.me && now - state.lastSend > 55) {
      state.lastSend = now;
      const p = local();
      sendOpponent({ type:"PVP_POS", x:Math.max(0,Math.min(88,p.x)), y:Math.max(0,Math.min(500,p.y)), facing:p.facing === -1 ? -1 : 1 }, "UDP");
    }
    if (state.isHost && state.started && now - state.lastStateBroadcast > 180) { state.lastStateBroadcast = now; broadcastState(); }
    requestAnimationFrame(tick);
  }
  window.F4TPvP = { requestAttack, get active(){return state.started && !state.result;}, get isMatched(){return state.roster.length === 2;} };
  init();
  requestAnimationFrame(tick);
})();
