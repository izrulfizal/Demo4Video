const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealNodes = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealNodes.forEach((node, index) => {
  node.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
  if (prefersReducedMotion) {
    node.classList.add("is-visible");
    return;
  }
  revealObserver.observe(node);
});

async function initScene() {
  try {
    const THREE = await import("https://unpkg.com/three@0.167.1/build/three.module.js");
    const canvas = document.getElementById("scene");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 11);

    const group = new THREE.Group();
    scene.add(group);

    const ambient = new THREE.AmbientLight(0x88bbff, 1.6);
    const point = new THREE.PointLight(0x6ee7ff, 20, 30, 2);
    point.position.set(0, 1, 7);
    scene.add(ambient, point);

    const orbGeometry = new THREE.IcosahedronGeometry(1.2, 8);
    const orbMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x6ee7ff,
      emissive: 0x163b5e,
      metalness: 0.12,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
      wireframe: true
    });
    const orb = new THREE.Mesh(orbGeometry, orbMaterial);
    orb.position.set(-2.6, 1.2, 0);
    group.add(orb);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.035, 18, 180),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = 1.2;
    ring.rotation.y = 0.45;
    group.add(ring);

    const particlesGeometry = new THREE.BufferGeometry();
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i += 1) {
      const index = i * 3;
      positions[index] = (Math.random() - 0.5) * 18;
      positions[index + 1] = (Math.random() - 0.5) * 14;
      positions[index + 2] = (Math.random() - 0.5) * 12;
    }

    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({
        color: 0xf8fbff,
        size: 0.035,
        transparent: true,
        opacity: 0.8
      })
    );

    scene.add(particles);

    const pointer = { x: 0, y: 0 };

    function handlePointerMove(event) {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    }

    function setSize() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    setSize();
    window.addEventListener("resize", setSize);
    window.addEventListener("pointermove", handlePointerMove);

    let scrollY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        scrollY = window.scrollY;
      },
      { passive: true }
    );

    const clock = new THREE.Clock();

    function animate() {
      const elapsed = clock.getElapsedTime();
      const motionFactor = prefersReducedMotion ? 0.12 : 1;
      const scrollInfluence = scrollY * 0.00045;

      orb.rotation.x = elapsed * 0.18 * motionFactor;
      orb.rotation.y = elapsed * 0.3 * motionFactor;
      ring.rotation.z = elapsed * 0.12 * motionFactor;

      group.position.x += ((pointer.x * 0.9) - group.position.x) * 0.035;
      group.position.y += ((-pointer.y * 0.65) - group.position.y) * 0.035;
      group.position.z = -scrollInfluence * 3;

      particles.rotation.y = elapsed * 0.022 * motionFactor;
      particles.rotation.x = elapsed * 0.012 * motionFactor;
      particles.position.y = -scrollInfluence * 1.4;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    animate();
  } catch (error) {
    document.documentElement.classList.add("no-three");
    console.warn("three.js background disabled:", error);
  }
}

initScene();
