/* =========================================================
   LeoKar · Painel de gestão (protótipo visual, sem login)
   Lê e grava em localStorage via LK (js/data.js).
   ========================================================= */
(function () {
  const { brl, brl0, fmtDate, fmtDateTime, addDays, toLocalISO, diarias, overlaps, waLink } = LK.util;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = !!window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 864e5;

  const ROUTES = {
    "visao-geral": { title: "Visão geral", render: renderOverview },
    reservas: { title: "Reservas", render: renderReservations },
    agenda: { title: "Agenda da frota", render: renderGantt },
    frota: { title: "Frota", render: renderFleet },
    clientes: { title: "Clientes", render: renderClients },
    configuracoes: { title: "Regras e configurações", render: renderSettings },
  };

  const fleetById = () => Object.fromEntries(LK.getFleet().map((c) => [c.id, c]));
  const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const status = (s) => `<span class="st st--${LK.STATUS[s].tone}">${LK.STATUS[s].label}</span>`;
  const carThumb = (c, cls = "") => c.img ? `<img src="../assets/img/${c.img}" alt="" class="${cls}">` : `<span class="ph ${cls}"></span>`;
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const phoneWa = (t) => { const d = t.replace(/\D/g, ""); return d.startsWith("55") ? d : "55" + d; };

  /* ---------- Toast / tooltip ---------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.querySelector("span").textContent = msg; t.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("is-on"), 2600); }
  const tip = $("#tip");
  function showTip(html, x, y) { tip.innerHTML = html; tip.style.left = x + "px"; tip.style.top = y + "px"; tip.classList.add("is-on"); }
  function hideTip() { tip.classList.remove("is-on"); }

  /* ---------- Roteamento ---------- */
  let current = null;
  function route() {
    const key = ROUTES[location.hash.slice(1)] ? location.hash.slice(1) : "visao-geral";
    current = key;
    $$(".side__nav a[data-route]").forEach((a) => a.classList.toggle("is-active", a.dataset.route === key));
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.dataset.view === key));
    $("#title").textContent = ROUTES[key].title;
    $("#crumb").textContent = key === "visao-geral" ? "Painel" : "Painel / " + ROUTES[key].title;
    ROUTES[key].render();
    $("#side").classList.remove("is-open");
    if (G) {
      gsap.fromTo("#title", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "power3.out" });
      const view = $(`.view[data-view="${key}"]`);
      gsap.fromTo(view.querySelectorAll(":scope > *, .grid-2 > .panel, .grid-3 > .panel"), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .04, ease: "expo.out", clearProps: "transform" });
    }
    window.scrollTo(0, 0);
    updateBadge();
  }
  function updateBadge() {
    const n = LK.getReservations().filter((r) => r.status === "pendente").length;
    $("#badge-pend").textContent = n; $("#badge-pend").hidden = !n;
  }

  /* =======================================================
     VISÃO GERAL
     ======================================================= */
  function renderOverview() {
    const list = LK.getReservations(); const cfg = LK.getConfig(); const fleet = LK.getFleet(); const now = new Date();
    const h = now.getHours();
    $("#hello").textContent = `${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, equipe LeoKar. Hoje é ${now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}.`;

    const month = (iso) => { const d = new Date(iso); return d.getFullYear() * 12 + d.getMonth(); };
    const cm = now.getFullYear() * 12 + now.getMonth();
    const valid = list.filter((r) => r.status !== "cancelada");
    const revMonth = valid.filter((r) => month(r.ini) === cm).reduce((s, r) => s + r.total, 0);
    const active = list.filter((r) => ["pendente", "confirmada", "andamento"].includes(r.status));
    const rolling = list.filter((r) => r.status === "andamento");
    const usable = fleet.filter((c) => c.status !== "manutencao").length;
    const occ = Math.round((rolling.length / Math.max(1, usable)) * 100);

    const kpis = [
      { label: "Receita prevista no mês", icon: "i-chart", val: revMonth, fmt: brl0, foot: `${valid.filter((r) => month(r.ini) === cm).length} locações com retirada no mês`, dark: true },
      { label: "Reservas ativas", icon: "i-list", val: active.length, fmt: (v) => Math.round(v), foot: `${active.filter((r) => r.status === "pendente").length} aguardando sinal` },
      { label: "Frota rodando agora", icon: "i-car", val: occ, fmt: (v) => Math.round(v) + "%", foot: `${rolling.length} de ${usable} carros disponíveis para locação` },
      { label: "Cauções em custódia", icon: "i-wallet", val: rolling.length * cfg.caucao, fmt: brl0, foot: `${rolling.length} × ${brl0(cfg.caucao)} a devolver` },
    ];
    $("#kpis").innerHTML = kpis.map((k, i) => `
      <article class="kpi ${k.dark ? "kpi--dark" : ""}">
        <p class="kpi__label"><svg class="i"><use href="#${k.icon}"/></svg>${k.label}</p>
        <p class="kpi__value" data-k="${i}">${k.fmt(k.val)}</p>
        <p class="kpi__foot">${k.foot}</p>
      </article>`).join("");
    if (G) kpis.forEach((k, i) => { const el = $(`[data-k="${i}"]`); const o = { v: 0 }; gsap.to(o, { v: k.val, duration: 1.4, ease: "power3.out", delay: .1 + i * .08, onUpdate: () => (el.textContent = k.fmt(o.v)) }); });

    // Receita últimos 6 meses (meses anteriores com base demonstrativa + reservas salvas)
    const base = [7840, 9120, 8460, 10350, 11980];
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getFullYear() * 12 + d.getMonth();
      const stored = valid.filter((r) => month(r.ini) === m).reduce((s, r) => s + r.total, 0);
      months.push({ label: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""), full: d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), v: (i > 0 ? base[5 - i] : 0) + stored, current: i === 0 });
    }
    barChart($("#chart-rev"), months);
    $("#tbl-rev").innerHTML = `<tr><th>Mês</th><th>Receita</th></tr>` + months.map((m) => `<tr><td>${m.full}</td><td>${brl0(m.v)}</td></tr>`).join("");

    // Ocupação próximos 30 dias
    const t0 = today0(), t30 = addDays(t0, 30);
    const occData = fleet.map((c) => {
      let days = 0;
      if (c.status === "manutencao") days = 30;
      else valid.filter((r) => r.carro === c.id && r.status !== "finalizada" && overlaps(r.ini, r.fim, t0, t30)).forEach((r) => {
        days += (Math.min(+new Date(r.fim), +t30) - Math.max(+new Date(r.ini), +t0)) / DAY;
      });
      return { c, days: Math.min(30, Math.round(days)), maint: c.status === "manutencao" };
    }).sort((a, b) => b.days - a.days);
    $("#chart-occ").innerHTML = occData.map((o) => `
      <div class="hbar" data-tip="<b>${o.c.name}</b><br>${o.maint ? "Em manutenção" : `${o.days} de 30 dias reservados`}">
        <span class="hbar__name">${o.c.name}</span>
        <span class="hbar__track"><span class="hbar__fill" style="width:${(o.days / 30) * 100}%;${o.maint ? "background:repeating-linear-gradient(135deg,#8b8b91 0 4px,#c9c9cc 4px 8px)" : ""}"></span></span>
        <span class="hbar__val">${Math.round((o.days / 30) * 100)}%</span>
      </div>`).join("");
    if (G) gsap.from("#chart-occ .hbar__fill", { scaleX: 0, duration: 1.1, stagger: .06, ease: "expo.out", delay: .2 });
    wireTips($("#chart-occ"));

    // Retiradas e devoluções próximas
    const fb = fleetById(); const t3 = addDays(t0, 3);
    const agendaItem = (r, iso, label) => `
      <li data-open="${r.code}">
        <span class="date-chip"><b>${new Date(iso).getDate()}</b><span>${fmtDate(iso, { month: "short" })}</span></span>
        <div><strong>${r.nome}</strong><small>${fb[r.carro].name} · ${label}</small></div>
        <span class="time">${new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
      </li>`;
    const outs = list.filter((r) => ["pendente", "confirmada"].includes(r.status) && new Date(r.ini) >= t0 && new Date(r.ini) < t3).sort((a, b) => new Date(a.ini) - new Date(b.ini));
    const ins = list.filter((r) => r.status === "andamento" && new Date(r.fim) < t3).sort((a, b) => new Date(a.fim) - new Date(b.fim));
    $("#list-out").innerHTML = outs.map((r) => agendaItem(r, r.ini, LK.STATUS[r.status].label)).join("") || `<li class="list-empty">Nenhuma retirada prevista.</li>`;
    $("#list-in").innerHTML = ins.map((r) => agendaItem(r, r.fim, new Date(r.fim) < new Date() ? "Atrasada" : "Em andamento")).join("") || `<li class="list-empty">Nenhuma devolução prevista.</li>`;

    // Pendências
    const todo = [];
    list.filter((r) => r.status === "pendente").forEach((r) => todo.push({ code: r.code, tone: "warn", icon: "i-wallet", t: `Sinal pendente · ${r.code}`, s: `${r.nome} · ${brl(r.sinal)}` }));
    list.filter((r) => r.cnh !== "verificada" && ["pendente", "confirmada"].includes(r.status)).forEach((r) => todo.push({ code: r.code, tone: "info", icon: "i-id", t: `Verificar CNH · ${r.nome.split(" ")[0]}`, s: r.cnh === "enviada" ? "Foto enviada, aguardando conferência" : "Foto ainda não enviada" }));
    list.filter((r) => r.cpfConsulta === "pendente" && r.status !== "cancelada" && r.status !== "finalizada").forEach((r) => todo.push({ code: r.code, tone: "info", icon: "i-shield", t: `Consultar CPF · ${r.nome.split(" ")[0]}`, s: `Reserva ${r.code}` }));
    ins.filter((r) => new Date(r.fim) < new Date()).forEach((r) => todo.push({ code: r.code, tone: "bad", icon: "i-alert", t: `Devolução atrasada · ${r.code}`, s: r.nome }));
    $("#list-todo").innerHTML = todo.slice(0, 6).map((x) => `<li data-open="${x.code}"><span class="ic ${x.tone}"><svg class="i"><use href="#${x.icon}"/></svg></span><div><strong>${x.t}</strong><small>${x.s}</small></div></li>`).join("") || `<li class="list-empty">Tudo em dia. 🎉</li>`;
    $$("[data-open]").forEach((li) => li.addEventListener("click", () => openDrawer(li.dataset.open)));
  }

  function barChart(el, data) {
    const W = el.clientWidth || 600, H = el.clientHeight || 260;
    const m = { t: 24, r: 8, b: 28, l: 56 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = Math.ceil(Math.max(...data.map((d) => d.v), 1000) / 4000) * 4000;
    const step = iw / data.length, bw = Math.min(44, step * .46);
    const y = (v) => m.t + ih - (v / max) * ih;
    const ticks = [0, .25, .5, .75, 1].map((f) => f * max);
    const barPath = (x, v) => { const top = y(v), bot = m.t + ih, r = Math.min(4, (bot - top) / 2); return `M${x},${bot}V${top + r}Q${x},${top} ${x + r},${top}H${x + bw - r}Q${x + bw},${top} ${x + bw},${top + r}V${bot}Z`; };
    el.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Receita por mês nos últimos 6 meses">
        <g class="grid">${ticks.map((t) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/>`).join("")}</g>
        <g class="axis">${ticks.map((t) => `<text x="${m.l - 10}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? (t / 1000).toLocaleString("pt-BR") + " mil" : t}</text>`).join("")}
          ${data.map((d, i) => `<text x="${m.l + step * i + step / 2}" y="${H - 6}" text-anchor="middle">${d.label}</text>`).join("")}</g>
        <g>${data.map((d, i) => { const x = m.l + step * i + (step - bw) / 2; return `<path class="bar ${d.current ? "is-current" : ""}" data-i="${i}" d="${barPath(x, d.v)}"/>`; }).join("")}</g>
        ${(() => { const d = data[data.length - 1]; const x = m.l + step * (data.length - 1) + step / 2; return `<text class="val" x="${x}" y="${y(d.v) - 8}" text-anchor="middle">${brl0(d.v)}</text>`; })()}
        <g>${data.map((d, i) => `<rect class="hit" data-i="${i}" x="${m.l + step * i}" y="${m.t}" width="${step}" height="${ih}"/>`).join("")}</g>
      </svg>`;
    const bars = $$(".bar", el);
    if (G) gsap.from(bars, { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, stagger: .07, ease: "expo.out", delay: .15 });
    $$(".hit", el).forEach((h) => {
      h.addEventListener("mousemove", (e) => {
        const d = data[+h.dataset.i];
        bars.forEach((b) => b.classList.toggle("is-dim", b.dataset.i !== h.dataset.i));
        const r = bars[+h.dataset.i].getBoundingClientRect();
        showTip(`<b>${brl0(d.v)}</b><br>${d.full}${d.current ? " (parcial)" : ""}`, r.left + r.width / 2, r.top);
      });
      h.addEventListener("mouseleave", () => { bars.forEach((b) => b.classList.remove("is-dim")); hideTip(); });
    });
  }

  function wireTips(root) {
    $$("[data-tip]", root).forEach((el) => {
      el.addEventListener("mousemove", (e) => showTip(el.dataset.tip, e.clientX, e.clientY - 6));
      el.addEventListener("mouseleave", hideTip);
    });
  }

  /* =======================================================
     RESERVAS
     ======================================================= */
  let resFilter = "todas", resQuery = "";
  function renderReservations() {
    const list = LK.getReservations(); const fb = fleetById();
    const counts = { todas: list.length };
    Object.keys(LK.STATUS).forEach((s) => (counts[s] = list.filter((r) => r.status === s).length));
    $("#status-filter").innerHTML = [["todas", "Todas"], ...Object.entries(LK.STATUS).map(([k, v]) => [k, v.label])]
      .map(([k, l]) => `<button data-f="${k}" class="${resFilter === k ? "is-active" : ""}">${l} <em>${counts[k]}</em></button>`).join("");
    $$("#status-filter button").forEach((b) => b.addEventListener("click", () => { resFilter = b.dataset.f; renderReservations(); }));
    $("#res-search").value = resQuery;

    const q = resQuery.toLowerCase();
    const rows = list
      .filter((r) => resFilter === "todas" || r.status === resFilter)
      .filter((r) => !q || [r.nome, r.code, fb[r.carro].name, fb[r.carro].plate].join(" ").toLowerCase().includes(q))
      .sort((a, b) => new Date(b.ini) - new Date(a.ini));
    $("#res-table tbody").innerHTML = rows.map((r) => {
      const c = fb[r.carro];
      const pay = r.pagamento === "pago" ? `<span class="pay-ok"><svg class="i" style="width:14px;height:14px"><use href="#i-check"/></svg>${brl0(r.sinal)}</span>` : r.pagamento === "retido" ? `<span class="pay-keep">${brl0(r.sinal)} retido</span>` : `<span class="pay-wait">${brl0(r.sinal)} pendente</span>`;
      return `<tr data-code="${r.code}">
        <td class="code">${r.code}</td>
        <td><div class="cell-user"><span class="avatar">${initials(r.nome)}</span><div>${r.nome}<small>${r.telefone}</small></div></div></td>
        <td><div class="cell-car">${carThumb(c)}<div>${c.name}<small>${c.plate}</small></div></div></td>
        <td>${fmtDateTime(r.ini)}</td><td>${fmtDateTime(r.fim)}</td>
        <td class="num">${brl0(r.total)}</td><td>${pay}</td><td>${status(r.status)}</td><td><span class="tag">${r.origem}</span></td>
      </tr>`;
    }).join("");
    $("#res-empty").hidden = rows.length > 0;
    $$("#res-table tbody tr").forEach((tr) => tr.addEventListener("click", () => openDrawer(tr.dataset.code)));
    if (G) gsap.from("#res-table tbody tr", { opacity: 0, y: 10, duration: .5, stagger: .025, ease: "power3.out" });
  }

  /* =======================================================
     DRAWER DE DETALHES
     ======================================================= */
  function openDrawer(code) {
    const r = LK.getReservations().find((x) => x.code === code); if (!r) return;
    const c = fleetById()[r.carro]; const cfg = LK.getConfig();
    const kmInc = r.dias * cfg.kmPorDiaria;
    const tl = [
      { t: "Reserva criada", s: `${fmtDateTime(r.criadoEm)} · via ${r.origem}`, done: true },
      { t: "Sinal recebido", s: r.pagamento === "pago" ? brl(r.sinal) : r.pagamento === "retido" ? "Sinal retido (cancelamento sem aviso)" : "Aguardando pagamento", done: r.pagamento === "pago" },
      { t: "Retirada do veículo", s: fmtDateTime(r.ini), done: ["andamento", "finalizada"].includes(r.status) },
      { t: "Devolução e vistoria", s: fmtDateTime(r.fim), done: r.status === "finalizada" },
    ];
    const actions = {
      pendente: `<button class="btn btn--danger btn--sm" data-act="cancelada">Cancelar</button><button class="btn btn--dark" data-act="confirmada"><svg class="i"><use href="#i-check"/></svg>Confirmar sinal recebido</button>`,
      confirmada: `<button class="btn btn--danger btn--sm" data-act="cancelada">Cancelar</button><button class="btn btn--dark" data-act="andamento"><svg class="i"><use href="#i-key"/></svg>Registrar retirada</button>`,
      andamento: `<button class="btn btn--dark" data-act="finalizada"><svg class="i"><use href="#i-flag"/></svg>Finalizar locação</button>`,
      finalizada: "", cancelada: "",
    }[r.status];

    $("#drawer").innerHTML = `
      <header class="drawer__head">
        <div><p>Reserva</p><h2>${r.code}</h2><div style="margin-top:6px">${status(r.status)}</div></div>
        <button class="icon-btn" data-close aria-label="Fechar"><svg class="i"><use href="#i-x"/></svg></button>
      </header>
      <div class="drawer__body">
        <div class="drawer__car">${carThumb(c)}<div><strong>${c.name}</strong><small>${c.sub} · placa ${c.plate}</small></div></div>
        <div class="box"><h3>Cliente</h3>
          <div class="rows"><div><span>Nome</span><b>${r.nome}</b></div><div><span>WhatsApp</span><b>${r.telefone}</b></div><div><span>E-mail</span><b>${r.email || "—"}</b></div><div><span>CPF</span><b>${r.cpf}</b></div></div>
        </div>
        <div class="box"><h3>Documentação</h3>
          <div class="checks">
            <div class="${r.cnh === "verificada" ? "ok" : "pend"}"><svg class="i"><use href="#${r.cnh === "verificada" ? "i-check" : "i-alert"}"/></svg>CNH: ${r.cnh === "verificada" ? "verificada" : r.cnh === "enviada" ? "foto enviada, conferir" : "aguardando foto"}</div>
            <div class="${r.cpfConsulta === "aprovado" ? "ok" : "pend"}"><svg class="i"><use href="#${r.cpfConsulta === "aprovado" ? "i-check" : "i-alert"}"/></svg>Consulta de CPF: ${r.cpfConsulta === "aprovado" ? "aprovada" : "pendente"}</div>
          </div>
          ${r.cnh !== "verificada" || r.cpfConsulta !== "aprovado" ? `<button class="btn btn--ghost btn--sm" style="margin-top:12px" data-docs>Marcar documentação como verificada</button>` : ""}
        </div>
        <div class="box"><h3>Período e valores</h3>
          <div class="rows">
            <div><span>Retirada</span><b>${fmtDateTime(r.ini)}</b></div>
            <div><span>Devolução</span><b>${fmtDateTime(r.fim)}</b></div>
            <div><span>${r.dias} diária(s) · ${kmInc.toLocaleString("pt-BR")} km incluídos</span><b>${brl(r.total)}</b></div>
            <div><span>Sinal (${cfg.sinalPercentual}%)</span><b>${brl(r.sinal)}</b></div>
            <div><span>Restante na retirada</span><b>${brl(r.total - r.sinal)}</b></div>
            <div><span>Caução</span><b>${brl(cfg.caucao)}</b></div>
            <div class="tot"><span>Total da locação</span><b>${brl(r.total)}</b></div>
          </div>
        </div>
        ${r.status === "andamento" ? `
        <div class="box"><h3>Fechamento da devolução</h3>
          <div class="closing" id="closing">
            <label class="f"><span>Km rodados</span><input type="number" name="km" value="${kmInc}" min="0"></label>
            <label class="f"><span>Avarias (R$)</span><input type="number" name="dano" value="0" min="0" step="50"></label>
            <label class="tg"><input type="checkbox" name="tanque" checked> Devolvido com tanque cheio</label>
            <label class="tg"><input type="checkbox" name="limpo" checked> Devolvido limpo (senão, taxa de ${brl0(cfg.taxaLavagem)})</label>
            <div class="closing__res rows" id="closing-res"></div>
          </div>
        </div>` : ""}
        <div class="box"><h3>Linha do tempo</h3>
          <ul class="timeline">${tl.map((x) => `<li class="${x.done ? "" : "is-todo"}">${x.t}<small>${x.s}</small></li>`).join("")}</ul>
        </div>
      </div>
      <footer class="drawer__foot">
        <a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${waLink(`Olá, ${r.nome.split(" ")[0]}! Aqui é da LeoKar, sobre a sua reserva ${r.code}.`, phoneWa(r.telefone))}"><svg class="i"><use href="#i-wa"/></svg>WhatsApp</a>
        ${actions}
      </footer>`;

    // Fechamento
    const closing = $("#closing");
    if (closing) {
      const calc = () => {
        const km = +closing.querySelector('[name="km"]').value || 0;
        const exc = Math.max(0, km - kmInc);
        const vExc = exc * cfg.valorKmExcedente;
        const lav = closing.querySelector('[name="limpo"]').checked ? 0 : cfg.taxaLavagem;
        const dano = +closing.querySelector('[name="dano"]').value || 0;
        const fuel = closing.querySelector('[name="tanque"]').checked ? 0 : null;
        const extras = vExc + lav + dano;
        const devolve = cfg.caucao - extras;
        $("#closing-res").innerHTML = `
          <div><span>Km excedentes (${exc.toLocaleString("pt-BR")} × ${brl(cfg.valorKmExcedente)})</span><b>${brl(vExc)}</b></div>
          <div><span>Taxa de lavagem</span><b>${brl(lav)}</b></div>
          <div><span>Avarias</span><b>${brl(dano)}</b></div>
          ${fuel === null ? `<div><span>Combustível</span><b>A calcular na bomba</b></div>` : ""}
          <div class="tot"><span>${devolve >= 0 ? "Caução a devolver" : "Cliente deve pagar"}</span><b>${brl(Math.abs(devolve))}</b></div>`;
      };
      closing.addEventListener("input", calc); calc();
    }

    const docs = $("[data-docs]", $("#drawer"));
    if (docs) docs.addEventListener("click", () => { LK.updateReservation(code, { cnh: "verificada", cpfConsulta: "aprovado" }); toast("Documentação verificada."); refresh(); openDrawer(code); });
    $$("[data-act]", $("#drawer")).forEach((b) => b.addEventListener("click", () => {
      const s = b.dataset.act;
      if (s === "cancelada" && !confirm(`Cancelar a reserva ${code}?`)) return;
      const patch = { status: s };
      if (s === "confirmada") patch.pagamento = "pago";
      if (s === "cancelada") patch.pagamento = r.pagamento === "pago" ? "retido" : "cancelado";
      LK.updateReservation(code, patch);
      toast({ confirmada: "Sinal confirmado. Reserva garantida!", andamento: "Retirada registrada. Boa viagem ao cliente!", finalizada: "Locação finalizada.", cancelada: "Reserva cancelada." }[s]);
      refresh(); openDrawer(code);
    }));
    $$("[data-close]", $("#drawer")).forEach((b) => b.addEventListener("click", closeDrawer));

    const d = $("#drawer");
    if (!d.classList.contains("is-open")) {
      d.classList.add("is-open"); d.setAttribute("aria-hidden", "false"); $("#scrim").classList.add("is-on");
      if (G) { gsap.fromTo(d, { x: "100%" }, { x: "0%", duration: .6, ease: "expo.out" }); gsap.from(".drawer__body > *", { y: 20, opacity: 0, stagger: .05, duration: .6, ease: "expo.out", delay: .1 }); }
      else d.style.transform = "none";
    }
  }
  function closeDrawer() {
    const d = $("#drawer"); if (!d.classList.contains("is-open")) return;
    d.setAttribute("aria-hidden", "true"); $("#scrim").classList.remove("is-on");
    if (G) gsap.to(d, { x: "100%", duration: .45, ease: "power3.in", onComplete: () => d.classList.remove("is-open") });
    else { d.classList.remove("is-open"); d.style.transform = ""; }
  }
  function refresh() { if (current) ROUTES[current].render(); updateBadge(); }

  /* =======================================================
     AGENDA (GANTT)
     ======================================================= */
  function renderGantt() {
    const fleet = LK.getFleet(); const list = LK.getReservations();
    const start = addDays(today0(), -3); const N = 21;
    const el = $("#gantt"); el.style.setProperty("--cols", N);
    const days = Array.from({ length: N }, (_, i) => addDays(start, i));
    const isToday = (d) => d.toDateString() === new Date().toDateString();
    const we = (d) => d.getDay() === 0 || d.getDay() === 6;
    let html = `<div class="g-head" style="text-align:left">Veículo</div>`;
    html += days.map((d) => `<div class="g-head ${isToday(d) ? "is-today" : ""} ${we(d) ? "is-we" : ""}">${d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}<b>${d.getDate()}</b></div>`).join("");
    fleet.forEach((c) => {
      html += `<div class="g-car" data-row="${c.id}">${carThumb(c)}<div><strong>${c.name}</strong><small>${c.plate}</small></div></div>`;
      html += days.map((d) => `<div class="g-cell ${we(d) ? "is-we" : ""} ${isToday(d) ? "is-today" : ""}"></div>`).join("");
    });
    el.innerHTML = html;
    $("#gantt-legend").innerHTML = ["pendente", "confirmada", "andamento", "finalizada"].map(status).join("");

    const cw = parseFloat(getComputedStyle(el).getPropertyValue("--cw")) || 46;
    const firstCol = 170;
    const end = addDays(start, N);
    fleet.forEach((c) => {
      const row = el.querySelector(`[data-row="${c.id}"]`);
      const top = row.offsetTop + (row.offsetHeight - 34) / 2;
      if (c.status === "manutencao") {
        el.insertAdjacentHTML("beforeend", `<div class="g-block" style="left:${firstCol + 4}px;top:${top}px;width:${N * cw - 8}px">Em manutenção · indisponível para reservas</div>`);
        return;
      }
      list.filter((r) => r.carro === c.id && r.status !== "cancelada" && overlaps(r.ini, r.fim, start, end)).forEach((r) => {
        const a = Math.max(0, (new Date(r.ini) - start) / DAY), b = Math.min(N, (new Date(r.fim) - start) / DAY);
        const tone = LK.STATUS[r.status].tone;
        el.insertAdjacentHTML("beforeend", `<div class="g-bar g-bar--${tone}" data-code="${r.code}" style="left:${firstCol + a * cw + 2}px;top:${top}px;width:${Math.max(24, (b - a) * cw - 4)}px"
          data-tip="<b>${r.nome}</b><br>${r.code} · ${LK.STATUS[r.status].label}<br>${fmtDateTime(r.ini)} → ${fmtDateTime(r.fim)}<br>${brl0(r.total)}">${r.nome.split(" ")[0]}</div>`);
      });
    });
    $$(".g-bar", el).forEach((b) => b.addEventListener("click", () => openDrawer(b.dataset.code)));
    wireTips(el);
    if (G) gsap.from(".g-bar, .g-block", { scaleX: 0, opacity: 0, duration: .9, stagger: .03, ease: "expo.out", delay: .2 });
  }

  /* =======================================================
     FROTA
     ======================================================= */
  function renderFleet() {
    const fleet = LK.getFleet(); const list = LK.getReservations(); const now = new Date();
    $("#fleet-grid").innerHTML = fleet.map((c) => {
      const rolling = list.find((r) => r.carro === c.id && r.status === "andamento");
      const next = list.filter((r) => r.carro === c.id && ["pendente", "confirmada"].includes(r.status) && new Date(r.ini) > now).sort((a, b) => new Date(a.ini) - new Date(b.ini))[0];
      const done = list.filter((r) => r.carro === c.id && r.status === "finalizada").length;
      const st = c.status === "manutencao" ? `<span class="st st--bad">Manutenção</span>` : rolling ? `<span class="st st--good">Alugado</span>` : `<span class="st st--info">Disponível</span>`;
      return `
      <article class="fcard">
        <div class="fcard__img">${c.img ? `<img src="../assets/img/${c.img}" alt="${c.name}">` : `<span class="ph">Sem foto</span>`}${st}</div>
        <div class="fcard__body">
          <div class="fcard__top"><h3>${c.name}</h3><span class="plate">${c.plate}</span></div>
          <p class="fcard__sub">${c.sub}</p>
          <div class="fcard__stats">
            <div><small>Hodômetro</small><b>${c.km.toLocaleString("pt-BR")} km</b></div>
            <div><small>Locações</small><b>${done + (rolling ? 1 : 0)}</b></div>
            <div><small>Próxima</small><b>${next ? fmtDate(next.ini) : "—"}</b></div>
          </div>
          <div class="fcard__form">
            <label class="f"><span>Diária a partir de</span><div class="f__in"><em>R$</em><input type="number" value="${c.price}" data-price="${c.id}" step="5"></div></label>
            <label class="f"><span>Situação</span><select data-status="${c.id}"><option value="disponivel" ${c.status !== "manutencao" ? "selected" : ""}>Ativo</option><option value="manutencao" ${c.status === "manutencao" ? "selected" : ""}>Manutenção</option></select></label>
          </div>
        </div>
      </article>`;
    }).join("");
    $$("[data-price]").forEach((i) => i.addEventListener("change", () => { LK.saveFleetItem(i.dataset.price, { price: +i.value }); toast("Preço atualizado. Já aparece no site."); }));
    $$("[data-status]").forEach((s) => s.addEventListener("change", () => { LK.saveFleetItem(s.dataset.status, { status: s.value }); toast(s.value === "manutencao" ? "Veículo bloqueado para reservas." : "Veículo liberado para reservas."); renderFleet(); }));
  }

  /* =======================================================
     CLIENTES
     ======================================================= */
  function renderClients() {
    const map = {};
    LK.getReservations().forEach((r) => {
      const k = r.nome;
      map[k] = map[k] || { nome: r.nome, tel: r.telefone, n: 0, total: 0, cnh: r.cnh, cpf: r.cpfConsulta, last: r.ini };
      const m = map[k]; m.n++; if (r.status !== "cancelada") m.total += r.total;
      if (new Date(r.ini) > new Date(m.last)) { m.last = r.ini; m.cnh = r.cnh; m.cpf = r.cpfConsulta; }
    });
    const rows = Object.values(map).sort((a, b) => b.total - a.total);
    $("#cli-table tbody").innerHTML = rows.map((c) => `
      <tr>
        <td><div class="cell-user"><span class="avatar">${initials(c.nome)}</span>${c.nome}</div></td>
        <td>${c.tel}</td>
        <td class="num">${c.n}</td>
        <td class="num">${brl0(c.total)}</td>
        <td>${c.cnh === "verificada" ? `<span class="st st--good">Verificada</span>` : `<span class="st st--warn">Pendente</span>`}</td>
        <td>${c.cpf === "aprovado" ? `<span class="st st--good">Aprovada</span>` : `<span class="st st--warn">Pendente</span>`}</td>
        <td>${fmtDate(c.last, { day: "2-digit", month: "short", year: "numeric" })}</td>
        <td><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${waLink(`Olá, ${c.nome.split(" ")[0]}! Aqui é da LeoKar.`, phoneWa(c.tel))}"><svg class="i"><use href="#i-wa"/></svg>Conversar</a></td>
      </tr>`).join("");
    if (G) gsap.from("#cli-table tbody tr", { opacity: 0, y: 10, duration: .5, stagger: .03, ease: "power3.out" });
  }

  /* =======================================================
     CONFIGURAÇÕES
     ======================================================= */
  function renderSettings() {
    const cfg = LK.getConfig(); const f = $("#settings");
    Object.entries(cfg).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  }
  function wireSettings() {
    $("#settings").addEventListener("submit", (e) => {
      e.preventDefault(); const f = e.target; const cfg = LK.getConfig();
      Object.keys(cfg).forEach((k) => { if (f.elements[k]) cfg[k] = f.elements[k].type === "number" ? +f.elements[k].value : f.elements[k].value; });
      LK.saveConfig(cfg); toast("Regras salvas. O site já usa os novos valores.");
    });
    $("#reset-demo").addEventListener("click", () => {
      if (!confirm("Restaurar os dados de demonstração? Reservas, preços e regras voltam ao padrão.")) return;
      LK.resetDemo(); LK.getReservations(); renderSettings(); updateBadge(); toast("Dados de demonstração restaurados.");
    });
  }

  /* =======================================================
     NOVA RESERVA (modal)
     ======================================================= */
  function wireModal() {
    const modal = $("#modal"), form = $("#modal-form");
    const open = () => {
      const fleet = LK.getFleet();
      $("#modal-car").innerHTML = fleet.filter((c) => c.status !== "manutencao").map((c) => `<option value="${c.id}">${c.name} · ${c.plate}</option>`).join("");
      const t = addDays(today0(), 1); t.setHours(9);
      form.elements.ini.value = toLocalISO(t); form.elements.fim.value = toLocalISO(addDays(t, 3));
      $("#modal-diaria").value = fleet.find((c) => c.status !== "manutencao").price;
      modal.hidden = false; quote();
      if (G) gsap.fromTo(".modal__box", { y: 30, opacity: 0, scale: .98 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: "expo.out" });
      form.elements.nome.focus();
    };
    const close = () => { modal.hidden = true; };
    const quote = () => {
      const { ini, fim, carro } = form.elements;
      const d = diarias(ini.value, fim.value); const v = +$("#modal-diaria").value || 0; const total = d * v; const cfg = LK.getConfig();
      const free = LK.isAvailable(carro.value, ini.value, fim.value);
      $("#modal-quote").innerHTML = `${d} diária(s) × ${brl0(v)} = <b>${brl(total)}</b> · sinal de ${cfg.sinalPercentual}%: <b>${brl(total * cfg.sinalPercentual / 100)}</b>${free ? "" : ` · <span style="color:var(--bad)">⚠ veículo já reservado neste período</span>`}`;
    };
    form.elements.carro.addEventListener("change", () => { $("#modal-diaria").value = LK.getFleet().find((c) => c.id === form.elements.carro.value).price; quote(); });
    form.addEventListener("input", quote);
    $("#new-res").addEventListener("click", open);
    $$("[data-close]", modal).forEach((b) => b.addEventListener("click", close));
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const el = form.elements; const cfg = LK.getConfig();
      const dias = diarias(el.ini.value, el.fim.value); const total = dias * (+$("#modal-diaria").value || 0);
      const code = LK.newCode();
      LK.addReservation({ code, nome: el.nome.value.trim(), telefone: el.telefone.value, email: "", cpf: "—", carro: el.carro.value, ini: el.ini.value, fim: el.fim.value, dias, total, sinal: Math.round(total * cfg.sinalPercentual / 100), status: el.status.value, origem: "Manual", criadoEm: toLocalISO(new Date()), cnh: "pendente", cpfConsulta: "pendente", pagamento: el.status.value === "confirmada" ? "pago" : "aguardando" });
      close(); form.reset(); toast(`Reserva ${code} criada.`); refresh();
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    $("#scrim").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); $("#modal").hidden = true; } });
    $("#menu").addEventListener("click", () => $("#side").classList.toggle("is-open"));
    $("#bell").addEventListener("click", () => { location.hash = "#visao-geral"; setTimeout(() => $("#list-todo").scrollIntoView({ behavior: "smooth", block: "center" }), 100); });
    $("#res-search").addEventListener("input", (e) => { resQuery = e.target.value; renderReservations(); });
    $("#global-search").addEventListener("keydown", (e) => { if (e.key === "Enter") { resQuery = e.target.value; resFilter = "todas"; if (location.hash === "#reservas") renderReservations(); else location.hash = "#reservas"; } });
    wireSettings(); wireModal();
    addEventListener("hashchange", route);
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (current === "visao-geral") renderOverview(); if (current === "agenda") renderGantt(); }, 200); });
    addEventListener("storage", refresh); // reservas feitas no site em outra aba
    route();
    if (G) gsap.from(".side", { x: -40, opacity: 0, duration: .8, ease: "expo.out", clearProps: "transform,opacity" });
  });
})();
