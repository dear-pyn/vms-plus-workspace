// GENERATED: npm run plugins:build; edit source.js instead.
const RULE_VERSION="1.0.0";
const COMPONENTS={"input-label":{"name":"Input label","key":"100b172084b1ad5149031c2be07b944e763d0614","kind":"component","source":"Maintenance-Request-Form/figma-export/current-library.json","verification":"source-registry; not yet verified in destination Figma"}};
/** MONEY-001. Shared by web and generated Figma plugin; never coerce invalid/missing values to zero. */
function currency(value) {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return "—";
  if (typeof value !== "number" && typeof value !== "string") throw new TypeError("Invalid currency type");
  if (typeof value === "string" && !/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value.trim())) throw new TypeError("Invalid currency value");
  const number = typeof value === "number" ? value : Number(value.trim().replaceAll(",", ""));
  if (!Number.isFinite(number)) throw new TypeError("Invalid currency value");
  // Deterministic decimal rounding in both browser and Figma sandbox (no Intl dependency).
  let raw = typeof value === "number" ? String(value) : value.trim().replaceAll(",", "");
  const negative = raw.startsWith("-"); raw = raw.replace(/^-/, "");
  if (/[eE]/.test(raw)) {
    const [mantissa, exponent] = raw.toLowerCase().split("e");
    const parts = mantissa.split("."); const digits = parts.join("");
    const position = parts[0].length + Number(exponent);
    raw = position <= 0 ? "0." + "0".repeat(-position) + digits : position >= digits.length ? digits + "0".repeat(position - digits.length) : digits.slice(0, position) + "." + digits.slice(position);
  }
  const [whole, fraction = ""] = raw.split(".");
  let cents = BigInt(whole) * 100n + BigInt(fraction.slice(0, 2).padEnd(2, "0"));
  if (fraction.length > 2 && fraction[2] >= "5") cents += 1n;
  const integer = (cents / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative && cents > 0n ? "-" : "") + integer + "." + (cents % 100n).toString().padStart(2, "0");
}

/* VMS+ · Prototype → Figma — วาดหน้าจอจาก JSON ของ tools/figma-export (npm run figma:export)
 * เป็นภาพวาดจาก DOM (frame · text · icon · svg · image) ไม่ใช่ instance ของ library — ต้องตรวจเทียบ library ก่อนอ้างว่าตรง design
 * แก้ไฟล์นี้แล้ว npm run plugins:build · code.js สร้างอัตโนมัติ ห้ามแก้ตรง */
figma.showUI(__html__, { width: 440, height: 560 });

const WEIGHT = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };
const norm = (s) => s.toLowerCase().replace(/[\s_-]/g, "");
const THAI_FALLBACK = ["IBM Plex Sans Thai", "IBM Plex Sans Thai Looped", "Noto Sans Thai Looped", "Sarabun", "Thonburi", "Inter"];
const ICON_FAMILIES = ["Material Symbols Outlined", "Material Symbols Rounded", "Material Icons Outlined", "Material Icons"];
let busy = false;

const paint = (c) => ({ type: "SOLID", color: { r: c.r, g: c.g, b: c.b }, opacity: c.a });

async function fontResolver() {
  const list = await figma.listAvailableFontsAsync();
  const byFamily = new Map();
  for (const f of list) {
    const k = norm(f.fontName.family);
    if (!byFamily.has(k)) byFamily.set(k, []);
    byFamily.get(k).push(f.fontName);
  }
  const loaded = new Set();
  const misses = new Set();
  const pick = (family, weight, italic) => {
    const styles = byFamily.get(norm(family));
    if (!styles) return null;
    const want = norm((WEIGHT[Math.round(weight / 100) * 100] || "Regular") + (italic ? "Italic" : ""));
    return styles.find((s) => norm(s.style) === want)
      || styles.find((s) => norm(s.style) === norm(WEIGHT[Math.round(weight / 100) * 100] || "Regular"))
      || styles.find((s) => norm(s.style) === "regular") || styles[0];
  };
  async function text(family, weight, italic) {
    let f = pick(family, weight, italic);
    // ห้ามถอยไป Inter: Inter ไม่มีอักษรไทย Figma จะใช้ฟอนต์ไทยแบบไม่มีหัวแทน หน้าตาเพี้ยนจาก browser
    if (!f) { misses.add(family); for (const alt of THAI_FALLBACK) { f = pick(alt, weight, italic); if (f) break; } }
    if (!f) f = { family: "Inter", style: "Regular" };
    const key = f.family + "|" + f.style;
    if (!loaded.has(key)) { await figma.loadFontAsync(f); loaded.add(key); }
    return f;
  }
  const iconFamily = ICON_FAMILIES.find((f) => byFamily.has(norm(f))) || null;
  async function icon() {
    if (!iconFamily) return null;
    const f = pick(iconFamily, 400, false);
    const key = f.family + "|" + f.style;
    if (!loaded.has(key)) { await figma.loadFontAsync(f); loaded.add(key); }
    return f;
  }
  return { text, icon, misses, iconFamily, get fallbackUsed() { return THAI_FALLBACK.find((a) => byFamily.has(norm(a))); } };
}

function place(node, n, ox, oy) {
  node.x = Math.round((n.x - ox) * 100) / 100;
  node.y = Math.round((n.y - oy) * 100) / 100;
}

async function makeText(n, parent, ox, oy, fonts) {
  const t = figma.createText();
  t.fontName = await fonts.text(n.family, n.weight, n.italic);
  t.characters = n.text;
  t.fontSize = Math.max(1, n.size);
  t.lineHeight = { value: Math.max(1, n.lineHeight), unit: "PIXELS" };
  if (n.letterSpacing) t.letterSpacing = { value: n.letterSpacing, unit: "PIXELS" };
  if (n.color) t.fills = [paint(n.color)];
  if (n.decoration && n.decoration.includes("underline")) t.textDecoration = "UNDERLINE";
  if (n.decoration && n.decoration.includes("line-through")) t.textDecoration = "STRIKETHROUGH";
  const align = { center: "CENTER", right: "RIGHT", end: "RIGHT", justify: "JUSTIFIED" }[n.align];
  if (n.lines > 1) {
    t.textAutoResize = "HEIGHT";
    t.resize(Math.max(1, n.w + 2), Math.max(1, n.h));
    if (align) t.textAlignHorizontal = align;
  } else {
    t.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  t.name = n.placeholder ? "placeholder" : n.text.slice(0, 40);
  parent.appendChild(t);
  place(t, n, ox, oy);
  // ข้อความบรรทัดเดียวที่จัดกลาง/ขวา: ขยับตามความกว้างจริงใน Figma
  if (n.lines <= 1 && (align === "CENTER" || align === "RIGHT")) {
    const dx = n.w - t.width;
    t.x += align === "CENTER" ? dx / 2 : dx;
  }
  return t;
}

async function makeIcon(n, parent, ox, oy, fonts, stats) {
  const f = await fonts.icon();
  if (f) {
    const t = figma.createText();
    t.fontName = f;
    t.characters = n.name;
    t.fontSize = n.size || n.h;
    t.lineHeight = { value: n.h, unit: "PIXELS" };
    t.textAutoResize = "WIDTH_AND_HEIGHT";
    if (n.color) t.fills = [paint(n.color)];
    t.name = `icon/${n.name}${n.filled ? " (fill)" : ""}`;
    parent.appendChild(t);
    place(t, n, ox, oy);
    return t;
  }
  stats.iconFallback++;
  const r = figma.createFrame();
  r.name = `icon/${n.name}`;
  r.resize(Math.max(1, n.w), Math.max(1, n.h));
  r.fills = [];
  r.strokes = n.color ? [paint(n.color)] : [];
  r.cornerRadius = 4;
  r.dashPattern = [2, 2];
  parent.appendChild(r);
  place(r, n, ox, oy);
  return r;
}

function decodeData(url) {
  const i = url.indexOf("base64,");
  return i === -1 ? null : figma.base64Decode(url.slice(i + 7));
}

async function make(n, parent, ox, oy, fonts, stats) {
  stats.nodes++;
  if (stats.nodes % 300 === 0) figma.ui.postMessage({ type: "progress", text: `กำลังวาด… ${stats.nodes} ชิ้น` });
  if (n.type === "text") return makeText(n, parent, ox, oy, fonts);
  if (n.type === "icon") return makeIcon(n, parent, ox, oy, fonts, stats);
  if (n.type === "svg") {
    try { const s = figma.createNodeFromSvg(n.svg); s.name = n.name; parent.appendChild(s); place(s, n, ox, oy); return s; }
    catch (e) { stats.svgFallback++; }
  }
  if (n.type === "image" || n.type === "svg") {
    const r = figma.createRectangle();
    r.name = n.name || n.type;
    r.resize(Math.max(1, n.w), Math.max(1, n.h));
    const bytes = n.data && decodeData(n.data);
    if (bytes) {
      try { r.fills = [{ type: "IMAGE", imageHash: figma.createImage(bytes).hash, scaleMode: n.fit === "contain" ? "FIT" : "FILL" }]; }
      catch (e) { r.fills = [{ type: "SOLID", color: { r: 0.9, g: 0.9, b: 0.9 } }]; stats.imageFallback++; }
    } else { r.fills = [{ type: "SOLID", color: { r: 0.9, g: 0.9, b: 0.9 } }]; stats.imageFallback++; }
    parent.appendChild(r);
    place(r, n, ox, oy);
    return r;
  }
  // box
  const f = figma.createFrame();
  f.name = n.name || "box";
  f.resize(Math.max(0.01, n.w), Math.max(0.01, n.h));
  f.fills = n.fill ? [paint(n.fill)] : [];
  f.clipsContent = !!n.clip;
  if (n.stroke) {
    f.strokes = [paint(n.stroke.color)];
    f.strokeAlign = "INSIDE";
    const { top, right, bottom, left } = n.stroke;
    if (top === right && right === bottom && bottom === left) f.strokeWeight = top;
    else { f.strokeTopWeight = top; f.strokeRightWeight = right; f.strokeBottomWeight = bottom; f.strokeLeftWeight = left; }
  }
  const [tl, tr, br, bl] = n.radius || [0, 0, 0, 0];
  if (tl === tr && tr === br && br === bl) f.cornerRadius = tl;
  else { f.topLeftRadius = tl; f.topRightRadius = tr; f.bottomRightRadius = br; f.bottomLeftRadius = bl; }
  if (n.shadows && n.shadows.length) {
    f.effects = n.shadows.map((s) => ({ type: s.inset ? "INNER_SHADOW" : "DROP_SHADOW", color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a }, offset: { x: s.x, y: s.y }, radius: s.blur, spread: s.spread, visible: true, blendMode: "NORMAL" }));
  }
  if (n.opacity < 1) f.opacity = n.opacity;
  parent.appendChild(f);
  place(f, n, ox, oy);
  for (const c of n.children || []) await make(c, f, n.x, n.y, fonts, stats);
  return f;
}

/* layout "scenes" (npm run figma:scenes): Section ละ scene · หัวข้อ "Scene N · ชื่อ" · รายการที่เปลี่ยนตาม artifact
 * แถวละสถานะของหน้าจอ (ชื่อแถว) · เหนือทุก frame มีเลขกำกับ <scene>-<ลำดับ> และสิ่งที่กด */
const BRAND = { r: 0x8a / 255, g: 0x15 / 255, b: 0x74 / 255 };
const INK = { r: 0.11, g: 0.1, b: 0.13 };
const MUTED = { r: 0.36, g: 0.35, b: 0.4 };
async function label(text, size, weight, color, fonts, width) {
  const t = figma.createText();
  t.fontName = await fonts.text("IBM Plex Sans Thai", weight, false);
  t.characters = text;
  t.fontSize = size;
  t.lineHeight = { value: Math.round(size * 1.45), unit: "PIXELS" };
  t.fills = [{ type: "SOLID", color }];
  if (width) { t.textAutoResize = "HEIGHT"; t.resize(width, t.height); } else t.textAutoResize = "WIDTH_AND_HEIGHT";
  return t;
}
async function drawScenes(pick, drawFrame, fonts, prefix, startY, made) {
  const PAD = 240, GAP = 160, ROW_GAP = 320;
  let y = startY, i = 0;
  const scenes = [];
  for (const s of pick) { let sc = scenes.find((x) => x.no === s.sceneNo); if (!sc) scenes.push((sc = { no: s.sceneNo, title: s.sceneTitle, items: s.sceneItems || [], extra: s.sceneExtra, list: [] })); sc.list.push(s); }
  scenes.sort((a, b) => a.no - b.no);
  for (const sc of scenes) {
    const section = figma.createSection();
    section.name = `${prefix} · Scene ${sc.no} · ${sc.title}`;
    section.x = 0; section.y = y;
    made.push(section);
    const kids = [];
    let cy = PAD;
    const head = await label(`Scene ${sc.no} · ${sc.title}`, 96, 700, BRAND, fonts);
    head.x = PAD; head.y = cy; kids.push(head); cy += head.height + 24;
    const sub = await label(sc.extra ? "หน้าจอในต้นแบบที่ artifact \"Overhaul v2 สิ่งที่เปลี่ยน\" ไม่มี · ใส่ไว้ให้ครบทุกหน้าจอ" : `ตาม artifact "Overhaul v2 สิ่งที่เปลี่ยน" · ${sc.list.length} หน้าจอ`, 36, 400, MUTED, fonts);
    sub.x = PAD; sub.y = cy; kids.push(sub); cy += sub.height + 32;
    if (sc.items.length) {
      const items = await label(["สิ่งที่เปลี่ยนใน scene นี้", ...sc.items.map((t) => "• " + t)].join("\n"), 40, 500, INK, fonts, 2800);
      items.x = PAD; items.y = cy; kids.push(items); cy += items.height + 48;
    }
    cy += 80;
    let maxW = 3200;
    const rows = [];
    for (const s of sc.list) { let r = rows.find((x) => x.name === s.row); if (!r) rows.push((r = { name: s.row, list: [] })); r.list.push(s); }
    for (const r of rows) {
      const rt = await label(r.name, 56, 600, INK, fonts);
      rt.x = PAD; rt.y = cy; kids.push(rt); cy += rt.height + 40;
      let x = PAD, rowH = 0;
      for (const s of r.list) {
        const num = await label(s.num, 64, 700, BRAND, fonts);
        const cap = await label(s.label, 32, 400, MUTED, fonts, Math.max(400, s.width - num.width - 32));
        num.x = x; num.y = cy;
        cap.x = x + num.width + 32; cap.y = cy + (num.height - Math.min(cap.height, num.height)) / 2;
        const top = cy + Math.max(num.height, cap.height) + 24;
        const frame = await drawFrame(s, i++);
        frame.x = x; frame.y = top;
        kids.push(num, cap, frame);
        rowH = Math.max(rowH, top - cy + s.height);
        x += s.width + GAP;
      }
      maxW = Math.max(maxW, x - GAP + PAD);
      cy += rowH + ROW_GAP;
    }
    section.resizeWithoutConstraints(maxW, cy + PAD - ROW_GAP);
    for (const k of kids) section.appendChild(k);
    y += cy + PAD + 600;
  }
}

figma.ui.onmessage = async (msg) => {
  if (msg.type !== "build" || busy) return;
  busy = true;
  const made = [];
  const stats = { nodes: 0, iconFallback: 0, imageFallback: 0, svgFallback: 0 };
  try {
    const data = msg.data;
    if (!data || data.format !== "vms-prototype-figma@1" || !Array.isArray(data.screens)) throw Error("ไฟล์ไม่ใช่ผลจาก npm run figma:export");
    const pick = data.screens.filter((s, i) => msg.selected.includes(i));
    if (!pick.length) throw Error("ยังไม่ได้เลือกหน้า");
    const fonts = await fontResolver();
    const gap = 200;
    let x = 0;
    // แถวละ 1 หน้าเคส: หน้าแรกของเคส แล้ว scene ของ action ต่อทางขวา · เคสถัดไปขึ้นแถวใหม่
    let rowY = figma.currentPage.children.reduce((m, n) => Math.max(m, n.y + n.height), 0) + (figma.currentPage.children.length ? 400 : 0);
    let rowH = 0;
    const prefix = msg.prefix || "OH2";
    const drawFrame = async (s, i) => {
      figma.ui.postMessage({ type: "progress", text: `หน้า ${i + 1}/${pick.length}: ${s.title}` });
      const frame = figma.createFrame();
      frame.name = s.num ? `${s.num} · ${s.label}` : `${prefix} / ${s.group} / ${s.title}`;
      frame.resize(s.width, s.height);
      frame.fills = [paint(s.background)];
      frame.clipsContent = true;
      // Shared plugin data works for development plugins imported from manifest (no "id" field); metadata is optional, so never fail the import over it.
      try { frame.setSharedPluginData("vms", "prototype", JSON.stringify({ source: data.source, branch: data.branch, sha: data.sha, exportedAt: data.exportedAt, hash: s.hash, group: s.group, title: s.title, num: s.num || "" })); } catch (_) {}
      for (const c of s.children) await make(c, frame, 0, 0, fonts, stats);
      return frame;
    };
    if (data.layout === "scenes") {
      await drawScenes(pick, drawFrame, fonts, prefix, rowY, made);
    } else {
      for (let i = 0; i < pick.length; i++) {
        const s = pick[i];
        const frame = await drawFrame(s, i);
        made.push(frame);
        if (i > 0 && !s.scene) { rowY += rowH + gap * 2; rowH = 0; x = 0; }
        frame.x = x;
        frame.y = rowY;
        x += s.width + gap;
        rowH = Math.max(rowH, s.height);
      }
    }
    figma.currentPage.selection = made;
    figma.viewport.scrollAndZoomIntoView(made);
    const notes = [];
    if (fonts.misses.size) notes.push(`⚠️ Figma ไม่มีฟอนต์ ${[...fonts.misses].join(", ")} ใช้ ${fonts.fallbackUsed || "ฟอนต์อื่น"} แทน — ติดตั้งฟอนต์ในเครื่องแล้วเปิด Figma ใหม่ แล้ววาดอีกครั้ง`);
    if (stats.iconFallback) notes.push(`ไม่มีฟอนต์ไอคอน Material Symbols: ไอคอน ${stats.iconFallback} ตัวเป็นกรอบแทน`);
    if (stats.imageFallback) notes.push(`รูป ${stats.imageFallback} รูปเป็นกล่องเทา`);
    if (stats.svgFallback) notes.push(`SVG ${stats.svgFallback} ชิ้นแปลงไม่ได้`);
    figma.ui.postMessage({ type: "done", ok: true, text: `สร้าง ${made.length} หน้า (${stats.nodes} ชิ้น) · ${data.branch || ""} ${data.sha || ""}`.trim(), notes });
  } catch (e) {
    for (const n of made) n.remove();
    figma.ui.postMessage({ type: "done", ok: false, text: String((e && e.message) || e) });
  } finally {
    busy = false;
  }
};
