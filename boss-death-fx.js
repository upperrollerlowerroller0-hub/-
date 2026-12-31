// Upgrade: Kill BOTH Boss AND Slime on VICTORY!
(function () {
    const style = document.createElement("style");
    style.textContent = `
        @keyframes enemyDie {
            0% { transform: scale(1) rotate(0deg); filter: brightness(3) drop-shadow(0 0 25px #ff0000); opacity: 1; }
            25% { transform: scale(1.08) translateX(-10px) rotate(-4deg); filter: brightness(4) saturate(2); opacity: 0.9; }
            55% { transform: scale(0.95) translateX(8px) rotate(6deg); filter: grayscale(0.7) brightness(1.4); opacity: 0.65; }
            100% { transform: scale(0.2) translateY(60px) rotate(18deg); filter: grayscale(1) brightness(0.2); opacity: 0; }
        }
        .enemy-dead-anim {
            animation: enemyDie 1.0s ease-in forwards !important;
            pointer-events: none !important;
        }
    `;
    document.head.appendChild(style);

    function killAllEnemiesOnVictory() {
        const bodyText = document.body.innerText || "";
        if (!/VICTORY!/i.test(bodyText)) return;

        // 1. Saare enemy images (boss, demon, slime, enemy) ko marne ki animation do
        const imgs = Array.from(document.querySelectorAll("img"));
        imgs.forEach(img => {
            const info = ((img.alt || "") + " " + (img.src || "") + " " + (img.className || "")).toLowerCase();
            if (/demon|boss|slime|enemy/.test(info) && !img.classList.contains("enemy-dead-anim")) {
                img.classList.add("enemy-dead-anim");
                setTimeout(() => { img.style.visibility = "hidden"; }, 1050);
            }
        });

        // 2. "SLIME - CHASING" wala text label bhi hide kar do
        const allEls = Array.from(document.querySelectorAll("div, span, p"));
        allEls.forEach(el => {
            if (el.children.length === 0 && /slime\s*-\s*chasing/i.test(el.textContent || "")) {
                el.style.transition = "opacity 0.5s ease";
                el.style.opacity = "0";
            }
        });
    }

    setInterval(killAllEnemiesOnVictory, 300);
})();
