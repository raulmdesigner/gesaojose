(function () {
  // Mobile menu toggle
  const toggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  // Scroll reveal animation
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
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

  async function init() {
    const news = await loadJSON("./data/news.json", []);
    const players = await loadJSON("./data/players.json", []);
    const museum = await loadJSON("./data/museum.json", []);
    const links = await loadJSON("./data/links.json", []);

    const newsGrid = document.getElementById("newsGrid");
    if (newsGrid) {
      newsGrid.innerHTML = news
        .map(
          (n) => `
        <article class="news-card reveal">
          <img src="${n.image}" alt="${n.title}" />
          <div class="news-body">
            <div class="news-meta">${n.tag} • ${n.date}</div>
            <h3>${n.title}</h3>
            <p>${n.summary}</p>
          </div>
        </article>`
        )
        .join("");
    }

    const playersGrid = document.getElementById("playersGrid");
    if (playersGrid) {
      playersGrid.innerHTML = players
        .map(
          (p) => `
        <article class="player-card reveal">
          <span class="player-num">${p.number}</span>
          <span class="player-pos">${p.pos} • ${p.role}</span>
          <strong class="player-name">${p.name}</strong>
        </article>`
        )
        .join("");
    }

    const museumGrid = document.getElementById("museumGrid");
    if (museumGrid) {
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
    }

    const linksList = document.getElementById("linksList");
    if (linksList) {
      linksList.innerHTML = links
        .map(
          (l) => `
        <a class="link-item reveal" href="${l.url}" target="_blank" rel="noopener">
          <div>
            <strong>${l.label}</strong>
            <small>${l.sub}</small>
          </div>
          <span>→</span>
        </a>`
        )
        .join("");
    }

    observeReveals();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
