// Upgrade: Realistic Web Audio Sound Effects (No MP3 needed)
(function () {
    let ctx = null;
    function getCtx() {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
        return ctx;
    }

    function playSlash(freqStart = 500, freqEnd = 140, duration = 0.14, gainVal = 0.22) {
        const c = getCtx();
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freqStart, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + duration);
        gain.gain.setValueAtTime(gainVal, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + duration);
    }

    function playBurst() {
        const c = getCtx();
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, c.currentTime + 0.38);
        gain.gain.setValueAtTime(0.35, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.38);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + 0.38);
    }

    window.addEventListener("keydown", function (e) {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        if (k === "j") playSlash(620, 180, 0.12, 0.2);
        else if (k === "k") playSlash(360, 75, 0.22, 0.3);
        else if (k === "q") playBurst();
        else if (k === " ") playSlash(180, 420, 0.12, 0.12);
        else if (k === "shift") playSlash(800, 300, 0.09, 0.12);
    });
})();
