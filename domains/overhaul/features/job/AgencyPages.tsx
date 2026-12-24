"use client";
/** ฝั่งหน่วยงานเจ้าของยานพาหนะ — S16 ตอบรับนัดหมาย (+ S17 ดูอย่างเดียว)
 *  เจ้าของงานเคาะ 16 พ.ย. 2569 (แทนหน้าตอบกลับแยกแบบ Radio text card ของจอ OH2 / R.1–R.4.2):
 *  - เมนูใหม่ "ตอบรับนัดหมาย" ใต้ Overhaul = รายการรายคันที่รอหน่วยงานตอบรับ (V2 นัดเข้าอู่ · V8 นัดรับยานพาหนะ)
 *  - กดแถว → หน้ายานพาหนะรายคัน (หน้าเดียวกับ กบค. แบบดูอย่างเดียว ซ่อนปุ่มจัดการ) + ส่วน "ตอบรับนัดหมาย" บนสุด
 *    ใช้ Text input วันที่ (ปฏิทินเลือกได้เฉพาะช่วงที่ กบค. เสนอ) ไม่ใช้ Radio · ปุ่มขวาบน "ปฏิเสธนัดหมาย" / "ตอบรับนัดหมาย"
 *  - ตอบรับนัดหมาย = ตรวจวันที่ (บังคับ) → Modal ยืนยัน · ปฏิเสธนัดหมาย = ไม่ตรวจ → Modal ใส่เหตุผล (บังคับ · เจ้าของงาน 20 พ.ย. 2569) + ช่วงวันที่สะดวก (ถ้ามี)
 *  - เจ้าของงาน 18 พ.ย. 2569 (แทนแบบ 16 พ.ย. ด้านบน · ทั้งนัดนำยานพาหนะเข้าอู่และนัดรับยานพาหนะ) "ต้องหน้าคล้ายๆ อนุมัติ แต่มี input ด้านบนให้เลือกวันที่แบบ single" · "เป็นหน้าใหม่ของเมนูตอบรับนัดหมายเลย":
 *    หน้าแบบ ApprovalReview (แถบขั้นตอน + ไล่ดูทุกขั้นได้) · ช่อง "วันที่นำยานพาหนะเข้า" / "วันที่รับรถ" (Date picker single · ตัดช่องผู้นำส่ง/ผู้รับรถ) ใต้หัวหน้า ·
 *    ปุ่มขวาบน "ปฏิเสธนัดหมาย" (ไม่ตรวจ → Modal) / "ยืนยันนัดหมาย" (ตรวจวันที่)
 *  component: Page header (actions) · Section header · Content item row · Text input/Date picker · Input dropdown · Text input Readonly ·
 *    Table + Pill (รายการ) · Modal Centered (ยืนยันตอบรับ) · Modal Form + Text area (ปฏิเสธ) · Secondary danger / Primary button */
import { displayPhone } from "../shared/phone";
import { useState, type ReactNode } from "react";
import { OutlineBadge, Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { DateField, DateRangeField, parseThaiDate } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { Modal } from "@ui/Modal";
import { PageHeader, SectionHeader } from "@ui/PageHeader";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { TextArea } from "@ui/TextArea";
import { JOB_STATUS, type Garage, type PurchaseOrder, type Staff, type VehicleJob } from "../po/types";
import type { Plan } from "../plan/types";
import type { PlanVehicle } from "../vehicle/types";
import { JobPage } from "./JobPage";
import { Row } from "./StepAppointment";

/* สีป้ายสถานะหัวหน้า — ชุดเดียวกับ JobPage */
const BADGE = { gray: "gray", warning: "gray", error: "error", info: "brand", success: "success", brand: "brand", disabled: "disabled", purple: "brand" } as const;
import { usePrototypeFill } from "../../prototype/MockTools";

export interface AgencyItem {
  job: VehicleJob;
  po: PurchaseOrder;
  plan: Plan;
  vehicle?: PlanVehicle;
  garage?: Garage;
}
export type AgencyAnswer =
  | { accepted: true; date: string; personId: string }
  | { accepted: false; reason: string; convenient: string };

/** สถานะที่หน่วยงานต้องตอบ: V2 (นัดเข้าอู่) · V8 (นัดรับยานพาหนะ) */
export const awaitingReply = (j: VehicleJob) => j.code === "V2" || j.code === "V8";

const kindOf = (j: VehicleJob) => (j.code === "V8" ? 5 : 1);
const apptOf = (j: VehicleJob) => (kindOf(j) === 5 ? j.appt5 : j.appt1);
const WORD = {
  /* เจ้าของงาน 18 พ.ย. 2569: 2 แบบ "ตอบรับส่งมอบรถ" (ขั้น 1) / "ตอบรับรับรถ" (ขั้น 5) · คำในช่องตามขั้น 1 และ 5 ของฝั่ง กบค. (StepAppointment) */
  1: { what: "ส่งยานพาหนะเข้าอู่", range: "ช่วงเวลาที่นำยานพาหนะเข้า", day: "วันที่นำยานพาหนะเข้า", dayPh: "เลือกวันที่นำยานพาหนะเข้า", person: "ผู้ส่งมอบยานพาหนะ", phone: "เบอร์โทรศัพท์ผู้ส่งมอบยานพาหนะ" },
  5: { what: "รับยานพาหนะคืน", range: "ช่วงเวลาที่นัดรับยานพาหนะ", day: "วันที่รับยานพาหนะ", dayPh: "เลือกวันที่รับยานพาหนะ" /* 18 พ.ย. 2569: คู่กับ "ช่วงเวลาที่นัดรับยานพาหนะ" แบบขั้น 1 (ช่วงเวลาที่นำยานพาหนะเข้า · วันที่นำยานพาหนะเข้า) · "วันที่ส่งมอบยานพาหนะคืน" เป็นคำของ กบค. กรณีไม่มีการนัดหมาย */, person: "ผู้รับมอบยานพาหนะ", phone: "เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ" },
} as const;

/** เมนู "ตอบรับนัดหมาย" — รายการรายคันที่รอหน่วยงานตอบรับ */
/** เจ้าของงาน 23 พ.ย. 2569 "รวมได้ แบ่งเป็นประเภท": เมนูเดียวกับงานซ่อม — tabs = แท็บประเภทงาน (Overhaul / งานซ่อม) · alt = เนื้อหาแท็บที่ไม่ใช่ Overhaul */
export function AgencyList({ items, unit, onOpen, tabs, alt }: { items: AgencyItem[]; /** หน่วยงานที่ login — ต้นแบบเลือกจาก header (prototypeBar) */ unit: string; onOpen: (po: string, plate: string) => void; tabs?: ReactNode; alt?: ReactNode }) {
  const mine = items.filter((x) => x.vehicle?.affiliation === unit && awaitingReply(x.job));
  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader crumbs={[{ label: "ตอบรับนัดหมาย" }]} title="ตอบรับนัดหมาย" /* subtitle เอาออก: ซ้ำชื่อหน้า (เจ้าของงาน 18 พ.ย. 2569) */ />
      {tabs}
      {alt ?? <section className="flex flex-col gap-4">
        <SectionHeader title={`รอตอบรับนัดหมาย (${mine.length})`} />
        {mine.length === 0 ? (
          <EmptyState kind="data-empty" title="ไม่มีนัดหมายที่รอตอบรับ" description="เมื่อ กบค. ส่งนัดหมายยานพาหนะของหน่วยงาน รายการจะแสดงที่นี่" />
        ) : (
          <DataTable label="รอตอบรับนัดหมาย" striped>
            <thead>
              <tr>
                {/* 18 พ.ย. 2569: แยกนัด "ส่งยานพาหนะเข้าอู่" (ขั้น 1) กับ "รับยานพาหนะคืน" (ขั้น 5) ให้เห็นตั้งแต่รายการ — คอลัมน์ "นัดหมาย" เป็น Pill ต่อจากทะเบียน
                    แทนคอลัมน์ "ประเภท" (ข้อความ "ตอบรับส่งมอบรถ/ตอบรับรับรถ" ไม่สื่อ และชนกับประเภทยานพาหนะ) + "สถานะ" (ทุกแถวเป็น "รอหน่วยงานตอบรับ…" บอกได้แค่ชนิดนัดซ้ำกัน) */}
                <Th>ทะเบียน</Th>
                <Th>นัดหมาย</Th>
                <Th>ยี่ห้อ/รุ่น · ประเภท</Th>
                <Th>ช่วงวันที่เสนอ</Th>
                <Th>แผน / Purchase Order</Th>
                <Th>ส่งเมื่อ</Th>
                <Th className="w-16">
                  <span className="sr-only">ตอบรับนัดหมาย</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {mine.map(({ job, po, plan, vehicle }) => {
                const a = apptOf(job);
                return (
                  <tr key={`${po.id}-${job.plate}`} className="cursor-pointer hover:bg-gray-100" onClick={() => onOpen(po.id, job.plate)}>
                    <Td className="font-semibold">{job.plate}</Td>
                    <Td>
                      <Pill tone={JOB_STATUS[job.code].tone}>{WORD[kindOf(job)].what}</Pill>
                    </Td>
                    <Td>
                      <CellStack main={vehicle ? `${vehicle.make} ${vehicle.model}` : "—"} sub={vehicle?.type} />
                    </Td>
                    <Td>{a ? `${a.from} - ${a.to}` : "—"}</Td>
                    <Td>
                      <CellStack main={plan.id} sub={po.id} />
                    </Td>
                    <Td>{a?.sentAt ?? "—"}</Td>
                    <Td>
                      <Button variant="tertiary" iconOnly="keyboard_arrow_right" aria-label={`ตอบรับนัดหมาย ${job.plate}`} onClick={() => onOpen(po.id, job.plate)} />
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </section>}
    </div>
  );
}

/** หน้ายานพาหนะรายคัน (มุมหน่วยงาน) + ตอบรับนัดหมาย */
export function AgencyReply({ item, staff, onBack, onSubmit, onNotify }: { item: AgencyItem; staff: Staff[]; onBack: () => void; onSubmit: (a: AgencyAnswer) => Promise<boolean>; onNotify: (msg: string, tone?: "success" | "error" | "info" | "warning", description?: string) => void }) {
  const { job, po, plan, vehicle, garage } = item;
  const kind = kindOf(job);
  const W = WORD[kind];
  const appt = apptOf(job);
  const from = appt ? parseThaiDate(appt.from) : null;
  const to = appt ? parseThaiDate(appt.to) : null;
  const [date, setDate] = useState("");
  /* ปุ่ม Mock (17 พ.ย. 2569): ครบ = วันแรกของช่วงที่เสนอ + ผู้นำส่ง/ผู้รับรถ · ไม่ครบ = ไม่มีวันที่ · บันทึกไม่สำเร็จ = วันนอกช่วง */
  usePrototypeFill((mode) => {
    setDateErr("");
    setDate(mode === "missing" ? "" : mode === "error" ? "01/01/2500" : appt?.from ?? "");
  }, awaitingReply(job));
  const [dateErr, setDateErr] = useState("");
  const [ask, setAsk] = useState<"" | "reject">("");
  const [reason, setReason] = useState("");
  const [reasonErr, setReasonErr] = useState("");
  const [convenient, setConvenient] = useState({ from: "", to: "" });
  const [busy, setBusy] = useState(false);

  function checkDate(v = date): string {
    if (!v) return `กรุณาเลือก${W.day}`;
    const d = parseThaiDate(v);
    if (!d) return "กรุณาระบุวันที่ให้ถูกต้อง (วว/ดด/ปปปป)";
    if (from && to && (d < from || d > to)) return `กรุณาเลือกวันระหว่าง ${appt?.from} - ${appt?.to}`;
    return "";
  }

  async function send(a: AgencyAnswer) {
    if (busy) return;
    setBusy(true);
    try {
      const ok = await onSubmit(a);
      if (ok) setAsk("");
    } finally { setBusy(false); }
  }

  const awaiting = awaitingReply(job);
  const coord = staff.find((s) => s.id === appt?.coordinatorId);
  const dateField = (
    <DateField
      label={W.day}
      placeholder={W.dayPh}
      helper={appt ? `เลือกได้ 1 วัน ระหว่าง ${appt.from} - ${appt.to}` : undefined}
      min={from ?? undefined}
      max={to ?? undefined}
      value={date}
      onChange={(v) => { setDate(v); setDateErr(""); }}
      onBlur={() => date && setDateErr(checkDate())}
      error={dateErr || undefined}
    />
  );
  return (
    <>
      {!awaiting ? (
      <JobPage
        viewOnly
        plan={plan}
        po={po}
        job={job}
        vehicle={vehicle}
        garage={garage}
        staff={staff}
        crumbs={[{ label: "ตอบรับนัดหมาย", onClick: onBack }, { label: job.plate }]}
        onGoPlans={onBack}
        onGoPlan={onBack}
        onGoPO={onBack}
        onUpdate={() => undefined}
        onNotify={onNotify}
        onOpenApproval={() => undefined}
      />
      ) : (
        /* เจ้าของงาน 18 พ.ย. 2569 (เย็น): กลับไปใช้โครงแบบ 16 พ.ย. ที่ dev ทำแล้ว (ข้อมูลยานพาหนะ · รายละเอียดการนัดหมาย แบบขั้น 1/5 ไม่มี Progress steps) + แก้ 3 ข้อ
           ① ช่องวันที่อยู่ในส่วน "รายละเอียดการนัดหมาย" ต่อจากกล่องข้อมูลนัด ตามลำดับขั้น 1/5 (เจ้าของงานเคาะ 18 พ.ย. 2569 · เดิมเสนอไว้ใต้หัวหน้า)
           ② ข้อมูลที่ กบค. ใส่ไว้ (ช่วงวัน · ผู้ส่ง/ผู้รับมอบยานพาหนะ · เบอร์) แสดงเป็น Content item ในกล่องเทา ไม่ใช่ Text input readonly (เดิมดูเหมือนช่องให้กรอก)
           ③ ตัดช่องผู้นำส่งรถ/ผู้รับรถ (ถ้ามี) — คนที่มาจริงเลือกในขั้น 2 ตอนเซ็นลงนาม (ไม่ให้มี 3 ชื่อสำหรับบทบาทเดียว)
           component: Page header + Badge outline · Date picker · Section header · Content item row (กล่องเทา) — ชุดเดียวกับหน้างานรายคัน ขั้น 1/5 */
        <div className="flex flex-col gap-8 p-8 max-md:px-4">
          <PageHeader
            crumbs={[{ label: "ตอบรับนัดหมาย", onClick: onBack }, { label: job.plate }]}
            title={job.plate}
            /* subtitle "ตอบรับส่งมอบรถ/ตอบรับรับรถ" เอาออก: ไม่สื่อ · ชนิดนัดดูได้จากป้ายช่วงเวลาในหน้า (เจ้าของงาน 18 พ.ย. 2569) */
            badge={<OutlineBadge tone={BADGE[JOB_STATUS[job.code].tone]}>{JOB_STATUS[job.code].label}</OutlineBadge>}
            actions={
            <>
              {/* ปฏิเสธ: ไม่ตรวจช่องในหน้า เปิด Modal ใส่เหตุผลเลย · ปุ่ม ghost (Tertiary danger button) ตามที่เจ้าของงานกำหนด 16 พ.ย. 2569 */}
              <Button variant="tertiaryDanger" size="lg" disabled={busy} onClick={() => { setReason(""); setReasonErr(""); setConvenient({ from: "", to: "" }); setAsk("reject"); }}>
                ปฏิเสธนัดหมาย
              </Button>
              {/* เจ้าของงาน 16 พ.ย. 2569: ตรวจวันที่แล้วส่งตอบรับทันที ไม่มี modal ยืนยัน */}
              <Button
                size="lg"
                loading={busy}
                disabled={!date} /* กติกาเจ้าของงาน 25 พ.ย. 2569: ช่องบังคับยังไม่ครบ = ปุ่มหลักกดไม่ได้ */
                onClick={() => {
                  const e = checkDate();
                  setDateErr(e);
                  if (!e) void send({ accepted: true, date, personId: "" });
                }}
              >
                ยืนยันนัดหมาย
              </Button>
            </>
            }
          />
          <section className="flex flex-col gap-4">
            <SectionHeader title="ข้อมูลยานพาหนะ" />
            <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
              <Row cols={3} items={[["ทะเบียน", job.plate], ["ยี่ห้อ/รุ่น", vehicle ? `${vehicle.make} ${vehicle.model}` : ""], ["ประเภท", vehicle?.type]]} />
              <Row cols={3} items={[["อายุการใช้งาน", vehicle ? `${vehicle.ageYears} ปี` : ""], ["เลขไมล์สะสม", vehicle?.mileageKm !== undefined ? `${vehicle.mileageKm.toLocaleString()} กม.` : ""], ["ชั่วโมงสะสม", vehicle?.engineHours !== undefined ? `${vehicle.engineHours.toLocaleString()} ชม.` : ""]]} />
            </dl>
          </section>
          <section className="flex flex-col gap-4">
            <SectionHeader title="รายละเอียดการนัดหมาย" />
            {/* ② */}
            <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
              <Row cols={3} items={[["ศูนย์บริการ/อู่", garage?.name], ["เบอร์โทร ศูนย์บริการ/อู่", garage?.phone], ["ที่อยู่", garage?.address]]} />
              <Row cols={3} items={[[W.range, appt ? `${appt.from} - ${appt.to}` : ""], [W.person, coord?.name], [W.phone, displayPhone(coord?.phone, appt?.coordinatorPhone)]]} />
            </dl>
            {/* ① วันที่นำยานพาหนะเข้า / วันที่รับรถ อยู่ใต้หัวข้อ "รายละเอียดการนัดหมาย" ต่อจากกล่องข้อมูลนัด — ลำดับเดียวกับฟอร์มขั้น 1/5 ของ กบค. (เจ้าของงาน 18 พ.ย. 2569) */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">{dateField}</div>
          </section>
        </div>
      )}

      <Modal
        open={ask === "reject"}
        title="ปฏิเสธนัดหมาย"
        description="แจ้งเหตุผลและช่วงวันที่สะดวกให้ กบค. นัดหมายใหม่"
        confirmLabel="ปฏิเสธนัดหมาย"
        confirmVariant="danger"
        confirmLoading={busy}
        confirmDisabled={!reason.trim()}
        onClose={() => setAsk("")}
        onConfirm={() => {
          if (!reason.trim()) return setReasonErr("กรุณาระบุเหตุผลที่ปฏิเสธ");
          void send({ accepted: false, reason: reason.trim(), convenient: convenient.from ? `${convenient.from} - ${convenient.to || convenient.from}` : "" });
        }}
      >
        <div className="flex flex-col gap-4">
          <TextArea label="เหตุผลที่ปฏิเสธ" placeholder="ระบุเหตุผล" value={reason} onChange={(e) => { setReason(e.target.value); setReasonErr(""); }} error={reasonErr || undefined} />
          <DateRangeField label="ช่วงวันที่สะดวก" optional min={new Date()} from={convenient.from} to={convenient.to} onChange={(f, t) => setConvenient({ from: f, to: t })} />
        </div>
      </Modal>
    </>
  );
}
