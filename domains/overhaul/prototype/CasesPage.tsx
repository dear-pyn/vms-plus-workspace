"use client";
/** Overview (#/cases · เดิมชื่อ "สารบัญเคส" — เจ้าของงาน 23 พ.ย. 2569 เปลี่ยนเป็น Overview) — เครื่องมือต้นแบบ ไม่ใช่หน้าของระบบจริง (เจ้าของงานขอ 17 พ.ย. 2569 "มีวิธีไหนที่จะดูทุกเคสได้บ้าง" → แบบที่ 1)
 *  ลิสต์ทุกสถานะของงานรายคัน (แผนเคสทดสอบ ORZ6999999 · PO-699999 ยานพาหนะ 1 คันต่อ 1 สถานะ) + มุมหน่วยงาน + หน้าแผน/PO
 *  ปุ่ม "รีเซ็ตข้อมูลต้นแบบ" ล้าง localStorage กลับเป็นข้อมูลตั้งต้น (เล่นไปแล้วงานเลื่อนขั้น เคสเดิมจะหาย)
 *  19 พ.ย. 2569: ปุ่ม "สร้างเคสทดสอบชุดใหม่" เพิ่มชุดเคสลง localStorage เครื่องนี้ (ไม่ขึ้นข้อมูลกลาง) · ลิงก์ในตารางชี้ชุดล่าสุด
 *    ไม่มีชุดของเครื่องนี้ → ชี้ชุดตั้งต้นในข้อมูลกลาง (PO-699999) แบบเดิม
 *  component: Page header + Secondary button · Section header · Table + Pill (สถานะในตาราง) · Alert Info */
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { PageHeader, SectionHeader } from "@ui/PageHeader";
import { DataTable, Td, Th } from "@ui/Table";
import { JOB_STATUS, type VehicleJob } from "../features/po/types";
import { CASES, CASE_PLAN_ID, CASE_PO_ID, isMockPlanId, mockPoOf } from "../mock/cases";
import { resetPrototypeData } from "./usePrototypeData";

type Link = { group: string; title: string; href: string; status?: VehicleJob["code"]; note?: string };

export function CasesPage({ jobs, mockPlanIds, onAddMock, onClearMock }: { jobs: VehicleJob[]; /** แผนชุดเคสทดสอบของเครื่องนี้ */ mockPlanIds: string[]; onAddMock: () => void; onClearMock: () => void }) {
  const latestMock = [...mockPlanIds].filter(isMockPlanId).sort().at(-1);
  const CASE_PLAN = latestMock ?? CASE_PLAN_ID;
  const CASE_PO = latestMock ? mockPoOf(latestMock) : CASE_PO_ID;
  const caseJobs = jobs.filter((j) => j.poId === CASE_PO);
  const again = latestMock ? "กดสร้างเคสทดสอบชุดใหม่" : "กดสร้างเคสทดสอบชุดใหม่ หรือรีเซ็ต";
  const enc = (s: string) => encodeURIComponent(s);
  const rows: Link[] = CASES.map((c, i) => {
    const j = caseJobs[i];
    const moved = j && j.code !== c.code;
    return {
      group: c.group,
      title: c.title,
      href: j ? `#/job/${CASE_PO}/${enc(j.plate)}` : "",
      status: j?.code,
      note: !j ? `ไม่มีในข้อมูลตอนนี้ — ${again}` : moved ? `เลื่อนเป็น "${JOB_STATUS[j.code].label}" แล้ว — ${again}` : j.plate,
    };
  });
  const wait1 = caseJobs.find((j) => j.code === "V2");
  const wait5 = caseJobs.find((j) => j.code === "V8");
  const waitAp = caseJobs.find((j) => j.code === "V10.3");
  rows.push(
    { group: "มุมหน่วยงานเจ้าของยานพาหนะ", title: "รายการรอตอบรับนัดหมาย (เมนูตอบรับนัดหมาย)", href: "#/agency" },
    { group: "มุมผู้อนุมัติปิดงาน", title: "รายการรออนุมัติปิดงาน (เมนูอนุมัติปิดงาน)", href: "#/approval" },
    { group: "มุมผู้อนุมัติปิดงาน", title: "อนุมัติ / ส่งกลับแก้ไข", href: waitAp ? `#/approval/job/${CASE_PO}/${enc(waitAp.plate)}` : "", note: waitAp ? waitAp.plate : `ไม่มีงานรออนุมัติ — ${again}` },
    { group: "มุมหน่วยงานเจ้าของยานพาหนะ", title: "ตอบรับ/ปฏิเสธ นัดนำยานพาหนะเข้าอู่", href: wait1 ? `#/agency/job/${CASE_PO}/${enc(wait1.plate)}` : "", note: wait1 ? wait1.plate : `ไม่มีงานรอตอบรับ — ${again}` },
    { group: "มุมหน่วยงานเจ้าของยานพาหนะ", title: "ตอบรับ/ปฏิเสธ นัดรับยานพาหนะ", href: wait5 ? `#/agency/job/${CASE_PO}/${enc(wait5.plate)}` : "", note: wait5 ? wait5.plate : `ไม่มีงานรอตอบรับ — ${again}` },
    { group: "แผน / Purchase Order", title: "Dashboard ระดับแผน (CI VMS Plus)", href: "#/dashboard" },
    { group: "แผน / Purchase Order", title: "Dashboard ระดับยานพาหนะ (CI VMS Plus)", href: "#/dashboard/vehicles" },
    { group: "แผน / Purchase Order", title: "รายการแผน Overhaul", href: "#/" },
    { group: "แผน / Purchase Order", title: "แท็บยานพาหนะที่ Overhaul", href: "#/vehicles" } /* อยู่ข้างรายการแผน (17 พ.ย. 2569) */,
    { group: "แผน / Purchase Order", title: "สร้างแผน Overhaul", href: "#/new" },
    { group: "แผน / Purchase Order", title: "รายละเอียดแผน — ยังไม่มี Purchase Order", href: "#/plan/ORZ7000011" },
    { group: "แผน / Purchase Order", title: "รายละเอียดแผน — มี Purchase Order", href: `#/plan/${CASE_PLAN}` },
    { group: "แผน / Purchase Order", title: "รายละเอียด Purchase Order (ทุกสถานะในตารางเดียว)", href: `#/plan/${CASE_PLAN}/po/${CASE_PO}` },
    /* แผนที่ยังไม่มี PO = มียานพาหนะว่างให้เลือก (แผนเคสทดสอบอยู่ใน PO ครบแล้ว เลือกไม่ได้) */
    { group: "แผน / Purchase Order", title: "เพิ่ม Purchase Order", href: "#/plan/ORZ7000011/po/new" },
  );
  /* เรียงตามลำดับการใช้งาน (เจ้าของงาน 17 พ.ย. 2569 "หน้าจัดการต้องมาก่อน"): แผน/PO → งานรายคันขั้น 1–7 → มุมหน่วยงาน */
  const PLAN = "แผน / Purchase Order";
  const AGENCY = "มุมหน่วยงานเจ้าของยานพาหนะ";
  const steps = [...new Set(rows.map((r) => r.group))].filter((g) => g !== PLAN && g !== AGENCY);
  const APPROVER = "มุมผู้อนุมัติปิดงาน";
  const groups = [PLAN, ...steps.filter((g) => g !== APPROVER), AGENCY, APPROVER];

  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader
        crumbs={[{ label: "Overview (ต้นแบบ)" }]}
        title="Overview"
        subtitle={`Overhaul v2 · อัปเดต 26 พ.ย. 2569 · ${latestMock
          ? `เครื่องมือของต้นแบบ · กำลังใช้ชุดเคสทดสอบ ${CASE_PLAN} ที่เก็บเฉพาะเครื่องนี้ กดอะไรในชุดนี้ไม่ขึ้นข้อมูลกลาง`
          : "เครื่องมือของต้นแบบ · ตอนนี้ชี้ชุดเคสในข้อมูลกลาง (ทุกคนเห็น) กด สร้างเคสทดสอบชุดใหม่ เพื่อทดสอบเฉพาะเครื่องนี้"}`}
        actions={
          <>
            <Button variant="secondary" iconLeft="inventory_2" onClick={() => { window.location.hash = "#/reserve"; }}>คลังสำรอง</Button>
            {mockPlanIds.length > 0 && (
              <Button variant="tertiaryDanger" iconLeft="delete" onClick={onClearMock}>
                ล้างเคสทดสอบ ({mockPlanIds.length} ชุด)
              </Button>
            )}
            <Button variant="secondary" iconLeft="restart_alt" onClick={() => resetPrototypeData()}>
              รีเซ็ตข้อมูลต้นแบบ
            </Button>
            <Button iconLeft="add" onClick={onAddMock}>
              สร้างเคสทดสอบชุดใหม่
            </Button>
          </>
        }
      />
      {groups.map((g) => (
        <section key={g} className="flex flex-col gap-4">
          <SectionHeader title={g} />
          <DataTable label={g} striped>
            <thead>
              <tr>
                <Th>เคส</Th>
                <Th className="w-56">สถานะตอนนี้</Th>
                <Th className="w-80">ยานพาหนะ / หมายเหตุ</Th>
                <Th className="w-28"><span className="sr-only">เปิด</span></Th>
              </tr>
            </thead>
            <tbody>
              {rows.filter((r) => r.group === g).map((r) => (
                <tr key={r.title}>
                  <Td className="whitespace-normal">{r.title}</Td>
                  <Td>{r.status ? <Pill tone={JOB_STATUS[r.status].tone}>{JOB_STATUS[r.status].label}</Pill> : "—"}</Td>
                  <Td className="whitespace-normal text-gray-600">{r.note ?? "—"}</Td>
                  <Td>
                    {r.href ? (
                      <Button variant="tertiaryBrand" iconRight="arrow_forward" onClick={() => (window.location.hash = r.href.slice(1))}>
                        เปิด
                      </Button>
                    ) : (
                      "—"
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </section>
      ))}
    </div>
  );
}
