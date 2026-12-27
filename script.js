/* ==========================================================================
   Prathham Library — Vanilla JavaScript
   - Reading progress bar & adaptive sticky header
   - Scroll reveal & subtle inset photo parallax
   - Live facility index preview switcher
   - Subtle 3D hover tilt on facility rows & gallery photos
   - Lightbox with thumbnail strip, keyboard & touch swipe
   - Accessible FAQ accordion & one-click phone copy
   - Hero Three.js open 3D book, gold orbital ring & floating particles
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar & Adaptive Sticky Header
     ------------------------------------------------------------------------ */
  function initHeaderAndProgress() {
    const header = document.getElementById("siteHeader");
    const hero = document.getElementById("home");
    const progress = document.getElementById("scrollProgress");
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("primaryNav");
    const links = Array.from(document.querySelectorAll(".nav-link"));

    if (!header || !nav) return;

    function onScroll() {
      const scrollY = window.scrollY;
      // Switch header from espresso (over hero) to warm alabaster below hero
      const heroBottom = hero ? hero.offsetHeight - header.offsetHeight - 16 : 360;
      header.classList.toggle("is-light", scrollY > heroBottom);

      if (progress) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    function setMenuOpen(open) {
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }

    if (toggle) {
      toggle.addEventListener("click", () => {
        setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
      });

      document.addEventListener("click", (event) => {
        if (nav.classList.contains("is-open") && !header.contains(event.target)) {
          setMenuOpen(false);
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
          setMenuOpen(false);
          toggle.focus();
        }
      });
    }

    links.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));

    // Track active section in nav
    const sections = links
      .map((link) => {
        const href = link.getAttribute("href");
        return href && href.startsWith("#") ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = "#" + entry.target.id;
            links.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          });
        },
        { rootMargin: "-36% 0px -54% 0px", threshold: 0 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     2. Scroll Fade/Slide Reveals & Subtle Photo Parallax
     ------------------------------------------------------------------------ */
  function initScrollEffects() {
    const reveals = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const obs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -42px 0px", threshold: 0.08 }
      );
      reveals.forEach((el) => obs.observe(el));
    }

    if (prefersReducedMotion) return;

    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!parallaxEls.length) return;

    let ticking = false;
    function updateParallax() {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const speed = parseFloat(el.dataset.parallax) || 0.05;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  /* ------------------------------------------------------------------------
     3. Live Facility Photo Preview Switcher
     ------------------------------------------------------------------------ */
  function initFacilitiesPreview() {
    const rows = Array.from(document.querySelectorAll(".facility-row"));
    const img = document.getElementById("facilityPreviewImg");
    const countEl = document.getElementById("facilityPreviewCount");
    const labelEl = document.getElementById("facilityPreviewLabel");

    if (!rows.length || !img || !countEl || !labelEl) return;

    let currentSrc = img.getAttribute("src") || "";

    function activateRow(row) {
      rows.forEach((r) => r.classList.toggle("is-active", r === row));
      const nextSrc = row.dataset.img || currentSrc;
      const num = row.dataset.num || "01";
      const label = row.dataset.label || "";

      countEl.textContent = `${num} / 09`;
      labelEl.textContent = label;

      if (nextSrc !== currentSrc) {
        currentSrc = nextSrc;
        img.classList.add("is-swapping");
        window.setTimeout(() => {
          img.src = nextSrc;
          img.classList.remove("is-swapping");
        }, 120);
      }
    }

    rows.forEach((row) => {
      row.addEventListener("pointerenter", () => activateRow(row));
      row.addEventListener("focus", () => activateRow(row));
      row.addEventListener("click", () => activateRow(row));
    });
  }

  /* ------------------------------------------------------------------------
     4. Subtle 3D Tilt on Cards & Gallery Photos
     ------------------------------------------------------------------------ */
  function initTiltCards() {
    if (prefersReducedMotion || !supportsHoverPointer) return;

    const targets = document.querySelectorAll(".tilt-card");
    targets.forEach((el) => {
      const isRow = el.classList.contains("facility-row");
      const maxTilt = isRow ? 2.1 : 4.2;
      let rafId = null;

      el.addEventListener("pointermove", (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        const rx = -py * maxTilt * 2;
        const ry = px * maxTilt * 2;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        });
      });

      el.addEventListener("pointerleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Lightbox with Thumbnails, Keyboard & Touch Swipe
     ------------------------------------------------------------------------ */
  function initGalleryLightbox() {
    const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));
    const lightbox = document.getElementById("lightbox");
    const backdrop = document.getElementById("lightboxBackdrop");
    const closeBtn = document.getElementById("lightboxClose");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
    const imgEl = document.getElementById("lightboxImg");
    const captionEl = document.getElementById("lightboxCaptionText");
    const counterEl = document.getElementById("lightboxCounter");
    const thumbsWrap = document.getElementById("lightboxThumbs");

    if (!triggers.length || !lightbox || !imgEl) return;

    let currentIndex = 0;
    let lastFocused = null;

    // Build thumbnail selector strip
    const thumbButtons = triggers.map((trigger, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lightbox-thumb";
      btn.setAttribute("aria-label", `View photo ${index + 1}: ${trigger.dataset.caption || ""}`);
      const thumbImg = document.createElement("img");
      thumbImg.src = trigger.dataset.src || "";
      thumbImg.alt = "";
      btn.appendChild(thumbImg);
      btn.addEventListener("click", () => showSlide(index));
      if (thumbsWrap) thumbsWrap.appendChild(btn);
      return btn;
    });

    function showSlide(index) {
      const total = triggers.length;
      currentIndex = ((index % total) + total) % total;
      const trigger = triggers[currentIndex];

      imgEl.src = trigger.dataset.src || "";
      imgEl.alt = trigger.dataset.alt || "";
      if (captionEl) captionEl.textContent = trigger.dataset.caption || "";
      if (counterEl) {
        const fig = trigger.dataset.fig || `0${currentIndex + 1}`;
        counterEl.textContent = `${fig} · ${currentIndex + 1} / ${total}`;
      }

      thumbButtons.forEach((btn, i) => {
        btn.classList.toggle("is-active", i === currentIndex);
      });
    }

    function openLightbox(index, opener) {
      lastFocused = opener || document.activeElement;
      showSlide(index);
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      imgEl.src = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach((trigger, index) => {
      trigger.addEventListener("click", () => openLightbox(index, trigger));
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (backdrop) backdrop.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => showSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showSlide(currentIndex + 1));

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (event.key === "ArrowRight") showSlide(currentIndex + 1);
    });

    // Touch swipe support on mobile
    let touchStartX = 0;
    lightbox.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      (event) => {
        const delta = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(delta) > 48) {
          showSlide(delta < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. FAQ Accordion & Copy Phone Number
     ------------------------------------------------------------------------ */
  function initFaqAndCopy() {
    const triggers = Array.from(document.querySelectorAll(".faq-trigger"));
    triggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const panelId = btn.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;

        // Close others for a calm, clean reading rhythm
        triggers.forEach((other) => {
          if (other === btn) return;
          other.setAttribute("aria-expanded", "false");
          const otherPanel = document.getElementById(other.getAttribute("aria-controls"));
          if (otherPanel) otherPanel.hidden = true;
        });

        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.hidden = expanded;
      });
    });

    const copyBtns = document.querySelectorAll(".copy-btn");
    copyBtns.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const value = btn.dataset.copy || "";
        if (!value) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement("textarea");
            temp.value = value;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          window.setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("is-copied");
          }, 1800);
        } catch (err) {
          // Ignore clipboard errors gracefully
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Hero Three.js Open Book + Gold Orbital Ring + Particles
     ------------------------------------------------------------------------ */
  function isWebGLAvailable() {
    try {
      const c = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"))
      );
    } catch (err) {
      return false;
    }
  }

  function createPageTexture(THREE, mirror) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(mirror ? 512 : 0, 0, mirror ? 0 : 512, 0);
    grad.addColorStop(0, "#DED5C4");
    grad.addColorStop(0.14, "#F4EFE5");
    grad.addColorStop(0.6, "#FAF7F1");
    grad.addColorStop(1, "#EEE7D9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fine burnished brass book header ornament
    ctx.strokeStyle = "rgba(184, 147, 82, 0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 78);
    ctx.lineTo(448, 78);
    ctx.stroke();

    // Small diamond accent
    ctx.fillStyle = "rgba(184, 147, 82, 0.68)";
    ctx.beginPath();
    ctx.moveTo(256, 68);
    ctx.lineTo(263, 78);
    ctx.lineTo(256, 88);
    ctx.lineTo(249, 78);
    ctx.closePath();
    ctx.fill();

    // Subtle ruled lines in warm umber
    ctx.strokeStyle = "rgba(42, 36, 30, 0.13)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let y = 132; y <= 536; y += 34) {
      const endX = y === 336 || y === 536 ? 320 : 440;
      ctx.beginPath();
      ctx.moveTo(68, y);
      ctx.lineTo(endX, y);
      ctx.stroke();
    }

    // Bottom margin rule
    ctx.strokeStyle = "rgba(184, 147, 82, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(192, 584);
    ctx.lineTo(320, 584);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createGlowTexture(THREE, inner, mid) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, mid);
    grad.addColorStop(1, "rgba(201, 163, 95, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  function createCurvedPageGeometry(THREE, width, height, side, liftAmount) {
    const geo = new THREE.PlaneGeometry(width, height, 24, 6);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const localX = pos.getX(i) + side * (width / 2);
      const t = Math.abs(localX) / width;
      const arch = Math.sin(t * Math.PI * 0.88) * liftAmount - t * 0.08;
      pos.setX(i, localX);
      pos.setY(i, arch);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function initHero3D() {
    const stage = document.getElementById("heroStage");
    const canvas = document.getElementById("heroCanvas");
    if (!stage || !canvas) return;

    const showFallback = () => stage.classList.add("is-fallback");

    if (!window.THREE || !isWebGLAvailable()) {
      showFallback();
      return;
    }

    const THREE = window.THREE;
    const isSmall = window.innerWidth < 640;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });
    } catch (err) {
      showFallback();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.1, 100);
    camera.position.set(0, 3.0, 6.4);
    camera.lookAt(0, 0.05, 0);

    // Warm candlelit reading-room lighting (zero blue tint)
    scene.add(new THREE.AmbientLight(0xf6efe2, 0.78));

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.45);
    keyLight.position.set(4.5, 6.2, 4.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9c2a3, 0.58);
    fillLight.position.set(-5.2, 2.8, -2.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xc9a35f, 1.45, 16);
    rimLight.position.set(0, 1.4, -2.6);
    scene.add(rimLight);

    // Soft warm champagne halo behind the book
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture(THREE, "rgba(201,163,95,0.28)", "rgba(201,163,95,0.08)"),
        transparent: true,
        depthWrite: false
      })
    );
    halo.scale.set(6.4, 4.8, 1);
    halo.position.set(0, 0.1, -1.6);
    scene.add(halo);

    // Delicate tilted antique brass orbital ring
    const orbitalRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.0085, 10, 120),
      new THREE.MeshBasicMaterial({
        color: 0xc9a35f,
        transparent: true,
        opacity: 0.38
      })
    );
    orbitalRing.rotation.x = Math.PI * 0.44;
    orbitalRing.rotation.y = -0.18;
    scene.add(orbitalRing);

    // Book Group
    const book = new THREE.Group();
    scene.add(book);

    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x2c2219,
      roughness: 0.48,
      metalness: 0.16
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xc9a35f,
      roughness: 0.28,
      metalness: 0.78
    });

    const pageEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xe6dcc8,
      roughness: 0.82,
      metalness: 0.04
    });

    const pageW = 1.98;
    const pageH = 2.62;
    const boardAngle = 0.095;

    // Rounded spine cradle
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, pageH + 0.18, 22, 1, false, -Math.PI * 0.5, Math.PI),
      coverMat
    );
    spine.rotation.x = Math.PI / 2;
    spine.position.set(0, -0.15, 0);
    book.add(spine);

    // Gold spine bands
    [-0.95, 0, 0.95].forEach((zPos) => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.055), goldMat);
      band.position.set(0, -0.31, zPos);
      book.add(band);
    });

    // Left & right boards, gilded trim, corner plates, page blocks, curved top pages
    [-1, 1].forEach((side) => {
      const wing = new THREE.Group();
      wing.rotation.z = side * -boardAngle;
      book.add(wing);

      const board = new THREE.Mesh(new THREE.BoxGeometry(pageW + 0.14, 0.08, pageH + 0.18), coverMat);
      board.position.set(side * (pageW / 2 + 0.04), -0.16, 0);
      wing.add(board);

      // Gold outer edge strip
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.088, pageH + 0.19), goldMat);
      trim.position.set(side * (pageW + 0.115), -0.16, 0);
      wing.add(trim);

      // Subtle brass corner brackets on front and back edges
      [-1, 1].forEach((zSide) => {
        const corner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.092, 0.04), goldMat);
        corner.position.set(side * (pageW + 0.04), -0.16, zSide * (pageH / 2 + 0.085));
        wing.add(corner);
      });

      // Ivory page stack block
      const block = new THREE.Mesh(new THREE.BoxGeometry(pageW - 0.04, 0.21, pageH), pageEdgeMat);
      block.position.set(side * (pageW / 2 + 0.01), -0.02, 0);
      wing.add(block);

      // Thin gilded fore-edge highlight
      const gild = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.205, pageH - 0.01), goldMat);
      gild.position.set(side * (pageW - 0.008), -0.02, 0);
      wing.add(gild);

      const topPage = new THREE.Mesh(
        createCurvedPageGeometry(THREE, pageW, pageH, side, 0.29),
        new THREE.MeshStandardMaterial({
          map: createPageTexture(THREE, side === -1),
          roughness: 0.78,
          side: THREE.DoubleSide
        })
      );
      topPage.position.set(0, 0.095, 0);
      wing.add(topPage);
    });

    // Breathing lifted inner pages
    const floatLeft = new THREE.Mesh(
      createCurvedPageGeometry(THREE, pageW * 0.96, pageH * 0.99, -1, 0.43),
      new THREE.MeshStandardMaterial({ color: 0xfbf8f2, roughness: 0.75, side: THREE.DoubleSide })
    );
    floatLeft.position.set(0, 0.13, 0);
    book.add(floatLeft);

    const floatRight = new THREE.Mesh(
      createCurvedPageGeometry(THREE, pageW * 0.96, pageH * 0.99, 1, 0.39),
      new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.75, side: THREE.DoubleSide })
    );
    floatRight.position.set(0, 0.125, 0);
    book.add(floatRight);

    // Flat draping silk bookmark ribbon
    const rLen = 1.72;
    const rGeo = new THREE.PlaneGeometry(0.092, rLen, 1, 24);
    rGeo.rotateX(-Math.PI / 2);
    const rPos = rGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const t = (rPos.getZ(i) + rLen / 2) / rLen;
      let z = t * 1.62;
      let y = 0.152;
      if (t > 0.78) {
        const overhang = (t - 0.78) / 0.22;
        z = 1.28 + overhang * 0.29;
        y = 0.152 - overhang * overhang * 0.44;
      } else {
        y = 0.152 - Math.sin(t * Math.PI) * 0.012;
      }
      rPos.setX(i, rPos.getX(i) + t * t * 0.03);
      rPos.setY(i, y);
      rPos.setZ(i, z);
    }
    rGeo.computeVertexNormals();
    book.add(
      new THREE.Mesh(
        rGeo,
        new THREE.MeshStandardMaterial({
          color: 0xc9a35f,
          roughness: 0.32,
          metalness: 0.72,
          side: THREE.DoubleSide
        })
      )
    );

    book.rotation.x = 0.24;
    book.rotation.y = -0.2;

    // Gold floating dust particles
    const particleCount = isSmall ? 18 : 48;
    const positions = new Float32Array(particleCount * 3);
    const basePositions = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 1.7 + Math.random() * 2.25;
      const angle = Math.random() * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = (Math.random() - 0.35) * 2.8;
      const z = Math.sin(angle) * (radius * 0.72);

      positions[i3] = basePositions[i3] = x;
      positions[i3 + 1] = basePositions[i3 + 1] = y;
      positions[i3 + 2] = basePositions[i3 + 2] = z;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        map: createGlowTexture(THREE, "rgba(255,242,200,1)", "rgba(222,182,92,0.75)"),
        size: isSmall ? 0.16 : 0.18,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(particles);

    function resize() {
      const w = stage.clientWidth;
      const h = stage.clientHeight || 280;
      if (!w || !h) return;
      const aspect = w / h;
      camera.aspect = aspect;
      // Keep the entire open book + orbital ring framed across any aspect ratio
      if (aspect < 1.15) {
        camera.position.z = Math.min(9.0, 6.4 / aspect);
      } else if (w < 420) {
        camera.position.z = 7.6;
      } else if (w < 640) {
        camera.position.z = 6.9;
      } else {
        camera.position.z = 6.2;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    resize();
    window.addEventListener("resize", resize);

    const targetPtr = { x: 0, y: 0 };
    const currPtr = { x: 0, y: 0 };

    if (!prefersReducedMotion && supportsHoverPointer) {
      window.addEventListener(
        "pointermove",
        (event) => {
          targetPtr.x = (event.clientX / window.innerWidth - 0.5) * 2;
          targetPtr.y = (event.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true }
      );
    }

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      stopLoop();
      showFallback();
    });

    let rafId = null;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();

    function renderFrame(t) {
      currPtr.x += (targetPtr.x - currPtr.x) * 0.045;
      currPtr.y += (targetPtr.y - currPtr.y) * 0.045;

      book.position.y = Math.sin(t * 0.82) * 0.14;
      book.rotation.x = 0.24 + Math.sin(t * 0.52) * 0.028 + currPtr.y * 0.12;
      book.rotation.y = -0.2 + Math.sin(t * 0.38) * 0.08 + currPtr.x * 0.22;
      book.rotation.z = Math.cos(t * 0.45) * 0.022;

      floatLeft.rotation.z = Math.sin(t * 0.88) * 0.032;
      floatRight.rotation.z = -Math.sin(t * 0.88 + 0.65) * 0.028;

      orbitalRing.rotation.z = t * 0.08;
      orbitalRing.rotation.x = Math.PI * 0.44 + currPtr.y * 0.06;
      orbitalRing.rotation.y = -0.18 + currPtr.x * 0.08;

      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const p = phases[i];
        arr[i3] = basePositions[i3] + Math.sin(t * 0.34 + p) * 0.15;
        arr[i3 + 1] = basePositions[i3 + 1] + Math.cos(t * 0.44 + p) * 0.22;
      }
      pGeo.attributes.position.needsUpdate = true;
      particles.rotation.y = t * 0.032;

      renderer.render(scene, camera);
    }

    function tick() {
      if (!isHeroVisible || !isTabVisible) {
        rafId = null;
        return;
      }
      renderFrame(clock.getElapsedTime());
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (prefersReducedMotion) {
        renderFrame(0);
        return;
      }
      if (rafId === null && isHeroVisible && isTabVisible) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if ("IntersectionObserver" in window) {
      const heroObs = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries.some((entry) => entry.isIntersecting);
          if (isHeroVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      heroObs.observe(stage);
    }

    document.addEventListener("visibilitychange", () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    });

    startLoop();
  }

  function init() {
    initHeaderAndProgress();
    initScrollEffects();
    initFacilitiesPreview();
    initTiltCards();
    initGalleryLightbox();
    initFaqAndCopy();
    initHero3D();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
