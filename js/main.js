(function () {
  // Helper: escape HTML for safe rendering of dynamic CMS content
  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 1. Eagle Head + 3-Dots Animated Menu across all pages
  const navbar = document.querySelector(".navbar");
  const oldNavLinks = document.getElementById("navLinks");
  const oldToggle = document.getElementById("navToggle");
  if (navbar && !document.getElementById("eagleBtn")) {
    if (oldNavLinks) oldNavLinks.style.display = "none";
    if (oldToggle) oldToggle.style.display = "none";

    const eagleBtn = document.createElement("button");
    eagleBtn.type = "button";
    eagleBtn.id = "eagleBtn";
    eagleBtn.className = "eagle-btn";
    eagleBtn.setAttribute("aria-label", "Abrir menu");
    eagleBtn.innerHTML = `
      <svg class="eagle-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M10 49C10 35 16 20 30 14C37 11 45 12 51 17C55 20 58 25 58 31C58 32 56.5 33 55 32C52 30 48.5 29 45 30C47 32.5 47 35 45 36.5C41 34.5 37.5 34.5 34 36.5C36.5 39 39 42.5 39 47L32 45L28 52L23 46L17 52L15 47L10 49Z" fill="#ffffff"/>
        <path d="M35 20L45 21.5L40.5 25L35 23.2V20Z" fill="#060606"/>
        <circle cx="40.5" cy="22.4" r="1.4" fill="#ffffff"/>
        <path d="M18 33C22 28 27 26 32 26" stroke="#060606" stroke-width="2" stroke-linecap="round"/>
        <path d="M15 40C19 36 24 34.5 29 35" stroke="#060606" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <span class="eagle-dots">⋮</span>
    `;
    navbar.appendChild(eagleBtn);

    const drawer = document.createElement("nav");
    drawer.id = "eagleDrawer";
    drawer.className = "eagle-drawer";
    drawer.innerHTML = `
      <a href="./">Início</a>
      <a href="./partidas">Partidas</a>
      <a href="./historia">História</a>
      <a href="./noticias">Notícias</a>
      <a href="./elenco">Elenco</a>
      <a href="./museu">Museu</a>
      <a href="./links">Links</a>
      <a href="./contato">Contato</a>
    `;
    document.body.appendChild(drawer);

    const rawPath = location.pathname.split("/").pop() || "";
    const cleanCurrent = rawPath.replace(/\.html$/, "") || "index";
    drawer.querySelectorAll("a").forEach((a) => {
      const href = (a.getAttribute("href") || "").replace(/^\.\//, "").replace(/\.html$/, "") || "index";
      if (href === cleanCurrent) a.classList.add("active");
      a.addEventListener("click", () => {
        eagleBtn.classList.remove("open");
        drawer.classList.remove("open");
      });
    });

    eagleBtn.addEventListener("click", () => {
      const opening = !drawer.classList.contains("open");
      eagleBtn.classList.toggle("open", opening);
      drawer.classList.toggle("open", opening);
      eagleBtn.classList.remove("snap");
      void eagleBtn.offsetWidth;
      eagleBtn.classList.add("snap");
    });
  }

  // 2. 100% Opaque Page Transition Overlay with GESJ Logo (no background swap flash, bfcache-safe)
  const transitionEl = document.createElement("div");
  transitionEl.className = "page-transition";
  transitionEl.innerHTML = `<img src="./assets/img/escudo-gesj.png" class="pt-logo" alt="" />`;
  document.body.appendChild(transitionEl);
  const ptLogo = transitionEl.querySelector(".pt-logo");

  function resetTransitionOverlay() {
    document.documentElement.classList.remove("gesj-pre-transition");
    transitionEl.classList.remove("active", "instant", "zoom-out");
    ptLogo.style.left = "";
    ptLogo.style.top = "";
  }

  // Always reset on browser Back/Forward (bfcache restore)
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      sessionStorage.removeItem("gesj_transitioning");
      resetTransitionOverlay();
    }
  });
  window.addEventListener("popstate", () => {
    sessionStorage.removeItem("gesj_transitioning");
    resetTransitionOverlay();
  });

  // If arriving from a transition, hold opaque screen until destination page is ready, then super-zoom & fade out
  if (sessionStorage.getItem("gesj_transitioning") === "1") {
    sessionStorage.removeItem("gesj_transitioning");
    ptLogo.style.left = "50%";
    ptLogo.style.top = "50%";
    transitionEl.classList.add("instant");
    void transitionEl.offsetWidth;
    document.documentElement.classList.remove("gesj-pre-transition");

    let finished = false;
    const finishZoomOut = () => {
      if (finished) return;
      finished = true;
      transitionEl.classList.remove("instant");
      transitionEl.classList.add("active");
      requestAnimationFrame(() => {
        transitionEl.classList.add("zoom-out");
        setTimeout(resetTransitionOverlay, 340);
      });
    };

    if (document.readyState === "complete") {
      setTimeout(finishZoomOut, 90);
    } else {
      window.addEventListener("load", () => setTimeout(finishZoomOut, 90), { once: true });
      setTimeout(finishZoomOut, 700);
    }
  } else {
    document.documentElement.classList.remove("gesj-pre-transition");
  }

  function navigateWithTransition(href, originEl) {
    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const startX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const startY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    ptLogo.style.left = `${startX}px`;
    ptLogo.style.top = `${startY}px`;
    sessionStorage.setItem("gesj_transitioning", "1");
    requestAnimationFrame(() => {
      transitionEl.classList.add("active");
      setTimeout(() => {
        window.location.href = href;
      }, 380);
    });
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      link.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(href, link);
  });

  // 3. Lightweight Scroll Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  function observeReveals() {
    if (document.body.classList.contains("no-effects")) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
      return;
    }
    document.querySelectorAll(".reveal:not(.visible)").forEach((el) => observer.observe(el));
  }

  async function loadJSON(path, fallback) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (_) {
      return fallback;
    }
  }

  // Optional Supabase REST reader (falls back to JSON if not configured)
  async function loadTableOrJSON(table, queryParams, jsonPath) {
    const url = window.GESJ_SUPABASE_URL;
    const key = window.GESJ_SUPABASE_ANON_KEY;
    if (url && key) {
      try {
        const res = await fetch(`${url}/rest/v1/${table}?${queryParams}`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` }
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length) return rows;
        }
      } catch (_) {}
    }
    return loadJSON(jsonPath, []);
  }

  // Lightbox Modal (Museum & Match Details)
  function openLightbox(img, meta, title, desc) {
    let modal = document.getElementById("gesjModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "gesjModal";
      modal.className = "modal-backdrop";
      modal.innerHTML = `
        <div class="modal-box">
          <button type="button" class="modal-close" aria-label="Fechar">×</button>
          <img id="modalImg" src="" alt="" />
          <div class="modal-content">
            <span class="micro" id="modalMeta"></span>
            <h3 id="modalTitle" style="font-size:24px; margin:10px 0 12px;"></h3>
            <p id="modalDesc" style="color:#d4d4d8; font-size:15px; line-height:1.6; white-space:pre-line;"></p>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector(".modal-close").addEventListener("click", () => modal.classList.remove("open"));
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    }
    document.getElementById("modalImg").src = img || "./assets/img/hero-2026.jpg";
    document.getElementById("modalMeta").textContent = meta || "";
    document.getElementById("modalTitle").textContent = title || "";
    document.getElementById("modalDesc").textContent = desc || "";
    modal.classList.add("open");
  }

  // 4. Match Bar Renderer (supports CASA & FORA inversion + custom match_image)
  function renderMatchBar(cfg) {
    const mb = document.getElementById("matchBar");
    if (!mb) return;
    const enabled = cfg.match_enabled !== false;
    mb.classList.toggle("visible", enabled);
    if (!enabled) return;

    const comp = cfg.match_competition || "Brasileirão Série B • Rodada 01";
    const date = cfg.match_date || "Sábado • 16:00";
    const venue = cfg.match_venue || "Estádio 19 de Março";
    const homeAway = (cfg.match_home_away || "CASA").toUpperCase();
    const isAway = homeAway === "FORA";
    const oppName = cfg.match_opponent_name || "Adversário FC";
    const oppLogo = cfg.match_opponent_logo || "./assets/img/escudo-gesj.png";
    const oppOpacity = cfg.match_opponent_logo ? "1" : "0.35";
    const status = cfg.match_status || "upcoming";
    const isUpcoming = status === "upcoming";
    const gesjScore = isUpcoming ? "" : String(cfg.match_gesj_score ?? 0);
    const oppScore = isUpcoming ? "" : String(cfg.match_opp_score ?? 0);
    const pillText = status === "live"
      ? (cfg.match_minute ? `AO VIVO • ${cfg.match_minute}` : "AO VIVO")
      : status === "finished" ? "ENCERRADO" : "VS";
    const matchImg = cfg.match_image || "./assets/img/hero-2026.jpg";

    const compEl = document.getElementById("mbComp");
    const infoEl = document.getElementById("mbInfo");
    const centerEl = document.getElementById("mbCenter");

    if (compEl) compEl.textContent = comp;
    if (infoEl) infoEl.textContent = `${date} • ${venue} (${homeAway})`;

    const gesjTeamHtml = `
      <div class="match-team">
        <img src="./assets/img/escudo-gesj.png" alt="G.E. São José" />
        <span>São José</span>
      </div>`;
    const oppTeamHtml = `
      <div class="match-team">
        <img src="${escHtml(oppLogo)}" alt="${escHtml(oppName)}" style="opacity:${oppOpacity};" />
        <span>${escHtml(oppName)}</span>
      </div>`;

    const leftTeamHtml = isAway ? oppTeamHtml : gesjTeamHtml;
    const rightTeamHtml = isAway ? gesjTeamHtml : oppTeamHtml;
    const leftScore = isAway ? oppScore : gesjScore;
    const rightScore = isAway ? gesjScore : oppScore;

    if (centerEl) {
      centerEl.innerHTML = `
        ${leftTeamHtml}
        <div class="match-score-box">
          ${leftScore !== "" ? `<span class="match-score">${escHtml(leftScore)}</span>` : ""}
          <span class="match-status-pill ${escHtml(status)}">${pillText}</span>
          ${rightScore !== "" ? `<span class="match-score">${escHtml(rightScore)}</span>` : ""}
        </div>
        ${rightTeamHtml}
      `;
    }

    const btnDet = document.getElementById("btnMatchDetails");
    if (btnDet) {
      const matchupTitle = isAway ? `${oppName} × Grêmio Esportivo São José` : `Grêmio Esportivo São José × ${oppName}`;
      const events = Array.isArray(cfg.match_events) ? cfg.match_events : [];
      const eventsText = events.length
        ? "\n\nLances da Partida:\n" + events.map((ev) => {
            const side = ev.team === "opp" ? oppName : "São José";
            const icon = ev.type === "goal" ? "⚽ GOL" : ev.type === "yellow" ? "🟨 Amarelo" : "🟥 Vermelho";
            return `• ${ev.minute ? ev.minute + "' " : ""}${icon} — ${side}${ev.note ? " (" + ev.note + ")" : ""}`;
          }).join("\n")
        : "";
      btnDet.onclick = () => {
        openLightbox(
          matchImg,
          `${comp} • ${date} • ${venue} (${homeAway})`,
          matchupTitle,
          (cfg.match_details || "Estreia oficial na Série B 2027. Em breve mais informações.") + eventsText
        );
      };
    }
  }

  // 5. Custom Landing Page Sections Renderer (managed in /gerenciargesj)
  async function renderCustomSections(url, key) {
    const host = document.getElementById("customSections");
    if (!host || !url || !key) return;
    try {
      const res = await fetch(`${url}/rest/v1/gesj_sections?enabled=eq.true&order=sort_order.asc`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }
      });
      if (!res.ok) return;
      const sections = await res.json();
      if (!Array.isArray(sections) || !sections.length) return;

      // Optional lookup if any section references a featured_news_id
      let newsMap = {};
      const needNews = sections.some((s) => s.featured_news_id);
      if (needNews) {
        const nRes = await fetch(`${url}/rest/v1/gesj_news?select=id,title,summary,image,tag,date`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` }
        });
        if (nRes.ok) {
          const nRows = await nRes.json();
          (nRows || []).forEach((n) => { newsMap[String(n.id)] = n; });
        }
      }

      host.innerHTML = sections
        .map((s) => {
          const linked = s.featured_news_id ? newsMap[String(s.featured_news_id)] : null;
          const kicker = s.kicker || (linked ? `${linked.tag} • ${linked.date}` : "");
          const title = s.title || (linked ? linked.title : "");
          const body = s.body || (linked ? linked.summary : "");
          const img = s.image || (linked ? linked.image : "");
          const btnText = s.btn_text || (linked ? "Ler Matéria Completa →" : "");
          const btnUrl = s.btn_url || (linked ? `./noticia.html?id=${encodeURIComponent(linked.id)}` : "");
          const isLight = s.style_variant === "light";
          const isExternal = btnUrl.startsWith("http");

          return `
            <section class="custom-section ${isLight ? "light" : ""}">
              <div class="container">
                <div class="cs-grid ${img ? "" : "no-img"} reveal">
                  <div>
                    ${kicker ? `<span class="micro">${escHtml(kicker)}</span>` : ""}
                    <h2 class="cs-title">${escHtml(title)}</h2>
                    ${body ? `<p class="cs-body">${escHtml(body)}</p>` : ""}
                    ${btnText && btnUrl ? `<a href="${escHtml(btnUrl)}" ${isExternal ? 'target="_blank" rel="noopener"' : ""} class="btn btn-outline">${escHtml(btnText)}</a>` : ""}
                  </div>
                  ${img ? `<div><img src="${escHtml(img)}" alt="${escHtml(title)}" class="cs-img" /></div>` : ""}
                </div>
              </div>
            </section>
          `;
        })
        .join("");
      observeReveals();
    } catch (_) {}
  }

  // 6. Tactical Pitch Builder ("Monte seu Alvinegro" — 8 formations, non-overlapping)
  const FORMATIONS = {
    "4-3-3": [
      { label: "GOL", x: 50, y: 87 },
      { label: "LE",  x: 15, y: 67 }, { label: "ZAG", x: 38, y: 70 }, { label: "ZAG", x: 62, y: 70 }, { label: "LD", x: 85, y: 67 },
      { label: "VOL", x: 50, y: 50 }, { label: "MEI", x: 25, y: 41 }, { label: "MEI", x: 75, y: 41 },
      { label: "PE",  x: 18, y: 18 }, { label: "ATA", x: 50, y: 14 }, { label: "PD", x: 82, y: 18 }
    ],
    "4-4-2": [
      { label: "GOL", x: 50, y: 87 },
      { label: "LE",  x: 15, y: 67 }, { label: "ZAG", x: 38, y: 70 }, { label: "ZAG", x: 62, y: 70 }, { label: "LD", x: 85, y: 67 },
      { label: "ME",  x: 16, y: 43 }, { label: "VOL", x: 39, y: 48 }, { label: "VOL", x: 61, y: 48 }, { label: "MD", x: 84, y: 43 },
      { label: "ATA", x: 34, y: 17 }, { label: "ATA", x: 66, y: 17 }
    ],
    "4-2-3-1": [
      { label: "GOL", x: 50, y: 87 },
      { label: "LE",  x: 15, y: 68 }, { label: "ZAG", x: 38, y: 71 }, { label: "ZAG", x: 62, y: 71 }, { label: "LD", x: 85, y: 68 },
      { label: "VOL", x: 35, y: 51 }, { label: "VOL", x: 65, y: 51 },
      { label: "ME",  x: 18, y: 31 }, { label: "MEI", x: 50, y: 33 }, { label: "MD", x: 82, y: 31 },
      { label: "ATA", x: 50, y: 13 }
    ],
    "3-5-2": [
      { label: "GOL", x: 50, y: 87 },
      { label: "ZAG", x: 24, y: 69 }, { label: "ZAG", x: 50, y: 72 }, { label: "ZAG", x: 76, y: 69 },
      { label: "ALA", x: 13, y: 44 }, { label: "VOL", x: 35, y: 50 }, { label: "MEI", x: 50, y: 35 }, { label: "VOL", x: 65, y: 50 }, { label: "ALA", x: 87, y: 44 },
      { label: "ATA", x: 34, y: 16 }, { label: "ATA", x: 66, y: 16 }
    ],
    "3-4-3": [
      { label: "GOL", x: 50, y: 87 },
      { label: "ZAG", x: 24, y: 69 }, { label: "ZAG", x: 50, y: 72 }, { label: "ZAG", x: 76, y: 69 },
      { label: "ALA", x: 15, y: 45 }, { label: "VOL", x: 38, y: 48 }, { label: "VOL", x: 62, y: 48 }, { label: "ALA", x: 85, y: 45 },
      { label: "PE",  x: 19, y: 18 }, { label: "ATA", x: 50, y: 14 }, { label: "PD", x: 81, y: 18 }
    ],
    "4-1-4-1": [
      { label: "GOL", x: 50, y: 87 },
      { label: "LE",  x: 15, y: 69 }, { label: "ZAG", x: 38, y: 72 }, { label: "ZAG", x: 62, y: 72 }, { label: "LD", x: 85, y: 69 },
      { label: "VOL", x: 50, y: 54 },
      { label: "ME",  x: 15, y: 34 }, { label: "MC", x: 38, y: 36 }, { label: "MC", x: 62, y: 36 }, { label: "MD", x: 85, y: 34 },
      { label: "ATA", x: 50, y: 13 }
    ],
    "5-3-2": [
      { label: "GOL", x: 50, y: 87 },
      { label: "ALA", x: 12, y: 61 }, { label: "ZAG", x: 31, y: 71 }, { label: "ZAG", x: 50, y: 73 }, { label: "ZAG", x: 69, y: 71 }, { label: "ALA", x: 88, y: 61 },
      { label: "MC",  x: 27, y: 43 }, { label: "VOL", x: 50, y: 46 }, { label: "MC", x: 73, y: 43 },
      { label: "ATA", x: 35, y: 17 }, { label: "ATA", x: 65, y: 17 }
    ],
    "4-4-2-losango": [
      { label: "GOL", x: 50, y: 87 },
      { label: "LE",  x: 15, y: 69 }, { label: "ZAG", x: 38, y: 72 }, { label: "ZAG", x: 62, y: 72 }, { label: "LD", x: 85, y: 69 },
      { label: "VOL", x: 50, y: 55 },
      { label: "ME",  x: 23, y: 43 }, { label: "MD", x: 77, y: 43 },
      { label: "MEI", x: 50, y: 31 },
      { label: "ATA", x: 34, y: 14 }, { label: "ATA", x: 66, y: 14 }
    ]
  };

  function initLineupBuilder(players) {
    const pitchEl = document.getElementById("tacticalPitch");
    const benchEl = document.getElementById("benchList");
    const formSelect = document.getElementById("formationSelect");
    const clearBtn = document.getElementById("btnClearLineup");
    if (!pitchEl || !benchEl || !formSelect) return;

    let currentFormation = formSelect.value || "4-3-3";
    let assignments = {};
    let selectedSlotIdx = 0;

    function renderPitch() {
      pitchEl.querySelectorAll(".pitch-slot").forEach((n) => n.remove());
      const slots = FORMATIONS[currentFormation] || FORMATIONS["4-3-3"];
      slots.forEach((slot, idx) => {
        const assigned = assignments[idx];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pitch-slot" + (idx === selectedSlotIdx ? " selected" : "") + (assigned ? "" : " empty");
        btn.style.left = `${slot.x}%`;
        btn.style.top = `${slot.y}%`;
        const photoHtml = assigned
          ? assigned.photo
            ? `<img src="${escHtml(assigned.photo)}" alt="${escHtml(assigned.name)}" />`
            : `<img src="./assets/img/escudo-gesj.png" alt="${escHtml(assigned.name)}" style="width:34px;height:34px;object-fit:contain;opacity:0.75;" />`
          : `<span class="slot-plus">+</span>`;
        btn.innerHTML = `
          <span class="slot-card">${photoHtml}</span>
          <span class="slot-label">${escHtml(assigned ? assigned.name : slot.label)}</span>
        `;
        btn.addEventListener("click", () => {
          selectedSlotIdx = idx;
          renderPitch();
        });
        pitchEl.appendChild(btn);
      });
    }

    function renderBench() {
      benchEl.innerHTML = players
        .map(
          (p, i) => `
        <button type="button" class="bench-btn" data-pidx="${i}">
          <span><strong>#${escHtml(p.number)}</strong> ${escHtml(p.name)}</span>
          <span class="micro" style="font-size:10px;">${escHtml(p.role || p.pos)}</span>
        </button>`
        )
        .join("");
      benchEl.querySelectorAll(".bench-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const p = players[Number(b.dataset.pidx)];
          assignments[selectedSlotIdx] = p;
          const total = (FORMATIONS[currentFormation] || []).length;
          if (selectedSlotIdx + 1 < total) selectedSlotIdx++;
          renderPitch();
        });
      });
    }

    formSelect.addEventListener("change", () => {
      currentFormation = formSelect.value;
      assignments = {};
      selectedSlotIdx = 0;
      renderPitch();
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        assignments = {};
        selectedSlotIdx = 0;
        renderPitch();
      });
    }

    renderPitch();
    renderBench();
  }

  // 7. Contact Page Logic (channels + message submission to gesj_messages)
  function initContactPage(cfg) {
    const channelsEl = document.getElementById("contactChannels");
    const formWrap = document.getElementById("contactFormWrap");
    const form = document.getElementById("contactForm");
    if (!channelsEl && !form) return;

    const c = cfg || {};
    const channels = [];

    if (c.contact_whatsapp_enabled !== false) {
      const waRaw = (c.contact_whatsapp || "").trim();
      const waDigits = waRaw.replace(/\D/g, "");
      const waHref = waDigits ? `https://wa.me/${waDigits}` : "./em-construcao?canal=WhatsApp+Oficial";
      channels.push({
        label: "WhatsApp Oficial",
        sub: waRaw || "Atendimento direto pelo WhatsApp (em configuração)",
        url: waHref,
        external: Boolean(waDigits)
      });
    }

    if (c.contact_email_enabled !== false) {
      const em = (c.contact_email || "contato@gesaojose.com.br").trim();
      channels.push({
        label: "E-mail",
        sub: em,
        url: `mailto:${em}`,
        external: false
      });
    }

    if (c.contact_channel_enabled !== false) {
      const chUrl = (c.contact_channel_url || "").trim();
      channels.push({
        label: "Canal do WhatsApp",
        sub: chUrl ? "Receba novidades e jogos em primeira mão" : "Canal oficial da torcida (em breve)",
        url: chUrl || "./em-construcao?canal=Canal+do+WhatsApp",
        external: Boolean(chUrl)
      });
    }

    if (c.contact_instagram_enabled !== false) {
      const ig = (c.contact_instagram || "https://instagram.com/ge.saojose").trim();
      channels.push({
        label: "Instagram Oficial",
        sub: "@ge.saojose • Acompanhe o dia a dia alvinegro",
        url: ig,
        external: true
      });
    }

    if (channelsEl) {
      channelsEl.innerHTML = channels.length
        ? channels
            .map(
              (ch) => `
            <a class="link-item reveal" href="${escHtml(ch.url)}" ${ch.external ? 'target="_blank" rel="noopener"' : ""}>
              <div>
                <strong>${escHtml(ch.label)}</strong>
                <small>${escHtml(ch.sub)}</small>
              </div>
              <span>→</span>
            </a>`
            )
            .join("")
        : `<p style="color:var(--muted);">Nenhum canal externo habilitado no momento. Use o formulário ao lado.</p>`;
    }

    if (formWrap) {
      formWrap.style.display = c.contact_form_enabled === false ? "none" : "block";
    }

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const statusEl = document.getElementById("cfStatus");
        const submitBtn = document.getElementById("cfSubmit");
        const payload = {
          sender_name: document.getElementById("cfName").value.trim(),
          sender_email: document.getElementById("cfEmail").value.trim(),
          sender_phone: document.getElementById("cfPhone").value.trim() || null,
          subject: document.getElementById("cfSubject").value.trim(),
          message: document.getElementById("cfMessage").value.trim()
        };
        if (!payload.sender_name || !payload.sender_email || !payload.subject || !payload.message) {
          statusEl.style.color = "#fca5a5";
          statusEl.textContent = "Preencha todos os campos obrigatórios.";
          return;
        }

        const url = window.GESJ_SUPABASE_URL;
        const key = window.GESJ_SUPABASE_ANON_KEY;
        if (!url || !key) {
          statusEl.style.color = "#fde047";
          statusEl.textContent = "Modo local sem Supabase conectado. Assim que publicar com as chaves do Supabase, as mensagens irão direto para /gerenciargesj.";
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando...";
        try {
          const res = await fetch(`${url}/rest/v1/gesj_messages`, {
            method: "POST",
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/json",
              Prefer: "return=minimal"
            },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          statusEl.style.color = "#86efac";
          statusEl.textContent = "Mensagem enviada com sucesso! A diretoria do Grêmio Esportivo São José recebeu seu contato.";
        } catch (_) {
          statusEl.style.color = "#fca5a5";
          statusEl.textContent = "Não foi possível enviar agora. Verifique se o SQL v3 foi executado no Supabase.";
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Enviar Mensagem";
        }
      });
    }
  }

  // 8. Global Settings, Typography, Match Bar & Visit Counter
  async function applySettingsAndVisit() {
    const url = window.GESJ_SUPABASE_URL;
    const key = window.GESJ_SUPABASE_ANON_KEY;
    if (!url || !key) {
      renderMatchBar({});
      return {};
    }

    // Track visit once per session
    if (!sessionStorage.getItem("gesj_visited")) {
      sessionStorage.setItem("gesj_visited", "1");
      fetch(`${url}/rest/v1/gesj_visits`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ page: location.pathname || "/" })
      }).catch(() => {});
    }

    try {
      const res = await fetch(`${url}/rest/v1/gesj_settings?id=eq.1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }
      });
      if (!res.ok) {
        renderMatchBar({});
        return {};
      }
      const rows = await res.json();
      const cfg = (rows && rows[0]) || {};

      if (cfg.bg_color) document.documentElement.style.setProperty("--bg", cfg.bg_color);
      if (cfg.text_color) document.documentElement.style.setProperty("--text", cfg.text_color);

      // Typography & Effects
      const fontMap = {
        "Anton": "'Anton', sans-serif",
        "Barlow Condensed": "'Barlow Condensed', sans-serif",
        "Cormorant Garamond": "'Cormorant Garamond', Georgia, serif",
        "Inter": "'Inter', sans-serif"
      };
      if (cfg.hero_font && fontMap[cfg.hero_font]) {
        document.documentElement.style.setProperty("--hero-font", fontMap[cfg.hero_font]);
      }
      if (cfg.hero_title_scale) {
        document.documentElement.style.setProperty("--hero-scale", String(Number(cfg.hero_title_scale) / 100));
      }
      document.documentElement.style.setProperty("--hero-weight", cfg.hero_bold === false ? "400" : "700");
      document.documentElement.style.setProperty("--hero-style", cfg.hero_italic ? "italic" : "normal");

      const disableFx = cfg.effects_enabled === false || cfg.animations_enabled === false;
      document.body.classList.toggle("no-effects", disableFx);

      if (cfg.hero_kicker && document.getElementById("heroKicker")) document.getElementById("heroKicker").textContent = cfg.hero_kicker;
      if (cfg.hero_pretitle && document.getElementById("heroPretitle")) document.getElementById("heroPretitle").textContent = cfg.hero_pretitle;
      if (cfg.hero_title && document.getElementById("heroTitle")) document.getElementById("heroTitle").textContent = cfg.hero_title;

      const mw = document.querySelector(".marquee-wrap");
      if (mw) mw.style.display = cfg.marquee_enabled === false ? "none" : "";

      const mt = document.getElementById("marqueeTrack");
      if (mt && cfg.marquee_text) {
        const parts = cfg.marquee_text
          .split("•")
          .map((s) => `<span>${escHtml(s.trim())}</span>`)
          .join('<span class="dot">•</span>');
        mt.innerHTML = parts + '<span class="dot">•</span>' + parts;
      }

      renderMatchBar(cfg);
      await renderCustomSections(url, key);
      return cfg;
    } catch (_) {
      renderMatchBar({});
      return {};
    }
  }

  async function init() {
    const cfg = await applySettingsAndVisit();
    initContactPage(cfg);

    // News List (links to dedicated noticia.html?id=...)
    const newsGrid = document.getElementById("newsGrid");
    if (newsGrid) {
      const news = await loadTableOrJSON("gesj_news", "status=eq.published&order=date.desc", "./data/news.json");
      const renderNews = (tag) => {
        const list = tag === "ALL" ? news : news.filter((n) => n.tag === tag);
        newsGrid.innerHTML = list
          .map(
            (n) => `
          <a class="news-card reveal" href="./noticia.html?id=${encodeURIComponent(n.id)}">
            <img src="${escHtml(n.image)}" alt="${escHtml(n.title)}" />
            <div class="news-body">
              <div>
                <div class="news-meta">${escHtml(n.tag)} • ${escHtml(n.date)}</div>
                <h3>${escHtml(n.title)}</h3>
                <p>${escHtml(n.summary)}</p>
              </div>
              <span class="micro" style="margin-top:16px; color:#fff;">Ler Matéria →</span>
            </div>
          </a>`
          )
          .join("");
        observeReveals();
      };
      renderNews("ALL");

      document.querySelectorAll("[data-news-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-news-filter]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderNews(btn.dataset.newsFilter);
        });
      });
    }

    // Dedicated News Article Page
    const articleContainer = document.getElementById("articleContainer");
    if (articleContainer) {
      const news = await loadTableOrJSON("gesj_news", "status=eq.published&order=date.desc", "./data/news.json");
      const id = new URLSearchParams(location.search).get("id");
      const item = news.find((n) => String(n.id) === String(id)) || news[0];
      if (item) {
        document.title = `${item.title} — Grêmio Esportivo São José`;
        document.getElementById("artMeta").textContent = `${item.tag} • ${item.date}`;
        document.getElementById("artTitle").textContent = item.title;
        document.getElementById("artCover").src = item.image;
        const blocks = Array.isArray(item.blocks) ? item.blocks : [];
        const blocksHtml = blocks.map((b) => {
          if (b.type === "text") {
            return `
              <div class="art-block-text">
                ${b.subtitle ? `<h3 class="art-block-subtitle">${escHtml(b.subtitle)}</h3>` : ""}
                ${b.content ? `<p style="white-space:pre-line;">${escHtml(b.content)}</p>` : ""}
              </div>`;
          }
          if (b.type === "image" && b.image) {
            return `
              <figure class="art-block-figure">
                <img src="${escHtml(b.image)}" alt="${escHtml(b.caption || item.title)}" class="art-block-img" />
                ${b.caption ? `<figcaption class="art-block-caption">${escHtml(b.caption)}</figcaption>` : ""}
              </figure>`;
          }
          if (b.type === "button" && b.label && b.url) {
            const ext = b.url.startsWith("http");
            const cls = b.variant === "white" ? "btn btn-white" : "btn btn-outline";
            return `
              <div class="art-block-btn-wrap">
                <a href="${escHtml(b.url)}" ${ext ? 'target="_blank" rel="noopener"' : ""} class="${cls}">${escHtml(b.label)}</a>
              </div>`;
          }
          return "";
        }).join("");

        document.getElementById("artBody").innerHTML = `
          <p>${escHtml(item.summary)}</p>
          ${item.body ? `<p style="white-space:pre-line;">${escHtml(item.body)}</p>` : (!blocks.length ? `<p>O Grêmio Esportivo São José segue firme em sua preparação para a temporada 2027 na Série B do Campeonato Brasileiro. A diretoria e a comissão técnica trabalham diariamente para honrar a camisa alvinegra desde 1967.</p>` : "")}
          ${blocksHtml}
        `;
      }
      const backBtn = document.getElementById("btnBackHistory");
      if (backBtn) {
        backBtn.addEventListener("click", (e) => {
          if (document.referrer && document.referrer.includes(location.host)) {
            e.preventDefault();
            history.back();
          }
        });
      }
    }

    // Players & Lineup Builder
    const playersGrid = document.getElementById("playersGrid");
    if (playersGrid) {
      const rawPlayers = await loadTableOrJSON("gesj_players", "order=number.asc", "./data/players.json");
      const players = rawPlayers.filter((p) => p.status !== "archived");
      const renderPlayers = (pos) => {
        const list = pos === "ALL" ? players : players.filter((p) => p.pos === pos);
        playersGrid.innerHTML = list
          .map(
            (p) => `
          <article class="player-card reveal">
            <div class="player-photo">
              ${p.photo ? `<img src="${escHtml(p.photo)}" alt="${escHtml(p.name)}" />` : `<img src="./assets/img/escudo-gesj.png" alt="${escHtml(p.name)}" style="width:74px;height:74px;object-fit:contain;opacity:0.25;" />`}
              <span class="player-num-badge">${escHtml(p.number)}</span>
            </div>
            <div class="player-info">
              <span class="player-pos">${escHtml(p.pos)} • ${escHtml(p.role)}</span>
              <strong class="player-name">${escHtml(p.name)}</strong>
              ${p.age ? `<div class="player-extra">${escHtml(p.age)} anos • Pé ${escHtml(p.foot || "Direito")}</div>` : ""}
            </div>
          </article>`
          )
          .join("");
        observeReveals();
      };
      renderPlayers("ALL");

      document.querySelectorAll("[data-pos-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-pos-filter]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderPlayers(btn.dataset.posFilter);
        });
      });

      initLineupBuilder(players);
    }

    // Museum
    const museumGrid = document.getElementById("museumGrid");
    if (museumGrid) {
      const museum = await loadTableOrJSON("gesj_museum", "order=year.asc", "./data/museum.json");
      museumGrid.innerHTML = museum
        .map(
          (m) => `
        <article class="museum-card reveal">
          <img src="${escHtml(m.image)}" alt="${escHtml(m.title)}" />
          <div class="museum-info">
            <span>${escHtml(m.year)}</span>
            <h3>${escHtml(m.title)}</h3>
            <p>${escHtml(m.description || m.desc || "")}</p>
          </div>
        </article>`
        )
        .join("");
      museumGrid.querySelectorAll(".museum-card").forEach((card, i) => {
        card.addEventListener("click", () => {
          const item = museum[i];
          openLightbox(item.image, `MUSEU ALVINEGRO • ${item.year}`, item.title, item.description || item.desc || "");
        });
      });
    }

    // Links
    const linksList = document.getElementById("linksList");
    if (linksList) {
      const links = await loadJSON("./data/links.json", []);
      linksList.innerHTML = links
        .map((l) => {
          const target = l.external ? 'target="_blank" rel="noopener"' : "";
          return `
          <a class="link-item reveal" href="${escHtml(l.url)}" ${target}>
            <div>
              <strong>${escHtml(l.label)}</strong>
              <small>${escHtml(l.sub)}</small>
            </div>
            <span>→</span>
          </a>`;
        })
        .join("");
    }

    // Em Construção dynamic channel name
    const ucChannel = document.getElementById("ucChannel");
    if (ucChannel) {
      const param = new URLSearchParams(location.search).get("canal");
      if (param) ucChannel.textContent = param;
    }

    // Matches Page (/partidas) + Lightweight Supabase Realtime (updates live score & schedule without F5)
    let matchesCache = [];
    let currentMatchFilter = "ALL";
    let currentMatchQuery = "";

    function formatEventsLine(events, oppName) {
      if (!Array.isArray(events) || !events.length) return "";
      return events.map((ev) => {
        const side = ev.team === "opp" ? oppName : "São José";
        const icon = ev.type === "goal" ? "⚽" : ev.type === "yellow" ? "🟨" : "🟥";
        return `<span>${ev.minute ? escHtml(ev.minute) + "' " : ""}${icon} <strong>${escHtml(ev.note || side)}</strong> <small>(${escHtml(side)})</small></span>`;
      }).join("");
    }

    function renderMatchesPage(settingsCfg) {
      const featWrap = document.getElementById("featuredMatchWrap");
      const listsWrap = document.getElementById("matchesListsContainer");
      if (!featWrap || !listsWrap) return;

      // Pick featured match: 1st priority any LIVE match, else featured/first UPCOMING, else from settings
      let featured = matchesCache.find((m) => m.status === "live")
        || matchesCache.find((m) => m.is_featured && m.status !== "finished")
        || matchesCache.find((m) => m.status === "upcoming")
        || matchesCache[0];

      // Always keep live score/status synced with gesj_settings if settings is active & live or matches featured
      if (settingsCfg && settingsCfg.match_opponent_name && (!featured || settingsCfg.match_status === "live" || featured.is_featured)) {
        featured = {
          ...(featured || {}),
          competition: settingsCfg.match_competition || (featured && featured.competition) || "Brasileirão Série B",
          match_date: settingsCfg.match_date || (featured && featured.match_date) || "",
          venue: settingsCfg.match_venue || (featured && featured.venue) || "",
          home_away: settingsCfg.match_home_away || (featured && featured.home_away) || "CASA",
          status: settingsCfg.match_status || (featured && featured.status) || "upcoming",
          minute: settingsCfg.match_minute || (featured && featured.minute) || "",
          opponent_name: settingsCfg.match_opponent_name,
          opponent_logo: settingsCfg.match_opponent_logo || (featured && featured.opponent_logo) || "",
          gesj_score: settingsCfg.match_gesj_score ?? (featured ? featured.gesj_score : 0),
          opp_score: settingsCfg.match_opp_score ?? (featured ? featured.opp_score : 0),
          events: Array.isArray(settingsCfg.match_events) && settingsCfg.match_events.length ? settingsCfg.match_events : (featured ? featured.events : [])
        };
      }

      if (featured) {
        const isAway = (featured.home_away || "CASA").toUpperCase() === "FORA";
        const oppName = featured.opponent_name || "Adversário";
        const oppLogo = featured.opponent_logo || "./assets/img/escudo-gesj.png";
        const st = featured.status || "upcoming";
        const stText = st === "live" ? (featured.minute ? `AO VIVO • ${featured.minute}` : "AO VIVO AGORA") : st === "finished" ? "ENCERRADO" : "PRÓXIMO JOGO EM DESTAQUE";
        const leftTeam = isAway ? `<div class="fm-team"><img src="${escHtml(oppLogo)}" alt="${escHtml(oppName)}" /><strong>${escHtml(oppName)}</strong></div>` : `<div class="fm-team"><img src="./assets/img/escudo-gesj.png" alt="São José" /><strong>São José</strong></div>`;
        const rightTeam = isAway ? `<div class="fm-team"><img src="./assets/img/escudo-gesj.png" alt="São José" /><strong>São José</strong></div>` : `<div class="fm-team"><img src="${escHtml(oppLogo)}" alt="${escHtml(oppName)}" /><strong>${escHtml(oppName)}</strong></div>`;
        const lScore = isAway ? (featured.opp_score ?? 0) : (featured.gesj_score ?? 0);
        const rScore = isAway ? (featured.gesj_score ?? 0) : (featured.opp_score ?? 0);
        const evHtml = formatEventsLine(featured.events, oppName);

        featWrap.innerHTML = `
          <div class="featured-match-card reveal visible">
            <div class="featured-match-top">
              <div>
                <span class="micro" style="color:#fff;">${escHtml(featured.competition)}</span>
                <small style="color:var(--muted);">${escHtml(featured.match_date)} • ${escHtml(featured.venue)} (${escHtml((featured.home_away || "CASA").toUpperCase())})</small>
              </div>
              <span class="match-status-pill ${escHtml(st)}">${escHtml(stText)}</span>
            </div>
            <div class="featured-match-teams">
              ${leftTeam}
              <div style="display:flex; align-items:center; justify-content:center; gap:16px;">
                ${st !== "upcoming" ? `<span class="fm-score">${escHtml(lScore)}</span>` : ""}
                <span style="font-family:'Anton',sans-serif; font-size:24px; color:var(--muted);">×</span>
                ${st !== "upcoming" ? `<span class="fm-score">${escHtml(rScore)}</span>` : ""}
              </div>
              ${rightTeam}
            </div>
            ${evHtml ? `<div class="fm-events">${evHtml}</div>` : ""}
          </div>
        `;
      } else {
        featWrap.innerHTML = "";
      }

      // Filter + Search
      const q = currentMatchQuery.trim().toLowerCase();
      const filtered = matchesCache.filter((m) => {
        if (currentMatchFilter !== "ALL" && m.status !== currentMatchFilter) return false;
        if (!q) return true;
        const hay = `${m.opponent_name} ${m.competition} ${m.venue} ${m.match_date}`.toLowerCase();
        return hay.includes(q);
      });

      const liveList = filtered.filter((m) => m.status === "live");
      const upcomingList = filtered.filter((m) => m.status === "upcoming");
      const finishedList = filtered.filter((m) => m.status === "finished");

      const renderRowCard = (m, showScoreAndEvents) => {
        const isAway = (m.home_away || "CASA").toUpperCase() === "FORA";
        const oppName = m.opponent_name || "Adversário";
        const oppLogo = m.opponent_logo || "./assets/img/escudo-gesj.png";
        const gTeam = `<span class="match-row-team"><img src="./assets/img/escudo-gesj.png" alt="São José" /> São José</span>`;
        const oTeam = `<span class="match-row-team"><img src="${escHtml(oppLogo)}" alt="${escHtml(oppName)}" style="opacity:${m.opponent_logo ? "1" : "0.4"};" /> ${escHtml(oppName)}</span>`;
        const left = isAway ? oTeam : gTeam;
        const right = isAway ? gTeam : oTeam;
        const lScore = isAway ? m.opp_score : m.gesj_score;
        const rScore = isAway ? m.gesj_score : m.opp_score;
        const evHtml = showScoreAndEvents ? formatEventsLine(m.events, oppName) : "";

        return `
          <article class="match-row-card">
            <div>
              <div class="micro" style="font-size:10px;">${escHtml(m.competition)} • ${escHtml(m.match_date)} • ${escHtml(m.venue)} (${escHtml((m.home_away || "CASA").toUpperCase())})</div>
              <div class="match-row-teams">
                ${left}
                ${showScoreAndEvents ? `<span class="match-row-score">${escHtml(lScore ?? 0)} × ${escHtml(rScore ?? 0)}</span>` : `<span style="color:var(--muted); font-weight:700;">×</span>`}
                ${right}
              </div>
              ${evHtml ? `<div class="match-row-events">${evHtml}</div>` : ""}
            </div>
            <div>
              <span class="match-status-pill ${escHtml(m.status)}">${m.status === "live" ? "AO VIVO" : m.status === "finished" ? "ENCERRADO" : "PRÓXIMO"}</span>
            </div>
          </article>`;
      };

      let html = "";
      if (liveList.length) {
        html += `<h2 style="font-family:'Anton',sans-serif; font-size:32px; margin:16px 0 14px; text-transform:uppercase;">Em Andamento</h2>`;
        html += `<div class="matches-list" style="margin-bottom:34px;">${liveList.map((m) => renderRowCard(m, true)).join("")}</div>`;
      }
      if (upcomingList.length) {
        html += `<h2 style="font-family:'Anton',sans-serif; font-size:32px; margin:16px 0 14px; text-transform:uppercase;">Próximos Jogos</h2>`;
        html += `<div class="matches-list" style="margin-bottom:34px;">${upcomingList.map((m) => renderRowCard(m, false)).join("")}</div>`;
      }
      if (finishedList.length) {
        html += `<h2 style="font-family:'Anton',sans-serif; font-size:32px; margin:16px 0 14px; text-transform:uppercase;">Jogos Anteriores</h2>`;
        html += `<div class="matches-list">${finishedList.map((m) => renderRowCard(m, true)).join("")}</div>`;
      }
      if (!html) {
        html = `<p style="color:var(--muted);">Nenhuma partida encontrada para essa busca.</p>`;
      }
      listsWrap.innerHTML = html;
    }

    const matchesContainer = document.getElementById("matchesListsContainer");
    if (matchesContainer) {
      matchesCache = await loadTableOrJSON("gesj_matches", "order=sort_order.asc,id.desc", "./data/matches.json");
      renderMatchesPage(cfg);

      const searchInput = document.getElementById("matchSearchInput");
      if (searchInput) {
        searchInput.addEventListener("input", () => {
          currentMatchQuery = searchInput.value;
          renderMatchesPage(cfg);
        });
      }
      document.querySelectorAll("[data-match-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-match-filter]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentMatchFilter = btn.dataset.matchFilter;
          renderMatchesPage(cfg);
        });
      });
    }

    // Lightweight Supabase Realtime (Home Match Bar & Partidas auto-update without reload)
    const sbUrl = window.GESJ_SUPABASE_URL;
    const sbKey = window.GESJ_SUPABASE_ANON_KEY;
    if (sbUrl && sbKey && window.supabase && (document.getElementById("matchBar") || document.getElementById("matchesListsContainer"))) {
      try {
        const sbLive = window.supabase.createClient(sbUrl, sbKey);
        const ch = sbLive.channel("gesj-live-updates");
        ch.on("postgres_changes", { event: "*", schema: "public", table: "gesj_settings" }, (payload) => {
          if (payload.new) {
            renderMatchBar(payload.new);
            if (document.getElementById("matchesListsContainer")) renderMatchesPage(payload.new);
          }
        });
        ch.on("postgres_changes", { event: "*", schema: "public", table: "gesj_matches" }, async () => {
          if (document.getElementById("matchesListsContainer")) {
            matchesCache = await loadTableOrJSON("gesj_matches", "order=sort_order.asc,id.desc", "./data/matches.json");
            renderMatchesPage(cfg);
          }
        });
        ch.subscribe();
      } catch (_) {}
    }

    observeReveals();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
