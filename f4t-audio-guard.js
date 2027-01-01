(function () {
  const contexts = () => [window.audioCtx, window.audioFxCtx].filter(Boolean);
  const muteAll = (muted) => {
    document.querySelectorAll("audio,video").forEach((el) => { el.muted = !!muted; });
    if (typeof window.setGameAudioMuted === "function") window.setGameAudioMuted(!!muted);
    contexts().forEach((ctx) => {
      if (muted && ctx.state === "running" && typeof ctx.suspend === "function") ctx.suspend().catch(() => {});
      if (!muted && ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume().catch(() => {});
    });
  };
  document.addEventListener("visibilitychange", () => muteAll(document.hidden));
  window.addEventListener("pagehide", () => muteAll(true));
  window.addEventListener("free4talk:display-mode", (e) => muteAll(e.detail === "MINIMIZED"));
})();
