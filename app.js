/* ============================================================
   FYRX — v4 (light theme)
   ============================================================ */

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---- staggered scroll-reveal ---- */

const toReveal = [
  ".hero-meta", ".hero-title", ".hero-lede", ".hero-actions", ".hero-stats > div", ".hero-image",
  ".capband li",
  ".systems .section-head", ".svc",
  ".divider-quote",
  ".method .section-head", ".step",
  ".audits .audit-photo", ".audits .audit-copy", ".audit-stat li",
  ".evidence .section-head", ".ev-list li",
  ".contact .section-head", ".contact-form",
];

const reveals = [];
toReveal.forEach((sel) => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", `${Math.min(i, 8) * 70}ms`);
    reveals.push(el);
  });
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  },
  { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
);
reveals.forEach((el) => io.observe(el));

/* ---- counter ---- */

document.querySelectorAll("[data-count]").forEach((el) => {
  const target = parseInt(el.dataset.count, 10);
  if (!Number.isFinite(target)) return;
  let started = false;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || started) return;
      started = true;
      const dur = 1100;
      const t0 = performance.now();
      const len = String(target).length;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(eased * target).toString().padStart(len, "0");
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.disconnect();
    });
  }, { threshold: 0.4 });
  obs.observe(el);
});

/* ---- nav shrink + divider parallax ---- */

const nav = document.querySelector(".nav");
function onScroll() {
  if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 24);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (!reduced) {
  const targets = [
    ...document.querySelectorAll(".divider img"),
    ...document.querySelectorAll(".hi-frame img"),
  ].map((img) => ({
    img,
    parent: img.closest(".divider, .hero-image"),
    strength: img.closest(".divider") ? 60 : 14,
  }));

  let ticking = false;
  function update() {
    const vh = window.innerHeight;
    targets.forEach(({ img, parent, strength }) => {
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const mid = rect.top + rect.height / 2;
      const offset = (mid - vh / 2) / vh;
      const y = -offset * strength;
      img.style.transform = `translate3d(0, ${y}px, 0) scale(1.08)`;
    });
    ticking = false;
  }
  function onParallax() {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }
  window.addEventListener("scroll", onParallax, { passive: true });
  window.addEventListener("resize", onParallax);
  update();
}
