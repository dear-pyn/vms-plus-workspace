"use client";
/** เพิ่ม/แก้ไข อะไหล่ในคลังสำรอง — Modal (เจ้าของงาน 25 พ.ย. 2569 "กดเพิ่มก็เป็น modal ขึ้นมา")
 *  ช่องแบบเดียวกับ "เพิ่มอะไหล่ที่ใช้จริง" ขั้น 6 (เจ้าของงาน 25 พ.ย. 2569): ชื่ออะไหล่ · รหัสอะไหล่ (ถ้ามี) · จำนวน + หน่วย · ราคาต่อหน่วย (บาท) · หมายเหตุ (ถ้ามี)
 *  ไม่มี "จำนวนอะไหล่เก่า" (ใช้เฉพาะตอนปิดงาน) · หน่วยเลือกจากรายการเดียวกับขั้น 6 (UNITS)
 *  แก้จำนวน = บันทึกประวัติ "ปรับยอด" · ชื่อหรือรหัสซ้ำกับรายการอื่น = บันทึกไม่ได้ (ชื่อเดียวกัน = อะไหล่เดียวกันตอนค้นหาเบิก)
 *  ช่องบังคับยังไม่ครบ = ปุ่มกดไม่ได้ (กติกา 25 พ.ย. 2569) */
import { useState } from "react";
import { currency } from "@rules/currency.mjs";
import { Modal } from "@ui/Modal";
import { SelectField } from "@ui/SelectField";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { UNITS } from "../job/close";
import { MoneyField, parseMoney } from "../plan/VehicleModals";
import { duplicateOf, type ReserveDraft, type ReserveItem } from "./types";

type Key = "matDetail" | "matNo" | "qty" | "unit" | "price";

export function ReserveFormModal({ item, all, onClose, onSave }: {
  /** ไม่ส่ง = เพิ่มใหม่ */
  item?: ReserveItem;
  all: ReserveItem[];
  onClose: () => void;
  onSave: (d: ReserveDraft) => Promise<true | string>;
}) {
  const [name, setName] = useState(item?.matDetail ?? "");
  const [code, setCode] = useState(item?.matNo ?? "");
  const [qty, setQty] = useState(item ? String(item.qty) : "");
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [price, setPrice] = useState(item?.price ? currency(item.price) : "");
  const [note, setNote] = useState(item?.note ?? "");
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const priceValue = parseMoney(price);
  const draft: ReserveDraft = { matNo: code.trim(), matDetail: name.trim(), unit, qty: Number(qty || 0), price: Number.isFinite(priceValue) ? priceValue : 0, note: note.trim() };
  const dup = duplicateOf(all, draft, item?.id);
  const errorOf = (k: Key): string | undefined => {
    if (k === "matDetail") return !name.trim() ? "กรุณาระบุชื่ออะไหล่" : dup && dup.matDetail.trim().toLowerCase() === name.trim().toLowerCase() ? "มีอะไหล่ชื่อนี้ในคลังสำรองแล้ว" : undefined;
    if (k === "matNo") return code.trim() && dup?.matNo === code.trim() ? "มีรหัสอะไหล่นี้ในคลังสำรองแล้ว" : undefined;
    if (k === "qty") return /^\d+$/.test(qty.trim()) ? undefined : "กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 0";
    if (k === "unit") return unit ? undefined : "กรุณาเลือกหน่วย";
    return Number.isFinite(priceValue) && priceValue > 0 ? undefined : "กรุณาระบุราคาต่อหน่วย";
  };
  const err = (k: Key) => (touched[k] ? errorOf(k) : undefined);
  const touch = (k: Key) => setTouched((t) => ({ ...t, [k]: true }));
  const complete = !!name.trim() && !!qty.trim() && !!unit && !!price.trim();

  async function submit() {
    if (saving || !complete) return;
    const keys: Key[] = ["matDetail", "matNo", "qty", "unit", "price"];
    setTouched(Object.fromEntries(keys.map((k) => [k, true])));
    if (keys.some((k) => errorOf(k))) return;
    setSaving(true);
    setSaveError("");
    const r = await onSave(draft);
    setSaving(false);
    if (r !== true) setSaveError(r);
  }

  const delta = item && /^\d+$/.test(qty.trim()) ? Number(qty) - item.qty : 0;
  return (
    <Modal open title={item ? "แก้ไขอะไหล่ในคลังสำรอง" : "เพิ่มอะไหล่ในคลังสำรอง"} confirmLabel={item ? "บันทึก" : "เพิ่ม"} confirmLoading={saving}
      confirmDisabled={!complete} onConfirm={submit} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <TextField label="ชื่ออะไหล่" placeholder="ระบุชื่ออะไหล่" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("matDetail")} error={err("matDetail")} />
        <TextField label="รหัสอะไหล่" optional placeholder="ระบุรหัสอะไหล่" value={code} onChange={(e) => setCode(e.target.value)} onBlur={() => touch("matNo")} error={err("matNo")} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="จำนวนคงเหลือ" inputMode="numeric" placeholder="0" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} onBlur={() => touch("qty")} error={err("qty")}
            helper={delta ? `บันทึกเป็นการปรับยอด ${delta > 0 ? "+" : ""}${delta.toLocaleString()}` : undefined} />
          <SelectField label="หน่วย" placeholder="เลือกหน่วย" value={unit} onChange={(e) => { setUnit(e.target.value); touch("unit"); }} options={UNITS.map((u) => ({ value: u, label: u }))} error={err("unit")} />
        </div>
        <MoneyField label="ราคาต่อหน่วย (บาท)" placeholder="0.00" value={price} onChange={setPrice} onBlurCheck={() => touch("price")} error={err("price")} />
        <TextArea label="หมายเหตุ" optional rows={3} placeholder={item ? "เช่น เหตุผลที่ปรับยอด" : "ระบุหมายเหตุ"} value={note} onChange={(e) => setNote(e.target.value)} />
        {saveError && <p role="alert" className="text-sm text-error-600">บันทึกข้อมูลไม่สำเร็จ · {saveError}</p>}
      </div>
    </Modal>
  );
}
