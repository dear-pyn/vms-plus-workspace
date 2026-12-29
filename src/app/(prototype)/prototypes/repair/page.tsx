"use client";
/** ต้นแบบงานซ่อม (แจ้งซ่อม) — ยึดระบบ UAT vms-plus-uat.odds.team/maintain-d/repair-utility-vehicle (ดู 20 พ.ย. 2569) + flow ที่ UAT ยังขาด (ป้าย "เพิ่มใหม่ · รอยืนยัน")
 *  เส้นทาง (hash): #/ รายการ · #/empty รายการว่าง · #/new แจ้งซ่อม · #/job/<id> รายละเอียด
 *    เพิ่มใหม่: #/reply ตอบรับนัดหมายงานซ่อม (หน่วยงานต้นทาง) · #/reply/<id>/<kind> · #/approvals อนุมัติงานซ่อม · กระดิ่งแจ้งเตือนตาม role
 *    #/edit/<id> แก้ไขใบแจ้งซ่อมที่ถูกส่งกลับแก้ไข (ใบเดิม เลขเดิม · RS-03) · ปุ่มลอย Mock · Prototype จำลองผล HR (RS-02)
 *  แถบต้นแบบบน header: เลือก role (admin-super = เหมือน UAT เห็นทุกปุ่ม) · ล้างข้อมูลจำลอง
 *  ข้อมูลจำลองเก็บใน localStorage ของเบราว์เซอร์ (เฉพาะต้นแบบ) — ดูสรุปเทียบ UAT: public/content/repair-uat-baseline/review.md */
import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@ui/AppShell";
import { Button } from "@ui/Button";
import { ConfirmDialog } from "@ui/Modal";
import { SelectField } from "@ui/SelectField";
import { Toast, type ToastTone } from "@ui/Toast";
import { mainNav } from "@/lib/nav";
import { seedJobs } from "@repair/mock/jobs";
import { REPAIR_KEY, mergedHref } from "@repair/mock/store";
import { COST_LIMIT_PCT, ROLES, ROLE_PERSON, RETURN_TARGET_ROLE, roleOfPerson, costRatio, nowBE, resubmitStatus, todayBE, jobVersion, isStale, type Notice, type RepairJob, type Role } from "@repair/features/model";
import { jobCost } from "@repair/features/parts";
import { warrantyEnd, warrantyLeft } from "@overhaul/features/job/close";
import { statusOf, vehicleOf } from "@repair/mock/data";
import { ExtContext, applyDelivery } from "@repair/features/ext";
import { repairExt } from "@repair/prototype/extCalls";
import { RepairMockTools } from "@repair/prototype/RepairMockTools";
import { consumeConflict } from "@repair/prototype/extMode";
import { RepairDashboard } from "@repair/features/RepairDashboard";
import { Modal } from "@ui/Modal";
import type { Act } from "@repair/features/ProcessSteps";
import { RepairDetail } from "@repair/features/RepairDetail";
import { RepairList } from "@repair/features/RepairList";
import { RepairNew, draftFromJob, newDraft, type Draft } from "@repair/features/RepairNew";
import { RepairOverview } from "@repair/prototype/RepairOverview";
import { ReplyPage, allReplyItems, type ReplyKind } from "@repair/features/RepairInbox";
import { NotificationBell } from "@ui/NotificationPanel";

type Route = { view: "list"; empty?: boolean } | { view: "new" } | { view: "edit"; id: string } | { view: "job"; id: string } | { view: "reply" } | { view: "replyJob"; id: string; kind: ReplyKind } | { view: "approvals" } | { view: "overview" } | { view: "dashboard" };
const KEY = REPAIR_KEY;

function parse(h: string): Route {
  const x = h.replace(/^#/, "");
  if (x === "/new") return { view: "new" };
  const ed = x.match(/^\/edit\/([^/]+)$/);
  if (ed) return { view: "edit", id: decodeURIComponent(ed[1]) };
  if (x === "/empty") return { view: "list", empty: true };
  if (x === "/reply") return { view: "reply" };
  if (x === "/approvals") return { view: "approvals" };
  if (x === "/dashboard") return { view: "dashboard" };
  const rj = x.match(/^\/reply\/([^/]+)\/(appt|return|signIntake|signPost|signIntakeR|signPostR|self)$/);
  if (rj) return { view: "replyJob", id: decodeURIComponent(rj[1]), kind: rj[2] as ReplyKind };
  if (x === "/overview" || x === "/cases") return { view: "overview" };
  const m = x.match(/^\/job\/([^/]+)$/);
  return m ? { view: "job", id: decodeURIComponent(m[1]) } : { view: "list" };
}
const hrefOf = (r: Route) => {
  switch (r.view) {
    case "new": return "#/new";
    case "edit": return `#/edit/${r.id}`;
    case "job": return `#/job/${r.id}`;
    case "reply": return "#/reply";
    case "replyJob": return `#/reply/${r.id}/${r.kind}`;
    case "approvals": return "#/approvals";
    case "overview": return "#/overview";
    case "dashboard": return "#/dashboard";
    default: return r.empty ? "#/empty" : "#/";
  }
};

export default function RepairPrototype() {
  const [jobs, setJobs] = useState<RepairJob[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [route, setRoute] = useState<Route>({ view: "list" });
  const [role, setRole] = useState<Role>("admin");
  const [draft, setDraft] = useState<Draft>(newDraft);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<ToastTone>("success");
  const [toastDesc, setToastDesc] = useState<string | undefined>();
  const setToast = (m: string | null, tone: ToastTone = "success", desc?: string) => { setToastTone(tone); setToastDesc(desc); setToastMsg(m); };
  const toast = toastMsg;
  /* RS-03: ร่างของใบที่กำลังแก้ไข (แยกจากร่างแจ้งซ่อมใหม่) */
  const [editDraft, setEditDraft] = useState<{ id: string; draft: Draft } | null>(null);
  const [askReset, setAskReset] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(newDraft());
  const guard = useRef({ dirty, onNew: false, skip: false });
  const prevHash = useRef("#/");
  guard.current.dirty = dirty;
  guard.current.onNew = route.view === "new";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setJobs(raw ? (JSON.parse(raw) as RepairJob[]) : seedJobs());
    } catch {
      setJobs(seedJobs());
    }
    setLoaded(true);
    setRoute(parse(location.hash));
    const sync = () => {
      const g = guard.current;
      if (g.skip) { g.skip = false; return; }
      /* EC-R04 กันออกจากหน้าแจ้งซ่อมระหว่างกรอก (ปุ่มย้อนเบราว์เซอร์/ลิงก์ hash) */
      const to = parse(location.hash).view;
      if (g.onNew && g.dirty && to !== "new") {
        const target = location.hash || "#/";
        g.skip = true;
        location.hash = prevHash.current;
        setLeaveTo(target);
        return;
      }
      prevHash.current = location.hash || "#/";
      setRoute(parse(location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", sync);
    const unload = (e: BeforeUnloadEvent) => { if (guard.current.onNew && guard.current.dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", unload);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("beforeunload", unload); };
  }, []);
  /* 23 พ.ย. 2569: รายการตอบรับนัดหมาย/อนุมัติ ย้ายไปเมนูรวมกับ Overhaul (แท็บ งานซ่อม) */
  useEffect(() => {
    if (route.view === "reply") location.replace(mergedHref("agency", "repair"));
    if (route.view === "approvals") location.replace(mergedHref("approval", "repair"));
  }, [route.view]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(jobs)); } catch {}
  }, [jobs, loaded]);

  const go = (r: Route) => { location.hash = hrefOf(r); };
  const closeToast = useCallback(() => setToastMsg(null), []);
  useEffect(() => {
    if (!loaded || route.view !== "edit") return;
    const j = jobs.find((x) => x.id === route.id);
    if (j && editDraft?.id !== j.id) setEditDraft({ id: j.id, draft: draftFromJob(j) });
  }, [loaded, route, jobs, editDraft]);

  /* RS-15: ส่งแจ้งเตือน VMS ต่อใบ — ผลส่งเก็บที่ Notice.delivery · ล้มเหลว = บันทึกสำเร็จแต่เตือนว่าส่งไม่ถึง (ไม่ย้อนการบันทึก) */
  const deliver = (jobId: string, noticeIds: string[], quiet = false) => {
    for (const noticeId of noticeIds) {
      setJobs((js) => js.map((j) => (j.id === jobId ? { ...j, notices: applyDelivery(j.notices ?? [], noticeId, { delivery: "sending" }) } : j)));
      repairExt.notify({ noticeId }).then((r) => {
        setJobs((js) => js.map((j) => (j.id === jobId ? { ...j, notices: applyDelivery(j.notices ?? [], noticeId, r) } : j)));
        if (r.delivery === "failed") setToast("บันทึกสำเร็จ แต่ส่งแจ้งเตือนไม่สำเร็จ", "warning", r.error?.retryable ? "ส่งซ้ำได้จากแท็บประวัติการดำเนินการ" : r.error?.text);
        else if (r.delivery === "unknown" && !quiet) setToast("บันทึกสำเร็จ แต่ยังไม่ทราบว่าแจ้งเตือนถึงผู้รับหรือไม่", "warning", "ตรวจสอบหรือส่งซ้ำได้จากแท็บประวัติการดำเนินการ");
      });
    }
  };
  /* RS-18: สองคนกดขั้นเดียวกัน — เวอร์ชันของใบ = จำนวนแถวประวัติ · เปิดสวิตช์ "จำลองมีคนแก้ก่อน" แล้วการบันทึกครั้งถัดไปจะชน */
  const [conflict, setConflict] = useState<{ id: string } | null>(null);
  const [reloadN, setReloadN] = useState(0);
  /* กันกดซ้ำ: คำสั่งเดิม (ใบเดียวกัน · log/สถานะเดียวกัน) ภายใน 800 ms ไม่ทำซ้ำ */
  const lastAct = useRef({ key: "", at: 0 });
  const act = (id: string): Act => (patch, o) => {
    const key = `${id}|${o?.status ?? ""}|${o?.log ?? ""}|${Object.keys(patch).join(",")}`;
    const nowMs = Date.now();
    if (o?.log && lastAct.current.key === key && nowMs - lastAct.current.at < 800) return;
    lastAct.current = { key, at: nowMs };
    const cur = jobs.find((j) => j.id === id);
    if (cur && consumeConflict()) {
      const expected = jobVersion(cur);
      const other = { at: nowBE(), byId: ROLE_PERSON.ecd, detail: "ผู้ใช้อื่นบันทึกขั้นตอนนี้ก่อน (จำลอง)" };
      const after = jobVersion({ history: [...cur.history, other] });
      if (isStale(expected, after)) {
        setJobs((js) => js.map((j) => (j.id === id ? { ...j, history: [...j.history, other] } : j)));
        setConflict({ id });
        return;
      }
    }
    const noticeIds = (o?.notify ?? []).map((n, k) => n.id ?? `${id}-${Date.now()}-${k}`);
    setJobs((js) => js.map((j) => {
      if (j.id !== id) return j;
      const next: RepairJob = { ...j, ...patch, updatedAt: todayBE() };
      if (o?.status) next.status = o.status;
      if (o?.log) next.history = [...j.history, { at: nowBE(), byId: ROLE_PERSON[role], detail: o.log, note: o.note }];
      if (o?.notify?.length) next.notices = [...(next.notices ?? []), ...o.notify.map((n, k) => ({ id: noticeIds[k], at: nowBE(), to: n.to, toPersonId: n.toPersonId, text: n.text, tone: n.tone ?? "info" }))];
      return next;
    }));
    if (o?.toast) setToast(o.toast, o.toastTone, o.toastDesc);
    if (noticeIds.length) deliver(id, noticeIds);
  };

  const submit = (j: RepairJob) => {
    const n = Math.max(0, ...jobs.map((x) => Number(x.no.slice(-5)) || 0)) + 1;
    const no = `RRZ69${String(n).padStart(5, "0")}`;
    const id = `job-new-${n}`;
    const c = jobCost(j);
    const over = costRatio(c.cost, vehicleOf(j.plate).assetValue).over;
    setJobs((js) => [{ ...j, id, no, approvals: j.approvals?.map((a) => ({ ...a, noticeId: `${id}-n0` })), notices: [{ id: `${id}-n0`, at: nowBE(), to: "unitHead", text: `ใบแจ้งซ่อม ${no} รอหัวหน้าหน่วยงานอนุมัติ${over ? ` · ค่าซ่อมเกิน ${COST_LIMIT_PCT}% ของราคาที่ได้มา ควรพิจารณาจำหน่าย` : ""}`, tone: "warning" }] }, ...js]);
    setDraft(newDraft());
    setToast("แจ้งซ่อมสำเร็จ", "success", `เลขที่ ${no} · ส่งให้หัวหน้าหน่วยงานอนุมัติแล้ว ติดตามสถานะได้ที่รายการแจ้งซ่อม`);
    return no;
  };

  /* RS-03: ผู้แจ้งแก้ใบเดิม (เลขเดิม) แล้วส่งใหม่กลับขั้นที่ส่งกลับ (EC-R25) · ประวัติส่งกลับเก็บทุกรอบ */
  const resubmit = (id: string, j: RepairJob): string => {
    const old = jobs.find((x) => x.id === id);
    if (!old) return "-";
    const to = resubmitStatus(old);
    const at = nowBE();
    const noticeId = `${id}-re-${Date.now()}`;
    setJobs((js) => js.map((x) => x.id !== id ? x : {
      ...x, plate: j.plate, carUsable: j.carUsable, requestMode: j.requestMode, repairParts: j.repairParts, attachments: j.attachments, budget: j.budget, reporterId: j.reporterId, receiverId: j.receiverId,
      symptoms: j.symptoms, otherSymptom: j.otherSymptom, mileage: j.mileage, hours: j.hours, photos: j.photos, note: j.note, requestedParts: j.requestedParts, estimate: j.estimate, requestGarageId: j.requestGarageId, location: j.location,
      status: to, updatedAt: todayBE(),
      approvals: [...(x.approvals ?? []).map((a) => (a.kind === "request" && !a.cancelledAt ? { ...a, cancelledAt: at } : a)), ...(j.approvals ?? []).map((a) => ({ ...a, noticeId }))],
      history: [...x.history, { at, byId: ROLE_PERSON[role], detail: `แก้ไขใบแจ้งซ่อม · ส่งใหม่กลับขั้น "${statusOf(to).name}"` }],
      notices: [...(x.notices ?? []), { id: noticeId, at, to: RETURN_TARGET_ROLE[to] ?? "unitHead", text: `ใบแจ้งซ่อม ${x.no} แก้ไขแล้ว รอดำเนินการต่อ`, tone: "warning" as const }],
    }));
    setEditDraft(null);
    setToast("ส่งใบแจ้งซ่อมสำเร็จ", "success", `เลขที่ ${old.no} · ส่งกลับขั้น "${statusOf(to).name}" แล้ว`);
    return old.no;
  };

  const job = route.view === "job" ? jobs.find((j) => j.id === route.id) : undefined;
  let body = null;
  if (!loaded) body = <div role="status" className="flex min-h-[50vh] items-center justify-center text-sm text-gray-600">กำลังโหลดข้อมูล…</div>;
  else if (route.view === "new") body = <RepairNew draft={draft} setDraft={setDraft} onSubmit={submit} onList={() => go({ view: "list" })} onSubmitted={() => go({ view: "list" })} onBack={() => (dirty ? setLeaveTo("#/") : go({ view: "list" }))} />;
  else if (route.view === "edit") {
    const ej = jobs.find((x) => x.id === route.id);
    body = !ej || ej.status !== "returned_for_edit" ? (
      <div className="flex flex-col items-center gap-4 py-20 text-sm text-gray-600">ใบแจ้งซ่อมนี้ไม่ได้อยู่ในสถานะส่งกลับแก้ไข<Button onClick={() => go({ view: "list" })}>กลับไปรายการ</Button></div>
    ) : editDraft?.id !== ej.id ? (
      <div role="status" className="flex min-h-[50vh] items-center justify-center text-sm text-gray-600">กำลังโหลดข้อมูล…</div>
    ) : (
      <RepairNew key={ej.id} editNo={ej.no} draft={editDraft.draft} setDraft={(d) => setEditDraft({ id: ej.id, draft: d })} onSubmit={(j) => resubmit(ej.id, j)} onSubmitted={() => go({ view: "list" })} onList={() => go({ view: "job", id: ej.id })} onBack={() => go({ view: "job", id: ej.id })} />
    );
  } else if (route.view === "dashboard") {
    body = <RepairDashboard jobs={jobs} onList={() => go({ view: "list" })} onOpen={(id) => go({ view: "job", id })} onToast={(m, d) => setToast(m, "success", d)} />;
  } else if (route.view === "overview") {
    body = (
      <RepairOverview
        jobs={jobs}
        onReset={() => setAskReset(true)}
        onOpen={(t, r) => { setRole(r); if (t.url) location.href = t.url; else location.hash = t.hash!.slice(1); }}
      />
    );
  } else if (route.view === "job")
    body = job ? (
      <RepairDetail key={`${job.id}-${job.status}-${role}-${reloadN}`} onResend={(noticeId) => deliver(job.id, [noticeId])} job={job} jobs={jobs} role={role} act={act(job.id)} onList={() => go({ view: "list" })} onOpen={(id) => go({ view: "job", id })} onEdit={(id) => go({ view: "edit", id })} />
    ) : (
      <div className="flex flex-col items-center gap-4 py-20 text-sm text-gray-600">ไม่พบงานซ่อม<Button onClick={() => go({ view: "list" })}>กลับไปรายการ</Button></div>
    );
  else if (route.view === "reply" || route.view === "approvals") body = <div role="status" className="flex min-h-[50vh] items-center justify-center text-sm text-gray-600">กำลังไปเมนูรวม…</div>; // redirect ใน useEffect
  else if (route.view === "replyJob") {
    const j = jobs.find((x) => x.id === route.id);
    const still = j && allReplyItems([j]).some((x) => x.kind === route.kind);
    body = j && still ? (
      <ReplyPage key={`${j.id}-${route.kind}-${role}`} job={j} kind={route.kind} role={role} act={act(j.id)} onList={() => { location.href = mergedHref("agency", "repair"); }} />
    ) : (
      <div className="flex flex-col items-center gap-4 py-20 text-sm text-gray-600">ตอบรับรายการนี้แล้ว หรือรายการไม่อยู่ในสถานะที่รอตอบรับ<Button onClick={() => { location.href = mergedHref("agency", "repair"); }}>กลับไปรายการ</Button></div>
    );
  }
  else body = <RepairList onDashboard={() => go({ view: "dashboard" })} jobs={route.empty ? [] : jobs} onOpen={(id) => go({ view: "job", id })} onNew={() => go({ view: "new" })} onPropose={(id, kind, note) => act(id)({ proposal: { kind, at: nowBE(), byId: ROLE_PERSON[role], note } }, { log: kind === "overhaul" ? "เสนอเข้าแผน Overhaul (ค่าซ่อมเกิน 30%)" : "เสนอจำหน่าย (ค่าซ่อมเกิน 30%)", note, toast: kind === "overhaul" ? "เสนอเข้าแผน Overhaul สำเร็จ" : "เสนอจำหน่ายสำเร็จ" })} />;

  return (
    <AppShell
      nav={mainNav(process.env.NEXT_PUBLIC_BASE_PATH || "")}
      activeId={route.view === "new" || route.view === "edit" ? "repair-new" : route.view === "reply" || route.view === "replyJob" ? "overhaul-reply" : route.view === "approvals" ? "overhaul-approval" : "repair-list"}
      notifications={(() => {
        /* แจ้งเตือนของ role ที่ login (admin-super เห็นทั้งหมด) · กดแล้วไปหน้าที่ต้องทำต่อ */
        /* แจ้งเตือนประกันใกล้หมด 30 / 15 วัน → เจ้าของยานพาหนะ และ กบค. (แบบ Overhaul) */
        const warrantyNotices: Notice[] = jobs.flatMap((j) => {
          const w = j.status === "job_closed" ? j.post?.warranty ?? j.external?.warranty : undefined;
          const left = w?.on ? warrantyLeft(w.start, w.days) : null;
          if (!w || left === null || left < 0 || left > 30) return [];
          const v = vehicleOf(j.plate);
          const text = `แจ้งวันสิ้นสุดประกัน วันที่ ${warrantyEnd(w.start, w.days)} ของ ${j.no} (${v.plate} ${v.provinceShort}) เหลือ ${left} วัน โปรดตรวจสอบความสมบูรณ์ของยานพาหนะก่อนหมดประกัน`;
          const tone = left <= 15 ? ("error" as const) : ("warning" as const);
          return (["med", "origin"] as const).map((to) => ({ id: `${j.id}-w${left <= 15 ? 15 : 30}-${to}`, at: `${todayBE()} 09:00`, to, text, tone }));
        });
        const all = jobs.flatMap((j) => [...(j.notices ?? []), ...warrantyNotices.filter((n) => n.id.startsWith(`${j.id}-w`))].filter((n) => role === "admin" || (n.toPersonId ? n.toPersonId === ROLE_PERSON[role] || (!roleOfPerson(n.toPersonId) && n.to === role) : n.to === role)).map((n) => ({ n, j })));
        all.sort((a, b) => b.n.at.split(" ")[0].split("/").reverse().join("").localeCompare(a.n.at.split(" ")[0].split("/").reverse().join("")) || b.n.at.localeCompare(a.n.at));
        const items = all.filter(({ n }) => !clearedIds.includes(n.id)).map(({ n }) => ({ id: n.id, text: n.text, time: `${n.at} · ถึง ${ROLES.find((r) => r.value === n.to)?.label ?? n.to}`, status: n.tone, unread: !readIds.includes(n.id) }));
        return (
          <NotificationBell
            items={items}
            onOpenItem={(id) => {
              setReadIds((r) => [...r, id]);
              const hit = all.find(({ n }) => n.id === id);
              if (!hit) return;
              const reply = allReplyItems([hit.j])[0];
              if (hit.n.to === "origin" && reply) go(reply.kind === "self" ? { view: "job", id: hit.j.id } : { view: "replyJob", id: hit.j.id, kind: reply.kind });
              else go({ view: "job", id: hit.j.id });
            }}
            onClearAll={() => setClearedIds(all.map(({ n }) => n.id))}
          />
        );
      })()}
      user="นาย กบค"
      prototypeBar={
        <div className="flex items-center gap-2">
          <SelectField aria-label="ต้นแบบ: login เป็น" className="w-80 max-md:w-48" icon="science" value={role} onChange={(e) => setRole(e.target.value as Role)} options={ROLES.map((r) => ({ value: r.value, label: `ต้นแบบ · ${r.label}` }))} />
          <Button variant="tertiary" size="sm" iconLeft="list_alt" onClick={() => go({ view: "overview" })}>Overview</Button>
          <Button variant="tertiary" size="sm" iconLeft="restart_alt" onClick={() => setAskReset(true)}>ล้างข้อมูลจำลอง</Button>
        </div>
      }
    >
      <ExtContext.Provider value={repairExt}>{body}</ExtContext.Provider>
      <RepairMockTools onOverview={() => go({ view: "overview" })} onReset={() => setAskReset(true)} />
      <Modal
        open={!!conflict}
        variant="centered"
        icon="sync_problem"
        title="ข้อมูลถูกแก้ไขแล้ว"
        description="มีผู้ดำเนินการกับใบแจ้งซ่อมนี้ก่อนคุณ ข้อมูลที่คุณกรอกยังไม่ถูกบันทึก โหลดข้อมูลล่าสุดแล้วทำรายการอีกครั้ง"
        confirmLabel="โหลดข้อมูลใหม่"
        cancelLabel="ปิด"
        footerAlign="fill"
        onClose={() => setConflict(null)}
        onConfirm={() => { setConflict(null); setReloadN((n) => n + 1); }}
      />
      <ConfirmDialog
        open={!!leaveTo}
        title="คุณต้องการออกจากหน้านี้หรือไม่ ?"
        description="หากยืนยัน ข้อมูลที่ระบุจะหาย"
        footerAlign="fill"
        onClose={() => setLeaveTo(null)}
        onConfirm={() => { const t = leaveTo!; setLeaveTo(null); setDraft(newDraft()); guard.current.dirty = false; location.hash = t; }}
      />
      <ConfirmDialog
        open={askReset}
        icon="restart_alt"
        title="ล้างข้อมูลจำลอง"
        description="งานซ่อมทั้งหมดในต้นแบบจะกลับเป็นค่าตั้งต้น"
        confirmLabel="ล้างข้อมูล"
        onClose={() => setAskReset(false)}
        onConfirm={() => { setJobs(seedJobs()); setAskReset(false); setToast("ล้างข้อมูลจำลองสำเร็จ"); go({ view: "list" }); }}
      />
      <Toast message={toast} tone={toastTone} description={toastDesc ?? (toast === "แจ้งซ่อมสำเร็จ" ? "สร้างหมายเลขเหตุการณ์เรียบร้อยแล้ว" : undefined)} onClose={closeToast} />
    </AppShell>
  );
}
