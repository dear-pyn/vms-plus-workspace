// จัดผลจาก npm run figma:export ใหม่ตาม scene ของ artifact "Overhaul v2 สิ่งที่เปลี่ยน" (tools/figma-export/scenes.json)
// แล้วใส่เลขกำกับทุกหน้าจอ (<scene>-<ลำดับ> เช่น 4-03) ให้ปลั๊กอินวาดเป็น Section ละ scene พร้อมหัวข้อ
//
//   npm run figma:scenes -- out/<ไฟล์ export>.json [out/<ไฟล์ export เพิ่ม>.json …]
//   (ไม่ใส่ไฟล์ = ใช้ไฟล์ export ล่าสุดที่ไม่ใช่ -scenes / -manual และไม่ได้ใช้ --only)
//
// ผล: tools/figma-export/out/<วันเวลา>-scenes.json · หน้าจอที่ไม่เข้า scene ไหนเลย → scene สุดท้าย "หน้าอื่นที่ไปถึงจากการกด"

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, "out");
const map = JSON.parse(fs.readFileSync(path.join(DIR, "scenes.json"), "utf8"));

const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!files.length) {
  const all = fs.readdirSync(OUT).filter((f) => /^\d{4}-\d\d-\d\d_\d+\.json$/.test(f)).sort();
  if (!all.length) { console.error("ไม่มีไฟล์ใน tools/figma-export/out — รัน npm run figma:export ก่อน"); process.exit(1); }
  files.push(path.join(OUT, all.at(-1)));
}
const inputs = files.map((f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8")));
for (const d of inputs) if (d.format !== "vms-prototype-figma@1") { console.error("ไฟล์ไม่ใช่ผลจาก npm run figma:export"); process.exit(1); }

// หน้าจอทั้งหมด (ตัดซ้ำด้วย id) · หาเคสต้นทาง (base) และลำดับการกด (steps)
const seen = new Set();
const screens = [];
for (const d of inputs) for (const s of d.screens) {
  if (s.group === "Overview" || seen.has(s.id)) continue;
  seen.add(s.id);
  const steps = s.scene ? (s.steps || s.title.split(" · ").slice(1).join(" · ")) : "";
  const base = s.base || (s.scene ? s.title.slice(0, s.title.length - steps.length - 3) : s.title);
  screens.push({ ...s, base, steps });
}

// หน้าที่ไปถึงจากการกด (discovered) ของคนละรายการแต่หน้าเดียวกัน (แก้ไขแผน ORZ… หลายใบ) → เก็บใบแรกพร้อม scene ของมัน ตัดที่เหลือ
const routeKey = (hash) => hash.split("?")[0].split("/").map((seg) => (/\d/.test(decodeURIComponent(seg)) ? ":id" : seg)).join("/");
{
  const keep = new Map();
  const drop = new Set();
  for (const s of screens) if (s.discovered) {
    const k = routeKey(s.hash);
    if (keep.has(k)) drop.add(s.base); else keep.set(k, s.base);
  }
  if (drop.size) {
    const before = screens.length;
    screens.splice(0, screens.length, ...screens.filter((s) => !drop.has(s.base)));
    console.log(`ตัดหน้าซ้ำแบบเดียวกันคนละรายการ ${drop.size} หน้า (${before - screens.length} หน้าจอ)`);
  }
}

const re = (x) => (x ? new RegExp(x) : null);
function match(rule, s) {
  if (rule.forms) return false;
  if (rule.case && !s.base.startsWith(rule.case)) return false; // ขึ้นต้นด้วย: หน้าที่ไปถึงจากการกดมีชื่อ "(จาก <เคส> …)" ต่อท้าย ไม่นับ
  if (rule.group && !re(rule.group).test(s.group)) return false;
  if (rule.hash && !re(rule.hash).test(s.hash)) return false;
  if (rule.baseOnly && s.scene) return false;
  if (rule.noBase && !s.scene) return false;
  if (rule.steps && !re(rule.steps).test(s.steps)) return false;
  if (rule.excludeSteps && s.steps && re(rule.excludeSteps).test(s.steps)) return false;
  return true;
}
// ฟอร์ม: สถานะก่อนกรอก (ปุ่มหลักกดไม่ได้) คู่กับ "กรอกครบ"
function forms() {
  const out = [];
  for (const s of screens) {
    if (!/(^| → )กรอกครบ$/.test(s.steps)) continue;
    const parentSteps = s.steps.replace(/( → )?กรอกครบ$/, "");
    const parent = screens.find((p) => p.base === s.base && p.steps === parentSteps);
    if (parent) out.push(parent);
    out.push(s);
  }
  return out;
}

const used = new Set();
const result = [];
const scenes = [...map.scenes];
const leftoverScene = { no: Math.max(...scenes.map((x) => x.no)) + 1, title: "หน้าอื่นที่ไปถึงจากการกด", items: [], extra: true, rows: [] };

for (const sc of scenes) {
  const picked = [];
  for (const rule of sc.rows) {
    const got = rule.forms ? forms() : screens.filter((s) => match(rule, s));
    for (const s of got) if (!picked.includes(s)) picked.push(s);
  }
  // แถวละเคส (หรือแถวเดียวตามชื่อใน rule.row) · หน้าแรกของเคสก่อน แล้วตามลำดับที่ดึงมา
  const rowName = (s) => sc.rows.find((r) => r.row && match(r, s))?.row || `${s.group.startsWith("แผน") ? "" : s.group + " · "}${s.base.replace(/ \(จาก .*\)$/, "")}`;
  const rows = [];
  for (const s of picked) {
    const name = rowName(s);
    let row = rows.find((r) => r.name === name);
    if (!row) rows.push((row = { name, list: [] }));
    row.list.push(s);
  }
  let k = 0;
  for (const row of rows) {
    row.list.sort((a, b) => Number(!!a.scene) - Number(!!b.scene));
    for (const s of row.list) {
      used.add(s.id);
      k++;
      const num = `${sc.no}-${String(k).padStart(2, "0")}`;
      result.push({ ...s, id: `${num} ${s.id}`, sceneNo: sc.no, sceneTitle: sc.title, sceneItems: sc.items, sceneExtra: !!sc.extra, row: row.name, num, label: s.steps || "หน้าแรก", title: `${num} · ${s.steps ? `${s.base} · ${s.steps}` : s.base}` });
    }
  }
  console.log(`Scene ${sc.no} ${sc.title}: ${k} หน้าจอ · ${rows.length} แถว`);
}
const left = screens.filter((s) => !used.has(s.id));
left.forEach((s, i) => {
  const num = `${leftoverScene.no}-${String(i + 1).padStart(2, "0")}`;
  result.push({ ...s, id: `${num} ${s.id}`, sceneNo: leftoverScene.no, sceneTitle: leftoverScene.title, sceneItems: [], sceneExtra: true, row: `${s.group} · ${s.base}`, num, label: s.steps || "หน้าแรก", title: `${num} · ${s.title}` });
});
if (left.length) console.log(`Scene ${leftoverScene.no} ${leftoverScene.title}: ${left.length} หน้าจอ`);

// แยกไฟล์ละ scene: ไฟล์รวมใหญ่เกินกว่าปลั๊กอินจะอ่านและวาดทีเดียวไหว
const first = inputs[0];
const stamp = new Date().toLocaleString("sv-SE", { hour12: false }).replace(" ", "_").replace(/:/g, "").slice(0, 15);
const dir = path.join(OUT, `${stamp}-scenes`);
fs.mkdirSync(dir, { recursive: true });
const head = { format: "vms-prototype-figma@1", layout: "scenes", sceneSource: map.source, source: first.source, branch: first.branch, sha: first.sha, exportedAt: first.exportedAt, width: first.width };
const index = [];
for (const no of [...new Set(result.map((s) => s.sceneNo))].sort((a, b) => a - b)) {
  const list = result.filter((s) => s.sceneNo === no);
  const name = `scene-${String(no).padStart(2, "0")}.json`;
  fs.writeFileSync(path.join(dir, name), JSON.stringify({ ...head, screens: list }));
  index.push(`${name}\tScene ${no} · ${list[0].sceneTitle}\t${list.length} หน้าจอ\t${(fs.statSync(path.join(dir, name)).size / 1e6).toFixed(1)} MB`);
}
fs.writeFileSync(path.join(dir, "INDEX.txt"), index.join("\n") + "\n");
console.log(`\nรวม ${result.length} หน้าจอ ใน ${index.length} scene → ${path.relative(process.cwd(), dir)}/ (ไฟล์ละ scene · ดู INDEX.txt)`);
