"use client";
/** กระบวนการซ่อมของงานที่ไม่ได้ซ่อมโดย กบค. — ซ่อมศูนย์บริการ/อู่ภายนอก (หน่วยงานต้นทางบันทึก) และซ่อมโดย กรย.
 *  เจ้าของงาน 23 พ.ย. 2569: "คนที่ไม่ใช่ กรย กบค ซ่อมเอง ส่วนใหญ่จะเป็นซ่อมอู่ ต้องมีหน้าบันทึกข้อมูลการซ่อม ทำคล้าย ๆ หน้าจัดการงานซ่อม กรย กบค"
 *  → แท็บ กระบวนการซ่อม แบบขั้น (เหมือนงาน กบค. 7 ขั้น แต่ย่อเหลือ 3): นำรถเข้าซ่อม → ดำเนินการซ่อม (บันทึกความคืบหน้า) → รับรถคืนและปิดงาน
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
import { ACCEPT_REASON_ERROR, ROLE_PERSON, SELF_ERRORS, acceptancePatch, garageCloseReady, nowBE, selfRepairBy, selfResultErrors, type PartLine, type RepairJob, type Role } from "./model";
import { withSources } from "./ext";
import { partOf } from "../mock/data";
import { Footer, NO_WARRANTY_YET, PhotoSection, ProgressLog, VehiclePanel, WarrantyField, warrantyValid, type Act } from "./ProcessSteps";
import { CostAlert, PartsPicker, money, partTotals } from "./parts";
import { AddedNote, AddedTag, SectionBar, UploadBox } from "./ui";

type Ext = NonNullable<RepairJob["external"]>;
export const GARAGE_FLOW = ["self_repair_in_progress", "ecd_approved_self_repair", "returned_for_self_repair", "waiting_ecd_action"] as const;
export const inGarageFlow = (j: RepairJob) => (GARAGE_FLOW as readonly string[]).includes(j.status) || (j.status === "job_closed" && !!j.external);

const startExt = (j: RepairJob): Ext => j.external ?? {
  garageId: j.requestGarageId, garage: "", doneDate: "", cost: "", mileage: "", files: 0,
  quoteFiles: j.attachments, quote: j.estimateDetail?.method === "garage" ? currency(j.estimateDetail.total) : j.estimate ? currency(j.estimate) : "",
};

export function GarageSteps({ job, mine, act, role }: { job: RepairJob; mine: boolean; act: Act; role: Role }) {
  /* RS-05 (G5): กรย. / ต้นทางซ่อมเอง = ไม่เลือกอู่ · บันทึกผลซ่อม + ค่าแรง + อะไหล่ แล้วปิดงาน */
  const selfBy = selfRepairBy(job);
  const ecd = job.status === "waiting_ecd_action" || job.method === "ecd" || selfBy === "origin";
  const steps = ecd ? ["นำรถเข้าซ่อม", "ดำเนินการซ่อม", "ส่งคืนรถและปิดงาน"] : ["นำยานพาหนะเข้าอู่", "ดำเนินการซ่อม", "รับรถคืนและปิดงาน"];
  const closed = job.status === "job_closed";
  const cur = closed ? 4 : job.external?.stage ?? 1;
  const [view, setView] = useState<number | null>(null);
  const viewing = view ?? Math.min(cur, 3);
  const edit = mine && !closed && viewing === cur;
  return (
    <div className="flex flex-col gap-6">
      <ProgressSteps steps={steps} current={cur} viewing={viewing} plainNumbers size="sm" onSelect={(n) => setView(n)} label="ขั้นตอนการซ่อม" />
      <AddedNote>UAT ไม่มีหน้าบันทึกงาน{ecd ? "ที่ กรย. ซ่อมเอง" : "ซ่อมศูนย์บริการ/อู่ภายนอก"} — ต้นแบบทำเป็น 3 ขั้นแบบหน้าจัดการงานซ่อมของ กบค. (รอยืนยัน)</AddedNote>
      {job.status === "returned_for_self_repair" && job.returnReason && <Alert tone="warning" title="ส่งกลับให้ต้นทางซ่อมเอง">{job.returnReason}</Alert>}
      {!ecd && <ExtraSteps job={job} mine={mine} act={act} cur={cur} />}
      <Body key={`${job.status}-${viewing}-${cur}`} step={viewing} job={job} ecd={ecd} selfBy={selfBy} edit={edit} role={role} act={(p, o) => { setView(null); act(p, o); }} />
    </div>
  );
}

function Body({ step, job, ecd, selfBy, edit, act, role }: { step: number; job: RepairJob; ecd: boolean; selfBy: "ecd" | "med" | "origin" | null; edit: boolean; act: Act; role: Role }) {
  const [e, setE] = useState<Ext>(() => startExt(job));
  const [garages] = useState(loadGarages);
  const ro = !edit;
  /* ขั้นอู่เพิ่ม (RS-05) แก้ที่ job.external โดยตรง — ผสมกลับตอนบันทึกเพื่อไม่ให้ state เก่าของฟอร์มทับ */
  const merged = (x: Ext): Ext => ({ ...x, extraSteps: job.external?.extraSteps, hireApproved: job.external?.hireApproved, acceptance: job.external?.acceptance });
  const keep = job.status === "waiting_ecd_action" ? undefined : "self_repair_in_progress" as const;

  if (step === 1) {
    const ok = !!e.inDate && !!e.inMileage && (ecd || !!e.garageId);
    return (
      <div className="flex flex-col gap-8">
        <VehiclePanel job={job} />
        {!ecd && (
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
            {e.garageId && (
              <div className="flex flex-col gap-2">
                <span className="text-md font-semibold text-black">ใบเสนอราคา <span className="font-normal text-gray-500">(ถ้ามี)</span></span>
                <UploadBox hint="PDF, JPG หรือ PNG ขนาดไฟล์ไม่เกิน 10 MB ต่อไฟล์" count={e.quoteFiles ?? 0} max={10} disabled={ro} onAdd={(n) => setE({ ...e, quoteFiles: (e.quoteFiles ?? 0) + n })} />
              </div>
            )}
            {e.garageId && (e.quoteFiles ?? 0) > 0 && (
              <div className="md:w-1/2"><MoneyField label="ราคาประเมินตามใบเสนอราคา (บาท)" optional placeholder="0.00" value={e.quote ?? ""} onChange={(v) => setE({ ...e, quote: v })} /></div>
            )}
            {e.quote && <CostAlert plate={job.plate} cost={money(e.quote)} basis="ราคาประเมินจากใบเสนอราคา" />}
          </section>
        )}
        <section className="flex flex-col gap-4">
          <SectionBar>{ecd ? "นำรถเข้าซ่อม" : "นำยานพาหนะเข้าอู่"}</SectionBar>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2"><span className="text-md font-semibold text-gray-600">วันที่นำรถเข้า{ecd ? "ซ่อม" : "อู่"}</span><DateField aria-label="วันที่นำรถเข้า" readOnly={ro} value={e.inDate ?? ""} onChange={(v) => setE({ ...e, inDate: v })} /></div>
            <TextField label="เลขไมล์ก่อนซ่อม" inputMode="numeric" placeholder="ระบุเลขไมล์" readOnly={ro} value={e.inMileage ?? ""} onChange={(x) => setE({ ...e, inMileage: x.target.value.replace(/\D/g, "") })} />
          </div>
        </section>
        <PhotoSection title="รูปสภาพยานพาหนะ (ก่อนซ่อม)" optional note="บันทึกจุดชำรุดก่อนส่งซ่อมเป็นหลักฐาน" count={e.inPhotos ?? 0} readOnly={ro} onAdd={(n) => setE({ ...e, inPhotos: (e.inPhotos ?? 0) + n })} />
        {edit && (
          <Footer>
            <Button disabled={!ok} onClick={() => act({ external: { ...merged(e), stage: 2 } }, { status: keep, log: ecd ? "กรย. นำรถเข้าซ่อม" : `นำรถเข้าอู่ ${e.garage || ""}`.trim(), toast: "บันทึกสำเร็จ" })}>บันทึกและถัดไป</Button>
          </Footer>
        )}
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="flex flex-col gap-8">
        <ProgressLog job={job} edit={edit} act={act} role={role} />
        {edit && (
          <Footer>
            <Button onClick={() => act({ external: { ...merged(e), stage: 3 } }, { log: "ซ่อมเสร็จ", toast: "บันทึกซ่อมเสร็จสำเร็จ" })}>ซ่อมเสร็จ</Button>
          </Footer>
        )}
      </div>
    );
  }

  const selfMode = selfBy === "ecd" || selfBy === "origin" || (job.status === "job_closed" && !!job.selfResult);
  const sr = job.selfResult;
  const [self, setSelf] = useState<{ result: string; labor: string; parts: PartLine[]; noParts: boolean }>({ result: sr?.result ?? "", labor: sr?.labor ?? "", parts: job.parts?.lines ?? [], noParts: sr?.noParts ?? false });
  const [touched, setTouched] = useState(false);
  const [askClose, setAskClose] = useState(false);
  const errs = selfMode ? selfResultErrors(self) : [];
  const selfTotal = money(self.labor) + (self.noParts ? 0 : partTotals(self.parts).all);
  const baseOk = !!e.doneDate && !!e.mileage && warrantyValid(e.warranty ?? NO_WARRANTY_YET);
  const ok = selfMode ? baseOk && errs.length === 0 : baseOk && !!e.cost && money(e.cost) > 0 && (ecd || e.files > 0) && garageCloseReady(job.external ?? {});
  const byRole = selfBy === "ecd" || job.method === "ecd" ? "ecd" : "origin";
  const doClose = () => {
    setAskClose(false);
    const parts = self.noParts ? [] : withSources(self.parts, (id) => partOf(id).stock, Object.fromEntries(self.parts.map((l) => [l.partId, partOf(l.partId).stock.main])));
    act({ external: { ...merged(e), cost: String(selfTotal), warranty: e.warranty ?? NO_WARRANTY_YET }, selfResult: { byRole, result: self.result.trim(), labor: self.labor, noParts: self.noParts || undefined }, parts: { lines: parts, locked: true } }, { status: "job_closed", log: "บันทึกผลการซ่อม · ปิดงานซ่อม", note: self.result.trim(), toast: "ปิดงานซ่อมสำเร็จ", notify: [{ to: "unitHead", text: `ใบแจ้งซ่อม ${job.no} ซ่อมเสร็จและปิดงานแล้ว`, tone: "success" }] });
  };
  return (
    <div className="flex flex-col gap-8">
      {selfMode && (
        <section className="flex flex-col gap-4">
          <SectionBar extra={<AddedTag />} description={`ซ่อมโดย ${{ ecd: "กรย.", med: "กบค.", origin: "หน่วยงานต้นทาง" }[byRole]}`}>บันทึกผลการซ่อม</SectionBar>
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
      <section className="flex flex-col gap-4">
        <SectionBar>{ecd ? "ส่งคืนรถ" : "รับรถคืนจากอู่"}</SectionBar>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2"><span className="text-md font-semibold text-gray-600">วันที่ซ่อมเสร็จ/รับรถคืน</span><DateField aria-label="วันที่ซ่อมเสร็จ" readOnly={ro} value={e.doneDate} onChange={(v) => setE({ ...e, doneDate: v })} /></div>
          <TextField label="เลขไมล์หลังซ่อม" inputMode="numeric" placeholder="ระบุเลขไมล์" readOnly={ro} value={e.mileage} onChange={(x) => setE({ ...e, mileage: x.target.value.replace(/\D/g, "") })} />
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <SectionBar description="ใช้เทียบเกณฑ์ค่าซ่อมไม่เกิน 30% ของราคาที่ได้มา">ค่าใช้จ่ายในการซ่อม</SectionBar>
        {selfMode ? (
          <>
            <div className="md:w-1/2"><TextField label="ค่าใช้จ่ายรวม (บาท)" autoFilled value={currency(selfTotal)} helper="ค่าแรง + ค่าอะไหล่ที่ใช้" /></div>
            <CostAlert plate={job.plate} cost={selfTotal} basis={ecd ? "ค่าใช้จ่ายจริง (กรย.)" : "ค่าใช้จ่ายจริง"} />
          </>
        ) : (
          <>
            <div className="md:w-1/2"><MoneyField label="ค่าใช้จ่ายรวม (บาท)" placeholder="0.00" value={e.cost} onChange={(v) => setE({ ...e, cost: v })} /></div>
            {e.cost && <CostAlert plate={job.plate} cost={money(e.cost)} basis={ecd ? "ค่าใช้จ่ายจริง (กรย.)" : "ค่าใช้จ่ายจริงจากศูนย์บริการ/อู่"} />}
          </>
        )}
        <div className="flex flex-col gap-2">
          <span className="text-md font-semibold text-black">{ecd ? "เอกสารประกอบ" : "ใบเสร็จ/ใบแจ้งหนี้"}{ecd && <span className="font-normal text-gray-500"> (ถ้ามี)</span>}</span>
          <UploadBox hint="PDF, JPG หรือ PNG ขนาดไฟล์ไม่เกิน 10 MB ต่อไฟล์" count={e.files} max={10} disabled={ro} onAdd={(n) => setE({ ...e, files: e.files + n })} />
        </div>
      </section>
      <PhotoSection title="รูปสภาพยานพาหนะ (หลังซ่อม)" optional note="บันทึกสภาพหลังซ่อม" count={e.outPhotos ?? 0} readOnly={ro} onAdd={(n) => setE({ ...e, outPhotos: (e.outPhotos ?? 0) + n })} />
      <section className="flex flex-col gap-4">
        <SectionBar>{ecd ? "การรับประกันงานซ่อมของ กรย." : "การรับประกันของศูนย์บริการ/อู่"}</SectionBar>
        <WarrantyField who={ecd ? "ecd" : "garage"} value={e.warranty} readOnly={ro} onChange={(w) => setE({ ...e, warranty: w })} />
      </section>
      {edit && (
        <Footer>
          <Button disabled={!ok} onClick={() => (selfMode ? setAskClose(true) : act({ external: { ...merged(e), warranty: e.warranty ?? NO_WARRANTY_YET } }, { status: "job_closed", log: "บันทึกผลการซ่อม · ปิดงาน", toast: "ปิดงานสำเร็จ", notify: [{ to: "unitHead", text: `ใบแจ้งซ่อม ${job.no} ซ่อมเสร็จและปิดงานแล้ว`, tone: "success" }] }))}>บันทึกและปิดงาน</Button>
        </Footer>
      )}
      <Modal open={askClose} onClose={() => setAskClose(false)} variant="centered" icon="task_alt" title="ปิดงานซ่อม" description="ปิดงานแล้วแก้ไขข้อมูลไม่ได้" confirmLabel="ปิดงานซ่อม" onConfirm={doClose} />
    </div>
  );
}

/** RS-05 ขั้นอู่เพิ่ม (AddedTag · เปิด/ปิดได้ · OQ-F2): ใบเสนอราคา → อนุมัติจ้าง → ตรวจรับงาน (ผ่าน/ไม่ผ่าน+เหตุผล) — ปิดอยู่ = 3 ขั้นเดิม */
function ExtraSteps({ job, mine, act, cur }: { job: RepairJob; mine: boolean; act: Act; cur: number }) {
  const e = job.external;
  const closed = job.status === "job_closed";
  const on = !!e?.extraSteps;
  const [fail, setFail] = useState(false);
  const [reason, setReason] = useState("");
  const base = e ?? { garage: "", doneDate: "", cost: "", mileage: "", files: 0 };
  const quoted = (e?.quoteFiles ?? 0) > 0 && !!e?.quote;
  const set = (patch: Partial<NonNullable<RepairJob["external"]>>, log?: string, toast?: string) => act({ external: { ...base, ...patch } }, { log, toast });
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-dashed border-purple-300 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><span className="text-md font-semibold text-black">ขั้นตอนเพิ่มของอู่</span><AddedTag /></div>
        <Toggle label="เปิดขั้นตอนเพิ่ม (ใบเสนอราคา · อนุมัติจ้าง · ตรวจรับงาน)" checked={on} disabled={!mine || closed} onChange={(v) => set({ extraSteps: v })} />
      </div>
      {on && (
        <ol className="flex flex-col gap-3 text-sm">
          <li className="flex flex-wrap items-center gap-3"><b className="w-28 font-semibold">ใบเสนอราคา</b><span className="text-gray-700">{quoted ? `แนบแล้ว ${e?.quoteFiles} ไฟล์ · ราคา ${currency(money(e?.quote ?? ""))} บาท` : "ยังไม่ได้แนบใบเสนอราคาและกรอกราคา (ขั้น 1)"}</span></li>
          <li className="flex flex-wrap items-center gap-3">
            <b className="w-28 font-semibold">อนุมัติจ้าง</b>
            {e?.hireApproved ? <span className="text-gray-700">อนุมัติจ้างแล้ว {e.hireApproved.at}</span> : <Button size="sm" disabled={!mine || !quoted || closed} onClick={() => set({ hireApproved: { at: nowBE(), byId: ROLE_PERSON.admin } }, "อนุมัติจ้าง", "อนุมัติจ้างสำเร็จ")}>อนุมัติจ้าง</Button>}
          </li>
          <li className="flex flex-wrap items-center gap-3">
            <b className="w-28 font-semibold">ตรวจรับงาน</b>
            {e?.acceptance ? <span className="text-gray-700">{e.acceptance.result === "pass" ? "ตรวจรับผ่าน" : `ตรวจรับไม่ผ่าน · ${e.acceptance.reason ?? ""}`} · {e.acceptance.at}</span> : <span className="text-gray-600">ตรวจรับได้เมื่ออนุมัติจ้างและซ่อมเสร็จ (ขั้น 3)</span>}
            {mine && !closed && e?.hireApproved && cur === 3 && e.acceptance?.result !== "pass" && (
              <span className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => { setReason(""); setFail(true); }}>ตรวจรับไม่ผ่าน</Button>
                <Button size="sm" onClick={() => { const r = acceptancePatch({ ...base }, "pass", "", ROLE_PERSON.admin, nowBE()); if ("external" in r) set(r.external, "ตรวจรับผ่าน", "ตรวจรับผ่านสำเร็จ"); }}>ตรวจรับผ่าน</Button>
              </span>
            )}
          </li>
        </ol>
      )}
      <Modal open={fail} onClose={() => setFail(false)} title="ตรวจรับไม่ผ่าน" description="งานจะกลับไปขั้นดำเนินการซ่อม" confirmLabel="ตรวจรับไม่ผ่าน" confirmVariant="danger" confirmDisabled={!reason.trim()} onConfirm={() => { const r = acceptancePatch({ ...base }, "fail", reason, ROLE_PERSON.admin, nowBE()); setFail(false); if ("external" in r) set(r.external, "ตรวจรับไม่ผ่าน", "บันทึกตรวจรับไม่ผ่านสำเร็จ"); }}>
        <TextArea label="เหตุผล" rows={4} placeholder="ระบุเหตุผล" value={reason} error={!reason.trim() ? ACCEPT_REASON_ERROR : undefined} onChange={(x) => setReason(x.target.value)} />
      </Modal>
    </section>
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
