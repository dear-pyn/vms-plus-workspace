// ดึงหน้าจอต้นแบบ Overhaul v2 เป็น JSON ให้ปลั๊กอิน "VMS+ · Prototype → Figma" (tools/prototype-figma-plugin) วาดลง Figma
//
//   npm run figma:export                         → ทุกเคสใน Overview (#/cases) + ทุก scene ของ action ในแต่ละหน้า
//   npm run figma:export -- --url=<ลิงก์ต้นแบบ>    → ใช้ต้นแบบที่อื่น
//   npm run figma:export -- --only=ขั้น 3        → เฉพาะเคสที่ชื่อมีคำนี้
//   npm run figma:export -- --no-scenes          → เฉพาะหน้าแรกของแต่ละเคส (แบบเดิม)
//   npm run figma:export -- --manual             → เปิด Chrome ให้กดเอง กด F8 = เก็บหน้าตอนนั้น ปิดหน้าต่าง = จบ
//
// scene = สิ่งที่เกิดหลังกดปุ่ม/แท็บ/dropdown ในหน้า (modal · เมนู · แท็บ · ข้อความแจ้ง · ผลหลังกดยืนยัน)
//   และหน้าใหม่ที่ไปถึงจากการกด (ถ้ายังไม่อยู่ใน Overview)
//   ทุก scene เริ่มจากข้อมูลตั้งต้น: ล้าง localStorage ก่อนโหลดหน้า · คำขอไป Supabase ถูกบล็อก จึงไม่แตะข้อมูลกลาง
//
// ผล: tools/figma-export/out/<วันเวลา>.json (gitignore)

import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { snapshot } from "./snapshot.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "tools", "figma-export", "out");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").slice(k.length + 3);
const MANUAL = process.argv.includes("--manual");
const SCENES = !process.argv.includes("--no-scenes");
const BASE = (arg("url") || "http://localhost:3000/prototypes/overhaul/").replace(/#.*$/, "");
const ONLY = arg("only");
const WIDTH = +(arg("width") || 1440);
// หน้าที่ไม่อยู่ในตาราง Overview แต่เป็นส่วนของต้นแบบ
const EXTRA = [{ group: "คลังสำรอง", title: "รายการคลังสำรอง", hash: "#/reserve" }];
const MAX_TRIGGERS = +(arg("max-triggers") || 30);
// เครื่องมือของต้นแบบ ไม่ใช่ส่วนของระบบ
const SKIP = ['[aria-label="เครื่องมือ prototype"]', "[data-figma-skip]", "nextjs-portal"];
// ปุ่มปิด/ยกเลิก ไม่ทำให้เกิดหน้าจอใหม่ ข้ามตอนกดต่อใน modal
const CLOSE_RE = /^(ยกเลิก|ปิด|close|กลับ|ไม่ใช่)$/i;

const sha = (() => { try { return execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim(); } catch { return ""; } })();
const branch = (() => { try { return execSync("git branch --show-current", { cwd: ROOT }).toString().trim(); } catch { return ""; } })();
const settle = (page, ms = 600) => page.waitForLoadState("networkidle", { timeout: 1500 }).catch(() => {}).then(() => page.waitForTimeout(ms));

// ขยายความสูง viewport ให้เห็นทั้งหน้า (ยกเว้นตอนเปิด modal/เมนู ให้คงขนาดจอ)
async function fitHeight(page) {
  const overlay = await page.$('[role="dialog"]:visible, dialog[open], [role="menu"]:visible, [role="listbox"]:visible');
  if (overlay) return;
  for (let i = 0; i < 3; i++) {
    const h = await page.evaluate(() => Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)));
    const cur = page.viewportSize().height;
    if (Math.abs(h - cur) < 2) break;
    await page.setViewportSize({ width: WIDTH, height: Math.min(Math.max(h, 900), 12000) });
    await page.waitForTimeout(200);
  }
}

async function shoot(page, meta) {
  await fitHeight(page);
  const snap = await page.evaluate(snapshot, { skip: SKIP });
  const hash = new URL(page.url()).hash;
  return { id: `${meta.group || "หน้า"} / ${meta.title}`, ...meta, hash, ...snap };
}

/* ---------- scene sweep ---------- */
// สำรวจจากข้อมูลตั้งต้น: สถานะ = ลำดับการกระทำ (กด <ปุ่ม> · กรอกครบ) ที่เล่นซ้ำจากหน้าเปล่าได้ · ลึกสุด MAX_DEPTH ขั้น
// ทุกสถานะใหม่ (ข้อความในหน้าไม่ซ้ำ) = 1 scene · ไปหน้าอื่น = จดไว้เป็นหน้าเพิ่ม

// รูปแบบหน้า: แทนส่วนที่เป็นรหัส (ORZ7000011 · PO-699999 · ทะเบียน) ด้วย :id → หน้าเดียวกันของคนละรายการนับเป็นหน้าเดียว
const routeKey = (hash) => hash.split("?")[0].split("/").map((seg) => (/\d/.test(decodeURIComponent(seg)) ? ":id" : seg)).join("/");
const OVERLAY_SEL = '[role="dialog"], dialog[open], [role="menu"], [role="listbox"]';

// ปุ่มที่กดได้ใน scope: overlay ที่เปิดอยู่ (ถ้ามี) หรือ <main> (ไม่รวมเมนูข้าง/แถบบนที่เหมือนกันทุกหน้า) หรือ header (shell)
function listTriggers({ skip, scope, overlaySel }) {
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden"; };
  const label = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll(".material-symbols-outlined, .material-symbols-rounded, .sr-only").forEach((x) => x.remove());
    const t = c.textContent.replace(/\s+/g, " ").trim();
    return t || el.getAttribute("aria-label") || el.title || el.querySelector(".material-symbols-outlined, .material-symbols-rounded")?.textContent.trim() || "ปุ่ม";
  };
  const overlay = [...document.querySelectorAll(overlaySel)].filter(visible).at(-1);
  const root = overlay || (scope === "shell" ? document.querySelector("header") : document.querySelector("main") || document.body);
  if (!root) return [];
  const sel = 'button, [role="tab"], [role="button"], [role="combobox"], [aria-haspopup], summary, [role="option"], [role="menuitem"], label:has(> input[type="radio"]:not(:checked)), label:has(input[type="checkbox"])';
  const els = [...root.querySelectorAll(sel)]
    .filter((el) => visible(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.querySelector("input:disabled"))
    .filter((el) => !(el.tagName !== "LABEL" && el.closest("label") && root.contains(el.closest("label"))))
    .filter((el) => !skip.some((s) => el.closest(s)))
    .filter((el) => overlay || !el.closest(overlaySel))
    // ไม่กด: ปุ่มเลื่อนเดือนในปฏิทิน, หัวตาราง (เรียงลำดับ), เลขหน้า
    .filter((el) => !/^(เดือนก่อนหน้า|เดือนถัดไป)$/.test(el.getAttribute("aria-label") || "") && !el.closest("thead") && !/^\d+$/.test(label(el)))
    // ตาราง: กดเฉพาะแถวแรก (แถวอื่นเป็นแบบเดียวกัน)
    .filter((el) => { const tr = el.closest("tbody tr"); return !tr || tr === [...tr.parentElement.children].find(visible); });
  // ใน overlay: checkbox/radio ของตัวกรองกดแค่ตัวแรกพอ · ในกล่องปฏิทินไม่สำรวจต่อ (autofill เลือกวันให้แล้ว)
  const picker = !!overlay && (overlay.getAttribute("aria-label") || "").startsWith("เลือก");
  let firstCheck = true;
  const keep = els.filter((el) => { if (picker) return false; if (!overlay || el.tagName !== "LABEL") return true; const k = firstCheck; firstCheck = false; return k; });
  window.__figmaTriggers = keep;
  return keep.map((el, i) => ({ i, label: label(el).slice(0, 60), tab: el.getAttribute("role") === "tab", selected: el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-current") === "page", inOverlay: !!overlay, stepTab: !!el.closest("ol[aria-label]") }));
}

const state = (page) => page.evaluate((overlaySel) => {
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const overlay = [...document.querySelectorAll(overlaySel)].some(vis);
  const toast = [...document.querySelectorAll('[role="status"], [role="alert"]')].some((el) => vis(el) && el.innerText.trim());
  return {
    toast,
    hash: location.hash,
    // ค่าในช่องกรอกไม่อยู่ใน innerText → ต่อท้ายไว้ ให้รู้ว่ากรอกแล้วหน้าเปลี่ยน
    text: document.body.innerText.replace(/\s+/g, " ") + " ¦ " + [...document.querySelectorAll("input, textarea, select")].map((el) => (el.type === "checkbox" || el.type === "radio" ? (el.checked ? "1" : "0") : el.value)).join("|"),
    overlay,
    title: (document.querySelector('[role="dialog"] h2, [role="dialog"] h1, dialog[open] h2') || document.querySelector("main h1, h1"))?.textContent.trim() || "",
  };
}, OVERLAY_SEL);

// โหลดหน้าจากข้อมูลตั้งต้น (init script ล้าง localStorage ทุกครั้งที่โหลด)
async function fresh(page, hash) {
  await page.setViewportSize({ width: WIDTH, height: 900 });
  await page.goto("about:blank");
  // dev server คอมไพล์ช้าบางครั้ง → รอได้ 60 วินาที ลองซ้ำ 1 ครั้ง
  await page.goto(BASE + hash, { timeout: 60000 }).catch(() => page.goto(BASE + hash, { timeout: 60000 }));
  // dev server มี HMR websocket ค้าง networkidle ไม่เคยเกิด → รอ <main> แล้วรอให้ข้อมูลวาดเสร็จสั้น ๆ
  await page.waitForSelector("main", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(500);
}

async function clickLabel(page, scope, label) {
  const list = await page.evaluate(listTriggers, { skip: SKIP, scope, overlaySel: OVERLAY_SEL });
  const t = list.find((x) => x.label === label);
  if (!t) return false;
  const el = (await page.evaluateHandle((i) => window.__figmaTriggers[i], t.i)).asElement();
  if (!el) return false;
  const prev = await page.evaluate(() => document.body.innerText);
  await el.click({ timeout: 3000 }).catch(() => el.evaluate((x) => x.click()));
  // บันทึกเป็น async (มี loading) → รอจนหน้าเปลี่ยน สูงสุด 2 วินาที แล้วรอให้นิ่งอีกนิด
  await page.waitForFunction((p) => document.body.innerText !== p, prev, { timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(350);
  return true;
}

// กรอกช่องที่ยังว่างใน overlay (ถ้ามี) หรือ <main> ด้วยค่าตัวอย่าง: ปฏิทิน · combobox · input/textarea/select ปกติ
async function autofill(page, scope) {
  let n = 0;
  // modal ของระบบ (ไม่นับกล่องปฏิทินที่ชื่อ "เลือกวันที่…") ถ้าเปิดอยู่ กรอกใน modal นั้น ไม่งั้นกรอกใน <main>
  const APP_DIALOG = '[role="dialog"]:not([aria-label^="เลือก"]), dialog[open]';
  const inDialog = await page.evaluate((s) => [...document.querySelectorAll(s)].some((el) => el.getBoundingClientRect().width > 0), APP_DIALOG);
  const rootCss = inDialog ? APP_DIALOG : scope === "shell" ? "header" : "main";
  const root = page.locator(rootCss).last();
  // input ปกติ · เรียกก่อนและหลังปฏิทิน/combobox: เลือก radio ก่อน (เปลี่ยนโหมดแล้วฟอร์มล้างค่า) แล้วค่อยกรอกช่องที่โผล่มาใหม่
  const native = () => page.evaluate((sel) => {
    const root = [...document.querySelectorAll(sel)].at(-1);
    if (!root) return 0;
    let n = 0;
    const setVal = (el, v) => { const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); n++; };
    for (const el of root.querySelectorAll("input, textarea, select")) {
      if (el.disabled || el.readOnly || el.getAttribute("role") === "combobox" || el.getAttribute("aria-haspopup")) continue;
      const r = el.getBoundingClientRect();
      if (el.tagName === "SELECT") { if (!el.value) { const o = [...el.options].find((o) => o.value); if (o) setVal(el, o.value); } continue; }
      if (el.type === "checkbox" || el.type === "radio") { if (el.type === "radio" && el.name && !root.querySelector(`input[type=radio][name="${el.name}"]:checked`)) { el.click(); n++; } continue; }
      if (!r.width || el.value || ["file", "hidden", "search"].includes(el.type)) continue;
      if (el.type === "number" || el.inputMode === "decimal" || el.inputMode === "numeric") setVal(el, "1");
      else if (el.type === "date") setVal(el, new Date().toISOString().slice(0, 10));
      else if (el.type === "time") setVal(el, "10:00");
      else setVal(el, el.tagName === "TEXTAREA" ? "ข้อความตัวอย่าง" : "ตัวอย่าง");
    }
    return n;
  }, rootCss);
  n += await native();
  await page.waitForTimeout(150);
  // ช่องค้นหาใน modal (เช่นกล่องเบิกอะไหล่ที่รายการขึ้นหลังพิมพ์) → ลองคำค้นที่พบบ่อยจนมีผลให้กด
  if (inDialog) {
    const search = root.locator('input[type="search"], input[placeholder^="ค้นหา"]').first();
    if (await search.count() && (await search.isEnabled().catch(() => false)) && !(await search.inputValue().catch(() => "")).trim()) {
      const count = () => page.evaluate((sel) => { const d = [...document.querySelectorAll(sel)].at(-1); return d ? [...d.querySelectorAll("button:not([disabled]), [role=option], label")].length : 0; }, APP_DIALOG);
      const base = await count();
      for (const q of ["กรอง", "น้ำมัน", "ซีล", "ยาง", "ไส้", "สาย", "ชุด", "1", "a"]) {
        await search.fill(q).catch(() => {});
        await page.waitForTimeout(300);
        if ((await count()) > base) { n++; break; }
      }
      if (!n) await search.fill("").catch(() => {});
    }
  }
  // ปฏิทิน (DateField): เปิด → เลือกวันที่ (ช่วง: 2 วัน) → ตกลง
  const dateTriggers = root.locator('[aria-haspopup="dialog"]');
  for (let k = 0; k < Math.min(await dateTriggers.count(), 6); k++) {
    const trg = dateTriggers.nth(k);
    if (!(await trg.isVisible().catch(() => false)) || await trg.isDisabled().catch(() => true)) continue;
    const val = await trg.evaluate((el) => (el.value ?? el.textContent ?? "").trim()).catch(() => "");
    if (/\d/.test(val)) continue;
    await trg.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
    const dlg = page.locator('[role="dialog"][aria-label^="เลือก"]').last();
    if (!(await dlg.isVisible().catch(() => false))) continue;
    const days = dlg.locator("button[aria-pressed]:not([disabled])");
    // เดือนนี้เหลือวันที่เลือกได้น้อย (ห้ามเลือกย้อนหลัง) → ไปเดือนถัดไป
    for (let m = 0; m < 2 && (await days.count()) < 8; m++) { await dlg.getByRole("button", { name: "เดือนถัดไป" }).click().catch(() => {}); await page.waitForTimeout(150); }
    const c = await days.count();
    if (!c) { await page.keyboard.press("Escape"); continue; }
    await days.nth(Math.min(2, c - 1)).click();
    if ((await dlg.getAttribute("aria-label")) === "เลือกช่วงวันที่") await days.nth(Math.min(6, c - 1)).click();
    const ok = dlg.getByRole("button", { name: "ตกลง" });
    if (await ok.isEnabled().catch(() => false)) await ok.click();
    await page.waitForTimeout(200);
    n++;
  }
  // combobox: เลือกตัวเลือกแรก
  const combos = root.locator('[role="combobox"]');
  for (let k = 0; k < Math.min(await combos.count(), 6); k++) {
    const cb = combos.nth(k);
    if (!(await cb.isVisible().catch(() => false)) || await cb.isDisabled().catch(() => true)) continue;
    if ((await cb.inputValue().catch(() => "")).trim()) continue;
    await cb.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
    const opt = page.locator('[role="option"]:visible').first();
    // รายชื่อคนต้องพิมพ์ ≥ 3 ตัวก่อนแสดงรายการ → ลองคำค้นที่พบบ่อยในชื่อ/รหัสพนักงาน
    for (const q of ["", "นาย", "ชัย", "สม", "100", "200", "300", "400", "500", "000", "รัตน", "พงษ์", "ศรี"]) {
      if (q) { await cb.fill(q).catch(() => {}); await page.waitForTimeout(200); }
      if (await opt.count()) break;
    }
    if (await opt.count()) { await opt.click().catch(() => {}); n++; }
    else await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
  }
  n += await native();
  await page.waitForTimeout(200);
  return n;
}

async function replay(page, base, steps, scope) {
  await fresh(page, base.hash);
  for (const s of steps) {
    if (s.fill) await autofill(page, scope);
    else if (!(await clickLabel(page, scope, s.label))) return false;
  }
  return true;
}

const MAX_DEPTH = +(arg("depth") || 4);
const DEBUG = !!process.env.FIGMA_DEBUG;
const MAX_PER_BASE = +(arg("max-scenes") || 100);

async function sweep(page, base, discovered, scope = "page") {
  const out = [];
  const seen = new Set();
  const name = (steps) => steps.map((s) => (s.fill ? "กรอกครบ" : `กด "${s.label}"`)).join(" → ");
  await fresh(page, base.hash);
  const s0 = await state(page);
  seen.add(s0.hash + "|" + s0.text);
  const queue = [{ steps: [], st: s0 }];
  while (queue.length && out.length < MAX_PER_BASE) {
    const { steps, st } = queue.shift();
    if (steps.filter((x) => !x.fill).length >= MAX_DEPTH) continue; // กรอกครบไม่นับเป็นขั้น
    if (!(await replay(page, base, steps, scope))) continue;
    const triggers = (await page.evaluate(listTriggers, { skip: SKIP, scope, overlaySel: OVERLAY_SEL }))
      .filter((t) => !(t.tab && t.selected) && !(t.inOverlay && CLOSE_RE.test(t.label)))
      .slice(0, MAX_TRIGGERS);
    const labels = [...new Set(triggers.map((t) => t.label))];
    const stepTabs = new Set(triggers.filter((t) => t.stepTab).map((t) => t.label));
    // ไม่กดปุ่มเดิมซ้ำติดกัน (เช่น "เพิ่ม <อะไหล่>" ซ้ำ = แค่เพิ่มจำนวน ไม่ใช่หน้าจอใหม่)
    const last = steps.at(-1)?.label;
    const tries = [...(steps.some((s) => s.fill) ? [] : [{ fill: true }]), ...labels.filter((label) => label !== last).map((label) => ({ label, stepTab: stepTabs.has(label) }))];
    for (const step of tries) {
      if (out.length >= MAX_PER_BASE) break;
      const next = [...steps, step];
      if (!(await replay(page, base, steps, scope))) break;
      const before = await state(page);
      if (step.fill) { if (!(await autofill(page, scope))) continue; }
      else if (!(await clickLabel(page, scope, step.label))) continue;
      const after = await state(page);
      if (DEBUG) console.log(`       · ${name(next)} → ${after.hash !== before.hash ? "ไปหน้า " + after.hash : after.text === before.text && after.overlay === before.overlay ? "ไม่เปลี่ยน" : seen.has(after.hash + "|" + after.text) ? "ซ้ำ" : "ใหม่"}`);
      if (after.hash.split("?")[0] !== before.hash.split("?")[0]) {
        const route = routeKey(after.hash);
        if (scope !== "shell" && !discovered.has(route)) discovered.set(route, { group: base.group, title: `${after.title || route} (จาก ${base.title} · ${name(next)})`, hash: after.hash });
        // ยืนยันแล้วไปหน้าอื่น (เช่นบันทึกแล้วกลับรายการ) → ผลหลังยืนยันเป็น scene ของเคสนี้
        if (!step.fill && before.overlay) await recIfNew(after, next);
        continue;
      }
      if (after.text === before.text && after.overlay === before.overlay) continue;
      // ผลหลังยืนยัน/บันทึก (กดใน modal แล้ว modal ปิด หรือมี toast ขึ้น) = ปลายทางของ action นี้ · เก็บแต่ไม่สำรวจต่อ (ขั้นถัดไปมีเคสของตัวเองใน Overview)
      // ตัดสินจากผล ไม่ใช่ชื่อปุ่ม: แท็บขั้น "ปิดงาน" ชื่อเหมือนปุ่มยืนยัน แต่เป็นแค่การเปิดดูขั้น
      const submitted = !step.fill && !after.overlay && (before.overlay || (after.toast && !before.toast));
      // แท็บขั้นในแถบขั้นตอน = เปิดดูขั้นอื่นแบบอ่านอย่างเดียว · เก็บภาพแต่ไม่สำรวจต่อ (การกระทำของขั้นนั้นมีเคสของตัวเอง)
      // ยกเว้นขั้นที่เปิดมาแล้วแก้ได้ (มีช่องกรอก เช่น ส่งกลับแก้ไข → ขั้น 6) → ยังสำรวจ
      const viewOnly = step.stepTab && !(await page.evaluate(() => [...document.querySelectorAll("main input, main textarea, main select")].some((el) => !el.disabled && !el.readOnly && el.type !== "hidden" && el.type !== "search")));
      if (await recIfNew(after, next) && !submitted && !viewOnly) queue.push({ steps: next, st: after });
    }
  }
  return out;

  async function recIfNew(st, steps) {
    const sig = st.hash + "|" + st.text;
    if (seen.has(sig)) return false;
    seen.add(sig);
    if (!st.overlay) await page.evaluate(() => window.scrollTo(0, 0));
    out.push(await shoot(page, { group: base.group, title: `${base.title} · ${name(steps)}`, scene: true, base: base.title, steps: name(steps) }));
    if (DEBUG) process.stdout.write(`     + ${base.title} · ${name(steps)}\n`);
    return true;
  }
}

/* ---------- main ---------- */

const browser = await chromium.launch({ executablePath: CHROME, headless: !MANUAL, args: ["--hide-scrollbars"] });
let blocked = 0;
// แต่ละ worker มี context ของตัวเอง (localStorage แยกกัน ล้างไม่ชนกัน)
async function newPage() {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 }, deviceScaleFactor: 1, locale: "th-TH" });
  // ห้ามแตะข้อมูลกลาง: ตอบทุกคำขอไป Supabase ด้วย error ทันที → ต้นแบบถอยไปใช้ localStorage ของ browser นี้ (abort ทำให้ client retry ช้า ~5 วินาที)
  await ctx.route(/supabase\.(co|in)|\/rest\/v1\//, (r) => { blocked++; return r.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ code: "blocked", message: "blocked by figma export" }) }); });
  if (!MANUAL) await ctx.addInitScript(() => { try { localStorage.clear(); } catch {} });
  return ctx.newPage();
}
const page = await newPage();
const failed = [];
const doneAll = [];
// บันทึกผลระหว่างทางทุกครั้งที่จบหนึ่งหน้า (ถ้ารอบนี้หยุดกลางทาง ยังมีไฟล์ -partial ให้ใช้)
const PARTIAL = path.join(OUT, `partial-${Date.now()}.json`);
function checkpoint() {
  try {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(PARTIAL, JSON.stringify({ format: "vms-prototype-figma@1", source: BASE, branch, sha, exportedAt: new Date().toISOString(), width: WIDTH, partial: true, screens: [...screens, ...doneAll.flatMap((o) => o.got)] }));
  } catch { /* ไม่สำคัญ */ }
}
const WORKERS = Math.max(1, +(arg("workers") || 4));
const pool = [page];
// รันงานพร้อมกัน WORKERS ตัว · ผลเรียงตามลำดับเดิม
async function runPool(items, fn) {
  while (pool.length < Math.min(WORKERS, items.length)) pool.push(await newPage());
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(pool.slice(0, Math.min(WORKERS, items.length)).map(async (pg) => {
    while (next < items.length) {
      const k = next++;
      // หน้าเดียวพังไม่ทำให้ทั้งรอบหาย: จดไว้แล้วไปต่อ
      try { out[k] = await fn(pg, items[k]); }
      catch (e) { failed.push(`${items[k].base?.title || items[k].title}: ${String(e.message || e).split("\n")[0]}`); console.warn(`  ✗ ${items[k].base?.title || items[k].title} — ${String(e.message || e).split("\n")[0]}`); out[k] = null; }
      if (out[k]) doneAll.push(out[k]);
      checkpoint();
    }
  }));
  return out.filter(Boolean);
}
const screens = [];

try {
  await page.goto(BASE + "#/cases").catch((e) => { throw Error(`เปิด ${BASE} ไม่ได้ — รันต้นแบบก่อน (ดู README) · ${e.message}`); });
  await settle(page);

  if (MANUAL) {
    console.log("กดในหน้าต้นแบบได้เลย · F8 = เก็บหน้าตอนนี้ · ปิดหน้าต่าง = จบ");
    let chain = Promise.resolve();
    await page.exposeBinding("__figmaShot", () => {
      chain = chain.then(async () => {
        const title = (await page.evaluate(() => (document.querySelector('[role="dialog"] h2, [role="dialog"] h1, main h1, h1')?.textContent || document.title).trim())) || "หน้า";
        const s = await shoot(page, { group: "เก็บเอง", title: `${String(screens.length + 1).padStart(2, "0")} ${title}` });
        screens.push(s);
        console.log(`เก็บแล้ว ${screens.length}: ${s.title}`);
        await page.setViewportSize({ width: WIDTH, height: 900 });
      });
    });
    const hook = () => window.addEventListener("keydown", (e) => { if (e.key === "F8") window.__figmaShot(); });
    await page.addInitScript(hook);
    await page.evaluate(hook);
    await new Promise((ok) => page.on("close", ok));
    await chain;
  } else {
    // Overview: ทุกแถวที่มีปุ่ม "เปิด" · ชื่อกลุ่มจากหัวข้อ section
    const rows = await page.evaluate(() => [...document.querySelectorAll("section")].flatMap((sec) => {
      const group = sec.querySelector("h2, h3")?.textContent.trim() || "";
      return [...sec.querySelectorAll("tbody tr")].filter((tr) => tr.querySelector("button")).map((tr) => ({ group, title: tr.querySelector("td")?.textContent.trim() || "" }));
    }).map((r, i) => ({ ...r, i })));
    const pick = rows.filter((r) => !ONLY || r.title.includes(ONLY) || r.group.includes(ONLY));
    console.log(`Overview มี ${rows.length} เคส · ดึง ${pick.length}${SCENES ? " พร้อม scene ของทุก action" : ""}`);
    if (!ONLY) screens.push(await shoot(page, { group: "Overview", title: "Overview" }));
    const bases = [];
    for (const r of pick) {
      await fresh(page, "#/cases");
      const btn = (await page.$$("section tbody tr button"))[r.i];
      if (!btn) { console.warn(`ข้าม: ${r.title}`); continue; }
      await btn.click();
      await settle(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      const s = await shoot(page, { group: r.group, title: r.title });
      screens.push(s);
      bases.push({ group: r.group, title: r.title, hash: s.hash });
      process.stdout.write(`  ${screens.length}. ${r.group} / ${r.title}\n`);
    }
    // หน้าที่ไม่มีแถวใน Overview (เปิดจากปุ่มหัวหน้า Overview) · --only กรองด้วยชื่อเหมือนเคส
    for (const x of EXTRA.filter((x) => !ONLY || x.title.includes(ONLY) || x.group.includes(ONLY))) {
      await fresh(page, x.hash);
      const s = await shoot(page, { group: x.group, title: x.title });
      screens.push(s);
      bases.push({ ...x, hash: s.hash });
      process.stdout.write(`  ${screens.length}. ${x.group} / ${x.title}\n`);
    }
    if (SCENES) {
      const discovered = new Map();
      const known = new Set(bases.map((b) => routeKey(b.hash)).concat("#/cases"));
      // แถบบน (การแจ้งเตือน) เหมือนกันทุกหน้า → เก็บครั้งเดียวจากหน้าแรก
      const jobs = bases.map((b) => ({ base: b }));
      if (bases.length) jobs.unshift({ base: { group: "แถบบน (ทุกหน้า)", title: "แถบบน", hash: bases[0].hash }, scope: "shell" });
      const order = await runPool(jobs, async (pg, j) => {
        const got = await sweep(pg, j.base, j.scope ? new Map() : discovered, j.scope);
        console.log(`  ✓ ${j.base.group} / ${j.base.title} · ${got.length} scene`);
        return { base: j.base, got };
      });
      // หน้าที่ไปถึงจากการกด แต่ไม่อยู่ใน Overview (--only = ดูเฉพาะบางเคส → ไม่ตามไปหน้าอื่น)
      // --only: ตามเฉพาะหน้าลูกของหน้าที่เลือก (เช่น #/reserve → #/reserve/<id>) ไม่เดินไปหน้าอื่นที่เคสอื่นมีแล้ว
      const child = (route) => bases.some((b) => route.startsWith(routeKey(b.hash) + "/"));
      const more = [...discovered].filter(([route]) => !known.has(route) && (!ONLY || child(route))).map(([, d]) => d);
      order.push(...await runPool(more, async (pg, d) => {
        await fresh(pg, d.hash);
        const s = await shoot(pg, { group: d.group, title: d.title, discovered: true });
        const got = await sweep(pg, { group: d.group, title: d.title, hash: d.hash }, new Map());
        console.log(`  ✓ หน้าเพิ่ม: ${d.title} · ${got.length} scene`);
        return { base: d, got: [s, ...got] };
      }));
      // เรียง: หน้าเคส → scene ของหน้านั้น ต่อกัน
      const byBase = new Map(order.map((o) => [o.base.hash + o.base.title, o.got]));
      const merged = [];
      for (const s of screens) {
        merged.push(s);
        const extra = byBase.get(s.hash + s.title);
        if (extra) merged.push(...extra);
      }
      for (const o of order) if (!bases.includes(o.base)) merged.push(...o.got);
      screens.splice(0, screens.length, ...merged);
    }
  }
} finally {
  await browser.close().catch(() => {});
}

try { fs.unlinkSync(PARTIAL); } catch { /* ไม่มีไฟล์ */ }
if (failed.length) console.log(`\nดึงไม่สำเร็จ ${failed.length} หน้า:\n  ${failed.join("\n  ")}`);
if (blocked) console.log(`บล็อกคำขอไป Supabase ${blocked} ครั้ง (ไม่แตะข้อมูลกลาง)`);
if (!screens.length) { console.log("ไม่มีหน้าที่เก็บ"); process.exit(0); }
fs.mkdirSync(OUT, { recursive: true });
const stamp = new Date().toLocaleString("sv-SE", { hour12: false }).replace(" ", "_").replace(/:/g, "").slice(0, 15);
const file = path.join(OUT, `${stamp}${MANUAL ? "-manual" : ""}.json`);
fs.writeFileSync(file, JSON.stringify({ format: "vms-prototype-figma@1", source: BASE, branch, sha, exportedAt: new Date().toISOString(), width: WIDTH, screens }));
const mb = (fs.statSync(file).size / 1e6).toFixed(1);
console.log(`\nได้ ${screens.length} หน้า → ${path.relative(ROOT, file)} (${mb} MB)\nเปิด Figma → Plugins → Development → VMS+ · Prototype → Figma → เลือกไฟล์นี้`);
