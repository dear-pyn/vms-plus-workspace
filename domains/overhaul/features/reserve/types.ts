/** คลังสำรอง (เจ้าของงาน 25 พ.ย. 2569: "ทำ CRUD แบบอู่ แต่ใช้ข้อมูลแบบ Smart Inventory")
 *  ฟิลด์ตามรายการใน payload เอกสารเบิกของ Smart Inventory: Guid · MatNo (บางรายการเป็น null) · MatDetail · จำนวน
 *  payload ไม่มีหน่วยนับและราคา → กรอกเอง · เจ้าของงาน 25 พ.ย. 2569: ช่องเพิ่มอะไหล่แบบเดียวกับ "เพิ่มอะไหล่ที่ใช้จริง" ขั้น 6 (ชื่อ · รหัส · จำนวน · หน่วย · ราคาต่อหน่วย · หมายเหตุ) */

export type ReserveMoveKind = "create" | "adjust" | "issue" | "return";

export interface ReserveMove {
  /** dd/mm/yyyy HH:mm (พ.ศ.) */
  at: string;
  kind: ReserveMoveKind;
  /** จำนวนที่เปลี่ยน (+ รับเข้า · − ลดลง) */
  qty: number;
  /** คงเหลือหลังทำรายการ */
  balance: number;
  by: string;
  reference?: string;
  operation?: string;
  note?: string;
}

export interface ReserveItem {
  /** Guid */
  id: string;
  /** MatNo รหัสพัสดุ — Smart Inventory บางรายการไม่มี */
  matNo: string | null;
  /** MatDetail รายละเอียดพัสดุ */
  matDetail: string;
  unit: string;
  /** คงเหลือในคลังสำรอง */
  qty: number;
  /** ราคาต่อหน่วย (บาท) — ใช้เป็นราคาตอนเบิกจากคลังสำรอง */
  price: number;
  /** อะไหล่ในรายการอะไหล่ต้นแบบที่ตรงกัน (ใช้รวมยอดตอนเบิก) · เจ้าของงาน 25 พ.ย. 2569: ตัดการโอนจาก Smart Inventory ออกก่อน */
  partId?: string;
  note?: string;
  updatedAt: string;
  moves: ReserveMove[];
  deleted?: boolean;
}

export interface ReserveDraft {
  matNo: string;
  matDetail: string;
  unit: string;
  qty: number;
  price: number;
  note: string;
}

export const MOVE_LABEL: Record<ReserveMoveKind, string> = {
  create: "เพิ่มรายการ",
  adjust: "ปรับยอด",
  issue: "เบิกออก",
  return: "รับคืน",
};

export const draftOf = (r?: ReserveItem): ReserveDraft =>
  r ? { matNo: r.matNo ?? "", matDetail: r.matDetail, unit: r.unit, qty: r.qty, price: r.price, note: r.note ?? "" } : { matNo: "", matDetail: "", unit: "", qty: 0, price: 0, note: "" };

/** ชื่อเดียวกัน = รายการเดียวกัน (เจ้าของงาน 25 พ.ย. 2569: ค้นหาด้วยชื่อแล้วกดเลือกได้) · มีรหัสพัสดุ = เทียบรหัสด้วย */
export function duplicateOf(all: ReserveItem[], d: ReserveDraft, id?: string): ReserveItem | undefined {
  const name = d.matDetail.trim().toLowerCase();
  const no = d.matNo.trim();
  return all.find((r) => !r.deleted && r.id !== id && ((no && r.matNo === no) || r.matDetail.trim().toLowerCase() === name));
}

/** MTD-827 EC-03 (เจ้าของงาน 08/12/2569): ลบได้เมื่อคงเหลือ 0 และไม่มีงานที่เบิกอะไหล่นี้ค้างอยู่ (ยังไม่ปิดงาน อาจต้องรับคืน)
 *  openRefs = อ้างอิง "ทะเบียน · PO" ของงานที่ยังไม่ปิด · ส่งมาจากหน้าที่ถือข้อมูลงาน */
export const DELETE_BLOCKED = "ลบได้เมื่อคงเหลือเป็น 0 และไม่มีงานที่เบิกค้างอยู่";
export const canDeleteReserve = (r: ReserveItem, openRefs?: ReadonlySet<string>) =>
  r.qty === 0 && !r.moves.some((m) => m.kind === "issue" && !!m.reference && !!openRefs?.has(m.reference));
