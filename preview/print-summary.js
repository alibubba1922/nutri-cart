/* Nutri-Cart Shopping Summary printout (2026-12-04).
   A labelled shopping summary for 72 mm thermal paper (Zebra QLn320, 203 dpi, 576 dots).
   NOT a receipt: no store logos/headers, store/cashier/register/transaction numbers, payment or tender lines,
   return policies or tax registration numbers. Loaded on demand by store-picker.js.
   All money is integer cents. Barcodes: own small EAN-13 / Code 128 encoders (no library). */
(function (root) {
  "use strict";
  var W = 38, CI = 12, CQ = 8, CP = 7, CT = 8;           // text grid: 12+1+8+1+7+1+8 = 38 chars
  var DPI = 203, MAXD = 568, BAR_DOTS = 80;               // 576 printable dots, keep 8 dots spare
  var TAXES = [12, 5, 0];

  // ---------- money (integer cents only) ----------
  function toCents(v) { var n = +v; if (!isFinite(n) || n < 0) return 0; return Math.round(n * 100 + 1e-6); }
  function money(c) { c = Math.round(c); var neg = c < 0, a = Math.abs(c), d = a % 100; return (neg ? "-" : "") + Math.floor(a / 100) + "." + (d < 10 ? "0" : "") + d; }
  // qty in thousandths (1 unit = 1000, 1.5 kg = 1500); half-up to the cent
  function lineCents(qtyMilli, unitCents) { return Math.floor((qtyMilli * unitCents + 500) / 1000); }
  function taxCents(sub, pct) { return Math.floor((sub * pct + 50) / 100); }

  // ---------- text helpers ----------
  function ascii(s) {
    s = String(s == null ? "" : s).replace(/[œŒ]/g, function (x) { return x === "œ" ? "oe" : "OE"; }).replace(/[æÆ]/g, "ae").replace(/ß/g, "ss")
      .replace(/[‐-―−]/g, "-").replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"').replace(/×/g, "x").replace(/[·•]/g, "-");
    try { s = s.normalize("NFKD"); } catch (e) {}
    return s.replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, " ").replace(/\s+/g, " ").trim();
  }
  function padR(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
  function padL(s, n) { s = String(s); while (s.length < n) s = " " + s; return s; }
  function center(s, n) { s = String(s); var l = Math.floor((n - s.length) / 2); return l > 0 ? padR(padL(s, s.length + l), n).replace(/\s+$/, "") : s; }
  function wrap(s, n) {
    var out = [], cur = "";
    ascii(s).split(" ").forEach(function (w) {
      if (!w) return;
      while (w.length > n) { if (cur) { out.push(cur); cur = ""; } out.push(w.slice(0, n)); w = w.slice(n); }
      if (!w) return;
      if (!cur) cur = w; else if (cur.length + 1 + w.length <= n) cur += " " + w; else { out.push(cur); cur = w; }
    });
    if (cur) out.push(cur);
    return out.length ? out : [""];
  }
  function lr(l, r) { l = String(l); r = String(r); var sp = W - l.length - r.length; return sp >= 1 ? l + padL("", sp) + r : null; }

  // ---------- barcodes ----------
  function eanCheck(d12) { var s = 0; for (var i = 0; i < 12; i++) s += (+d12[i]) * (i % 2 ? 3 : 1); return (10 - s % 10) % 10; }
  // returns {type:"ean13", data:13 digits, from:"UPC-A"|"EAN-13"} or null
  function retailCode(code) {
    code = String(code == null ? "" : code).trim();
    if (/^\d{12}$/.test(code)) { var e = "0" + code; return eanCheck(e) === +e[12] ? { type: "ean13", data: e, label: "UPC " + code } : null; }
    if (/^\d{13}$/.test(code)) {
      if (eanCheck(code) !== +code[12]) return null;
      return { type: "ean13", data: code, label: code[0] === "0" ? "UPC " + code.slice(1) : "EAN " + code };
    }
    return null;
  }
  var EL = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"],
      EG = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"],
      ER = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"],
      EP = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
  function ean13Bits(d) { // 95 modules, no quiet zone
    if (!/^\d{13}$/.test(d) || eanCheck(d) !== +d[12]) throw new Error("bad EAN-13 " + d);
    var p = EP[+d[0]], b = "101", i;
    for (i = 1; i <= 6; i++) b += (p[i - 1] === "L" ? EL : EG)[+d[i]];
    b += "01010";
    for (i = 7; i <= 12; i++) b += ER[+d[i]];
    return b + "101";
  }
  var C128 = ["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
  // Code 128 using subsets B and C (C for digit runs of 4+). Returns {vals:[symbol values incl start+check], segs:[{set,txt}]}
  function c128Encode(s) {
    s = String(s);
    if (!s.length || /[^\x20-\x7e]/.test(s)) return null;
    var segs = [], i = 0;
    while (i < s.length) {
      var j = i; while (j < s.length && s.charCodeAt(j) >= 48 && s.charCodeAt(j) <= 57) j++;
      var run = j - i;
      if (run >= 4) { var even = run - (run % 2); if (run % 2 && i === 0) { segs.push({ set: "B", txt: s[i] }); i++; even = run - 1; } segs.push({ set: "C", txt: s.substr(i, even) }); i += even; }
      else { var k = i; while (k < s.length) { var m = k; while (m < s.length && s.charCodeAt(m) >= 48 && s.charCodeAt(m) <= 57) m++; if (m - k >= 4) break; k = m > k ? m : k + 1; } segs.push({ set: "B", txt: s.slice(i, k) }); i = k; }
    }
    // merge adjacent B segments
    var mg = []; segs.forEach(function (g) { var l = mg[mg.length - 1]; if (l && l.set === g.set && g.set === "B") l.txt += g.txt; else mg.push({ set: g.set, txt: g.txt }); });
    var vals = [], cur = null;
    mg.forEach(function (g) {
      if (cur === null) vals.push(g.set === "C" ? 105 : 104); else if (cur !== g.set) vals.push(g.set === "C" ? 99 : 100);
      cur = g.set;
      if (g.set === "C") for (var a = 0; a < g.txt.length; a += 2) vals.push(+g.txt.substr(a, 2));
      else for (var b = 0; b < g.txt.length; b++) vals.push(g.txt.charCodeAt(b) - 32);
    });
    var sum = vals[0]; for (var q = 1; q < vals.length; q++) sum += q * vals[q];
    vals.push(sum % 103);
    return { vals: vals, segs: mg };
  }
  function c128Bits(enc) {
    var b = "";
    enc.vals.concat([106]).forEach(function (v) { var p = C128[v], bar = true; for (var i = 0; i < p.length; i++) { b += (bar ? "1" : "0").repeat(+p[i]); bar = !bar; } });
    return b;
  }
  // a barcode block that fits 72 mm, or null. qz = quiet zone modules (left,right)
  function barcode(kind, data, label) {
    var bits, ql, qr;
    if (kind === "ean13") { bits = ean13Bits(data); ql = 11; qr = 7; }
    else { var enc = c128Encode(data); if (!enc) return null; bits = c128Bits(enc); ql = qr = 10; var segs = enc.segs; }
    var total = ql + bits.length + qr, m = total * 3 <= MAXD ? 3 : total * 2 <= MAXD ? 2 : 0;
    if (!m) return null;
    return { t: "bc", kind: kind, data: data, label: label, bits: bits, ql: ql, qr: qr, m: m, segs: segs || null, dots: total * m };
  }

  // ---------- cart -> summary lines ----------
  function kgRate(c) { var m = /@ \$(\d+(?:\.\d{1,2})?)\/kg/.exec(String(c.n || "")); return m ? toCents(m[1]) : null; }
  function baseName(c) { return String(c.n || "").replace(/\s+\d+(?:\.\d+)?\s*kg\s*\(.*$/, "").trim() || String(c.code || "Item"); }
  function buildLines(rows) {
    var lines = [];
    (rows || []).forEach(function (c) {
      if (!c || typeof c !== "object") return;
      var code = String(c.code == null ? "" : c.code), weighed = c.wlb != null || kgRate(c) != null;
      if (weighed) {
        var g = Math.round((+c.qty || 0) * 1000), rate = kgRate(c);
        if (rate == null && g > 0) rate = Math.floor((toCents(c.p) * 1000 + Math.floor(g / 2)) / g);
        if (g > 0 && rate != null) { lines.push({ code: code, name: baseName(c), qtyMilli: g, unit: rate, kg: true, scans: 1 }); return; }
        weighed = false; // no usable weight: fall through and count it as one item at its line price
      }
      var q = Math.round(+c.qty); if (!(q >= 1) || Math.abs(+c.qty - q) > 1e-9) q = 1;
      var lineC = toCents(c.p), unit = q > 1 ? Math.round(lineC / q) : lineC;
      if (q > 1 && unit * q !== lineC) { q = 1; unit = lineC; }
      var name = String(c.n || code || "Item"), hit = null;
      for (var i = 0; i < lines.length; i++) { var L = lines[i]; if (!L.kg && L.code === code && L.unit === unit && L.name === name) { hit = L; break; } }
      if (hit) { hit.qtyMilli += q * 1000; hit.scans++; } else lines.push({ code: code, name: name, qtyMilli: q * 1000, unit: unit, kg: false, scans: 1 });
    });
    lines.forEach(function (L) { L.total = lineCents(L.qtyMilli, L.unit); });
    return lines;
  }
  function totals(lines, pct) {
    var sub = 0; lines.forEach(function (L) { sub += L.total; });
    var tax = taxCents(sub, pct);
    return { sub: sub, tax: tax, total: sub + tax, pct: pct };
  }
  function qtyStr(L) { if (!L.kg) return String(L.qtyMilli / 1000); var g = L.qtyMilli, r = g % 1000; return Math.floor(g / 1000) + "." + ("00" + r).slice(-3) + "kg"; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function makeId(d, rnd) { return "NC-" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + "-" + rnd; }
  function randHex() {
    var a = new Uint8Array(2);
    try { (root.crypto || {}).getRandomValues(a); } catch (e) { a[0] = Math.random() * 256; a[1] = Math.random() * 256; }
    return ("0" + a[0].toString(16)).slice(-2) + ("0" + a[1].toString(16)).slice(-2);
  }
  // model = {rows, pct, store, date, id} -> {blocks, lines, totals}
  function layout(model) {
    var pct = TAXES.indexOf(+model.pct) >= 0 ? +model.pct : 12, lines = buildLines(model.rows), T = totals(lines, pct), B = [], d = model.date || new Date();
    var txt = function (s, cls) { if (String(s).length > W) throw new Error("line too long: " + s); B.push({ t: "l", s: String(s), cls: cls || "" }); };
    var rule = function (ch) { txt(new Array(W + 1).join(ch || "-"), "r"); };
    B.push({ t: "h1", s: "NUTRI-CART SHOPPING SUMMARY" });
    B.push({ t: "h2", s: "NOT A RECEIPT" });
    wrap("Shopping list estimate made with the Nutri-Cart app. Not a receipt or proof of purchase.", W).forEach(function (s) { txt(center(s, W), "c"); });
    rule("=");
    wrap("Planned store: " + (model.store ? ascii(model.store) : "not chosen"), W).forEach(function (s) { txt(s); });
    txt("Made: " + d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()));
    txt("Summary ID: " + model.id);
    rule("-");
    txt(padR("ITEM", CI) + " " + padL("QTY", CQ) + " " + padL("PRICE", CP) + " " + padL("TOTAL", CT), "b");
    rule("-");
    if (!lines.length) txt(center("(cart is empty)", W), "c");
    lines.forEach(function (L) {
      var q = qtyStr(L), p = money(L.unit), t = money(L.total);
      if (q.length <= CQ && p.length <= CP && t.length <= CT) {
        var nm = wrap(L.name, CI);
        txt(padR(nm[0], CI) + " " + padL(q, CQ) + " " + padL(p, CP) + " " + padL(t, CT));
        for (var i = 1; i < nm.length; i++) txt(nm[i]);
      } else { // amounts too wide for the columns: name full width, math on its own right-aligned line(s)
        wrap(L.name, W).forEach(function (s) { txt(s); });
        wrap(q + " x " + p + " = " + t, W).forEach(function (s) { txt(padL(s, W)); });
      }
      if (L.kg) txt("  " + q + " @ $" + p + "/kg", "s");
      var rc = retailCode(L.code), bc = null;
      if (rc) bc = barcode("ean13", rc.data, rc.label);
      else if (L.code) bc = barcode("c128", ascii(L.code), "CODE " + ascii(L.code));
      if (bc) B.push(bc); else if (L.code) { wrap("Code " + ascii(L.code) + " (too long for a barcode)", W).forEach(function (s) { txt(s, "s"); }); }
    });
    rule("-");
    var scans = 0; lines.forEach(function (L) { scans += L.scans; });
    txt(lr("Lines: " + lines.length, "Scans: " + scans) || ("Lines: " + lines.length));
    var rowsT = [["Subtotal", "$" + money(T.sub)], ["Tax est. " + pct + "% on subtotal", "$" + money(T.tax)], ["TOTAL (ESTIMATE)", "$" + money(T.total)]];
    rowsT.forEach(function (r, i) { var s = lr(r[0], r[1]); if (s) txt(s, i === 2 ? "b" : ""); else { txt(r[0], i === 2 ? "b" : ""); txt(padL(r[1], W), i === 2 ? "b" : ""); } });
    rule("=");
    var idb = barcode("c128", model.id, model.id);
    if (idb) B.push(idb);
    rule("-");
    txt(center("Not a receipt or proof of purchase.", W), "c b");
    txt(center("Prices are estimates.", W), "c b");
    txt(center("Nutri-Cart - not affiliated with any", W), "c");
    txt(center("store. NOT A RECEIPT.", W), "c");
    return { blocks: B, lines: lines, totals: T };
  }

  // ---------- ZPL (Zebra, 203 dpi, ^PW576) ----------
  function zEsc(s) { return String(s).replace(/[_^~]/g, function (c) { return "_" + c.charCodeAt(0).toString(16).toUpperCase(); }); }
  function zC128Data(bc) { // mode N with explicit subset invocation, mirrors the on-screen encoding exactly
    var out = "", cur = null;
    bc.segs.forEach(function (g) {
      out += cur === null ? (g.set === "C" ? ">;" : ">:") : (g.set === "C" ? ">5" : ">6");
      cur = g.set; out += g.set === "B" ? g.txt.replace(/>/g, "><") : g.txt;
    });
    return out;
  }
  function toZPL(L) {
    var o = ["^XA", "^FXNutri-Cart Shopping Summary - NOT A RECEIPT^FS", "^CI28", "^PW576", "^LH0,0", "^MNN", "^PON"], y = 16, X0 = (576 - W * 12) / 2;
    L.blocks.forEach(function (b) {
      if (b.t === "h1") { o.push("^FO0," + y + "^A0N,30,24^FB576,1,0,C^FH^FD" + zEsc(b.s) + "^FS"); y += 40; }
      else if (b.t === "h2") { o.push("^FO98," + y + "^GB380,52,52^FS"); o.push("^FO98," + (y + 9) + "^A0N,38,34^FR^FB380,1,0,C^FH^FD" + zEsc(b.s) + "^FS"); y += 64; }
      else if (b.t === "l") { o.push("^FO" + X0 + "," + y + "^ADN,18,10^FH^FD" + zEsc(b.s) + "^FS"); y += 24; }
      else if (b.t === "bc") {
        var w = b.bits.length * b.m, x = Math.round((576 - w) / 2);
        if (b.kind === "ean13") o.push("^FO" + x + "," + (y + 4) + "^BY" + b.m + "^BEN," + BAR_DOTS + ",N,N^FD" + b.data.slice(0, 12) + "^FS");
        else o.push("^FO" + x + "," + (y + 4) + "^BY" + b.m + "^BCN," + BAR_DOTS + ",N,N,N,N^FH^FD" + zEsc(zC128Data(b)) + "^FS");
        y += BAR_DOTS + 18;
        o.push("^FO" + X0 + "," + y + "^ADN,18,10^FH^FD" + zEsc(center(b.label, W)) + "^FS"); y += 30;
      }
    });
    y += 24;
    o.splice(6, 0, "^LL" + y);
    o.push("^XZ");
    return o.join("\n") + "\n";
  }

  var core = { W: W, TAXES: TAXES, toCents: toCents, money: money, lineCents: lineCents, taxCents: taxCents, ascii: ascii, wrap: wrap,
    eanCheck: eanCheck, retailCode: retailCode, ean13Bits: ean13Bits, c128Encode: c128Encode, c128Bits: c128Bits, barcode: barcode,
    buildLines: buildLines, totals: totals, layout: layout, toZPL: toZPL, makeId: makeId, zC128Data: zC128Data, DPI: DPI, MAXD: MAXD };
  if (typeof module === "object" && module.exports) { module.exports = core; return; }

  // ---------- browser UI ----------
  var doc = root.document, MM = 25.4 / DPI, st = { pct: 12, id: null, date: null, L: null };
  function svgFor(b) {
    var NS = "http://www.w3.org/2000/svg", tot = b.ql + b.bits.length + b.qr, s = doc.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 " + tot + " 10"); s.setAttribute("preserveAspectRatio", "none");
    s.setAttribute("shape-rendering", "crispEdges"); s.setAttribute("role", "img"); s.setAttribute("aria-label", "Barcode " + b.label);
    s.style.width = (tot * b.m * MM).toFixed(4) + "mm"; s.style.height = (BAR_DOTS * MM).toFixed(3) + "mm";
    var d = "", i = 0, bits = b.bits;
    while (i < bits.length) { if (bits[i] === "1") { var j = i; while (j < bits.length && bits[j] === "1") j++; d += "M" + (b.ql + i) + " 0h" + (j - i) + "v10h-" + (j - i) + "z"; i = j; } else i++; }
    var bg = doc.createElementNS(NS, "rect"); bg.setAttribute("width", tot); bg.setAttribute("height", 10); bg.setAttribute("fill", "#fff"); s.appendChild(bg);
    var p = doc.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "#000"); s.appendChild(p);
    s.dataset.kind = b.kind; s.dataset.data = b.data; s.dataset.m = b.m;
    return s;
  }
  var CSS = "#ncPS{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.72);overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 0 40px}" +
    "#ncPS .ncTb{max-width:340px;margin:0 auto 10px;background:#fff;color:#000;border-radius:10px;padding:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:16px system-ui,sans-serif}" +
    "#ncPS .ncTb b{flex-basis:100%}#ncPS .ncTb label{display:flex;align-items:center;gap:6px;flex-basis:100%}" +
    "#ncPS .ncTb select{min-height:44px;font-size:16px;flex:1}#ncPS .ncTb button{min-height:48px;flex:1 1 45%;margin:0}" +
    "#ncSheet{width:72mm;box-sizing:border-box;margin:0 auto;padding:3mm 3mm 6mm;background:#fff;color:#000;font-family:'Courier New',Courier,'Liberation Mono','Noto Sans Mono','Droid Sans Mono',monospace;font-size:10.8px;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    "#ncSheet .l{white-space:pre;overflow:visible}#ncSheet .b{font-weight:700}#ncSheet .s{font-size:.95em}" +
    "#ncSheet .h1{text-align:center;font-weight:700;font-size:1.3em;letter-spacing:0;margin:0 0 1.5mm;white-space:nowrap}" +
    "#ncSheet .h2{text-align:center;font-weight:700;font-size:1.7em;background:#000;color:#fff;margin:0 4mm 1.5mm;padding:1mm 0;white-space:nowrap}" +
    "#ncSheet .bc{margin:1mm -3mm .5mm;text-align:center;line-height:0}#ncSheet .bc svg{display:inline-block}#ncSheet .bcl{margin-bottom:1.5mm}" +
    "@media print{html,html body{background:#fff!important;margin:0!important;padding:0!important;min-height:0!important}" +
    "html body>*:not(#ncPS){display:none!important}#ncPS{position:static;background:none;padding:0;overflow:visible}#ncPS .ncTb{display:none}#ncSheet{margin:0}}";
  var PAGE = "@page{size:72mm 200mm;margin:0}";
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function curCart() { try { if (root.__test && root.__test.cart) return root.__test.cart(); } catch (e) {} try { return cart; } catch (e2) { return []; } }
  function curStore() { try { var k = storeSel(); return k && STORES[k] ? STORES[k].n : ""; } catch (e) { return ""; } }
  function fitFont(sheet) { // shrink the font if this device's monospace font is wider than Courier
    var probe = el("span", "l", new Array(W + 1).join("M")); probe.style.cssText = "position:absolute;visibility:hidden"; sheet.appendChild(probe);
    var avail = sheet.clientWidth - 2 * (3 * 96 / 25.4), fs = 10.8;
    while (probe.getBoundingClientRect().width > avail - 0.5 && fs > 7) { fs -= 0.2; sheet.style.fontSize = fs + "px"; }
    probe.remove();
  }
  function render() {
    st.L = layout({ rows: curCart(), pct: st.pct, store: curStore(), date: st.date, id: st.id });
    var sh = doc.getElementById("ncSheet"); sh.textContent = "";
    st.L.blocks.forEach(function (b) {
      if (b.t === "bc") { var w = el("div", "bc"); w.appendChild(svgFor(b)); sh.appendChild(w); sh.appendChild(el("div", "l s bcl", center(b.label, W))); }
      else if (b.t === "h1" || b.t === "h2") sh.appendChild(el("div", b.t, b.s));
      else sh.appendChild(el("div", "l " + b.cls, b.s));
    });
    fitFont(sh); setPage();
    var empty = !st.L.lines.length; doc.getElementById("ncPr").disabled = empty; doc.getElementById("ncZ").disabled = empty;
  }
  function setPage() { // one roll: page exactly as long as the summary
    var sh = doc.getElementById("ncSheet"), h = Math.ceil(sh.getBoundingClientRect().height * 25.4 / 96) + 2;
    PAGE = "@page{size:72mm " + Math.max(40, h) + "mm;margin:0}";
    var s = doc.getElementById("ncPage"); if (s) s.textContent = PAGE;
  }
  function download() {
    if (!st.L) return; var z = toZPL(st.L), a = doc.createElement("a");
    a.href = URL.createObjectURL(new Blob([z], { type: "text/plain" })); a.download = "nutri-cart-summary-" + st.id + ".zpl";
    doc.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function close() { var o = doc.getElementById("ncPS"); if (o) o.remove(); doc.removeEventListener("keydown", onKey); var b = doc.getElementById("ncPrintBtn"); if (b) b.focus(); }
  function onKey(e) { if (e.key === "Escape") close(); }
  function open() {
    close();
    if (!doc.getElementById("ncCss")) { var c = el("style"); c.id = "ncCss"; c.textContent = CSS; doc.head.appendChild(c); var p = el("style"); p.id = "ncPage"; p.textContent = PAGE; doc.head.appendChild(p); }
    st.date = new Date(); st.id = makeId(st.date, randHex());
    var o = el("div"); o.id = "ncPS"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Nutri-Cart shopping summary printout");
    var tb = el("div", "ncTb"); tb.appendChild(el("b", "", "Shopping summary (not a receipt)"));
    var lab = el("label", "", "Tax estimate"), sel = el("select"); sel.id = "ncTax";
    [[12, "12% (BC GST + PST)"], [5, "5% (GST only)"], [0, "0% (no tax)"]].forEach(function (t) { var op = el("option", "", t[1]); op.value = t[0]; if (t[0] === st.pct) op.selected = true; sel.appendChild(op); });
    sel.onchange = function () { st.pct = +sel.value; render(); }; lab.appendChild(sel); tb.appendChild(lab);
    var pr = el("button", "", "🖨️ Print"); pr.id = "ncPr"; pr.type = "button"; pr.onclick = function () { setPage(); root.print(); };
    var zb = el("button", "alt", "⬇️ Download ZPL"); zb.id = "ncZ"; zb.type = "button"; zb.onclick = download;
    var cl = el("button", "alt", "Close"); cl.id = "ncX"; cl.type = "button"; cl.onclick = close;
    tb.appendChild(pr); tb.appendChild(zb); tb.appendChild(cl); o.appendChild(tb);
    var sh = el("div"); sh.id = "ncSheet"; o.appendChild(sh);
    o.addEventListener("click", function (e) { if (e.target === o) close(); });
    doc.body.appendChild(o); doc.addEventListener("keydown", onKey);
    render(); cl.focus();
    return st.L;
  }
  root.addEventListener("beforeprint", function () { if (doc.getElementById("ncSheet")) setPage(); });
  root.NCPrint = { open: open, close: close, render: render, zpl: function () { return st.L ? toZPL(st.L) : ""; }, state: function () { return st; }, core: core };
})(typeof window !== "undefined" ? window : globalThis);
