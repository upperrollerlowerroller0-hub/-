(function () {
    if (document.getElementById("boss-burning-eyes-style")) return;

    const style = document.createElement("style");
    style.id = "boss-burning-eyes-style";

    style.textContent = `
        #bossEnemy .boss-demon-gif {
            filter:
                drop-shadow(0 0 5px #ff0000)
                drop-shadow(0 0 14px #ff2020);
        }

        #bossEnemy {
            animation: demonEyeGlow 1.4s ease-in-out infinite alternate;
        }

        @keyframes demonEyeGlow {
            from {
                filter: drop-shadow(0 0 10px #b00000);
            }
            to {
                filter:
                    drop-shadow(0 0 18px #ff0000)
                    drop-shadow(0 0 28px #ff4500);
            }
        }
    `;

    document.head.appendChild(style);
})();
