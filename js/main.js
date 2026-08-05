/* ==========================================================================
   CORTEX — main.js
   GSAP ScrollTrigger driven cinematic storytelling
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover:none), (pointer:coarse)").matches;

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------------
     Header: blur/solidify on scroll
  --------------------------------------------------------------------- */
  const header = document.getElementById("siteHeader");
  ScrollTrigger.create({
    start: 40,
    end: 99999,
    onUpdate: (self) => {
      header.classList.toggle("is-scrolled", self.scroll() > 40);
    }
  });

  /* ---------------------------------------------------------------------
     Mobile drawer
  --------------------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const drawer = document.getElementById("drawer");
  function closeDrawer() {
    drawer.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  navToggle.addEventListener("click", () => {
    const open = drawer.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", closeDrawer));

  /* ---------------------------------------------------------------------
     Cursor glow ring + magnetic buttons
  --------------------------------------------------------------------- */
  if (!isTouch) {
    const ring = document.querySelector(".cursor-ring");
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      ring.classList.add("is-visible");
    });
    gsap.ticker.add(() => {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    });

    document.querySelectorAll("a,button").forEach(el => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });

    // Magnetic buttons
    document.querySelectorAll(".btn").forEach(btn => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: mx * 0.28, y: my * 0.5, duration: 0.5, ease: "power3.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
      });
    });
  }

  /* ---------------------------------------------------------------------
     Chronometer scroll-progress dial (signature element)
  --------------------------------------------------------------------- */
  const chrono = document.querySelector(".chrono");
  const sweep = document.querySelector(".chrono__sweep");
  const chronoLabel = document.querySelector(".chrono__label");
  const CIRC = 2 * Math.PI * 44;
  sweep.style.strokeDasharray = CIRC;

  // tick marks like a chronograph bezel
  const ticksG = document.querySelector(".chrono__ticks");
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 2 * Math.PI;
    const big = i % 5 === 0;
    const r1 = 48, r2 = big ? 44.5 : 46.2;
    const x1 = 50 + r1 * Math.cos(a), y1 = 50 + r1 * Math.sin(a);
    const x2 = 50 + r2 * Math.cos(a), y2 = 50 + r2 * Math.sin(a);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1); line.setAttribute("y1", y1);
    line.setAttribute("x2", x2); line.setAttribute("y2", y2);
    line.setAttribute("stroke", "rgba(243,236,221,0.18)");
    line.setAttribute("stroke-width", big ? "1" : "0.5");
    ticksG.appendChild(line);
  }

  ScrollTrigger.create({
    start: 10,
    end: 99999,
    onUpdate: (self) => {
      chrono.classList.toggle("is-visible", self.scroll() > window.innerHeight * 0.4);
      const progress = self.progress;
      sweep.style.strokeDashoffset = CIRC * (1 - progress);
      chronoLabel.textContent = String(Math.round(progress * 60)).padStart(2, "0");
    }
  });

  /* ---------------------------------------------------------------------
     Split text (headline / eyebrow / copy) — word/line reveal on load
  --------------------------------------------------------------------- */
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = "";
    words.forEach((w, i) => {
      const line = document.createElement("span");
      line.className = "split-line";
      const inner = document.createElement("span");
      inner.textContent = w + (i < words.length - 1 ? "\u00A0" : "");
      line.appendChild(inner);
      el.appendChild(line);
    });
    return el.querySelectorAll(".split-line > span");
  }

  const heroTl = gsap.timeline({ delay: 0.3 });
  const eyebrowSpans = splitWords(document.querySelector(".hero__eyebrow"));
  const headlineEl = document.querySelector(".hero__headline");
  // preserve <br> by splitting manually per line
  headlineEl.innerHTML = headlineEl.innerHTML; // no-op keep br
  const headlineLines = [...headlineEl.childNodes].reduce((acc, node) => {
    if (node.nodeType === 3 && node.textContent.trim()) acc.push(node.textContent.trim());
    return acc;
  }, []);
  headlineEl.innerHTML = "";
  const headlineSpans = [];
  ["Master Every", "Second."].forEach((line, i) => {
    const wrap = document.createElement("span");
    wrap.className = "split-line";
    wrap.style.display = "block";
    const inner = document.createElement("span");
    inner.textContent = line;
    wrap.appendChild(inner);
    headlineEl.appendChild(wrap);
    headlineSpans.push(inner);
  });
  const copySpans = document.querySelector(".hero__copy");

  gsap.set(eyebrowSpans, { yPercent: 120 });
  gsap.set(headlineSpans, { yPercent: 120 });
  gsap.set(copySpans, { opacity: 0, y: 16 });
  gsap.set(".hero__ctas .btn", { opacity: 0, y: 16 });
  gsap.set(".hero__scroll-cue", { opacity: 0 });

  heroTl
    .to(eyebrowSpans, { yPercent: 0, duration: 0.9, ease: "power4.out" })
    .to(headlineSpans, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12 }, "-=0.55")
    .to(copySpans, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, "-=0.5")
    .to(".hero__ctas .btn", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 }, "-=0.55")
    .to(".hero__scroll-cue", { opacity: 1, duration: 0.8 }, "-=0.3");

  /* ---------------------------------------------------------------------
     Hero: pinned scroll-scrubbed keyframe blend (hero-01 .. hero-08)
  --------------------------------------------------------------------- */
  const frames = gsap.utils.toArray(".hero__frame");

  ScrollTrigger.create({
    trigger: ".hero",
    start: "top top",
    end: "+=260%",
    pin: ".hero__pin",
    pinSpacing: true,
    scrub: 0.6,
    onUpdate: (self) => {
      const p = self.progress * (frames.length - 1);
      const idx = Math.min(frames.length - 1, Math.floor(p));
      const frac = p - idx;
      frames.forEach((f, i) => {
        let op = 0;
        if (i === idx) op = 1 - frac;
        else if (i === idx + 1) op = frac;
        f.style.opacity = op;
      });
    }
  });

  // fade the hero content out as the pin progresses, revealing the imagery
  gsap.to(".hero__content", {
    opacity: 0,
    y: -40,
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "+=45%",
      scrub: 0.6
    }
  });
  gsap.to(".hero__scroll-cue", {
    opacity: 0,
    scrollTrigger: { trigger: ".hero", start: "top top", end: "+=10%", scrub: true }
  });

  /* ---------------------------------------------------------------------
     Floating gold particles in hero
  --------------------------------------------------------------------- */
  if (!reduceMotion) {
    const field = document.getElementById("heroParticles");
    const COUNT = window.innerWidth < 700 ? 18 : 36;
    for (let i = 0; i < COUNT; i++) {
      const s = document.createElement("span");
      const left = Math.random() * 100;
      const bottom = Math.random() * 60;
      const dur = 6 + Math.random() * 10;
      const delay = Math.random() * 10;
      const drift = (Math.random() * 60 - 30) + "px";
      s.style.left = left + "%";
      s.style.bottom = bottom + "%";
      s.style.setProperty("--drift", drift);
      s.style.animationDuration = dur + "s";
      s.style.animationDelay = delay + "s";
      field.appendChild(s);
    }
  }

  /* ---------------------------------------------------------------------
     Generic [data-reveal] on-scroll fade/rise
  --------------------------------------------------------------------- */
  gsap.utils.toArray("[data-reveal]").forEach((el, i) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 86%",
      onEnter: () => el.classList.add("is-in"),
      once: true
    });
  });

  // stagger feature cards slightly by index
  gsap.utils.toArray(".feature-card").forEach((card, i) => {
    card.style.transitionDelay = (i * 0.1) + "s";
  });
  gsap.utils.toArray(".stat").forEach((card, i) => {
    card.style.transitionDelay = (i * 0.08) + "s";
  });

  document.querySelectorAll(".gold-rule[data-gold-reveal]").forEach(r => {
    ScrollTrigger.create({
      trigger: r, start: "top 90%",
      onEnter: () => r.classList.add("is-in"),
      once: true
    });
  });

  /* ---------------------------------------------------------------------
     Craftsmanship: image mask reveal + parallax
  --------------------------------------------------------------------- */
  const maskEl = document.querySelector("[data-mask-reveal]");
  if (maskEl) {
    gsap.fromTo(maskEl, { clipPath: "inset(0 0 100% 0)" }, {
      clipPath: "inset(0 0 0% 0)",
      duration: 1.4,
      ease: "power4.inOut",
      scrollTrigger: { trigger: maskEl, start: "top 78%" }
    });
    gsap.to(maskEl.querySelector("img"), {
      scale: 1,
      yPercent: -6,
      ease: "none",
      scrollTrigger: { trigger: maskEl, start: "top bottom", end: "bottom top", scrub: true }
    });
  }

  /* ---------------------------------------------------------------------
     Stat count-up
  --------------------------------------------------------------------- */
  gsap.utils.toArray(".stat__num").forEach((num) => {
    const target = parseFloat(num.dataset.count);
    const decimal = num.dataset.decimal;
    ScrollTrigger.create({
      trigger: num,
      start: "top 90%",
      once: true,
      onEnter: () => {
        if (decimal) {
          num.textContent = decimal;
          return;
        }
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => { num.textContent = Math.round(obj.val); }
        });
      }
    });
  });

  /* ---------------------------------------------------------------------
     Intelligence: lazy-load + play orbit video when in view
  --------------------------------------------------------------------- */
  function lazyVideo(selector) {
    const vid = document.querySelector(selector);
    if (!vid) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
    }, { threshold: 0.25 });
    io.observe(vid);
  }
  lazyVideo(".intel__video");
  lazyVideo(".finale__video");

  gsap.fromTo(".intel__video-ring", { scale: 0.88, opacity: 0 }, {
    scale: 1, opacity: 1, duration: 1.2, ease: "power3.out",
    scrollTrigger: { trigger: ".intel__stage", start: "top 80%" }
  });
  gsap.to(".intel__video-ring", {
    rotateY: 6, rotateX: -3,
    ease: "none",
    scrollTrigger: { trigger: ".intel", start: "top bottom", end: "bottom top", scrub: 1 }
  });

  /* ---------------------------------------------------------------------
     Lifestyle: parallax bg + floating quote + layered headline
  --------------------------------------------------------------------- */
  gsap.to(".lifestyle__image", {
    yPercent: 14,
    ease: "none",
    scrollTrigger: { trigger: ".lifestyle", start: "top bottom", end: "bottom top", scrub: true }
  });

  gsap.to("[data-float]", {
    y: -14,
    duration: 3.2,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1
  });

  /* ---------------------------------------------------------------------
     Smooth-ish scroll refresh on resize
  --------------------------------------------------------------------- */
  let resizeT;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => ScrollTrigger.refresh(), 250);
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
