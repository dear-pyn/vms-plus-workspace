/** ตรรกะใบเบิกอะไหล่รายคัน (v2 EC-56) — ไม่ผูก UI เพื่อให้ node test import ได้
 *  สมมติฐาน 23 พ.ย. 2569 (รอลูกค้ายืนยัน · เจ้าของงาน "ควรเบิกก่อนทำ PO ได้"): ใบเบิกเก็บที่ยานพาหนะในแผน ·
 *  เบิกได้ตั้งแต่ยังไม่มี Purchase Order (หน้ารายละเอียดแผน) และเบิกเพิ่มระหว่างซ่อม (ขั้น 3) จนกด "ซ่อมสำเร็จ" · ยกเลิกได้เฉพาะใบที่ยังรอเบิกจากคลัง ·
 *  ยอดเบิกรวมเป็นค่าตั้งต้นของตารางอะไหล่ขั้น 6 (จำนวนที่คืน = เบิก − ใช้ ตามเดิม) */
import { progressTime } from "./progress-sort.mjs";
import type { JobCode, PartCat, PartUsed, Requisition, SmartInventoryStatus, SpimsError } from "../po/types";

/* ขั้นตาม JOB_STATUS (types.ts) — เขียนเป็นชุดสถานะเพื่อไม่ import ค่าจาก types.ts (node test import ไฟล์นี้ตรง ๆ) */
const BEFORE_STEP3 = new Set<JobCode>(["V1", "V2", "V3", "V4", "V4.1"]);
/** เบิก/ยกเลิกได้ตั้งแต่ยังไม่มีงาน (ไม่มี Purchase Order) จนถึงขั้น 3 ติดตามงานซ่อม (V5) · กด "ซ่อมสำเร็จ" (V6) แล้วล็อก */
export const canRequisition = (code?: JobCode) => !code || BEFORE_STEP3.has(code) || code === "V5";

/** ข้อมูลก่อนมีใบเบิก (งานที่ผ่านขั้น 3 แล้ว): ถือเป็นใบเบิกที่เบิกแล้ว 1 ใบ จากรายการเบิกคลังชุดเดิมของขั้น 6 */
/* ข้อมูลเดิมเบิกจาก Smart Inventory → ไม่มีราคา (EC-68 · 1 ธ.ค. 2569) */
const LEGACY_LINES: Requisition["lines"] = [
  { partId: "p-bat", name: "แบตเตอรี่ 12V 100Ah", code: "1-81200-345-0", unit: "ลูก", price: 0, qty: 2, cat: "body" },
  { partId: "p-alt", name: "ไดชาร์จ 24V 50A", code: "8-97253-921-0", unit: "ตัว", price: 0, qty: 1, cat: "body" },
  { partId: "p-wire", name: "สายไฟ 6 sq.mm สีแดง", code: "WR-6SQ-RED", unit: "เมตร", price: 0, qty: 30, cat: "body", shortage: { qty: 10, method: "self" } /* D3 22/12/2569: ตัวอย่างส่วนที่ขาดซื้อเอง → ขั้น 6 แยกเป็นอีกแถว */ },
];
/** stored = PlanVehicle.requisitions · code = สถานะงานของคันนั้น (ไม่มี = ยังไม่มี Purchase Order) */
export function requisitionsOf(stored: Requisition[] | undefined, code?: JobCode): Requisition[] {
  if (stored) return stored;
  if (!code || BEFORE_STEP3.has(code)) return [];
  return [{ id: "legacy", no: 1, at: "", by: "", lines: LEGACY_LINES, status: "issued" }];
}

/** ใบที่ยังไม่ถือว่าเบิก: ยกเลิกแล้ว (B2 22/12/2569: ใบที่ส่งไม่สำเร็จไม่ถูกเก็บ จึงไม่มีในรายการ) */
export const activeRequisitions = (reqs: Requisition[]) => reqs.filter((r) => r.status !== "cancelled");
/** รายการที่เบิกและยังไม่ยกเลิก (ยกเลิกได้ทั้งครั้งที่เบิก หรือทีละรายการ) */
export const activeLines = (reqs: Requisition[]) => activeRequisitions(reqs).flatMap((r) => r.lines.filter((l) => !l.cancelled));
export const requisitionValue = (reqs: Requisition[]) => activeLines(reqs).reduce((a, l) => a + l.qty * l.price, 0);
/** สถานะของรายการ = ยกเลิกแล้ว ถ้ารายการหรือการเบิกครั้งนั้นถูกยกเลิก · ไม่งั้นตามการเบิกครั้งนั้น */
/* เจ้าของงาน 08/12/2569: เบิกจากคลังสำรอง = ตัดยอดทันทีตอนยืนยันเบิก (MTD-827 AC-01) → แถวคลังสำรองเป็น "เบิกจ่ายสำเร็จ" ทันที (คำเดียวกับ Smart Inventory) ไม่มี "รอเบิกจากคลัง" */
export const lineStatus = (r: Requisition, l: Requisition["lines"][number]): Requisition["status"] =>
  l.cancelled || r.status === "cancelled" ? "cancelled" : l.stockSource?.warehouse === "spare" ? "issued" : r.status;
export const nextRequisitionNo = (reqs: Requisition[]) => reqs.reduce((m, r) => Math.max(m, r.no), 0) + 1;

/** ยอดเบิกรวมต่ออะไหล่ (ไม่นับใบที่ยกเลิก) → แถวตั้งต้นของตารางอะไหล่ขั้น 6 ตามหมวด */
export function withdrawnParts(reqs: Requisition[], cat: PartCat, stockOnly = false): PartUsed[] {
  const sum = new Map<string, PartUsed>();
  for (const r of activeRequisitions(reqs))
    for (const l of r.lines) {
      if (l.cat !== cat || l.cancelled) continue;
      const qty = stockOnly ? l.qty - (l.shortage?.qty ?? 0) : l.qty;
      if (qty <= 0) continue;
      const id = stockOnly ? l.canonicalPartId ?? l.partId : l.partId;
      const key = `${id}|${l.price}`;
      const cur = sum.get(key);
      if (cur) { cur.qty += qty; cur.withdrawn = (cur.withdrawn ?? 0) + qty; }
      else sum.set(key, { id: `rq-${id}-${l.price}`, name: l.name, code: l.code, unit: l.unit, price: l.price, qty, withdrawn: qty, oldQty: 0, remark: "" });
    }
  return [...sum.values()];
}

/** เพิ่มใบเบิกใหม่ (สถานะรอเบิกจากคลัง) ต่อท้ายใบเดิมของคันนั้น */
export function withNewRequisition(reqs: Requisition[], lines: Requisition["lines"], at: string, by: string, id: string, approvers?: Requisition["approvers"], header?: Requisition["header"]): { next: Requisition[]; added: Requisition } {
  const added: Requisition = { id, no: nextRequisitionNo(reqs), at, by, lines, status: "pending", ...(approvers ? { approvers } : {}), ...(header ? { header } : {}) };
  return { next: [...reqs, added], added };
}
/** ผลส่งใบเบิกไป Smart Inventory (MTD-788 AC-18 · AC-21 · AC-23 · EC-12) — ใบเบิกบันทึกฝั่ง VMS Plus ก่อนส่งเสมอ (Idempotency-Key = id ใบเบิก)
 *  มีผลเฉพาะรายการจากคลัง Smart Inventory · รายการคลังสำรองไม่ส่ง SPIMS */
export type SpimsResult = { status: SmartInventoryStatus; error?: SpimsError } | { status: "SEND_FAILED"; error?: SpimsError };
export const SPIMS_ERRORS = {
  timeout: { code: "TIMEOUT", text: "ระบบ Smart Inventory ไม่ตอบ", retryable: true },
  employee: { code: "EMPLOYEE_NOT_FOUND", text: "ไม่พบรหัสพนักงานของผู้อนุมัติ", retryable: false },
} satisfies Record<string, SpimsError>;
const toSpims = (l: Requisition["lines"][number]) => !l.cancelled && l.stockSource?.warehouse !== "spare";
export function withSpimsResult(r: Requisition, res: Exclude<SpimsResult, { status: "SEND_FAILED" }>): Requisition {
  return { ...r, lines: r.lines.map((l) => (!toSpims(l) ? l : {
    ...l, smartInventory: {
      guid: l.smartInventory?.guid ?? `${r.id}:${l.partId}`, status: res.status,
      stockQty: l.stockAllocation?.main ?? Math.max(0, l.qty - (l.shortage?.qty ?? 0)),
      buyQty: l.shortage?.method === "smart-inventory" ? l.shortage.qty : 0,
      ...(res.error ? { error: res.error } : {}),
    },
  })) };
}
export const sentToSpims = (r: Requisition) => r.lines.some(toSpims);
/* ===== B2 (มติเจ้าของงาน 22/12/2569): ส่งไป Smart Inventory ไม่สำเร็จ = ไม่เก็บใบ ไม่ตัดคลังสำรอง ไม่มีแถวในตาราง =====
   ข้อมูลที่กรอกค้างใน modal ให้ผู้ใช้แก้แล้วยืนยันใหม่ หรือปิดเอง (ปิด = ทิ้งข้อมูล) · ⚠ pending: ยังไม่ยืนยันกับ กฟภ. */
export type SendOutcome = "sent" | "failed-retry" | "failed-fix" | "in-progress" | "unknown";
/** 5 ผลลัพธ์ของการเรียก Smart Inventory: สำเร็จ · ล้มเหลวลองใหม่ได้ · ล้มเหลวต้องแก้ข้อมูล (400) · กำลังส่ง · ไม่ทราบสถานะ */
export function sendOutcome(res: SpimsResult | null): SendOutcome {
  if (!res) return "sent";
  if (res.status === "SEND_FAILED") return res.error?.retryable ? "failed-retry" : "failed-fix";
  if (res.status === "SENDING") return "in-progress";
  if (res.status === "UNKNOWN") return "unknown";
  return "sent";
}
/** ยกเลิกรายการเบิก 1 รายการ — ได้เฉพาะรายการที่ยังรอเบิกจากคลัง · ต้องมีเหตุผล · ไม่เข้าเงื่อนไข = null */
export function canCancelRequisitionLine(request: Requisition, line: Requisition["lines"][number]): boolean {
  return request.status === "pending" && !request.docNo && !line.smartInventory && !line.cancelled;
}

export function withCancelledLine(reqs: Requisition[], reqId: string, partId: string, reason: string, at: string): Requisition[] | null {
  const r = reqs.find((x) => x.id === reqId);
  /* ใบเดียวมีอะไหล่ partId ซ้ำได้ (ข้อมูลเดิม) → เลือกบรรทัดที่ยังยกเลิกได้ก่อน */
  const l = r?.lines.find((x) => x.partId === partId && canCancelRequisitionLine(r, x)) ?? r?.lines.find((x) => x.partId === partId);
  if (!r || !l || !canCancelRequisitionLine(r, l) || !reason.trim()) return null;
  return reqs.map((x) => (x.id !== reqId ? x : { ...x, lines: x.lines.map((y) => (y === l ? { ...y, cancelled: { reason: reason.trim(), at } } : y)) }));
}
/** ยกเลิกการเบิกทั้งครั้ง — ได้เฉพาะที่ยังรอเบิกจากคลัง · ไม่เข้าเงื่อนไข = null */
export function withCancelledRequisition(reqs: Requisition[], id: string, reason: string, at: string): Requisition[] | null {
  const target = reqs.find((r) => r.id === id);
  if (!target || target.status !== "pending" || !reason.trim()) return null;
  return reqs.map((r) => (r.id === id ? { ...r, status: "cancelled" as const, cancelReason: reason.trim(), cancelledAt: at } : r));
}

/* ขั้น 3 — เจ้าของงาน 24 พ.ย. 2569 "ตารางต้องเหมือนที่ส่งให้ ปรับจำนวนต่อได้": ตารางแบบขั้น 6 รวมยอดต่ออะไหล่ (withdrawnParts) แก้จำนวนในแถว
   ปรับเฉพาะส่วนที่ยังรอเบิกจากคลัง · ลดต่ำกว่ายอดที่เบิกแล้วไม่ได้ · เพิ่ม = ต่อท้ายรายการรอเบิกล่าสุดของอะไหล่นั้น (ไม่มี = เบิกใหม่ 1 ครั้ง) */
const samePart = (l: Requisition["lines"][number], partId: string, price: number) => l.partId === partId && l.price === price && !l.cancelled;
/** ยอดของอะไหล่ 1 แถว (partId + ราคา): issued = เบิกแล้ว (ลดไม่ได้) · total = ยอดที่ยังไม่ยกเลิก */
export function partQty(reqs: Requisition[], partId: string, price: number) {
  let issued = 0, total = 0;
  for (const r of activeRequisitions(reqs))
    for (const l of r.lines)
      if (samePart(l, partId, price)) { total += l.qty; if (r.status === "issued") issued += l.qty; }
  return { issued, total, pending: total - issued };
}
/** ตั้งยอดรวมของอะไหล่ 1 แถวเป็น qty · ต่ำกว่ายอดที่เบิกแล้ว / ไม่มีอะไหล่นี้ = null · รายการรอเบิกที่เหลือ 0 ถูกนำออก */
export function withPartQty(reqs: Requisition[], partId: string, price: number, qty: number, at: string, by: string, id: string): Requisition[] | null {
  const { issued, total } = partQty(reqs, partId, price);
  const tpl = reqs.flatMap((r) => r.lines).find((l) => samePart(l, partId, price));
  if (!tpl || !Number.isInteger(qty) || qty < issued) return null;
  let delta = qty - total;
  if (delta === 0) return reqs;
  if (delta > 0) {
    if (reqs.some((r) => r.status === "pending" && r.lines.some((l) => samePart(l, partId, price) && (l.shortage || l.stockAllocation)))) return null;
    const last = [...reqs].reverse().find((r) => r.status === "pending" && r.lines.some((l) => samePart(l, partId, price)));
    if (last) return reqs.map((r) => (r !== last ? r : { ...r, lines: r.lines.map((l) => (samePart(l, partId, price) ? { ...l, qty: l.qty + delta } : l)) }));
    return withNewRequisition(reqs, [{ ...tpl, qty: delta, shortage: undefined, stockAllocation: undefined }], at, by, id).next;
  }
  const out = [...reqs];
  for (let i = out.length - 1; i >= 0 && delta < 0; i--) {
    const r = out[i];
    if (r.status !== "pending") continue;
    const lines = r.lines.map((l) => {
      if (delta >= 0 || !samePart(l, partId, price)) return l;
      const cut = Math.min(l.qty, -delta);
      delta += cut;
      const remainingShortage = (l.shortage?.qty ?? 0) - cut;
      const stockCut = Math.max(0, cut - (l.shortage?.qty ?? 0));
      const stockAllocation = l.stockAllocation && {
        main: l.stockAllocation.main - Math.max(0, stockCut - l.stockAllocation.spare),
        spare: Math.max(0, l.stockAllocation.spare - stockCut),
      };
      return { ...l, qty: l.qty - cut, stockAllocation, shortage: l.shortage && remainingShortage > 0 ? { ...l.shortage, qty: remainingShortage } : undefined };
    }).filter((l) => l.qty > 0);
    out[i] = { ...r, lines };
  }
  return out.filter((r) => r.lines.length > 0);
}
/** ยกเลิกส่วนที่ยังรอเบิกของอะไหล่ 1 แถว (บังคับเหตุผล) · ไม่มีส่วนรอเบิก = null */
export function withCancelledPart(reqs: Requisition[], partId: string, price: number, reason: string, at: string): Requisition[] | null {
  if (!reason.trim() || partQty(reqs, partId, price).pending <= 0) return null;
  return reqs.map((r) => (r.status !== "pending" ? r : { ...r, lines: r.lines.map((l) => (samePart(l, partId, price) ? { ...l, cancelled: { reason: reason.trim(), at } } : l)) }));
}

/** แถวตารางเบิกอะไหล่ขั้น 3 เรียงตามวันที่ทำรายการ (เจ้าของงาน 25 พ.ย. 2569) · dir -1 = ใหม่สุดก่อน
 *  ไม่มีวันที่ (ข้อมูลเดิม EC-61) อยู่ท้ายเสมอ · วันที่เท่ากันคงลำดับเดิม (ใบล่าสุดก่อน) */
export function requisitionRows(reqs: Requisition[], dir: 1 | -1 = -1) {
  return [...reqs].reverse().flatMap((request) => request.lines.map((line) => ({ request, line, time: progressTime(request.at ?? "") as number | null })))
    .map((row, index) => ({ ...row, index }))
    .sort((a, b) => (a.time == null ? (b.time == null ? a.index - b.index : 1) : b.time == null ? -1 : (a.time - b.time) * dir || a.index - b.index));
}

/** ขั้น 6 ตั้งต้นจากรายการเบิกตามข้อมูลที่ Smart Inventory ส่งกลับ (เจ้าของงาน 25 พ.ย. 2569 "ทำตามข้อมูลที่ return มาก่อน")
 *  หนึ่งแถวต่อรายการเบิก (อ้างอิง Guid) · Smart Inventory ไม่ส่งหมวดและราคา → ทุกแถวเข้า "รอระบุหมวด" ราคา 0 (กรอกในขั้น 6)
 *  คลัง Smart Inventory: MatSt = ยอดจากสต็อก · MatBu = ส่วนที่ขาดซึ่งให้ Smart Inventory จัดซื้อ · MatCount = รวม
 *  คลังสำรอง = แถวของคลังสำรอง · ส่วนที่ขาดซึ่งเลือก "ซื้อเอง" = แถวแยก ที่มา self */
export function closeParts(reqs: Requisition[]): PartUsed[] {
  const out: PartUsed[] = [];
  for (const r of activeRequisitions(reqs))
    for (const l of r.lines) {
      if (l.cancelled) continue;
      const shortage = l.shortage?.qty ?? 0;
      const buyBySi = l.shortage?.method === "smart-inventory" ? shortage : 0;
      const self = l.shortage?.method === "self" ? shortage : 0;
      const stock = l.smartInventory?.stockQty ?? Math.max(0, l.qty - shortage);
      const spare = l.stockSource?.warehouse === "spare";
      const status: SmartInventoryStatus = l.smartInventory?.status ?? (r.status === "issued" ? "COMPLETED" : "CREATED");
      const base = { name: l.name, code: l.code, unit: l.unit, price: spare ? l.price : 0 /* คลังสำรองมีราคาที่กรอกไว้ · Smart Inventory ไม่ส่งราคา */, oldQty: 0, remark: "" };
      const total = stock + (l.smartInventory?.buyQty ?? buyBySi);
      if (total > 0) {
        const guid = l.smartInventory?.guid ?? `${r.id}:${l.partId}`;
        out.push({
          ...base, id: `si-${guid}`, qty: total, withdrawn: total, source: spare ? "spare" : "smart", reserveItemId: spare ? l.stockSource?.itemId : undefined,
          si: { guid, matNo: l.code || null, matCount: total, matSt: stock, matBu: l.smartInventory?.buyQty ?? buyBySi, status },
        });
      }
      if (self > 0) out.push({ ...base, price: 0, id: `self-${r.id}:${l.partId}`, qty: self, source: "self" });
    }
  return out;
}

/** ยังเบิกจ่ายไม่สำเร็จ = ปิดงานไม่ได้ */
/** MTD-790 AC-08: เตือนเฉพาะรายการ Smart Inventory ที่ยังเบิกจ่ายไม่สำเร็จ · คลังสำรองตัดยอดตอนเบิกแล้ว ไม่นับ (เจ้าของงาน 08/12/2569) */
export const notIssued = (parts: PartUsed[]) => parts.filter((p) => p.source !== "spare" && p.si && p.si.status !== "COMPLETED" && p.si.status !== "CANCELLED");

/** แถวขั้น 6 ที่มาจากรายการเบิกซึ่งยังไม่มี Guid จริงของ Smart Inventory ใช้ guid = "{reqId}:{partId}" (closeParts) → แยกกลับ */
export function lineOfGuid(reqs: Requisition[], guid: string): { reqId: string; partId: string } | null {
  const i = guid.indexOf(":");
  if (i < 0) return null;
  const reqId = guid.slice(0, i), partId = guid.slice(i + 1);
  const r = reqs.find((x) => x.id === reqId);
  return r && r.lines.some((l) => l.partId === partId && canCancelRequisitionLine(r, l)) ? { reqId, partId } : null;
}
