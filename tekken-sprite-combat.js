(() => {
  "use strict";

  const COLS = 8;
  const ROWS = 5;
  const TOTAL_FRAMES = COLS * ROWS;

  const state = {
    ready: false,
    frames: [],
    guarding: false,
    guardUntil: 0,
    lastClashAt: 0,
    activeAnim: null,
    animToken: 0,
    lastAction: null,
    loadError: null
  };

  let audioCtx = null;

  function ensureAudio() {
    if (window.__finSfx && typeof window.__finSfx.isMuted === "function" && window.__finSfx.isMuted()) {
      return null;
    }
    try {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playSwordClash(intensity = 1) {
    const nowMs = Date.now();
    if (nowMs - state.lastClashAt < 90) return;
    state.lastClashAt = nowMs;

    const ctx = ensureAudio();
    if (!ctx) return;

    const t = ctx.currentTime;
    [1480, 2340, 3620].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "square";
      osc.frequency.setValueAtTime(f * (0.95 + Math.random() * 0.1), t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.14);

      gain.gain.setValueAtTime(Math.min(0.22, 0.08 * intensity), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  function playSwordSwing(kind = "J") {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    const start = kind === "K" ? 380 : kind === "Q" ? 780 : 660;
    const end = kind === "K" ? 80 : kind === "Q" ? 150 : 210;
    const dur = kind === "K" ? 0.28 : 0.14;

    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + dur);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function sliceFrames(img) {
    const fw = Math.floor(img.naturalWidth / COLS);
    const fh = Math.floor(img.naturalHeight / ROWS);
    if (!fw || !fh) return [];

    const out = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const canvas = document.createElement("canvas");
        canvas.width = fw;
        canvas.height = fh;
        const g = canvas.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, c * fw, r * fh, fw, fh, 0, 0, fw, fh);

        const data = g.getImageData(0, 0, fw, fh);
        const px = data.data;
        for (let i = 0; i < px.length; i += 4) {
          if (px[i] < 24 && px[i + 1] < 24 && px[i + 2] < 24) {
            px[i + 3] = 0;
          }
        }
        g.putImageData(data, 0, 0);
        out.push(canvas.toDataURL("image/png"));
      }
    }
    return out;
  }

  function spawnSlashArc(player, action) {
    const world = document.getElementById("combatEffects") || document.getElementById("world");
    if (!world || !player) return;
    const pRect = player.getBoundingClientRect();
    const wRect = world.getBoundingClientRect();
    const slash = document.createElement("div");
    const color = action === "K" ? "#ff4d2e" : action === "Q" ? "#5ce1ff" : "#ffd24c";
    slash.style.cssText = [
      "position:absolute",
      `left:${pRect.left - wRect.left + pRect.width * 0.45}px`,
      `top:${pRect.top - wRect.top + pRect.height * (action === "K" ? 0.18 : 0.38)}px`,
      `width:${action === "K" ? 130 : 96}px`,
      `height:${action === "K" ? 18 : 10}px`,
      "border-radius:999px",
      `background:linear-gradient(90deg,transparent,${color},#ffffff)`,
      `box-shadow:0 0 18px ${color}`,
      "pointer-events:none",
      "z-index:65",
      `transform:rotate(${action === "K" ? 28 : -14}deg) scaleX(0.3)`,
      "opacity:0.95",
      "transition:transform 190ms ease-out, opacity 210ms ease-out"
    ].join(";");
    world.appendChild(slash);
    requestAnimationFrame(() => {
      slash.style.transform = `rotate(${action === "K" ? 28 : -14}deg) translateX(36px) scaleX(1.15)`;
      slash.style.opacity = "0";
    });
    setTimeout(() => slash.remove(), 230);
  }

  function spawnClashSparks(targetEl) {
    const world = document.getElementById("combatEffects") || document.getElementById("world");
    if (!world) return;
    const rect = (targetEl || world).getBoundingClientRect();
    const worldRect = world.getBoundingClientRect();
    const cx = rect.left - worldRect.left + rect.width * 0.55;
    const cy = rect.top - worldRect.top + rect.height * 0.45;

    for (let i = 0; i < 10; i++) {
      const spark = document.createElement("div");
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
      const dist = 36 + Math.random() * 58;
      spark.style.cssText = [
        "position:absolute",
        `left:${cx}px`,
        `top:${cy}px`,
        "width:14px",
        "height:3px",
        "border-radius:999px",
        "background:linear-gradient(90deg,#fff7cc,#ffaa00,#ff3300)",
        "box-shadow:0 0 10px #ffd24c",
        "pointer-events:none",
        "z-index:60",
        "transform-origin:left center",
        `transform:rotate(${(angle * 180) / Math.PI}deg) scaleX(1)`,
        "transition:transform 220ms ease-out, opacity 220ms ease-out"
      ].join(";");
      world.appendChild(spark);

      requestAnimationFrame(() => {
        spark.style.transform = `rotate(${(angle * 180) / Math.PI}deg) translateX(${dist}px) scaleX(0.2)`;
        spark.style.opacity = "0";
      });
      setTimeout(() => spark.remove(), 250);
    }
  }

  function applyTekkenPose(el, frameIdx, action, p) {
    if (!el) return;
    const arc = Math.sin(p * Math.PI);
    const frameSrc = state.frames[frameIdx];

    if (frameSrc) {
      el.src = frameSrc;
    } else if (action === "K") {
      el.src = "./samurai-attack-animation.gif";
    }

    let tx = arc * 22;
    let ty = 0;
    let rot = 0;
    let skew = -arc * 8;
    let sx = 1 + arc * 0.1;
    let sy = 1 - arc * 0.06;

    if (action === "J") {
      tx = arc * 30;
      skew = -10 * arc;
      rot = -4 * arc;
    } else if (action === "K") {
      tx = arc * 48;
      ty = -arc * 22;
      skew = -18 * arc;
      rot = 12 * arc;
      sx = 1.14;
      sy = 0.92;
    } else if (action === "Q") {
      tx = arc * 64;
      ty = -arc * 12;
      skew = -24 * arc;
      rot = -10 * arc;
    }

    el.dataset.tekkenPose = `${action}:${frameIdx}`;
    el.style.filter = state.guarding
      ? "drop-shadow(0 0 14px rgba(90,220,255,0.95))"
      : action === "K"
        ? "drop-shadow(0 0 14px rgba(255,70,30,0.9))"
        : "drop-shadow(0 6px 14px rgba(0,0,0,0.65))";
    el.style.transformOrigin = "bottom center";
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) skewX(${skew.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  }

  function playSequence(action = "J") {
    const player = document.getElementById("player");
    if (!player) return;

    const token = ++state.animToken;
    state.lastAction = action;

    const ranges = {
      J: { start: 0, end: 11, duration: 300 },
      K: { start: 12, end: 29, duration: 540 },
      Q: { start: 30, end: TOTAL_FRAMES - 1, duration: 480 }
    };
    const cfg = ranges[action] || ranges.J;
    player.classList.add("tekken-attacking"); const startedAt = performance.now();

    playSwordSwing(action);
    spawnSlashArc(player, action);

    function step(now) {
      if (token !== state.animToken) return;
      const p = Math.min(1, (now - startedAt) / cfg.duration);
      const count = cfg.end - cfg.start + 1;
      const idx = cfg.start + Math.min(count - 1, Math.floor(p * count));

      state.activeAnim = { action, progress: p };
      applyTekkenPose(player, idx, action, p);

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        state.activeAnim = null;
        player.classList.remove("tekken-attacking"); player.style.transform = "";
        player.style.filter = state.guarding ? "drop-shadow(0 0 14px rgba(90,220,255,0.95))" : "";
        if (state.frames[0]) player.src = state.frames[0];
        else player.src = "./samurai-idle.png";
      }
    }

    requestAnimationFrame(step);
  }

  function setGuarding(active) {
    state.guarding = Boolean(active);
    state.guardUntil = state.guarding ? Date.now() + 650 : 0;
    const player = document.getElementById("player");
    if (!player) return;
    if (state.guarding) {
      player.classList.add("tekken-guard");
      player.style.filter = "drop-shadow(0 0 14px rgba(90,220,255,0.95))";
      player.style.transform = "translate3d(-10px, 0, 0) skewX(8deg)";
    } else {
      player.classList.remove("tekken-guard", "tekken-attacking");
      player.style.filter = "";
      player.classList.remove("tekken-attacking"); player.style.transform = "";
    }
  }

  function tryBlockIncomingAttack(attackerEl) {
    const now = Date.now();
    if (!(state.guarding && now <= state.guardUntil)) return false;
    const player = document.getElementById("player");
    playSwordClash(1.35);
    spawnClashSparks(player || attackerEl);
    return true;
  }

  function initSheet() {
    const sheet = new Image();
    sheet.onload = () => {
      try {
        state.frames = sliceFrames(sheet);
        state.ready = state.frames.length === TOTAL_FRAMES;
      } catch (err) {
        state.loadError = String(err && err.message || err);
        state.ready = false;
      }
    };
    const candidates = ["./samurai-frames.png", "./samurai-frames.png"];
    let idx = 0;
    sheet.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        sheet.src = candidates[idx];
      } else {
        state.loadError = "Failed to load samurai-frames.png / samurai-frames.jpg";
        state.ready = false;
      }
    };
    sheet.src = candidates[0];
  }

  window.addEventListener("keydown", e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const k = e.key.toLowerCase();
    if (k === "j" || k === "k" || k === "q") playSequence(k.toUpperCase());
    if (k === "s") setGuarding(true);
  }, true);

  window.addEventListener("keyup", e => {
    if (e.key.toLowerCase() === "s") setGuarding(false);
  }, true);

  window.FinTekkenCombat = {
    playSequence,
    setGuarding,
    isGuarding: () => state.guarding && Date.now() <= state.guardUntil,
    tryBlockIncomingAttack,
    playSwordClash,
    get frameCount() { return state.frames.length; },
    get status() {
      return {
        ready: state.ready,
        frameCount: state.frames.length,
        lastAction: state.lastAction,
        loadError: state.loadError
      };
    }
  };

  initSheet();
})();




(() => {
  const walkKeys = new Set(["KeyA", "KeyD", "ArrowLeft", "ArrowRight"]);
  const activeWalkKeys = new Set();

  const syncWalkClass = () => {
    const player = document.getElementById("player");
    if (!player) return;
    player.classList.toggle("tekken-walking", activeWalkKeys.size > 0);
  };

  window.addEventListener("keydown", (event) => {
    if (!walkKeys.has(event.code)) return;
    activeWalkKeys.add(event.code);
    syncWalkClass();
  });

  window.addEventListener("keyup", (event) => {
    if (!walkKeys.has(event.code)) return;
    activeWalkKeys.delete(event.code);
    syncWalkClass();
  });

  window.addEventListener("blur", () => {
    activeWalkKeys.clear();
    syncWalkClass();
  });
})();
