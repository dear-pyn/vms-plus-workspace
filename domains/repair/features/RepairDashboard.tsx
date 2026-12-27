"use client";
/** RS-11 · ภาพรวมงานซ่อม (Dashboard) — ตัวชี้วัด/ตัวกรอง/ส่งออกลอกแนวจาก Dashboard Overhaul (ยังไม่เคาะ OQ-R1 → ป้าย "เพิ่มใหม่ · รอยืนยัน")
 *  ส่งออก Excel/PDF = งานเบื้องหลัง: ต้นแบบแสดง toast "กำลังเตรียมไฟล์" เท่านั้น (ไม่สร้างไฟล์จริง) · ไม่มีข้อมูลในตัวกรอง = หน้าว่าง
 *  ข้อความ toast: "กำลังเตรียมไฟล์ ระบบจะแจ้งเมื่อพร้อมดาวน์โหลด" (EXPORT_TOAST + EXPORT_TOAST_DESC ใน dashboard.ts)
 *  หน้าว่าง: "ไม่พบข้อมูลในช่วงที่เลือก" / "เปลี่ยนตัวกรองแล้วลองอีกครั้ง" (EMPTY_TITLE · EMPTY_DESC ใน dashboard.ts)
 *  RS-16: แผง "ยานพาหนะที่ถูกเสนอ" (เสนอเข้าแผน Overhaul / เสนอจำหน่าย จากรายการค่าซ่อมเกิน 30%) */
import { useMemo, useState, type ReactNode } from "react";
import { currency } from "@rules/currency.mjs";
import { Button } from "@ui/Button";
import { Pill } from "@ui/Badge";
import { DateRangeField } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { PageHeader } from "@ui/PageHeader";
import { SelectField } from "@ui/SelectField";
import { CellStack, DataTable, Td, Th } from "@ui/Table";
import { VEHICLES, vehicleOf } from "../mock/data";
import { costRatio, proposedVehicles, PROPOSAL_BADGE, type RepairJob } from "./model";
import { avgCloseDays, costBy, districtOf, filterJobs, monthly, regionOf, statusGroups, EMPTY_DESC, EMPTY_TITLE, EXPORT_TOAST, EXPORT_TOAST_DESC } from "./dashboard";
import { jobCost } from "./parts";
import { AddedTag } from "./ui";

const n = (v: number) => v.toLocaleString("en-US");
const unitOf = (plate: string) => vehicleOf(plate)?.unit ?? "-";
const uniq = (xs: string[]) => [...new Set(xs)].sort();
const opts = (xs: string[], all: string) => [{ value: "", label: all }, ...xs.map((x) => ({ value: x, label: x }))];

function Panel({ title, subtitle, children }: { title: ReactNode; subtitle?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6 max-md:p-4">
      <header className="flex flex-col gap-1"><h2 className="text-lg font-semibold text-gray-900">{title}</h2>{subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}</header>
      {children}
    </section>
  );
}
function Metric({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-gray-300 bg-gray-50 px-4 py-5">
      <span className="text-md font-semibold text-black">{label}</span>
      <p className="flex flex-wrap items-baseline gap-1.5"><strong className="text-title leading-tight font-semibold text-black tabular-nums">{value}</strong>{unit && <span className="text-sm text-gray-600">{unit}</span>}</p>
      {sub && <span className="text-xs text-gray-600">{sub}</span>}
    </div>
  );
}

export function RepairDashboard({ jobs, onList, onOpen, onToast }: { jobs: RepairJob[]; onList: () => void; onOpen: (id: string) => void; onToast: (message: string, description?: string) => void }) {
  const [f, setF] = useState({ region: "", district: "", unit: "", from: "", to: "" });
  const units = uniq(VEHICLES.map((v) => v.unit));
  const rows = useMemo(() => filterJobs(jobs, f, unitOf), [jobs, f]);
  const groups = statusGroups(rows);
  const months = monthly(rows);
  const maxM = Math.max(1, ...months.map((m) => m.count));
  const avg = avgCloseDays(rows);
  const byUnit = costBy(rows, unitOf, (j) => jobCost(jobs.find((x) => x.id === j.id)!).cost);
  const pctOf = (j: { id: string }) => { const full = jobs.find((x) => x.id === j.id)!; return costRatio(jobCost(full).cost, vehicleOf(full.plate).assetValue).pct; };
  const proposed = proposedVehicles(rows, pctOf);
  const total = byUnit.reduce((t, r) => t + r.total, 0);
  const exportFile = () => onToast(EXPORT_TOAST, EXPORT_TOAST_DESC);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });

  return (
    <div className="flex flex-col gap-6 p-8 max-md:p-4">
      <PageHeader
        crumbs={[{ label: "จัดการงานซ่อม", onClick: onList }, { label: "ภาพรวมงานซ่อม" }]}
        title="ภาพรวมงานซ่อม"
        badge={<AddedTag />}
        subtitle="จำนวนใบแจ้งซ่อม สถานะ ค่าใช้จ่าย และยานพาหนะที่ถูกเสนอ แยกตามภาค เขต และหน่วยงาน · ตัวชี้วัดรอยืนยัน (OQ-R1)"
        actions={<div className="flex gap-2"><Button variant="secondary" iconLeft="table_view" disabled={!rows.length} onClick={exportFile}>ส่งออก Excel</Button><Button variant="secondary" iconLeft="picture_as_pdf" disabled={!rows.length} onClick={exportFile}>ส่งออก PDF</Button></div>}
      />
      <section aria-label="ตัวกรอง" className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6 max-md:p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SelectField label="ภาค" value={f.region} onChange={(e) => set({ region: e.target.value })} options={opts(uniq(units.map(regionOf)), "ทุกภาค")} />
          <SelectField label="เขต" value={f.district} onChange={(e) => set({ district: e.target.value })} options={opts(uniq(units.map(districtOf).filter((x) => x !== "-")), "ทุกเขต")} />
          <SelectField label="หน่วยงาน" value={f.unit} onChange={(e) => set({ unit: e.target.value })} options={opts(units, "ทุกหน่วยงาน")} />
          <DateRangeField label="วันที่แจ้งซ่อม" placeholder="เลือกช่วงวันที่" from={f.from} to={f.to} onChange={(from, to) => set({ from, to })} />
        </div>
        <div><Button variant="tertiary" iconLeft="restart_alt" onClick={() => setF({ region: "", district: "", unit: "", from: "", to: "" })}>ล้างตัวกรอง</Button></div>
      </section>

      {!rows.length ? (
        <EmptyState kind="data-empty" title={EMPTY_TITLE} description={EMPTY_DESC} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="ใบแจ้งซ่อมทั้งหมด" value={n(rows.length)} unit="ใบ" />
            {groups.map((g) => <Metric key={g.id} label={g.label} value={n(g.count)} unit="ใบ" />).slice(0, 3)}
            <Metric label="เวลาเฉลี่ยจนปิดงาน" value={avg === null ? "—" : n(avg)} unit={avg === null ? undefined : "วัน"} sub={avg === null ? "ยังไม่มีใบที่ปิดงาน" : "จากวันแจ้งซ่อมถึงวันปิดงาน"} />
            <Metric label="ยกเลิก/ไม่อนุมัติ" value={n(groups[3].count)} unit="ใบ" />
            <Metric label="ค่าใช้จ่ายรวม" value={currency(total)} unit="บาท" sub="ค่าอะไหล่/ค่าซ่อมตามขั้นของแต่ละใบ" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="ใบแจ้งซ่อมรายเดือน" subtitle="ตามวันที่แจ้งซ่อม">
              <ul className="flex flex-col gap-2" aria-label="กราฟแท่งรายเดือน">
                {months.map((m) => (
                  <li key={m.key} className="flex items-center gap-3 text-sm"><span className="w-16 shrink-0 text-gray-700">{m.label}</span><span aria-hidden className="h-4 rounded-xs bg-brand-700" style={{ width: `${(m.count / maxM) * 100}%` }} /><strong className="tabular-nums">{n(m.count)}</strong></li>
                ))}
              </ul>
            </Panel>
            <Panel title="ค่าใช้จ่ายแยกตามหน่วยงาน">
              <DataTable label="ค่าใช้จ่ายแยกตามหน่วยงาน">
                <thead><tr><Th>หน่วยงาน</Th><Th className="text-right">ใบ</Th><Th className="text-right">ค่าใช้จ่าย (บาท)</Th></tr></thead>
                <tbody>{byUnit.map((r) => <tr key={r.key}><Td className="max-w-64 truncate">{r.key}</Td><Td className="text-right tabular-nums">{n(r.count)}</Td><Td className="text-right tabular-nums">{currency(r.total)}</Td></tr>)}</tbody>
              </DataTable>
            </Panel>
          </div>
          <Panel title={<span className="flex items-center gap-2">ยานพาหนะที่ถูกเสนอ <AddedTag /></span>} subtitle="เสนอจากรายการค่าซ่อมเกิน 30% ของราคาที่ได้มา · ส่งต่อไปแผน Overhaul หรือจำหน่าย (ปลายทางรอยืนยัน OQ-C3)">
            {proposed.length === 0 ? (
              <p className="text-sm text-gray-600">ยังไม่มียานพาหนะที่ถูกเสนอ</p>
            ) : (
              <DataTable label="ยานพาหนะที่ถูกเสนอ">
                <thead><tr><Th>ทะเบียน</Th><Th>ปลายทางที่เสนอ</Th><Th>ที่มา</Th><Th>วันที่เสนอ</Th><Th><span className="sr-only">ดู</span></Th></tr></thead>
                <tbody>
                  {proposed.map((p) => (
                    <tr key={p.plate}>
                      <Td className="font-semibold">{p.plate}</Td>
                      <Td><Pill tone={p.kind === "overhaul" ? "brand" : "warning"}>{PROPOSAL_BADGE[p.kind]}</Pill></Td>
                      <Td><CellStack main={p.text} /></Td>
                      <Td>{p.at.split(" ")[0]}</Td>
                      <Td><Button variant="tertiary" iconOnly="quick_reference_all" aria-label={`ดูใบแจ้งซ่อม ${p.jobNo}`} onClick={() => onOpen(p.jobId)} /></Td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Panel>
          <p className="text-center text-xs text-gray-500">ข้อมูลจำลองสำหรับต้นแบบ · ภาค/เขตเป็นค่าสมมติจากชื่อหน่วยงาน</p>
        </>
      )}
    </div>
  );
}
