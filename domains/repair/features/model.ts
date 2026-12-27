/** โมเดลงานซ่อม (แจ้งซ่อม) + การเปลี่ยนสถานะ
 *  ⚠ การเปลี่ยนสถานะที่เห็นจริงใน UAT (observed 20 พ.ย. 2569):
 *    แจ้งซ่อม → รอหัวหน้าหน่วยงานอนุมัติ → [รับงานซ่อม + ส่งอนุมัติ] → รอหัวหน้า กบค. อนุมัติ
 *    (ขั้นกระบวนการซ่อม) รอตรวจสภาพก่อนซ่อม → ดำเนินการซ่อม → ซ่อมเสร็จ → รอต้นทางยืนยันรับรถ → [ต้นทางยืนยัน] → รอ กบค. ตรวจสภาพหลังซ่อม
 *    → รอ กบค. ส่งรายงานปิดงาน → รออนุมัติปิดงาน → ปิดงาน
 *  ที่เหลือเป็น flow ที่ต้นแบบเติม (STATUSES.evidence = "added") — ทุกจุดรอยืนยันกับ กฟภ. ดู public/content/repair-uat-baseline/review.md */
import type { BudgetType, StatusCode } from "../mock/data";
import type { ExtError, NotifyDelivery, SiDocStatus } from "./ext";

export type Role = "admin" | "origin" | "unitHead" | "ecd" | "med" | "medHead";
export const ROLES: { value: Role; label: string }[] = [
  { value: "admin", label: "นาย กบค · admin-super (เหมือน UAT เห็นทุกปุ่ม)" },
  { value: "origin", label: "หน่วยงานต้นทาง / ผู้แจ้งซ่อม" },
  { value: "unitHead", label: "หัวหน้าหน่วยงาน" },
  { value: "ecd", label: "กรย." },
  { value: "med", label: "กบค. (ช่าง/ธุรการ)" },
  { value: "medHead", label: "หัวหน้า กบค." },
];

/** ที่มาของอะไหล่ (RS-04/RS-10 · EC-R31): smart = ใบเบิก Smart Inventory · spare = คลังสำรอง · self = จัดหาเอง · ไม่มี = ใบเก่า "ไม่ระบุแหล่ง" (ไม่คืนอัตโนมัติ · OQ-P3)
 *  si = สถานะใบเบิกของแถวนี้ (Wave 2) */
export interface PartLine { partId: string; qty: number; source?: "smart" | "spare" | "self"; si?: { docNo?: string; status: SiDocStatus; checkedAt?: string; error?: ExtError } }
export interface Warranty { on: boolean; start: string; days: number | null }
export type DocCheck = { v?: "have" | "none"; broken?: boolean; wrong?: boolean; note?: string };
export interface Appointment { kind: "at_med" | "onsite"; from: string; to: string; mechanicId: string; place: string; sentAt?: string; reply?: { ok: boolean; reason?: string; at: string } }
export interface LogRow { at: string; byId: string; detail: string; note?: string }
/** แจ้งเตือนตามเหตุการณ์ (แบบเดียวกับ Overhaul · UAT งานซ่อมยังไม่มี) */
export interface Notice {
  id: string; at: string; to: Role; text: string; tone: "success" | "warning" | "error" | "info" | "brand";
  /** ส่งตามบุคคลที่ถูกเลือก (OQ-N1: มีค่า = เฉพาะคนนั้น · ไม่มี = ตาม role) */ toPersonId?: string;
  /** ผลการส่ง (RS-15 · Wave 3) */ delivery?: NotifyDelivery; error?: ExtError;
}
/** บันทึกความคืบหน้าระหว่างซ่อม (ขั้น 4 · แบบ "ติดตามงานซ่อม" ของ Overhaul · To-Be ข้อ 5) */
export interface ProgressRow { at: string; detail: string; pct: number; note?: string; /** RS-08 (Wave 2) */ id?: string; editedAt?: string }

/** ส่งอนุมัติ 1 ครั้ง (RS-01 · EC-R24) — kind: request = ผู้แจ้งส่งให้หัวหน้าหน่วยงาน (RS-14) · accept = กบค. รับงานแล้วส่งหัวหน้า กบค. · close = ส่งอนุมัติปิดงาน
 *  แก้ไขผู้อนุมัติ = ใส่ cancelledAt ที่แถวเดิมแล้วเพิ่มแถวใหม่ (ไม่มีผู้อนุมัติแทนอัตโนมัติ · MTD-1085 22/12/2569) */
export interface ApprovalReq { kind: "accept" | "close" | "request"; approverId: string; approverPhone?: string; approverExt?: string; sentById: string; sentAt: string; noticeId: string; fromStatus?: StatusCode; cancelledAt?: string }
/** ลายเซ็นถูกปฏิเสธ (RS-07 · EC-R26) */
export interface SignReject { reason: string; byId: string; at: string }

export interface RepairJob {
  id: string;
  no: string;
  createdAt: string;
  updatedAt: string;
  status: StatusCode;
  plate: string;
  carUsable: boolean;
  /** รูปแบบการซ่อมที่ผู้แจ้งเลือก */
  requestMode: "self" | "med";
  repairParts: ("chassis" | "equipment")[];
  attachments: number;
  budget: { type: BudgetType; costCenter?: string; wbs?: string; network?: string; activity?: string; reason?: string };
  reporterId: string;
  receiverId: string;
  symptoms: string[];
  otherSymptom?: string;
  mileage?: number;
  hours?: number;
  photos: number;
  note?: string;
  requestedParts: PartLine[];
  /** ราคาประเมินค่าซ่อม (บาท) จากใบเสนอราคา/ใบประเมิน — กรณีซ่อมศูนย์บริการ/อู่ (JO1 7.2.3.1) */
  estimate?: string;
  /** ประเมินค่าซ่อมตอนอนุมัติ (บังคับก่อนรับงาน/อนุมัติ ทั้งซ่อมโดย กบค. และอู่ภายนอก) — ใช้เทียบเกณฑ์ 30% */
  estimateDetail?: { method: "med" | "garage" | "ecd"; parts: number; labor: string; other: string; total: number };
  /** ศูนย์บริการ/อู่ที่ผู้แจ้งค้นหาเองจาก master (JO1 7.2.2 · เจ้าของงาน 23 พ.ย. 2569 "ให้เค้ามาค้นหาเองในอู่") */
  requestGarageId?: string;
  /** วิธีซ่อมที่ผู้อนุมัติเลือก (เลือกวิธีซ่อม) */
  /** ecd = ซ่อมโดย กรย. (ซ่อมเอง) · med = ซ่อมโดย กบค. · garage = ศูนย์บริการ/อู่ภายนอก */
  method?: "med" | "garage" | "ecd";
  approverId?: string;
  returnReason?: string;
  parts?: { lines: PartLine[]; locked: boolean };
  appt?: Appointment;
  /** signReq = ส่งให้ผู้ส่งมอบรถ (หน่วยงานต้นทาง) เซ็นจากหน้า "ตอบรับนัดหมาย" ของตัวเอง (แบบ Overhaul) */
  intake?: { signReject?: SignReject; docs: Record<number, DocCheck>; battery?: { brand: string; qty: string }; delivererId?: string; receiverId?: string; signed: [boolean, boolean]; signReq?: boolean; check: Record<number, "ok" | "fix">; notes: Record<number, string>; confirmed?: boolean;
    /** รูปสภาพยานพาหนะก่อนซ่อม (JO1 7.2.4.1 ข้อ 4 "ข้อมูลภาพและเอกสาร") — ต้นแบบนับจำนวนไฟล์ */ photos?: number };
  work?: { extra?: boolean; extraText?: string; withdraw?: boolean; extraParts: PartLine[]; extraResult?: "approved" | "rejected"; extraReason?: string; done?: boolean };
  returnAppt?: Appointment;
  post?: { signReject?: SignReject; mileage: string; hours: string; check: Record<number, "ok" | "fix">; notes: Record<number, string>; delivererId?: string; receiverId?: string; signed: [boolean, boolean]; signReq?: boolean; score?: number; used: Record<string, number>; confirmed?: boolean;
    /** วันที่หน่วยงานเซ็นรับรถคืน = วันปิดงาน (JO1 7.2.4.2 ข้อ 5 · มติ 23 พ.ย. 2569) */ signedAt?: string;
    /** รูปสภาพยานพาหนะหลังซ่อม (ถ้ามี) */ photos?: number;
    /** การรับประกันงานซ่อม (JO1 7.2.4.2 ข้อ 4 "เช่น 180 วัน") */ warranty?: Warranty };
  /** costs = ค่าใช้จ่ายจริง (JO1 7.2.4.1 ข้อ 3 · To-Be: ค่าแรง/ที่พัก/เดินทาง/อะไหล่) — ค่าอะไหล่คิดจากจำนวนที่ใช้จริง */
  close?: { costs?: { labor: string; travel: string; lodging: string; other: string }; docs: Record<number, "have" | "none" | "na">; files: Record<number, string>; oldParts: Record<string, number>; partNotes: Record<string, string>; result?: "returned"; returnReason?: string };
  /** ซ่อมเอง / อู่ภายนอก (flow เพิ่ม) */
  /** garageId = master อู่/ศูนย์บริการ (ชุดเดียวกับ Overhaul) */
  /** ซ่อมศูนย์บริการ/อู่ (ต้นทางบันทึก) หรือซ่อมโดย กรย. — 3 ขั้น: 1 นำรถเข้าซ่อม · 2 ดำเนินการซ่อม · 3 รับรถคืนและปิดงาน */
  external?: {
    garageId?: string; garage: string; doneDate: string; cost: string; mileage: string; files: number; warranty?: Warranty;
    stage?: 1 | 2 | 3; inDate?: string; inMileage?: string; inPhotos?: number; quoteFiles?: number; quote?: string; outPhotos?: number;
    /** RS-05 (Wave 2 · รอยืนยัน OQ-F2): เปิดขั้นอู่เพิ่ม (ใบเสนอราคา · อนุมัติจ้าง · ตรวจรับงาน) — ปิดอยู่ = 3 ขั้นเดิม */
    extraSteps?: boolean; hireApproved?: { at: string; byId: string }; acceptance?: { result: "pass" | "fail"; reason?: string; at: string; byId: string };
  };
  closedEarly?: string;
  /** งานที่ค่าซ่อมเกิน 30% — เสนอเข้าแผน Overhaul หรือเสนอจำหน่าย (เจ้าของงาน 23 พ.ย. 2569 · ส่งต่อไปโมดูลนั้นรอยืนยัน) */
  proposal?: { kind: "overhaul" | "dispose"; at: string; byId: string; note?: string };
  progress?: ProgressRow[];
  notices?: Notice[];
  history: LogRow[];
  /* ---- เพิ่ม 25 ธ.ค. 2569 (Wave 1 ฐาน · repair-review §5 · ทุก field ไม่บังคับ — ใบเก่าไม่ต้อง migrate) ---- */
  /** RS-01: ประวัติการส่งอนุมัติ (approverId ด้านบน = ผู้อนุมัติปัจจุบันที่ inbox กรองตาม) */ approvals?: ApprovalReq[];
  /** RS-03: ประวัติส่งกลับแก้ไข (ทุกรอบ) — fromStatus = ขั้นที่ส่งกลับ ใช้ตอนส่งใหม่ */ returns?: { reason: string; byId: string; at: string; fromStatus: StatusCode }[];
  /** RS-06 (Wave 2): ยกเลิกใบแจ้งซ่อมพร้อมเหตุผล */ cancel?: { reason: string; byId: string; at: string; fromStatus: StatusCode; returnedSpare?: number };
  /** RS-14: ผู้ดูแลยานพาหนะเห็นชอบก่อนส่ง */ caretaker?: { id?: string; acked: boolean; at?: string };
  /** RS-13 (Wave 3) */ location?: { text: string; lat?: number; lng?: number };
  vehicleKind?: "owned" | "rented";
  /** RS-05 (Wave 2): ซ่อมเองโดย กรย./กบค./ต้นทาง บันทึกผลแล้วปิดงาน */ selfResult?: { byRole: "ecd" | "med" | "origin"; result: string; labor: string; noParts?: boolean };
  /** RS-20 (Wave 3) */ assetValueSource?: { source: "mock" | "sap"; state: "ok" | "retry" | "reject" | "slow" | "unknown"; at?: string };
}

/** ขั้นตอนกระบวนการซ่อม (UAT) */
export const PROCESS_STEPS = ["เบิกอะไหล่", "นัดหมายวันซ่อม", "ตรวจสภาพก่อนซ่อม", "ดำเนินการซ่อม", "นัดหมายวันคืนรถ", "ตรวจสภาพหลังซ่อม", "รายงานปิดงาน"] as const;

/** สถานะที่อยู่ในกระบวนการซ่อมของ กบค. → ขั้นปัจจุบัน (8 = ครบทุกขั้น) */
export function processStep(j: RepairJob): number | null {
  switch (j.status) {
    case "preparing_spare_parts": return j.parts?.locked ? 2 : 1;
    case "waiting_origin_confirm_appointment": return 2;
    case "ready_to_proceed": return 3;
    case "repair_in_progress":
    case "found_additional_symptoms": return 4;
    case "repair_finished":
    case "waiting_origin_confirm_pickup":
    case "waiting_med_reschedule_return": return 5;
    case "waiting_med_post_repair_inspection": return 6;
    case "waiting_med_closing_report":
    case "waiting_closing_approval": return 7;
    case "job_closed": return j.method === "med" && j.intake ? 8 : null;
    default: return null;
  }
}

/** ใครทำงานต่อในสถานะนี้ (ใช้กับตัวเลือก role ของต้นแบบ — admin ทำได้ทุกอย่างเหมือน UAT) */
export const ACTOR: Partial<Record<StatusCode, Role[]>> = {
  waiting_unit_head_approval: ["unitHead"],
  returned_for_edit: ["origin"],
  waiting_med_head_approval: ["medHead"],
  waiting_ecd_review: ["ecd"],
  ecd_approved_self_repair: ["origin"],
  returned_for_self_repair: ["origin"],
  self_repair_in_progress: ["origin"],
  waiting_ecd_action: ["ecd"],
  waiting_med_receive: ["med"],
  waiting_med_review: ["med"],
  preparing_spare_parts: ["med"],
  waiting_origin_confirm_appointment: ["origin", "med"],
  ready_to_proceed: ["med"],
  repair_in_progress: ["med"],
  found_additional_symptoms: ["medHead"],
  repair_finished: ["med"],
  waiting_origin_confirm_pickup: ["origin", "med"],
  waiting_med_reschedule_return: ["med"],
  waiting_med_post_repair_inspection: ["med"],
  waiting_med_closing_report: ["med"],
  waiting_closing_approval: ["medHead"],
};
/** role ที่ login ในต้นแบบ → persona (ใช้กรองรายการ/แจ้งเตือนของผู้อนุมัติที่ถูกเลือก) */
export const ROLE_PERSON: Record<Role, string> = { admin: "p1", origin: "p6", unitHead: "p3", ecd: "p8", med: "p4", medHead: "p7" };
export const roleOfPerson = (id?: string): Role | undefined => (id ? (Object.keys(ROLE_PERSON) as Role[]).find((r) => r !== "admin" && ROLE_PERSON[r] === id) : undefined);

/** สถานะที่ผู้ส่งเลือกผู้อนุมัติเอง (RS-01 · G7 · OQ-A1): รับงาน→หัวหน้า กบค. · ปิดงาน */
export const APPROVAL_STATUS = { accept: "waiting_med_head_approval", close: "waiting_closing_approval" } as const satisfies Record<"accept" | "close", StatusCode>;
export const isApprovalWait = (s: StatusCode) => s === APPROVAL_STATUS.accept || s === APPROVAL_STATUS.close;
export const approvalKindOf = (s: StatusCode): "accept" | "close" | undefined => (s === APPROVAL_STATUS.accept ? "accept" : s === APPROVAL_STATUS.close ? "close" : undefined);

/** ทำงานต่อได้ไหม — admin ทำได้ทุกอย่าง · สถานะรออนุมัติ (รับงาน/ปิดงาน) ที่ผู้ส่งเลือกผู้อนุมัติแล้ว = เฉพาะคนที่ถูกเลือก (คนอื่นไม่เห็นงานใน inbox · RS-01)
 *  target เป็นสถานะ = ตาม role อย่างเดียว (ที่เรียกเดิม) · เป็นใบงาน = ดู approverId ด้วย */
export function canAct(role: Role, target: StatusCode | Pick<RepairJob, "status" | "approverId">, personId: string = ROLE_PERSON[role]): boolean {
  if (role === "admin") return true;
  const s = typeof target === "string" ? target : target.status;
  if (typeof target !== "string" && isApprovalWait(s) && target.approverId) return personId === target.approverId;
  return !!ACTOR[s]?.includes(role);
}

export function todayBE(d = new Date()) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear() + 543}`;
}
export function nowBE(d = new Date()) {
  return `${todayBE(d)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
export const num = (n?: number | string) => (n === undefined || n === "" ? "-" : Number(n).toLocaleString("en-US"));

/** เตือนค่าซ่อมเกิน 30% ของมูลค่าสินทรัพย์ (JO1 7.2.3.1 "เพื่อพิจารณาจำหน่ายทรัพย์สิน เนื่องจากไม่คุ้มค่ากับการซ่อมแซม")
 *  ค่าซ่อมที่ใช้คิด: ซ่อมโดย กบค. = ค่าอะไหล่ที่เบิก (+ เบิกเพิ่ม) · ซ่อมศูนย์บริการ/อู่ = ราคาประเมินจากใบเสนอราคา · ปิดงานอู่แล้ว = ค่าใช้จ่ายจริง
 *  มติ 23 พ.ย. 2569: เทียบกับราคาที่ได้มา · แค่เตือน ไม่บล็อก · เตือนในหน้ารายการด้วย
 *  ⚠ pending: ใช้ค่าซ่อมครั้งนี้อย่างเดียว หรือรวมค่าซ่อมสะสม */
export const COST_LIMIT_PCT = 30;
export function costRatio(cost: number, assetValue: number) {
  const pct = assetValue > 0 ? (cost / assetValue) * 100 : 0;
  return { cost, assetValue, pct, over: assetValue > 0 && pct > COST_LIMIT_PCT };
}

/* ---------------- RS-01 ส่งอนุมัติ / แก้ไขผู้อนุมัติ (EC-R24) ---------------- */
/** การส่งที่ยังไม่ถูกยกเลิก ของสถานะรออนุมัติปัจจุบัน */
export function activeApproval(j: Pick<RepairJob, "status" | "approvals">): ApprovalReq | undefined {
  const k = approvalKindOf(j.status);
  return k ? [...(j.approvals ?? [])].reverse().find((a) => a.kind === k && !a.cancelledAt) : undefined;
}
export interface ApproverPick { id: string; phone?: string }

/** ส่งอนุมัติครั้งแรก — approverId = ผู้ที่ inbox กรองตาม (G7) */
export function sendApprovalPatch(j: Pick<RepairJob, "status" | "approvals">, kind: ApprovalReq["kind"], to: ApproverPick, byId: string, at: string, noticeId: string): Partial<RepairJob> {
  const req: ApprovalReq = { kind, approverId: to.id, approverPhone: to.phone?.trim() || undefined, sentById: byId, sentAt: at, noticeId, fromStatus: j.status };
  return { ...(kind === "request" ? {} : { approverId: to.id }), approvals: [...(j.approvals ?? []), req] };
}

/** แก้ไขผู้อนุมัติ = ยกเลิกการส่งเดิมแล้วเลือกใหม่ (MTD-1085 22/12/2569) · ทำได้เฉพาะสถานะยังรออนุมัติ · ไม่มีผู้อนุมัติแทนอัตโนมัติ · แจ้งเตือนเดิมถูกถอน แจ้งเตือนใหม่ใช้ id ใหม่ (แบบ Overhaul EC-107)
 *  error: acted = ผู้อนุมัติดำเนินการไปแล้ว (สถานะไม่ใช่รออนุมัติ) · same = เลือกคนเดิม · none = ไม่มีการส่งที่ยังค้าง */
export function changeApproverPatch(j: Pick<RepairJob, "status" | "approvals" | "notices">, to: ApproverPick, byId: string, at: string, noticeId: string): { patch: Partial<RepairJob>; from: ApprovalReq } | { error: "acted" | "same" | "none" } {
  if (!isApprovalWait(j.status)) return { error: "acted" };
  const cur = activeApproval(j);
  if (!cur) return { error: "none" };
  if (cur.approverId === to.id) return { error: "same" };
  const next: ApprovalReq = { kind: cur.kind, approverId: to.id, approverPhone: to.phone?.trim() || undefined, sentById: byId, sentAt: at, noticeId, fromStatus: cur.fromStatus };
  return {
    from: cur,
    patch: {
      approverId: to.id,
      approvals: [...(j.approvals ?? []).map((a) => (a === cur ? { ...a, cancelledAt: at } : a)), next],
      notices: (j.notices ?? []).filter((n) => n.id !== cur.noticeId),
    },
  };
}

/* ---------------- RS-03 ส่งกลับแก้ไข (EC-R25 · C1/OQ-F1) ---------------- */
/** ขั้นที่ส่งกลับ → role ที่ต้องรับใบกลับไปดำเนินการต่อ (ใช้แจ้งเตือนตอนผู้แจ้งส่งใหม่) */
export const RETURN_TARGET_ROLE: Partial<Record<StatusCode, Role>> = {
  waiting_unit_head_approval: "unitHead", waiting_ecd_review: "ecd", waiting_med_receive: "med", waiting_med_review: "med", waiting_med_head_approval: "medHead",
};
export function returnForEditPatch(j: Pick<RepairJob, "status" | "returns">, reason: string, byId: string, at: string): { status: StatusCode; patch: Partial<RepairJob> } | { error: "reason" } {
  if (!reason.trim()) return { error: "reason" };
  return { status: "returned_for_edit", patch: { returns: [...(j.returns ?? []), { reason: reason.trim(), byId, at, fromStatus: j.status }] } };
}
/** ส่งใหม่กลับขั้นที่ตีกลับ (ไม่มีประวัติ = กลับขั้นแรก) */
export const resubmitStatus = (j: Pick<RepairJob, "returns">): StatusCode => j.returns?.[j.returns.length - 1]?.fromStatus ?? "waiting_unit_head_approval";
export const lastReturn = (j: Pick<RepairJob, "status" | "returns">) => (j.status === "returned_for_edit" ? j.returns?.[j.returns.length - 1] : undefined);

/* ---------------- RS-07 ผู้ลงนามปฏิเสธ (EC-R26 · แบบ A ของ MTD-1240 สมมติ · OQ-F5) ---------------- */
/** ล้างคำขอ + ลายเซ็นทั้งสองฝั่ง + ปลดล็อกให้ กบค. แก้ข้อมูลแล้วส่งคำขอใหม่ · สถานะใบงานคงเดิม */
export function signRejectPatch(j: Pick<RepairJob, "intake" | "post">, which: "intake" | "post", reason: string, byId: string, at: string): Partial<RepairJob> | { error: "reason" | "none" } {
  if (!reason.trim()) return { error: "reason" };
  const reject: SignReject = { reason: reason.trim(), byId, at };
  if (which === "intake") return j.intake ? { intake: { ...j.intake, signReq: false, signed: [false, false], signReject: reject } } : { error: "none" };
  return j.post ? { post: { ...j.post, signReq: false, signed: [false, false], signedAt: undefined, signReject: reject } } : { error: "none" };
}

/* ---------------- RS-10 คืนอะไหล่ตอนปิดงาน (EC-R31 · OQ-P3) ---------------- */
export const SOURCE_LABEL: Record<"smart" | "spare" | "self" | "none", string> = { smart: "Smart Inventory", spare: "คลังสำรอง", self: "จัดหาเอง", none: "ไม่ระบุแหล่ง" };
const usedQty = (j: Pick<RepairJob, "post">, l: PartLine) => j.post?.used?.[l.partId] ?? l.qty;
/** แถวคลังสำรองที่เหลือจากใช้จริง (เบิก − ใช้) → คืนเข้าคลังสำรองอัตโนมัติ · แถว Smart Inventory / จัดหาเอง / ไม่ระบุแหล่ง ไม่คืน */
export function spareReturns(j: Pick<RepairJob, "parts" | "post">): { partId: string; qty: number }[] {
  return (j.parts?.lines ?? []).filter((l) => l.source === "spare").map((l) => ({ partId: l.partId, qty: l.qty - usedQty(j, l) })).filter((r) => r.qty > 0);
}
export const spareReturnCount = (j: Pick<RepairJob, "parts" | "post">) => spareReturns(j).length;
/** ของเหลือจาก Smart Inventory — ไม่คืนอัตโนมัติ ผู้ใช้เพิ่มเข้าคลังสำรองเอง */
export function smartLeftovers(j: Pick<RepairJob, "parts" | "post">): { partId: string; qty: number }[] {
  return (j.parts?.lines ?? []).filter((l) => l.source === "smart").map((l) => ({ partId: l.partId, qty: l.qty - usedQty(j, l) })).filter((r) => r.qty > 0);
}
export interface SpareLedgerEntry { id: string; at: string; partId: string; qty: number; jobNo: string; note: string }
/** รายการเข้าบัญชีคลังสำรอง · id คงที่ต่อใบ+อะไหล่+เหตุ (ปิดซ้ำไม่เพิ่มซ้ำ) · cancel = คืนทั้งที่เบิกไว้ */
export function spareLedgerEntries(j: Pick<RepairJob, "id" | "no" | "parts" | "post">, why: "close" | "cancel", at: string): SpareLedgerEntry[] {
  const rows = why === "close" ? spareReturns(j) : (j.parts?.lines ?? []).filter((l) => l.source === "spare" && l.qty > 0).map((l) => ({ partId: l.partId, qty: l.qty }));
  return rows.map((r) => ({ id: `${j.id}:${r.partId}:${why}`, at, partId: r.partId, qty: r.qty, jobNo: j.no, note: `คืนจากใบแจ้งซ่อม ${j.no}` }));
}

/* ---------------- RS-08 แก้/ลบบันทึกความคืบหน้า (EC-R12 · แบบ Overhaul StepProgress) ---------------- */
export const progressId = (r: ProgressRow, i: number) => r.id ?? `p${i}`;
export interface ProgressInput { detail: string; pct: number; note: string }
export function addProgress(rows: ProgressRow[], v: ProgressInput, at: string, seed: string): ProgressRow[] {
  return [...rows, { at, detail: v.detail.trim(), pct: v.pct, note: v.note.trim(), id: `${seed}-${rows.length}-${at}` }];
}
/** แก้ไม่เปลี่ยนเวลาเดิม · เก็บ editedAt · ไม่พบ = null */
export function editProgress(rows: ProgressRow[], id: string, v: ProgressInput, editedAt: string): ProgressRow[] | null {
  if (!rows.some((r, i) => progressId(r, i) === id)) return null;
  return rows.map((r, i) => (progressId(r, i) === id ? { ...r, id, detail: v.detail.trim(), pct: v.pct, note: v.note.trim(), editedAt } : r));
}
/** ลบได้เมื่อมี ≥2 แถว (ต้องเหลืออย่างน้อย 1) */
export const canDeleteProgress = (rows: ProgressRow[]) => rows.length >= 2;
export function deleteProgress(rows: ProgressRow[], id: string): ProgressRow[] | null {
  if (!canDeleteProgress(rows) || !rows.some((r, i) => progressId(r, i) === id)) return null;
  return rows.filter((r, i) => progressId(r, i) !== id);
}

/* ---------------- RS-06 ยกเลิกใบแจ้งซ่อมพร้อมเหตุผล (EC-R29 · R30 · OQ-F3/F4) ---------------- */
/** ผู้แจ้ง · ผู้อนุมัติขั้นปัจจุบัน · กบค. · admin — ก่อนปิดงาน (สถานะจบแล้วยกเลิกไม่ได้) · "ปิดงานทันที" (F10) ยังปิดไว้ */
export function canCancel(role: Role, target: Pick<RepairJob, "status" | "approverId">): boolean {
  if (target.status === "job_closed" || target.status === "cancelled" || target.status === "not_approved") return false;
  return role === "admin" || role === "origin" || role === "med" || canAct(role, target);
}
export function cancelImpact(j: Pick<RepairJob, "parts">): { spareCount: number; siDocs: string[] } {
  const lines = j.parts?.lines ?? [];
  const docs = [...new Set(lines.filter((l) => l.si?.docNo && l.si.status !== "CANCELLED").map((l) => l.si!.docNo!))];
  return { spareCount: lines.filter((l) => l.source === "spare").length, siDocs: docs };
}
export function cancelPatch(j: Pick<RepairJob, "status" | "parts">, reason: string, byId: string, at: string): { status: StatusCode; patch: Partial<RepairJob> } | { error: "reason" } {
  const r = reason.trim();
  if (!r) return { error: "reason" };
  return { status: "cancelled", patch: { cancel: { reason: r, byId, at, fromStatus: j.status, returnedSpare: cancelImpact(j).spareCount }, closedEarly: r } };
}
/** ลำดับยกเลิกใบเบิก SI ทีละใบ → ขั้นต่อไป: ทุกใบสำเร็จ = ยกเลิกใบงาน · อื่น ๆ = หยุด ใบงานยังไม่ถูกยกเลิก */
export type CancelNext = "cancel-job" | "stop-retry" | "stop-issued" | "stop-unknown" | "stop-slow";
export function cancelFlowNext(results: { outcome: "ok" | "retry" | "reject" | "slow" | "unknown" }[]): CancelNext {
  const bad = results.find((r) => r.outcome !== "ok");
  if (!bad) return "cancel-job";
  return ({ retry: "stop-retry", reject: "stop-issued", unknown: "stop-unknown", slow: "stop-slow", ok: "cancel-job" } as const)[bad.outcome];
}

/* ---------------- RS-05 ซ่อมเอง 3 ฝ่าย + ขั้นอู่เพิ่ม (G5 · EC-R38 · OQ-F2) ---------------- */
/** ซ่อมเองโดยใคร (กรย. · ต้นทาง · กบค.) — อู่ภายนอก = null */
export function selfRepairBy(j: Pick<RepairJob, "status" | "method" | "external">): "ecd" | "med" | "origin" | null {
  if (j.status === "waiting_ecd_action" || (j.method === "ecd" && j.status !== "job_closed")) return "ecd";
  if (j.status === "returned_for_self_repair") return "origin";
  if (j.method === "med" && j.status === "repair_in_progress") return "med";
  return null;
}
export const SELF_ERRORS = { result: "กรุณาระบุผลการซ่อม", labor: "กรุณาระบุค่าแรงตั้งแต่ 0.00 ขึ้นไป", parts: "กรุณาเลือกอะไหล่ที่ใช้ หรือติ๊กไม่ใช้อะไหล่" } as const;
export function selfResultErrors(v: { result: string; labor: string; parts: PartLine[]; noParts: boolean }): ("result" | "labor" | "parts")[] {
  const out: ("result" | "labor" | "parts")[] = [];
  if (!v.result.trim()) out.push("result");
  const n = Number(v.labor.replace(/,/g, ""));
  if (!v.labor.trim() || !Number.isFinite(n) || n < 0) out.push("labor");
  if (!v.noParts && v.parts.length === 0) out.push("parts");
  return out;
}
export const ACCEPT_REASON_ERROR = "กรุณาระบุเหตุผลที่ตรวจรับไม่ผ่าน";
type Ext = NonNullable<RepairJob["external"]>;
/** ตรวจรับงาน (ขั้นอู่เพิ่ม): ผ่าน = ไปปิดงานได้ · ไม่ผ่านต้องมีเหตุผล กลับขั้นดำเนินการซ่อม */
export function acceptancePatch(e: Pick<Ext, "extraSteps"> & Partial<Ext>, result: "pass" | "fail", reason: string, byId: string, at: string): { external: Partial<Ext> } | { error: "reason" } {
  if (result === "fail" && !reason.trim()) return { error: "reason" };
  const acceptance = { result, ...(result === "fail" ? { reason: reason.trim() } : {}), byId, at } as NonNullable<Ext["acceptance"]>;
  return { external: { ...e, acceptance, ...(result === "fail" ? { stage: 2 as const } : {}) } };
}
/** ปิดงานอู่ได้เมื่อ: ปิดขั้นเพิ่มอยู่ (ทางเดิม) หรือ อนุมัติจ้าง + ตรวจรับผ่านแล้ว */
export const garageCloseReady = (e: Pick<Ext, "extraSteps"> & Partial<Ext>) => !e.extraSteps || (!!e.hireApproved && e.acceptance?.result === "pass");

/* ================= Wave 3 (25 ธ.ค. 2569) · ทุกข้อ pending รอยืนยัน ================= */
/* ---------------- RS-09 ประกัน (OQ-C1 · EC-R34) ---------------- */
export const WARRANTY_DEFAULT_DAYS = 180;
/** เปิดสวิตช์ประกัน: ค่าเริ่ม 180 วัน · วันเริ่มเติมจากวันต้นทางยืนยันรับคืน (ไม่มี = วันนี้) · ไม่ทับค่าที่กรอกแล้ว */
export function warrantyOnDefaults(w: Warranty, originConfirmDate: string | undefined, today: string): Warranty {
  return { ...w, start: w.start || originConfirmDate || today, days: w.days ?? WARRANTY_DEFAULT_DAYS };
}
const beParts = (d: string) => { const [dd, mm, yy] = d.split("/").map(Number); return Number.isFinite(dd + mm + yy) ? Date.UTC(yy - 543, mm - 1, dd) : NaN; };
const beFmt = (t: number) => { const d = new Date(t); return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear() + 543}`; };
/** ใบปิดงานของยานพาหนะคันนี้ที่ยังอยู่ในระยะรับประกัน (วันหมด = เริ่ม + จำนวนวัน แบบ Overhaul) — แจ้งซ่อมซ้ำเตือนไม่บล็อก */
export function activeWarrantyJob(jobs: Pick<RepairJob, "id" | "no" | "plate" | "status" | "post" | "external">[], plate: string, today: string, exceptId?: string): { no: string; until: string } | undefined {
  const t = beParts(today);
  for (const j of jobs) {
    if (j.plate !== plate || j.id === exceptId || j.status !== "job_closed") continue;
    const w = j.post?.warranty ?? j.external?.warranty;
    if (!w?.on || !w.days || !w.start) continue;
    const end = beParts(w.start) + w.days * 86_400_000;
    if (Number.isFinite(end) && end >= t) return { no: j.no, until: beFmt(end) };
  }
  return undefined;
}

/* ---------------- RS-12 เตือนงานค้างของยานพาหนะ (EC-R33 · OQ-R2) ---------------- */
export const DUP_BADGES = { repair: "มีใบแจ้งซ่อมค้าง", overhaul: "อยู่ในแผน Overhaul" } as const;
const CLOSED_STATUS = new Set<StatusCode>(["job_closed", "cancelled", "not_approved"]);
export const openJobsOf = <J extends Pick<RepairJob, "id" | "plate" | "status">>(jobs: J[], plate: string, exceptId?: string): J[] => jobs.filter((j) => j.plate === plate && j.id !== exceptId && !CLOSED_STATUS.has(j.status));
export interface DupItem { label: string; jobId?: string; no?: string }
/** รวมงานค้างในโมดูลงานซ่อมกับงานข้ามโมดูล (ข้อมูลข้ามโมดูลในต้นแบบเป็นค่าคงที่) — ไม่มี = null */
export function dupWarning(jobs: Pick<RepairJob, "id" | "no" | "plate" | "status">[], cross: Record<string, { label: string }[]>, plate: string, exceptId?: string): { count: number; items: DupItem[] } | null {
  const items: DupItem[] = [...openJobsOf(jobs, plate, exceptId).map((j) => ({ label: DUP_BADGES.repair, jobId: j.id, no: j.no })), ...(cross[plate] ?? [])];
  return items.length ? { count: items.length, items } : null;
}

/* ---------------- RS-13 พิกัดที่ยานพาหนะเสีย + เส้นรถเช่า (EC-R36 · OQ-R3/R4) ---------------- */
export const GEO_DENIED = "ไม่ได้รับสิทธิ์ตำแหน่ง กรุณาระบุเอง";
export const RENTED_ALERT = "ยานพาหนะเช่า: เส้นทางซ่อมรอยืนยันกับ กฟภ.";
export const geoText = (lat: number, lng: number) => `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
export function locationOf(v: { text: string; lat?: number; lng?: number }): RepairJob["location"] | undefined {
  const text = v.text.trim();
  return text ? { text, ...(v.lat !== undefined && v.lng !== undefined ? { lat: v.lat, lng: v.lng } : {}) } : undefined;
}

/* ---------------- RS-16 ยานพาหนะที่ถูกเสนอ (EC-R13 · OQ-C3) ---------------- */
export const PROPOSAL_BADGE = { overhaul: "เสนอเข้าแผน Overhaul", dispose: "เสนอจำหน่าย" } as const;
export function proposedVehicles(jobs: Pick<RepairJob, "id" | "no" | "plate" | "proposal">[], pctOf: (j: Pick<RepairJob, "id" | "no" | "plate">) => number) {
  const seen = new Set<string>();
  const out: { plate: string; kind: "overhaul" | "dispose"; jobId: string; jobNo: string; at: string; text: string }[] = [];
  for (const j of jobs) {
    if (!j.proposal || seen.has(j.plate)) continue;
    seen.add(j.plate);
    out.push({ plate: j.plate, kind: j.proposal.kind, jobId: j.id, jobNo: j.no, at: j.proposal.at, text: `เสนอจากใบแจ้งซ่อม ${j.no} · ${pctOf(j).toFixed(1)}%` });
  }
  return out;
}

/* ---------------- RS-18 สองคนกดขั้นเดียวกัน (EC-R05) — เวอร์ชัน = จำนวนแถวประวัติ ---------------- */
export const CONFLICT_TITLE = "ข้อมูลถูกแก้ไขแล้ว";
export const jobVersion = (j: Pick<RepairJob, "history">) => j.history.length;
export const isStale = (expected: number, current: number) => expected !== current;
