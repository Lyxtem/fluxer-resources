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

  function setCrumbs(label, parent) {
    crumbs.innerHTML = '<a class="home" href="#/acerca" aria-label="Inicio">⌂</a>' +
      (parent ? '<span class="sep">›</span><span class="crumb-parent">' + esc(parent) + "</span>" : "") +
      '<span class="sep">›</span><span class="pill">' + esc(label) + "</span>";
  }

  function slugify(t) {
    return norm(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  /* Todos los recursos: formato wiki, encabezado + bloque citado */
  function resourceHtml(r, withCat) {
    var c = catById(r.category);
    return '<section class="resource resource-entry">' +
      '<h2 id="' + slugify(r.title) + '">' + esc(r.title) + "</h2>" +
      '<blockquote class="resource-quote">' +
      "<p><strong>Descripción:</strong> " + esc(r.desc) + "</p>" +
      '<p><strong>Enlace:</strong> <a href="' + esc(r.url) +
      '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + "</a></p>" +
      "<p><strong>Tipo:</strong> " + esc(r.kind) + "</p>" +
      (withCat && c ? '<p><strong>Categoría:</strong> <a href="#/' + c.id + '">' + esc(c.name) + "</a></p>" : "") +
      "</blockquote></section>";
  }


  /* Insignias: tabla título / insignia / obtenible / cómo se gana / flag */
  function badgeTableHtml(items) {
    var rows = items.map(function (r) {
      var art = r.img
        ? '<img class="badge-art" src="' + esc(r.img) + '" alt="Insignia ' + esc(r.title) + '" loading="lazy">'
        : '<span class="badge-caption">' + esc(r.caption || "—") + "</span>";
      return "<tr><td>" + esc(r.title) + '</td><td class="badge-cell">' + art +
        '</td><td class="badge-obt">' + esc(r.obtainable) + "</td><td>" + esc(r.desc) +
        ' <a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">Fuente ↗</a></td><td class="badge-flag">' +
        esc(r.flag) + "</td></tr>";
    }).join("");
    return '<h2 id="insignias-generales">Insignias generales</h2>' +
      '<div class="table-wrap"><table class="badge-table"><thead><tr>' +
      "<th>Título</th><th>Insignia</th><th>Obtenible</th><th>Cómo se gana</th><th>Flag</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<p class="badge-note">Las flags son los bits públicos de la cuenta según la ' +
      '<a href="https://docs.fluxer.com/http-api/users/" target="_blank" rel="noopener noreferrer">documentación oficial</a>; ' +
      "donde no consta un bit, la tabla dice desconocido en vez de inventarlo. " +
      "Todas las insignias se pueden ocultar desde el perfil.</p>";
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
    setCrumbs(c.name, "Recursos");
    var items = window.RESOURCES.filter(function (r) { return r.category === c.id; });
    page.innerHTML =
      "<h1>" + (c.id === "servidores" ? "Servidores oficiales de Fluxer" : esc(c.name)) + "</h1>" +
      '<p class="lede">' + esc(c.blurb) + "</p>" +
      (c.id === "insignias"
        ? badgeTableHtml(items)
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
      '<p class="lede">Resultados para «' + esc(term) + "»: " + items.length +
      (items.length === 1 ? " recurso encontrado." : " recursos encontrados.") + "</p>" +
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
