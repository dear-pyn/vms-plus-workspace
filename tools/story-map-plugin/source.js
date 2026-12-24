figma.showUI(__html__, { width: 400, height: 620 });

const HOLS = ["2026-12-31", "2027-01-01", "2027-04-06", "2027-04-13", "2027-04-14", "2027-04-15", "2027-05-03", "2027-05-04"];
const MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const SEP = " › ";
const STC = { "To do": "#E6E6E6", "In progress": "#FFE299", "Testing": "#C2E5FF", "Done": "#CDF4D3", "ยังไม่มีการ์ด": "#FFFFFF" };
const TINT = ["#DDE3FF", "#D1FADF", "#FEE4E2", "#FEF0C7", "#E0F2FE", "#FCE7F6"];
const rgb = (hex) => { const [r, g, b] = hex.slice(1).match(/../g).map((x) => parseInt(x, 16) / 255); return { r, g, b }; };
const solid = (hex) => ({ type: "SOLID", color: rgb(hex) });
const pd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const iso = (d) => d.toISOString().slice(0, 10);
const add = (s, n) => iso(new Date(pd(s).getTime() + n * 864e5));
const fs = (s) => pd(s).getUTCDate() + " " + MON[pd(s).getUTCMonth()];
const isOff = (s) => { const w = pd(s).getUTCDay(); return w === 0 || w === 6 || HOLS.indexOf(s) >= 0; };
const wd = (a, b) => { let n = 0; for (let s = a; s <= b; s = add(s, 1)) if (!isOff(s)) n++; return n; };
const endAfter = (st, days) => { let s = st, n = 0; const need = Math.max(1, Math.ceil(days)); for (;; s = add(s, 1)) if (!isOff(s) && ++n >= need) return s; };
const round1 = (x) => Math.round(x * 10) / 10;

function getCfg() {
  let c; try { c = JSON.parse(figma.root.getPluginData("cfg") || "null"); } catch (e) { c = null; }
  if (!c || !Array.isArray(c.rows) || !c.rows.length) c = { n: 12, e: 80, rows: DATA.def.map((r) => Object.assign({}, r)) };
  return c;
}
function saveCfg(c) { figma.root.setPluginData("cfg", JSON.stringify(c)); }
figma.ui.onmessage = async (m) => {
  try {
    if (m.type === "init") { figma.ui.postMessage({ type: "cfg", cfg: getCfg(), exported: DATA.exported, count: DATA.items.length }); return; }
    if (m.type === "save") { saveCfg(m.cfg); return; }
    if (m.type === "build") { saveCfg(m.cfg); await build(m.cfg, !!m.noLater); return; }
    if (m.type === "calc") { saveCfg(m.cfg); await calc(m.cfg); return; }
  } catch (e) { figma.ui.postMessage({ type: "error", message: String(e && e.message || e) }); }
};

async function fonts() {
  const av = await figma.listAvailableFontsAsync();
  const has = (f, s) => av.some((x) => x.fontName.family === f && x.fontName.style === s);
  const face = has("Noto Sans Thai", "Regular") ? { family: "Noto Sans Thai", style: "Regular" } : { family: "Inter", style: "Medium" };
  await figma.loadFontAsync(face);
  const bold = has(face.family, "Bold") ? { family: face.family, style: "Bold" } : face;
  await figma.loadFontAsync(bold);
  return { face, bold };
}
function stickyText(it) {
  const st = !it.flo ? "ยังไม่มีการ์ด" : it.st === "done" ? "Done" : /Ready|Testing/i.test(it.st || "") ? "Testing" : it.st === "in_progress" ? "In progress" : "To do";
  const head = (it.flo || "ไม่มีการ์ด") + (it.code ? " · " + it.code : "");
  const t = it.title.length > 90 ? it.title.slice(0, 90) + "…" : it.title;
  const lines = [head, t, "MD: " + (it.md == null ? "?" : it.md) + "   👤 ?", "สถานะ FLO: " + st, (it.due ? "กำหนด " + fs(it.due) + " · " : "") + (it.tier || "")];
  return { text: lines.join("\n"), st, head };
}
async function build(cfg, noLater) {
  const F = await fonts();
  const rows = cfg.rows.map((r) => ({ id: r.id, name: r.name, s: r.s, e: r.e }));
  rows.push({ id: "later", name: "ไม่เข้า 1.1.0" });
  rows.push({ id: "cut", name: "ตัดออก (ใส่ 'เหตุผลตัด: …' ในโน้ต)" });
  const ids = rows.map((r) => r.id);
  const page = figma.currentPage;
  const x0 = figma.viewport.center.x - 400;
  let y = page.children.reduce((b, n) => Math.max(b, n.y + n.height), figma.viewport.center.y) + 160;
  const SW = 250, SH = 250, GAP = 20, COLS = 2, CW = COLS * SW + (COLS + 1) * GAP, LBL = 300;
  const made = [];
  const text = (s, x, yy, size, bold) => { const t = figma.createText(); t.fontName = bold ? F.bold : F.face; t.fontSize = size; t.characters = s; t.x = x; t.y = yy; made.push(t); return t; };
  const title = text("Story Map JO1 · วาง " + DATA.exported + " · ย้ายโน้ตข้ามแถว · แก้ MD/👤 ในโน้ต · แล้วกด 'คำนวณ capacity' ในปลั๊กอิน", x0, y - 90, 22, true);
  DATA.dom.forEach((d, i) => text(d[1], x0 + LBL + i * (CW + 40), y - 40, 18, true));
  for (let ri = 0; ri < rows.length; ri++) {
    const r = rows[ri];
    if (r.id === "later" && noLater) continue;
    const per = DATA.dom.map((d) => DATA.items.filter((it) => it.dom === d[0] && (ids.indexOf(it.rc0) >= 0 ? it.rc0 : "later") === r.id));
    const maxN = per.reduce((m, a) => Math.max(m, a.length), 0);
    const H = Math.max(300, Math.ceil(maxN / COLS) * (SH + GAP) + GAP + 20);
    text(r.name + (r.s && r.e ? "\n" + fs(r.s) + " – " + fs(r.e) : ""), x0, y + 10, 20, true);
    for (let di = 0; di < DATA.dom.length; di++) {
      const sec = figma.createSection();
      sec.name = r.name + SEP + DATA.dom[di][1];
      sec.x = x0 + LBL + di * (CW + 40); sec.y = y;
      sec.resizeWithoutConstraints(CW, H);
      sec.fills = [solid(TINT[ri % TINT.length])];
      made.push(sec);
      per[di].forEach((it, k) => {
        const s = figma.createSticky();
        const tx = stickyText(it);
        s.text.fontName = F.face;
        s.text.characters = tx.text;
        s.fills = [solid(STC[tx.st])];
        if (it.flo) { try { s.text.setRangeHyperlink(0, tx.head.length, { type: "URL", value: "https://flo.odt.co.th/products/205/items/" + it.flo.replace("MTD-", "") }); } catch (e) {} }
        s.setPluginData("key", it.key);
        sec.appendChild(s);
        s.x = GAP + (k % COLS) * (SW + GAP); s.y = GAP + Math.floor(k / COLS) * (SH + GAP);
      });
    }
    y += H + 40;
  }
  figma.viewport.scrollAndZoomIntoView(made.slice(0, 40));
  figma.ui.postMessage({ type: "built", count: DATA.items.length });
}

async function calc(cfg) {
  const F = await fonts();
  const eff = cfg.e / 100, perDay = cfg.n * eff;
  const secs = figma.currentPage.findAll((n) => n.type === "SECTION" && n.name.indexOf(SEP) > 0);
  const by = {}, order = [];
  const cutNoReason = [];
  secs.forEach((sec) => {
    const rn = sec.name.split(SEP)[0];
    if (!by[rn]) { by[rn] = { name: rn, n: 0, md: 0, unest: 0, who: {} }; order.push(rn); }
    sec.children.forEach((c) => {
      if (c.type !== "STICKY") return;
      const t = c.text.characters;
      const md = /MD:\s*([0-9]+(?:\.[0-9]+)?)/.exec(t), w = /👤\s*([^\s·]+)/.exec(t);
      const row = by[rn]; row.n++;
      const isCut = rn.indexOf("ตัดออก") === 0;
      if (isCut) { if (!/เหตุผลตัด:\s*\S/.test(t)) cutNoReason.push(t.split("\n")[0]); return; }
      if (md) row.md += parseFloat(md[1]); else row.unest++;
      const who = w && w[1] !== "?" ? w[1] : "(ยังไม่มอบหมาย)";
      if (md) row.who[who] = (row.who[who] || 0) + parseFloat(md[1]);
    });
  });
  const cfgRows = cfg.rows;
  const result = [];
  const first = cfgRows.filter((r) => r.s && r.e).map((r) => r.s).sort()[0] || "2027-01-04";
  let run = 0;
  const lines = [];
  cfgRows.forEach((r, i) => {
    const b = by[r.name] || { n: 0, md: 0, unest: 0, who: {} };
    const dated = r.s && r.e && r.e >= r.s;
    const cap = dated ? wd(r.s, r.e) * perDay : null;
    run += b.md;
    const over = cap != null && b.md > cap;
    result.push({ name: r.name, dates: dated ? fs(r.s) + "–" + fs(r.e) : "", n: b.n, md: round1(b.md), unest: b.unest, cap: cap == null ? null : round1(cap), over, short: over ? round1(b.md - cap) : 0, days: over ? Math.ceil((b.md - cap) / perDay) : 0 });
    if (dated && cfgRows.filter((x) => x.s && x.e).indexOf(r) > 0) {
      const fin = endAfter(first, run / perDay), ok = fin <= r.e;
      lines.push({ label: "รวมถึง " + r.name + " (" + round1(run) + " MD)", fin: fs(fin), ok, late: ok ? 0 : wd(add(r.e, 1), fin) });
    }
  });
  const persons = {};
  Object.keys(by).forEach((rn) => { if (rn.indexOf("ตัดออก") === 0 || rn === "ไม่เข้า 1.1.0") return; Object.keys(by[rn].who).forEach((w) => { persons[w] = persons[w] || {}; persons[w][rn] = round1(by[rn].who[w]); }); });
  const rest = ["ไม่เข้า 1.1.0"].map((n) => by[n]).filter(Boolean)[0];
  const out = { rows: result, lines, persons, perDay: round1(perDay), cutNoReason, unestTotal: result.reduce((s, r) => s + r.unest, 0), later: rest ? rest.n : 0 };
  // เขียนสรุปลงบอร์ด
  const old = figma.currentPage.findAll((n) => n.type === "SECTION" && n.name.indexOf("สรุป Capacity") === 0);
  old.forEach((n) => n.remove());
  const sec = figma.createSection(); sec.name = "สรุป Capacity · คำนวณ " + new Date().toLocaleString("th-TH");
  const SW = 250, SH = 250, G = 20; const notes = [];
  result.forEach((r) => notes.push({ c: r.cap == null ? "#E6E6E6" : r.over ? "#FFC7C2" : "#CDF4D3", t: r.name + (r.dates ? " (" + r.dates + ")" : "") + "\n" + r.n + " ใบ · " + r.md + " MD" + (r.cap != null ? " / ความจุ " + r.cap : "") + "\n" + (r.cap == null ? "ไม่ใส่วัน = ไม่คิดความจุ" : r.over ? "✗ ล้น " + r.short + " MD ≈ " + r.days + " วันทำการ" : "✓ ทัน") + (r.unest ? "\n⚠ ยังไม่ประเมิน MD " + r.unest + " ใบ" : "") }));
  lines.forEach((l) => notes.push({ c: l.ok ? "#CDF4D3" : "#FFC7C2", t: l.label + "\nเสร็จ " + l.fin + (l.ok ? "\n✓ ทันก่อนวันจบแถว" : "\n✗ เลยไป " + l.late + " วันทำการ") }));
  Object.keys(persons).forEach((w) => notes.push({ c: "#E6E6E6", t: "👤 " + w + "\n" + Object.keys(persons[w]).map((rn) => rn + ": " + persons[w][rn] + " MD").join("\n") }));
  if (cutNoReason.length) notes.push({ c: "#FFC7C2", t: "⚠ โน้ตในแถว 'ตัดออก' ที่ยังไม่มีเหตุผล (" + cutNoReason.length + ")\n" + cutNoReason.slice(0, 6).join("\n") });
  const COLS = 4;
  sec.resizeWithoutConstraints(COLS * (SW + G) + G, Math.ceil(notes.length / COLS) * (SH + G) + G);
  const vb = figma.currentPage.children.filter((n) => n !== sec).reduce((b, n) => Math.min(b, n.y), 1e9);
  sec.x = figma.viewport.center.x - 400; sec.y = (isFinite(vb) && vb < 1e9 ? vb : figma.viewport.center.y) - sec.height - 300;
  notes.forEach((n, k) => { const s = figma.createSticky(); s.text.fontName = F.face; s.text.characters = n.t; s.fills = [solid(n.c)]; sec.appendChild(s); s.x = G + (k % COLS) * (SW + G); s.y = G + Math.floor(k / COLS) * (SH + G); });
  figma.viewport.scrollAndZoomIntoView([sec]);
  figma.ui.postMessage({ type: "calc", out });
}
