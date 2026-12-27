"use client";
/** RS-19 · ใบรับยานพาหนะ (PDF) จากขั้น 3 ตรวจรับ — ร่างต้นแบบ รอแบบฟอร์ม กฟภ. (OQ-R5) · ไม่เรียกระบบภายนอก
 *  ลอกแนวจาก Overhaul IntakeSheet (พิมพ์ผ่านเบราว์เซอร์ = บันทึกเป็น PDF · ของจริงสร้างที่ BE) — ไม่แก้ domains/overhaul
 *  ลายเซ็น = ชื่อผู้ลงนามที่เลือกไว้ + วันที่ลงนามเท่านั้น (ไม่แสดงเวลา · OQ-07) · ยังไม่ลงนาม = "(รอลงนาม · ชื่อ)" */
import { useState } from "react";
import { createPortal } from "react-dom";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { Modal } from "@ui/Modal";
import { INSPECT_ITEMS, INTAKE_DOCS, personOf, vehicleOf } from "../mock/data";
import type { RepairJob } from "./model";
import { AddedTag } from "./ui";

const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear() + 543}`; };
const PRINT_CSS = `#repair-intake-print-root{display:none}@media print{@page{size:A4;margin:14mm}body>*:not(#repair-intake-print-root){display:none!important}#repair-intake-print-root{display:block!important}#repair-intake-print-root *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
const CELL = "border border-gray-200 px-2 py-1.5";

export function RepairIntakeSheetButton({ job, disabled }: { job: RepairJob; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const download = () => { try { window.print(); setFailed(false); } catch { setFailed(true); } };
  return (
    <>
      <span className="inline-flex flex-wrap items-center gap-2">
        <Button variant="secondary" iconLeft="print" disabled={disabled} onClick={() => setOpen(true)}>พิมพ์ใบรับยานพาหนะ</Button>
        <AddedTag>ตัวอย่าง · รอแบบฟอร์ม กฟภ.</AddedTag>
      </span>
      <Modal open={open} size="xl" onClose={() => setOpen(false)} title="ตัวอย่างใบรับยานพาหนะ"
        description="ชื่อผู้ลงนามคือผู้ที่เลือกไว้ตอนส่งคำขอลงนาม · วันที่ใต้ชื่อคือวันที่ลงนามในระบบ"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>ปิด</Button><Button iconLeft="download" onClick={download}>ดาวน์โหลด PDF</Button></>}>
        {failed && <Alert tone="error" title="ออกใบรับยานพาหนะไม่สำเร็จ">ระบบสร้างไฟล์ PDF ไม่ได้ในตอนนี้ ข้อมูลที่บันทึกไว้ไม่หาย กดดาวน์โหลดอีกครั้งได้</Alert>}
        <Sheet job={job} />
      </Modal>
      {open && createPortal(<div id="repair-intake-print-root"><style>{PRINT_CSS}</style><Sheet job={job} print /></div>, document.body)}
    </>
  );
}

function Sheet({ job, print }: { job: RepairJob; print?: boolean }) {
  const v = vehicleOf(job.plate);
  const it = job.intake;
  const signed = [!!it?.signed[0], !!it?.signed[1]];
  const signedDate = job.updatedAt; // วันที่ลงนามในระบบ (ต้นแบบใช้วันที่อัปเดตล่าสุดของใบ)
  const signers = [
    { label: "ผู้ส่งมอบยานพาหนะ (หน่วยงาน)", name: personOf(it?.delivererId)?.name ?? "", done: signed[0] },
    { label: "ผู้รับมอบยานพาหนะ (กบค.)", name: personOf(it?.receiverId)?.name ?? "", done: signed[1] },
  ];
  return (
    <div className={print ? "flex w-full flex-col gap-4 bg-white text-[12px] leading-relaxed text-black" : "mx-auto flex w-full max-w-3xl flex-col gap-4 border border-gray-300 bg-white p-8 text-sm leading-relaxed text-black shadow-sm"}>
      <header className="flex flex-col items-center gap-1 text-center">
        <p className="text-xs text-gray-600">การไฟฟ้าส่วนภูมิภาค · กองบำรุงรักษาและควบคุมยานพาหนะ (กบค.)</p>
        <h3 className="text-lg font-semibold">ใบรับยานพาหนะ (ตรวจรับก่อนซ่อม)</h3>
      </header>
      <div className="flex flex-wrap justify-between gap-2 border-b border-gray-300 pb-2 text-xs text-gray-700">
        <span>ใบแจ้งซ่อม {job.no}</span><span>วันที่แจ้งซ่อม {job.createdAt}</span><span>วันที่ออกเอกสาร {today()}</span>
      </div>
      <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">ข้อมูลยานพาหนะ</h4>
      <dl className="grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
        {([["ทะเบียน", `${v.plate} ${v.provinceShort}`], ["ยี่ห้อ/รุ่น", `${v.brand} ${v.model}`], ["ประเภท", v.type], ["สังกัด", v.unit], ["เลขไมล์", job.mileage ? `${job.mileage.toLocaleString("en-US")} กม.` : "—"], ["รูปสภาพก่อนซ่อม", `${it?.photos ?? 0} รูป (ไม่พิมพ์ในใบนี้)`]] as [string, string][]).map(([k, x]) => (
          <div key={k}><dt className="text-[11px] font-semibold text-gray-600">{k}</dt><dd>{x}</dd></div>
        ))}
      </dl>
      <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">รายการเอกสารรับยานพาหนะ</h4>
      <table className="w-full border-collapse text-xs">
        <thead><tr className="bg-gray-100">{["รายการ", "มี", "ไม่มี", "ชำรุด", "ผิดรุ่น", "หมายเหตุ"].map((h) => <th key={h} className={`${CELL} text-left font-semibold`}>{h}</th>)}</tr></thead>
        <tbody>
          {INTAKE_DOCS.map((d, i) => {
            const r = it?.docs[i];
            return (
              <tr key={d} className="[break-inside:avoid]">
                <td className={CELL}>{i + 1}. {d}{i === 4 && it?.battery?.brand ? ` · ${it.battery.brand} · ${it.battery.qty} ลูก` : ""}</td>
                <td className={`${CELL} text-center`}>{r?.v === "have" ? "✓" : ""}</td><td className={`${CELL} text-center`}>{r?.v === "none" ? "✓" : ""}</td>
                <td className={`${CELL} text-center`}>{r?.broken ? "✓" : ""}</td><td className={`${CELL} text-center`}>{r?.wrong ? "✓" : ""}</td><td className={CELL}>{r?.note || "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">รายละเอียดการตรวจสภาพก่อนซ่อม</h4>
      <table className="w-full border-collapse text-xs">
        <thead><tr className="bg-gray-100">{["รายการ", "ผล", "หมายเหตุ"].map((h) => <th key={h} className={`${CELL} text-left font-semibold`}>{h}</th>)}</tr></thead>
        <tbody>
          {INSPECT_ITEMS.map((x, i) => (
            <tr key={x} className="[break-inside:avoid]"><td className={CELL}>{i + 1}. {x}</td><td className={CELL}>{it?.check[i] === "ok" ? "ปกติ" : it?.check[i] === "fix" ? "ต้องซ่อม" : "-"}</td><td className={CELL}>{it?.notes[i] || "-"}</td></tr>
          ))}
        </tbody>
      </table>
      <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">ผู้ลงนาม</h4>
      <div className="grid grid-cols-2 gap-6 pt-2 text-center text-xs [break-inside:avoid]">
        {signers.map((s) => (
          <div key={s.label} className="flex flex-col gap-1">
            <p className={s.done ? "border-b border-dotted border-gray-500 px-1 pb-1 pt-6 text-sm font-semibold" : "border-b border-dotted border-gray-500 px-1 pb-1 pt-6 text-xs text-warning-700"}>{s.done ? s.name : `(รอลงนาม · ${s.name || "ยังไม่เลือกผู้ลงนาม"})`}</p>
            <p>{s.label}</p>
            <p className="text-[11px] text-gray-600">{s.done ? `ลงนามเมื่อ ${signedDate}` : "ยังไม่ลงนาม · ไม่มีวันที่"}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-gray-600">ข้อมูลทั้งหมดเป็นข้อมูลจำลอง · ร่างต้นแบบ รอแบบฟอร์ม กฟภ. (OQ-R5)</p>
    </div>
  );
}
