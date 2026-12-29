"use client";
/** เพิ่มใหม่ (ไม่มีใน UAT) — หน้าของผู้รับงานต่อ ตามแพทเทิร์น Overhaul
 *  เจ้าของงาน 23 พ.ย. 2569: "รวมได้ แบ่งเป็นประเภท" → เมนู "ตอบรับนัดหมาย" และ "อนุมัติงาน" ใช้ร่วมกับ Overhaul มีแท็บ Overhaul / งานซ่อม
 *    (หน้ารวมอยู่ในต้นแบบ Overhaul · ไฟล์นี้ให้ตารางแท็บงานซ่อม + หน้าตอบรับ/เซ็นลงนามของงานซ่อม)
 *  1) "ตอบรับนัดหมายงานซ่อม" (หน่วยงานต้นทาง) — แบบ AgencyPages ของ Overhaul:
 *     นัดหมายวันซ่อม / นัดหมายวันคืนรถ → เลือกวันที่ในช่วงที่ กบค. เสนอ → ตอบรับ · ปฏิเสธ = เหตุผล (บังคับ) + ช่วงวันที่สะดวก (ถ้ามี)
 *     เซ็นลงนามการรับมอบยานพาหนะ / การส่งคืนยานพาหนะ → ดูรายการตรวจแล้วกด "เซ็นลงนาม" (แบบ IntakeApproval ของ Overhaul)
 *     (เจ้าของงาน 29 ธ.ค. 2569: เมนูนี้มีแต่นัดหมาย/เซ็นลงนาม — งานซ่อมเอง · กรย เห็นชอบ ไม่อยู่ในเมนูนี้ ไปเปิดจากรายการแจ้งซ่อม)
 *  2) "อนุมัติงานซ่อม" (หัวหน้าหน่วยงาน · หัวหน้า กบค.) — แบบ ApprovalPages ของ Overhaul รวมทุกเรื่องที่รออนุมัติ
 *  UAT แทนทั้งหมดนี้ด้วยปุ่มให้ กบค. กดแทน ("ต้นทางยืนยัน" · "เซ็นลงนาม") หรือไม่มีเมนูให้ผู้อนุมัติ */
import { useState } from "react";
import { Alert } from "@ui/Alert";
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { DateField, DateRangeField, parseThaiDate } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { Modal } from "@ui/Modal";
import { PageHeader } from "@ui/PageHeader";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { TextArea } from "@ui/TextArea";
import { personOf, vehicleOf, type StatusCode } from "../mock/data";
import { ROLE_PERSON, canAct, isApprovalWait, nowBE, signRejectPatch, todayBE, type Appointment, type RepairJob, type Role } from "./model";
import type { Act } from "./ProcessSteps";
import { ProcessBody } from "./RepairDetail";
import { RequestSummary } from "./RequestSummary";
import { AddedNote, AddedTag, InfoPanel, SectionBar, StatusPill } from "./ui";

export type ReplyKind = "appt" | "return" | "signIntake" | "signPost" | "signIntakeR" | "signPostR" | "self";
const KIND_LABEL: Record<ReplyKind, string> = { appt: "นัดหมายวันซ่อม", return: "นัดหมายวันคืนรถ", signIntake: "เซ็นลงนามการรับมอบยานพาหนะ", signPost: "เซ็นลงนามการส่งคืนยานพาหนะ", signIntakeR: "เซ็นลงนามการรับมอบยานพาหนะ (กบค.)", signPostR: "เซ็นลงนามการส่งคืนยานพาหนะ (กบค.)", self: "งานซ่อมเอง" };

/** เมนู "ตอบรับนัดหมาย": นัดหมายวันซ่อม / วันคืนรถ เท่านั้น (เจ้าของงาน 29 ธ.ค. 2569) */
export function replyItems(jobs: RepairJob[]): { job: RepairJob; kind: ReplyKind }[] {
  const out: { job: RepairJob; kind: ReplyKind }[] = [];
  for (const j of jobs) {
    if (j.status === "waiting_origin_confirm_appointment" && !j.appt?.reply) out.push({ job: j, kind: "appt" });
    if (j.status === "waiting_origin_confirm_pickup" && !j.returnAppt?.reply) out.push({ job: j, kind: "return" });
  }
  return out;
}
/** เมนู "รอเซ็นลงนาม": เซ็นลงนามการรับมอบยานพาหนะ / การส่งคืนยานพาหนะ (แยกจากตอบรับนัดหมาย) */
export function signItems(jobs: RepairJob[]): { job: RepairJob; kind: ReplyKind }[] {
  const out: { job: RepairJob; kind: ReplyKind }[] = [];
  for (const j of jobs) {
    if (j.status === "ready_to_proceed" && j.intake?.signReq && !j.intake.signed[0]) out.push({ job: j, kind: "signIntake" });
    if (j.status === "waiting_med_post_repair_inspection" && j.post?.signReq && !j.post.signed[0]) out.push({ job: j, kind: "signPost" });
    /* ผู้รับมอบยานพาหนะ (กบค.) — ส่งคำขอเซ็นแบบเดียวกับผู้ส่งมอบ ไม่ต้องรอฝั่งอื่น */
    if (j.status === "ready_to_proceed" && j.intake?.signReqR && !j.intake.signed[1]) out.push({ job: j, kind: "signIntakeR" });
    if (j.status === "waiting_med_post_repair_inspection" && j.post?.signReqR && !j.post.signed[1]) out.push({ job: j, kind: "signPostR" });
  }
  return out;
}
/** ทุกเรื่องที่หน่วยงานต้นทางต้องตอบ (ใช้ตัดสินว่าหน้าตอบรับ/เซ็นยังมีงานค้างไหม) */
export const allReplyItems = (jobs: RepairJob[]) => [...replyItems(jobs), ...signItems(jobs)];

const APPROVER: Partial<Record<StatusCode, { role: Role; what: string }>> = {
  waiting_unit_head_approval: { role: "unitHead", what: "ขออนุมัติแจ้งซ่อม" },
  waiting_ecd_review: { role: "ecd", what: "พิจารณาวิธีซ่อม (กรย.)" },
  waiting_med_head_approval: { role: "medHead", what: "ขออนุมัติเปิดงานซ่อม" },
  found_additional_symptoms: { role: "medHead", what: "ขออนุมัติอาการเพิ่ม" },
  waiting_closing_approval: { role: "medHead", what: "ขออนุมัติปิดงาน" },
};
/** RS-01 (G7): สถานะรออนุมัติ (รับงาน/ปิดงาน) ที่ผู้ส่งเลือกผู้อนุมัติแล้ว = เห็นเฉพาะคนที่ถูกเลือก (admin เห็นทั้งหมด) · ที่เหลือตาม role เดิม */
export const approvalItems = (jobs: RepairJob[], role: Role) => jobs.filter((j) => { const a = APPROVER[j.status]; return !!a && (role === "admin" || (isApprovalWait(j.status) && j.approverId ? canAct(role, j) : a.role === role)); });

const apptOf = (j: RepairJob, k: ReplyKind) => (k === "appt" ? j.appt : k === "return" ? j.returnAppt : undefined);
const range = (a?: Appointment) => (a ? (a.to && a.to !== a.from ? `${a.from} - ${a.to}` : a.from) : "-");

/* ---------------- รายการ: ตอบรับนัดหมายงานซ่อม ---------------- */
/** แท็บ "งานซ่อม" ของเมนูตอบรับนัดหมาย */
export function RepairReplyTable({ jobs, onOpen }: { jobs: RepairJob[]; onOpen: (id: string, kind: ReplyKind) => void }) {
  const items = replyItems(jobs);
  return (
    <section className="flex flex-col gap-4">
      <SectionBar>{`รอตอบรับ (${items.length})`}</SectionBar>
      {items.length === 0 ? (
        <EmptyState kind="data-empty" title="ไม่มีงานที่รอตอบรับ" description="เมื่อ กบค. ส่งนัดหมายหรือคำขอเซ็นลงนาม รายการจะแสดงที่นี่" />
      ) : (
        <DataTable label="รายการรอตอบรับ" striped>
          <thead><tr><Th>หมายเลขเหตุการณ์</Th><Th>เรื่อง</Th><Th>ยานพาหนะ</Th><Th>วันที่นัดหมาย</Th><Th>สถานะเหตุการณ์</Th><Th><span className="sr-only">ดู</span></Th></tr></thead>
          <tbody>
            {items.map(({ job, kind }) => {
              const v = vehicleOf(job.plate);
              return (
                <tr key={job.id + kind}>
                  <Td className="font-semibold">{job.no}</Td>
                  <Td>{KIND_LABEL[kind]}</Td>
                  <Td><CellStack main={<span className="font-semibold">{v.plate} {v.provinceShort}</span>} sub={v.type} /></Td>
                  <Td>{range(apptOf(job, kind))}</Td>
                  <Td><StatusPill status={job.status} /></Td>
                  <Td className="text-right"><Button variant="tertiary" iconOnly="quick_reference_all" aria-label={`เปิด ${job.no}`} onClick={() => onOpen(job.id, kind)} /></Td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
    </section>
  );
}

/** รายการรอเซ็นลงนามของงานซ่อม — แสดงในเมนู "รอเซ็นลงนาม" */
export function RepairSignTable({ jobs, onOpen }: { jobs: RepairJob[]; onOpen: (id: string, kind: ReplyKind) => void }) {
  const items = signItems(jobs);
  return (
    <section className="flex flex-col gap-4">
      <SectionBar>{`งานซ่อม · รอเซ็นลงนาม (${items.length})`}</SectionBar>
      {items.length === 0 ? (
        <EmptyState kind="data-empty" title="ไม่มีงานซ่อมที่รอเซ็นลงนาม" />
      ) : (
        <DataTable label="รายการงานซ่อมรอเซ็นลงนาม" striped>
          <thead><tr><Th>หมายเลขเหตุการณ์</Th><Th>เรื่อง</Th><Th>ยานพาหนะ</Th><Th>สถานะเหตุการณ์</Th><Th><span className="sr-only">เปิด</span></Th></tr></thead>
          <tbody>
            {items.map(({ job, kind }) => {
              const v = vehicleOf(job.plate);
              return (
                <tr key={job.id + kind}>
                  <Td className="font-semibold">{job.no}</Td>
                  <Td>{KIND_LABEL[kind]}</Td>
                  <Td><CellStack main={<span className="font-semibold">{v.plate} {v.provinceShort}</span>} sub={v.type} /></Td>
                  <Td><StatusPill status={job.status} /></Td>
                  <Td className="text-right"><Button variant="tertiary" iconOnly="quick_reference_all" aria-label={`เปิด ${job.no}`} onClick={() => onOpen(job.id, kind)} /></Td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
    </section>
  );
}

/* ---------------- หน้าตอบรับ / เซ็นลงนาม ---------------- */
export function ReplyPage({ job, kind, act, onList, role }: { job: RepairJob; kind: ReplyKind; act: Act; onList: () => void; role: Role }) {
  const a = apptOf(job, kind);
  const [date, setDate] = useState(a?.from === a?.to ? a?.from ?? "" : "");
  const [ask, setAsk] = useState<null | "accept" | "reject" | "signReject" | "sign">(null);
  const [reason, setReason] = useState("");
  const [alt, setAlt] = useState({ from: "", to: "", });
  const isAppt = kind === "appt" || kind === "return";
  const d = parseThaiDate(date);
  const lo = parseThaiDate(a?.from ?? "");
  const hi = parseThaiDate(a?.to || a?.from || "");
  const inRange = !!d && !!lo && !!hi && d >= lo && d <= hi;
  const dateErr = date && !inRange ? `กรุณาเลือกวันที่ในช่วง ${range(a)}` : undefined;
  const v = vehicleOf(job.plate);
  const title = `${KIND_LABEL[kind]} ${job.no}`;

  const accept = () => {
    const reply = { ok: true, at: nowBE(), reason: undefined };
    if (kind === "appt") act({ appt: { ...a!, from: date, to: date, reply } }, { status: "ready_to_proceed", log: `ต้นทางตอบรับนัดหมายวันซ่อม ${date}`, toast: "ตอบรับนัดหมายสำเร็จ", notify: [{ to: "med", text: `หน่วยงาน ${v.unit} ของ ${job.no} ยืนยันนัดหมายวันซ่อม ${date} แล้ว`, tone: "success" }] });
    else act({ returnAppt: { ...a!, from: date, to: date, reply } }, { status: "waiting_med_post_repair_inspection", log: `ต้นทางตอบรับนัดหมายวันคืนรถ ${date}`, toast: "ตอบรับนัดหมายสำเร็จ", notify: [{ to: "med", text: `หน่วยงาน ${v.unit} ของ ${job.no} ยืนยันรับรถคืน ${date} แล้ว`, tone: "success" }] });
    onList();
  };
  const reject = () => {
    const note = `${reason.trim()}${alt.from ? ` · วันที่สะดวก ${alt.from}${alt.to ? ` - ${alt.to}` : ""}` : ""}`;
    const reply = { ok: false, reason: note, at: nowBE() };
    if (kind === "appt") act({ appt: { ...a!, reply } }, { log: "ต้นทางปฏิเสธนัดหมายวันซ่อม", note, toast: "ปฏิเสธนัดหมายสำเร็จ", notify: [{ to: "med", text: `หน่วยงาน ${v.unit} ปฏิเสธนัดหมายวันซ่อม ${job.no} เหตุผล: ${note}`, tone: "error" }] });
    else act({ returnAppt: { ...a!, reply } }, { log: "ต้นทางปฏิเสธนัดหมายวันคืนรถ", note, toast: "ปฏิเสธนัดหมายสำเร็จ", notify: [{ to: "med", text: `หน่วยงาน ${v.unit} ปฏิเสธนัดหมายวันคืนรถ ${job.no} เหตุผล: ${note}`, tone: "error" }] });
    onList();
  };
  const sign = () => {
    const recv = kind === "signIntakeR" || kind === "signPostR";
    const rec = kind.startsWith("signIntake") ? job.intake : job.post;
    const who = personOf(recv ? rec?.receiverId : rec?.delivererId)?.name ?? (recv ? "ผู้รับมอบยานพาหนะ" : "ผู้ส่งมอบยานพาหนะ");
    const signed: [boolean, boolean] = recv ? [rec!.signed[0], true] : [true, rec!.signed[1]];
    const req = recv ? { signReqR: false } : { signReq: false };
    if (kind.startsWith("signIntake")) act({ intake: { ...job.intake!, signed, ...req } }, { log: `${recv ? "ผู้รับมอบยานพาหนะ" : "ผู้ส่งมอบยานพาหนะ"}เซ็นลงนามการรับมอบยานพาหนะ`, toast: "เซ็นลงนามสำเร็จ", notify: [{ to: "med", text: `${who} เซ็นลงนามการรับมอบยานพาหนะ ${job.no} แล้ว`, tone: "success" }] });
    else act({ post: { ...job.post!, signed, ...req, ...(recv ? {} : { signedAt: todayBE() }) } }, { log: `${recv ? "ผู้รับมอบยานพาหนะ" : "หน่วยงาน"}เซ็นลงนามการส่งคืนยานพาหนะ`, toast: "เซ็นลงนามสำเร็จ", notify: [{ to: "med", text: `${who} เซ็นลงนามการส่งคืนยานพาหนะ ${job.no} แล้ว`, tone: "success" }] });
    onList();
  };
  const signSide = kind === "signIntakeR" || kind === "signPostR" ? 1 : 0;
  const can = role === "admin" || role === (signSide ? "med" : "origin");
  /* RS-07: ผู้ลงนามปฏิเสธ + เหตุผลบังคับ → ล้างคำขอและลายเซ็นทั้งสองฝั่ง ปลดล็อกให้ กบค. แก้แล้วส่งคำขอใหม่ (EC-R26) */
  const rejectSign = () => {
    const which = kind.startsWith("signIntake") ? "intake" : "post";
    const r = signRejectPatch(job, which, reason, ROLE_PERSON[role], nowBE());
    if ("error" in r) return;
    const who = personOf((which === "intake" ? job.intake : job.post)?.[signSide ? "receiverId" : "delivererId"])?.name ?? "ผู้ลงนาม";
    act(r, { log: `ผู้ลงนามปฏิเสธการลงนาม${which === "intake" ? "การรับมอบยานพาหนะ" : "การส่งคืนยานพาหนะ"}`, note: reason.trim(), toast: "ปฏิเสธการลงนามสำเร็จ", notify: [{ to: "med", text: `${who} ปฏิเสธการลงนาม ${job.no} เหตุผล: ${reason.trim()}`, tone: "error" }] });
    onList();
  };

  const isSign = kind.startsWith("signIntake") || kind.startsWith("signPost");
  const signRec = kind.startsWith("signIntake") ? job.intake : kind.startsWith("signPost") ? job.post : undefined;
  const signer = personOf(signSide ? signRec?.receiverId : signRec?.delivererId)?.name ?? "—";
  const signLabel = kind.startsWith("signIntake") ? "การรับมอบยานพาหนะ" : "การส่งคืนยานพาหนะ";
  const signPending = isSign && !!(signSide ? signRec?.signReqR : signRec?.signReq) && !signRec?.signed[signSide];
  return (
    <div className="flex flex-col gap-6 px-8 py-6 max-md:px-4">
      <PageHeader
        crumbs={[{ label: isSign ? "รอเซ็นลงนาม" : "ตอบรับนัดหมาย", onClick: onList }, { label: isSign ? `${v.plate} ${v.provinceShort}` : title }]}
        title={isSign ? `${v.plate} ${v.provinceShort}` : title}
        subtitle={isSign ? `เซ็นลงนาม${signLabel} ตาม ${job.no} · ผู้ลงนาม ${signer}` : undefined}
        badge={isSign ? (signRec?.signed[signSide] ? <Pill tone="success">เซ็นลงนามแล้ว</Pill> : signRec?.signReject ? <Pill tone="error">ปฏิเสธแล้ว</Pill> : <StatusPill status={job.status} />) : <StatusPill status={job.status} />}
        actions={
          can &&
          (isAppt ? (
            <>
              <Button variant="tertiaryDanger" onClick={() => { setReason(""); setAlt({ from: "", to: "" }); setAsk("reject"); }}>ปฏิเสธนัดหมาย</Button>
              <Button disabled={!inRange} onClick={() => setAsk("accept")}>ตอบรับนัดหมาย</Button>
            </>
          ) : kind !== "self" && signPending ? (
            <>
              <Button variant="tertiaryDanger" size="lg" onClick={() => { setReason(""); setAsk("signReject"); }}>ปฏิเสธ</Button>
              <Button size="lg" onClick={() => setAsk("sign")}>เซ็นลงนาม</Button>
            </>
          ) : null)
        }
      />
      {!can && <AddedNote>ต้นแบบ: เปลี่ยน role เป็น &quot;หน่วยงานต้นทาง&quot; เพื่อตอบรับ</AddedNote>}
      {isAppt && a && (
        <>
          <section className="flex flex-col gap-4">
            <SectionBar description={`กบค. เสนอช่วง ${range(a)} — เลือกวันที่สะดวกในช่วงนี้`}>ตอบรับนัดหมาย</SectionBar>
            <div className="flex flex-col gap-2 md:w-1/3">
              <span className="text-md font-semibold text-gray-600">{kind === "appt" ? "วันที่นำรถเข้า" : "วันที่รับรถ"}</span>
              <DateField aria-label="วันที่นัดหมาย" value={date} onChange={setDate} min={lo ?? undefined} max={hi ?? undefined} disabled={!can} />
              {dateErr && <span className="text-sm text-error-600">{dateErr}</span>}
            </div>
          </section>
          <section className="flex flex-col gap-4">
            <SectionBar>รายละเอียดการนัดหมาย</SectionBar>
            <InfoPanel cols={4} items={[
              [kind === "appt" ? "ช่วงเวลาที่รับมอบรถ" : "ช่วงเวลาวันนัดคืนรถ", range(a)],
              ["ช่างซ่อม", personOf(a.mechanicId)?.name],
              ["เบอร์โทรศัพท์ผู้รับมอบรถ", personOf(a.mechanicId)?.phone],
              [kind === "appt" ? (a.kind === "onsite" ? "สถานที่ซ่อม" : "สถานที่รับรถ") : "สถานที่นัดคืนรถ", a.place],
            ]} />
          </section>
          <RequestSummary job={job} />
        </>
      )}
      {isSign && (
        <ProcessBody step={kind.startsWith("signIntake") ? 3 : 6} job={job} edit={false} act={act} role={role} />
      )}

      <Modal open={ask === "accept"} onClose={() => setAsk(null)} variant="centered" icon="event_available" title="ตอบรับนัดหมาย" description={`ยืนยัน${kind === "appt" ? "นำรถเข้า" : "รับรถคืน"}วันที่ ${date}`} confirmLabel="ตอบรับนัดหมาย" onConfirm={() => { setAsk(null); accept(); }} />
      <Modal open={ask === "sign"} variant="centered" icon="draw" footerAlign="fill" cancelLabel="ไม่ใช่ตอนนี้" title="ยืนยันการเซ็นลงนาม" description={`เซ็นลงนาม${signLabel} ${job.no} (${v.plate}) หรือไม่ ?`} confirmLabel="เซ็นลงนาม" onClose={() => setAsk(null)} onConfirm={() => { setAsk(null); sign(); }} />
      <Modal open={ask === "signReject"} variant="centered" icon="cancel" iconTone="error" footerAlign="fill" cancelLabel="ไม่ใช่ตอนนี้" title="ปฏิเสธการลงนาม" description="แจ้งเหตุผลให้ กบค. แก้ไขข้อมูลแล้วส่งให้เซ็นใหม่" confirmLabel="ปฏิเสธการลงนาม" confirmVariant="danger" confirmDisabled={!reason.trim()} onClose={() => setAsk(null)} onConfirm={() => { setAsk(null); rejectSign(); }}>
        <TextArea label="เหตุผลที่ปฏิเสธ" placeholder="ระบุเหตุผล" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
      <Modal open={ask === "reject"} onClose={() => setAsk(null)} title="ปฏิเสธนัดหมาย" confirmLabel="ปฏิเสธนัดหมาย" confirmVariant="danger" confirmDisabled={!reason.trim()} onConfirm={() => { setAsk(null); reject(); }}>
        <TextArea label="เหตุผล" rows={4} placeholder="ระบุเหตุผล" value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex flex-col gap-2">
          <span className="text-md font-semibold text-gray-600">ช่วงวันที่สะดวก <span className="font-normal text-gray-500">(ถ้ามี)</span></span>
          <DateRangeField aria-label="ช่วงวันที่สะดวก" from={alt.from} to={alt.to} onChange={(from, to) => setAlt({ from, to })} />
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- รายการ: อนุมัติงานซ่อม ---------------- */
/** แท็บ "งานซ่อม" ของเมนูอนุมัติงาน — แจ้งซ่อม · เปิดงานซ่อม · อาการเพิ่ม · ปิดงาน */
export function RepairApprovalTable({ jobs, role, onOpen }: { jobs: RepairJob[]; role: Role; onOpen: (id: string) => void }) {
  const items = approvalItems(jobs, role);
  return (
    <section className="flex flex-col gap-4">
      <SectionBar>{`รออนุมัติ (${items.length})`}</SectionBar>
      {items.length === 0 ? (
        <EmptyState kind="data-empty" title="ยังไม่มีรายการรออนุมัติ" description="รายการที่มีผู้ส่งให้คุณอนุมัติจะแสดงที่นี่" />
      ) : (
        <DataTable label="รายการรออนุมัติ" striped>
          <thead><tr><Th>หมายเลขเหตุการณ์</Th><Th>เรื่อง</Th><Th>ยานพาหนะ</Th><Th>ส่งเมื่อ</Th><Th>ผู้ส่ง</Th><Th>สถานะเหตุการณ์</Th><Th><span className="sr-only">ดู</span></Th></tr></thead>
          <tbody>
            {items.map((j) => {
              const v = vehicleOf(j.plate);
              const last = j.history[j.history.length - 1];
              return (
                <tr key={j.id}>
                  <Td className="font-semibold">{j.no}</Td>
                  <Td>{APPROVER[j.status]?.what}</Td>
                  <Td><CellStack main={<span className="font-semibold">{v.plate} {v.provinceShort}</span>} sub={v.type} /></Td>
                  <Td>{last?.at ?? j.updatedAt}</Td>
                  <Td>{personOf(last?.byId)?.name ?? "-"}</Td>
                  <Td><StatusPill status={j.status} /></Td>
                  <Td className="text-right"><Button variant="tertiary" iconOnly="quick_reference_all" aria-label={`เปิด ${j.no}`} onClick={() => onOpen(j.id)} /></Td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
    </section>
  );
}
