"use client";
/** คลังแม่แบบรายการตรวจรับยานพาหนะ (A6 · 21/12/2569) — mock store ของต้นแบบ อยู่นอก component ที่ใช้ซ้ำ
 *  เก็บในเบราว์เซอร์นี้ (localStorage · คีย์ผ่าน protoKey ตามแนวเดียวกับข้อมูลอู่) · ไม่ผ่าน Supabase · ไม่ใช้ใน packages/ui
 *  เก็บเฉพาะแม่แบบที่สร้างเอง — แม่แบบ "มาตรฐาน" มาจากโค้ดเสมอ (ลบ/แก้ไม่ได้)
 *  ⚠ pending: ใครแก้แม่แบบได้ (ต้นแบบไม่มีสิทธิ์จริง) */
import { useSyncExternalStore } from "react";
import { protoKey } from "@/lib/protoNs";
import { standardTemplate, validateTemplate, type ChecklistTemplate, type TemplateDraft } from "../features/job/checklist-template";

const KEY = protoKey("vms-plus:overhaul-intake-templates:v1");
const standard = standardTemplate();
let custom: ChecklistTemplate[] = [];
let cache: ChecklistTemplate[] = [standard];
let loaded = false;
const subs = new Set<() => void>();

const isTemplate = (t: unknown): t is ChecklistTemplate => {
  const x = t as ChecklistTemplate | undefined;
  return !!x && typeof x.id === "string" && typeof x.name === "string" && typeof x.createdAt === "number" && !x.standard && Array.isArray(x.items) &&
    !!x.scope && Array.isArray(x.scope.types) && Array.isArray(x.scope.brands) && Array.isArray(x.scope.models);
};
function rebuild() { cache = [standard, ...custom]; subs.forEach((f) => f()); }
function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    custom = v?.version === 1 && Array.isArray(v.data) ? v.data.filter(isTemplate) : [];
  } catch { custom = []; }
}
function write() { try { window.localStorage.setItem(KEY, JSON.stringify({ version: 1, data: custom })); } catch { /* storage unavailable → memory only */ } }
function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  read();
  cache = [standard, ...custom];
  window.addEventListener("storage", (e) => { if (e.key === KEY) { read(); rebuild(); } });
}

/** แม่แบบทั้งหมด (มาตรฐานก่อน แล้วที่สร้างเอง เรียงสร้างก่อน→หลัง) — ref คงที่จนกว่าจะมีการเปลี่ยน */
export function getIntakeTemplates(): ChecklistTemplate[] { ensureLoaded(); return cache; }
/** snapshot ฝั่ง server ต้องเป็นอ้างอิงเดียวกันทุกครั้ง ไม่งั้น React วนไม่จบตอน hydrate */
const SERVER_SNAPSHOT: ChecklistTemplate[] = [standard];
export function useIntakeTemplates(): ChecklistTemplate[] {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, getIntakeTemplates, () => SERVER_SNAPSHOT);
}
/** บันทึก (สร้าง/แก้) — ตรวจซ้ำฝั่ง store เหมือน server · คืนแม่แบบที่บันทึก หรือ null ถ้าไม่ผ่าน/แก้มาตรฐาน */
export function saveIntakeTemplate(draft: TemplateDraft, id?: string): ChecklistTemplate | null {
  ensureLoaded();
  if (id === standard.id || Object.keys(validateTemplate(draft, cache, id)).length) return null;
  const clean: TemplateDraft = { name: draft.name.trim(), scope: { types: [...draft.scope.types], brands: [...draft.scope.brands], models: [...draft.scope.models] }, items: draft.items.map((i) => ({ ...i, label: i.label.trim() })) };
  const prev = id ? custom.find((t) => t.id === id) : undefined;
  if (id && !prev) return null;
  const saved: ChecklistTemplate = prev ? { ...prev, ...clean } : { ...clean, id: `tpl-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, createdAt: Date.now() };
  custom = prev ? custom.map((t) => (t.id === id ? saved : t)) : [...custom, saved];
  write(); rebuild();
  return saved;
}
export function deleteIntakeTemplate(id: string): boolean {
  ensureLoaded();
  if (!custom.some((t) => t.id === id)) return false;
  custom = custom.filter((t) => t.id !== id);
  write(); rebuild();
  return true;
}
/** ล้างแม่แบบที่สร้างเอง (ปุ่มรีเซ็ตข้อมูลต้นแบบ/เทสต์) */
export function resetIntakeTemplates() { ensureLoaded(); custom = []; write(); rebuild(); }
