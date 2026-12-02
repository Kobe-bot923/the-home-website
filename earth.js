import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const mount = document.querySelector("#earth-canvas");

if (mount) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 3.45);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);

  const loader = new THREE.TextureLoader();
  const colorMap = loader.load("https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg");
  colorMap.colorSpace = THREE.SRGBColorSpace;
  const normalMap = loader.load("https://threejs.org/examples/textures/planets/earth_normal_2048.jpg");
  const specularMap = loader.load("https://threejs.org/examples/textures/planets/earth_specular_2048.jpg");

  const globe = new THREE.Group();
  globe.rotation.z = THREE.MathUtils.degToRad(-23.4);
  globe.rotation.y = -3.45;
  scene.add(globe);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 96),
    new THREE.MeshPhongMaterial({
      map: colorMap,
      normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      specularMap,
      specular: new THREE.Color(0x6e8f88),
      shininess: 9
    })
  );
  globe.add(sphere);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.035, 96, 96),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float glow = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
          gl_FragColor = vec4(0.22, 0.78, 0.68, 1.0) * glow;
        }
      `
    })
  );
  scene.add(atmosphere);

  scene.add(new THREE.HemisphereLight(0x6b9c92, 0x010302, 0.72));
  const sunlight = new THREE.DirectionalLight(0xf5f0dc, 3.1);
  sunlight.position.set(-3.4, 2.1, 4.6);
  scene.add(sunlight);
  const rimLight = new THREE.DirectionalLight(0x2bb59a, 1.25);
  rimLight.position.set(3.5, -1.2, -1.5);
  scene.add(rimLight);

  const starGeometry = new THREE.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 560; i += 1) {
    const radius = 7 + Math.random() * 15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi)
    );
  }
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xa9c7c0, size: 0.018, transparent: true, opacity: 0.72 })));

  let pointerX = 0;
  let pointerY = 0;
  let width = 0;
  let height = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    width = mount.clientWidth;
    height = mount.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    const mobile = width < 700;
    globe.scale.setScalar(mobile ? 1.03 : 0.82);
    atmosphere.scale.setScalar(mobile ? 1.03 : 0.82);
    globe.position.set(mobile ? 0.42 : 0.28, mobile ? 0.2 : -0.02, 0);
    atmosphere.position.copy(globe.position);
  }

  window.addEventListener("pointermove", (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 0.12;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 0.08;
  }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  resize();

  function render() {
    if (!reduceMotion) globe.rotation.y += 0.00065;
    globe.rotation.x += (pointerY - globe.rotation.x) * 0.018;
    scene.rotation.y += (pointerX - scene.rotation.y) * 0.012;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }
  render();
}
