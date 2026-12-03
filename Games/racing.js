
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// =====================================================
// ULTIMATE ARCADE — 20 LEVEL CHAMPIONSHIP
// =====================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ccbdc);
scene.fog = new THREE.Fog(0x8ccbdc, 100, 260);

const camera = new THREE.PerspectiveCamera(
  65, window.innerWidth / window.innerHeight, 0.1, 400
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf5ff, 0x45603c, 2));

const sunlight = new THREE.DirectionalLight(0xfff0d0, 2.5);
sunlight.position.set(-35, 60, 25);
sunlight.castShadow = true;
scene.add(sunlight);

const clock = new THREE.Clock();
const $ = id => document.getElementById(id);

const TOTAL_LAPS = 3;
const SAMPLE_COUNT = 700;
const ROAD_WIDTH = 15;
const SVG_NS = "http://www.w3.org/2000/svg";

const carColors = [0xe34238, 0xf2c441, 0x9a5ce0];
const mapColors = ["#e34238", "#f2c441", "#9a5ce0"];

// =====================================================
// UTILITIES
// =====================================================

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// =====================================================
// 20 TRACKS
// =====================================================

const tracks = [
  {
    name: "Island Circuit",
    difficulty: "EASY",
    description: "A wide oval with gentle corners.",
    target: 150,
    maxSpeed: 48,
    aiSpeed: 29,
    points: [
      [-55, -35], [-25, -55], [25, -55], [55, -35],
      [55, 35], [25, 55], [-25, 55], [-55, 35]
    ]
  },
  {
    name: "Serpent Road",
    difficulty: "HARD",
    description: "Long S-bends and tighter turns.",
    target: 165,
    maxSpeed: 46,
    aiSpeed: 27,
    points: [
      [-65, -35], [-35, -55], [0, -25], [35, -55],
      [65, -20], [40, 15], [65, 50], [15, 60],
      [-20, 25], [-60, 55], [-70, 10]
    ]
  },
  {
    name: "Dragon's Pass",
    difficulty: "EXTREME",
    description: "Sharp hairpins and demanding corners.",
    target: 180,
    maxSpeed: 45,
    aiSpeed: 26,
    points: [
      [-65, -55], [-20, -55], [5, -35], [50, -55],
      [65, -15], [20, -5], [55, 25], [35, 60],
      [-5, 45], [-55, 60], [-35, 20], [-65, 0]
    ]
  },
  {
    name: "Desert Rush",
    difficulty: "EXPERT",
    description: "Fast straights with sudden sharp bends.",
    target: 195,
    maxSpeed: 50,
    aiSpeed: 28,
    points: [
      [-75, -50], [-15, -60], [60, -60], [75, -20],
      [25, -5], [75, 35], [45, 65], [-15, 55],
      [-75, 65], [-55, 15], [-75, -10]
    ]
  },
  {
    name: "The Final Challenge",
    difficulty: "INSANE",
    description: "A huge technical circuit with tricky turns.",
    target: 210,
    maxSpeed: 52,
    aiSpeed: 29,
    points: [
      [-80, -45], [-45, -70], [0, -45], [45, -70],
      [80, -35], [35, -15], [80, 25], [45, 70],
      [0, 35], [-35, 70], [-80, 35], [-45, 0],
      [-80, -10]
    ]
  }
];

// Fifteen additional levels
const extraLevels = [
  ["Coastal Highway", "EASY", "A fast road beside the ocean."],
  ["Forest Sprint", "EASY", "A winding route through the forest."],
  ["Arctic Circuit", "MEDIUM", "A challenging frozen circuit."],
  ["City Grand Prix", "MEDIUM", "Race through a busy city layout."],
  ["Canyon Run", "HARD", "A twisting route through huge canyons."],
  ["Mountain Mayhem", "HARD", "A winding mountain adventure."],
  ["Jungle Run", "HARD", "A technical track through the jungle."],
  ["Snowstorm Speedway", "HARD", "Fast corners in a snowy landscape."],
  ["Volcano Valley", "EXPERT", "A volcanic circuit with sharp bends."],
  ["Neon City", "EXPERT", "A fast futuristic city circuit."],
  ["Canyon Chaos", "EXPERT", "Tight corners and tricky turns."],
  ["Tropical Thunder", "EXPERT", "A tropical track with flowing bends."],
  ["Nightfall Raceway", "EXTREME", "A demanding night-time circuit."],
  ["Skyway Circuit", "EXTREME", "A challenging high-speed circuit."],
  ["Ultimate Championship", "INSANE", "The ultimate test of your driving."]
];

// Generate a different layout for each additional level
extraLevels.forEach((info, i) => {
  const points = [];
  const count = 12;
  const seed = i + 6;

  for (let j = 0; j < count; j++) {
    const angle = (j / count) * Math.PI * 2;

    const waveA = Math.sin(
      angle * (2 + seed % 3) + seed * 0.71
    );

    const waveB = Math.cos(
      angle * (3 + seed % 2) - seed * 0.43
    );

    const radiusX = 66 + (i % 4) * 5;
    const radiusZ = 54 + (i % 5) * 4;
    const variation = 1 + waveA * 0.13 + waveB * 0.07;

    points.push([
      Math.cos(angle) * radiusX * variation,
      Math.sin(angle) * radiusZ * variation
    ]);
  }

  tracks.push({
    name: info[0],
    difficulty: info[1],
    description: info[2],
    target: 215 + i * 5,
    maxSpeed: 48 + Math.min(i, 10) * 0.7,
    aiSpeed: 27 + Math.min(i, 10) * 0.35,
    points
  });
});

// =====================================================
// GAME STATE
// =====================================================

let selectedTrack = 0;

let unlockedTracks = Number(
  localStorage.getItem("uaRacingUnlocked") || 1
);

unlockedTracks = THREE.MathUtils.clamp(
  unlockedTracks, 1, tracks.length
);

let curve;
let trackLength = 1;
let trackSamples = [];

let playerCar = null;
let opponents = [];

let gameStarted = false;
let gameFinished = false;

let countdown = 3;
let countdownActive = false;

let raceTime = 0;
let playerSpeed = 0;
let steering = 0;

let playerProgress = 0.02;
let lastPlayerProgress = 0.02;
let completedLaps = 0;

let messageTimer = 0;
let playerFinishTime = 0;

const keys = {};

// =====================================================
// TRACK SELECTION MENU
// =====================================================

function buildTrackMenu() {
  const list = $("track-list");
  list.innerHTML = "";

  tracks.forEach((track, index) => {
    const unlocked = index < unlockedTracks;
    const card = document.createElement("div");

    card.className = `track-option ${unlocked ? "" : "locked"}`;

    const targetText = index === tracks.length - 1
      ? "Complete the championship!"
      : `Target: under ${formatTime(track.target)}`;

    card.innerHTML = `
      <div class="track-details">
        <strong>${index + 1}. ${track.name} — ${track.difficulty}</strong>
        <small>${track.description}<br>${targetText}</small>
      </div>
      <button ${unlocked ? "" : "disabled"}>
        ${unlocked ? "RACE" : "LOCKED 🔒"}
      </button>
    `;

    if (unlocked) {
      card.querySelector("button").addEventListener("click", () => {
        startSelectedTrack(index);
      });
    }

    list.appendChild(card);
  });
}

buildTrackMenu();

// =====================================================
// WORLD
// =====================================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(500, 500),
  new THREE.MeshStandardMaterial({ color: 0x478d4d })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;
ground.receiveShadow = true;
scene.add(ground);

function clearTrackWorld() {
  for (const object of [...scene.children]) {
    if (object.userData.trackObject) {
      scene.remove(object);
      object.geometry?.dispose();

      if (Array.isArray(object.material)) {
        object.material.forEach(m => m.dispose());
      } else {
        object.material?.dispose();
      }
    }
  }

  opponents.forEach(opponent => scene.remove(opponent.car));
  opponents = [];

  if (playerCar) {
    scene.remove(playerCar);
    playerCar = null;
  }
}

// =====================================================
// TRACK GENERATION
// =====================================================

function makeTrack(index) {
  clearTrackWorld();

  const data = tracks[index];

  const points = data.points.map(
    p => new THREE.Vector3(p[0], 0, p[1])
  );

  curve = new THREE.CatmullRomCurve3(
    points, true, "catmullrom", 0.35
  );

  trackLength = curve.getLength();
  trackSamples = [];

  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    trackSamples.push(curve.getPointAt(i / SAMPLE_COUNT));
  }

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const p1 = trackSamples[i];
    const p2 = trackSamples[i + 1];

    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    const length = Math.hypot(dx, dz);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(ROAD_WIDTH, 0.2, length + 0.2),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x343c43 : 0x3c444b,
        roughness: 0.95
      })
    );

    road.position.set(
      (p1.x + p2.x) / 2,
      0.02,
      (p1.z + p2.z) / 2
    );

    road.rotation.y = Math.atan2(dx, dz);
    road.receiveShadow = true;
    road.userData.trackObject = true;
    scene.add(road);

    if (i % 2 === 0) {
      const tangent = new THREE.Vector3(dx, 0, dz).normalize();
      const normal = new THREE.Vector3(tangent.z, 0, -tangent.x);

      for (const side of [-1, 1]) {
        const edge = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.22, length + 0.1),
          new THREE.MeshStandardMaterial({
            color: i % 4 === 0 ? 0xffffff : 0xe34d43
          })
        );

        edge.position.set(
          (p1.x + p2.x) / 2 + normal.x * ROAD_WIDTH / 2 * side,
          0.13,
          (p1.z + p2.z) / 2 + normal.z * ROAD_WIDTH / 2 * side
        );

        edge.rotation.y = road.rotation.y;
        edge.userData.trackObject = true;
        scene.add(edge);
      }
    }

    if (i % 8 === 0) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.035, length * 0.4),
        new THREE.MeshBasicMaterial({ color: 0xf6e9a4 })
      );

      line.position.set(
        (p1.x + p2.x) / 2,
        0.14,
        (p1.z + p2.z) / 2
      );

      line.rotation.y = road.rotation.y;
      line.userData.trackObject = true;
      scene.add(line);
    }
  }

  const start = curve.getPointAt(0);
  const tangent = curve.getTangentAt(0);

  const startLine = new THREE.Mesh(
    new THREE.BoxGeometry(ROAD_WIDTH, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );

  startLine.position.set(start.x, 0.18, start.z);
  startLine.rotation.y = Math.atan2(tangent.x, tangent.z);
  startLine.userData.trackObject = true;
  scene.add(startLine);

  for (let x = -7; x < 7; x++) {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.04, 0.55),
      new THREE.MeshBasicMaterial({
        color: x % 2 === 0 ? 0xffffff : 0x171717
      })
    );

    tile.position.set(
      start.x + x * tangent.z * 0.55,
      0.23,
      start.z - x * tangent.x * 0.55
    );

    tile.userData.trackObject = true;
    scene.add(tile);
  }

  makeScenery(data);
  createTrackMap();
}

// =====================================================
// SCENERY
// =====================================================

function makeScenery(data) {
  for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 90 + Math.random() * 80;

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.45, 3, 7),
      new THREE.MeshStandardMaterial({ color: 0x68452c })
    );

    trunk.position.y = 1.5;

    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(2, 5, 7),
      new THREE.MeshStandardMaterial({
        color:
          data.difficulty === "EXTREME" ||
          data.difficulty === "INSANE"
            ? 0x386d45
            : 0x267344
      })
    );

    leaves.position.y = 5;

    tree.add(trunk, leaves);
    tree.position.set(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    );

    tree.traverse(obj => {
      if (obj.isMesh) obj.castShadow = true;
    });

    tree.userData.trackObject = true;
    scene.add(tree);
  }
}

// =====================================================
// CAR BUILDER
// =====================================================

function createCar(color) {
  const car = new THREE.Group();

  const paint = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.55,
    roughness: 0.3
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x193849,
    metalness: 0.4,
    roughness: 0.15
  });

  const dark = new THREE.MeshStandardMaterial({ color: 0x15191d });
  const tyres = [];

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.65, 4.2),
    paint
  );

  body.position.y = 0.75;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.8, 1.9),
    glass
  );

  cabin.position.set(0, 1.35, 0.15);
  car.add(cabin);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.15, 1.65),
    paint
  );

  roof.position.set(0, 1.78, 0.15);
  car.add(roof);

  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.18, 1.1),
    paint
  );

  hood.position.set(0, 1.05, -1.45);
  car.add(hood);

  for (const x of [-1.05, 1.05]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.3, 20),
        dark
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.47, z);
      car.add(wheel);
      tyres.push(wheel);
    }
  }

  for (const x of [-0.7, 0.7]) {
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.2, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0xfff0bd,
        emissive: 0xffd77a,
        emissiveIntensity: 1.5
      })
    );

    light.position.set(x, 0.92, -2.1);
    car.add(light);
  }

  const spoiler = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.12, 0.4),
    dark
  );

  spoiler.position.set(0, 1.5, 1.9);
  car.add(spoiler);

  car.userData.wheels = tyres;

  car.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(car);
  return car;
}

// =====================================================
// OPPONENTS
// =====================================================

function createOpponents() {
  opponents = [];

  for (let i = 0; i < 3; i++) {
    const car = createCar(carColors[i]);

    opponents.push({
      car,
      totalProgress: 0.02 + i * 0.012,
      speed: tracks[selectedTrack].aiSpeed + (i - 1) * 1.8,
      finished: false,
      finishTime: 0
    });
  }
}

function updateOpponents(delta) {
  opponents.forEach((opponent, index) => {
    if (opponent.finished) return;

    const variation = Math.sin(raceTime * 0.65 + index) * 1.2;
    const actualSpeed = opponent.speed + variation;

    opponent.totalProgress += actualSpeed * delta / trackLength;

    if (opponent.totalProgress >= TOTAL_LAPS) {
      opponent.totalProgress = TOTAL_LAPS;
      opponent.finished = true;
      opponent.finishTime = raceTime;
    }

    const trackProgress = opponent.totalProgress % 1;
    const p = curve.getPointAt(trackProgress);
    const tangent = curve.getTangentAt(trackProgress);

    opponent.car.position.set(p.x, 0, p.z);
    opponent.car.rotation.y = Math.atan2(-tangent.x, -tangent.z);

    opponent.car.userData.wheels.forEach(wheel => {
      wheel.rotation.x -= actualSpeed * delta;
    });
  });
}

// =====================================================
// PLAYER CAR
// =====================================================

function setPlayerAtStart() {
  const p = curve.getPointAt(0.02);
  const tangent = curve.getTangentAt(0.02);

  playerCar = createCar(0x168bd0);
  playerCar.position.set(p.x, 0, p.z);
  playerCar.rotation.y = Math.atan2(-tangent.x, -tangent.z);

  camera.position.set(p.x, 10, p.z + 18);
  camera.lookAt(p);
}

function findNearestProgress(position) {
  let bestIndex = 0;
  let bestDistance = Infinity;

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const p = trackSamples[i];
    const distance = position.distanceToSquared(p);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  }

  return {
    progress: bestIndex / SAMPLE_COUNT,
    distance: Math.sqrt(bestDistance)
  };
}

function updatePlayer(delta) {
  if (!gameStarted || gameFinished || countdownActive) return;

  const data = tracks[selectedTrack];

  const accelerating = keys.w || keys.arrowup;
  const braking = keys.s || keys.arrowdown;
  const left = keys.a || keys.arrowleft;
  const right = keys.d || keys.arrowright;

  if (accelerating) playerSpeed += 24 * delta;
  else playerSpeed -= 7 * delta;

  if (braking) playerSpeed -= 38 * delta;

  playerSpeed = THREE.MathUtils.clamp(
    playerSpeed, -8, data.maxSpeed
  );

  const steeringInput = (left ? 1 : 0) - (right ? 1 : 0);

  steering = THREE.MathUtils.damp(
    steering, steeringInput, 7, delta
  );

  const steeringPower = Math.min(Math.abs(playerSpeed) / 18, 1);

  playerCar.rotation.y += steering * 1.85 * steeringPower * delta;

  const forward = new THREE.Vector3(
    -Math.sin(playerCar.rotation.y),
    0,
    -Math.cos(playerCar.rotation.y)
  );

  playerCar.position.addScaledVector(forward, playerSpeed * delta);

  const nearest = findNearestProgress(playerCar.position);

  if (nearest.distance > ROAD_WIDTH * 0.48) {
    playerSpeed *= Math.pow(0.93, delta * 60);
  }

  const newProgress = nearest.progress;

  if (lastPlayerProgress > 0.82 && newProgress < 0.18) {
    completedLaps++;

    if (completedLaps >= TOTAL_LAPS) {
      completedLaps = TOTAL_LAPS;
      playerProgress = newProgress;
      playerFinishTime = raceTime;
      finishRace();
    } else {
      showMessage(`LAP ${completedLaps + 1}!`);
    }
  }

  playerProgress = newProgress;
  lastPlayerProgress = newProgress;

  playerCar.userData.wheels.forEach(wheel => {
    wheel.rotation.x -= playerSpeed * delta;
  });
}

// =====================================================
// LIVE TRACK MAP — EXISTING HTML SVG
// =====================================================

const mapRoad = $("map-road");
const mapRoadEdge = $("map-road-edge");
const mapMarkers = $("map-car-markers");

let cachedMap = null;

function getMapCoordinates() {
  const width = 240;
  const height = 170;
  const padding = 20;

  const xs = trackSamples.map(p => p.x);
  const zs = trackSamples.map(p => p.z);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);

  const scale = Math.min(
    (width - padding * 2) / Math.max(1, maxX - minX),
    (height - padding * 2) / Math.max(1, maxZ - minZ)
  );

  return {
    minX,
    minZ,
    scale,
    offsetX: (width - (maxX - minX) * scale) / 2,
    offsetY: (height - (maxZ - minZ) * scale) / 2
  };
}

function convertMapPoint(p, map) {
  return {
    x: map.offsetX + (p.x - map.minX) * map.scale,
    y: map.offsetY + (p.z - map.minZ) * map.scale
  };
}

function createTrackMap() {
  if (!mapRoad || !mapRoadEdge || !mapMarkers) return;

  cachedMap = getMapCoordinates();

  const path = trackSamples.map((p, i) => {
    const point = convertMapPoint(p, cachedMap);
    return `${i === 0 ? "M" : "L"} ${point.x} ${point.y}`;
  }).join(" ") + " Z";

  mapRoadEdge.setAttribute("d", path);
  mapRoad.setAttribute("d", path);

  mapMarkers.innerHTML = "";
}

function drawTrackMap() {
  if (!curve || !trackSamples.length || !mapMarkers || !cachedMap) return;

  function mapPoint(progress) {
    const wrapped = ((progress % 1) + 1) % 1;
    const p = curve.getPointAt(wrapped);
    return convertMapPoint(p, cachedMap);
  }

  mapMarkers.innerHTML = "";

  const cars = [];

  if (playerCar) {
    cars.push({
      progress: Math.min(TOTAL_LAPS, completedLaps + playerProgress),
      color: "#168bd0",
      radius: 5
    });
  }

  opponents.forEach((opponent, index) => {
    cars.push({
      progress: opponent.totalProgress,
      color: mapColors[index],
      radius: 4
    });
  });

  cars.forEach(car => {
    const point = mapPoint(car.progress);
    const circle = document.createElementNS(SVG_NS, "circle");

    circle.setAttribute("cx", point.x);
    circle.setAttribute("cy", point.y);
    circle.setAttribute("r", car.radius);
    circle.setAttribute("fill", car.color);
    circle.setAttribute("class", "map-car-marker");

    mapMarkers.appendChild(circle);
  });
}

// =====================================================
// CAMERA
// =====================================================

function updateCamera(delta) {
  if (!playerCar) return;

  const behind = new THREE.Vector3(
    Math.sin(playerCar.rotation.y) * 14,
    8,
    Math.cos(playerCar.rotation.y) * 14
  );

  const target = playerCar.position.clone().add(behind);

  camera.position.lerp(
    target,
    1 - Math.pow(0.001, delta)
  );

  camera.lookAt(
    playerCar.position.x,
    1.4,
    playerCar.position.z
  );
}

// =====================================================
// RACE POSITION
// =====================================================

function getPosition() {
  const playerTotalProgress = Math.min(
    TOTAL_LAPS,
    completedLaps + playerProgress
  );

  let position = 1;

  opponents.forEach(opponent => {
    if (opponent.finished) {
      if (
        playerFinishTime === 0 ||
        opponent.finishTime < playerFinishTime
      ) {
        position++;
      }
    } else if (opponent.totalProgress > playerTotalProgress) {
      position++;
    }
  });

  return position;
}

// =====================================================
// LIVE LEADERBOARD
// =====================================================

function updateLeaderboard() {
  const list = $("leaderboard-list");
  if (!list) return;

  const racers = [{
    name: "YOU",
    progress: Math.min(
      TOTAL_LAPS,
      completedLaps + playerProgress
    ),
    colorClass: "player-swatch",
    isPlayer: true
  }];

  opponents.forEach((opponent, index) => {
    racers.push({
      name: `RIVAL ${index + 1}`,
      progress: opponent.totalProgress,
      colorClass: ["red-swatch", "yellow-swatch", "purple-swatch"][index],
      isPlayer: false
    });
  });

  racers.sort((a, b) => b.progress - a.progress);

  list.innerHTML = "";

  racers.forEach((racer, index) => {
    const lapNumber = Math.min(
      TOTAL_LAPS,
      Math.floor(racer.progress) + 1
    );

    const row = document.createElement("li");
    row.className = `leader-row ${racer.isPlayer ? "player-row" : ""}`;

    row.innerHTML = `
      <span class="rank">${index + 1}</span>
      <span class="car-swatch ${racer.colorClass}"></span>
      <span class="driver-name">${racer.name}</span>
      <span class="driver-progress">LAP ${lapNumber}</span>
    `;

    list.appendChild(row);
  });

  const status = $("leaderboard-status");

  if (status) {
    status.textContent = gameFinished
      ? "FINISHED"
      : gameStarted
        ? "RACING"
        : "GRID";
  }
}

// =====================================================
// HUD
// =====================================================

function updateHUD() {
  $("track-name").textContent = tracks[selectedTrack].name;

  $("lap").textContent =
    `${Math.min(completedLaps + 1, TOTAL_LAPS)} / ${TOTAL_LAPS}`;

  const mins = Math.floor(raceTime / 60);
  const secs = Math.floor(raceTime % 60);
  const tenths = Math.floor((raceTime % 1) * 10);

  $("time").textContent =
    `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;

  const kmh = Math.round(Math.abs(playerSpeed) * 5.5);

  $("speed").textContent = kmh;
  $("speed-fill").style.width =
    `${Math.min(100, kmh / 280 * 100)}%`;

  $("position").textContent = `POSITION ${getPosition()}/4`;

  updateLeaderboard();
}

// =====================================================
// RACE FLOW
// =====================================================

function startSelectedTrack(index) {
  if (index < 0 || index >= tracks.length || index >= unlockedTracks) {
    return;
  }

  selectedTrack = index;

  $("track-screen").classList.add("hidden");
  $("finish-screen").classList.add("hidden");

  makeTrack(index);
  createOpponents();
  setPlayerAtStart();

  completedLaps = 0;
  raceTime = 0;
  playerSpeed = 0;
  steering = 0;

  playerProgress = 0.02;
  lastPlayerProgress = 0.02;
  playerFinishTime = 0;

  gameFinished = false;
  gameStarted = true;

  countdownActive = true;
  countdown = 3;

  $("track-name").textContent = tracks[index].name;
  $("lap").textContent = "1 / 3";
  $("time").textContent = "00:00.0";

  $("countdown-screen").classList.remove("hidden");
  $("countdown-number").textContent = "3";

  createTrackMap();
  updateHUD();
  drawTrackMap();
}

function finishRace() {
  if (gameFinished) return;

  playerFinishTime = raceTime;
  const position = getPosition();

  gameFinished = true;
  gameStarted = false;
  playerSpeed = 0;

  const target = tracks[selectedTrack].target;
  const wonOnTime = raceTime < target;
  const nextTrack = selectedTrack + 1;

  $("finish-title").textContent =
    position === 1 ? "FIRST PLACE!" :
    position === 2 ? "SECOND PLACE!" :
    position === 3 ? "THIRD PLACE!" :
    "RACE COMPLETE!";

  let result =
    `Your time: ${formatTime(raceTime)}. Target: ${formatTime(target)}.`;

  if (selectedTrack === tracks.length - 1) {
    result += " You completed all 20 tracks!";
    $("unlock-message").textContent = "20 LEVELS COMPLETED!";
  } else if (wonOnTime) {
    if (nextTrack + 1 > unlockedTracks) {
      unlockedTracks = nextTrack + 1;
      localStorage.setItem("uaRacingUnlocked", String(unlockedTracks));
    }

    result += " You beat the target and unlocked the next track!";
    $("unlock-message").textContent =
      `LEVEL ${nextTrack + 1} UNLOCKED!`;
  } else {
    result += " Beat the target time to unlock the next level.";
    $("unlock-message").textContent =
      "Try again to beat the target!";
  }

  result += ` Final position: ${position}/4.`;

  $("finish-description").textContent = result;

  $("countdown-screen").classList.add("hidden");
  $("finish-screen").classList.remove("hidden");

  updateLeaderboard();
  buildTrackMenu();
}

function showMessage(text) {
  $("message").textContent = text;
  messageTimer = 1.5;
}

// =====================================================
// BUTTONS
// =====================================================

$("continue-button").addEventListener("click", () => {
  const next = selectedTrack + 1;

  if (next < tracks.length && next < unlockedTracks) {
    startSelectedTrack(next);
  } else {
    $("finish-screen").classList.add("hidden");
    $("track-screen").classList.remove("hidden");
  }
});

$("tracks-button").addEventListener("click", () => {
  $("finish-screen").classList.add("hidden");
  $("track-screen").classList.remove("hidden");
  buildTrackMenu();
});

$("retry-button").addEventListener("click", () => {
  startSelectedTrack(selectedTrack);
});

// =====================================================
// KEYBOARD + MOBILE CONTROLS
// =====================================================

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  keys[key] = true;

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
  ) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });
});

document.querySelectorAll("[data-key]").forEach(button => {
  const key = button.dataset.key;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[key] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => {
      keys[key] = false;
    });
  });
});

// =====================================================
// MAIN LOOP
// =====================================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (countdownActive) {
    countdown -= delta;

    $("countdown-number").textContent =
      countdown > 0 ? Math.ceil(countdown) : "GO!";

    if (countdown <= 0) {
      countdownActive = false;
      $("countdown-screen").classList.add("hidden");
      showMessage("GO!");
    }
  }

  if (gameStarted && !gameFinished && !countdownActive) {
    raceTime += delta;

    updatePlayer(delta);
    updateOpponents(delta);
    updateHUD();
  }

  if (messageTimer > 0) {
    messageTimer -= delta;

    if (messageTimer <= 0) {
      $("message").textContent = "";
    }
  }

  if (playerCar) updateCamera(delta);

  drawTrackMap();
  renderer.render(scene, camera);
}

animate();

// =====================================================
// RESIZE
// =====================================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
