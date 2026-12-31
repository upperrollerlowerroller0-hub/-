(function () {
    if (window.bossDemonGifInstalled) return;
    window.bossDemonGifInstalled = true;

    function attachDemon() {
        const boss = document.getElementById("bossEnemy");
        if (!boss || boss.querySelector(".boss-demon-gif")) return;

        const img = document.createElement("img");
        img.className = "boss-demon-gif";
        img.src = "assets/boss-demon.gif";
        img.alt = "Demon Boss";
        img.draggable = false;

        img.style.cssText = `
            position:absolute;
            top:-17px;
            left:-15%;
            width:130%;
            height:130%;
            object-fit:contain;
            pointer-events:none;
            z-index:5;
            transform:translateY(-62px) scaleX(-1);
        `;

        img.onerror = () => console.error("Boss GIF load failed:", img.src);

        boss.appendChild(img);
    }

    const observer = new MutationObserver(attachDemon);
    observer.observe(document.body, { childList:true, subtree:true });

    attachDemon();
    window.addEventListener("load", attachDemon);
})();






