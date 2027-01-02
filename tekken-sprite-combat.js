(() => {
  "use strict";

  const root = "./samurai-animations-clean/";
  const blueRoot = "./samurai-guest-blue-preview/";
  let localIsBlue = false;
  let remoteIsBlue = true;
  const player = document.getElementById("player");
  if (!player) return;

  const frames = {
    idle: 6,
    walk: 7,
    run: 8,
    J: 5,
    K: 6,
    dash: 4,
    guard: 4,
    hurt: 4
  };

  const state = {
    mode: "idle",
    index: 0,
    lastTime: 0,
    attacking: false,
    guarding: false,
    moving: false,
    sprinting: false,
    token: 0
  };

  const remoteState = {
    mode: "idle",
    index: 0,
    lastTime: 0,
    attacking: false,
    guarding: false,
    moving: false,
    sprinting: false,
    facing: -1
  };

  const paths = {};
  const bluePaths = {};

  Object.keys(frames).forEach(name => {
    paths[name] = [];
    bluePaths[name] = [];
    for (let i = 1; i <= frames[name]; i++) {
      const prefix = name;
      const src = root + prefix + "-" + String(i).padStart(2, "0") + ".png";
      paths[name].push(src);
      bluePaths[name].push(blueRoot + prefix + "-" + String(i).padStart(2, "0") + ".png");
      const preload = new Image();
      preload.src = src;
      const bluePreload = new Image();
      bluePreload.src = bluePaths[name][i - 1];
    }
  });

  function chooseMovement() {
    if (state.guarding) return "guard";
    if (state.sprinting) return "run";
    if (state.moving) return "walk";
    return "idle";
  }

  function setMode(mode, reset = false) {
    if (!paths[mode]) return;
    if (state.mode !== mode || reset) {
      state.mode = mode;
      state.index = 0;
      state.lastTime = 0;
      player.src = (localIsBlue ? bluePaths : paths)[mode][0];
    }
  }

  function render(now) {
    const mode = state.mode;
    const list = (localIsBlue ? bluePaths : paths)[mode];
    if (!list || !list.length) return;

    const interval =
      mode === "idle" ? 180 :
      mode === "walk" ? 105 :
      mode === "run" ? 75 :
      mode === "J" ? 85 :
      mode === "K" ? 115 :
      mode === "guard" ? 220 : 90;

    if (!state.lastTime) state.lastTime = now;

    if (now - state.lastTime >= interval) {
      state.lastTime = now;
      state.index++;

      if (state.index >= list.length) {
        if (state.attacking) {
          state.attacking = false;
          setMode(chooseMovement(), true);
        } else {
          state.index = 0;
        }
      }

      player.src = list[state.index];
    }

    requestAnimationFrame(render);
  }

  function playSequence(action) {
    if (action === "Q") action = "K";
    if (!["J", "K", "hurt"].includes(action)) return;

    state.attacking = true;
    setMode(action, true);
  }

  function playHitReaction() {
    state.guarding = false;
    state.attacking = true;
    setMode("hurt", true);
  }

  function playSwordClash(intensity = 1) {
    const remotePlayer = document.getElementById("remoteSamurai");
    const a = player.getBoundingClientRect();
    const b = remotePlayer ? remotePlayer.getBoundingClientRect() : a;
    const x = (a.left + a.width / 2 + b.left + b.width / 2) / 2;
    const y = (a.top + a.height * 0.42 + b.top + b.height * 0.42) / 2;
    const scale = Math.max(0.5, Math.min(2, Number(intensity) || 1));

    const burst = document.createElement("div");
    burst.style.cssText = [
      "position:fixed",
      `left:${x}px`,
      `top:${y}px`,
      "width:18px",
      "height:18px",
      "border-radius:50%",
      "pointer-events:none",
      "z-index:99999",
      "background:radial-gradient(circle,#fff 0%,#ffe98a 20%,#ff9d24 45%,transparent 75%)",
      "box-shadow:0 0 14px 5px #ffbd45"
    ].join(";");

    document.body.appendChild(burst);
    burst.animate([
      { transform: "translate(-50%,-50%) scale(0.3)", opacity: 1 },
      { transform: `translate(-50%,-50%) scale(${3 * scale})`, opacity: 0 }
    ], { duration: 260, easing: "ease-out" }).onfinish = () => burst.remove();

    for (let i = 0; i < 8; i++) {
      const spark = document.createElement("div");
      const angle = i * Math.PI / 4;
      const distance = 35 * scale;
      spark.style.cssText = [
        "position:fixed",
        `left:${x}px`,
        `top:${y}px`,
        "width:4px",
        "height:15px",
        "border-radius:4px",
        "background:#fff4b0",
        "box-shadow:0 0 8px #ff9d24",
        "pointer-events:none",
        "z-index:100000"
      ].join(";");
      document.body.appendChild(spark);
      spark.animate([
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px),calc(-50% + ${Math.sin(angle) * distance}px)) rotate(${i * 45}deg) scale(0.2)`, opacity: 0 }
      ], { duration: 300, easing: "ease-out" }).onfinish = () => spark.remove();
    }

    player.animate([
      { filter: "brightness(1)" },
      { filter: "brightness(2.2)" },
      { filter: "brightness(1)" }
    ], { duration: 180 });

    if (remotePlayer) {
      remotePlayer.animate([
        { filter: "brightness(1)" },
        { filter: "brightness(2.2)" },
        { filter: "brightness(1)" }
      ], { duration: 180 });
    }
  }

  function setMovement(moving, sprinting) {
    state.moving = Boolean(moving);
    state.sprinting = Boolean(sprinting);

    if (!state.attacking && !state.guarding) {
      setMode(chooseMovement());
    }
  }

  function setGuarding(active) {
    state.guarding = Boolean(active);
    if (!state.attacking) setMode(chooseMovement());
  }

  function chooseRemoteMovement() {
    if (remoteState.guarding) return "guard";
    if (remoteState.sprinting) return "run";
    if (remoteState.moving) return "walk";
    return "idle";
  }

  function setRemoteMode(mode, reset = false) {
    if (!paths[mode]) return;
    if (remoteState.mode !== mode || reset) {
      remoteState.mode = mode;
      remoteState.index = 0;
      remoteState.lastTime = 0;
      const remotePlayer = document.getElementById("remoteSamurai");
      if (remotePlayer) remotePlayer.src = (remoteIsBlue ? bluePaths : paths)[mode][0];
    }
  }

  function renderRemote(now) {
    const remotePlayer = document.getElementById("remoteSamurai");
    const list = (remoteIsBlue ? bluePaths : paths)[remoteState.mode];

    if (remotePlayer && list && list.length) {
      const mode = remoteState.mode;
      const interval =
        mode === "idle" ? 180 :
        mode === "walk" ? 105 :
        mode === "run" ? 75 :
        mode === "J" ? 85 :
        mode === "K" ? 115 :
        mode === "guard" ? 220 : 90;

      if (!remoteState.lastTime) remoteState.lastTime = now;

      if (now - remoteState.lastTime >= interval) {
        remoteState.lastTime = now;
        remoteState.index++;

        if (remoteState.index >= list.length) {
          if (remoteState.attacking) {
            remoteState.attacking = false;
            setRemoteMode(chooseRemoteMovement(), true);
          } else {
            remoteState.index = 0;
          }
        }

        remotePlayer.src = list[remoteState.index];
      }
    }

    requestAnimationFrame(renderRemote);
  }

  function setRemoteMovement(moving, sprinting, guarding) {
    remoteState.moving = moving === true;
    remoteState.sprinting = sprinting === true;
    remoteState.guarding = guarding === true;

    if (!remoteState.attacking) setRemoteMode(chooseRemoteMovement());
  }

  function playRemoteSequence(action) {
    if (action === "Q") action = "K";
    if (!["J", "K", "dash", "hurt"].includes(action)) return;

    remoteState.attacking = true;
    setRemoteMode(action, true);
  }

  function playRemoteHitReaction() {
    remoteState.guarding = false;
    remoteState.attacking = true;
    setRemoteMode("hurt", true);
  }

  function setRemoteFacing(facing) {
    if (facing !== -1 && facing !== 1) return;
    remoteState.facing = facing;
    const remotePlayer = document.getElementById("remoteSamurai");
    if (remotePlayer) remotePlayer.style.transform = `scaleX(${facing})`;
  }

  function setPvpColors(isHost) {
    localIsBlue = !isHost;
    remoteIsBlue = !!isHost;

    const localFrames = localIsBlue ? bluePaths : paths;
    const remoteFrames = remoteIsBlue ? bluePaths : paths;

    if (localFrames[state.mode]) player.src = localFrames[state.mode][state.index];
    const remotePlayer = document.getElementById("remoteSamurai");
    if (remotePlayer && remoteFrames[remoteState.mode]) {
      remotePlayer.src = remoteFrames[remoteState.mode][remoteState.index];
    }
  }

  window.FinTekkenCombat = {
    playSequence,
    playHitReaction,
    playSwordClash,
    setMovement,
    setGuarding,
    setPvpColors,
    playRemoteSequence,
    playRemoteHitReaction,
    setRemoteMovement,
    setRemoteFacing,
    tryBlockIncomingAttack: () => false,
    get status() {
      return {
        ready: true,
        mode: state.mode,
        frameCount: Object.values(frames).reduce((a, b) => a + b, 0)
      };
    }
  };

  player.src = paths.idle[0];
  requestAnimationFrame(render);
  requestAnimationFrame(renderRemote);
})();