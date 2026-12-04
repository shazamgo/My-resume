import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  const toastEl = document.getElementById("toast");
  const motionBtn = document.getElementById("toggle-3d-motion");
  const webglStatus = document.getElementById("webgl-status");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  // Mobile Menu
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // Copy Buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Value: ${value}`);
      }
    });
  });

  // 3D Tilt Physics on Cards
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      const maxTilt = Number(card.getAttribute("data-tilt-max") || 10);
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt;
        const ry = (px - 0.5) * maxTilt;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  // Interactive 3D Rotating Cube
  const cubeEl = document.getElementById("cube-3d");
  const cubeStage = document.getElementById("cube-stage");
  const faceBtns = document.querySelectorAll(".face-btn");

  const faceRotations = {
    front: { x: -8, y: 8 },
    back: { x: -8, y: 188 },
    right: { x: -8, y: -82 },
    left: { x: -8, y: 98 },
    top: { x: -86, y: 10 },
    bottom: { x: 94, y: 10 },
  };

  let cubeRotX = -16;
  let cubeRotY = 24;
  let isDraggingCube = false;
  let startX = 0;
  let startY = 0;

  function applyCubeRotation() {
    if (cubeEl) {
      cubeEl.style.transform = `rotateX(${cubeRotX}deg) rotateY(${cubeRotY}deg)`;
    }
  }

  faceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const face = btn.getAttribute("data-face");
      const target = faceRotations[face];
      if (!target) return;
      faceBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      cubeRotX = target.x;
      cubeRotY = target.y;
      applyCubeRotation();
    });
  });

  if (cubeStage && cubeEl) {
    cubeStage.addEventListener("pointerdown", (e) => {
      isDraggingCube = true;
      startX = e.clientX;
      startY = e.clientY;
      cubeEl.classList.add("is-dragging");
      cubeStage.setPointerCapture(e.pointerId);
    });

    cubeStage.addEventListener("pointermove", (e) => {
      if (!isDraggingCube) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      cubeRotY += dx * 0.55;
      cubeRotX -= dy * 0.55;
      applyCubeRotation();
    });

    const endDrag = () => {
      isDraggingCube = false;
      cubeEl.classList.remove("is-dragging");
    };
    cubeStage.addEventListener("pointerup", endDrag);
    cubeStage.addEventListener("pointercancel", endDrag);
  }

  // 3D Flip Project Card
  const flipBtn = document.getElementById("flip-project-btn");
  const flipCard = document.getElementById("project-flip-card");
  if (flipBtn && flipCard) {
    flipBtn.addEventListener("click", () => {
      flipCard.classList.toggle("is-flipped");
    });
  }

  // Skill Filter & Search
  const filterPills = document.querySelectorAll(".filter-pill");
  const skillCards = document.querySelectorAll(".skill-card-3d");
  const skillSearch = document.getElementById("skill-search");
  const skillsEmpty = document.getElementById("skills-empty");
  let activeGroup = "all";

  function applySkillFilters() {
    const query = (skillSearch ? skillSearch.value : "").trim().toLowerCase();
    let visible = 0;

    skillCards.forEach((card) => {
      const group = card.getAttribute("data-group") || "";
      const groupOk = activeGroup === "all" || group === activeGroup;
      const title = (card.querySelector("h3")?.textContent || "").toLowerCase();
      let textOk = query === "" || title.includes(query);

      card.querySelectorAll(".tag-cloud span").forEach((tag) => {
        const match = query !== "" && (tag.textContent || "").toLowerCase().includes(query);
        tag.classList.toggle("is-match", match);
        if (match) textOk = true;
      });

      const show = groupOk && textOk;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (skillsEmpty) skillsEmpty.hidden = visible > 0;
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      activeGroup = pill.getAttribute("data-filter") || "all";
      applySkillFilters();
    });
  });

  if (skillSearch) {
    skillSearch.addEventListener("input", applySkillFilters);
  }

  // Active Nav Highlight
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".desktop-nav .nav-link");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  sections.forEach((s) => observer.observe(s));

  // WebGL 3D Scene (Three.js)
  let motionEnabled = !reducedMotion;
  const canvas = document.getElementById("bg-3d-canvas");

  if (!canvas) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const cyanLight = new THREE.PointLight(0x38bdf8, 4, 30);
    cyanLight.position.set(4, 4, 6);
    scene.add(cyanLight);

    const violetLight = new THREE.PointLight(0xa78bfa, 3.5, 30);
    violetLight.position.set(-5, -3, 4);
    scene.add(violetLight);

    // Groups for the 3 switchable 3D modes
    const coreGroup = new THREE.Group();
    const torusGroup = new THREE.Group();
    const matrixGroup = new THREE.Group();
    scene.add(coreGroup, torusGroup, matrixGroup);

    // Mode 1: Ops Core & Orbiting Satellites
    const icosaGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const icosaMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      wireframe: true,
      emissive: 0x075985,
      emissiveIntensity: 0.75,
    });
    const coreMesh = new THREE.Mesh(icosaGeo, icosaMat);
    coreGroup.add(coreMesh);

    const innerGeo = new THREE.OctahedronGeometry(0.95, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      roughness: 0.25,
      metalness: 0.8,
    });
    coreGroup.add(new THREE.Mesh(innerGeo, innerMat));

    const ringGeo = new THREE.TorusGeometry(2.65, 0.025, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 3;
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.4 }));
    ring2.rotation.y = Math.PI / 3;
    coreGroup.add(ring2);

    const satGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const satMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x065f46 });
    const satellites = [];
    for (let i = 0; i < 8; i++) {
      const sat = new THREE.Mesh(satGeo, satMat);
      const angle = (i / 8) * Math.PI * 2;
      sat.userData = { angle, radius: 2.65 + (i % 2) * 0.45, speed: 0.45 + (i % 3) * 0.15 };
      coreGroup.add(sat);
      satellites.push(sat);
    }

    // Mode 2: Telecom Flux Knot
    const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.42, 140, 24);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      wireframe: true,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.6,
    });
    torusGroup.add(new THREE.Mesh(knotGeo, knotMat));
    torusGroup.visible = false;

    // Mode 3: Node Lattice Grid
    const cubeGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
    const cubeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.65 });
    for (let x = -2; x <= 2; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const m = new THREE.Mesh(cubeGeo, cubeMat);
          m.position.set(x * 0.95, y * 0.95, z * 0.95);
          matrixGroup.add(m);
        }
      }
    }
    matrixGroup.visible = false;

    // 3D Starfield Particles
    const starCount = 650;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 28;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.055, transparent: true, opacity: 0.75 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Mode Switcher
    let activeMode = "core";
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.getAttribute("data-scene-mode") || "core";
        document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        coreGroup.visible = activeMode === "core";
        torusGroup.visible = activeMode === "torus";
        matrixGroup.visible = activeMode === "matrix";
      });
    });

    if (motionBtn) {
      motionBtn.addEventListener("click", () => {
        motionEnabled = !motionEnabled;
        motionBtn.textContent = `3D Motion: ${motionEnabled ? "ON" : "PAUSED"}`;
      });
    }

    // Pointer Parallax
    let targetX = 0;
    let targetY = 0;
    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollRatio = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      if (motionEnabled) {
        coreGroup.rotation.y = t * 0.25 + scrollRatio * 2.2;
        coreGroup.rotation.x = Math.sin(t * 0.2) * 0.25;
        ring1.rotation.z = t * 0.35;
        ring2.rotation.x = t * 0.3;

        satellites.forEach((sat) => {
          const a = sat.userData.angle + t * sat.userData.speed;
          sat.position.set(
            Math.cos(a) * sat.userData.radius,
            Math.sin(a * 1.4) * 0.9,
            Math.sin(a) * sat.userData.radius
          );
          sat.rotation.x = t;
          sat.rotation.y = t;
        });

        torusGroup.rotation.y = t * 0.3 + scrollRatio * 2;
        torusGroup.rotation.x = t * 0.18;

        matrixGroup.rotation.y = t * 0.22 + scrollRatio * 1.8;
        matrixGroup.rotation.x = Math.sin(t * 0.25) * 0.3;

        stars.rotation.y = t * 0.02;
      }

      camera.position.x += (targetX * 1.15 - camera.position.x) * 0.04;
      camera.position.y += (-targetY * 0.85 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();
  } catch {
    if (webglStatus) webglStatus.textContent = "CSS 3D MODE";
  }
});
