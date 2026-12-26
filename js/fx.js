// =========================================================
// Advanced effects: 3D hero scene, tilt cards, cursor, magnetic buttons,
// scroll progress, hero word reveal.
// Turned off for: ?export (Framer/Figma copy), reduced motion, touch devices (partly).
// =========================================================
(function () {
  const EXPORT = location.search.includes("export");
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = window.matchMedia("(hover: none)").matches;
  if (EXPORT) return;

  const css = (n) => getComputedStyle(document.body).getPropertyValue(n).trim();

  // ---------- Scroll progress bar ----------
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (REDUCED) return;

  // ---------- Hero headline: words rise in ----------
  const h1 = document.querySelector(".hero h1");
  if (h1) {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
            const outer = document.createElement("span"); outer.className = "w";
            const inner = document.createElement("span"); inner.textContent = w;
            inner.style.animationDelay = (0.15 + i++ * 0.08) + "s";
            outer.appendChild(inner); frag.appendChild(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h1);
    h1.classList.add("split");
  }

  // ---------- 3D tilt + glare on cards ----------
  if (!TOUCH) {
    document.querySelectorAll(".svc, .tool-group, .stat, .steps li, .about-facts > div, .gif-frame, .orbit-card").forEach((el) => {
      el.classList.add("tilt");
      const glare = document.createElement("span");
      glare.className = "glare";
      el.appendChild(glare);
      const max = el.matches(".gif-frame, .orbit-card") ? 8 : 6;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
        glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.16), transparent 55%)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; glare.style.background = "transparent"; });
    });
  }

  // ---------- Custom cursor ----------
  if (!TOUCH) {
    const dot = document.createElement("div"); dot.className = "cur-dot";
    const ring = document.createElement("div"); ring.className = "cur-ring";
    document.body.append(dot, ring);
    document.documentElement.classList.add("has-cursor");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px)`; });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, .tab, input, textarea, select").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("big"));
      el.addEventListener("mouseleave", () => ring.classList.remove("big"));
    });
    document.addEventListener("mouseleave", () => { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener("mouseenter", () => { dot.style.opacity = ring.style.opacity = 1; });
  }

  // ---------- Magnetic buttons ----------
  if (!TOUCH) {
    document.querySelectorAll(".btn, .socials a").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });
  }


  // ---------- Floating 3D skill & tool icons (whole page) ----------
  (function floatingIcons() {
    const list = [
      "fa-brands fa-figma", "fa-brands fa-wordpress", "fa-brands fa-shopify", "fa-brands fa-instagram",
      "fa-brands fa-youtube", "fa-brands fa-meta", "fa-brands fa-google", "fa-brands fa-linkedin",
      "fa-brands fa-behance", "fa-brands fa-html5", "fa-brands fa-css3-alt", "fa-brands fa-js",
      "fa-brands fa-facebook", "fa-brands fa-python", "fa-solid fa-film", "fa-solid fa-podcast",
      "fa-solid fa-gem", "fa-solid fa-hashtag", "fa-solid fa-pen-nib", "fa-solid fa-magnifying-glass-chart",
      "fa-solid fa-clapperboard", "fa-solid fa-palette", "fa-solid fa-code", "fa-solid fa-bullhorn",
      "fa-solid fa-location-dot", "fa-solid fa-pen-to-square", "fa-solid fa-chart-line", "fa-solid fa-swatchbook",
    ];
    if (innerWidth <= 720) return; // phones: no floating icons (cleaner)
    const count = TOUCH ? 12 : list.length;
    const layer = document.createElement("div");
    layer.className = "float-icons";
    layer.setAttribute("aria-hidden", "true");
    document.body.prepend(layer);
    const items = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      const z = Math.random();                      // 0 = far, 1 = near
      el.className = "fi" + (z > 0.66 ? " near" : z < 0.33 ? " far" : "");
      el.innerHTML = `<i class="${list[i % list.length]}"></i>`;
      layer.appendChild(el);
      items.push({
        el, z,
        x: Math.random() * 100,                       // vw
        y: Math.random() * 100,                       // % of one "screen", repeats while scrolling
        spin: (Math.random() - 0.5) * 40,             // deg / s
        bob: Math.random() * Math.PI * 2,
        size: 26 + z * 34,
      });
    }
    let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener("mousemove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    const start = performance.now();
    (function loop() {
      const t = (performance.now() - start) / 1000;
      cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
      const H = innerHeight * 1.25;
      items.forEach((it) => {
        const depth = 0.15 + it.z * 0.55;            // nearer icons scroll faster (parallax)
        let y = (it.y / 100) * H - scrollY * depth;
        y = ((y % H) + H) % H - innerHeight * 0.12;
        const x = (it.x / 100) * innerWidth + cx * 60 * (it.z + 0.2);
        const yy = y + Math.sin(t * 0.6 + it.bob) * 14 + cy * 40 * (it.z + 0.2);
        const rot = t * it.spin;
        it.el.style.transform =
          `translate3d(${x}px, ${yy}px, ${(it.z - 0.5) * 300}px) rotateY(${rot}deg) rotateX(${Math.sin(t * 0.4 + it.bob) * 25}deg)`;
        it.el.style.fontSize = it.size + "px";
      });
      requestAnimationFrame(loop);
    })();
  })();

  // ---------- 3D background scene (whole page) (Three.js) ----------
  if (!window.THREE) return;
  const THREE = window.THREE;
  const canvas = document.createElement("canvas");
  canvas.className = "hero-3d";
  document.body.prepend(canvas);

  const gold = new THREE.Color(css("--c1") || "#f5c451");
  const blue = new THREE.Color(css("--c3") || "#4f7cff");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // Particle galaxy
  const N = TOUCH ? 700 : 1600;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 3 + Math.random() * 7, a = Math.random() * Math.PI * 2, h = (Math.random() - 0.5) * 6;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = h * (1 - r / 14); pos[i * 3 + 2] = Math.sin(a) * r - 4;
    const c = Math.random() < 0.6 ? gold : blue;
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotTex, size: 0.07, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  // Floating wireframe shapes
  const group = new THREE.Group(); scene.add(group);
  const mk = (geo, color, x, y, z, s) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.18 }));
    m.position.set(x, y, z); m.scale.setScalar(s); group.add(m); return m;
  };
  const shapes = [
    mk(new THREE.IcosahedronGeometry(1, 1), gold, 6.6, 3.3, -4, 1.1),
    mk(new THREE.TorusKnotGeometry(0.7, 0.2, 80, 8), blue, 7.2, -3.6, -4, 0.6),
    mk(new THREE.OctahedronGeometry(1, 0), gold, 0.8, -4.1, -3, 0.6),
    mk(new THREE.TorusGeometry(0.8, 0.05, 8, 48), gold, -9.6, 0.6, -5, 1.1),
  ];
  // Solid glowing core behind shapes
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 24), new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.12 }));
  core.position.set(6.6, 3.3, -4); group.add(core);

  let tx = 0, ty = 0, cx = 0, cy = 0, running = true, t0 = performance.now();
  addEventListener("mousemove", (e) => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); });

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize); resize();

  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) tick(); });

  function tick() {
    if (!running) return;
    const t = (performance.now() - t0) / 1000;
    cx += (tx - cx) * 0.04; cy += (ty - cy) * 0.04;
    const sp = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    points.rotation.y = t * 0.03 + cx * 0.3 + sp * 2.4;
    points.rotation.x = cy * 0.15;
    shapes.forEach((m, i) => {
      m.rotation.x = t * (0.15 + i * 0.05); m.rotation.y = t * (0.2 + i * 0.04);
      m.position.y += Math.sin(t * 0.8 + i) * 0.002;
    });
    group.position.x = cx * 0.8; group.position.y = -cy * 0.6 + sp * 2;
    group.rotation.z = sp * 0.6;
    camera.position.x = cx * 0.6; camera.position.y = -cy * 0.4; camera.lookAt(0, 0, -2);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();
