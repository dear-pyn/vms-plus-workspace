"use client";
/** RS-04 เบิกอะไหล่ผ่าน Smart Inventory (EC-R20 · R27 · R28) — ลอกลวดลายจาก Overhaul PartsRequisition (EC-115) ใช้ ExtContext ของงานซ่อม
 *  ทาง "ยืนยันเบิกอะไหล่" เดิม (ล็อกใน VMS Plus) ยังอยู่ที่ StepParts จนกว่าเจ้าของงานเคาะ OQ-P1 — ทางนี้ติด AddedTag
 *  ส่งไม่สำเร็จ (EC-115) = toast + modal ค้างข้อมูล · ไม่เก็บแถว · ไม่ตัดคลังสำรอง · ผู้ใช้กดยืนยันซ้ำเอง */
import { useEffect, useState } from "react";
import { Alert } from "@ui/Alert";
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { Modal } from "@ui/Modal";
import { ProgressSteps } from "@ui/ProgressSteps";
import { SelectField } from "@ui/SelectField";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { currency } from "@rules/currency.mjs";
import { REQ_APPROVERS } from "@overhaul/prototype/PrototypeStock";
import { CURRENT_USER_AGENCY } from "@overhaul/features/job/intake";
import { HeaderForm, emptyHeader, headerErrors } from "@overhaul/features/job/PartsRequisition";
import type { RequisitionApprovers, RequisitionHeader } from "@overhaul/features/po/types";
import { partOf, vehicleOf } from "../mock/data";
import { SI_BADGE, SLOW_AFTER_MS, applySiSent, applySiStatus, canConfirmSend, keepSiStatus, sendEffect, siDocsOf, siFailureToast, siStockPhase, useExt, withSources, type SiStockResult } from "./ext";
import { SOURCE_LABEL, nowBE, type PartLine, type RepairJob } from "./model";
import type { Act } from "./ProcessSteps";
import { AddedTag, GridRow, GridTable } from "./ui";

type SendState = "idle" | "sending" | "unknown";

/** แถวสถานะใบเบิก (ป้ายสี + เวลา) */
export function SiBadge({ status }: { status: NonNullable<PartLine["si"]>["status"] }) {
  const b = SI_BADGE[status];
  return <Pill tone={b.tone}>{b.label}</Pill>;
}

export function SiRequisitionModal({ job, lines, act, onClose, existing }: { job: RepairJob; lines: PartLine[]; act: Act; onClose: () => void; /** รายการที่เบิกไปแล้ว — เบิกเพิ่มต่อท้าย (ไม่ล็อกรายการ) */ existing?: PartLine[] }) {
  const ext = useExt();
  const v = vehicleOf(job.plate);
  const [stock, setStock] = useState<SiStockResult | undefined>();
  const [slow, setSlow] = useState(false);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<SendState>("idle");
  const [pendingKey, setPendingKey] = useState("");
  const [note, setNote] = useState<{ tone: "error" | "warning"; title: string; text?: string } | null>(null);
  const ids = lines.map((l) => l.partId);
  const idsKey = ids.join(",");
  useEffect(() => {
    let live = true;
    setStock(undefined);
    setSlow(false);
    const t = setTimeout(() => live && setSlow(true), SLOW_AFTER_MS);
    ext.siStock(ids).then((r) => { if (!live || !r) return; clearTimeout(t); setStock(r); });
    return () => { live = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ext, tick, idsKey]);
  const phase = siStockPhase(stock, slow);
  const siMap = stock?.outcome === "ok" || stock?.outcome === "unknown" ? stock.stock : undefined;
  /* แหล่งอะไหล่เลือกมาจากหน้าขั้น 1 แล้ว (step 1 ของ Overhaul) — โมดัลนี้เป็น step 2–3: ตรวจสอบรายการ · ข้อมูลส่วนหัว */
  const rows = lines.map((l) => (l.source ? l : withSources([l], (id) => partOf(id).stock, siMap)[0]));
  const availOf = (l: PartLine) => { const p = partOf(l.partId); return l.source === "spare" ? p.stock.spare : l.source === "self" ? 0 : (siMap?.[l.partId] ?? p.stock.main); };
  const [step, setStep] = useState<2 | 3>(2);
  const [header, setHeader] = useState<RequisitionHeader>(emptyHeader);
  const headerErr = headerErrors(header);
  const headerBlocked = !!Object.keys(headerErr).length || !header.sendTo.trim() || !header.sendDetail.trim();
  const [approvers, setApprovers] = useState<RequisitionApprovers>({ inspectorId: "", storeHeadId: "", approverId: "" });
  const apIds = [approvers.inspectorId, approvers.storeHeadId, approvers.approverId];
  const approversOk = apIds.every(Boolean) && new Set(apIds).size === 3;
  const count = (s: PartLine["source"]) => rows.filter((r) => r.source === s).length;
  const busy = state === "sending";
  const refetch = <Button variant="secondary" size="sm" iconLeft="refresh" disabled={busy} onClick={() => setTick((n) => n + 1)}>ดึงยอดอีกครั้ง</Button>;

  const save = (added: PartLine[], docNo: string | undefined) => {
    const next = existing?.length ? [...existing, ...added] : added;
    act({ parts: { lines: next, locked: true } }, docNo
      ? { log: `${existing?.length ? "เบิกอะไหล่เพิ่ม" : "เบิกอะไหล่"} ${added.length} รายการ · ส่งใบเบิกไป Smart Inventory ${docNo}`, toast: "ส่งใบเบิกไป Smart Inventory สำเร็จ", toastDesc: `เลขที่เอกสาร ${docNo}` }
      : { log: `${existing?.length ? "เบิกอะไหล่เพิ่ม" : "เบิกอะไหล่"} ${added.length} รายการ (คลังสำรอง/จัดซื้อ ไม่ส่ง Smart Inventory)`, toast: "ยืนยันเบิกอะไหล่สำเร็จ" });
  };
  const confirm = async () => {
    const smart = rows.filter((r) => r.source === "smart");
    if (!smart.length) return save(rows, undefined);
    setState("sending"); setNote(null);
    const r = await ext.siSend({ jobId: job.id, lines: smart.map((l) => ({ partId: l.partId, qty: l.qty })) });
    const effect = sendEffect(r);
    if (r.outcome === "ok") return save(applySiSent(rows, r.docNo, nowBE()), r.docNo);
    if (effect === "keep-open-toast" && "error" in r) {
      const t = siFailureToast(r.error);
      setState("idle");
      return act({}, { toast: t.title, toastDesc: t.description, toastTone: "error" });
    }
    if (r.outcome === "unknown") { setPendingKey(r.key); setState("unknown"); return; }
    setState("sending"); // กำลังส่ง: modal เปิดค้าง ไม่มีแถว (มติ 08/12 Overhaul)
  };
  const checkUnknown = async () => {
    setNote(null);
    const r = await ext.siStatus(pendingKey);
    if (r.outcome === "ok") return save(applySiSent(rows, pendingKey, nowBE()), pendingKey);
    if (r.outcome === "retry" || r.outcome === "reject") return setNote({ tone: "error", title: "ดึงสถานะใบเบิกไม่สำเร็จ", text: r.error.text });
    setNote({ tone: "warning", title: "ยังไม่ทราบสถานะใบเบิก", text: "กรุณาดึงสถานะอีกครั้ง" });
  };

  const sendable = canConfirmSend(rows, phase, busy) && state !== "unknown";
  const pool = [...REQ_APPROVERS.inspector, ...REQ_APPROVERS.storeHead, ...REQ_APPROVERS.approver].filter((o) => o.agency === CURRENT_USER_AGENCY);
  const total = rows.reduce((sum, r) => sum + partOf(r.partId).price * r.qty, 0);
  return (
    <Modal
      open size="xl" onClose={busy ? () => {} : step === 3 ? () => setStep(2) : onClose} hideCancel={busy}
      title={step === 3 ? "ข้อมูลส่วนหัวใบเบิก" : "ตรวจสอบรายการเบิกอะไหล่"} description={`${v.plate} ${v.provinceShort} · ${v.brand} ${v.model}`}
      cancelLabel={step === 3 ? "ย้อนกลับ" : "ยกเลิก"}
      confirmLabel={step === 3 ? (busy ? "กำลังส่ง…" : "ยืนยันเบิกอะไหล่") : "ถัดไป"} confirmLoading={busy}
      confirmDisabled={step === 3 ? !sendable || headerBlocked : !sendable || !approversOk}
      onConfirm={() => (step === 3 ? void confirm() : setStep(3))}
    >
      <div className="flex flex-col gap-5">
        <ProgressSteps steps={["เลือกอะไหล่", "ตรวจสอบรายการ", "ข้อมูลส่วนหัว"]} current={step} size="sm" plainNumbers label="ขั้นตอนเบิกอะไหล่" />
        {step === 3 ? <HeaderForm value={header} errors={headerErr} onChange={setHeader} /> : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              {(stock?.outcome === "ok" || stock?.outcome === "unknown") && <span className="text-sm text-gray-700">ยอดคงคลัง ณ {stock.at}</span>}
              {(phase === "ok" || phase === "unknown" || phase === "retry" || phase === "slow") && refetch}
            </div>
            {phase === "loading" && <p role="status" className="text-sm text-gray-600">กำลังดึงยอดคงคลัง…</p>}
            {phase === "slow" && <p role="status" className="text-sm text-gray-600">ใช้เวลานานกว่าปกติ · ยืนยันเบิกไม่ได้จนกว่าจะได้ยอดคงคลัง</p>}
            {stock?.outcome === "retry" && <Alert tone="error" title="ดึงยอด Smart Inventory ไม่ได้">แสดงเฉพาะคลังสำรอง · อะไหล่ที่คลังสำรองไม่พอจะเป็นรายการซื้อเพิ่ม</Alert>}
            {stock?.outcome === "reject" && <Alert tone="error" title="ไม่พบรหัสอะไหล่ใน Smart Inventory">ตรวจรหัสอะไหล่หรือเลือกจากคลังสำรอง</Alert>}
            {stock?.outcome === "unknown" && <Alert tone="warning" title="ไม่ทราบยอดคงคลังจาก Smart Inventory">ยอดที่แสดงอาจไม่เป็นปัจจุบัน</Alert>}
            <DataTable label="สรุปรายการเบิกอะไหล่" striped cols={[280, 130, 170, 170, 170, 140]}>
              <thead><tr><Th>ชื่ออะไหล่</Th><Th className="text-right">ราคาต่อหน่วย</Th><Th>จำนวนที่ต้องการ</Th><Th>เบิกจากคลัง</Th><Th>ซื้อเพิ่ม</Th><Th className="text-right">ราคารวม</Th></tr></thead>
              <tbody>{rows.map((r) => {
                const p = partOf(r.partId);
                const got = Math.min(r.qty, availOf(r));
                const missing = r.qty - got;
                return (
                  <tr key={`${r.partId}-${r.source}`}>
                    <Td><CellStack main={p.name} sub={`${p.code} · ${SOURCE_LABEL[r.source ?? "smart"]}`} /></Td>
                    <Td className="text-right tabular-nums">{currency(p.price)}</Td>
                    <Td><strong className="tabular-nums text-black">{r.qty} {p.unit}</strong></Td>
                    <Td><strong className="tabular-nums text-black">{got} {p.unit}</strong></Td>
                    <Td>{missing > 0 ? <strong className="tabular-nums text-warning-700">{missing} {p.unit}</strong> : <span className="text-gray-600">—</span>}</Td>
                    <Td className="text-right tabular-nums">{currency(p.price * r.qty)}</Td>
                  </tr>
                );
              })}</tbody>
            </DataTable>
            <p className="text-xs text-gray-600">ราคารวมทั้งหมด {currency(total)} บาท · ส่ง Smart Inventory {count("smart")} รายการ · คลังสำรอง {count("spare")} รายการ · จัดหาเอง {count("self")} รายการ</p>
            <section className="border-t border-gray-200 pt-5" aria-label="ผู้อนุมัติการเบิก">
              <h3 className="text-md font-semibold text-black">ผู้อนุมัติการเบิก</h3>
              <p className="text-sm text-gray-600">เลือกผู้อนุมัติให้ครบ 3 คน และต้องไม่ซ้ำกัน</p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {([["inspectorId", "ผู้ตรวจ"], ["storeHeadId", "หัวหน้าคลังพัสดุ"], ["approverId", "ผู้อนุมัติ"]] as const).map(([key, label]) => {
                  const dup = !!approvers[key] && apIds.filter((x) => x === approvers[key]).length > 1;
                  return (
                    <SelectField key={key} label={label} placeholder={`เลือก${label}`} value={approvers[key]}
                      onChange={(e) => setApprovers((a) => ({ ...a, [key]: e.target.value }))}
                      options={pool.map((o) => ({ value: o.id, label: `${o.name} · ${o.role}` }))}
                      error={dup ? "เลือกคนนี้ไปแล้ว ผู้อนุมัติต้องไม่ซ้ำกัน" : undefined} />
                  );
                })}
              </div>
            </section>
          </>
        )}
        {state === "sending" && (
          <div role="status" className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <Pill tone="info">{SI_BADGE.SENDING.label}</Pill>
            <span className="text-sm text-gray-700">ยังไม่มีผลตอบกลับ · ปิดกล่องนี้ไม่ได้จนกว่าจะส่งเสร็จ</span>
            <span className="text-xs text-gray-600">ต้นแบบ: เปลี่ยนโหมดที่ปุ่ม Mock · Prototype แล้วกดตรวจสอบอีกครั้ง</span>
            <div><Button variant="secondary" size="sm" iconLeft="refresh" onClick={() => { setState("idle"); void confirm(); }}>ตรวจสอบอีกครั้ง</Button></div>
          </div>
        )}
        {state === "unknown" && (
          <div role="status" className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <Pill tone="gray">{SI_BADGE.UNKNOWN.label}</Pill>
            <span className="text-sm text-gray-700">ไม่ทราบว่า Smart Inventory รับใบเบิกแล้วหรือไม่ · ดึงสถานะก่อนกดยืนยันอีกครั้ง เพื่อไม่ให้เบิกซ้ำ</span>
            <div><Button variant="secondary" size="sm" iconLeft="refresh" onClick={checkUnknown}>ดึงสถานะอีกครั้ง</Button></div>
          </div>
        )}
        {note && <Alert tone={note.tone} title={note.title}>{note.text}</Alert>}
      </div>
    </Modal>
  );
}

/** ตารางแหล่งอะไหล่ + ป้ายสถานะใบเบิก หลังล็อกรายการ — ดึงสถานะอีกครั้งได้ (EC-R28) */
export function SiLinesStatus({ lines, act, canFetch = true }: { lines: PartLine[]; act: Act; canFetch?: boolean }) {
  const ext = useExt();
  const [busy, setBusy] = useState<string | null>(null);
  const docs = siDocsOf(lines);
  const refresh = async (docNo: string) => {
    setBusy(docNo);
    const cur = lines.find((l) => l.si?.docNo === docNo)?.si?.status;
    const r = await ext.siStatus(docNo, cur);
    setBusy(null);
    const put = (next: PartLine[], log?: string) => act({ parts: { lines: next, locked: true } }, { log });
    if (r.outcome === "ok") return put(applySiStatus(lines, docNo, r.status, r.at), `ดึงสถานะใบเบิก ${docNo} · ${SI_BADGE[r.status].label}`);
    if (r.outcome === "unknown") return put(applySiStatus(lines, docNo, "UNKNOWN", r.at));
    if (r.outcome === "slow") return;
    put(keepSiStatus(lines, docNo, nowBE(), r.error));
  };
  return (
    <section className="flex flex-col gap-3 pt-2">
      <div className="flex items-center gap-2"><h3 className="text-sm font-semibold text-black">แหล่งที่มาของอะไหล่</h3><AddedTag /></div>
      <GridTable cols="2fr 0.8fr 1.2fr 2fr" head={["อะไหล่", "จำนวน", "แหล่งที่มา", "สถานะใบเบิก"]}>
        {lines.map((l) => {
          const p = partOf(l.partId);
          const loading = !!l.si?.docNo && busy === l.si.docNo;
          return (
            <GridRow key={`${l.partId}-${l.source}-${l.si?.docNo ?? ""}`} cols="2fr 0.8fr 1.2fr 2fr">
              <span className="px-1">{p.name}</span>
              <span className="px-1">{l.qty} {p.unit}</span>
              <span className="px-1">{SOURCE_LABEL[l.source ?? "none"]}</span>
              <span className="flex flex-col items-start gap-1 px-1">
                {l.si ? (
                  <>
                    <span className="flex flex-wrap items-center gap-2">
                      <SiBadge status={l.si.status} />
                      {loading && <span role="status" aria-label="กำลังดึงสถานะ" className="text-xs text-gray-600">กำลังดึงสถานะ…</span>}
                    </span>
                    <span className="text-xs text-gray-600">เลขที่เอกสาร {l.si.docNo}{l.si.checkedAt ? ` · สถานะ ณ ${l.si.checkedAt}` : ""}</span>
                    {l.si.error && <span className="text-xs text-error-600">{l.si.error.text}</span>}
                    {canFetch && <Button variant="tertiary" size="sm" iconLeft="refresh" disabled={loading} onClick={() => refresh(l.si!.docNo!)}>ดึงสถานะอีกครั้ง</Button>}
                  </>
                ) : <span className="text-xs text-gray-600">-</span>}
              </span>
            </GridRow>
          );
        })}
      </GridTable>
      {docs.length === 0 && lines.some((l) => l.source === "smart") && <p className="text-xs text-gray-600">เบิกจาก Smart Inventory ผ่านทาง VMS Plus เดิม (ยังไม่ส่งใบเบิกผ่านระบบ)</p>}
    </section>
  );
}

