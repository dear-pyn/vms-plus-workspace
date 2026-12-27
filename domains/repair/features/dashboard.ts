/** ตรรกะ Dashboard งานซ่อม (RS-11 · MTD-1254 · OQ-R1) — pure ไม่ผูก UI/mock (ให้ node test อ่านได้) · ตัวชี้วัดลอกจาก Dashboard Overhaul ยังไม่เคาะ
 *  ภาค/เขตเป็นค่าสมมติของต้นแบบ (ระบบจริงต้องมาจากข้อมูลหน่วยงาน กฟภ.) */
export interface DashJob { id: string; status: string; createdAt: string; updatedAt: string; plate: string }
export interface DashFilter { region?: string; district?: string; unit?: string; from?: string; to?: string }

export const EXPORT_TOAST = "กำลังเตรียมไฟล์";
export const EXPORT_TOAST_DESC = "ระบบจะแจ้งเมื่อพร้อมดาวน์โหลด";
export const EMPTY_TITLE = "ไม่พบข้อมูลในช่วงที่เลือก";
export const EMPTY_DESC = "เปลี่ยนตัวกรองแล้วลองอีกครั้ง";

const DOING = new Set(["repair_in_progress", "found_additional_symptoms", "ready_to_proceed", "repair_finished", "self_repair_in_progress", "waiting_origin_confirm_pickup", "waiting_med_reschedule_return", "waiting_med_post_repair_inspection", "waiting_med_closing_report", "waiting_closing_approval"]);
const STOPPED = new Set(["cancelled", "not_approved"]);
/** กลุ่มสถานะ: รอดำเนินการ · กำลังซ่อม · ปิดงาน · ยกเลิก/ไม่อนุมัติ */
export const GROUPS = [
  { id: "waiting", label: "รอดำเนินการ" }, { id: "doing", label: "กำลังซ่อม" }, { id: "closed", label: "ปิดงาน" }, { id: "stopped", label: "ยกเลิก/ไม่อนุมัติ" },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];
export const groupOf = (status: string): GroupId => (status === "job_closed" ? "closed" : STOPPED.has(status) ? "stopped" : DOING.has(status) ? "doing" : "waiting");
export const statusGroups = (jobs: Pick<DashJob, "status">[]) => GROUPS.map((g) => ({ ...g, count: jobs.filter((j) => groupOf(j.status) === g.id).length }));

export const regionOf = (unit: string) => (unit.startsWith("กฟน") ? "ภาคเหนือ" : unit.startsWith("กฟฉ") ? "ภาคตะวันออกเฉียงเหนือ" : unit.startsWith("กฟก") ? "ภาคกลาง" : unit.startsWith("กฟต") ? "ภาคใต้" : "ส่วนกลาง");
export const districtOf = (unit: string) => unit.match(/เขต\s*(\d+)/)?.[0] ?? (unit.match(/\.(\d+)$/) ? `เขต ${unit.match(/\.(\d+)$/)![1]}` : "-");

const dkey = (d: string) => d.split("/").reverse().join("");
const toDate = (d: string) => { const [dd, mm, yy] = d.split("/").map(Number); return Date.UTC(yy - 543, mm - 1, dd); };
export function filterJobs<J extends DashJob>(jobs: J[], f: DashFilter, unitOf: (plate: string) => string): J[] {
  return jobs.filter((j) => {
    const u = unitOf(j.plate);
    if (f.unit && u !== f.unit) return false;
    if (f.region && regionOf(u) !== f.region) return false;
    if (f.district && districtOf(u) !== f.district) return false;
    if (f.from && dkey(j.createdAt) < dkey(f.from)) return false;
    if (f.to && dkey(j.createdAt) > dkey(f.to)) return false;
    return true;
  });
}
/** จำนวนใบแจ้งซ่อมรายเดือน (ตามวันที่แจ้ง) เรียงตามเดือน */
export function monthly(jobs: Pick<DashJob, "createdAt">[]): { key: string; label: string; count: number }[] {
  const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const m = new Map<string, number>();
  for (const j of jobs) { const [, mm, yy] = j.createdAt.split("/"); const k = `${yy}-${mm}`; m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, count]) => ({ key, label: `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4).slice(2)}`, count }));
}
/** เวลาเฉลี่ยจากแจ้งซ่อมถึงปิดงาน (วัน) · ไม่มีงานปิด = null */
export function avgCloseDays(jobs: Pick<DashJob, "status" | "createdAt" | "updatedAt">[]): number | null {
  const d = jobs.filter((j) => j.status === "job_closed").map((j) => Math.round((toDate(j.updatedAt) - toDate(j.createdAt)) / 86400000));
  return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : null;
}
/** ค่าใช้จ่ายรวมต่อกลุ่ม (หน่วยงาน/ประเภทยานพาหนะ) */
export function costBy(jobs: Pick<DashJob, "plate" | "id">[], keyOf: (plate: string) => string, costOf: (j: Pick<DashJob, "plate" | "id">) => number): { key: string; count: number; total: number }[] {
  const m = new Map<string, { key: string; count: number; total: number }>();
  for (const j of jobs) { const k = keyOf(j.plate); const r = m.get(k) ?? { key: k, count: 0, total: 0 }; r.count += 1; r.total += costOf(j); m.set(k, r); }
  return [...m.values()].sort((a, b) => b.total - a.total || a.key.localeCompare(b.key));
}
