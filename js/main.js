(function () {
  // Mobile menu
  const toggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  // Highlight active nav item
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === current || (current === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  // Scroll reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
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

  // Modal / Lightbox
  function ensureModal() {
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
    return modal;
  }

  function openModal(img, meta, title, desc) {
    const modal = ensureModal();
    document.getElementById("modalImg").src = img;
    document.getElementById("modalMeta").textContent = meta;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalDesc").textContent = desc;
    modal.classList.add("open");
  }

  async function init() {
    // 1. News (home preview or full page with filter)
    const newsGrid = document.getElementById("newsGrid");
    if (newsGrid) {
      const news = await loadJSON("./data/news.json", []);
      const limit = Number(newsGrid.dataset.limit) || news.length;
      const renderNews = (tag) => {
        const list = (tag === "ALL" ? news : news.filter((n) => n.tag === tag)).slice(0, limit);
        newsGrid.innerHTML = list
          .map(
            (n) => `
          <article class="news-card reveal" data-id="${n.id}">
            <img src="${n.image}" alt="${n.title}" />
            <div class="news-body">
              <div class="news-meta">${n.tag} • ${n.date}</div>
              <h3>${n.title}</h3>
              <p>${n.summary}</p>
            </div>
          </article>`
          )
          .join("");
        newsGrid.querySelectorAll(".news-card").forEach((card, i) => {
          card.addEventListener("click", () => {
            const item = list[i];
            openModal(item.image, `${item.tag} • ${item.date}`, item.title, item.summary);
          });
        });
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

    // 2. Players (with position filter)
    const playersGrid = document.getElementById("playersGrid");
    if (playersGrid) {
      const players = await loadJSON("./data/players.json", []);
      const limit = Number(playersGrid.dataset.limit) || players.length;
      const renderPlayers = (pos) => {
        const list = (pos === "ALL" ? players : players.filter((p) => p.pos === pos)).slice(0, limit);
        playersGrid.innerHTML = list
          .map(
            (p) => `
          <article class="player-card reveal">
            <span class="player-num">${p.number}</span>
            <span class="player-pos">${p.pos} • ${p.role}</span>
            <strong class="player-name">${p.name}</strong>
            ${p.age ? `<div class="player-extra">${p.age} anos • Pé ${p.foot || "Direito"}</div>` : ""}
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
    }

    // 3. Museum (with lightbox)
    const museumGrid = document.getElementById("museumGrid");
    if (museumGrid) {
      const museum = await loadJSON("./data/museum.json", []);
      museumGrid.innerHTML = museum
        .map(
          (m) => `
        <article class="museum-card reveal">
          <img src="${m.image}" alt="${m.title}" />
          <div class="museum-info">
            <span>${m.year}</span>
            <h3>${m.title}</h3>
            <p>${m.desc}</p>
          </div>
        </article>`
        )
        .join("");
      museumGrid.querySelectorAll(".museum-card").forEach((card, i) => {
        card.addEventListener("click", () => {
          const item = museum[i];
          openModal(item.image, `MUSEU ALVINEGRO • ${item.year}`, item.title, item.desc);
        });
      });
    }

    // 4. Links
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

    // 5. Em Construção dynamic channel name
    const ucChannel = document.getElementById("ucChannel");
    if (ucChannel) {
      const param = new URLSearchParams(location.search).get("canal");
      if (param) ucChannel.textContent = param;
    }

    observeReveals();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
