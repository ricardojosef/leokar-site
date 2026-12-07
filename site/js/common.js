/* =========================================================
   LeoKar · comportamentos compartilhados das páginas públicas
   ========================================================= */
window.LKUI = (function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (window.gsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function wireWhatsApp(root = document) {
    root.querySelectorAll("[data-wa]").forEach((a) => {
      a.href = LK.util.waLink(a.dataset.wa);
      a.target = "_blank"; a.rel = "noopener";
    });
  }

  function wireHeader() {
    const header = document.querySelector(".header");
    if (!header) return;
    const burger = header.querySelector(".burger");
    const nav = header.querySelector(".nav");
    let last = 0;
    const onScroll = (y) => {
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", y > last && y > 500 && !(nav && nav.classList.contains("is-open")));
      last = y;
    };
    if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
    else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
    onScroll(scrollY);
    if (!burger || !nav) return;
    const toggle = (open) => {
      nav.classList.toggle("is-open", open);
      header.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && hasGsap) gsap.from(".nav.is-open a", { y: 30, opacity: 0, stagger: .06, duration: .6, ease: "power3.out" });
    };
    burger.addEventListener("click", () => toggle(!nav.classList.contains("is-open")));
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  }

  function wireAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      a.addEventListener("click", (e) => {
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(t, { offset: -70, duration: 1.4 }); else t.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function scrollTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: -100, duration: 1 });
    else (typeof target === "number" ? window.scrollTo({ top: target, behavior: "smooth" }) : target.scrollIntoView({ behavior: "smooth" }));
  }

  function splitWords(el) {
    if (!el) return [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll(".w > span");
  }

  function reveals() {
    if (!hasGsap) return;
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    ScrollTrigger.batch("[data-stagger]", {
      start: "top 92%", once: true,
      onEnter: (b) => gsap.from(b, { y: 50, opacity: 0, duration: 1, ease: "expo.out", stagger: .08 }),
    });
  }

  function magnetic(selector = ".btn:not(.car__btn), .wa-float") {
    if (!hasGsap || !matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(selector).forEach((btn) => {
      if (btn.dataset.mag) return; btn.dataset.mag = 1;
      const xTo = gsap.quickTo(btn, "x", { duration: .5, ease: "power3" });
      const yTo = gsap.quickTo(btn, "y", { duration: .5, ease: "power3" });
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .22);
        yTo((e.clientY - r.top - r.height / 2) * .32);
      });
      btn.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }

  function tilt(selector = ".car") {
    if (!hasGsap || !matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(selector).forEach((card) => {
      const media = card.querySelector(".car__media");
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(card, { rotateY: px * 4, rotateX: -py * 4, y: -6, duration: .6, ease: "power3.out", transformPerspective: 900 });
        if (media) gsap.to(media, { x: px * 8, y: py * 8, duration: .6, ease: "power3.out" });
      });
      card.addEventListener("mouseleave", () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, y: 0, duration: .8, ease: "elastic.out(1, .6)" });
        if (media) gsap.to(media, { x: 0, y: 0, duration: .8 });
      });
    });
  }

  // Valores das regras vindos da configuração do painel
  function applyConfig() {
    const cfg = LK.getConfig();
    document.querySelectorAll("[data-cfg]").forEach((el) => {
      const v = cfg[el.dataset.cfg];
      el.textContent = el.dataset.fmt === "brl" ? LK.util.brl0(v) : el.dataset.fmt === "brl2" ? LK.util.brl(v) : v;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
    wireWhatsApp(); wireHeader(); wireAnchors(); applyConfig();
  });

  return { lenis, hasGsap, reduce, wireWhatsApp, splitWords, reveals, magnetic, tilt, scrollTo };
})();
