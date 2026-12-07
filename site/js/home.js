/* =========================================================
   LeoKar · página inicial do site de reservas
   ========================================================= */
(function () {
  const { brl0, pad } = LK.util;

  function hoursOptions(select, def) {
    const cfg = LK.getConfig();
    const [h0] = cfg.horarioAbertura.split(":").map(Number);
    const [h1] = cfg.horarioFechamento.split(":").map(Number);
    for (let h = h0; h <= h1; h++) {
      ["00", "30"].forEach((m) => {
        if (h === h1 && m === "30") return;
        const v = `${pad(h)}:${m}`;
        select.insertAdjacentHTML("beforeend", `<option value="${v}" ${v === def ? "selected" : ""}>${v}</option>`);
      });
    }
  }

  function renderFleet() {
    const el = document.getElementById("fleet");
    el.innerHTML = LK.getFleet().map((c) => `
      <article class="car" data-cat="${c.cat}">
        <a class="car__media" href="reserva.html?carro=${c.id}" tabindex="-1" aria-hidden="true">
          ${c.img
            ? `<img src="assets/img/${c.img}" alt="${c.name} ${c.sub} para alugar em Ponte Nova" width="640" height="480" loading="lazy">`
            : `<div class="car__placeholder"><img src="assets/img/icon-white.png" alt="" width="64" height="64">Foto em breve</div>`}
          <span class="car__tag">${c.tag}</span>
          ${c.flag ? `<span class="car__flag">${c.flag}</span>` : ""}
        </a>
        <div class="car__body">
          <h3 class="car__name">${c.name}</h3>
          <p class="car__sub">${c.sub}</p>
          <ul class="car__specs">
            <li><svg class="i" aria-hidden="true"><use href="#i-seat"/></svg>${c.seats} lugares</li>
            <li><svg class="i" aria-hidden="true"><use href="#i-gear"/></svg>${c.gear}</li>
            <li><svg class="i" aria-hidden="true"><use href="#i-snow"/></svg>Ar-condicionado</li>
            <li><svg class="i" aria-hidden="true"><use href="#i-box"/></svg>${c.bag}</li>
          </ul>
          <div class="car__foot">
            <div class="car__price"><small>a partir de</small><strong>${brl0(c.price)}</strong><span>/diária</span></div>
            <a class="btn btn--dark car__btn" href="reserva.html?carro=${c.id}" aria-label="Reservar ${c.name}">Reservar <svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          </div>
        </div>
      </article>`).join("");
    document.querySelectorAll("[data-price]").forEach((b) => {
      const car = LK.getFleet().find((c) => c.id === b.dataset.price);
      if (car) b.textContent = brl0(car.price);
    });
  }

  function wireFilters() {
    const chips = document.querySelectorAll(".chip");
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => { c.classList.toggle("is-active", c === chip); c.setAttribute("aria-selected", c === chip); });
      const f = chip.dataset.filter;
      const cards = [...document.querySelectorAll(".car")];
      const show = cards.filter((c) => f === "all" || c.dataset.cat === f);
      const apply = () => cards.forEach((c) => c.classList.toggle("is-hidden", !show.includes(c)));
      if (!LKUI.hasGsap) return apply();
      gsap.to(cards, { opacity: 0, y: 16, duration: .25, ease: "power2.in", stagger: .02, onComplete() {
        apply();
        gsap.fromTo(show, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: "power3.out", stagger: .06 });
        ScrollTrigger.refresh();
      } });
    }));
  }

  function wireSearch() {
    const f = document.getElementById("buscar");
    const ini = f.querySelector("#s-ini"), fim = f.querySelector("#s-fim");
    const hi = f.querySelector("#s-hi"), hf = f.querySelector("#s-hf");
    hoursOptions(hi, "09:00"); hoursOptions(hf, "09:00");
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const t = new Date(); const tomorrow = LK.util.addDays(t, 1);
    ini.min = iso(t); ini.value = iso(tomorrow);
    fim.min = iso(tomorrow); fim.value = iso(LK.util.addDays(t, 4));
    const update = () => {
      if (fim.value <= ini.value) { const d = new Date(ini.value + "T12:00"); fim.value = iso(LK.util.addDays(d, 1)); }
      fim.min = ini.value;
      const dias = LK.util.diarias(`${ini.value}T${hi.value}`, `${fim.value}T${hf.value}`);
      const out = document.getElementById("s-dias");
      out.textContent = dias;
      if (LKUI.hasGsap) gsap.fromTo(out, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: "power2.out" });
    };
    [ini, fim, hi, hf].forEach((i) => i.addEventListener("change", update));
    update();
  }

  function animate() {
    if (!LKUI.hasGsap) return;
    const words = LKUI.splitWords(document.querySelector("[data-split]"));
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".header", { y: -30, opacity: 0, duration: 1, clearProps: "transform,opacity" })
      .from(words, { yPercent: 110, duration: 1.2, stagger: .05 }, "-=.7")
      .from("[data-hero]", { y: 24, opacity: 0, duration: 1, stagger: .1 }, "-=.9")
      .fromTo(".hero__frame", { clipPath: "inset(100% 0 0 0 round 24px)" }, { clipPath: "inset(0% 0 0 0 round 24px)", duration: 1.6, ease: "expo.inOut" }, .2)
      .from(".hero__frame img", { scale: 1.3, duration: 2 }, .6)
      .from(".hero__badge", { x: -30, opacity: 0, duration: 1 }, "-=1")
      .from("[data-hero-search]", { y: 60, opacity: 0, duration: 1.2 }, "-=1.2")
      .from(".search__field, .search__meta, .search__btn", { y: 20, opacity: 0, stagger: .07, duration: .8 }, "-=.9")
      .from(".hero__lines span", { scaleY: 0, duration: 1.8, stagger: .15, ease: "expo.inOut" }, 0)
      .from(".wa-float", { scale: 0, duration: .8, ease: "back.out(2)" }, "-=.6");

    gsap.to(".hero__frame img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    ScrollTrigger.batch(".car", { start: "top 92%", once: true, onEnter: (b) => gsap.from(b, { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .1 }) });
    gsap.fromTo(".cta-band__media img", { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".cta-band", scrub: true } });
    LKUI.reveals();
    LKUI.magnetic();
    LKUI.tilt();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderFleet();
    wireFilters();
    wireSearch();
    animate();
  });
})();
