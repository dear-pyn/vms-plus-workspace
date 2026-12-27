"use client";
/** RS-04 เบิกอะไหล่ผ่าน Smart Inventory (EC-R20 · R27 · R28) — ลอกลวดลายจาก Overhaul PartsRequisition (EC-115) ใช้ ExtContext ของงานซ่อม
 *  ทาง "ยืนยันเบิกอะไหล่" เดิม (ล็อกใน VMS Plus) ยังอยู่ที่ StepParts จนกว่าเจ้าของงานเคาะ OQ-P1 — ทางนี้ติด AddedTag
 *  ส่งไม่สำเร็จ (EC-115) = toast + modal ค้างข้อมูล · ไม่เก็บแถว · ไม่ตัดคลังสำรอง · ผู้ใช้กดยืนยันซ้ำเอง */
import { useEffect, useState } from "react";
import { Alert } from "@ui/Alert";
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { Modal } from "@ui/Modal";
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

export function SiRequisitionModal({ job, lines, act, onClose }: { job: RepairJob; lines: PartLine[]; act: Act; onClose: () => void }) {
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
  const rows = withSources(lines, (id) => partOf(id).stock, siMap);
  const count = (s: PartLine["source"]) => rows.filter((r) => r.source === s).length;
  const busy = state === "sending";
  const refetch = <Button variant="secondary" size="sm" iconLeft="refresh" disabled={busy} onClick={() => setTick((n) => n + 1)}>ดึงยอดอีกครั้ง</Button>;

  const save = (next: PartLine[], docNo: string | undefined) => {
    act({ parts: { lines: next, locked: true } }, docNo
      ? { log: `เบิกอะไหล่ ${next.length} รายการ · ส่งใบเบิกไป Smart Inventory ${docNo}`, toast: "ส่งใบเบิกไป Smart Inventory สำเร็จ", toastDesc: `เลขที่เอกสาร ${docNo}` }
      : { log: `เบิกอะไหล่ ${next.length} รายการ (คลังสำรอง/จัดซื้อ ไม่ส่ง Smart Inventory)`, toast: "ยืนยันเบิกอะไหล่สำเร็จ" });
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

  return (
    <Modal
      open size="lg" onClose={busy ? () => {} : onClose} hideCancel={busy}
      title="เบิกอะไหล่" description={`${v.plate} ${v.provinceShort} · ${v.brand} ${v.model}`}
      confirmLabel={busy ? "กำลังส่ง…" : `ยืนยันเบิก (${rows.length} รายการ)`} confirmLoading={busy}
      confirmDisabled={!canConfirmSend(rows, phase, busy) || state === "unknown"} onConfirm={confirm}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <AddedTag />
          {(stock?.outcome === "ok" || stock?.outcome === "unknown") && <span className="text-sm text-gray-700">ยอดคงคลัง ณ {stock.at}</span>}
          {(phase === "ok" || phase === "unknown" || phase === "retry" || phase === "slow") && refetch}
        </div>
        {phase === "loading" && <p role="status" className="text-sm text-gray-600">กำลังดึงยอดคงคลัง…</p>}
        {phase === "slow" && <p role="status" className="text-sm text-gray-600">ใช้เวลานานกว่าปกติ · ยืนยันเบิกไม่ได้จนกว่าจะได้ยอดคงคลัง</p>}
        {stock?.outcome === "retry" && <Alert tone="error" title="ดึงยอด Smart Inventory ไม่ได้">แสดงเฉพาะคลังสำรอง · อะไหล่ที่คลังสำรองไม่พอจะเป็นรายการจัดซื้อ</Alert>}
        {stock?.outcome === "reject" && <Alert tone="error" title="ไม่พบรหัสอะไหล่ใน Smart Inventory">ตรวจรหัสอะไหล่หรือเลือกจากคลังสำรอง</Alert>}
        {stock?.outcome === "unknown" && <Alert tone="warning" title="ไม่ทราบยอดคงคลังจาก Smart Inventory">ยอดที่แสดงอาจไม่เป็นปัจจุบัน</Alert>}
        <GridTable cols="2.4fr 0.8fr 1.2fr 1.4fr" head={["อะไหล่", "จำนวน", "ยอด Smart Inventory", "แหล่งที่มา"]}>
          {rows.map((r) => {
            const p = partOf(r.partId);
            const si = siMap ? siMap[r.partId] : undefined;
            return (
              <GridRow key={r.partId} cols="2.4fr 0.8fr 1.2fr 1.4fr">
                <span className="px-1">{p.name}</span>
                <span className="px-1">{r.qty} {p.unit}</span>
                <span className="px-1 text-gray-600">{si === undefined ? "-" : `${si} ${p.unit}`}</span>
                <span className="px-1">{SOURCE_LABEL[r.source]}{r.source === "self" && <span className="text-gray-600"> (รายการจัดซื้อ)</span>}</span>
              </GridRow>
            );
          })}
        </GridTable>
        <p className="text-xs text-gray-600">ส่ง Smart Inventory {count("smart")} รายการ · คลังสำรอง {count("spare")} รายการ · จัดหาเอง {count("self")} รายการ</p>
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
            <span className="text-sm text-gray-700">ไม่ทราบว่า Smart Inventory รับใบเบิกแล้วหรือไม่ · ดึงสถานะก่อนกดยืนยันอีกครั้ง เพื่อไม่ให้เกิดใบเบิกซ้ำ</span>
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
            <GridRow key={l.partId} cols="2fr 0.8fr 1.2fr 2fr">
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

