"use client";
/** หน้างานรายคัน — จอ OH2 / H–P (S7–S15) : Page header (breadcrumb 4 ชั้น + Badge outline สถานะ) · ข้อมูลยานพาหนะ · Progress steps · เนื้อหาขั้น
 *  ขั้นที่ผ่านแล้วกดดูย้อนหลังได้ (S17 "ดูย้อนหลัง") · ขั้นยังไม่ถึงกดไม่ได้
 *  ขั้น: 1/5 StepAppointment · 2 StepIntake · 3 StepProgress · 4 StepInspection · 6 StepClose · 7 StepSendApproval · viewOnly = มุมหน่วยงานเจ้าของ (S17) */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { OutlineBadge } from "@ui/Badge";
import { PageHeader, SectionHeader } from "@ui/PageHeader";
import { EmptyState } from "@ui/EmptyState";
import { ProgressSteps } from "@ui/ProgressSteps";
import type { Plan } from "../plan/types";
import type { PlanVehicle } from "../vehicle/types";
import { JOB_STATUS, JOB_STEPS, type Appointment, type Garage, type JobCode, type PurchaseOrder, type Staff, type VehicleJob } from "../po/types";
import { Row, StepAppointment } from "./StepAppointment";
import { StepIntake, type IntakeDraft } from "./StepIntake";
import { StepProgress, canFinish, type ProgressDraft } from "./StepProgress";
import { latestProgress } from "./progress-sort.mjs";
import { PartsRequisition } from "./PartsRequisition";
import { canRequisition, closeParts, notIssued, requisitionsOf, sentToSpims, withNewRequisition, withSpimsResult } from "./requisition";
import { usePrototypeStock } from "../../prototype/PrototypeStock";
import { siSendResult } from "../../prototype/siMode";
import { useIntakeTemplates } from "../../prototype/intakeTemplates";
import { selectTemplate, takeSnapshot } from "./checklist-template";
import type { Requisition, RequisitionApprovers, RequisitionHeader, RequisitionLine } from "../po/types";
import { StepInspection } from "./StepInspection";
import type { Inspection, ProgressEntry } from "../po/types";
import { StepClose, type CloseDraft } from "./StepClose";
import { StepSendApproval } from "./StepSendApproval";
import { displayPhone } from "../shared/phone";
import { defaultGiverId, emptyChecks, intakeDataChanged, intakeLocked, signaturesReset, validateIntakeForSign } from "./intake";
import { todayThai } from "../shared/time";
import { nowStamp } from "../shared/time";
import { T, jobKey, type ToastMsg } from "../shared/messages";

const BADGE = { gray: "gray", warning: "gray", error: "error", info: "brand", success: "success", brand: "brand", disabled: "disabled", purple: "brand" } as const;

export interface JobPageProps {
  plan: Plan;
  po: PurchaseOrder;
  job: VehicleJob;
  vehicle?: PlanVehicle;
  garage?: Garage;
  staff: Staff[];
  onGoPlans: () => void;
  onGoPlan: () => void;
  onGoPO: () => void;
  /** บันทึกงาน (จำลองเครือข่ายที่หน้า page) — คืน true เมื่อสำเร็จ */
  onUpdate: (next: VehicleJob, toast?: ToastMsg) => void;
  /** v2 EC-56: บันทึกใบเบิกของคันนี้ลงยานพาหนะในแผน · ไม่ส่ง = ดูอย่างเดียว */
  onRequisitions?: (plate: string, reqs: Requisition[] | ((latest: Requisition[]) => Requisition[]), toast?: ToastMsg) => void;
  onNotify: (msg: string, tone?: "success" | "error" | "info" | "warning", description?: string) => void;
  /** ต้นแบบ: เปิดหน้าผู้ยืนยันการรับมอบ (ขั้น 2) */
  onOpenApproval: (staffId: string) => void;
  /** S17 หน่วยงานเจ้าของยานพาหนะ / กรย. — ดูอย่างเดียวทุกขั้น */
  viewOnly?: boolean;
  /** ปุ่มขวาบนของหัวหน้า (มุมหน่วยงาน: ปฏิเสธนัดหมาย / ตอบรับนัดหมาย) */
  actions?: ReactNode;
  /** ส่วนบนสุดก่อน "ข้อมูลยานพาหนะ" (มุมหน่วยงาน: ฟอร์มตอบรับนัดหมาย) */
  top?: ReactNode;
  /** ใต้แถบขั้นตอน แทนเนื้อหาขั้นปัจจุบัน (มุมหน่วยงาน: ช่องวันที่ตอบรับ) */
  belowSteps?: ReactNode;
  /** ซ่อน Progress steps — แสดงเฉพาะเนื้อหาขั้นปัจจุบัน (มุมหน่วยงาน: เจ้าของงานสั่ง 16 พ.ย. 2569 "เอา step ออก") */
  hideSteps?: boolean;
  /** แทน breadcrumb เดิม (มุมหน่วยงานเข้าจากเมนู "ตอบรับนัดหมาย") */
  crumbs?: Array<{ label: string; onClick?: () => void }>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function JobPage({ plan, po, job, vehicle, garage, staff, onGoPlans, onGoPlan, onGoPO, onUpdate, onRequisitions, onNotify, onOpenApproval, viewOnly, actions, top, belowSteps, hideSteps, crumbs }: JobPageProps) {
  const st = (job.code === "V10.2" && job.close?.returned && !job.close.returned.editedAt ? { ...JOB_STATUS[job.code], label: "รอปิดงาน" } : JOB_STATUS[job.code]);
  const current = job.code === "V11" ? 8 : st.step; // ปิดงานแล้ว = ครบทุกขั้น
  // Track explicit navigation separately from progression. A remote reply advances the active step.
  /* เจ้าของงาน 2 ธ.ค. 2569: ถูกส่งกลับแก้ไข → เปิดที่ขั้น 6 (Alert ผลการพิจารณาอยู่ขั้น 6) · บันทึกการแก้ไขแล้วไปขั้น 7 ตาม set() */
  const landing = job.code === "V10.2" && job.close?.returned && !job.close.returned.editedAt && !viewOnly ? 6 : Math.min(current, 7);
  const [selection, setSelection] = useState({ code: job.code, step: landing });
  const view = selection.code === job.code ? Math.min(selection.step, current) : landing;
  const setViewing = (step: number) => setSelection({ code: job.code, step });
  /* A6 (มติ 21/12/2569): เปิดขั้น 2 ครั้งแรก → หาแม่แบบตามประเภท/ยี่ห้อ/รุ่นของยานพาหนะ แล้วคัดลอกรายการเป็น snapshot ลงงานคันนี้ (แก้/ลบแม่แบบทีหลังไม่เปลี่ยนงานนี้)
     งานเก่าที่มีข้อมูลตรวจรับแล้ว/ไม่มี snapshot ใช้ 13 ข้อเดิม (resolveChecks) · มุมหน่วยงาน (viewOnly) ไม่สร้าง */
  const intakeTemplates = useIntakeTemplates();
  const needsSnapshot = !viewOnly && view === 2 && !job.intakeSnapshot && !job.intake?.checks?.length;
  const factsKey = `${vehicle?.type ?? ""}\u0001${vehicle?.make ?? ""}\u0001${vehicle?.model ?? ""}`;
  const snapshot = useMemo(() => {
    if (job.intakeSnapshot || !needsSnapshot) return job.intakeSnapshot;
    const [type, brand, model] = factsKey.split("\u0001");
    return takeSnapshot(selectTemplate(intakeTemplates, { type, brand, model }).template, nowStamp());
  }, [job.intakeSnapshot, needsSnapshot, factsKey, intakeTemplates]);
  const savedSnapshot = useRef("");
  useEffect(() => {
    const id = `${po.id}:${job.plate}`;
    if (needsSnapshot && snapshot && savedSnapshot.current !== id) { savedSnapshot.current = id; onUpdate({ ...job, intakeSnapshot: snapshot }); }
  }, [needsSnapshot, snapshot, job, onUpdate, po.id]);
  const key = jobKey(po.id, job.plate);
  /* เดิม 25 พ.ย. 2569: เซ็นครบสองฝ่ายแล้วไปขั้น 3 เอง — ยกเลิก 2 ธ.ค. 2569 (เจ้าของงาน "ถ้าเซ็นลงนามมาแล้ว ต้องกดปุ่มถัดไปก่อน ไม่ auto") → กบค. กด "ถัดไป" ที่ขั้น 2 */
  const set = (code: JobCode, patch: Partial<VehicleJob>, toast?: ToastMsg) => {
    onUpdate({ ...job, ...patch, code }, toast);
    setSelection({ code, step: JOB_STATUS[code].step });
  };

  const previousAppointments = (step: 1 | 5) => {
    const appointment = step === 1 ? job.appt1 : job.appt5;
    return [...(job.previousAppointments ?? []), ...(appointment ? [{ step, appointment }] : [])];
  };

  async function sendAppt(kind: 1 | 5, a: Appointment): Promise<boolean> {
    await wait(600);
    if (/error/i.test(a.note)) {
      onNotify(T.apptFail(key).msg, "error"); // ชีต OH-Toast แถว 14 — จำลอง: หมายเหตุมีคำว่า error
      return false;
    }
    const range = `${a.from} – ${a.to}`;
    const appointment = { ...a, requestId: crypto.randomUUID() };
    if (kind === 1) set("V2", { appt1: appointment, previousAppointments: previousAppointments(1), detail: [`นัดเข้าอู่ ${range}`, "รอหน่วยงานตอบรับ"] }, T.apptSent()); // ชีต OH-Toast แถว 13
    else set("V8", { appt5: appointment, previousAppointments: previousAppointments(5), detail: [`นัดรับยานพาหนะ ${range}`, "รอหน่วยงานตอบรับ"] }, T.apptSent());
    return true;
  }
  function reply(kind: 1 | 5, accepted: boolean) {
    const a = kind === 1 ? job.appt1 : job.appt5;
    if (!a) return;
    const today = new Date().toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit", year: "numeric" });
    const r = accepted ? { accepted, date: a.from, at: today } : { accepted, reason: "ยานพาหนะติดภารกิจซ่อมบำรุงสายส่ง ขอเลื่อนนัด", at: today };
    const unit = vehicle?.affiliation ?? "";
    // ต้นแบบ: ตอบรับแล้วถือว่าถึงวันนัด → ขั้นถัดไปทันที (V4 → V4.1 · V10)
    if (kind === 1) set(accepted ? "V4.1" : "V3", { appt1: { ...a, reply: r }, detail: accepted ? [`นัดเข้าอู่ ${a.from}`, "รอตรวจรับยานพาหนะ"] : ["หน่วยงานปฏิเสธนัด", "รอแก้นัดหมาย"] }, accepted ? T.apptAccepted() : T.apptRejected(unit, key));
    else set(accepted ? "V10" : "V9", { appt5: { ...a, reply: r }, detail: accepted ? [`นัดรับยานพาหนะ ${a.from}`, "รอปิดงาน"] : ["หน่วยงานปฏิเสธนัด", "รอแก้นัดหมาย"] }, accepted ? T.apptAccepted() : T.apptRejected(unit, key));
  }

  /** จำลองบันทึกไม่สำเร็จ (toast แถว 26): ข้อความที่กรอกมีคำว่า "error" */
  const fail = (...texts: string[]) => texts.some((t) => /error/i.test(t));

  /** ขั้น 2 (คำสั่งล่าสุด 17 พ.ย. 2569): เซ็นรับทราบครบสองฝ่ายแล้ว "บันทึกและถัดไป" → ติดตามงานซ่อม
   *  วันที่/เลขไมล์รับรถ ระบบใส่ให้จากขั้น 1 (นำยานพาหนะเข้า · วันที่หน่วยงานเลือก) หรือวันที่บันทึก */
  async function saveIntake(d: IntakeDraft): Promise<boolean> {
    await wait(600);
    if (fail(...d.checks.map((c) => c.note))) {
      { const t = T.stepSaveFail(); onNotify(t.msg, "error", t.description); } // ชีต OH-Toast แถว 26
      return false;
    }
    if (!["หน่วยงาน", "กบค."].every(side=>job.intake?.approvals.some(a=>a.side===side&&a.result==="approved"))) return false;
    const date = job.direct1?.date ?? job.appt1?.reply?.date ?? nowStamp().slice(0, 10);
    const at = nowStamp();
    const intake = { date, mileageKm: d.mileage ? Number(d.mileage.replace(/,/g, "")) : (job.direct1?.mileageKm ?? null), engineHours: d.hours ? Number(d.hours.replace(/,/g, "")) : null, checks: d.checks, delivererId: d.delivererId, receiverId: d.receiverId, photos: d.photos,
      approvals: job.intake?.approvals ?? [], // ส่งอนุมัติ/เซ็นแล้วทีละคนก่อนบันทึก (sendSign)
      log: [...(job.intake?.log ?? []), { at, who: "กบค. (ผู้ใช้งานปัจจุบัน)", action: "บันทึกรายการเอกสารรับยานพาหนะ" }], confirmedAt: at };
    const signedIntake = { ...job.intake!, confirmedAt: at, log: intake.log };
    set("V5", { intake: signedIntake, progress: 0, progressLog: job.progressLog ?? [], detail: ["อยู่อู่ 0 วัน", `รับยานพาหนะ ${date}`] }, T.intakeConfirmed()); // ชีต OH-Toast แถว 17
    return true;
  }

  /** ขั้น 2 ลงนามการรับมอบยานพาหนะ — กระดานเจ้าของงาน 17 พ.ย. 2569: เลือกผู้ลงนาม → "ส่งอนุมัติ" (แจ้งเตือนให้คนนั้นเซ็นรับทราบจากหน้าเซ็นลงนาม)
   *  ยังไม่เซ็น → "แก้ไข" เปลี่ยนคนแล้วส่งใหม่ได้ · เก็บลง job.intake ทันที (งานยังอยู่ขั้น 2 · ยังไม่มี confirmedAt) */
  async function sendSign(side: "หน่วยงาน" | "กบค.", staffId: string, draft: IntakeDraft): Promise<boolean> {
    if (Object.keys(validateIntakeForSign(draft)).length) return false;
    await wait(500);
    const at = nowStamp();
    const base = job.intake ?? { date: "", mileageKm: null, checks: emptyChecks(), photos: [], approvals: [], log: [] };
    const editable = !intakeLocked(base);
    const details = {
      date: draft.date,
      mileageKm: draft.mileage ? Number(draft.mileage.replace(/,/g, "")) : null,
      engineHours: draft.hours ? Number(draft.hours.replace(/,/g, "")) : null,
      checks: draft.checks,
      photos: draft.photos,
    };
    /* B1 (เจ้าของงาน 24/12/2569 เลือก แบบ A): แก้ข้อมูลส่วนบนอย่างใดอย่างหนึ่ง (วันที่ · เลขไมล์ · ชั่วโมงทำงาน · รายการตรวจ · รูป) → ล้างลายเซ็นทั้งสองฝ่าย
       ปฏิเสธอย่างเดียวหรือเปลี่ยนผู้ลงนามอย่างเดียว = ไม่ล้าง · แทนมติ 22/12 ข้อ ข และ 08/12 */
    const sharedChanged = editable && signaturesReset(base.approvals, intakeDataChanged(base, details));
    if (!sharedChanged && base.approvals.some((a) => a.side === side && a.result === "approved")) return false;
    const who = staff.find((x) => x.id === staffId)?.name ?? staffId;
    const request = (requestSide: "หน่วยงาน" | "กบค.", recipient: string) => ({
      side: requestSide, staffId: recipient, sentAt: at, requestId: crypto.randomUUID(), requestedAt: Date.now(),
    });
    const intake = {
      ...base,
      ...(editable ? { ...details, delivererId: draft.delivererId, receiverId: draft.receiverId } : {}),
      ...(side === "หน่วยงาน" ? { delivererId: staffId } : { receiverId: staffId }),
      approvals: sharedChanged
        ? [request("หน่วยงาน", side === "หน่วยงาน" ? staffId : draft.delivererId), request("กบค.", side === "กบค." ? staffId : draft.receiverId)]
        : [...base.approvals.filter((a) => a.side !== side), request(side, staffId)],
      log: [...base.log, { at, who: "กบค. (ผู้ใช้งานปัจจุบัน)", action: sharedChanged ? "ข้อมูลตรวจรับเปลี่ยน ส่งคำขอลงนามใหม่ทั้งสองฝ่าย" : `ส่งให้ ${who} เซ็นลงนามการรับมอบยานพาหนะ` }],
    };
    onUpdate({ ...job, intake }, T.apptSent() /* New toast "บันทึกข้อมูลสำเร็จ" */);
    return true;
  }

  // ขั้น 3 — toast แถว 18–21 · ความคืบหน้าล่าสุด (วันที่ใหม่สุด · latestProgress) = ความคืบหน้าของงาน
  async function saveProgress(d: ProgressDraft, id?: string): Promise<boolean> {
    await wait(500);
    if (fail(d.detail, d.note)) {
      { const t = T.stepSaveFail(); onNotify(t.msg, "error", t.description); } // ชีต OH-Toast แถว 26
      return false;
    }
    const log = job.progressLog ?? [];
    const next = id ? log.map((e) => (e.id === id ? { ...e, ...d } : e)) : [...log, { id: `pg-${Date.now()}`, at: nowStamp(), ...d }];
    const last = latestProgress(next) as ProgressEntry | null;
    set("V5", { progressLog: next, progress: last?.percent ?? 0 }, id ? T.progressEdited() : T.progressAdded() /* แถว 19 · 18 */);
    return true;
  }
  async function deleteProgress(id: string): Promise<boolean> {
    await wait(400);
    const next = (job.progressLog ?? []).filter((e) => e.id !== id);
    set("V5", { progressLog: next, progress: (latestProgress(next) as ProgressEntry | null)?.percent ?? 0 }, T.progressDeleted() /* แถว 20 */);
    return true;
  }
  async function finishRepair(): Promise<boolean> {
    await wait(500);
    if (!canFinish(job.progressLog ?? []) || waitingParts) return false; // server ตรวจซ้ำ: ความคืบหน้าล่าสุดต้องเป็น 100%
    set("V6", { progress: 100, detail: [`ซ่อมเสร็จ ${nowStamp().slice(0, 10)}`, "รอตรวจรับงาน"] }, T.repairDone() /* แถว 21 */);
    return true;
  }

  async function confirmInspection(d: Omit<Inspection, "confirmedAt">): Promise<boolean> {
    await wait(600);
    if (!d.safety.length) return false; // server ตรวจซ้ำ: เอกสาร Safety Inspection บังคับ (25 พ.ย. 2569)
    if (fail(...[...d.safety, ...d.other, ...d.photos].map((f) => f.name))) {
      { const t = T.stepSaveFail(); onNotify(t.msg, "error", t.description); } // ชีต OH-Toast แถว 26
      return false;
    }
    set("V7", { inspection: { ...d, confirmedAt: nowStamp() }, detail: ["ตรวจรับงานแล้ว", "รอนัดรับยานพาหนะ"] }, T.inspectionConfirmed()); // ชีต OH-Toast แถว 22
    return true;
  }

  /* v2 EC-56: ใบเบิกอะไหล่เก็บที่ยานพาหนะในแผน (เบิกได้ก่อนมี Purchase Order ที่หน้ารายละเอียดแผน) · หน้านี้ = ขั้น 3 เบิกเพิ่มระหว่างซ่อม · กดซ่อมสำเร็จแล้วล็อก */
  const stock = usePrototypeStock();
  const reference = `${job.plate} · ${po.id}`;
  const reqs = requisitionsOf(vehicle?.requisitions, job.code);
  /* B2 AC-11: ใบเบิก Smart Inventory ที่ส่งสำเร็จแต่ยังรอของ (ยังไม่ COMPLETED) = กด "ซ่อมสำเร็จ" ไม่ได้ */
  const waitingParts = notIssued(closeParts(reqs)).length > 0;
  const reqEditable = !viewOnly && !!onRequisitions && canRequisition(job.code);
  async function addRequisition(_plate: string, lines: RequisitionLine[], approvers?: RequisitionApprovers, header?: RequisitionHeader): Promise<boolean> {
    await wait(500);
    if (!reqEditable || !lines.length) return false;
    const { added } = withNewRequisition(reqs, lines, nowStamp(), "กบค. (ผู้ใช้งานปัจจุบัน)", crypto.randomUUID(), approvers, header);
    const res = sentToSpims(added) ? (siSendResult() ?? { status: "CREATED" as const }) : null;
    /* B2 (มติ 22/12/2569): ส่งไม่สำเร็จ (ลองใหม่ได้/ต้องแก้ข้อมูล) → ไม่เก็บใบ ไม่ตัดคลังสำรอง ตารางไม่มีแถวใหม่ · modal ค้างพร้อมข้อมูลให้แก้แล้วกดยืนยันอีกครั้ง */
    if (res?.status === "SEND_FAILED") {
      onNotify("ส่งใบเบิกไป Smart Inventory ไม่สำเร็จ", "error", `${res.error?.text ?? ""} · ข้อมูลยังอยู่ในกล่อง แก้ไขแล้วกดยืนยันอีกครั้ง`.replace(/^ · /, ""));
      return false;
    }
    /* MTD-788 AC-18 (เจ้าของงาน 08/12/2569): ส่งช้า/ยังไม่ทราบผล → ไม่มี toast · modal ยังเปิด ข้อมูลยังอยู่
       กดยืนยันอีกครั้ง = ตรวจผลใบเดิมด้วย Idempotency-Key เดิม ไม่สร้างใบใหม่ */
    if (res?.status === "SENDING" || res?.status === "UNKNOWN") return false;
    if (!stock.issue(lines.filter((line) => line.stockSource?.warehouse === "spare").map((line) => ({
      itemId: line.stockSource?.itemId, qty: line.qty, operation: `issue:${added.id}:${line.partId}`,
    })), reference)) {
      onNotify("ยอดคลังสำรองเปลี่ยนระหว่างทำรายการ", "error", "กรุณาตรวจสอบยอดคงเหลือแล้วทำรายการใหม่");
      return true;
    }
    const saved = res ? withSpimsResult(added, res) : added;
    onRequisitions?.(job.plate, (latest) => [...(latest.length ? latest : reqs), saved], {
      msg: "เบิกอะไหล่สำเร็จ",
    });
    return true;
  }
  /* เจ้าของงาน 26 พ.ย. 2569 "ยกเลิกการเบิก ยังไม่ต้อง": ไม่มีเมนูยกเลิกรายการเบิกทั้งขั้น 3 และขั้น 6 (ตรรกะ withCancelledLine/lineOfGuid ยังอยู่ใน requisition.ts) */
  /* แสดงที่ขั้น 3 (ขั้นปัจจุบัน หรือดูย้อนหลังหลังซ่อมสำเร็จ) · มุมหน่วยงานไม่แสดง */
  const showReqs = !viewOnly && view === 3 && current >= 3;

  // ขั้น 6–7 (S14 · S15 · S20)
  const closeDefaults: CloseDraft = {
    returnedAt: job.direct5?.date ?? job.appt5?.reply?.date ?? "",
    /* 18 พ.ย. 2569: ผู้รับมอบยานพาหนะ = คนที่ กบค. เลือกไว้ในขั้น 5 (ไม่มีนัด หรือ มีนัด) · หน่วยงานไม่กรอกชื่อตอนตอบรับนัดแล้ว · reply.deliverer เหลือไว้อ่านข้อมูลเก่า */
    receiver: staff.find((s) => s.id === (job.direct5?.coordinatorId ?? job.appt5?.coordinatorId))?.name ?? job.appt5?.reply?.deliverer ?? "",
    /* บอร์ด 0.2: อะไหล่ที่เบิกจากคลังอยู่ในตารางตามหมวด · v2 EC-56: ตั้งต้นจากยอดเบิกรวมของใบเบิกรายคัน (เดิม seedSmiParts ชุดเดียวทุกคัน) */
    /* 25 พ.ย. 2569: ตามข้อมูลที่ Smart Inventory ส่งกลับ (ไม่มีหมวด/ราคา) → ทุกรายการที่เบิกเข้า "รอระบุหมวด" ก่อน */
    body: [],
    tools: [],
    unassigned: closeParts(reqs),
    stock: [],
    labor: null,
    other: null,
    warranty: { on: true, start: "" /* เจ้าของงาน 19 พ.ย. 2569: ไม่เติมวันเริ่มรับประกันให้ */, days: null },
  };
  async function closeJob(d: CloseDraft): Promise<boolean> {
    await wait(600);
    if (fail(d.receiver)) {
      { const t = T.stepSaveFail(); onNotify(t.msg, "error", t.description); } // ชีต OH-Toast แถว 26
      return false;
    }
    /* ทาง A (เจ้าของงาน 27 พ.ย. 2569): ถูกส่งกลับแก้ไข → แก้ขั้น 6 แล้วบันทึก คงเหตุผลที่ส่งกลับไว้จนกว่าจะส่งอนุมัติใหม่ */
    const back = job.code === "V10.2" ? job.close?.returned : undefined;
    /* MTD-827 AC-05 (เจ้าของงาน 08/12/2569): คืนเข้าคลังสำรองเฉพาะแถวที่เบิกจากคลังสำรอง · ของ Smart Inventory ที่ใช้ไม่หมดไม่เข้าคลังสำรอง (Out of Scope) */
    const returns = [...d.body, ...d.tools].filter((part) => part.withdrawn != null && part.source === "spare").map((part) => ({
      itemId: part.reserveItemId, matNo: part.code, name: part.name, unit: part.unit, price: part.price,
      qty: Math.max(0, (part.withdrawn ?? 0) - part.qty),
      operation: `return:${po.id}:${job.plate}:${part.id}`,
    }));
    if (!stock.receive(returns, reference)) {
      onNotify("บันทึกการคืนอะไหล่ไม่สำเร็จ", "error", "กรุณาตรวจสอบยอดคลังสำรองแล้วลองอีกครั้ง");
      return false;
    }
    const close = { ...d, stock: d.stock.map((x) => ({ ...x, sent: x.withdrawn > x.used })), closedAt: nowStamp(), ...(back ? { returned: { ...back, editedAt: nowStamp() }, approval: job.close?.approval } : {}) };
    if (back) {
      set("V10.2", { close, progress: 100, detail: ["แก้ไขตามที่ส่งกลับแล้ว", "รอส่งอนุมัติใหม่"] }, { msg: "บันทึกการแก้ไขสำเร็จ", description: "ส่งอนุมัติใหม่ได้ที่ขั้นยืนยันการส่งอนุมัติ" });
      return true;
    }
    set("V10.2", { close, progress: 100, detail: [`ส่งมอบยานพาหนะ ${d.returnedAt}`, "รอส่งอนุมัติปิดงาน"] }, T.closed()); // ชีต OH-Toast แถว 23
    return true;
  }
  /** ขั้น 7 — เจ้าของงาน 17 พ.ย. 2569 (แทนมติ Refinement 9/11/2026 ที่ปิดงานทันที): ส่งอนุมัติต้องเลือกผู้อนุมัติ (ตามจอ UAT "ส่งอนุมัติเพื่อปิดงาน Overhaul")
   *  → V10.3 รออนุมัติปิดงาน · แก้ไขผู้อนุมัติได้จนกว่าจะอนุมัติ · ผู้อนุมัติตัดสินในเมนู "อนุมัติปิดงาน" (ApprovalPages) */
  async function sendApproval(approverId: string): Promise<boolean> {
    await wait(600);
    if (!job.close) return false;
    const resend = job.code === "V10.3";
    const approver = staff.find((s) => s.id === approverId);
    set("V10.3", { progress: 100, close: { ...job.close, returned: undefined,
      previousApprovals: [...(job.close.previousApprovals ?? []), ...(resend && job.close.approval && !job.close.approval.result ? [job.close.approval] : [])],
      approval: { sentAt: nowStamp(), requestId: crypto.randomUUID(), sentBy: "กบค. (ผู้ใช้งานปัจจุบัน)", approverId } }, detail: [`ส่งอนุมัติ ${todayThai()}`, `รอ ${approver?.name ?? "ผู้อนุมัติ"} อนุมัติ`] }, resend ? { msg: "แก้ไขผู้อนุมัติสำเร็จ" } /* ไม่มีในชีต */ : T.approvalSent() /* แถว 25 */);
    return true;
  }

  function renderStep(): ReactNode {
    const ro = viewOnly || view < current;
    const none = (title: string, text: string) => <EmptyState kind="data-empty" title={title} description={text} />;
    if (viewOnly && view === 1 && !job.appt1 && !job.skipped1) return none("ยังไม่มีนัดหมาย", "กบค. จะแจ้งช่วงวันนำยานพาหนะเข้าอู่ทางแจ้งเตือน แล้วตอบรับหรือปฏิเสธได้ที่หน้านี้"); // S.4
    if (viewOnly && view === 5 && !job.appt5) return none("ยังไม่มีนัดหมาย", "กบค. จะแจ้งช่วงวันนัดรับยานพาหนะทางแจ้งเตือน แล้วตอบรับหรือปฏิเสธได้ที่หน้านี้");
    if (viewOnly && view === 6 && !job.close) return none("ยังไม่ปิดงาน", "รายการอะไหล่และการรับประกันจะแสดงเมื่อ กบค. ปิดงาน");
    if (view === 1) {
      if (job.skipped1)
        return (
          <section className="flex flex-col gap-4">
            <SectionHeader title="นัดหมายนำยานพาหนะเข้าอู่" />
            {job.direct1 ? (
              /* นำยานพาหนะเข้า (16 พ.ย. 2569): แสดงข้อมูลที่บันทึกตอนเลือก "นำยานพาหนะเข้า" */
              <dl className="rounded-lg bg-gray-50 p-6">
                <Row cols={3} items={[["วันที่นำยานพาหนะเข้า", job.direct1.date], ["ผู้ส่งมอบยานพาหนะ", staff.find((x) => x.id === job.direct1!.coordinatorId)?.name], ["เบอร์โทรศัพท์ผู้ส่งมอบยานพาหนะ", displayPhone(staff.find((x) => x.id === job.direct1!.coordinatorId)?.phone, job.direct1.coordinatorPhone)]]} />
              </dl>
            ) : (
              <p className="text-md text-gray-600">ข้ามขั้นตอนนัดหมาย (ยานพาหนะอยู่ที่อู่แล้ว)</p>
            )}
          </section>
        );
      return (
        <StepAppointment
          key={`a1-${job.code}`}
          kind={1}
          appt={job.appt1}
          rejected={job.code === "V3"}
          garage={garage}
          staff={staff}
          vehicleAgency={vehicle?.affiliation}
          readOnly={ro}
          past={view < current}
          canRevise={!viewOnly && view === 1 && (job.code === "V4" || job.code === "V4.1") && !job.intake}
          onNext={() => setViewing(2)}
          onBack={onGoPO}
          onSubmit={(a) => sendAppt(1, a)}
          onSkip={(d) => set("V4.1", { skipped1: true, direct1: d, previousAppointments: previousAppointments(1), appt1: undefined /* เปลี่ยนจากนัดหมายที่ส่งไว้ = ยกเลิกนัดเดิม (25 พ.ย. 2569) */, detail: [`นำยานพาหนะเข้า ${d.date}`, "รอตรวจรับยานพาหนะ"] }, { msg: "ข้ามขั้นตอนนัดหมายแล้ว", tone: "info" })}
          onSimulateReply={(ok) => reply(1, ok)}
        />
      );
    }
    if (view === 2) {
      return (
        <StepIntake
          key={`i-${job.code}`}
          intake={job.intake}
          snapshot={snapshot}
          /* 18 พ.ย. 2569: หน่วยงานไม่กรอกชื่อคนตอนตอบรับนัดแล้ว → ตั้งต้นผู้ส่งมอบยานพาหนะจากขั้น 1 ทั้งกรณีไม่มีนัดและมีนัด · เปลี่ยนเป็นคนที่มาส่งจริงได้จนกว่าจะเซ็น */
          defaultDeliverer={job.direct1?.coordinatorId ?? job.appt1?.coordinatorId ?? defaultGiverId(staff, vehicle?.affiliation)}
          defaultDate={job.direct1?.date ?? job.appt1?.reply?.date}
          vehicleAgency={vehicle?.affiliation}
          sheetVehicle={{ plate: job.plate, make: vehicle?.make, model: vehicle?.model, type: vehicle?.type, affiliation: vehicle?.affiliation, poId: po.id, planId: plan.id, garageName: garage?.name }}
          staff={staff}
          readOnly={ro}
          onBack={onGoPO}
          onSave={saveIntake}
          onSendSign={sendSign}
        />
      );
    }
    if (view === 3) {
      return <StepProgress key={`p-${job.code}`} log={job.progressLog ?? []} readOnly={ro} onBack={onGoPO} onSave={saveProgress} onDelete={deleteProgress} onFinish={finishRepair} waitingParts={waitingParts} />;
    }
    if (view === 4) {
      return <StepInspection key={`s-${job.code}`} inspection={job.inspection} readOnly={ro} onBack={onGoPO} onConfirm={confirmInspection} />;
    }
    if (view === 5) {
      if (job.direct5) {
        const who = (id?: string) => staff.find((x) => x.id === id);
        return (
          /* ขั้น 5 "ไม่มีการนัดหมาย" (16 พ.ย. 2569): ข้อมูลที่บันทึกไว้ */
          <section className="flex flex-col gap-6">
            <SectionHeader title="รายละเอียดการรับยานพาหนะคืน" />
            <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
              <Row cols={3} items={[["รูปแบบการรับยานพาหนะคืน", "ไม่มีการนัดหมาย"], ["วันที่ส่งมอบยานพาหนะคืน", job.direct5.date], ["ผู้รับมอบยานพาหนะ", who(job.direct5.coordinatorId)?.name]]} />
              <Row cols={3} items={[["เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ", displayPhone(who(job.direct5.coordinatorId)?.phone, job.direct5.coordinatorPhone)]]} />
            </dl>
          </section>
        );
      }
      return (
        <StepAppointment
          key={`a5-${job.code}`}
          kind={5}
          appt={job.appt5}
          rejected={job.code === "V9"}
          garage={garage}
          staff={staff}
          vehicleAgency={vehicle?.affiliation}
          readOnly={ro}
          past={view < current}
          onBack={onGoPO}
          onSubmit={(a) => sendAppt(5, a)}
          onSkip={(d) => set("V10.1" /* ไม่มีนัด = ไม่ใช่ "หน่วยงานตอบรับนัดรับยานพาหนะแล้ว" (V10) */, { skipped5: true, direct5: d, previousAppointments: previousAppointments(5), appt5: undefined, detail: [`ส่งมอบยานพาหนะคืน ${d.date}`, "รอปิดงาน"] }, { msg: "บันทึกการส่งมอบยานพาหนะคืนสำเร็จ" }) /* แจ้งเตือนหน่วยงานสร้างจาก direct5 ที่ page.tsx */}
          onSimulateReply={(ok) => reply(5, ok)}
        />
      );
    }
    if (view === 6) {
      {
        /* ทาง A: ส่งกลับแก้ไข (V10.2 + returned) → ขั้น 6 แก้ได้อีกครั้ง */
        const sentBack = job.code === "V10.2" && !!job.close?.returned && !viewOnly;
        return <StepClose key={`c-${job.code}-${sentBack ? "edit" : "v"}`} close={job.close} defaults={closeDefaults} readOnly={ro && !sentBack} returned={sentBack ? job.close?.returned : undefined} beforePhotos={job.intake?.photos} afterPhotos={job.inspection?.photos} estimate={vehicle?.overhaulEstimate}
          onBack={onGoPO} onClose={closeJob} onNotify={onNotify} />;
      }
    }
    if (view === 7) {
      return (
        <StepSendApproval
          job={job}
          po={po}
          garage={garage}
          vehicle={vehicle}
          onBack={onGoPO}
          onSend={sendApproval}
          edit={{
            beforePhotos: (photos) => onUpdate({ ...job, intake: { ...job.intake!, photos } }, { msg: "แก้ไขรูปสภาพยานพาหนะก่อน Overhaul สำเร็จ" }),
            inspection: async (patch) => { await wait(400); onUpdate({ ...job, inspection: { safety: [], other: [], photos: [], ...job.inspection, ...patch } }, { msg: patch.other ? "แก้ไขเอกสารอื่น ๆ สำเร็จ" : "แก้ไขเอกสาร Safety Inspection สำเร็จ" }); return true; },
          }}
          staff={staff}
          viewOnly={viewOnly}
        />
      );
    }
    return (
      <section className="flex flex-col gap-4">
        <SectionHeader title={JOB_STEPS[view - 1]} />
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-md text-gray-600">ขั้น &quot;{JOB_STEPS[view - 1]}&quot; ยังไม่อยู่ในต้นแบบรอบนี้ (กำลังทำ scene ถัดไป)</p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader
        crumbs={crumbs ?? [{ label: "จัดการงาน Overhaul", onClick: onGoPlans }, { label: `แผน ${plan.id}`, onClick: onGoPlan }, { label: po.id, onClick: onGoPO }, { label: job.plate }]}
        title={job.plate}
        badge={<OutlineBadge tone={BADGE[st.tone]}>{st.label}</OutlineBadge>}
        /* ภาพเจ้าของงาน 16 พ.ย. 2569 · ตัดทศนิยมไม่ปัด (กติกาเดียวกับตาราง) · ไม่แสดงในหน้าขั้น 6 ปิดงาน (เจ้าของงาน 16 พ.ย. 2569) */
        /* เจ้าของงาน 16 พ.ย. 2569: ไม่แสดงในขั้น 6–7 และเมื่อครบ 100% แล้ว (ซ่อมสำเร็จ) */
        /* เจ้าของงาน 17 พ.ย. 2569: ไม่แสดง "ความคืบหน้า n%" ใต้ทะเบียนทุกหน้า (เดิมซ่อนเฉพาะขั้น 6–7 / 100%) */
        actions={actions}
      />
      {top}
      {/* P.1/P.2 (ขั้น 7): ไม่มี section ข้อมูลยานพาหนะด้านบน — ย้ายไปคอลัมน์ขวา "ยานพาหนะ" ของสรุป */}
      {view !== 7 && (
      <section className="flex flex-col gap-4">
        <SectionHeader title="ข้อมูลยานพาหนะ" />
        <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
          {/* ภาพเจ้าของงาน 16 พ.ย. 2569: 3 คอลัมน์ (ทะเบียน ยี่ห้อ/รุ่น ประเภท / อายุ เลขไมล์ ชั่วโมง) */}
          <Row cols={3} items={[["ทะเบียน", job.plate], ["ยี่ห้อ/รุ่น", vehicle ? `${vehicle.make} ${vehicle.model}` : ""], ["ประเภท", vehicle?.type]]} />
          <Row cols={3} items={[["อายุการใช้งาน", vehicle ? `${vehicle.ageYears} ปี` : ""], ["เลขไมล์สะสม", vehicle?.mileageKm !== undefined ? `${vehicle.mileageKm.toLocaleString()} กม.` : ""], ["ชั่วโมงสะสม", vehicle?.engineHours !== undefined ? `${vehicle.engineHours.toLocaleString()} ชม.` : ""]]} />
        </dl>
      </section>
      )}
      {!hideSteps && <ProgressSteps steps={JOB_STEPS} current={current} viewing={view} onSelect={setViewing} />}
      {/* มุมหน่วยงานรอตอบรับ: ข้อมูลนัดของขั้นปัจจุบันอยู่ในส่วน "ตอบรับนัดหมาย" ด้านบนแล้ว — ไม่แสดงซ้ำ (ขั้นอื่นยังกดดูย้อนหลังได้) */}
      {showReqs && (
        <PartsRequisition
          vehicle={{ plate: job.plate, sub: po.id, model: vehicle ? `${vehicle.make} ${vehicle.model}` : undefined, type: vehicle?.type, editable: reqEditable, reqs }}
          onAdd={addRequisition}
        />
      )}
      {belowSteps && view === current ? belowSteps : renderStep()}
    </div>
  );
}
