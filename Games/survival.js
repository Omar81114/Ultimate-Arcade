
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// =====================================
// SURVIVAL ARENA - GAME SETUP
// =====================================

const container = document.getElementById("game");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x75c6d0);
scene.fog = new THREE.Fog(0x75c6d0, 35, 95);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

// =====================================
// LIGHTING
// =====================================

scene.add(new THREE.HemisphereLight(0xc6f7ff, 0x355b3a, 2));

const sun = new THREE.DirectionalLight(0xfff0cf, 3);
sun.position.set(-25, 35, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -45;
sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45;
sun.shadow.camera.bottom = -45;
scene.add(sun);

// =====================================
// MATERIALS
// =====================================

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x477d53, roughness: 1 }),
  grassLight: new THREE.MeshStandardMaterial({ color: 0x62975b, roughness: 1 }),
  sand: new THREE.MeshStandardMaterial({ color: 0xd6bd83, roughness: 1 }),
  water: new THREE.MeshStandardMaterial({
    color: 0x168c9b,
    roughness: 0.3,
    metalness: 0.15
  }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x735039 }),
  leaves: new THREE.MeshStandardMaterial({ color: 0x276a4e }),
  leavesLight: new THREE.MeshStandardMaterial({ color: 0x4b9a61 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x778d89 }),
  gold: new THREE.MeshStandardMaterial({
    color: 0xffd15b,
    metalness: 0.65,
    roughness: 0.25,
    emissive: 0x684000
  }),
  glow: new THREE.MeshStandardMaterial({
    color: 0x5effdf,
    emissive: 0x20bda9,
    emissiveIntensity: 1.7
  })
};

// =====================================
// WORLD
// =====================================

// Ocean
const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  materials.water
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -2.1;
scene.add(ocean);

// Island base
const island = new THREE.Mesh(
  new THREE.CylinderGeometry(27, 31, 5, 48),
  materials.grass
);
island.position.y = -0.5;
island.receiveShadow = true;
scene.add(island);

// Island top
const islandTop = new THREE.Mesh(
  new THREE.CylinderGeometry(27, 27, 0.5, 48),
  materials.grassLight
);
islandTop.position.y = 1.9;
islandTop.receiveShadow = true;
scene.add(islandTop);

// Sandy paths
function makePath(x, z, width, length, rotation = 0) {
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    materials.sand
  );
  path.rotation.x = -Math.PI / 2;
  path.rotation.z = rotation;
  path.position.set(x, 2.17, z);
  scene.add(path);
}

makePath(0, 0, 5, 45, 0.3);
makePath(-8, 3, 18, 3, -0.35);
makePath(8, -8, 16, 3, 0.5);

// Decorative rocks
function makeRock(x, z, size) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(size, 0),
    materials.stone
  );
  rock.position.set(x, 2.1 + size * 0.4, z);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  rock.scale.y = 0.7;
  rock.castShadow = true;
  rock.receiveShadow = true;
  scene.add(rock);
}

for (let i = 0; i < 45; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 12 + Math.random() * 13;
  makeRock(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.35 + Math.random() * 0.7
  );
}

// Trees
function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.4, 2.5, 8),
    materials.trunk
  );
  trunk.position.y = 1.25;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(1.7 - i * 0.15, 2.4, 8),
      i === 1 ? materials.leavesLight : materials.leaves
    );
    leaves.position.y = 2.5 + i * 0.85;
    leaves.castShadow = true;
    tree.add(leaves);
  }

  tree.position.set(x, 2.15, z);
  tree.scale.setScalar(scale);
  scene.add(tree);
}

for (let i = 0; i < 35; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 11 + Math.random() * 13;
  makeTree(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.8 + Math.random() * 0.5
  );
}

// =====================================
// PLAYER
// =====================================

const player = new THREE.Group();

const bodyMaterial = new THREE.MeshStandardMaterial({
  color: 0xe9a65b,
  roughness: 0.7
});

const shirtMaterial = new THREE.MeshStandardMaterial({
  color: 0x1e7d76,
  roughness: 0.7
});

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 16, 16),
  bodyMaterial
);
head.position.y = 2.35;
player.add(head);

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.48, 0.8, 5, 12),
  shirtMaterial
);
body.position.y = 1.35;
body.castShadow = true;
player.add(body);

const legMaterial = new THREE.MeshStandardMaterial({ color: 0x263c55 });

const legs = [];

for (const x of [-0.22, 0.22]) {
  const leg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.13, 0.55, 4, 8),
    legMaterial
  );
  leg.position.set(x, 0.55, 0);
  player.add(leg);
  legs.push(leg);
}

player.position.set(0, 2.2, 0);
scene.add(player);

// Camera follows the player
camera.position.set(0, 10, 13);
camera.lookAt(player.position);

// =====================================
// GAME STATE
// =====================================

let lives = 3;
let coins = 0;
let gameRunning = true;
let speedBoost = 0;
let invulnerability = 0;
let equipped = "";
let bonusHeartUsed = false;

const keys = {};
const mobileKeys = {};

const enemies = [];
const coinObjects = [];
const speedObjects = [];
const worldLimit = 23;

let toastTimer;
let animationTime = 0;

// =====================================
// ENEMY CREATION
// =====================================

function createEnemy(x, z) {
  const enemy = new THREE.Group();

  const enemyMaterial = new THREE.MeshStandardMaterial({
    color: 0xc75c5c,
    roughness: 0.8
  });

  const enemyBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 16, 12),
    enemyMaterial
  );
  enemyBody.scale.y = 1.15;
  enemyBody.position.y = 0.95;
  enemyBody.castShadow = true;
  enemy.add(enemyBody);

  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x444444
  });

  for (const eyeX of [-0.25, 0.25]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      eyeMaterial
    );
    eye.position.set(eyeX, 1.15, -0.62);
    enemy.add(eye);
  }

  const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x182329 });

  for (const pupilX of [-0.25, 0.25]) {
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      pupilMaterial
    );
    pupil.position.set(pupilX, 1.15, -0.72);
    enemy.add(pupil);
  }

  enemy.position.set(x, 2.2, z);
  scene.add(enemy);

  enemies.push({
    mesh: enemy,
    knockback: 0,
    direction: new THREE.Vector3()
  });
}

createEnemy(-13, -9);
createEnemy(13, -11);
createEnemy(-15, 12);
createEnemy(14, 12);

// =====================================
// COINS
// =====================================

function createCoin(x, z) {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.14, 10, 20),
    materials.gold
  );

  coin.position.set(x, 3, z);
  coin.castShadow = true;
  scene.add(coin);

  coinObjects.push({
    mesh: coin,
    baseY: 3,
    collected: false
  });
}

function randomIslandPosition() {
  const angle = Math.random() * Math.PI * 2;
  const radius = 3 + Math.random() * 19;

  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius
  };
}

for (let i = 0; i < 24; i++) {
  const p = randomIslandPosition();
  createCoin(p.x, p.z);
}

// =====================================
// SPEED PICKUPS
// =====================================

function createSpeedPickup(x, z) {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.12, 10, 24),
    materials.glow
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42),
    materials.glow
  );
  group.add(crystal);

  group.position.set(x, 3, z);
  scene.add(group);

  speedObjects.push({
    mesh: group,
    active: true,
    timer: 0
  });
}

for (let i = 0; i < 3; i++) {
  const p = randomIslandPosition();
  createSpeedPickup(p.x, p.z);
}

// =====================================
// UI
// =====================================

const heartsUI = document.getElementById("hearts");
const coinsUI = document.getElementById("coins");
const gearUI = document.getElementById("gear");
const boostUI = document.getElementById("boost");
const shopPanel = document.getElementById("shopPanel");
const gameOverPanel = document.getElementById("gameOver");
const toast = document.getElementById("toast");

function updateUI() {
  heartsUI.textContent =
    "♥ ".repeat(Math.max(0, lives)) || "0";

  coinsUI.textContent = coins;
  document.getElementById("shopCoins").textContent = coins;

  gearUI.textContent = equipped
    ? equipped.toUpperCase()
    : "NONE";

  boostUI.textContent = speedBoost > 0
    ? speedBoost.toFixed(1) + "s"
    : "READY";

  document.querySelectorAll(".shop-item").forEach(button => {
    const prices = {
      shield: 5,
      axe: 10,
      boomerang: 15,
      staff: 20,
      armour: 25
    };

    button.disabled = coins < prices[button.dataset.item];
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function loseLife() {
  if (invulnerability > 0 || !gameRunning) return;

  if (equipped === "shield") {
    equipped = "";
    invulnerability = 1.4;
    showToast("SHIELD BLOCKED THE HIT!");
    updateUI();
    return;
  }

  lives--;
  invulnerability = 1.8;

  showToast("YOU LOST A LIFE!");

  updateUI();

  if (lives <= 0) {
    endGame();
  }
}

function endGame() {
  gameRunning = false;
  document.getElementById("finalCoins").textContent = coins;
  gameOverPanel.classList.remove("hidden");
}

// =====================================
// SHOP
// =====================================

const prices = {
  shield: 5,
  axe: 10,
  boomerang: 15,
  staff: 20,
  armour: 25
};

document.getElementById("shopButton").addEventListener("click", () => {
  if (gameRunning) shopPanel.classList.remove("hidden");
});

document.getElementById("closeShop").addEventListener("click", () => {
  shopPanel.classList.add("hidden");
});

document.querySelectorAll(".shop-item").forEach(button => {
  button.addEventListener("click", () => {
    const item = button.dataset.item;
    const price = prices[item];

    if (coins < price) {
      showToast("NOT ENOUGH COINS!");
      return;
    }

    if (item === "armour" && bonusHeartUsed) {
      showToast("YOU ALREADY BOUGHT ARMOUR!");
      return;
    }

    coins -= price;

    if (item === "armour") {
      bonusHeartUsed = true;
      lives++;
      showToast("BONUS HEART ADDED!");
    } else {
      equipped = item;
      showToast(item.toUpperCase() + " EQUIPPED!");
    }

    updateUI();
  });
});

// =====================================
// GEAR ABILITIES
// =====================================

function useGear() {
  if (!gameRunning || shopPanel.classList.contains("hidden") === false) return;

  if (!equipped) {
    showToast("VISIT THE SHOP TO GET GEAR!");
    return;
  }

  if (equipped === "shield") {
    showToast("SHIELD IS READY FOR ONE HIT!");
    return;
  }

  const range = equipped === "staff" ? 13 : 6;
  let affected = 0;

  enemies.forEach(enemy => {
    const distance = player.position.distanceTo(enemy.mesh.position);

    if (distance < range) {
      const direction = new THREE.Vector3()
        .subVectors(enemy.mesh.position, player.position)
        .setY(0)
        .normalize();

      enemy.knockback = equipped === "staff" ? 2.5 : 1.8;
      enemy.direction.copy(direction);
      affected++;
    }
  });

  if (affected > 0) {
    showToast("GEAR ACTIVATED!");
  } else {
    showToast("NO ENEMIES IN RANGE!");
  }
}

// =====================================
// INPUT
// =====================================

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  keys[key] = true;

  if (key === " " || key === "spacebar") {
    event.preventDefault();
    if (!event.repeat) useGear();
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

document.querySelectorAll(".mobile-controls button").forEach(button => {
  const move = button.dataset.move;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    mobileKeys[move] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(name => {
    button.addEventListener(name, () => {
      mobileKeys[move] = false;
    });
  });
});

// =====================================
// RESTART
// =====================================

document.getElementById("restartButton").addEventListener("click", () => {
  window.location.reload();
});

// =====================================
// PLAYER MOVEMENT
// =====================================

const playerDirection = new THREE.Vector3();

function updatePlayer(delta) {
  let x = 0;
  let z = 0;

  if (keys["w"] || keys["arrowup"] || mobileKeys.up) z -= 1;
  if (keys["s"] || keys["arrowdown"] || mobileKeys.down) z += 1;
  if (keys["a"] || keys["arrowleft"] || mobileKeys.left) x -= 1;
  if (keys["d"] || keys["arrowright"] || mobileKeys.right) x += 1;

  playerDirection.set(x, 0, z);

  if (playerDirection.length() > 0) {
    playerDirection.normalize();

    const sprinting = keys["shift"];
    const baseSpeed = sprinting ? 9 : 6;
    const speed = speedBoost > 0 ? baseSpeed * 1.7 : baseSpeed;

    player.position.addScaledVector(playerDirection, speed * delta);

    player.rotation.y = Math.atan2(
      playerDirection.x,
      playerDirection.z
    );

    animationTime += delta * 10;
    legs[0].rotation.x = Math.sin(animationTime) * 0.6;
    legs[1].rotation.x = -Math.sin(animationTime) * 0.6;
    body.position.y = 1.35 + Math.abs(Math.sin(animationTime)) * 0.08;
  } else {
    legs.forEach(leg => leg.rotation.x = 0);
    body.position.y = 1.35;
  }

  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -worldLimit,
    worldLimit
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -worldLimit,
    worldLimit
  );

  if (speedBoost > 0) {
    speedBoost -= delta;
    if (speedBoost <= 0) {
      speedBoost = 0;
      showToast("SPEED BOOST ENDED");
    }
  }

  if (invulnerability > 0) {
    invulnerability -= delta;
    player.visible = Math.floor(invulnerability * 10) % 2 === 0;
  } else {
    player.visible = true;
  }
}

// =====================================
// ENEMY AI
// =====================================

function updateEnemies(delta) {
  enemies.forEach(enemy => {
    const distance = enemy.mesh.position.distanceTo(player.position);

    if (enemy.knockback > 0) {
      enemy.mesh.position.addScaledVector(
        enemy.direction,
        9 * delta
      );

      enemy.knockback -= delta;
    } else if (distance < 14) {
      const direction = new THREE.Vector3()
        .subVectors(player.position, enemy.mesh.position)
        .setY(0)
        .normalize();

      enemy.mesh.position.addScaledVector(direction, 2.8 * delta);
      enemy.mesh.rotation.y = Math.atan2(direction.x, direction.z);
    }

    enemy.mesh.position.x = THREE.MathUtils.clamp(
      enemy.mesh.position.x,
      -worldLimit,
      worldLimit
    );

    enemy.mesh.position.z = THREE.MathUtils.clamp(
      enemy.mesh.position.z,
      -worldLimit,
      worldLimit
    );

    enemy.mesh.position.y = 2.2 + Math.sin(Date.now() * 0.004) * 0.08;

    if (distance < 1.45) {
      loseLife();

      const push = new THREE.Vector3()
        .subVectors(enemy.mesh.position, player.position)
        .setY(0)
        .normalize();

      enemy.mesh.position.addScaledVector(push, 2);
    }
  });
}

// =====================================
// COLLECTIBLES
// =====================================

function updateCollectibles(delta) {
  coinObjects.forEach(coin => {
    if (coin.collected) return;

    coin.mesh.rotation.y += delta * 2.5;
    coin.mesh.position.y = coin.baseY + Math.sin(Date.now() * 0.003 + coin.mesh.position.x) * 0.2;

    if (coin.mesh.position.distanceTo(player.position) < 1.5) {
      coin.collected = true;
      scene.remove(coin.mesh);
      coins++;
      updateUI();
      showToast("+1 COIN");

      setTimeout(() => {
        if (!gameRunning) return;
        const p = randomIslandPosition();
        createCoin(p.x, p.z);
      }, 4000);
    }
  });

  speedObjects.forEach(pickup => {
    if (pickup.active) {
      pickup.mesh.rotation.y += delta * 1.5;
      pickup.mesh.position.y = 3 + Math.sin(Date.now() * 0.004) * 0.25;

      if (pickup.mesh.position.distanceTo(player.position) < 1.8) {
        pickup.active = false;
        pickup.mesh.visible = false;
        speedBoost = 7;
        showToast("SPEED BOOST! 7 SECONDS");
        updateUI();

        setTimeout(() => {
          if (!gameRunning) return;
          const p = randomIslandPosition();
          pickup.mesh.position.set(p.x, 3, p.z);
          pickup.mesh.visible = true;
          pickup.active = true;
        }, 9000);
      }
    }
  });
}

// =====================================
// CAMERA
// =====================================

function updateCamera(delta) {
  const targetPosition = new THREE.Vector3(
    player.position.x,
    player.position.y + 8,
    player.position.z + 12
  );

  camera.position.lerp(targetPosition, 1 - Math.pow(0.001, delta));
  camera.lookAt(
    player.position.x,
    player.position.y + 0.8,
    player.position.z
  );
}

// =====================================
// GAME LOOP
// =====================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);

  if (gameRunning) {
    updatePlayer(delta);
    updateEnemies(delta);
    updateCollectibles(delta);
    updateCamera(delta);
  }

  renderer.render(scene, camera);
}

updateUI();
animate();

// =====================================
// RESIZE
// =====================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
