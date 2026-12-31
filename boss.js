(() => {
    const world = document.getElementById("world");
    const player = document.getElementById("player");
    const startButton = document.getElementById("startButton");

    if (!world || !player || document.getElementById("bossEnemy")) return;

    const style = document.createElement("style");
    style.textContent = `
        #bossEnemy {
            position:absolute; bottom:0; left:75%;
            width:120px; height:145px; z-index:8;
            display:none; align-items:center; justify-content:center;
            font-size:100px; filter:drop-shadow(0 0 18px #ff2020);
            transition:left .12s linear;
            user-select:none; pointer-events:none;
        }
        #bossPanel {
            position:absolute; top:75px; left:50%;
            transform:translateX(-50%); width:min(360px,75%);
            z-index:20; display:none; text-align:center;
            color:white; font:bold 13px Arial;
            text-shadow:0 2px 5px black;
        }
        #bossBar {
            height:13px; margin-top:7px; background:#350909;
            border:2px solid #ffb2a0; border-radius:20px; overflow:hidden;
        }
        #bossFill {
            height:100%; width:100%;
            background:linear-gradient(90deg,#a00000,#ff3434);
            transition:width .2s;
        }
        #bossWarning {
            position:absolute; top:45%; left:50%;
            transform:translate(-50%,-50%);
            z-index:25; color:#ff3434; font:bold 25px Arial;
            text-shadow:0 0 15px red; display:none;
            pointer-events:none; white-space:nowrap;
        }

        #bossEnemy.bossRage {
            filter:brightness(1.8) drop-shadow(0 0 20px red) drop-shadow(0 0 35px orange);
        }
        #bossEnemy.bossBerserker {
            filter:brightness(2) drop-shadow(0 0 25px red) drop-shadow(0 0 45px orange);
        }
        #bossEnemy.bossHit { animation:bossHit .18s; }
        @keyframes bossHit {
            50% {filter:brightness(4) drop-shadow(0 0 25px red)}
        }
        #bossEnemy.bossAttack { animation:bossAttack .4s; }
        @keyframes bossAttack {
            50% {filter:brightness(1.5) drop-shadow(0 0 12px red)}
        }
        #bossVictory {
            position:absolute; inset:0; z-index:30;
            display:none; align-items:center; justify-content:center;
            flex-direction:column; background:#050711d9;
            color:#ffd36a; font:bold 38px Arial; text-align:center;
            text-shadow:0 0 20px #ff9d00;
        }
        #bossVictory small {font-size:15px;color:white;margin-top:15px}
    `;
    document.head.appendChild(style);

    const boss = document.createElement("div");
    boss.id = "bossEnemy";
    boss.textContent = "";
    world.appendChild(boss);

    const panel = document.createElement("div");
    panel.id = "bossPanel";
    panel.innerHTML = 'VILLAGE DEMON <div id="bossBar"><div id="bossFill"></div></div>';
    world.appendChild(panel);

    const warning = document.createElement("div");
    warning.id = "bossWarning";
    warning.textContent = "⚠ BOSS ATTACK!";
    world.appendChild(warning);

    const victory = document.createElement("div");
    victory.id = "bossVictory";
    victory.innerHTML = 'VICTORY!<small>THE VILLAGE IS SAFE</small>';
    world.appendChild(victory);

    let active = false;
    let hp = 600;
    let bossX = 0;
    let attackClock = 0;
    let pattern = 0;
    let lastFrame = 0;
    let warningTimer = 0;
    let playerDamageFlash = 0;

    function startBoss() {
        if (active) return;
        active = true;
        hp = 600;
        bossX = Math.max(0, world.clientWidth * 0.76);
        attackClock = 0;
        boss.style.display = "flex";
        panel.style.display = "block";
        warning.style.display = "none";
        victory.style.display = "none";
        updateBar();
    }

    function updateBar() {
        document.getElementById("bossFill").style.width =
            Math.max(0, hp / 600 * 100) + "%";
    }

    function hitBoss(amount) {
    const critical = Math.random() < 0.25;
    if (critical) {
        amount = Math.round(amount * 1.75);

        const popup = document.createElement("div");
        popup.textContent = "CRITICAL HIT!";
        popup.style.cssText = "position:absolute;left:50%;top:-65px;transform:translateX(-50%);color:#ffe34d;font:bold 22px Arial;white-space:nowrap;text-shadow:0 0 8px red,0 0 18px orange;z-index:999;pointer-events:none;";
        boss.appendChild(popup);

        popup.animate(
            [{opacity:1,transform:"translate(-50%,0) scale(1.2)"},
             {opacity:0,transform:"translate(-50%,-45px) scale(0.8)"}],
            {duration:850,fill:"forwards"}
        );
        setTimeout(() => popup.remove(), 900);
    }
        if (!active || hp <= 0) return;

window.samuraiComboCount = (window.samuraiComboCount || 0) + 1;
clearTimeout(window.samuraiComboTimer);

let comboDisplay = document.getElementById("samuraiComboDisplay");
if (!comboDisplay) {
    comboDisplay = document.createElement("div");
    comboDisplay.id = "samuraiComboDisplay";
    comboDisplay.style.cssText = "position:fixed;top:22%;left:50%;transform:translateX(-50%);font:bold 30px Arial;color:#ffd34d;text-shadow:0 0 10px red,0 0 20px orange;z-index:9999;pointer-events:none;";
    document.body.appendChild(comboDisplay);
}

comboDisplay.textContent = window.samuraiComboCount + " HIT COMBO!";
comboDisplay.style.display = "block";

window.samuraiComboTimer = setTimeout(() => {
    window.samuraiComboCount = 0;
    comboDisplay.style.display = "none";
}, 2500);

        hp = Math.max(0, hp - amount);
        updateBar();

        boss.classList.remove("bossHit");
        void boss.offsetWidth;
        boss.classList.add("bossHit");

        const hitImage = boss.querySelector(".boss-demon-gif") || boss.querySelector("img");
        const rect = boss.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        if (hitImage) {
            hitImage.animate([
                { transform:"translateY(-62px) scaleX(-1) scale(1)", filter:"brightness(1)" },
                { transform:"translateY(-62px) scaleX(-1) translateX(12px) scale(1)", filter:"brightness(3) sepia(1) saturate(5)" },
                { transform:"translateY(-62px) scaleX(-1) translateX(-8px) scale(1)", filter:"brightness(2) sepia(1) saturate(3)" },
                { transform:"translateY(-62px) scaleX(-1) scale(1)", filter:"brightness(1)" }
            ], {
                duration:420,
                easing:"ease-out"
            });
        }

        const ring = document.createElement("div");
        Object.assign(ring.style, {
            position:"fixed",
            left:cx + "px",
            top:cy + "px",
            width:"40px",
            height:"40px",
            border:"5px solid #ff3b12",
            borderRadius:"50%",
            boxShadow:"0 0 20px #ff2200, inset 0 0 12px #ff8a00",
            pointerEvents:"none",
            zIndex:"99999",
            transform:"translate(-50%,-50%)"
        });

        document.body.appendChild(ring);

        ring.animate([
            { transform:"translate(-50%,-50%) scale(.3)", opacity:1 },
            { transform:"translate(-50%,-50%) scale(5)", opacity:0 }
        ], {
            duration:500,
            easing:"ease-out"
        }).onfinish = () => ring.remove();

        for (let i = 0; i < 14; i++) {
            const spark = document.createElement("div");
            const angle = Math.PI * 2 * i / 14;
            const distance = 45 + Math.random() * 85;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            Object.assign(spark.style, {
                position:"fixed",
                left:cx + "px",
                top:cy + "px",
                width:"8px",
                height:"8px",
                borderRadius:"50%",
                background:i % 2 ? "#ff3514" : "#ffd34d",
                boxShadow:"0 0 14px #ff4500",
                pointerEvents:"none",
                zIndex:"100000"
            });

            document.body.appendChild(spark);

            spark.animate([
                { transform:"translate(0,0) scale(1)", opacity:1 },
                { transform:"translate(" + dx + "px," + dy + "px) scale(0)", opacity:0 }
            ], {
                duration:480,
                easing:"ease-out"
            }).onfinish = () => spark.remove();
        }

        setTimeout(() => boss.classList.remove("bossHit"), 500);

        if (hp <= 0) {
            active = false;
            boss.textContent = "";
            warning.style.display = "none";
            victory.style.display = "flex";
        }
    }

    let counterWindow = false;
    let counterSuccess = false;

    document.addEventListener("keydown", event => {
        if (!active || event.repeat) return;
        const key = event.key.toLowerCase();

        if (key === "l") {
            if (!counterWindow) return;

            counterWindow = false;
            counterSuccess = true;

            const popup = document.createElement("div");
            popup.textContent = "⚔ PERFECT COUNTER!";
            popup.style.cssText = "position:fixed;left:50%;top:35%;transform:translateX(-50%);color:#55ffff;font:bold 32px Arial;text-shadow:0 0 12px cyan,0 0 25px blue;z-index:100000;pointer-events:none;white-space:nowrap;";
            document.body.appendChild(popup);

            popup.animate([
                {opacity:1,transform:"translate(-50%,0) scale(1.2)"},
                {opacity:0,transform:"translate(-50%,-55px) scale(.8)"}
            ], {duration:1000,fill:"forwards"});

            setTimeout(() => popup.remove(), 1050);
            hitBoss(100);
            return;
        }

        if (!["j", "k", "q"].includes(key)) return;

        const p = player.getBoundingClientRect();
        const b = boss.getBoundingClientRect();
        const distance = Math.abs((p.left + p.width / 2) - (b.left + b.width / 2));

        if (distance < 235) {
            hitBoss(key === "j" ? 22 : key === "k" ? 65 : 45);
        }
    });

    function frame(time) {
        requestAnimationFrame(frame);
        if (!active) return;

        const dt = Math.min((time - (lastFrame || time)) / 1000, 0.05) *
            (typeof window.getCombatTimeScale === "function" ? window.getCombatTimeScale() : 1);
        lastFrame = time;

        const rageMode = hp <= 300;
        const berserkerMode = hp <= 150;

        const attackInterval = berserkerMode ? (3.5 / 3) : rageMode ? 1.75 : 3.5;
        const movementSpeed = berserkerMode ? 70 : 35;

        boss.classList.toggle("bossRage", rageMode);
        boss.classList.toggle("bossBerserker", berserkerMode);

        const p = player.getBoundingClientRect();
        const w = world.getBoundingClientRect();
        const playerCenter = p.left - w.left + p.width / 2;

        const target = Math.max(0, Math.min(world.clientWidth - 120, playerCenter + 115));
        bossX += Math.sign(target - bossX) * Math.min(Math.abs(target - bossX), movementSpeed * dt);
        boss.style.left = bossX + "px";

        attackClock += dt;

        if (attackClock > attackInterval) {
            attackClock = 0;
            pattern = (pattern + 1) % 3;
            warning.textContent = berserkerMode ? "☠ BERSERKER ATTACK!" : ["⚠ HEAVY SMASH!", "⚠ DEMON CHARGE!", "⚠ DARK BLAST!"][pattern];
            warning.style.display = "block";
            boss.classList.add("bossAttack");

            counterSuccess = false;
            counterWindow = true;

            const attackPattern = pattern;

            setTimeout(() => {
                if (!active) return;
                counterWindow = false;
                warning.style.display = "none";
                boss.classList.remove("bossAttack");

                if (counterSuccess) return;

                const currentPlayer = player.getBoundingClientRect();
                const currentBoss = boss.getBoundingClientRect();
                const distance = Math.abs(
                    currentPlayer.left + currentPlayer.width / 2 -
                    (currentBoss.left + currentBoss.width / 2)
                );

                if (distance < (attackPattern === 1 ? 300 : 190)) {
                    world.style.filter = rageMode ? "brightness(.35) sepia(1) saturate(2)" : "brightness(.65) sepia(.5)";
                    setTimeout(() => world.style.filter = "", 180);

                    const damage = berserkerMode ? 80 : rageMode ? 60 : 40;

                    if (typeof window.damagePlayer === "function") {
                        if (typeof window.isSamuraiDodging === "function" && window.isSamuraiDodging()) {
                        if (typeof window.triggerPerfectEvade === "function") {
                            window.triggerPerfectEvade();
                        }
                        const evade = document.createElement("div");
                        evade.textContent = "⚡ PERFECT EVADE!";
                        evade.style.cssText = "position:fixed;left:50%;top:42%;transform:translateX(-50%);color:#62eaff;font:bold 30px Arial;text-shadow:0 0 12px cyan,0 0 25px blue;z-index:100000;pointer-events:none;white-space:nowrap;";
                        document.body.appendChild(evade);
                        evade.animate(
                            [{opacity:1,transform:"translate(-50%,0) scale(1.2)"},{opacity:0,transform:"translate(-50%,-45px) scale(.8)"}],
                            {duration:850,fill:"forwards"}
                        );
                        setTimeout(() => evade.remove(), 900);
                    } else {
                        window.damagePlayer(damage);
                    }
                    }
                }
            }, 900);
        }
    }

    if (startButton) startButton.addEventListener("click", startBoss);
    requestAnimationFrame(frame);
})();













