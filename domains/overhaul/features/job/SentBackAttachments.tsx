"use client";
/** ส่งกลับแก้ไข — แก้เอกสารที่มาจากขั้น 4 ทีละ section ในหน้าสรุปขั้น 7 (เจ้าของงาน 2 ธ.ค. 2569 · MTD-792)
 *  เดิม (27 พ.ย. 2569) อยู่เป็น section ใหม่ในขั้น 6 → เจ้าของงาน 2 ธ.ค. 2569 "แก้ไขที่ step 6 แบบไม่ต้องมี section ใหม่ และ step 7 แก้ไขตาม section"
 *  ขั้น 6 แก้ข้อมูลขั้น 6 ตามเดิม · ขั้น 7 section เอกสาร Safety Inspection (บังคับ) · เอกสารอื่น ๆ มีปุ่ม "แก้ไข" ของตัวเอง
 *  เจ้าของงาน 2 ธ.ค. 2569 "step 7 แก้ไขแค่เอกสารพอ": รูปก่อน/หลัง Overhaul ไม่เปิดแก้
 *  เจ้าของงาน 27 พ.ย. 2569 "แก้ไขนัดหมายไม่ได้ แก้ได้แค่ข้อมูล": นัดหมาย (ขั้น 1 · 5) ไม่เปิดแก้ */
import { useState, type ReactNode } from "react";
import { Button } from "@ui/Button";
import { Modal } from "@ui/Modal";
import { SectionLabel } from "@ui/PageHeader";
import { ACCEPT, MAX_MB, Uploader } from "../plan/PlanForm";
import type { PlanFile } from "../plan/types";

const MAX_FILES = 10;

/** section ในหน้าสรุปที่แก้ได้ — แบบเดียวกับ VMS Plus (ข้อมูลพนักงานขับรถ › เอกสารเพิ่มเติม · อุบัติเหตุ › เอกสารแนบประกอบ):
 *  ปุ่มตัวอักษร "แก้ไข" มุมขวาหัว section → modal "แก้ไข{ชื่อ section}" → "ยกเลิก" / "บันทึก" (เจ้าของงาน 2 ธ.ค. 2569 ส่งภาพตัวอย่าง) */
function EditableSection({ title, view, form, canSave, onOpen, onSave, busy }: {
  title: string; view: ReactNode; form: ReactNode; canSave: boolean; onOpen: () => void; onSave: () => Promise<boolean>; busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="flex flex-col gap-4" aria-label={title}>
      <SectionLabel title={title}
        actions={<Button variant="tertiaryBrand" size="sm" onClick={() => { onOpen(); setOpen(true); }}>แก้ไข</Button>} />
      {view}
      <Modal open={open} title={`แก้ไข${title}`} cancelLabel="ยกเลิก" confirmLabel="บันทึก"
        confirmLoading={busy} confirmDisabled={!canSave /* ช่องบังคับยังไม่ครบ = บันทึกไม่ได้ (MTD-796) */}
        onClose={() => !busy && setOpen(false)}
        onConfirm={async () => { if (await onSave()) setOpen(false); }}>
        {form}
      </Modal>
    </section>
  );
}

/** เอกสารขั้น 4 (Safety Inspection บังคับ · เอกสารอื่น ๆ ไม่บังคับ) */
export function EditFilesSection({ title, files, required, view, onSave }: { title: string; files: PlanFile[]; required?: boolean; view: ReactNode; onSave: (files: PlanFile[]) => Promise<boolean> }) {
  const [d, setD] = useState<PlanFile[]>(files);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  function add(list: File[]) {
    const bad = list.find((f) => !ACCEPT.test(f.name) || f.size > MAX_MB * 1024 * 1024);
    const ok: PlanFile[] = list.filter((f) => ACCEPT.test(f.name) && f.size <= MAX_MB * 1024 * 1024).map((f) => ({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) }));
    const room = MAX_FILES - d.length;
    setErr(bad ? `${bad.name}: รองรับเฉพาะ PDF, JPG หรือ PNG ขนาดไม่เกิน ${MAX_MB} MB` : ok.length > room ? `แนบได้ไม่เกิน ${MAX_FILES} ไฟล์` : "");
    setD((x) => [...x, ...ok.filter((f) => !x.some((y) => y.name === f.name)).slice(0, Math.max(0, room))]);
  }
  return (
    <EditableSection title={title} view={view} busy={busy}
      canSave={!required || d.length > 0}
      onOpen={() => { setD(files); setErr(""); }}
      onSave={async () => { setBusy(true); const ok = await onSave(d); setBusy(false); return ok; }}
      form={<Uploader label={title} optional={!required} files={d} error={err || undefined} onAdd={add} onRemove={(n) => setD((x) => x.filter((f) => f.name !== n))} />} />
  );
}
