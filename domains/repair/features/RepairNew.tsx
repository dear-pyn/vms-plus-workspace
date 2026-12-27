"use client";
/** แจ้งซ่อม 4 ขั้น (UAT /maintain-d/repair-utility-vehicle/new · 20 พ.ย. 2569)
 *  1 ข้อมูลยานพาหนะและผู้แจ้ง · 2 อาการเสียและรายละเอียดเหตุการณ์ · 3 อะไหล่ที่แนะนำ · 4 ยืนยันการแจ้งซ่อม
 *  พฤติกรรมที่เห็นใน UAT: เลือกยานพาหนะแล้วมีกล่องสรุป (ทะเบียน · จังหวัด · ช่างคุมรถ) · ยานพาหนะที่มีกระเช้า/เครน มีช่อง "ส่วนที่ต้องการแจ้งซ่อม" ·
 *    ช่องเอกสารแนบแสดงเฉพาะ "ซ่อมศูนย์บริการ/อู่" · ช่องตามงบ: หน่วยงานอื่น = ศูนย์ต้นทุน · งบลงทุน = WBS/โครงข่าย/กิจกรรม · อื่น ๆ = โปรดระบุเหตุผล ·
 *    ส่งอนุมัติ → กล่อง "ยืนยันการส่งอนุมัติ" → การ์ดส่งเรื่องเรียบร้อย + toast "แจ้งซ่อมสำเร็จ"
 *  pending: ช่องบังคับของขั้น 1–2 (UAT ไม่แสดงข้อความ error ใต้ช่อง แค่ปิดปุ่มต่อไป) */
import { useState } from "react";
import { Button } from "@ui/Button";
import { Checkbox, CheckboxRow } from "@ui/Checkbox";
import { Combobox } from "@ui/Combobox";
import { Icon } from "@ui/Icon";
import { Modal } from "@ui/Modal";
import { PageHeader } from "@ui/PageHeader";
import { ProgressSteps } from "@ui/ProgressSteps";
import { SelectField } from "@ui/SelectField";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { cx } from "@ui/cx";
import { BUDGETS, COST_CENTERS, SYMPTOMS, VEHICLES, personOf, vehicleOf, type BudgetType } from "../mock/data";
import { DUP_BADGES, GEO_DENIED, RENTED_ALERT, activeWarrantyJob, dupWarning, geoText, locationOf, nowBE, todayBE, type PartLine, type RepairJob } from "./model";
import { Alert } from "@ui/Alert";
import { PHONE_9_10_ERROR, checkApproverExt, checkApproverPhone } from "./ext";
import { CostAlert, PartsPicker, jobCost } from "./parts";
import { loadGarages } from "../mock/store";
import { AddedNote, AddedTag } from "./ui";

const AddedNoteInline = () => <AddedNote>แก้ไขใบแจ้งซ่อมที่ถูกส่งกลับแก้ไข แล้วส่งใหม่กลับขั้นที่ส่งกลับ (JO1 7.2.2 · RS-03) — UAT ยังไม่มี · ใช้เลขที่ใบแจ้งซ่อมเดิม รอยืนยัน</AddedNote>;
import { RequestSummary } from "./RequestSummary";
import { MultiSelect, PersonPicker, SectionBar, UploadBox } from "./ui";

/** ผู้อนุมัติแจ้งซ่อม = หัวหน้าหน่วยงาน (ต้นแบบคงที่ · ไม่ผ่านตัวเลือก HR — ผู้ส่งเลือกผู้อนุมัติเฉพาะขั้นรับงาน/ปิดงาน OQ-A1) */
export const HEAD_ID = "p3";

const STEPS = ["ข้อมูลยานพาหนะและผู้แจ้ง", "อาการเสียและรายละเอียดเหตุการณ์", "อะไหล่ที่แนะนำ", "ยืนยันการแจ้งซ่อม"];

export interface Draft {
  plate: string; carUsable: boolean; requestMode: "self" | "med"; repairParts: ("chassis" | "equipment")[]; attachments: number;
  budget: RepairJob["budget"] | { type: "" }; reporterId: string; receiverId: string;
  symptoms: string[]; otherSymptom: string; mileage: string; hours: string; photos: number; note: string; parts: PartLine[];
  estimate: string; requestGarageId: string;
  /** RS-14 (รอยืนยัน OQ-A4/A5): ผู้ดูแลยานพาหนะเห็นชอบก่อนส่ง · เบอร์ผู้อนุมัติที่แก้ในใบงานนี้ (undefined = ใช้ตามข้อมูล HR · ไม่เขียนกลับ HR) */
  caretakerId: string; caretakerAck: boolean; approverPhone?: string; /** JO1 7.2.3.1 เลือก/เปลี่ยนผู้อนุมัติ (undefined = หัวหน้าหน่วยงานตั้งต้น) + แก้เฉพาะเบอร์ภายใน/เบอร์โทร */ approverId?: string; approverExt?: string;
  /** RS-13 (รอยืนยัน OQ-R3/R4): ตำแหน่งที่ยานพาหนะเสีย (ไม่บังคับ) · ยานพาหนะเช่า (เส้นทางซ่อมรอยืนยัน — ไม่เปลี่ยน flow) */
  locationText?: string; lat?: number; lng?: number; rented?: boolean;
}

/** งานค้างข้ามโมดูล (ต้นแบบ = ค่าคงที่ · ระบบจริงมาจากแผน Overhaul) — RS-12 */
const CROSS_OPEN: Record<string, { label: string }[]> = { "80-1004": [{ label: DUP_BADGES.overhaul }] };
export const newDraft = (): Draft => ({ plate: "", carUsable: true, requestMode: "self", repairParts: [], attachments: 0, budget: { type: "" }, reporterId: "p1", receiverId: "", symptoms: [], otherSymptom: "", mileage: "", hours: "", photos: 0, note: "", parts: [], estimate: "", requestGarageId: "", caretakerId: "", caretakerAck: false });

/** แก้ไขใบแจ้งซ่อมที่ถูกส่งกลับแก้ไข (JO1 7.2.2 "สามารถแก้ไข/ยกเลิกการแจ้งซ่อมได้ กรณีถูกตีกลับหรือไม่อนุมัติ") — เติมฟอร์มจากใบเดิม */
export function draftFromJob(j: RepairJob): Draft {
  return {
    plate: j.plate, carUsable: j.carUsable, requestMode: j.requestMode, repairParts: j.repairParts, attachments: j.attachments, budget: j.budget, reporterId: j.reporterId, receiverId: j.receiverId,
    symptoms: j.symptoms, otherSymptom: j.otherSymptom ?? "", mileage: j.mileage ? String(j.mileage) : "", hours: j.hours ? String(j.hours) : "", photos: j.photos, note: j.note ?? "", parts: j.requestedParts,
    estimate: j.estimate ?? "", requestGarageId: j.requestGarageId ?? "",
    locationText: j.location?.text, lat: j.location?.lat, lng: j.location?.lng, rented: j.vehicleKind === "rented",
    caretakerId: j.caretaker?.id ?? "", caretakerAck: !!j.caretaker?.acked, approverPhone: j.approvals?.filter((a) => a.kind === "request").pop()?.approverPhone, approverId: j.approvals?.filter((a) => a.kind === "request").pop()?.approverId, approverExt: j.approvals?.filter((a) => a.kind === "request").pop()?.approverExt,
  };
}

function toJob(d: Draft): RepairJob {
  return {
    id: "draft", no: "-", createdAt: todayBE(), updatedAt: todayBE(), status: "waiting_unit_head_approval", plate: d.plate, carUsable: d.carUsable, requestMode: d.requestMode,
    repairParts: d.repairParts, attachments: d.attachments, budget: d.budget as RepairJob["budget"], reporterId: d.reporterId, receiverId: d.receiverId, symptoms: d.symptoms,
    otherSymptom: d.otherSymptom, mileage: Number(d.mileage || 0), hours: Number(d.hours || 0), photos: d.photos, note: d.note, requestedParts: d.parts,
    location: locationOf({ text: d.locationText ?? "", lat: d.lat, lng: d.lng }), vehicleKind: d.rented ? "rented" : undefined,
    estimate: d.requestMode === "self" ? d.estimate || undefined : undefined, requestGarageId: d.requestMode === "self" ? d.requestGarageId || undefined : undefined,
    history: [{ at: nowBE(), byId: d.reporterId, detail: "แจ้งซ่อม" }],
    caretaker: d.caretakerId ? { id: d.caretakerId, acked: d.caretakerAck, at: d.caretakerAck ? nowBE() : undefined } : undefined,
    /* ส่งอนุมัติแจ้งซ่อมถึงหัวหน้าหน่วยงาน — noticeId ใส่ที่หน้าต้นแบบตอนบันทึก (เบอร์ที่แก้เก็บในใบงานนี้เท่านั้น) */
    approvals: [{ kind: "request", approverId: d.approverId ?? HEAD_ID, approverPhone: (d.approverPhone ?? personOf(d.approverId ?? HEAD_ID)?.phone ?? "").trim() || undefined, approverExt: d.approverExt?.trim() || undefined, sentById: d.reporterId, sentAt: nowBE(), noticeId: "", fromStatus: "waiting_unit_head_approval" }],
  };
}

export function RepairNew({ draft, setDraft, onSubmit, onList, onBack, editNo, jobs = [] }: { /** ใบทั้งหมด — ใช้เตือนงานค้าง/ประกัน (RS-12 · RS-09) */ jobs?: RepairJob[]; draft: Draft; setDraft: (d: Draft) => void; onSubmit: (j: RepairJob) => string; onList: () => void; onBack: () => void; /** มีค่า = แก้ไขใบแจ้งซ่อมเดิมแล้วส่งใหม่ */ editNo?: string }) {
  const [step, setStep] = useState(1);
  const [garages] = useState(loadGarages);
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const d = draft;
  const set = (p: Partial<Draft>) => setDraft({ ...d, ...p });
  const v = d.plate ? vehicleOf(d.plate) : null;
  const b = d.budget;
  const budgetOk = b.type !== "" && (b.type !== "other" || !!b.costCenter) && (b.type !== "invest" || (!!b.wbs && !!b.network && !!b.activity)) && (b.type !== "etc" || !!b.reason?.trim());
  const ok1 = !!v && budgetOk && !!d.receiverId && (!v.crane || d.repairParts.length > 0);
  const ok2 = d.symptoms.length > 0 || !!d.otherSymptom.trim();
  /* RS-14: เลือกผู้ดูแลยานพาหนะแล้วต้องติ๊ก "เห็นชอบแล้ว" จึงส่งได้ · เบอร์ผู้อนุมัติที่แก้ต้องถูกรูปแบบ (K5) */
  const approverId = d.approverId ?? HEAD_ID;
  const head = personOf(approverId);
  const phone = d.approverPhone ?? head?.phone ?? "";
  const phoneError = checkApproverPhone(phone);
  const extError = checkApproverExt(d.approverExt);
  const ok4 = (!d.caretakerId || d.caretakerAck) && !phoneError && !extError;
  const [geoMsg, setGeoMsg] = useState("");
  const dup = v ? dupWarning(jobs, CROSS_OPEN, v.plate, editNo ? jobs.find((j) => j.no === editNo)?.id : undefined) : null;
  const war = v ? activeWarrantyJob(jobs, v.plate, todayBE()) : undefined;
  const useHere = () => {
    if (!navigator.geolocation) { setGeoMsg(GEO_DENIED); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { setGeoMsg(""); set({ lat: p.coords.latitude, lng: p.coords.longitude, locationText: d.locationText?.trim() ? d.locationText : geoText(p.coords.latitude, p.coords.longitude) }); },
      () => setGeoMsg(GEO_DENIED),
      { timeout: 8000 },
    );
  };
  const next = () => { setStep((s) => s + 1); window.scrollTo({ top: 0 }); };

  if (done) {
    return (
      <div className="flex flex-col gap-6 px-8 py-6 max-md:px-4">
        <ProgressSteps steps={STEPS} current={5} plainNumbers size="sm" />
        <div className="mx-auto flex w-full max-w-120 flex-col items-center gap-4 rounded-xl border border-gray-200 px-8 py-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success-50 text-success-600"><Icon name="check_circle" size={32} /></span>
          <p className="text-sm text-gray-700">{editNo ? "ส่งใบแจ้งซ่อมใหม่เรียบร้อย เลขที่ใบแจ้งซ่อม" : "ส่งเรื่องเรียบร้อย เลขที่ใบแจ้งซ่อม"}</p>
          <p className="text-xl font-semibold text-black">{done}</p>
          <span className="rounded-full border border-brand-200 bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-900">{editNo ? "ส่งกลับไปยังขั้นที่ส่งกลับแก้ไขแล้ว" : `ส่งขออนุมัติแล้ว — รอ ${head?.name} อนุมัติ`}</span>
          <p className="text-xs text-gray-600">ใบแจ้งซ่อมจะยังไม่เดินต่อจนกว่าหัวหน้าจะอนุมัติ · เมื่ออนุมัติแล้วจะไปยัง &quot;งานคัดแยก กรย.&quot; อัตโนมัติ</p>
          <Button block onClick={onList}>ดูสถานะเรื่องของฉัน</Button>
          <Button block variant="secondary" onClick={() => { setDraft(newDraft()); setStep(1); setDone(null); }}>แจ้งซ่อมเรื่องใหม่</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-8 py-6 max-md:px-4">
      <PageHeader crumbs={[{ label: "จัดการงานซ่อม", onClick: onList }, { label: editNo ? `แก้ไขใบแจ้งซ่อม ${editNo}` : "แจ้งซ่อม" }]} title={<span className="text-xl">{editNo ? `แก้ไขใบแจ้งซ่อม ${editNo}` : "แจ้งซ่อม"}</span>} />
      {editNo && <AddedNoteInline />}
      <ProgressSteps steps={STEPS} current={step} plainNumbers size="sm" onSelect={(n) => n < step && setStep(n)} label="ขั้นตอนการแจ้งซ่อม" />

      {step === 1 && (
        <div className="flex flex-col gap-5 pt-4">
          <Combobox
            label="ยานพาหนะ"
            value={d.plate}
            onChange={(p) => set({ plate: p, repairParts: [] })}
            placeholder="ค้นหายานพาหนะด้วยหมายเลขทะเบียน"
            options={VEHICLES.map((x) => { const dw = dupWarning(jobs, CROSS_OPEN, x.plate); return { value: x.plate, label: `${x.plate} ${x.province} ${x.brand} ${x.model}`, sub: dw ? [...new Set(dw.items.map((i) => i.label))].join(" · ") : undefined }; })}
          />
          {dup && (
            <Alert tone="warning" title={`ยานพาหนะนี้มีงานค้าง ${dup.count} รายการ`}>
              {dup.items.map((i) => (i.no ? `${i.label} ${i.no}` : i.label)).join(" · ")} · ตรวจสอบก่อนส่ง ระบบไม่บล็อกการแจ้งซ่อม <AddedTag />
            </Alert>
          )}
          {war && (
            <Alert tone="info" title="ยานพาหนะนี้ยังอยู่ในระยะรับประกันงานซ่อม">
              จากใบแจ้งซ่อม {war.no} ถึงวันที่ {war.until} · พิจารณาเคลมกับผู้ซ่อมเดิมก่อน ระบบไม่บล็อกการแจ้งซ่อม <AddedTag />
            </Alert>
          )}
          {v && (
            <dl className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-6 md:grid-cols-3" aria-label="สรุปข้อมูลยานพาหนะ">
              {[["ทะเบียน", `${v.plate} ${v.province}`], ["จังหวัด", v.province], ["ช่างคุมรถ", v.mechanic || "-"]].map(([k, val]) => (
                <div key={k} className="flex flex-col gap-1"><dt className="text-sm font-semibold text-black">{k}</dt><dd className="text-sm text-gray-700">{val}</dd></div>
              ))}
            </dl>
          )}
          <div className={cx("grid grid-cols-1 gap-5", v?.crane ? "md:grid-cols-3" : "md:grid-cols-[1fr_2fr]")}>
            <RadioRow label="สถานะรถตอนนี้" value={d.carUsable ? "1" : "0"} onChange={(x) => set({ carUsable: x === "1" })} options={[["1", "ใช้งานได้"], ["0", "ใช้งานไม่ได้"]]} />
            <RadioRow label="รูปแบบการซ่อม" value={d.requestMode} onChange={(x) => set({ requestMode: x as Draft["requestMode"] })} options={[["self", "ซ่อมศูนย์บริการ/อู่"], ["med", "ซ่อมโดย กบค."]]} />
            {v?.crane && (
              <div className="flex flex-col gap-3">
                <span className="text-md font-semibold text-black">ส่วนที่ต้องการแจ้งซ่อม</span>
                <div className="flex flex-wrap gap-6">
                  {(["chassis", "equipment"] as const).map((p) => (
                    <CheckboxRow key={p} checked={d.repairParts.includes(p)} onChange={(on) => set({ repairParts: on ? [...d.repairParts, p] : d.repairParts.filter((x) => x !== p) })}>
                      {p === "chassis" ? "ตัวรถ" : v.type.includes("เครน") ? "เครน" : "กระเช้าแก้ไฟ"}
                    </CheckboxRow>
                  ))}
                </div>
              </div>
            )}
          </div>
          {d.requestMode === "self" && (
            /* เจ้าของงาน 23 พ.ย. 2569: section อู่ — เลือกชื่ออู่ก่อน → แนบเอกสาร (ใบเสนอราคา) → มีเอกสารแล้วจึงกรอกราคาประเมิน */
            <section className="flex flex-col gap-4">
              <SectionBar extra={<AddedTag />} description="ค้นหาจากรายชื่อ อู่/ศูนย์บริการ (JO1 7.2.2) · ราคาประเมินใช้เตือนค่าซ่อมเกิน 30% (7.2.3.1)">ศูนย์บริการ/อู่</SectionBar>
              <div className="md:w-1/2">
                <Combobox
                  label="ระบุอู่"
                  optional
                  placeholder="ค้นหาชื่อศูนย์บริการ/อู่ หรือจังหวัด"
                  value={d.requestGarageId}
                  onChange={(id) => set({ requestGarageId: id, ...(id ? {} : { attachments: 0, estimate: "" }) })}
                  options={garages.map((g) => ({ value: g.id, label: g.name, sub: [g.phone, g.address].filter(Boolean).join(" · "), keywords: `${g.code ?? ""} ${g.addr?.province ?? ""}` }))}
                />
              </div>
              {d.requestGarageId && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-md font-semibold text-black">ใบเสนอราคา/เอกสารจากอู่ <span className="font-normal text-gray-500">(ถ้ามี)</span></span>
                    <span className="text-xs text-gray-600">({d.attachments}/10)</span>
                  </div>
                  <UploadBox hint="PDF, JPG หรือ PNG ขนาดไฟล์ไม่เกิน 10 MB ต่อไฟล์" count={d.attachments} max={10} onAdd={(n) => set({ attachments: d.attachments + n })} />
                </div>
              )}
              {d.requestGarageId && d.attachments > 0 && (
                <div className="md:w-1/2">
                  <TextField label="ราคาประเมิน" optional suffix="บาท" inputMode="decimal" placeholder="0.00" helper="ตามใบเสนอราคาที่แนบ" value={d.estimate} onChange={(e) => set({ estimate: e.target.value.replace(/[^\d.]/g, "") })} />
                </div>
              )}
              {v && <CostAlert plate={v.plate} {...jobCost(toJob(d))} />}
            </section>
          )}
          <div className={cx("grid grid-cols-1 gap-5", b.type === "invest" ? "md:grid-cols-[2fr_1fr_1fr_1fr]" : b.type && b.type !== "own" && b.type !== "maint" ? "md:grid-cols-2" : "")}>
            <SelectField label="งบที่ตัด" icon="paid" placeholder="เลือกงบที่ตัด" value={b.type} onChange={(e) => set({ budget: { type: e.target.value as BudgetType } })} options={BUDGETS.map((x) => ({ value: x.value, label: x.label }))} />
            {b.type === "other" && <SelectField label="ศูนย์ต้นทุน" icon="account_balance" placeholder="เลือกศูนย์ต้นทุน" value={b.costCenter ?? ""} onChange={(e) => set({ budget: { ...b, costCenter: e.target.value } })} options={COST_CENTERS.map((c) => ({ value: c, label: c }))} />}
            {b.type === "invest" && (
              <>
                <TextField label="เลขที่ WBS" placeholder="ระบุเลขที่ WBS" value={b.wbs ?? ""} onChange={(e) => set({ budget: { ...b, wbs: e.target.value } })} />
                <TextField label="เลขที่โครงข่าย" placeholder="ระบุเลขที่โครงข่าย" value={b.network ?? ""} onChange={(e) => set({ budget: { ...b, network: e.target.value } })} />
                <TextField label="เลขที่กิจกรรม" placeholder="ระบุเลขที่กิจกรรม" value={b.activity ?? ""} onChange={(e) => set({ budget: { ...b, activity: e.target.value } })} />
              </>
            )}
            {b.type === "etc" && <TextField label="โปรดระบุเหตุผล" placeholder="ระบุเหตุผล" value={b.reason ?? ""} onChange={(e) => set({ budget: { ...b, reason: e.target.value } })} />}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <PersonPicker label="ผู้แจ้งเหตุ" value={d.reporterId} onChange={(x) => set({ reporterId: x })} />
            <PersonPicker label="ผู้รับแจ้งเหตุ" info={{ title: "ผู้รับแจ้งเหตุ", text: "หัวหน้างาน / ผู้ควบคุมดูแลยานพาหนะที่รับแจ้ง" }} value={d.receiverId} onChange={(x) => set({ receiverId: x })} />
          </div>
          <section className="flex flex-col gap-3">
            <SectionBar extra={<AddedTag />} description="ไม่บังคับ · รอยืนยันกับ กฟภ. (OQ-R3)">ตำแหน่งที่รถเสีย</SectionBar>
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[2fr_auto]">
              <TextField label="ตำแหน่ง" optional placeholder="ระบุสถานที่ เช่น อำเภอ จังหวัด" helper={d.lat !== undefined && d.lng !== undefined ? `พิกัด ${geoText(d.lat, d.lng)}` : undefined} error={geoMsg || undefined} value={d.locationText ?? ""} onChange={(e) => set({ locationText: e.target.value })} />
              <div className="pt-7"><Button variant="secondary" iconLeft="my_location" onClick={useHere}>ใช้ตำแหน่งปัจจุบัน</Button></div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <CheckboxRow checked={!!d.rented} onChange={(on) => set({ rented: on })}>ยานพาหนะเช่า</CheckboxRow>
              <AddedTag />
            </div>
            {d.rented && <Alert tone="warning" title={RENTED_ALERT}>ต้นแบบยังใช้เส้นทางซ่อมเดิมไปก่อน · ไม่เปลี่ยนขั้นตอนจนกว่า กฟภ. ยืนยัน (OQ-R4)</Alert>}
          </section>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5 pt-4">
          <h2 className="text-md font-semibold text-black">อาการเสีย</h2>
          <div className="flex flex-col gap-2 md:w-1/2">
            <span className="text-md font-semibold text-black">ระบบเครนและอุปกรณ์พิเศษ <span className="font-normal text-gray-500">(ถ้ามี)</span></span>
            <MultiSelect value={d.symptoms} onChange={(s) => set({ symptoms: s })} options={SYMPTOMS} placeholder="ค้นหาหรือเลือกอาการ" />
          </div>
          <TextArea label="อาการเสียอื่น ๆ" optional rows={4} placeholder="ระบุอาการเสียอื่น ๆ (หากไม่มีในตัวเลือก)" value={d.otherSymptom} onChange={(e) => set({ otherSymptom: e.target.value })} />
          <h2 className="pt-4 text-md font-semibold text-black">รายละเอียดเหตุการณ์</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextField label="เลขไมล์ปัจจุบัน" optional inputMode="numeric" placeholder="ระบุเลขไมล์ปัจจุบัน" value={d.mileage} onChange={(e) => set({ mileage: e.target.value.replace(/\D/g, "") })} />
            <TextField label="ชั่วโมงใช้งานเครื่องจักร" optional inputMode="numeric" placeholder="ระบุชั่วโมงใช้งานเครื่องจักร" value={d.hours} onChange={(e) => set({ hours: e.target.value.replace(/\D/g, "") })} />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-md font-semibold text-black">รูปภาพเหตุการณ์ <span className="font-normal text-gray-500">(ถ้ามี)</span></span>
            <UploadBox hint="PNG, JPG, GIF หรือ WebP (สูงสุด 20 ไฟล์)" count={d.photos} max={20} onAdd={(n) => set({ photos: d.photos + n })} />
          </div>
          <TextArea label="หมายเหตุ" optional rows={4} placeholder="ระบุหมายเหตุ" value={d.note} onChange={(e) => set({ note: e.target.value })} />
        </div>
      )}

      {step === 3 && (
        <div className="pt-4">
          <PartsPicker lines={d.parts} onChange={(p) => set({ parts: p })} />
          {v && <div className="pt-4"><CostAlert plate={v.plate} {...jobCost(toJob(d))} /></div>}
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-col gap-6 pt-4">
          <section className="flex flex-col gap-4">
            <SectionBar extra={<AddedTag />} description="JO1 7.2.3.1 ผู้ดูแลยานพาหนะเห็นชอบก่อนส่งผู้อนุมัติ · เบอร์ผู้อนุมัติแก้ได้ในใบงานนี้เท่านั้น (ไม่เขียนกลับ HR)">ผู้ดูแลยานพาหนะและผู้อนุมัติ</SectionBar>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <PersonPicker label={<>ผู้ดูแลยานพาหนะ <span className="font-normal text-gray-500">(ถ้ามี)</span></>} value={d.caretakerId} onChange={(x) => set({ caretakerId: x, caretakerAck: x ? d.caretakerAck : false })} />
              <div className="flex flex-col justify-end gap-2 pb-2">
                <Checkbox label="ผู้ดูแลยานพาหนะเห็นชอบแล้ว" checked={d.caretakerAck} disabled={!d.caretakerId} onChange={(on) => set({ caretakerAck: on })} />
              </div>
              <div className="flex flex-col gap-1">
                <PersonPicker label="ผู้อนุมัติ" value={approverId} ids={[HEAD_ID, "p7"]} onChange={(x) => set({ approverId: x || HEAD_ID, approverPhone: undefined, approverExt: undefined })} />
                <span className="text-sm text-gray-700">{head?.position} · {head?.unit}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="เบอร์ภายใน" optional inputMode="numeric" placeholder="ระบุเบอร์ภายใน" helper="แก้ในใบงานนี้เท่านั้น" value={d.approverExt ?? ""} error={extError || undefined} onChange={(e) => set({ approverExt: e.target.value })} />
                <TextField label="เบอร์โทรผู้อนุมัติ" optional inputMode="tel" placeholder="ระบุเบอร์โทรผู้อนุมัติ" helper="แก้ในใบงานนี้เท่านั้น" value={phone} error={phoneError ? PHONE_9_10_ERROR : undefined} onChange={(e) => set({ approverPhone: e.target.value })} />
              </div>
            </div>
          </section>
          <RequestSummary job={toJob(d)} receiverFull top={v ? <CostAlert plate={v.plate} {...jobCost(toJob(d))} /> : undefined} />
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => (step === 1 ? onBack() : setStep(step - 1))}>ย้อนกลับ</Button>
        {step < 4 ? (
          <Button disabled={(step === 1 && !ok1) || (step === 2 && !ok2)} onClick={next}>ต่อไป</Button>
        ) : (
          <Button disabled={!ok4} onClick={() => setAsk(true)}>{editNo ? "ส่งใบแจ้งซ่อม" : "ส่งอนุมัติ"}</Button>
        )}
      </div>

      <Modal
        open={ask}
        onClose={() => setAsk(false)}
        variant="centered"
        icon="send"
        title={editNo ? "ยืนยันการส่งใบแจ้งซ่อมใหม่" : "ยืนยันการส่งอนุมัติ"}
        description={editNo ? `ส่งใบแจ้งซ่อม ${editNo} ที่แก้ไขแล้วกลับไปยังขั้นที่ส่งกลับแก้ไข` : "คุณต้องการยืนยันคำขอนี้หรือไม่ ?"}
        cancelLabel="ไม่ใช่ตอนนี้"
        confirmLabel={editNo ? "ส่งใบแจ้งซ่อม" : "อนุมัติคำขอ"}
        footerAlign="fill"
        onConfirm={() => { setAsk(false); setDone(onSubmit(toJob(d))); }}
      />
    </div>
  );
}

function RadioRow({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-md font-semibold text-black">{label}</legend>
      <div className="flex flex-wrap gap-4">
        {options.map(([val, text]) => (
          <label key={val} className="flex cursor-pointer items-center gap-2 text-md text-black">
            <input type="radio" className="peer sr-only" checked={value === val} onChange={() => onChange(val)} />
            <span aria-hidden className={cx("flex size-5 items-center justify-center rounded-full border-2 peer-focus-visible:shadow-ring", value === val ? "border-brand-900 bg-brand-900" : "border-gray-300 bg-white")}>
              {value === val && <span className="size-2 rounded-full bg-white" />}
            </span>
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
