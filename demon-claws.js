(function () {
    const boss = document.getElementById("bossEnemy");
    if (!boss || boss.querySelector(".demon-claws")) return;

    const claws = document.createElement("div");
    claws.className = "demon-claws";
    claws.innerHTML = `
        <div class="demon-claw left-claw">〽</div>
        <div class="demon-claw right-claw">〽</div>
    `;

    claws.style.cssText = `
        position:absolute;
        inset:0;
        pointer-events:none;
        z-index:30;
    `;

    const style = document.createElement("style");
    style.textContent = `
        .demon-claw {
            position:absolute;
            top:57%;
            color:#ff2525;
            font-size:25px;
            font-weight:bold;
            line-height:1;
            text-shadow:0 0 5px red,0 0 12px #ff3000;
            animation:clawMove 1s ease-in-out infinite alternate;
        }
        .left-claw { left:2%; transform:rotate(25deg); }
        .right-claw { right:2%; transform:scaleX(-1) rotate(25deg); }
        @keyframes clawMove {
            from { translate:0 0; opacity:.75; }
            to { translate:0 5px; opacity:1; }
        }
    `;

    document.head.appendChild(style);
    boss.appendChild(claws);
})();
