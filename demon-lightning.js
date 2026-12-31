(function () {
    const boss = document.getElementById("bossEnemy");
    if (!boss || boss.querySelector(".demon-lightning")) return;

    const lightning = document.createElement("div");
    lightning.className = "demon-lightning";
    lightning.innerHTML = `
        <span>ϟ</span>
        <span>ϟ</span>
        <span>ϟ</span>
    `;
    lightning.style.cssText = `
        position:absolute;
        inset:-45px;
        pointer-events:none;
        z-index:20;
    `;

    const style = document.createElement("style");
    style.textContent = `
        .demon-lightning span {
            position:absolute;
            color:#c77dff;
            font-size:42px;
            font-weight:bold;
            text-shadow:0 0 8px #a000ff,0 0 22px #6500ff;
            animation:lightningFlash .8s infinite;
        }
        .demon-lightning span:nth-child(1) {
            left:0; top:15%; animation-delay:0s;
        }
        .demon-lightning span:nth-child(2) {
            right:0; top:45%; animation-delay:.3s;
        }
        .demon-lightning span:nth-child(3) {
            left:35%; bottom:0; animation-delay:.55s;
        }
        @keyframes lightningFlash {
            0%,65%,100% { opacity:0; transform:scale(.6) rotate(-20deg); }
            70%,85% { opacity:1; transform:scale(1.2) rotate(15deg); }
        }
    `;
    document.head.appendChild(style);
    boss.appendChild(lightning);
})();
