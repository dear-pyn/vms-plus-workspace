"use client";
/** หมายเลขเหตุการณ์ {เลข} — หน้ารายละเอียดงานซ่อม (UAT /maintain-d/repair-utility-vehicle/:id · 20 พ.ย. 2569)
 *  ก่อนเข้ากระบวนการซ่อม: แท็บ ข้อมูลการซ่อม · ประวัติการซ่อม · ประวัติการดำเนินการ
 *    รอหัวหน้าหน่วยงานอนุมัติ: "เลือกวิธีซ่อม" (ซ่อมโดย กบค. / ซ่อมศูนย์บริการ/อู่ภายนอก) + ส่งคืนงานซ่อม + รับงานซ่อม → กล่อง "ส่งอนุมัติเพื่อเปิดงานซ่อม"
 *    รอหัวหน้า กบค. อนุมัติ: เลือกวิธีซ่อม + ส่งคืนงานซ่อม + อนุมัติ
 *  ในกระบวนการซ่อม: แท็บ กระบวนการซ่อม (7 ขั้น) นำหน้า (ปุ่ม "ปิดงานทันที" ตัดออก 28/12/2569 — เจ้าของงานให้มีปุ่มยกเลิกก่อน) */
import { useState, type ReactNode } from "react";
import { currency } from "@rules/currency.mjs";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { Checkbox } from "@ui/Checkbox";
import { Pill } from "@ui/Badge";
import { Modal } from "@ui/Modal";
import { PageHeader } from "@ui/PageHeader";
import { Pagination } from "@ui/Pagination";
import { ProgressSteps } from "@ui/ProgressSteps";
import { RadioCard } from "@ui/RadioCard";
import { SearchInput } from "@ui/SearchInput";
import { DataTable, Td, Th, CellStack } from "@ui/Table";
import { Tabs } from "@ui/Tabs";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { Icon } from "@ui/Icon";
import { personOf, statusOf, type StatusCode } from "../mock/data";
import { ROLES, ROLE_PERSON, canAct, canCancel, cancelFlowNext, cancelImpact, cancelPatch, lastReturn, nowBE, processStep, PROCESS_STEPS, spareLedgerEntries, todayBE, type RepairJob, type Role } from "./model";
import { SI_BADGE, applySiStatus, canResendNotice, deliveryText, siDocsOf, useExt, type SiCancelResult } from "./ext";
import { addSpareLedger } from "../mock/store";
import { ApprovalWaiting, BackContext, NextContext, StepAppointment, StepClose, StepIntake, StepParts, StepPost, StepReturn, StepWork, approvalSend, type Act } from "./ProcessSteps";
import { RequestSummary } from "./RequestSummary";
import { GarageSteps, inGarageFlow } from "./GarageSteps";
import { Combobox } from "@ui/Combobox";
import { loadGarages } from "../mock/store";
import { CostAlert, jobCost, money, partTotals } from "./parts";
import { MoneyField } from "@overhaul/features/plan/VehicleModals";
import { AddedNote, AddedTag, ApprovalModal, HeaderPill } from "./ui";

type Tab = "process" | "info" | "repairs" | "log";
type Method = "med" | "garage" | "ecd";
const METHOD_LABEL: Record<Method, string> = { ecd: "ซ่อมโดย กรย.", med: "ซ่อมโดย กบค.", garage: "ซ่อมศูนย์บริการ/อู่ภายนอก" };

export function RepairDetail({ job, jobs, role, act, onList, onOpen, onEdit, onResend }: { /** RS-15: ส่งแจ้งเตือนซ้ำ (id เดิม) */ onResend?: (noticeId: string) => void; job: RepairJob; jobs: RepairJob[]; role: Role; act: Act; onList: () => void; onOpen: (id: string) => void; /** RS-03: เปิดใบเดิมแก้ไข (เลขเดิม) */ onEdit?: (id: string) => void }) {
  const cur = processStep(job);
  const garage = inGarageFlow(job); /* 29 ธ.ค. 2569: อู่/ต้นทางซ่อมเอง = ต้นทางกลับมาบันทึก (ระบุอู่+ราคา → ปิดงาน) · กรย./กบค. = 7 ขั้น */
  const [tab, setTab] = useState<Tab>(cur || garage ? "process" : "info");
  const [view, setView] = useState<number | null>(null);
  /* flow อนุมัติก่อนซ่อม (เจ้าของงาน 23 พ.ย. 2569):
   *  รอหัวหน้าหน่วยงานอนุมัติ (อนุมัติ/ส่งคืน) → รอ กรย พิจารณา (เลือก ซ่อมโดย กรย. · ซ่อมโดย กบค. · อู่ภายนอก + ประเมินราคา)
   *  → รอ กบค รับเรื่อง (= หน้า UAT: เลือกวิธีซ่อม + ประเมินราคา + รับงานซ่อม → ส่งอนุมัติ) → รอหัวหน้า กบค. อนุมัติ
   *  ⚠ UAT แสดงหน้า "เลือกวิธีซ่อม + รับงานซ่อม" ที่สถานะรอหัวหน้าหน่วยงานอนุมัติ — มตินี้ย้ายไปเป็นขั้น กบค รับเรื่อง */
  const s = job.status;
  const isUnitHead = s === "waiting_unit_head_approval";
  const isEcd = s === "waiting_ecd_review";
  const isMedReceive = s === "waiting_med_receive" || s === "waiting_med_review";
  const isMedHead = s === "waiting_med_head_approval";
  /* เจ้าของงาน 28 ธ.ค. 2569: ตัวเลือกวิธีซ่อมขึ้นกับ role ที่ login — กรย. เลือกได้ ซ่อมโดย กรย./กบค./อู่ · กบค. เลือกได้ กบค./อู่ (ไม่เห็น "ซ่อมโดย กรย.") · admin เห็นตามขั้นของใบ */
  const stepOptions: Method[] = isEcd ? ["ecd", "med", "garage"] : isMedReceive || isMedHead ? ["med", "garage"] : [];
  const roleOptions: Method[] | null = role === "ecd" ? ["ecd", "med", "garage"] : role === "med" || role === "medHead" ? ["med", "garage"] : null;
  /* JO1 7.2.3.2 (ยานพาหนะติดตั้งเครื่องมือกล): เสียที่ "ตัวยานพาหนะ" = เจ้าของรถส่งศูนย์บริการ/อู่ภายนอก (สืบราคา) ·
   *  เสียที่ "เครื่องมือกล" = ระบุได้ว่าซ่อมเองหรือส่งอู่ · เสียทั้งสองส่วน = ยังไม่มีข้อกำหนด (ถาม กฟภ.) → ให้เลือกได้ทุกวิธี */
  const chassisOnly = job.repairParts.includes("chassis") && !job.repairParts.includes("equipment");
  const byRole: Method[] = roleOptions ? stepOptions.filter((m) => roleOptions.includes(m)) : stepOptions;
  const methodOptions: Method[] = chassisOnly ? byRole.filter((m) => m === "garage") : byRole;
  /* EC-R02: หัวหน้า กบค. เห็นวิธีซ่อม + ราคาประเมินที่รับงานไว้ · เปลี่ยนได้ */
  const [method, setMethod] = useState<Method | undefined>(isMedHead && (job.method === "med" || job.method === "garage") ? job.method : chassisOnly && methodOptions.length ? "garage" : undefined);
  /* ประเมินค่าซ่อมก่อนอนุมัติ/รับงาน — ซ่อมโดย กบค. / กรย. = ค่าอะไหล่ + ค่าแรง + อื่น ๆ · อู่ = ราคาตามใบเสนอราคา (ใช้เทียบ 30%) */
  const prevEst = job.estimateDetail;
  const [est, setEst] = useState({ labor: prevEst?.labor ?? "", other: prevEst?.other ?? "", quote: prevEst?.method === "garage" ? currency(prevEst.total) : job.estimate ? currency(job.estimate) : "" });
  /* เลือกวิธีซ่อม = อู่ → ต้องเลือกศูนย์บริการ/อู่ก่อนกรอกราคา (ค่าตั้งต้น = อู่ที่ผู้แจ้งเลือกไว้ · เปลี่ยนได้) · เก็บที่ requestGarageId · อนุมัติแล้วเข้ากระบวนการ 7 ขั้นเหมือน กบค. */
  const [garages] = useState(loadGarages);
  const [garageId, setGarageId] = useState(job.requestGarageId ?? "");
  const garagePatch = method === "garage" ? { requestGarageId: garageId } : {};
  const internal = method === "med" || method === "ecd";
  const estParts = partTotals(job.requestedParts).all;
  const estTotal = internal ? estParts + money(est.labor) + money(est.other) : money(est.quote);
  const estOk = internal ? !!est.labor.trim() : method === "garage" ? !!garageId && !!est.quote.trim() && money(est.quote) > 0 : false;
  const estimateDetail = method ? { method, parts: internal ? estParts : 0, labor: internal ? est.labor : "", other: internal ? est.other : "", total: estTotal } : undefined;
  const [modal, setModal] = useState<null | "accept" | "return" | "cancel">(null);
  const [reason, setReason] = useState("");
  const mine = canAct(role, job);
  const ext = useExt();
  /* RS-06: ยกเลิกใบแจ้งซ่อมพร้อมเหตุผล — มีใบเบิก SI → ยกเลิกใบเบิกก่อน (5 ผล · EC-R29) แล้วจึงเปลี่ยนสถานะ */
  const [cancelState, setCancelState] = useState<"idle" | "busy" | "unknown">("idle");
  const [cancelNote, setCancelNote] = useState<{ tone: "error" | "warning"; title: string; text?: string } | null>(null);
  const impact = cancelImpact(job);
  const doCancel = async () => {
    const plan = cancelPatch(job, reason, ROLE_PERSON[role], nowBE());
    if ("error" in plan) return;
    setCancelState("busy"); setCancelNote(null);
    let lines = job.parts?.lines ?? [];
    const results: SiCancelResult[] = [];
    for (const doc of siDocsOf(lines)) {
      const r = await ext.siCancel(doc);
      results.push(r);
      if (r.outcome !== "ok") break;
      lines = applySiStatus(lines, doc, "CANCELLED", nowBE());
    }
    const next = cancelFlowNext(results);
    const partsPatch = lines !== job.parts?.lines && job.parts ? { parts: { ...job.parts, lines } } : {};
    if (next === "cancel-job") {
      const entries = spareLedgerEntries(job, "cancel", nowBE());
      if (entries.length) addSpareLedger(entries);
      setModal(null); setCancelState("idle");
      return act({ ...plan.patch, ...partsPatch }, { status: plan.status, log: entries.length ? `ยกเลิกใบแจ้งซ่อม · คืนอะไหล่เข้าคลังสำรอง ${entries.length} รายการ` : "ยกเลิกใบแจ้งซ่อม", note: reason.trim(), toast: "ยกเลิกใบแจ้งซ่อมสำเร็จ", notify: [{ to: "origin", text: `ใบแจ้งซ่อม ${job.no} ถูกยกเลิก เหตุผล: ${reason.trim()}`, tone: "info" }] });
    }
    const bad = results[results.length - 1];
    const stuck = next === "stop-unknown" ? applySiStatus(lines, siDocsOf(lines)[0], "UNKNOWN", nowBE()) : lines;
    if (Object.keys(partsPatch).length || next === "stop-unknown") act(job.parts ? { parts: { ...job.parts, lines: stuck } } : {}, {});
    if (next === "stop-slow") return; // กำลังยกเลิก…: modal ปิดไม่ได้
    setCancelState(next === "stop-unknown" ? "unknown" : "idle");
    if (next === "stop-retry" && "error" in bad && bad.error) return act({}, { toast: "ยกเลิกใบเบิก Smart Inventory ไม่สำเร็จ", toastDesc: `${bad.error.text} · ใบแจ้งซ่อมยังไม่ถูกยกเลิก`, toastTone: "error" });
    if (next === "stop-issued") return setCancelNote({ tone: "error", title: "ยกเลิกไม่ได้ อะไหล่ถูกเบิกจ่ายแล้ว", text: "บันทึกอะไหล่ที่ใช้หรือคืนก่อนยกเลิก" });
    if (next === "stop-unknown") return setCancelNote({ tone: "warning", title: "ไม่ทราบผลการยกเลิกใบเบิก Smart Inventory", text: "ใบแจ้งซ่อมยังไม่ถูกยกเลิก · ดึงสถานะใบเบิกที่ขั้นเบิกอะไหล่ก่อนลองใหม่" });
  };
  const cancelBtn = canCancel(role, job) && s !== "not_approved" && (
    <>
      <AddedTag />
      <Button variant="secondaryDanger" onClick={() => { setReason(""); setCancelNote(null); setCancelState("idle"); setModal("cancel"); }}>ยกเลิกใบแจ้งซ่อม</Button>
    </>
  );
  const isApproval = isUnitHead || isEcd || isMedReceive || isMedHead;
  const inProcess = cur !== null && cur <= 7;
  const viewing = view ?? (cur && cur <= 7 ? cur : 1);

  /* เจ้าของงาน 23 พ.ย. 2569: อนุมัติ = อนุมัติทันที · ไม่อนุมัติ = Modal ใส่เหตุผล (แบบ Overhaul) */
  const returnBtn = <Button variant="tertiaryDanger" onClick={() => { setReason(""); setModal("return"); }}>ไม่อนุมัติ</Button>;
  const ecdApprove = () => {
    if (!method) return;
    const go: Record<Method, { status: StatusCode; to: Role; text: string }> = {
      ecd: { status: "waiting_ecd_action", to: "ecd", text: `${job.no} กรย. อนุมัติซ่อมเอง รอ กรย ดำเนินการ (กระบวนการซ่อม 7 ขั้น)` },
      med: { status: "waiting_med_receive", to: "med", text: `ใบแจ้งซ่อม ${job.no} ส่งต่อจาก กรย. รอ กบค รับเรื่อง` },
      garage: { status: "ecd_approved_self_repair", to: "origin", text: `ใบแจ้งซ่อม ${job.no} กรย. เห็นชอบให้ซ่อมศูนย์บริการ/อู่ภายนอก กรุณาระบุอู่และราคา แล้วปิดงาน` },
    };
    act({ method, estimateDetail, ...garagePatch }, { status: go[method].status, log: `กรย อนุมัติ · ${METHOD_LABEL[method]}`, toast: "อนุมัติสำเร็จ", notify: [{ to: go[method].to, text: go[method].text, tone: "warning" }] });
  };

  let actions: ReactNode = null;
  if (isApproval && mine) {
    actions = isUnitHead ? (
      <>
        {returnBtn}
        <Button onClick={() => act({}, { status: "waiting_ecd_review", log: "หัวหน้าหน่วยงานอนุมัติ · ส่ง กรย พิจารณา", toast: "อนุมัติสำเร็จ", notify: [{ to: "ecd", text: `ใบแจ้งซ่อม ${job.no} รอ กรย พิจารณา`, tone: "warning" }] })}>อนุมัติ</Button>
      </>
    ) : isEcd ? (
      <>
        {returnBtn}
        <Button disabled={!method || !estOk} onClick={ecdApprove}>อนุมัติ</Button>
      </>
    ) : isMedHead ? (
      <>
        {returnBtn}
        <Button disabled={!method || !estOk} onClick={() => act({ method, estimateDetail, ...garagePatch }, { status: method === "med" ? "preparing_spare_parts" : "self_repair_in_progress", log: `อนุมัติ · ${method ? METHOD_LABEL[method] : ""}`, toast: "อนุมัติสำเร็จ", notify: method === "med" ? [{ to: "med", text: `${job.no} อนุมัติให้ กบค. ซ่อม รอเตรียมอะไหล่`, tone: "success" }, { to: "origin", text: `ใบแจ้งซ่อม ${job.no} ได้รับอนุมัติ`, tone: "success" }] : [{ to: "origin", text: `ใบแจ้งซ่อม ${job.no} อนุมัติให้ซ่อมศูนย์บริการ/อู่ภายนอก กรุณาบันทึกผลการซ่อม`, tone: "info" }] })}>อนุมัติ</Button>
      </>
    ) : (
      <>
        {returnBtn}
        <Button iconLeft="build" disabled={!method || !estOk} onClick={() => setModal("accept")}>รับงานซ่อม</Button>
      </>
    );
  } else if (s === "not_approved" && (role === "admin" || role === "origin")) {
    /* เจ้าของงาน 23 พ.ย. 2569: ไม่อนุมัติ → ยกเลิกอย่างเดียว (ไม่แก้ไขส่งใหม่) · ต้องสร้างใบแจ้งซ่อมใหม่ */
    actions = <Button variant="secondaryDanger" onClick={() => { setReason(""); setModal("cancel"); }}>ยกเลิกใบแจ้งซ่อม</Button>;
  }

  if (cancelBtn) actions = <>{actions}{cancelBtn}</>;
  const tabs = [...(cur || garage ? [{ id: "process", label: "กระบวนการซ่อม" }] : []), { id: "info", label: "ข้อมูลการซ่อม" }, { id: "repairs", label: "ประวัติการซ่อม" }, { id: "log", label: "ประวัติการดำเนินการ" }];

  return (
    <div className="flex flex-col gap-6 px-8 py-6 max-md:px-4">
      <PageHeader crumbs={[{ label: "จัดการงานซ่อม", onClick: onList }, { label: `หมายเลขเหตุการณ์ ${job.no}` }]} title={`หมายเลขเหตุการณ์ ${job.no}`} badge={<HeaderPill status={s} />} actions={<>{s === "returned_for_edit" && mine && onEdit && <Button iconLeft="edit" onClick={() => onEdit(job.id)}>แก้ไขใบแจ้งซ่อม</Button>}{actions}</>} />
      {!mine && !statusOf(s).terminal && role !== "admin" && (
        <Alert tone="info" title="งานนี้รอผู้อื่นดำเนินการ">ต้นแบบ: เปลี่ยน role ที่แถบด้านบนเพื่อทำขั้นถัดไป</Alert>
      )}
      {s === "returned_for_edit" && (() => {
        const r = lastReturn(job);
        return (
          <Alert tone="warning" title="ใบแจ้งซ่อมถูกส่งกลับแก้ไข">
            <div className="flex flex-col items-start gap-2">
              <span>เหตุผล: {r?.reason ?? "-"} · โดย {personOf(r?.byId)?.name ?? "-"} {r?.at}</span>
              <AddedTag />
            </div>
          </Alert>
        );
      })()}
      {s === "waiting_med_head_approval" && <ApprovalWaiting job={job} role={role} act={act} />}
      {s !== "not_approved" && !(isApproval && mine && method) && <CostAlert plate={job.plate} {...jobCost(job)} />}
      <Tabs items={tabs} value={tab} onChange={(t) => setTab(t as Tab)} />

      <BackContext.Provider value={onList}>
      <NextContext.Provider value={viewing < PROCESS_STEPS.length ? () => setView(viewing + 1) : undefined}>
      {tab === "process" && garage && <GarageSteps job={job} mine={mine} act={act} role={role} />}
      {tab === "process" && cur && (
        <div className="flex flex-col gap-6">
          <ProgressSteps steps={PROCESS_STEPS} current={cur} viewing={viewing} plainNumbers size="sm" onSelect={(n) => setView(n)} label="ขั้นตอนการทำงาน" />
          <ProcessBody key={`${job.status}-${viewing}-${job.intake?.signReject?.at ?? ""}${job.post?.signReject?.at ?? ""}`} step={viewing} job={job} role={role} edit={mine && viewing === cur} act={(p, o) => { setView(null); act(p, o); }} />
        </div>
      )}
      </NextContext.Provider>
      </BackContext.Provider>

      {tab === "info" && (
        <RequestSummary
          job={job}
          top={
            <>
              <PreProcess job={job} mine={mine} act={act} />
              {methodOptions.length > 0 && (
                <section className="flex flex-col gap-4">
                  <h2 className="text-md font-semibold text-black">เลือกวิธีซ่อม</h2>
                  {chassisOnly && <Alert tone="info" title="อาการเสียอยู่ที่ตัวยานพาหนะ">ตาม JO1 7.2.3.2 ส่วนตัวยานพาหนะให้หน่วยงานเจ้าของยานพาหนะส่งศูนย์บริการหรืออู่ภายนอก (สืบราคาแล้วแนบเอกสาร) · ส่วนเครื่องมือกลเลือกซ่อมเองหรือส่งอู่ได้</Alert>}
                  <div className={(mine ? "" : "pointer-events-none opacity-70 ") + (methodOptions.length === 3 ? "grid grid-cols-1 gap-4 md:grid-cols-3" : "grid grid-cols-1 gap-4 md:grid-cols-2")}>
                    {methodOptions.map((m) => <RadioCard key={m} name="method" checked={method === m} onChange={() => setMethod(m)} title={METHOD_LABEL[m]} />)}
                  </div>
                  {method === "garage" && (
                    <div className={"md:w-1/2" + (mine ? "" : " pointer-events-none opacity-70")}>
                      <Combobox
                        label="ศูนย์บริการ/อู่"
                        placeholder="ค้นหาชื่อศูนย์บริการ/อู่ หรือจังหวัด"
                        value={garageId}
                        onChange={setGarageId}
                        options={garages.map((g) => ({ value: g.id, label: g.name, sub: [g.phone, g.address].filter(Boolean).join(" · "), keywords: `${g.code ?? ""} ${g.addr?.province ?? ""}` }))}
                      />
                    </div>
                  )}
                  {method && (method !== "garage" || garageId) && (
                    <>
                      <h2 className="flex items-center gap-2 pt-2 text-md font-semibold text-black">ประเมินค่าซ่อม <AddedTag /></h2>
                      <p className="-mt-2 text-sm text-gray-600">ต้องกรอกก่อน{isMedReceive ? "รับงานซ่อม" : "อนุมัติ"} — ใช้เทียบเกณฑ์ค่าซ่อมไม่เกิน 30% ของราคาที่ได้มา</p>
                      {internal ? (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <TextField label="ค่าอะไหล่ประเมิน (บาท)" autoFilled value={currency(estParts)} helper="จากอะไหล่ที่ผู้แจ้งเลือกไว้" />
                          <MoneyField label="ค่าแรงประเมิน (บาท)" placeholder="0.00" value={est.labor} onChange={(v) => setEst({ ...est, labor: v })} />
                          <MoneyField label="ค่าใช้จ่ายอื่น ๆ (บาท)" optional placeholder="0.00" value={est.other} onChange={(v) => setEst({ ...est, other: v })} />
                          <TextField label="รวมราคาประเมิน (บาท)" autoFilled value={currency(estTotal)} />
                        </div>
                      ) : (
                        <MoneyField label="ราคาประเมินตามใบเสนอราคา (บาท)" placeholder="0.00" value={est.quote} onChange={(v) => setEst({ ...est, quote: v })} />
                      )}
                      <CostAlert plate={job.plate} cost={estTotal} basis={method === "garage" ? "ราคาประเมินจากใบเสนอราคา" : `ราคาประเมินค่าซ่อม (${method === "ecd" ? "กรย." : "กบค."})`} />
                    </>
                  )}
                </section>
              )}
            </>
          }
        />
      )}

      {tab === "repairs" && <RepairHistory job={job} jobs={jobs} onOpen={onOpen} />}
      {tab === "log" && <ActionLog job={job} onResend={onResend} />}

      {/* รับงานซ่อม → ส่งอนุมัติเพื่อเปิดงานซ่อม (UAT) · RS-01: ผู้ส่งเลือกผู้อนุมัติ 1 คนจาก HR (5 ผล) — คนที่ไม่ถูกเลือกไม่เห็นงานใน inbox */}
      {modal === "accept" && (
        <ApprovalModal
          title="ส่งอนุมัติเพื่อเปิดงานซ่อม" senderId={ROLE_PERSON[role]}
          onClose={() => setModal(null)}
          onConfirm={(pick, person) => {
            setModal(null);
            const sent = approvalSend(job, "accept", pick, role, `ใบแจ้งซ่อม ${job.no} รอหัวหน้า กบค. อนุมัติ`);
            act({ method, estimateDetail, ...garagePatch, ...sent.patch }, { status: "waiting_med_head_approval", log: `กบค รับงานซ่อม · ${method ? METHOD_LABEL[method] : ""} · ส่งอนุมัติ → ${person.name}`, toast: "ส่งอนุมัติสำเร็จ", notify: sent.notify });
          }}
        />
      )}

      {/* ส่งคืนงานซ่อม (UAT: เหตุผล · ปิด/ยืนยัน) + ต้นแบบเติมตัวเลือกผลการส่งคืน */}
      <Modal open={modal === "return"} onClose={() => setModal(null)} title="ไม่อนุมัติ" description={`แจ้งเหตุผลให้ผู้แจ้งซ่อม ${job.no}`} confirmLabel="ไม่อนุมัติ" confirmVariant="danger" confirmDisabled={!reason.trim()} onConfirm={() => { setModal(null); act({ returnReason: reason.trim() }, { status: "not_approved", log: "ไม่อนุมัติ", note: reason.trim(), toast: "บันทึกไม่อนุมัติสำเร็จ", notify: [{ to: "origin", text: `ใบแจ้งซ่อม ${job.no} ไม่ได้รับอนุมัติ เหตุผล: ${reason.trim()}`, tone: "error" }] }); }}>
        <TextArea label="เหตุผลที่ไม่อนุมัติ" rows={4} placeholder="ระบุเหตุผล" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>

      <Modal
        open={modal === "cancel"} onClose={cancelState === "busy" ? () => {} : () => setModal(null)} hideCancel={cancelState === "busy"} cancelLabel="กลับ"
        title="ยกเลิกใบแจ้งซ่อม" description={`${job.no} · ยกเลิกแล้วย้อนกลับไม่ได้`}
        confirmLabel={cancelState === "busy" ? "กำลังยกเลิก…" : "ยกเลิกใบแจ้งซ่อม"} confirmVariant="danger" confirmLoading={cancelState === "busy"} confirmDisabled={!reason.trim() || cancelState === "busy"}
        onConfirm={doCancel}
      >
        <div className="flex flex-col gap-4">
          {impact.spareCount > 0 && <Alert tone="warning" title={`มีอะไหล่ที่เบิกแล้ว ${impact.spareCount} รายการ จะคืนเข้าคลังสำรอง`} />}
          {impact.siDocs.length > 0 && <Alert tone="warning" title={`มีใบเบิก Smart Inventory ${impact.siDocs.length} ใบ ระบบจะส่งยกเลิกใบเบิกก่อน`} />}
          <TextArea label="เหตุผล" rows={4} placeholder="ระบุเหตุผลการยกเลิก" value={reason} onChange={(e) => setReason(e.target.value)} />
          {cancelState === "busy" && <p role="status" className="text-sm text-gray-600">กำลังยกเลิกใบเบิก Smart Inventory · ปิดกล่องนี้ไม่ได้จนกว่าจะเสร็จ (ต้นแบบ: เปลี่ยนโหมดที่ปุ่ม Mock · Prototype แล้วกดยืนยันใหม่หลังปิดโหมดช้า)</p>}
          {cancelState === "unknown" && <span><Pill tone="gray">{SI_BADGE.UNKNOWN.label}</Pill></span>}
          {cancelNote && <Alert tone={cancelNote.tone} title={cancelNote.title}>{cancelNote.text}</Alert>}
        </div>
      </Modal>

    </div>
  );
}

export function ProcessBody({ step, job, edit, act, role }: { step: number; job: RepairJob; edit: boolean; act: Act; role: Role }) {
  const p = { job, edit, act, role };
  if (job.closedEarly && step >= 1) return <><Alert tone="warning" title="ปิดงานทันที">{job.closedEarly}</Alert>{body(step, p)}</>;
  return body(step, p);
}
function body(step: number, p: { job: RepairJob; edit: boolean; act: Act; role: Role }) {
  switch (step) {
    case 1: return <StepParts {...p} />;
    case 2: return <StepAppointment {...p} />;
    case 3: return <StepIntake {...p} />;
    case 4: return <StepWork {...p} />;
    case 5: return <StepReturn {...p} />;
    case 6: return <StepPost {...p} />;
    default: return <StepClose {...p} />;
  }
}

/** หน้าจอก่อนเข้ากระบวนการซ่อม ที่ UAT มีแค่ชื่อสถานะ (ต้นแบบเติม) */
function PreProcess({ job, mine, act }: { job: RepairJob; mine: boolean; act: Act }) {
  const s: StatusCode = job.status;
  if (s === "not_approved") return <Alert tone="error" title="ไม่อนุมัติ">{job.returnReason ?? "-"} · กดยกเลิกใบแจ้งซ่อม แล้วสร้างใบแจ้งซ่อมใหม่หากยังต้องซ่อม</Alert>;
  if (s === "cancelled") return (
    <Alert tone="info" title="ยกเลิกแล้ว">
      {job.returnReason ? `ไม่อนุมัติ: ${job.returnReason} · ` : ""}เหตุผล: {job.cancel?.reason ?? job.closedEarly ?? "-"}
      {job.cancel ? ` · โดย ${personOf(job.cancel.byId)?.name ?? "-"} ${job.cancel.at}` : ""}
    </Alert>
  );
  if (s === "waiting_origin_pickup")
    return <AddedNote>สถานะ &quot;{statusOf(s).name}&quot; มีใน API แต่ยังไม่พบว่าเกิดตอนไหนใน UAT — ต้นแบบยังไม่ทำ flow (รอถาม กฟภ.)</AddedNote>;
  return null;
}


/** แท็บ ประวัติการซ่อม (UAT: ค้นหา "อาการเสีย" · ตัวกรอง · รายงาน (n) · ตาราง checkbox) — งานที่ปิดแล้วของยานพาหนะคันเดียวกัน */
function RepairHistory({ job, jobs, onOpen }: { job: RepairJob; jobs: RepairJob[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const rows = jobs.filter((j) => j.plate === job.plate && j.id !== job.id && j.status === "job_closed" && (!q.trim() || j.symptoms.join(" ").includes(q.trim())));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput className="w-80" value={q} onChange={setQ} placeholder="อาการเสีย" aria-label="ค้นหาอาการเสีย" />
        <div className="flex items-center gap-3">
          <Button variant="secondary" iconLeft="filter_list">ตัวกรอง</Button>
          <Button variant="secondary" iconLeft="download" disabled={!sel.length}>รายงาน <span className="ml-1 rounded-full bg-gray-100 px-2 text-xs">{sel.length}</span></Button>
        </div>
      </div>
      <DataTable label="ประวัติการซ่อม">
        <thead>
          <tr>
            <Th><Checkbox label="เลือกทั้งหมด" checked={rows.length > 0 && sel.length === rows.length} onChange={(on) => setSel(on ? rows.map((r) => r.id) : [])} /></Th>
            <Th>หมายเลขเหตุการณ์</Th><Th>วันที่แจ้งซ่อม</Th><Th>วันที่ซ่อมเสร็จ</Th><Th>ผู้ซ่อม</Th><Th>ช่างซ่อม</Th><Th>ชั่วโมงการใช้งาน</Th><Th>เลขไมล์</Th><Th>อาการเสีย</Th><Th><span className="sr-only">ดู</span></Th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><Td colSpan={10} className="py-8 text-center text-gray-600">ยังไม่มีประวัติการซ่อมของยานพาหนะคันนี้</Td></tr>
          ) : rows.map((r) => (
            <tr key={r.id}>
              <Td><Checkbox label={`เลือก ${r.no}`} checked={sel.includes(r.id)} onChange={(on) => setSel(on ? [...sel, r.id] : sel.filter((x) => x !== r.id))} /></Td>
              <Td className="font-semibold">{r.no}</Td>
              <Td>{r.createdAt}</Td>
              <Td>{r.updatedAt}</Td>
              <Td className="max-w-32 truncate">{r.method === "med" ? "กบค." : "ศูนย์บริการ/อู่ภายนอก"}</Td>
              <Td>{personOf(r.appt?.mechanicId)?.name ?? "-"}</Td>
              <Td>{r.hours ? `${r.hours.toLocaleString("en-US")} ชม.` : "-"}</Td>
              <Td>{r.mileage ? `${r.mileage.toLocaleString("en-US")} กม.` : "-"}</Td>
              <Td className="max-w-40 truncate">{r.symptoms.join(", ")}</Td>
              <Td><Button variant="tertiary" iconOnly="quick_reference_all" aria-label={`ดู ${r.no}`} onClick={() => onOpen(r.id)} /></Td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}

/** แท็บ ประวัติการดำเนินการ (UAT: วันที่ / เวลา · ผู้ดำเนินการ · ตำแหน่ง / สังกัด · รายละเอียด · หมายเหตุ) */
function ActionLog({ job, onResend }: { job: RepairJob; onResend?: (noticeId: string) => void }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const rows = [...job.history].reverse();
  return (
    <div className="flex flex-col gap-4">
      <DataTable label="ประวัติการดำเนินการ">
        <thead>
          <tr><Th><span className="inline-flex items-center gap-1">วันที่ / เวลา <Icon name="arrow_downward" size={16} /></span></Th><Th>ผู้ดำเนินการ</Th><Th>ตำแหน่ง / สังกัด</Th><Th>รายละเอียด</Th><Th>หมายเหตุ</Th></tr>
        </thead>
        <tbody>
          {rows.slice((page - 1) * size, page * size).map((h, i) => {
            const p = personOf(h.byId);
            return (
              <tr key={i}>
                <Td className="font-semibold">{h.at}</Td>
                <Td><CellStack main={<span className="font-semibold">{p?.name ?? "-"}</span>} sub={p?.position} /></Td>
                <Td>{p?.unit ?? "-"}</Td>
                <Td>{h.detail || "-"}</Td>
                <Td className="text-gray-600">{h.note || "-"}</Td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <Pagination page={page} pageSize={size} total={rows.length} onPageChange={setPage} onPageSizeChange={(n) => { setSize(n); setPage(1); }} />
      <NoticeHistory notices={job.notices ?? []} onResend={onResend} />
    </div>
  );
}

/** RS-15 · EC-R32: ประวัติการแจ้งเตือน VMS ต่อใบ — ส่งไม่สำเร็จ/ไม่ทราบผลส่งซ้ำได้ (id เดิม ไม่ซ้ำ) · 4xx ไม่มีปุ่มส่งซ้ำ */
function NoticeHistory({ notices, onResend }: { notices: NonNullable<RepairJob["notices"]>; onResend?: (noticeId: string) => void }) {
  const rows = notices.filter((n) => n.delivery);
  if (!rows.length) return null;
  return (
    <section className="flex flex-col gap-3" aria-label="ประวัติการแจ้งเตือน">
      <h3 className="flex items-center gap-2 text-md font-semibold text-black">ประวัติการแจ้งเตือน <AddedTag /></h3>
      <ul className="flex flex-col gap-2">
        {rows.map((n) => {
          const to = ROLES.find((r) => r.value === n.to)?.label ?? n.to;
          const bad = n.delivery === "failed" || n.delivery === "unknown";
          return (
            <li key={n.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3 text-sm">
              <span className="flex min-w-0 flex-col"><span className="text-gray-900">{n.text}</span><span className={bad ? "text-error-700" : "text-gray-600"}>{n.at} · {deliveryText(to, n.delivery!, n.error)}</span></span>
              {canResendNotice(n.delivery, n.error) && onResend && <Button variant="secondary" size="sm" iconLeft="refresh" onClick={() => onResend(n.id)}>ส่งแจ้งเตือนอีกครั้ง</Button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

