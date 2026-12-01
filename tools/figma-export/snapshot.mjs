// อ่าน DOM ที่ render แล้วของหน้าต้นแบบ → ต้นไม้ node ที่ปลั๊กอิน tools/prototype-figma-plugin วาดลง Figma ได้
// รันใน browser ผ่าน page.evaluate(snapshot, opts) จึงต้องไม่อ้างอะไรนอกฟังก์ชัน
// พิกัดทั้งหมดเป็นพิกัดเอกสาร (px) · สีเป็น {r,g,b,a} 0–1 · ปลั๊กอินแปลงเป็นพิกัดสัมพัทธ์เอง
export async function snapshot(opts = {}) {
  const skip = opts.skip || [];
  const sx = window.scrollX, sy = window.scrollY;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const colorCache = new Map();
  const images = [];

  // สีทุกรูปแบบ (rgb · oklch · color-mix) → rgba ผ่าน canvas
  function color(c) {
    if (!c || c === "transparent" || c === "none") return null;
    if (colorCache.has(c)) return colorCache.get(c);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const v = a === 0 ? null : { r: r / 255, g: g / 255, b: b / 255, a: Math.round((a / 255) * 1000) / 1000 };
    colorCache.set(c, v);
    return v;
  }
  const px = (v) => parseFloat(v) || 0;
  const box = (r) => ({ x: r.left + sx, y: r.top + sy, w: r.width, h: r.height });

  function splitTop(s) {
    const out = []; let depth = 0, cur = "";
    for (const ch of s) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function shadows(v) {
    if (!v || v === "none") return [];
    return splitTop(v).flatMap((part) => {
      const inset = /\binset\b/.test(part);
      part = part.replace(/\binset\b/, "").trim();
      const m = part.match(/^(.*\))\s+(.*)$/) || part.match(/^(.*?)\s+(-?[\d.]+px.*)$/);
      if (!m) return [];
      const c = color(m[1]);
      if (!c) return [];
      const n = m[2].split(/\s+/).map(px);
      return [{ color: c, x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0, spread: n[3] || 0, inset }];
    });
  }

  function hidden(el, cs) {
    if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return true;
    if (skip.some((s) => el.matches(s))) return true;
    // sr-only: กล่อง 1px ที่ clip ทิ้ง
    const r = el.getBoundingClientRect();
    if (cs.position === "absolute" && r.width <= 1 && r.height <= 1 && cs.overflow === "hidden") return true;
    return false;
  }

  function fontOf(cs) {
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const lh = cs.lineHeight === "normal" ? px(cs.fontSize) * 1.4 : px(cs.lineHeight);
    return {
      family, weight: +cs.fontWeight || 400, italic: cs.fontStyle === "italic",
      size: px(cs.fontSize), lineHeight: lh, color: color(cs.color),
      align: cs.textAlign, letterSpacing: cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing),
      decoration: cs.textDecorationLine && cs.textDecorationLine !== "none" ? cs.textDecorationLine : null,
    };
  }

  function textNode(node, cs) {
    const pre = /^pre/.test(cs.whiteSpace);
    const raw = node.textContent;
    const start = raw.search(/\S/);
    if (start === -1) return null;
    const end = raw.length - (raw.length - raw.trimEnd().length);
    let text = raw.slice(start, end);
    if (!pre) text = text.replace(/\s+/g, " ");
    if (cs.textTransform === "uppercase") text = text.toUpperCase();
    if (cs.textTransform === "lowercase") text = text.toLowerCase();
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
    if (!rects.length) return null;
    const r = range.getBoundingClientRect();
    const lines = new Set(rects.map((x) => Math.round(x.top))).size;
    const f = fontOf(cs);
    if (!f.color) return null;
    // rect ของ text = content area ของฟอนต์ · Figma วางตาม line box → เลื่อนขึ้นครึ่งส่วนต่าง
    const y = r.top - (f.lineHeight - rects[0].height) / 2;
    return { type: "text", text, x: r.left + sx, y: y + sy, w: r.width, h: lines * f.lineHeight, lines, ...f };
  }

  // กล่องที่หมุน/เอียง (เช่นเส้น chevron ของ ProgressSteps) → polygon ตามมุมจริง
  function transformedNode(el, cs, fill) {
    const prev = el.style.transform;
    el.style.transform = "none";
    const b = el.getBoundingClientRect();
    el.style.transform = prev;
    const [ox, oy] = cs.transformOrigin.split(" ").map(px);
    const m = new DOMMatrix(cs.transform);
    const pts = [[0, 0], [b.width, 0], [b.width, b.height], [0, b.height]].map(([x, y]) => {
      const q = m.transformPoint(new DOMPoint(x - ox, y - oy));
      return [b.left + sx + q.x + ox, b.top + sy + q.y + oy];
    });
    const minX = Math.min(...pts.map((p) => p[0])), minY = Math.min(...pts.map((p) => p[1]));
    const w = Math.max(...pts.map((p) => p[0])) - minX, h = Math.max(...pts.map((p) => p[1])) - minY;
    const rgba = `rgba(${Math.round(fill.r * 255)},${Math.round(fill.g * 255)},${Math.round(fill.b * 255)},${fill.a})`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polygon points="${pts.map((p) => `${p[0] - minX},${p[1] - minY}`).join(" ")}" fill="${rgba}"/></svg>`;
    return { type: "svg", name: "shape", x: minX, y: minY, w, h, svg };
  }

  function fieldText(el, cs) {
    // ค่าในช่องกรอกไม่ใช่ text node · ใช้ value หรือ placeholder
    let text = "", ph = false;
    if (el.tagName === "SELECT") text = el.selectedOptions[0]?.textContent || "";
    else if (el.type === "checkbox" || el.type === "radio" || el.type === "file" || el.type === "hidden") return null;
    else { text = el.value; if (!text && el.placeholder) { text = el.placeholder; ph = true; } }
    if (!text.trim()) return null;
    const r = el.getBoundingClientRect();
    const f = fontOf(cs);
    if (ph) f.color = color(getComputedStyle(el, "::placeholder").color) || f.color;
    const padL = px(cs.paddingLeft) + px(cs.borderLeftWidth), padR = px(cs.paddingRight) + px(cs.borderRightWidth);
    const multi = el.tagName === "TEXTAREA";
    const y = multi ? r.top + px(cs.paddingTop) + px(cs.borderTopWidth) : r.top + (r.height - f.lineHeight) / 2;
    return { type: "text", text: multi ? text : text.replace(/\s+/g, " "), x: r.left + sx + padL, y: y + sy, w: Math.max(1, r.width - padL - padR), h: f.lineHeight, lines: multi ? 2 : 1, ...f, placeholder: ph };
  }

  async function imageNode(el, r) {
    const src = el.currentSrc || el.src;
    if (!src) return null;
    let data = null;
    try {
      const blob = await (await fetch(src)).blob();
      if (blob.size < 4_000_000) data = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(blob); });
    } catch { /* รูปข้ามโดเมนอ่านไม่ได้ → กล่องแทน */ }
    images.push(src);
    return { type: "image", name: el.alt || "image", ...box(r), data, fit: getComputedStyle(el).objectFit };
  }

  function svgNode(el, r, cs) {
    const clone = el.cloneNode(true);
    clone.setAttribute("width", r.width);
    clone.setAttribute("height", r.height);
    const c = cs.color;
    let s = new XMLSerializer().serializeToString(clone).replace(/currentColor/g, c);
    return { type: "svg", name: el.getAttribute("aria-label") || "svg", ...box(r), svg: s };
  }

  async function walk(el) {
    const cs = getComputedStyle(el);
    if (hidden(el, cs)) return [];
    const r = el.getBoundingClientRect();
    if (el.tagName.toLowerCase() === "svg") return r.width && r.height ? [svgNode(el, r, cs)] : [];
    if (el.tagName === "IMG") { const n = r.width && r.height ? await imageNode(el, r) : null; return n ? [n] : []; }
    if (el.classList.contains("material-symbols-outlined") || el.classList.contains("material-symbols-rounded")) {
      const name = el.textContent.trim();
      if (!name || !r.width) return [];
      return [{ type: "icon", name, ...box(r), size: px(cs.fontSize), color: color(cs.color), filled: /FILL["']?\s+1/.test(cs.fontVariationSettings) }];
    }

    const kids = [];
    for (const child of el.childNodes) {
      if (child.nodeType === 3) { const t = textNode(child, cs); if (t) kids.push(t); }
      else if (child.nodeType === 1) kids.push(...(await walk(child)));
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) { const t = fieldText(el, cs); if (t) kids.push(t); }

    const fill = color(cs.backgroundColor);
    if (fill && cs.transform !== "none" && !kids.length && !/matrix\(1, 0, 0, 1,/.test(cs.transform)) return [transformedNode(el, cs, fill)];
    const sides = ["Top", "Right", "Bottom", "Left"].map((s) => ({ w: cs[`border${s}Style`] === "none" ? 0 : px(cs[`border${s}Width`]), c: color(cs[`border${s}Color`]) }));
    const stroke = sides.find((s) => s.w > 0 && s.c);
    const fx = shadows(cs.boxShadow);
    const clip = /(hidden|clip|auto|scroll)/.test(cs.overflowX + cs.overflowY) && el !== document.body && el !== document.documentElement;
    const opacity = +cs.opacity;
    const visual = fill || stroke || fx.length || opacity < 1;
    if (!visual && !(clip && kids.length)) return kids; // กล่องห่อเปล่า → ยกลูกขึ้น
    if (!r.width || !r.height) return kids;

    const tag = el.tagName.toLowerCase();
    const label = el.getAttribute("aria-label") || el.getAttribute("role") || (el.id ? `#${el.id}` : "") || tag;
    return [{
      type: "box", name: label, ...box(r), fill,
      stroke: stroke ? { color: stroke.c, top: sides[0].w, right: sides[1].w, bottom: sides[2].w, left: sides[3].w } : null,
      radius: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => Math.min(px(v), r.width / 2, r.height / 2)),
      shadows: fx, opacity, clip, children: kids,
    }];
  }

  await document.fonts.ready;
  const body = document.body;
  const bodyBg = color(getComputedStyle(body).backgroundColor) || color(getComputedStyle(document.documentElement).backgroundColor) || { r: 1, g: 1, b: 1, a: 1 };
  const children = await walk(body);
  const w = document.documentElement.scrollWidth, h = document.documentElement.scrollHeight;
  return { width: w, height: h, background: bodyBg, children, imageCount: images.length };
}
