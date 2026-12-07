/* =========================================================
   LeoKar · Camada de dados (protótipo)
   Tudo fica no localStorage do navegador para a demonstração:
   o que o cliente reserva no site aparece no painel, e as regras
   editadas no painel refletem no site. Em produção isto vira uma API.
   ========================================================= */
(function () {
  const KEY_RES = "leokar:reservas:v1";
  const KEY_CFG = "leokar:config:v1";
  const KEY_FLEET = "leokar:frota:v1";

  const WHATSAPP = "553137980301";

  const DEFAULT_CONFIG = {
    idadeMinima: 22,
    caucao: 1500,
    kmPorDiaria: 200,
    valorKmExcedente: 0.5,
    taxaLavagem: 50,
    sinalPercentual: 50,
    antecedenciaCancelamento: 48,
    horarioAbertura: "08:00",
    horarioFechamento: "18:00",
  };

  // Preços "a partir de": ajuste conforme a tabela real.
  const DEFAULT_FLEET = [
    { id: "onix-plus", name: "Ônix Plus", sub: "Sedã automático 2024", cat: "sedan", tag: "Sedã", img: "onix-plus.webp", price: 219, flag: "Automático", seats: 5, gear: "Automático", bag: "469 L", plate: "QXA-2F41", km: 18420, status: "disponivel" },
    { id: "spin", name: "Spin", sub: "Automática · 7 lugares", cat: "familia", tag: "7 lugares", img: "spin.webp", price: 249, flag: "Família", seats: 7, gear: "Automático", bag: "553 L", plate: "RTM-8C12", km: 9310, status: "disponivel" },
    { id: "polo", name: "Polo", sub: "Hatch completo", cat: "hatch", tag: "Hatch", img: "polo.webp", price: 179, seats: 5, gear: "Manual", bag: "300 L", plate: "SBC-4D77", km: 22760, status: "disponivel" },
    { id: "gol", name: "Gol 1.0", sub: "Hatch completo · econômico", cat: "hatch", tag: "Hatch", img: "gol.webp", price: 149, flag: "Econômico", seats: 5, gear: "Manual", bag: "285 L", plate: "PZK-1A09", km: 41250, status: "disponivel" },
    { id: "voyage", name: "Voyage 1.0", sub: "Sedã completo · econômico", cat: "sedan", tag: "Sedã", img: "voyage.webp", price: 159, seats: 5, gear: "Manual", bag: "480 L", plate: "QOP-6B33", km: 37880, status: "disponivel" },
    { id: "saveiro", name: "Saveiro Robust", sub: "1.6 · cabine simples", cat: "picape", tag: "Picape", img: "saveiro-robust.webp", price: 189, flag: "Trabalho", seats: 2, gear: "Manual", bag: "Caçamba 580 kg", plate: "RJU-3E58", km: 26140, status: "disponivel" },
    { id: "strada", name: "Strada", sub: "Picape · versátil", cat: "picape", tag: "Picape", img: null, price: 199, seats: 2, gear: "Manual", bag: "Caçamba 650 kg", plate: "SDF-9H20", km: 12030, status: "manutencao" },
  ];

  const STATUS = {
    pendente: { label: "Aguardando sinal", tone: "warn" },
    confirmada: { label: "Confirmada", tone: "info" },
    andamento: { label: "Em andamento", tone: "good" },
    finalizada: { label: "Finalizada", tone: "neutral" },
    cancelada: { label: "Cancelada", tone: "bad" },
  };

  /* ---------- utilidades ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const toLocalISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const atHour = (d, h, m = 0) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x; };
  const brl = (v, dec = 2) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: dec, maximumFractionDigits: dec });
  const brl0 = (v) => brl(v, 0);
  const fmtDate = (iso, opts = { day: "2-digit", month: "short" }) => new Date(iso).toLocaleDateString("pt-BR", opts).replace(".", "");
  const fmtDateTime = (iso) => `${fmtDate(iso, { day: "2-digit", month: "2-digit" })} · ${new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  const diarias = (ini, fim) => Math.max(1, Math.ceil((new Date(fim) - new Date(ini)) / 36e5 / 24));
  const overlaps = (a1, a2, b1, b2) => new Date(a1) < new Date(b2) && new Date(b1) < new Date(a2);
  const waLink = (msg, phone = WHATSAPP) => `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;

  /* ---------- config ---------- */
  function getConfig() {
    try { return { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem(KEY_CFG) || "{}") }; } catch { return { ...DEFAULT_CONFIG }; }
  }
  function saveConfig(cfg) { localStorage.setItem(KEY_CFG, JSON.stringify(cfg)); }

  /* ---------- frota ---------- */
  function getFleet() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY_FLEET) || "null");
      if (!saved) return DEFAULT_FLEET.map((c) => ({ ...c }));
      return DEFAULT_FLEET.map((c) => ({ ...c, ...(saved[c.id] || {}) }));
    } catch { return DEFAULT_FLEET.map((c) => ({ ...c })); }
  }
  function saveFleetItem(id, patch) {
    const saved = JSON.parse(localStorage.getItem(KEY_FLEET) || "{}");
    saved[id] = { ...(saved[id] || {}), ...patch };
    localStorage.setItem(KEY_FLEET, JSON.stringify(saved));
  }

  /* ---------- reservas de demonstração ---------- */
  function seed() {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const rows = [
      // [cliente, telefone, carro, iniOffset, iniHora, dias, status, origem]
      ["Mariana Duarte", "31 98812-4410", "onix-plus", -3, 9, 5, "andamento", "Site"],
      ["Carlos Henrique Silva", "31 99734-1022", "saveiro", -6, 8, 10, "andamento", "WhatsApp"],
      ["Patrícia Lemos", "31 98455-7781", "spin", 9, 10, 4, "confirmada", "Site"],
      ["João Vítor Ramos", "31 99120-3367", "gol", 0, 14, 2, "confirmada", "Site"],
      ["Renata Campos", "32 99987-6612", "polo", 12, 9, 3, "pendente", "Site"],
      ["Construtora Vale Verde", "31 3817-2290", "saveiro", 5, 8, 30, "confirmada", "WhatsApp"],
      ["André Moreira", "31 98701-5543", "voyage", -10, 9, 4, "finalizada", "Site"],
      ["Luana Ferreira", "31 99640-0198", "gol", -15, 10, 3, "finalizada", "WhatsApp"],
      ["Felipe Antunes", "31 98233-4710", "onix-plus", 6, 9, 3, "pendente", "Site"],
      ["Sílvia Rocha", "31 99877-2201", "spin", -20, 8, 6, "finalizada", "Site"],
      ["Bruno Teixeira", "31 98551-6630", "polo", -8, 13, 2, "cancelada", "Site"],
      ["Gabriel Nunes", "31 99412-8856", "voyage", 14, 9, 7, "confirmada", "Site"],
      ["Helena Prado", "31 98307-1145", "gol", 8, 10, 4, "pendente", "Site"],
      ["Thiago Mendes", "31 99128-9077", "voyage", -2, 17, 2, "andamento", "WhatsApp"],
    ];
    const fleet = DEFAULT_FLEET;
    const cfg = DEFAULT_CONFIG;
    return rows.map((r, i) => {
      const ini = atHour(addDays(t, r[3]), r[4]);
      const fim = atHour(addDays(ini, r[5]), r[4]);
      const car = fleet.find((c) => c.id === r[2]);
      const total = car.price * r[5] * (r[5] >= 15 ? 0.85 : 1);
      const created = addDays(ini, -(3 + (i % 6)));
      return {
        code: `LK-${(4821 + i * 37).toString()}`,
        nome: r[0], telefone: r[1], email: r[0].toLowerCase().split(" ")[0].normalize("NFD").replace(/[̀-ͯ]/g, "") + "@email.com",
        cpf: `***.${100 + i * 7}.${200 + i * 3}-**`,
        carro: r[2], ini: toLocalISO(ini), fim: toLocalISO(fim), dias: r[5],
        total: Math.round(total), sinal: Math.round(total * cfg.sinalPercentual / 100),
        status: r[6], origem: r[7], criadoEm: toLocalISO(created),
        cnh: i % 5 === 4 ? "pendente" : "verificada", cpfConsulta: i % 7 === 6 ? "pendente" : "aprovado",
        pagamento: r[6] === "pendente" ? "aguardando" : r[6] === "cancelada" ? "retido" : "pago",
        demo: true,
      };
    });
  }

  function getReservations() {
    let list;
    try { list = JSON.parse(localStorage.getItem(KEY_RES) || "null"); } catch { list = null; }
    if (!list) { list = seed(); localStorage.setItem(KEY_RES, JSON.stringify(list)); }
    return list;
  }
  function saveReservations(list) { localStorage.setItem(KEY_RES, JSON.stringify(list)); }
  function addReservation(r) { const l = getReservations(); l.unshift(r); saveReservations(l); }
  function updateReservation(code, patch) {
    const l = getReservations().map((r) => (r.code === code ? { ...r, ...patch } : r));
    saveReservations(l); return l.find((r) => r.code === code);
  }
  function resetDemo() { localStorage.removeItem(KEY_RES); localStorage.removeItem(KEY_CFG); localStorage.removeItem(KEY_FLEET); }

  function isAvailable(carId, ini, fim, ignoreCode) {
    const car = getFleet().find((c) => c.id === carId);
    if (!car || car.status === "manutencao") return false;
    return !getReservations().some((r) => r.carro === carId && r.code !== ignoreCode && !["cancelada", "finalizada"].includes(r.status) && overlaps(ini, fim, r.ini, r.fim));
  }

  function quote(carId, ini, fim) {
    const cfg = getConfig();
    const car = getFleet().find((c) => c.id === carId);
    const dias = diarias(ini, fim);
    const bruto = car ? car.price * dias : 0;
    // Sem desconto automático: períodos longos recebem proposta especial pelo atendimento.
    const desconto = 0;
    const total = bruto - desconto;
    const sinal = Math.round(total * cfg.sinalPercentual / 100);
    return { car, dias, bruto, desconto, total, sinal, restante: total - sinal, km: dias * cfg.kmPorDiaria, caucao: cfg.caucao, cfg };
  }

  function newCode() { return "LK-" + Math.floor(5000 + Math.random() * 4999); }

  window.LK = {
    WHATSAPP, STATUS, DEFAULT_CONFIG,
    getConfig, saveConfig, getFleet, saveFleetItem,
    getReservations, saveReservations, addReservation, updateReservation, resetDemo,
    isAvailable, quote, newCode,
    util: { pad, toLocalISO, addDays, atHour, brl, brl0, fmtDate, fmtDateTime, diarias, overlaps, waLink },
  };
})();
