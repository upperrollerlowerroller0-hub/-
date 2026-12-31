(function () {
    function attachCrown() {
        const boss = document.getElementById("bossEnemy");
        if (!boss || boss.querySelector(".demon-burning-crown")) return;

        const crown = document.createElement("div");
        crown.className = "demon-burning-crown";
        crown.textContent = "♛";

        crown.style.cssText = `
            position:absolute;
            left:50%;
            top:-85px;
            transform:translateX(-50%);
            color:#ffd34d;
            font-size:42px;
            line-height:1;
            font-weight:bold;
            z-index:60;
            pointer-events:none;
            filter:drop-shadow(0 0 5px #ffae00)
                   drop-shadow(0 0 12px #ff3300);
        `;

        boss.appendChild(crown);
    }

    attachCrown();
    new MutationObserver(attachCrown).observe(document.body, {
        childList:true,
        subtree:true
    });
})();



