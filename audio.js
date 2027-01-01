(() => {
    if (window.shadowAudioInstalled) return;
    window.shadowAudioInstalled = true;

    let audio;
    let muted = false;

    function init() {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); window.audioCtx = audio;
        if (audio.state === "suspended") audio.resume();
    }

    function tone(freq, duration, type = "sine", volume = 0.12, endFreq = null) {
        if (muted) return;
        init();
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audio.currentTime);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, audio.currentTime + duration);
        gain.gain.setValueAtTime(volume, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + duration);
    }

    function noise(duration, volume = 0.1) {
        if (muted) return;
        init();
        const length = Math.floor(audio.sampleRate * duration);
        const buffer = audio.createBuffer(1, length, audio.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        const source = audio.createBufferSource();
        const gain = audio.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(volume, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
        source.connect(gain);
        gain.connect(audio.destination);
        source.start();
    }

    function play(key) {
        if (key === "j") {
            tone(700, .13, "sawtooth", .08, 180);
            noise(.09, .045);
        }
        if (key === "k") {
            tone(130, .38, "triangle", .2, 38);
            noise(.22, .13);
        }
        if (key === "q") {
            tone(220, .45, "sine", .15, 850);
            tone(90, .3, "triangle", .1, 35);
        }
    }

    document.addEventListener("keydown", event => {
        if (event.repeat) return;
        const key = event.key.toLowerCase();

        if (key === "m") {
            muted = !muted;
            if (!muted) {
                init();
                tone(520, .12);
            }
            console.log("Game sound:", muted ? "OFF" : "ON");
            return;
        }

        if (["j", "k", "q"].includes(key)) play(key);
    });

    const warning = document.getElementById("bossWarning");
    if (warning) {
        new MutationObserver(() => {
            if (warning.style.display === "block") {
                tone(420, .18, "square", .1, 180);
                setTimeout(() => tone(420, .18, "square", .1, 180), 230);
            }
        }).observe(warning, { attributes: true, attributeFilter: ["style"] });
    }

    const victory = document.getElementById("bossVictory");
    if (victory) {
        new MutationObserver(() => {
            if (victory.style.display === "flex") {
                tone(440, .35, "sine", .13);
                setTimeout(() => tone(550, .35, "sine", .13), 300);
                setTimeout(() => tone(660, .65, "sine", .13), 600);
            }
        }).observe(victory, { attributes: true, attributeFilter: ["style"] });
    }
})();

