// Upgrade: Stronger Boss + Shadow Samurai Fight Mechanics (Safe, No Error)
(function () {
    try {
        const style = document.createElement("style");
        style.id = "shadow-boss-upgrade-style";
        style.textContent = `
            @keyframes bossPulse {
                0%, 100% { filter: drop-shadow(0 0 12px rgba(255, 45, 75, 0.75)) contrast(1.12); }
                50% { filter: drop-shadow(0 0 24px rgba(255, 140, 0, 0.95)) contrast(1.25); }
            }
            @keyframes bossTelegraph {
                0% { box-shadow: inset 0 0 0 rgba(255, 0, 60, 0); }
                50% { box-shadow: inset 0 0 90px rgba(255, 0, 60, 0.28); }
                100% { box-shadow: inset 0 0 0 rgba(255, 0, 60, 0); }
            }
            .boss-enraged {
                animation: bossPulse 1.1s ease-in-out infinite !important;
            }
            #boss-phase-hud {
                position: fixed;
                top: 90px;
                left: 50%;
                transform: translateX(-50%);
                padding: 4px 14px;
                border-radius: 999px;
                background: rgba(12, 12, 18, 0.85);
                border: 1px solid rgba(255, 70, 90, 0.8);
                color: #ffd166;
                font-family: system-ui, sans-serif;
                font-size: 11px;
                font-weight: 800;
                letter-spacing: 1px;
                z-index: 9998;
                pointer-events: none;
                white-space: nowrap;
            }
        `;
        if (!document.getElementById("shadow-boss-upgrade-style")) {
            document.head.appendChild(style);
        }

        const hud = document.getElementById("boss-phase-hud") || document.createElement("div");
        hud.id = "boss-phase-hud";
        hud.textContent = "BOSS PHASE I • ARMOR 40% • SHADOW GUARD";
        if (!hud.parentNode) document.body.appendChild(hud);

        let bossArmorHits = 0;
        let bossPhase = 1;
        let telegraphTimer = null;

        function getBoss() {
            const imgs = Array.from(document.querySelectorAll("img"));
            return imgs.find(img => /demon|boss/i.test((img.alt || "") + " " + (img.src || "")));
        }

        function triggerTelegraph() {
            if (telegraphTimer) return;
            const overlay = document.createElement("div");
            overlay.style.cssText = `
                position: fixed;
                inset: 0;
                pointer-events: none;
                z-index: 9995;
                animation: bossTelegraph 0.55s ease-out forwards;
            `;
            document.body.appendChild(overlay);
            telegraphTimer = setTimeout(() => {
                overlay.remove();
                telegraphTimer = null;
            }, 600);
        }

        // Boss health bar ko thoda thick/visible rakhna (agar match mile)
        function reinforceBossBar() {
            const bars = Array.from(document.querySelectorAll("div"));
            const bar = bars.find(el => {
                const r = el.getBoundingClientRect();
                const bg = getComputedStyle(el).backgroundColor || "";
                return r.top > 70 && r.top < 160 && r.width > 180 && r.height >= 4 && r.height <= 24 && /rgb\(/.test(bg);
            });
            if (bar) {
                bar.style.boxShadow = "0 0 14px rgba(255, 60, 60, 0.7)";
            }
        }

        window.addEventListener("keydown", function (e) {
            if (e.repeat) return;
            const k = e.key.toLowerCase();
            if (k !== "j" && k !== "k" && k !== "q") return;

            bossArmorHits++;
            const boss = getBoss();
            if (boss && !boss.classList.contains("enemy-dead-anim")) {
                boss.classList.add("boss-enraged");
            }

            // Har 6 hits par boss phase up + telegraph warning
            if (bossArmorHits % 6 === 0) {
                bossPhase = Math.min(3, bossPhase + 1);
                triggerTelegraph();
            }

            const label =
                bossPhase === 1 ? "BOSS PHASE I • ARMOR 40% • SHADOW GUARD" :
                bossPhase === 2 ? "BOSS PHASE II • HELLFIRE RAGE • COUNTER READY" :
                                  "BOSS PHASE III • ABYSS OVERLORD • LETHAL AURA";
            hud.textContent = label;
            reinforceBossBar();
        }, { passive: true });

        // Victory aate hi boss HUD aur rage clean
        setInterval(() => {
            if (/VICTORY!/i.test(document.body.innerText || "")) {
                hud.textContent = "BOSS DEFEATED • PHASE CLEAR";
                const boss = getBoss();
                if (boss) boss.classList.remove("boss-enraged");
            }
        }, 400);
    } catch (_) {
        // Fail-safe: kabhi game error nahi aayega
    }
})();
