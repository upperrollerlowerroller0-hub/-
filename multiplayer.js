(() => {
  "use strict";
  const ORIGIN = "https://www.free4talk.com";
  const $ = id => document.getElementById(id);
  const game = $("game"), world = $("world"), startButton = $("startButton");
  if (!game || !world || !startButton) return;

  const state = {
    isSpectator: false, watchMode: false,
    client: null, me: null, participants: [], roster: [], opponentId: null,
    readyVotes: new Set(), localReady: false, spectatorIds: [],
    hostId: null, isHost: false, sdkReady: false, readySent: false, started: false,
    matchId: null, acceptedMatchId: null, hp: {}, positions: new Map(), lastSend: 0,
    attackAt: new Map(), seenAttacks: new Set(), attackSeq: 0, invulnerableUntil: {}, rematchVotes: new Set(),
    displayMode: "NORMAL", authorizedStart: false, result: false,
    lastStateBroadcast: 0, round: 0, roundActive: false, scores: {}, resolvedRounds: new Set()
  };
  const panel = document.createElement("section");
  panel.id = "f4tPvpPanel";
  panel.innerHTML = `
    <div class="f4t-pvp-heading">FIN SAMURAI <span id="f4tPvpStatus">CONNECTING...</span></div>
    <div class="f4t-pvp-round"><b id="f4tPvpRound">ROUND 1 / 5</b><span id="f4tPvpScore">PLAYER 1 0 - 0 PLAYER 2</span></div>
    <div class="f4t-pvp-versus">
      <div class="f4t-pvp-side"><div class="f4t-pvp-name" id="f4tP1Name">PLAYER 1</div><div class="f4t-pvp-track"><i id="f4tP1Hp"></i></div><small id="f4tP1Value">100 HP</small></div>
      <b>VS</b>
      <div class="f4t-pvp-side"><div class="f4t-pvp-name" id="f4tP2Name">PLAYER 2</div><div class="f4t-pvp-track"><i id="f4tP2Hp"></i></div><small id="f4tP2Value">100 HP</small></div>
    </div>`;
  game.appendChild(panel);

  const lobby = document.createElement("section");
  lobby.id = "f4tLobby";
  lobby.innerHTML = `
    <div class="f4t-lobby-title">FIN SAMURAI - MATCH LOBBY</div>
    <div class="f4t-lobby-slots">
      <div class="f4t-lobby-slot"><b>PLAYER 1 ? HOST</b><span id="f4tLobbyHost">Waiting...</span><small id="f4tLobbyHostReady">NOT READY</small></div>
      <div class="f4t-lobby-slot"><b>PLAYER 2 ? GUEST</b><span id="f4tLobbyGuest">Waiting...</span><small id="f4tLobbyGuestReady">NOT READY</small></div>
    </div>
    <div class="f4t-lobby-watch">WATCHING: <span id="f4tLobbySpectators">0</span> SPECTATORS</div>
    <button type="button" id="f4tLobbyReady">READY UP</button>
    <button type="button" id="f4tLobbyWatch" style="display:none">WATCH MATCH</button>
    <div id="f4tLobbyHint">Waiting for players...</div>`;
  const lobbyRoot = $("message");
  if (lobbyRoot) lobbyRoot.appendChild(lobby);
  const css = document.createElement("style");
  css.textContent = `
    #f4tPvpPanel{position:absolute;z-index:40;top:88px;left:50%;transform:translateX(-50%);width:min(660px,94vw);padding:10px 14px;background:linear-gradient(110deg,#080d19ed,#172235ed,#080d19ed);border:1px solid #cba45d;border-radius:9px;box-shadow:0 5px 25px #0009;color:#fff;font-family:Arial,sans-serif;pointer-events:none}
    .f4t-pvp-heading{display:flex;justify-content:space-between;align-items:center;color:#f5d58f;font-size:11px;font-weight:900;letter-spacing:2px;margin-bottom:8px}.f4t-pvp-heading span{color:#8ceaff;font-size:10px;letter-spacing:1px}
    .f4t-pvp-round{display:flex;justify-content:space-between;align-items:center;margin:-2px 0 7px;color:#f5d58f;font-size:10px;font-weight:900;letter-spacing:1px}.f4t-pvp-round span{color:#fff}
    .f4t-pvp-versus{display:grid;grid-template-columns:1fr 48px 1fr;align-items:center;gap:10px}.f4t-pvp-versus>b{text-align:center;color:#ffcf62;font-size:20px;text-shadow:0 0 12px #ff7b25}.f4t-pvp-side:last-child{text-align:right}.f4t-pvp-name{font-size:11px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px}.f4t-pvp-track{height:11px;background:#1b1018;border:1px solid #b99a61;border-radius:10px;overflow:hidden}.f4t-pvp-track i{display:block;width:100%;height:100%;background:linear-gradient(90deg,#9c142c,#ff405d,#ff9b82);transition:width .16s}.f4t-pvp-side:last-child .f4t-pvp-track i{margin-left:auto;background:linear-gradient(90deg,#1684bc,#43d5ff,#b9f5ff)}.f4t-pvp-side small{font-size:9px;color:#c9d7e8}
    .f4t-pvp-profile{display:inline-block;width:100%;height:16px;border:0;background:transparent;pointer-events:none;vertical-align:middle}
    #f4tPvpPanel~#message{z-index:50}
    @media(max-width:560px){#f4tPvpPanel{top:72px;padding:7px 9px}.f4t-pvp-versus{grid-template-columns:1fr 30px 1fr;gap:6px}.f4t-pvp-name{font-size:9px}}
  `;
  css.textContent += `
    #f4tLobby{
      position:relative;z-index:60;width:min(480px,92vw);
      margin:16px auto 0;padding:20px;
      background:linear-gradient(145deg,#101a2b 0%,#080d18 55%,#17243a 100%);
      border:1px solid #b9954b;border-radius:16px;
      box-shadow:0 12px 40px #000b,0 0 22px #d5a94322,inset 0 1px 0 #ffffff18;
      color:#fff;font-family:Arial,sans-serif;pointer-events:auto;
      overflow:hidden;
    }
    #f4tLobby:before{
      content:"";position:absolute;top:0;left:12%;width:76%;height:2px;
      background:linear-gradient(90deg,transparent,#ffe6a0,#d49b36,transparent);
      box-shadow:0 0 14px #ffd36b;
    }
    .f4t-lobby-title{
      text-align:center;font-size:15px;font-weight:1000;
      letter-spacing:3px;color:#ffe0a0;margin-bottom:18px;
      text-shadow:0 0 14px #e5ae4b55;
    }
    .f4t-lobby-slots{
      display:grid;grid-template-columns:1fr 1fr;gap:12px;
    }
    .f4t-lobby-slot{
      position:relative;display:flex;flex-direction:column;gap:9px;
      min-width:0;padding:15px 11px;
      background:linear-gradient(150deg,#263750,#111c2e 75%);
      border:1px solid #647b99;border-radius:12px;text-align:center;
      box-shadow:inset 0 1px 0 #ffffff12,0 5px 14px #0005;
      transition:transform .2s,border-color .2s,box-shadow .2s;
    }
    .f4t-lobby-slot:first-child{border-top:2px solid #e7bd68}
    .f4t-lobby-slot:last-child{border-top:2px solid #57d9ff}
    .f4t-lobby-slot b{
      font-size:10px;color:#f7d58d;font-weight:900;
      letter-spacing:1.5px;
    }
    .f4t-lobby-slot:last-child b{color:#8ceaff}
    .f4t-lobby-slot span{
      display:block;font-size:13px;font-weight:800;color:#fff;
      overflow-wrap:anywhere;text-shadow:0 2px 5px #000;
    }
    .f4t-lobby-slot small{
      display:inline-block;align-self:center;padding:5px 10px;
      border:1px solid #9d713d;border-radius:20px;
      background:#35291c;color:#ffc66e;font-size:9px;
      font-weight:900;letter-spacing:1.2px;
    }
    .f4t-lobby-watch{
      display:block;text-align:center;font-size:11px;font-weight:900;
      letter-spacing:1.5px;margin:17px 0 14px;padding:10px;
      color:#8deaff;background:#102a3a;border:1px solid #28647c;
      border-radius:9px;text-shadow:0 0 10px #36cfff55;
    }
    #f4tLobbySpectators{color:#fff;font-size:14px}
    #f4tLobbyReady{
      display:block;width:100%;min-height:46px;padding:12px 20px;
      border:1px solid #ffe4a0;border-radius:9px;
      background:linear-gradient(110deg,#9b6822,#f4cf75 48%,#b17b2e);
      color:#17100a;font-size:13px;font-weight:1000;
      letter-spacing:2px;cursor:pointer;
      box-shadow:0 4px 18px #d99c3c44,inset 0 1px 0 #fff8;
      transition:transform .18s,filter .18s,box-shadow .18s;
    }
    #f4tLobbyReady:hover:not(:disabled){
      transform:translateY(-2px);filter:brightness(1.13);
      box-shadow:0 7px 24px #f4c45b77,0 0 16px #ffe19a55;
    }
    #f4tLobbyReady:active:not(:disabled){transform:translateY(1px)}
    #f4tLobbyReady:disabled{
      opacity:.48;filter:grayscale(.65);cursor:not-allowed;
      box-shadow:none;
    }
    #f4tLobbyWatch{
      display:block;width:100%;min-height:46px;margin-top:10px;padding:12px 20px;
      border:1px solid #8ceaff;border-radius:9px;
      background:linear-gradient(110deg,#123b58,#1689b8 48%,#15506d);
      color:#fff;font-size:13px;font-weight:1000;cursor:pointer;
    }
    #f4tLobbyWatch:disabled{opacity:.45;cursor:not-allowed}
    #f4tLobbyHint{
      text-align:center;font-size:11px;line-height:1.6;
      color:#c5d5e8;margin-top:13px;padding:9px 8px;
      background:#ffffff08;border:1px solid #ffffff12;
      border-radius:8px;
    }
    #f4tLobby.f4t-lobby-hidden{display:none}
    @media(max-width:560px){
      #f4tLobby{width:min(480px,94vw);padding:15px;margin-top:12px}
      .f4t-lobby-title{font-size:12px;letter-spacing:2px}
      .f4t-lobby-slots{gap:8px}
      .f4t-lobby-slot{padding:12px 6px;gap:8px}
      .f4t-lobby-slot span{font-size:11px}
      #f4tLobbyReady{min-height:44px}
    }
  `;
  document.head.appendChild(css);
  const statusEl = $("f4tPvpStatus");
  const p1Name = $("f4tP1Name"), p2Name = $("f4tP2Name");
  const hpEls = { p1: $("f4tP1Hp"), p2: $("f4tP2Hp") };
  const hpText = { p1: $("f4tP1Value"), p2: $("f4tP2Value") };
  const roundEl = $("f4tPvpRound"), scoreEl = $("f4tPvpScore");

  function status(text) { statusEl.textContent = text; }
  const lobbyHost = $("f4tLobbyHost");
  const lobbyGuest = $("f4tLobbyGuest");
  const lobbyHostReady = $("f4tLobbyHostReady");
  const lobbyGuestReady = $("f4tLobbyGuestReady");
  const lobbySpectators = $("f4tLobbySpectators");
  const lobbyReadyButton = $("f4tLobbyReady");
  const lobbyWatchButton = $("f4tLobbyWatch");
  const lobbyHint = $("f4tLobbyHint");

  function sendAll(data, protocol = "TCP") {
    const selfId = myId();
    const ids = participants().map(p => p.id).filter(id => id && id !== selfId);
    if (ids.length) send(ids, data, protocol);
  }

  function updateLobby() {
    const all = participants();
    const hostId = state.roster[0] || state.hostId;
    const guestId = state.roster[1];
    const selfId = myId();
    const spectators = all.filter(p => !state.roster.includes(p.id));
    state.spectatorIds = spectators.map(p => p.id);
    const setLobbyName = (el, id) => {
      if (!el) return;
      if (!id) {
        el.textContent = "Waiting...";
        return;
      }
      if (state.client && typeof state.client.createClientIframe === "function") {
        try {
          const frame = state.client.createClientIframe("name", id, {
            fontSize: "12px",
            fontWeight: "bold",
            color: "#f5d58f",
            width: "150px",
            height: "18px"
          });
          frame.className = "f4t-pvp-profile";
          frame.style.cssText = "display:inline-block;width:150px;height:18px;border:0;background:transparent;pointer-events:none;vertical-align:middle";
          el.replaceChildren(frame);
        } catch (error) {
          el.textContent = "Connecting...";
          console.error("Free4Talk lobby name iframe:", error);
        }
      } else {
        el.textContent = "Connecting...";
      }
    };
    setLobbyName(lobbyHost, hostId);
    setLobbyName(lobbyGuest, guestId);
    if (lobbySpectators) lobbySpectators.textContent = String(spectators.length);

    if (lobbyHostReady) lobbyHostReady.textContent = hostId && state.readyVotes.has(hostId) ? "READY" : "NOT READY";
    if (lobbyGuestReady) lobbyGuestReady.textContent = guestId && state.readyVotes.has(guestId) ? "READY" : "NOT READY";

    const bothReady = state.roster.length === 2 && state.roster.every(id => state.readyVotes.has(id));
    if (lobbyReadyButton) {
      lobbyReadyButton.disabled = !state.sdkReady || state.roster.length !== 2 || state.started || !state.roster.includes(myId());
      lobbyReadyButton.textContent = state.localReady ? "CANCEL READY" : "READY UP";
    }
    if (lobbyReadyButton) lobbyReadyButton.style.display = state.isSpectator ? "none" : "block";
    if (lobbyWatchButton) {
      lobbyWatchButton.style.display = state.isSpectator ? "block" : "none";
      lobbyWatchButton.disabled = !state.started || !state.roundActive;
    }
    lobby.classList.toggle("f4t-lobby-hidden", state.started && (!state.isSpectator || state.watchMode));
    if (lobbyHint) {
      lobbyHint.textContent = state.roster.length !== 2
        ? "Waiting for the second player..."
        : bothReady ? "Both players ready. Host can start the battle."
        : "Both players must press READY UP before the host starts.";
    }
    if (startButton) {
      startButton.disabled = !state.sdkReady || !state.isHost || !bothReady || state.started;
      startButton.textContent = state.isHost ? "START 1v1 MATCH" : "WAITING FOR HOST";
    }
  }

  function publishLobbyState() {
    if (!state.isHost) return;
    sendAll({ type: "PVP_LOBBY_STATE", roster: state.roster.slice(), ready: [...state.readyVotes] });
    updateLobby();
  }

  function toggleReady() {
    if (!state.sdkReady || state.roster.length !== 2 || state.started) return;
    const selfId = myId();
    if (!selfId || !state.roster.includes(selfId)) return;

    state.localReady = !state.localReady;
    if (state.isHost) {
      if (state.localReady) state.readyVotes.add(selfId);
      else state.readyVotes.delete(selfId);
      publishLobbyState();
    } else if (state.hostId) {
      send(state.hostId, { type: "PVP_READY", ready: state.localReady });
    }
    updateLobby();
  }

  if (lobbyReadyButton) lobbyReadyButton.addEventListener("click", toggleReady);
  if (lobbyWatchButton) lobbyWatchButton.addEventListener("click", () => {
    if (!state.isSpectator || !state.started || !state.roundActive) return;
    state.watchMode = true;
    updateLobby();
    status("WATCHING LIVE MATCH");
  });
  function updateRoundDisplay() {
    const ids = state.roster;
    roundEl.textContent = `ROUND ${state.round || 1} / 5`;
    scoreEl.textContent = `PLAYER 1 ${state.scores[ids[0]] || 0} - ${state.scores[ids[1]] || 0} PLAYER 2`;
  }
  function myId() { return state.me && typeof state.me.id === "string" ? state.me.id : null; }
  function participants() {
    const map = new Map();
    const selfId = myId();
    if (selfId) map.set(selfId, { id: selfId, role: state.me.role || "GUEST" });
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
  function local() { return typeof window.getSamuraiLocalState === "function" ? window.getSamuraiLocalState() : { x: 12, y: 0, facing: 1, moving: false, sprinting: false, guarding: false }; }
  function validNumber(n, min, max) { return typeof n === "number" && Number.isFinite(n) && n >= min && n <= max; }
  function validMovement(data) {
    return ["moving", "sprinting", "guarding"].every(key => data[key] === undefined || typeof data[key] === "boolean");
  }
  function remoteMovement(data) {
    return { moving: data.moving === true, sprinting: data.sprinting === true, guarding: data.guarding === true };
  }
  function recordAttack(attackId) {
    state.seenAttacks.add(attackId);
    if (state.seenAttacks.size > 512) {
      const oldest = state.seenAttacks.values().next().value;
      state.seenAttacks.delete(oldest);
    }
  }
  function setHp(id, hp) {
    state.hp[id] = Math.max(0, Math.min(100, Math.round(hp)));
    const ids = state.roster;
    const idx = ids.indexOf(id);
    const side = idx === 0 ? "p1" : "p2";
    if (idx >= 0) {
      hpEls[side].style.width = state.hp[id] + "%";
      hpText[side].textContent = state.hp[id] + " HP";
    }
    const selfId = myId();
    if (selfId && id === selfId && typeof window.applySamuraiPvpHealth === "function") window.applySamuraiPvpHealth(state.hp[id]);
  }
  function updateNames() {
    const ids = state.roster;
    const selfId = myId();
    p1Name.textContent = ids[0] && ids[0] === selfId ? "YOU" : "PLAYER 1";
    p2Name.textContent = ids[1] && ids[1] === selfId ? "YOU" : "PLAYER 2";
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
    const selfId = myId();

    if ((state.started || state.result) && state.roster.length === 2) {
      state.spectatorIds = all.filter(p => !state.roster.includes(p.id)).map(p => p.id);
      updateLobby();
      status("LIVE MATCH - SPECTATORS CAN WATCH");
      return;
    }

    const owner = all.find(p => p.role === "OWNER");
    const guest = all.filter(p => p.id !== (owner && owner.id)).sort((a,b) => a.id.localeCompare(b.id))[0];
    const nextRoster = owner && guest ? [owner.id, guest.id] : [];
    const changed = nextRoster.join("|") !== state.roster.join("|");

    if (changed) {
      state.readyVotes.clear();
      state.localReady = false;
    }

    state.roster = nextRoster;
    state.hostId = owner ? owner.id : null;
    state.isHost = !!(selfId && state.hostId === selfId);
    state.opponentId = state.roster.find(id => id !== selfId) || null;

    updateNames();
    updateLobby();

    if (state.roster.length !== 2) status("WAITING FOR SECOND PLAYER...");
    else if (!state.isHost) status("PLAYER FOUND - READY UP");
    else status("LOBBY READY - WAITING FOR BOTH PLAYERS");

    if (state.started && state.opponentId && state.hp[state.opponentId] === undefined) setHp(state.opponentId, 100);
  }
  function matchState() {
    const selfId = myId();
    const positions = {};
    if (selfId) positions[selfId] = local();
    if (state.opponentId) positions[state.opponentId] = state.positions.get(state.opponentId) || { x: 80, y: 0, facing: -1 };
    return { type: "PVP_STATE", hp: { ...state.hp }, positions, started: state.started, result: state.result, round: state.round, scores: { ...state.scores } };
  }
  function startRound(round) {
    state.round = round;
    state.roundActive = true;
    state.started = true;
    state.result = false;
    state.authorizedStart = true;
    state.watchMode = false;
    updateLobby();
    state.hp = { [state.roster[0]]: 100, [state.roster[1]]: 100 };
    state.positions.clear();
    state.attackAt.clear(); state.seenAttacks.clear(); state.invulnerableUntil = {};
    updateRoundDisplay();
    window.setSamuraiPvpMode && window.setSamuraiPvpMode(true);
    if (window.FinTekkenCombat && window.FinTekkenCombat.setPvpColors) window.FinTekkenCombat.setPvpColors(state.isHost);
    setHp(state.roster[0], 100); setHp(state.roster[1], 100);
    if (typeof window.restartSamuraiGame === "function") {
      window.restartSamuraiGame();
    } else {
      console.error("PvP game restart function is unavailable.");
    }
    if (state.isSpectator) {
      if (window.setSamuraiSpectatorMode) window.setSamuraiSpectatorMode(true);
      if (window.setSamuraiSpectatorState) window.setSamuraiSpectatorState(12, 0, 1);
      if (window.setSamuraiRemoteState) window.setSamuraiRemoteState(75, 0, -1);
    } else {
      if (typeof window.setSamuraiPvpSpawn === "function") {
        window.setSamuraiPvpSpawn(state.isHost ? 12 : 75, state.isHost ? 1 : -1);
      }
      if (window.setSamuraiRemoteState) window.setSamuraiRemoteState(state.isHost ? 75 : 12, 0, state.isHost ? -1 : 1);
    }
    status(`ROUND ${round} START - 3`);
    [2, 1].forEach((n, i) => setTimeout(() => { if (state.started && state.roundActive && state.round === round) status(`ROUND ${round} START - ${n}`); }, (i + 1) * 700));
    setTimeout(() => { if (state.started && state.roundActive && state.round === round) status(`ROUND ${round} - FIGHT!`); }, 2100);
  }
  function beginMatch(matchId) {
    if (state.roster.length !== 2 || !state.roster.every(id => state.readyVotes.has(id))) return;
    state.matchId = matchId || `${state.hostId}-${Date.now()}`;
    state.result = false; state.rematchVotes.clear(); state.round = 0;
    state.scores = { [state.roster[0]]: 0, [state.roster[1]]: 0 };
    state.resolvedRounds.clear();
    startRound(1);
    if (state.isHost) sendAll({ type: "PVP_START", matchId: state.matchId, roster: state.roster, round: state.round, scores: { ...state.scores }, hp: { ...state.hp } });
  }
  function awardRound(winnerId, reason = "KNOCKOUT") {
    if (!state.isHost || !state.roundActive || !state.roster.includes(winnerId)) return;
    const roundKey = `${state.matchId}:${state.round}`;
    if (state.resolvedRounds.has(roundKey)) return;
    state.resolvedRounds.add(roundKey);
    state.roundActive = false;
    state.scores[winnerId]++;
    updateRoundDisplay();
    const matchOver = state.scores[winnerId] >= 3 || state.round >= 5;
    sendAll({ type: "PVP_ROUND_RESULT", round: state.round, winnerId, scores: { ...state.scores }, hp: { ...state.hp }, reason, matchOver });
    if (matchOver) {
      finish(winnerId, "MATCH CHAMPION");
      return;
    }
    status(`${winnerId === state.roster[0] ? "PLAYER 1" : "PLAYER 2"} WINS ROUND ${state.round}`);
    const nextRound = state.round + 1;
    const currentMatch = state.matchId;
    setTimeout(() => {
      if (state.isHost && state.started && !state.result && state.matchId === currentMatch && state.round === nextRound - 1) {
        startRound(nextRound);
        sendAll({ type: "PVP_ROUND_START", round: nextRound, scores: { ...state.scores }, hp: { ...state.hp } });
      }
    }, 2500);
  }
  function finish(winnerId, reason = "KNOCKOUT") {
    if (state.result) return;
    state.result = true; state.started = false; state.roundActive = false; state.authorizedStart = false;
    state.watchMode = false;
    updateLobby();
    const selfId = myId();
    const won = Boolean(selfId && winnerId === selfId);
    const winnerName = won ? "YOU WIN!" : "YOU LOSE";
    const detail = `${won ? "VICTORY" : "DEFEAT"} - ${reason}`;
    if (state.isSpectator) {
      status("MATCH FINISHED - SPECTATING");
      return;
    }
    status(winnerName);
    if (window.showSamuraiPvpResult) window.showSamuraiPvpResult(winnerName, detail, requestRematch);
  }
  function broadcastState() { if (state.isHost && state.opponentId) sendAll({ ...matchState() }); }
  function hostApplyAttack(attackerId, action, attackId) {
    if (!state.isHost || !state.started || !state.roundActive || state.result || !state.roster.includes(attackerId) || !["J","K","Q"].includes(action) || typeof attackId !== "string" || attackId.length > 100) return;
    if (state.seenAttacks.has(attackId)) return;
    const defenderId = state.roster.find(id => id !== attackerId);
    const selfId = myId();
    const attacker = attackerId === selfId ? local() : state.positions.get(attackerId);
    const defender = defenderId === selfId ? local() : state.positions.get(defenderId);
    if (!attacker || !defender || !validNumber(attacker.x,0,88) || !validNumber(defender.x,0,88)) return;
    const now = Date.now();
    const cooldown = action === "J" ? 280 : action === "K" ? 750 : 1050;
    if (now - (state.attackAt.get(attackerId) || 0) < cooldown) return;
    const range = action === "J" ? 18 : action === "K" ? 24 : 35;
    const dx = defender.x - attacker.x;
    const directionOK = (attacker.facing === 1 && dx > 0) || (attacker.facing === -1 && dx < 0);
    if (!directionOK || Math.abs(dx) > range || Math.abs((attacker.y || 0) - (defender.y || 0)) > (action === "Q" ? 95 : 70)) return;
    if (now < (state.invulnerableUntil[defenderId] || 0)) return;
    if (defenderId === selfId && window.FinTekkenCombat && window.FinTekkenCombat.tryBlockIncomingAttack(null)) {
      state.invulnerableUntil[defenderId] = now + 420;
      sendAll({ type: "PVP_CLASH", attackerId, defenderId }, "TCP");
      return;
    }
    recordAttack(attackId);
    state.attackAt.set(attackerId, now);
    const damage = action === "J" ? 12 : action === "K" ? 24 : 18;
    state.hp[defenderId] = Math.max(0, state.hp[defenderId] - damage);
    state.invulnerableUntil[defenderId] = now + 360;
    if (defenderId === selfId) {
      if (window.applySamuraiPvpKnockback) window.applySamuraiPvpKnockback(Math.sign(dx) * 3.5);
      if (window.FinTekkenCombat && window.FinTekkenCombat.playHitReaction) {
        window.FinTekkenCombat.playHitReaction();
      }
      if (window.__finSfx && window.__finSfx.playImpact) window.__finSfx.playImpact();
    }
    if (defenderId !== selfId) {
      const pos = state.positions.get(defenderId);
      if (pos) pos.x = Math.max(0, Math.min(88, pos.x + Math.sign(dx) * 3.5));
    }
    setHp(defenderId, state.hp[defenderId]);
    sendAll({ type: "PVP_HIT", attackerId, defenderId, damage, round: state.round, hp: { ...state.hp }, knockback: Math.sign(dx) * 3.5 });
    if (state.hp[defenderId] <= 0) {
      awardRound(attackerId);
    } else broadcastState();
  }
  function requestAttack(action) {
    const selfId = myId();
    if (state.isSpectator || !state.started || !state.roundActive || state.result || !state.opponentId || !selfId) return;
    const attackId = `${selfId}-${Date.now()}-${++state.attackSeq}`;
    if (state.isHost) {
      sendAll({ type:"PVP_ANIM", action }, "TCP");
      hostApplyAttack(selfId, action, attackId);
    } else {
      sendOpponent({ type: "PVP_ATTACK", action, attackId }, "TCP");
    }
  }
  function requestRematch() {
    const selfId = myId();
    if (!state.result || !state.opponentId || !selfId) return;
    state.rematchVotes.add(selfId);
    status("REMATCH REQUEST SENT - WAITING FOR OPPONENT");
    sendOpponent({ type: "PVP_REMATCH", matchId: state.matchId });
    if (state.isHost && state.rematchVotes.has(state.opponentId)) {
      beginMatch(`${state.hostId}-${Date.now()}`);
    }
  }
  function handlePayload(from, data) {
    const selfId = myId();
    if (!data || typeof data !== "object" || data.v !== 1 || data.game !== "FIN_SAMURAI_PVP") return;
    if (data.type === "PVP_READY" && state.isHost && state.roster.includes(from) && from !== selfId && typeof data.ready === "boolean") {
      if (data.ready) state.readyVotes.add(from);
      else state.readyVotes.delete(from);
      publishLobbyState();
      return;
    }
    if (data.type === "PVP_LOBBY_STATE" && !state.isHost && from === state.hostId && Array.isArray(data.ready) && Array.isArray(data.roster) && data.roster.length === 2 && data.roster[0] === state.hostId && data.roster[0] !== data.roster[1] && data.roster.every(id => typeof id === "string")) {
      if (state.isSpectator || (data.roster[0] === state.roster[0] && data.roster[1] === state.roster[1])) {
        if (state.isSpectator) state.roster = data.roster.slice();
        state.readyVotes = new Set(data.ready.filter(id => state.roster.includes(id)));
        state.localReady = state.readyVotes.has(selfId);
        updateLobby();
      }
      return;
    }
    if (from !== state.opponentId && !(data.type === "PVP_START" && Array.isArray(data.roster) && data.roster[0] === from)) return;
    if (data.type !== "PVP_START" && data.matchId !== state.matchId) return;
    if (data.type === "PVP_POS") {
      if (!validNumber(data.x,0,88) || !validNumber(data.y,0,500) || ![-1,1].includes(data.facing) || !validMovement(data)) return;
      const prev = state.positions.get(from);
      if (prev && Math.abs(data.x - prev.x) > 36) return;
      const pos = { x: data.x, y: data.y, facing: data.facing, ...remoteMovement(data), receivedAt: Date.now() };
      state.positions.set(from, pos);
      if (window.setSamuraiRemoteState) window.setSamuraiRemoteState(pos.x, pos.y, pos.facing, pos);
      return;
    }
    if (data.type === "PVP_START" && !state.isHost && selfId && typeof data.matchId === "string" && state.acceptedMatchId !== data.matchId && Array.isArray(data.roster) && data.roster.length === 2 && data.roster[0] !== data.roster[1] && (data.roster.includes(selfId) || from === data.roster[0]) && data.roster.includes(from) && Number.isInteger(data.round) && data.round >= 1 && data.round <= 5 && data.scores && data.roster.every(id => Number.isInteger(data.scores[id]) && data.scores[id] >= 0 && data.scores[id] <= 3)) {
      state.acceptedMatchId = data.matchId;
      state.matchId = data.matchId;
      state.roster = data.roster.slice();
      state.hostId = from;
      state.isHost = false;
      state.opponentId = from;
      state.isSpectator = !state.roster.includes(selfId);
      state.result = false;
      state.rematchVotes.clear();
      state.resolvedRounds.clear();
      state.scores = {
        [state.roster[0]]: data.scores[state.roster[0]],
        [state.roster[1]]: data.scores[state.roster[1]]
      };
      updateNames();
      if (data.result === true) {
        state.started = false;
        state.roundActive = false;
        state.result = true;
        state.authorizedStart = false;
        if (state.isSpectator && window.setSamuraiSpectatorMode) {
          window.setSamuraiSpectatorMode(true);
        }
      } else {
        startRound(data.round);
      }
      if (data.hp && typeof data.hp === "object") {
        for (const id of state.roster) {
          if (validNumber(data.hp[id], 0, 100)) setHp(id, data.hp[id]);
        }
      }
      state.started = data.started !== false;
      state.roundActive = data.roundActive !== false;
      state.result = data.result === true;
      if (state.isSpectator && state.result) {
        status("MATCH FINISHED - SPECTATING");
      } else if (state.isSpectator && !state.roundActive) {
        status(`ROUND ${state.round} COMPLETE - WAITING`);
      }
      if (state.isSpectator && data.positions && typeof data.positions === "object") {
        const hostId = state.roster[0];
        const guestId = state.roster[1];
        const hostPos = data.positions[hostId];
        const guestPos = data.positions[guestId];

        if (hostPos && validNumber(hostPos.x, 0, 88) &&
            validNumber(hostPos.y, 0, 500) &&
            [-1, 1].includes(hostPos.facing) &&
            validMovement(hostPos) &&
            window.setSamuraiSpectatorState) {
          const pos = { ...hostPos, ...remoteMovement(hostPos) };
          state.positions.set(hostId, pos);
          window.setSamuraiSpectatorState(pos.x, pos.y, pos.facing, pos);
        }

        if (guestPos && validNumber(guestPos.x, 0, 88) &&
            validNumber(guestPos.y, 0, 500) &&
            [-1, 1].includes(guestPos.facing) &&
            validMovement(guestPos) &&
            window.setSamuraiRemoteState) {
          const pos = { ...guestPos, ...remoteMovement(guestPos) };
          state.positions.set(guestId, pos);
          window.setSamuraiRemoteState(pos.x, pos.y, pos.facing, pos);
        }
      }
      updateRoundDisplay();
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
    if (data.type === "PVP_CLASH") {
      if (window.FinTekkenCombat && typeof window.FinTekkenCombat.playSwordClash === "function") {
        window.FinTekkenCombat.playSwordClash(1.25);
      }
      return;
    }
    if (data.type === "PVP_HIT" && !state.isHost && data.round === state.round && state.roundActive && data.hp && typeof data.hp === "object") {
      for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id, data.hp[id]);
      if (data.defenderId === selfId) {
        if (window.applySamuraiPvpKnockback) window.applySamuraiPvpKnockback(data.knockback || 0);
        if (window.FinTekkenCombat && window.FinTekkenCombat.playHitReaction) {
          window.FinTekkenCombat.playHitReaction();
        }
        if (window.__finSfx && window.__finSfx.playImpact) window.__finSfx.playImpact();
      }
      return;
    }
    if (data.type === "PVP_STATE" && !state.isHost && data.round === state.round && state.roundActive && data.hp && typeof data.hp === "object") {
      if (data.scores && state.roster.every(id => Number.isInteger(data.scores[id]) && data.scores[id] >= 0 && data.scores[id] <= 3)) {
        state.scores = { [state.roster[0]]: data.scores[state.roster[0]], [state.roster[1]]: data.scores[state.roster[1]] };
        updateRoundDisplay();
      }
      for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id, data.hp[id]);
      if (state.isSpectator && data.positions) {
        const hostId = state.roster[0];
        const guestId = state.roster[1];
        const hostPos = data.positions[hostId];
        const guestPos = data.positions[guestId];

        if (hostPos && validNumber(hostPos.x,0,88) && validNumber(hostPos.y,0,500) && [-1,1].includes(hostPos.facing) && validMovement(hostPos) && window.setSamuraiSpectatorState) {
          const pos = { ...hostPos, ...remoteMovement(hostPos) };
          state.positions.set(hostId, pos);
          window.setSamuraiSpectatorState(pos.x, pos.y, pos.facing, pos);
        }

        if (guestPos && validNumber(guestPos.x,0,88) && validNumber(guestPos.y,0,500) && [-1,1].includes(guestPos.facing) && validMovement(guestPos) && window.setSamuraiRemoteState) {
          const pos = { ...guestPos, ...remoteMovement(guestPos) };
          state.positions.set(guestId, pos);
          window.setSamuraiRemoteState(pos.x, pos.y, pos.facing, pos);
        }
      } else {
        const opponentPos = data.positions && data.positions[state.opponentId];
        if (opponentPos && validNumber(opponentPos.x,0,88) && validNumber(opponentPos.y,0,500) && [-1,1].includes(opponentPos.facing) && validMovement(opponentPos) && window.setSamuraiRemoteState) {
          const pos = { ...opponentPos, ...remoteMovement(opponentPos) };
          state.positions.set(state.opponentId, pos);
          window.setSamuraiRemoteState(pos.x, pos.y, pos.facing, pos);
        }
      }
      return;
    }
    if (data.type === "PVP_ROUND_RESULT" && !state.isHost && state.started && state.roundActive && data.round === state.round && !state.resolvedRounds.has(`${state.matchId}:${data.round}`) && state.roster.includes(data.winnerId) && data.scores && state.roster.every(id => Number.isInteger(data.scores[id]) && data.scores[id] >= 0 && data.scores[id] <= 3)) {
      state.resolvedRounds.add(`${state.matchId}:${data.round}`);
      state.roundActive = false;
      state.scores = { [state.roster[0]]: data.scores[state.roster[0]], [state.roster[1]]: data.scores[state.roster[1]] };
      if (data.hp && typeof data.hp === "object") for (const id of state.roster) if (validNumber(data.hp[id], 0, 100)) setHp(id, data.hp[id]);
      updateRoundDisplay();
      if (data.matchOver) finish(data.winnerId, "MATCH CHAMPION");
      else status(`${data.winnerId === state.roster[0] ? "PLAYER 1" : "PLAYER 2"} WINS ROUND ${state.round}`);
      return;
    }
    if (data.type === "PVP_ROUND_START" && !state.isHost && state.started && !state.result && !state.roundActive && data.round === state.round + 1 && data.round <= 5 && data.scores && state.roster.every(id => Number.isInteger(data.scores[id]) && data.scores[id] >= 0 && data.scores[id] <= 3)) {
      state.scores = { [state.roster[0]]: data.scores[state.roster[0]], [state.roster[1]]: data.scores[state.roster[1]] };
      startRound(data.round);
      return;
    }
    if (data.type === "PVP_END") {
      if (data.hp) for (const id of state.roster) if (validNumber(data.hp[id],0,100)) setHp(id, data.hp[id]);
      finish(data.winnerId, data.reason || "KNOCKOUT");
      return;
    }
    if (data.type === "PVP_REMATCH" && state.isHost && state.result) {
      state.rematchVotes.add(from);
      const votes = state.rematchVotes;
      if (selfId && votes.has(selfId)) beginMatch(`${state.hostId}-${Date.now()}`);
    }
  }
  function onParentMessage(event) {
    if (event.source !== window.parent || event.origin !== ORIGIN) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    const selfId = myId();
    if (msg.cmd === "ME") { state.me = msg.data || null; chooseRoster(); }
    else if (msg.cmd === "PARTICIPANT_LIST") {
      const oldOpponent = state.opponentId;
      state.participants = Array.isArray(msg.data) ? msg.data : [];
      chooseRoster();
      if (state.isHost && (state.started || state.result) && state.matchId && state.roster.length === 2) {
        sendAll({
          type: "PVP_START",
          matchId: state.matchId,
          roster: state.roster.slice(),
          round: state.round,
          scores: { ...state.scores },
          hp: { ...state.hp },
          positions: matchState().positions,
          started: state.started,
          roundActive: state.roundActive,
          result: state.result
        });
      }
      if (state.started && oldOpponent && !participants().some(p => p.id === oldOpponent)) {
        if (state.isHost) { sendAll({ type:"PVP_END", winnerId:selfId, reason:"OPPONENT DISCONNECTED", hp:{...state.hp} }); finish(selfId,"OPPONENT DISCONNECTED"); }
        else finish(selfId,"HOST DISCONNECTED");
      }
    } else if (msg.cmd === "DISPLAY_MODE") {
      state.displayMode = msg.data === "MINIMIZED" ? "MINIMIZED" : "NORMAL";
      if (typeof window.setGameAudioMuted === "function") window.setGameAudioMuted(state.displayMode === "MINIMIZED");
      if (state.displayMode === "MINIMIZED") document.querySelectorAll("audio").forEach(a => { a.muted = true; });
    } else if (msg.cmd === "READY") { state.sdkReady = true; chooseRoster(); }
    else if (msg.cmd === "MESSAGE") handlePayload(msg.from, msg.data);
  }
  const handleSdkEvent = (cmd, event) => {
    const detail = event.detail || {};
    onParentMessage({
      source: window.parent,
      origin: ORIGIN,
      data: { cmd, from: detail.from, data: detail.data }
    });
  };
  window.addEventListener("free4talk:me", event => handleSdkEvent("ME", event));
  window.addEventListener("free4talk:participant-list", event => handleSdkEvent("PARTICIPANT_LIST", event));
  window.addEventListener("free4talk:display-mode", event => handleSdkEvent("DISPLAY_MODE", event));
  window.addEventListener("free4talk:ready", event => handleSdkEvent("READY", event));
  window.addEventListener("free4talk:message", event => handleSdkEvent("MESSAGE", event));

  const message = $("message");
  if (message) {
    message.addEventListener("click", event => {
      const restart = event.target.closest && event.target.closest("#restartButton");
      if (!restart || state.roster.length !== 2) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!state.sdkReady || !state.isHost || !state.roster.every(id => state.readyVotes.has(id))) {
        status("BOTH PLAYERS MUST READY UP");
        return;
      }
      if (!state.started) beginMatch();
    }, true);
  }

  startButton.addEventListener("click", event => {
    if ((state.roster.length === 2 && (!state.sdkReady || !state.isHost || !state.roster.every(id => state.readyVotes.has(id)))) || (!state.authorizedStart && state.started)) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (!state.sdkReady) status("CONNECTING TO FREE4TALK...");
      else if (state.roster.length !== 2) status("WAITING FOR SECOND PLAYER...");
      else if (!state.isHost) status("WAITING FOR HOST");
      else status("BOTH PLAYERS MUST READY UP");
      return;
    }
    if (!state.sdkReady || !state.isHost || state.roster.length !== 2 || !state.roster.every(id => state.readyVotes.has(id)) || state.started) return;
    beginMatch();
  }, true);

  function init() {
    try {
      if (typeof window.Free4Talk !== "function") { status("FREE4TALK SDK NOT FOUND"); return; }
      state.client = window.free4talkClient || window.Free4Talk();
      window.free4talkClient = state.client;
      if (!state.readySent) {
        state.readySent = true;
        state.client.sendReady();
      }
    } catch (e) { status("SDK CONNECTION ERROR"); console.error("FIN SAMURAI PvP:", e); }
  }
  function tick(now) {
    const selfId = myId();
    if (state.started && state.roundActive && state.opponentId && selfId && now - state.lastSend > 55) {
      state.lastSend = now;
      const p = local();
      sendOpponent({ type:"PVP_POS", x:Math.max(0,Math.min(88,p.x)), y:Math.max(0,Math.min(500,p.y)), facing:p.facing === -1 ? -1 : 1, moving:p.moving === true, sprinting:p.sprinting === true, guarding:p.guarding === true }, "UDP");
    }
    if (state.isHost && state.started && state.roundActive && now - state.lastStateBroadcast > 180) { state.lastStateBroadcast = now; broadcastState(); }
    requestAnimationFrame(tick);
  }
  window.F4TPvP = { requestAttack, get active(){return state.started && state.roundActive && !state.result;}, get isMatched(){return state.roster.length === 2;} };
  init();
  requestAnimationFrame(tick);
})();

