(function () {
    if (window.demonKingTitleInstalled) return;
    window.demonKingTitleInstalled = true;

    function attachTitle() {
        const boss = document.getElementById("bossEnemy");
        if (!boss || boss.querySelector(".demon-king-title")) return;

        const title = document.createElement("div");
        title.className = "demon-king-title";
        title.textContent = "DEMON KING";

        title.style.cssText = `
            position:absolute;
            left:50%;
            top:-130px;
            transform:translateX(-50%);
            color:#ffd34d;
            font-family:Arial,sans-serif;
            font-size:19px;
            font-weight:900;
            letter-spacing:3px;
            white-space:nowrap;
            text-align:center;
            text-shadow:0 0 4px #fff,
                        0 0 10px #ff4500,
                        0 0 22px red;
            pointer-events:none;
            z-index:100;
        `;

        boss.appendChild(title);
    }

    attachTitle();
    new MutationObserver(attachTitle).observe(document.body, {
        childList:true,
        subtree:true
    });
})();


