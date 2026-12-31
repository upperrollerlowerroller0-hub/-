// Upgrade: Multiple Villains + Level System + Badge HUD (No transform override)
(function () {
    const villains = [
        { level: 1, name: "SHADOW STALKER", badge: "BRONZE FANG", color: "#a855f7", filter: "brightness(0.82) hue-rotate(250deg) drop-shadow(0 0 12px #9333ea)", hp: 100 },
        { level: 2, name: "CINDER SLIME", badge: "EMBER CORE", color: "#fb923c", filter: "saturate(1.7) hue-rotate(-18deg) drop-shadow(0 0 14px #ea580c)", hp: 160 },
        { level: 3, name: "IRON GOLEM", badge: "STEEL TITAN", color: "#38bdf8", filter: "contrast(1.25) hue-rotate(185deg) drop-shadow(0 0 14px #0284c7)", hp: 220 },
        { level: 4, name: "HELL KNIGHT", badge: "CRIMSON BLADE", color: "#f43f5e", filter: "saturate(1.9) drop-shadow(0 0 16px #e11d48)", hp: 280 },
        { level: 5, name: "ABYSS DEMON", badge: "OVERLORD", color: "#facc15", filter: "brightness(1.15) contrast(1.2) drop-shadow(0 0 18px #eab308)", hp: 360 }
    ];

    let idx = 0;
    let hp = villains[0].hp;

    const oldHud = document.getElementById("villain-badge-hud");
    if (oldHud) oldHud.remove();

    const hud = document.createElement("div");
    hud.id = "villain-badge-hud";
    hud.style.cssText = `
        position: fixed;
        top: 48px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 14px;
        border-radius: 999px;
        background: rgba(10, 12, 20, 0.84);
        border: 1.5px solid #a855f7;
        color: #f8fafc;
        font-family: system-ui, sans-serif;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.8px;
        z-index: 9999;
        white-space: nowrap;
        pointer-events: none;
    `;
    document.body.appendChild(hud);

    function getBossTarget() {
        const imgs = Array.from(document.querySelectorAll("img"));
        return imgs.find(img => /demon|boss/i.test((img.alt || "") + " " + (img.src || "")));
    }

    function render() {
        const v = villains[idx];
        const pct = Math.max(0, Math.round((hp / v.hp) * 100));
        hud.style.borderColor = v.color;
        hud.innerHTML = `
            <span style="background:${v.color};color:#090d16;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:900;">LVL ${v.level}</span>
            <span style="color:${v.color};">${v.name}</span>
            <span style="opacity:0.85;border:1px solid ${v.color};padding:1px 6px;border-radius:6px;font-size:10px;">${v.badge}</span>
            <span style="color:#e2e8f0;">HP ${pct}%</span>
        `;

        const boss = getBossTarget();
        if (boss && !boss.classList.contains("enemy-dead-anim")) {
            boss.style.filter = v.filter;
        }
    }

    function levelUpFlash(v) {
        const banner = document.createElement("div");
        banner.textContent = `LEVEL ${v.level} • ${v.name} [${v.badge}]`;
        banner.style.cssText = `
            position: fixed;
            top: 104px;
            left: 50%;
            transform: translateX(-50%);
            padding: 6px 16px;
            border-radius: 8px;
            background: rgba(0, 0, 0, 0.88);
            border: 1px solid ${v.color};
            color: ${v.color};
            font-family: system-ui, sans-serif;
            font-weight: 900;
            font-size: 13px;
            letter-spacing: 1.2px;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(banner);
        setTimeout(() => banner.remove(), 1400);
    }

    render();

    window.addEventListener("keydown", function (e) {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        const dmg = k === "j" ? 22 : k === "k" ? 52 : k === "q" ? 95 : 0;
        if (!dmg) return;

        hp -= dmg;
        if (hp <= 0) {
            idx = (idx + 1) % villains.length;
            const nextV = villains[idx];
            hp = nextV.hp;
            levelUpFlash(nextV);
        }
        render();
    });
})();


