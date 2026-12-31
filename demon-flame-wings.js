(function () {
    const boss = document.getElementById("bossEnemy");
    if (!boss) return;

    const wings = boss.querySelector(".demon-flame-wings");
    if (!wings) return;

    const style = document.getElementById("small-flame-wings-style");
    if (style) style.remove();

    const newStyle = document.createElement("style");
    newStyle.id = "small-flame-wings-style";
    newStyle.textContent = `
        .flame-wing {
            position:absolute;
            top:30%;
            width:20%;
            height:19%;
            background:linear-gradient(135deg,#fff19a,#ff6500 65%,#a50000);
            clip-path:polygon(100% 50%,65% 0,45% 30%,15% 8%,30% 55%,0 80%,55% 70%);
            filter:drop-shadow(0 0 4px #ff4500);
            animation:tinyFlameWing 1.2s ease-in-out infinite alternate;
        }
        .left-wing { left:-3%; }
        .right-wing {
            right:-3%;
            transform:scaleX(-1);
        }
        @keyframes tinyFlameWing {
            from { opacity:.7; scale:.95; }
            to { opacity:1; scale:1.04; }
        }
    `;
    document.head.appendChild(newStyle);
})();
