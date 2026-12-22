/** เบอร์โทรศัพท์ผู้ส่งมอบ/ผู้รับมอบที่ กบค. กรอกเอง (A8 · กฟภ. 18 ธ.ค. 2569) — pure ไม่มี import alias
 *  กติกาตรวจรูปแบบเดียวกับเบอร์อู่ (GarageForm): ขึ้นต้น 0 · ตัวเลข/ขีด รวม 9–12 ตัวอักษร
 *  ⚠ ต้นแบบเสนอ: ไม่บังคับกรอก · ใช้ทั้งขั้น 1 และขั้น 5 (ยังไม่ยืนยันกับเจ้าของงาน) · ไม่ย้อนไปแก้ข้อมูล HR (EC-111) */
export const PHONE = /^0[0-9-]{8,11}$/;
export const PHONE_ERROR = "กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง";
export const checkOptionalPhone = (v: string | undefined): string => (!v?.trim() ? "" : PHONE.test(v.trim()) ? "" : PHONE_ERROR);
/** ผู้ลงนามที่เลือกแล้วแต่ไม่มีเบอร์ในข้อมูลพนักงาน → ช่องเบอร์กรอกเองได้ */
export const needsManualPhone = (s: { phone?: string } | undefined): boolean => !!s && !s.phone?.trim();
export const displayPhone = (staffPhone: string | undefined, entered: string | undefined): string => staffPhone?.trim() ? staffPhone : entered?.trim() ?? "";
