/** Vendor ID ของอู่/ศูนย์บริการ (A2 · มติเจ้าของงาน 21/12/2569) — ช่องแยกจากรหัสอู่ VND-xxx · pure ไม่มี import alias
 *  ⚠ pending: รูปแบบจริงของ Vendor ID (SAP/ระบบจัดซื้อ) ยังไม่ยืนยันกับ กฟภ. — ต้นแบบตรวจแค่ตัวอักษร/ตัวเลข/ขีด ไม่เกิน 20 ตัว · ไม่บังคับ */
export const VENDOR_ID_MAX = 20;
export const VENDOR_ID_ERROR = `รูปแบบ Vendor ID ไม่ถูกต้อง ใช้ตัวอักษรอังกฤษ ตัวเลข หรือ - ไม่เกิน ${VENDOR_ID_MAX} ตัว`;
const VENDOR_ID = /^[A-Za-z0-9-]+$/;

export function checkVendorId(v: string | null | undefined): string {
  const t = (v ?? "").trim();
  if (!t) return "";
  return t.length <= VENDOR_ID_MAX && VENDOR_ID.test(t) ? "" : VENDOR_ID_ERROR;
}
export const displayVendorId = (v: string | null | undefined): string => (v ?? "").trim() || "-";
