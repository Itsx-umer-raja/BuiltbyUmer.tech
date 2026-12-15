/* ContaCerta — Gerador de Currículo com 17 modelos (pt-BR). Tudo no navegador. */
(function () {
  "use strict";
  var gallery = document.getElementById("cv-gallery");
  var preview = document.getElementById("cv-preview");
  if (!gallery || !preview) return;

  var TEMPLATES = [
    { id: "umer-classic", name: "Umer Classic", desc: "Foto, serif e selo preto", layout: "classic", accent: "#111111", bars: true },
    { id: "moderno-azul", name: "Moderno Azul", desc: "Limpo e atual", layout: "single", accent: "#1457d9", bars: true },
    { id: "verde-contacerta", name: "Verde ContaCerta", desc: "Faixa verde no topo", layout: "topband", accent: "#063d24", bars: false },
    { id: "corporativo", name: "Corporativo", desc: "Sóbrio para empresas", layout: "single", accent: "#334155", bars: false },
    { id: "minimalista", name: "Minimalista", desc: "Muito espaço em branco", layout: "single", accent: "#444444", bars: false },
    { id: "elegante-dourado", name: "Elegante Dourado", desc: "Serif clássico dourado", layout: "classic", accent: "#9a7b2d", bars: true },
    { id: "criativo-roxo", name: "Criativo Roxo", desc: "Faixa roxa e rosa", layout: "topband", accent: "#7c3aed", bars: false },
    { id: "sidebar-escura", name: "Lateral Escura", desc: "Coluna lateral azul-marinho", layout: "sidebar", accent: "#0f2a43", bars: true },
    { id: "sidebar-clara", name: "Lateral Clara", desc: "Coluna lateral à direita", layout: "sidebar-light", accent: "#0e7490", bars: true },
    { id: "faixa-superior", name: "Faixa Vermelha", desc: "Cabeçalho de impacto", layout: "topband", accent: "#b91c1c", bars: false },
    { id: "linha-do-tempo", name: "Linha do Tempo", desc: "Experiência em timeline", layout: "timeline", accent: "#0a6b3c", bars: true },
    { id: "duas-colunas", name: "Duas Colunas", desc: "Seções lado a lado", layout: "twocol", accent: "#1d4ed8", bars: false },
    { id: "mono-preto", name: "Mono Preto", desc: "Fonte de máquina de escrever", layout: "single", accent: "#111111", bars: false },
    { id: "gradiente", name: "Gradiente", desc: "Roxo para azul-petróleo", layout: "topband", accent: "#6d28d9", bars: true },
    { id: "compacto", name: "Compacto", desc: "Cabe em uma página", layout: "single", accent: "#065f46", bars: false },
    { id: "juridico", name: "Jurídico", desc: "Formal, azul e serif", layout: "classic", accent: "#14264c", bars: false },
    { id: "ats-simples", name: "ATS Simples", desc: "Sem foto, ideal p/ robôs", layout: "ats", accent: "#222222", bars: false }
  ];
  var current = TEMPLATES[0];
  var photoData = "";

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
  function lines(id) { return val(id).split("\n").map(function (l) { return l.trim(); }).filter(Boolean); }

  function items(id) {
    return lines(id).map(function (l) {
      var year = "";
      var m = l.match(/(\d{4}\s*(?:–|-|a|até)\s*(?:\d{4}|atual|presente)|\d{4})\s*$/i);
      var text = l;
      if (m) { year = m[1]; text = l.slice(0, m.index).replace(/[\s—–\-|·]+$/, ""); }
      return "<div class='cv-item'><strong>" + esc(text) + "</strong>" +
        (year ? "<span class='cv-year'>" + esc(year) + "</span>" : "") + "</div>";
    }).join("");
  }
  function skillList(raw, bars) {
    var parts = raw.split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!parts.length) return "";
    if (!bars) return "<div class='cv-chips'>" + parts.map(function (p) {
      return "<span>" + esc(p.replace(/:\s*\d+\s*$/, "")) + "</span>"; }).join("") + "</div>";
    return parts.map(function (p, i) {
      var m = p.match(/^(.*?):\s*(\d{1,3})\s*$/);
      var name = m ? m[1] : p;
      var lvl = m ? Math.min(100, parseInt(m[2], 10)) : Math.max(55, 92 - i * 8);
      return "<div class='cv-skill'><span>" + esc(name) + "</span><div class='track'><div class='fill' style='width:" + lvl + "%'></div></div></div>";
    }).join("");
  }
  function section(title, inner) { return inner ? "<h4>" + title + "</h4>" + inner : ""; }

  function render() {
    var showPhoto = photoData && current.layout !== "ats" &&
      (!document.getElementById("cv-mostrar-foto") || document.getElementById("cv-mostrar-foto").checked);
    var photo = showPhoto ? "<img class='cv-photo' src='" + photoData + "' alt='Foto do currículo'>" : "";
    var name = esc(val("nome") || "Seu Nome");
    var role = esc(val("cargo") || "Cargo desejado");
    var contact = [val("email"), val("contato")].filter(Boolean).map(esc).join(" · ");
    var resumo = section("Resumo Profissional", val("resumo") ? "<p>" + esc(val("resumo")) + "</p>" : "");
    var exp = section("Experiência Profissional", items("experiencia"));
    var acad = section("Experiência Acadêmica", items("academica"));
    var form = section("Formação", items("formacao"));
    var hab = section("Habilidades", skillList(val("habilidades"), current.bars));
    var idi = section("Idiomas", skillList(val("idiomas"), current.bars));
    var ref = section("Referências", lines("referencias").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join(""));
    var head, body;
    if (current.layout === "classic") {
      head = "<div class='cv-head'>" + photo + "<div><h3>" + name + "</h3><span class='cv-badge'>" + role + "</span>" +
        "<p class='cv-contact'>" + contact + "</p></div></div><hr class='cv-divider'>";
      body = resumo + "<div class='cv-cols'><div>" + exp + acad + "</div><div>" + form + hab + idi + ref + "</div></div>";
      preview.innerHTML = head + body;
    } else if (current.layout === "sidebar" || current.layout === "sidebar-light") {
      var side = "<aside class='cv-side'>" + photo + "<h3>" + name + "</h3><p class='cv-role'>" + role + "</p>" +
        "<p class='cv-contact'>" + contact + "</p>" + hab + idi + "</aside>";
      var main = "<div class='cv-main'>" + resumo + exp + acad + form + ref + "</div>";
      preview.innerHTML = current.layout === "sidebar" ? side + main : main + side;
    } else if (current.layout === "topband") {
      preview.innerHTML = "<div class='cv-band'><div class='cv-head'>" + photo + "<div><h3>" + name +
        "</h3><p class='cv-role'>" + role + "</p><p class='cv-contact'>" + contact + "</p></div></div></div>" +
        "<div class='cv-body'>" + resumo + exp + acad + form + hab + idi + ref + "</div>";
    } else if (current.layout === "twocol") {
      preview.innerHTML = "<div class='cv-head'>" + photo + "<div><h3>" + name + "</h3><p class='cv-role'>" + role +
        "</p><p class='cv-contact'>" + contact + "</p></div></div>" + resumo +
        "<div class='cv-cols'><div>" + exp + acad + "</div><div>" + form + hab + idi + ref + "</div></div>";
    } else {
      preview.innerHTML = "<div class='cv-head'>" + photo + "<div><h3>" + name + "</h3><p class='cv-role'>" + role +
        "</p><p class='cv-contact'>" + contact + "</p></div></div>" +
        resumo + exp + acad + form + hab + idi + ref;
    }
    preview.className = "cv-page cv-t-" + current.id;
    preview.setAttribute("data-layout", current.layout);
    var label = document.getElementById("cv-modelo-atual");
    if (label) label.textContent = "Modelo atual: " + current.name;
  }

  gallery.innerHTML = TEMPLATES.map(function (t, i) {
    var side = (t.layout === "sidebar" || t.layout === "sidebar-light")
      ? "<span class='side' style='background:" + t.accent + "'></span>" : "";
    return "<button type='button' class='cv-thumb' data-tpl='" + i + "' aria-pressed='" + (i === 0) + "'>" +
      "<span class='mock'>" + side + "<span class='bar' style='background:" + t.accent + ";display:block'></span>" +
      "<i class='w80'></i><i class='w60'></i><i></i><i class='w45'></i><i class='w80'></i></span>" +
      "<b>" + (i + 1) + ". " + t.name + "</b><span>" + t.desc + "</span></button>";
  }).join("");

  gallery.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tpl]");
    if (!btn) return;
    current = TEMPLATES[parseInt(btn.getAttribute("data-tpl"), 10)];
    gallery.querySelectorAll(".cv-thumb").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    btn.setAttribute("aria-pressed", "true");
    render();
  });

  var form = document.getElementById("cv-form");
  if (form) {
    form.addEventListener("input", render);
    form.addEventListener("submit", function (e) { e.preventDefault(); render(); });
  }
  var photoInput = document.getElementById("cv-foto");
  if (photoInput) photoInput.addEventListener("change", function () {
    var f = photoInput.files && photoInput.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      photoData = reader.result;
      var img = document.getElementById("cv-foto-preview");
      if (img) { img.src = photoData; img.hidden = false; }
      render();
    };
    reader.readAsDataURL(f);
  });
  var removeBtn = document.getElementById("cv-foto-remover");
  if (removeBtn) removeBtn.addEventListener("click", function () {
    photoData = "";
    if (photoInput) photoInput.value = "";
    var img = document.getElementById("cv-foto-preview");
    if (img) img.hidden = true;
    render();
  });
  var printBtn = document.getElementById("cv-imprimir");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
  var wordBtn = document.getElementById("cv-word");
  if (wordBtn) wordBtn.addEventListener("click", function () {
    var html = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>" +
      "<head><meta charset='utf-8'><title>Currículo</title><style>body{font-family:Calibri,Arial,sans-serif;color:#1c2430}" +
      "h3{font-size:26px;margin:0}h4{color:" + current.accent + ";text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid " + current.accent + "}" +
      ".cv-badge{background:#111;color:#fff;padding:3px 12px}.cv-year{background:" + current.accent + ";color:#fff;padding:1px 8px}" +
      ".cv-photo{width:110px;height:110px}.cv-chips span{background:#eee;padding:3px 10px}</style></head><body>" +
      preview.innerHTML + "</body></html>";
    var blob = new Blob(["\ufeff" + html], { type: "application/msword" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "curriculo-" + current.id + ".doc";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  render();
})();
