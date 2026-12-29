"use client";
/** เลือกอะไหล่ 2 แผง (UAT: "คลังอะไหล่" ซ้าย · "อะไหล่ที่ต้องการใช้งาน" ขวา + "รวมค่าอะไหล่")
 *  ใช้ที่: แจ้งซ่อมขั้น 3 · กระบวนการซ่อมขั้น 1 เบิกอะไหล่ · ขั้น 4 พบอาการเพิ่ม + เบิกอะไหล่
 *  ⚠ UAT ค้นหาอะไหล่แล้วไม่พบรายการเสมอ (20 พ.ย. 2569) → หน้าตาผลค้นหาฝั่งซ้ายเป็นของต้นแบบ (pending) ·
 *    การ์ดฝั่งขวายกจากงานที่ยืนยันเบิกแล้วใน UAT (ชื่อ · รหัส • จำนวน หน่วย | ราคา · คลังสำรอง : คงเหลือ · ราคา · x จำนวน)
 *  เงินใช้ currency() (MONEY-001) → "0.00 บาท" ต่างจาก UAT ที่แสดง "0 บาท" โดยตั้งใจ */
import { useCallback, useEffect, useState } from "react";
import { currency } from "@rules/currency.mjs";
import { Button } from "@ui/Button";
import { Pill } from "@ui/Badge";
import { EmptyState } from "@ui/EmptyState";
import { Icon } from "@ui/Icon";
import { NumberInput } from "@ui/NumberInput";
import { SearchInput } from "@ui/SearchInput";
import { cx } from "@ui/cx";
import { PARTS, partOf, type Part } from "../mock/data";
import { Alert } from "@ui/Alert";
import { COST_LIMIT_PCT, costRatio, type PartLine, type RepairJob } from "./model";
import { vehicleOf } from "../mock/data";
import { SectionBar } from "./ui";
import { NO_ASSET_VALUE, assetCheck, useExt, type AssetResult } from "./ext";

export function partTotals(lines: PartLine[]) {
  let stock = 0;
  let buy = 0;
  for (const l of lines) {
    const p = partOf(l.partId);
    const have = Math.min(l.qty, l.source === "smart" ? p.stock.main : l.source === "spare" ? p.stock.spare : p.stock.main + p.stock.spare);
    stock += have * p.price;
    buy += (l.qty - have) * p.price;
  }
  return { stock, buy, all: stock + buy };
}

function stockText(p: Part) {
  const s: string[] = [];
  if (p.stock.main) s.push(`คลังหลัก : คงเหลือ ${p.stock.main} ${p.unit}`);
  if (p.stock.spare) s.push(`คลังสำรอง : คงเหลือ ${p.stock.spare} ${p.unit}`);
  return s.length ? s : ["ไม่มีในคลัง : ต้องจัดซื้อ"];
}

function StockLine({ text }: { text: string }) {
  const [k, v] = text.split(" : ");
  return (
    <span className="text-xs text-gray-600">
      <b className="font-semibold text-gray-700">{k} :</b> {v}
    </span>
  );
}

export function PartsPicker({ lines, onChange, readOnly, lockedText, subtitle = "เลือกอะไหล่จากคลังเพื่อเบิกหรือยื่นรายการจัดซื้อสำหรับงานซ่อมครั้งนี้", footer }: { lines: PartLine[]; onChange?: (l: PartLine[]) => void; readOnly?: boolean; lockedText?: string; subtitle?: string; footer?: React.ReactNode }) {
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase();
  const found = k ? PARTS.filter((p) => p.name.toLowerCase().includes(k) || p.code.includes(k)) : [];
  const set = (partId: string, qty: number) => onChange?.(qty <= 0 ? lines.filter((l) => l.partId !== partId) : lines.some((l) => l.partId === partId) ? lines.map((l) => (l.partId === partId ? { ...l, qty } : l)) : [...lines, { partId, qty }]);
  const t = partTotals(lines);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="flex min-h-[560px] flex-col gap-4 rounded-xl border border-gray-200 p-6">
        {readOnly ? (
          <div className="flex flex-1 items-center justify-center text-sm text-gray-600">{lockedText ?? "รายการอะไหล่ถูกล็อกแล้ว (ยืนยันเบิกแล้ว)"}</div>
        ) : (
          <>
            <SectionBar description="อะไหล่ทั้งหมดจาก Smart Inventory และ คลังสำรอง">คลังอะไหล่</SectionBar>
            <SearchInput value={q} onChange={setQ} placeholder="ค้นหาชื่อหรือรหัสอะไหล่" aria-label="ค้นหาชื่อหรือรหัสอะไหล่" />
            {found.length === 0 ? (
              <div className="flex flex-1 items-center justify-center">
                <EmptyState kind="data-empty" title="ไม่พบรายการ" description="กรุณาค้นหาอะไหล่" />
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {found.map((p) => {
                  const sel = lines.find((l) => l.partId === p.id);
                  return (
                    <li key={p.id} className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-semibold text-black">{p.name}</span>
                        <span className="text-xs text-gray-600">{p.code} • {currency(p.price)} บาท / {p.unit}</span>
                        {stockText(p).map((s) => <StockLine key={s} text={s} />)}
                      </div>
                      <Button variant={sel ? "secondary" : "primary"} size="sm" iconLeft={sel ? "check" : "add"} onClick={() => set(p.id, (sel?.qty ?? 0) + 1)}>
                        {sel ? `เลือกแล้ว ${sel.qty}` : "เลือก"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="flex min-h-[560px] flex-col gap-4 rounded-xl border border-gray-200 p-6">
        <SectionBar description={readOnly ? "จำนวนที่เกินยอดในคลัง จะถูกตั้งเป็นรายการจัดซื้อให้อัตโนมัติ" : subtitle}>อะไหล่ที่ต้องการใช้งาน</SectionBar>
        <ul className="flex flex-1 flex-col gap-3">
          {lines.map((l) => {
            const p = partOf(l.partId);
            return (
              <li key={l.partId} className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4">
                <div className="flex items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold text-black">{p.name}</span>
                    <span className="text-xs text-gray-600">{p.code} • {l.qty} {p.unit} | {currency(p.price)} บาท</span>
                    {stockText(p).map((s) => <StockLine key={s} text={s} />)}
                  </div>
                  {!readOnly && <Button variant="tertiary" iconOnly="delete" aria-label={`ลบ ${p.name}`} onClick={() => set(p.id, 0)} />}
                </div>
                <div className="flex items-center justify-between gap-2 pr-5">
                  <span className="text-sm font-semibold text-black">{currency(l.qty * p.price)} บาท</span>
                  {readOnly ? <span className="text-sm font-semibold text-black">x {l.qty}</span> : <NumberInput label={`จำนวน ${p.name}`} value={l.qty} min={1} onChange={(n) => set(p.id, n)} />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-2 border-t border-gray-200 pt-4">
          <SectionBar>รวมค่าอะไหล่</SectionBar>
          <Row k="เบิกจากคลัง" v={t.stock} />
          <Row k="ต้องจัดซื้อ" v={t.buy} />
          <Row k="รวมทั้งหมด" v={t.all} strong />
          {footer}
        </div>
      </div>
    </div>
  );
}

/** อะไหล่ที่แนะนำ (แจ้งซ่อมขั้น 3) — หน้าตาตามกล่องเบิกอะไหล่ของ Overhaul แต่วางในหน้า ไม่อยู่ใน modal
 *  (เจ้าของงาน 28 ธ.ค. 2569 "อะไหล่แนะนำ ขอเป็นแบบ overhaul เลย แต่ไม่ต้องอยู่ใน modal ก็ได้")
 *  ซ้าย "คลังอะไหล่": ค้นหา → การ์ดแยกตามแหล่ง (Smart Inventory / คลังสำรอง) + คงเหลือ + ปุ่ม + · ขวา "อะไหล่ที่ต้องการใช้งาน": จำนวน · รวมรายการ · ส่วนที่ขาดตั้งเป็นจัดซื้อ
 *  คลังสำรองขอได้ไม่เกินยอดคงเหลือ (EC-104 ของ Overhaul) · วิธีจัดหาส่วนที่ขาดเลือกตอนเบิกจริงในกระบวนการซ่อมขั้น 1 */
type Src = "smart" | "spare";
const SRC_LABEL: Record<Src, string> = { smart: "Smart Inventory", spare: "คลังสำรอง" };
const lineSrc = (l: PartLine): Src => (l.source === "spare" ? "spare" : "smart");
export function SuggestedParts({ lines, onChange, requisition }: { lines: PartLine[]; onChange: (l: PartLine[]) => void; /** ขั้นเบิกอะไหล่ (กระบวนการซ่อม) — ข้อความเป็นรายการที่จะเบิก ไม่ใช่รายการคาดว่าต้องใช้ */ requisition?: boolean }) {
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase();
  const matched = k ? PARTS.filter((p) => p.name.toLowerCase().includes(k) || p.code.includes(k)) : [];
  const shown = matched.flatMap((p) => [
    ...(p.stock.main > 0 || p.stock.spare === 0 ? [{ p, src: "smart" as Src }] : []),
    ...(p.stock.spare > 0 ? [{ p, src: "spare" as Src }] : []),
  ]);
  const avail = (p: Part, src: Src) => (src === "smart" ? p.stock.main : p.stock.spare);
  const find = (id: string, src: Src) => lines.find((l) => l.partId === id && lineSrc(l) === src);
  const set = (id: string, src: Src, qty: number) => {
    const p = partOf(id);
    const n = src === "spare" ? Math.min(qty, p.stock.spare) : qty;
    if (n <= 0) return onChange(lines.filter((l) => !(l.partId === id && lineSrc(l) === src)));
    if (find(id, src)) return onChange(lines.map((l) => (l.partId === id && lineSrc(l) === src ? { ...l, qty: n } : l)));
    onChange([...lines, { partId: id, qty: n, source: src }]);
  };
  const t = partTotals(lines);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]">
      <section className="flex min-h-[560px] flex-col gap-4 rounded-xl border border-gray-200 p-6" aria-label="คลังอะไหล่">
        <SectionBar>คลังอะไหล่</SectionBar>
        <SearchInput value={q} onChange={setQ} placeholder="ค้นหาชื่อหรือรหัสอะไหล่" aria-label="ค้นหาชื่อหรือรหัสอะไหล่" />
        {shown.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState kind="data-empty" title={k ? "ไม่พบอะไหล่" : "ค้นหาอะไหล่"} description={k ? "ลองค้นหาด้วยชื่อหรือรหัสอื่น" : "พิมพ์ชื่อหรือรหัสอะไหล่ เพื่อดูรายการจาก Smart Inventory และคลังสำรอง"} />
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map(({ p, src }) => {
              const sel = find(p.id, src);
              const full = src === "spare" && (sel?.qty ?? 0) >= p.stock.spare;
              return (
                <li key={`${src}-${p.id}`} className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold text-black">{p.name}</span>
                    <span className="text-xs text-gray-600">{p.code} • {currency(p.price)} บาท / {p.unit}</span>
                    <span className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                      <Pill tone={src === "smart" ? "info" : "warning"}>{SRC_LABEL[src]}</Pill>
                      คงเหลือ {avail(p, src)} {p.unit}
                    </span>
                  </div>
                  <Button variant={sel ? "secondary" : "primary"} size="sm" iconOnly="add" disabled={full} aria-label={`เพิ่ม ${p.name} จาก${SRC_LABEL[src]}`} onClick={() => set(p.id, src, (sel?.qty ?? 0) + 1)} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="flex min-h-[560px] flex-col gap-4 rounded-xl border border-gray-200 p-6" aria-label="อะไหล่ที่ต้องการใช้งาน">
        <SectionBar description={requisition ? "ระบุจำนวนที่ต้องการเบิกของแต่ละรายการ · จำนวนที่เกินคลังสำรองจะเป็นรายการซื้อเพิ่ม" : "ระบุจำนวนที่ต้องการของแต่ละรายการ · เป็นรายการที่คาดว่าต้องใช้ ยังไม่ใช่การจองหรือเบิก"}>อะไหล่ที่ต้องการใช้งาน</SectionBar>
        {lines.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState kind="data-empty" title="ยังไม่ได้เลือกอะไหล่" description="ค้นหาอะไหล่จากฝั่งคลัง แล้วกด + เพื่อเพิ่มรายการ" />
          </div>
        ) : (
          <ul className="flex flex-1 flex-col gap-3">
            {lines.map((l) => {
              const p = partOf(l.partId);
              const src = lineSrc(l);
              const have = Math.min(l.qty, avail(p, src));
              const missing = l.qty - have;
              return (
                <li key={`${src}-${l.partId}`} className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4">
                  <div className="flex items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-black">{p.name}</span>
                      <span className="text-xs text-gray-600">{p.code} • {currency(p.price)} บาท / {p.unit}</span>
                    </div>
                    <Button variant="tertiary" iconOnly="delete" aria-label={`ลบ ${p.name} จาก${SRC_LABEL[src]}`} onClick={() => set(l.partId, src, 0)} />
                  </div>
                  <p className="text-xs text-gray-600"><b>{SRC_LABEL[src]}</b> · เบิกจากคลัง {have} {p.unit}{missing > 0 && <> · <span className="font-semibold text-warning-700">ซื้อเพิ่ม {missing} {p.unit}</span></>}</p>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1">
                    <div className="text-sm text-gray-700">
                      <span className="mr-1">รวมรายการ</span>
                      <strong className="tabular-nums text-black">{currency(l.qty * p.price)} บาท</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span aria-hidden className="text-xs text-gray-600">จำนวนที่ต้องการ</span>
                      <NumberInput label={`จำนวนที่ต้องการ ${p.name} จาก${SRC_LABEL[src]}`} value={l.qty} min={1} max={src === "spare" ? p.stock.spare : undefined} onChange={(n) => set(l.partId, src, n)} />
                      <span className="text-xs text-gray-600">{p.unit}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex flex-col gap-2 border-t border-gray-200 pt-4">
          <SectionBar>รวมค่าอะไหล่</SectionBar>
          <Row k="เบิกจากคลัง" v={t.stock} />
          <Row k="ต้องจัดซื้อ" v={t.buy} />
          <Row k="รวมทั้งหมด" v={t.all} strong />
        </div>
      </section>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: number; strong?: boolean }) {
  return (
    <div className={cx("flex items-center justify-between text-sm", strong ? "font-semibold text-black" : "text-gray-700")}>
      <span>{k}</span>
      <span className={cx("font-semibold text-black", strong && "text-md")}>{currency(v)} บาท</span>
    </div>
  );
}

export function PartsReadList({ lines, requisitioned }: { lines: PartLine[]; /** เบิกแล้ว — ไม่แสดงหมายเหตุ "คาดว่าต้องใช้" */ requisitioned?: boolean }) {
  if (!lines.length) return <div className="rounded-xl bg-gray-50 px-6 py-8 text-center text-sm text-gray-600">ไม่มีรายการอะไหล่ที่เลือกไว้</div>;
  const t = partTotals(lines);
  const th = "px-3 py-2 text-left text-xs font-semibold text-gray-600";
  const td = "px-3 py-3 align-top text-sm text-black tabular-nums";
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full min-w-[720px] border-collapse" aria-label="สรุปอะไหล่ที่แนะนำ">
          <thead className="bg-gray-50">
            <tr>
              <th className={th}>ชื่ออะไหล่</th>{!requisitioned && <th className={th}>แหล่งที่คาดว่าจะเบิก</th>}
              <th className={cx(th, "text-right")}>ราคา/หน่วย</th><th className={cx(th, "text-right")}>จำนวนที่ต้องการ</th>
              <th className={cx(th, "text-right")}>เบิกจากคลัง</th><th className={cx(th, "text-right")}>ซื้อเพิ่ม</th><th className={cx(th, "text-right")}>รวม (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const p = partOf(l.partId);
              const src: Src = lineSrc(l);
              const have = Math.min(l.qty, src === "smart" ? p.stock.main : p.stock.spare);
              const miss = l.qty - have;
              return (
                <tr key={`${src}-${l.partId}`} className="border-t border-gray-200">
                  <td className={cx(td, "font-normal")}><span className="block font-semibold">{p.name}</span><span className="text-xs text-gray-600">{p.code}</span></td>
                  {!requisitioned && <td className={td}>{SRC_LABEL[src]}</td>}
                  <td className={cx(td, "text-right")}>{currency(p.price)}</td>
                  <td className={cx(td, "text-right")}>{l.qty} {p.unit}</td>
                  <td className={cx(td, "text-right")}>{have} {p.unit}</td>
                  <td className={cx(td, "text-right", miss > 0 && "font-semibold text-warning-700")}>{miss > 0 ? `${miss} ${p.unit}` : "-"}</td>
                  <td className={cx(td, "text-right")}>{currency(l.qty * p.price)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-300 bg-gray-50">
              <td colSpan={requisitioned ? 5 : 6} className={cx(td, "text-right font-semibold")}>รวมค่าอะไหล่ (เบิกจากคลัง {currency(t.stock)} · ต้องจัดซื้อ {currency(t.buy)})</td>
              <td className={cx(td, "text-right font-semibold")}>{currency(t.all)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {!requisitioned && <p className="text-xs text-gray-600">รายการนี้เป็นอะไหล่ที่คาดว่าต้องใช้ ยังไม่ใช่การจองหรือเบิก — ช่างยืนยันและเบิกจริงอีกครั้งในขั้นตอนซ่อม</p>}
    </div>
  );
}

/** ค่าซ่อมที่ใช้เทียบเกณฑ์ 30% (ลำดับ: ค่าจริง > ราคาประเมินตอนอนุมัติ > ราคาประเมินตอนแจ้ง > ค่าอะไหล่)
 *  ซ่อมโดย กบค. = ค่าอะไหล่ + ค่าแรง + อื่น ๆ · ซ่อมอู่ภายนอก = ราคาตามใบเสนอราคา / ใบแจ้งหนี้ */
export const money = (t?: string) => { const n = Number((t ?? "").replace(/,/g, "")); return Number.isFinite(n) ? n : 0; };
export function usedPartsCost(j: Pick<RepairJob, "parts" | "post">) {
  return (j.parts?.lines ?? []).reduce((a, l) => a + (j.post?.used[l.partId] ?? l.qty) * partOf(l.partId).price, 0);
}
export function closeTotal(j: Pick<RepairJob, "parts" | "post" | "close">) {
  const c = j.close?.costs;
  return c ? usedPartsCost(j) + money(c.labor) + money(c.travel) + money(c.lodging) + money(c.other) : null;
}
export function jobCost(j: Pick<RepairJob, "external" | "estimate" | "estimateDetail" | "method" | "requestMode" | "parts" | "requestedParts" | "work" | "post" | "close">): { cost: number; basis: string } {
  if (j.external?.cost) return { cost: money(j.external.cost), basis: "ค่าใช้จ่ายจริงจากศูนย์บริการ/อู่" };
  const actual = closeTotal(j);
  if (actual != null) return { cost: actual, basis: "ค่าใช้จ่ายจริงในการซ่อม" };
  if (j.estimateDetail) return { cost: j.estimateDetail.total, basis: j.estimateDetail.method === "med" ? "ราคาประเมินค่าซ่อม (กบค.)" : j.estimateDetail.method === "ecd" ? "ราคาประเมินค่าซ่อม (กรย.)" : "ราคาประเมินจากใบเสนอราคา" };
  const garage = j.method ? j.method === "garage" : j.requestMode === "self";
  if (garage && j.estimate) return { cost: money(j.estimate), basis: "ราคาประเมินจากใบเสนอราคา" };
  const lines = [...(j.parts?.lines ?? j.requestedParts), ...(j.work?.extraResult ? [] : j.work?.extraParts ?? [])];
  return { cost: partTotals(lines).all, basis: j.parts ? "ค่าอะไหล่ที่เบิก" : "ค่าอะไหล่ที่เลือกไว้" };
}

/** ดึงมูลค่าสินทรัพย์ผ่าน ext.assetValue (RS-20 · EC-R35) — undefined = กำลังดึง/ช้า · ล้มเหลว/ไม่ทราบผล = เกณฑ์ 30% ตรวจไม่ได้ (ไม่บล็อกการอนุมัติ) */
export function useAssetValue(plate: string) {
  const ext = useExt();
  const [res, setRes] = useState<AssetResult | undefined>();
  const [tick, setTick] = useState(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    let live = true;
    setRes(undefined);
    setSlow(false);
    const t = setTimeout(() => { if (live) setSlow(true); }, 1500);
    ext.assetValue(plate).then((r) => { if (live && r) setRes(r); });
    return () => { live = false; clearTimeout(t); };
  }, [ext, plate, tick]);
  const retry = useCallback(() => setTick((t) => t + 1), []);
  return { res, slow, retry };
}

/** เตือนค่าซ่อมเกิน 30% ของราคาที่ได้มา (JO1 7.2.3.1 · มติ 23 พ.ย. 2569) — แสดงเมื่อเกินเท่านั้น · ไม่บล็อกการส่ง (pending: บล็อกหรือไม่)
 *  RS-20: ถ้าดึงมูลค่าสินทรัพย์ไม่สำเร็จ แสดง "ตรวจเกณฑ์ 30% ไม่ได้" แทน (ไม่เดาว่าเกินหรือไม่) */
export function CostAlert({ cost, basis, plate }: { cost: number; basis: string; plate: string }) {
  const { res, slow, retry } = useAssetValue(plate);
  if (!res) return !slow ? null : <Alert tone="info" title="กำลังดึงมูลค่าสินทรัพย์…">ตรวจเกณฑ์ {COST_LIMIT_PCT}% ได้เมื่อได้มูลค่าสินทรัพย์ · ไม่กระทบการทำรายการ</Alert>;
  if (res.outcome !== "ok") {
    const c = assetCheck(res);
    return (
      <Alert tone="warning" title={c.canCheck ? "" : c.badge}>
        <span className="flex flex-wrap items-center gap-3">
          <span>{res.outcome === "reject" ? NO_ASSET_VALUE : res.error.text} · ไม่บล็อกการอนุมัติ ตรวจเกณฑ์เองจากราคาที่ได้มา</span>
          {res.error.retryable && <Button variant="tertiaryBrand" size="sm" iconLeft="refresh" onClick={retry}>ดึงมูลค่าอีกครั้ง</Button>}
        </span>
      </Alert>
    );
  }
  const r = costRatio(cost, res.value);
  if (!r.over) return null;
  return (
    <Alert tone="warning" title={`ค่าซ่อมเกิน ${COST_LIMIT_PCT}% ของราคาที่ได้มา — ควรพิจารณาจำหน่ายทรัพย์สิน`}>
      {basis} {currency(r.cost)} บาท คิดเป็น {r.pct.toFixed(1)}% ของราคาที่ได้มา {currency(r.assetValue)} บาท · มูลค่าสินทรัพย์ ณ {res.at} (แหล่ง: {res.source === "sap" ? "SAP" : "ข้อมูลจำลอง"})
    </Alert>
  );
}

/** ใช้ในหน้ารายการ: เกินเกณฑ์ไหม + ข้อความ tooltip */
export function costFlag(j: RepairJob) {
  const c = jobCost(j);
  const r = costRatio(c.cost, vehicleOf(j.plate).assetValue);
  return r.over ? { ...r, basis: c.basis, text: `ค่าซ่อมเกิน ${COST_LIMIT_PCT}% ของราคาที่ได้มา (${r.pct.toFixed(1)}%) — ${c.basis} ${currency(r.cost)} บาท จากราคาที่ได้มา ${currency(r.assetValue)} บาท` } : null;
}
