/* =========================================================
   LeoKar · fluxo de reserva em 4 passos
   ========================================================= */
(function () {
  const { brl, brl0, pad, addDays, diarias, fmtDateTime, waLink } = LK.util;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const state = { step: 1, ini: null, fim: null, car: null, cat: "all", maxStep: 1 };
  const params = new URLSearchParams(location.search);
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* ---------- Passo 1: período ---------- */
  function hoursOptions(select, def) {
    const cfg = LK.getConfig();
    const h0 = +cfg.horarioAbertura.split(":")[0], h1 = +cfg.horarioFechamento.split(":")[0];
    for (let h = h0; h <= h1; h++) ["00", "30"].forEach((m) => {
      if (h === h1 && m === "30") return;
      const v = `${pad(h)}:${m}`;
      select.insertAdjacentHTML("beforeend", `<option ${v === def ? "selected" : ""}>${v}</option>`);
    });
  }

  function initPeriod() {
    const ini = $("#f-ini"), fim = $("#f-fim"), hi = $("#f-hi"), hf = $("#f-hf");
    hoursOptions(hi, params.get("hi") || "09:00");
    hoursOptions(hf, params.get("hf") || "09:00");
    const t = new Date();
    ini.min = isoDate(t);
    ini.value = params.get("ini") || isoDate(addDays(t, 1));
    fim.value = params.get("fim") || isoDate(addDays(new Date(ini.value + "T12:00"), 3));
    const sync = () => {
      if (fim.value <= ini.value) fim.value = isoDate(addDays(new Date(ini.value + "T12:00"), 1));
      fim.min = isoDate(addDays(new Date(ini.value + "T12:00"), 1));
      state.ini = `${ini.value}T${hi.value}`;
      state.fim = `${fim.value}T${hf.value}`;
      if (state.car && !LK.isAvailable(state.car, state.ini, state.fim)) state.car = null;
      updateSummary();
    };
    [ini, fim, hi, hf].forEach((el) => el.addEventListener("change", sync));
    $$(".quick button").forEach((b) => b.addEventListener("click", () => {
      fim.value = isoDate(addDays(new Date(ini.value + "T12:00"), +b.dataset.days));
      hf.value = hi.value;
      sync();
      if (LKUI.hasGsap) gsap.fromTo(fim, { backgroundColor: "#e5e4e0" }, { backgroundColor: "#f4f3f0", duration: .8 });
    }));
    if (params.get("cat")) state.cat = params.get("cat");
    if (params.get("carro")) state.car = params.get("carro");
    sync();
  }

  /* ---------- Passo 2: veículos ---------- */
  function renderVehicles() {
    const fleet = LK.getFleet();
    const list = $("#vlist");
    const avail = fleet.filter((c) => LK.isAvailable(c.id, state.ini, state.fim));
    $("#avail-lead").innerHTML = `<b>${avail.length} de ${fleet.length}</b> carros disponíveis de ${fmtDateTime(state.ini)} a ${fmtDateTime(state.fim)} · ${diarias(state.ini, state.fim)} diária(s).`;
    const sorted = [...fleet].sort((a, b) => avail.includes(b) - avail.includes(a));
    list.innerHTML = sorted.map((c) => {
      const ok = avail.includes(c);
      const q = LK.quote(c.id, state.ini, state.fim);
      return `
      <label class="vopt ${ok ? "" : "is-off"}" data-cat="${c.cat}" ${state.cat !== "all" && state.cat !== c.cat ? "hidden" : ""}>
        <input type="radio" name="car" value="${c.id}" ${ok ? "" : "disabled"} ${state.car === c.id && ok ? "checked" : ""}>
        <div class="vopt__img">
          ${c.img ? `<img src="assets/img/${c.img}" alt="${c.name}" loading="lazy">` : `<div class="car__placeholder"><img src="assets/img/icon-white.png" alt="">Foto em breve</div>`}
        </div>
        <div>
          <p class="vopt__name">${c.name}</p>
          <p class="vopt__sub">${c.sub}</p>
          <ul class="car__specs">
            <li><svg class="i" aria-hidden="true"><use href="#i-seat"/></svg>${c.seats} lugares</li>
            <li><svg class="i" aria-hidden="true"><use href="#i-gear"/></svg>${c.gear}</li>
            <li><svg class="i" aria-hidden="true"><use href="#i-box"/></svg>${c.bag}</li>
          </ul>
          ${ok ? "" : `<span class="vopt__off"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg>${c.status === "manutencao" ? "Indisponível no momento" : "Já reservado neste período"}</span>`}
        </div>
        <div class="vopt__price">
          <small>${brl0(c.price)}/diária</small>
          <strong>${brl0(q.total)}</strong>
          <span>total · ${q.dias} diária(s)</span>
        </div>
        ${ok ? `<span class="vopt__check"><svg class="i" aria-hidden="true"><use href="#i-check"/></svg></span>` : ""}
      </label>`;
    }).join("");
    $$(".vfilters .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.vf === state.cat));
    $$('input[name="car"]', list).forEach((r) => r.addEventListener("change", () => {
      state.car = r.value; updateSummary(); $("#next2").disabled = false;
      if (LKUI.hasGsap) gsap.fromTo(r.closest(".vopt"), { scale: .985 }, { scale: 1, duration: .5, ease: "elastic.out(1,.5)" });
    }));
    $("#next2").disabled = !(state.car && LK.isAvailable(state.car, state.ini, state.fim));
    if (LKUI.hasGsap) gsap.from($$(".vopt:not([hidden])", list), { y: 30, opacity: 0, duration: .7, stagger: .06, ease: "expo.out" });
  }

  function wireVehicleFilters() {
    $$(".vfilters .chip").forEach((chip) => chip.addEventListener("click", () => {
      state.cat = chip.dataset.vf;
      $$(".vfilters .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      $$(".vopt").forEach((v) => { v.hidden = state.cat !== "all" && v.dataset.cat !== state.cat; });
      if (LKUI.hasGsap) gsap.fromTo($$(".vopt:not([hidden])"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: "power3.out" });
    }));
  }

  /* ---------- Passo 3: dados ---------- */
  const masks = {
    cpf: (v) => v.replace(/\D/g, "").slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2"),
    tel: (v) => { const d = v.replace(/\D/g, "").slice(0, 11); return d.length <= 10 ? d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, (m, a, b, c) => `(${a}) ${b}${c ? "-" + c : ""}`) : d.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3"); },
    card: (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "),
    exp: (v) => v.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2"),
  };
  function wireMasks() {
    $$("[data-mask]").forEach((i) => i.addEventListener("input", () => { i.value = masks[i.dataset.mask](i.value); }));
  }
  function validCPF(cpf) {
    const d = cpf.replace(/\D/g, "");
    if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    const calc = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return calc(9) === +d[9] && calc(10) === +d[10];
  }
  function age(iso) { const b = new Date(iso), t = new Date(); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }

  function validateData() {
    const f = $("#form-dados"); const cfg = LK.getConfig();
    let ok = true;
    const err = (name, msg) => {
      const input = f.elements[name]; const field = input.closest(".field");
      if (!field) return;
      field.classList.toggle("has-error", !!msg);
      const small = field.querySelector("small");
      if (small) { if (!small.dataset.def) small.dataset.def = small.innerHTML; small.innerHTML = msg || small.dataset.def; }
      if (msg) ok = false;
    };
    const v = (n) => f.elements[n].value.trim();
    err("nome", v("nome").split(" ").filter(Boolean).length < 2 ? "Informe nome e sobrenome." : "");
    err("cpf", !validCPF(v("cpf")) ? "CPF inválido." : "");
    err("nasc", !v("nasc") ? "Informe a data de nascimento." : age(v("nasc")) < cfg.idadeMinima ? `É necessário ter mais de ${cfg.idadeMinima} anos.` : "");
    err("telefone", v("telefone").replace(/\D/g, "").length < 10 ? "Informe um WhatsApp válido." : "");
    err("email", !/^\S+@\S+\.\S+$/.test(v("email")) ? "E-mail inválido." : "");
    err("cnh", v("cnh").replace(/\D/g, "").length < 9 ? "Número da CNH inválido." : "");
    err("cnhVal", !v("cnhVal") ? "Informe a validade." : new Date(v("cnhVal")) < new Date() ? "A CNH precisa estar válida." : "");
    if (!f.elements.aceite.checked) { ok = false; const c = f.querySelector(".check"); if (LKUI.hasGsap) gsap.fromTo(c, { x: -6 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); toast("Confirme que leu as condições de locação."); }
    if (!ok) {
      const first = f.querySelector(".has-error input");
      if (first) { first.focus({ preventScroll: true }); LKUI.scrollTo(first.closest(".card")); }
    }
    return ok;
  }

  function wireUpload() {
    const drop = $("#drop"), input = drop.querySelector("input");
    ["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((e) => drop.addEventListener(e, () => drop.classList.remove("is-over")));
    drop.addEventListener("drop", (ev) => { ev.preventDefault(); if (ev.dataTransfer.files[0]) { input.files = ev.dataTransfer.files; input.dispatchEvent(new Event("change")); } });
    input.addEventListener("change", () => {
      const file = input.files[0]; if (!file) return;
      drop.classList.add("has-file");
      $("#drop-t").textContent = "CNH anexada";
      $("#drop-s").textContent = `${file.name} · ${(file.size / 1024).toFixed(0)} KB`;
      drop.querySelector(".drop__icon use").setAttribute("href", "#i-check");
      if (file.type.startsWith("image/")) { const img = $("#drop-img"); img.src = URL.createObjectURL(file); }
    });
  }

  /* ---------- Passo 4: pagamento ---------- */
  function drawQR() {
    const svg = $("#qr"); const N = 29; let rects = "";
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#0c0c0d"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0c0c0d"/>`;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inF && rnd() > .52) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    svg.innerHTML = `<g fill="#0c0c0d">${rects}</g>${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}<rect x="11" y="11" width="7" height="7" rx="1.5" fill="#fff"/><image href="assets/img/icon-black.png" x="11.6" y="11.6" width="5.8" height="5.8"/>`;
  }
  function wirePayment() {
    $$('input[name="pay"]').forEach((r) => r.addEventListener("change", () => {
      const pix = r.value === "pix" && r.checked;
      $("#pay-pix").style.display = pix ? "" : "none";
      $("#pay-card").style.display = pix ? "none" : "block";
      if (LKUI.hasGsap) gsap.from(pix ? "#pay-pix" : "#pay-card", { y: 14, opacity: 0, duration: .5, ease: "power3.out" });
    }));
    $("#copy-pix").addEventListener("click", () => { navigator.clipboard?.writeText($("#pix-code").value); toast("Código Pix copiado!"); });
    $("#confirm").addEventListener("click", confirmBooking);
  }

  function confirmBooking() {
    const f = $("#form-dados"); const q = LK.quote(state.car, state.ini, state.fim);
    if (!LK.isAvailable(state.car, state.ini, state.fim)) { toast("Esse carro acabou de ser reservado. Escolha outro."); return go(2); }
    const code = LK.newCode();
    LK.addReservation({
      code, nome: f.elements.nome.value.trim(), telefone: f.elements.telefone.value, email: f.elements.email.value,
      cpf: f.elements.cpf.value, carro: state.car, ini: state.ini, fim: state.fim, dias: q.dias,
      total: q.total, sinal: q.sinal, status: "pendente", origem: "Site", criadoEm: LK.util.toLocalISO(new Date()),
      cnh: $("#drop").classList.contains("has-file") ? "enviada" : "pendente", cpfConsulta: "pendente",
      pagamento: "aguardando", metodo: $('input[name="pay"]:checked').value,
    });
    $("#done-code").textContent = code;
    $("#done-wa").href = waLink(`Olá! Acabei de fazer a reserva ${code} pelo site (${q.car.name}, ${fmtDateTime(state.ini)} a ${fmtDateTime(state.fim)}). Segue o comprovante do sinal de ${brl(q.sinal)}.`);
    go(5);
  }

  /* ---------- Resumo ---------- */
  let lastCar = null;
  function updateSummary() {
    const q = state.car ? LK.quote(state.car, state.ini, state.fim) : null;
    const dias = diarias(state.ini, state.fim); const cfg = LK.getConfig();
    $("#sum-ini").textContent = fmtDateTime(state.ini);
    $("#sum-fim").textContent = fmtDateTime(state.fim);
    $("#sum-km").textContent = `${(dias * cfg.kmPorDiaria).toLocaleString("pt-BR")} km`;
    $("#sum-caucao").textContent = brl0(cfg.caucao);
    $("#sum-long").style.display = dias >= 7 ? "block" : "none";
    if (q) {
      $("#sum-car").textContent = q.car.name;
      $("#sum-sub").textContent = q.car.sub;
      $("#sum-dias-l").textContent = `${dias} diária(s) × ${brl0(q.car.price)}`;
      $("#sum-bruto").textContent = brl(q.bruto);
      tween("#sum-total", q.total); tween("#sum-sinal", q.sinal); $("#sum-rest").textContent = brl(q.restante);
      $("#pix-val").textContent = brl(q.sinal); $("#confirm-val").textContent = brl(q.sinal);
      if (lastCar !== state.car) {
        const m = $("#sum-media");
        m.innerHTML = q.car.img ? `<img src="assets/img/${q.car.img}" alt="${q.car.name}">` : `<div class="empty"><img src="assets/img/icon-white.png" alt="">${q.car.name}</div>`;
        if (LKUI.hasGsap) gsap.fromTo(m.firstElementChild, { clipPath: "inset(0 100% 0 0)", scale: 1.1 }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: 1, ease: "expo.out" });
        lastCar = state.car;
      }
    } else {
      $("#sum-car").textContent = "Sua reserva"; $("#sum-sub").textContent = "Loja LeoKar · Centro, Ponte Nova";
      $("#sum-dias-l").textContent = `${dias} diária(s)`; $("#sum-bruto").textContent = "—";
      $("#sum-total").textContent = "R$ 0"; $("#sum-sinal").textContent = "R$ 0"; $("#sum-rest").textContent = "—";
      if (lastCar) { $("#sum-media").innerHTML = `<div class="empty"><img src="assets/img/icon-white.png" alt="">Escolha um veículo</div>`; lastCar = null; }
    }
  }
  function tween(sel, val) {
    const el = $(sel);
    if (!LKUI.hasGsap) { el.textContent = brl(val); return; }
    const from = +(el.dataset.v || 0); const o = { v: from }; el.dataset.v = val;
    gsap.to(o, { v: val, duration: .8, ease: "power2.out", onUpdate: () => (el.textContent = brl(o.v)) });
  }

  /* ---------- Navegação entre passos ---------- */
  function canLeave(step) {
    if (step === 1) {
      if (new Date(state.ini) < new Date()) { toast("Escolha uma retirada a partir de agora."); return false; }
      return true;
    }
    if (step === 2) return !!state.car;
    if (step === 3) return validateData();
    return true;
  }
  function go(n) {
    const cur = $(`.bk__step[data-step="${state.step}"]`);
    const next = $(`.bk__step[data-step="${n}"]`);
    if (n === 2) renderVehicles();
    const dir = n > state.step ? 1 : -1;
    state.step = n; state.maxStep = Math.max(state.maxStep, n);
    $$(".stepper li").forEach((li) => {
      const s = +li.dataset.go;
      li.classList.toggle("is-active", s === n);
      li.classList.toggle("is-done", s < n && n < 5);
      if (LKUI.hasGsap) gsap.to(li.querySelector(".bar"), { scaleX: s < n ? 1 : s === n ? .5 : 0, duration: .8, ease: "expo.out" });
      else li.querySelector(".bar").style.transform = `scaleX(${s < n ? 1 : s === n ? .5 : 0})`;
    });
    $("#summary").style.display = n === 5 ? "none" : "";
    $("#bk").style.gridTemplateColumns = n === 5 ? "1fr" : "";
    const swap = () => {
      $$(".bk__step").forEach((s) => s.classList.toggle("is-active", s === next));
      LKUI.scrollTo(0);
      if (LKUI.hasGsap) {
        gsap.fromTo(next, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: "expo.out" });
        if (n !== 2) gsap.from(next.querySelectorAll(".card, .bk__title, .bk__lead"), { y: 24, opacity: 0, duration: .8, stagger: .06, ease: "expo.out" });
        if (n === 5) {
          gsap.from(".done__icon", { scale: 0, duration: .9, ease: "back.out(2)" });
          gsap.to(".done__icon path", { strokeDashoffset: 0, duration: .8, delay: .4, ease: "power2.out" });
          gsap.from(".done__list li", { y: 20, opacity: 0, stagger: .1, delay: .5, duration: .7, ease: "expo.out" });
        }
      } else if (n === 5) $(".done__icon path").style.strokeDashoffset = 0;
    };
    if (LKUI.hasGsap && cur && cur !== next) gsap.to(cur, { x: -30 * dir, opacity: 0, duration: .25, ease: "power2.in", onComplete: swap });
    else swap();
  }
  function wireNav() {
    $$("[data-next]").forEach((b) => b.addEventListener("click", () => { if (canLeave(state.step)) go(state.step + 1); }));
    $$("[data-prev]").forEach((b) => b.addEventListener("click", () => go(state.step - 1)));
    $$(".stepper li").forEach((li) => li.addEventListener("click", () => { const s = +li.dataset.go; if (s < state.step && state.step < 5) go(s); }));
  }

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $("#toast"); t.querySelector("span").textContent = msg;
    clearTimeout(tt);
    t.classList.add("is-on");
    tt = setTimeout(() => t.classList.remove("is-on"), 2800);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPeriod(); wireVehicleFilters(); wireMasks(); wireUpload(); drawQR(); wirePayment(); wireNav();
    go(1);
    if (LKUI.hasGsap) {
      gsap.from(".bk-header", { y: -40, opacity: 0, duration: .9, ease: "expo.out" });
      gsap.from(".summary", { x: 40, opacity: 0, duration: 1.1, ease: "expo.out", delay: .2 });
      LKUI.magnetic(".bk__nav .btn");
    }
  });
})();
