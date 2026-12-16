(function () {
  var q = document.getElementById("q");
  var chips = document.getElementById("chips");
  var results = document.getElementById("results");
  var empty = document.getElementById("empty");
  var count = document.getElementById("count");
  var active = "todas";

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var all = document.createElement("button");
  all.className = "chip active";
  all.textContent = "Todas";
  all.dataset.id = "todas";
  chips.appendChild(all);
  window.CATEGORIES.forEach(function (c) {
    var b = document.createElement("button");
    b.className = "chip";
    b.textContent = c.icon + " " + c.name;
    b.dataset.id = c.id;
    chips.appendChild(b);
  });
  chips.addEventListener("click", function (e) {
    if (!e.target.dataset.id) return;
    active = e.target.dataset.id;
    Array.prototype.forEach.call(chips.children, function (b) {
      b.classList.toggle("active", b.dataset.id === active);
    });
    render();
  });

  function matches(r, term) {
    if (active !== "todas" && r.category !== active) return false;
    if (!term) return true;
    var hay = norm(r.title + " " + r.desc + " " + r.kind + " " + r.tags.join(" "));
    return term.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function render() {
    var term = norm(q.value.trim());
    var shown = 0;
    var html = "";
    window.CATEGORIES.forEach(function (c) {
      var items = window.RESOURCES.filter(function (r) {
        return r.category === c.id && matches(r, term);
      });
      if (!items.length) return;
      shown += items.length;
      html += '<section class="cat" id="' + c.id + '"><h2>' + c.icon + " " + esc(c.name) +
        '</h2><p class="blurb">' + esc(c.blurb) + '</p><div class="grid">';
      items.forEach(function (r) {
        html += '<a class="card" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="badge ' + norm(r.kind) + '">' + esc(r.kind) + "</span>" +
          "<h3>" + esc(r.title) + "</h3><p>" + esc(r.desc) + "</p>" +
          '<div class="tags">' + r.tags.map(function (t) {
            return "<span>" + esc(t) + "</span>";
          }).join("") + "</div></a>";
      });
      html += "</div></section>";
    });
    results.innerHTML = html;
    empty.hidden = shown !== 0;
    count.textContent = shown + (shown === 1 ? " recurso" : " recursos") +
      (term || active !== "todas" ? " con ese filtro" : " en la wiki");
  }

  q.addEventListener("input", render);
  render();
})();
