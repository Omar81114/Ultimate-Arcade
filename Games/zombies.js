
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ========================================
// SCENE
// ========================================

const container = document.getElementById("game");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x82999a);
scene.fog = new THREE.Fog(0x82999a, 28, 85);

const camera = new THREE.PerspectiveCamera(
  65, window.innerWidth / window.innerHeight, 0.1, 150
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc6e5df, 0x243b36, 1.9));

const sunlight = new THREE.DirectionalLight(0xd3e7dc, 2.2);
sunlight.position.set(-20, 30, 15);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// ========================================
// MATERIALS
// ========================================

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x526b55 }),
  water: new THREE.MeshStandardMaterial({ color: 0x174d5b }),
  path: new THREE.MeshStandardMaterial({ color: 0x777466 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x594735 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x302d2a }),
  roof: new THREE.MeshStandardMaterial({ color: 0x465c52 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x294b3c }),
  leafLight: new THREE.MeshStandardMaterial({ color: 0x486c4c }),
  stone: new THREE.MeshStandardMaterial({ color: 0x657477 }),
  gold: new THREE.MeshStandardMaterial({
    color: 0xffd36b,
    metalness: 0.5,
    roughness: 0.3,
    emissive: 0x604000
  }),
  cyan: new THREE.MeshStandardMaterial({
    color: 0x64ffe1,
    emissive: 0x1dbda7,
    emissiveIntensity: 1.7
  }),
  zombie: new THREE.MeshStandardMaterial({ color: 0x769c69 }),
  zombieDark: new THREE.MeshStandardMaterial({ color: 0x405e49 }),
  purpleZombie: new THREE.MeshStandardMaterial({
    color: 0x9a4bc7,
    emissive: 0x35104b,
    emissiveIntensity: 0.5
  }),
  purpleDark: new THREE.MeshStandardMaterial({
    color: 0x572d7d,
    emissive: 0x210b38
  }),
  skin: new THREE.MeshStandardMaterial({ color: 0xe7ae7b }),
  pants: new THREE.MeshStandardMaterial({ color: 0x263d50 }),
  player: new THREE.MeshStandardMaterial({ color: 0x287c7a }),
  white: new THREE.MeshStandardMaterial({ color: 0xffffff }),
  black: new THREE.MeshStandardMaterial({ color: 0x142020 }),
  projectile: new THREE.MeshBasicMaterial({ color: 0x75f4ff })
};

// ========================================
// ISLAND
// ========================================

const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 180),
  materials.water
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -1.2;
scene.add(ocean);

const island = new THREE.Mesh(
  new THREE.CylinderGeometry(25, 28, 4, 48),
  materials.ground
);
island.position.y = -0.1;
island.receiveShadow = true;
scene.add(island);

const islandTop = new THREE.Mesh(
  new THREE.CylinderGeometry(25, 25, 0.4, 48),
  materials.ground
);
islandTop.position.y = 1.95;
islandTop.receiveShadow = true;
scene.add(islandTop);

function makePath(x, z, width, length, rotation = 0) {
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    materials.path
  );
  path.rotation.x = -Math.PI / 2;
  path.rotation.z = rotation;
  path.position.set(x, 2.17, z);
  scene.add(path);
}

makePath(0, 0, 5, 42, 0.3);
makePath(0, 0, 26, 3, -0.3);

// ========================================
// CAMP BUILDINGS
// ========================================

function makeBuilding(x, z, color) {
  const group = new THREE.Group();

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(5, 3.4, 4),
    new THREE.MeshStandardMaterial({ color })
  );
  walls.position.y = 1.7;
  walls.castShadow = true;
  group.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.9, 2.1, 4),
    materials.darkWood
  );
  roof.position.y = 4.35;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.1, 0.12),
    materials.darkWood
  );
  door.position.set(0, 1.05, -2.06);
  group.add(door);

  group.position.set(x, 2.15, z);
  scene.add(group);
}

makeBuilding(-10, -10, 0x667e76);
makeBuilding(11, -10, 0x7c7661);
makeBuilding(-12, 11, 0x596f73);

// ========================================
// TREES AND LIGHTS
// ========================================

function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.38, 2.5, 8),
    materials.wood
  );
  trunk.position.y = 1.25;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(1.8 - i * 0.2, 2.5, 8),
      i === 1 ? materials.leafLight : materials.leaf
    );
    leaves.position.y = 2.5 + i * 0.85;
    leaves.castShadow = true;
    tree.add(leaves);
  }

  tree.position.set(x, 2.15, z);
  tree.scale.setScalar(scale);
  scene.add(tree);
}

for (let i = 0; i < 27; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 13 + Math.random() * 11;
  makeTree(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.8 + Math.random() * 0.5
  );
}

function makeLamp(x, z) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.12, 3, 8),
    materials.darkWood
  );
  pole.position.set(x, 3.65, z);
  scene.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x8cffe6 })
  );
  bulb.position.set(x, 5.2, z);
  scene.add(bulb);

  const light = new THREE.PointLight(0x6affdc, 5, 12);
  light.position.copy(bulb.position);
  scene.add(light);
}

makeLamp(-5, -5);
makeLamp(6, -5);
makeLamp(0, 10);

// Rocks
for (let i = 0; i < 30; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 12 + Math.random() * 12;

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.7),
    materials.stone
  );

  rock.position.set(
    Math.cos(angle) * radius,
    2.35,
    Math.sin(angle) * radius
  );

  rock.scale.y = 0.7;
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  scene.add(rock);
}

// ========================================
// PLAYER AND CHARACTER SELECTION
// ========================================

const player = new THREE.Group();
scene.add(player);

let selectedCharacter = "Steve";
let playerStarted = false;

const characterColors = {
  Steve: 0x287c7a,
  Bob: 0xb87943,
  Mia: 0x985c91
};

function createPlayerCharacter(name) {
  player.clear();

  const shirtColor = characterColors[name] || 0x397c9c;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 16),
    materials.skin
  );
  head.position.y = 2.35;
  player.add(head);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 0.8, 5, 12),
    new THREE.MeshStandardMaterial({ color: shirtColor })
  );
  body.position.y = 1.35;
  body.castShadow = true;
  player.add(body);

  for (const x of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.55, 4, 8),
      materials.pants
    );
    leg.position.set(x, 0.55, 0);
    player.add(leg);
  }

  const nameTag = document.getElementById("playerName");
  nameTag.textContent = name.toUpperCase();

  player.position.set(0, 2.2, 0);
}

document.querySelectorAll(".character-card").forEach(card => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".character-card").forEach(c =>
      c.classList.remove("selected")
    );

    card.classList.add("selected");
    selectedCharacter = card.dataset.character;
    document.getElementById("customName").value = "";
  });
});

document.getElementById("customName").addEventListener("input", () => {
  if (document.getElementById("customName").value.trim()) {
    document.querySelectorAll(".character-card").forEach(c =>
      c.classList.remove("selected")
    );
  }
});

document.getElementById("startGame").addEventListener("click", () => {
  const custom = document.getElementById("customName").value.trim();
  const name = custom || selectedCharacter;

  createPlayerCharacter(name);
  playerStarted = true;

  document.getElementById("selectionPanel").classList.add("hidden");
  showToast("WELCOME, " + name.toUpperCase() + "!");
  startWave();
});

// ========================================
// GAME STATE
// ========================================

let lives = 3;
let coins = 0;
let totalCoinsCollected = 0;
let wave = 1;
let waveTime = 35;
let gameRunning = true;
let invulnerability = 0;
let equipped = "";
let shieldReady = false;
let abilityCooldown = 0;

let ammo = 0;
let blasterUnlocked = false;
let fireCooldown = 0;

let apocalypse = false;
let eventTime = 120;

let houseType = "none"; // none, basic, reinforced
let insideHouse = false;
let houseStayTime = 30;
let houseSecondTimer = 0;

const housePosition = new THREE.Vector3(0, 2.2, -18);
const houseBuildPosition = new THREE.Vector3(0, 2.2, -18);

const zombies = [];
const coinsOnIsland = [];
const projectiles = [];
const keys = {};
const mobileKeys = {};

const worldLimit = 21;
const clock = new THREE.Clock();

let lastSpawn = 0;
let spawnInterval = 2.8;
let toastTimer;

// ========================================
// HOUSE BUILDING
// ========================================

let houseGroup = null;

function createWoodenHouse(reinforced = false) {
  if (houseGroup) {
    scene.remove(houseGroup);
    houseGroup = null;
  }

  const group = new THREE.Group();

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: reinforced ? 0x76502d : 0x986b3c,
    roughness: 0.9
  });

  const strongMaterial = new THREE.MeshStandardMaterial({
    color: 0x4b3929,
    roughness: 0.8
  });

  const wallMaterialFinal = reinforced ? strongMaterial : wallMaterial;

  // Four walls with a doorway opening at the front.
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(5, 3.1, 0.35),
    wallMaterialFinal
  );
  back.position.set(0, 1.55, 2.5);
  group.add(back);

  const left = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 3.1, 5),
    wallMaterialFinal
  );
  left.position.set(-2.5, 1.55, 0);
  group.add(left);

  const right = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 3.1, 5),
    wallMaterialFinal
  );
  right.position.set(2.5, 1.55, 0);
  group.add(right);

  const frontLeft = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 3.1, 0.35),
    wallMaterialFinal
  );
  frontLeft.position.set(-1.78, 1.55, -2.5);
  group.add(frontLeft);

  const frontRight = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 3.1, 0.35),
    wallMaterialFinal
  );
  frontRight.position.set(1.78, 1.55, -2.5);
  group.add(frontRight);

  const frontTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.8, 0.35),
    wallMaterialFinal
  );
  frontTop.position.set(0, 2.75, -2.5);
  group.add(frontTop);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.1, 2.2, 4),
    reinforced ? strongMaterial : materials.darkWood
  );
  roof.position.y = 4.1;
  roof.rotation.y = Math.PI / 4;
  group.add(roof);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.2, 5.2),
    materials.wood
  );
  floor.position.y = 0;
  group.add(floor);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.65, 0.15),
    new THREE.MeshStandardMaterial({
      color: reinforced ? 0x286f67 : 0x59452c,
      emissive: reinforced ? 0x12483f : 0x000000
    })
  );
  sign.position.set(0, 3.15, -2.72);
  group.add(sign);

  group.position.set(housePosition.x, housePosition.y, housePosition.z);
  group.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(group);
  houseGroup = group;
}

function buildHouse() {
  if (houseType === "none") {
    if (coins < 50) {
      showToast("YOU NEED 50 COINS TO BUILD!");
      return;
    }

    coins -= 50;
    houseType = "basic";
    createWoodenHouse(false);
    showToast("WOODEN HOUSE BUILT! FIND IT AT THE ISLAND'S END.");
  } else if (houseType === "basic") {
    if (coins < 100) {
      showToast("YOU NEED 100 COINS FOR THE REINFORCED HOUSE!");
      return;
    }

    coins -= 100;
    houseType = "reinforced";
    insideHouse = false;
    createWoodenHouse(true);
    showToast("REINFORCED HOUSE BUILT! APOCALYPSE-PROOF!");
  } else {
    showToast("YOU ALREADY HAVE THE STRONGEST HOUSE!");
  }

  updateUI();
}

function distanceToHouse() {
  return player.position.distanceTo(houseBuildPosition);
}

function interactWithHouse() {
  if (houseType === "none") {
    if (distanceToHouse() < 4) {
      buildHouse();
    } else {
      showToast("GO TO THE HOUSE BUILDING SITE AT THE FAR END!");
    }
    return;
  }

  if (distanceToHouse() > 5) {
    showToast("GO TO YOUR WOODEN HOUSE FIRST!");
    return;
  }

  if (insideHouse) {
    insideHouse = false;
    houseStayTime = 30;
    houseSecondTimer = 0;
    player.position.x = housePosition.x;
    player.position.z = housePosition.z - 4;
    showToast("YOU LEFT THE HOUSE!");
    return;
  }

  insideHouse = true;
  houseStayTime = 30;
  houseSecondTimer = 0;

  player.position.x = housePosition.x;
  player.position.z = housePosition.z;

  showToast(
    houseType === "reinforced"
      ? "REINFORCED SHELTER ACTIVE!"
      : "SAFE HOUSE! 30 SECONDS MAX!"
  );
}

function updateHouse(delta) {
  if (houseType === "none") return;

  const distance = player.position.distanceTo(housePosition);

  if (insideHouse) {
    player.position.x = housePosition.x;
    player.position.z = housePosition.z;

    if (houseType === "basic") {
      houseSecondTimer += delta;

      while (houseSecondTimer >= 1) {
        houseSecondTimer -= 1;
        houseStayTime--;

        if (coins > 0) {
          coins--;
        } else {
          insideHouse = false;
          player.position.z = housePosition.z - 4;
          showToast("NO COINS LEFT! YOU MUST LEAVE!");
          break;
        }

        if (houseStayTime <= 0) {
          insideHouse = false;
          player.position.z = housePosition.z - 4;
          showToast("30 SECONDS ARE UP! LEAVE THE HOUSE!");
          break;
        }
      }

      updateUI();
    }
  }
}

// ========================================
// ZOMBIE CREATION
// ========================================

function createZombie(x, z) {
  const zombie = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.48, 0.8, 5, 12),
    materials.zombie
  );
  body.position.y = 1.3;
  zombie.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 14, 14),
    materials.zombie
  );
  head.position.y = 2.35;
  zombie.add(head);

  const eyes = [];

  for (const eyeX of [-0.17, 0.17]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xd9ffb0 })
    );
    eye.position.set(eyeX, 2.38, -0.36);
    zombie.add(eye);
    eyes.push(eye);
  }

  const arms = [];

  for (const armX of [-0.6, 0.6]) {
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.65, 4, 8),
      materials.zombieDark
    );
    arm.position.set(armX, 1.45, -0.12);
    arm.rotation.z = armX < 0 ? -0.7 : 0.7;
    zombie.add(arm);
    arms.push(arm);
  }

  zombie.position.set(x, 2.2, z);
  zombie.traverse(obj => {
    if (obj.isMesh) obj.castShadow = true;
  });
  scene.add(zombie);

  zombies.push({
    mesh: zombie,
    arms,
    hits: 0,
    stunned: 0,
    knockback: 0,
    direction: new THREE.Vector3(),
    phase: Math.random() * Math.PI * 2,
    fading: false,
    fadeTime: 0
  });
}

function spawnZombie() {
  const angle = Math.random() * Math.PI * 2;
  const radius = 18 + Math.random() * 4;

  createZombie(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius
  );
}

// ========================================
// COINS
// ========================================

function randomPosition() {
  const angle = Math.random() * Math.PI * 2;
  const radius = 3 + Math.random() * 17;

  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius
  };
}

function createCoin(x, z) {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.13, 10, 20),
    materials.gold
  );

  coin.position.set(x, 3, z);
  coin.castShadow = true;
  scene.add(coin);

  coinsOnIsland.push({ mesh: coin, collected: false });
}

for (let i = 0; i < 20; i++) {
  const p = randomPosition();
  createCoin(p.x, p.z);
}

function updateCoins(delta) {
  coinsOnIsland.forEach(coin => {
    if (coin.collected) return;

    coin.mesh.rotation.y += delta * 2.5;
    coin.mesh.position.y =
      3 + Math.sin(Date.now() * 0.003 + coin.mesh.position.x) * 0.2;

    if (coin.mesh.position.distanceTo(player.position) < 1.5) {
      coin.collected = true;
      scene.remove(coin.mesh);

      coins++;
      totalCoinsCollected++;

      if (!blasterUnlocked && totalCoinsCollected >= 75) {
        blasterUnlocked = true;
        ammo = 10;
        showToast("75 COINS! ENERGY BLASTER UNLOCKED — 10 SHOTS!");
      } else {
        showToast("+1 CAMP COIN");
      }

      updateUI();

      setTimeout(() => {
        if (!gameRunning) return;
        const p = randomPosition();
        createCoin(p.x, p.z);
      }, 4500);
    }
  });
}

// ========================================
// ENERGY BLASTER
// ========================================

function fireBlaster() {
  if (!gameRunning || !playerStarted) return;
  if (insideHouse) {
    showToast("YOU CANNOT FIRE FROM INSIDE THE HOUSE!");
    return;
  }

  if (!blasterUnlocked) {
    showToast("COLLECT 75 COINS TO UNLOCK THE BLASTER!");
    return;
  }

  if (ammo <= 0) {
    showToast("YOUR BLASTER IS OUT OF AMMO!");
    return;
  }

  if (fireCooldown > 0) return;

  const targets = zombies
    .filter(z => !z.fading)
    .map(z => ({
      zombie: z,
      distance: z.mesh.position.distanceTo(player.position)
    }))
    .filter(item => item.distance < 22)
    .sort((a, b) => a.distance - b.distance);

  if (!targets.length) {
    showToast("NO ZOMBIES IN RANGE!");
    return;
  }

  const target = targets[0].zombie;

  const projectile = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 12),
    materials.projectile
  );

  const start = player.position.clone();
  start.y += 1.5;
  projectile.position.copy(start);

  const end = target.mesh.position.clone();
  end.y += 1.5;

  scene.add(projectile);

  projectiles.push({
    mesh: projectile,
    start,
    end,
    target,
    progress: 0,
    duration: 0.22
  });

  ammo--;
  fireCooldown = 0.35;

  updateUI();
}

function updateProjectiles(delta) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const shot = projectiles[i];

    shot.progress += delta / shot.duration;
    shot.mesh.position.lerpVectors(
      shot.start,
      shot.end,
      Math.min(shot.progress, 1)
    );

    if (shot.progress >= 1) {
      scene.remove(shot.mesh);

      const target = shot.target;

      if (zombies.includes(target) && !target.fading) {
        target.hits++;

        if (target.hits >= 2) {
          target.fading = true;
          target.fadeTime = 0;
          showToast("ZOMBIE DEFEATED!");
        } else {
          showToast("HIT! ONE MORE SHOT!");
        }
      }

      projectiles.splice(i, 1);
    }
  }
}

function updateFadingZombies(delta) {
  for (let i = zombies.length - 1; i >= 0; i--) {
    const zombie = zombies[i];

    if (!zombie.fading) continue;

    zombie.fadeTime += delta;
    const scale = Math.max(0, 1 - zombie.fadeTime / 1);
    zombie.mesh.scale.setScalar(scale);

    if (zombie.fadeTime >= 1) {
      scene.remove(zombie.mesh);
      zombies.splice(i, 1);
    }
  }
}

// ========================================
// UI
// ========================================

const heartsUI = document.getElementById("hearts");
const coinsUI = document.getElementById("coins");
const waveUI = document.getElementById("wave");
const zombiesUI = document.getElementById("zombiesLeft");
const ammoUI = document.getElementById("ammo");
const shopPanel = document.getElementById("shopPanel");
const gameOverPanel = document.getElementById("gameOver");
const toast = document.getElementById("toast");

function updateUI() {
  heartsUI.textContent = lives > 0
    ? Array(lives).fill("♥").join(" ")
    : "0";

  coinsUI.textContent = coins;
  waveUI.textContent = wave;
  zombiesUI.textContent = zombies.filter(z => !z.fading).length;
  ammoUI.textContent = blasterUnlocked ? ammo + " / 10" : "LOCKED";

  document.getElementById("shopCoins").textContent = coins;

  document.querySelectorAll(".shop-item").forEach(button => {
    const prices = {
      shield: 5,
      pulse: 10,
      flash: 15,
      heart: 20
    };

    const isFullHealth =
      button.dataset.item === "heart" && lives >= 3;

    button.disabled =
      coins < prices[button.dataset.item] || isFullHealth;
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1900);
}

// ========================================
// HEALTH AND GAME OVER
// ========================================

function loseLife() {
  if (!gameRunning || invulnerability > 0 || insideHouse) return;

  if (shieldReady) {
    shieldReady = false;
    invulnerability = 1.5;
    showToast("SHIELD BLOCKED THE TOUCH!");
    updateUI();
    return;
  }

  lives--;
  invulnerability = 1.8;

  showToast("YOU LOST A LIFE!");
  updateUI();

  if (lives <= 0) endGame();
}

function endGame() {
  gameRunning = false;

  document.getElementById("finalWave").textContent = wave;
  document.getElementById("finalCoins").textContent = totalCoinsCollected;

  gameOverPanel.classList.remove("hidden");
}

// ========================================
// WAVES
// ========================================

function startWave() {
  waveTime = 35;
  lastSpawn = 0;
  spawnInterval = Math.max(0.9, 2.8 - (wave - 1) * 0.15);

  const startingZombies = Math.min(3 + wave, 12);

  for (let i = 0; i < startingZombies; i++) {
    spawnZombie();
  }

  showToast("WAVE " + wave + " STARTED!");
  updateUI();
}

function updateWave(delta) {
  waveTime -= delta;
  lastSpawn += delta;

  if (lastSpawn >= spawnInterval) {
    lastSpawn = 0;
    spawnZombie();
  }

  if (waveTime <= 0) {
    wave++;

    // Remove remaining zombies between waves.
    zombies.forEach(zombie => scene.remove(zombie.mesh));
    zombies.length = 0;

    showToast("NEXT WAVE INCOMING!");
    startWave();
  }
}

// ========================================
// APOCALYPSE EVENT
// ========================================

function setZombieAppearance(zombie, purple) {
  zombie.mesh.traverse(obj => {
    if (!obj.isMesh) return;

    if (obj.geometry.type === "CapsuleGeometry") {
      // The zombie's body and arms are recoloured.
      const isBody = obj.position.y > 1;
      obj.material = purple
        ? (isBody ? materials.purpleZombie : materials.purpleDark)
        : (isBody ? materials.zombie : materials.zombieDark);
    }

    if (obj.geometry.type === "SphereGeometry" &&
        obj.position.y > 2) {
      obj.material = purple
        ? materials.purpleZombie
        : materials.zombie;
    }
  });
}

function updateApocalypse(delta) {
  eventTime -= delta;

  if (eventTime <= 0) {
    apocalypse = !apocalypse;
    eventTime = apocalypse ? 60 : 120;

    if (apocalypse) {
      showToast("ZOMBIE APOCALYPSE! RUN!");
    } else {
      showToast("THE APOCALYPSE HAS ENDED!");
    }

    zombies.forEach(zombie => setZombieAppearance(zombie, apocalypse));
  }

  const minutes = Math.floor(eventTime / 60);
  const seconds = Math.floor(eventTime % 60);

  document.getElementById("eventTimer").textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");

  const eventBar = document.getElementById("eventBar");
  const eventName = document.getElementById("eventName");

  if (apocalypse) {
    eventBar.classList.add("apocalypse-event");
    eventBar.classList.remove("normal-event");
    eventName.textContent = "ZOMBIE APOCALYPSE";
  } else {
    eventBar.classList.remove("apocalypse-event");
    eventBar.classList.add("normal-event");
    eventName.textContent = "NORMAL PHASE";
  }
}

// ========================================
// ZOMBIE MOVEMENT
// ========================================

function updateZombies(delta) {
  zombies.forEach(zombie => {
    if (zombie.fading) return;

    const distance = zombie.mesh.position.distanceTo(player.position);
    zombie.phase += delta * 7;

    zombie.arms[0].rotation.x = Math.sin(zombie.phase) * 0.3;
    zombie.arms[1].rotation.x = -Math.sin(zombie.phase) * 0.3;

    if (zombie.stunned > 0) {
      zombie.stunned -= delta;
    } else if (zombie.knockback > 0) {
      zombie.mesh.position.addScaledVector(
        zombie.direction,
        9 * delta
      );
      zombie.knockback -= delta;
    } else if (distance < 22) {
      const direction = new THREE.Vector3()
        .subVectors(player.position, zombie.mesh.position)
        .setY(0)
        .normalize();

      const normalSpeed = 1.7 + Math.min(wave * 0.15, 1.8);
      const zombieSpeed = apocalypse ? normalSpeed * 1.9 : normalSpeed;

      zombie.mesh.position.addScaledVector(direction, zombieSpeed * delta);
      zombie.mesh.rotation.y = Math.atan2(direction.x, direction.z);
    }

    zombie.mesh.position.x = THREE.MathUtils.clamp(
      zombie.mesh.position.x, -worldLimit, worldLimit
    );
    zombie.mesh.position.z = THREE.MathUtils.clamp(
      zombie.mesh.position.z, -worldLimit, worldLimit
    );

    zombie.mesh.position.y = 2.2 + Math.sin(zombie.phase) * 0.06;

    // The first house is safe only outside the apocalypse.
    // The reinforced house is always safe.
    const nearHouse = zombie.mesh.position.distanceTo(housePosition) < 4.2;

    const houseBlocksZombie =
      houseType === "reinforced" ||
      (houseType === "basic" && !apocalypse);

    if (nearHouse && houseBlocksZombie) {
      const escapeDirection = new THREE.Vector3()
        .subVectors(zombie.mesh.position, housePosition)
        .setY(0)
        .normalize();

      zombie.mesh.position.addScaledVector(escapeDirection, 5 * delta);
    }

    if (distance < 1.35 && !insideHouse && zombie.stunned <= 0) {
      loseLife();

      const push = new THREE.Vector3()
        .subVectors(zombie.mesh.position, player.position)
        .setY(0)
        .normalize();

      zombie.mesh.position.addScaledVector(push, 2);
    }
  });

  updateFadingZombies(delta);
}

// ========================================
// SUPPLY SHOP AND ABILITIES
// ========================================

const prices = {
  shield: 5,
  pulse: 10,
  flash: 15,
  heart: 20
};

document.getElementById("shopButton").addEventListener("click", () => {
  if (gameRunning && playerStarted) {
    shopPanel.classList.remove("hidden");
  }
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

    if (item === "heart" && lives >= 3) {
      showToast("YOUR HEALTH IS ALREADY FULL!");
      return;
    }

    coins -= price;

    if (item === "heart") {
      lives++;
      showToast("ONE HEART RESTORED!");
    } else if (item === "shield") {
      shieldReady = true;
      equipped = "shield";
      showToast("SHIELD READY!");
    } else {
      equipped = item;
      showToast(item.toUpperCase() + " EQUIPPED!");
    }

    updateUI();
  });
});

function useAbility() {
  if (!gameRunning || !playerStarted || insideHouse) return;
  if (!shopPanel.classList.contains("hidden")) return;

  if (abilityCooldown > 0) {
    showToast("ABILITY RECHARGING!");
    return;
  }

  if (equipped === "shield" && shieldReady) {
    showToast("YOUR SHIELD IS READY!");
    return;
  }

  if (!equipped) {
    showToast("VISIT THE SUPPLY SHOP!");
    return;
  }

  if (equipped === "pulse") {
    let affected = 0;

    zombies.forEach(zombie => {
      if (zombie.fading) return;

      if (player.position.distanceTo(zombie.mesh.position) < 9) {
        zombie.direction
          .subVectors(zombie.mesh.position, player.position)
          .setY(0)
          .normalize();

        zombie.knockback = 1.5;
        affected++;
      }
    });

    showToast(affected ? "ENERGY PULSE ACTIVATED!" : "NO ZOMBIES NEARBY!");
  }

  if (equipped === "flash") {
    let affected = 0;

    zombies.forEach(zombie => {
      if (zombie.fading) return;

      if (player.position.distanceTo(zombie.mesh.position) < 12) {
        zombie.stunned = 3;
        affected++;
      }
    });

    showToast(affected ? "FLASH BURST! ZOMBIES STUNNED!" : "NO ZOMBIES IN RANGE!");
  }

  abilityCooldown = 2.5;
}

// ========================================
// PLAYER MOVEMENT
// ========================================

const moveDirection = new THREE.Vector3();
const legs = [];

function updatePlayer(delta) {
  if (!playerStarted || insideHouse) return;

  let x = 0;
  let z = 0;

  if (keys["w"] || keys["arrowup"] || mobileKeys.up) z -= 1;
  if (keys["s"] || keys["arrowdown"] || mobileKeys.down) z += 1;
  if (keys["a"] || keys["arrowleft"] || mobileKeys.left) x -= 1;
  if (keys["d"] || keys["arrowright"] || mobileKeys.right) x += 1;

  moveDirection.set(x, 0, z);

  if (moveDirection.length() > 0) {
    moveDirection.normalize();

    const speed = keys["shift"] ? 9 : 6;
    player.position.addScaledVector(moveDirection, speed * delta);

    player.rotation.y = Math.atan2(moveDirection.x, moveDirection.z);
  }

  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -worldLimit, worldLimit
  );
  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -worldLimit, worldLimit
  );

  if (invulnerability > 0) {
    invulnerability -= delta;
    player.visible = Math.floor(invulnerability * 10) % 2 === 0;
  } else {
    player.visible = true;
  }

  if (abilityCooldown > 0) abilityCooldown -= delta;
  if (fireCooldown > 0) fireCooldown -= delta;
}

// ========================================
// CAMERA
// ========================================

function updateCamera(delta) {
  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 8,
    player.position.z + 12
  );

  camera.position.lerp(target, 1 - Math.pow(0.001, delta));
  camera.lookAt(
    player.position.x,
    player.position.y + 0.8,
    player.position.z
  );
}

// ========================================
// INPUT
// ========================================

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  keys[key] = true;

  if (key === " " || key === "spacebar") {
    event.preventDefault();
    if (!event.repeat) useAbility();
  }

  if (key === "f" && !event.repeat) fireBlaster();
  if (key === "e" && !event.repeat) interactWithHouse();
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

document.querySelectorAll(".mobile-controls [data-move]").forEach(button => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    mobileKeys[direction] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => {
      mobileKeys[direction] = false;
    });
  });
});

document.getElementById("mobileAbility").addEventListener("pointerdown", event => {
  event.preventDefault();
  useAbility();
});

document.getElementById("mobileFire").addEventListener("pointerdown", event => {
  event.preventDefault();
  fireBlaster();
});

document.getElementById("mobileInteract").addEventListener("pointerdown", event => {
  event.preventDefault();
  interactWithHouse();
});

// Also allow clicking the game to fire.
renderer.domElement.addEventListener("pointerdown", () => {
  if (playerStarted && gameRunning) fireBlaster();
});

// ========================================
// RESTART
// ========================================

document.getElementById("restartButton").addEventListener("click", () => {
  window.location.reload();
});

// ========================================
// GAME LOOP
// ========================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);

  if (gameRunning && playerStarted) {
    updatePlayer(delta);
    updateZombies(delta);
    updateCoins(delta);
    updateProjectiles(delta);
    updateHouse(delta);
    updateWave(delta);
    updateApocalypse(delta);
    updateCamera(delta);
    updateUI();
  }

  renderer.render(scene, camera);
}

updateUI();
animate();

// ========================================
// RESIZE
// ========================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
