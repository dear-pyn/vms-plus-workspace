/** ตรรกะขั้น 2 ตรวจรับยานพาหนะ (ไม่ผูก UI)
 *  ภาพ UAT 16 พ.ย. 2569: รายการเอกสารรับยานพาหนะ + ลงนามการรับมอบยานพาหนะ → "บันทึกและถัดไป" (แทนการส่งขอยืนยัน 2 ฝ่ายของ FigJam Section 12)
 *  17 พ.ย. 2569: "ส่งอนุมัติ" ทีละผู้ลงนาม → แจ้งเตือนให้เซ็นรับทราบจากหน้า route approve (signIntake) */
import type { CheckItem, Intake, VehicleJob } from "../po/types";

/** รายการเอกสารรับยานพาหนะ 13 ข้อ — ยกจากภาพ UAT 16 พ.ย. 2569 (แทนชุด 7 ข้อของจอ I.1) · ข้อที่มี brand/count = แบตเตอรี่ */
export const INTAKE_CHECKS = [
  "แผ่นป้ายทะเบียนหน้า-หลัง",
  "ป้ายทะเบียนติดกระจก และ พรบ.",
  "กระจกมองข้างซ้าย-ขวา, กระจกมองหลัง",
  "ยางอะไหล่",
  "แบตเตอรี่",
  "เครื่องมือประจำรถ, แม่แรง, ประแจถอดล้อ",
  "ฝาถังน้ำมัน",
  "อุปกรณ์บนหน้าปัด, แตร",
  "ใบปัดน้ำฝน",
  "วิทยุ, ลำโพง, เสาอากาศ, วิทยุรับ-ส่ง",
  "ระบบไฟส่องสว่าง",
  "สภาพยาง",
  "สภาพตัวถังและสี",
];
export const BATTERY = "แบตเตอรี่";

export const emptyChecks = (): CheckItem[] =>
  INTAKE_CHECKS.map((item) => ({ item, has: null, damaged: false, wrongModel: false, note: "", ...(item === BATTERY ? { brand: "", count: "" } : {}) }));

/** บันทึกได้เมื่อตอบ มี/ไม่มี ครบทุกข้อ + เลือกผู้ส่งมอบและผู้รับมอบแล้ว */
export const intakeComplete = (checks: CheckItem[], delivererId: string, receiverId: string) => checks.every((c) => c.has !== null) && !!delivererId && !!receiverId;

/** ข้อมูลทั้งขั้นต้องครบก่อนส่งให้เซ็น เพื่อไม่ล็อกเอกสารที่ยังไม่สมบูรณ์ */
/** วว/ดด/ปปปป (พ.ศ.) → Date · ผิดรูปแบบ/วันไม่มีจริง = null (ไม่พึ่ง @ui เพื่อให้ node test import ได้) */
function parseBE(t: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]) - 543, Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}

/** v2 (feedback ลูกค้า 20 พ.ย. 2569 "หน้านี้มีลงวันที่ก็จะดี" · "ผมใส่เองตอนวันที่ไปตรวจรับยานพาหนะ"): วันที่ตรวจรับยานพาหนะ บังคับ · ห้ามเป็นวันในอนาคต
 *  ตรวจรับยานพาหนะบันทึกย้อนหลังได้ (ลูกค้ายืนยัน 20 พ.ย. 2569) จึงไม่จำกัดวันในอดีต */
export function checkIntakeDate(date: string, today = new Date()): string {
  if (!date.trim()) return "กรุณาเลือกวันที่ตรวจรับยานพาหนะ";
  const d = parseBE(date);
  if (!d) return "กรุณาระบุวันที่ให้ถูกต้อง (วว/ดด/ปปปป)";
  return d > new Date(today.toDateString()) ? "วันที่ตรวจรับยานพาหนะต้องไม่หลังวันนี้" : "";
}

export function validateIntakeForSign(draft: { date: string; mileage: string; hours: string; checks: CheckItem[]; delivererId: string; receiverId: string }): Record<string, string> {
  const errors: Record<string,string> = {};
  const dateErr = checkIntakeDate(draft.date);
  if (dateErr) errors.date = dateErr;
  const mileage = draft.mileage.trim().replace(/,/g, "");
  if (!mileage) errors.mileage = "กรุณาระบุเลขไมล์ปัจจุบัน";
  else if (!/^\d{1,7}$/.test(mileage)) errors.mileage = "กรุณาระบุเลขไมล์เป็นตัวเลขไม่เกิน 7 หลัก";
  if (draft.hours.trim() && !/^\d{1,6}$/.test(draft.hours.trim().replace(/,/g,""))) errors.hours = "กรุณาระบุชั่วโมงการทำงานปัจจุบันเป็นตัวเลขไม่เกิน 6 หลัก";
  if (draft.checks.length !== INTAKE_CHECKS.length || draft.checks.some(c=>c.has!==true&&c.has!==false)) errors.checks = "กรุณาเลือกมีหรือไม่มีให้ครบทุกรายการ";
  const battery = draft.checks.find(c=>c.item===BATTERY);
  if (battery?.has) {
    if (!battery.brand?.trim()) errors.batteryBrand = "กรุณาระบุยี่ห้อแบตเตอรี่";
    if (!battery.count?.trim()) errors.batteryCount = "กรุณาระบุจำนวนแบตเตอรี่";
    else if (!/^\d+$/.test(battery.count) || !Number.isSafeInteger(Number(battery.count)) || Number(battery.count)<1) errors.batteryCount = "กรุณาระบุจำนวนแบตเตอรี่ตั้งแต่ 1 ลูก";
  }
  if (!draft.delivererId) errors.delivererId = "กรุณาเลือกผู้ส่งมอบยานพาหนะ";
  if (!draft.receiverId) errors.receiverId = "กรุณาเลือกผู้รับมอบยานพาหนะ (กบค.)";
  return errors;
}

/** ส่งคำขอลงนามสำเร็จแล้ว ล็อกข้อมูลทั้งขั้น 02 ทันที (เจ้าของงาน 18 พ.ย. 2569)
 *  ถูกปฏิเสธแล้ว (คำขอนั้นปิด) ไม่นับ → ปลดล็อกให้ กบค. แก้ข้อมูลแล้วส่งใหม่ (เจ้าของงาน 2 ธ.ค. 2569 · MTD-858) */
export const intakeLocked = (intake?: Intake) => !!intake?.approvals.some(a => (!!a.sentAt && !a.result) || a.result === "approved");

/** ผู้ลงนามกด "เซ็นลงนาม" (รับทราบอย่างเดียว ไม่มีปฏิเสธ — เจ้าของงาน 17 พ.ย. 2569) */
export function signIntake(prev: Intake, staffId: string, at: string, staffName: string): Intake {
  if (!prev.approvals.some(a => a.staffId === staffId && a.sentAt && !a.result)) return prev;
  return {
    ...prev,
    approvals: prev.approvals.map((a) => (a.staffId === staffId && a.sentAt && !a.result ? { ...a, result: "approved" as const, at } : a)),
    log: [...prev.log, { at, who: staffName, action: "เซ็นลงนามการรับมอบยานพาหนะ" }],
  };
}

/** ผู้ลงนามกด "ปฏิเสธ" พร้อมเหตุผล (บังคับ) — เจ้าของงาน 2 ธ.ค. 2569 "มีปฏิเสธได้" (เดิมสมมติฐานข้อ 22 · TODO 4.3 · E-11)
 *  ได้ทั้งสองฝ่าย · ข้อมูลขั้น 2 จะถูกแก้ จึงยกเลิกคำขอ/ลายเซ็นของอีกฝ่ายด้วย ให้ กบค. ส่งเซ็นใหม่ทั้งรอบ (สมมติฐานต้นแบบ · MTD-858 OQ-05)
 *  ไม่ใช่คำขอที่รอเซ็นของคนนี้ / ไม่มีเหตุผล = คืนค่าเดิม */
export function rejectIntake(prev: Intake, staffId: string, at: string, staffName: string, reason: string): Intake {
  const why = reason.trim();
  const mine = prev.approvals.find(a => a.staffId === staffId && a.sentAt && !a.result);
  if (!mine || !why) return prev;
  const voided = prev.approvals.filter(a => a !== mine && (a.result === "approved" || (a.sentAt && !a.result)));
  return {
    ...prev,
    approvals: prev.approvals.flatMap((a) => (a === mine ? [{ ...a, result: "rejected" as const, reason: why, at }] : voided.includes(a) ? [] : [a])),
    log: [
      ...prev.log,
      { at, who: staffName, action: `ปฏิเสธการลงนามการรับมอบยานพาหนะ เหตุผล: ${why}` },
      ...voided.map(a => ({ at, who: "ระบบ", action: `ยกเลิก${a.result === "approved" ? "ลายเซ็น" : "คำขอเซ็นลงนาม"}ฝ่าย${a.side} เพราะมีการปฏิเสธ` })),
    ],
  };
}

/** ประวัติการปฏิเสธทุกรอบ (ใหม่สุดก่อน) จาก log */
export const intakeRejections = (i?: Intake) =>
  (i?.log ?? []).filter(e => e.action.startsWith("ปฏิเสธการลงนาม")).map(e => ({ at: e.at, who: e.who, reason: e.action.replace(/^.*เหตุผล: /, "") })).reverse();

/** เซ็นลงนามครบทั้งสองฝ่าย (หน่วยงาน + กบค.) */
export const bothSigned = (i?: Intake) => !!i && (["หน่วยงาน", "กบค."] as const).every((side) => i.approvals.some((a) => a.side === side && a.result === "approved"));

/** ⚠️ ไม่เรียกอัตโนมัติแล้ว (เจ้าของงาน 2 ธ.ค. 2569 "ต้องกดปุ่มถัดไปก่อน ไม่ auto") — เก็บไว้เป็นตรรกะเปลี่ยนสถานะเมื่อเซ็นครบ
 *  เดิม เจ้าของงาน 25 พ.ย. 2569 "ถ้าเซ็นลงนามแล้ว กลับเข้ามาจะไปที่ step 3 ให้เลย":
 *  ขั้น 2 (V4.1) เซ็นครบสองฝ่าย = บันทึกขั้นตรวจรับยานพาหนะให้อัตโนมัติ → V5 ติดตามงานซ่อม (ข้อมูลขั้น 2 บันทึกไว้แล้วตอนส่งให้เซ็น) · ยังไม่ครบ = null */
export function advanceSignedIntake(job: VehicleJob, at: string): VehicleJob | null {
  if (job.code !== "V4.1" || !job.intake || !bothSigned(job.intake)) return null;
  const date = job.intake.date || job.direct1?.date || job.appt1?.reply?.date || at.slice(0, 10);
  return {
    ...job,
    code: "V5",
    intake: { ...job.intake, confirmedAt: job.intake.confirmedAt ?? at, log: [...job.intake.log, { at, who: "ระบบ", action: "เซ็นครบทั้งสองฝ่าย บันทึกการรับยานพาหนะ" }] },
    progress: 0,
    progressLog: job.progressLog ?? [],
    detail: ["อยู่อู่ 0 วัน", `รับรถ ${date}`],
  };
}
