/* Spazio landing — interacciones */
(() => {
  // ---------- Configuración (editar aquí) ----------
  const CONFIG = {
    whatsapp: "50300000000", // TODO: número real de WhatsApp (formato internacional, sin +)
    leadsEndpoint: null,     // TODO: "https://api.spazio.sv/api/leads" cuando exista el backend
    zonasCubiertas: [
      "San Salvador", "Santa Tecla", "Antiguo Cuscatlán", "Ciudad Merliot", "Lourdes Colón", // Gran San Salvador
      "Santa Ana", "Sonsonate", "Ahuachapán", "Armenia", "Izalco",                          // Occidente
    ],
  };

  // ===== Precios (USD, IVA incluido) =====
  // Cada mes se cobra el MENOR entre:
  //   (a) por artículo: suma del precio unitario de cada cosa guardada
  //   (b) plan por m³:  desde $25 (1 m³) con tarifa por tramos
  // con una cuota mínima de $3.
  const PRICING = {
    minimum: 3,
    volumePlanMinimum: 25,   // el plan por m³ arranca en 1 m³ = $25
    maxSelfServe: 10,        // más de 10 m³: cotización a la medida
    tiers: [                 // tramos marginales del plan por m³
      { upTo: 1,  rate: 25 },
      { upTo: 6,  rate: 20 },
      { upTo: 10, rate: 18 },
    ],
    // Tarifa por viaje (devolución al día siguiente, o recolección si guarda
    // menos de 3 meses). Con 3 meses o más, la recolección es gratis.
    trips: [
      { upTo: 0.35,     fee: 3 },   // hasta ~5 cajas o artículos pequeños
      { upTo: Infinity, fee: 5 },   // artículos grandes
    ],
    sameDayFee: 20,                 // entrega el mismo día
    nextDayCutoff: "5:00 p.m.",
    terms: [
      { id: "short", label: "Menos de 3 meses",            months: 1,  discount: 0,    commit: false },
      { id: "3m",    label: "3 meses o más (pago mensual)", months: 1,  discount: 0,    commit: true },
      { id: "6m",    label: "6 meses prepagados (−10%)",    months: 6,  discount: 0.10, commit: true },
      { id: "12m",   label: "12 meses prepagados (−15%)",   months: 12, discount: 0.15, commit: true },
    ],
  };

  function volumePrice(m3) {
    let total = 0, prev = 0;
    for (const t of PRICING.tiers) {
      if (m3 > prev) total += (Math.min(m3, t.upTo) - prev) * t.rate;
      prev = t.upTo;
    }
    return Math.max(PRICING.volumePlanMinimum, Math.round(total));
  }
  const tripFee = (m3) => PRICING.trips.find((t) => m3 <= t.upTo).fee;

  // Catálogo (precio unitario mensual y volumen). group: main = siempre visible.
  const ITEMS = [
    { id: "caja",          group: "main", icon: "📦", name: "Cajas",                 hint: "Estándar 40×40×40 cm", m3: 0.065, price: 2.4, qty: 5 },
    { id: "caja_grande",   group: "main", icon: "📦", name: "Cajas grandes",         hint: "60×40×50 cm",          m3: 0.12,  price: 4.4 },
    { id: "mueble_chico",  group: "main", icon: "🪑", name: "Muebles pequeños",      hint: "Silla, mesa de noche", m3: 0.35,  price: 8 },
    { id: "mueble_grande", group: "main", icon: "🛋️", name: "Muebles grandes",       hint: "Sofá, cama, ropero",   m3: 1.4,   price: 35 },
    { id: "electro",       group: "main", icon: "🧺", name: "Electrodomésticos",     hint: "Refri, lavadora",      m3: 0.8,   price: 18 },
    { id: "colchon",       group: "main", icon: "🛏️", name: "Colchones",             hint: "Cualquier tamaño",     m3: 0.6,   price: 14 },
    { id: "arbol",         group: "pop",  icon: "🎄", name: "Árbol de Navidad",      hint: "Hasta 7 pies",         m3: 0.10,  price: 3, featured: true },
    { id: "maleta",        group: "pop",  icon: "🧳", name: "Maleta grande",         hint: "",                     m3: 0.12,  price: 5, featured: true },
    { id: "bici",          group: "pop",  icon: "🚲", name: "Bicicleta",             hint: "",                     m3: 0.5,   price: 10, featured: true },
    { id: "surf",          group: "pop",  icon: "🏄", name: "Tabla de surf",         hint: "",                     m3: 0.12,  price: 4, featured: true },
    { id: "carriola",      group: "pop",  icon: "👶", name: "Carriola de bebé",      hint: "",                     m3: 0.25,  price: 5, featured: true },
    { id: "llantas",       group: "pop",  icon: "🛞", name: "Juego de 4 llantas",    hint: "",                     m3: 0.5,   price: 10, featured: true },
    { id: "arbol_xl",      group: "pop",  icon: "🎄", name: "Árbol de Navidad grande", hint: "+7 pies",            m3: 0.16,  price: 4 },
    { id: "maleta_mano",   group: "pop",  icon: "🧳", name: "Maleta de mano",        hint: "",                     m3: 0.05,  price: 3 },
    { id: "golf",          group: "pop",  icon: "⛳", name: "Bolsa de golf",         hint: "",                     m3: 0.15,  price: 4 },
    { id: "camping",       group: "pop",  icon: "⛺", name: "Equipo de camping",     hint: "",                     m3: 0.08,  price: 3 },
    { id: "hielera",       group: "pop",  icon: "🧊", name: "Hielera grande",        hint: "",                     m3: 0.15,  price: 3 },
    { id: "silla_carro",   group: "pop",  icon: "👶", name: "Silla de carro bebé",   hint: "",                     m3: 0.10,  price: 3 },
    { id: "cuna",          group: "pop",  icon: "🛏️", name: "Cuna desarmada",        hint: "",                     m3: 0.4,   price: 8 },
    { id: "sillas",        group: "pop",  icon: "🪑", name: "Sillas plegables (set)", hint: "",                    m3: 0.2,   price: 4 },
    { id: "ventilador",    group: "pop",  icon: "🌀", name: "Ventilador de pie",     hint: "",                     m3: 0.10,  price: 3 },
    { id: "edredones",     group: "pop",  icon: "🛌", name: "Edredones al vacío",    hint: "",                     m3: 0.05,  price: 2 },
    { id: "compresor",     group: "pop",  icon: "🛠️", name: "Compresor pequeño",     hint: "Negocio",              m3: 0.15,  price: 4, featured: true },
    { id: "caja_archivo",  group: "pop",  icon: "🗂️", name: "Caja de archivo",       hint: "Negocio",              m3: 0.04,  price: 1.5 },
    { id: "herramientas",  group: "pop",  icon: "🧰", name: "Herramientas / equipo", hint: "Negocio",              m3: 0.08,  price: 3 },
    { id: "exhibidor",     group: "pop",  icon: "🪧", name: "Exhibidor / material POP", hint: "Negocio",           m3: 0.3,   price: 7 },
  ].map((i) => ({ qty: 0, ...i }));

  // Ejemplos (calculados con la misma fórmula)
  const EXAMPLES = [
    { name: "Árbol de Navidad", eq: "Hasta 7 pies",        items: { arbol: 1 } },
    { name: "5 cajas",          eq: "Lo justo",            items: { caja: 5 } },
    { name: "Clóset de temporada", eq: "15 cajas · 1 m³",  items: { caja: 15 } },
    { name: "Cuarto de estudio", eq: "≈ 2.5 m³",           m3: 2.5 },
    { name: "Apartamento 1 hab.", eq: "≈ 6 m³",            m3: 6 },
    { name: "Bici + tabla + 2 maletas", eq: "Deportes y viaje", items: { bici: 1, surf: 1, maleta: 2 } },
  ];
  function examplePrice(ex) {
    if (ex.m3) return Math.max(PRICING.minimum, volumePrice(ex.m3));
    let it = 0, v = 0;
    for (const [id, q] of Object.entries(ex.items)) {
      const i = ITEMS.find((x) => x.id === id); it += i.price * q; v += i.m3 * q;
    }
    return Math.max(PRICING.minimum, Math.min(it, volumePrice(v)));
  }

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const fmt2 = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

  // ---------- Nav móvil ----------
  const toggle = $(".nav__toggle");
  const links = $(".nav__links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // ---------- Segmento Personal / Empresa (sincronizado) ----------
  let segment = "personal";
  function setSegment(value) {
    segment = value;
    $$(".segment__btn").forEach((b) => {
      const on = b.dataset.segment === value;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    $$(".only-empresa").forEach((el) => (el.hidden = value !== "empresa"));
  }
  $$(".segment__btn").forEach((b) => b.addEventListener("click", () => setSegment(b.dataset.segment)));
  $$("[data-set-segment]").forEach((a) => a.addEventListener("click", () => setSegment(a.dataset.setSegment)));

  // ---------- Verificador de zona (hero) ----------
  $("#zoneForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const zona = $("#zoneSelect").value;
    const msg = $("#zoneMsg");
    if (!zona) return;
    const ok = CONFIG.zonasCubiertas.includes(zona);
    msg.className = "zip__msg " + (ok ? "ok" : "warn");
    msg.textContent = ok
      ? `¡Sí llegamos a ${zona}! Calcula tu espacio abajo.`
      : "Aún no llegamos a tu zona, pero déjanos tus datos y te avisamos.";
    const leadZona = $('#leadForm select[name="zona"]');
    leadZona.value = ok ? zona : "Otra zona";
    document.getElementById(segment === "empresa" ? "empresas" : ok ? "cotizador" : "contacto")
      .scrollIntoView({ behavior: "smooth" });
  });

  // ---------- Cotizador ----------
  const itemsEl = $("#quoteItems");
  const itemHTML = (it) => `
    <div class="qitem${it.group === "pop" && !it.featured ? " qitem--more" : ""}">
      <div class="qitem__icon" aria-hidden="true">${it.icon}</div>
      <div class="qitem__txt"><strong>${it.name}</strong><small>${fmt2(it.price)}/mes${it.hint ? " · " + it.hint : ""}</small></div>
      <div class="stepper" role="group" aria-label="${it.name}">
        <button type="button" data-id="${it.id}" data-d="-1" aria-label="Quitar ${it.name}">−</button>
        <output id="q-${it.id}">${it.qty}</output>
        <button type="button" data-id="${it.id}" data-d="1" aria-label="Agregar ${it.name}">+</button>
      </div>
    </div>`;
  itemsEl.innerHTML = `
    <p class="quote__group">Cajas y muebles</p>
    ${ITEMS.filter((i) => i.group === "main").map(itemHTML).join("")}
    <p class="quote__group">Artículos que roban espacio</p>
    ${ITEMS.filter((i) => i.group === "pop").map(itemHTML).join("")}
    <button type="button" class="quote__more" id="qMore">Ver más artículos</button>`;
  $("#qMore").addEventListener("click", (e) => {
    const open = itemsEl.classList.toggle("show-more");
    e.target.textContent = open ? "Ver menos" : "Ver más artículos";
  });

  const fmtM3 = (n) => (Number.isInteger(n) ? n : n.toFixed(1)) + " m³";
  let prev = 0;
  $("#tiers").innerHTML = PRICING.tiers.map((t, i) => {
    const row = i === 0
      ? `<tr><td>Hasta ${fmtM3(t.upTo)}</td><td><strong>${fmt(PRICING.volumePlanMinimum)}</strong> plan base</td></tr>`
      : `<tr><td>${fmtM3(prev)} – ${fmtM3(t.upTo)}</td><td><strong>${fmt2(t.rate)}</strong>/m³</td></tr>`;
    prev = t.upTo; return row;
  }).join("") + `<tr><td>Más de ${fmtM3(PRICING.maxSelfServe)}</td><td><strong>Empresarial</strong></td></tr>`
    + `<tr class="tiers__min"><td>Cuota mínima</td><td><strong>${fmt(PRICING.minimum)}</strong>/mes</td></tr>`;

  $("#plans").innerHTML = EXAMPLES.map((p) => `
    <div class="plan">
      <p class="plan__name">${p.name}</p>
      <p class="plan__size">${p.eq}</p>
      <p class="plan__price">${fmt2(examplePrice(p))}<small>/mes</small></p>
    </div>`).join("");

  $("#qTerm").innerHTML = PRICING.terms.map((t) => `<option value="${t.id}" ${t.id === "3m" ? "selected" : ""}>${t.label}</option>`).join("");

  itemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    const it = ITEMS.find((i) => i.id === btn.dataset.id);
    it.qty = Math.max(0, Math.min(99, it.qty + Number(btn.dataset.d)));
    $("#q-" + it.id).textContent = it.qty;
    renderQuote();
  });
  $("#qTerm").addEventListener("change", renderQuote);

  function computeQuote() {
    const vol = ITEMS.reduce((s, i) => s + i.qty * i.m3, 0);
    const itemsTotal = Math.round(ITEMS.reduce((s, i) => s + i.qty * i.price, 0) * 100) / 100;
    const term = PRICING.terms.find((t) => t.id === $("#qTerm").value);
    if (vol === 0) return { empty: true };
    if (vol > PRICING.maxSelfServe) return { vol, enterprise: true };
    const volPrice = volumePrice(vol);
    const byItem = itemsTotal <= volPrice;
    const base = Math.max(PRICING.minimum, Math.min(itemsTotal, volPrice));
    const monthly = Math.round(base * (1 - term.discount) * 100) / 100;
    const pickup = term.commit ? 0 : tripFee(vol);
    return { vol, term, itemsTotal, volPrice, byItem, base, monthly, pickup, upfront: monthly * term.months + pickup };
  }

  function renderQuote() {
    const q = computeQuote();
    const bd = $("#qBreakdown");
    if (q.empty) {
      $("#qPlan").textContent = "—"; $("#qVol").textContent = "0 m³ estimados"; $("#qPrice").textContent = "$0";
      bd.innerHTML = "<li>Agrega artículos para cotizar</li>"; $("#leadQuote").value = "";
      return;
    }
    $("#qVol").textContent = `${q.vol.toFixed(2)} m³ estimados`;
    if (q.enterprise) {
      $("#qPlan").textContent = "Empresarial"; $("#qPrice").textContent = "A medida";
      bd.innerHTML = "<li>Volumen grande: te enviamos una propuesta</li>";
      $("#leadQuote").value = `Empresarial · ${q.vol.toFixed(1)} m³`;
      return;
    }
    $("#qPlan").textContent = q.byItem ? "Precio por artículo" : "Plan por m³";
    $("#qPrice").textContent = fmt2(q.monthly);
    const mark = (on) => (on ? ' class="best"' : "");
    bd.innerHTML = `
      <li${mark(q.byItem)}><span>Por artículo</span><span>${fmt2(q.itemsTotal)}</span></li>
      <li${mark(!q.byItem)}><span>Plan por m³ (${q.vol.toFixed(2)} m³)</span><span>${fmt(q.volPrice)}</span></li>
      ${q.base > Math.min(q.itemsTotal, q.volPrice) ? `<li><span>Cuota mínima</span><span>${fmt(PRICING.minimum)}</span></li>` : ""}
      ${q.term.discount ? `<li><span>Prepago −${q.term.discount * 100}%</span><span class="free">−${fmt2(q.base - q.monthly)}/mes</span></li>` : ""}
      <li><span>Recolección</span><span class="${q.pickup ? "" : "free"}">${q.pickup ? fmt(q.pickup) : "GRATIS"}</span></li>
      <li><strong>${q.term.months > 1 ? `Pago inicial (${q.term.months} meses)` : "Primer mes"}</strong><strong>${fmt2(q.upfront)}</strong></li>
      <li class="note"><span>Devoluciones: día siguiente ${fmt(PRICING.trips[0].fee)}–${fmt(PRICING.trips[PRICING.trips.length - 1].fee)} · mismo día ${fmt(PRICING.sameDayFee)}</span></li>`;
    const resumen = ITEMS.filter((i) => i.qty).map((i) => `${i.qty} ${i.name.toLowerCase()}`).join(", ");
    $("#leadQuote").value = `${resumen} · ${q.vol.toFixed(2)} m³ · ${fmt2(q.monthly)}/mes · ${q.term.label}`;
  }
  renderQuote();

  // ---------- Formulario de leads ----------
  const form = $("#leadForm");
  const msg = $("#leadMsg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.tipo = segment;

    let valid = true;
    ["nombre", "telefono", "zona"].forEach((k) => {
      const el = form.elements[k];
      const bad = !String(data[k] || "").trim();
      el.classList.toggle("invalid", bad);
      if (bad) valid = false;
    });
    if (!valid) {
      msg.className = "form__msg err";
      msg.textContent = "Completa nombre, WhatsApp y zona.";
      return;
    }

    await submitLead(data);

    const lines = [
      `Hola Spazio, quiero cotizar almacenamiento (${data.tipo}).`,
      `Nombre: ${data.nombre}`,
      data.empresa ? `Empresa: ${data.empresa}` : null,
      `Tel: ${data.telefono}`,
      `Zona: ${data.zona}`,
      data.cotizacion ? `Cotización web: ${data.cotizacion}` : null,
      data.mensaje ? `Detalle: ${data.mensaje}` : null,
    ].filter(Boolean);
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");

    msg.className = "form__msg ok";
    msg.textContent = "¡Listo! Te abrimos WhatsApp para confirmar.";
    form.reset();
    setSegment(segment);
  });

  // Envía el lead al backend cuando exista (fase 1). Si falla, igual sigue a WhatsApp.
  async function submitLead(data) {
    if (!CONFIG.leadsEndpoint) return;
    try {
      await fetch(CONFIG.leadsEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "landing", createdAt: new Date().toISOString() }),
      });
    } catch (_) { /* sin bloquear al usuario */ }
  }

  $("#year").textContent = new Date().getFullYear();
})();
