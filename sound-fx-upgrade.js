// Upgrade: Realistic Web Audio Sound Effects (No MP3 needed)
(function () {
    let ctx = null;
    let muted = false;

    function getCtx() {
        if (muted) return null;
        try {
            if (!ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return null;
                ctx = new AudioCtx(); window.audioFxCtx = ctx;
            }
            if (ctx.state === "suspended") {
                ctx.resume().catch(() => {});
            }
            return ctx;
        } catch (_) {
            return null;
        }
    }

    function playSlash(freqStart = 500, freqEnd = 140, duration = 0.14, gainVal = 0.22) {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.01);
    }

    function playBurst() {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.38);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.39);
    }

    function playImpact() {
        playSlash(260, 65, 0.11, 0.26);
    }

    function isTypingTarget(target) {
        if (!target) return false;
        const tag = target.tagName;
        return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
    }

    window.addEventListener("keydown", function (e) {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        if (isTypingTarget(e.target)) return;

        const k = e.key.toLowerCase();
        if (k === "j") playSlash(620, 180, 0.12, 0.2);
        else if (k === "k") playSlash(360, 75, 0.22, 0.3);
        else if (k === "q") playBurst();
        else if (k === " ") playSlash(180, 420, 0.12, 0.12);
        else if (k === "shift") playSlash(800, 300, 0.09, 0.12);
    });

    window.__finSfx = {
        playSlash,
        playBurst,
        playImpact,
        setMuted(value) {
            muted = Boolean(value);
        },
        isMuted() {
            return muted;
        }
    };
})();

