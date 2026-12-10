(function () {
  // 1. Mobile menu
  const toggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  // 2. Highlight active nav link (supporting clean URLs without .html)
  const rawPath = location.pathname.split("/").pop() || "";
  const cleanCurrent = rawPath.replace(/\.html$/, "") || "index";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = (a.getAttribute("href") || "").replace(/^\.\//, "").replace(/\.html$/, "") || "index";
    if (href === cleanCurrent) a.classList.add("active");
  });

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

  async function init() {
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
      const players = await loadTableOrJSON("gesj_players", "order=number.asc", "./data/players.json");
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
