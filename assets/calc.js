/* Calculadoras pt-BR — funções puras, testáveis em Node e no navegador.
   Tabelas 2026: INSS Portaria Interministerial MPS/MF nº 13/2026;
   IRRF Lei 15.191/2025 + redução Lei 15.270/2025; DAS MEI salário mínimo R$ 1.621,00. */
(function (root) {
  "use strict";
  var INSS_BRACKETS = [
    { upTo: 1621.00, rate: 0.075 },
    { upTo: 2902.84, rate: 0.09 },
    { upTo: 4354.27, rate: 0.12 },
    { upTo: 8475.55, rate: 0.14 }
  ];
  function inss(gross) {
    var base = Math.min(Math.max(gross || 0, 0), 8475.55), prev = 0, total = 0;
    for (var i = 0; i < INSS_BRACKETS.length; i++) {
      var b = INSS_BRACKETS[i];
      if (base > prev) total += (Math.min(base, b.upTo) - prev) * b.rate;
      prev = b.upTo;
    }
    return Math.round((total + 1e-9) * 100) / 100;
  }
  function irrfTable(base) {
    if (base <= 2428.80) return 0;
    if (base <= 2826.65) return base * 0.075 - 182.16;
    if (base <= 3751.05) return base * 0.15 - 394.16;
    if (base <= 4664.68) return base * 0.225 - 675.49;
    return base * 0.275 - 908.73;
  }
  /* gross = rendimento tributável bruto do mês (base da redução da Lei 15.270/2025) */
  function irrf(gross, inssValue, dependents) {
    var legal = (inssValue || 0) + (dependents || 0) * 189.59;
    var deduction = Math.max(legal, 607.20); /* desconto simplificado mensal */
    var base = Math.max((gross || 0) - deduction, 0);
    var tax = Math.max(irrfTable(base), 0);
    var reduction = 0;
    if (gross <= 5000) reduction = Math.min(tax, 312.89);
    else if (gross <= 7350) reduction = Math.max(978.62 - 0.133145 * gross, 0);
    reduction = Math.min(reduction, tax);
    return { tax: Math.round((tax - reduction) * 100) / 100, base: base, deduction: deduction, reduction: reduction, tableTax: tax };
  }
  function netSalary(gross, dependents, otherDiscounts, benefits) {
    var i = inss(gross), r = irrf(gross, i, dependents);
    var net = gross - i - r.tax - (otherDiscounts || 0) + (benefits || 0);
    return { gross: gross, inss: i, irrf: r.tax, irrfDetail: r, net: net };
  }
  function fgtsAnniversary(balance) {
    var table = [
      [500, 0.50, 0], [1000, 0.40, 50], [5000, 0.30, 150], [10000, 0.20, 650],
      [15000, 0.15, 1150], [20000, 0.10, 1900], [Infinity, 0.05, 2900]
    ];
    for (var i = 0; i < table.length; i++) {
      if (balance <= table[i][0]) return { value: balance * table[i][1] + table[i][2], rate: table[i][1], extra: table[i][2] };
    }
  }
  function pricePayment(principal, monthlyRate, months) {
    if (monthlyRate === 0) return principal / months;
    return principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  }
  function loan(principal, annualRatePct, months, monthlyFees, upfrontFees) {
    var r = Math.pow(1 + annualRatePct / 100, 1 / 12) - 1;
    var pmt = pricePayment(principal, r, months);
    var sacAmort = principal / months;
    var sacFirst = sacAmort + principal * r;
    var sacLast = sacAmort + sacAmort * r;
    var sacInterest = 0, bal = principal;
    for (var i = 0; i < months; i++) { sacInterest += bal * r; bal -= sacAmort; }
    var priceInterest = pmt * months - principal;
    /* CET: taxa mensal que iguala valor líquido recebido às parcelas + taxas mensais */
    var net = principal - (upfrontFees || 0), lo = 0, hi = 1;
    function pv(rate) { var s = 0; for (var k = 1; k <= months; k++) s += (pmt + (monthlyFees || 0)) / Math.pow(1 + rate, k); return s; }
    for (var it = 0; it < 80; it++) { var mid = (lo + hi) / 2; if (pv(mid) > net) lo = mid; else hi = mid; }
    var cetMonthly = (lo + hi) / 2;
    return {
      monthlyRate: r, pricePayment: pmt, priceInterest: priceInterest,
      priceTotal: (pmt + (monthlyFees || 0)) * months + (upfrontFees || 0),
      sacFirst: sacFirst, sacLast: sacLast, sacInterest: sacInterest,
      sacTotal: principal + sacInterest + (monthlyFees || 0) * months + (upfrontFees || 0),
      cetMonthly: cetMonthly, cetAnnual: Math.pow(1 + cetMonthly, 12) - 1
    };
  }
  function compound(initial, monthly, annualRatePct, years) {
    var r = Math.pow(1 + annualRatePct / 100, 1 / 12) - 1, months = Math.round(years * 12), bal = initial;
    for (var i = 0; i < months; i++) bal = bal * (1 + r) + monthly;
    var invested = initial + monthly * months;
    return { balance: bal, invested: invested, profit: bal - invested, months: months };
  }
  function cdbIrRate(days) { return days <= 180 ? 0.225 : days <= 360 ? 0.20 : days <= 720 ? 0.175 : 0.15; }
  function crc16(str) {
    var crc = 0xFFFF;
    for (var i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (var j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
    return ("0000" + crc.toString(16).toUpperCase()).slice(-4);
  }
  function pixPayload(key, name, city, amount, txid) {
    function f(id, v) { return id + ("00" + v.length).slice(-2) + v; }
    function clean(s, max) {
      return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").trim().slice(0, max);
    }
    var merchant = f("00", "BR.GOV.BCB.PIX") + f("01", key.trim());
    var p = f("00", "01") + f("26", merchant) + f("52", "0000") + f("53", "986");
    if (amount > 0) p += f("54", amount.toFixed(2));
    p += f("58", "BR") + f("59", clean(name, 25) || "RECEBEDOR") + f("60", clean(city, 15) || "BRASIL");
    p += f("62", f("05", (txid || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***"));
    p += "6304";
    return p + crc16(p);
  }
  var api = { inss: inss, irrf: irrf, netSalary: netSalary, fgtsAnniversary: fgtsAnniversary, loan: loan, compound: compound, cdbIrRate: cdbIrRate, pixPayload: pixPayload, crc16: crc16 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CalcBR = api;
})(typeof window !== "undefined" ? window : globalThis);
