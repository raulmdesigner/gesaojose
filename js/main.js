(function () {
  // 1. Eagle + 3-Dots Animated Menu across all pages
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
      <svg class="eagle-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 22C16 14 26 16 32 24C38 16 48 14 56 22C49 26 43 30 38 36L32 52L26 36C21 30 15 26 8 22Z" fill="#ffffff"/>
        <path d="M29 14L32 8L35 14L32 20L29 14Z" fill="#ffffff"/>
      </svg>
      <span class="eagle-dots">⋮</span>
    `;
    navbar.appendChild(eagleBtn);

    const drawer = document.createElement("nav");
    drawer.id = "eagleDrawer";
    drawer.className = "eagle-drawer";
    drawer.innerHTML = `
      <a href="./">Início</a>
      <a href="./historia">História</a>
      <a href="./noticias">Notícias</a>
      <a href="./elenco">Elenco</a>
      <a href="./museu">Museu</a>
      <a href="./links">Links</a>
      <a href="./em-construcao?canal=Entre+em+Contato">Contato</a>
    `;
    document.body.appendChild(drawer);

    const rawPath = location.pathname.split("/").pop() || "";
    const cleanCurrent = rawPath.replace(/\.html$/, "") || "index";
    drawer.querySelectorAll("a").forEach((a) => {
      const href = (a.getAttribute("href") || "").replace(/^\.\//, "").replace(/\.html$/, "") || "index";
      if (href === cleanCurrent) a.classList.add("active");
      a.addEventListener("click", () => {
        eagleBtn.classList.remove("flying");
        drawer.classList.remove("open");
      });
    });

    eagleBtn.addEventListener("click", () => {
      const opening = !drawer.classList.contains("open");
      eagleBtn.classList.toggle("flying", opening);
      drawer.classList.toggle("open", opening);
    });
  }

  // 3. Page Transition Overlay with GESJ Logo (fixes bfcache back-button stuck bug)
  const transitionEl = document.createElement("div");
  transitionEl.className = "page-transition";
  transitionEl.innerHTML = `<img src="./assets/img/escudo-gesj.png" class="pt-logo" alt="" />`;
  document.body.appendChild(transitionEl);
  const ptLogo = transitionEl.querySelector(".pt-logo");

  function resetTransitionOverlay() {
    transitionEl.classList.remove("active", "zoom-out");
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

  // If arriving from a transition, run super-zoom & fade-out after load
  if (sessionStorage.getItem("gesj_transitioning") === "1") {
    sessionStorage.removeItem("gesj_transitioning");
    ptLogo.style.left = "50%";
    ptLogo.style.top = "50%";
    transitionEl.classList.add("active");
    window.addEventListener("load", () => {
      setTimeout(() => {
        transitionEl.classList.add("zoom-out");
        setTimeout(resetTransitionOverlay, 340);
      }, 60);
    }, { once: true });
    // Safety fallback in case load already fired
    setTimeout(() => {
      if (transitionEl.classList.contains("active")) {
        transitionEl.classList.add("zoom-out");
        setTimeout(resetTransitionOverlay, 340);
      }
    }, 350);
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
      }, 340);
    });
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http") || link.target === "_blank") return;
    e.preventDefault();
    navigateWithTransition(href, link);
  });

  // 4. Lightweight Scroll Reveal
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

  // Museum Lightbox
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
            <p id="modalDesc" style="color:#d4d4d8; font-size:15px; line-height:1.6;"></p>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector(".modal-close").addEventListener("click", () => modal.classList.remove("open"));
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    }
    document.getElementById("modalImg").src = img;
    document.getElementById("modalMeta").textContent = meta;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalDesc").textContent = desc;
    modal.classList.add("open");
  }

  // Tactical Pitch Builder ("Monte seu Alvinegro" — Selemengo card style, well spaced)
  const FORMATIONS = {
    "4-3-3": [
      { label: "GOL", x: 50, y: 85 },
      { label: "LE",  x: 15, y: 66 }, { label: "ZAG", x: 38, y: 69 }, { label: "ZAG", x: 62, y: 69 }, { label: "LD", x: 85, y: 66 },
      { label: "VOL", x: 50, y: 49 }, { label: "MEI", x: 25, y: 41 }, { label: "MEI", x: 75, y: 41 },
      { label: "PE",  x: 19, y: 18 }, { label: "ATA", x: 50, y: 14 }, { label: "PD", x: 81, y: 18 }
    ],
    "4-4-2": [
      { label: "GOL", x: 50, y: 85 },
      { label: "LE",  x: 15, y: 66 }, { label: "ZAG", x: 38, y: 69 }, { label: "ZAG", x: 62, y: 69 }, { label: "LD", x: 85, y: 66 },
      { label: "ME",  x: 16, y: 43 }, { label: "VOL", x: 39, y: 48 }, { label: "VOL", x: 61, y: 48 }, { label: "MD", x: 84, y: 43 },
      { label: "ATA", x: 34, y: 18 }, { label: "ATA", x: 66, y: 18 }
    ],
    "3-5-2": [
      { label: "GOL", x: 50, y: 85 },
      { label: "ZAG", x: 24, y: 68 }, { label: "ZAG", x: 50, y: 71 }, { label: "ZAG", x: 76, y: 68 },
      { label: "ALA", x: 14, y: 44 }, { label: "VOL", x: 35, y: 49 }, { label: "MEI", x: 50, y: 36 }, { label: "VOL", x: 65, y: 49 }, { label: "ALA", x: 86, y: 44 },
      { label: "ATA", x: 34, y: 17 }, { label: "ATA", x: 66, y: 17 }
    ]
  };

  function initLineupBuilder(players) {
    const pitchEl = document.getElementById("tacticalPitch");
    const benchEl = document.getElementById("benchList");
    const formSelect = document.getElementById("formationSelect");
    const clearBtn = document.getElementById("btnClearLineup");
    if (!pitchEl || !benchEl || !formSelect) return;

    let currentFormation = "4-3-3";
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
          ? (assigned.photo
              ? `<img src="${assigned.photo}" alt="${assigned.name}" />`
              : `<img src="./assets/img/escudo-gesj.png" alt="${assigned.name}" style="width:36px;height:36px;object-fit:contain;opacity:0.75;" />`)
          : `<span class="slot-plus">+</span>`;
        btn.innerHTML = `
          <span class="slot-card">${photoHtml}</span>
          <span class="slot-label">${assigned ? assigned.name : slot.label}</span>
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
          <span><strong>#${p.number}</strong> ${p.name}</span>
          <span class="micro" style="font-size:10px;">${p.pos}</span>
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

  async function applySettingsAndVisit() {
    const url = window.GESJ_SUPABASE_URL;
    const key = window.GESJ_SUPABASE_ANON_KEY;
    if (!url || !key) {
      // Wire default match details modal even without Supabase
      const btnDet = document.getElementById("btnMatchDetails");
      if (btnDet) {
        btnDet.addEventListener("click", () => {
          openLightbox("./assets/img/hero-2026.jpg", "PRÓXIMO JOGO • SÉRIE B 2027", "Grêmio Esportivo São José × Adversário FC", "Estreia oficial na Série B 2027. Em breve mais informações.");
        });
      }
      return;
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
      if (!res.ok) return;
      const rows = await res.json();
      const cfg = rows && rows[0];
      if (!cfg) return;

      if (cfg.bg_color) document.documentElement.style.setProperty("--bg", cfg.bg_color);
      if (cfg.text_color) document.documentElement.style.setProperty("--text", cfg.text_color);
      if (cfg.animations_enabled === false) {
        document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
      }

      if (cfg.hero_kicker && document.getElementById("heroKicker")) document.getElementById("heroKicker").textContent = cfg.hero_kicker;
      if (cfg.hero_pretitle && document.getElementById("heroPretitle")) document.getElementById("heroPretitle").textContent = cfg.hero_pretitle;
      if (cfg.hero_title && document.getElementById("heroTitle")) document.getElementById("heroTitle").textContent = cfg.hero_title;

      const mt = document.getElementById("marqueeTrack");
      if (mt && cfg.marquee_text) {
        const parts = cfg.marquee_text.split("•").map(s => `<span>${s.trim()}</span>`).join('<span class="dot">•</span>');
        mt.innerHTML = parts + '<span class="dot">•</span>' + parts;
      }

      const mb = document.getElementById("matchBar");
      if (mb) {
        mb.classList.toggle("visible", cfg.match_enabled !== false);
        if (cfg.match_competition) document.getElementById("mbComp").textContent = cfg.match_competition;
        document.getElementById("mbInfo").textContent = `${cfg.match_date || ""} • ${cfg.match_venue || ""} (${cfg.match_home_away || "CASA"})`;
        document.getElementById("mbOppName").textContent = cfg.match_opponent_name || "Adversário";
        if (cfg.match_opponent_logo) {
          const ol = document.getElementById("mbOppLogo");
          ol.src = cfg.match_opponent_logo;
          ol.style.opacity = "1";
        }
        const isUpcoming = cfg.match_status === "upcoming";
        document.getElementById("mbScoreHome").textContent = isUpcoming ? "" : (cfg.match_gesj_score ?? 0);
        document.getElementById("mbScoreAway").textContent = isUpcoming ? "" : (cfg.match_opp_score ?? 0);
        const pill = document.getElementById("mbStatus");
        pill.className = "match-status-pill " + (cfg.match_status || "upcoming");
        pill.textContent = cfg.match_status === "live" ? "AO VIVO" : (cfg.match_status === "finished" ? "ENCERRADO" : "VS");

        const btnDet = document.getElementById("btnMatchDetails");
        if (btnDet) {
          btnDet.onclick = () => {
            openLightbox("./assets/img/hero-2026.jpg", `${cfg.match_competition} • ${cfg.match_date}`, `São José × ${cfg.match_opponent_name}`, cfg.match_details || "");
          };
        }
      }
    } catch (_) {}
  }

  async function init() {
    await applySettingsAndVisit();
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
            <img src="${n.image}" alt="${n.title}" />
            <div class="news-body">
              <div>
                <div class="news-meta">${n.tag} • ${n.date}</div>
                <h3>${n.title}</h3>
                <p>${n.summary}</p>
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
        document.getElementById("artBody").innerHTML = `
          <p>${item.summary}</p>
          ${item.body ? `<p>${item.body}</p>` : `<p>O Grêmio Esportivo São José segue firme em sua preparação para a temporada 2027 na Série B do Campeonato Brasileiro. A diretoria e a comissão técnica trabalham diariamente para honrar a camisa alvinegra desde 1967.</p>`}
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
              ${p.photo ? `<img src="${p.photo}" alt="${p.name}" />` : `<img src="./assets/img/escudo-gesj.png" alt="${p.name}" style="width:74px;height:74px;object-fit:contain;opacity:0.25;" />`}
              <span class="player-num-badge">${p.number}</span>
            </div>
            <div class="player-info">
              <span class="player-pos">${p.pos} • ${p.role}</span>
              <strong class="player-name">${p.name}</strong>
              ${p.age ? `<div class="player-extra">${p.age} anos • Pé ${p.foot || "Direito"}</div>` : ""}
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
          <img src="${m.image}" alt="${m.title}" />
          <div class="museum-info">
            <span>${m.year}</span>
            <h3>${m.title}</h3>
            <p>${m.description || m.desc || ""}</p>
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
          <a class="link-item reveal" href="${l.url}" ${target}>
            <div>
              <strong>${l.label}</strong>
              <small>${l.sub}</small>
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

    observeReveals();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
