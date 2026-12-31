const player = document.getElementById("player");
const enemy = document.getElementById("enemy");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");
const healthBar = document.getElementById("playerHealth");
const scoreDisplay = document.getElementById("score");

const keys = {};

let running = false;
let x = 12;
let y = 0;
let velocityY = 0;
let health = 100;
let score = 0;
let enemyX = 78;
let facing = 1;
let attacking = false;
let attackCooldown = 0;
let invulnerable = 0;
let lastTime = 0;

const gravity = 0.65;
const jumpPower = 14;
const speed = 0.55;

function updatePlayer() {
    player.style.left = x + "%";
    player.style.bottom = `calc(9% + ${y}px)`;
    player.style.transform =
        `scaleX(${facing}) ${attacking ? "scale(1.15)" : ""}`;
}

function updateEnemy() {
    enemy.style.right = (100 - enemyX) + "%";
}

function updateHealth() {
    healthBar.style.width = Math.max(0, health) + "%";
}

function updateScore() {
    scoreDisplay.textContent = "SCORE: " + score;
}

function startGame() {
    running = true;
    x = 12;
    y = 0;
    velocityY = 0;
    health = 100;
    score = 0;
    enemyX = 78;
    facing = 1;
    attacking = false;
    attackCooldown = 0;
    invulnerable = 0;

    message.style.display = "none";

    updateHealth();
    updateScore();
    updatePlayer();
    updateEnemy();

    lastTime = performance.now();
    requestAnimationFrame(loop);
}

function endGame() {
    running = false;

    message.innerHTML = `
        <h1>GAME OVER</h1>
        <p>YOUR SCORE: ${score}</p>
        <button id="restartButton">PLAY AGAIN</button>
    `;

    message.style.display = "flex";

    document.getElementById("restartButton")
        .addEventListener("click", startGame);
}

function jump() {
    if (!running) return;

    if (y <= 0) {
        velocityY = jumpPower;
    }
}

function attack() {
    if (!running || attackCooldown > 0) return;

    attacking = true;
    attackCooldown = 450;

    if (Math.abs(x - enemyX) < 19) {
        score += 10;
        enemyX = 82;
        updateScore();
        updateEnemy();
    }

    setTimeout(() => {
        attacking = false;
        updatePlayer();
    }, 220);
}

function damagePlayer() {
    if (invulnerable > 0) return;

    health -= 10;
    invulnerable = 1000;
    updateHealth();

    player.style.opacity = "0.4";

    setTimeout(() => {
        player.style.opacity = "1";
    }, 180);

    if (health <= 0) endGame();
}

function loop(timestamp) {
    if (!running) return;

    const delta = Math.min(timestamp - lastTime, 40);
    lastTime = timestamp;

    const frame = delta / 16.67;

    if (keys["arrowright"] || keys["d"]) {
        x += speed * frame;
        facing = 1;
    }

    if (keys["arrowleft"] || keys["a"]) {
        x -= speed * frame;
        facing = -1;
    }

    x = Math.max(0, Math.min(88, x));

    if (y > 0 || velocityY > 0) {
        velocityY -= gravity * frame;
        y += velocityY * frame;

        if (y <= 0) {
            y = 0;
            velocityY = 0;
        }
    }

    if (attackCooldown > 0) attackCooldown -= delta;
    if (invulnerable > 0) invulnerable -= delta;

    enemyX -= 0.025 * frame;

    if (enemyX < 5) enemyX = 85;

    if (Math.abs(x - enemyX) < 9 && y < 25) {
        damagePlayer();
    }

    updatePlayer();
    updateEnemy();

    requestAnimationFrame(loop);
}

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (["arrowleft", "arrowright", " ", "arrowup"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;

    if (!running) return;

    if (key === " " || key === "w" || key === "arrowup") {
        if (!event.repeat) jump();
    }

    if (key === "j") attack();

    if (key === "f") {
        if (!document.fullscreenElement) {
            document.getElementById("game").requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

startButton.addEventListener("click", startGame);

updatePlayer();
updateEnemy();
