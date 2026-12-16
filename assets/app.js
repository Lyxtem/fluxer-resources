(function () {
  var q = document.getElementById("q");
  var page = document.getElementById("page");
  var crumbs = document.getElementById("crumbs");
  var sideNav = document.getElementById("sideNav");
  var tocNav = document.getElementById("tocNav");
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var groupOpen = true;
  var tocObserver = null;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function catById(id) {
    return window.CATEGORIES.filter(function (c) { return c.id === id; })[0];
  }
  function countIn(id) {
    return window.RESOURCES.filter(function (r) { return r.category === id; }).length;
  }

  /* ---------- Sidebar ---------- */
  function buildSidebar(activeId) {
    var html = '<a class="side-link' + (activeId === "acerca" ? " active" : "") +
      '" href="#/acerca">Acerca de</a>';
    html += '<div class="side-group' + (groupOpen ? "" : " closed") +
      '"><button class="side-group-head" id="groupHead" aria-expanded="' + groupOpen + '">' +
      "<span>Recursos</span><span class=\"chev\">▾</span></button>" +
      '<div class="side-items-wrap"><div class="side-items">';
    window.CATEGORIES.forEach(function (c) {
      html += '<a class="side-link' + (activeId === c.id ? " active" : "") +
        '" href="#/' + c.id + '">' + esc(c.name) +
        '<span class="side-count">' + countIn(c.id) + "</span></a>";
    });
    html += "</div></div></div>";
    html += '<a class="side-link' + (activeId === "contribuir" ? " active" : "") +
      '" href="#/contribuir" style="margin-top:14px">Contribuir</a>';
    sideNav.innerHTML = html;
    var head = document.getElementById("groupHead");
    head.addEventListener("click", function () {
      groupOpen = !groupOpen;
      head.parentElement.classList.toggle("closed", !groupOpen);
      head.setAttribute("aria-expanded", String(groupOpen));
    });
  }

  /* ---------- TOC ---------- */
  function buildToc() {
    if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
    var heads = page.querySelectorAll("h2[id], h3[id]");
    if (!heads.length) { tocNav.innerHTML = ""; return; }
    var html = "";
    Array.prototype.forEach.call(heads, function (h) {
      html += '<a href="#' + h.id + '" data-target="' + h.id + '"' +
        (h.tagName === "H3" ? ' class="sub"' : "") + ">" + esc(h.textContent) + "</a>";
    });
    tocNav.innerHTML = html;
    Array.prototype.forEach.call(tocNav.children, function (a, i) {
      a.style.animationDelay = Math.min(i * 40, 280) + "ms";
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var el = document.getElementById(a.dataset.target);
        if (el) el.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
      });
    });
    if ("IntersectionObserver" in window) {
      tocObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          Array.prototype.forEach.call(tocNav.children, function (a) {
            a.classList.toggle("current", a.dataset.target === en.target.id);
          });
        });
      }, { rootMargin: "-80px 0px -70% 0px" });
      Array.prototype.forEach.call(heads, function (h) { tocObserver.observe(h); });
    }
  }

  /* Entrada de página en cascada; búsqueda más rápida */
  function animatePage(searching) {
    Array.prototype.forEach.call(page.querySelectorAll(".resource"), function (el, i) {
      el.style.setProperty("--d", Math.min(i * 55, 440) + "ms");
    });
    page.classList.remove("page-enter", "search-enter");
    void page.offsetWidth;
    page.classList.add(searching ? "search-enter" : "page-enter");
  }

  function setCrumbs(label) {
    crumbs.innerHTML = '<a class="home" href="#/acerca" aria-label="Inicio">⌂</a>' +
      '<span class="sep">›</span><span class="pill">' + esc(label) + "</span>";
  }

  var SERVER_ICONS = {
    campfire: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M24 4c3 6.5 9 9.5 9 17.5a9 9 0 1 1-18 0C15 14.5 21 11 24 4Z"/>' +
      '<path d="M24 17c2 3 4 4.2 4 7a4 4 0 1 1-8 0c0-2.8 2-4 4-7Z"/>' +
      '<path d="m11 41 26-6M11 35l26 6"/></svg>',
    gear: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="24" cy="24" r="6.5"/><circle cx="24" cy="24" r="13"/>' +
      '<path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/></svg>',
    flask: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M19 5h10M21.5 5v12.5L11 38.5A3.5 3.5 0 0 0 14.2 43h19.6A3.5 3.5 0 0 0 37 38.5L26.5 17.5V5"/>' +
      '<path d="M16.5 30h15"/><circle cx="21" cy="36" r="1.4" fill="currentColor" stroke="none"/>' +
      '<circle cx="28" cy="34" r="1.1" fill="currentColor" stroke="none"/></svg>'
  };
  var VERIFIED_BADGE = '<svg class="verified" viewBox="0 0 24 24" aria-label="Servidor oficial verificado" role="img">' +
    '<circle cx="12" cy="12" r="10" fill="#3b82f6"/>' +
    '<path d="m8.2 12.4 2.5 2.5 5-5.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function serverCardHtml(r, withCat) {
    var c = catById(r.category);
    return '<section class="resource server-card">' +
      '<div class="server-banner" aria-hidden="true"><span class="server-mark">' +
      '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round">' +
      '<path d="M8 18c5-5 11-5 16 0s11 5 16 0"/><path d="M8 30c5-5 11-5 16 0s11 5 16 0"/></svg></span>' +
      '<span class="server-wordmark">Fluxer</span></div>' +
      '<div class="server-icon">' + (SERVER_ICONS[r.icon] || "") + "</div>" +
      '<div class="server-body"><h3><a href="' + esc(r.url) +
      '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + "</a>" + VERIFIED_BADGE +
      '<span class="badge ' + norm(r.kind) + '">' + esc(r.kind) + "</span></h3>" +
      "<p>" + esc(r.desc) + "</p>" +
      (withCat && c ? '<p class="server-cat"><a href="#/' + c.id + '">' + esc(c.name) + "</a></p>" : "") +
      "</div>" +
      '<div class="server-stats"><span><i class="dot online"></i>' + esc(r.online) + " en línea</span>" +
      '<span><i class="dot"></i>' + esc(r.members) + " miembros</span>" +
      '<a class="server-join" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">Unirse ↗</a></div>' +
      "</section>";
  }

  function resourceHtml(r, withCat) {
    if (r.type === "server") return serverCardHtml(r, withCat);
    var c = catById(r.category);
    return '<section class="resource"><h3><a href="' + esc(r.url) +
      '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + "</a>" +
      '<span class="badge ' + norm(r.kind) + '">' + esc(r.kind) + "</span></h3>" +
      "<p>" + esc(r.desc) + "</p>" +
      (withCat && c ? '<p><a href="#/' + c.id + '">' + esc(c.name) + "</a></p>" : "") +
      '<p><a class="go" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">Abrir recurso ↗</a></p>' +
      '<div class="tags">' + r.tags.map(function (t) {
        return "<span>" + esc(t) + "</span>";
      }).join("") + "</div></section>";
  }

  /* ---------- Pages ---------- */
  function renderAbout() {
    setCrumbs("Acerca de");
    var total = window.RESOURCES.length;
    page.innerHTML =
      "<h1>Acerca de</h1>" +
      '<h2 id="bienvenida">Bienvenido a Fluxer Resources</h2>' +
      '<p class="lede">Esta wiki reúne en un solo lugar los recursos útiles de Fluxer: ' +
      "desde lo básico para quien llega por primera vez hasta guías de bots, herramientas " +
      "de la comunidad, self-hosting y moderación.</p>" +
      '<h2 id="que-es">¿Qué es esto?</h2>' +
      "<p>El proyecto lo creó <span class=\"creator\"><img class=\"avatar\" src=\"assets/avatar-lyxtem.svg\" alt=\"Foto de Lyxtem\">Lyxtem</span> " +
      "porque faltaba una lista cuidada y fácil de consultar: los enlaces oficiales están " +
      "repartidos entre la web, la documentación y GitHub, y las herramientas de la " +
      "comunidad viven en sitios sueltos que cuesta encontrar.</p>" +
      "<p>Aquí cada recurso lleva una descripción breve, su enlace y una marca clara de " +
      "si es <strong>Oficial</strong> o de la <strong>Comunidad</strong>. Hoy la wiki " +
      "reúne " + total + " recursos en " + window.CATEGORIES.length + " categorías, " +
      "y crece con aportes.</p>" +
      '<h2 id="que-ves">¿Qué estás viendo?</h2>' +
      "<p>En el menú de la izquierda están las categorías. Dentro de cada una, los " +
      "recursos aparecen con su descripción y el enlace a la fuente. El buscador de " +
      "arriba, o con <strong>Ctrl + K</strong>, filtra toda la wiki al instante.</p>" +
      '<h2 id="aviso">Aviso</h2>' +
      '<div class="notice"><p><strong>Proyecto no oficial.</strong> Fluxer Resources es ' +
      "una wiki hecha por la comunidad. No está afiliada a Fluxer Platform AB ni " +
      "avalada por ella, y no se presenta como un canal oficial.</p>" +
      "<p>Fluxer y su logo son marcas de Fluxer Platform AB. Esta wiki solo enlaza " +
      "y resume recursos, siempre hacia su fuente.</p></div>" +
      '<h2 id="nota">Nota personal</h2>' +
      "<p>Si conoces un recurso que debería estar aquí, o ves un enlace caído, " +
      'propónlo en la página de <a href="#/contribuir">Contribuir</a>. ' +
      "La idea es simple: que nadie tenga que buscar en diez sitios lo que puede " +
      "estar en uno.</p>";
    buildToc();
  }

  function renderCategory(c) {
    setCrumbs(c.name);
    var items = window.RESOURCES.filter(function (r) { return r.category === c.id; });
    var isServers = c.id === "servidores";
    page.innerHTML =
      "<h1>" + esc(c.name) + "</h1>" +
      '<p class="lede">' + esc(c.blurb) + "</p>" +
      '<h2 id="recursos">Recursos</h2>' +
      (isServers
        ? '<div class="server-grid">' + items.map(function (r) { return resourceHtml(r, false); }).join("") + "</div>" +
          '<p class="server-note">Miembros y personas en línea según la captura compartida el 15 de diciembre de 2026; las cifras cambian con el tiempo.</p>'
        : items.map(function (r) { return resourceHtml(r, false); }).join(""));
    buildToc();
  }

  function renderContribute() {
    setCrumbs("Contribuir");
    page.innerHTML =
      "<h1>Contribuir</h1>" +
      '<h2 id="proponer">Proponer un recurso</h2>' +
      "<p>Esta wiki crece con aportes. Si conoces una guía, un bot o una herramienta " +
      "útil, propónla en el repositorio público con título, enlace, descripción corta " +
      "y categoría.</p>" +
      '<p><a class="go" href="https://github.com/Lyxtem/fluxer-resources/issues" ' +
      'target="_blank" rel="noopener noreferrer">Abrir una propuesta en GitHub ↗</a></p>' +
      '<h2 id="reglas">Reglas de la casa</h2>' +
      "<p>Los recursos oficiales enlazan siempre a la fuente de Fluxer Platform AB. " +
      "Los de la comunidad se marcan como tales y deben ser útiles, estar vivos y " +
      "no hacerse pasar por oficiales.</p>" +
      "<p>Nada de vitrinas: esta wiki es neutral y sirve a toda la comunidad de Fluxer.</p>";
    buildToc();
  }

  function renderSearch(term) {
    setCrumbs("Buscar");
    var t = norm(term);
    var items = window.RESOURCES.filter(function (r) {
      var c = catById(r.category);
      var hay = norm(r.title + " " + r.desc + " " + r.kind + " " +
        (c ? c.name : "") + " " + r.tags.join(" "));
      return t.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
    page.innerHTML =
      "<h1>Buscar</h1>" +
      '<h2 id="resultados">Resultados para «' + esc(term) + "»</h2>" +
      "<p>" + items.length + (items.length === 1 ? " recurso encontrado." : " recursos encontrados.") + "</p>" +
      (items.length
        ? items.map(function (r) { return resourceHtml(r, true); }).join("")
        : '<p class="empty">Nada coincide con esa búsqueda. Prueba con otra palabra.</p>');
    buildToc();
  }

  /* ---------- Routing ---------- */
  function route() {
    var hash = location.hash.replace(/^#\/?/, "");
    var term = q.value.trim();
    closeSidebar();
    if (term) {
      buildSidebar("");
      renderSearch(term);
      animatePage(true);
      return;
    }
    var c = catById(hash);
    if (c) {
      buildSidebar(c.id);
      renderCategory(c);
    } else if (hash === "contribuir") {
      buildSidebar("contribuir");
      renderContribute();
    } else {
      buildSidebar("acerca");
      renderAbout();
    }
    var topLinks = document.querySelectorAll(".topnav a");
    Array.prototype.forEach.call(topLinks, function (a) {
      a.classList.toggle("active",
        (hash === "contribuir") === (a.getAttribute("href") === "#/contribuir"));
    });
    animatePage(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  q.addEventListener("input", route);
  window.addEventListener("hashchange", function () {
    if (q.value.trim()) q.value = "";
    route();
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      q.focus();
      q.select();
    }
    if (e.key === "Escape") { q.blur(); closeSidebar(); }
  });

  /* ---------- Mobile sidebar ---------- */
  function closeSidebar() {
    sidebar.classList.remove("open");
    scrim.classList.remove("visible");
  }
  document.getElementById("menuBtn").addEventListener("click", function () {
    var open = sidebar.classList.toggle("open");
    scrim.classList.toggle("visible", open);
  });
  scrim.addEventListener("click", closeSidebar);

  route();
})();
