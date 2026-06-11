import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Scene setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.035);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 2, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.body.appendChild(renderer.domElement);

// Post-processing (bloom)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.8,  // strength
  0.4,  // radius
  0.85  // threshold
);
composer.addPass(bloomPass);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 3;
controls.maxDistance = 20;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0x6366f1, 30, 20);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xf472b6, 30, 20);
pointLight2.position.set(-5, -3, -5);
scene.add(pointLight2);

const pointLight3 = new THREE.PointLight(0x34d399, 20, 15);
pointLight3.position.set(0, 5, -5);
scene.add(pointLight3);

// Materials
const mainMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 0.9,
  roughness: 0.1,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  metalness: 0.0,
  roughness: 0.0,
  transmission: 0.95,
  thickness: 0.5,
  ior: 1.5,
});

const wireframeMaterial = new THREE.MeshBasicMaterial({
  color: 0x6366f1,
  wireframe: true,
  transparent: true,
  opacity: 0.3,
});

// Central object - Icosahedron
const centralGeo = new THREE.IcosahedronGeometry(1.2, 1);
const centralMesh = new THREE.Mesh(centralGeo, mainMaterial);
scene.add(centralMesh);

// Glass sphere around central object
const glassGeo = new THREE.IcosahedronGeometry(1.8, 4);
const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
scene.add(glassMesh);

// Wireframe outer shell
const wireGeo = new THREE.IcosahedronGeometry(2.2, 1);
const wireMesh = new THREE.Mesh(wireGeo, wireframeMaterial);
scene.add(wireMesh);

// Orbiting objects
const orbiters = [];
const orbitGeometries = [
  new THREE.OctahedronGeometry(0.3, 0),
  new THREE.TetrahedronGeometry(0.3, 0),
  new THREE.BoxGeometry(0.4, 0.4, 0.4),
  new THREE.TorusGeometry(0.25, 0.08, 8, 24),
  new THREE.ConeGeometry(0.2, 0.5, 6),
  new THREE.DodecahedronGeometry(0.25, 0),
];

for (let i = 0; i < 12; i++) {
  const geo = orbitGeometries[i % orbitGeometries.length];
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setHSL(i / 12, 0.7, 0.6),
    metalness: 0.7,
    roughness: 0.2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const radius = 3 + Math.random() * 1.5;
  const speed = 0.2 + Math.random() * 0.4;
  const offset = (i / 12) * Math.PI * 2;
  const tilt = (Math.random() - 0.5) * 1.5;

  orbiters.push({ mesh, radius, speed, offset, tilt });
  scene.add(mesh);
}

// Floating particles
const particleCount = 500;
const particlesGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 30;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particlesMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.02,
  transparent: true,
  opacity: 0.6,
  sizeAttenuation: true,
});
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// Ground reflection plane
const groundGeo = new THREE.PlaneGeometry(40, 40);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x111111,
  metalness: 0.9,
  roughness: 0.4,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -3;
scene.add(ground);

// Animation loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Central object rotation
  centralMesh.rotation.x = t * 0.3;
  centralMesh.rotation.y = t * 0.5;

  // Glass shell slow rotation
  glassMesh.rotation.y = -t * 0.15;
  glassMesh.rotation.x = t * 0.1;

  // Wireframe rotation
  wireMesh.rotation.x = -t * 0.2;
  wireMesh.rotation.z = t * 0.15;

  // Orbiting objects
  for (const orb of orbiters) {
    const angle = t * orb.speed + orb.offset;
    orb.mesh.position.x = Math.cos(angle) * orb.radius;
    orb.mesh.position.z = Math.sin(angle) * orb.radius;
    orb.mesh.position.y = Math.sin(angle * 0.7) * orb.tilt;
    orb.mesh.rotation.x = t * 0.8;
    orb.mesh.rotation.y = t * 1.2;
  }

  // Animate lights
  pointLight1.position.x = Math.sin(t * 0.3) * 6;
  pointLight1.position.z = Math.cos(t * 0.3) * 6;
  pointLight2.position.x = Math.cos(t * 0.5) * 5;
  pointLight2.position.z = Math.sin(t * 0.5) * 5;

  // Slow particle rotation
  particles.rotation.y = t * 0.02;

  controls.update();
  composer.render();
}

animate();

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
