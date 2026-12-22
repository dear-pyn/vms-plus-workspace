"use client";
/** ขั้น 1 การนำยานพาหนะเข้าอู่ (S7 · จอ OH2 / H.1–H.7) และขั้น 5 นัดรับยานพาหนะ (S13 · N.1–N.5) — ฟอร์มเดียวกัน ต่างแค่คำ
 *  component: Section header · Text input (วันที่) · Input dropdown พิมพ์ค้น (ผู้ประสานงาน — Dropdown list item มีข้อความรอง "ตำแหน่ง · เบอร์") ·
 *    Text input State=Readonly (เบอร์ผู้ประสานงาน · ข้อมูลอู่จาก Purchase Order) · Alert Info/Warning/Success · Content item row ·
 *    Secondary button lg "ย้อนกลับ" · Primary button lg "ยืนยัน" (16 พ.ย. 2569: ตัดปุ่ม "ข้ามขั้นตอน" · เดิม "ยืนยันนัดหมาย")
 *  FigJam Section 11/15: ขั้น 1 ข้ามได้ (ยานพาหนะอยู่อู่แล้ว) · ขั้น 5 เพิ่มหมายเหตุ · ข้อความ toast จาก 16-overhaul-toast-notification.md ข้อ 13–16
 *  เจ้าของงานสั่ง 16 พ.ย. 2569: ขั้น 1 (ยังไม่ส่งนัด) มี Radio text card ให้เลือก "นัดหมาย" / "นำยานพาหนะเข้า" ใต้ "รายละเอียดการนัดหมาย" แทนปุ่ม "ข้ามขั้นตอน"
 *    นัดหมาย (ค่าตั้งต้น) = ฟอร์มนัดเดิม · นำยานพาหนะเข้า = ซ่อนช่องนัด · ปุ่มหลัก "ยืนยัน" → ไปขั้นตรวจรับยานพาหนะทันที (ไม่มี Modal ยืนยัน) (onSkip เดิม) */
import { usePrototypeFill } from "../../prototype/MockTools";
import { mockDate } from "../../prototype/fixtures";
import { useMemo, useState, type ReactNode } from "react";
import { Alert } from "@ui/Alert";
import { Button } from "@ui/Button";
import { Combobox } from "@ui/Combobox";
import { DateField, DateRangeField, formatThaiDate, parseThaiDate } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { RadioCard } from "@ui/RadioCard";
import { SectionHeader, ContentItem } from "@ui/PageHeader";
import { TextField } from "@ui/TextField";
import { useLeaveGuard } from "../shared/useLeaveGuard";
import type { Appointment, DirectIntake, Garage, Staff } from "../po/types";
import { RECEIVER_INFO } from "../shared/messages";
import { PHONE_ERROR, checkOptionalPhone, displayPhone, needsManualPhone } from "../shared/phone";
import { PERSON_SEARCH_PLACEHOLDER, defaultGiverId, giverOptions, personOption, receiverOptions } from "./intake";

const WORD = {
  1: { section: "นัดหมายนำยานพาหนะเข้าอู่", from: "นำยานพาหนะเข้าตั้งแต่วันที่", range: "ช่วงเวลาที่นำยานพาหนะเข้า" /* 18 พ.ย. 2569: ให้ตรงป้ายในฟอร์ม (L.range) */, garage: "ชื่ออู่" },
  5: { section: "นัดหมายรับยานพาหนะ", from: "นัดรับยานพาหนะตั้งแต่วันที่", range: "ช่วงเวลาที่นัดรับยานพาหนะ", garage: "ชื่ออู่ (ค่าตั้งต้นจาก Purchase Order)" },
} as const;

const ROW_COLS = { 2: "grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2", 3: "grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3", 4: "grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-4" } as const;
export function Row({ items, cols = 4 }: { items: Array<[string, ReactNode]>; cols?: 2 | 3 | 4 }) {
  return (
    <div className={ROW_COLS[cols]}>
      {items.map(([k, v]) => (
        /* Content item row (H.1): หัว 16/600 ดำ · ค่า 16/400 — ของกลาง ContentItem */
        <ContentItem key={k} label={k}>
          {v || "—"}
        </ContentItem>
      ))}
    </div>
  );
}

export function StepAppointment({
  kind, appt, rejected, garage, staff, vehicleAgency, readOnly, past, canRevise, onNext, onBack, onSubmit, onSkip, onSimulateReply,
}: {
  /** หน่วยงานดูทะเบียนของยานพาหนะ — กรองรายชื่อผู้ส่งมอบขั้น 1 (D1 · กฟภ. 18 ธ.ค. 2569) · ผู้รับมอบขั้น 5 ไม่กรอง */
  vehicleAgency?: string;
  /** A7 (เจ้าของงาน 22/12/2569): หน่วยงานตอบรับแล้วแต่ยังไม่เริ่มตรวจรับ (ขั้น 2) → ขั้น 1 มีปุ่ม "แก้ไข" (ไม่เห็นด้วยกับวันที่เลือก เลือกช่วงใหม่แล้วส่งนัดใหม่) และ "ถัดไป" */
  canRevise?: boolean;
  onNext?: () => void;
  kind: 1 | 5;
  appt?: Appointment;
  /** หน่วยงานปฏิเสธ (V3 / V9) */
  rejected?: boolean;
  garage?: Garage;
  staff: Staff[];
  /** อ่านอย่างเดียว (ขั้นที่ผ่านไปแล้ว หรือมุมมองดูอย่างเดียวของหน่วยงาน S17) */
  readOnly?: boolean;
  /** ย้อนกลับมาดูขั้นที่ผ่านไปแล้ว — ใช้หน้าตาแบบ UAT (รายละเอียดการนัดหมาย) */
  past?: boolean;
  onBack: () => void;
  onSubmit: (a: Appointment) => Promise<boolean>;
  /** ขั้น 1 เลือก "นำยานพาหนะเข้า" — ส่งวันที่ · เลขไมล์ปัจจุบัน · ผู้ประสานงาน (กบค.) */
  onSkip: (d: DirectIntake) => void;
  /** ต้นแบบเท่านั้น: จำลองหน่วยงานตอบกลับ (ฝั่งหน่วยงานคือ scene R / S16) */
  onSimulateReply?: (accepted: boolean) => void;
}) {
  const w = WORD[kind];
  const defaultCoordinatorId = kind === 1 ? defaultGiverId(staff, vehicleAgency) ?? "" : "";
  /* เจ้าของงาน 16 พ.ย. 2569 (ภาพ UAT): ยังไม่ส่ง / ถูกปฏิเสธ = ฟอร์มกรอกได้ ค่าตั้งต้นจากนัดเดิม ·
     ส่งนัดแล้วรอตอบรับ = หน้ารอตอบกลับ (กด "แก้ไขนัดหมาย" แล้วเป็นฟอร์ม) · ตอบรับแล้ว / ย้อนดู / มุมมองดูอย่างเดียว = อ่านอย่างเดียว */
  const waiting = !!appt && !appt.reply && !rejected;
  const [editMode, setEditMode] = useState(false);
  const revising = !!canRevise && !!appt?.reply?.accepted && editMode;
  const editing = revising || (!past && !readOnly && !appt?.reply?.accepted && (!waiting || editMode));
  const init = useMemo(() => ({ from: appt?.from ?? "", to: appt?.to ?? "", coordinatorId: appt?.coordinatorId ?? defaultCoordinatorId, coordinatorPhone: appt?.coordinatorPhone ?? "", note: appt?.note ?? "" }), [appt, defaultCoordinatorId]);
  const [f, setF] = useState(init);
  const [err, setErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  /** ยังไม่ส่งนัด: เลือกได้ว่าจะนัดหมาย หรือไม่มีการนัดหมาย — ขั้น 1 และขั้น 5 (เจ้าของงาน 16 พ.ย. 2569: ขั้น 5 เหมือนขั้น 1 · ไม่ใช่การข้ามขั้น แต่เป็นอีกวิธี — แทน D-N1) */
  /* เจ้าของงาน 25 พ.ย. 2569 "กดแก้ไขนัดหมายแล้วต้องแก้ไขได้หมด ยกเว้นเค้าตอบรับแล้ว": เปลี่ยนเป็นไม่มีการนัดหมายได้จนกว่าหน่วยงานตอบรับ */
  const canDirect = !appt?.reply?.accepted;
  /* ภาพเจ้าของงาน 16 พ.ย. 2569: เปิดหน้ามายังไม่เลือก — ปุ่ม "ยืนยัน" ปิดจนกว่าจะเลือก · ส่งนัดแล้ว = "นัดหมาย" เลือกไว้ */
  const [mode, setMode] = useState<"" | "appt" | "direct">(appt ? "appt" : "");
  const direct = canDirect && mode === "direct";
  const [dx, setDx] = useState({ date: "" });
  /** เปลี่ยนรูปแบบ = ล้างค่าเก่าทั้งหมด (วันที่ · ผู้ประสานงาน · error) — เจ้าของงาน 16 พ.ย. 2569 */
  const pickMode = (m: "appt" | "direct") => {
    if (m === mode) return;
    setMode(m);
    /* กลับมา "นัดหมาย" ระหว่างแก้ไขนัดเดิม = คืนค่านัดที่ส่งไว้ */
    setF(m === "appt" && appt ? init : { from: "", to: "", coordinatorId: defaultCoordinatorId, coordinatorPhone: "", note: "" });
    setDx({ date: "" });
    setErr({});
  };
  usePrototypeFill((preset) => {
    const coordinatorId = (kind === 1 ? defaultGiverId(staff, vehicleAgency) : staff.find((s) => s.unit === "กบค.")?.id) || "";
    setErr({});
    if (direct) {
      setDx({ date: preset === "error" ? "99/99/2569" : mockDate() });
      setF((x) => ({ ...x, coordinatorId: preset === "missing" ? "" : coordinatorId }));
    } else {
      if (!mode) setMode("appt"); // ยังไม่เลือกรูปแบบ → Mock เลือก "นัดหมาย" ให้ (17 พ.ย. 2569)
      setF({ from: mockDate(), to: mockDate(), coordinatorId: preset === "missing" ? "" : coordinatorId, coordinatorPhone: "", note: preset === "error" ? "error — ทดสอบบันทึกไม่สำเร็จ" : "ข้อมูลนัดหมายจำลอง" });
    }
  }, editing && !saving);
  const dayWord = kind === 1 ? "วันที่นำยานพาหนะเข้า" : "วันที่ส่งมอบยานพาหนะคืน";
  function checkDirect(x = dx): string {
    if (!x.date) return `กรุณาเลือก${dayWord}`;
    const d = parseThaiDate(x.date);
    if (!d) return "กรุณาระบุวันที่ให้ถูกต้อง (วว/ดด/ปปปป)";
    return d > new Date() ? `${dayWord}ต้องไม่หลังวันนี้` : "";
  }
  function submitDirect() {
    /* "ไม่มีการนัดหมาย" (ภาพ 16 พ.ย. 2569): วันที่นำยานพาหนะเข้า 1 วัน + ผู้ประสานงาน · ไม่มีช่องเลขไมล์ · ไม่มี Modal ยืนยัน → ไปขั้นตรวจรับยานพาหนะทันที */
    const e = { range: checkDirect(), coord: check("coord"), phone: phoneErr() };
    setErr((x) => ({ ...x, ...e }));
    if (!Object.values(e).some(Boolean)) onSkip({ date: dx.date, coordinatorId: f.coordinatorId, ...(manualPhone && f.coordinatorPhone.trim() ? { coordinatorPhone: f.coordinatorPhone.trim() } : {}) });
  }
  const dirty = editing && (JSON.stringify(f) !== JSON.stringify(init) || mode === "direct");

  const { requestLeave, runSave, dialog } = useLeaveGuard(dirty, onBack);
  const coord = staff.find((s) => s.id === (editing ? f.coordinatorId : appt?.coordinatorId));
  /* A8 (กฟภ. 18 ธ.ค. 2569): ผู้ลงนามไม่มีเบอร์ในข้อมูลพนักงาน → ช่องเบอร์กรอกเองได้ (ไม่บังคับ · ตรวจรูปแบบเมื่อกรอก) · มีเบอร์แล้ว = เติมอัตโนมัติ แก้ไม่ได้ */
  const manualPhone = editing && needsManualPhone(coord);
  const phoneErr = () => (manualPhone ? checkOptionalPhone(f.coordinatorPhone) : "");

  function check(k: string, x = f): string {
    const today = new Date(new Date().toDateString());
    if (k === "from") {
      if (!x.from) return "กรุณาเลือกวันที่เริ่ม";
      const d = parseThaiDate(x.from);
      if (!d) return "กรุณาระบุวันที่ให้ถูกต้อง (วว/ดด/ปปปป)";
      return d < today ? "วันที่เริ่มต้องไม่ก่อนวันนี้" : "";
    }
    if (k === "to") {
      if (!x.to) return "กรุณาเลือกวันที่สิ้นสุด";
      const d = parseThaiDate(x.to);
      if (!d) return "กรุณาระบุวันที่ให้ถูกต้อง (วว/ดด/ปปปป)";
      const s = parseThaiDate(x.from);
      return s && d < s ? "วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม" : "";
    }
    if (k === "coord") return x.coordinatorId ? "" : kind === 1 ? "กรุณาเลือกผู้ส่งมอบยานพาหนะ" : "กรุณาเลือกผู้รับมอบยานพาหนะ";
    return "";
  }
  async function submit() {
    const e = { range: check("from") || check("to"), coord: check("coord"), phone: phoneErr() };
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    setSaving(true);
    const ok = await runSave(() => onSubmit({ ...f, coordinatorPhone: manualPhone && f.coordinatorPhone.trim() ? f.coordinatorPhone.trim() : undefined, sentAt: formatThaiDate(new Date()) }), (r) => r);
    setSaving(false);
    if (ok) setEditMode(false);
  }

  /* ดูย้อนหลัง (ขั้นที่ผ่านไปแล้ว) — เจ้าของงานส่งภาพ UAT 16 พ.ย. 2569 "หน้า step 1 แบบย้อนกลับมาดูจะเป็นแบบนี้":
     Section header "รายละเอียดการนัดหมาย" · กล่องเทา Content item row 3 ช่อง (อู่ · เบอร์อู่ · ที่อยู่) ·
     Text input Readonly 3 ช่อง (ช่วงวัน · ผู้ประสานงาน · เบอร์ผู้ประสานงาน) · ไม่มี Alert และไม่มีปุ่มท้ายหน้า */
  /* ข้อมูลนัดหมายแบบ UAT — ใช้ทั้งตอนย้อนดูและตอนส่งนัดแล้ว (รอตอบรับ / ตอบรับแล้ว / ถูกปฏิเสธ) */
  const summary = appt && (
    <>
      {/* A7 · เจ้าของงาน 22 ธ.ค. 2569: หน่วยงานตอบรับ → Alert info บอก "ใครตอบรับ · วันที่เลือก · ตอบรับเมื่อ" (แทนช่อง "วันที่หน่วยงานเลือก" · กลับมาใช้ Alert ที่เคยตัด 18 พ.ย. 2569 เฉพาะกรณีตอบรับ) */}
      {appt.reply?.accepted && (
        <Alert tone="info" title={`${appt.reply.deliverer || "หน่วยงาน"} ตอบรับนัดหมายแล้ว`}>
          {[appt.reply.date && `วันที่หน่วยงานเลือก ${appt.reply.date}`, appt.reply.at && `ตอบรับเมื่อ ${appt.reply.at}`].filter(Boolean).join(" · ")}
        </Alert>
      )}
      <dl className="rounded-lg bg-gray-50 p-6">
        <Row cols={3} items={[["ศูนย์บริการ/อู่", garage?.name], ["เบอร์โทร ศูนย์บริการ/อู่", garage?.phone], ["ที่อยู่", garage?.address]]} />
      </dl>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <TextField label={w.range} readOnly value={`${appt.from} - ${appt.to}`} />
        {/* เจ้าของงาน 17 พ.ย. 2569: ขั้น 1 = ผู้ส่งมอบยานพาหนะ (หน่วยงาน) · ขั้น 5 = ผู้รับมอบยานพาหนะ (หน่วยงาน) — เดิม ผู้ประสานงาน (กบค.) */}
        <TextField label={kind === 1 ? "ผู้ส่งมอบยานพาหนะ" : "ผู้รับมอบยานพาหนะ"} info={kind === 1 ? undefined /* เจ้าของงาน 27 พ.ย. 2569: ผู้ส่งมอบไม่ต้องมี helper */ : RECEIVER_INFO} readOnly value={coord?.name ?? ""} />
        <TextField label={kind === 1 ? "เบอร์โทรศัพท์ผู้ส่งมอบยานพาหนะ" : "เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ"} readOnly value={displayPhone(coord?.phone, appt.coordinatorPhone)} />
        {/* ปฏิเสธ = ช่องอ่านอย่างเดียวเหมือนเดิม · ตอบรับ = Alert info ด้านบน (A7) */}
        {appt.reply && !appt.reply.accepted && <TextField label="เหตุผลที่หน่วยงานปฏิเสธ" readOnly value={appt.reply.reason || "—"} className="md:col-span-2" />}
      </div>
    </>
  );

  if (past && appt && !revising) {
    const revisable = !!canRevise && !!appt.reply?.accepted;
    return (
      <>
        <section className="flex flex-col gap-6">
          <SectionHeader title="รายละเอียดการนัดหมาย" />
          {summary}
        </section>
        {/* A7: กบค. เห็นวันที่หน่วยงานเลือกแล้ว → "ถัดไป" รับทราบไปขั้น 2 · "แก้ไข" = ไม่เห็นด้วย เลือกช่วงใหม่แล้วส่งนัดใหม่ให้หน่วยงานตอบรับอีกครั้ง */}
        {revisable && (
          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" size="lg" onClick={() => { setF(init); setErr({}); setEditMode(true); }}>แก้ไข</Button>
            <Button size="lg" onClick={onNext}>ถัดไป</Button>
          </div>
        )}
      </>
    );
  }

  /* ภาพ UAT 16 พ.ย. 2569 "ยืนยันนัดหมายแล้ว ต้องปรับเป็นหน้ารอตอบกลับ": ข้อมูลอู่ + Empty state "รอตอบกลับจากหน่วยงาน" ·
     ปุ่ม แก้ไขนัดหมาย (Secondary) อย่างเดียว */
  if (waiting && !editMode && !past && !readOnly && appt) {
    return (
      <section className="flex flex-col gap-6">
        <SectionHeader title="รายละเอียดการนัดหมาย" />
        <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
          <Row cols={3} items={[["ศูนย์บริการ/อู่", garage?.name], ["เบอร์โทร ศูนย์บริการ/อู่", garage?.phone], ["ที่อยู่", garage?.address]]} />
          {/* หน่วยงานปฏิเสธนัด → เหตุผลเป็นแถวข้อมูล แทน Alert (ตัด 18 พ.ย. 2569) */}
          {rejected && <Row cols={3} items={[["เหตุผลที่หน่วยงานปฏิเสธ", appt?.reply?.reason]]} />}
        </dl>
        <EmptyState
          kind="data-empty"
          title="รอตอบกลับจากหน่วยงาน"
          action={
            /* เจ้าของงาน 16 พ.ย. 2569: มีปุ่มแก้ไขอย่างเดียว — ปุ่มปฏิเสธ/ตอบรับในภาพ UAT เป็น mock ของทีม dev (หน่วยงานตอบจากมุมมองหน่วยงาน S16) */
            <Button variant="secondary" size="lg" onClick={() => { setF(init); setErr({}); setEditMode(true); }}>
              แก้ไขนัดหมาย
            </Button>
          }
        />
      </section>
    );
  }

  if (!editing && appt) {
    return (
      <>
        <section className="flex flex-col gap-6">
          <SectionHeader title="รายละเอียดการนัดหมาย" />
          {/* เจ้าของงาน 16 พ.ย. 2569: ไม่แสดง Alert "รอหน่วยงานเจ้าของยานพาหนะตอบกลับ" (UAT ไม่มี · สถานะอยู่ที่ป้ายบนหัวหน้าแล้ว) */}
          {/* เจ้าของงาน 18 พ.ย. 2569 "ตัด alert กล่องสีในหน้าจอ" — คำตอบหน่วยงาน (วันที่เลือก · เหตุผลที่ปฏิเสธ) ย้ายไปเป็นช่องอ่านอย่างเดียวใน summary */}
          {summary}
        </section>
        <div className="flex items-center justify-between gap-3" /* H.5 ไม่มีเส้นคั่น */>
          <Button variant="secondary" size="lg" onClick={onBack}>
            ย้อนกลับ
          </Button>
        </div>
      </>
    );
  }

  /* ขั้น 1 ตามภาพเจ้าของงาน 16 พ.ย. 2569 (3 สถานะ: ยังไม่เลือก · นัดหมาย · ไม่มีการนัดหมาย):
     Section header "รูปแบบการนำยานพาหนะเข้าอู่" + Radio text card 2 ใบ · Section header "รายละเอียดการนำยานพาหนะเข้า" + กล่องเทาข้อมูลอู่ ·
     แถว 3 ช่อง: ช่วงเวลาที่นำยานพาหนะเข้า (นัดหมาย = ช่วงวัน · ไม่มีการนัดหมาย = วันเดียว) · ผู้ประสานงาน (Input dropdown) · เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ (ระบบเติมให้)
     ขั้น 5 / แก้นัดที่ส่งแล้ว ใช้ "รายละเอียดการนัดหมาย" · ผู้รับมอบยานพาหนะ (หน่วยงาน) (เจ้าของงาน 17 พ.ย. 2569 เดิม ผู้ประสานงาน (กบค.)) */
  const L = kind === 1
    ? { mode: "รูปแบบการนำยานพาหนะเข้าอู่", apptDesc: "หน่วยงานนัดหมายกับเจ้าของยานพาหนะก่อนนำยานพาหนะเข้า", directDesc: "กรณีที่ยานพาหนะถึงอู่ก่อนมีการนัดหมาย", detail: "รายละเอียดการนำยานพาหนะเข้า", range: "ช่วงเวลาที่นำยานพาหนะเข้า", day: "วันที่นำยานพาหนะเข้า", dayPh: "เลือกวันที่นำยานพาหนะเข้า", coord: "ผู้ประสานงาน", phone: "เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ" }
    : { mode: "รูปแบบการรับยานพาหนะคืน", apptDesc: "นัดหน่วยงานมารับยานพาหนะที่อู่", directDesc: "หน่วยงานรับยานพาหนะคืนแล้ว หรือส่งคืนโดยไม่ต้องนัด", detail: "รายละเอียดการรับยานพาหนะคืน", range: "ช่วงเวลาที่นัดรับยานพาหนะ", day: "วันที่ส่งมอบยานพาหนะคืน", dayPh: "เลือกวันที่ส่งมอบยานพาหนะคืน", coord: "ผู้รับมอบยานพาหนะ", phone: "เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ" };
  /* เจ้าของงาน 17 พ.ย. 2569: ขั้น 1 (ทั้งนัดหมายและไม่มีการนัดหมาย) — "ผู้ประสานงาน" เปลี่ยนเป็น "ผู้ส่งมอบยานพาหนะ" = คนของหน่วยงานที่นำรถมาส่ง
     (เลือกจากพนักงานหน่วยงาน ไม่ใช่ กบค.) · ขั้น 5 "ผู้ประสานงาน" เปลี่ยนเป็น "ผู้รับมอบยานพาหนะ (หน่วยงาน)" = คนของหน่วยงานที่มารับยานพาหนะคืน (เลือกจากพนักงานหน่วยงาน) ·
     เก็บใน coordinatorId เหมือนเดิม (ความหมาย = ผู้ส่งมอบยานพาหนะ เมื่อเป็นขั้น 1 · ผู้รับมอบยานพาหนะ เมื่อเป็นขั้น 5) */
  const giver = kind === 1;
  const P = giver ? { label: "ผู้ส่งมอบยานพาหนะ", info: undefined /* 27 พ.ย. 2569 ไม่มี helper */, unit: "หน่วยงาน", empty: "ไม่พบรายชื่อ", phone: "เบอร์โทรศัพท์ผู้ส่งมอบยานพาหนะ", hint: "แสดงเมื่อเลือกผู้ส่งมอบยานพาหนะ" } : { label: L.coord, info: RECEIVER_INFO, unit: "หน่วยงาน", empty: "ไม่พบรายชื่อ", phone: L.phone, hint: "แสดงเมื่อเลือกผู้รับมอบยานพาหนะ" };
  return (
    <>
      {/* เจ้าของงาน 25 พ.ย. 2569: แก้ไขนัดหมาย (ส่งนัดแล้ว / ถูกปฏิเสธ) ต้องเห็น radio ด้วย — "นัดหมาย" เลือกไว้ · เปลี่ยนเป็น "ไม่มีการนัดหมาย" ได้ (นัดเดิมถูกยกเลิกเมื่อบันทึก) */}
      {/* เจ้าของงาน 26 พ.ย. 2569: radio มีเฉพาะตอนนัด (ยังไม่ส่ง) และตอนแก้ไขนัดหมาย · ตอบรับแล้ว/ย้อนดู = ไม่มี */}
      {editing && (
        <section className="flex flex-col gap-6">
          <SectionHeader title={L.mode} />
          {/* Radio text card (ไฟล์ Component · สูง 81 p16 r8) — ความกว้างตามภาพเจ้าของงาน 16 พ.ย. 2569: การ์ดละ 370px เว้น 20px (วัดเทียบเนื้อหา 1296) · จอแคบเรียงลงเต็มกว้าง */}
          <div role="radiogroup" aria-label={L.mode} className="grid grid-cols-1 gap-5 sm:grid-cols-[repeat(2,minmax(0,370px))]">
            <RadioCard name="intake-mode" checked={mode === "appt"} onChange={() => pickMode("appt")} title="นัดหมาย" description={L.apptDesc} />
            <RadioCard name="intake-mode" checked={mode === "direct"} onChange={() => pickMode("direct")} title="ไม่มีการนัดหมาย" description={L.directDesc} disabled={!canDirect} />
          </div>
        </section>
      )}
      <section className="flex flex-col gap-6">
        <SectionHeader title={L.detail} />
        <dl className="flex flex-col gap-5 rounded-lg bg-gray-50 p-6">
          <Row cols={3} items={[["ศูนย์บริการ/อู่", garage?.name], ["เบอร์โทร ศูนย์บริการ/อู่", garage?.phone], ["ที่อยู่", garage?.address]]} />
          {/* หน่วยงานปฏิเสธนัด → เหตุผลเป็นแถวข้อมูล แทน Alert (ตัด 18 พ.ย. 2569) */}
          {rejected && <Row cols={3} items={[["เหตุผลที่หน่วยงานปฏิเสธ", appt?.reply?.reason]]} />}
        </dl>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {direct ? (
            <DateField
              label={L.day}
              placeholder={L.dayPh} /* เจ้าของงาน 17 พ.ย. 2569: ไม่มีการนัดหมาย ขั้น 1 "เลือกวันที่นำยานพาหนะเข้า" · ขั้น 5 "เลือกวันที่ส่งมอบยานพาหนะคืน" */
              max={new Date()} /* เกิดขึ้นแล้ว — ห้ามเป็นวันในอนาคต */
              value={dx.date}
              onChange={(v) => { setDx((x) => ({ ...x, date: v })); setErr((e) => ({ ...e, range: "" })); }}
              onBlur={() => setErr((e) => ({ ...e, range: checkDirect() }))}
              error={err.range || undefined}
            />
          ) : (
            <DateRangeField
              label={L.range}
              min={new Date()} /* D-H2 วันเริ่มต้องไม่ก่อนวันนี้ — ปิดวันในอดีตในปฏิทิน */
              from={f.from}
              to={f.to}
              onChange={(from, to) => setF((x) => ({ ...x, from, to }))}
              onBlur={() => setErr((e) => ({ ...e, range: check("from") || check("to") }))}
              error={err.range || undefined}
            />
          )}
          <Combobox
            minChars={3}
            label={P.label}
            info={P.info}
            placeholder={PERSON_SEARCH_PLACEHOLDER}
            emptyText={P.empty}
            value={f.coordinatorId}
            onChange={(v) => {
              setF({ ...f, coordinatorId: v, coordinatorPhone: "" });
              setErr((e) => ({ ...e, coord: "", phone: "" }));
            }}
            options={(giver ? giverOptions(staff, vehicleAgency, f.coordinatorId) : receiverOptions(staff)).map((s) => personOption(s, true))}
            error={err.coord || undefined}
          />
          {manualPhone ? (
            <TextField label={P.phone} optional type="tel" inputMode="tel" placeholder="ระบุเบอร์โทรศัพท์" value={f.coordinatorPhone}
              onChange={(e) => { setF({ ...f, coordinatorPhone: e.target.value }); setErr((x) => ({ ...x, phone: "" })); }}
              onBlur={() => setErr((x) => ({ ...x, phone: phoneErr() }))} error={err.phone || undefined} />
          ) : (
            <TextField label={P.phone} autoFilled placeholder={P.hint} value={coord?.phone ?? ""} />
          )}
        </div>
      </section>
      <div className="flex items-center justify-between gap-6" /* H.1 ไม่มีเส้นคั่นเหนือปุ่ม */>
        {/* แก้นัดที่ส่งแล้ว: ย้อนกลับ = กลับหน้ารอตอบกลับ (ไม่บันทึก) */}
        <Button variant="secondary" size="lg" onClick={() => (editMode ? setEditMode(false) : requestLeave())}>
          ย้อนกลับ
        </Button>
        {/* ปุ่มเดียว "ยืนยัน" — นัดหมาย = ส่งนัด · ไม่มีการนัดหมาย = ไปขั้นตรวจรับยานพาหนะทันที · ยังไม่เลือกรูปแบบ = ปิด */}
        {/* กติกาเจ้าของงาน 25 พ.ย. 2569: ช่องบังคับยังไม่ครบ = ปุ่มหลักกดไม่ได้ */}
        <Button size="lg" disabled={!mode || !f.coordinatorId || (direct ? !dx.date : !f.from || !f.to)} onClick={direct ? submitDirect : submit} loading={saving}>
          ยืนยัน
        </Button>
      </div>
      {dialog}
    </>
  );
}
