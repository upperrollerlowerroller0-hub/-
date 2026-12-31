(function () {
    if (document.getElementById("boss-hellfire-style")) return;

    const style = document.createElement("style");
    style.id = "boss-hellfire-style";
    style.textContent = `
        #bossEnemy {
            filter:
                drop-shadow(0 0 8px #ff2020)
                drop-shadow(0 0 20px #b00000);
        }

        #bossEnemy .boss-demon-gif {
            filter:
                drop-shadow(0 0 8px #ff3030)
                drop-shadow(0 0 18px #ff0000);
            animation: bossHellfire 1.8s ease-in-out infinite alternate;
        }

        @keyframes bossHellfire {
            from {
                filter: drop-shadow(0 0 8px #ff3030);
            }
            to {
                filter:
                    drop-shadow(0 0 15px #ff0000)
                    drop-shadow(0 0 28px #ff4500);
            }
        }
    `;
    document.head.appendChild(style);
})();
