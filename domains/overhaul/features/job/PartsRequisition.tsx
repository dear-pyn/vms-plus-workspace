"use client";
/** เบิกอะไหล่จากคลัง รายคัน (v2 EC-56 · สมมติฐาน 23 พ.ย. 2569 รอลูกค้ายืนยัน)
 *  ใบเบิกเก็บที่ยานพาหนะในแผน — เจ้าของงาน 23 พ.ย. 2569 "ควรเบิกก่อนทำ PO ได้":
 *    หน้ารายละเอียดแผน "อะไหล่ที่ใช้" = จุดเบิกหลัก (ทุกคันในแผน แม้ยังไม่มี Purchase Order) · ขั้น 3 ติดตามงานซ่อม = เบิกเพิ่มระหว่างซ่อม
 *  เบิกได้หลายครั้งจนกด "ซ่อมสำเร็จ" · แสดงเป็นรายการที่เบิก ไม่มีใบเบิกกำกับ (เจ้าของงาน 23 พ.ย. 2569) · ยกเลิกทีละรายการที่ยังรอเบิกจากคลัง (บังคับเหตุผล) ·
 *  Smart Inventory ยังไม่มี API → รายการใหม่ "รอเบิกจากคลัง" · เลขที่เอกสารจากคลังเก็บใน Requisition.docNo (ยังไม่แสดง)
 *  component: Section header · Empty state · Table · Pill · Row menu · Modal Form (Select · Combobox · Number input) · Text area */
import { useState, type ReactNode } from "react";
import { currency } from "@rules/currency.mjs";
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { SearchInput } from "@ui/SearchInput";
import { EmptyState } from "@ui/EmptyState";
import { Modal } from "@ui/Modal";
import { NumberInput } from "@ui/NumberInput";
import { SectionHeader } from "@ui/PageHeader";
import { Radio } from "@ui/Radio";
import { RowMenu } from "@ui/RowMenu";
import { SelectField } from "@ui/SelectField";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { ProgressSteps } from "@ui/ProgressSteps";
import { TextArea } from "@ui/TextArea";
import { REQ_APPROVERS, usePrototypeStock } from "../../prototype/PrototypeStock";
import type { Requisition, RequisitionApprovers, RequisitionLine, ShortageMethod, SmartInventoryStatus } from "../po/types";
import { canCancelRequisitionLine, lineStatus, requisitionRows } from "./requisition";
import { SortTh, type VehicleSort } from "../vehicle/VehicleTable";

const SHORTAGE_LABELS = { self: "ซื้อเอง", "smart-inventory": "ให้ Smart Inventory จัดซื้อ" } satisfies Record<ShortageMethod, string>;
const SOURCES = { main: "คลัง Smart Inventory", spare: "คลังสำรอง" } as const;
type Source = keyof typeof SOURCES;
type SourceLine = RequisitionLine & { stockSource: NonNullable<RequisitionLine["stockSource"]> };
const sourceLineId = (warehouse: Source, itemId: string) => `${warehouse}:${itemId}`;
const SMART_STATUS: Record<SmartInventoryStatus, { label: string; tone: "warning" | "success" | "gray" }> = {
  CREATED: { label: "สร้างแล้ว รอตรวจ", tone: "warning" },
  RETURNED: { label: "ถูกตีกลับให้แก้ไข", tone: "warning" },
  EDITING: { label: "อยู่ระหว่างแก้ไข", tone: "warning" },
  READY_TO_PRINT: { label: "ออกรายงานได้", tone: "gray" },
  APPROVED: { label: "อนุมัติแล้ว รอเบิกจ่าย", tone: "warning" },
  COMPLETED: { label: "เบิกจ่ายสำเร็จ", tone: "success" },
  CANCELLED: { label: "ยกเลิกแล้ว", tone: "gray" },
  UNKNOWN: { label: "ไม่ทราบสถานะ", tone: "gray" },
};
const STATUS: Record<Requisition["status"], { label: string; tone: "warning" | "success" | "gray" }> = {
  pending: { label: "รอเบิกจากคลัง", tone: "warning" },
  issued: { label: "เบิกแล้ว", tone: "success" },
  cancelled: { label: "ยกเลิกแล้ว", tone: "gray" },
};

/** ยานพาหนะ 1 คันที่เบิกได้ · editable = ยังไม่กด "ซ่อมสำเร็จ" · sub = Purchase Order หรือ "ยังไม่มี Purchase Order" · model/type แสดงในกล่องเบิก */
export interface ReqVehicle { plate: string; sub?: string; model?: string; type?: string; editable: boolean; reqs: Requisition[] }
type AddFn = (plate: string, lines: RequisitionLine[], approvers?: RequisitionApprovers) => Promise<boolean>;
type CancelFn = (plate: string, reqId: string, partId: string, reason: string) => Promise<boolean>;
export type Ask = { title: string; description: string; run: (reason: string) => Promise<boolean> };

export function PartsRequisition({ vehicle, onAdd, onCancel }: {
  vehicle: ReqVehicle;
  onAdd: AddFn;
  /** ไม่ส่ง = ไม่มีเมนูยกเลิกรายการเบิก (เจ้าของงาน 26 พ.ย. 2569 "ยกเลิกการเบิก ยังไม่ต้อง" — ปิดไว้ก่อน) */
  onCancel?: CancelFn;
}) {
  const [adding, setAdding] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  /* เจ้าของงาน 25 พ.ย. 2569: วันที่ทำรายการเรียงได้ · ตั้งต้นใหม่สุดก่อน · ไม่มีวันที่อยู่ท้ายเสมอ */
  const [sort, setSort] = useState<VehicleSort<"at">>({ key: "at", dir: -1 });
  const dir = sort?.dir ?? -1;
  const rows = requisitionRows(vehicle.reqs, dir);

  return (
    <section className="flex flex-col gap-4" aria-label="เบิกอะไหล่">
      <SectionHeader title="เบิกอะไหล่" actions={vehicle.editable && (
        <Button variant="secondary" iconLeft="add" onClick={() => setAdding(true)}>เบิกอะไหล่</Button>
      )} />
      {rows.length ? (
        <DataTable label="รายการเบิกอะไหล่">
          <thead><tr>
            <Th>อะไหล่</Th><Th>จำนวนที่ขอ</Th><Th>เบิกจากคลัง</Th><Th>จัดซื้อ</Th>
            <Th>สถานะ</Th><SortTh k="at" sort={sort} onSort={() => setSort({ key: "at", dir: dir === -1 ? 1 : -1 })}>วันที่ทำรายการ</SortTh><Th><span className="sr-only">จัดการ</span></Th>
          </tr></thead>
          <tbody>{rows.map(({ request, line }) => {
            const status = line.smartInventory ? SMART_STATUS[line.smartInventory.status] ?? SMART_STATUS.UNKNOWN : STATUS[lineStatus(request, line)];
            const split = line.stockAllocation;
            const buy = line.smartInventory?.buyQty ?? line.shortage?.qty ?? 0;
            const stock = line.smartInventory?.stockQty ?? (split ? split.main + split.spare : line.qty - buy);
            return (
              <tr key={`${request.id}:${line.partId}`}>
                <Td><CellStack main={line.name} sub={line.code || undefined} /></Td>
                <Td>{line.qty.toLocaleString()} {line.unit}</Td>
                <Td>
                  {stock > 0 ? `${stock.toLocaleString()} ${line.unit}` : "—"}
                  {stock > 0 && line.stockSource && <div className="text-xs text-gray-600">{SOURCES[line.stockSource.warehouse]}</div>}
                </Td>
                <Td>
                  {buy > 0 ? `${buy.toLocaleString()} ${line.unit}` : "—"}
                  {buy > 0 && line.shortage && <div className="text-xs text-gray-600">{SHORTAGE_LABELS[line.shortage.method]}</div>}
                </Td>
                <Td><Pill tone={status.tone}>{status.label}</Pill>
                  {line.cancelled && <div className="text-xs text-gray-600">{line.cancelled.reason}</div>}
                </Td>
                <Td><CellStack main={request.at || "—"} sub={request.docNo ? `เลขที่เอกสาร ${request.docNo}` : undefined} /></Td>
                <Td>{vehicle.editable && onCancel && canCancelRequisitionLine(request, line) && (
                  <RowMenu label={`จัดการ ${line.name}`} items={[{
                    label: "ยกเลิกรายการเบิก", icon: "block", danger: true, onSelect: () => setAsk({
                      title: "ยกเลิกรายการเบิก",
                      description: `${line.name} · ${line.qty.toLocaleString()} ${line.unit}`,
                      run: (reason) => onCancel(vehicle.plate, request.id, line.partId, reason),
                    }),
                  }]} />
                )}</Td>
              </tr>
            );
          })}</tbody>
        </DataTable>
      ) : <EmptyState kind="data-empty" title="ยังไม่มีรายการเบิกอะไหล่" description={vehicle.editable ? "กดเบิกอะไหล่เพื่อเพิ่มรายการ" : undefined} />}
      {adding && vehicle.editable && <AddRequisition vehicle={vehicle} onClose={() => setAdding(false)} onAdd={onAdd} />}
      {ask && <CancelLine ask={ask} onClose={() => setAsk(null)} />}
    </section>
  );
}

/** กล่องเบิกอะไหล่ — เจ้าของงาน 23 พ.ย. 2569 "modal ควรคล้ายกับเบิกอะไหล่ ซ่อม": 2 แผงแบบ PartsPicker ของงานซ่อม
 *  ซ้าย "คลังอะไหล่" (ค้นหา · การ์ดอะไหล่ + ยอดคงเหลือ · ปุ่มเลือก) · ขวา "อะไหล่ที่ต้องการเบิก" (การ์ด · จำนวน · ลบ) + "รวมค่าอะไหล่"
 *  ลูกค้าเลือกทาง B (29 พ.ย. 2569): เปิดจากขั้น 3 ของยานพาหนะคันนั้นเท่านั้น — ไม่มีช่องเลือกยานพาหนะ · ยอดคงเหลือเป็นข้อมูลจำลอง รอ Smart Inventory API (EC-59) */
export function AddRequisition({ vehicle: v, onClose, onAdd }: { vehicle: ReqVehicle; onClose: () => void; onAdd: AddFn }) {
  const { catalog } = usePrototypeStock();
  const [lines, setLines] = useState<SourceLine[]>([]);
  /* เจ้าของงาน 27 พ.ย. 2569: ไม่แยกแท็บคลัง — รายการเดียว แต่ละ item แยกตามแหล่ง (Smart Inventory / คลังสำรอง) · 3 ขั้น: เลือกอะไหล่ → ตรวจสอบ → ผู้อนุมัติ */
  const [step, setStep] = useState(1);
  const [approvers, setApprovers] = useState<RequisitionApprovers>({ inspectorId: REQ_APPROVERS.inspector[0].id, storeHeadId: REQ_APPROVERS.storeHead[0].id, approverId: REQ_APPROVERS.approver[0].id });
  const [methods, setMethods] = useState<Partial<Record<string, ShortageMethod>>>({});
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const k = q.trim().toLowerCase();
  const found = (k ? catalog.filter((part) => part.name.toLowerCase().includes(k) || part.code?.toLowerCase().includes(k)) : [])
    .flatMap((p) => [...(p.reserveOnly ? [] : [{ p, source: "main" as Source }]), ...(p.stock.spare > 0 ? [{ p, source: "spare" as Source }] : [])]);
  function setQty(source: Source, itemId: string, qty: number) {
    const part = catalog.find((item) => item.id === itemId);
    if (!part) return;
    const id = sourceLineId(source, itemId);
    if (qty <= part.stock[source]) setMethods((current) => ({ ...current, [id]: undefined }));
    setLines((current) => {
      if (qty <= 0) return current.filter((line) => line.partId !== id);
      if (current.some((line) => line.partId === id)) {
        return current.map((line) => line.partId === id ? { ...line, qty } : line);
      }
      return [...current, {
        partId: id, name: part.name, code: part.code, unit: part.unit, price: part.price, qty, cat: part.cat,
        canonicalPartId: part.id,
        stockSource: { warehouse: source, itemId },
      }];
    });
  }
  const splitLines = lines.map((line) => {
    const { warehouse: source, itemId } = line.stockSource;
    const part = catalog.find((item) => item.id === itemId);
    const stock = Math.min(line.qty, part?.stock[source] ?? 0);
    return {
      line, source, stock, main: source === "main" ? stock : 0, spare: source === "spare" ? stock : 0,
      missing: line.qty - stock, method: methods[line.partId],
    };
  });
  const needsChoice = splitLines.some(({ missing, method }) => missing > 0 && !method);
  const canConfirm = v.editable && lines.length > 0 && !needsChoice;
  const ids = [approvers.inspectorId, approvers.storeHeadId, approvers.approverId];
  const dupApprover = new Set(ids.filter(Boolean)).size < ids.filter(Boolean).length;
  const approversOk = ids.every(Boolean) && !dupApprover;
  async function confirm() {
    if (busy || !canConfirm || step !== 2 || !approversOk) return;
    setBusy(true);
    const ok = await onAdd(v.plate, splitLines.map(({ line, main, spare, missing, method }) => ({
      ...line,
      stockAllocation: { main, spare },
      shortage: missing > 0 && method ? { qty: missing, method } : undefined,
    })), approvers);
    setBusy(false);
    if (ok) onClose();
  }
  return (
    <Modal
      open
      size="xl"
      fill
      hideCancel={step === 1 || busy}
      cancelLabel="ย้อนกลับ"
      onCancel={() => setStep((n) => Math.max(1, n - 1))}
      onClose={() => {
        if (busy) return;
        if (step > 1) setStep((n) => n - 1);
        else onClose();
      }}
      title={step === 2 ? "ตรวจสอบรายการเบิกอะไหล่" : "เบิกอะไหล่"}
      description={[v.plate, v.model, v.sub].filter(Boolean).join(" · ")}
      confirmLabel={step === 2 ? "ยืนยันเบิกอะไหล่" : "ตรวจสอบรายการ"}
      confirmDisabled={step === 2 ? !canConfirm || !approversOk : !canConfirm}
      confirmLoading={busy}
      onConfirm={() => {
        if (step === 2) void confirm();
        else if (canConfirm) setStep(2);
      }}
    >
      {/* เจ้าของงาน 27 พ.ย. 2569: 2 ขั้นพอ (เลือกอะไหล่ → ตรวจสอบรายการ) · ผู้อนุมัติ 3 คนเป็น 3 คอลัมน์ใต้รายการ ชิดล่าง */}
      <div className="mb-5 shrink-0"><ProgressSteps steps={["เลือกอะไหล่", "ตรวจสอบรายการ"]} current={step} size="sm" plainNumbers label="ขั้นตอนเบิกอะไหล่" /></div>
      {step === 2 ? (
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          <div className="min-h-0 flex-1 overflow-auto">
            {/* เจ้าของงาน 27 พ.ย. 2569 "ดูแล้วงง": แสดงความสัมพันธ์ตรง ๆ — ต้องการ = เบิกจากคลัง + ซื้อเพิ่ม (ส่วนที่คลังมีไม่พอ) · แหล่งเป็นป้ายใต้ชื่ออะไหล่ */}
            <p className="mb-3 text-sm text-gray-700">จำนวนที่ต้องการ = เบิกจากคลัง + ซื้อเพิ่ม (ส่วนที่คลังมีไม่พอ)</p>
            <DataTable label="สรุปรายการเบิกอะไหล่">
              <thead><tr><Th>อะไหล่</Th><Th>จำนวนที่ต้องการ</Th><Th>เบิกจากคลัง</Th><Th>ซื้อเพิ่ม</Th><Th>มูลค่ารายการ</Th></tr></thead>
              <tbody>{splitLines.map(({ line, source, stock, missing, method }) => (
                <tr key={line.partId}>
                  <Td><div className="flex flex-col gap-1"><div className="flex flex-col"><PartIdentity part={line} /></div><span><Pill tone={source === "main" ? "info" : "warning"}>{source === "main" ? "Smart Inventory" : "คลังสำรอง"}</Pill></span></div></Td>
                  <Td><strong className="tabular-nums text-black">{line.qty} {line.unit}</strong></Td>
                  <Td><span className="tabular-nums">{stock} {line.unit}</span></Td>
                  <Td>{missing > 0 ? <div className="flex flex-col"><strong className="tabular-nums text-warning-700">{missing} {line.unit}</strong>{method && <span className="text-xs text-gray-600">{SHORTAGE_LABELS[method]}</span>}</div> : <span className="text-gray-600">—</span>}</Td>
                  <Td>{currency(line.qty * line.price)} บาท</Td>
                </tr>
              ))}</tbody>
            </DataTable>
          </div>
          <section className="shrink-0 border-t border-gray-200 pt-5" aria-label="ผู้อนุมัติการเบิก">
            <SectionBar description="ค่าตั้งต้นตามแผนกของผู้เบิก เปลี่ยนได้ · ต้องไม่ซ้ำกัน">ผู้อนุมัติการเบิก</SectionBar>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {([["inspectorId", "inspector", "ผู้ตรวจ"], ["storeHeadId", "storeHead", "หัวหน้าคลังพัสดุ"], ["approverId", "approver", "ผู้อนุมัติ"]] as const).map(([key, list, label]) => {
                const dup = !!approvers[key] && ids.filter((x) => x === approvers[key]).length > 1;
                return (
                  <SelectField key={key} label={label} placeholder={`เลือก${label}`} value={approvers[key]}
                    onChange={(e) => setApprovers((a) => ({ ...a, [key]: e.target.value }))}
                    options={[...REQ_APPROVERS.inspector, ...REQ_APPROVERS.storeHead, ...REQ_APPROVERS.approver]
                      .sort((x, y) => (REQ_APPROVERS[list].some((o) => o.id === y.id) ? 1 : 0) - (REQ_APPROVERS[list].some((o) => o.id === x.id) ? 1 : 0))
                      .map((o) => ({ value: o.id, label: `${o.name} · ${o.role}` }))}
                    error={dup ? "เลือกคนนี้ไปแล้ว ผู้อนุมัติต้องไม่ซ้ำกัน" : undefined} />
                );
              })}
            </div>
          </section>
        </div>
      ) : <div className="flex min-h-0 flex-1 flex-col gap-5">
        {/* เจ้าของงาน 24 พ.ย. 2569 "กล่องเบิกอะไหล่ให้ทำเหมือนงานซ่อมเลย": ยก PartsPicker งานซ่อม (repair-v2 domains/repair/features/parts.tsx) มาทั้งแผง
            ซ้าย "คลังอะไหล่" · ขวา "อะไหล่ที่ต้องการใช้งาน" (การ์ด · จำนวน · ลบ) · แถวแบบตารางขั้นปิดงานใช้ที่ตารางบนหน้าเท่านั้น
            เจ้าของงาน 24 พ.ย. 2569 ส่งภาพจอ UAT งานซ่อม "ต้องเป็นแบบนี้": ใช้คำและโครงหลักจากงานซ่อม · ไม่มีกล่องข้อมูลยานพาหนะ (ทะเบียน · รุ่น · Purchase Order อยู่ใต้หัวกล่อง)
            ไม่มีช่องเลือกยานพาหนะ (เบิกจากขั้น 3 ของคันนั้นเท่านั้น) · การตั้งรายการจัดซื้อของ Overhaul ยัง pending (EC-59)
            เจ้าของงาน 24 พ.ย. 2569 ส่งภาพเดิมซ้ำ "เปลี่ยน modal เป็น design แบบนี้": 2 แผงสูงเต็มกล่อง (Modal fill) · รายการเลื่อนในแผง ·
            ท้ายกล่องมีแต่ "ยืนยันเบิกอะไหล่" ชิดขวา (ปิดด้วย ✕) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]">
          <section className="flex min-h-0 flex-col gap-4 rounded-xl border border-gray-200 p-6" aria-label="คลังอะไหล่">
            <SectionBar>คลังอะไหล่</SectionBar>
            <div className="shrink-0"><SearchInput value={q} onChange={setQ} placeholder="ค้นหาชื่อหรือรหัสอะไหล่" aria-label="ค้นหาชื่อหรือรหัสอะไหล่" /></div>
            {found.length === 0 ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="m-auto"><EmptyState kind="data-empty" title={k ? "ไม่พบอะไหล่" : "ค้นหาอะไหล่"} description={k ? "ลองค้นหาด้วยชื่อหรือรหัสอื่น" : "ค้นหาด้วยชื่อหรือรหัสอะไหล่"} /></div>
              </div>
            ) : (
              <ul className="-mr-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2 [&>li]:shrink-0">
                {found.map(({ p, source }) => {
                  const sel = lines.find((line) => line.partId === sourceLineId(source, p.id));
                  return (
                    <li key={`${source}-${p.id}`} className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <PartIdentity part={p} />
                        <span className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                          <Pill tone={source === "main" ? "info" : "warning"}>{source === "main" ? "Smart Inventory" : "คลังสำรอง"}</Pill>
                          คงเหลือ {p.stock[source]} {p.unit}
                        </span>
                      </div>
                      <Button variant={sel ? "secondary" : "primary"} size="sm" iconOnly="add"
                        aria-label={`เพิ่ม ${p.name} จาก${SOURCES[source]}`} onClick={() => setQty(source, p.id, (sel?.qty ?? 0) + 1)} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <section className="flex min-h-0 flex-col gap-4 rounded-xl border border-gray-200 p-6" aria-label="อะไหล่ที่ต้องการใช้งาน">
            <SectionBar description="ระบุจำนวนที่ต้องการของแต่ละรายการ">อะไหล่ที่ต้องการใช้งาน</SectionBar>
            {lines.length === 0 ? (
              <EmptyState kind="data-empty" title="ยังไม่ได้เลือกอะไหล่" description="ค้นหาอะไหล่จากฝั่งคลัง แล้วกด + เพื่อเพิ่มรายการ" />
            ) : <ul className="-mr-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2 [&>li]:shrink-0">
              {splitLines.map(({ line: l, stock, source, missing, method }) => {
                return (
                  <li key={l.partId} className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <PartIdentity part={l} />
                      </div>
                      <Button variant="tertiary" iconOnly="delete" aria-label={`ลบ ${l.name} จาก${SOURCES[source]}`} onClick={() => setQty(source, l.stockSource.itemId, 0)} />
                    </div>
                    <p className="text-xs text-gray-600"><b>{SOURCES[source]}</b> · เบิกจากคลัง {stock} {l.unit}{missing > 0 && <> · <span className="font-semibold text-warning-700">ซื้อเพิ่ม {missing} {l.unit}</span> (คลังมีไม่พอ)</>}</p>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1">
                      <div className="text-sm text-gray-700">
                        <span className="mr-1">รวมรายการ</span>
                        <strong className="tabular-nums text-black">{currency(l.price * l.qty)} บาท</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span aria-hidden className="text-xs text-gray-600">จำนวนที่ต้องการ</span>
                        <NumberInput label={`จำนวนที่ต้องการ ${l.name} จาก${SOURCES[source]}`} value={l.qty} min={1} onChange={(n) => setQty(source, l.stockSource.itemId, n)} />
                        <span className="text-xs text-gray-600">{l.unit}</span>
                      </div>
                    </div>
                    {missing > 0 && (
                      <div className="border-t border-gray-200 pt-3">
                        <fieldset className="m-0 min-w-0 border-0 p-0">
                          <legend className="mb-2 text-sm font-medium text-gray-700">
                            ใครซื้อเพิ่ม <strong className="text-warning-700">{missing} {l.unit}</strong>
                          </legend>
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {(["self", "smart-inventory"] as const).map((option) => (
                              <Radio key={option} name={`shortage-${l.partId}`} label={SHORTAGE_LABELS[option]} showLabel
                                checked={method === option} onChange={() => setMethods((current) => ({ ...current, [l.partId]: option }))} />
                            ))}
                          </div>
                        </fieldset>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>}
            {needsChoice && <p className="shrink-0 text-sm text-warning-700">เลือกผู้ซื้อเพิ่มให้ครบก่อนตรวจสอบ</p>}
          </section>
        </div>
      </div>}
    </Modal>
  );
}

/** หัวข้อแผงแบบงานซ่อม (repair ui.tsx SectionBar) */
function SectionBar({ children, description }: { children: ReactNode; description?: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-col gap-1">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-6 w-1 shrink-0 rounded-full bg-brand-900" />
        <h2 className="text-lg font-semibold text-black">{children}</h2>
      </div>
      {description && <p className="text-sm text-gray-600">{description}</p>}
    </div>
  );
}

function PartIdentity({ part }: { part: Pick<RequisitionLine, "name" | "code" | "unit" | "price"> }) {
  return (
    <>
      <span className="text-sm font-semibold text-black">{part.name}</span>
      <span className="text-xs text-gray-600">
        {part.code && `${part.code} · `}1 {part.unit} | {currency(part.price)} บาท
      </span>
    </>
  );
}

export function CancelLine({ ask, onClose }: { ask: Ask; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title={ask.title}
      description={ask.description}
      cancelLabel="ปิด"
      confirmLabel="ยกเลิกรายการเบิก"
      confirmVariant="danger"
      confirmDisabled={!reason.trim()}
      confirmLoading={busy}
      onConfirm={async () => { setBusy(true); const ok = await ask.run(reason.trim()); setBusy(false); if (ok) onClose(); }}
    >
      <TextArea label="เหตุผลที่ยกเลิก" rows={3} placeholder="ระบุเหตุผล" value={reason} onChange={(e) => setReason(e.target.value)} />
    </Modal>
  );
}
