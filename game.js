const player = document.getElementById("player");
const enemy = document.getElementById("enemy");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");
const healthBar = document.getElementById("playerHealth");
const scoreDisplay = document.getElementById("score");
const world = document.getElementById("world");
const game = document.getElementById("game");
const energyBar = document.getElementById("specialEnergy");
const comboDisplay = document.getElementById("comboDisplay");

const keys = {};

const SAMURAI_IDLE_IMAGE = "./samurai-idle.png";
const SAMURAI_ATTACK_IMAGE = "./samurai-attack-animation.gif";

function playSamuraiSpriteAnimation(sprite, action) {
 if (!sprite) return;

 if (sprite._samuraiAnimationTimer) {
  clearTimeout(sprite._samuraiAnimationTimer);
 }

 sprite.src = SAMURAI_ATTACK_IMAGE + "?play=" + Date.now();

 const duration = 3200;

 sprite._samuraiAnimationTimer = setTimeout(() => {
  sprite.src = SAMURAI_IDLE_IMAGE;
  sprite._samuraiAnimationTimer = null;
 }, duration);
}


function playLocalSamuraiAction(action) {
 if (window.FinTekkenCombat && typeof window.FinTekkenCombat.playSequence === "function") {
  window.FinTekkenCombat.playSequence(action);
 } else {
  playSamuraiSpriteAnimation(player, action);
 }
}
let running = false;
let samuraiPvpMode = false;
let spectatorMode = false;
let remoteSamurai = null;
let remoteSamuraiTarget = null;
let x = 12, y = 0, velocityY = 0;
let health = 100, score = 0;
let enemyX = 75, enemyHealth = 100;
let facing = 1;

let attacking = false;
let attackTimer = 0;
let attackCooldown = 0;
let attackHit = false;
let comboIndex = 0;
let comboWindow = 0;
let comboHits = 0;

let jumpsUsed = 0;
let dashTimer = 0;
let dashCooldown = 0;
let invulnerable = 0;
let dashInvulnerable = 0;

// SOFIA_PERFECT_EVADE_UPGRADE
let perfectEvadeSlowTimer = 0;
window.getCombatTimeScale = () => perfectEvadeSlowTimer > 0 ? 0.25 : 1;

let enemyStun = 0;
let enemyState = "idle";
let enemyStateTimer = 0;
let enemyAttackCooldown = 0;
let enemyFacing = -1;

let energy = 100;
let powerCooldown = 0;
let burstCooldown = 0;
let powerStrikeActive = false;
let projectiles = [];

let lastTime = 0;
let wasAirborne = false;

const gravity = 0.65;
const jumpPower = 14;
const speed = 0.55;
const dashSpeed = 1.65;

const effects = document.createElement("div");
effects.id = "effects";
effects.style.cssText =
 "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:8;";
world.appendChild(effects);

const effectStyle = document.createElement("style");

effectStyle.textContent = `
.slash-effect {
 position:absolute;width:125px;height:85px;
 border:10px solid #fff4a3;border-left-color:transparent;
 border-bottom-color:transparent;border-radius:50%;
 filter:drop-shadow(0 0 12px #ffb300) drop-shadow(0 0 25px #fff1a0);
 animation:slash .25s ease-out forwards;
}
@keyframes slash {
 from {opacity:1;transform:rotate(-55deg) scale(.35)}
 to {opacity:0;transform:rotate(65deg) scale(1.5)}
}
.particle {
 position:absolute;width:9px;height:9px;border-radius:50%;
 background:#ffd447;box-shadow:0 0 10px #ff8c00;
 animation:particle .55s ease-out forwards;
}
@keyframes particle {
 to {opacity:0;transform:translate(var(--dx),var(--dy)) scale(.1)}
}
.dust {
 position:absolute;width:12px;height:8px;border-radius:50%;
 background:rgba(210,220,235,.7);filter:blur(3px);
 animation:dustMove .5s ease-out forwards;
}
@keyframes dustMove {
 to {opacity:0;transform:translate(var(--dx),-35px) scale(2)}
}
.damage-text {
 position:absolute;color:#ffdf55;font-size:25px;font-weight:900;
 text-shadow:0 2px 5px #000,0 0 12px #ff6600;
 animation:damageFloat .8s ease-out forwards;
}
.damage-text.critical {
 color:#ff4444;font-size:32px;
 text-shadow:0 0 15px red,0 3px 5px #000;
}
@keyframes damageFloat {
 to {opacity:0;transform:translateY(-65px) scale(1.4)}
}
.death-effect {
 position:absolute;width:120px;height:120px;border:8px solid #ffdf55;
 border-radius:50%;box-shadow:0 0 25px rgba(255,210,60,.8);
 animation:deathBurst .5s ease-out forwards;
}
@keyframes deathBurst {
 to {opacity:0;transform:scale(2.2)}
}
.dash-trail {
 position:absolute;width:75px;height:100px;
 background:linear-gradient(90deg,transparent,rgba(70,180,255,.65),rgba(180,230,255,.25),transparent);
 filter:blur(7px) drop-shadow(0 0 12px #54baff);
 animation:dashTrail .25s forwards;
}
@keyframes dashTrail {
 to {opacity:0;transform:translateX(-45px) scaleX(1.7)}
}
.hit-ring {
 position:absolute;width:45px;height:45px;border:4px solid #fff5a0;
 border-radius:50%;box-shadow:0 0 18px #ffb300;
 animation:hitRing .3s ease-out forwards;
}
@keyframes hitRing {
 to {opacity:0;transform:scale(2.5)}
}
.enemy-warning {
 filter:brightness(1.8) drop-shadow(0 0 15px red) !important;
}
.enemy-stunned {
 filter:brightness(2) sepia(1) saturate(5) hue-rotate(-35deg) !important;
}
.enemy-health-box {
 position:absolute;left:50%;top:12px;transform:translateX(-50%);
 width:180px;height:13px;background:#21151b;
 border:1px solid #ff6666;border-radius:10px;overflow:hidden;
 z-index:20;pointer-events:none;
}
.enemy-health-fill {
 height:100%;width:100%;
 background:linear-gradient(90deg,#a90020,#ff4949);
 transition:width .15s;
}
.enemy-status {
 position:absolute;left:50%;top:29px;transform:translateX(-50%);
 color:#fff;font:bold 11px Arial;text-shadow:0 2px 4px #000;
 white-space:nowrap;z-index:20;pointer-events:none;
}
.energy-orb {
 position:absolute;width:25px;height:25px;border-radius:50%;
 background:radial-gradient(circle,#fff,#6ceaff 35%,#087bff 70%,transparent);
 box-shadow:0 0 15px #35bfff,0 0 30px #087bff;
 pointer-events:none;
}
.energy-explosion {
 position:absolute;width:100px;height:100px;border-radius:50%;
 border:8px solid #6ceaff;
 box-shadow:0 0 25px #00aaff, inset 0 0 25px #00aaff;
 animation:energyExplosion .45s ease-out forwards;
 pointer-events:none;
}
@keyframes energyExplosion {
 to {opacity:0;transform:scale(2.5)}
}
.power-flash {
 position:absolute;inset:0;background:rgba(255,205,70,.22);
 animation:powerFlash .25s forwards;pointer-events:none;
}
@keyframes powerFlash {
 to {opacity:0}
}
#game.shake {animation:cameraShake .18s linear}
@keyframes cameraShake {
 0%,100% {transform:translateX(0)}
 25% {transform:translateX(-6px)}
 75% {transform:translateX(6px)}
}
`;

document.head.appendChild(effectStyle);

const enemyUI = document.createElement("div");
enemyUI.innerHTML = `
 <div class="enemy-health-box">
  <div class="enemy-health-fill"></div>
 </div>
 <div class="enemy-status">SLIME</div>
`;
enemyUI.style.cssText =
 "position:absolute;inset:0;pointer-events:none;z-index:20;display:none;";
world.appendChild(enemyUI);

const enemyHealthFill =
 enemyUI.querySelector(".enemy-health-fill");
const enemyStatus =
 enemyUI.querySelector(".enemy-status");

let lastPlayerLeft = null;
let lastPlayerBottom = null;
let lastPlayerTransform = null;
let lastEnemyLeft = null;
let lastEnemyTransform = null;

function ensureRemoteSamurai() {
 if (remoteSamurai && remoteSamurai.isConnected) return remoteSamurai;

 remoteSamurai = document.createElement("img");
 remoteSamurai.id = "remoteSamurai";
 remoteSamurai.src = "./samurai-animations-clean/idle-01.png";
 remoteSamurai.alt = "Opponent Samurai";
 remoteSamurai.draggable = false;
 remoteSamurai.style.cssText =
  "position:absolute;width:clamp(120px,17vw,230px);height:auto;left:75%;bottom:9%;z-index:7;pointer-events:none;transform:scaleX(-1);";
 world.appendChild(remoteSamurai);
 return remoteSamurai;
}

window.getSamuraiLocalState = () => {
 const moving = !!(
  keys["arrowright"] || keys["d"] ||
  keys["arrowleft"] || keys["a"]
 );
 return {
  x, y, facing, moving,
  sprinting: moving && !!keys["shift"],
  guarding: false
 };
};

window.setSamuraiSpectatorMode = enabled => {
 spectatorMode = !!enabled;
 for (const k in keys) keys[k] = false;
 attacking = false;
 attackTimer = 0;
 powerStrikeActive = false;
 velocityY = 0;
 dashTimer = 0;
 if (spectatorMode) {
  samuraiPvpMode = true;
  enemy.style.display = "none";
  ensureRemoteSamurai();
 }
};

window.setSamuraiSpectatorState = (sx, sy, sf, movement = {}) => {
 if (!spectatorMode || !Number.isFinite(sx) ||
     !Number.isFinite(sy) || ![-1,1].includes(sf)) return;
 x = Math.max(0, Math.min(88, sx));
 y = Math.max(0, Math.min(500, sy));
 facing = sf;
 updatePlayer();
};

window.setSamuraiPvpSpawn = (spawnX, spawnFacing) => {
 if (!Number.isFinite(spawnX) || ![-1,1].includes(spawnFacing)) return;
 x = Math.max(0, Math.min(88, spawnX));
 facing = spawnFacing;
 updatePlayer();
};

window.playSamuraiRemoteAttack = action => {
 if (!samuraiPvpMode || !remoteSamurai || !["J","K","Q"].includes(action)) return;
 const sprite = remoteSamurai;
 const combat = window.FinTekkenCombat;
 if (combat && typeof combat.playRemoteSequence === "function") {
  combat.playRemoteSequence(action);
 }
 const duration = action === "J" ? 180 : action === "K" ? 320 : 420;
 const direction = remoteSamuraiTarget?.facing || -1;
 if (combat && typeof combat.setRemoteFacing === "function") {
  combat.setRemoteFacing(direction);
 }
 sprite.animate([
  { translate: "0px 0px" },
  { translate: `${direction * -18}px 0px`, offset: 0.35 },
  { translate: `${direction * 5}px 0px`, offset: 0.65 },
  { translate: "0px 0px" }
 ], { duration, easing: "ease-out" });
};

window.setSamuraiRemoteState = (rx, ry, rf, movement = {}) => {
 if (!samuraiPvpMode || !Number.isFinite(rx) ||
     !Number.isFinite(ry) || ![-1,1].includes(rf) ||
     !movement || typeof movement !== "object") return;

 const moving = movement.moving === true;
 const sprinting = movement.sprinting === true;
 const guarding = movement.guarding === true;
 remoteSamuraiTarget = { x: rx, y: ry, facing: rf, moving, sprinting, guarding };
 const sprite = ensureRemoteSamurai();

 sprite.style.left = rx + "%";
 sprite.style.bottom = `calc(9% + ${ry}px)`;
 sprite.style.transform = `scaleX(${rf})`;
 const combat = window.FinTekkenCombat;
 if (combat && typeof combat.setRemoteFacing === "function") combat.setRemoteFacing(rf);
 if (combat && typeof combat.setRemoteMovement === "function") {
  combat.setRemoteMovement(moving, sprinting, guarding);
 }
};

window.setSamuraiPvpMode = enabled => {
 samuraiPvpMode = !!enabled;
 enemy.style.display = "none";
 enemy.style.opacity = "1";

 if (samuraiPvpMode) {
  ensureRemoteSamurai();
 } else if (remoteSamurai) {
  remoteSamurai.remove();
  remoteSamurai = null;
  remoteSamuraiTarget = null;
 }
};

window.applySamuraiPvpHealth = hp => {
 if (!Number.isFinite(hp)) return;
 health = Math.max(0, Math.min(100, hp));
 updateHealth();
};

window.applySamuraiPvpKnockback = amount => {
 if (!Number.isFinite(amount)) return;
 x = Math.max(0, Math.min(88, x + amount));
 updatePlayer();
};
function updatePlayer() {
 const left = x + "%";
 const bottom = `calc(9% + ${y}px)`;
 const transform = `scaleX(${facing}) ${attacking ? "scale(1.12)" : ""}`;

 const moving = !!(
  keys["arrowright"] || keys["d"] ||
  keys["arrowleft"] || keys["a"]
 );
 const sprinting = moving && !!keys["shift"];
 if (window.FinTekkenCombat) {
  window.FinTekkenCombat.setMovement(moving, sprinting);
 }

 player.style.setProperty("--samurai-attack-x", (facing * 12) + "px");
 player.classList.toggle("tekken-walking", moving);
 player.classList.toggle("tekken-running", sprinting);
 player.classList.toggle("tekken-attacking", attacking);

 if (left !== lastPlayerLeft) {
  player.style.left = left;
  lastPlayerLeft = left;
 }
 if (bottom !== lastPlayerBottom) {
  player.style.bottom = bottom;
  lastPlayerBottom = bottom;
 }
 if (transform !== lastPlayerTransform) {
  player.style.transform = transform;
  lastPlayerTransform = transform;
 }
}

function updateEnemy() {
 const left = enemyX + "%";
 const transform = `scaleX(${enemyFacing})`;

 if (left !== lastEnemyLeft) {
  enemy.style.left = left;
  lastEnemyLeft = left;
 }
 if (transform !== lastEnemyTransform) {
  enemy.style.transform = transform;
  lastEnemyTransform = transform;
 }
}

function updateHealth() {
 healthBar.style.width = Math.max(0, health) + "%";
}

function updateScore() {
 scoreDisplay.textContent = "SCORE: " + score;
}

function updateEnemyHealth() {
 enemyHealthFill.style.width = Math.max(0, enemyHealth) + "%";
}

function updateEnergy() {
 if (energyBar) energyBar.style.width = energy + "%";
}

function updateCombo() {
 if (comboDisplay) {
  comboDisplay.textContent = "COMBO: " + comboHits;
 }
}

function setEnemyState(state, duration = 0) {
 enemyState = state;
 enemyStateTimer = duration;

 const labels = {
  idle: "SLIME",
  chase: "SLIME - CHASING",
  windup: "SLIME - ATTACKING!",
  lunge: "SLIME - ATTACK!",
  recover: "SLIME - RECOVERING",
  stunned: "SLIME - STUNNED"
 };

 enemyStatus.textContent = labels[state] || "SLIME";
 enemy.classList.toggle("enemy-warning", state === "windup");
 enemy.classList.toggle("enemy-stunned", state === "stunned");
}

function positionEffect(element, px, py) {
 element.style.left = px + "%";
 element.style.bottom = `calc(9% + ${py}px)`;
}

function removeLater(element, delay) {
 setTimeout(() => element.remove(), delay);
}

function createParticles(px, py, count = 12, color = "#ffd447") {
 count = Math.min(count, 10);
 for (let i = 0; i < count; i++) {
  const p = document.createElement("div");
  p.className = "particle";
  p.style.left = px + "%";
  p.style.bottom = `calc(9% + ${py}px)`;
  p.style.background = color;
  p.style.boxShadow = `0 0 12px ${color}`;
  p.style.setProperty("--dx", (Math.random()*140-70)+"px");
  p.style.setProperty("--dy", (Math.random()*120-60)+"px");
  effects.appendChild(p);
  removeLater(p, 600);
 }
}

function createDust(px, py, count = 7) {
 for (let i = 0; i < count; i++) {
  const d = document.createElement("div");
  d.className = "dust";
  d.style.left = px + "%";
  d.style.bottom = `calc(9% + ${py}px)`;
  d.style.setProperty("--dx", (Math.random()*100-50)+"px");
  effects.appendChild(d);
  removeLater(d, 550);
 }
}

function createSlash() {
 const s = document.createElement("div");
 s.className = "slash-effect";
 positionEffect(s, x + (facing === 1 ? 8 : -5), y + 55);
 s.style.transform = `scaleX(${facing})`;
 effects.appendChild(s);
 removeLater(s, 300);
}

function showDamage(px, py, amount, critical = false) {
 const t = document.createElement("div");
 t.className = critical ? "damage-text critical" : "damage-text";
 t.textContent = critical ? "CRITICAL -" + amount : "-" + amount;
 positionEffect(t, px, py + 70);
 effects.appendChild(t);
 removeLater(t, 850);
}

function createHitRing(px, py) {
 const r = document.createElement("div");
 r.className = "hit-ring";
 positionEffect(r, px, py);
 effects.appendChild(r);
 removeLater(r, 350);
}

function createDeathEffect(px) {
 const b = document.createElement("div");
 b.className = "death-effect";
 positionEffect(b, px, 55);
 effects.appendChild(b);
 createParticles(px, 70, 24, "#ffdf55");
 createParticles(px, 70, 12, "#8aff91");
 removeLater(b, 550);
}

let lastDashTrailAt = 0;

function createDashTrail() {
 const now = performance.now();
 if (now - lastDashTrailAt < 70) return;
 lastDashTrailAt = now;

 const t = document.createElement("div");
 t.className = "dash-trail";
 positionEffect(t, x, y + 10);
 effects.appendChild(t);
 removeLater(t, 280);
}

function shakeScreen() {
 game.classList.remove("shake");
 void game.offsetWidth;
 game.classList.add("shake");
}

function flashScreen() {
 const f = document.createElement("div");
 f.className = "power-flash";
 game.appendChild(f);
 removeLater(f, 300);
}

function startGame() {
 running = true;
 enemy.style.display = "none";

 x = 12; y = 0; velocityY = 0;
 health = 100; score = 0;
 enemyX = 75; enemyHealth = 100;
 facing = 1; enemyFacing = -1;

 attacking = false;
 attackTimer = 0;
 attackCooldown = 0;
 attackHit = false;
 comboIndex = 0;
 comboWindow = 0;
 comboHits = 0;

 jumpsUsed = 0;
 dashTimer = 0;
 dashCooldown = 0;
 invulnerable = 0;

 enemyStun = 0;
 enemyAttackCooldown = 500;

 energy = 100;
 powerCooldown = 0;
 burstCooldown = 0;
 powerStrikeActive = false;
 projectiles = [];

 wasAirborne = false;

 for (const k in keys) keys[k] = false;

 effects.innerHTML = "";
 message.style.display = "none";
 player.style.opacity = "1";
 enemy.style.opacity = "1";
 enemy.style.filter = "";

 setEnemyState("idle");

 updateEnemyHealth();
 updateHealth();
 updateScore();
 updateEnergy();
 updateCombo();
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

window.showSamuraiPvpResult = (winnerName, detail, onRematch) => {
 running = false;
 message.replaceChildren();

 const title = document.createElement("h1");
 title.textContent = winnerName;

 const subtitle = document.createElement("p");
 subtitle.textContent = detail;

 const button = document.createElement("button");
 button.id = "pvpRematchButton";
 button.textContent = "REQUEST REMATCH";
 button.addEventListener("click", () => {
  button.disabled = true;
  button.textContent = "WAITING FOR OPPONENT...";
  if (typeof onRematch === "function") onRematch();
 });

 message.append(title, subtitle, button);
 message.style.display = "flex";
};

window.restartSamuraiGame = () => {
 window.setSamuraiPvpMode(true);
 startGame();
};
function jump() {
 if (!running || jumpsUsed >= 2) return;

 velocityY = jumpsUsed === 0 ? jumpPower : jumpPower * .92;
 jumpsUsed++;

 createParticles(x + 4, y + 5, 5, "#9cdeff");

 if (jumpsUsed === 2) {
  createParticles(x + 4, y + 35, 8, "#ffffff");
 }
}

function dash() {
 if (!running || dashCooldown > 0) return;

 dashTimer = 170;
 dashCooldown = 850;
 invulnerable = Math.max(invulnerable, 220);
dashInvulnerable = 220;

 createDashTrail();
 createParticles(x + 4, y + 35, 8, "#64caff");
}

function attack() {
 if (!running || attackCooldown > 0) return;

 comboIndex = comboWindow > 0
  ? (comboIndex >= 3 ? 1 : comboIndex + 1)
  : 1;

 attacking = true;
 attackHit = false;
 attackTimer = 0;
 playLocalSamuraiAction("J");
 attackCooldown = 300;
 comboWindow = 650;

 createSlash();

 if (comboIndex === 3) {
  createParticles(x + (facing === 1 ? 12 : -5), y + 65, 10, "#ffdf55");
 }

 updatePlayer();
}

function damageEnemy(amount, critical = false, range = 19) {
 if (attackHit) return false;

 const distance = enemyX - x;
 const correctDirection =
  (facing === 1 && distance >= -3) ||
  (facing === -1 && distance <= 3);

 if (Math.abs(distance) >= range || !correctDirection || y >= 75) {
  return false;
 }

 attackHit = true;

 enemyHealth -= amount;
 enemyStun = 420;
 setEnemyState("stunned", 420);

 createParticles(enemyX + 4, 65, 14, "#ff5252");
 createHitRing(enemyX + 4, 70);
 showDamage(enemyX, 65, amount, critical);
 shakeScreen();

 comboHits++;
 updateCombo();

 enemyX += facing * (critical ? 9 : 4);
 enemyX = Math.max(0, Math.min(88, enemyX));

 if (enemyHealth <= 0) {
  createDeathEffect(enemyX);

  score += 100 + comboHits * 5;
  enemyHealth = 100;
  enemyX = x < 45 ? 82 : 5;
  enemyStun = 700;
  enemyAttackCooldown = 1000;

  setEnemyState("stunned", 700);
  updateScore();
 }

 updateEnemyHealth();
 updateEnemy();

 return true;
}

function powerStrike() {
 if (!running || powerCooldown > 0 || energy < 25) return;

 energy -= 25;
 powerCooldown = 850;

 attacking = true;
 attackHit = false;
 attackTimer = 120;
 playLocalSamuraiAction("K");
 attackCooldown = 350;

 createSlash();
 createParticles(x + facing * 12, y + 65, 20, "#ffb52e");

 flashScreen();
 shakeScreen();

 if (samuraiPvpMode) {
  attackHit = true;
  if (window.F4TPvP && window.F4TPvP.active) {
   window.F4TPvP.requestAttack("K");
  }
 } else {
  const hit = damageEnemy(65, true, 25);
  if (!hit) attackHit = false;
 }

 updateEnergy();
 updatePlayer();
}

function energyBurst() {
 if (!running || burstCooldown > 0 || energy < 35) return;

 energy -= 35;
 burstCooldown = 1200;
 playLocalSamuraiAction("Q");

 if (samuraiPvpMode && window.F4TPvP && window.F4TPvP.active) {
  window.F4TPvP.requestAttack("Q");
 }

 const orb = document.createElement("div");
 orb.className = "energy-orb";

 positionEffect(orb, x + facing * 8, y + 65);
 effects.appendChild(orb);

 projectiles.push({
  element: orb,
  px: x + facing * 8,
  py: y + 65,
  direction: facing,
  speed: 0.65,
  life: 1500
 });

 createParticles(x + facing * 8, y + 65, 15, "#56dfff");
 flashScreen();
 updateEnergy();
}

function updateProjectiles(delta) {
 for (let i = projectiles.length - 1; i >= 0; i--) {
  const p = projectiles[i];

  p.px += p.direction * p.speed * delta / 16.67;
  p.life -= delta;

  p.element.style.left = p.px + "%";

  if (samuraiPvpMode) {
   if (p.life <= 0 || p.px < -5 || p.px > 105) {
    p.element.remove();
    projectiles.splice(i, 1);
   }
   continue;
  }

  const distance = Math.abs(p.px - enemyX);

  if (!samuraiPvpMode && distance < 7 && p.life > 0) {
   const explosion = document.createElement("div");
   explosion.className = "energy-explosion";
   positionEffect(explosion, enemyX + 2, p.py - 20);
   effects.appendChild(explosion);
   removeLater(explosion, 500);

   enemyHealth -= 45;
   enemyStun = 650;
   setEnemyState("stunned", 650);

   createParticles(enemyX + 4, 65, 22, "#51dcff");
   createHitRing(enemyX + 4, 70);
   showDamage(enemyX, 65, 45, true);

   comboHits += 2;
   score += 20;
   updateCombo();
   updateScore();

   enemyX += p.direction * 6;
   enemyX = Math.max(0, Math.min(88, enemyX));

   if (enemyHealth <= 0) {
    createDeathEffect(enemyX);
    score += 100;
    enemyHealth = 100;
    enemyX = x < 45 ? 82 : 5;
    enemyStun = 700;
    enemyAttackCooldown = 1000;
   }

   updateEnemyHealth();
   shakeScreen();

   p.element.remove();
   projectiles.splice(i, 1);
   continue;
  }

  if (p.life <= 0 || p.px < -5 || p.px > 105) {
   p.element.remove();
   projectiles.splice(i, 1);
  }
 }
}

function damagePlayer(amount = 10, bossHit = false) {
 if ((invulnerable > 0 && !bossHit) || !running) return;

 health -= amount;
 invulnerable = 1100;
 updateHealth();

 createParticles(x + 4, y + 65, 8, "#ff5555");
 createHitRing(x + 4, y + 50);

 player.style.opacity = "0.4";

 setTimeout(() => {
  if (player.isConnected && running && invulnerable > 0) {
   player.style.opacity = "1";
  }
 }, 200);

 shakeScreen();

 if (health <= 0) endGame();
}

window.damagePlayer = damagePlayer;
window.isSamuraiDodging = () => dashInvulnerable > 0;

window.triggerPerfectEvade = () => {
    perfectEvadeSlowTimer = 500;

    const p = player.getBoundingClientRect();
    const ring = document.createElement("div");
    ring.style.cssText = `position:fixed;left:${p.left + p.width / 2}px;top:${p.top + p.height / 2}px;width:20px;height:20px;border:4px solid #55eaff;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 18px #00cfff, inset 0 0 12px #00cfff;z-index:99999;pointer-events:none;`;
    document.body.appendChild(ring);
    ring.animate(
        [{width:"20px",height:"20px",opacity:1},{width:"190px",height:"190px",opacity:0}],
        {duration:550,easing:"ease-out",fill:"forwards"}
    );
    setTimeout(() => ring.remove(), 600);
};

// Live dodge cooldown meter
const dodgeMeter = document.createElement("div");
dodgeMeter.id = "dodgeCooldownMeter";
dodgeMeter.style.cssText = "position:absolute;top:82px;right:18px;width:125px;height:9px;background:#101b2a;border:1px solid #4bdcff;border-radius:8px;overflow:hidden;z-index:1000;";
const dodgeFill = document.createElement("div");
dodgeFill.style.cssText = "width:100%;height:100%;background:linear-gradient(90deg,#087dff,#62efff);transition:width .05s linear;";
dodgeMeter.appendChild(dodgeFill);
const dodgeLabel = document.createElement("div");
dodgeLabel.textContent = "SHIFT DODGE";
dodgeLabel.style.cssText = "position:absolute;top:94px;right:18px;color:#80eaff;font:bold 10px Arial;letter-spacing:1px;z-index:1000;";
if (document.getElementById("hud")) {
    document.getElementById("hud").append(dodgeMeter, dodgeLabel);
} else {
    document.getElementById("game").append(dodgeMeter, dodgeLabel);
}

function updateEnemyAI(frame, delta) {
 const distance = x - enemyX;
 const absDistance = Math.abs(distance);

 enemyFacing = distance >= 0 ? 1 : -1;

 if (enemyStun > 0) {
  enemyStun -= delta;
  setEnemyState("stunned");
  return;
 }

 if (enemyAttackCooldown > 0) {
  enemyAttackCooldown -= delta;
 }

 if (enemyStateTimer > 0) {
  enemyStateTimer -= delta;
 }

 if (enemyState === "windup") {
  if (enemyStateTimer <= 0) {
   setEnemyState("lunge", 250);
   enemyX += enemyFacing * 4;
   enemyX = Math.max(0, Math.min(88, enemyX));
   createParticles(enemyX + 4, 25, 8, "#ff6655");
  }
  return;
 }

 if (enemyState === "lunge") {
  if (absDistance < 12 && y < 35) {
   damagePlayer();
   setEnemyState("recover", 750);
   enemyAttackCooldown = 1400;
   return;
  }

  if (enemyStateTimer <= 0) {
   setEnemyState("recover", 650);
  }
  return;
 }

 if (enemyState === "recover") {
  if (enemyStateTimer <= 0) setEnemyState("chase");
  return;
 }

 if (absDistance > 13) {
  setEnemyState("chase");
  enemyX += enemyFacing * .15 * frame;
 } else if (absDistance > 8) {
  setEnemyState("chase");
  enemyX += enemyFacing * .07 * frame;
 } else if (enemyAttackCooldown <= 0 && y < 45) {
  setEnemyState("windup", 520);
 } else {
  setEnemyState("idle");
 }

 enemyX = Math.max(0, Math.min(88, enemyX));
}

function loop(timestamp) {
 if (!running) return;

 if (timestamp - lastTime < 1000 / 60) {
  requestAnimationFrame(loop);
  return;
 }

 const rawDelta = Math.min(timestamp - lastTime, 40);
lastTime = timestamp;
if (perfectEvadeSlowTimer > 0) {
 perfectEvadeSlowTimer = Math.max(0, perfectEvadeSlowTimer - rawDelta);
}
const delta = rawDelta * window.getCombatTimeScale();

 const frame = delta / 16.67;

 if (!spectatorMode) {
 if (keys["arrowright"] || keys["d"]) {
  if (dashTimer <= 0) x += (keys['shift'] ? speed * 1.65 : speed) * frame;
  facing = 1;
 }

 if (keys["arrowleft"] || keys["a"]) {
  if (dashTimer <= 0) x -= (keys['shift'] ? speed * 1.65 : speed) * frame;
  facing = -1;
 }

 if (dashTimer > 0) {
  x += facing * dashSpeed * frame;
  dashTimer -= delta;

  if (Math.random() > .5) createDashTrail();
 }

 x = Math.max(0, Math.min(88, x));

 const airborne = y > 0 || velocityY > 0;

 if (airborne) {
  velocityY -= gravity * frame;
  y += velocityY * frame;

  if (y <= 0) {
   y = 0;
   velocityY = 0;
   jumpsUsed = 0;

   if (wasAirborne) createDust(x + 4, 5, 12);
  }
 }

 wasAirborne = y > 0 || velocityY > 0;
 } else {
  for (const k in keys) keys[k] = false;
  attacking = false;
  powerStrikeActive = false;
  velocityY = 0;
  dashTimer = 0;
 }

 if (attacking) {
  attackTimer += delta;

  if (attackTimer >= 100 && !attackHit && !powerStrikeActive) {
   if (samuraiPvpMode) {
    attackHit = true;
    if (window.F4TPvP) window.F4TPvP.requestAttack("J");
   } else {
    damageEnemy([0,25,35,50][comboIndex] || 25,
     comboIndex === 3, 19);
   }
  }

  if (attackTimer >= 280) {
   attacking = false;
   powerStrikeActive = false;
  }
 }

 if (attackCooldown > 0) attackCooldown -= delta;
 if (comboWindow > 0) comboWindow -= delta;

 if (comboWindow <= 0) {
  comboIndex = 0;
  comboHits = 0;
  updateCombo();
 }

 if (dashCooldown > 0) dashCooldown -= delta;
if (dodgeFill) {
 dodgeFill.style.width = (Math.max(0, 1 - dashCooldown / 850) * 100) + "%";
 dodgeLabel.textContent = dashCooldown > 0 ? "DODGE RECHARGING" : "SHIFT DODGE READY";
 dodgeLabel.style.color = dashCooldown > 0 ? "#91a8c0" : "#80eaff";
}
 if (invulnerable > 0) invulnerable -= delta;
 if (dashInvulnerable > 0) dashInvulnerable -= delta;
 if (powerCooldown > 0) powerCooldown -= delta;
 if (burstCooldown > 0) burstCooldown -= delta;

 if (energy < 100) {
  energy = Math.min(100, energy + delta * .008);
  updateEnergy();
 }

 updateProjectiles(delta);
 if (!samuraiPvpMode) updateEnemyAI(frame, delta);

 updatePlayer();
 if (!samuraiPvpMode) updateEnemy();

 if (running) requestAnimationFrame(loop);
}

document.addEventListener("keydown", event => {
 const key = event.key.toLowerCase();

 if (["arrowleft","arrowright"," ","arrowup"].includes(key)) {
  event.preventDefault();
 }

 if (spectatorMode) {
  event.preventDefault();
  return;
 }

 keys[key] = true;

 if (!running) return;

 if ([" ","w","arrowup"].includes(key) && !event.repeat) jump();
 if (key === "j" && !event.repeat) attack();
 if (key === "shift" && !event.repeat) dash();
 if (key === "k" && !event.repeat) powerStrike();
 if (key === "q" && !event.repeat) energyBurst();

});

document.addEventListener("keyup", event => {
 if (spectatorMode) return;
 keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
 for (const k in keys) keys[k] = false;
});

startButton.addEventListener("click", startGame);

updatePlayer();
updateEnemy();
updateEnemyHealth();
updateEnergy();
updateCombo();
