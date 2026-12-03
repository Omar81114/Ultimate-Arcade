
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#scene');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#6bb7b4');
scene.fog = new THREE.Fog('#6bb7b4', 24, 90);

const camera = new THREE.PerspectiveCamera(
  55,
  innerWidth / innerHeight,
  0.1,
  150
);

camera.position.set(0, 7, 19);
camera.lookAt(0, 2, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

mount.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xd8f5ed, 0x76533d, 2));

const sun = new THREE.DirectionalLight(0xffe2b3, 3.2);
sun.position.set(-12, 20, 10);
sun.castShadow = true;
scene.add(sun);

// Materials
const mat = (color, roughness = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const sand = mat('#e7bd83');
const grass = mat('#477c55');
const white = mat('#f4e9d2');
const terracotta = mat('#c96f4c');
const blue = mat('#4b9eae');

// Box helper
function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

// Trees
function tree(x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.12 * scale,
      0.18 * scale,
      1.6 * scale,
      7
    ),
    mat('#765039')
  );

  trunk.position.set(x, 0.8 * scale, z);
  trunk.castShadow = true;
  scene.add(trunk);

  for (let i = 0; i < 3; i++) {
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.65 * scale, 9, 7),
      mat(i === 1 ? '#3f8056' : '#548e5c')
    );

    crown.position.set(
      x + (i - 1) * 0.25 * scale,
      1.65 * scale + i * 0.22 * scale,
      z
    );

    crown.castShadow = true;
    scene.add(crown);
  }
}

// Island
const island = new THREE.Mesh(
  new THREE.CylinderGeometry(19, 22, 3, 64),
  sand
);

island.position.y = -1.6;
island.receiveShadow = true;
scene.add(island);

// Grass
const meadow = new THREE.Mesh(
  new THREE.CylinderGeometry(16.5, 18, 1.2, 64),
  grass
);

meadow.position.y = 0.35;
meadow.receiveShadow = true;
scene.add(meadow);

// Water
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  mat('#398e9c', 0.35)
);

water.rotation.x = -Math.PI / 2;
water.position.y = -3.2;
scene.add(water);

// Palm-like island trees
for (let i = 0; i < 18; i++) {
  const angle = i / 18 * Math.PI * 2;

  tree(
    Math.cos(angle) * 13.8,
    Math.sin(angle) * 13.8,
    0.8 + Math.random() * 0.5
  );
}

// Village buildings
const buildings = [
  [-7, -8, 3.2, 3.8, terracotta],
  [-3, -10, 2.7, 4.8, white],
  [1, -10, 3.2, 3.5, blue],
  [5, -8, 3.3, 4.4, mat('#d9a45f')]
];

for (const [x, z, w, h, material] of buildings) {
  box(w, h, 2.4, material, x, h / 2 + 0.7, z);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(w * 0.78, 0.9, 4),
    terracotta
  );

  roof.position.set(x, h + 1.1, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);

  box(
    0.55, 1.2, 0.12,
    mat('#5c8790'),
    x, 0.9 + h * 0.35, z + 1.25
  );
}

// Stone path
const path = new THREE.Mesh(
  new THREE.BoxGeometry(4, 0.12, 18),
  mat('#d9c69f')
);

path.position.set(0, 0.98, 3);
path.rotation.y = -0.18;
scene.add(path);

// Portal positions and colours
const portalColors = [
  0x65d6b0,
  0xb2d76b,
  0xf5bd73,
  0x70c8e8
];

const portalPositions = [
  [-5, 1.5, 2],
  [5, 1.5, 2],
  [-5, 1.5, 8],
  [5, 1.5, 8]
];

const portals = [];

portalPositions.forEach(([x, y, z], i) => {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  scene.add(group);

  const glow = new THREE.MeshBasicMaterial({
    color: portalColors[i]
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.13, 12, 48),
    glow
  );

  ring.position.y = 1.45;
  group.add(ring);

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 40),
    new THREE.MeshBasicMaterial({
      color: portalColors[i],
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide
    })
  );

  inner.position.set(0, 1.45, -0.08);
  group.add(inner);

  const pillarMaterial = mat('#e9d9b8');

  box(0.25, 2.8, 0.35, pillarMaterial, x - 1.05, 2.1, z);
  box(0.25, 2.8, 0.35, pillarMaterial, x + 1.05, 2.1, z);
  box(2.35, 0.3, 0.4, pillarMaterial, x, 3.5, z);

  portals.push(group);
});

// Small boat
const boat = box(
  2.3, 0.35, 0.8,
  terracotta,
  8, -2.7, -12
);

boat.rotation.y = -0.5;

const sail = new THREE.Mesh(
  new THREE.ConeGeometry(0.8, 2, 3),
  white
);

sail.position.set(8.1, -1.35, -12);
sail.rotation.z = 0.15;
scene.add(sail);

// Animation
let time = 0;

function animate() {
  requestAnimationFrame(animate);

  time += 0.01;

  camera.position.x = Math.sin(time * 0.18) * 0.65;
  camera.position.y = 7 + Math.sin(time * 0.5) * 0.12;
  camera.lookAt(0, 2, 0);

  portals.forEach((portal, i) => {
    portal.rotation.y = Math.sin(time + i) * 0.08;
    portal.position.y =
      1.5 + Math.sin(time * 1.4 + i) * 0.08;
  });

  boat.position.x = 8 + Math.sin(time * 0.4) * 0.4;

  renderer.render(scene, camera);
}

animate();

// Responsive resizing
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
});
