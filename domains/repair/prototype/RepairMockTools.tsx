"use client";
/** ปุ่มลอย Mock · Prototype ของงานซ่อม (K6 · repair-review §3) — จำลองผลระบบภายนอกให้เห็นจอตอนล้ม/ช้า/ไม่ทราบผล (โครงเดียวกับ overhaul/prototype/MockTools.tsx)
 *  Wave 1: HR · รายชื่อผู้อนุมัติ 5 โหมด · Wave 2: Smart Inventory 13 โหมด · Wave 3 เพิ่ม แจ้งเตือน VMS / จำลองมีคนแก้ก่อน / มูลค่าสินทรัพย์ ที่แผงนี้
 *  เก็บในหน่วยความจำ (รีเฟรชแล้วกลับเป็น "ปกติ") */
import { useState } from "react";
import { Button } from "@ui/Button";
import { SelectField } from "@ui/SelectField";
import { ASSET_MODES, HR_MODES, NOTIFY_MODES, SI_MODES, armConflict, setAssetMode, setHrMode, setNotifyMode, setSiMode, useAssetMode, useConflictArmed, useHrMode, useNotifyMode, useSiMode, type AssetMode, type HrMode, type NotifyMode, type SiMode } from "./extMode";

export function RepairMockTools({ onOverview, onReset }: { onOverview: () => void; onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const hr = useHrMode();
  const si = useSiMode();
  const notify = useNotifyMode();
  const asset = useAssetMode();
  const armed = useConflictArmed();
  return (
    <aside aria-label="เครื่องมือ prototype" className="fixed bottom-6 left-6 z-[90] flex max-w-[calc(100vw-3rem)] flex-col items-start gap-2">
      {open && (
        <div id="repair-mock-panel" className="flex w-80 max-w-full flex-col gap-3 rounded-lg border border-gray-300 bg-white p-4 shadow-field">
          <strong className="text-sm text-gray-800">จำลองผลระบบภายนอก</strong>
          <p className="text-xs text-gray-600">เลือกผลที่ต้องการดู แล้วทำรายการในหน้าจอตามปกติ</p>
          {/* EC-R23: ผู้อนุมัติจาก HR/UserHub · API ยังไม่ยืนยัน */}
          <SelectField label="HR · รายชื่อผู้อนุมัติ" value={hr} onChange={(e) => setHrMode(e.target.value as HrMode)} options={HR_MODES} />
          {hr !== "ok" && <p className="text-xs text-warning-700">มีผลกับการเรียกครั้งถัดไป — ในหน้าส่งอนุมัติให้กด &quot;ดึงรายชื่ออีกครั้ง&quot;</p>}
          {/* EC-R20 · R27 · R28 · R29: เบิกอะไหล่/ดึงยอด/ดึงสถานะ/ยกเลิกใบเบิก — งานซ่อมส่ง SI หรือไม่ ยังรอเคาะ (OQ-P1) */}
          <SelectField label="Smart Inventory" value={si} onChange={(e) => setSiMode(e.target.value as SiMode)} options={SI_MODES} />
          {si !== "ok" && <p className="text-xs text-warning-700">มีผลกับการเรียกครั้งถัดไป — ในกล่องเบิกอะไหล่ให้กด &quot;ดึงยอดอีกครั้ง&quot; หรือ &quot;ตรวจสอบอีกครั้ง&quot;</p>}
          {/* EC-R32: แจ้งเตือน VMS ส่งไม่สำเร็จ */}
          <SelectField label="แจ้งเตือน VMS" value={notify} onChange={(e) => setNotifyMode(e.target.value as NotifyMode)} options={NOTIFY_MODES} />
          {/* EC-R35: มูลค่าสินทรัพย์ (เกณฑ์ 30%) */}
          <SelectField label="มูลค่าสินทรัพย์" value={asset} onChange={(e) => setAssetMode(e.target.value as AssetMode)} options={ASSET_MODES} />
          {/* EC-R05: สองคนกดขั้นเดียวกัน */}
          <Button variant={armed ? "primary" : "secondary"} iconLeft="group" onClick={() => armConflict(!armed)}>{armed ? "รอจำลอง: การบันทึกครั้งถัดไปจะชนกัน (กดยกเลิก)" : "จำลองมีคนแก้ก่อน"}</Button>
          <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
            <Button variant="tertiaryBrand" iconLeft="list_alt" onClick={() => { onOverview(); setOpen(false); }}>Overview</Button>
            <Button variant="tertiary" iconLeft="restart_alt" onClick={() => { onReset(); setOpen(false); }}>รีเซ็ตข้อมูลต้นแบบ</Button>
          </div>
        </div>
      )}
      <Button size="lg" iconOnly={open ? "close" : "science"} aria-label="Mock · Prototype" title="Mock · Prototype" aria-expanded={open} aria-controls="repair-mock-panel" className="rounded-full shadow-field" onClick={() => setOpen(!open)} />
    </aside>
  );
}
