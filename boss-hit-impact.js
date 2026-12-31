(function () {
    if (window.bossHitImpactInstalled) return;
    window.bossHitImpactInstalled = true;

    const player = document.getElementById("player");
    const health = document.getElementById("playerHealth");
    const world = document.getElementById("world");

    if (!player || !health || !world) {
        console.warn("Hit Impact: required game elements not found.");
        return;
    }

    const style = document.createElement("style");
    style.textContent = `
        @keyframes samuraiHitFlash {
            0% { filter:brightness(1); }
            25% { filter:brightness(2) sepia(1) saturate(5) hue-rotate(-35deg); }
            100% { filter:brightness(1); }
        }
        @keyframes battleHitShake {
            0%,100% { transform:translate(0,0); }
            20% { transform:translate(-5px,2px); }
            40% { transform:translate(5px,-2px); }
            60% { transform:translate(-3px,1px); }
            80% { transform:translate(3px,-1px); }
        }
        .samurai-hit-flash {
            animation:samuraiHitFlash .35s ease-out !important;
        }
        .battle-hit-shake {
            animation:battleHitShake .22s ease-out !important;
        }
    `;
    document.head.appendChild(style);

    let previousHealth = health.textContent + "|" + health.getAttribute("style");

    const observer = new MutationObserver(() => {
        const currentHealth = health.textContent + "|" + health.getAttribute("style");

        if (currentHealth !== previousHealth) {
            const oldStyle = previousHealth;
            previousHealth = currentHealth;

            if (currentHealth !== oldStyle) {
                player.classList.remove("samurai-hit-flash");
                world.classList.remove("battle-hit-shake");
                void player.offsetWidth;

                player.classList.add("samurai-hit-flash");
                world.classList.add("battle-hit-shake");

                setTimeout(() => {
                    player.classList.remove("samurai-hit-flash");
                    world.classList.remove("battle-hit-shake");
                }, 400);
            }
        }
    });

    observer.observe(health, {
        attributes:true,
        childList:true,
        characterData:true,
        subtree:true
    });

    console.log("Boss Hit Impact installed.");
})();
