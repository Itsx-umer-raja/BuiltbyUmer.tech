(function () {
  "use strict";
  var C = window.CalcBR;
  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function v(id) { var e = document.getElementById(id); if (!e) return 0;
    var raw = String(e.value).replace(/R\$|\s/g, "");
    if (raw.indexOf(",") !== -1) raw = raw.replace(/\./g, "").replace(",", ".");
    var n = parseFloat(raw); return isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0; }
  function t(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
  function rows(list) {
    return "<table>" + list.map(function (r) {
      return "<tr><td>" + r[0] + "</td><td>" + (typeof r[1] === "number" ? BRL.format(r[1]) : r[1]) + "</td></tr>";
    }).join("") + "</table>";
  }
  function show(html) { document.getElementById("resultado").innerHTML = html; }
  function big(label, value) { return "<p>" + label + "<br><span class='big'>" + BRL.format(value) + "</span></p>"; }

  var handlers = {
    salario: function () {
      var r = C.netSalary(v("bruto"), v("dependentes"), v("descontos"), v("beneficios"));
      show(big("Seu salário líquido estimado:", r.net) + rows([
        ["Salário bruto", r.gross], ["INSS (progressivo 2026)", -r.inss],
        ["IRRF (com redução Lei 15.270/2025)", -r.irrf],
        ["Outros descontos", -v("descontos")], ["Benefícios em dinheiro", v("beneficios")],
        ["<strong>Líquido</strong>", r.net]]));
    },
    rescisao: function () {
      var sal = v("salario"), dias = Math.min(Math.floor(v("dias")), 30), avos13 = Math.min(Math.floor(v("avos13")), 12), avosFer = Math.min(Math.floor(v("avos-ferias")), 12);
      var tipo = t("tipo"), aviso = t("aviso");
      var saldo = sal / 30 * dias;
      var avisoValor = 0, projeta = 0;
      var diasAviso = Math.min(30 + 3 * Math.floor(v("anos-empresa")), 90);
      if (aviso === "indenizado" && tipo === "sem-justa") { avisoValor = sal / 30 * diasAviso; projeta = Math.round(diasAviso / 30); }
      if (aviso === "indenizado" && tipo === "acordo") { avisoValor = sal / 30 * diasAviso / 2; projeta = Math.round(diasAviso / 30); }
      var avos13Ef = Math.min(avos13 + projeta, 12), avosFerEf = Math.min(avosFer + projeta, 12);
      var decimo = tipo === "justa" ? 0 : sal / 12 * avos13Ef;
      var feriasProp = tipo === "justa" ? 0 : sal / 12 * avosFerEf * 4 / 3;
      var feriasVenc = v("ferias-vencidas") * sal * 4 / 3;
      var multa = tipo === "sem-justa" ? v("fgts") * 0.40 : tipo === "acordo" ? v("fgts") * 0.20 : 0;
      var descontoAviso = (tipo === "pedido" && aviso === "nao-cumprido") ? sal : 0;
      var inssSaldo = C.inss(saldo), inss13 = C.inss(decimo);
      var irrfSaldo = C.irrf(saldo, inssSaldo, Math.floor(v("dependentes"))).tax, irrf13 = C.irrf(decimo, inss13, Math.floor(v("dependentes"))).tax;
      var total = saldo + avisoValor + decimo - Math.min(v("primeira13"), decimo) + feriasProp + feriasVenc + multa - descontoAviso - inssSaldo - inss13 - irrfSaldo - irrf13;
      show(big("Total estimado da rescisão:", total) + rows([
        ["Saldo de salário", saldo], ["Aviso prévio indenizado (" + diasAviso + " dias)", avisoValor],
        ["13º proporcional", decimo], ["1ª parcela do 13º já recebida", -Math.min(v("primeira13"), decimo)], ["Férias proporcionais + 1/3", feriasProp],
        ["Férias vencidas + 1/3", feriasVenc], ["Multa do FGTS", multa],
        ["Desconto de aviso não cumprido", -descontoAviso],
        ["INSS (saldo + 13º)", -(inssSaldo + inss13)], ["IRRF (saldo + 13º)", -(irrfSaldo + irrf13)],
        ["<strong>Total</strong>", total]]) +
        "<p class='small'>A multa do FGTS é depositada na conta vinculada. Verbas variáveis, horas extras e convenção coletiva podem mudar o valor.</p>");
    },
    ferias: function () {
      var abonoDias = Math.min(v("abono"), 10); var sal = v("salario"), dias = Math.min(v("dias"), 30 - abonoDias);
      var ferias = sal / 30 * dias, terco = ferias / 3;
      var abono = sal / 30 * abonoDias * 4 / 3;
      var tributavel = ferias + terco;
      var inss = C.inss(tributavel), irrf = C.irrf(tributavel, inss, v("dependentes")).tax;
      var total = tributavel + abono - inss - irrf;
      show(big("Você recebe nas férias (estimado):", total) + rows([
        ["Salário dos dias de férias", ferias], ["Terço constitucional", terco],
        ["Abono pecuniário + 1/3 (isento)", abono], ["INSS", -inss], ["IRRF", -irrf],
        ["<strong>Total líquido</strong>", total]]));
    },
    decimo: function () {
      var bruto = v("salario") / 12 * Math.min(v("meses"), 12);
      var inss = C.inss(bruto), irrf = C.irrf(bruto, inss, v("dependentes")).tax;
      var liquido = bruto - inss - irrf, primeira = bruto / 2, segunda = liquido - primeira;
      var parcela = t("parcela");
      var destaque = parcela === "primeira" ? ["1ª parcela (sem descontos):", primeira]
        : parcela === "segunda" ? ["2ª parcela (com descontos):", segunda] : ["13º líquido total:", liquido];
      show(big(destaque[0], destaque[1]) + rows([
        ["13º bruto proporcional", bruto], ["1ª parcela", primeira], ["INSS", -inss],
        ["IRRF", -irrf], ["2ª parcela", segunda], ["<strong>Total líquido</strong>", liquido]]));
    },
    fgts: function () {
      var saldo = v("saldo"), futuro = saldo + v("salario") * 0.08 * v("meses");
      var saque = C.fgtsAnniversary(saldo), saqueFuturo = C.fgtsAnniversary(futuro);
      show(big("Saque-aniversário estimado por ano:", saque.value) + rows([
        ["Saldo atual informado", saldo],
        ["Alíquota da faixa", (saque.rate * 100).toFixed(0) + "% + " + BRL.format(saque.extra)],
        ["Saque-aniversário anual", saque.value],
        ["Saldo estimado após os depósitos", futuro],
        ["Saque-aniversário sobre o saldo futuro", saqueFuturo.value],
        ["Multa de 40% (demissão sem justa causa)", saldo * 0.40]]) +
        "<p class='small'>Depósitos futuros estimados em 8% do salário, sem correção. No saque-aniversário, o saldo restante não é liberado na demissão sem justa causa.</p>");
    },
    mei: function () {
      var das = { comercio: 82.05, servicos: 86.05, ambos: 87.05 }[t("atividade")] || 86.05;
      var meses = Math.max(Math.min(v("meses"), 12), 1);
      var limite = t("abertura") === "sim" ? 6750 * meses : 81000, fat = v("faturamento");
      var restante = limite - fat, pct = limite ? fat / limite * 100 : 0;
      var alerta = fat > limite * 1.2 ? "<p><strong>Acima de 20% do limite:</strong> desenquadramento retroativo a janeiro. Procure um contador.</p>"
        : fat > limite ? "<p><strong>Acima do limite:</strong> desenquadramento no ano seguinte e imposto sobre o excesso.</p>"
        : "<p>Dentro do limite. Continue acompanhando o faturamento acumulado.</p>";
      show(big("DAS mensal em 2026:", das) + rows([
        ["DAS por mês", das], ["DAS no ano (12 meses)", das * 12],
        ["Limite proporcional ao período", limite], ["Faturamento informado", fat],
        ["Percentual do limite usado", pct.toFixed(1).replace(".", ",") + "%"],
        ["Ainda pode faturar", Math.max(restante, 0)]]) + alerta);
    },
    cltpj: function () {
      var sal = v("salario"), ben = v("beneficios");
      var mensal = C.netSalary(sal, 0, 0, ben).net;
      var decimoBruto = sal, decimoLiq = decimoBruto - C.inss(decimoBruto) - C.irrf(decimoBruto, C.inss(decimoBruto), 0).tax;
      var feriasTerco = sal / 3, fgtsAno = sal * 0.08 * 13.33;
      var cltAno = mensal * 12 + decimoLiq + feriasTerco + fgtsAno;
      var imposto = Math.min(v("imposto"), 90) / 100, custos = v("custos");
      var pjAno = v("pj") * 12 * (1 - imposto) - custos * 12;
      var empate = (cltAno / 12 + custos) / (1 - imposto);
      var veredito = pjAno > cltAno ? "A proposta PJ fica à frente por " + BRL.format(pjAno - cltAno) + " no ano (antes de reservar férias/13º próprios)."
        : "O pacote CLT fica à frente por " + BRL.format(cltAno - pjAno) + " no ano.";
      show(big("PJ mínimo para empatar com o CLT:", empate) + rows([
        ["CLT líquido mensal (com benefícios)", mensal], ["Pacote CLT anual estimado", cltAno],
        ["PJ anual líquido estimado", pjAno], ["Diferença anual (PJ − CLT)", pjAno - cltAno]]) +
        "<p>" + veredito + "</p><p class='small'>MEI tem limite de R$ 81.000/ano em 2026. Ajuste o imposto PJ à sua atividade e faturamento.</p>");
    },
    financiamento: function () {
      var principal = Math.max(v("bem") - v("entrada"), 0);
      if (principal <= 0 || v("taxas-iniciais") >= principal) { show("<p><strong>Confira os valores:</strong> a entrada e as taxas iniciais precisam ser menores que o valor do bem.</p>"); return; }
      var r = C.loan(principal, v("taxa"), Math.min(Math.max(Math.floor(v("meses")), 1), 600), v("taxas-mes"), v("taxas-iniciais"));
      show(big("Parcela PRICE (fixa, sem taxas mensais):", r.pricePayment) + rows([
        ["Valor financiado", principal],
        ["PRICE: parcela fixa", r.pricePayment], ["PRICE: total de juros", r.priceInterest],
        ["SAC: primeira parcela", r.sacFirst], ["SAC: última parcela", r.sacLast],
        ["SAC: total de juros", r.sacInterest],
        ["Economia de juros no SAC", r.priceInterest - r.sacInterest],
        ["Custo total PRICE (parcelas + taxas)", r.priceTotal], ["Custo total SAC (parcelas + taxas)", r.sacTotal], ["CET estimado ao ano (PRICE + taxas)", (r.cetAnnual * 100).toFixed(2).replace(".", ",") + "%"]]) +
        "<p class='small'>Seguros e taxas mensais não estão somados às parcelas exibidas, mas entram no CET e no custo total.</p>");
    },
    juros: function () {
      var anos = v("anos");
      var cdb = C.compound(v("inicial"), v("aporte"), v("cdb"), anos);
      var poup = C.compound(v("inicial"), v("aporte"), v("poupanca"), anos);
      var mesesTot = Math.round(anos * 12), taxaMes = Math.pow(1 + v("cdb") / 100, 1 / 12) - 1, ir = 0;
      var lotes = [[v("inicial"), mesesTot]];
      for (var li = 1; li <= mesesTot; li++) lotes.push([v("aporte"), mesesTot - li]);
      lotes.forEach(function (lote) {
        var lucroLote = lote[0] * (Math.pow(1 + taxaMes, lote[1]) - 1);
        ir += lucroLote * C.cdbIrRate(Math.round(lote[1] * 365 / 12));
      });
      var cdbLiq = cdb.balance - ir;
      show(big("CDB líquido de IR no resgate:", cdbLiq) + rows([
        ["Total investido (inicial + aportes)", cdb.invested],
        ["CDB bruto", cdb.balance], ["IR sobre o lucro do CDB", -ir],
        ["<strong>CDB líquido</strong>", cdbLiq], ["Poupança (isenta)", poup.balance],
        ["Diferença CDB líquido − poupança", cdbLiq - poup.balance]]) +
        "<p class='small'>Simulação com taxas constantes; rentabilidade não é garantida. Confira a taxa real e o FGC.</p>");
    },
    pix: function () {
      var chave = t("chave").replace(/\s/g, "");
      var digitos = chave.replace(/\D/g, "");
      if (/^[\d.\/-]+$/.test(chave) && (digitos.length === 11 || digitos.length === 14)) chave = digitos;
      else if (/^[\d()+-]+$/.test(chave) && digitos.length >= 10 && digitos.length <= 13)
        chave = "+" + (digitos.length <= 11 ? "55" + digitos : digitos);
      var chaveOk = /^\+\d{12,13}$/.test(chave) || /^\d{11}$/.test(chave) || /^\d{14}$/.test(chave) || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(chave) || /^[0-9a-fA-F-]{32,36}$/.test(chave);
      if (!chaveOk || chave.length > 77 || v("valor") > 999999999) { show("<p><strong>Informe uma chave Pix válida</strong> (CPF/CNPJ, telefone com DDD, e-mail ou chave aleatória).</p>"); return; }
      var payload = C.pixPayload(chave, t("nome"), t("cidade"), v("valor"), t("txid"));
      var qrHtml = "";
      try {
        var qr = qrcode(0, "M"); qr.addData(payload); qr.make();
        qrHtml = qr.createSvgTag({ cellSize: 6, margin: 12, scalable: true });
      } catch (e) { qrHtml = "<p>Use o código copia e cola abaixo.</p>"; }
      show("<div class='qr-box'>" + qrHtml + "</div><p><strong>Pix copia e cola:</strong></p><code class='payload'>" + payload.replace(/&/g,"&amp;").replace(/</g,"&lt;") +
        "</code><button type='button' id='copiar-pix'>Copiar código</button>" +
        "<p class='small'>Confira nome e valor no app do banco antes de pagar. Gerado localmente, sem servidor.</p>");
      var pb=document.getElementById("imprimir-cv"); if(pb) pb.addEventListener("click",function(){window.print();});
      var btn = document.getElementById("copiar-pix");
      if (btn && navigator.clipboard) btn.addEventListener("click", function () {
        navigator.clipboard.writeText(payload); btn.textContent = "Copiado ✓";
      });
    },
    curriculo: function () {
      function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
      function list(id) {
        return t(id).split("\n").filter(Boolean).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("");
      }
      show("<div class='cv'><h3>" + esc(t("nome") || "Seu nome") + "</h3><p class='cargo'>" + esc(t("cargo")) +
        "</p><p>" + esc(t("email")) + " · " + esc(t("contato")) + "</p>" +
        (t("resumo") ? "<h4>Resumo</h4><p>" + esc(t("resumo")) + "</p>" : "") +
        (t("experiencia") ? "<h4>Experiência</h4><ul>" + list("experiencia") + "</ul>" : "") +
        (t("formacao") ? "<h4>Formação</h4><ul>" + list("formacao") + "</ul>" : "") +
        (t("habilidades") ? "<h4>Habilidades</h4><p>" + esc(t("habilidades")) + "</p>" : "") +
        "</div><button type='button' onclick='window.print()'>Imprimir / Salvar em PDF</button>");
    }
  };

  document.querySelectorAll("form.tool").forEach(function (form) {
    var run = handlers[form.getAttribute("data-tool")];
    if (!run) return;
    form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    form.addEventListener("input", function () { if (form.getAttribute("data-tool") !== "curriculo") run(); });
    run();
  });

  var busca = document.getElementById("busca");
  if (busca) busca.addEventListener("input", function () {
    var q = busca.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    var visible = 0;
    document.querySelectorAll("#lista-ferramentas .tool-card").forEach(function (card) {
      var text = card.textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      var showCard = text.indexOf(q) !== -1;
      card.style.display = showCard ? "" : "none";
      if (showCard) visible++;
    });
    document.getElementById("sem-resultado").hidden = visible > 0;
  });
})();

/* Premium interactions + new tools */
(function(){
  "use strict";
  var BRL=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
  function v(id){var e=document.getElementById(id);return e?parseFloat(String(e.value).replace(",","."))||0:0;}
  function show(h){var r=document.getElementById("resultado");if(r)r.innerHTML=h;}
  function rows(l){return "<table>"+l.map(function(r){return "<tr><td>"+r[0]+"</td><td>"+(typeof r[1]==="number"?BRL.format(r[1]):r[1])+"</td></tr>";}).join("")+"</table>";}
  function big(l,val){return "<p>"+l+"<br><span class='big'>"+BRL.format(val)+"</span></p>";}
  var extra={
    horasextras:function(){
      var hora=v("jornada")?v("salario")/v("jornada"):0;
      var he50=hora*1.5*v("he50"), he100=hora*2*v("he100"), total=he50+he100;
      var dsr=v("uteis")?total/v("uteis")*v("descansos"):0;
      show(big("Total de horas extras + DSR:",total+dsr)+rows([
        ["Valor da hora normal",hora],["Horas extras a 50%",he50],["Horas extras a 100%",he100],
        ["Reflexo no DSR",dsr],["<strong>Total</strong>",total+dsr]])+
        "<p class='small'>Adicionais mínimos legais; convenção coletiva pode prever valores maiores.</p>");
    },
    porcentagem:function(){
      var base=v("base"),pct=v("pct"),parte=base*pct/100,seg=v("segundo");
      var variacao=base?((seg-base)/base*100):0;
      show(big(pct+"% de "+BRL.format(base)+" =",parte)+rows([
        ["Com desconto de "+pct+"%",base-parte],["Com aumento de "+pct+"%",base+parte],
        ["Variação do valor base para o segundo valor",variacao.toFixed(2).replace(".",",")+"%"],
        ["Segundo valor representa do base",(base?seg/base*100:0).toFixed(2).replace(".",",")+"%"]]));
    },
    inss:function(){
      var C=window.CalcBR, sal=v("salario"), desconto=C.inss(sal);
      var irrf=C.irrf(sal,desconto,v("dependentes")).tax;
      show(big("Desconto do INSS em 2026:",desconto)+rows([
        ["Salário de contribuição",sal],["INSS progressivo",-desconto],
        ["Alíquota efetiva",(sal?desconto/sal*100:0).toFixed(2).replace(".",",")+"%"],
        ["IRRF estimado (Lei 15.270/2025)",-irrf],["<strong>Líquido estimado</strong>",sal-desconto-irrf]]));
    }
  };
  document.querySelectorAll("form.tool").forEach(function(form){
    var run=extra[form.getAttribute("data-tool")]; if(!run)return;
    form.addEventListener("submit",function(e){e.preventDefault();run();});
    form.addEventListener("input",run); run();
  });
  /* scroll reveal */
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if("IntersectionObserver" in window && !reduced){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.12});
    document.querySelectorAll(".reveal").forEach(function(el){io.observe(el);});
  } else document.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in");});
  /* counters: static final values in HTML (correct for screenshot/SEO/no-JS) */
  /* share */
  document.querySelectorAll("[data-share]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var data={title:document.title,url:location.href};
      if(navigator.share)navigator.share(data).catch(function(){});
      else if(navigator.clipboard){navigator.clipboard.writeText(location.href);btn.textContent="Link copiado ✓";}
    });
  });
  document.querySelectorAll("[data-whats]").forEach(function(a){
    a.href="https://wa.me/?text="+encodeURIComponent(document.title+" "+location.href);
  });
})();
/* V3 interactions: Aceternity-style card spotlight, magnetic buttons, LGPD consent, hero video motion guard */
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("video").forEach(function(v){
    if (reduced) { v.removeAttribute("autoplay"); v.pause(); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(es){ es.forEach(function(e){
        if (e.isIntersecting) { v.preload="auto"; var pr=v.play(); if(pr)pr.catch(function(){}); }
        else v.pause();
      }); },{rootMargin:"120px"}).observe(v);
    } else { var pr2=v.play(); if(pr2)pr2.catch(function(){}); }
  });
  if (!reduced && window.matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".tool-card").forEach(function(card){
      card.addEventListener("pointermove", function(e){
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX-r.left)/r.width*100)+"%");
        card.style.setProperty("--my", ((e.clientY-r.top)/r.height*100)+"%");
      });
    });
    document.querySelectorAll(".magnetic").forEach(function(btn){
      btn.addEventListener("pointermove", function(e){
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate("+((e.clientX-r.left-r.width/2)*.18)+"px,"+((e.clientY-r.top-r.height/2)*.28)+"px)";
      });
      btn.addEventListener("pointerleave", function(){ btn.style.transform=""; });
    });
  }
  /* Authentic LGPD consent: categories, cookie+localStorage, version/expiry, Consent Mode, reopen */
  var CONSENT_VERSION = "v2-2026-12-15", CONSENT_DAYS = 365;
  function readConsent(){
    try { var raw = localStorage.getItem("lgpd-consent"); if (raw) return JSON.parse(raw); } catch(e) {}
    var m = document.cookie.match(/(?:^|; )lgpd-consent=([^;]*)/);
    if (m) { try { return JSON.parse(decodeURIComponent(m[1])); } catch(e) {} }
    return null;
  }
  function applyConsent(c){
    if (typeof gtag === "function") gtag("consent","update",{
      ad_storage: c.ads ? "granted" : "denied",
      ad_user_data: c.ads ? "granted" : "denied",
      ad_personalization: c.ads ? "granted" : "denied",
      analytics_storage: c.analytics ? "granted" : "denied"
    });
  }
  function saveConsent(ads, analytics){
    var now = new Date();
    var c = { essential:true, ads:!!ads, analytics:!!analytics, version:CONSENT_VERSION,
      timestamp: now.toISOString(), expires: new Date(now.getTime()+CONSENT_DAYS*864e5).toISOString() };
    try { localStorage.setItem("lgpd-consent", JSON.stringify(c)); } catch(e) {}
    document.cookie = "lgpd-consent=" + encodeURIComponent(JSON.stringify(c)) +
      "; Max-Age=" + (CONSENT_DAYS*86400) + "; Path=/; SameSite=Lax" + (location.protocol==="https:" ? "; Secure" : "");
    applyConsent(c);
    return c;
  }
  var box = document.getElementById("consent");
  if (box) {
    var panel = document.getElementById("consent-panel");
    var adsBox = document.getElementById("consent-ads");
    var anaBox = document.getElementById("consent-analytics");
    var existing = readConsent();
    var valid = existing && existing.version === CONSENT_VERSION &&
      (!existing.expires || new Date(existing.expires) > new Date());
    if (valid) { applyConsent(existing); box.hidden = true; }
    else box.hidden = false;
    function close(){ box.hidden = true; if(panel) panel.hidden = true; box.classList.remove("consent-open"); }
    function setPanel(open){
      if(panel) panel.hidden = !open;
      box.classList.toggle("consent-open", !!open);
      var btn = document.getElementById("consent-customize");
      if(btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      if(open){ var s = document.getElementById("consent-save"); if(s) s.focus(); }
    }
    document.addEventListener("keydown", function(e){
      if(e.key === "Escape" && box.classList.contains("consent-open")) setPanel(false);
    });
    box.addEventListener("click", function(e){
      if(box.classList.contains("consent-open") && e.target === box) setPanel(false);
    });
    function on(id, fn){ var el=document.getElementById(id); if(el) el.addEventListener("click", fn); }
    on("consent-accept", function(){ saveConsent(true,true); close(); });
    on("consent-reject", function(){ saveConsent(false,false); close(); });
    on("consent-customize", function(){
      var cur = readConsent();
      if (adsBox) adsBox.checked = !!(cur && cur.ads);
      if (anaBox) anaBox.checked = !!(cur && cur.analytics);
      setPanel(panel ? panel.hidden : true);
    });
    on("consent-save", function(){ saveConsent(adsBox && adsBox.checked, anaBox && anaBox.checked); close(); });
    if (new URLSearchParams(location.search).get("cookies")==="personalizar"){ box.hidden=false; setPanel(true); }
    document.querySelectorAll("[data-cookie-prefs]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var cur = readConsent();
        if (adsBox) adsBox.checked = !!(cur && cur.ads);
        if (anaBox) anaBox.checked = !!(cur && cur.analytics);
        box.hidden = false;
        setPanel(true);
      });
    });
  }
  /* Hero live mini salary calculator */
  var heroInput = document.getElementById("hero-bruto"), heroRange = document.getElementById("hero-range");
  if (heroInput && window.CalcBR) {
    var BRLF = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
    function heroCalc(){
      var gross = Math.max(parseFloat(String(heroInput.value).replace(",",".")) || 0, 0);
      var r = window.CalcBR.netSalary(gross, 0, 0, 0);
      document.getElementById("hero-net").textContent = BRLF.format(r.net);
      document.getElementById("hero-inss").textContent = "− " + BRLF.format(r.inss);
      document.getElementById("hero-irrf").textContent = BRLF.format(r.irrf);
      document.getElementById("hero-note").textContent = gross <= 5000 ? "aplicada ✓" : (gross <= 7350 ? "redução parcial" : "não se aplica");
      var pct = function(x){ return gross ? Math.max(Math.min(x/gross*100,100),0) : 0; };
      document.getElementById("hero-bar-net").style.width = pct(r.net) + "%";
      document.getElementById("hero-bar-inss").style.width = pct(r.inss) + "%";
      document.getElementById("hero-bar-irrf").style.width = pct(r.irrf) + "%";
      if (heroRange && document.activeElement !== heroRange) heroRange.value = Math.min(Math.max(gross,1621),15000);
    }
    heroInput.addEventListener("input", heroCalc);
    if (heroRange) heroRange.addEventListener("input", function(){ heroInput.value = heroRange.value; heroCalc(); });
    heroCalc();
  }
})();

/* v8 Smooothy featured carousel (MIT, vendored) with native fallback */
(function(){
  var track=document.querySelector('[data-slider]'); if(!track) return;
  var prev=document.querySelector('[data-show-prev]'), next=document.querySelector('[data-show-next]');
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slider=null;
  if(window.Smooothy && !reduced){
    try{
      slider=new window.Smooothy(track,{infinite:true,snap:true});
      track.classList.add('smooothy-on');
      (function animate(){ if(!document.hidden && track.getBoundingClientRect().bottom>0 && track.getBoundingClientRect().top<innerHeight) slider.update(); requestAnimationFrame(animate); })();
    }catch(e){ slider=null; }
  }
  function step(dir){
    if(slider){ dir>0 ? slider.goToNext() : slider.goToPrev(); }
    else{ track.scrollBy({left:dir*360,behavior:reduced?'auto':'smooth'}); }
  }
  if(prev) prev.addEventListener('click',function(){step(-1);});
  if(next) next.addEventListener('click',function(){step(1);});
  track.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
  });
  window.__showcaseSlider=slider;
})();


/* ===== v11 scroll story scrub: Ember technique, ContaCerta content ===== */
(function(){
var story=document.getElementById('story');if(!story)return;
var layers=[].slice.call(story.querySelectorAll('.layer'));
var labs=[].slice.call(story.querySelectorAll('.lab'));
var sc1=story.querySelector('.sc1'),sc1r=story.querySelector('.sc1r'),sc2=story.querySelector('.sc2'),sc3=story.querySelector('.sc3');
var lineup=document.getElementById('lineup'),dash=[].slice.call(story.querySelectorAll('#dashes i'));
var hint=story.querySelector('.scroll-hint'),shadow=story.querySelector('.obj-shadow'),coins=story.querySelector('.coins');
var arrows=[].slice.call(story.querySelectorAll('.story-arrow'));
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var introStart=performance.now();
function clamp(v){return Math.max(0,Math.min(1,v))}
function seg(v,a,b){return clamp((v-a)/(b-a))}
function smooth(t){return t*t*(3-2*t)}
function easeIO(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function easeO(t){return 1-Math.pow(1-t,3)}
function lerp(a,b,t){return a+(b-a)*t}
var lenis=null;
if(!reduced&&window.Lenis){lenis=new Lenis({duration:1.35,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true});}
function goTo(s){var total=story.offsetHeight-innerHeight,y=story.offsetTop+s*total;
 if(lenis)lenis.scrollTo(y,{duration:1.2});else scrollTo({top:y,behavior:reduced?'auto':'smooth'});}
arrows.forEach(function(b){b.addEventListener('click',function(){goTo(b.classList.contains('next')?.46:.18);});});
var lastS=-1,lastIntro=-1;
function frame(now){
 if(lenis)lenis.raf(now);
 var H=innerHeight,W=innerWidth,rect=story.getBoundingClientRect();
 if(document.hidden || rect.bottom<0 || rect.top>H){ requestAnimationFrame(frame); return; }
 var total=story.offsetHeight-H;
 var s=clamp(-rect.top/Math.max(1,total));
 var intro=reduced?1:clamp((now-introStart)/3000);
 if(Math.abs(s-lastS)<0.0004 && Math.abs(intro-lastIntro)<0.002){ requestAnimationFrame(frame); return; }
 lastS=s; lastIntro=intro;
 var explode=smooth(seg(s,.24,.44))*(1-smooth(seg(s,.58,.74)));
 var land=easeIO(seg(s,.76,.90));
 var mobile=W<=820;
 var cx=mobile?0:lerp(0,-W*.02,explode);
 layers.forEach(function(el,i){
   var drop=reduced?1:smooth(clamp(intro*1.7-i*.13));
   var stackY=(i-2.5)*(mobile?20:24), exY=(i-2.5)*(mobile?72:84);
   var y=lerp(stackY,exY,explode);
   y=lerp(-H*.62,y,drop);
   var rot=lerp((i%2?2.4:-2.4),0,explode)*(1-land);
   var sc=lerp(.9,1,drop),op=drop,tx=cx;
   if(i<5){op*=1-land;y=lerp(y,(i-2.5)*10,land);}
   else{
     var targetX=mobile?-33:-84;
     var targetY=H*(mobile?.16:.22);
     y=lerp(y,targetY,land);tx=lerp(tx,targetX,land);sc=lerp(sc,mobile?.62:.72,land);
     el.style.zIndex=land>.4?9:4+i;
   }
   if(i<5)el.style.zIndex=4+i;
   el.style.transform='translate(calc(-50% + '+tx+'px),calc(-50% + '+y+'px)) rotate('+rot+'deg) scale('+sc+')';
   el.style.opacity=op;el.style.visibility=op<=0?'hidden':'visible';
 });
 labs.forEach(function(el,j){
   var i=+el.dataset.i;
   var o=smooth(seg(s,.36+j*.02,.44+j*.02))*(1-smooth(seg(s,.56,.63)));
   var y=(i-2.5)*(mobile?72:84);
   el.style.top='calc('+(mobile?'60%':'57%')+' + '+y+'px)';
   el.style.opacity=o;el.style.visibility=o<=0?'hidden':'visible';
   el.firstElementChild.style.transform='scaleX('+(0.2+0.8*easeO(o))+')';
 });
 function copy(el,o,dy,center){if(!el)return;el.style.opacity=o;el.style.visibility=o<=0?'hidden':'visible';
   el.style.transform=(center?'translateX(-50%) ':(mobile||el===sc3?'':'translateY(-50%) '))+'translateY('+dy+'px)';}
 var o1=1-smooth(seg(s,.03,.14));
 copy(sc1,o1,-60*seg(s,0,.16));copy(sc1r,o1,-60*seg(s,0,.16));
 copy(sc2,smooth(seg(s,.18,.28))*(1-smooth(seg(s,.58,.70))),26*(1-smooth(seg(s,.18,.30)))-0.20*H*easeIO(seg(s,.58,.70)),true);
 copy(sc3,smooth(seg(s,.82,.92)),30*(1-easeO(seg(s,.82,.94))));
 var lo=smooth(seg(s,.78,.90));
 lineup.style.opacity=lo;lineup.style.visibility=lo<=0?'hidden':'visible';
 lineup.style.transform='translateX(-50%) translateY('+(46*(1-lo))+'px)';
 var ao=smooth(seg(s,.14,.20))*(1-smooth(seg(s,.58,.66)));
 arrows.forEach(function(b){b.style.opacity=ao;b.style.visibility=ao<=0?'hidden':'visible';});
 if(shadow){shadow.style.opacity=(1-land)*.9;shadow.style.transform='translateX(-50%) scale('+(0.7+0.5*explode)+')';}
 if(coins){coins.style.opacity=1-land;coins.style.transform='translateY('+(-40*s)+'px)';}
 dash.forEach(function(d,i){d.className=(s<.20&&i===0)||(s>=.20&&s<.72&&i===1)||(s>=.72&&i===2)?'on':''});
 if(hint)hint.style.opacity=1-seg(s,.02,.1);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
