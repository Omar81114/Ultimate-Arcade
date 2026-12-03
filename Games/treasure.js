
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ==================================================
// TREASURE HUNTER - ULTIMATE ARCADE
// ==================================================

// ---------- BASIC SETUP ----------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c9ce);
scene.fog = new THREE.Fog(0x87c9ce, 40, 105);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8f5ff, 0x35513a, 2));

const sunlight = new THREE.DirectionalLight(0xfff0cf, 2.5);
sunlight.position.set(-15, 30, 18);
sunlight.castShadow = true;
scene.add(sunlight);

const clock = new THREE.Clock();

const $ = id => document.getElementById(id);

// ---------- GAME VARIABLES ----------

const ISLAND_RADIUS = 34;

let player = null;
let playerName = "";
let money = 0;
let gameStarted = false;
let gameEnded = false;

let shovelUnlocked = false;
let attemptsLeft = 2;
let diamondSpot = -1;

let chestTimer = 60;
let activeChest = null;
let nearbyObject = null;
let messageTimer = 0;

const keys = {};
const pickups = [];
const digSpots = [];

const movement = new THREE.Vector3();

// ==================================================
// ISLAND
// ==================================================

const ocean = new THREE.Mesh(
  new THREE.CircleGeometry(100, 80),
  new THREE.MeshStandardMaterial({
    color: 0x147b91,
    roughness: 0.45,
    metalness: 0.1
  })
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -1.5;
scene.add(ocean);

const island = new THREE.Mesh(
  new THREE.CylinderGeometry(34, 37, 5, 80),
  new THREE.MeshStandardMaterial({
    color: 0xbca16b,
    roughness: 1
  })
);
island.position.y = -0.6;
island.receiveShadow = true;
scene.add(island);

const grass = new THREE.Mesh(
  new THREE.CircleGeometry(34, 80),
  new THREE.MeshStandardMaterial({
    color: 0x4b9b56,
    roughness: 1
  })
);
grass.rotation.x = -Math.PI / 2;
grass.position.y = 2;
grass.receiveShadow = true;
scene.add(grass);

// Beach border
const beach = new THREE.Mesh(
  new THREE.TorusGeometry(33.7, 0.55, 8, 100),
  new THREE.MeshStandardMaterial({ color: 0xe5cb8c })
);
beach.rotation.x = Math.PI / 2;
beach.position.y = 2.02;
scene.add(beach);

// Main path
const path = new THREE.Mesh(
  new THREE.BoxGeometry(7, 0.12, 37),
  new THREE.MeshStandardMaterial({ color: 0xb7a47e })
);
path.position.set(0, 2.08, 0);
scene.add(path);

// Ancient ruins
function makePillar(x, z) {
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.75, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x8b8977 })
  );

  pillar.position.set(x, 4, z);
  pillar.castShadow = true;
  scene.add(pillar);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.45, 2),
    new THREE.MeshStandardMaterial({ color: 0xb2a17c })
  );

  top.position.set(x, 6.1, z);
  scene.add(top);
}

makePillar(-8, -19);
makePillar(8, -19);
makePillar(-8, -26);
makePillar(8, -26);

// Trees
function makeTree(x, z, scale = 1) {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.4, 2.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x70452a })
  );
  trunk.position.y = 1.25;

  const leaves1 = new THREE.Mesh(
    new THREE.ConeGeometry(1.7, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x236a43 })
  );
  leaves1.position.y = 3.7;

  const leaves2 = new THREE.Mesh(
    new THREE.ConeGeometry(1.3, 3, 8),
    new THREE.MeshStandardMaterial({ color: 0x328b51 })
  );
  leaves2.position.y = 5;

  group.add(trunk, leaves1, leaves2);
  group.position.set(x, 2, z);
  group.scale.setScalar(scale);

  group.traverse(obj => {
    if (obj.isMesh) obj.castShadow = true;
  });

  scene.add(group);
}

for (let i = 0; i < 38; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 13 + Math.random() * 18;

  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  if (Math.abs(x) < 5 && z > -18 && z < 16) continue;

  makeTree(x, z, 0.7 + Math.random() * 0.5);
}

// Rocks
for (let i = 0; i < 22; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 8 + Math.random() * 24;

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.7, 0),
    new THREE.MeshStandardMaterial({ color: 0x777c76 })
  );

  rock.position.set(
    Math.cos(angle) * radius,
    2.2,
    Math.sin(angle) * radius
  );

  rock.scale.y = 0.6;
  rock.castShadow = true;
  scene.add(rock);
}

// ==================================================
// PLAYER
// ==================================================

function createPlayer(name, color) {
  playerName = name;
  player = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({ color: 0xe3ad83 });
  const shirt = new THREE.MeshStandardMaterial({ color });
  const pants = new THREE.MeshStandardMaterial({ color: 0x243d63 });
  const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x263238 });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.15, 0.55),
    shirt
  );
  body.position.y = 1.55;

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.7, 0.65),
    skin
  );
  head.position.y = 2.5;

  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.2, 0.68),
    hairMaterial
  );
  hair.position.y = 2.88;

  const leftLeg = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.85, 0.4),
    pants
  );
  leftLeg.position.set(-0.23, 0.55, 0);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.23;

  const leftArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.9, 0.32),
    skin
  );
  leftArm.position.set(-0.62, 1.55, 0);

  const rightArm = leftArm.clone();
  rightArm.position.x = 0.62;

  player.add(body, head, hair, leftLeg, rightLeg, leftArm, rightArm);
  player.position.set(0, 2, 12);

  player.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(player);

  camera.position.set(0, 10, 22);
  camera.lookAt(player.position);
}

// ==================================================
// CHARACTER SELECTION
// ==================================================

const characterColors = {
  Steve: 0x287fc1,
  Bob: 0x3aab73,
  Mia: 0xc65b9c
};

document.querySelectorAll(".character-choice").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.character;
    beginGame(name, characterColors[name]);
  });
});

$("create-character").addEventListener("click", () => {
  const name = $("custom-name").value.trim();

  if (!name) {
    $("custom-name").focus();
    return;
  }

  beginGame(name, 0x9a70d6);
});

function beginGame(name, color) {
  if (gameStarted) return;

  createPlayer(name, color);
  gameStarted = true;

  $("character-screen").classList.add("hidden");
  $("loading").classList.add("hidden");

  showMessage(`Welcome, ${name}! Collect 500 Money to unlock the shovel.`);
}

// ==================================================
// MONEY AND HUD
// ==================================================

function addMoney(amount) {
  money += amount;

  $("money").textContent = money;
  $("progress").style.width =
    `${Math.min(100, (money / 500) * 100)}%`;

  if (money >= 500 && !shovelUnlocked) {
    unlockShovel();
  }
}

function showMessage(text) {
  $("message").textContent = text;
  messageTimer = 3;
}

function updateTimer() {
  const minutes = Math.floor(chestTimer / 60);
  const seconds = Math.floor(chestTimer % 60);

  $("timer").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// ==================================================
// COINS AND GEMS
// ==================================================

function createPickup(type, x, z) {
  const group = new THREE.Group();

  let geometry;
  let material;
  let value;

  if (type === "coin") {
    geometry = new THREE.CylinderGeometry(0.48, 0.48, 0.13, 24);

    material = new THREE.MeshStandardMaterial({
      color: 0xffd43b,
      metalness: 0.7,
      roughness: 0.25,
      emissive: 0x8a5c00
    });

    value = 5;
  } else if (type === "blue") {
    geometry = new THREE.OctahedronGeometry(0.55);

    material = new THREE.MeshStandardMaterial({
      color: 0x29c9ff,
      metalness: 0.5,
      roughness: 0.15,
      emissive: 0x075b9c
    });

    value = 10;
  } else {
    geometry = new THREE.OctahedronGeometry(0.62);

    material = new THREE.MeshStandardMaterial({
      color: 0xb65cff,
      metalness: 0.5,
      roughness: 0.15,
      emissive: 0x4a087f
    });

    value = 20;
  }

  const mesh = new THREE.Mesh(geometry, material);

  if (type === "coin") {
    mesh.rotation.x = Math.PI / 2;
  }

  mesh.castShadow = true;
  group.add(mesh);

  group.position.set(x, 2.8, z);
  scene.add(group);

  pickups.push({
    group,
    type,
    value,
    baseY: 2.8,
    phase: Math.random() * 5,
    active: true,
    respawn: 0
  });
}

const pickupPositions = [
  [-10, 8], [-7, 1], [8, 10], [12, 4],
  [-14, -5], [14, -9], [-5, -12], [5, -8],
  [-18, 9], [19, 11], [-17, -15], [17, -18],
  [-2, 20], [4, 24], [10, 18], [-12, 20],
  [22, -3], [-22, 1], [0, -25], [12, -24]
];

pickupPositions.forEach((pos, i) => {
  const type =
    i % 7 === 0 ? "purple" :
    i % 3 === 0 ? "blue" :
    "coin";

  createPickup(type, pos[0], pos[1]);
});

function updatePickups(delta, elapsed) {
  if (!player || !gameStarted || gameEnded) return;

  pickups.forEach(pickup => {
    if (!pickup.active) {
      pickup.respawn -= delta;

      if (pickup.respawn <= 0) {
        pickup.active = true;
        pickup.group.visible = true;
      }

      return;
    }

    pickup.group.position.y =
      pickup.baseY + Math.sin(elapsed * 2 + pickup.phase) * 0.25;

    pickup.group.rotation.y += delta * 1.4;

    const distance = player.position.distanceTo(pickup.group.position);

    if (distance < 1.5) {
      addMoney(pickup.value);

      pickup.active = false;
      pickup.group.visible = false;
      pickup.respawn = 9;

      const label =
        pickup.type === "coin" ? "Coin" :
        pickup.type === "blue" ? "Blue gem" :
        "Purple gem";

      showMessage(`${label} collected! +${pickup.value} Money`);
    }
  });
}

// ==================================================
// TREASURE CHEST
// ==================================================

function createChest() {
  if (activeChest || gameEnded) return;

  const chest = new THREE.Group();

  const wood = new THREE.MeshStandardMaterial({ color: 0x75401f });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xffd34e,
    metalness: 0.65,
    roughness: 0.25
  });

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1, 1.2),
    wood
  );
  base.position.y = 0.6;

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.35, 1.25),
    wood
  );
  lid.position.y = 1.27;

  const band = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.15, 1.3),
    gold
  );
  band.position.y = 0.7;

  const lock = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.4, 0.12),
    gold
  );
  lock.position.set(0, 0.85, 0.66);

  chest.add(base, lid, band, lock);
  chest.position.set(0, 2.05, -25);

  chest.traverse(obj => {
    if (obj.isMesh) obj.castShadow = true;
  });

  scene.add(chest);
  activeChest = chest;

  showMessage("A treasure chest has appeared near the ancient ruins!");
}

function collectChest() {
  if (!activeChest) return;

  scene.remove(activeChest);
  activeChest = null;

  addMoney(50);

  chestTimer = 60;
  showMessage("Treasure chest collected! +50 Money!");
}

// ==================================================
// FOUR RANDOM GLOWING DIGGING CIRCLES
// ==================================================

function createDigSpots() {
  const positions = [];

  // Four separated random positions.
  while (positions.length < 4) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 15 + Math.random() * 12;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    const separated = positions.every(pos =>
      Math.hypot(pos.x - x, pos.z - z) > 9
    );

    if (separated) {
      positions.push({ x, z });
    }
  }

  positions.forEach(pos => {
    const group = new THREE.Group();

    const glow = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 0.12, 40),
      new THREE.MeshStandardMaterial({
        color: 0x42dfff,
        emissive: 0x20bfff,
        emissiveIntensity: 2.5,
        transparent: true,
        opacity: 0.65
      })
    );
    glow.position.y = 2.12;

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.13, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0x8beeff,
        emissive: 0x32cfff,
        emissiveIntensity: 3
      })
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 2.22;

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.045, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xb8f6ff })
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 2.24;

    group.add(glow, outerRing, innerRing);
    group.position.set(pos.x, 0, pos.z);

    group.visible = false;
    group.userData.used = false;

    scene.add(group);
    digSpots.push(group);
  });
}

createDigSpots();

function unlockShovel() {
  if (shovelUnlocked) return;

  shovelUnlocked = true;
  attemptsLeft = 2;
  diamondSpot = Math.floor(Math.random() * 4);

  digSpots.forEach(spot => {
    spot.visible = true;
    spot.userData.used = false;
  });

  $("objective").textContent = "Find the Diamond of Treasure!";

  showMessage(
    "500 MONEY! Shovel unlocked! Find a glowing blue circle and press C!"
  );
}

function startDigging(index) {
  if (!shovelUnlocked || gameEnded || attemptsLeft <= 0) return;

  const spot = digSpots[index];

  if (!spot || !spot.visible || spot.userData.used) return;

  spot.userData.used = true;
  spot.visible = false;
  attemptsLeft--;

  if (index === diamondSpot) {
    gameEnded = true;
    addMoney(1000);

    showMessage("DIAMOND FOUND! +1000 MONEY!");

    setTimeout(() => {
      showEndScreen(true);
    }, 1200);

    return;
  }

  if (attemptsLeft > 0) {
    showMessage(
      `No diamond here! You have ${attemptsLeft} attempt left.`
    );
  } else {
    showMessage("Both attempts used! The diamond remains hidden.");

    setTimeout(() => {
      showEndScreen(false);
    }, 1200);
  }
}

// Animate the glowing circles.
function animateDigSpots(elapsed) {
  digSpots.forEach((spot, index) => {
    if (!spot.visible) return;

    const pulse = 1 + Math.sin(elapsed * 3 + index) * 0.08;
    spot.scale.set(pulse, 1, pulse);

    spot.rotation.y = Math.sin(elapsed * 0.8 + index) * 0.12;
  });
}

// ==================================================
// INTERACTIONS
// ==================================================

function getNearestObject() {
  if (!player) return null;

  let nearest = null;
  let nearestDistance = 3.2;

  if (activeChest) {
    const distance = player.position.distanceTo(activeChest.position);

    if (distance < nearestDistance) {
      nearest = {
        type: "chest",
        object: activeChest,
        distance
      };

      nearestDistance = distance;
    }
  }

  if (shovelUnlocked && !gameEnded) {
    digSpots.forEach((spot, index) => {
      if (!spot.visible || spot.userData.used) return;

      const distance = player.position.distanceTo(spot.position);

      if (distance < nearestDistance) {
        nearest = {
          type: "dig",
          object: spot,
          index,
          distance
        };

        nearestDistance = distance;
      }
    });
  }

  return nearest;
}

function interact() {
  if (!gameStarted || gameEnded) return;

  const nearest = getNearestObject();

  if (!nearest) return;

  if (nearest.type === "chest") {
    collectChest();
  }
}

// ==================================================
// KEYBOARD CONTROLS
// ==================================================

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  keys[key] = true;

  if (key === "e") {
    interact();
  }

  if (key === "c" && nearbyObject?.type === "dig") {
    startDigging(nearbyObject.index);
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

// ==================================================
// MOBILE CONTROLS
// ==================================================

function setupMobileControls() {
  document.querySelectorAll("[data-move]").forEach(button => {
    const direction = button.dataset.move;

    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      keys[`mobile-${direction}`] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
      button.addEventListener(type, () => {
        keys[`mobile-${direction}`] = false;
      });
    });
  });

  $("mobile-interact").addEventListener("click", interact);
}

setupMobileControls();

// ==================================================
// PLAYER MOVEMENT
// ==================================================

function updatePlayer(delta) {
  if (!player || !gameStarted || gameEnded) return;

  let x = 0;
  let z = 0;

  if (keys["w"] || keys["arrowup"] || keys["mobile-forward"]) z -= 1;
  if (keys["s"] || keys["arrowdown"] || keys["mobile-backward"]) z += 1;
  if (keys["a"] || keys["arrowleft"] || keys["mobile-left"]) x -= 1;
  if (keys["d"] || keys["arrowright"] || keys["mobile-right"]) x += 1;

  movement.set(x, 0, z);

  if (movement.lengthSq() > 0) {
    movement.normalize();

    const speed = keys["shift"] ? 12 : 7;

    player.position.addScaledVector(movement, speed * delta);

    player.rotation.y = Math.atan2(movement.x, movement.z);
  }

  // Keep the player on the island.
  const distance = Math.hypot(
    player.position.x,
    player.position.z
  );

  if (distance > ISLAND_RADIUS - 2) {
    const scale = (ISLAND_RADIUS - 2) / distance;
    player.position.x *= scale;
    player.position.z *= scale;
  }

  // Follow camera.
  camera.position.x +=
    (player.position.x - camera.position.x) * 0.08;

  camera.position.z +=
    (player.position.z + 10 - camera.position.z) * 0.08;

  camera.position.y +=
    (10 - camera.position.y) * 0.04;

  camera.lookAt(
    player.position.x,
    player.position.y + 1,
    player.position.z
  );
}

// ==================================================
// CHEST TIMER AND INTERACTION PROMPT
// ==================================================

function updateChest(delta) {
  if (!gameStarted || gameEnded) return;

  if (!activeChest) {
    chestTimer -= delta;

    if (chestTimer <= 0) {
      chestTimer = 0;
      createChest();
    }
  }

  updateTimer();

  if (activeChest) {
    activeChest.rotation.y =
      Math.sin(clock.elapsedTime * 1.5) * 0.08;
  }

  nearbyObject = getNearestObject();

  if (nearbyObject) {
    $("interaction").style.display = "block";

    $("interaction-text").textContent =
      nearbyObject.type === "chest"
        ? "Press E to collect +50 Money"
        : "Press C to dig here!";
  } else {
    $("interaction").style.display = "none";
  }
}

// ==================================================
// END SCREEN
// ==================================================

function showEndScreen(won) {
  gameEnded = true;

  $("end-title").textContent =
    won ? "DIAMOND FOUND!" : "HUNT OVER!";

  $("end-description").textContent = won
    ? `Amazing, ${playerName}! You found the legendary Diamond of Treasure worth 1,000 Money!`
    : "You used both digging attempts. The legendary diamond remains hidden!";

  $("end-screen").classList.remove("hidden");
}

$("restart").addEventListener("click", () => {
  window.location.reload();
});

// ==================================================
// MAIN GAME LOOP
// ==================================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (gameStarted && !gameEnded) {
    updatePlayer(delta);
    updatePickups(delta, elapsed);
    updateChest(delta);
    animateDigSpots(elapsed);

    if (messageTimer > 0) {
      messageTimer -= delta;
    }
  }

  renderer.render(scene, camera);
}

animate();

// ==================================================
// RESIZE
// ==================================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
