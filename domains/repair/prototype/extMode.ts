"use client";
/** จำลองผลการเรียกระบบภายนอกของงานซ่อมในต้นแบบ — เลือกที่ปุ่ม Mock · Prototype (โครงเดียวกับ overhaul/prototype/siMode.ts)
 *  K6 (repair-review §3): ทุกโหมดที่ไม่ใช่ "ปกติ" ต้องเห็นจอล้ม/ช้า/ไม่ทราบผลจริง — ห้ามตกไปใช้รายชื่อ mock เงียบ ๆ
 *  Wave 1: HR/UserHub รายชื่อผู้อนุมัติ (EC-R23) · Wave 2–3 เพิ่มโหมด Smart Inventory / แจ้งเตือน / ชนกัน / มูลค่าสินทรัพย์ ที่ไฟล์นี้
 *  เก็บในหน่วยความจำ (รีเฟรชแล้วกลับเป็น "ปกติ") ไม่ใช้ localStorage · ไฟล์นี้ไม่ import ข้อมูล mock (ให้ node test อ่านได้) — ตัวเรียกอยู่ที่ extCalls.ts */
import { useSyncExternalStore } from "react";
import type { ExtOutcome, SiMode } from "../features/ext";

export type HrMode = ExtOutcome;
export const HR_MODES: { value: HrMode; label: string }[] = [
  { value: "ok", label: "ปกติ" },
  { value: "retry", label: "ดึงรายชื่อไม่สำเร็จ · ระบบไม่ตอบ (ลองใหม่ได้)" },
  { value: "reject", label: "ไม่พบรายชื่อผู้อนุมัติของหน่วยงาน (4xx)" },
  { value: "slow", label: "ดึงรายชื่อช้า" },
  { value: "unknown", label: "ไม่ทราบผล · ข้อมูลไม่ครบ" },
];

let hr: HrMode = "ok";
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function setHrMode(next: HrMode) { hr = next; emit(); }
export function getHrMode() { return hr; }
export function useHrMode() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => hr, () => "ok" as HrMode);
}

/* ---------------- Smart Inventory (RS-04 · 13 โหมด §3.2 · ห้าม import siMode ของ Overhaul เพื่อไม่ผูก requisition) ---------------- */
export type { SiMode };
export const SI_MODES: { value: SiMode; label: string }[] = [
  { value: "ok", label: "ปกติ" },
  { value: "stock-retry", label: "ดึงยอดคงคลังไม่ได้ (ลองใหม่ได้)" },
  { value: "stock-reject", label: "ดึงยอดไม่ได้ · ไม่พบรหัสอะไหล่ (4xx)" },
  { value: "stock-slow", label: "ดึงยอดคงคลังช้า" },
  { value: "stock-unknown", label: "ยอดคงคลังไม่ทราบผล" },
  { value: "send-timeout", label: "ส่งใบเบิกไม่สำเร็จ · ระบบไม่ตอบ (ส่งซ้ำได้)" },
  { value: "send-rejected", label: "ส่งใบเบิกไม่สำเร็จ · ข้อมูลไม่ถูกต้อง (400)" },
  { value: "sending", label: "กำลังส่ง (ระหว่างส่งซ้ำอัตโนมัติ)" },
  { value: "unknown", label: "ไม่ทราบสถานะใบเบิก" },
  { value: "status-retry", label: "ดึงสถานะใบเบิกไม่ได้ (ลองใหม่ได้)" },
  { value: "cancel-retry", label: "ยกเลิกใบเบิกไม่สำเร็จ · ระบบไม่ตอบ (ส่งซ้ำได้)" },
  { value: "cancel-rejected", label: "ยกเลิกใบเบิกไม่ได้ · เบิกจ่ายแล้ว (400)" },
  { value: "cancel-unknown", label: "ยกเลิกใบเบิก · ไม่ทราบผล" },
];
let si: SiMode = "ok";
export function setSiMode(next: SiMode) { si = next; emit(); }
export function getSiMode() { return si; }
export function useSiMode() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => si, () => "ok" as SiMode);
}

/* ---------------- แจ้งเตือน VMS (RS-15 · §3.3) ---------------- */
export type NotifyMode = ExtOutcome;
export const NOTIFY_MODES: { value: NotifyMode; label: string }[] = [
  { value: "ok", label: "ปกติ" },
  { value: "retry", label: "ส่งแจ้งเตือนไม่สำเร็จ (ลองใหม่ได้)" },
  { value: "reject", label: "ส่งแจ้งเตือนไม่ได้ · ไม่พบผู้รับ (4xx)" },
  { value: "slow", label: "กำลังส่งแจ้งเตือน" },
  { value: "unknown", label: "ส่งแจ้งเตือน · ไม่ทราบผล" },
];
let notify: NotifyMode = "ok";
export function setNotifyMode(next: NotifyMode) { notify = next; emit(); }
export function getNotifyMode() { return notify; }
export function useNotifyMode() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => notify, () => "ok" as NotifyMode);
}

/* ---------------- มูลค่าสินทรัพย์ (RS-20 · §3.5) ---------------- */
export type AssetMode = ExtOutcome;
export const ASSET_MODES: { value: AssetMode; label: string }[] = [
  { value: "ok", label: "ปกติ" },
  { value: "retry", label: "ดึงมูลค่าไม่สำเร็จ · ระบบไม่ตอบ (ลองใหม่ได้)" },
  { value: "reject", label: "ไม่พบมูลค่าสินทรัพย์ (4xx)" },
  { value: "slow", label: "ดึงมูลค่าช้า" },
  { value: "unknown", label: "มูลค่าไม่ทราบผล · ข้อมูลไม่ครบ" },
];
let asset: AssetMode = "ok";
export function setAssetMode(next: AssetMode) { asset = next; emit(); }
export function getAssetMode() { return asset; }
export function useAssetMode() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => asset, () => "ok" as AssetMode);
}

/* ---------------- จำลองมีคนแก้ก่อน (RS-18 · §3.4) — กดแล้วการเปลี่ยนสถานะครั้งถัดไปขึ้น Modal ชนกัน (ใช้ครั้งเดียว) ---------------- */
let conflict = false;
export function armConflict(on = true) { conflict = on; emit(); }
export function consumeConflict() { const c = conflict; if (c) { conflict = false; emit(); } return c; }
export function useConflictArmed() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => conflict, () => false);
}
