"use client";
/** ต้นแบบ Overhaul — refinement sprint 09
 *  Scene A รายการแผน + ยานพาหนะที่ Overhaul · Scene B (S1) สร้างแผน · S2 แก้ไขแผน · S3 ลบแผน
 *  เส้นทาง (hash): #/ รายการ · #/empty ยังไม่มีแผน (A.4) · #/vehicles แท็บยานพาหนะ · #/new สร้างแผน · #/plan/<id> รายละเอียด · #/plan/<id>/edit แก้ไข ·
 *    #/vehicle/<ทะเบียน>/<info|repair|…> หน้ารายละเอียดยานพาหนะ (หน้าเดิมของระบบ)
 *  จำลอง B.5 บันทึกไม่สำเร็จ: ตั้งชื่อแผนให้มีคำว่า "error"
 *  ข้อมูล mock ใช้ snapshot เดียวใน localStorage เพื่อ sync ข้ามแท็บและรีเฟรช */
import { OverhaulDashboard } from "@overhaul/features/dashboard/Dashboard";
import { downloadPlanExcel } from "@overhaul/features/plan/PlanForm";
import { usePrototypeData } from "@overhaul/prototype/usePrototypeData";
import { MOCK_CASES_EVENT, MockTools } from "@overhaul/prototype/MockTools";
import { isMockPlanId, newMockCaseSet } from "@overhaul/mock/cases";
import { CasesPage } from "@overhaul/prototype/CasesPage";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { SelectField } from "@ui/SelectField";
import { Button } from "@ui/Button";
import { EmptyState } from "@ui/EmptyState";
import { AppShell } from "@ui/AppShell";
import { parseThaiDate } from "@ui/DateField";
import { ConfirmDialog } from "@ui/Modal";
import { Toast, type ToastTone } from "@ui/Toast";
import { NotificationBell, type NotificationItem } from "@ui/NotificationPanel";
import { warrantyEnd } from "@overhaul/features/job/close";
import { warrantyAlert } from "@overhaul/features/job/warranty-alert.mjs";
import { PlanDetail, type PlanViewer } from "@overhaul/features/plan/PlanDetail";
import { PlanForm } from "@overhaul/features/plan/PlanForm";
import { blockHashLeave } from "@overhaul/features/shared/leaveGuard";
import { PlanList } from "@overhaul/features/plan/PlanList";
import { OverhaulHome } from "@overhaul/features/OverhaulHome";
import { VehicleList } from "@overhaul/features/vehicle/VehicleList";
import { VehicleDetailPage, type RepairRecord, type VehicleTab } from "@overhaul/features/vehicle/VehicleDetailPage";
import type { Plan, PlanDraft } from "@overhaul/features/plan/types";
import { missingPrice } from "@overhaul/features/vehicle/types";
import { seedFleet } from "@overhaul/mock/fleet";
import { seedPlans } from "@overhaul/mock/plans";
import { seedGarages } from "@overhaul/mock/garages";
import { seedStaff } from "@overhaul/mock/staff";
import { PrototypeStockProvider, REQ_APPROVERS } from "@overhaul/prototype/PrototypeStock";
import { ReservePages, type ReserveRoute } from "@overhaul/prototype/ReservePages";
import type { InstalledMachine } from "@overhaul/features/vehicle/InstalledMachines";
import { JobPage } from "@overhaul/features/job/JobPage";
import { IntakeApproval } from "@overhaul/features/job/IntakeApproval";
import { rejectIntake, signIntake } from "@overhaul/features/job/intake";
import type { PendingClose } from "@overhaul/features/po/types";
import { AgencyList, AgencyReply, awaitingReply, type AgencyAnswer, type AgencyItem } from "@overhaul/features/job/AgencyPages";
import { ApprovalList, ApprovalReview, awaitingApproval, type ApprovalDecision } from "@overhaul/features/job/ApprovalPages";
import { Tabs } from "@ui/Tabs";
import { RepairApprovalTable, RepairReplyTable, RepairSignTable, approvalItems, replyItems, signItems } from "@repair/features/RepairInbox";
import { loadRepairJobs, repairHref } from "@repair/mock/store";
import { approversOf } from "@overhaul/features/job/StepSendApproval";
import { nowStamp } from "@overhaul/features/shared/time";
import { N, T, jobKey, ohName, type ToastMsg } from "@overhaul/features/shared/messages";
import { seedPOs } from "@overhaul/mock/pos";
import { DASH_PLANS } from "@overhaul/mock/dashboard";
import { POForm, type POSaveResult } from "@overhaul/features/po/POForm";
import { PODetail } from "@overhaul/features/po/PODetail";
import type { MachineWorkEntry, PODraft, PurchaseOrder, Requisition, VehicleJob } from "@overhaul/features/po/types";
import { seedVehicles } from "@overhaul/mock/vehicles";
import { mainNav } from "@/lib/nav";
import { protoKey } from "@/lib/protoNs";
import { GarageList } from "@overhaul/features/garage/GarageList";
import { GarageForm } from "@overhaul/features/garage/GarageForm";
import { ChecklistSettings } from "@overhaul/features/job/ChecklistSettings";
import { deleteIntakeTemplate, saveIntakeTemplate, useIntakeTemplates } from "@overhaul/prototype/intakeTemplates";
import { GarageDetail } from "@overhaul/features/garage/GarageDetail";
import { formatAddress, nextGarageCode, type GarageDraft } from "@overhaul/features/garage/types";
import type { Garage } from "@overhaul/features/po/types";

type Route =
  | { view: "list"; empty?: boolean }
  | { view: "vehicles" }
  | { view: "dashboard"; tab: "plans" | "vehicles" }
  | { view: "new" }
  | { view: "detail"; id: string }
  | { view: "edit"; id: string }
  /** CR [Overhaul] หน้าแผนดูอย่างเดียว (ร่าง 16/12/2569): คนที่ไม่ใช่ กบค. · as = ผู้เปิดที่จำลอง (p:<รหัสพนักงาน> · region · dept · none) */
  | { view: "planView"; id: string; as?: string }
  | { view: "vehicle"; plate: string; tab: VehicleTab; from?: string }
  | { view: "poNew"; id: string }
  | { view: "po"; id: string; po: string }
  | { view: "poEdit"; id: string; po: string; from?: string }
  | { view: "job"; po: string; plate: string }
  | { view: "oldNotice"; po: string; plate: string; notice: "appointment1" | "appointment5" | "approval" }
  | { view: "pendingSign"; type?: "repair" }
  | { view: "approve"; po: string; plate: string; staff: string }
  | { view: "agency"; type?: "repair" }
  | { view: "cases" }
  | { view: "agencyJob"; po: string; plate: string }
  | { view: "approval"; type?: "repair" }
  | { view: "approvalJob"; po: string; plate: string }
  | { view: "garages" }
  | { view: "checklist" }
  | { view: "garageNew" }
  | { view: "garage"; id: string }
  | { view: "garageEdit"; id: string }
  | ReserveRoute;

function parse(hash: string): Route {
  const h = hash.replace(/^#/, "");
  if (h === "/empty") return { view: "list", empty: true };
  if (h === "/dashboard" || h === "/dashboard/vehicles") return { view: "dashboard", tab: h.endsWith("/vehicles") ? "vehicles" : "plans" };
  if (h === "/vehicles") return { view: "vehicles" };
  if (h === "/new") return { view: "new" };
  // from = หน้าที่มา (plan:<id> · vehicles · new) ใช้ทำ breadcrumb ย้อนกลับ (T2)
  const vm = h.match(/^\/vehicle\/([^/]+)\/(info|trips|fuel|maintenance|repair)(?:\?from=(.+))?$/);
  if (vm) return { view: "vehicle", plate: decodeURIComponent(vm[1]), tab: vm[2] as VehicleTab, from: vm[3] ? decodeURIComponent(vm[3]) : undefined };
  // S4–S6 Purchase Order · งานรายคัน
  const pn = h.match(/^\/plan\/([^/]+)\/po\/new$/);
  if (pn) return { view: "poNew", id: decodeURIComponent(pn[1]) };
  const pe = h.match(/^\/plan\/([^/]+)\/po\/([^/?]+)\/edit(?:\?from=(\w+))?$/);
  if (pe) return { view: "poEdit", id: decodeURIComponent(pe[1]), po: decodeURIComponent(pe[2]), from: pe[3] };
  const pd = h.match(/^\/plan\/([^/]+)\/po\/([^/]+)$/);
  if (pd) return { view: "po", id: decodeURIComponent(pd[1]), po: decodeURIComponent(pd[2]) };
  /* 23 พ.ย. 2569 เมนูรวม Overhaul + งานซ่อม แบ่งแท็บตามประเภท (?type=repair) */
  if (h === "/agency" || h === "/agency?type=overhaul") return { view: "agency" };
  if (h === "/agency?type=repair") return { view: "agency", type: "repair" };
  if (h === "/approval" || h === "/approval?type=overhaul") return { view: "approval" };
  if (h === "/approval?type=repair") return { view: "approval", type: "repair" };
  const apj = h.match(/^\/approval\/job\/([^/]+)\/([^/]+)$/);
  if (apj) return { view: "approvalJob", po: decodeURIComponent(apj[1]), plate: decodeURIComponent(apj[2]) };
  /* 19 พ.ย. 2569 เมนู อู่/ศูนย์บริการ */
  if (h === "/garages") return { view: "garages" };
  /* 21 ธ.ค. 2569 (A6): ตั้งค่ารายการตรวจรับยานพาหนะ */
  if (h === "/checklist") return { view: "checklist" };
  if (h === "/garages/new") return { view: "garageNew" };
  const gm = h.match(/^\/garage\/([^/]+)(\/edit)?$/);
  if (gm) return gm[2] ? { view: "garageEdit", id: decodeURIComponent(gm[1]) } : { view: "garage", id: decodeURIComponent(gm[1]) };
  /* 25 พ.ย. 2569 เมนู คลังสำรอง (CRUD แบบอู่ · ข้อมูลแบบ Smart Inventory) */
  if (h === "/reserve") return { view: "reserve" };
  const rv = h.match(/^\/reserve\/([^/]+)$/);
  if (rv) return { view: "reserveItem", id: decodeURIComponent(rv[1]) };
  if (h === "/cases" || h === "/overview") return { view: "cases" }; // Overview (เดิม สารบัญเคส · เครื่องมือต้นแบบ 17 พ.ย. 2569)
  const ag = h.match(/^\/agency\/job\/([^/]+)\/([^/]+)$/);
  if (ag) return { view: "agencyJob", po: decodeURIComponent(ag[1]), plate: decodeURIComponent(ag[2]) };
  const sm = h.match(/^\/summary\/([^/]+)\/([^/]+)$/);
  if (sm) return { view: "job", po: decodeURIComponent(sm[1]), plate: decodeURIComponent(sm[2]) }; // เจ้าของงาน 16 พ.ย. 2569: ไม่มีหน้าสรุปรายคัน — ลิงก์เก่าไปหน้างานรายคัน
  const oldNotice = h.match(/^\/old-notice\/(appointment1|appointment5|approval)\/([^/]+)\/([^/]+)$/);
  if (oldNotice) return { view: "oldNotice", notice: oldNotice[1] as "appointment1" | "appointment5" | "approval", po: decodeURIComponent(oldNotice[2]), plate: decodeURIComponent(oldNotice[3]) };
  if (h === "/pending-sign" || h === "/pending-sign?type=overhaul") return { view: "pendingSign" };
  if (h === "/pending-sign?type=repair") return { view: "pendingSign", type: "repair" };
  const ap = h.match(/^\/approve\/([^/]+)\/([^/]+)\/([^/]+)$/);
  if (ap) return { view: "approve", po: decodeURIComponent(ap[1]), plate: decodeURIComponent(ap[2]), staff: decodeURIComponent(ap[3]) };
  const pv = h.match(/^\/plan\/([^/]+)\/view(?:\?as=(.+))?$/);
  if (pv) return { view: "planView", id: decodeURIComponent(pv[1]), as: pv[2] ? decodeURIComponent(pv[2]) : undefined };
  const jb = h.match(/^\/job\/([^/]+)\/(.+)$/);
  if (jb) return { view: "job", po: decodeURIComponent(jb[1]), plate: decodeURIComponent(jb[2]) };
  const m = h.match(/^\/plan\/([^/]+)(\/edit)?$/);
  if (!m) return { view: "list" };
  return m[2] ? { view: "edit", id: decodeURIComponent(m[1]) } : { view: "detail", id: decodeURIComponent(m[1]) };
}
function href(r: Route): string {
  switch (r.view) {
    case "list": return "/";
    case "dashboard": return r.tab === "vehicles" ? "/dashboard/vehicles" : "/dashboard";
    case "vehicles": return "/vehicles";
    case "new": return "/new";
    case "vehicle": return `/vehicle/${encodeURIComponent(r.plate)}/${r.tab}${r.from ? `?from=${encodeURIComponent(r.from)}` : ""}`;
    case "detail": return `/plan/${r.id}`;
    case "edit": return `/plan/${r.id}/edit`;
    case "planView": return `/plan/${r.id}/view${r.as ? `?as=${encodeURIComponent(r.as)}` : ""}`;
    case "poNew": return `/plan/${r.id}/po/new`;
    case "po": return `/plan/${r.id}/po/${r.po}`;
    case "poEdit": return `/plan/${r.id}/po/${r.po}/edit${r.from ? `?from=${r.from}` : ""}`;
    case "job": return `/job/${r.po}/${encodeURIComponent(r.plate)}`;
    case "oldNotice": return `/old-notice/${r.notice}/${encodeURIComponent(r.po)}/${encodeURIComponent(r.plate)}`;
    case "pendingSign": return r.type ? `/pending-sign?type=${r.type}` : "/pending-sign";
    case "approve": return `/approve/${r.po}/${encodeURIComponent(r.plate)}/${r.staff}`;
    case "agency": return r.type ? `/agency?type=${r.type}` : "/agency";
    case "approval": return r.type ? `/approval?type=${r.type}` : "/approval";
    case "approvalJob": return `/approval/job/${r.po}/${encodeURIComponent(r.plate)}`;
    case "cases": return "/cases";
    case "garages": return "/garages";
    case "checklist": return "/checklist";
    case "garageNew": return "/garages/new";
    case "garage": return `/garage/${encodeURIComponent(r.id)}`;
    case "garageEdit": return `/garage/${encodeURIComponent(r.id)}/edit`;
    case "reserve": return "/reserve";
    case "reserveItem": return `/reserve/${encodeURIComponent(r.id)}`;
    case "agencyJob": return `/agency/job/${r.po}/${encodeURIComponent(r.plate)}`;
  }
}

/** ประวัติซ่อมจำลอง (รูปแบบตามภาพหน้าเดิม: RAM000168 · 29/07/2569 20:00 · TOYOTA · รถเสีย · BRD000083 · อยู่ระหว่างซ่อม) */
const repairsOf = (plate: string): RepairRecord[] => {
  const n = [...plate].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
  return Array.from({ length: n + 1 }, (_, i) => ({ no: `RAM${String(168 - i * 7).padStart(6, "0")}`, appointment: `${String(29 - i * 6).padStart(2, "0")}/07/2569 ${i ? "09:00" : "20:00"}`, doneAt: i ? `${String(30 - i * 6).padStart(2, "0")}/07/2569 16:30` : null, center: i % 2 ? "ศูนย์ซ่อม กฟภ." : "TOYOTA", kind: i % 2 ? "บำรุงรักษาตามระยะ" : "รถเสีย", ref: `BRD${String(83 - i).padStart(6, "0")}`, status: i ? "เสร็จสิ้น" : "อยู่ระหว่างซ่อม" }));
};

/** ข้อมูลจำลองศูนย์ต้นทุน (จอ B.3.3) */
const OWN_COST_CENTER = "Z903021100  ผจค.กพค.-บริหาร";
const COST_CENTERS = ["Z903021100  ผจค.กพค.-บริหาร", "Z903022100  ผจค.กพค.-ปฏิบัติการ", "Z903031100  ผบร.กบค.-บริหาร"];
const today = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear() + 543}`;
};
/** EC-05 เลขแผนออกที่ server — ต้นแบบรันต่อจากเลขสูงสุดของปีงบ (OR + เขต Z + ปี 2 หลัก + ลำดับ 5 หลัก) */
const nextId = (plans: Plan[], fy: number) => {
  const prefix = `ORZ${String(fy).slice(-2)}`;
  const max = Math.max(0, ...plans.filter((p) => p.id.startsWith(prefix)).map((p) => Number(p.id.slice(prefix.length))));
  return `${prefix}${String(max + 1).padStart(5, "0")}`;
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const GARAGE_KEY = protoKey("vms-plus:overhaul-garages:v1"); // preview repair-v2 ใช้ master อู่ชุดเดียวกับหน้างานซ่อม (namespace เดียวกัน)

export default function OverhaulPrototype() {
  const [seed] = useState(() => seedPOs(seedPlans(), seedVehicles()));
  const { plans, pos, jobs, loaded, setPlans, setPos, setJobs, addMockSet, clearMock } = usePrototypeData(seed);
  /* 19 พ.ย. 2569 เจ้าของงาน: ชุดเคสทดสอบสร้างเพิ่มใน localStorage เครื่องนี้ · กดอะไรในชุดนั้นไม่ขึ้น Supabase */
  const plansRef = useRef(plans);
  plansRef.current = plans;
  const addMockCases = useCallback(() => {
    const set = newMockCaseSet(seed, plansRef.current);
    if (set) addMockSet(set);
  }, [seed, addMockSet]);
  useEffect(() => {
    window.addEventListener(MOCK_CASES_EVENT, addMockCases);
    return () => window.removeEventListener(MOCK_CASES_EVENT, addMockCases);
  }, [addMockCases]);
  /* ข้อมูลที่บันทึกไว้ก่อน 17 พ.ย. 2569 ยังไม่มีชุด Dashboard → เติมครั้งเดียว (ไม่แตะข้อมูลอื่นที่กดเล่นไว้) */
  useEffect(() => {
    const dsPos = seed.pos.filter((x) => DASH_PLANS.some((p) => p.planNo === x.planId));
    if (!dsPos.length || pos.some((x) => x.id === dsPos[0].id)) return;
    const ids = new Set(dsPos.map((x) => x.id));
    setPlans((ps) => [...ps, ...seed.plans.filter((x) => DASH_PLANS.some((p) => p.planNo === x.id) && !ps.some((y) => y.id === x.id))]);
    setPos((ps) => [...ps, ...dsPos]);
    setJobs((js) => [...js, ...seed.jobs.filter((j) => ids.has(j.poId))]);
  }, [pos, seed, setPlans, setPos, setJobs]);
  /* 19 พ.ย. 2569 เมนู อู่/ศูนย์บริการ: แก้ได้ · เก็บในเบราว์เซอร์นี้ (localStorage) ยังไม่ขึ้นฐานข้อมูลกลาง */
  const [garages, setGaragesState] = useState<Garage[]>(seedGarages);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(GARAGE_KEY);
      const v = raw ? JSON.parse(raw) : null;
      if (v?.version === 1 && Array.isArray(v.data)) setGaragesState(v.data);
    } catch { /* storage unavailable */ }
  }, []);
  const setGarages = useCallback((fn: (gs: Garage[]) => Garage[]) => setGaragesState((gs) => {
    const next = fn(gs);
    try { localStorage.setItem(GARAGE_KEY, JSON.stringify({ version: 1, data: next })); } catch { /* storage unavailable */ }
    return next;
  }), []);
  const [askDeleteGarage, setAskDeleteGarage] = useState<string | null>(null);
  const liveGarages = (keep?: string) => garages.filter((g) => !g.deleted || g.id === keep);
  const [staff] = useState(seedStaff);
  const [fleet] = useState(seedFleet);
  const intakeTemplates = useIntakeTemplates();
  const [machines, setMachines] = useState<InstalledMachine[]>([]);
  const saveMachine = (row: InstalledMachine) => setMachines((previous) =>
    previous.some((x) => x.id === row.id) ? previous.map((x) => x.id === row.id ? row : x) : [...previous, row]
  );
  const [machineWork, setMachineWork] = useState<Record<string, MachineWorkEntry[]>>({});
  const [route, setRoute] = useState<Route>({ view: "list" });
  /* เจ้าของงาน 27 พ.ย. 2569 "ทำ 2 option มาให้เลือก": A = เบิกอะไหล่ที่หน้าแผน (เลือกยานพาหนะในแผน) + ขั้น 3 · B = ขั้น 3 อย่างเดียว · จำในเครื่อง */
  const [toast, setToast] = useState<{ msg: string; tone: ToastTone; description?: string } | null>(null);
  const confirmEdit = useRef<((ok: boolean) => void) | null>(null);
  const [askEdit, setAskEdit] = useState(false);
  const [agencyUnit, setAgencyUnit] = useState("");
  /** MTD-863 AC-11 (เจ้าของงาน 08/12/2569): ต้นแบบจำลองคนหน่วยงานอื่นเปิดลิงก์หน้างานรายคันมุมหน่วยงาน · "" = หน่วยงานเจ้าของยานพาหนะ */
  const [agencyJobViewer, setAgencyJobViewer] = useState("");
  const [approverMe, setApproverMe] = useState("");
  /** CR หน้าแผนดูอย่างเดียว: ผู้เปิดที่จำลองจากแถบต้นแบบ ("" = ตาม ?as= หรือคนแรกที่ถูกเลือก) */
  const [planViewer, setPlanViewer] = useState("");
  const [signerMe, setSignerMe] = useState("");
  /** Q แจ้งเตือน (กระดิ่ง): อ่านแล้ว / ลบทั้งหมด — เก็บในหน่วยความจำ */
  const [readIds, setReadIds] = useState<string[]>([]);
  const [clearedIds, setClearedIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      if (blockHashLeave(window.location.hash)) return; // EC-27 ฟอร์มค้างแก้ไข → modal ออกจากหน้า
      setRoute(parse(window.location.hash));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    setPlanViewer("");
    setAgencyJobViewer(""); // เปลี่ยนหน้า → กลับเป็นหน่วยงานเจ้าของยานพาหนะ (MTD-863 AC-11)
  }, [route]);

  const go = (r: Route) => {
    window.location.hash = href(r);
  };
  const notify = useCallback((msg: string, tone: ToastTone = "success", description?: string) => setToast({ msg, tone, description }), []);
  /** v2 EC-56: ใบเบิกอะไหล่เก็บที่ยานพาหนะในแผน (เบิกได้ก่อนมี Purchase Order) — ใช้ทั้งหน้ารายละเอียดแผนและหน้างานรายคันขั้น 3 */
  const saveRequisitions = (planId: string) => (plate: string, reqs: Requisition[] | ((latest: Requisition[]) => Requisition[]), t?: ToastMsg) => {
    setPlans((ps) => ps.map((x) => (x.id === planId ? { ...x, vehicles: x.vehicles.map((v) => (v.plate === plate ? { ...v, requisitions: typeof reqs === "function" ? reqs(v.requisitions ?? []) : reqs } : v)) } : x)));
    if (t) notify(t.msg, t.tone ?? "success", t.description);
  };
  /** ชีต OH-Toast (17 พ.ย. 2569): ข้อความทั้งหมดอยู่ที่ features/shared/messages.ts */
  const say = (t: ToastMsg) => notify(t.msg, t.tone ?? "success", t.description);
  const notInScope = (what: string) => notify(`"${what}" ยังไม่อยู่ในต้นแบบรอบนี้`, "info");
  const closeToast = useCallback(() => setToast(null), []);
  const plan = route.view === "detail" || route.view === "planView" || route.view === "edit" || route.view === "poNew" || route.view === "po" || route.view === "poEdit" ? plans.find((p) => p.id === route.id) : undefined;
  /* ชีต OH-Toast แถว 6 · 12: เปิดฟอร์มแก้ไขแผน / ฟอร์ม PO ของแผนที่ถูกลบไปแล้ว → toast ไม่พบแผน แล้วกลับหน้ารายการ */
  const missingPlanId = (route.view === "edit" || route.view === "poNew" || route.view === "poEdit") && !plan ? route.id : null;
  useEffect(() => {
    if (!loaded || !missingPlanId || !plans.length) return;
    const t = route.view === "edit" ? T.planNotFound(missingPlanId) : T.poPlanNotFound();
    notify(t.msg, "error");
    go({ view: "list" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- แจ้งครั้งเดียวต่อการเปิดเส้นทางที่ไม่พบแผน
  }, [missingPlanId, loaded]);
  const report = () => downloadPlanExcel(plans.flatMap((p) => p.vehicles));
  const home = (tab: "plans" | "vehicles", body: React.ReactNode) => (
    <OverhaulHome tab={tab} onTab={(t) => go(t === "plans" ? { view: "list" } : { view: "vehicles" })}>
      {body}
    </OverhaulHome>
  );

  /** อู่/ศูนย์บริการ: บันทึก (จำลองเครือข่าย 600 ms · ชื่อมี "error" = บันทึกไม่สำเร็จ) */
  async function persistGarage(d: GarageDraft, id?: string): Promise<true | string> {
    await wait(600);
    if (/error/i.test(d.name)) return "500 Internal Server Error";
    const fields = { name: d.name, phone: d.phone, email: d.email, vendorId: d.vendorId.trim(), vehicleTypes: d.vehicleTypes, brands: d.brands, addr: d.addr, address: formatAddress(d.addr), lat: d.lat.trim(), lng: d.lng.trim(), docs: d.docs };
    if (id) {
      setGarages((gs) => gs.map((g) => (g.id === id ? { ...g, ...fields } : g)));
      go({ view: "garage", id });
    } else {
      const code = nextGarageCode(garages);
      const newId = `G-${code}`;
      setGarages((gs) => [...gs, { id: newId, code, ...fields }]);
      go({ view: "garages" });
    }
    notify("บันทึกข้อมูลสำเร็จ");
    return true;
  }

  /** บันทึกจริง (จำลองเครือข่าย 600 ms) — ชื่อมี "error" = B.5 */
  async function persist(draft: PlanDraft, id?: string): Promise<true | string> {
    await wait(600);
    if (/error/i.test(draft.name)) return "500 Internal Server Error";
    if (id) {
      setPlans((ps) => ps.map((p) => (p.id === id ? { ...p, ...draft } : p)));
      go({ view: "detail", id });
      say(T.planEdited()); // ชีต OH-Toast แถว 3
    } else {
      const newId = nextId(plans, draft.fiscalYear);
      const created: Plan = { ...draft, id: newId, progress: null, status: "รอเลข Purchase Order", createdAt: today(), poCount: 0 };
      setPlans((ps) => [created, ...ps]);
      go({ view: "list" });
      say(T.planCreated(newId)); // ชีต OH-Toast แถว 1
    }
    return true;
  }

  /** S4/S5 บันทึก Purchase Order (จำลองเครือข่าย 600 ms) — ชื่อมี "error" = E.7 · ชื่อมี "นำออกจากแผน" = จำลองยานพาหนะถูกนำออกจากแผน (FigJam Section 10) */
  async function persistPO(planId: string, draft: PODraft, poId?: string, from?: string): Promise<POSaveResult> {
    await wait(600);
    if (/error/i.test(draft.name)) return "500 Internal Server Error";
    const p = plans.find((x) => x.id === planId);
    if (!p) return "ไม่พบแผน";
    const removed = draft.plates.filter((pl) => !p.vehicles.some((v) => v.plate === pl));
    if (/นำออกจากแผน/.test(draft.name) && draft.plates.length) removed.push(draft.plates[0]);
    if (removed.length) return { removed: [...new Set(removed)] };
    const newJobs = (id: string, plates: string[]): VehicleJob[] => plates.map((plate) => ({ poId: id, plate, code: "V1", progress: 0, detail: ["ยังไม่นัดหมาย"] }));
    if (poId) {
      const before = pos.find((x) => x.id === poId);
      const added = draft.plates.filter((pl) => !before?.plates.includes(pl));
      setPos((ps) => ps.map((x) => (x.id === poId ? { ...x, ...draft } : x)));
      setJobs((js) => [...js.filter((j) => j.poId !== poId || draft.plates.includes(j.plate)), ...newJobs(poId, added)]); // AC-S5 คันที่เพิ่มทีหลังเริ่มขั้น 1
      go(from === "po" ? { view: "po", id: planId, po: poId } : { view: "detail", id: planId });
      say(T.poEdited()); // ชีต OH-Toast แถว 8
    } else {
      const prefix = `PO-${String(p.fiscalYear).slice(-2)}`;
      const max = Math.max(0, ...pos.filter((x) => x.id.startsWith(prefix)).map((x) => Number(x.id.slice(prefix.length))));
      const id = `${prefix}${String(max + 1).padStart(4, "0")}`;
      setPos((ps) => [...ps, { ...draft, id, planId, createdAt: today() }]);
      setJobs((js) => [...js, ...newJobs(id, draft.plates)]);
      setPlans((ps) => ps.map((x) => (x.id === planId ? { ...x, status: x.status === "รอเลข Purchase Order" ? "รอดำเนินการ" : x.status, poCount: x.poCount + 1 } : x))); // AC-S4 ใบแรก → รอดำเนินการ
      go({ view: "detail", id: planId });
      say(T.poCreated()); // ชีต OH-Toast แถว 7
    }
    return true;
  }
  const planPOs = (planId: string) => pos.filter((x) => x.planId === planId);
  const takenBy = (planId: string, except?: string) => Object.fromEntries(planPOs(planId).filter((x) => x.id !== except).flatMap((x) => x.plates.map((pl) => [pl, x.id])));
  const confirmThen = async (save: () => Promise<POSaveResult>): Promise<POSaveResult> => {
    setAskEdit(true);
    const ok = await new Promise<boolean>((res) => (confirmEdit.current = res));
    setAskEdit(false);
    return ok ? save() : true;
  };

  // Submit actions run directly; only edits and unsaved navigation ask for confirmation.
  function deletePlan(id: string) {
    const gone = pos.filter((p) => p.planId === id).map((p) => p.id);
    setPlans((ps) => ps.filter((p) => p.id !== id));
    setPos((ps) => ps.filter((p) => p.planId !== id));
    setJobs((js) => js.filter((j) => !gone.includes(j.poId)));
    go({ view: "list" });
    say(T.planDeleted(id)); // ชีต OH-Toast แถว 4
  }
  function deletePO(id: string) {
    const po = pos.find((p) => p.id === id);
    if (!po) return;
    const left = pos.filter((p) => p.planId === po.planId && p.id !== id).length;
    setPos((ps) => ps.filter((p) => p.id !== id));
    setJobs((js) => js.filter((j) => j.poId !== id));
    setPlans((ps) => ps.map((p) => p.id === po.planId ? { ...p, poCount: left, status: left === 0 ? "รอเลข Purchase Order" : p.status } : p));
    go({ view: "detail", id: po.planId });
    say(T.poDeleted()); // ชีต OH-Toast แถว 9
  }

  /** งานรายคัน + PO + อู่ + ยานพาหนะ (ใช้ในหน้าผู้บังคับบัญชาและหน้าสรุปรายคัน) */
  const closeItem = (poId: string, plate: string): PendingClose | undefined => {
    const job = jobs.find((j) => j.poId === poId && j.plate === plate);
    const po = pos.find((x) => x.id === poId);
    if (!job || !po) return undefined;
    const jp = plans.find((x) => x.id === po.planId);
    return { job, po, garage: garages.find((g) => g.id === po.garageId), vehicle: jp?.vehicles.find((v) => v.plate === plate) };
  };
  const agencyItems = (): AgencyItem[] =>
    jobs.flatMap((job) => {
      const c = closeItem(job.poId, job.plate);
      const plan = c && plans.find((x) => x.id === c.po.planId);
      return c && plan ? [{ ...c, plan }] : [];
    });
  /** S16 หน่วยงานตอบกลับนัด — ต้นแบบ: ตอบรับแล้วถือว่าถึงวันนัด (D-H5) */
  async function agencyAnswer(item: AgencyItem, a: AgencyAnswer): Promise<boolean> {
    await wait(600);
    if (!a.accepted && /error/i.test(a.reason)) {
      notify("500 Internal Server Error", "error");
      return false;
    }
    const j = item.job;
    const kind = j.code === "V8" ? 5 : 1;
    const appt = kind === 1 ? j.appt1 : j.appt5;
    if (!appt) return false;
    const reply = a.accepted
      ? { accepted: true, date: a.date, deliverer: staff.find((s) => s.id === a.personId)?.name, at: today() }
      : { accepted: false, reason: a.convenient ? `${a.reason} (สะดวกช่วง ${a.convenient})` : a.reason, at: today() };
    const next: VehicleJob =
      kind === 1
        ? { ...j, code: a.accepted ? "V4.1" : "V3", appt1: { ...appt, reply }, detail: a.accepted ? [`นัดเข้าอู่ ${a.date}`, "รอตรวจรับยานพาหนะ"] : ["หน่วยงานปฏิเสธนัด", "รอแก้นัดหมาย"] }
        : { ...j, code: a.accepted ? "V10" : "V9", appt5: { ...appt, reply }, detail: a.accepted ? [`นัดรับยานพาหนะ ${a.date}`, "รอปิดงาน"] : ["หน่วยงานปฏิเสธนัด", "รอแก้นัดหมาย"] };
    setJobs((js) => js.map((x) => (x.poId === j.poId && x.plate === j.plate ? { ...x, code: next.code, appt1: next.appt1, appt5: next.appt5, detail: next.detail } : x)));
    go({ view: "agency" });
    const unit = item.vehicle?.affiliation ?? "";
    say(a.accepted ? T.apptAccepted() : T.apptRejected(unit, jobKey(j.poId, j.plate))); // ชีต OH-Toast แถว 15 / 16
    return true;
  }

  /** อนุมัติปิดงาน (เจ้าของงาน 17 พ.ย. 2569) — อนุมัติ = V11 (+ แผนเสร็จสิ้นเมื่อทุกคันปิด AC-S14) · ส่งกลับแก้ไข = V10.2 + close.returned */
  async function approvalDecide(item: AgencyItem, me: string, d: ApprovalDecision): Promise<boolean> {
    await wait(600);
    if (!d.approved && /error/i.test(d.reason)) {
      notify("500 Internal Server Error", "error");
      return false;
    }
    const j = item.job;
    if (!j.close?.approval) return false;
    const who = staff.find((s) => s.id === me)?.name ?? "ผู้อนุมัติ";
    const at = nowStamp();
    const w = j.close.warranty;
    const next: VehicleJob = d.approved
      ? { ...j, code: "V11", progress: 100, close: { ...j.close, approval: { ...j.close.approval, result: "approved", at } }, detail: [`ปิดงาน ${today()}`, w.on ? `ประกันถึง ${warrantyEnd(w.start, w.days)}` : "ไม่มีการรับประกัน"] }
      : { ...j, code: "V10.2", close: { ...j.close, previousApprovals: undefined, approval: { ...j.close.approval, result: "returned", reason: d.reason, at }, returned: { reason: d.reason, at, by: who } }, detail: ["ผู้อนุมัติส่งกลับแก้ไข", "รอปิดงาน"] };
    const nextJobs = jobs.map((x) => (x.poId === j.poId && x.plate === j.plate ? next : x));
    setJobs(nextJobs);
    const planPOIds = pos.filter((x) => x.planId === item.plan.id).map((x) => x.id);
    if (d.approved && nextJobs.filter((x) => planPOIds.includes(x.poId)).every((x) => x.code === "V11")) setPlans((ps) => ps.map((x) => (x.id === item.plan.id ? { ...x, status: "เสร็จสิ้น", progress: 100 } : x)));
    go({ view: "approval" });
    say(d.approved ? T.approved(jobKey(j.poId, j.plate)) : T.notApproved(jobKey(j.poId, j.plate))); // ชีต OH-Toast แถว 27 / 29
    return true;
  }

  /** ข้อมูลยานพาหนะ: หาในระบบ (fleet) ก่อน แล้วค่อยหาในแผน */
  const vehicleOf = (plate: string) => fleet.find((v) => v.plate === plate) ?? plans.flatMap((p) => p.vehicles).find((v) => v.plate === plate);
  /** T3 (เจ้าของงาน 14 พ.ย. 2569): ดูข้อมูลยานพาหนะ / ดูข้อมูลการซ่อม เปิดแท็บใหม่ทุกที่ · from = หน้าที่มาสำหรับ breadcrumb */
  const openVehicle = (from: string) => (plate: string, tab: "info" | "repair") => {
    window.open(window.location.pathname + `#${href({ view: "vehicle", plate, tab, from })}`, "_blank", "noopener");
  };
  const formProps = { fleet, ownCostCenter: OWN_COST_CENTER, costCenters: COST_CENTERS, onNotify: notify, onNotInScope: notInScope, onOpenVehicle: openVehicle(route.view === "edit" ? `plan:${route.id}` : "new") };
  /** CR หน้าแผนดูอย่างเดียว: คนที่ กบค. เลือกในแผนนี้ (ขั้น 1 ผู้ส่งมอบ · ขั้น 2 ผู้ส่งมอบที่ลงนาม · ขั้น 5 ผู้รับมอบ) = แหล่งเดียวกับ RelatedEmpIDs */
  function planParticipants(p: Plan) {
    const out = new Map<string, { name: string; vehicles: { plate: string; role: string }[] }>();
    const add = (id: string | undefined, plate: string, role: string) => {
      const person = id ? staff.find((m) => m.id === id) : undefined;
      if (!person) return;
      const row = out.get(person.id) ?? { name: person.name, vehicles: [] };
      if (!row.vehicles.some((x) => x.plate === plate && x.role === role)) row.vehicles.push({ plate, role });
      out.set(person.id, row);
    };
    for (const j of jobs) {
      if (pos.find((po) => po.id === j.poId)?.planId !== p.id) continue;
      add(j.appt1?.coordinatorId ?? j.direct1?.coordinatorId, j.plate, "ผู้ส่งมอบยานพาหนะ");
      add(j.intake?.delivererId, j.plate, "ผู้ส่งมอบยานพาหนะ");
      add(j.appt5?.coordinatorId ?? j.direct5?.coordinatorId, j.plate, "ผู้รับมอบยานพาหนะ");
    }
    return out;
  }
  function planViewerOf(p: Plan, as?: string): { as: string; viewer?: PlanViewer } {
    const people = planParticipants(p);
    const key = planViewer || as || ""; // แถบต้นแบบชนะ ?as= จากแจ้งเตือน
    const pick = key || (people.size ? `p:${[...people.keys()][0]}` : "dept");
    if (pick.startsWith("p:")) {
      const person = people.get(pick.slice(2));
      if (person) return { as: pick, viewer: { access: "participant", vehicles: person.vehicles } };
    }
    if (pick === "region" || pick === "dept") return { as: pick, viewer: { access: "scope" } };
    return { as: "none" };
  }
  let body;
  const vInfo = route.view === "vehicle" ? vehicleOf(route.plate) : undefined;
  if (route.view === "vehicle" && vInfo) {
    // T2 breadcrumb: จัดการงาน Overhaul > (แผน X | ยานพาหนะที่ Overhaul) > ทะเบียน — กดย้อนกลับได้ทุกชั้น
    const from = route.from ?? "";
    const crumbs = from === "dashboard" ? [{ label: "Dashboard Overhaul", onClick: () => go({ view: "dashboard", tab: "vehicles" }) }, { label: route.plate }] : [
      { label: "จัดการงาน Overhaul", onClick: () => go({ view: "list" }) },
      ...(from.startsWith("plan:") ? [{ label: `แผน ${from.slice(5)}`, onClick: () => go({ view: "detail", id: from.slice(5) }) }] : from === "vehicles" ? [{ label: "ยานพาหนะที่ Overhaul", onClick: () => go({ view: "vehicles" }) }] : []),
      { label: route.plate },
    ];
    body = <VehicleDetailPage vehicle={vInfo} machines={machines.filter((x) => x.vehicleKey === vInfo.plate)} onSaveMachine={saveMachine} machineWork={machineWork[vInfo.plate] ?? []} onMachineWork={(entries) => setMachineWork((m) => ({ ...m, [vInfo.plate]: entries }))} crumbs={crumbs} tab={route.tab} onTab={(t) => go({ view: "vehicle", plate: route.plate, tab: t, from: route.from })} repairs={repairsOf(route.plate)} onNotInScope={notInScope} />;
  } else if (route.view === "vehicles") {
    body = home("vehicles", <VehicleList plans={plans} pos={pos} jobs={jobs} onReport={report} onOpenVehicle={openVehicle("vehicles")} onManage={(poId, plate) => go({ view: "job", po: poId, plate })} />);
  } else if (route.view === "new") {
    body = <PlanForm key="new" {...formProps} onCancel={() => go({ view: "list" })} onSave={(d) => persist(d)} />;
  } else if (route.view === "edit" && plan) {
    body = (
      <PlanForm
        key={`edit-${plan.id}`}
        {...formProps}
        plan={plan}
        onCancel={() => window.history.back()}
        onSave={async (d) => {
          // C.4 ยืนยันการแก้ไขก่อนบันทึก
          setAskEdit(true);
          const ok = await new Promise<boolean>((res) => (confirmEdit.current = res));
          setAskEdit(false);
          return ok ? persist(d, plan.id) : true;
        }}
      />
    );
  } else if (route.view === "planView" && plan) {
    const v = planViewerOf(plan, route.as);
    body = v.as === "none" ? (
      /* คนนอกขอบเขตที่ไม่ได้ถูกเลือก — เหมือนระบบจริง (404) */
      <EmptyState kind="search-not-found" title="ไม่พบแผน" description="แผนนี้อาจถูกลบ หรือคุณไม่มีสิทธิ์ดูแผนนี้" />
    ) : (
      <PlanDetail
        plan={plan}
        viewer={v.viewer}
        onBack={() => undefined}
        onEdit={() => undefined}
        onDelete={() => undefined}
        onNotInScope={notInScope}
        onOpenVehicle={() => undefined}
        onSavePrice={() => undefined}
        pos={planPOs(plan.id)}
        jobs={jobs}
        garages={garages}
        onAddPO={() => undefined}
        onOpenPO={() => undefined}
        onEditPO={() => undefined}
        onDeletePO={() => undefined}
      />
    );
  } else if (route.view === "detail" && plan) {
    body = (
      <>
      <PlanDetail
        plan={plan}
        onBack={() => go({ view: "list" })}
        onEdit={() => go({ view: "edit", id: plan.id })}
        onDelete={() => deletePlan(plan.id)}
        onNotInScope={notInScope}
        onOpenVehicle={openVehicle(`plan:${plan.id}`)}
        onSavePrice={(plate, pr) => {
          const before = plan.vehicles.find((v) => v.plate === plate);
          setPlans((ps) => ps.map((x) => (x.id === plan.id ? { ...x, vehicles: x.vehicles.map((v) => (v.plate === plate ? { ...v, ...pr } : v)) } : x)));
          notify(before && !missingPrice(before) ? "แก้ไขราคารายคันสำเร็จ" : "ระบุราคาสำเร็จ"); // ข้อความเดียวกับฟอร์มแผน (B.12)
        }}
        pos={planPOs(plan.id)}
        jobs={jobs}
        garages={garages}
        onAddPO={() => go({ view: "poNew", id: plan.id })}
        onOpenPO={(po) => go({ view: "po", id: plan.id, po })}
        onEditPO={(po) => go({ view: "poEdit", id: plan.id, po, from: "plan" })}
        onDeletePO={(po) => deletePO(po)}
      />
      </>
    );
  } else if (route.view === "poNew" && plan) {
    body = (
      <POForm
        key={`po-new-${plan.id}`}
        plan={plan}
        garages={liveGarages()}
        takenBy={takenBy(plan.id)}
        onCancel={() => go({ view: "detail", id: plan.id })}
        onGoPlans={() => go({ view: "list" })}
        onGoPlan={() => go({ view: "detail", id: plan.id })}
        onSave={(d) => persistPO(plan.id, d)}
        onNotify={notify}
      />
    );
  } else if (route.view === "poEdit" && plan && pos.some((x) => x.id === route.po)) {
    const po = pos.find((x) => x.id === route.po)!;
    const back = () => go(route.from === "po" ? { view: "po", id: plan.id, po: po.id } : { view: "detail", id: plan.id });
    body = (
      <POForm
        key={`po-edit-${po.id}`}
        plan={plan}
        po={po}
        garages={liveGarages(pos.find((x) => x.id === route.po)?.garageId)}
        takenBy={takenBy(plan.id, po.id)}
        locked={jobs.filter((j) => j.poId === po.id && j.code !== "V1").map((j) => j.plate)}
        onCancel={back}
        onGoPlans={() => go({ view: "list" })}
        onGoPlan={() => go({ view: "detail", id: plan.id })}
        onSave={(d) => confirmThen(() => persistPO(plan.id, d, po.id, route.from))} /* F.3 ยืนยันการแก้ไข */
        onNotify={notify}
      />
    );
  } else if (route.view === "po" && plan && pos.some((x) => x.id === route.po)) {
    const po = pos.find((x) => x.id === route.po)!;
    body = (
      <PODetail
        plan={plan}
        po={po}
        garage={garages.find((g) => g.id === po.garageId)}
        jobs={jobs}
        onGoPlans={() => go({ view: "list" })}
        onGoPlan={() => go({ view: "detail", id: plan.id })}
        onEdit={() => go({ view: "poEdit", id: plan.id, po: po.id, from: "po" })}
        onDelete={() => deletePO(po.id)}
        onOpenJob={(plate) => go({ view: "job", po: po.id, plate })}
      />
    );
  } else if (route.view === "job" && jobs.some((j) => j.poId === route.po && j.plate === route.plate)) {
    const po = pos.find((x) => x.id === route.po)!;
    const jp = plans.find((x) => x.id === po.planId)!;
    const job = jobs.find((j) => j.poId === route.po && j.plate === route.plate)!;
    body = (
      <JobPage
        key={`${po.id}-${job.plate}`}
        plan={jp}
        po={po}
        job={job}
        vehicle={jp.vehicles.find((v) => v.plate === job.plate)}
        garage={garages.find((g) => g.id === po.garageId)}
        staff={staff}
        onGoPlans={() => go({ view: "list" })}
        onGoPlan={() => go({ view: "detail", id: jp.id })}
        onGoPO={() => go({ view: "po", id: jp.id, po: po.id })}
        onRequisitions={saveRequisitions(jp.id)}
        onUpdate={(next, t) => {
          const nextJobs = jobs.map((j) => (j.poId === next.poId && j.plate === next.plate ? next : j));
          setJobs((js) => js.map((j) => (j.poId === next.poId && j.plate === next.plate ? next : j)));
          // AC-S14: ยานพาหนะทุกคันในทุก PO ของแผนปิดงาน (V11) → แผนเสร็จสิ้น (เดิมทำตอน ผบช. อนุมัติ — ตัดผู้อนุมัติแล้วจึงทำตอนส่งขั้น 7)
          const planPOIds = pos.filter((x) => x.planId === jp.id).map((x) => x.id);
          if (next.code === "V11" && nextJobs.filter((x) => planPOIds.includes(x.poId)).every((x) => x.code === "V11")) setPlans((ps) => ps.map((x) => (x.id === jp.id ? { ...x, status: "เสร็จสิ้น", progress: 100 } : x)));
          if (t) say(t);
        }}
        onNotify={notify}
        onOpenApproval={(sid) => go({ view: "approve", po: po.id, plate: job.plate, staff: sid })}
      />
    );
  } else if (route.view === "oldNotice") {
    const item = closeItem(route.po, route.plate);
    const noAppointment = route.notice === "appointment1" ? item?.job.skipped1 : item?.job.skipped5;
    const message = route.notice === "approval" ? "คำขอนี้เปลี่ยนผู้อนุมัติแล้ว"
      : noAppointment ? "นัดนี้ถูกเปลี่ยนเป็นไม่มีการนัดหมายแล้ว" : "นัดนี้ถูกเปลี่ยนแล้ว";
    body = item ? <section className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">{jobKey(item.po.id, item.job.plate)}</h1>
      <p role="status">{message}</p>
      <p>สถานะปัจจุบัน: {item.job.detail.at(-1) ?? "—"}</p>
    </section> : <EmptyState kind="data-empty" title="ไม่พบหน้างานรายคัน" />;
  } else if (route.view === "pendingSign") {
    const requests = jobs.flatMap((job) => (job.intake?.approvals ?? [])
      .filter((a) => a.sentAt && !a.result)
      .map((a) => ({ job, approval: a })));
    const mine = requests.filter(({ approval }) => approval.staffId === signerMe);
    const repairJobs = loadRepairJobs();
    const tabs = <Tabs items={[{ id: "overhaul", label: "Overhaul", count: mine.length }, { id: "repair", label: "งานซ่อม", count: signItems(repairJobs).length }]} value={route.type ?? "overhaul"} onChange={(t) => go({ view: "pendingSign", type: t === "repair" ? "repair" : undefined })} />;
    body = <section className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">รอเซ็นลงนาม</h1>
      {tabs}
      {route.type === "repair" ? <RepairSignTable jobs={repairJobs} onOpen={(id, kind) => { location.href = repairHref(`#/reply/${id}/${kind}`); }} /> : <>
      {mine.length ? <ul className="flex flex-col gap-3">{mine.map(({ job, approval }) => (
        <li key={approval.requestId ?? `${job.poId}:${job.plate}:${approval.side}`}>
          <Button variant="secondary" onClick={() => go({ view: "approve", po: job.poId, plate: job.plate, staff: signerMe })}>
            {jobKey(job.poId, job.plate)} · {approval.side}
          </Button>
        </li>
      ))}</ul> : <EmptyState kind="data-empty" title={signerMe ? "ไม่มีคำขอที่รอเซ็นลงนาม" : "เลือกผู้ลงนามเพื่อดูคำขอ"} />}
      </>}
    </section>;
  } else if (route.view === "approve" && jobs.some((j) => j.poId === route.po && j.plate === route.plate)) {
    // เจ้าของงาน 17 พ.ย. 2569: ผู้ส่งมอบยานพาหนะ/ผู้รับมอบยานพาหนะ กดแจ้งเตือน → หน้าเซ็นลงนามการรับมอบยานพาหนะ (ปุ่มเดียว "เซ็นลงนาม")
    const po = pos.find((x) => x.id === route.po)!;
    const jp = plans.find((x) => x.id === po.planId)!;
    const job = jobs.find((j) => j.poId === route.po && j.plate === route.plate)!;
    const me = staff.find((s) => s.id === signerMe && s.id === route.staff);
    body = (
      <IntakeApproval
        key={`ap-${route.staff}`}
        plate={job.plate}
        poId={po.id}
        vehicle={jp.vehicles.find((v) => v.plate === job.plate)}
        garage={garages.find((g) => g.id === po.garageId)}
        intake={job.intake}
        me={me}
        staff={staff}
        onBackToJob={() => go({ view: "job", po: po.id, plate: job.plate })}
        onSign={async () => {
          await wait(600);
          if (!job.intake || !me) return false;
          setJobs((js) => js.map((j) => {
            if (j.poId !== job.poId || j.plate !== job.plate || !j.intake) return j;
            const at = nowStamp();
            const intake = signIntake(j.intake, me.id, at, me.name);
            if (intake === j.intake) return j;
            return { ...j, intake }; // เซ็นครบสองฝ่ายแล้วยังอยู่ขั้น 2 — กบค. กด "ถัดไป" เอง (เจ้าของงาน 2 ธ.ค. 2569 · ไม่ auto)
          }));
          say(T.intakeConfirmed()); // New toast "บันทึกข้อมูลสำเร็จ"
          return true;
        }}
        onReject={async (reason) => {
          await wait(600);
          if (!job.intake || !me) return false;
          setJobs((js) => js.map((j) => (j.poId !== job.poId || j.plate !== job.plate || !j.intake ? j : { ...j, intake: rejectIntake(j.intake, me.id, nowStamp(), me.name, reason) })));
          say(T.intakeConfirmed()); // New toast "บันทึกข้อมูลสำเร็จ" · แจ้งเตือน กบค. สร้างจาก approvals (N.signRejected)
          return true;
        }}
      />
    );
  } else if (route.view === "dashboard") {
    body = <OverhaulDashboard tab={route.tab} onTab={(tab) => go({ view: "dashboard", tab })} onManage={() => go({ view: "list" })} onVehicle={(plate) => openVehicle("dashboard")(plate, "info")} jobs={jobs} />;
  } else if (route.view === "cases") {
    body = (
      <CasesPage
        jobs={jobs}
        mockPlanIds={plans.filter((p) => isMockPlanId(p.id)).map((p) => p.id)}
        onAddMock={() => { addMockCases(); notify("สร้างเคสทดสอบชุดใหม่แล้ว (เฉพาะเครื่องนี้)"); }}
        onClearMock={() => { clearMock(); notify("ล้างเคสทดสอบของเครื่องนี้แล้ว"); }}
      />
    );
  } else if (route.view === "agency") {
    const items = agencyItems();
    const { unit } = loginUnit(items);
    const repairJobs = loadRepairJobs();
    const ohCount = items.filter((x) => x.vehicle?.affiliation === unit && awaitingReply(x.job)).length;
    body = (
      <AgencyList
        items={items} unit={unit}
        tabs={<Tabs items={[{ id: "overhaul", label: "Overhaul", count: ohCount }, { id: "repair", label: "งานซ่อม", count: replyItems(repairJobs).length }]} value={route.type ?? "overhaul"} onChange={(t) => go({ view: "agency", type: t === "repair" ? "repair" : undefined })} />}
        alt={route.type === "repair" ? <RepairReplyTable jobs={repairJobs} onOpen={(id, kind) => { location.href = repairHref(kind === "self" ? `#/job/${id}` : `#/reply/${id}/${kind}`); }} /> : undefined}
        onOpen={(po, plate) => {
          setAgencyUnit(unit); // คงหน่วยงานที่เลือกไว้เมื่อกลับมาหน้ารายการ
          go({ view: "agencyJob", po, plate });
        }}
      />
    );
  } else if (route.view === "approval" || (route.view === "approvalJob" && closeItem(route.po, route.plate))) {
    /* เจ้าของงาน 17 พ.ย. 2569: เมนูใหม่ "อนุมัติปิดงาน" แบบเดียวกับ "ตอบรับนัดหมาย" · ต้นแบบเลือกผู้อนุมัติที่ login จากช่องบนหน้ารายการ */
    const items = agencyItems();
    const me = loginApprover(items);
    if (route.view === "approval") {
      const repairJobs = loadRepairJobs();
      body = (
        <ApprovalList
          items={items} staff={staff} me={me}
          onOpen={(po, plate) => { setApproverMe(me); go({ view: "approvalJob", po, plate }); }}
          tabs={<Tabs items={[{ id: "overhaul", label: "Overhaul", count: items.filter((x) => awaitingApproval(x, me)).length }, { id: "repair", label: "งานซ่อม", count: approvalItems(repairJobs, "admin").length }]} value={route.type ?? "overhaul"} onChange={(t) => go({ view: "approval", type: t === "repair" ? "repair" : undefined })} />}
          /* ต้นแบบ: แท็บงานซ่อมแสดงทุกเรื่องที่รออนุมัติ (ผู้อนุมัติงานซ่อมเลือก role ในต้นแบบงานซ่อม) */
          alt={route.type === "repair" ? <RepairApprovalTable jobs={repairJobs} role="admin" onOpen={(id) => { location.href = repairHref(`#/job/${id}`); }} /> : undefined}
        />
      );
    } else {
      const item = items.find((x) => x.po.id === route.po && x.job.plate === route.plate)!;
      const who = item.job.close?.approval?.approverId ?? me;
      body = <ApprovalReview key={`apr-${item.po.id}-${item.job.plate}-${item.job.code}`} item={item} staff={staff} me={who} onBack={() => go({ view: "approval" })} onDecide={(d) => approvalDecide(item, who, d)} onNotify={notify} />;
    }
  } else if (route.view === "agencyJob" && closeItem(route.po, route.plate)) {
    /* เจ้าของงาน 16 พ.ย. 2569: หน้ายานพาหนะรายคันมุมหน่วยงาน — รอตอบรับ = ส่วนตอบรับนัดหมายบนสุด + ปุ่มขวาบน · สถานะอื่น = ดูอย่างเดียว */
    const item = agencyItems().find((x) => x.po.id === route.po && x.job.plate === route.plate)!;
    /* MTD-863 AC-11 (เจ้าของงาน 08/12/2569): ไม่ใช่หน่วยงานเจ้าของยานพาหนะ → BE 403 · หน้าว่างพร้อมข้อความกลางของระบบจริง (FORBIDDEN_MESSAGE) + ปุ่มกลับ */
    body = agencyJobViewer && agencyJobViewer !== item.vehicle?.affiliation ? (
      <EmptyState kind="search-not-found" title="คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้" description="หน้านี้เปิดได้เฉพาะหน่วยงานเจ้าของยานพาหนะ" action={<Button variant="secondary" onClick={() => { setAgencyJobViewer(""); go({ view: "agency" }); }}>กลับไปรายการตอบรับนัดหมาย</Button>} />
    ) : (
      <AgencyReply
        key={`ar-${item.po.id}-${item.job.plate}-${item.job.code}`}
        item={item}
        staff={staff}
        onBack={() => go({ view: "agency" })}
        onSubmit={(a) => agencyAnswer(item, a)}
        onNotify={notify}
      />
    );
  } else if (route.view === "reserve" || route.view === "reserveItem") {
    /* MTD-827 EC-03: งานที่ยังไม่ปิด (ไม่ใช่ V11) อาจต้องรับคืนอะไหล่ → ลบอะไหล่ที่เบิกไปงานนั้นไม่ได้ · อ้างอิงรูปแบบเดียวกับ JobPage "ทะเบียน · PO" */
    body = <ReservePages route={route} go={go} notify={notify} openRefs={new Set(jobs.filter((j) => j.code !== "V11").map((j) => `${j.plate} · ${j.poId}`))} />;
  } else if (route.view === "garages") {
    body = <GarageList garages={garages} onOpen={(id) => go({ view: "garage", id })} onEdit={(id) => go({ view: "garageEdit", id })} onDelete={setAskDeleteGarage} onCreate={() => go({ view: "garageNew" })} />;
  } else if (route.view === "checklist") {
    /* A6 (21/12/2569): ตั้งค่ารายการตรวจรับยานพาหนะ — แม่แบบเก็บใน mock store (prototype/intakeTemplates) ไม่ใช่ใน component */
    body = <ChecklistSettings
      templates={intakeTemplates}
      vehicles={fleet.map((v) => ({ plate: v.plate, type: v.type, brand: v.make, model: v.model }))}
      onBack={() => go({ view: "list" })}
      onSave={(d, id) => {
        const saved = saveIntakeTemplate(d, id);
        notify(saved ? "บันทึกข้อมูลสำเร็จ" : "บันทึกข้อมูลไม่สำเร็จ", saved ? "success" : "error");
        return !!saved;
      }}
      onDelete={(id) => { const ok = deleteIntakeTemplate(id); if (ok) notify("ลบข้อมูลสำเร็จ"); return ok; }}
    />;
  } else if (route.view === "garageNew") {
    body = <GarageForm key="garage-new" all={garages} onCancel={() => go({ view: "garages" })} onGoList={() => go({ view: "garages" })} onSave={(d) => persistGarage(d)} onNotify={notify} />;
  } else if ((route.view === "garage" || route.view === "garageEdit") && garages.some((g) => g.id === route.id && !g.deleted)) {
    const g = garages.find((x) => x.id === route.id)!;
    body = route.view === "garage"
      ? <GarageDetail garage={g} onBack={() => go({ view: "garages" })} onEdit={() => go({ view: "garageEdit", id: g.id })} onDelete={() => setAskDeleteGarage(g.id)} />
      : <GarageForm key={`garage-edit-${g.id}`} garage={g} all={garages} onCancel={() => go({ view: "garage", id: g.id })} onGoList={() => go({ view: "garages" })} onSave={(d) => persistGarage(d, g.id)} onNotify={notify} />;
  } else if (route.view === "garage" || route.view === "garageEdit") {
    body = (
      <div className="p-8 max-md:px-4">
        <EmptyState kind="search-not-found" title="ไม่พบอู่/ศูนย์บริการ" description="อู่/ศูนย์บริการนี้ถูกลบหรือไม่มีอยู่" action={<Button variant="secondary" onClick={() => go({ view: "garages" })}>กลับไปรายการอู่/ศูนย์บริการ</Button>} />
      </div>
    );
  } else {
    body = home(
      "plans",
      <PlanList
        plans={route.view === "list" && route.empty ? [] : plans}
        onOpen={(id) => go({ view: "detail", id })}
        onEdit={(id) => go({ view: "edit", id })}
        onDelete={(id) => deletePlan(id)}
        onCreate={() => go({ view: "new" })}
        onReport={report}
        onNotInScope={notInScope}
      />,
    );
  }

  /** Q.1–Q.5 + มติ FigJam (notification ล่วงหน้า 30 วัน และ 15 วัน นับจากวันสิ้นสุดประกัน · badge dot สีเขียว · list):
   *  ต้นแบบสร้างรายการจากข้อมูลงาน — ประกันเหลือ ≤ 30 วัน (Warning) / ≤ 15 วัน (Error) · หน่วยงานยืนยันนัดหมาย (Success) · ปิดงาน (Brand)
   *  ข้อความประกันตาม FigJam: "แจ้งวันสิ้นสุดประกัน วันที่ {วันสิ้นสุดประกัน} ของรถ {เลขทะเบียน} โปรดตรวจสอบควา…" (โน้ตถูกตัด — เติมท้ายจากข้อความ Alert ขั้น 6) */
  /** เหตุการณ์ภายใน 3 วัน (วันที่รูปแบบ dd/mm/yyyy พ.ศ. นำหน้า) */
  const recent = (at: string) => {
    const d = parseThaiDate(at.slice(0, 10));
    return !!d && Date.now() - d.getTime() < 3 * 86_400_000;
  };
  const notificationTime = (at: string) => {
    const date = parseThaiDate(at.slice(0, 10));
    if (!date) return 0;
    const [hour = 0, minute = 0] = (at.slice(11).split(":")).map(Number);
    date.setHours(hour, minute, 0, 0);
    return date.getTime();
  };
  /* 18 พ.ย. 2569 เจ้าของงาน "ทำ ui จริงเสีย": ตัวเลือกจำลอง "login เป็นหน่วยงาน / ผู้อนุมัติ" ย้ายจากในหน้าไป header (prototypeBar ของ AppShell)
     หน้าเมนูตอบรับนัดหมายและอนุมัติปิดงานจึงเหลือแค่ UI ของระบบจริง · หน้ารายคันแสดงแบบปิด (ล็อกตามงานที่เปิด) */
  function loginUnit(items: AgencyItem[]) {
    const units = [...new Set(items.map((x) => x.vehicle?.affiliation).filter((u): u is string => !!u))].sort();
    return { units, unit: agencyUnit || items.find((x) => awaitingReply(x.job))?.vehicle?.affiliation || units[0] || "" };
  }
  function loginApprover(items: AgencyItem[]) {
    return approverMe || items.find((x) => x.job.code === "V10.3")?.job.close?.approval?.approverId || approversOf(staff)[0]?.id || "";
  }
  let prototypeBar: ReactNode = null;
  if (route.view === "planView" && plan) {
    const people = planParticipants(plan);
    const current = planViewerOf(plan, route.as).as;
    const unit = plan.vehicles[0]?.affiliation ?? "";
    prototypeBar = (
      <SelectField aria-label="ต้นแบบ: login เป็น" className="w-96 max-md:w-48" icon="science" value={current}
        onChange={(e) => setPlanViewer(e.target.value)}
        options={[
          ...[...people].map(([id, x]) => ({ value: `p:${id}`, label: `ต้นแบบ · ${x.name} (คนที่ กบค. เลือก · นอกขอบเขต)` })),
          { value: "region", label: "ต้นแบบ · ผู้ดูแลเขต (ในขอบเขต)" },
          { value: "dept", label: `ต้นแบบ · ผู้ใช้หน่วยงาน ${unit} (ในขอบเขต)` },
          { value: "none", label: "ต้นแบบ · ผู้ใช้นอกขอบเขต ไม่ได้ถูกเลือก" },
        ]} />
    );
  }
  /* เจ้าของงาน 29 ธ.ค. 2569: "จำลองผู้ลงนาม" เป็นเครื่องมือต้นแบบ — อยู่แถบต้นแบบด้านบน ไม่อยู่ในหน้าจอ */
  if (route.view === "pendingSign" && route.type !== "repair") {
    prototypeBar = (
      <SelectField aria-label="ต้นแบบ: จำลองผู้ลงนาม" className="w-96 max-md:w-48" icon="science" value={signerMe} onChange={(e) => setSignerMe(e.target.value)}
        placeholder="ต้นแบบ · เลือกผู้ลงนาม"
        options={staff.map((member) => ({ value: member.id, label: `ต้นแบบ · ${member.name}` }))} />
    );
  }
  if (route.view === "agency" || route.view === "agencyJob" || route.view === "approval" || route.view === "approvalJob") {
    const items = agencyItems();
    const onJob = route.view === "agencyJob" || route.view === "approvalJob";
    const job = onJob ? items.find((x) => x.po.id === route.po && x.job.plate === route.plate) : undefined;
    if (route.view === "agency" || route.view === "agencyJob") {
      const { units, unit } = loginUnit(items);
      const value = onJob ? agencyJobViewer || job?.vehicle?.affiliation || unit : unit;
      /* หน้ารายคัน: เลือกหน่วยงานอื่นได้เพื่อดูหน้า "ไม่มีสิทธิ์" (MTD-863 AC-11) */
      prototypeBar = (
        <SelectField aria-label="ต้นแบบ: login เป็นหน่วยงาน" className="w-72 max-md:w-48" icon="science" value={value} onChange={(e) => (onJob ? setAgencyJobViewer(e.target.value === job?.vehicle?.affiliation ? "" : e.target.value) : setAgencyUnit(e.target.value))} options={units.map((u) => ({ value: u, label: `ต้นแบบ · ${u}` }))} />
      );
    } else {
      const me = job?.job.close?.approval?.approverId ?? loginApprover(items);
      prototypeBar = (
        <SelectField aria-label="ต้นแบบ: login เป็นผู้อนุมัติ" className="w-80 max-md:w-48" icon="science" disabled={onJob} value={me} onChange={(e) => setApproverMe(e.target.value)} options={approversOf(staff).map((s) => ({ value: s.id, label: `ต้นแบบ · ${s.name}` }))} />
      );
    }
  }

  const notiAll: Array<NotificationItem & { go?: Route; timestamp?: number }> = jobs.flatMap((j) => {
    const out: Array<NotificationItem & { go?: Route; timestamp?: number }> = [];
    const w = j.close?.warranty;
    const plan = plans.find((entry) => entry.id === pos.find((po) => po.id === j.poId)?.planId);
    const unit = plan?.vehicles.find((vehicle) => vehicle.plate === j.plate)?.affiliation ?? "";
    // Prototype uses the vehicle's affiliation label. The real recipient lookup uses dept_sap.
    const warrantyRecipients = ["กบค.", "กรย.", unit ? `หน่วยงานเจ้าของยานพาหนะ (${unit})` : "หน่วยงานเจ้าของยานพาหนะ"];
    const endDate = j.code === "V11" && w?.on ? parseThaiDate(warrantyEnd(w.start, w.days)) : null;
    const alert = endDate ? warrantyAlert(endDate, new Date(), parseThaiDate(j.close?.approval?.at?.slice(0, 10) ?? "")) : null;
    if (alert && w)
      out.push({ id: `w-${j.poId}-${j.plate}-${alert.round}`, status: alert.round === 15 ? "error" : "warning", time: `วันนี้ 09:00 · ถึง ${warrantyRecipients.join(" · ")}`, text: N.warrantyEnd(warrantyEnd(w.start, w.days), jobKey(j.poId, j.plate), alert.left, alert.round, alert.combined), ...(plan ? { go: { view: "planView" as const, id: plan.id, as: "dept" } } : {}) }); // CR หน้าแผนดูอย่างเดียว: ผู้รับ R-11 ในขอบเขต
    /* เจ้าของงาน 16 พ.ย. 2569: ขั้น 5 "ไม่มีการนัดหมาย" ต้องแจ้งเตือนหน่วยงานว่าส่งมอบยานพาหนะคืนแล้ว (แทนแจ้งเตือนนัดรับยานพาหนะ) */
    if (j.direct5) {
      const d5 = j.direct5;
      const rcv = staff.find((s) => s.id === d5.coordinatorId)?.name;
      out.push({ id: `r-${j.poId}-${j.plate}`, status: "info", time: `${j.direct5.date} · ถึง ${rcv ? `${rcv} (หน่วยงาน ${unit})` : `หน่วยงาน ${unit}`}`, text: N.returned(unit, jobKey(j.poId, j.plate), j.direct5.date), go: plan ? { view: "planView", id: plan.id, as: `p:${d5.coordinatorId}` } : { view: "agencyJob", po: j.poId, plate: j.plate } }); // CR: R-07 → หน้าแผนดูอย่างเดียว (เดิม MTD-863 AC-11 หน้ามุมหน่วยงาน)
    }
    /* ชีต OH-Toast (17 พ.ย. 2569) — notification ตามเหตุการณ์ · ปลายทางแสดงในบรรทัดเวลา ("ถึง …") เพราะต้นแบบไม่มี login แยกคน
       แสดงเฉพาะเหตุการณ์ 3 วันล่าสุด (= ที่กดในต้นแบบ) ไม่ให้ข้อมูลตั้งต้นหลายร้อยงานล้นกระดิ่ง */
    const k = jobKey(j.poId, j.plate);
    const oh = ohName(pos.find((x) => x.id === j.poId)?.name ?? "", k);
    const ev = (id: string, at: string | undefined, to: string, text: string, status: NotificationItem["status"], target: Route, timestamp?: number) => {
      if (at && recent(at)) out.push({ id: `${id}-${j.poId}-${j.plate}`, status, time: `${at} · ถึง ${to}`, text, go: target, timestamp: timestamp ?? notificationTime(at) });
    };
    const agencyGo: Route = { view: "agencyJob", po: j.poId, plate: j.plate };
    const jobGo: Route = { view: "job", po: j.poId, plate: j.plate };
    ([[1, j.appt1], [5, j.appt5]] as const).forEach(([n, a]) => {
      if (!a) return;
      const date = a.from === a.to ? a.from : `${a.from} – ${a.to}`;
      ev(`n13-${n}-${a.requestId ?? a.sentAt}`, a.sentAt, staff.find((member) => member.id === a.coordinatorId)?.name ?? `หน่วยงาน ${unit}`, N.apptSent(n, k, date), "info", agencyGo); // แถว 13 → หน่วยงาน คนเดียว
      if (a.reply?.accepted) ev(`n15-${n}`, a.reply.at, "กบค.", N.apptAccepted(unit, k), "success", jobGo);
      else if (a.reply) ev(`n16-${n}`, a.reply.at, "กบค.", `หน่วยงาน ${unit} ของ ${k} ปฏิเสธนัดหมาย เหตุผล: ${a.reply.reason ?? "—"}`, "error", jobGo); // MTD-863 R-12 (เจ้าของงาน 08/12/2569 · ลำดับคำเดียวกับชีตแถว 16) → ตาม role กบค.
    });
    for (const { step, appointment } of j.previousAppointments ?? []) {
      const person = staff.find((member) => member.id === appointment.coordinatorId);
      ev(`n13-${step}-${appointment.requestId ?? appointment.sentAt}`, appointment.sentAt, person?.name ?? `หน่วยงาน ${unit}`,
        N.apptSent(step, k, appointment.from === appointment.to ? appointment.from : `${appointment.from} – ${appointment.to}`), "info", { view: "oldNotice", po: j.poId, plate: j.plate, notice: step === 1 ? "appointment1" : "appointment5" });
    }
    const delivererName = staff.find((s) => s.id === j.intake?.delivererId)?.name;
    /* ขั้น 2 เซ็นลงนามการรับมอบยานพาหนะ (เจ้าของงาน 17 พ.ย. 2569 · ไม่อยู่ในชีต): คำขอ → ผู้ลงนามแต่ละคน · เซ็นแล้ว → กบค. */
    j.intake?.approvals.forEach((a) => {
      const nm = staff.find((s) => s.id === a.staffId)?.name ?? a.side;
      if (!a.result) ev(`sg-${a.staffId}-${a.requestId ?? a.sentAt}`, a.sentAt, a.side === "หน่วยงาน" ? `${nm} (หน่วยงาน ${unit})` : nm, N.signRequest(k), "warning", { view: "approve", po: j.poId, plate: j.plate, staff: a.staffId }, a.requestedAt);
      else if (a.result === "rejected") ev(`sr-${a.staffId}-${a.requestId ?? a.at}`, a.at, "กบค.", N.signRejected(nm, k, a.reason ?? "—"), "error", jobGo); // MTD-858 ปฏิเสธ → กบค.
      else ev(`sd-${a.staffId}`, a.at, "กบค.", N.signed(nm, k), "success", jobGo);
    });
    ev("n17", j.intake?.confirmedAt, delivererName ? `${delivererName} (หน่วยงาน ${unit})` : `หน่วยงาน ${unit}`, N.intakeConfirmed(), "success", plan && j.intake?.delivererId ? { view: "planView", id: plan.id, as: `p:${j.intake.delivererId}` } : agencyGo); // CR: R-06 ผู้ส่งมอบ → หน้าแผนดูอย่างเดียว
    const intakeReceiver = staff.find((member) => member.id === j.intake?.receiverId);
    if (intakeReceiver) ev("n17-kbc", j.intake?.confirmedAt, intakeReceiver.name, N.intakeConfirmed(), "success", jobGo);
    const requisitions = plan?.vehicles.find((vehicle) => vehicle.plate === j.plate)?.requisitions ?? [];
    for (const req of requisitions) {
      if (!req.approvers || req.status === "cancelled") continue;
      for (const id of new Set(Object.values(req.approvers).filter(Boolean))) {
        const recipient = staff.find((member) => member.id === id)?.name ??
          Object.values(REQ_APPROVERS).flat().find((member) => member.id === id)?.name;
        if (!recipient) continue;
        if (recent(req.at)) out.push({
          id: `requisition-${req.id}-${id}`, status: "info",
          time: `${req.at} · ถึง ${recipient}`,
          text: `คำขอเบิกอะไหล่ ${k} ครั้งที่ ${req.no} รอการอนุมัติ`,
        });
      }
    }
    const ap = j.close?.approval;
    if (j.code === "V10.3" && ap) ev(`n25-${ap.requestId ?? ap.sentAt}`, ap.sentAt, staff.find((s) => s.id === ap.approverId)?.name ?? "ผู้อนุมัติ", N.approvalSent(oh), "warning", { view: "approvalJob", po: j.poId, plate: j.plate }); // แถว 25 → หัวหน้า กบค.
    for (const previous of j.close?.previousApprovals ?? []) {
      ev(`n25-${previous.requestId ?? previous.sentAt}`, previous.sentAt,
        staff.find((member) => member.id === previous.approverId)?.name ?? "ผู้อนุมัติ",
        N.approvalSent(oh), "warning", { view: "oldNotice", po: j.poId, plate: j.plate, notice: "approval" });
    }
    if (ap?.result === "approved") {
      const people = [j.appt1?.coordinatorId ?? j.direct1?.coordinatorId, j.appt5?.coordinatorId ?? j.direct5?.coordinatorId];
      const recipients = new Set(["กบค.", "กรย.", ...people.flatMap((id) => {
        const person = staff.find((member) => member.id === id);
        return person ? [person.name] : [];
      })]);
      /* แถว 27 → เปิดหน้าแผนรวม ตามระบบจริง (เจ้าของงาน 03/12/2569 · MTD-863 R-09) · กรย./หน่วยงาน เจอหน้าไม่มีสิทธิ์ไปก่อน (AC-10 ตัดออก 08/12/2569) */
      ev("n27", ap.at, [...recipients].join(" · "), N.approved(oh), "success", plan ? { view: "planView", id: plan.id } : jobGo); // CR: ผู้รับที่ไม่ใช่ กบค. → หน้าแผนดูอย่างเดียว (กบค. เปิดหน้าแผนปกติจากเมนู)
    }
    if (ap?.result === "returned") ev(`n29-${ap.at}`, ap.at, "กบค.", N.notApproved(oh, ap.reason ?? "—"), "error", jobGo); // แถว 29 → กบค.
    return out;
  }).sort((a, b) => (b.timestamp ?? notificationTime(b.time)) - (a.timestamp ?? notificationTime(a.time)));
  const noti = notiAll.filter((n) => !clearedIds.includes(n.id)).map((n) => ({ ...n, unread: !readIds.includes(n.id) }));

  return (
    <AppShell
      nav={mainNav(process.env.NEXT_PUBLIC_BASE_PATH || "")}
      activeId={route.view === "pendingSign" ? "overhaul-sign" : route.view === "checklist" ? "overhaul-checklist" : route.view === "garages" || route.view === "garageNew" || route.view === "garage" || route.view === "garageEdit" ? "overhaul-garage" : route.view === "reserve" || route.view === "reserveItem" ? "overhaul-reserve" : route.view === "dashboard" ? "overhaul-dashboard" : route.view === "agency" || route.view === "agencyJob" ? "overhaul-reply" : route.view === "approval" || route.view === "approvalJob" ? "overhaul-approval" : "overhaul"}
      notifications={
        <NotificationBell
          items={noti}
          onOpenItem={(id) => {
            setReadIds((r) => [...r, id]);
            const n = notiAll.find((x) => x.id === id);
            if (n?.go) go(n.go); // Q.5 กดแจ้งเตือนประกัน → หน้างานรายคัน (ตัดหน้าสรุปรายคัน 16 พ.ย. 2569)
          }}
          onClearAll={() => setClearedIds(notiAll.map((n) => n.id))}
        />
      }
      prototypeBar={loaded ? prototypeBar : null}
    >
      {/* D-R1 เดิม: แถบ "ต้นแบบ: มุมมอง" — เอาออก 16 พ.ย. 2569 · มุมหน่วยงานเข้าจากเมนู "ตอบรับนัดหมาย" ใต้ Overhaul แทน */}
      {/* 19 พ.ย. 2569: รอข้อมูลจริงก่อน ไม่วาดข้อมูลตั้งต้นแล้วสลับ (หน้าอนุมัติปิดงานแว้บ) */}
      {loaded ? <PrototypeStockProvider>{body}</PrototypeStockProvider> : (
        <div role="status" className="flex min-h-[50vh] items-center justify-center text-sm text-gray-600">กำลังโหลดข้อมูล…</div>
      )}
      <MockTools />
      <ConfirmDialog
        open={askEdit}
        icon="edit"
        title="ยืนยันการแก้ไข"
        description="เมื่อยืนยันการแก้ไขแล้วจะไม่สามารถย้อนกลับได้ โปรดตรวจสอบก่อนยืนยัน"
        onClose={() => confirmEdit.current?.(false)}
        onConfirm={() => confirmEdit.current?.(true)}
      />
      {(() => {
        const g = garages.find((x) => x.id === askDeleteGarage);
        /* เจ้าของงาน 19 พ.ย. 2569: ข้อความลบเหลือแค่ "ต้องการลบ {ชื่ออู่} หรือไม่ ?" (ไม่บอกจำนวน Purchase Order ที่ใช้อู่ — หน้านี้เป็น master) */
        return (
          <ConfirmDialog
            open={!!g}
            danger
            icon="delete"
            title="ลบอู่/ศูนย์บริการ"
            description={g ? `ต้องการลบ ${g.name} หรือไม่ ?` : ""}
            footerAlign="fill" /* modal แบบใหม่: 2 ปุ่ม 50/50 (design/figma-overhaul-ui/Modal footer.png) */
            confirmLabel="ลบ"
            onClose={() => setAskDeleteGarage(null)}
            onConfirm={() => {
              if (!g) return;
              setGarages((gs) => gs.map((x) => (x.id === g.id ? { ...x, deleted: true } : x)));
              setAskDeleteGarage(null);
              if (route.view !== "garages") go({ view: "garages" });
              notify("ลบข้อมูลสำเร็จ");
            }}
          />
        );
      })()}
      <Toast message={toast?.msg ?? null} description={toast?.description} tone={toast?.tone} onClose={closeToast} />
    </AppShell>
  );
}
