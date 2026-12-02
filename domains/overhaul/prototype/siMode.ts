"use client";
/** จำลองผลการเรียก Smart Inventory (SPIMS) ในต้นแบบ — เลือกที่ปุ่ม Mock · Prototype (เจ้าของงาน 2 ธ.ค. 2569 "ถ้ามีแล้วก็ต้องทำจอรองรับด้วย")
 *  ตรงกับ MTD-788: EC-03 ดึงยอดไม่ได้ · AC-18/AC-23 ส่งไม่สำเร็จ (ส่งซ้ำได้ / ไม่ส่งซ้ำ) · AC-21 กำลังส่ง · EC-12 ไม่ทราบสถานะ
 *  เก็บในหน่วยความจำ (รีเฟรชแล้วกลับเป็น "ปกติ") ไม่ใช้ localStorage */
import { useSyncExternalStore } from "react";
import { SPIMS_ERRORS, type SpimsResult } from "../features/job/requisition";

export type SiMode = "ok" | "stock-down" | "send-timeout" | "send-rejected" | "sending" | "unknown";
export const SI_MODES: { value: SiMode; label: string }[] = [
  { value: "ok", label: "ปกติ" },
  { value: "stock-down", label: "ดึงยอดคงคลังไม่ได้ (EC-03)" },
  { value: "send-timeout", label: "ส่งใบเบิกไม่สำเร็จ · ระบบไม่ตอบ (ส่งซ้ำได้)" },
  { value: "send-rejected", label: "ส่งใบเบิกไม่สำเร็จ · ข้อมูลไม่ถูกต้อง (400)" },
  { value: "sending", label: "กำลังส่ง (ระหว่างส่งซ้ำอัตโนมัติ)" },
  { value: "unknown", label: "ไม่ทราบสถานะ (EC-12)" },
];

let mode: SiMode = "ok";
const subs = new Set<() => void>();
export function setSiMode(next: SiMode) { mode = next; subs.forEach((f) => f()); }
export function getSiMode() { return mode; }
export function useSiMode() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => mode, () => "ok" as SiMode);
}

/** ผลการส่งใบเบิกตามโหมดที่เลือก · null = ส่งสำเร็จแบบเดิมของต้นแบบ (รายการ "รอเบิกจากคลัง") */
export function siSendResult(m: SiMode = mode): SpimsResult | null {
  switch (m) {
    case "send-timeout": return { status: "SEND_FAILED", error: SPIMS_ERRORS.timeout };
    case "send-rejected": return { status: "SEND_FAILED", error: SPIMS_ERRORS.employee };
    case "sending": return { status: "SENDING" };
    case "unknown": return { status: "UNKNOWN" };
    default: return null;
  }
}
