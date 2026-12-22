"use client";
/** ขั้น 6 ปิดงาน (S14 · จอ OH2 / O.1–O.6) — ปรับตามบอร์ด refinement 0.1 / 0.2 ที่เจ้าของงานส่ง 16 พ.ย. 2569
 *  - ตัด "ข้อมูลการส่งมอบยานพาหนะ" (วันที่ส่งมอบยานพาหนะคืน · ผู้รับรถ ได้มาจากขั้น 5 แล้ว — เก็บค่าไว้ใน draft ไม่แสดง)
 *  - อะไหล่ 2 หมวด (ตัวรถ · เครื่องมือกล): Section header (ปุ่ม "นำเข้าไฟล์" เอาออก 16 พ.ย. 2569) · ตารางเดียว คอลัมน์
 *    ชื่ออะไหล่ (รหัสอะไหล่เป็นข้อความรอง) · ราคาต่อหน่วย · จำนวนที่ใช้ (Number input แก้ในแถว) · ราคารวมที่ใช้ · จำนวนที่คืน · ราคารวมที่คืน ·
 *    จำนวนอะไหล่เก่า (ข้อความ — แก้ใน modal 17 พ.ย. 2569) · หมายเหตุ (ข้อความ — แก้ใน modal ทุกแถว 16 พ.ย. 2569) · เมนู … แก้ไข / ลบ
 *  - "+ เพิ่มรายการ" ใต้ตาราง → Modal "เพิ่มอะไหล่ที่ใช้จริง" (ชื่ออะไหล่ · รหัสอะไหล่ (ถ้ามี) · จำนวนที่ใช้จริง · หน่วย · ราคาต่อหน่วย · หมายเหตุ (ถ้ามี))
 *    แก้ไข = modal เดิม prefill · ยังไม่มีรายการ = Empty state + ปุ่มเพิ่มอะไหล่
 *  - อะไหล่ที่เบิกจากคลัง (SMI) รวมในตารางตัวรถ (เดิมเป็นตาราง "คืนอะไหล่ที่เบิกจากคลัง" แยก) — จำนวนที่คืน = เบิก − ใช้
 *  component: Section header · Table Alternating fills · Number input · Text input · Row menu · Modal Form · Empty state/Data empty ·
 *    Toggle with description · Input dropdown · Alert Info · Secondary lg ย้อนกลับ · Primary lg ปิดงาน
 *  AC-S14 + toast แถว 23 24 25 26 · เงินทุกช่องผ่าน currency() */
import { usePrototypeFill } from "../../prototype/MockTools";
import { mockDate, mockPartForm, mockParts } from "../../prototype/fixtures";
import { useMemo, useState, type ReactNode } from "react";
import { currency } from "@rules/currency.mjs";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { DateField, parseThaiDate } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { ConfirmDialog, Modal } from "@ui/Modal";
import { NumberInput } from "@ui/NumberInput";
import { SectionHeader } from "@ui/PageHeader";
import { RowMenu } from "@ui/RowMenu";
import { SelectField } from "@ui/SelectField";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { Pill, StatusBadge } from "@ui/Badge";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { Toggle } from "@ui/Toggle";
import { PhotoStrip, PhotoUploader } from "../shared/PhotoUploader";
import { useLeaveGuard } from "../shared/useLeaveGuard";
import type { CloseOut, PartSource, PartUsed, Photo } from "../po/types";
import { notIssued } from "./requisition";
import { CancelLine, SMART_STATUS, type Ask } from "./PartsRequisition";
import { UNITS, WARRANTY_MAX_DAYS, costRows, estimateCompare, partReturned, warrantyEnd } from "./close";
import { WARRANTY_USUAL_MIN_DAYS, daysBetween } from "./warranty-alert.mjs";
import { Row } from "./StepAppointment";
import { MoneyField } from "../plan/VehicleModals";

export type CloseDraft = Omit<CloseOut, "closedAt" | "approval" | "returned">;
type Cat = "body" | "tools";
const CATS = [
  { k: "body", title: "อะไหล่ — ตัวรถ/เครื่องยนต์" },
  { k: "tools", title: "อะไหล่ — เครื่องจักรกล" },
] as const;
/** ที่มาของอะไหล่ (ข้อความรองใต้ชื่อ) — แถวที่มีที่มาแก้ชื่อ/รหัส/หน่วยไม่ได้ และลบไม่ได้ */
export const SOURCE_LABEL: Record<PartSource, string> = { smart: "คลัง Smart Inventory", spare: "คลังสำรอง", self: "ซื้อเอง" };
const partSub = (p: PartUsed) => [p.si ? p.si.matNo ?? undefined : p.code, p.source && SOURCE_LABEL[p.source]].filter(Boolean).join(" · ") || undefined;
const fixedRow = (p: PartUsed) => p.source === "smart" || p.source === "spare";
/** แถวที่เบิกจากคลัง (Smart Inventory · คลังสำรอง · ข้อมูลเดิม smi-) — feedback v2 30 พ.ย. 2569: แก้ได้แค่จำนวนที่ใช้ (≤ ที่เบิก) และหมายเหตุ · แถวคลังกรอกราคาเองได้ (D3 22/12) */
const storeRow = (p: PartUsed) => fixedRow(p) || p.withdrawn != null;
/** ปิดงานได้: ทุกแถวต้องมีราคา รวมแถวจากคลังและแถวจำนวนที่ใช้ 0 (MTD-790 AC-03/AC-10 · เจ้าของงาน 22/12/2569 ยืนยันยังบังคับ) */
const missingPrice = (p: PartUsed) => !p.price && !p.priceEntered;
const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(/,/g, "")));
const okNum = (s: string) => /^\d+(\.\d{1,2})?$/.test(s.replace(/,/g, "").trim());

/** ตารางอะไหล่ (บอร์ด 0.2) — onChange/onEdit/onRemove ไม่ส่ง = อ่านอย่างเดียว */
export function PartsTable({ label, parts, onChange, onEdit, onRemove, menu, limits, lead, rowEditable }: {
  label: string; parts: PartUsed[]; onChange?: (id: string, p: Partial<PartUsed>) => void; onEdit?: (p: PartUsed) => void; onRemove?: (p: PartUsed) => void;
  /** เมนูรายแถวแบบกำหนดเอง (ขั้น 3 เบิกเพิ่มระหว่างซ่อม) — ไม่มีรายการ = ไม่แสดงปุ่ม … ในแถวนั้น */
  menu?: (p: PartUsed) => { label: string; icon: string; danger?: boolean; onSelect: () => void }[];
  /** ขอบเขตจำนวนที่ใช้ (ขั้น 3: ต่ำสุด = ยอดที่เบิกแล้ว) — ไม่ส่ง = ตามยอดเบิก (ขั้น 6) */
  limits?: (p: PartUsed) => { min: number; max?: number };
  /** คอลัมน์แรกเพิ่ม (หน้ารายละเอียดแผน: ยานพาหนะ) */
  lead?: { head: string; width: number; cell: (p: PartUsed) => ReactNode };
  /** แก้จำนวนได้เฉพาะแถวที่ true (หน้ารายละเอียดแผน: คันที่กดซ่อมสำเร็จแล้วล็อก) — ไม่ส่ง = ทุกแถว */
  rowEditable?: (p: PartUsed) => boolean;
}) {
  const edit = !!onChange;
  const hasMenu = edit && !!(onEdit || onRemove || menu);
  return (
    /* เจ้าของงาน 17 พ.ย. 2569: fix ความกว้างคอลัมน์ ตารางตัวรถกับเครื่องมือกลจะได้ตรงกัน (ชื่ออะไหล่กว้างเท่ากันทุกตาราง) */
    <DataTable label={label} striped cols={[...(lead ? [lead.width] : []), ...(edit ? [240, 120, 210, 130, 100, 130, 130, 200, ...(hasMenu ? [64] : [])] : [240, 120, 120, 130, 100, 130, 130, 220])]}>
      <thead>
        <tr>
          {lead && <Th>{lead.head}</Th>}
          <Th>ชื่ออะไหล่</Th>
          <Th className="text-right">ราคาต่อหน่วย</Th>
          <Th>จำนวนที่ใช้</Th>
          <Th className="text-right">ราคารวมที่ใช้</Th>
          <Th className="text-right">จำนวนที่คืน</Th>
          <Th className="text-right">ราคารวมที่คืน</Th>
          <Th>จำนวนอะไหล่เก่า</Th>
          <Th>หมายเหตุ</Th>
          {hasMenu && <Th className="w-16"><span className="sr-only">จัดการ</span></Th>}
        </tr>
      </thead>
      <tbody>
        {parts.map((p) => {
          const back = partReturned(p);
          return (
            <tr key={p.id}>
              {lead && <Td>{lead.cell(p)}</Td>}
              <Td className="whitespace-normal">
                {/* เจ้าของงาน 16 พ.ย. 2569: ข้อความรอง = รหัสอะไหล่ เท่านั้น · ไม่มีรหัส = ไม่แสดงบรรทัดรอง */}
                <CellStack main={p.name} sub={partSub(p)} />
              </Td>
              <Td className="text-right tabular-nums">{missingPrice(p) ? <StatusBadge tone="error">ยังไม่ระบุ</StatusBadge> : currency(p.price)}</Td>
              <Td>
                {/* เจ้าของงาน 16 พ.ย. 2569: หน่วยอยู่ข้างหลังช่อง Number input (นอกกล่อง)
                    20 พ.ย. 2569: ช่องกว้างไม่เท่ากันเพราะหน่วยยาวไม่เท่ากัน (เมตร/กล่อง) บีบช่อง ⇒ ช่องไม่หด + คอลัมน์ 190 → 210 */}
                {edit && (!rowEditable || rowEditable(p)) ? (
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <NumberInput label={`จำนวนที่ใช้ ${p.name}`} min={limits ? limits(p).min : 0} max={limits ? limits(p).max : p.withdrawn} value={p.qty} onChange={(v) => onChange!(p.id, { qty: v })} className="shrink-0" />
                    <span className="text-md text-gray-600">{p.unit}</span>
                  </span>
                ) : (
                  <span className="whitespace-nowrap tabular-nums">{`${p.qty.toLocaleString()} ${p.unit}`}</span>
                )}
              </Td>
              <Td className="text-right tabular-nums">{currency(p.qty * p.price)}</Td>
              <Td className="text-right tabular-nums">{back.toLocaleString()}</Td>
              <Td className="text-right tabular-nums">{currency(back * p.price)}</Td>
              {/* เจ้าของงาน 17 พ.ย. 2569: จำนวนอะไหล่เก่าไม่ต้องเป็น input ในแถว — แสดงตัวเลข แก้ผ่านเมนู แก้ไข → modal */}
              <Td className="tabular-nums">{(p.oldQty ?? 0).toLocaleString() /* ไม่ใส่หน่วย (เจ้าของงาน 17 พ.ย. 2569) */}</Td>
              <Td className="min-w-48 whitespace-normal">
                {/* เจ้าของงาน 16 พ.ย. 2569: หมายเหตุไม่ต้องเป็นช่อง input ในแถว (แทนโน้ตบอร์ด "case SMI กรอกในแถว") — แก้ผ่านเมนู แก้ไข → modal */}
                {p.remark || "-"}
              </Td>
              {hasMenu && (() => {
                const items = [
                  ...(onEdit ? [{ label: "แก้ไข", icon: "edit", onSelect: () => onEdit(p) }] : []),
                  ...(onRemove && !fixedRow(p) ? [{ label: "ลบ", icon: "delete", onSelect: () => onRemove(p) }] : []),
                  ...(menu ? menu(p) : []),
                ];
                return <Td>{items.length > 0 && <RowMenu label={`จัดการ ${p.name}`} items={items} />}</Td>;
              })()}
            </tr>
          );
        })}
      </tbody>
    </DataTable>
  );
}

export function CostTable({ c }: { c: Pick<CloseOut, "body" | "tools" | "labor" | "other"> }) {
  const rows = costRows(c);
  return (
    <DataTable label="สรุปค่าใช้จ่าย" striped>
      <thead>
        <tr>
          <Th>รายการค่าใช้จ่าย</Th>
          <Th className="text-right">จำนวนเงิน (บาท)</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, v], i) => (
          <tr key={k}>
            <Td className={i === rows.length - 1 ? "font-semibold" : undefined}>{k}</Td>
            <Td className={`text-right tabular-nums ${i === rows.length - 1 ? "font-semibold" : ""}`}>{currency(v)}</Td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

/** เทียบราคาประเมิน Overhaul กับค่าใช้จ่ายจริง (A4 · EC-79 · กฟภ. 18 ธ.ค. 2569) — แสดงอย่างเดียว ไม่เตือน ไม่บล็อก สีปกติ */
export function EstimateCompareBox({ estimate, total }: { estimate?: number | null; total: number }) {
  const r = estimateCompare(estimate, total);
  const rows: Array<[string, string]> = [
    ["ราคาประเมิน Overhaul", r.hasEstimate ? `${currency(r.estimate)} บาท` : "ยังไม่ระบุราคาประเมิน"],
    ["ค่าใช้จ่ายจริง", `${currency(r.total)} บาท`],
    ["ส่วนต่าง (%)", r.diffPercent === null ? "—" : `${r.diffPercent > 0 ? "+" : ""}${currency(r.diffPercent)}%`],
  ];
  return (
    <dl aria-label="เทียบราคาประเมินกับค่าใช้จ่ายจริง" className="flex flex-col gap-4 rounded-lg bg-gray-50 p-6">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-start justify-between gap-6">
          <dt className="text-md text-black">{k}</dt>
          <dd className="shrink-0 text-md text-black tabular-nums">{v}</dd>
        </div>
      ))}
      <div><dd className="text-sm text-gray-600">(ไม่รวม VAT)</dd></div>
    </dl>
  );
}

export function WarrantyRows({ w }: { w: CloseOut["warranty"] }) {
  return <>
    {w.on ? (
    <Row items={[["วันเริ่มรับประกัน", w.start], ["จำนวนวันที่รับประกัน", w.days ? `${w.days} วัน` : ""], ["วันหมดอายุประกัน", warrantyEnd(w.start, w.days)], ["แจ้งเตือนก่อนหมด", "30 วัน (กบค., กรย. และหน่วยงานเจ้าของยานพาหนะ) · 15 วัน (กบค., กรย. และหน่วยงานเจ้าของยานพาหนะ)"]]} />
  ) : (
    <Row items={[["การรับประกันงานซ่อม", "ไม่มี"], ["แจ้งเตือนก่อนหมด", "ไม่แจ้งเตือน"]]} />
    )}
    {w.note?.trim() && <Row items={[["หมายเหตุ", <span className="whitespace-pre-wrap">{w.note}</span>]]} />}
  </>;
}

type PartForm = { id?: string; cat: Cat; name: string; code: string; qty: string; unit: string; price: string; oldQty: string; remark: string; /** จำนวนที่เบิกมา (แถวจากคลัง) */ max?: number };
const blankPart = (cat: Cat): PartForm => ({ cat, name: "", code: "", qty: "", unit: "", price: "", oldQty: "", remark: "" });

/** Modal "เพิ่มอะไหล่ที่ใช้จริง" (บอร์ด 0.2) + ราคา + หมายเหตุ (โน้ต "เพิ่ม ราคา · ลบได้ · แก้ได้" · "เพิ่มหมายเหตุใน modal นี้ด้วย") */
function PartModal({ form, onClose, onSave }: { form: PartForm | null; onClose: () => void; onSave: (f: PartForm) => void }) {
  const [f, setF] = useState<PartForm | null>(form);
  const [err, setErr] = useState<Record<string, string>>({});
  /* ปุ่ม Mock ขณะ modal เปิด = เติมช่องใน modal (ครบ / ไม่ครบ / ค่าไม่ผ่าน) — ไม่บันทึกเอง */
  usePrototypeFill((mode) => {
    setF((x) => (x ? { ...x, ...(x.id?.startsWith("smi-") ? { qty: mode === "ready" ? x.qty : mode === "missing" ? "" : "0", remark: mode === "ready" ? "ใช้ไม่หมด คืนคลัง" : "" } : mockPartForm(mode)) } : x));
    setErr({});
  }, !!form);
  if (!form || !f) return null;
  /* แถวจากคลัง (smi- ข้อมูลเดิม · si- ตามข้อมูล Smart Inventory 25 พ.ย. 2569) ล็อกชื่อ/รหัส/หน่วย */
  const smi = !!f.id && (f.id.startsWith("smi-") || f.id.startsWith("si-") || f.max != null);
  /* feedback v2 30 พ.ย. 2569: แถวจากคลังทั้ง 2 แก้ได้แค่จำนวนที่ใช้ (≤ จำนวนที่เบิกมา) และหมายเหตุ — ราคา · อะไหล่เก่า ล็อก */
  const overMax = smi && f.max != null && Number(f.qty) > f.max;
  const set = (p: Partial<PartForm>, k?: string) => { setF({ ...f, ...p }); if (k) setErr((e) => ({ ...e, [k]: "" })); };
  function save() {
    const e: Record<string, string> = {
      name: f!.name.trim() ? "" : "กรุณาระบุชื่ออะไหล่",
      qty: smi
        ? /^\d+$/.test(f!.qty.trim()) && Number(f!.qty) >= 0 ? (overMax ? `จำนวนที่ใช้ต้องไม่เกินจำนวนที่เบิกมา (${f!.max!.toLocaleString()} ${f!.unit})` : "") : "กรุณาระบุจำนวนที่ใช้เป็นจำนวนเต็มตั้งแต่ 0"
        : /^\d+$/.test(f!.qty.trim()) && Number(f!.qty) >= 1 ? "" : "กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 1",
      unit: f!.unit ? "" : "กรุณาเลือกหน่วย",
      price: okNum(f!.price) ? "" : "กรุณาระบุราคาต่อหน่วย",
    };
    setErr(e);
    if (!Object.values(e).some(Boolean)) onSave(f!);
  }
  return (
    <Modal open title={f.id ? "แก้ไขอะไหล่ที่ใช้จริง" : "เพิ่มอะไหล่ที่ใช้จริง"} confirmLabel={f.id ? "บันทึก" : "เพิ่ม"} onClose={onClose} onConfirm={save}
      confirmDisabled={!f.name.trim() || !f.qty.trim() || !f.unit || !f.price.trim()} /* กติกาเจ้าของงาน 25 พ.ย. 2569: ช่องบังคับยังไม่ครบ = ปุ่มหลักกดไม่ได้ */>
      <div className="flex flex-col gap-4">
        {/* เจ้าของงาน 30 พ.ย. 2569: ไม่มีช่องเลือกหมวดใน modal — เปิดจากปุ่มเพิ่มของแต่ละหมวดอยู่แล้ว · ย้ายหมวดใช้เมนู … "ย้ายไป…" */}
        <TextField label="ชื่ออะไหล่" placeholder="ระบุชื่ออะไหล่" readOnly={smi} value={f.name} onChange={(e) => set({ name: e.target.value }, "name")} error={err.name || undefined} />
        <TextField label="รหัสอะไหล่" optional placeholder="ระบุรหัสอะไหล่" readOnly={smi} value={f.code} onChange={(e) => set({ code: e.target.value })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="จำนวนที่ใช้จริง" inputMode="numeric" placeholder="0" value={f.qty} onChange={(e) => {
            /* เกินจำนวนที่เบิก → ล็อกเป็นจำนวนที่เบิกทันที (เจ้าของงาน 04/12/2569 · MTD-790 AC-07) */
            const v = e.target.value;
            set({ qty: smi && f.max != null && /^\d+$/.test(v.trim()) && Number(v) > f.max ? String(f.max) : v }, "qty");
          }} error={err.qty || (overMax ? `จำนวนที่ใช้ต้องไม่เกินจำนวนที่เบิกมา (${f.max!.toLocaleString()} ${f.unit})` : undefined)} helper={smi && f.max != null && !overMax && !err.qty ? `เบิกมา ${f.max.toLocaleString()} ${f.unit}` : undefined} />
          {/* เจ้าของงาน 16 พ.ย. 2569: แก้ไขแล้วแก้หน่วยได้ (รวมอะไหล่เบิกคลัง) */}
          <SelectField label="หน่วย" placeholder="เลือกหน่วย" disabled={smi} value={f.unit} onChange={(e) => set({ unit: e.target.value }, "unit")} options={(smi && f.unit && !UNITS.includes(f.unit) ? [f.unit, ...UNITS] : UNITS).map((u) => ({ value: u, label: u }))} error={err.unit || undefined} />
        </div>
        {/* จำนวนอะไหล่เก่าย้ายมากรอกใน modal (17 พ.ย. 2569) · ไม่บังคับ ว่าง = 0 */}
        <TextField label="จำนวนอะไหล่เก่า" optional inputMode="numeric" placeholder="0" readOnly={smi} value={f.oldQty} onChange={(e) => set({ oldQty: e.target.value.replace(/\D/g, "") })} />
        {/* เจ้าของงาน 16 พ.ย. 2569: ช่องเงินทุกช่องใช้รูปแบบเงิน — พิมพ์แล้วใส่จุลภาค · ออกจากช่องเติม .00 (MoneyField · T12) */}
        {/* เจ้าของงาน 22 ธ.ค. 2569 (D3): ไม่ใช้ข้อความให้เฉลี่ยราคา · ขั้น 6 แยกแถว Smart Inventory กับแถว "ซื้อเอง" (closeParts) แล้วกรอกราคาของแถวซื้อเองเอง · แถวจากคลังกรอกราคาเองได้ แต่ปิดงานยังบังคับราคา */}
        <MoneyField label="ราคาต่อหน่วย (บาท)" placeholder="0.00" value={f.price} onChange={(v) => set({ price: v }, "price")} error={err.price || undefined} />
        <TextArea label="หมายเหตุ" optional placeholder="ระบุหมายเหตุ" rows={3} value={f.remark} onChange={(e) => set({ remark: e.target.value })} />
      </div>
    </Modal>
  );
}

export function StepClose({
  close, defaults, readOnly, onBack, onClose, onNotify, canCancel, onCancelLine, returned, beforePhotos, afterPhotos, estimate,
}: {
  /** ราคาประเมิน Overhaul ของยานพาหนะ (vehicle.overhaulEstimate · null = ยังไม่ระบุ) */
  estimate?: number | null;
  /** รูปสภาพยานพาหนะก่อน Overhaul จากขั้น 2 (อ่านอย่างเดียวที่ขั้น 6 · ส่งกลับแก้ไข = แก้ที่ขั้น 7 · A11 AC-03 เจ้าของงาน 22/12/2569 ตอบ ก · feedback รีวิว กฟภ. 18 ธ.ค. 2569 A11) */
  beforePhotos?: Photo[];
  /** รูปหลัง Overhaul จากขั้น 4 ตรวจรับงาน (อ่านอย่างเดียว · A11 เจ้าของงาน 22/12/2569: ขั้น 6 ต้องมีทั้งรูปก่อนและหลัง) */
  afterPhotos?: Photo[];
  /** ส่งกลับแก้ไข: รูปภาพ/เอกสารจากขั้นอื่น (กรอกในขั้น 6 ไม่ได้) แสดงแบบอ่าน + ปุ่ม "แก้ไข" — เจ้าของงาน 27 พ.ย. 2569 */
  /** ผู้อนุมัติส่งกลับแก้ไข (ทาง A · เจ้าของงาน 27 พ.ย. 2569) → แก้ขั้นปิดงานได้อีกครั้ง แล้วส่งอนุมัติใหม่ที่ขั้น 7
   *  เจ้าของงาน 29 พ.ย. 2569: อะไหล่ต้องแก้ได้ — จำนวนที่ใช้ · แก้ไข/ลบ · ย้ายหมวด · เพิ่มรายการ ทั้ง 2 หมวด (ตารางเดียวกับตอนปิดงานครั้งแรก) */
  returned?: { reason: string; at: string; by: string; editedAt?: string };
  /** ยกเลิกรายการเบิกที่ยังรอเบิกจากคลังได้ไหม (guid ของแถว) */
  canCancel?: (guid: string) => boolean;
  onCancelLine?: (guid: string, reason: string) => Promise<boolean>;
  close?: CloseOut;
  /** ค่าตั้งต้นเมื่อยังไม่เคยกรอก (วันที่/ผู้รับรถจากขั้น 5 · วันเริ่มประกัน = วันนี้ · อะไหล่ที่เบิกจากคลังในตารางตัวรถ) */
  defaults: CloseDraft;
  readOnly?: boolean;
  onBack: () => void;
  onClose: (d: CloseDraft) => Promise<boolean>;
  onNotify: (msg: string, tone?: "success" | "error" | "info" | "warning", description?: string) => void;
}) {
  const init = useMemo<CloseDraft>(() => (close ? { ...close } : defaults), [close, defaults]);
  const [d, setD] = useState<CloseDraft>(init);
  const [labor, setLabor] = useState(init.labor != null ? currency(init.labor) : "");
  const [other, setOther] = useState(init.other != null ? currency(init.other) : "");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<PartForm | null>(null);
  const [askIssued, setAskIssued] = useState(false);
  const [askCancel, setAskCancel] = useState<Ask | null>(null);
  const cancellable = (p: PartUsed) => !readOnly && !!p.si && !!canCancel?.(p.si.guid) && !!onCancelLine;
  /** ยกเลิกแล้ว: เอาแถวของรายการเบิกนั้นออก (รวมแถว "ซื้อเอง" ของบรรทัดเดียวกัน) */
  const askCancelLine = (p: PartUsed) => setAskCancel({
    title: "ยกเลิกรายการเบิก",
    description: `${p.name} · ${p.qty.toLocaleString()} ${p.unit}`,
    run: async (reason) => {
      if (!p.si || !onCancelLine || !(await onCancelLine(p.si.guid, reason))) return false;
      const drop = (list: PartUsed[] = []) => list.filter((r) => r.si?.guid !== p.si!.guid && r.id !== `self-${p.si!.guid}`);
      setD((x) => ({ ...x, body: drop(x.body), tools: drop(x.tools), unassigned: drop(x.unassigned) }));
      return true;
    },
  });
  /* ปุ่ม Mock (16 พ.ย. 2569 เติมเรื่องอะไหล่ด้วย):
     ครบ = อะไหล่เบิกคลังใช้ไม่หมด 1 รายการ (มีคืน + หมายเหตุ) + อะไหล่กรอกเอง 3 รายการ (รหัส · อะไหล่เก่า · หมายเหตุ) + เครื่องมือกล 1 รายการ · ค่าแรง · ประกัน 360 วัน
     ไม่ครบ = ไม่มีอะไหล่ทั้ง 2 หมวด + ไม่มีค่าแรง/ระยะประกัน · บันทึกไม่สำเร็จ = ข้อมูลครบแต่ server ตอบ 500 (marker "error") */
  usePrototypeFill((mode) => {
    const mk = mockParts();
    const smi = [...defaults.body, ...(defaults.unassigned ?? [])].filter((p) => p.withdrawn != null).map((p, i) => (i === 0 && p.withdrawn! > 1 ? { ...p, qty: p.withdrawn! - 1, oldQty: p.withdrawn! - 1, remark: "ใช้ไม่หมด คืนคลัง 1" } : { ...p, oldQty: p.qty }));
    setD({
      ...d,
      receiver: mode === "error" ? "error" : defaults.receiver,
      unassigned: mode === "missing" ? defaults.unassigned : [],
      body: mode === "missing" ? [] : [...smi, ...mk.body],
      tools: mode === "missing" ? [] : mk.tools,
      warranty: { on: true, start: mockDate(), days: mode === "missing" ? null : 360 },
    });
    setLabor(mode === "missing" ? "" : "28,500.00"); setOther(mode === "missing" ? "" : "3,200.00"); setErr({});
  }, !readOnly && !busy && !modal);
  const draft: CloseDraft = { ...d, labor: okNum(labor) ? num(labor) : null, other: okNum(other) ? num(other) : null };
  const dirty = !readOnly && JSON.stringify(draft) !== JSON.stringify(init);
  const { requestLeave, runSave, dialog } = useLeaveGuard(dirty, onBack);
  const end = warrantyEnd(d.warranty.start, d.warranty.days);
  const endDate = end ? parseThaiDate(end) : null;
  /** วันที่ประกันเหลือ ณ วันปิดงาน (วันนี้) · ยังไม่เลือกวันเริ่ม = ใช้จำนวนวันที่กรอก (นับจากวันนี้) */
  const warrantyLeft = endDate ? daysBetween(new Date(), endDate) : d.warranty.days ?? null;

  if (readOnly && close) {
    return (
      <>
        {close.workPerformed?.trim() && <TextArea label="รายละเอียดงานที่ดำเนินการ" value={close.workPerformed} readOnly />}
        {/* ตัดผู้อนุมัติ (Refinement 9/11/2026) — ไม่มีข้อความรอ ผบช. */}
        {/* เจ้าของงาน 17 พ.ย. 2569: ไม่ใส่ Alert info (เดิม "บันทึกปิดงานแล้ว …") */}
        <section className="flex flex-col gap-4">
          <SectionHeader title="รูปสภาพยานพาหนะก่อน Overhaul" />
          <PhotoStrip label="รูปสภาพยานพาหนะก่อน Overhaul" photos={beforePhotos ?? []} />
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeader title="รูปสภาพยานพาหนะหลัง Overhaul" />
          <PhotoStrip label="รูปสภาพยานพาหนะหลัง Overhaul" photos={afterPhotos ?? []} />
        </section>
        {CATS.map((c) => (
          <section key={c.k} className="flex flex-col gap-4">
            <SectionHeader title={c.title} />
            {close[c.k].length ? <PartsTable label={c.title} parts={close[c.k]} /> : <p className="text-md text-gray-600">ไม่มีอะไหล่หมวดนี้</p>}
          </section>
        ))}
        <section className="flex flex-col gap-4">
          <SectionHeader title="ค่าใช้จ่ายในการดำเนินการ Overhaul" />
          <CostTable c={close} />
          <EstimateCompareBox estimate={estimate} total={costRows(close).at(-1)![1]} />
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeader title="การรับประกันงานซ่อม" />
          <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
            <WarrantyRows w={close.warranty} />
          </dl>
        </section>
        <div className="flex justify-start">
          <Button variant="secondary" size="lg" onClick={onBack}>
            ย้อนกลับ
          </Button>
        </div>
      </>
    );
  }

  const patchPart = (cat: Cat, id: string, p: Partial<PartUsed>) => setD((x) => ({ ...x, [cat]: x[cat].map((r) => (r.id === id ? { ...r, ...p } : r)) }));
  function savePart(f: PartForm) {
    const row: PartUsed = { id: f.id ?? `pt-${Date.now()}`, name: f.name.trim(), code: f.code.trim() || undefined, qty: Number(f.qty), unit: f.unit, price: num(f.price) ?? 0, priceEntered: true, oldQty: f.oldQty ? Number(f.oldQty) : 0, remark: f.remark.trim() };
    setD((x) => {
      const old = x[f.cat].find((r) => r.id === row.id);
      const keep = (o: PartUsed): PartUsed => (storeRow(o) ? { ...o, qty: Math.min(row.qty, o.withdrawn ?? row.qty), price: row.price, priceEntered: true, remark: row.remark } : { ...o, ...row, withdrawn: o.withdrawn, source: o.source, si: o.si });
      if (!old) return { ...x, [f.cat]: [...x[f.cat], row] };
      return { ...x, [f.cat]: x[f.cat].map((r) => (r.id === row.id ? keep(old) : r)) };
    });
    setErr((x) => ({ ...x, parts: "" }));
    onNotify(f.id ? "แก้ไขอะไหล่สำเร็จ" : "เพิ่มอะไหล่สำเร็จ");
    setModal(null);
  }
  const openEdit = (cat: Cat, p: PartUsed) => setModal({ id: p.id, cat, name: p.name, code: p.code ?? "", qty: String(p.qty), unit: storeRow(p) || UNITS.includes(p.unit) ? p.unit : "", price: missingPrice(p) ? "" : currency(p.price), oldQty: p.oldQty ? String(p.oldQty) : "", remark: p.remark ?? "", ...(storeRow(p) ? { max: returned ? p.qty : p.withdrawn ?? p.qty } : {}) });
  const daysError = () => (!d.warranty.on ? "" : !d.warranty.days ? "กรุณาระบุจำนวนวันที่รับประกัน" : d.warranty.days > WARRANTY_MAX_DAYS ? `จำนวนวันที่รับประกันต้องไม่เกิน ${WARRANTY_MAX_DAYS.toLocaleString()} วัน` : "");
  function validate(): boolean {
    const e: Record<string, string> = {
      parts: [...d.body, ...d.tools].some((p) => p.qty > 0) ? "" : "กรุณาระบุอะไหล่ที่ใช้อย่างน้อย 1 รายการ",
      /* 25 พ.ย. 2569 ตามข้อมูล Smart Inventory: ต้องระบุหมวดครบ · ทุกแถวมีราคา · รายการเบิกต้องเบิกจ่ายสำเร็จแล้ว */
      unassigned: d.unassigned?.length ? `กรุณาระบุหมวดของอะไหล่ที่เบิกอีก ${d.unassigned.length} รายการ` : "",
      price: [...d.body, ...d.tools].some(missingPrice) ? "กรุณาระบุราคาต่อหน่วยของอะไหล่ให้ครบ (เมนู … → แก้ไข)" : "",
      labor: !labor.trim() ? "กรุณาระบุค่าแรง" : okNum(labor) ? ((num(labor) ?? 0) > 0 ? "" : "กรุณาระบุค่าแรงมากกว่า 0 บาท") : "กรุณาระบุจำนวนเงินเป็นตัวเลข",
      other: other.trim() && !okNum(other) ? "กรุณาระบุจำนวนเงินเป็นตัวเลข" : "",
      start: d.warranty.on && !parseThaiDate(d.warranty.start) ? "กรุณาเลือกวันเริ่มรับประกัน" : "",
      /* เจ้าของงาน 20 พ.ย. 2569 "ขอแบบ uat": 0 วัน = ยังไม่ระบุ ขึ้นข้อความเดียวกับช่องว่าง (เลข 0 ค้างในช่อง) — EC-53 */
      days: daysError(),
    };
    setErr((x) => ({ ...x, ...e }));
    return !Object.values(e).some(Boolean);
  }

  const assign = (p: PartUsed, cat: Cat) => {
    setD((x) => ({ ...x, unassigned: (x.unassigned ?? []).filter((r) => r.id !== p.id), [cat]: [...x[cat], p] }));
    setErr((x) => ({ ...x, unassigned: "", parts: "" }));
  };
  const moveTo = (from: Cat, p: PartUsed) => {
    const to: Cat = from === "body" ? "tools" : "body";
    setD((x) => ({ ...x, [from]: x[from].filter((r) => r.id !== p.id), [to]: [...x[to], p] }));
  };
  const waiting = notIssued([...d.body, ...d.tools, ...(d.unassigned ?? [])]);
  async function submitClose() {
    setBusy(true);
    await runSave(() => onClose(draft), () => false);
    setBusy(false);
  }
  const unassignedSection = d.unassigned?.length ? (
    <section className="flex flex-col gap-4" aria-label="อะไหล่ที่เบิก — รอระบุหมวด">
      <SectionHeader title="อะไหล่ที่เบิก — รอระบุหมวด" badge={<Pill tone="warning">{d.unassigned.length} รายการ</Pill>} />
      <p className="-mt-2 text-sm text-gray-600">เลือกหมวดให้ทุกรายการก่อนปิดงาน</p>
      {err.unassigned && <p role="alert" className="text-sm text-error-600">{err.unassigned}</p>}
      {/* feedback v2 1 ธ.ค. 2569: โครงเดียวกับตารางอะไหล่แยกหมวด/ตารางขั้น 3 — ชื่ออะไหล่ (รหัส · คลัง) → ราคาต่อหน่วย → จำนวนที่เบิก · ราคารวมที่เบิก (เดิมมีคอลัมน์ "ที่มา" แยก) */}
      <DataTable label="อะไหล่ที่เบิก รอระบุหมวด" striped cols={[280, 120, 200, 140, 170, 320]}>
        <thead><tr><Th>ชื่ออะไหล่</Th><Th className="text-right">ราคาต่อหน่วย</Th><Th>จำนวนที่เบิก</Th><Th className="text-right">ราคารวมที่เบิก</Th><Th>สถานะ</Th><Th>ระบุหมวด</Th></tr></thead>
        <tbody>{d.unassigned.map((p) => (
          <tr key={p.id}>
            <Td className="whitespace-normal"><CellStack main={p.name} sub={[p.si ? p.si.matNo ?? "ไม่มีรหัสพัสดุ" : p.code, p.source && SOURCE_LABEL[p.source]].filter(Boolean).join(" · ") || undefined} /></Td>
            <Td className="text-right tabular-nums">{p.price || storeRow(p) ? currency(p.price) : <StatusBadge tone="error">ยังไม่ระบุ</StatusBadge> /* แถวจากคลังไม่มีราคา = 0.00 · ซื้อเอง = ต้องกรอกราคา */}</Td>
            <Td className="tabular-nums">
              {`${p.qty.toLocaleString()} ${p.unit}`}
              {/* เจ้าของงาน 1 ธ.ค. 2569: ไม่แสดงบรรทัด "จากสต็อก n · Smart Inventory จัดซื้อ n" ในตารางรอระบุหมวด */}
            </Td>
            <Td className="text-right tabular-nums">{currency(p.qty * p.price)}</Td>
            <Td>{p.source === "spare" ? <Pill tone={SMART_STATUS.COMPLETED.tone}>{SMART_STATUS.COMPLETED.label}</Pill> /* คลังสำรอง: ชื่อสถานะเดียวกับขั้น 3 (MTD-790 AC-01 · 08/12/2569) */ : p.si ? <Pill tone={SMART_STATUS[p.si.status]?.tone ?? "gray"}>{SMART_STATUS[p.si.status]?.label ?? "ไม่ทราบสถานะ"}</Pill> : "-"}</Td>
            <Td>
              <span className="flex flex-wrap items-center gap-2">
                {CATS.map((c) => <Button key={c.k} variant="secondary" size="sm" onClick={() => assign(p, c.k)}>{c.k === "body" ? "ตัวรถ/เครื่องยนต์" : "เครื่องจักรกล"}</Button>)}
                {cancellable(p) && <RowMenu label={`จัดการ ${p.name}`} items={[{ label: "ยกเลิกรายการเบิก", icon: "block", danger: true, onSelect: () => askCancelLine(p) }]} />}
              </span>
            </Td>
          </tr>
        ))}</tbody>
      </DataTable>
    </section>
  ) : null;

  const partsSection = (c: (typeof CATS)[number]): ReactNode => (
    <section key={c.k} className="flex flex-col gap-4">
      {/* เจ้าของงาน 16 พ.ย. 2569: เอาปุ่ม "นำเข้าไฟล์" ออก — เพิ่มอะไหล่ทีละรายการผ่าน modal เท่านั้น */}
      <SectionHeader title={c.title} />
      {d[c.k].length ? (
        <>
          <PartsTable label={c.title} parts={d[c.k]} limits={(part) => ({ min: 0, max: returned ? part.qty : part.withdrawn })} onChange={(id, p) => patchPart(c.k, id, p)} onEdit={(p) => openEdit(c.k, p)} onRemove={(p) => setD((prev) => ({ ...prev, [c.k]: prev[c.k].filter((x) => x.id !== p.id) }))}
            menu={(p) => [
              /* เจ้าของงาน 29 พ.ย. 2569: ย้ายหมวดได้ทุกแถว (เดิมเฉพาะแถวที่เบิกจากคลัง) */
              { label: `ย้ายไป${c.k === "body" ? "เครื่องจักรกล" : "ตัวรถ/เครื่องยนต์"}`, icon: "swap_horiz", onSelect: () => moveTo(c.k, p) },
              ...(cancellable(p) ? [{ label: "ยกเลิกรายการเบิก", icon: "block", danger: true, onSelect: () => askCancelLine(p) }] : []),
            ]} />
          <div>
            <Button variant="secondary" iconLeft="add" onClick={() => setModal(blankPart(c.k))}>
              เพิ่มรายการ
            </Button>
          </div>
        </>
      ) : (
        /* บอร์ด 0.1: Empty state ในกรอบ — ต้องมีอย่างน้อย 1 รายการรวมทั้ง 2 หมวด */
        <div className="rounded-lg border border-gray-200">
          <EmptyState
            kind="data-empty"
            title="ยังไม่ได้ระบุอะไหล่ที่ใช้"
            description="เพิ่มทีละรายการ — ต้องมีอย่างน้อย 1 รายการจึงปิดงานได้"
            action={
              <Button variant="secondary" iconLeft="add" onClick={() => setModal(blankPart(c.k))}>
                เพิ่มอะไหล่
              </Button>
            }
          />
        </div>
      )}
    </section>
  );

  return (
    <>
      {returned && !returned.editedAt /* เจ้าของงาน 2 ธ.ค. 2569: กด "บันทึกการแก้ไข" แล้ว Alert หาย */ && (
        /* เจ้าของงาน 2 ธ.ค. 2569: ผลการพิจารณาปิดงานรายงานที่ Alert ขั้น 6 ที่เดียว (ขั้น 7 ไม่มีส่วนผลการพิจารณาแล้ว) */
        <Alert tone="warning" title="ผู้อนุมัติส่งกลับแก้ไข">
          <span className="block">เหตุผล: {returned.reason}</span>
          <span className="block">ส่งกลับโดย {returned.by} · {returned.at}</span>        </Alert>
      )}
      {/* เจ้าของงาน 25 พ.ย. 2569: รายละเอียดงานที่ดำเนินการอยู่บนสุดของขั้นปิดงาน · รายการซ่อมบำรุงเครื่องจักรย้ายไปแท็บตารางบำรุงรักษาของยานพาหนะ */}
      <section className="flex flex-col gap-4">
        <SectionHeader title="รายละเอียดงานที่ดำเนินการ" />
        <TextArea label="สรุปงานซ่อมบำรุง" optional placeholder="ระบุงานซ่อมบำรุงที่ดำเนินการ" value={d.workPerformed ?? ""} onChange={(e) => setD({ ...d, workPerformed: e.target.value })} />
      </section>
      <section className="flex flex-col gap-4">
        <SectionHeader title="รูปสภาพยานพาหนะก่อน Overhaul" />
        <PhotoStrip label="รูปสภาพยานพาหนะก่อน Overhaul" photos={beforePhotos ?? []} />
      </section>
      <section className="flex flex-col gap-4">
        <SectionHeader title="รูปสภาพยานพาหนะหลัง Overhaul" />
        <PhotoStrip label="รูปสภาพยานพาหนะหลัง Overhaul" photos={afterPhotos ?? []} />
      </section>
      {/* ตัด Alert (18 พ.ย. 2569) → ข้อความ error แบบช่องกรอก */}
      {unassignedSection}
      {err.parts && <p className="text-sm text-error-600" role="alert">{err.parts} เพิ่มอะไหล่ในหมวดใดหมวดหนึ่งอย่างน้อย 1 รายการ</p>}
      {err.price && <p className="text-sm text-error-600" role="alert">{err.price}</p>}
      {err.issued && <p className="text-sm text-error-600" role="alert">{err.issued}</p>}
      {CATS.map(partsSection)}
      <section className="flex flex-col gap-4">
        <SectionHeader title="ค่าใช้จ่ายในการดำเนินการ Overhaul" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* ช่องเงิน: จุลภาคระหว่างพิมพ์ · blur เติม .00 (MoneyField) — เจ้าของงาน 16 พ.ย. 2569 */}
          <MoneyField label="ค่าแรง (บาท)" placeholder="0.00" value={labor} onChange={(v) => { setLabor(v); setErr((x) => ({ ...x, labor: "" })); }} error={err.labor || (labor.trim() && num(labor) === 0 ? "กรุณาระบุค่าแรงมากกว่า 0 บาท" : undefined)} />
          <MoneyField label="ค่าใช้จ่ายอื่น ๆ (บาท)" optional placeholder="0.00" value={other} onChange={(v) => { setOther(v); setErr((x) => ({ ...x, other: "" })); }} error={err.other || undefined} />
        </div>
        <CostTable c={draft} />
        <EstimateCompareBox estimate={estimate} total={costRows(draft).at(-1)![1]} />
      </section>
      <section className="flex flex-col gap-4">
        <SectionHeader title="การรับประกันงานซ่อม" />
        <Toggle checked={d.warranty.on} onChange={(on) => setD({ ...d, warranty: { ...d.warranty, on } })} label="มีการรับประกันงานซ่อม" description="ประกันผลงานของผู้รับจ้างตามสัญญา" />
        {d.warranty.on ? (
          <>
            {/* เจ้าของงาน 25 พ.ย. 2569 (ภาพจัดหน้า): ข้อความแจ้งเตือนอยู่ใต้สวิตช์ ก่อนช่องวันที่ */}
            {/* เจ้าของงาน 20 พ.ย. 2569 "เอาตาม uat แต่วันที่ไม่ prefill" ⇒ กลับมาใส่ Alert info แบบ UAT (แทนมติ 17 พ.ย. ที่ตัดออก)
                ข้อความตาม UAT 20 พ.ย. 2569 ยกเว้นตัด "วันเริ่มตั้งต้นเป็นวันปิดงาน แก้ได้" เพราะต้นแบบไม่เติมวันเริ่มให้ */}
            {/* v2 (EC-53 · ลูกค้า 23 พ.ย. 2569): 30 วัน = ตรวจความสมบูรณ์ ให้ผู้รับจ้างแก้ทัน · 15 วัน = เตรียมเอกสารคืนเงินค้ำประกัน ·
                วันหมดอายุเหลือ ≤ 30 วันนับจากวันนี้ → แจ้งทันทีเมื่อปิดงาน · หมดแล้ว → ไม่แจ้ง */}
            {/* เจ้าของงาน 27 พ.ย. 2569: กรอกจำนวนวัน < 30 → ข้อความเปลี่ยนทันที (ยังไม่เลือกวันเริ่ม = นับจากวันนี้) · ปิดงานแล้วแจ้งเตือนทันที */}
            {warrantyLeft !== null && warrantyLeft < 0 ? (
              <Alert tone="warning" title="การรับประกันงานซ่อมหมดอายุแล้ว">กรุณาตรวจสอบวันเริ่มรับประกันและจำนวนวันที่รับประกัน</Alert>
            ) : warrantyLeft !== null && warrantyLeft <= 30 ? (
              <Alert tone="warning" title={warrantyLeft === 0 ? "การรับประกันงานซ่อมหมดอายุวันนี้" : `การรับประกันงานซ่อมจะหมดอายุในอีก ${warrantyLeft} วัน`}>
                {warrantyLeft <= 15 ? "แจ้งรอบเดียว ให้ตรวจสอบความสมบูรณ์ของยานพาหนะ และเตรียมเอกสารคืนเงินค้ำประกัน" : "แจ้งรอบ 30 วันทันที และแจ้งรอบ 15 วันตามกำหนด"}
              </Alert>
            ) : (
              <Alert tone="info" title="ระบบจะแจ้งเตือนทางกระดิ่งในระบบก่อนประกันหมด 30 วัน และ 15 วัน">
                30 วัน: กบค., กรย. และหน่วยงานเจ้าของยานพาหนะ ตรวจสอบความสมบูรณ์ของยานพาหนะ หากพบชำรุดให้ผู้รับจ้างแก้ไขก่อนหมดประกัน · 15 วัน: กบค., กรย. และหน่วยงานเจ้าของยานพาหนะ เตรียมเอกสารคืนเงินค้ำประกัน
              </Alert>
            )}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <DateField label="วันเริ่มรับประกัน" placeholder="เลือกวันเริ่มรับประกัน" value={d.warranty.start} onChange={(v) => setD({ ...d, warranty: { ...d.warranty, start: v } })} error={err.start || undefined} />
              {/* เจ้าของงาน 16 พ.ย. 2569: กรอกตัวเลขได้เลย (เดิม Input dropdown 90/180/360/720 วัน) · Text input + หน่วย "วัน" ต่อท้าย */}
              <TextField
                label="จำนวนวันที่รับประกัน" /* ชื่อช่อง/placeholder ตาม UAT 20 พ.ย. 2569 */
                inputMode="numeric"
                placeholder="ระบุจำนวนวันที่รับประกัน"
                suffix="วัน"
                value={d.warranty.days != null ? String(d.warranty.days) : ""}
                onChange={(e) => {
                  const n = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setD({ ...d, warranty: { ...d.warranty, days: n ? Number(n) : null } });
                  setErr((x) => ({ ...x, days: "" }));
                }}
                /* เจ้าของงาน 20 พ.ย. 2569 "กรอก 0 แล้วไม่มี validate" ⇒ ตรวจตอนออกจากช่องแบบ UAT (เดิมตรวจเฉพาะตอนกดปิดงาน) */
                onBlur={() => setErr((x) => ({ ...x, days: daysError() }))}
                error={err.days || undefined}
                /* v2 (EC-53): สัญญา Overhaul กำหนดประกัน 180 วันขึ้นไป (ลูกค้า 23 พ.ย. 2569) → ต่ำกว่านั้นเตือน ไม่บล็อก */
                helper={!err.days && d.warranty.days && d.warranty.days < WARRANTY_USUAL_MIN_DAYS ? `ต่ำกว่า ${WARRANTY_USUAL_MIN_DAYS} วันตามสัญญา Overhaul ทั่วไป กรุณาตรวจสอบ` : undefined}
              />
              <TextField label="วันหมดอายุประกัน" autoFilled placeholder="คำนวณเมื่อระบุจำนวนวันที่รับประกัน" value={end} />
            </div>
          </>
        ) : (
          <p className="text-md text-gray-600">งานนี้ไม่มีการรับประกัน ระบบจะไม่แจ้งเตือนก่อนหมดประกัน</p>
        )}
        <TextArea label="หมายเหตุ" optional placeholder="ระบุหมายเหตุ" value={d.warranty.note ?? ""} onChange={(e) => setD({ ...d, warranty: { ...d.warranty, note: e.target.value } })} />
      </section>
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" size="lg" onClick={() => requestLeave()}>
          ย้อนกลับ
        </Button>
        {/* เจ้าของงาน 16 พ.ย. 2569: ไม่มี modal ยืนยันการปิดงาน — ผ่านการตรวจแล้วบันทึกทันที · loading กันกดซ้ำ */}
        <Button
          size="lg"
          loading={busy}
          /* กติกาเจ้าของงาน 25 พ.ย. 2569: ช่องบังคับยังไม่ครบ = ปุ่มหลักกดไม่ได้ */
          disabled={![...d.body, ...d.tools].some((p) => p.qty > 0) || !!d.unassigned?.length || [...d.body, ...d.tools].some(missingPrice) || (num(labor) ?? 0) <= 0 || (d.warranty.on && (!d.warranty.start || !d.warranty.days))}
          onClick={async () => {
            if (busy || !validate()) return;
            /* เจ้าของงาน 25 พ.ย. 2569: ไม่บล็อกรายการที่ Smart Inventory ยังเบิกจ่ายไม่สำเร็จ — เตือนด้วย modal แล้วปิดงานต่อได้ */
            if (waiting.length) { setAskIssued(true); return; }
            await submitClose();
          }}
        >
          {returned ? "บันทึกการแก้ไข" : "ปิดงาน"}
        </Button>
      </div>
      <PartModal key={modal ? `${modal.cat}-${modal.id ?? "new"}` : "none"} form={modal} onClose={() => setModal(null)} onSave={savePart} />
      {askCancel && <CancelLine ask={askCancel} onClose={() => setAskCancel(null)} />}
      {/* 30 พ.ย. 2569: Featured icon สี Warning ตาม Figma · เจ้าของงาน 30 พ.ย. 2569 ไม่ต้องระบุรายการที่ยังขาด — มีแค่หัวข้อ + คำถาม · ตอนส่งกลับแก้ไขใช้คำของการบันทึกแก้ไข */}
      <ConfirmDialog open={askIssued} icon="warning" iconTone="warning" title="ยังมีอะไหล่ที่ Smart Inventory เบิกจ่ายไม่สำเร็จ"
        description={returned ? "ต้องการบันทึกการแก้ไขต่อหรือไม่" : "ต้องการปิดงานต่อหรือไม่"}
        confirmLabel={returned ? "บันทึกต่อ" : "ปิดงานต่อ"} cancelLabel="กลับไปตรวจสอบ" loading={busy}
        onClose={() => setAskIssued(false)} onConfirm={async () => { await submitClose(); setAskIssued(false); }} />
      {dialog}
    </>
  );
}
