(function () {
    const boss = document.getElementById("bossEnemy");

    if (boss) {
        const wings = boss.querySelector(".demon-flame-wings");
        if (wings) wings.remove();
    }

    const style = document.getElementById("small-flame-wings-style");
    if (style) style.remove();

    const oldStyle = document.getElementById("flame-wings-style");
    if (oldStyle) oldStyle.remove();

    document.querySelectorAll(".demon-flame-wings").forEach(el => el.remove());

    console.log("Boss wings removed.");
})();
