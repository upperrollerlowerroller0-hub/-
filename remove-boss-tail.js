(function () {
    document.querySelectorAll(".demon-fire-tail").forEach(el => el.remove());

    const boss = document.getElementById("bossEnemy");
    if (boss) {
        boss.querySelectorAll(".demon-fire-tail").forEach(el => el.remove());
    }

    const styles = document.querySelectorAll("style");
    styles.forEach(style => {
        if (style.textContent.includes("@keyframes fireTailMove")) {
            style.remove();
        }
    });
})();
