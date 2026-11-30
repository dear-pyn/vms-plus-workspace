"use client";
/** ส่งกลับแก้ไข (ทาง A · เจ้าของงาน 27 พ.ย. 2569): ขั้น 6 ข้อมูลที่กรอกในขั้น 6 ได้ยังเป็นช่องกรอกตามเดิม
 *  ส่วนรูปภาพ/เอกสารที่มาจากขั้นอื่น (กรอกในขั้น 6 ไม่ได้) แสดงแบบอ่าน + ปุ่ม "แก้ไข" ของตัวเอง
 *  เจ้าของงาน 27 พ.ย. 2569 "แก้ไขนัดหมายไม่ได้ แก้ได้แค่ข้อมูล": นัดหมาย (ขั้น 1 · 5) ไม่เปิดแก้ · รูปภาพ/เอกสารแก้ได้
 *  ขอบเขตต้นแบบ: ขั้น 2 รูปก่อน Overhaul · ขั้น 4 รูปหลัง Overhaul · เอกสาร Safety Inspection (บังคับ) · เอกสารอื่น ๆ */
import { useState } from "react";
import { Button } from "@ui/Button";
import { SectionHeader } from "@ui/PageHeader";
import { ACCEPT, MAX_MB, Uploader } from "../plan/PlanForm";
import { FileRow } from "../plan/PlanDetail";
import { PhotoUploader } from "../shared/PhotoUploader";
import type { Inspection, Photo } from "../po/types";
import type { PlanFile } from "../plan/types";

const MAX_FILES = 10;

export function SentBackAttachments({ inspection, onSave, intakePhotos, onSaveIntakePhotos }: {
  inspection?: Inspection; onSave: (next: Inspection) => Promise<boolean>;
  /** ขั้น 2 รูปก่อน Overhaul */
  intakePhotos?: Photo[]; onSaveIntakePhotos?: (photos: Photo[]) => Promise<boolean>;
}) {
  const base: Inspection = inspection ?? { safety: [], other: [], photos: [] };
  const [editing, setEditing] = useState(false);
  const [d, setD] = useState<Inspection>(base);
  const [err, setErr] = useState<{ safety?: string; other?: string }>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  function add(k: "safety" | "other", list: File[]) {
    const bad = list.find((f) => !ACCEPT.test(f.name) || f.size > MAX_MB * 1024 * 1024);
    const ok: PlanFile[] = list.filter((f) => ACCEPT.test(f.name) && f.size <= MAX_MB * 1024 * 1024).map((f) => ({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) }));
    const room = MAX_FILES - d[k].length;
    setErr((e) => ({ ...e, [k]: bad ? `${bad.name}: รองรับเฉพาะ PDF, JPG หรือ PNG ขนาดไม่เกิน ${MAX_MB} MB` : ok.length > room ? `แนบได้ไม่เกิน ${MAX_FILES} ไฟล์` : "" }));
    setD((x) => ({ ...x, [k]: [...x[k], ...ok.slice(0, Math.max(0, room))] }));
  }
  const remove = (k: "safety" | "other", name: string) => setD((x) => ({ ...x, [k]: x[k].filter((f) => f.name !== name) }));

  async function save() {
    if (busy || !d.safety.length) return;
    setBusy(true);
    const ok = await onSave(d);
    setBusy(false);
    if (ok) setEditing(false);
  }

  const files = (label: string, list: PlanFile[]) => (
    <div className="flex flex-col gap-2">
      <h3 className="text-md font-semibold text-gray-600">{label}</h3>
      {list.length ? <ul className="flex flex-col gap-2">{list.map((f) => <FileRow key={f.name} file={f} />)}</ul> : <span className="text-sm text-gray-600">ไม่มีไฟล์</span>}
    </div>
  );

  return (
    <>
    {intakePhotos && onSaveIntakePhotos && <IntakePhotos photos={intakePhotos} onSave={onSaveIntakePhotos} />}
    <section className="flex flex-col gap-4" aria-label="รูปภาพและเอกสารตรวจรับงาน">
      <SectionHeader title="รูปภาพและเอกสารตรวจรับงาน (ขั้น 4)"
        actions={!editing ? <Button variant="secondary" size="sm" iconLeft="edit" onClick={() => { setD(base); setErr({}); setEditing(true); }}>แก้ไข</Button> : undefined} />
      {editing ? (
        <div className="flex flex-col gap-6 rounded-lg border border-gray-200 p-6">
          <PhotoUploader label="รูปสภาพยานพาหนะหลัง Overhaul" optional photos={d.photos} disabled={busy} onBusyChange={setUploading} onChange={(photos) => setD((x) => ({ ...x, photos }))} />
          <Uploader label="เอกสาร Safety Inspection" files={d.safety} error={err.safety || undefined} onAdd={(l) => add("safety", l)} onRemove={(n) => remove("safety", n)} />
          <Uploader label="เอกสารอื่น ๆ" optional files={d.other} error={err.other || undefined} onAdd={(l) => add("other", l)} onRemove={(n) => remove("other", n)} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={busy}>ยกเลิก</Button>
            {/* ช่องบังคับ (Safety Inspection) ยังไม่ครบ = บันทึกไม่ได้ */}
            <Button loading={busy} disabled={uploading || !d.safety.length} onClick={save}>บันทึก</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6 rounded-lg bg-gray-50 p-6">
          <PhotoUploader label="รูปสภาพยานพาหนะหลัง Overhaul" photos={base.photos} readOnly />
          {files("เอกสาร Safety Inspection", base.safety)}
          {files("เอกสารอื่น ๆ", base.other)}
        </div>
      )}
    </section>
    </>
  );
}

/** ขั้น 2 รูปก่อน Overhaul — แสดงแบบอ่าน + ปุ่ม "แก้ไข" */
function IntakePhotos({ photos, onSave }: { photos: Photo[]; onSave: (photos: Photo[]) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const [d, setD] = useState<Photo[]>(photos);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  return (
    <section className="flex flex-col gap-4" aria-label="รูปภาพตรวจรับยานพาหนะ">
      <SectionHeader title="รูปภาพตรวจรับยานพาหนะ (ขั้น 2)"
        actions={!editing ? <Button variant="secondary" size="sm" iconLeft="edit" onClick={() => { setD(photos); setEditing(true); }}>แก้ไข</Button> : undefined} />
      {editing ? (
        <div className="flex flex-col gap-6 rounded-lg border border-gray-200 p-6">
          <PhotoUploader label="รูปสภาพยานพาหนะก่อน Overhaul" photos={d} disabled={busy} onBusyChange={setUploading} onChange={setD} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={busy}>ยกเลิก</Button>
            <Button loading={busy} disabled={uploading || !d.length} onClick={async () => { setBusy(true); const ok = await onSave(d); setBusy(false); if (ok) setEditing(false); }}>บันทึก</Button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg bg-gray-50 p-6"><PhotoUploader label="รูปสภาพยานพาหนะก่อน Overhaul" photos={photos} readOnly /></div>
      )}
    </section>
  );
}
