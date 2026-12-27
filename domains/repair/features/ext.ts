/** ชนิดข้อมูลการเรียกระบบภายนอกของงานซ่อม (HR/UserHub · Smart Inventory · แจ้งเตือน VMS · มูลค่าสินทรัพย์)
 *  กติกา K6/K8 (docs/e2e-gap/repair-review-2026-12-25.md): ทุกการเรียกมี 5 ผล · features ไม่มี mock ในตัว — รับ `ExtCalls` ผ่าน context
 *  ตัวจำลองอยู่ที่ domains/repair/prototype/ (extMode.ts · extCalls.ts) · ห้ามตกไปใช้ข้อมูล mock เงียบ ๆ เมื่อโหมดไม่ใช่ "ปกติ"
 *  ไฟล์นี้ pure (ไม่ import ค่า) เพื่อให้ node test อ่านได้ · Wave 1 ใช้เฉพาะ approvers() — ที่เหลือประกาศไว้ให้ Wave 2–3 ไม่ต้องแก้ชนิด */
import { createContext, useContext } from "react";
import type { Person } from "../mock/data";

export type ExtOutcome = "ok" | "retry" | "reject" | "slow" | "unknown";
export interface ExtError { code: string; text: string; retryable: boolean }

/* ---------------- HR/UserHub · รายชื่อผู้อนุมัติ (RS-02 · EC-R23) ---------------- */
export type ApproversResult =
  | { outcome: "ok"; people: Person[]; at?: string }
  | { outcome: "retry" | "reject" | "unknown"; error: ExtError };

/** ข้อความที่แสดงในช่องผู้อนุมัติ (ข้อความ §2 RS-02) */
export const HR_ERRORS: Record<"retry" | "reject" | "unknown", ExtError> = {
  retry: { code: "HR_TIMEOUT", text: "ระบบ HR ไม่ตอบ ข้อมูลที่กรอกไว้ยังอยู่", retryable: true },
  reject: { code: "HR_NO_APPROVER", text: "กรุณาติดต่อผู้ดูแลระบบ", retryable: false },
  unknown: { code: "HR_PARTIAL", text: "ข้อมูลที่ได้ไม่ครบ กรุณาดึงรายชื่อผู้อนุมัติอีกครั้ง", retryable: true },
};

/** เฟสของช่องผู้อนุมัติ: loading → (10 วินาที) slow · ผลจริง ok/retry/reject/unknown */
export type ApproversPhase = "loading" | "slow" | "ok" | "retry" | "reject" | "unknown";
export const SLOW_AFTER_MS = 10_000;
export const approversPhase = (r: ApproversResult | undefined, slow: boolean): ApproversPhase => (!r ? (slow ? "slow" : "loading") : r.outcome);

/** ผลดึงรายชื่อตามโหมดที่จำลอง · null = ยังไม่ตอบ (ช้า — ปุ่ม "ดึงรายชื่ออีกครั้ง" เรียกใหม่ตามโหมดตอนนั้น) · ไม่คืนรายชื่อบางส่วนเมื่อไม่ใช่ ok (ไม่ตกไปใช้ mock เงียบ ๆ) */
export function approversFor(mode: ExtOutcome, all: Person[]): ApproversResult | null {
  switch (mode) {
    case "ok": return { outcome: "ok", people: all };
    case "retry": case "reject": case "unknown": return { outcome: mode, error: HR_ERRORS[mode] };
    case "slow": return null;
  }
}

/** ตัดผู้ส่งออกจากรายชื่อ (EC-R37) — ผู้ส่งอนุมัติให้ตัวเองไม่ได้ */
export const withoutSender = (people: Person[], senderId?: string) => people.filter((p) => p.id !== senderId);

/** เบอร์โทรผู้อนุมัติที่แก้ในใบงานนี้ (RS-14 · OQ-A5: ไม่เขียนกลับ HR) — ว่าง = ผ่าน (แสดง "-") · กรอกแล้วต้อง 9–10 หลัก */
export const PHONE_9_10_ERROR = "กรุณากรอกเบอร์โทร 9–10 หลัก";
export function checkApproverPhone(v: string | undefined): string {
  const t = v?.trim() ?? "";
  if (!t) return "";
  if (!/^[0-9\- ]+$/.test(t)) return PHONE_9_10_ERROR;
  return /^0\d{8,9}$/.test(t.replace(/[- ]/g, "")) ? "" : PHONE_9_10_ERROR;
}
/** เบอร์ภายใน (JO1 7.2.3.1) — ตัวเลข 3–6 หลัก · เว้นว่างได้ */
export const EXT_ERROR = "กรุณากรอกเบอร์ภายใน 3–6 หลัก";
export function checkApproverExt(v: string | undefined): string {
  const t = v?.trim() ?? "";
  return !t || /^\d{3,6}$/.test(t) ? "" : EXT_ERROR;
}
export const phoneText = (v: string | undefined) => (v?.trim() ? v.trim() : "-");

/** ปุ่ม "ส่งอนุมัติ" กดได้เมื่อ: รายชื่อดึงสำเร็จ + เลือกผู้อนุมัติ (ที่ยังอยู่ในรายชื่อ) + เบอร์ที่แก้ถูกรูปแบบ (K5 · EC-R23) */
export function canSendApproval(phase: ApproversPhase, approverId: string, people: Person[], phone?: string): boolean {
  return phase === "ok" && !!approverId && people.some((p) => p.id === approverId) && checkApproverPhone(phone) === "";
}

/* ---------------- Smart Inventory (RS-04 · EC-R20 · R27 · R28 · R29) ---------------- */
export type SiDocStatus = "SENDING" | "PENDING_ORDER" | "COMPLETED" | "UNKNOWN" | "CANCELLED";
export type NotifyDelivery = "sent" | "failed" | "sending" | "unknown";
export interface SiLine { partId: string; qty: number }
export type ExtResult<T> = ({ outcome: "ok" } & T) | { outcome: Exclude<ExtOutcome, "ok">; error?: ExtError };

/** 13 โหมดจำลองของ Smart Inventory (§3.2) — ป้ายชื่อโหมดอยู่ที่ prototype/extMode.ts */
export type SiMode = "ok" | "stock-retry" | "stock-reject" | "stock-slow" | "stock-unknown" | "send-timeout" | "send-rejected" | "sending" | "unknown" | "status-retry" | "cancel-retry" | "cancel-rejected" | "cancel-unknown";

export const SI_ERRORS = {
  timeout: { code: "TIMEOUT", text: "ระบบ Smart Inventory ไม่ตอบ", retryable: true },
  employee: { code: "EMPLOYEE_NOT_FOUND", text: "ไม่พบรหัสพนักงานของผู้อนุมัติ", retryable: false },
  stockDown: { code: "STOCK_TIMEOUT", text: "ระบบ Smart Inventory ไม่ตอบ", retryable: true },
  noPart: { code: "PART_NOT_FOUND", text: "ไม่พบรหัสอะไหล่ใน Smart Inventory", retryable: false },
  stockPartial: { code: "STOCK_PARTIAL", text: "ข้อมูลยอดคงคลังไม่ครบ", retryable: true },
  statusDown: { code: "STATUS_TIMEOUT", text: "ระบบ Smart Inventory ไม่ตอบ", retryable: true },
  noDoc: { code: "DOC_NOT_FOUND", text: "ไม่พบใบเบิกใน Smart Inventory", retryable: false },
  cancelDown: { code: "CANCEL_TIMEOUT", text: "ระบบ Smart Inventory ไม่ตอบ", retryable: true },
  issued: { code: "ALREADY_ISSUED", text: "อะไหล่ถูกเบิกจ่ายแล้ว", retryable: false },
} satisfies Record<string, ExtError>;

/* ดึงยอดคงคลัง: ok · ล้มลองใหม่ได้ · 4xx · ช้า (null) · ไม่ทราบผล (ยอดล่าสุด+เวลาเดิม) */
export type SiStockResult =
  | { outcome: "ok"; stock: Record<string, number>; at: string }
  | { outcome: "unknown"; stock: Record<string, number>; at: string; error: ExtError }
  | { outcome: "retry" | "reject"; error: ExtError };
export type SiStockPhase = "loading" | "ok" | "retry" | "reject" | "slow" | "unknown";
export const siStockPhase = (r: SiStockResult | undefined, slow: boolean): SiStockPhase => (!r ? (slow ? "slow" : "loading") : r.outcome);
export function siStockFor(mode: SiMode, main: Record<string, number>, at: string, last?: { stock: Record<string, number>; at: string }): SiStockResult | null {
  switch (mode) {
    case "stock-retry": return { outcome: "retry", error: SI_ERRORS.stockDown };
    case "stock-reject": return { outcome: "reject", error: SI_ERRORS.noPart };
    case "stock-slow": return null;
    case "stock-unknown": return { outcome: "unknown", stock: last?.stock ?? main, at: last?.at ?? at, error: SI_ERRORS.stockPartial };
    default: return { outcome: "ok", stock: main, at };
  }
}

/** แหล่งของอะไหล่แถวหนึ่ง: ยอด SI พอ = smart · ไม่พอ/ดึงยอด SI ไม่ได้ = คลังสำรองถ้าพอ · ไม่พอทั้งคู่ = จัดหาเอง (รายการจัดซื้อ · EC-R03) */
export function pickSource(stock: { main: number; spare: number }, qty: number, siQty: number | undefined): "smart" | "spare" | "self" {
  if (siQty !== undefined && siQty >= qty) return "smart";
  return stock.spare >= qty ? "spare" : "self";
}
export function withSources<L extends { partId: string; qty: number }>(lines: L[], stockOf: (partId: string) => { main: number; spare: number }, si: Record<string, number> | undefined): (L & { source: "smart" | "spare" | "self" })[] {
  return lines.map((l) => ({ ...l, source: pickSource(stockOf(l.partId), l.qty, si ? si[l.partId] : undefined) }));
}

/* ส่งใบเบิก: key ใหม่ทุกครั้ง (EC-115 · OQ-P2) */
export type SiSendResult = { outcome: "ok"; docNo: string } | { outcome: "retry" | "reject"; error: ExtError } | { outcome: "slow" } | { outcome: "unknown"; key: string };
export function siSendFor(mode: SiMode, docNo: string): SiSendResult {
  switch (mode) {
    case "send-timeout": return { outcome: "retry", error: SI_ERRORS.timeout };
    case "send-rejected": return { outcome: "reject", error: SI_ERRORS.employee };
    case "sending": return { outcome: "slow" };
    case "unknown": return { outcome: "unknown", key: docNo };
    default: return { outcome: "ok", docNo };
  }
}
/** ผลส่งใบเบิก → สิ่งที่หน้าจอทำ: save = เก็บแถว+ล็อก · อื่น ๆ = modal ค้างข้อมูล ไม่เก็บแถว ไม่ตัดคลังสำรอง (EC-115) */
export type SendEffect = "save" | "keep-open-toast" | "keep-open-sending" | "keep-open-unknown";
export function sendEffect(r: SiSendResult): SendEffect {
  switch (r.outcome) {
    case "ok": return "save";
    case "retry": case "reject": return "keep-open-toast";
    case "slow": return "keep-open-sending";
    case "unknown": return "keep-open-unknown";
  }
}
export const siFailureToast = (e: ExtError) => ({ title: "ส่งใบเบิกไป Smart Inventory ไม่สำเร็จ", description: `${e.text} · ข้อมูลยังอยู่ในกล่อง แก้ไขแล้วกดยืนยันอีกครั้ง` });
/** ปุ่มยืนยันเบิก: ≥1 รายการ จำนวน >0 · ปิดตอนดึงยอดช้า/กำลังโหลด/กำลังส่ง (ผลดึงยอดล้ม = ยังเบิกคลังสำรอง/จัดซื้อได้) */
export const canConfirmSend = (lines: { qty: number }[], phase: SiStockPhase, sending: boolean) => lines.length > 0 && lines.every((l) => l.qty > 0) && phase !== "slow" && phase !== "loading" && !sending;

/* ดึงสถานะใบเบิก */
export type SiStatusResult =
  | { outcome: "ok"; status: SiDocStatus; at: string; docNo?: string }
  | { outcome: "retry" | "reject"; error: ExtError }
  | { outcome: "slow" }
  | { outcome: "unknown"; at: string };
/** ต้นแบบ: ดึงสถานะตอนปกติ = ใบที่รอเบิกจากคลังถูกเบิกจ่ายแล้ว (เพื่อให้เห็นป้ายเขียว) */
export function siStatusFor(mode: SiMode, o: { status?: SiDocStatus; at: string; found?: boolean; docNo?: string }): SiStatusResult {
  if (o.found === false) return { outcome: "reject", error: SI_ERRORS.noDoc };
  switch (mode) {
    case "status-retry": return { outcome: "retry", error: SI_ERRORS.statusDown };
    case "sending": return { outcome: "slow" };
    case "unknown": return { outcome: "unknown", at: o.at };
    default: return { outcome: "ok", status: !o.status ? "PENDING_ORDER" : o.status === "PENDING_ORDER" || o.status === "SENDING" || o.status === "UNKNOWN" ? "COMPLETED" : o.status, at: o.at, ...(o.docNo ? { docNo: o.docNo } : {}) };
  }
}
/** ยกเลิกใบเบิก (RS-06) */
export type SiCancelResult = { outcome: "ok" } | { outcome: "retry" | "reject"; error: ExtError } | { outcome: "slow" } | { outcome: "unknown" };
export function siCancelFor(mode: SiMode): SiCancelResult {
  switch (mode) {
    case "cancel-retry": return { outcome: "retry", error: SI_ERRORS.cancelDown };
    case "cancel-rejected": return { outcome: "reject", error: SI_ERRORS.issued };
    case "cancel-unknown": return { outcome: "unknown" };
    default: return { outcome: "ok" };
  }
}

/** ป้ายสถานะแถว (§2 RS-04) */
export const SI_BADGE: Record<SiDocStatus, { label: string; tone: "info" | "warning" | "success" | "gray" }> = {
  SENDING: { label: "กำลังส่งไป Smart Inventory", tone: "info" },
  PENDING_ORDER: { label: "รอเบิกจากคลัง", tone: "warning" },
  COMPLETED: { label: "เบิกแล้ว", tone: "success" },
  UNKNOWN: { label: "ไม่ทราบสถานะ", tone: "gray" },
  CANCELLED: { label: "ยกเลิกแล้ว", tone: "gray" },
};
type SiLineLike = { partId: string; qty: number; source?: "smart" | "spare" | "self"; si?: { docNo?: string; status: SiDocStatus; checkedAt?: string; error?: ExtError } };
/** ส่งสำเร็จ: เฉพาะแถว smart ได้เลขเอกสาร + รอเบิกจากคลัง */
export const applySiSent = <L extends SiLineLike>(lines: L[], docNo: string, at: string): L[] => lines.map((l) => (l.source === "smart" ? { ...l, si: { docNo, status: "PENDING_ORDER" as const, checkedAt: at } } : l));
export const applySiStatus = <L extends SiLineLike>(lines: L[], docNo: string, status: SiDocStatus, at: string): L[] => lines.map((l) => (l.si?.docNo === docNo ? { ...l, si: { docNo, status, checkedAt: at } } : l));
/** ดึงสถานะไม่ได้ = คงป้ายและเวลาเดิม + เก็บสาเหตุ (แสดง "สถานะ ณ …") */
export const keepSiStatus = <L extends SiLineLike>(lines: L[], docNo: string, _at: string, error: ExtError): L[] => lines.map((l) => (l.si?.docNo === docNo ? { ...l, si: { ...l.si!, error } } : l));
export const siDocsOf = (lines: SiLineLike[]): string[] => [...new Set(lines.filter((l) => l.si?.docNo && l.si.status !== "CANCELLED").map((l) => l.si!.docNo!))];
/** แถวที่ใบเบิกยังไม่เสร็จ (ไม่ใช่เบิกแล้ว/ยกเลิก) — ใช้เตือนตอนปิดงาน (แบบ Overhaul EC-68) */
export const siNotSettled = <L extends SiLineLike>(lines: L[]): L[] => lines.filter((l) => l.si && l.si.status !== "COMPLETED" && l.si.status !== "CANCELLED");

/* ---------------- แจ้งเตือน VMS (RS-15 · EC-R22 · EC-R32) ---------------- */
export const NOTIFY_ERRORS = {
  retry: { code: "NOTIFY_TIMEOUT", text: "ระบบแจ้งเตือนไม่ตอบ", retryable: true },
  reject: { code: "RECIPIENT_NOT_FOUND", text: "ไม่พบผู้รับ", retryable: false },
} satisfies Record<string, ExtError>;
export function notifyDeliveryFor(mode: ExtOutcome): { delivery: NotifyDelivery; error?: ExtError } {
  switch (mode) {
    case "retry": return { delivery: "failed", error: NOTIFY_ERRORS.retry };
    case "reject": return { delivery: "failed", error: NOTIFY_ERRORS.reject };
    case "slow": return { delivery: "sending" };
    case "unknown": return { delivery: "unknown" };
    default: return { delivery: "sent" };
  }
}
const DELIVERY_TEXT: Record<NotifyDelivery, string> = { sent: "ส่งแล้ว", failed: "ส่งไม่สำเร็จ", sending: "กำลังส่ง", unknown: "ไม่ทราบผล" };
export const deliveryText = (name: string, d: NotifyDelivery, error?: ExtError) => `แจ้งเตือน ${name}: ${DELIVERY_TEXT[d]}${d === "failed" && error && !error.retryable ? ` · ${error.text}` : ""}`;
/** ส่งซ้ำได้: ล้มแบบลองใหม่ได้ หรือไม่ทราบผล · 4xx ไม่มีปุ่ม */
export const canResendNotice = (d: NotifyDelivery | undefined, error?: ExtError) => (d === "failed" ? !!error?.retryable : d === "unknown");
/** อัปเดตผลส่งของแจ้งเตือน id เดิม (ไม่สร้างใหม่ ไม่ซ้ำ) */
export const applyDelivery = <N extends { id: string; delivery?: NotifyDelivery; error?: ExtError }>(ns: N[], id: string, r: { delivery: NotifyDelivery; error?: ExtError }): N[] => ns.map((n) => (n.id === id ? { ...n, delivery: r.delivery, error: r.error } : n));

/* ---------------- มูลค่าสินทรัพย์ (RS-20 · EC-R35 · §3.5) ---------------- */
export const NO_ASSET_VALUE = "ไม่มีข้อมูลมูลค่าสินทรัพย์";
export const ASSET_ERRORS = {
  retry: { code: "ASSET_TIMEOUT", text: "ระบบมูลค่าสินทรัพย์ไม่ตอบ", retryable: true },
  reject: { code: "ASSET_NOT_FOUND", text: "ไม่พบมูลค่าสินทรัพย์ของยานพาหนะนี้", retryable: false },
  unknown: { code: "ASSET_PARTIAL", text: "ข้อมูลมูลค่าสินทรัพย์ไม่ครบ", retryable: true },
} satisfies Record<string, ExtError>;
export type AssetResult = { outcome: "ok"; value: number; source: "mock" | "sap"; at: string } | { outcome: "retry" | "reject" | "unknown"; error: ExtError };
export function assetValueFor(mode: ExtOutcome, value: number, at: string): AssetResult | null {
  switch (mode) {
    case "retry": case "reject": case "unknown": return { outcome: mode, error: ASSET_ERRORS[mode] };
    case "slow": return null;
    default: return { outcome: "ok", value, source: "mock", at };
  }
}
/** ตรวจเกณฑ์ 30% ได้ไหม — ไม่สำเร็จ/ยังไม่ได้ = "ตรวจเกณฑ์ 30% ไม่ได้" ไม่บล็อกอนุมัติ */
export const assetCheck = (r: AssetResult | undefined) => (r?.outcome === "ok" ? { canCheck: true as const } : { canCheck: false as const, badge: "ตรวจเกณฑ์ 30% ไม่ได้" });

export interface ExtCalls {
  /** HR/UserHub: รายชื่อผู้อนุมัติของหน่วยงานที่ login (ไม่คืน = ยังช้า) */
  approvers(): Promise<ApproversResult>;
  /** Smart Inventory (RS-04) · null = ช้า ไม่ตอบ */
  siStock(partIds: string[], last?: { stock: Record<string, number>; at: string }): Promise<SiStockResult | null>;
  siSend(req: { jobId: string; lines: SiLine[] }): Promise<SiSendResult>;
  siStatus(docNo: string, current?: SiDocStatus): Promise<SiStatusResult>;
  siCancel(docNo: string): Promise<SiCancelResult>;
  /** แจ้งเตือน VMS (RS-15): ผลส่ง/ส่งซ้ำ id เดิม */
  notify(req: { noticeId: string; toPersonId?: string }): Promise<{ delivery: NotifyDelivery; error?: ExtError }>;
  /** มูลค่าสินทรัพย์ (RS-20) · null = ช้า ไม่ตอบ */
  assetValue(plate: string): Promise<AssetResult | null>;
}

export const ExtContext = createContext<ExtCalls | null>(null);
export function useExt(): ExtCalls {
  const v = useContext(ExtContext);
  if (!v) throw new Error("ต้องครอบด้วย ExtContext.Provider (ดู prototypes/repair/page.tsx)");
  return v;
}
