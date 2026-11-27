(() => {
  const CRED_LABELS = {
    concrecion: "Concreción",
    financiacion: "Financiación",
    historial: "Historial",
    respaldo_tecnico: "Respaldo técnico",
  };
  const FAC_LABELS = {
    marco_legal: "Marco legal",
    apoyo_parlamentario: "Apoyo parlamentario",
    coste_fiscal: "Coste fiscal",
    complejidad_ejecucion: "Complejidad",
  };
  const INSTRUMENT_LABELS = {
    "decreto-ley": "Real decreto-ley",
    "real-decreto": "Real decreto",
    presupuestos: "Presupuestos",
    "ley-ordinaria": "Ley ordinaria",
    "ley-organica": "Ley orgánica",
    "reforma-constitucional": "Reforma constitucional",
    "acuerdo-ccaa": "Acuerdo con CCAA",
    "normativa-ue": "Normativa UE / tratados",
    "gestion-administrativa": "Gestión administrativa",
  };
  const COST_SOURCE_LABELS = {
    partido: "Cifra del partido",
    "estimacion-independiente": "Estimación independiente",
    "estimacion-propia": "Estimación propia",
    "sin-datos": "Sin datos",
  };

  const state = {
    meta: null,
    parties: [],
    view: "partidos",
    selectedParty: "todos",
    search: "",
    area: "todas",
    sort: "global-desc",
    tableSort: { key: "global", dir: -1 },
  };

  const $app = document.getElementById("app");
  const $meta = document.getElementById("meta-line");

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sumDim(obj, keys) {
    return keys.reduce((acc, k) => acc + (Number(obj[k]) || 0), 0) * 5;
  }

  function measureScores(m) {
    const cred = sumDim(m.calorimetro.credibilidad, Object.keys(CRED_LABELS));
    const fac = sumDim(m.calorimetro.facilidad, Object.keys(FAC_LABELS));
    return { cred, fac, global: Math.round((cred + fac) / 2) };
  }

  function partyStats(p) {
    const scores = p.medidas.map(measureScores);
    const avg = (fn) => Math.round(scores.reduce((a, s) => a + fn(s), 0) / scores.length);
    const cred = avg((s) => s.cred);
    const fac = avg((s) => s.fac);
    const global = Math.round((cred + fac) / 2);
    const avgMonths = Math.round(
      p.medidas.reduce((a, m) => a + ((m.plazo.meses_min || 0) + (m.plazo.meses_max || 0)) / 2, 0) / p.medidas.length
    );
    return { cred, fac, global, avgMonths };
  }

  function tempMeta(score) {
    if (score >= 85) return { word: "Al rojo", color: "#c9302c" };
    if (score >= 65) return { word: "Caliente", color: "#ec7a2c" };
    if (score >= 45) return { word: "Templada", color: "#e3b23c" };
    if (score >= 25) return { word: "Templada-fría", color: "#5aa0c8" };
    return { word: "Fría", color: "#2f6fb3" };
  }

  function pips(val) {
    const n = Math.max(0, Math.min(5, Number(val) || 0));
    return `<span class="pips" aria-label="${n} de 5">${"●".repeat(n)}<i>${"●".repeat(5 - n)}</i></span> ${n}/5`;
  }

  function renderThermo(label, score) {
    const t = tempMeta(score);
    return `
      <div class="thermo" title="${label}: ${score}/100 (${t.word})">
        <div class="thermo-body">
          <div class="thermo-tube"><div class="thermo-fill" data-height="${score}"></div></div>
          <div class="thermo-bulb" style="--bulb:${t.color}"></div>
          <div class="thermo-ticks" aria-hidden="true"><span>100</span><span>50</span><span>0</span></div>
        </div>
        <div class="thermo-value">${score}</div>
        <div class="thermo-label">${label}</div>
        <div class="thermo-word">${t.word}</div>
      </div>`;
  }

  function renderMiniThermo(label, score) {
    return `
      <div class="mini-thermo">
        <span>${label}</span>
        <div class="mini-track"><div class="mini-fill" data-width="${score}"></div></div>
        <b>${score}</b>
      </div>`;
  }

  function animateThermos() {
    requestAnimationFrame(() => {
      document.querySelectorAll(".thermo-fill[data-height]").forEach((el) => {
        el.style.height = `${el.dataset.height}%`;
      });
      document.querySelectorAll(".mini-fill[data-width]").forEach((el) => {
        const trackW = el.parentElement ? el.parentElement.offsetWidth : 240;
        el.style.setProperty("--full", `${Math.max(120, trackW)}px`);
        el.style.width = `${el.dataset.width}%`;
      });
    });
  }

  function renderMeasureCard(m, party, showParty) {
    const s = measureScores(m);
    const credRows = Object.entries(CRED_LABELS)
      .map(([k, lbl]) => `<tr><td>${lbl}</td><td>${pips(m.calorimetro.credibilidad[k])}</td></tr>`)
      .join("");
    const facRows = Object.entries(FAC_LABELS)
      .map(([k, lbl]) => `<tr><td>${lbl}</td><td>${pips(m.calorimetro.facilidad[k])}</td></tr>`)
      .join("");
    const chips = m.afecta_a.map((x) => `<span>${esc(x)}</span>`).join("");
    const sources = m.fuentes
      .map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`)
      .join("");

    return `
      <article class="measure">
        <div class="m-top">
          <span class="tag">${esc(m.area)}</span>
          ${
            showParty
              ? `<span class="m-party"><span class="dot" style="--c:${esc(party.color)}"></span>${esc(party.siglas)}</span>`
              : `<span class="tag">${esc(INSTRUMENT_LABELS[m.instrumento] || m.instrumento)}</span>`
          }
        </div>
        <h3>${esc(m.titulo)}</h3>
        <p>${esc(m.descripcion)}</p>
        <div class="facts">
          <div class="fact"><span>Plazo estimado</span><b>${esc(m.plazo.texto)}</b></div>
          <div class="fact"><span>Coste estimado</span><b>${esc(m.coste.texto)}</b></div>
        </div>
        <div class="minis">
          ${renderMiniThermo("Credibilidad", s.cred)}
          ${renderMiniThermo("Facilidad", s.fac)}
        </div>
        <details class="more">
          <summary>Cómo se haría, impacto y calorímetro (${s.global}/100)</summary>
          <div class="detail-grid">
            <div><h4>Cómo conseguirlo (${esc(INSTRUMENT_LABELS[m.instrumento] || m.instrumento)})</h4><p>${esc(m.como)}</p></div>
            <div><h4>A quién afecta</h4><div class="chips">${chips}</div></div>
            <div>
              <h4>Beneficiados y perjudicados</h4>
              <p><strong>Beneficiados:</strong> ${esc(m.impacto.beneficiados)}</p>
              ${m.impacto.perjudicados ? `<p><strong>Costes / perjudicados:</strong> ${esc(m.impacto.perjudicados)}</p>` : ""}
            </div>
            <div>
              <h4>Nota sobre el coste (${esc(COST_SOURCE_LABELS[m.coste.fuente] || m.coste.fuente)})</h4>
              <p>${esc(m.coste.nota || "Sin nota adicional.")}</p>
            </div>
            <div>
              <h4>Calorímetro · Credibilidad (${s.cred}/100)</h4>
              <table class="score-table">${credRows}</table>
              <p class="just">${esc(m.calorimetro.credibilidad.justificacion)}</p>
            </div>
            <div>
              <h4>Calorímetro · Facilidad (${s.fac}/100)</h4>
              <table class="score-table">${facRows}</table>
              <p class="just">${esc(m.calorimetro.facilidad.justificacion)}</p>
            </div>
            <div><h4>Fuentes</h4><ul>${sources}</ul></div>
          </div>
        </details>
      </article>`;
  }

  function renderPartidosView() {
    const nacionales = state.parties.filter((p) => p.ambito === "nacional");
    const autonomicos = state.parties.filter((p) => p.ambito === "autonomico");

    const chip = (p) => {
      const st = partyStats(p);
      return `<button type="button" class="party-chip" data-party="${esc(p.id)}" aria-current="${state.selectedParty === p.id}">
        <span class="dot" style="--c:${esc(p.color)}"></span>
        ${esc(p.siglas)}
        <span class="mini">${st.global}</span>
      </button>`;
    };

    const currentParty = state.parties.find((p) => p.id === state.selectedParty) || null;
    const allPairs = (currentParty ? [currentParty] : state.parties).flatMap((p) =>
      p.medidas.map((m) => ({ m, p, s: measureScores(m) }))
    );

    const areas = [...new Set(allPairs.map((x) => x.m.area))].sort((a, b) => a.localeCompare(b, "es"));
    const q = state.search.trim().toLowerCase();
    let filtered = allPairs.filter(({ m, p }) => {
      if (state.area !== "todas" && m.area !== state.area) return false;
      if (!q) return true;
      const hay = [m.titulo, m.descripcion, m.como, m.area, p.siglas, p.nombre, ...m.afecta_a].join(" ").toLowerCase();
      return hay.includes(q);
    });

    const sorters = {
      "global-desc": (a, b) => b.s.global - a.s.global,
      "global-asc": (a, b) => a.s.global - b.s.global,
      "cred-desc": (a, b) => b.s.cred - a.s.cred,
      "fac-desc": (a, b) => b.s.fac - a.s.fac,
      "coste-desc": (a, b) => (b.m.coste.millones_anuales_max ?? -1e9) - (a.m.coste.millones_anuales_max ?? -1e9),
      "plazo-asc": (a, b) => (a.m.plazo.meses_min ?? 999) - (b.m.plazo.meses_min ?? 999),
    };
    filtered.sort(sorters[state.sort] || sorters["global-desc"]);

    let partyPanelHtml = "";
    if (currentParty) {
      const st = partyStats(currentParty);
      partyPanelHtml = `
        <section class="party-panel" style="--c:${esc(currentParty.color)}">
          <div>
            <h2>${esc(currentParty.nombre)}</h2>
            <p class="party-sub">${esc(currentParty.candidato)} · ${esc(currentParty.ideologia)} · Ámbito ${currentParty.ambito === "nacional" ? "estatal" : "autonómico"}</p>
            <p class="party-summary">${esc(currentParty.resumen)}</p>
            <div class="stats">
              <div class="stat"><b>${currentParty.medidas.length}</b><span>Medidas analizadas</span></div>
              <div class="stat"><b>${st.global}/100</b><span>Índice global</span></div>
              <div class="stat"><b>~${st.avgMonths} meses</b><span>Plazo medio</span></div>
            </div>
            <p class="party-links">Programa: <a href="${esc(currentParty.programa.url)}" target="_blank" rel="noopener">${esc(currentParty.programa.titulo)}</a> (${esc(currentParty.programa.fecha)})</p>
          </div>
          <div class="thermos">
            ${renderThermo("Credibilidad", st.cred)}
            ${renderThermo("Facilidad", st.fac)}
          </div>
        </section>`;
    }

    $app.innerHTML = `
      <div class="strip-label">Ámbito estatal</div>
      <div class="party-strip">
        <button type="button" class="party-chip" data-party="todos" aria-current="${state.selectedParty === "todos"}">Todos (${state.parties.reduce((a, p) => a + p.medidas.length, 0)})</button>
        ${nacionales.map(chip).join("")}
      </div>
      <div class="strip-label">Partidos autonómicos en el Congreso</div>
      <div class="party-strip">${autonomicos.map(chip).join("")}</div>
      ${partyPanelHtml}
      <div class="toolbar">
        <input id="q" type="search" placeholder="Buscar medida, colectivo (ej. alquiler, IRPF, jóvenes, nuclear, pensiones)…" value="${esc(state.search)}">
        <select id="area-filter" aria-label="Filtrar por área">
          <option value="todas">Todas las áreas</option>
          ${areas.map((a) => `<option value="${esc(a)}" ${state.area === a ? "selected" : ""}>${esc(a)}</option>`).join("")}
        </select>
        <select id="sort-select" aria-label="Ordenar medidas">
          <option value="global-desc" ${state.sort === "global-desc" ? "selected" : ""}>Calorímetro más alto</option>
          <option value="global-asc" ${state.sort === "global-asc" ? "selected" : ""}>Calorímetro más bajo</option>
          <option value="cred-desc" ${state.sort === "cred-desc" ? "selected" : ""}>Mayor credibilidad</option>
          <option value="fac-desc" ${state.sort === "fac-desc" ? "selected" : ""}>Mayor facilidad</option>
          <option value="coste-desc" ${state.sort === "coste-desc" ? "selected" : ""}>Mayor impacto fiscal</option>
          <option value="plazo-asc" ${state.sort === "plazo-asc" ? "selected" : ""}>Más rápidas de aplicar</option>
        </select>
        <span class="count">${filtered.length} ${filtered.length === 1 ? "medida" : "medidas"}</span>
      </div>
      ${
        filtered.length
          ? `<section class="measures">${filtered.map(({ m, p }) => renderMeasureCard(m, p, !currentParty)).join("")}</section>`
          : `<div class="empty">No hay medidas que coincidan con los filtros actuales.</div>`
      }`;

    document.querySelectorAll(".party-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedParty = btn.dataset.party;
        state.area = "todas";
        render();
      });
    });
    const $q = document.getElementById("q");
    $q.addEventListener("input", () => {
      state.search = $q.value;
      render();
      const el = document.getElementById("q");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
    document.getElementById("area-filter").addEventListener("change", (e) => {
      state.area = e.target.value;
      render();
    });
    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      render();
    });
    animateThermos();
  }

  function renderScatterSvg(rows) {
    const W = 720, H = 400, pad = { t: 24, r: 28, b: 46, l: 54 };
    const x = (v) => pad.l + (v / 100) * (W - pad.l - pad.r);
    const y = (v) => H - pad.b - (v / 100) * (H - pad.t - pad.b);
    const grid = [0, 25, 50, 75, 100]
      .map(
        (v) => `
      <line x1="${x(v)}" y1="${pad.t}" x2="${x(v)}" y2="${H - pad.b}" stroke="#e7dfd3" stroke-dasharray="3 3"/>
      <line x1="${pad.l}" y1="${y(v)}" x2="${W - pad.r}" y2="${y(v)}" stroke="#e7dfd3" stroke-dasharray="3 3"/>
      <text x="${x(v)}" y="${H - pad.b + 18}" text-anchor="middle" font-size="11" fill="#777">${v}</text>
      <text x="${pad.l - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#777">${v}</text>`
      )
      .join("");
    const dots = rows
      .map(
        (r) => `
      <g class="scatter-pt" data-party="${esc(r.p.id)}" style="cursor:pointer">
        <circle cx="${x(r.st.cred)}" cy="${y(r.st.fac)}" r="10" fill="${esc(r.p.color)}" fill-opacity="0.88" stroke="#fff" stroke-width="2">
          <title>${esc(r.p.siglas)}: Credibilidad ${r.st.cred}, Facilidad ${r.st.fac}</title>
        </circle>
        <text x="${x(r.st.cred) + 13}" y="${y(r.st.fac) + 4}" font-size="12" font-weight="600" fill="#222">${esc(r.p.siglas)}</text>
      </g>`
      )
      .join("");
    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de calorímetro: Credibilidad frente a Facilidad de ejecución">
        <rect x="${x(50)}" y="${pad.t}" width="${x(100) - x(50)}" height="${y(50) - pad.t}" fill="#fef3e2" fill-opacity="0.5"/>
        ${grid}
        <text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="#444">Credibilidad (0–100) →</text>
        <text x="16" y="${H / 2}" text-anchor="middle" font-size="12" font-weight="600" fill="#444" transform="rotate(-90 16 ${H / 2})">Facilidad de ejecución (0–100) →</text>
        <text x="${x(98)}" y="${pad.t + 16}" text-anchor="end" font-size="11" fill="#b85d19">Más creíble y fácil</text>
        <text x="${x(2)}" y="${H - pad.b - 8}" text-anchor="start" font-size="11" fill="#2f6fb3">Más difícil y menos concreto</text>
        ${dots}
      </svg>`;
  }

  function renderComparadorView() {
    const rows = state.parties.map((p) => ({ p, st: partyStats(p) }));
    const { key, dir } = state.tableSort;
    rows.sort((a, b) => {
      if (key === "siglas") return dir * a.p.siglas.localeCompare(b.p.siglas, "es");
      if (key === "medidas") return dir * (a.p.medidas.length - b.p.medidas.length);
      return dir * (a.st[key] - b.st[key]);
    });

    const th = (k, label) => {
      const sortAttr = key === k ? (dir === -1 ? "descending" : "ascending") : "none";
      return `<th data-sort="${k}" aria-sort="${sortAttr}">${label}</th>`;
    };

    const body = rows
      .map(
        ({ p, st }) => `
      <tr data-party="${esc(p.id)}">
        <td><span class="m-party"><span class="dot" style="--c:${esc(p.color)}"></span>${esc(p.siglas)}</span></td>
        <td>${esc(p.candidato)}</td>
        <td>${p.ambito === "nacional" ? "Estatal" : "Autonómico"}</td>
        <td>${p.medidas.length}</td>
        <td><div class="cell-bar"><div class="mini-track"><div class="mini-fill" data-width="${st.cred}"></div></div><b>${st.cred}</b></div></td>
        <td><div class="cell-bar"><div class="mini-track"><div class="mini-fill" data-width="${st.fac}"></div></div><b>${st.fac}</b></div></td>
        <td><strong>${st.global}</strong> <span class="thermo-word">${tempMeta(st.global).word}</span></td>
      </tr>`
      )
      .join("");

    $app.innerHTML = `
      <h2 class="section-title">Calorímetro comparado por partido</h2>
      <p class="section-lead">Media de las medidas analizadas de cada candidatura. Pulsa en cualquier cabecera para ordenar o en un partido para abrir su programa completo.</p>
      <div class="table-wrap">
        <table class="compare">
          <thead>
            <tr>
              ${th("siglas", "Partido")}
              <th>Candidato/a</th>
              <th>Ámbito</th>
              ${th("medidas", "Medidas")}
              ${th("cred", "Credibilidad")}
              ${th("fac", "Facilidad")}
              ${th("global", "Global")}
            </tr>
          </thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      <h2 class="section-title">Mapa Credibilidad vs. Facilidad</h2>
      <p class="section-lead">Cuanto más arriba y a la derecha, más concretas, financiables y viables son las medidas analizadas de cada formación.</p>
      <div class="scatter-card">${renderScatterSvg(rows)}</div>`;

    document.querySelectorAll("table.compare th[data-sort]").forEach((el) => {
      el.addEventListener("click", () => {
        const k = el.dataset.sort;
        state.tableSort = state.tableSort.key === k ? { key: k, dir: -state.tableSort.dir } : { key: k, dir: -1 };
        render();
      });
    });
    document.querySelectorAll("tr[data-party], .scatter-pt[data-party]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedParty = el.dataset.party;
        state.view = "partidos";
        window.location.hash = "#partidos";
        render();
      });
    });
    animateThermos();
  }

  function renderMetodologiaView() {
    $app.innerHTML = `
      <article class="prose">
        <h2 class="section-title">Cómo funciona el calorímetro</h2>
        <p>El calorímetro mide dos dimensiones independientes para cada propuesta electoral: <strong>Credibilidad</strong> (si está bien definida, financiada y respaldada por datos e historial) y <strong>Facilidad de ejecución</strong> (qué barreras legales, parlamentarias, fiscales y operativas afronta).</p>
        <p>No valora si una medida es ideológicamente deseable: una propuesta de cualquier signo con cifras claras, financiación cuadrada y vía legal sencilla puntúa alto.</p>
        <div class="legend">
          <div style="background:#2f6fb3">0–24 Fría</div>
          <div style="background:#5aa0c8">25–44 Templada-fría</div>
          <div style="background:#e3b23c;color:#222">45–64 Templada</div>
          <div style="background:#ec7a2c">65–84 Caliente</div>
          <div style="background:#c9302c">85–100 Al rojo</div>
        </div>
        <h2>Credibilidad (4 criterios de 0 a 5 → escala 0–100)</h2>
        <table>
          <thead><tr><th>Criterio</th><th>0</th><th>3</th><th>5</th></tr></thead>
          <tbody>
            <tr><td><strong>Concreción</strong></td><td>Declaración genérica sin cifras ni plazos</td><td>Cifra o plazo concretos</td><td>Cifras, plazos, instrumento y destinatarios definidos</td></tr>
            <tr><td><strong>Financiación</strong></td><td>No explica cómo se paga y cuesta mucho</td><td>Fuente vaga</td><td>Financiación explicada y cuadrada, o coste nulo</td></tr>
            <tr><td><strong>Historial</strong></td><td>Votó en contra o incumplió lo mismo antes</td><td>Sin historial relevante</td><td>Lo aplicó o apoyó con votos de forma coherente</td></tr>
            <tr><td><strong>Respaldo técnico</strong></td><td>Contradice a AIReF, BdE, CE o consenso técnico</td><td>Debate técnico abierto</td><td>Avalada por evidencia u organismos independientes</td></tr>
          </tbody>
        </table>
        <h2>Facilidad de ejecución (4 criterios de 0 a 5 → escala 0–100)</h2>
        <table>
          <thead><tr><th>Criterio</th><th>0</th><th>3</th><th>5</th></tr></thead>
          <tbody>
            <tr><td><strong>Marco legal</strong></td><td>Reforma constitucional agravada o choque con Derecho UE</td><td>Ley orgánica o competencia compartida con CCAA</td><td>Decreto, orden o Presupuestos</td></tr>
            <tr><td><strong>Apoyo parlamentario</strong></td><td>Exige mayorías de 3/5 o 2/3 inalcanzables</td><td>Mayoría absoluta con socios</td><td>Mayoría simple o solo el Gobierno</td></tr>
            <tr><td><strong>Coste fiscal</strong></td><td>&gt; 10.000 M€/año sin financiar</td><td>1.000–5.000 M€/año</td><td>Nulo, &lt; 250 M€/año o genera ingresos</td></tr>
            <tr><td><strong>Complejidad</strong></td><td>Varios años, múltiples administraciones o capacidad inexistente</td><td>1–2 años y coordinación autonómica</td><td>Aplicación inmediata por una administración</td></tr>
          </tbody>
        </table>
        <p class="notice"><strong>Transparencia y correcciones:</strong> todos los datos viven en <code>data/partidos/*.json</code> con sus fuentes enlazadas. Las cifras marcadas como <em>Estimación propia</em> se explican siempre en su nota correspondiente.</p>
      </article>`;
  }

  function render() {
    document.querySelectorAll(".nav a[data-view]").forEach((a) => {
      a.setAttribute("aria-current", a.dataset.view === state.view ? "page" : "false");
    });
    if (state.view === "comparador") renderComparadorView();
    else if (state.view === "metodologia") renderMetodologiaView();
    else renderPartidosView();
  }

  function syncViewFromHash() {
    const h = window.location.hash.replace("#", "");
    if (["partidos", "comparador", "metodologia"].includes(h)) state.view = h;
  }

  async function init() {
    syncViewFromHash();
    document.querySelectorAll("[data-view]").forEach((a) => {
      a.addEventListener("click", () => {
        state.view = a.dataset.view;
        render();
      });
    });
    window.addEventListener("hashchange", () => {
      syncViewFromHash();
      render();
    });

    try {
      const idxRes = await fetch("data/partidos.json");
      if (!idxRes.ok) throw new Error("No se pudo cargar data/partidos.json");
      state.meta = await idxRes.json();
      state.parties = await Promise.all(
        state.meta.partidos.map(async (id) => {
          const r = await fetch(`data/partidos/${id}.json`);
          if (!r.ok) throw new Error(`No se pudo cargar ${id}.json`);
          return r.json();
        })
      );
      const totalMedidas = state.parties.reduce((a, p) => a + p.medidas.length, 0);
      $meta.textContent = `${state.meta.elecciones} · ${state.parties.length} partidos · ${totalMedidas} medidas · Actualizado ${state.meta.actualizado}`;
      render();
    } catch (err) {
      $app.innerHTML = `<div class="notice">No se pudieron cargar los datos JSON (${esc(err.message)}). Si estás abriendo <code>index.html</code> directamente desde disco (<code>file://</code>), arranca un servidor local con <code>python3 -m http.server</code>.</div>`;
    }
  }

  init();
})();
