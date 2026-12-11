
(() => {
  const start = () => {
    const body = document.body;
    if (!body || body.dataset.globalFeatures === "ready") return;
    body.dataset.globalFeatures = "ready";

    // Restore the visitor's selected theme.
    let dark = false;
    try { dark = localStorage.getItem("ritul-theme") === "dark"; } catch(e) {}
    const applyTheme = () => {
      body.classList.toggle("global-dark", dark);
      const b = document.getElementById("global-theme-toggle");
      if (b) {
        b.textContent = dark ? "Light mode" : "Dark mode";
        b.setAttribute("aria-pressed", String(dark));
      }
    };

    // Live Indian date and time.
    const updateClock = () => {
      const now = new Date();
      const date = new Intl.DateTimeFormat("en-IN", {
        timeZone:"Asia/Kolkata", weekday:"short", day:"2-digit",
        month:"short", year:"numeric"
      }).format(now);
      const time = new Intl.DateTimeFormat("en-IN", {
        timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit",
        second:"2-digit", hour12:true
      }).format(now);
      const d = document.getElementById("global-date");
      const t = document.getElementById("global-time");
      if (d) d.textContent = date;
      if (t) t.textContent = time + " IST";
    };

    // Add controls to the existing header without replacing its navigation.
    const nav = document.querySelector("header nav");
    if (nav && !document.querySelector(".global-tools")) {
      const tools = document.createElement("div");
      tools.className = "global-tools";
      tools.innerHTML =
        '<button class="global-tool-btn" id="global-search-open" type="button">Search</button>' +
        '<button class="global-tool-btn" id="global-theme-toggle" type="button">Dark mode</button>' +
        '<div class="global-clock" aria-label="India date and time">' +
        '<span id="global-date"></span><span id="global-time"></span></div>';
      nav.insertAdjacentElement("afterend", tools);
    }

    // Search dialog.
    if (!document.getElementById("global-search-panel")) {
      const panel = document.createElement("div");
      panel.className = "global-search-panel";
      panel.id = "global-search-panel";
      panel.innerHTML =
        '<div class="global-search-box" role="dialog" aria-modal="true" aria-label="Website search">' +
        '<div class="global-search-top">' +
        '<input class="global-search-input" id="global-search-input" type="search" placeholder="Search this website..." aria-label="Search this website">' +
        '<button class="global-search-close" id="global-search-close" type="button" aria-label="Close search">✕</button>' +
        '</div><div class="global-search-results" id="global-search-results" aria-live="polite">' +
        '<div class="global-search-empty">Search across the website.</div></div></div>';
      body.appendChild(panel);
    }

    const panel = document.getElementById("global-search-panel");
    const input = document.getElementById("global-search-input");
    const results = document.getElementById("global-search-results");

    const openSearch = () => {
      panel.classList.add("open");
      input.focus();
    };
    const closeSearch = () => panel.classList.remove("open");

    document.getElementById("global-search-open")?.addEventListener("click", openSearch);
    document.getElementById("global-search-close")?.addEventListener("click", closeSearch);
    panel.addEventListener("click", e => { if (e.target === panel) closeSearch(); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") closeSearch();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); openSearch();
      }
    });

    input.addEventListener("input", () => {
      const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      results.replaceChildren();
      if (!words.length) {
        results.innerHTML = '<div class="global-search-empty">Type a topic, title or keyword.</div>';
        return;
      }
      const index = window.SITE_SEARCH_INDEX || [];
      const found = index.map(item => {
        const text = (item.title + " " + item.text).toLowerCase();
        const score = words.reduce((n, w) => n + (text.includes(w) ? 1 : 0), 0);
        return {item, score};
      }).filter(x => x.score === words.length).sort((a,b) => b.score-a.score);

      if (!found.length) {
        results.innerHTML = '<div class="global-search-empty">No matching page found. Try different keywords.</div>';
        return;
      }
      found.forEach(({item}) => {
        const a = document.createElement("a");
        a.className = "global-search-result";
        a.href = item.url;
        const strong = document.createElement("strong");
        strong.textContent = item.page + " — " + item.title;
        const small = document.createElement("small");
        const text = item.text;
        const first = text.toLowerCase().indexOf(words[0]);
        small.textContent = first >= 0
          ? "…" + text.slice(Math.max(0, first-75), first+190) + "…"
          : text.slice(0, 220);
        a.append(strong, small);
        a.addEventListener("click", closeSearch);
        results.appendChild(a);
      });
    });

    document.getElementById("global-theme-toggle")?.addEventListener("click", () => {
      dark = !dark;
      try { localStorage.setItem("ritul-theme", dark ? "dark" : "light"); } catch(e) {}
      applyTheme();
    });

    applyTheme();
    updateClock();
    setInterval(updateClock, 1000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {once:true});
  } else start();
})();
