/** ตรรกะขั้น 2 ตรวจรับยานพาหนะ (ไม่ผูก UI)
 *  ภาพ UAT 16 พ.ย. 2569: รายการเอกสารรับยานพาหนะ + ลงนามการรับมอบยานพาหนะ → "บันทึกและถัดไป" (แทนการส่งขอยืนยัน 2 ฝ่ายของ FigJam Section 12)
 *  17 พ.ย. 2569: "ส่งอนุมัติ" ทีละผู้ลงนาม → แจ้งเตือนให้เซ็นรับทราบจากหน้า route approve (signIntake) */
import type { CheckItem, Intake, Staff, VehicleJob } from "../po/types";
import { STANDARD_ITEMS } from "./checklist-standard.mjs";

/** ช่องเลือกคน (D1 · มติเจ้าของงาน 21 ธ.ค. 2569 — ยังไม่ยืนยันกับ กฟภ.)
 *  ผู้ส่งมอบ = กรองตามหน่วยงานดูทะเบียนของยานพาหนะ · ผู้รับมอบ = ไม่กรอง ค้นด้วยหน่วยงานได้ · ผู้อนุมัติ = กรองตามหน่วยงานที่ login
 *  ต้นแบบไม่มี login จริง → จำลองหน่วยงานของผู้ใช้ปัจจุบันเป็นค่าเดียวนี้ (เปลี่ยนที่นี่ที่เดียว) */
export const CURRENT_USER_AGENCY = "กบค.";
export const PERSON_SEARCH_PLACEHOLDER = "ค้นหาชื่อ-นามสกุล, รหัสพนักงาน, หน่วยงาน";
export const agencyOf = (s: Pick<Staff, "agency" | "unit">) => s.agency ?? s.unit;
/** ผู้ส่งมอบ: พนักงานของหน่วยงานที่ดูทะเบียนยานพาหนะ (เท่ากับสังกัดของยานพาหนะ) · คนที่เลือกไว้เดิม (keepId) ยังอยู่ในรายการ กันข้อมูลเดิมหาย · ไม่มีหน่วยงาน = ว่าง */
export const agencyGivers = (staff: Staff[], vehicleAgency: string | undefined, keepId?: string): Staff[] =>
  staff.filter((s) => s.id === keepId || (!!vehicleAgency && s.unit !== "กบค." && agencyOf(s) === vehicleAgency));
/** D1/P2 (เจ้าของงาน 22/12/2569): หน่วยงานของยานพาหนะไม่มีพนักงานเลย → ไม่กรอง ค้นได้ทั้ง กฟภ. (ไม่ตั้งต้นใคร · ไม่นับ กบค.) · มีพนักงาน = กรองตามหน่วยงานเหมือนเดิม */
export const giverOptions = (staff: Staff[], vehicleAgency: string | undefined, keepId?: string): Staff[] =>
  agencyGivers(staff, vehicleAgency).length ? agencyGivers(staff, vehicleAgency, keepId) : staff.filter((x) => x.id === keepId || x.unit !== "กบค.");
/** ผู้ส่งมอบตั้งต้นของยานพาหนะ: หัวหน้าแผนกหลักของหน่วยงานนั้น ไม่มี = คนแรกของหน่วยงาน ไม่มีเลย = ไม่ตั้งต้น */
export const defaultGiverId = (staff: Staff[], vehicleAgency: string | undefined): string | undefined => {
  const g = agencyGivers(staff, vehicleAgency);
  return (g.find((s) => s.mainDepartmentAdmin) ?? g[0])?.id;
};
/** ผู้รับมอบ: ไม่กรอง (ค้นด้วยชื่อ/รหัส/หน่วยงาน) */
export const receiverOptions = (staff: Staff[]): Staff[] => staff;
/** ผู้อนุมัติ (เบิกอะไหล่ · ปิดงาน): พนักงานของหน่วยงานที่ login */
export const approverOptions = (staff: Staff[], userAgency: string = CURRENT_USER_AGENCY): Staff[] => staff.filter((s) => agencyOf(s) === userAgency);
/** ตัวเลือก Combobox ของคน — keywords มีรหัสและหน่วยงาน เพื่อค้นด้วยหน่วยงานได้ */
export const personOption = (s: Staff, withPhone = false) => ({ value: s.id, label: s.name, sub: [s.id, s.role, agencyOf(s), ...(withPhone ? [s.phone] : [])].join(" · "), keywords: `${s.id} ${agencyOf(s)}` });

/** รายการเอกสารรับยานพาหนะ 13 ข้อ — ยกจากภาพ UAT 16 พ.ย. 2569 (แทนชุด 7 ข้อของจอ I.1) · ข้อที่มี brand/count = แบตเตอรี่ */
/** ป้ายของ 13 ข้อมาตรฐาน (A6: ที่มาจริงอยู่ที่ checklist-standard.mjs — แม่แบบ "มาตรฐาน") */
export const INTAKE_CHECKS: string[] = STANDARD_ITEMS.map((i: { label: string }) => i.label);
export const BATTERY = "แบตเตอรี่";

/** 13 ข้อมาตรฐาน (งานเก่าที่ไม่มี snapshot ใช้ชุดนี้) */
export const emptyChecks = (): CheckItem[] =>
  (STANDARD_ITEMS as Array<{ label: string; kind: "check" | "brand-qty" }>).map((i) => ({ item: i.label, kind: i.kind, has: null, damaged: false, wrongModel: false, note: "", ...(i.kind === "brand-qty" ? { brand: "", count: "" } : {}) }));
/** ข้อที่ต้องระบุยี่ห้อ+จำนวน: kind = brand-qty (รายการจากแม่แบบ) หรือข้อ "แบตเตอรี่" ของข้อมูลเดิมที่ไม่มี kind */
export const isBrandQty = (c: Pick<CheckItem, "item" | "kind">) => (c.kind ? c.kind === "brand-qty" : c.item === BATTERY);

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
  /* A6: อ่านรายการจาก snapshot ของงาน (draft.checks) ไม่ผูก 13 ข้อ — ต้องมีอย่างน้อย 1 รายการและตอบ มี/ไม่มี ครบทุกข้อ (รวมรายการเฉพาะคัน) */
  if (!draft.checks.length || draft.checks.some(c=>c.has!==true&&c.has!==false)) errors.checks = "กรุณาเลือกมีหรือไม่มีให้ครบทุกรายการ";
  draft.checks.forEach((c, i) => {
    if (!isBrandQty(c) || !c.has) return;
    /* ข้อแบตเตอรี่ใช้รหัส error เดิม (batteryBrand/batteryCount) · ข้อ brand-qty อื่นใช้ brand{i}/count{i} */
    const [kb, kc, label] = c.item === BATTERY ? ["batteryBrand", "batteryCount", "แบตเตอรี่"] : [`brand${i}`, `count${i}`, c.item];
    if (!c.brand?.trim()) errors[kb] = `กรุณาระบุยี่ห้อ${label}`;
    if (!c.count?.trim()) errors[kc] = `กรุณาระบุจำนวน${label}`;
    else if (!/^\d+$/.test(c.count) || !Number.isSafeInteger(Number(c.count)) || Number(c.count)<1) errors[kc] = `กรุณาระบุจำนวน${label}ตั้งแต่ 1`;
  });
  if (!draft.delivererId) errors.delivererId = "กรุณาเลือกผู้ส่งมอบยานพาหนะ";
  if (!draft.receiverId) errors.receiverId = "กรุณาเลือกผู้รับมอบยานพาหนะ";
  return errors;
}

/** ส่งคำขอลงนามสำเร็จแล้ว ล็อกข้อมูลทั้งขั้น 02 ทันที (เจ้าของงาน 18 พ.ย. 2569)
 *  ถูกปฏิเสธแล้ว (คำขอนั้นปิด) ไม่นับ → ปลดล็อกให้ กบค. แก้ข้อมูลแล้วส่งใหม่ (เจ้าของงาน 2 ธ.ค. 2569 · MTD-858) */
/** ส่งลงนามใหม่แล้วต้องล้างลายเซ็นเดิมของทั้งสองฝ่ายไหม (B1 · เจ้าของงาน 24/12/2569 เลือก แบบ A · ยังไม่ยืนยันกับ กฟภ.)
 *  ใช่เมื่อมีฝ่ายที่เซ็นแล้ว และข้อมูลส่วนบนถูกแก้อย่างใดอย่างหนึ่ง: วันที่ตรวจรับ · เลขไมล์ · ชั่วโมงทำงาน · รายการตรวจ · รูป
 *  ปฏิเสธอย่างเดียวไม่แก้ข้อมูล หรือเปลี่ยนผู้ลงนามอย่างเดียว = ไม่ล้าง (ชื่อค้างไว้ ส่งใหม่เฉพาะฝ่ายที่ปฏิเสธ · MTD-1083)
 *  แทนมติ 22/12 ข้อ ข และมติ 08/12 (MTD-858) ที่ว่าชั่วโมงทำงานและรูปไม่ล้างลายเซ็น */
export const intakeDataChanged = (
  base: Pick<Intake, "date" | "mileageKm" | "engineHours" | "checks" | "photos">,
  next: Pick<Intake, "date" | "mileageKm" | "engineHours" | "checks" | "photos">,
): boolean =>
  base.date !== next.date ||
  (base.mileageKm ?? null) !== (next.mileageKm ?? null) ||
  (base.engineHours ?? null) !== (next.engineHours ?? null) ||
  JSON.stringify(base.checks) !== JSON.stringify(next.checks) ||
  JSON.stringify(base.photos) !== JSON.stringify(next.photos);
export const signaturesReset = (approvals: { result?: string }[], dataChanged: boolean): boolean =>
  approvals.some((a) => a.result === "approved") && dataChanged;
export const intakeLocked = (intake?: Intake) => !!intake && !intake.approvals.some((a) => a.result === "rejected") && intake.approvals.some((a) => (!!a.sentAt && !a.result) || a.result === "approved");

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
 *  ได้ทั้งสองฝ่าย · เก็บลายเซ็นอีกฝ่ายไว้จนกว่าข้อมูลตรวจรับร่วมเปลี่ยน (MTD-858 OQ-09)
 *  ไม่ใช่คำขอที่รอเซ็นของคนนี้ / ไม่มีเหตุผล = คืนค่าเดิม */
export function rejectIntake(prev: Intake, staffId: string, at: string, staffName: string, reason: string): Intake {
  const why = reason.trim();
  const mine = prev.approvals.find(a => a.staffId === staffId && a.sentAt && !a.result);
  if (!mine || !why) return prev;
  return {
    ...prev,
    approvals: prev.approvals.map((a) => a === mine ? { ...a, result: "rejected", reason: why, at } : a),
    log: [...prev.log, { at, who: staffName, action: `ปฏิเสธการลงนามการรับมอบยานพาหนะ เหตุผล: ${why}` }],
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
    detail: ["อยู่อู่ 0 วัน", `รับยานพาหนะ ${date}`],
  };
}
