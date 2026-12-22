/** แม่แบบรายการตรวจรับยานพาหนะ (ขั้น 2) — A6 · มติเจ้าของงาน 21/12/2569 · pure ไม่มี import alias (node test โหลดได้)
 *  แม่แบบ = ชื่อ + scope (ประเภท/ยี่ห้อ/รุ่น เลือกได้หลายค่า) + รายการ (check | brand-qty) · มีแม่แบบ "มาตรฐาน" 13 ข้อเดิมลบไม่ได้
 *  ⚠ pending ทั้งหมด — ยังไม่ยืนยันกับ กฟภ.: ระดับของแม่แบบ (ประเภท/ยี่ห้อ/รุ่น = การตีความ "หลายยี่ห้อ รุ่น ประเภท") · กติกาคะแนน (รุ่น 4 + ยี่ห้อ 2 + ประเภท 1) ·
 *    เท่ากัน = ใช้ที่สร้างก่อน · ใครแก้แม่แบบได้ (ต้นแบบไม่มีสิทธิ์จริง) · ช่องกรอกพิเศษรองรับแค่ brand-qty · มาตรฐานแก้ไม่ได้ */
import { STANDARD_ITEMS } from "./checklist-standard.mjs";
import type { CheckItem } from "../po/types";

export type ItemKind = "check" | "brand-qty";
export interface TemplateItem { id: string; label: string; kind: ItemKind }
export interface TemplateScope { types: string[]; brands: string[]; models: string[] }
export interface ChecklistTemplate {
  id: string;
  name: string;
  scope: TemplateScope;
  items: TemplateItem[];
  /** เวลาสร้าง (ms) — ใช้ตัดสินเมื่อคะแนนเท่ากัน (สร้างก่อนชนะ) */
  createdAt: number;
  standard?: boolean;
}
/** snapshot ที่คัดลอกลงงานของยานพาหนะคัน ณ ตอนเปิดขั้น 2 ครั้งแรก — แก้/ลบแม่แบบทีหลังไม่เปลี่ยนงานนี้ */
export interface ChecklistSnapshot { templateId: string; templateName: string; items: TemplateItem[]; takenAt: string }
export interface VehicleFacts { type: string; brand: string; model: string }

export const STANDARD_ID = "std";
export const standardTemplate = (): ChecklistTemplate => ({
  id: STANDARD_ID, name: "มาตรฐาน", standard: true, createdAt: 0,
  scope: { types: [], brands: [], models: [] },
  items: (STANDARD_ITEMS as TemplateItem[]).map((i) => ({ ...i })),
});
export const canDeleteTemplate = (t: Pick<ChecklistTemplate, "standard">) => !t.standard;

const has = (list: string[], v: string) => list.includes(v);
/** แม่แบบตรงกับยานพาหนะเมื่อ "ทุก scope ที่ไม่ว่าง" มีค่าของยานพาหนะคันนั้นอยู่ */
export const matchesTemplate = (t: Pick<ChecklistTemplate, "scope">, v: VehicleFacts): boolean =>
  (!t.scope.types.length || has(t.scope.types, v.type)) && (!t.scope.brands.length || has(t.scope.brands, v.brand)) && (!t.scope.models.length || has(t.scope.models, v.model));
/** ความเฉพาะเจาะจง = รุ่น 4 + ยี่ห้อ 2 + ประเภท 1 (นับเฉพาะ scope ที่ไม่ว่าง) */
export const specificity = (t: Pick<ChecklistTemplate, "scope">): number => (t.scope.models.length ? 4 : 0) + (t.scope.brands.length ? 2 : 0) + (t.scope.types.length ? 1 : 0);

/** เลือกแม่แบบของยานพาหนะ: คะแนนสูงสุดชนะ · เท่ากันใช้ใบที่สร้างก่อน (tie = ทุกใบที่คะแนนสูงสุดเท่ากัน เรียงสร้างก่อน→หลัง) · ไม่ตรงใบใด = มาตรฐาน */
export function selectTemplate(templates: ChecklistTemplate[], v: VehicleFacts): { template: ChecklistTemplate; tie: ChecklistTemplate[] } {
  const hit = templates.filter((t) => !t.standard && t.id !== STANDARD_ID && specificity(t) > 0 && matchesTemplate(t, v));
  if (!hit.length) { const s = standardTemplate(); return { template: s, tie: [s] }; }
  const top = Math.max(...hit.map(specificity));
  const tie = hit.filter((t) => specificity(t) === top).sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  return { template: tie[0], tie };
}

export interface TemplateConflict { templateIds: string[]; vehicleCount: number; winnerId: string }
/** แม่แบบตั้งแต่สองใบที่ตรงกับยานพาหนะชุดเดียวกันที่คะแนนเท่ากัน (ดูจากชุดยานพาหนะ) — ไว้เตือนในหน้าตั้งค่า */
export function templateConflicts(templates: ChecklistTemplate[], fleet: VehicleFacts[]): TemplateConflict[] {
  const seen = new Set<string>();
  const acc = new Map<string, TemplateConflict>();
  for (const v of fleet) {
    const k = `${v.type}\u0001${v.brand}\u0001${v.model}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const { template, tie } = selectTemplate(templates, v);
    if (tie.length < 2) continue;
    const ids = tie.map((t) => t.id).sort();
    const key = ids.join("|");
    const cur = acc.get(key);
    if (cur) cur.vehicleCount += 1; else acc.set(key, { templateIds: ids, vehicleCount: 1, winnerId: template.id });
  }
  return [...acc.values()];
}

export const takeSnapshot = (t: ChecklistTemplate, takenAt: string): ChecklistSnapshot => ({
  templateId: t.id, templateName: t.name, takenAt, items: t.items.map((i) => ({ ...i })),
});
/** รายการตรวจ (CheckItem) ตั้งต้นจากรายการแม่แบบ/snapshot — brand-qty มีช่องยี่ห้อ/จำนวน */
export const checksFromItems = (items: TemplateItem[]): CheckItem[] =>
  items.map((i) => ({ item: i.label, kind: i.kind, has: null, damaged: false, wrongModel: false, note: "", ...(i.kind === "brand-qty" ? { brand: "", count: "" } : {}) }));
/** รายการที่ขั้น 2 ใช้: ข้อมูลที่บันทึกแล้ว > snapshot ของงาน > 13 ข้อเดิม (งานเก่าไม่มี snapshot ต้องไม่พัง) */
export function resolveChecks({ intake, snapshot }: { intake?: { checks: CheckItem[] }; snapshot?: ChecklistSnapshot }): CheckItem[] {
  if (intake?.checks?.length) return intake.checks;
  return checksFromItems(snapshot?.items ?? (STANDARD_ITEMS as TemplateItem[]));
}

export type TemplateDraft = Pick<ChecklistTemplate, "name" | "scope" | "items">;
export type TemplateErrors = Partial<Record<"name" | "items" | "scope", string>>;
/** ปุ่มบันทึกกดไม่ได้จนไม่มี error: ชื่อ (ไม่ซ้ำ) + อย่างน้อย 1 รายการ (ชื่อไม่ว่าง ไม่ซ้ำ) + scope อย่างน้อย 1 ช่อง */
export function validateTemplate(d: TemplateDraft, others: ChecklistTemplate[], selfId?: string): TemplateErrors {
  const e: TemplateErrors = {};
  const name = d.name.trim();
  if (!name) e.name = "กรุณากรอกชื่อแม่แบบ";
  else if (others.some((o) => o.id !== selfId && o.name.trim() === name)) e.name = "มีแม่แบบชื่อนี้แล้ว";
  const labels = d.items.map((i) => i.label.trim());
  if (!d.items.length) e.items = "กรุณาเพิ่มรายการอย่างน้อย 1 รายการ";
  else if (labels.some((l) => !l)) e.items = "กรุณากรอกชื่อรายการให้ครบ";
  else if (new Set(labels).size !== labels.length) e.items = "ชื่อรายการต้องไม่ซ้ำกัน";
  if (!d.scope.types.length && !d.scope.brands.length && !d.scope.models.length) e.scope = "กรุณาเลือกประเภท ยี่ห้อ หรือรุ่นอย่างน้อย 1 ช่อง";
  return e;
}
/** รหัสรายการถัดไป i{n} ไม่ซ้ำกับที่มี */
export const newItemId = (items: Array<{ id: string }>): string => {
  const max = items.reduce((m, i) => Math.max(m, Number(/^i(\d+)$/.exec(i.id)?.[1] ?? 0)), 0);
  return `i${max + 1}`;
};

/** วางรายการหลายบรรทัด → รายการตรวจรับ (1 บรรทัด = 1 ข้อ)
 *  ตัดเลขนำหน้า/สัญลักษณ์หัวข้อ ("1." "1)" "-" "•") · บรรทัดว่างข้าม · ต่อท้าย "| ยี่ห้อ" = ชนิดมี/ไม่มี + ยี่ห้อและจำนวน
 *  ชื่อซ้ำ (กับที่มีอยู่ หรือซ้ำกันเองในที่วาง) ข้ามและรายงานกลับ ไม่เพิ่ม — validateTemplate ห้ามชื่อซ้ำอยู่แล้ว */
export function parseItemsText(text: string, existing: Array<{ id: string; label: string }>): { items: TemplateItem[]; skipped: string[] } {
  const seen = new Set(existing.map((i) => i.label.trim()));
  const all = [...existing];
  const items: TemplateItem[] = [];
  const skipped: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.trim().replace(/^(?:\d+\s*[.)]|[-•*–])\s*/, "").trim();
    if (!line) continue;
    let kind: ItemKind = "check";
    const m = /\s*\|\s*ยี่ห้อ(?:\s*\+?\s*จำนวน)?\s*$/.exec(line);
    if (m) { kind = "brand-qty"; line = line.slice(0, m.index).trim(); }
    if (!line) continue;
    if (seen.has(line)) { skipped.push(line); continue; }
    seen.add(line);
    const item: TemplateItem = { id: newItemId(all), label: line, kind };
    all.push(item); items.push(item);
  }
  return { items, skipped };
}
