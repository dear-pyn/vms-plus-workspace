/** ตัวกรองตารางยานพาหนะ (pure · ไม่มี import alias เพื่อให้ node:test โหลดได้)
 *  A10 (กฟภ. 18 ธ.ค. 2569): ประเภทยานพาหนะเลือกได้หลายค่า — หลายค่า = OR · ว่าง = ทั้งหมด · ยี่ห้อ/รุ่นยังเลือกค่าเดียว (AND กับประเภท) */
export interface VehicleFilter { type: string[]; make: string; model: string }
export const EMPTY_VEHICLE_FILTER: VehicleFilter = { type: [], make: "", model: "" };
export const matchesVehicleFilter = (v: { type: string; make: string; model: string }, f: VehicleFilter): boolean =>
  (f.type.length === 0 || f.type.includes(v.type)) && (!f.make || v.make === f.make) && (!f.model || v.model === f.model);
/** จำนวนตัวกรองที่ใช้อยู่ (ประเภทกี่ค่าก็นับเป็น 1) — ใช้ตัวเลขบนปุ่ม "ตัวกรอง" */
export const activeFilterCount = (f: VehicleFilter): number => (f.type.length ? 1 : 0) + (f.make ? 1 : 0) + (f.model ? 1 : 0);
