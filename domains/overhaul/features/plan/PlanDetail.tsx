"use client";
/** หน้ารายละเอียดแผน — ตาม refinement sprint 09: OH2 / C.5 · S2 (หลังบันทึกแก้ไข) · D.1.2 · S3 (ปุ่ม "ลบแผน") · D.2.2 (ยืนยันลบในหน้า Detail)
 *  เจ้าของงานสั่ง 16 พ.ย. 2569 "ปรับตามหน้าจอ" UAT (maintain-d/overhaul-utility-vehicle/<id>): breadcrumb "หมายเลขแผน …" · ปุ่ม lg "แก้ไขแผน" ·
 *  เอกสารเรียงซ้อนในกล่องเทา · "ยานพาหนะในแผน" แสดงเสมอ (แก้ 16 พ.ย. 2569) · ปุ่มเพิ่ม PO ใต้ตาราง · อะไหล่ในกล่องเทา
 *  คงตาม Figma ที่เคาะแล้ว: ความคืบหน้า % + แถบ · วันเริ่ม/สิ้นสุดสัญญาแยกคอลัมน์ · คำว่า "Purchase Order" (มติ FigJam Section 10) · "ยานพาหนะ" แทน "รถ"
 *  component: Page header · Badge outline (Gray) · Pill outline · Section header · Secondary danger button · Secondary button · File upload item (แสดงอย่างเดียว) */
import { useState, type ReactNode } from "react";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { EmptyState } from "@ui/EmptyState";
import { OutlineBadge } from "@ui/Badge";
import { Icon } from "@ui/Icon";
import { ContentItem as Item, PageHeader, SectionLabel } from "@ui/PageHeader";
import { RowMenu } from "@ui/RowMenu";
import { currency } from "@rules/currency.mjs";
import { VehicleTable } from "../vehicle/VehicleTable";
import type { PlanVehicle } from "../vehicle/types";
import { PriceModal } from "./VehicleModals";
import type { Plan, PlanFile } from "./types";
import { POList } from "../po/POList";
import type { Garage, PurchaseOrder, VehicleJob } from "../po/types";

export interface PlanDetailProps {
  plan: Plan;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onNotInScope: (what: string) => void;
  onOpenVehicle: (plate: string, tab: "info" | "repair") => void;
  /** ระบุ/แก้ไขราคารายคันจากหน้ารายละเอียด (เจ้าของงานสั่ง 16 พ.ย. 2569) — Modal เดียวกับฟอร์มแผน (B.12) */
  onSavePrice: (plate: string, p: { referencePrice: number; overhaulEstimate: number }) => void;
  /** S4–S6 */
  pos: PurchaseOrder[];
  jobs: VehicleJob[];
  garages: Garage[];
  onAddPO: () => void;
  onOpenPO: (id: string) => void;
  onEditPO: (id: string) => void;
  onDeletePO: (id: string) => void;
  /* ลูกค้าเลือกทาง B (29 พ.ย. 2569): เบิกอะไหล่ที่ขั้น 3 อย่างเดียว — หน้าแผนไม่มีปุ่มเบิกอะไหล่ */
  /** ผู้เปิดที่ไม่ใช่ กบค. (CR [Overhaul] หน้าแผนดูอย่างเดียว · ร่าง 16/12/2569) — ไม่ส่ง = กบค. (จัดการได้ตามเดิม)
   *  scope = คนในขอบเขต (ผู้ดูแลเขต · ผู้ใช้ทั่วไป) · participant = คนที่ กบค. เลือก แต่อยู่นอกขอบเขต (มีแถบบอกเหตุผล · ไม่ไฮไลต์แถว เจ้าของงาน 16/12/2569) */
  viewer?: PlanViewer;
}

export interface PlanViewer {
  access: "scope" | "participant";
  /** ยานพาหนะที่ผู้เปิดถูกเลือก (participant) — role เช่น "ผู้ส่งมอบยานพาหนะ" */
  vehicles?: { plate: string; role: string }[];
}


/** `_File upload item base` (จอ OH2 / B.3.4): การ์ด r8 ขอบ gray-300 pad 16 · `_File icon` = Featured icon 36 พื้น gray-100 ไอคอน draft 24 ·
 *  ชื่อไฟล์ 14/600 gray-600 · ขนาด 12 gray-600 · ปุ่ม Tertiary 40 ดาวน์โหลด/ลบ มุมขวาบน */
export function FileRow({ file, onRemove }: { file: PlanFile; onRemove?: () => void }) {
  return (
    <li className="relative flex items-center gap-3 rounded-md border border-gray-300 bg-white p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
        <Icon name="draft" size={24} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col pr-24">
        <span className="truncate text-sm font-semibold text-gray-600">{file.name}</span>
        <span className="text-xs text-gray-600">{file.sizeKb.toLocaleString()} KB</span>
      </div>
      <div className="absolute top-2 right-2 flex">
        <Button variant="tertiary" iconOnly="download" aria-label={`ดาวน์โหลด ${file.name}`} />
        {onRemove && <Button variant="tertiary" iconOnly="delete" aria-label={`ลบไฟล์ ${file.name}`} onClick={onRemove} />}
      </div>
    </li>
  );
}

const DOC_GROUPS = [
  ["principle", "หนังสืออนุมัติหลักการ"],
  ["budget", "เอกสารอนุมัติงบ"],
  ["other", "เอกสารอื่น ๆ"],
] as const;

/** กล่อง "รายละเอียดแผน" — ใช้ร่วม: หน้ารายละเอียดแผน · สรุปปิดงาน (ขั้น 7 / หน้าผู้อนุมัติ · เจ้าของงาน 30 พ.ย. 2569) */
export function PlanInfo({ plan }: { plan: Plan }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg bg-gray-50 p-6 md:grid-cols-2 xl:grid-cols-4">
      <Item label="ชื่อแผน">{plan.name}</Item>
      <Item label="ประจำปีงบประมาณ">{plan.fiscalYear}</Item>
      <Item label="วงเงินงบประมาณ (บาท)">{currency(plan.budget)}</Item>
      {/* จำนวน = ยานพาหนะในแผน (จอ B.7/E.1/E.8 เป็นค่าคงที่ "0 คัน" แม้มี PO แล้ว — ไม่ใช้เป็นสูตร) */}
      <Item label="จำนวนยานพาหนะที่ Overhaul">{`${plan.vehicles.length} คัน`}</Item>
      <Item label="วันที่สร้าง">{plan.createdAt}</Item>
      {/* เจ้าของงานเคาะ 16 พ.ย. 2569: ช่องงบประมาณตามประเภทงบ แบบ AC-S1 + UAT (ไม่ใช้ "เลข WBS (ศูนย์ต้นทุน)" รวมช่องของจอ B.7/G.1)
          ประเภทงบประมาณ แล้วตามด้วยช่องของประเภทนั้น (ป้ายเดียวกับฟอร์ม B.3.2–B.3.6) — แสดงเฉพาะช่องที่มีค่า */}
      <Item label="ประเภทงบประมาณ">{plan.budgetType || "-"}</Item>
      {plan.costCenter && <Item label="ศูนย์ต้นทุน">{plan.costCenter}</Item>}
      {plan.wbs && <Item label="เลข WBS">{plan.wbs}</Item>}
      {plan.network && <Item label="เลขโครงข่าย">{plan.network}</Item>}
      {plan.activity && <Item label="เลขกิจกรรม">{plan.activity}</Item>}
      {plan.orderNo && <Item label="เลขที่ใบสั่ง">{plan.orderNo}</Item>}
      {plan.budgetNote && <Item label="หมายเหตุ">{plan.budgetNote}</Item>}
    </dl>
  );
}

/** เอกสารแผน (กล่องเทา) — ใช้ร่วมเหมือน PlanInfo */
export function PlanDocs({ plan }: { plan: Plan }) {
  /* UAT: กล่องเทา หัวกลุ่มแล้วการ์ดไฟล์เต็มความกว้าง เรียงซ้อน · "เอกสารอื่น ๆ" แสดงเมื่อมีไฟล์ (UAT ไม่มีกลุ่มนี้) */
  return (
    <div className="flex flex-col gap-6 rounded-lg bg-gray-50 p-6 max-md:p-4">
      {DOC_GROUPS.filter(([k]) => k !== "other" || plan.docs.other.length > 0).map(([k, label]) => (
        <div key={k} className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-black">{label}</h3>
          {plan.docs[k].length ? (
            <ul className="flex flex-col gap-2">{plan.docs[k].map((f) => <FileRow key={f.name} file={f} />)}</ul>
          ) : (
            <span className="text-sm text-gray-600">ไม่มีไฟล์</span>
          )}
        </div>
      ))}
    </div>
  );
}

/** ป้ายสถานะบนหัวหน้า = `Badge outline` (ไม่ใช่ pill — เจ้าของงาน 14 พ.ย. 2569 pill มีเฉพาะในตาราง)
 *  รอเลข Purchase Order = Gray · G.1 Brand "รอดำเนินการ" · เสร็จสิ้น = Success */
const BADGE_TONE = { "รอเลข Purchase Order": "gray", รอดำเนินการ: "brand", เสร็จสิ้น: "success" } as const;

export function PlanDetail({ plan, onBack, onEdit, onDelete, onOpenVehicle, onSavePrice, pos, jobs, garages, onAddPO, onOpenPO, onEditPO, onDeletePO, viewer }: PlanDetailProps) {
  const [priceFor, setPriceFor] = useState<PlanVehicle | null>(null);
  /* CR หน้าแผนดูอย่างเดียว: ทุกคนที่ไม่ใช่ กบค. เห็นข้อมูลครบ (OQ-01) · ไม่มีปุ่มแก้ไข · เมนู ⋯ · กด Purchase Order ไม่ได้ (OQ-03) · เปิดเอกสารได้ (OQ-09) */
  const readOnly = !!viewer;
  const mine = new Map((viewer?.access === "participant" ? viewer.vehicles ?? [] : []).map((v) => [v.plate, v.role]));
  const roles = [...new Set(mine.values())];
  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader
        crumbs={readOnly ? undefined /* คนที่ไม่ใช่ กบค. ไม่มีเมนู Overhaul — ไม่มีทางกลับไปรายการแผน */ : [{ label: "จัดการงาน Overhaul", onClick: onBack }, { label: `หมายเลขแผน ${plan.id}` }]}
        title={`หมายเลขแผน ${plan.id}`}
        /* เจ้าของงาน 16 พ.ย. 2569: ป้ายบนหัว = สถานะแผนเสมอ (ยังไม่มี PO = "รอเลข Purchase Order") ไม่ใช้ข้อความ "ยังไม่มี Purchase Order" ของจอ E.1 */
        badge={<OutlineBadge tone={BADGE_TONE[plan.status]}>{plan.status}</OutlineBadge>}
        actions={
          readOnly ? undefined : (
            <>
              <Button variant="secondaryDanger" size="lg" iconLeft="delete" onClick={onDelete}>
                ลบแผน
              </Button>
              <Button variant="secondary" size="lg" iconLeft="stylus" onClick={onEdit}>
                แก้ไขแผน
              </Button>
            </>
          )
        }
      />

      {/* CR AC-04: แถบบอกเหตุผล เฉพาะคนที่ กบค. เลือกแต่อยู่นอกขอบเขต (คนในขอบเขตไม่มีแถบ) · ข้อความร่าง รอ senior-ux-writing ในการ์ด */}
      {mine.size > 0 && (
        <Alert tone="info" title="ดูแผนนี้ได้อย่างเดียว">
          {`คุณเป็น${roles.join(" และ ")}ของยานพาหนะ ${[...mine.keys()].join(" · ")} ในแผนนี้`}
        </Alert>
      )}

      <section className="flex flex-col gap-5">
        <SectionLabel /* Section label (หน้าดูรายละเอียด) */ title="รายละเอียดแผน" />
        <PlanInfo plan={plan} />
      </section>

      <section className="flex flex-col gap-5">
        <SectionLabel /* Section label (หน้าดูรายละเอียด) */ title="เอกสาร" />
        <PlanDocs plan={plan} />
      </section>

      {/* เจ้าของงาน 16 พ.ย. 2569: กดเข้ามาดูแผนต้องเห็นยานพาหนะในแผนเสมอ (เดิมซ่อนเมื่อมี PO ตาม UAT/G.1) */}
      {(
        <section className="flex flex-col gap-5">
          <SectionLabel /* Section label (หน้าดูรายละเอียด) */ title={`ยานพาหนะในแผน (${plan.vehicles.length} คัน)`} />
          {/* EC-46 แผนมียานพาหนะเสมอ (เจ้าของงานเคาะ 16 พ.ย. 2569) — ไม่มี Empty state "ยังไม่มียานพาหนะในแผน" แล้ว */}
            <VehicleTable
              rows={plan.vehicles}
              label="ยานพาหนะในแผน"
              hideProgress /* เจ้าของงาน 16 พ.ย. 2569 */
              action={readOnly ? undefined : (v) => (
                <RowMenu
                  label={`จัดการ ${v.plate}`}
                  items={[
                    { label: "ดูข้อมูลยานพาหนะ", icon: "quick_reference_all", onSelect: () => onOpenVehicle(v.plate, "info") },
                    { label: "ดูข้อมูลการซ่อม", icon: "build", onSelect: () => onOpenVehicle(v.plate, "repair") },
                    { label: "ระบุราคา", icon: "payments", onSelect: () => setPriceFor(v) },
                  ]}
                />
              )}
            />
        </section>
      )}

      <section className="flex flex-col gap-5">
        <SectionLabel /* Section label (หน้าดูรายละเอียด) · UAT ไม่มีจำนวนในหัว */ title="Purchase Order" />
        {pos.length === 0 ? (
          /* T19 empty state แบบมีภาพประกอบ (Empty state/Data empty) · E.1 */
          <EmptyState
            kind="data-empty"
            title="ยังไม่มี Purchase Order"
            description={readOnly ? undefined : "เพิ่ม Purchase Order เพื่อเลือกยานพาหนะที่จะเข้า Overhaul และเริ่มงานรายคัน"}
            action={
              readOnly ? undefined : (
                <Button iconLeft="add" onClick={onAddPO}>
                  เพิ่ม Purchase Order
                </Button>
              )
            }
          />
        ) : (
          <>
            <POList pos={pos} jobs={jobs} garages={garages} onOpen={onOpenPO} onEdit={onEditPO} onDelete={onDeletePO} readOnly={readOnly} />
            {/* UAT: ปุ่มเพิ่มอยู่ใต้ตาราง ชิดซ้าย (Secondary lg) แทน Tertiary brand ที่หัว section ของจอ F.1.1 */}
            {!readOnly && <div>
              <Button variant="secondary" size="lg" iconLeft="add" onClick={onAddPO}>
                เพิ่ม Purchase Order
              </Button>
            </div>}
          </>
        )}
      </section>

      <PriceModal
        vehicle={priceFor}
        onClose={() => setPriceFor(null)}
        onSave={(pr) => {
          if (priceFor) onSavePrice(priceFor.plate, pr);
          setPriceFor(null);
        }}
      />
    </div>
  );
}
