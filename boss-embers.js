(function () {
    if (document.getElementById("boss-embers-style")) return;

    const style = document.createElement("style");
    style.id = "boss-embers-style";
    style.textContent = `
        #bossEnemy {
            overflow: visible !important;
        }

        .boss-embers {
            position: absolute;
            inset: -25% -20%;
            pointer-events: none;
            z-index: 7;
            background-image:
                radial-gradient(circle, #ffb000 2px, transparent 3px),
                radial-gradient(circle, #ff3b00 2px, transparent 3px),
                radial-gradient(circle, #ff7800 1.5px, transparent 3px),
                radial-gradient(circle, #ff2200 2px, transparent 3px);
            background-size: 47px 53px, 61px 67px, 73px 59px, 89px 71px;
            animation: bossEmbersRise 3s linear infinite;
            opacity: .85;
        }

        @keyframes bossEmbersRise {
            from {
                background-position: 0 100px, 20px 130px, 40px 90px, 10px 150px;
                opacity: .25;
            }
            to {
                background-position: 15px -100px, 45px -130px, 5px -90px, 60px -150px;
                opacity: .95;
            }
        }
    `;
    document.head.appendChild(style);

    const boss = document.getElementById("bossEnemy");
    if (boss && !boss.querySelector(".boss-embers")) {
        const embers = document.createElement("div");
        embers.className = "boss-embers";
        boss.appendChild(embers);
    }
})();
