/* =========================================================
   LeoKar · Landing page
   - Frota renderizada a partir de FLEET (edite preços aqui)
   - Todos os CTAs abrem o WhatsApp com mensagem pronta
   - GSAP + ScrollTrigger (entrada/scroll/hover) e Lenis (scroll suave)
   ========================================================= */

const WHATSAPP = "553137980301"; // (31) 3798-0301

// Valores "a partir de" por diária: ajuste conforme a tabela real da LeoKar.
const FLEET = [
  { id: "onix-plus", name: "Ônix Plus", sub: "Sedã automático 2024", cat: "sedan", tag: "Sedã", img: "onix-plus.webp", price: 219, flag: "Automático", specs: [["i-seat", "5 lugares"], ["i-gear", "Automático"], ["i-snow", "Ar-condicionado"], ["i-box", "Porta-malas 469 L"]] },
  { id: "spin", name: "Spin", sub: "Automática · 7 lugares", cat: "familia", tag: "7 lugares", img: "spin.webp", price: 249, flag: "Família", specs: [["i-seat", "7 lugares"], ["i-gear", "Automático"], ["i-snow", "Ar-condicionado"], ["i-box", "Espaço para viagem"]] },
  { id: "polo", name: "Polo", sub: "Hatch completo", cat: "hatch", tag: "Hatch", img: "polo.webp", price: 179, specs: [["i-seat", "5 lugares"], ["i-gear", "Manual"], ["i-snow", "Ar-condicionado"], ["i-box", "Direção elétrica"]] },
  { id: "gol", name: "Gol 1.0", sub: "Hatch completo · econômico", cat: "hatch", tag: "Hatch", img: "gol.webp", price: 149, flag: "Econômico", specs: [["i-seat", "5 lugares"], ["i-gear", "Manual"], ["i-snow", "Ar-condicionado"], ["i-box", "Completo"]] },
  { id: "voyage", name: "Voyage 1.0", sub: "Sedã completo · econômico", cat: "sedan", tag: "Sedã", img: "voyage.webp", price: 159, specs: [["i-seat", "5 lugares"], ["i-gear", "Manual"], ["i-snow", "Ar-condicionado"], ["i-box", "Porta-malas 480 L"]] },
  { id: "saveiro", name: "Saveiro Robust", sub: "1.6 · cabine simples", cat: "picape", tag: "Picape", img: "saveiro-robust.webp", price: 189, flag: "Trabalho", specs: [["i-seat", "2 lugares"], ["i-gear", "Manual"], ["i-snow", "Ar-condicionado"], ["i-box", "Caçamba"]] },
  { id: "strada", name: "Strada", sub: "Picape · versátil", cat: "picape", tag: "Picape", img: null, price: 199, specs: [["i-seat", "2 a 5 lugares"], ["i-gear", "Manual"], ["i-snow", "Ar-condicionado"], ["i-box", "Caçamba"]] },
];

const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

/* ---------- Render da frota ---------- */
function renderFleet() {
  const el = document.getElementById("fleet");
  el.innerHTML = FLEET.map((c) => `
    <article class="car" data-cat="${c.cat}" itemscope itemtype="https://schema.org/Product">
      <div class="car__media">
        ${c.img
          ? `<img src="assets/img/${c.img}" alt="${c.name} ${c.sub} para alugar em Ponte Nova – LeoKar" width="640" height="480" loading="lazy" itemprop="image">`
          : `<div class="car__placeholder"><img src="assets/img/icon-white.png" alt="" width="64" height="64">Foto em breve</div>`}
        <span class="car__tag">${c.tag}</span>
        ${c.flag ? `<span class="car__flag">${c.flag}</span>` : ""}
      </div>
      <div class="car__body">
        <h3 class="car__name" itemprop="name">${c.name}</h3>
        <p class="car__sub">${c.sub}</p>
        <ul class="car__specs">
          ${c.specs.map(([i, t]) => `<li><svg class="i" aria-hidden="true"><use href="#${i}"/></svg>${t}</li>`).join("")}
        </ul>
        <div class="car__foot" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
          <meta itemprop="priceCurrency" content="BRL"><meta itemprop="price" content="${c.price}">
          <div class="car__price"><small>a partir de</small><strong>${brl(c.price)}</strong><span>/diária</span></div>
          <a class="btn btn--dark car__btn" href="${waLink(`Olá! Tenho interesse em alugar o ${c.name} (${c.sub}). Pode me passar a disponibilidade e o valor?`)}" target="_blank" rel="noopener" aria-label="Reservar ${c.name} pelo WhatsApp">
            <svg class="i" aria-hidden="true"><use href="#i-wa"/></svg> Reservar
          </a>
        </div>
      </div>
    </article>`).join("");
}

/* ---------- Links de WhatsApp ---------- */
function wireWhatsApp() {
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

/* ---------- Filtros ---------- */
function wireFilters() {
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    chips.forEach((c) => { c.classList.toggle("is-active", c === chip); c.setAttribute("aria-selected", c === chip); });
    const f = chip.dataset.filter;
    const cards = [...document.querySelectorAll(".car")];
    const show = cards.filter((c) => f === "all" || c.dataset.cat === f);
    const hide = cards.filter((c) => !show.includes(c));
    if (!window.gsap) { hide.forEach((c) => c.classList.add("is-hidden")); show.forEach((c) => c.classList.remove("is-hidden")); return; }
    gsap.to(cards, {
      opacity: 0, y: 16, duration: .25, ease: "power2.in", stagger: .02,
      onComplete() {
        hide.forEach((c) => c.classList.add("is-hidden"));
        show.forEach((c) => c.classList.remove("is-hidden"));
        gsap.fromTo(show, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: "power3.out", stagger: .06 });
        ScrollTrigger.refresh();
      },
    });
  }));
}

/* ---------- Header + menu ---------- */
function wireHeader(lenis) {
  const header = document.querySelector(".header");
  const burger = document.querySelector(".burger");
  const nav = document.querySelector(".nav");
  let last = 0;
  const onScroll = (y) => {
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > last && y > 500 && !nav.classList.contains("is-open"));
    last = y;
  };
  if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
  else window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });

  const toggle = (open) => {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && window.gsap) gsap.from(".nav.is-open a", { y: 30, opacity: 0, stagger: .06, duration: .6, ease: "power3.out" });
  };
  burger.addEventListener("click", () => toggle(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
}

/* ---------- Scroll suave em âncoras ---------- */
function wireAnchors(lenis) {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    a.addEventListener("click", (e) => {
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ---------- Animações ---------- */
function splitWords(el) {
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

function animate() {
  gsap.registerPlugin(ScrollTrigger);

  // Entrada do hero
  const words = splitWords(document.querySelector("[data-split]"));
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(".header", { y: -30, opacity: 0, duration: 1, clearProps: "transform,opacity" })
    .from(words, { yPercent: 110, duration: 1.2, stagger: .05 }, "-=.7")
    .from("[data-hero]", { y: 24, opacity: 0, duration: 1, stagger: .1 }, "-=.9")
    .fromTo(".hero__frame", { clipPath: "inset(100% 0 0 0 round 24px)" }, { clipPath: "inset(0% 0 0 0 round 24px)", duration: 1.6, ease: "expo.inOut" }, .2)
    .from(".hero__frame img", { scale: 1.3, duration: 2, ease: "expo.out" }, .6)
    .from(".hero__badge", { x: -30, opacity: 0, duration: 1 }, "-=1")
    .from(".hero__lines span", { scaleY: 0, duration: 1.8, stagger: .15, ease: "expo.inOut" }, 0);

  // Contadores
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = +el.dataset.count; const o = { v: 0 };
    tl.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) }, .8);
  });

  // Parallax hero
  gsap.to(".hero__frame img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__copy", { y: -60, opacity: .3, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Reveals genéricos
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  ScrollTrigger.batch("[data-stagger]", {
    start: "top 90%",
    onEnter: (b) => gsap.from(b, { y: 50, opacity: 0, duration: 1, ease: "expo.out", stagger: .08 }),
    once: true,
  });
  ScrollTrigger.batch(".car", {
    start: "top 92%",
    onEnter: (b) => gsap.from(b, { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .1 }),
    once: true,
  });

  // Parallax da imagem do CTA
  gsap.fromTo(".cta-band__media img", { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".cta-band", scrub: true } });

  // Hover magnético nos botões principais
  if (matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".btn:not(.car__btn), .wa-float").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: .5, ease: "power3" });
      const yTo = gsap.quickTo(btn, "y", { duration: .5, ease: "power3" });
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .25);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      btn.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
    // Tilt suave nos cards
    document.querySelectorAll(".car").forEach((card) => {
      const img = card.querySelector(".car__media");
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(card, { rotateY: px * 4, rotateX: -py * 4, y: -6, duration: .6, ease: "power3.out", transformPerspective: 900 });
        gsap.to(img, { x: px * 8, y: py * 8, duration: .6, ease: "power3.out" });
      });
      card.addEventListener("mouseleave", () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, y: 0, duration: .8, ease: "elastic.out(1, .6)" });
        gsap.to(img, { x: 0, y: 0, duration: .8 });
      });
    });
  }

  // Botão flutuante aparece depois do hero
  gsap.from(".wa-float", { scale: 0, duration: .8, ease: "back.out(2)", delay: 1.6 });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  renderFleet();
  wireWhatsApp();

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  wireHeader(lenis);
  wireAnchors(lenis);
  wireFilters();
  if (window.gsap && window.ScrollTrigger && !reduce) animate();
});
