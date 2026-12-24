"use client";
/** MTD-1271 · ใบรับมอบยานพาหนะ (PDF) จากขั้น 2 ตรวจรับยานพาหนะ — ร่างต้นแบบ 24 ธ.ค. 2569 (pending ยังไม่ผ่านเจ้าของงาน)
 *  เจ้าของงาน 24/12/2569: ออกเป็น PDF · หน้าตาเหมือนหน้าตรวจรับยานพาหนะ มีวันที่ มีข้อมูลชัดเจน ·
 *  ลายเซ็น = ชื่อผู้ลงนามที่เลือกไว้ตอนส่งคำขอลงนามแล้ว (ไม่ใช่เส้นเว้นว่าง) + วันที่ลงนามในระบบ
 *  ยังไม่ลงนาม = "(รอลงนาม · ชื่อ)" ไม่มีวันที่ (EC-03 · ออกได้หรือไม่ = OQ-03) · ไม่เรียกระบบภายนอก
 *  ต้นแบบ: ปุ่ม "ดาวน์โหลด PDF" ใช้การพิมพ์ของเบราว์เซอร์ (บันทึกเป็น PDF) · ของจริงสร้างที่ BE */
import { useState } from "react";
import { createPortal } from "react-dom";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { Modal } from "@ui/Modal";
import type { CheckItem, Intake, Staff } from "../po/types";
import { isBrandQty } from "./intake";

export interface SheetVehicle {
  plate: string;
  make?: string;
  model?: string;
  type?: string;
  affiliation?: string;
  poId?: string;
  planId?: string;
  garageName?: string;
}

export interface SheetData {
  date: string;
  mileage: string;
  hours: string;
  checks: CheckItem[];
  photoCount: number;
  delivererId: string;
  receiverId: string;
}

const SIDE = { "หน่วยงาน": "ผู้ส่งมอบยานพาหนะ (หน่วยงาน)", "กบค.": "ผู้รับมอบยานพาหนะ (กบค.)" } as const;

/** วันที่ออกเอกสาร dd/mm/yyyy (พ.ศ.) */
function today() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear() + 543}`;
}

export function IntakeSheetButton({ vehicle, intake, data, staff, disabled }: { vehicle: SheetVehicle; intake?: Intake; data: SheetData; staff: Staff[]; /** ยังลงนามไม่ครบ (ต้นแบบ: พิมพ์ได้เมื่อลงนามครบ · OQ-03) */ disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = (id: string) => staff.find((s) => s.id === id)?.name ?? "";
  const signerOf = (side: "หน่วยงาน" | "กบค.", id: string) => {
    const a = intake?.approvals.find((x) => x.side === side);
    return { side, name: name(a?.staffId ?? id), at: a?.result === "approved" ? a.at?.split(" ")[0] : undefined  /* OQ-07 (เจ้าของงาน 25/12/2569): แสดงเฉพาะวันที่ ไม่แสดงเวลา */ };
  };
  const signers = [signerOf("หน่วยงาน", data.delivererId), signerOf("กบค.", data.receiverId)];
  const brandOf = (c: CheckItem) => (isBrandQty(c) ? ` · ${c.brand || "—"} · ${c.count || "—"}` : "");

  function download() {
    try { window.print(); setFailed(false); } catch { setFailed(true); }
  }

  const sheetProps = { vehicle, data, signers, brandOf };

  return (
    <>
      <Button variant="secondary" iconLeft="print" disabled={disabled} onClick={() => setOpen(true)}>พิมพ์ใบรับมอบยานพาหนะ (PDF)</Button>
      <Modal open={open} size="xl" onClose={() => setOpen(false)} title="ตัวอย่างใบรับมอบยานพาหนะ"
        description="ชื่อผู้ลงนามคือผู้ที่เลือกไว้ตอนส่งคำขอลงนาม · วันที่ใต้ชื่อคือวันที่ลงนามในระบบ"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>ปิด</Button><Button iconLeft="download" onClick={download}>ดาวน์โหลด PDF</Button></>}>
        {failed && <Alert title="ออกใบรับมอบไม่สำเร็จ">ระบบสร้างไฟล์ PDF ไม่ได้ในตอนนี้ ข้อมูลที่บันทึกไว้ไม่หาย กดดาวน์โหลดอีกครั้งได้</Alert>}
        <Sheet {...sheetProps} />
      </Modal>
      {open && createPortal(<div id="handover-print-root"><style>{PRINT_CSS}</style><Sheet {...sheetProps} print /></div>, document.body)}
    </>
  );
}

const PRINT_CSS = `#handover-print-root{display:none}@media print{@page{size:A4;margin:14mm}body>*:not(#handover-print-root){display:none!important}#handover-print-root{display:block!important}#handover-print-root *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;

type Signer = { side: "หน่วยงาน" | "กบค."; name: string; at?: string };

function Sheet({ vehicle, data, signers, brandOf, print }: { vehicle: SheetVehicle; data: SheetData; signers: Signer[]; brandOf: (c: CheckItem) => string; print?: boolean }) {
  return (
<div className={print ? "flex w-full flex-col gap-4 bg-white text-[12px] leading-relaxed text-black" : "mx-auto flex w-full max-w-3xl flex-col gap-4 border border-gray-300 bg-white p-8 text-sm leading-relaxed text-black shadow-sm"}>
  <header className="flex flex-col items-center gap-1 text-center">
    <p className="text-xs text-gray-600">การไฟฟ้าส่วนภูมิภาค · กองบำรุงรักษาและควบคุมยานพาหนะ (กบค.)</p>
    <h3 className="text-lg font-semibold">ใบรับมอบยานพาหนะ (ตรวจรับยานพาหนะก่อน Overhaul)</h3>
  </header>
  <div className="flex flex-wrap justify-between gap-2 border-b border-gray-300 pb-2 text-xs text-gray-700">
    <span>{vehicle.poId ? `${vehicle.poId}` : "—"}{vehicle.planId ? ` · แผน ${vehicle.planId}` : ""}</span>
    <span>วันที่ตรวจรับยานพาหนะ {data.date || "—"}</span>
    <span>วันที่ออกเอกสาร {today()}</span>
  </div>

  <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">ข้อมูลยานพาหนะ</h4>
  <dl className="grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
    {([
      ["ทะเบียน", vehicle.plate], ["ยี่ห้อ/รุ่น", [vehicle.make, vehicle.model].filter(Boolean).join(" ") || "—"], ["ประเภท", vehicle.type || "—"],
      ["สังกัด", vehicle.affiliation || "—"], ["เลขไมล์ปัจจุบัน", data.mileage ? `${data.mileage} กม.` : "—"], ["ชั่วโมงการทำงานปัจจุบัน", data.hours ? `${data.hours} ชม.` : "—"],
      ["อู่/ศูนย์บริการ", vehicle.garageName || "—"], ["รูปสภาพยานพาหนะก่อน Overhaul", `${data.photoCount} รูป (ไม่พิมพ์ในใบนี้)`],
    ] as Array<[string, string]>).map(([k, v]) => (
      <div key={k}><dt className="text-[11px] font-semibold text-gray-600">{k}</dt><dd>{v}</dd></div>
    ))}
  </dl>

  <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">รายการเอกสารรับยานพาหนะ</h4>
  <table className="w-full border-collapse text-xs">
    <thead>
      <tr className="bg-gray-100">
        {["รายการ", "มี", "ไม่มี", "ชำรุด", "ผิดรุ่น", "หมายเหตุ"].map((h) => <th key={h} className="border border-gray-200 px-2 py-1.5 text-left font-semibold">{h}</th>)}
      </tr>
    </thead>
    <tbody>
      {data.checks.map((c, i) => (
        <tr key={c.item} className="[break-inside:avoid]">
          <td className="border border-gray-200 px-2 py-1.5">{i + 1}. {c.item}{brandOf(c)}</td>
          <td className="border border-gray-200 px-2 py-1.5 text-center">{c.has === true ? "✓" : ""}</td>
          <td className="border border-gray-200 px-2 py-1.5 text-center">{c.has === false ? "✓" : ""}</td>
          <td className="border border-gray-200 px-2 py-1.5 text-center">{c.damaged ? "✓" : ""}</td>
          <td className="border border-gray-200 px-2 py-1.5 text-center">{c.wrongModel ? "✓" : ""}</td>
          <td className="border border-gray-200 px-2 py-1.5">{c.note || "-"}</td>
        </tr>
      ))}
    </tbody>
  </table>

  <h4 className="border-l-4 border-brand-700 pl-2 text-sm font-semibold">ผู้ลงนาม</h4>
  <div className="grid grid-cols-2 gap-6 pt-2 text-center text-xs [break-inside:avoid]">
    {signers.map((s) => (
      <div key={s.side} className="flex flex-col gap-1">
        <p className={s.at ? "border-b border-dotted border-gray-500 px-1 pb-1 pt-6 text-sm font-semibold" : "border-b border-dotted border-gray-500 px-1 pb-1 pt-6 text-xs text-warning-700"}>
          {s.at ? s.name : `(รอลงนาม · ${s.name || "ยังไม่เลือกผู้ลงนาม"})`}
        </p>
        <p>{SIDE[s.side]}</p>
        <p className="text-[11px] text-gray-600">{s.at ? `ลงนามเมื่อ ${s.at}` : "ยังไม่ลงนาม · ไม่มีวันที่"}</p>
      </div>
    ))}
  </div>
  <p className="text-[11px] text-gray-600">ข้อมูลทั้งหมดเป็นข้อมูลจำลอง · ร่างต้นแบบ MTD-1271 ยังไม่ผ่านเจ้าของงาน</p>
</div>
  );
}
