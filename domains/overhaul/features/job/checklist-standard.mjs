/** รายการตรวจรับยานพาหนะมาตรฐาน 13 ข้อ — ยกจากภาพ UAT 16 พ.ย. 2569 (แทนชุด 7 ข้อของจอ I.1) · ใช้เป็นแม่แบบ "มาตรฐาน" (A6 · 21/12/2569)
 *  ไฟล์ .mjs เพื่อให้ intake.ts และ checklist-template.ts import ร่วมกันได้ใน node test (ไม่มี import แบบ .ts ข้ามไฟล์)
 *  kind: "check" = มี/ไม่มี · "brand-qty" = มี/ไม่มี + ระบุยี่ห้อและจำนวน (ข้อแบตเตอรี่) */
export const STANDARD_ITEMS = [
  { id: "std-01", label: "แผ่นป้ายทะเบียนหน้า-หลัง", kind: "check" },
  { id: "std-02", label: "ป้ายทะเบียนติดกระจก และ พรบ.", kind: "check" },
  { id: "std-03", label: "กระจกมองข้างซ้าย-ขวา, กระจกมองหลัง", kind: "check" },
  { id: "std-04", label: "ยางอะไหล่", kind: "check" },
  { id: "std-05", label: "แบตเตอรี่", kind: "brand-qty" },
  { id: "std-06", label: "เครื่องมือประจำรถ, แม่แรง, ประแจถอดล้อ", kind: "check" },
  { id: "std-07", label: "ฝาถังน้ำมัน", kind: "check" },
  { id: "std-08", label: "อุปกรณ์บนหน้าปัด, แตร", kind: "check" },
  { id: "std-09", label: "ใบปัดน้ำฝน", kind: "check" },
  { id: "std-10", label: "วิทยุ, ลำโพง, เสาอากาศ, วิทยุรับ-ส่ง", kind: "check" },
  { id: "std-11", label: "ระบบไฟส่องสว่าง", kind: "check" },
  { id: "std-12", label: "สภาพยาง", kind: "check" },
  { id: "std-13", label: "สภาพตัวถังและสี", kind: "check" },
];
