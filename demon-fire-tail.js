(function () {
    const boss = document.getElementById("bossEnemy");
    if (!boss || boss.querySelector(".demon-fire-tail")) return;

    const tail = document.createElement("div");
    tail.className = "demon-fire-tail";
    tail.innerHTML = '<div class="fire-tail-tip"></div>';

    tail.style.cssText = `
        position:absolute;
        width:65px;
        height:12px;
        left:-38px;
        top:65%;
        border-radius:100%;
        background:linear-gradient(90deg,#8b0000,#ff4b00,#ffd34d);
        transform:rotate(-25deg);
        transform-origin:right center;
        filter:drop-shadow(0 0 5px #ff4b00);
        z-index:4;
        pointer-events:none;
        animation:fireTailMove .7s ease-in-out infinite alternate;
    `;

    const style = document.createElement("style");
    style.textContent = `
        .fire-tail-tip {
            position:absolute;
            left:-10px;
            top:-5px;
            width:20px;
            height:20px;
            border-radius:50%;
            background:radial-gradient(circle,#fff5a0 5%,#ff9d00 40%,#ff2600 75%,transparent);
        }
        @keyframes fireTailMove {
            from { transform:rotate(-35deg) scaleX(.9); }
            to { transform:rotate(25deg) scaleX(1.1); }
        }
    `;
    document.head.appendChild(style);
    boss.appendChild(tail);
})();
