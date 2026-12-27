"use client";
/** ตัวเรียกระบบภายนอกจำลองของงานซ่อม — ต่อ ExtCalls (features/ext.ts) เข้ากับโหมดที่เลือกในปุ่ม Mock · Prototype
 *  รายชื่อผู้อนุมัติ = persona สมมติใน mock/data.ts (K7) · ผู้ส่งถูกตัดออกจากรายชื่อเองที่ผู้เรียก (EC-R37) */
import { PARTS, PEOPLE, vehicleOf } from "../mock/data";
import { approversFor, assetValueFor, notifyDeliveryFor, siCancelFor, siSendFor, siStatusFor, siStockFor, type ExtCalls } from "../features/ext";
import { nowBE } from "../features/model";
import { getAssetMode, getHrMode, getNotifyMode, getSiMode } from "./extMode";

/** persona ที่เป็นผู้อนุมัติได้ (หัวหน้าหน่วยงาน · กรย. · หัวหน้า กบค. · ผู้ช่วยที่ไม่มีเบอร์ใน HR) */
export const APPROVER_IDS = ["p3", "p7", "p8", "p9"];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** ยอดล่าสุดที่ Smart Inventory เคยตอบ (ไว้แสดงตอน "ไม่ทราบผล") */
let lastStock: { stock: Record<string, number>; at: string } | undefined;
let seq = 0;

export const repairExt: ExtCalls = {
  async notify() {
    const mode = getNotifyMode();
    await wait(400);
    return notifyDeliveryFor(mode);
  },
  async assetValue(plate) {
    const mode = getAssetMode();
    await wait(350);
    const r = assetValueFor(mode, vehicleOf(plate)?.assetValue ?? 0, nowBE());
    if (r) return r;
    return new Promise(() => {}); // ช้า: ไม่ตอบ
  },
  async siStock(partIds) {
    const mode = getSiMode();
    await wait(mode === "ok" ? 300 : 450);
    const main = Object.fromEntries(PARTS.filter((p) => partIds.includes(p.id)).map((p) => [p.id, p.stock.main]));
    const r = siStockFor(mode, main, nowBE(), lastStock);
    if (r?.outcome === "ok") lastStock = { stock: r.stock, at: r.at };
    if (r) return r;
    return new Promise(() => {}); // ช้า: ไม่ตอบ จนกว่าจะกด "ดึงยอดอีกครั้ง" หลังเปลี่ยนโหมด
  },
  async siSend() {
    const mode = getSiMode();
    await wait(700);
    seq += 1;
    const docNo = `SI-69-${String(1000 + seq)}`;
    const r = siSendFor(mode, docNo);
    return r;
  },
  async siStatus(docNo, current) {
    const mode = getSiMode();
    await wait(450);
    return siStatusFor(mode, { status: current, at: nowBE(), found: docNo.trim() !== "", docNo });
  },
  async siCancel() {
    await wait(600);
    return siCancelFor(getSiMode());
  },
  async approvers() {
    const mode = getHrMode();
    await wait(mode === "ok" ? 350 : 500);
    const r = approversFor(mode, PEOPLE.filter((p) => APPROVER_IDS.includes(p.id)));
    if (r) return r;
    return new Promise(() => {}); // ช้า: ไม่ตอบ จนกว่าจะกด "ดึงรายชื่ออีกครั้ง" หลังเปลี่ยนโหมด
  },
};
