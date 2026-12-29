"use client";
/** งานที่ไม่ได้ซ่อมโดย กรย./กบค. — ซ่อมศูนย์บริการ/อู่ภายนอก และต้นทางซ่อมเอง (หน่วยงานต้นทาง "กลับมาบันทึก")
 *  เจ้าของงาน 29 ธ.ค. 2569: ส่งซ่อมอู่ = ระบุอู่และราคา แล้วปิดงาน · อาจมีเบิกอะไหล่ (ไม่บังคับ) · ไม่มีกระบวนการ 7 ขั้นแบบ กบค.
 *  → อู่ 2 ขั้น: ระบุอู่และราคา → ปิดงาน · ต้นทางซ่อมเอง 1 ขั้น: บันทึกผลและปิดงาน
 *  ⚠ UAT ไม่มีหน้าจอนี้ (งานปิดแล้วมีแค่แท็บข้อมูล) — เพิ่มใหม่ · รอยืนยัน */
import { useState } from "react";
import { currency } from "@rules/currency.mjs";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { Combobox } from "@ui/Combobox";
import { DateField } from "@ui/DateField";
import { Checkbox } from "@ui/Checkbox";
import { Modal } from "@ui/Modal";
import { Icon } from "@ui/Icon";
import type { Garage } from "@overhaul/features/po/types";
import { formatGarageRating, garageRating } from "@overhaul/features/garage/rating";
import { ProgressSteps } from "@ui/ProgressSteps";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { Toggle } from "@ui/Toggle";
import { MoneyField } from "@overhaul/features/plan/VehicleModals";
import { loadGarages } from "../mock/store";
import { SELF_ERRORS, selfRepairBy, selfResultErrors, type PartLine, type RepairJob, type Role } from "./model";
import { withSources } from "./ext";
import { partOf } from "../mock/data";
import { BackContext, Footer, NO_WARRANTY_YET, PhotoSection, StepParts, VehiclePanel, WarrantyField, warrantyValid, type Act } from "./ProcessSteps";
import { CostAlert, PartsPicker, money, partTotals } from "./parts";
import { AddedNote, AddedTag, SectionBar } from "./ui";
import { PhotoUploader } from "@overhaul/features/shared/PhotoUploader";

type Ext = NonNullable<RepairJob["external"]>;
export const GARAGE_FLOW = ["self_repair_in_progress", "ecd_approved_self_repair", "returned_for_self_repair"] as const;
export const inGarageFlow = (j: RepairJob) => (GARAGE_FLOW as readonly string[]).includes(j.status) || (j.status === "job_closed" && !!j.external);

/** ราคา/อู่ที่ กรย. ระบุตอนเห็นชอบ ใช้เป็นค่าตั้งต้นของขั้น 1 */
const startExt = (j: RepairJob): Ext => j.external ?? {
  garageId: j.requestGarageId, garage: "", doneDate: "", cost: "", mileage: "", files: [],
  quoteFiles: j.attachments, quote: j.estimateDetail?.method === "garage" ? currency(j.estimateDetail.total) : j.estimate ? currency(j.estimate) : "",
};

export function GarageSteps({ job, mine, act, role }: { job: RepairJob; mine: boolean; act: Act; role: Role }) {
  /* ต้นทางซ่อมเอง (ส่งกลับจาก กรย./กบค.) = ไม่เลือกอู่ · บันทึกผลซ่อม + ค่าแรง + อะไหล่ แล้วปิดงาน (ขั้นเดียว) */
  const selfBy = selfRepairBy(job);
  const ecd = selfBy === "origin";
  const steps = ecd ? ["บันทึกผลและปิดงาน"] : ["ระบุอู่และราคา", "ปิดงาน"];
  const closed = job.status === "job_closed";
  const cur = closed ? steps.length + 1 : ecd ? 1 : (job.external?.stage ?? 1) >= 2 ? 2 : 1;
  const [view, setView] = useState<number | null>(null);
  const viewing = view ?? Math.min(cur, steps.length);
  const edit = mine && !closed && viewing === cur;
  return (
    <div className="flex flex-col gap-6">
      <ProgressSteps steps={steps} current={cur} viewing={viewing} plainNumbers size="sm" onSelect={(n) => setView(n)} label="ขั้นตอนการซ่อม" />
      <AddedNote>UAT ไม่มีหน้าบันทึกงาน{ecd ? "ที่ต้นทางซ่อมเอง" : "ซ่อมศูนย์บริการ/อู่ภายนอก"} — ต้นแบบให้หน่วยงานต้นทางกลับมา{ecd ? "บันทึกผลการซ่อมแล้วปิดงาน" : "ระบุอู่ ราคา แล้วปิดงาน (เบิกอะไหล่ได้ถ้าจำเป็น)"} (รอยืนยัน)</AddedNote>
      {job.status === "returned_for_self_repair" && job.returnReason && <Alert tone="warning" title="ส่งกลับให้ต้นทางซ่อมเอง">{job.returnReason}</Alert>}
      <Body key={`${job.status}-${viewing}-${cur}`} step={ecd ? 2 : viewing} job={job} ecd={ecd} selfBy={selfBy} edit={edit} role={role} act={(p, o) => { setView(null); act(p, o); }} />
    </div>
  );
}

function Body({ step, job, ecd, selfBy, edit, act, role }: { step: 1 | 2 | number; job: RepairJob; ecd: boolean; selfBy: "ecd" | "med" | "origin" | null; edit: boolean; act: Act; role: Role }) {
  const [e, setE] = useState<Ext>(() => startExt(job));
  const [garages] = useState(loadGarages);
  const [needParts, setNeedParts] = useState(!!job.parts?.lines.length);
  const ro = !edit;
  const keep = job.status;

  /* ---- ขั้น 1 ระบุอู่และราคา (+ เบิกอะไหล่ ไม่บังคับ) ---- */
  if (step === 1) {
    const ok = !!e.garageId;
    return (
      <div className="flex flex-col gap-8">
        <VehiclePanel job={job} />
        <section className="flex flex-col gap-4">
          <SectionBar description="เลือกจากรายชื่อ อู่/ศูนย์บริการ · แนบใบเสนอราคาแล้วจึงกรอกราคาประเมิน">ศูนย์บริการ/อู่</SectionBar>
          <div className="md:w-1/2">
            <Combobox
              label="ศูนย์บริการ/อู่"
              placeholder="ค้นหาชื่อศูนย์บริการ/อู่"
              disabled={ro}
              value={e.garageId ?? ""}
              onChange={(id) => setE({ ...e, garageId: id, garage: garages.find((g) => g.id === id)?.name ?? "" })}
              options={garages.map((g) => ({ value: g.id, label: g.name, sub: [g.phone, g.address].filter(Boolean).join(" · "), keywords: g.code }))}
            />
          </div>
          {e.garageId && <GarageInfo garage={garages.find((g) => g.id === e.garageId)} />}
          {e.garageId && <PhotoUploader docs optional label="ใบเสนอราคา" max={10} photos={e.quoteFiles ?? []} readOnly={ro} onChange={(quoteFiles) => setE({ ...e, quoteFiles })} />}
          {e.garageId && (e.quoteFiles ?? []).length > 0 && (
            <div className="md:w-1/2"><MoneyField label="ราคาประเมินตามใบเสนอราคา (บาท)" optional placeholder="0.00" value={e.quote ?? ""} onChange={(v) => setE({ ...e, quote: v })} /></div>
          )}
          {e.quote && <CostAlert plate={job.plate} cost={money(e.quote)} basis="ราคาประเมินจากใบเสนอราคา" />}
        </section>
        <section className="flex flex-col gap-4">
          <SectionBar extra={<AddedTag />} description="ไม่บังคับ · เปิดเมื่อมีอะไหล่ที่ต้องเบิกจากคลังไปให้อู่ใช้">เบิกอะไหล่</SectionBar>
          <Toggle label="มีการเบิกอะไหล่" checked={needParts} disabled={ro && !job.parts?.lines.length} onChange={setNeedParts} />
          {needParts && (
            /* ใช้หน้าเบิกอะไหล่ชุดเดียวกับ กบค. แต่ไม่เปลี่ยนสถานะของใบ และไม่ซ้อนปุ่มย้อนกลับ */
            <BackContext.Provider value={undefined}>
              <StepParts job={job} edit={edit} role={role} act={(p, o) => act(p, { ...o, status: keep })} />
            </BackContext.Provider>
          )}
        </section>
        {edit && (
          <Footer>
            <Button disabled={!ok} onClick={() => act({ external: { ...e, stage: 2 } }, { status: keep, log: `ระบุอู่ ${e.garage || ""}${e.quote ? ` · ราคา ${e.quote}` : ""}`.trim(), toast: "บันทึกสำเร็จ" })}>บันทึกและถัดไป</Button>
          </Footer>
        )}
      </div>
    );
  }

  /* ---- ขั้นปิดงาน (อู่ = ขั้น 2 · ต้นทางซ่อมเอง = ขั้นเดียว) ---- */
  const selfMode = selfBy === "origin" || (job.status === "job_closed" && !!job.selfResult);
  const sr = job.selfResult;
  const [self, setSelf] = useState<{ result: string; labor: string; parts: PartLine[]; noParts: boolean }>({ result: sr?.result ?? "", labor: sr?.labor ?? "", parts: job.parts?.lines ?? [], noParts: sr?.noParts ?? false });
  const [touched, setTouched] = useState(false);
  const [askClose, setAskClose] = useState(false);
  const errs = selfMode ? selfResultErrors(self) : [];
  const selfTotal = money(self.labor) + (self.noParts ? 0 : partTotals(self.parts).all);
  const baseOk = !!e.doneDate && !!e.mileage && warrantyValid(e.warranty ?? NO_WARRANTY_YET);
  const ok = selfMode ? baseOk && errs.length === 0 : baseOk && !!e.cost && money(e.cost) > 0 && e.files.length > 0;
  const doClose = () => {
    setAskClose(false);
    const parts = self.noParts ? [] : withSources(self.parts, (id) => partOf(id).stock, Object.fromEntries(self.parts.map((l) => [l.partId, partOf(l.partId).stock.main])));
    act({ external: { ...e, cost: String(selfTotal), warranty: e.warranty ?? NO_WARRANTY_YET }, selfResult: { byRole: "origin", result: self.result.trim(), labor: self.labor, noParts: self.noParts || undefined }, parts: { lines: parts, locked: true } }, { status: "job_closed", log: "บันทึกผลการซ่อม · ปิดงานซ่อม", note: self.result.trim(), toast: "ปิดงานซ่อมสำเร็จ", notify: [{ to: "unitHead", text: `ใบแจ้งซ่อม ${job.no} ซ่อมเสร็จและปิดงานแล้ว`, tone: "success" }] });
  };
  return (
    <div className="flex flex-col gap-8">
      {selfMode && (
        <section className="flex flex-col gap-4">
          <SectionBar extra={<AddedTag />} description="ซ่อมโดยหน่วยงานต้นทาง">บันทึกผลการซ่อม</SectionBar>
          <TextArea label="ผลการซ่อม" rows={4} placeholder="ระบุผลการซ่อม" readOnly={ro} value={self.result} error={touched && errs.includes("result") ? SELF_ERRORS.result : undefined} onBlur={() => setTouched(true)} onChange={(x) => setSelf({ ...self, result: x.target.value })} />
          <div className="md:w-1/2"><MoneyField label="ค่าแรง (บาท)" placeholder="0.00" value={self.labor} onChange={(v) => !ro && setSelf({ ...self, labor: v })} />{touched && errs.includes("labor") && <p className="pt-1 text-sm text-error-600">{SELF_ERRORS.labor}</p>}</div>
          <Checkbox label="ไม่ใช้อะไหล่" checked={self.noParts} disabled={ro} onChange={(on) => setSelf({ ...self, noParts: on })} />
          {!self.noParts && (
            <>
              <PartsPicker readOnly={ro} lines={self.parts} onChange={(l) => setSelf({ ...self, parts: l })} lockedText="อะไหล่ที่ใช้ถูกล็อกแล้ว" subtitle="เลือกอะไหล่ที่ใช้ในการซ่อมครั้งนี้" />
              {touched && errs.includes("parts") && <p className="text-sm text-error-600">{SELF_ERRORS.parts}</p>}
            </>
          )}
        </section>
      )}
      {!selfMode && (
        <section className="flex flex-col gap-4">
          <SectionBar description="ระบุไว้ในขั้น 1">ศูนย์บริการ/อู่และราคา</SectionBar>
          <p className="text-md text-gray-800">{e.garage || garages.find((g) => g.id === e.garageId)?.name || "-"}{e.quote ? ` · ราคาประเมิน ${currency(money(e.quote))} บาท` : ""}</p>
        </section>
      )}
      <section className="flex flex-col gap-4">
        <SectionBar>{ecd ? "ส่งคืนยานพาหนะ" : "รับยานพาหนะคืนจากอู่"}</SectionBar>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2"><span className="text-md font-semibold text-gray-600">วันที่ซ่อมเสร็จ/รับยานพาหนะคืน</span><DateField aria-label="วันที่ซ่อมเสร็จ" readOnly={ro} value={e.doneDate} onChange={(v) => setE({ ...e, doneDate: v })} /></div>
          <TextField label="เลขไมล์หลังซ่อม" inputMode="numeric" placeholder="ระบุเลขไมล์" readOnly={ro} value={e.mileage} onChange={(x) => setE({ ...e, mileage: x.target.value.replace(/\D/g, "") })} />
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <SectionBar description="ใช้เทียบเกณฑ์ค่าซ่อมไม่เกิน 30% ของราคาที่ได้มา">ค่าใช้จ่ายในการซ่อม</SectionBar>
        {selfMode ? (
          <>
            <div className="md:w-1/2"><TextField label="ค่าใช้จ่ายรวม (บาท)" autoFilled value={currency(selfTotal)} helper="ค่าแรง + ค่าอะไหล่ที่ใช้" /></div>
            <CostAlert plate={job.plate} cost={selfTotal} basis="ค่าใช้จ่ายจริง" />
          </>
        ) : (
          <>
            <div className="md:w-1/2"><MoneyField label="ค่าใช้จ่ายรวม (บาท)" placeholder="0.00" value={e.cost} onChange={(v) => setE({ ...e, cost: v })} /></div>
            {e.cost && <CostAlert plate={job.plate} cost={money(e.cost)} basis="ค่าใช้จ่ายจริงจากศูนย์บริการ/อู่" />}
          </>
        )}
        <PhotoUploader docs optional={selfMode} label={selfMode ? "เอกสารประกอบ" : "ใบเสร็จ/ใบแจ้งหนี้"} max={10} photos={e.files} readOnly={ro} onChange={(files) => setE({ ...e, files })} />
      </section>
      <PhotoSection title="รูปสภาพยานพาหนะ (หลังซ่อม)" optional note="บันทึกสภาพหลังซ่อม" photos={e.outPhotos ?? []} readOnly={ro} onChange={(outPhotos) => setE({ ...e, outPhotos })} />
      <section className="flex flex-col gap-4">
        <SectionBar>{selfMode ? "การรับประกันงานซ่อมของหน่วยงาน" : "การรับประกันของศูนย์บริการ/อู่"}</SectionBar>
        <WarrantyField who={selfMode ? "ecd" : "garage"} value={e.warranty} readOnly={ro} onChange={(w) => setE({ ...e, warranty: w })} />
      </section>
      {edit && (
        <Footer>
          <Button disabled={!ok} onClick={() => (selfMode ? setAskClose(true) : act({ external: { ...e, warranty: e.warranty ?? NO_WARRANTY_YET } }, { status: "job_closed", log: "บันทึกผลการซ่อม · ปิดงาน", toast: "ปิดงานสำเร็จ", notify: [{ to: "unitHead", text: `ใบแจ้งซ่อม ${job.no} ซ่อมเสร็จและปิดงานแล้ว`, tone: "success" }] }))}>บันทึกและปิดงาน</Button>
        </Footer>
      )}
      <Modal open={askClose} onClose={() => setAskClose(false)} variant="centered" icon="task_alt" title="ปิดงานซ่อม" description="ปิดงานแล้วแก้ไขข้อมูลไม่ได้" confirmLabel="ปิดงานซ่อม" onConfirm={doClose} />
    </div>
  );
}

/** RS-17 (รอยืนยัน OQ-R6): คะแนนอู่ + ลิงก์ไปหน้าอู่ (Overhaul) + ปุ่มนำทาง Google Maps — ไม่มีพิกัด = ซ่อนปุ่มนำทาง (ไม่เดา) */
function GarageInfo({ garage }: { garage?: Garage }) {
  if (!garage) return null;
  const rating = formatGarageRating(garageRating(garage.evaluations));
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const hasGeo = !!garage.lat?.trim() && !!garage.lng?.trim();
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
      <span>คะแนนอู่: <strong className="text-gray-900">{rating}</strong></span>
      <a className="font-semibold text-brand-700 underline" href={`${base}/prototypes/overhaul/#/garages/${garage.id}`} target="_blank" rel="noreferrer">ดูข้อมูลอู่</a>
      {hasGeo && <a className="inline-flex items-center gap-1 font-semibold text-brand-700 underline" href={`https://www.google.com/maps/dir/?api=1&destination=${garage.lat},${garage.lng}`} target="_blank" rel="noreferrer"><Icon name="navigation" size={16} />นำทาง</a>}
      <AddedTag />
    </div>
  );
}
