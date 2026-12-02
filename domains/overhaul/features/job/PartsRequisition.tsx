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
import type { Requisition, RequisitionApprovers, RequisitionHeader, RequisitionLine, ShortageMethod, SmartInventoryStatus } from "../po/types";
import { TextField } from "@ui/TextField";
import { DateField } from "@ui/DateField";
import { canCancelRequisitionLine, canResend, lineStatus, requisitionRows } from "./requisition";
import { useSiMode } from "../../prototype/siMode";
import { Alert } from "@ui/Alert";
import { SortTh, type VehicleSort } from "../vehicle/VehicleTable";

const SHORTAGE_LABELS = { self: "ซื้อเอง", "smart-inventory": "ให้ Smart Inventory จัดซื้อ" } satisfies Record<ShortageMethod, string>;
const SOURCES = { main: "คลัง Smart Inventory", spare: "คลังสำรอง" } as const;
type Source = keyof typeof SOURCES;
type SourceLine = RequisitionLine & { stockSource: NonNullable<RequisitionLine["stockSource"]> };
const sourceLineId = (warehouse: Source, itemId: string) => `${warehouse}:${itemId}`;
type Tone = "warning" | "success" | "gray" | "info" | "error";
const SMART_STATUS: Record<SmartInventoryStatus, { label: string; tone: Tone }> = {
  CREATED: { label: "สร้างแล้ว รอตรวจ", tone: "warning" },
  RETURNED: { label: "ถูกตีกลับให้แก้ไข", tone: "warning" },
  EDITING: { label: "อยู่ระหว่างแก้ไข", tone: "warning" },
  READY_TO_PRINT: { label: "ออกรายงานได้", tone: "gray" },
  APPROVED: { label: "อนุมัติแล้ว รอเบิกจ่าย", tone: "warning" },
  COMPLETED: { label: "เบิกจ่ายสำเร็จ", tone: "success" },
  CANCELLED: { label: "ยกเลิกแล้ว", tone: "gray" },
  UNKNOWN: { label: "ไม่ทราบสถานะ", tone: "gray" },
  /* สถานะฝั่ง VMS Plus (MTD-788 AC-21) — 2 ธ.ค. 2569 */
  SENDING: { label: "กำลังส่งไป Smart Inventory", tone: "info" },
  SEND_FAILED: { label: "ส่งไม่สำเร็จ", tone: "error" },
};
/** ลำดับสถานะตอนเรียง: ต้องแก้/รอดำเนินการก่อน → อนุมัติ/เบิกแล้ว → ยกเลิก · ไม่รู้จัก = ท้าย */
const STATUS_ORDER = ["ส่งไม่สำเร็จ", "ถูกตีกลับให้แก้ไข", "กำลังส่งไป Smart Inventory", "อยู่ระหว่างแก้ไข", "สร้างแล้ว รอตรวจ", "รอเบิกจากคลัง", "ออกรายงานได้", "อนุมัติแล้ว รอเบิกจ่าย", "เบิกแล้ว", "เบิกจ่ายสำเร็จ", "ยกเลิกแล้ว", "ไม่ทราบสถานะ"];
const statusRank = (label: string) => { const i = STATUS_ORDER.indexOf(label); return i < 0 ? STATUS_ORDER.length : i; };
const STATUS: Record<Requisition["status"], { label: string; tone: Tone }> = {
  pending: { label: "รอเบิกจากคลัง", tone: "warning" },
  issued: { label: "เบิกแล้ว", tone: "success" },
  cancelled: { label: "ยกเลิกแล้ว", tone: "gray" },
};
const rowStatus = (request: Requisition, line: RequisitionLine) => (line.smartInventory ? SMART_STATUS[line.smartInventory.status] ?? SMART_STATUS.UNKNOWN : STATUS[lineStatus(request, line)]);

/** ยานพาหนะ 1 คันที่เบิกได้ · editable = ยังไม่กด "ซ่อมสำเร็จ" · sub = Purchase Order หรือ "ยังไม่มี Purchase Order" · model/type แสดงในกล่องเบิก */
export interface ReqVehicle { plate: string; sub?: string; model?: string; type?: string; editable: boolean; reqs: Requisition[] }
type AddFn = (plate: string, lines: RequisitionLine[], approvers?: RequisitionApprovers, header?: RequisitionHeader) => Promise<boolean>;
type CancelFn = (plate: string, reqId: string, partId: string, reason: string) => Promise<boolean>;
type ResendFn = (plate: string, reqId: string) => Promise<boolean>;
export type Ask = { title: string; description: string; run: (reason: string) => Promise<boolean> };

export function PartsRequisition({ vehicle, onAdd, onCancel, onResend }: {
  vehicle: ReqVehicle;
  onAdd: AddFn;
  /** ส่งใบเบิกไป Smart Inventory อีกครั้ง (เฉพาะสาเหตุที่ส่งซ้ำได้ · pending OQ-08 MTD-788) */
  onResend?: ResendFn;
  /** ไม่ส่ง = ไม่มีเมนูยกเลิกรายการเบิก (เจ้าของงาน 26 พ.ย. 2569 "ยกเลิกการเบิก ยังไม่ต้อง" — ปิดไว้ก่อน) */
  onCancel?: CancelFn;
}) {
  const [adding, setAdding] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  /* เจ้าของงาน 25 พ.ย. 2569: วันที่ทำรายการเรียงได้ · ตั้งต้นใหม่สุดก่อน · ไม่มีวันที่อยู่ท้ายเสมอ */
  /* เจ้าของงาน 1 ธ.ค. 2569: เรียงได้ทั้งสถานะและวันที่ทำรายการ · สถานะเรียงตามลำดับงาน (ต้องทำต่อก่อน → เสร็จ → ยกเลิก) ค่าเท่ากันเรียงตามวันที่ใหม่สุดก่อน */
  const [sort, setSort] = useState<VehicleSort<"at" | "status">>({ key: "at", dir: -1 });
  const onSort = (k: "at" | "status") => setSort((x) => (x?.key === k ? { key: k, dir: x.dir === 1 ? -1 : 1 } : { key: k, dir: k === "at" ? -1 : 1 }));
  const byDate = requisitionRows(vehicle.reqs, sort?.key === "at" ? sort.dir : -1);
  const rows = sort?.key === "status" ? [...byDate].sort((a, b) => (statusRank(rowStatus(a.request, a.line).label) - statusRank(rowStatus(b.request, b.line).label)) * sort.dir) : byDate;

  return (
    <section className="flex flex-col gap-4" aria-label="เบิกอะไหล่">
      <SectionHeader title="เบิกอะไหล่" actions={vehicle.editable && (
        <Button variant="secondary" iconLeft="add" onClick={() => setAdding(true)}>เบิกอะไหล่</Button>
      )} />
      {rows.length ? (
        /* feedback v2 1 ธ.ค. 2569: ตารางอะไหล่ไปทางเดียวกับตารางอะไหล่แยกหมวดขั้น 6 — ชื่ออะไหล่ (รหัส · คลัง) → ราคาต่อหน่วย → จำนวน → ราคารวม · แถวสลับสี */
        /* เจ้าของงาน 1 ธ.ค. 2569: คอลัมน์ ชื่ออะไหล่ · ราคาต่อหน่วย · จำนวนที่ต้องการ · เบิกจากคลัง · จัดซื้อ · สถานะ (เรียงได้) · วันที่ทำรายการ (เรียงได้) — ไม่มีคอลัมน์ราคารวม */
        <DataTable label="รายการเบิกอะไหล่" striped cols={[280, 130, 160, 150, 170, 200, 180, 64]}>
          <thead><tr>
            <Th>ชื่ออะไหล่</Th><Th className="text-right">ราคาต่อหน่วย</Th>
            <Th>จำนวนที่ต้องการ</Th><Th>เบิกจากคลัง</Th><Th>จัดซื้อ</Th>
            <SortTh k="status" sort={sort} onSort={onSort}>สถานะ</SortTh><SortTh k="at" sort={sort} onSort={onSort}>วันที่ทำรายการ</SortTh><Th><span className="sr-only">จัดการ</span></Th>
          </tr></thead>
          <tbody>{rows.map(({ request, line }) => {
            const status = rowStatus(request, line);
            const split = line.stockAllocation;
            const buy = line.smartInventory?.buyQty ?? line.shortage?.qty ?? 0;
            const stock = line.smartInventory?.stockQty ?? (split ? split.main + split.spare : line.qty - buy);
            return (
              <tr key={`${request.id}:${line.partId}`}>
                <Td><CellStack main={line.name} sub={partSub(line)} /></Td>
                <Td className="text-right tabular-nums"><UnitPrice price={line.price} /></Td>
                <Td>{line.qty.toLocaleString()} {line.unit}</Td>
                <Td>{stock > 0 ? `${stock.toLocaleString()} ${line.unit}` : "—"}</Td>
                <Td>
                  {buy > 0 ? `${buy.toLocaleString()} ${line.unit}` : "—"}
                  {buy > 0 && line.shortage && <div className="text-xs text-gray-600">{SHORTAGE_LABELS[line.shortage.method]}</div>}
                </Td>
                <Td><Pill tone={status.tone}>{status.label}</Pill>
                  {line.cancelled && <div className="text-xs text-gray-600">{line.cancelled.reason}</div>}
                  {/* MTD-788 AC-23: สาเหตุภาษาไทย ไม่แสดง code ดิบ */}
                  {line.smartInventory?.error && line.smartInventory.status === "SEND_FAILED" && <div className="mt-1 text-xs text-error-700">{line.smartInventory.error.text}</div>}
                </Td>
                <Td><CellStack main={request.at || "—"} sub={request.docNo ? `เลขที่เอกสาร ${request.docNo}` : undefined} /></Td>
                <Td>{(() => {
                  const items = [
                    ...(vehicle.editable && onResend && canResend(line) ? [{
                      label: "ส่งอีกครั้ง", icon: "refresh", onSelect: () => { void onResend(vehicle.plate, request.id); },
                    }] : []),
                    ...(vehicle.editable && onCancel && canCancelRequisitionLine(request, line) ? [{
                      label: "ยกเลิกรายการเบิก", icon: "block", danger: true, onSelect: () => setAsk({
                        title: "ยกเลิกรายการเบิก",
                        description: `${line.name} · ${line.qty.toLocaleString()} ${line.unit}`,
                        run: (reason) => onCancel(vehicle.plate, request.id, line.partId, reason),
                      }),
                    }] : []),
                  ];
                  return items.length ? <RowMenu label={`จัดการ ${line.name}`} items={items} /> : null;
                })()}</Td>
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
  /* MTD-788 EC-03: ดึงยอด Smart Inventory ไม่ได้ (502/503/timeout) → แผงซ้ายยังแสดงคลังสำรอง + แจ้งเตือน ไม่ใช่หน้าว่าง (จำลองจากปุ่ม Mock) */
  const stockDown = useSiMode() === "stock-down";
  const [lines, setLines] = useState<SourceLine[]>([]);
  /* เจ้าของงาน 27 พ.ย. 2569: ไม่แยกแท็บคลัง — รายการเดียว แต่ละ item แยกตามแหล่ง (Smart Inventory / คลังสำรอง) · 3 ขั้น: เลือกอะไหล่ → ตรวจสอบ → ผู้อนุมัติ */
  const [step, setStep] = useState(1);
  /* เจ้าของงาน 1 ธ.ค. 2569: ขั้น "ข้อมูลส่วนหัว" ใส่ไว้ก่อน ยังไม่ตัดสินว่าจะมีไหม — ข้ามได้ · ถอดออกได้ด้วย HEADER_STEP = false (EC-105) */
  /* เจ้าของงาน 1 ธ.ค. 2569 "อยากตรวจสอบรายการก่อน": ข้อมูลส่วนหัวเป็นขั้นสุดท้าย (เลือกอะไหล่ → ตรวจสอบรายการ → ข้อมูลส่วนหัว) */
  const STEPS = HEADER_STEP ? ["เลือกอะไหล่", "ตรวจสอบรายการ", "ข้อมูลส่วนหัว"] : ["เลือกอะไหล่", "ตรวจสอบรายการ"];
  const last = STEPS.length;
  const onReview = step === 2;
  const onHeader = HEADER_STEP && step === 3;
  const [header, setHeader] = useState<RequisitionHeader>(() => defaultHeader(v));
  const headerErr = headerErrors(header);
  /* คู่มือ API SPIMS v1.0 ข้อ 4.3: SendTo · SendDetail บังคับ → ว่าง = ปุ่มยืนยันกดไม่ได้ (ไม่ขึ้นข้อความ ตามกติกาช่องบังคับ) */
  const headerBlocked = !!Object.keys(headerErr).length || !header.sendTo.trim() || !header.sendDetail.trim();
  const [approvers, setApprovers] = useState<RequisitionApprovers>({ inspectorId: REQ_APPROVERS.inspector[0].id, storeHeadId: REQ_APPROVERS.storeHead[0].id, approverId: REQ_APPROVERS.approver[0].id });
  const [methods, setMethods] = useState<Partial<Record<string, ShortageMethod>>>({});
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const k = q.trim().toLowerCase();
  const withSources = (list: typeof catalog) => list.flatMap((p) => [...(p.reserveOnly || stockDown ? [] : [{ p, source: "main" as Source }]), ...(p.stock.spare > 0 ? [{ p, source: "spare" as Source }] : [])]);
  /* เจ้าของงาน 1 ธ.ค. 2569: UI และการเลือกเหมือนเดิม (ค้นหาก่อนถึงมีรายการ) · เพิ่มแค่ badge "แนะนำ" และเรียงอะไหล่แนะนำขึ้นบนสุดของผลค้นหา (EC-106 ที่มา pending) */
  const recIds = recommendedPartIds(v);
  const rank = (id: string) => { const i = recIds.indexOf(id); return i < 0 ? recIds.length : i; };
  const matched = k ? catalog.filter((part) => part.name.toLowerCase().includes(k) || part.code?.toLowerCase().includes(k)) : [];
  const shown = withSources([...matched].sort((a, b) => rank(a.id) - rank(b.id)));
  function setQty(source: Source, itemId: string, qty: number) {
    const part = catalog.find((item) => item.id === itemId);
    if (!part) return;
    const id = sourceLineId(source, itemId);
    /* เจ้าของงาน 1 ธ.ค. 2569: คลังสำรองซื้อเพิ่มไม่ได้ — ขอได้ไม่เกินยอดคงเหลือ (EC-104) · ส่วนที่ไม่พอให้เบิกจากแท็บ Smart Inventory */
    if (source === "spare") qty = Math.min(qty, part.stock.spare);
    if (qty <= part.stock[source]) setMethods((current) => ({ ...current, [id]: undefined }));
    setLines((current) => {
      if (qty <= 0) return current.filter((line) => line.partId !== id);
      if (current.some((line) => line.partId === id)) {
        return current.map((line) => line.partId === id ? { ...line, qty } : line);
      }
      return [...current, {
        partId: id, name: part.name, code: part.code, unit: part.unit, price: source === "main" ? 0 : part.price /* Smart Inventory ไม่ส่งราคา (EC-68) */, qty, cat: part.cat,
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
      missing: line.qty - stock, method: methods[line.partId], avail: part?.stock[source] ?? 0,
    };
  });
  const needsChoice = splitLines.some(({ missing, method }) => missing > 0 && !method);
  const canConfirm = v.editable && lines.length > 0 && !needsChoice;
  const ids = [approvers.inspectorId, approvers.storeHeadId, approvers.approverId];
  const dupApprover = new Set(ids.filter(Boolean)).size < ids.filter(Boolean).length;
  const approversOk = ids.every(Boolean) && !dupApprover;
  async function confirm(withHeader = false) {
    if (busy || !canConfirm || step !== last || !approversOk) return;
    setBusy(true);
    const ok = await onAdd(v.plate, splitLines.map(({ line, main, spare, missing, method }) => ({
      ...line,
      stockAllocation: { main, spare },
      shortage: missing > 0 && method ? { qty: missing, method } : undefined,
    })), approvers, HEADER_STEP ? (withHeader ? header : skippedHeader(v)) : undefined);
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
      title={onReview ? "ตรวจสอบรายการเบิกอะไหล่" : onHeader ? "ข้อมูลส่วนหัวใบเบิก" : "เบิกอะไหล่"}
      description={[v.plate, v.model, v.sub].filter(Boolean).join(" · ")}
      confirmLabel={step === last ? "ยืนยันเบิกอะไหล่" : onReview ? "ถัดไป" : "ตรวจสอบรายการ"}
      confirmDisabled={onReview ? !canConfirm || !approversOk : !canConfirm}
      confirmLoading={busy}
      onConfirm={() => {
        if (step === last) void confirm();
        else if (canConfirm) setStep(step + 1);
      }}
      footer={onHeader ? (
        /* ขั้นข้ามได้ (ขั้นสุดท้าย): ข้ามและยืนยันเบิก = ส่งเฉพาะ 2 ช่องบังคับด้วยค่าตั้งต้น (ช่องอื่นว่าง) · ยืนยันเบิกอะไหล่ = ส่งตามที่กรอก */
        <>
          <Button variant="tertiaryBrand" disabled={busy} onClick={() => void confirm(false)}>ข้ามและยืนยันเบิก</Button>
          <div className="flex items-center gap-3">
            <Button variant="secondary" disabled={busy} onClick={() => setStep(2)}>ย้อนกลับ</Button>
            <Button loading={busy} disabled={headerBlocked} onClick={() => void confirm(true)}>ยืนยันเบิกอะไหล่</Button>
          </div>
        </>
      ) : undefined}
    >
      {/* เจ้าของงาน 27 พ.ย. 2569: 2 ขั้นพอ (เลือกอะไหล่ → ตรวจสอบรายการ) · ผู้อนุมัติ 3 คนเป็น 3 คอลัมน์ใต้รายการ ชิดล่าง */}
      <div className="mb-5 shrink-0"><ProgressSteps steps={STEPS} current={step} size="sm" plainNumbers label="ขั้นตอนเบิกอะไหล่" /></div>
      {onHeader ? (
        <HeaderForm value={header} errors={headerErr} onChange={setHeader} />
      ) : onReview ? (
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          <div className="min-h-0 flex-1 overflow-auto">
            {/* เจ้าของงาน 27 พ.ย. 2569 "ดูแล้วงง": แสดงความสัมพันธ์ตรง ๆ — ต้องการ = เบิกจากคลัง + ซื้อเพิ่ม (ส่วนที่คลังมีไม่พอ) · แหล่งเป็นป้ายใต้ชื่ออะไหล่ */}
            {/* เจ้าของงาน 1 ธ.ค. 2569: เอาบรรทัดสูตร "จำนวนที่ต้องการ = เบิกจากคลัง + ซื้อเพิ่ม" ออก */}
            {/* เจ้าของงาน 1 ธ.ค. 2569: ตารางตรวจสอบรายการไม่ต้องมีราคารวมคู่ทุกจำนวน — เหลือคอลัมน์ "ราคารวม" ท้ายตารางคอลัมน์เดียว = ราคาต่อหน่วย × จำนวนที่ต้องการ (ไม่มีราคา = "–") */}
            <DataTable label="สรุปรายการเบิกอะไหล่" striped cols={[280, 130, 170, 170, 170, 140] /* เจ้าของงาน 1 ธ.ค. 2569: เน้น 3 คอลัมน์จำนวน (ต้องการ · เบิกจากคลัง · ซื้อเพิ่ม) ให้กว้างเท่ากัน */}>
              <thead><tr><Th>ชื่ออะไหล่</Th><Th className="text-right">ราคาต่อหน่วย</Th><Th>จำนวนที่ต้องการ</Th><Th>เบิกจากคลัง</Th><Th>ซื้อเพิ่ม</Th><Th className="text-right">ราคารวม</Th></tr></thead>
              <tbody>{splitLines.map(({ line, source, stock, missing, method }) => (
                <tr key={line.partId}>
                  <Td><CellStack main={line.name} sub={partSub(line)} /></Td>
                  <Td className="text-right tabular-nums"><UnitPrice price={line.price} /></Td>
                  <Td><strong className="tabular-nums text-black">{line.qty} {line.unit}</strong></Td>
                  <Td><strong className="tabular-nums text-black">{stock} {line.unit}</strong></Td>
                  <Td>{missing > 0 ? <div className="flex flex-col"><strong className="tabular-nums text-warning-700">{missing} {line.unit}</strong>{method && <span className="text-xs text-gray-600">{SHORTAGE_LABELS[method]}</span>}</div> : <span className="text-gray-600">—</span>}</Td>
                  <Td className="text-right tabular-nums">{qtyTotal(line.qty, line.price)}</Td>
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
            {stockDown && <Alert tone="warning" title="ดึงยอด Smart Inventory ไม่ได้">ลองอีกครั้งภายหลัง · ตอนนี้เลือกได้เฉพาะคลังสำรอง</Alert>}
            <div className="shrink-0"><SearchInput value={q} onChange={setQ} placeholder="ค้นหาชื่อหรือรหัสอะไหล่" aria-label="ค้นหาชื่อหรือรหัสอะไหล่" /></div>
            {shown.length === 0 ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="m-auto"><EmptyState kind="data-empty" title={k ? "ไม่พบอะไหล่" : "ค้นหาอะไหล่"} description={k ? "ลองค้นหาด้วยชื่อหรือรหัสอื่น" : "ค้นหาด้วยชื่อหรือรหัสอะไหล่"} /></div>
              </div>
            ) : (
              <ul className="-mr-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2 [&>li]:shrink-0">
                {shown.map(({ p, source }) => {
                  const sel = lines.find((line) => line.partId === sourceLineId(source, p.id));
                  const full = source === "spare" && (sel?.qty ?? 0) >= p.stock.spare; /* EC-104 */
                  return (
                    <li key={`${source}-${p.id}`} className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <PartIdentity part={{ ...p, price: source === "main" ? 0 : p.price }} recommended={recIds.includes(p.id)} />
                        <span className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                          <Pill tone={source === "main" ? "info" : "warning"}>{source === "main" ? "Smart Inventory" : "คลังสำรอง"}</Pill>
                          คงเหลือ {p.stock[source]} {p.unit}
                        </span>
                      </div>
                      <Button variant={sel ? "secondary" : "primary"} size="sm" iconOnly="add" disabled={full}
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
              {splitLines.map(({ line: l, stock, source, missing, method, avail }) => {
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
                        <strong className="tabular-nums text-black">{`${currency(l.price * l.qty)} บาท` /* เจ้าของงาน 1 ธ.ค. 2569: ไม่มีราคา = 0.00 บาท */}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span aria-hidden className="text-xs text-gray-600">จำนวนที่ต้องการ</span>
                        <NumberInput label={`จำนวนที่ต้องการ ${l.name} จาก${SOURCES[source]}`} value={l.qty} min={1} max={source === "spare" ? avail : undefined} onChange={(n) => setQty(source, l.stockSource.itemId, n)} />
                        <span className="text-xs text-gray-600">{l.unit}</span>
                      </div>
                    </div>
                    {missing > 0 && (
                      <div className="border-t border-gray-200 pt-3">
                        <fieldset className="m-0 min-w-0 border-0 p-0">
                          <legend className="mb-2 text-sm font-medium text-gray-700">
                            วิธีจัดหาส่วนที่ขาด <strong className="text-warning-700">{missing} {l.unit}</strong>
                          </legend>
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {(["self", "smart-inventory"] as const).map((option) => (
                              <Radio key={option} name={`shortage-${l.partId}`} label={SHORTAGE_LABELS[option]} showLabel
                                checked={method === option} onChange={() => setMethods((current) => ({ ...current, [l.partId]: option }))} />
                            ))}
                          </div>
                          {/* เจ้าของงาน 1 ธ.ค. 2569: ข้อความเดิมท้ายแผง "เลือกผู้ซื้อเพิ่มให้ครบก่อนตรวจสอบ" ดูลอยและไม่ทางการ → อยู่ใต้ตัวเลือกของการ์ดที่ยังไม่เลือก */}
                          {!method && <p className="mt-2 text-xs text-warning-700">กรุณาเลือกวิธีจัดหาส่วนที่ขาด</p>}
                        </fieldset>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>}
          </section>
        </div>
      </div>}
    </Modal>
  );
}

/** หัวข้อแผงแบบงานซ่อม (repair ui.tsx SectionBar) */
/** อะไหล่แนะนำ (ข้อมูลจำลอง) — ระบบจริงต้องตกลงที่มา: Parts Catalog ตามรุ่น · ประวัติ Overhaul รุ่นเดียวกัน · หรือรายการที่ กบค. ตั้งเอง (EC-106)
 *  ต้นแบบ: ยานพาหนะที่มีเครน/กระเช้า/เจาะ = อะไหล่เครื่องจักรกลก่อน · อื่น ๆ = อะไหล่ตัวรถ/เครื่องยนต์ที่เปลี่ยนบ่อย */
function recommendedPartIds(v: ReqVehicle): string[] {
  const machine = /เครน|กระเช้า|เจาะ|ไฮดรอลิก/.test(`${v.type ?? ""} ${v.model ?? ""}`);
  const engine = ["p-oilf", "p-oil", "p-bat", "p-piston"];
  const tools = ["p-hseal", "p-sling", "p-limit", "p-hpump"];
  return machine ? [...tools, ...engine.slice(0, 2)] : [...engine, "p-alt"];
}

/** ขั้นข้อมูลส่วนหัว — เปิด/ปิดทั้งขั้นที่นี่ที่เดียว (เจ้าของงาน 1 ธ.ค. 2569 "อนาคตอาจจะถอดออก") */
const HEADER_STEP = true;
/** ค่าตั้งต้นตามตัวอย่างใบจองของ Smart Inventory (Postman collection SPIMS-VMSPlus) — ข้อมูลจำลอง รอยืนยันค่าจริง */
const defaultHeader = (v: ReqVehicle): RequisitionHeader => ({
  docCopy: "1", docTo: "หผ.คลังพัสดุ", depStamp1: "กองบริการ", depStamp2: "แผนกยานพาหนะ", depStamp3: "กฟภ.",
  reciptNo: "", reciptDate: "", sendTo: "แผนกยานพาหนะ", sendDetail: "ซ่อมบำรุงยานพาหนะ (Overhaul)",
  headerText: ["ซ่อม Overhaul", v.plate, v.sub].filter(Boolean).join(" · "),
});
/** Smart Inventory ตีกลับ ; ในกอง/เขต · แผนก · การไฟฟ้า (Checklist C6 → 400) · ฉบับที่ต้องเป็นตัวเลข */
/** ข้ามขั้นข้อมูลส่วนหัว: SPIMS บังคับ SendTo · SendDetail ทุกใบ → ส่งค่าตั้งต้นของ 2 ช่องนี้ ช่องอื่นว่าง (BE ส่งเป็น null) */
const skippedHeader = (v: ReqVehicle): RequisitionHeader => {
  const d = defaultHeader(v);
  return { docCopy: "", docTo: "", depStamp1: "", depStamp2: "", depStamp3: "", reciptNo: "", reciptDate: "", sendTo: d.sendTo, sendDetail: d.sendDetail, headerText: "" };
};
/** ความยาวสูงสุดตามคู่มือ API SPIMS v1.0 ข้อ 4.3 (DocTo · HeaderText 500 · อื่น 255) · ReciptDate BE แปลงเป็น yyyy-MM-dd (ห้ามส่ง "-") */
const HEADER_MAX: Record<keyof RequisitionHeader, number> = { docCopy: 255, docTo: 500, depStamp1: 255, depStamp2: 255, depStamp3: 255, reciptNo: 255, reciptDate: 255, sendTo: 255, sendDetail: 255, headerText: 500 };
function headerErrors(h: RequisitionHeader): Partial<Record<keyof RequisitionHeader, string>> {
  const e: Partial<Record<keyof RequisitionHeader, string>> = {};
  for (const k of Object.keys(HEADER_MAX) as (keyof RequisitionHeader)[]) if (h[k].length > HEADER_MAX[k]) e[k] = `ระบุได้ไม่เกิน ${HEADER_MAX[k].toLocaleString()} ตัวอักษร`;
  for (const k of ["depStamp1", "depStamp2", "depStamp3"] as const) if (h[k].includes(";")) e[k] = "ห้ามใช้เครื่องหมาย ;";
  /* SPIMS รวม DepStamp เป็น "{1};{2};{3}" ยาวรวมไม่เกิน 255 */
  if (!e.depStamp3 && [h.depStamp1, h.depStamp2, h.depStamp3].join(";").length > 255) e.depStamp3 = "กอง/เขต แผนก และการไฟฟ้า รวมกันระบุได้ไม่เกิน 253 ตัวอักษร";
  if (h.docCopy && !/^\d+$/.test(h.docCopy)) e.docCopy = "กรุณาระบุเป็นตัวเลข";
  return e;
}
function HeaderForm({ value: h, errors, onChange }: { value: RequisitionHeader; errors: Partial<Record<keyof RequisitionHeader, string>>; onChange: (h: RequisitionHeader) => void }) {
  const f = (k: keyof RequisitionHeader, label: string, opt = true) => (
    <TextField label={label} optional={opt} value={h[k]} error={errors[k]} onChange={(e) => onChange({ ...h, [k]: e.target.value })} />
  );
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <SectionBar description="ข้อมูลที่จะพิมพ์บนใบเบิกของ Smart Inventory · มีค่าตั้งต้นให้แล้ว แก้ได้ · ข้ามขั้นนี้ได้ (ระบบใช้ค่าตั้งต้นของช่องบังคับ)">ข้อมูลส่วนหัว</SectionBar>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {f("docCopy", "ฉบับที่")}
        {f("docTo", "ส่งให้")}
        {f("depStamp1", "กอง/เขต")}
        {f("depStamp2", "แผนก")}
        {f("depStamp3", "การไฟฟ้า")}
        <div className="hidden md:block" />
        {f("reciptNo", "ใบส่งของเลขที่")}
        <DateField label="ลงวันที่" optional value={h.reciptDate} onChange={(d) => onChange({ ...h, reciptDate: d })} />
        {f("sendTo", "โดยให้ส่งไปที่กอง/คลังพัสดุ", false)}
        {f("sendDetail", "สำหรับใช้ในงาน", false)}
        <div className="md:col-span-2">{f("headerText", "ข้อความส่วนหัว")}</div>
      </div>
    </div>
  );
}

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

function PartIdentity({ part, recommended }: { part: Pick<RequisitionLine, "name" | "code" | "unit" | "price">; recommended?: boolean }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-black">{part.name}{recommended && <Pill tone="info">แนะนำ</Pill>}</span>
      <span className="text-xs text-gray-600">
        {part.code && `${part.code} · `}1 {part.unit}{part.price ? ` | ${currency(part.price)} บาท` : null /* เจ้าของงาน 1 ธ.ค. 2569: ไม่มีราคา = ไม่แสดงส่วนราคา */}
      </span>
    </>
  );
}

/** บรรทัดรองใต้ชื่ออะไหล่ = รหัส · คลังที่เบิก (แบบตารางขั้น 6) · ข้อมูลเดิมไม่มีแหล่ง = คลัง Smart Inventory */
const partSub = (l: RequisitionLine) => [l.code, SOURCES[l.stockSource?.warehouse ?? "main"]].filter(Boolean).join(" · ");
/** ราคาต่อหน่วย / ราคารวมแบบตารางขั้น 6 — เจ้าของงาน 1 ธ.ค. 2569: จำนวนทุกช่องจับคู่กับราคารวมของมัน (แบบ ใช้/คืน ขั้น 6)
 *  จำนวน 0 = "—" เหมือนช่องจำนวน */
/* เจ้าของงาน 1 ธ.ค. 2569: ไม่มีราคา = 0.00 ทุกช่องราคา (ไม่ใช้ป้าย "รอราคา" / "–") */
const UnitPrice = ({ price }: { price: number }) => <>{currency(price)}</>;
const qtyTotal = (qty: number, price: number) => (qty <= 0 ? "—" : currency(qty * price));

/** feedback v2 1 ธ.ค. 2569: อะไหล่ Smart Inventory ไม่มีราคา (EC-68) — ป้ายเดียวกับขั้น 6 ปิดงาน */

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
