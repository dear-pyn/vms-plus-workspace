/** Purchase Order + งานรายคัน — โครงข้อมูลที่หน้าจอใช้ (ไม่ผูก mock/API)
 *  สถานะงานรายคัน V1–V11 ตาม Diagram/01-บำรุงรักษาตามวาระ/12-overhaul-สถานะ.md (ชื่อ status final เคาะ 30 ต.ค. 2569) */
import type { PillTone } from "@ui/Badge";
import type { PlanFile } from "../plan/types";
import type { PlanVehicle } from "../vehicle/types";

export interface Garage {
  id: string;
  name: string;
  phone: string;
  /** ที่อยู่บรรทัดเดียว (สร้างจาก addr ด้วย formatAddress) — หน้าจอ PO/งานรายคันใช้ค่านี้ */
  address: string;
  /** เมนู อู่/ศูนย์บริการ (19 พ.ย. 2569) — รหัสแสดงผล VND-xxx */
  code?: string;
  email?: string;
  /** Vendor ID (A2 · 21/12/2569) — ช่องแยกจากรหัสอู่ · ไม่บังคับ · อู่เก่าที่ persist ไว้ไม่มีค่านี้ได้ · รูปแบบจริง pending */
  vendorId?: string;
  vehicleTypes?: string[];
  brands?: string[];
  addr?: import("../garage/types").GarageAddress;
  lat?: string;
  lng?: string;
  docs?: PlanFile[];
  /** ประวัติการประเมินอู่ (A1 18 ธ.ค. + A3 21 ธ.ค. 2569) — คะแนนเฉลี่ย/จำนวนครั้งคำนวณจากรายการนี้ (garageRating) ไม่เก็บซ้ำ ·
   *  ⚠ ที่มา/สูตรคะแนนจากระบบประเมินจริงยัง pending ต้นแบบเป็นข้อมูลสมมติ · ไม่มี/ว่าง = "ยังไม่มีการประเมิน" · อู่เก่าที่ persist ไว้ไม่มีค่านี้ได้ */
  evaluations?: import("../garage/rating").GarageEvaluation[];
  /** ลบแบบ soft delete — ไม่แสดงในรายการ/ตัวเลือก แต่ PO เดิมยังแสดงชื่อ */
  deleted?: boolean;
}

export interface PODocs {
  /** ใบสั่งจ้าง (บังคับ) */
  order: PlanFile[];
  other: PlanFile[];
}

export interface PurchaseOrder {
  /** รหัสคงรูป "PO-xxxxxx" (FigJam: เปลี่ยนคำ PO → Purchase Order ยกเว้นรหัส) */
  id: string;
  planId: string;
  name: string;
  garageId: string;
  /** dd/mm/yyyy (พ.ศ.) · "" = ยังไม่ระบุ */
  contractStart: string;
  /** วันสิ้นสุด = วันเริ่ม + จำนวนวัน − 1 (A9 · po/contract.ts) · PO เดิมอาจเก็บไว้โดยไม่มีจำนวนวัน */
  contractEnd: string;
  /** จำนวนวันของสัญญา (จำนวนเต็ม ≥ 1) · undefined = PO เดิมก่อนมติ 21/12/2569 — ห้ามคำนวณย้อน (EC-114) */
  contractDays?: number;
  plates: string[];
  docs: PODocs;
  createdAt: string;
}

export type PODraft = Pick<PurchaseOrder, "name" | "garageId" | "contractStart" | "contractEnd" | "contractDays" | "plates" | "docs">;

/** ขั้นของหน้างานรายคัน — จอใช้ "นัดเอารถเข้าอู่" แต่ FigJam Section 11 ให้เปลี่ยนเป็น "การนำยานพาหนะเข้าอู่" ·
 *  ขั้น 7 "ยืนยันการส่งอนุมัติ" มีในจอ J–P (S15/S20 อนุมัติปิดงาน) */
/** U+2060 (word joiner) กันตัดบรรทัดกลางคำ "ยาน|พาหนะ" ในแถบขั้นตอน — ตัดได้หลัง "การส่งมอบ" "ตรวจรับ" "นัดรับ" (เจ้าของงาน 27 พ.ย. 2569) */
export const JOB_STEPS = ["การส่งมอบยาน\u2060พาหนะ", "ตรวจรับยาน\u2060พาหนะ", "ติดตามงานซ่อม", "ตรวจรับงาน", "นัดรับยาน\u2060พาหนะ", "ปิดงาน", "ยืนยันการส่งอนุมัติ"] as const;

/** ผู้ประสานงาน / ผู้ลงนาม (กบค. · หน่วยงาน) */
export interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  /** "กบค." หรือชื่อสังกัดหน่วยงานเจ้าของยานพาหนะ */
  unit: string;
  /** หน่วยงานสังกัดของพนักงาน (ข้อมูลจำลอง) — ใช้กรอง/ค้นช่องเลือกคน (D1 · กฟภ. 18 ธ.ค. 2569) · ไม่มี = ใช้ unit */
  agency?: string;
  mainDepartmentAdmin?: boolean;
}

/** นัดหมายขั้น 1 (นำเข้าอู่) / ขั้น 5 (รับยานพาหนะคืน) */
export interface Appointment {
  requestId?: string;
  from: string;
  to: string;
  coordinatorId: string;
  /** เบอร์ที่ กบค. กรอกเองเมื่อผู้ลงนามไม่มีเบอร์ในข้อมูลพนักงาน (A8 · ไม่ย้อนไปแก้ข้อมูล HR) */
  coordinatorPhone?: string;
  note: string;
  /** วันที่ส่งนัด dd/mm/yyyy */
  sentAt: string;
  /** หน่วยงานตอบกลับ (S16) */
  reply?: { accepted: boolean; date?: string; deliverer?: string; reason?: string; at: string };
}

export type JobCode = "V1" | "V2" | "V3" | "V4" | "V4.1" | "V5" | "V6" | "V7" | "V8" | "V9" | "V10" | "V10.1" | "V10.2" | "V10.3" | "V11";

export const JOB_STATUS: Record<JobCode, { label: string; step: number; tone: PillTone }> = {
  V1: { label: "รอนัดหมายนำยานพาหนะเข้าอู่", step: 1, tone: "gray" },
  V2: { label: "รอหน่วยงานตอบรับเข้าอู่", step: 1, tone: "warning" },
  V3: { label: "หน่วยงานปฏิเสธเข้าอู่", step: 1, tone: "error" },
  V4: { label: "หน่วยงานตอบรับเข้าอู่แล้ว", step: 1, tone: "info" },
  "V4.1": { label: "รอตรวจรับยานพาหนะ", step: 2, tone: "warning" },
  V5: { label: "กำลังซ่อม", step: 3, tone: "info" },
  V6: { label: "อยู่ระหว่างรอตรวจ", step: 4, tone: "warning" },
  V7: { label: "รอนัดหมาย", step: 5, tone: "gray" },
  V8: { label: "รอหน่วยงานตอบรับนัดรับยานพาหนะ", step: 5, tone: "warning" },
  V9: { label: "หน่วยงานปฏิเสธนัดรับยานพาหนะ", step: 5, tone: "error" },
  V10: { label: "หน่วยงานตอบรับนัดรับยานพาหนะแล้ว", step: 6, tone: "info" },
  "V10.1": { label: "อยู่ระหว่างปิดงาน", step: 6, tone: "info" },
  /** D-O1 ปิดงานแล้ว รอกดส่งอนุมัติขั้น 7 (จอ P.1 เขียน "รอ ผบช. อนุมัติปิดงาน" — ตัดผู้อนุมัติตาม Refinement 9/11/2026 จึงไม่มีสถานะรอ ผบช.) */
  "V10.2": { label: "รอส่งอนุมัติปิดงาน", step: 7, tone: "warning" },
  /** เจ้าของงาน 17 พ.ย. 2569: กลับมามีผู้อนุมัติ — ส่งอนุมัติแล้วรอผู้อนุมัติ (เมนู "อนุมัติปิดงาน") · อนุมัติ = V11 · ส่งกลับแก้ไข = กลับ V10.2 */
  "V10.3": { label: "รออนุมัติปิดงาน", step: 7, tone: "warning" },
  V11: { label: "ปิดงานแล้ว", step: 7, tone: "success" },
};

/** รูปภาพ (File upload Type=Gallery) — url = object URL ของไฟล์ที่เลือกในต้นแบบ (ไม่มี = ภาพจำลอง แสดงไอคอนแทน) */
export interface Photo {
  name: string;
  sizeKb: number;
  url?: string;
  /** รูปจำลองที่เก็บใน IndexedDB เพื่อเปิดข้ามแท็บ/หลังรีเฟรช */
  assetId?: string;
}

/** ผู้ยืนยันการรับมอบ (FigJam Section 12: เลิกเซ็น → เลือกคน แล้วคนนั้น login เข้ามากด อนุมัติ/ปฏิเสธ · เก็บ audit log) */
export interface Approval {
  /** Unique notification identity, including resends within the same minute. */
  requestId?: string;
  requestedAt?: number;
  side: "กบค." | "หน่วยงาน";
  staffId: string;
  /** วันเวลาที่ส่งคำขอ dd/mm/yyyy HH:mm · ไม่มี = ยังไม่ส่ง */
  sentAt?: string;
  result?: "approved" | "rejected";
  reason?: string;
  /** วันเวลาที่ผู้ยืนยันกด */
  at?: string;
}

/** บันทึกเหตุการณ์ (audit log) ของขั้นที่มีการยืนยัน */
export interface AuditEntry {
  at: string;
  who: string;
  action: string;
}

/** รายการเอกสารรับยานพาหนะ 1 ข้อ — ภาพ UAT 16 พ.ย. 2569 (ตาราง: รายการ · มี/ไม่มี (Radio) · ชำรุด · ผิดรุ่น (Checkbox) · หมายเหตุ) */
export interface CheckItem {
  item: string;
  /** มี = true · ไม่มี = false · ยังไม่เลือก = null */
  has: boolean | null;
  /** ชำรุด / ผิดรุ่น — เลือกได้เมื่อ "มี" เท่านั้น */
  damaged: boolean;
  wrongModel: boolean;
  note: string;
  /** ชนิดรายการ (A6): check = มี/ไม่มี · brand-qty = ต้องระบุยี่ห้อ + จำนวน (ข้อแบตเตอรี่) · ไม่มี = ข้อมูลเดิม (ดู isBrandQty) */
  kind?: "check" | "brand-qty";
  /** รายการเฉพาะคันที่ กบค. พิมพ์เพิ่มเอง (ไม่ได้มาจากแม่แบบ) · ลบได้ก่อนล็อกลงนาม */
  custom?: boolean;
  /** ข้อ brand-qty (เดิม: "แบตเตอรี่") — ยี่ห้อ · จำนวน */
  brand?: string;
  count?: string;
}

/** ขั้น 2 ตรวจรับยานพาหนะ (S8 · scene I) */
/** ขั้น 1 "นำยานพาหนะเข้า" — ยานพาหนะอยู่อู่แล้ว ไม่นัดหมายกับหน่วยงาน */
export interface DirectIntake {
  /** dd/mm/yyyy (พ.ศ.) */
  date: string;
  /** เลขไมล์ตอนนำยานพาหนะเข้า — จอ 16 พ.ย. 2569 "ไม่มีการนัดหมาย" ไม่มีช่องนี้แล้ว (ข้อมูลเก่ายังมีได้) */
  mileageKm?: number;
  /** ขั้น 1: ผู้ส่งมอบยานพาหนะ (พนักงานหน่วยงานที่นำรถมาส่ง · เจ้าของงาน 17 พ.ย. 2569 เดิม "ผู้ประสานงาน (กบค.)") · ขั้น 5: ผู้รับมอบยานพาหนะ (หน่วยงาน · เดิม "ผู้ประสานงาน (กบค.)") — รหัสพนักงาน */
  coordinatorId: string;
  /** เบอร์ที่ กบค. กรอกเอง (A8) — ดู Appointment.coordinatorPhone */
  coordinatorPhone?: string;
}

export interface Intake {
  /** วันที่รับยานพาหนะเข้าอู่ dd/mm/yyyy — ระบบใส่จากขั้น 1 (วันที่หน่วยงานเลือก / วันที่นำยานพาหนะเข้า) หรือวันที่บันทึก */
  date: string;
  mileageKm: number | null;
  /** ชั่วโมงการทำงาน (ชม.) ตอนรับรถ — ไม่บังคับ (เจ้าของงาน 17 พ.ย. 2569) */
  engineHours?: number | null;
  checks: CheckItem[];
  /** ลงนามการรับมอบยานพาหนะ (ภาพ UAT 16 พ.ย. 2569): ผู้ส่งมอบยานพาหนะ (หน่วยงาน) · ผู้รับมอบยานพาหนะ (กบค.) — รหัสพนักงาน */
  delivererId?: string;
  receiverId?: string;
  photos: Photo[];
  approvals: Approval[];
  log: AuditEntry[];
  /** ผู้ยืนยันปฏิเสธล่าสุด (แสดง Alert จนกว่าจะส่งใหม่) */
  rejected?: { who: string; reason: string; at: string };
  confirmedAt?: string;
}

/** ขั้น 3 ความคืบหน้า 1 รายการ (S9–S11 · scene J/K/L) — at = เวลาที่เพิ่ม ระบบใส่ แก้แล้วไม่เปลี่ยน (FigJam Section 13) */
export interface ProgressEntry {
  id: string;
  at: string;
  percent: number;
  detail: string;
  note: string;
}

/** ขั้น 4 ตรวจสภาพ (S12 · scene M) */
export interface Inspection {
  safety: PlanFile[];
  other: PlanFile[];
  photos: Photo[];
  confirmedAt?: string;
}

/** ขั้น 6 อะไหล่ที่ใช้ 1 รายการ (ตาราง O.2: ชื่ออะไหล่ · จำนวน · หน่วย · ราคาต่อหน่วย · ราคารวม) */
export interface PartUsed {
  id: string;
  name: string;
  /** จำนวนที่ใช้ */
  qty: number;
  unit: string;
  /** ราคาต่อหน่วย (บาท) */
  price: number;
  priceEntered?: boolean;
  reserveItemId?: string;
  /** รหัสอะไหล่ (Serial number) — แสดงเป็นข้อความรองใต้ชื่ออะไหล่ (Scope 16 พ.ย. 2569) */
  code?: string;
  /** อะไหล่ที่เบิกจากคลัง (SMI): จำนวนที่เบิก — จำนวนที่คืน = เบิก − ใช้ · ไม่มี = กรอกเอง (Input) */
  withdrawn?: number;
  /** จำนวนอะไหล่เก่า (old_part_quantity) */
  oldQty?: number;
  /** หมายเหตุ (SMI กรอกในแถว · Input กรอกใน modal) */
  remark?: string;
  /** ที่มา (25 พ.ย. 2569): smart = Smart Inventory · spare = คลังสำรอง · self = ส่วนที่ขาดซึ่งเลือก "ซื้อเอง" · ไม่มี = กรอกเองในขั้น 6 */
  source?: PartSource;
  /** ข้อมูลตามที่ Smart Inventory ส่งกลับ (Items[]): Guid · MatNo · MatCount = MatSt (จากสต็อก) + MatBu (จัดซื้อ) · Status — ไม่มีหมวดและราคา */
  si?: { guid: string; matNo: string | null; matCount: number; matSt: number; matBu: number; status: SmartInventoryStatus };
}

export type PartSource = "smart" | "spare" | "self";

/** ขั้น 6 อะไหล่ที่เบิกจากคลัง (ตาราง O.5: เบิก · ใช้ · คืน = เบิก − ใช้ · สถานะการคืน) */
export interface StockReturn {
  name: string;
  unit: string;
  withdrawn: number;
  used: number;
  /** หลังปิดงาน: คืน > 0 = "รอคลังรับคืน" (O.6) */
  sent?: boolean;
}

/** ระยะรับประกัน (วัน) — เจ้าของงาน 16 พ.ย. 2569: กรอกตัวเลขเองได้ (เดิมเลือก 90/180/360/720) */
export type WarrantyDays = number;

export interface MachineWorkEntry {
  id: string;
  machine: string;
  parts: string;
  labor: number;
  partsCost: number;
  operator: string;
  start: string;
  end: string;
}

/** ขั้น 6–7 ปิดงาน + ส่งอนุมัติ (S14 · S15 · S20 · scene O P U) */
export interface CloseOut {
  /** วันที่ส่งมอบยานพาหนะคืน dd/mm/yyyy */
  returnedAt: string;
  receiver: string;
  body: PartUsed[];
  tools: PartUsed[];
  /** อะไหล่ที่เบิกแต่ยังไม่ระบุหมวด (Smart Inventory ไม่ส่งหมวด) — ปิดงานได้เมื่อว่าง */
  unassigned?: PartUsed[];
  stock: StockReturn[];
  labor: number | null;
  other: number | null;
  workPerformed?: string;
  warranty: { on: boolean; start: string; days: WarrantyDays | null; note?: string };
  closedAt?: string;
  /** ส่งอนุมัติปิดงาน (ขั้น 7) */
  previousApprovals?: Array<{ sentAt: string; approverId: string; requestId?: string }>;
  approval?: { requestId?: string; sentAt: string; sentBy: string; approverId: string; result?: "approved" | "returned"; reason?: string; at?: string };
  /** ผู้บังคับบัญชาส่งกลับแก้ไข (U.13) — แสดงจนกว่าจะส่งอนุมัติใหม่ */
  /** editedAt = กบค. กด "บันทึกการแก้ไข" ขั้น 6 แล้ว → Alert ขั้น 6 หาย (เจ้าของงาน 2 ธ.ค. 2569) · ล้างทั้งก้อนเมื่อส่งอนุมัติใหม่ */
  returned?: { reason: string; at: string; by: string; editedAt?: string };
}

/** งานของยานพาหนะ 1 คันใน PO — รายละเอียดแต่ละขั้นเติมใน scene H–P */
export interface VehicleJob {
  poId: string;
  plate: string;
  code: JobCode;
  /** ร้อยละความคืบหน้าล่าสุด (J: เพิ่ม input percent) · ปิดงาน = 100 */
  progress: number;
  /** ข้อความรายละเอียดตามสถานะ 2 บรรทัด (คอลัมน์ "รายละเอียดตามสถานะ" จอ F.4.2) */
  detail: [string, string?];
  /** ขั้น 1 — ไม่มี = ยังไม่นัด · skipped = ข้ามขั้นตอน (FigJam Section 11: ยานพาหนะอยู่อู่แล้ว) */
  previousAppointments?: Array<{ step: 1 | 5; appointment: Appointment }>;
  appt1?: Appointment;
  skipped1?: boolean;
  /** ขั้น 1 เลือก "นำยานพาหนะเข้า" (16 พ.ย. 2569): ข้อมูลตอนรับยานพาหนะเข้าอู่ — ใช้เป็นค่าตั้งต้นของขั้น 2 */
  direct1?: DirectIntake;
  /** ขั้น 2 */
  intake?: Intake;
  /** A6: รายการตรวจรับที่คัดลอกจากแม่แบบ ณ ตอนเปิดขั้น 2 ครั้งแรก — ไม่มี = งานเก่า ใช้ 13 ข้อมาตรฐาน */
  intakeSnapshot?: import("../job/checklist-template").ChecklistSnapshot;
  /** ขั้น 3 */
  progressLog?: ProgressEntry[];
  /** ขั้น 4 */
  inspection?: Inspection;
  /** ขั้น 5 */
  appt5?: Appointment;
  skipped5?: boolean;
  /** ขั้น 5 เลือก "ไม่มีการนัดหมาย" (16 พ.ย. 2569): วันที่ส่งมอบยานพาหนะคืน · ผู้รับมอบยานพาหนะ (หน่วยงาน · เจ้าของงาน 17 พ.ย. 2569 ลบช่อง "ผู้รับรถ (หน่วยงาน)" ที่ซ้ำออก) — ค่าตั้งต้นขั้น 6 */
  direct5?: DirectIntake;
  /** ขั้น 6–7 */
  close?: CloseOut;
}

/** หมวดอะไหล่ (ตรงกับตารางขั้น 6: body = ตัวรถ/เครื่องยนต์ · tools = เครื่องจักรกล) */
export type PartCat = "body" | "tools";
/** อะไหล่ 1 รายการในใบเบิก — ราคาต่อหน่วยจาก master อะไหล่ ณ วันที่เบิก */
export type ShortageMethod = "self" | "smart-inventory";

/** สถานะจาก SPIMS + สถานะฝั่ง VMS Plus: SENDING กำลังส่ง (ระหว่างส่งซ้ำอัตโนมัติ) (MTD-788 AC-21) · ส่งไม่สำเร็จ (SEND_FAILED) ไม่เก็บในใบ (B2 22/12/2569) → อยู่ที่ SpimsResult */
export type SmartInventoryStatus = "CREATED" | "RETURNED" | "EDITING" | "READY_TO_PRINT" | "APPROVED" | "COMPLETED" | "PARTIALLY_COMPLETED" | "CANCELLED" | "UNKNOWN" | "SENDING";
/** สาเหตุที่ส่งไม่สำเร็จ (คำภาษาไทยตามตาราง "Error จาก SPIMS" MTD-788 · retryable = 409/500/502/503/timeout ส่งซ้ำได้) */
export interface SpimsError { code: string; text: string; retryable: boolean }

export interface RequisitionLine {
  partId: string;
  name: string;
  code?: string;
  unit: string;
  price: number;
  qty: number;
  cat: PartCat;
  smartInventory?: { guid: string; status: SmartInventoryStatus; stockQty: number; buyQty: number; error?: SpimsError };
  canonicalPartId?: string;
  stockSource?: { warehouse: "main" | "spare"; itemId: string };
  stockAllocation?: { main: number; spare: number };
  shortage?: { qty: number; method: ShortageMethod };
  /** ยกเลิกรายการนี้ (เจ้าของงาน 23 พ.ย. 2569: ยกเลิกทีละรายการ ไม่ต้องจัดการเป็นใบ) */
  cancelled?: { reason: string; at: string };
}
/** การเบิกอะไหล่ 1 ครั้ง (v2 EC-56 · สมมติฐาน 23 พ.ย. 2569 รอลูกค้ายืนยัน) — เก็บที่ยานพาหนะในแผน (PlanVehicle.requisitions) เพราะเบิกได้ก่อนมี Purchase Order
 *  เจ้าของงาน 23 พ.ย. 2569 "ต้องมีใบเบิกกำกับด้วยหรอ" → หน้าจอแสดงเป็นรายการที่เบิก (ไม่มี "ใบที่ n") · กลุ่มนี้ใช้ภายในเพื่อเก็บวันที่/ผู้เบิก/เลขเอกสารจากคลังในอนาคต
 *  pending = รอเบิกจากคลัง (Smart Inventory ยังไม่มี API) · issued = เบิกแล้ว (ข้อมูลเดิม) · cancelled = ยกเลิกแล้ว (ยกเลิกได้เฉพาะ pending) */
export interface Requisition {
  id: string;
  /** ลำดับใบเบิกของยานพาหนะคันนี้ (1, 2, …) */
  no: number;
  at: string;
  by: string;
  lines: RequisitionLine[];
  status: "pending" | "issued" | "cancelled";
  cancelReason?: string;
  cancelledAt?: string;
  /** เลขที่เอกสารเบิกจากคลัง (Smart Inventory/SAP) — ยังไม่แสดง · ไว้รับจาก API หรือคีย์เองถ้าลูกค้าต้องการ (EC-59) */
  docNo?: string;
  /** ผู้อนุมัติ 3 คนตามฟิลด์ Smart Inventory (Approvers.InspectorEmpId · StoreHeadEmpId · ApproverEmpId) — EC-71 · 27 พ.ย. 2569 ค่าตั้งต้นตามผู้เบิก แก้ได้ */
  approvers?: RequisitionApprovers;
  /** ข้อมูลส่วนหัวใบจอง (Header ของ POST /reservations) — ขั้นข้ามได้ ยังไม่ตัดสินว่าจะมีไหม · ข้าม = ไม่ส่ง (EC-105 · 1 ธ.ค. 2569) */
  header?: RequisitionHeader;
}

export interface RequisitionApprovers { inspectorId: string; storeHeadId: string; approverId: string }
/** ฟิลด์ตามจอ Smart Inventory "ข้อมูลส่วนหัว" ↔ Header: ฉบับที่ DocCopy · ส่งให้ DocTo · กอง/เขต DepStamp1 · แผนก DepStamp2 · การไฟฟ้า DepStamp3
 *  ใบส่งของเลขที่ ReciptNo · ลงวันที่ ReciptDate · โดยให้ส่งไปที่กอง/คลังพัสดุ SendTo · สำหรับใช้ในงาน SendDetail · ข้อความส่วนหัว HeaderText
 *  เลขที่ / วันที่เอกสาร Smart Inventory ออกให้หลังสร้างใบจอง (ไม่อยู่ในฟอร์ม) */
export interface RequisitionHeader {
  docCopy: string; docTo: string; depStamp1: string; depStamp2: string; depStamp3: string;
  reciptNo: string; reciptDate: string; sendTo: string; sendDetail: string; headerText: string;
}

/** งานรายคัน + PO + อู่ + ยานพาหนะ (หน้าสรุปรายคัน · หน้าฝั่งหน่วยงาน) — ย้ายจาก CloseApproval.tsx ที่ลบไปตามมติตัดผู้อนุมัติ */
export interface PendingClose {
  job: VehicleJob;
  po: PurchaseOrder;
  garage?: Garage;
  vehicle?: PlanVehicle;
}
