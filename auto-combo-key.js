// Clean fallback: synthetic key dispatch disabled (prevents stuck/ghost combo)
(function () {
    const CONTROLS = {
        move: ["A", "D"],
        evade: ["Shift"],
        lightAttack: ["J"],
        heavyAttack: ["K"],
        burst: ["Q"],
        jump: ["Space"]
    };

    window.__comboHint = "Use A/D + Shift + J/K/Q directly";
    window.__finControls = Object.freeze(CONTROLS);
})();
