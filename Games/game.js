
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// ULTIMATE ARCADE - 3D SURVIVAL ARENA
// ==========================================

const wrapper = document.querySelector(".game-wrapper");
const canvas = document.querySelector("#game-canvas");

const healthText = document.querySelector("#health");
const scoreText = document.querySelector("#score");
const timerText = document.querySelector("#timer");

const overlay = document.querySelector("#game-overlay");
const overlayTitle = document.querySelector("#overlay-title");
const overlayText = document.querySelector("#overlay-text");
const playButton = document.querySelector("#play-button");

if (!wrapper || !canvas || !healthText || !scoreText ||
    !timerText || !overlay || !playButton) {
    throw new Error("Missing game HTML elements. Check survival.html.");
}

// ==========================================
// THREE.JS RENDERER
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101c36);
scene.fog = new THREE.Fog(0x101c36, 30, 75);

const camera = new THREE.PerspectiveCamera(
    60,
    1,
    0.1,
    150
);

camera.position.set(0, 14, 19);

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// ==========================================
// LIGHTS
// ==========================================

scene.add(
    new THREE.HemisphereLight(0x9bcfff, 0x17233a, 2.1)
);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(-12, 22, 12);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -35;
sunlight.shadow.camera.right = 35;
sunlight.shadow.camera.top = 35;
sunlight.shadow.camera.bottom = -35;
scene.add(sunlight);

const arenaLight = new THREE.PointLight(0x39bfff, 35, 45);
arenaLight.position.set(0, 9, 0);
scene.add(arenaLight);

// ==========================================
// MATERIALS
// ==========================================

const mat = {
    ground: new THREE.MeshStandardMaterial({
        color: 0x263c56,
        roughness: 0.9
    }),

    wall: new THREE.MeshStandardMaterial({
        color: 0x344f70,
        metalness: 0.25,
        roughness: 0.65
    }),

    player: new THREE.MeshStandardMaterial({
        color: 0x19c8ff,
        metalness: 0.35,
        roughness: 0.3
    }),

    helmet: new THREE.MeshStandardMaterial({
        color: 0xb8f1ff,
        metalness: 0.5,
        roughness: 0.25
    }),

    enemy: new THREE.MeshStandardMaterial({
        color: 0xe84660,
        roughness: 0.4
    }),

    eye: new THREE.MeshBasicMaterial({
        color: 0xfff4a6
    }),

    glow: new THREE.MeshStandardMaterial({
        color: 0x35dfff,
        emissive: 0x0784b7,
        emissiveIntensity: 2
    })
};

// ==========================================
// ARENA FLOOR
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    mat.ground
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(
    60,
    30,
    0x47cfff,
    0x34516e
);

grid.position.y = 0.025;
scene.add(grid);

// ==========================================
// ARENA WALLS
// ==========================================

function addBox(width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    return mesh;
}

addBox(60, 3, 1, 0, 1.5, -30, mat.wall);
addBox(60, 3, 1, 0, 1.5, 30, mat.wall);
addBox(1, 3, 60, -30, 1.5, 0, mat.wall);
addBox(1, 3, 60, 30, 1.5, 0, mat.wall);

// ==========================================
// OBSTACLES
// ==========================================

const obstacles = [];

function addObstacle(x, z, size) {
    const obstacle = addBox(
        size,
        size,
        size,
        x,
        size / 2,
        z,
        mat.wall
    );

    const top = addBox(
        size * 0.75,
        0.12,
        size * 0.75,
        x,
        size + 0.06,
        z,
        mat.glow
    );

    obstacles.push({
        x,
        z,
        radius: size * 0.75
    });
}

addObstacle(-10, -8, 3);
addObstacle(10, -8, 3);
addObstacle(-10, 9, 3);
addObstacle(10, 9, 3);
addObstacle(0, -16, 2.5);
addObstacle(0, 16, 2.5);

// ==========================================
// DECORATIVE LIGHT PILLARS
// ==========================================

for (const x of [-25, 25]) {
    for (const z of [-25, 25]) {
        const pillar = addBox(
            0.7, 5, 0.7,
            x, 2.5, z,
            mat.wall
        );

        const lamp = new THREE.PointLight(
            0x36cfff,
            16,
            16
        );

        lamp.position.set(x, 5.5, z);
        scene.add(lamp);

        addBox(
            1.1, 0.2, 1.1,
            x, 5.1, z,
            mat.glow
        );
    }
}

// ==========================================
// PLAYER MODEL
// ==========================================

const player = new THREE.Group();
scene.add(player);

const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.55, 1.1, 16),
    mat.player
);

body.position.y = 1.05;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 24, 20),
    mat.helmet
);

head.position.y = 1.9;
head.castShadow = true;
player.add(head);

const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.12),
    new THREE.MeshStandardMaterial({
        color: 0x10253e,
        metalness: 0.7
    })
);

visor.position.set(0, 1.95, -0.37);
player.add(visor);

// Backpack
const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.7, 0.3),
    mat.wall
);

backpack.position.set(0, 1.1, 0.48);
player.add(backpack);

player.position.set(0, 0, 0);

// ==========================================
// ENEMY MODELS
// ==========================================

const enemies = [];

function createEnemy() {
    const enemy = new THREE.Group();

    const enemyBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.58, 1.1, 16),
        mat.enemy
    );

    enemyBody.position.y = 0.9;
    enemyBody.castShadow = true;
    enemy.add(enemyBody);

    const enemyHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 20, 20),
        new THREE.MeshStandardMaterial({
            color: 0xffa0a9
        })
    );

    enemyHead.position.y = 1.75;
    enemy.add(enemyHead);

    for (const x of [-0.15, 0.15]) {
        const eye = new THREE.Mesh(
            new THREE.SphereGeometry(0.07, 10, 10),
            mat.eye
        );

        eye.position.set(x, 1.8, -0.34);
        enemy.add(eye);
    }

    const angle = Math.random() * Math.PI * 2;
    const distance = 23;

    enemy.position.set(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
    );

    scene.add(enemy);
    enemies.push(enemy);
}

// ==========================================
// GAME STATE
// ==========================================

const keys = {};

let health = 3;
let score = 0;
let elapsed = 0;
let running = false;
let paused = false;
let spawnTimer = 0;
let hitCooldown = 0;

const clock = new THREE.Clock();

// ==========================================
// KEYBOARD INPUT
// ==========================================

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    keys[key] = true;

    if (key.startsWith("arrow") || event.code === "Space") {
        event.preventDefault();
    }

    if (key === "p" && running) {
        paused = !paused;

        if (paused) {
            overlay.classList.remove("hidden");
            overlayTitle.textContent = "PAUSED";
            overlayText.textContent = "Press P to continue.";
            playButton.textContent = "RESUME";
        } else {
            overlay.classList.add("hidden");
        }
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// ==========================================
// COLLISION CHECK
// ==========================================

function isBlocked(x, z) {
    if (Math.abs(x) > 27 || Math.abs(z) > 27) {
        return true;
    }

    for (const obstacle of obstacles) {
        const distance = Math.hypot(
            x - obstacle.x,
            z - obstacle.z
        );

        if (distance < obstacle.radius + 0.65) {
            return true;
        }
    }

    return false;
}

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function movePlayer(delta) {
    const direction = new THREE.Vector3();

    if (keys["w"] || keys["arrowup"]) direction.z -= 1;
    if (keys["s"] || keys["arrowdown"]) direction.z += 1;
    if (keys["a"] || keys["arrowleft"]) direction.x -= 1;
    if (keys["d"] || keys["arrowright"]) direction.x += 1;

    if (direction.lengthSq() === 0) {
        body.position.y = THREE.MathUtils.lerp(
            body.position.y,
            1.05,
            delta * 8
        );
        return;
    }

    direction.normalize();

    const speed = 9 * delta;

    const nextX = player.position.x + direction.x * speed;
    const nextZ = player.position.z + direction.z * speed;

    if (!isBlocked(nextX, player.position.z)) {
        player.position.x = nextX;
    }

    if (!isBlocked(player.position.x, nextZ)) {
        player.position.z = nextZ;
    }

    player.rotation.y = Math.atan2(
        direction.x,
        direction.z
    );

    body.position.y = 1.05 + Math.sin(elapsed * 12) * 0.07;
}

// ==========================================
// ENEMY AI
// ==========================================

function updateEnemies(delta) {
    for (const enemy of enemies) {
        const direction = new THREE.Vector3(
            player.position.x - enemy.position.x,
            0,
            player.position.z - enemy.position.z
        );

        const distance = direction.length();

        if (distance > 0.01) {
            direction.normalize();

            const speed = 2.6 + Math.min(score * 0.002, 2);

            enemy.position.addScaledVector(
                direction,
                speed * delta
            );

            enemy.rotation.y = Math.atan2(
                direction.x,
                direction.z
            );

            enemy.children[0].position.y =
                0.9 + Math.sin(elapsed * 7) * 0.06;
        }

        if (distance < 1.25 && hitCooldown <= 0) {
            health--;
            hitCooldown = 1.3;

            healthText.textContent = health;

            player.position.x -= direction.x * 1.5;
            player.position.z -= direction.z * 1.5;

            if (health <= 0) {
                endGame();
                return;
            }
        }
    }
}

// ==========================================
// FOLLOW CAMERA
// ==========================================

function updateCamera(delta) {
    const target = new THREE.Vector3(
        player.position.x,
        13,
        player.position.z + 17
    );

    camera.position.lerp(
        target,
        Math.min(delta * 4, 1)
    );

    camera.lookAt(
        player.position.x,
        0,
        player.position.z
    );
}

// ==========================================
// GAME START AND RESET
// ==========================================

function resetGame() {
    health = 3;
    score = 0;
    elapsed = 0;
    spawnTimer = 0;
    hitCooldown = 0;

    for (const enemy of enemies) {
        scene.remove(enemy);
    }

    enemies.length = 0;

    player.position.set(0, 0, 0);

    healthText.textContent = "3";
    scoreText.textContent = "0";
    timerText.textContent = "0s";

    for (const key in keys) {
        keys[key] = false;
    }
}

function startGame() {
    resetGame();

    running = true;
    paused = false;

    overlay.classList.add("hidden");
    playButton.textContent = "START GAME";

    clock.getDelta();
}

// ==========================================
// GAME OVER
// ==========================================

function endGame() {
    running = false;
    paused = false;

    overlay.classList.remove("hidden");

    overlayTitle.textContent = "GAME OVER";

    overlayText.textContent =
        `Score: ${score} | Time survived: ${Math.floor(elapsed)} seconds`;

    playButton.textContent = "PLAY AGAIN";
}

playButton.addEventListener("click", () => {
    if (paused) {
        paused = false;
        overlay.classList.add("hidden");
        return;
    }

    startGame();
});

// ==========================================
// MAIN LOOP
// ==========================================

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (running && !paused) {
        elapsed += delta;
        hitCooldown = Math.max(0, hitCooldown - delta);

        movePlayer(delta);

        spawnTimer += delta;

        const spawnInterval = Math.max(
            0.7,
            2.5 - score * 0.015
        );

        if (
            spawnTimer >= spawnInterval &&
            enemies.length < 18
        ) {
            createEnemy();
            spawnTimer = 0;
        }

        updateEnemies(delta);

        score = Math.floor(elapsed * 10);

        scoreText.textContent = score;
        timerText.textContent = Math.floor(elapsed) + "s";
    }

    updateCamera(delta);

    renderer.render(scene, camera);
}

// ==========================================
// RESPONSIVE SIZE
// ==========================================

function resizeGame() {
    const width = wrapper.clientWidth;
    const height = wrapper.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resizeGame);
resizeObserver.observe(wrapper);

resizeGame();
animate();

console.log("3D Survival Arena engine loaded!");
