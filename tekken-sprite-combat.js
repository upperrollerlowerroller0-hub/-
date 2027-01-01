(() => {
  "use strict";

  const root = "./samurai-animations-clean/";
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

  Object.keys(frames).forEach(name => {
    paths[name] = [];
    for (let i = 1; i <= frames[name]; i++) {
      const prefix = name;
      const src = root + prefix + "-" + String(i).padStart(2, "0") + ".png";
      paths[name].push(src);
      const preload = new Image();
      preload.src = src;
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
      player.src = paths[mode][0];
    }
  }

  function render(now) {
    const mode = state.mode;
    const list = paths[mode];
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
    if (action !== "J" && action !== "K") return;

    state.attacking = true;
    setMode(action, true);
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
      if (remotePlayer) remotePlayer.src = paths[mode][0];
    }
  }

  function renderRemote(now) {
    const remotePlayer = document.getElementById("remoteSamurai");
    const list = paths[remoteState.mode];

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

        remotePlayer.src = paths[remoteState.mode][remoteState.index];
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

  function setRemoteFacing(facing) {
    if (facing !== -1 && facing !== 1) return;
    remoteState.facing = facing;
    const remotePlayer = document.getElementById("remoteSamurai");
    if (remotePlayer) remotePlayer.style.transform = `scaleX(${facing})`;
  }

  window.FinTekkenCombat = {
    playSequence,
    setMovement,
    setGuarding,
    playRemoteSequence,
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