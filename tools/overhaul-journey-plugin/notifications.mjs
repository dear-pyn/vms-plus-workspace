import { N, ohName } from "../../domains/overhaul/features/shared/messages.ts";

const key = "{PO (ทะเบียน)}";
const unit = "{สังกัด}";
const date = "{วันที่}";
const reason = "{เหตุผล}";
const name = "{ชื่อ}";
const overhaul = ohName("{ชื่อ PO}", key);
const job = "หน้างานรายคัน";
const agencyJob = "หน้างานรายคันมุมหน่วยงานแบบดูอย่างเดียว เฉพาะหน่วยงานเจ้าของยานพาหนะ";
const appointment = "ตอบรับนัดหมาย";
const approver = "ผู้อนุมัติที่เลือก";
const plan = "หน้ารายละเอียดแผน";

const response = (column, step) => [
  [column, `R-03 · ขั้น ${step}`, N.apptAccepted(unit, key), "กบค.", job],
  [column, `R-12 · ขั้น ${step}`, `หน่วยงาน ${unit} ปฏิเสธนัดหมาย ${key} เหตุผล: ${reason}`, "กบค.", job],
];

export const notifications = [
  [3, "R-01", N.apptSent(1, key, date), "คนที่เลือกในขั้น 1", appointment],
  ...response(3, 1),
  [4, "R-04", N.signRequest(key), "ผู้ลงนามที่เลือกของแต่ละฝ่าย", "หน้าเซ็นลงนาม"],
  [4, "R-05 · เซ็นแล้ว", N.signed(name, key), "กบค.", job],
  [4, "R-05 · ปฏิเสธ", N.signRejected(name, key, reason), "กบค.", job],
  [5, "R-06", N.intakeConfirmed(), "ผู้ส่งมอบและ กบค. ที่เลือกขั้น 2", `${agencyJob} สำหรับผู้ส่งมอบ · หน้างานรายคันสำหรับ กบค.`],
  [6, "เบิกอะไหล่ · จำลอง", `คำขอเบิกอะไหล่ ${key} ครั้งที่ {ครั้งที่} รอการอนุมัติ`, "ผู้ที่เลือกในรายการเบิก", "กระดิ่งแสดงข้อความ ไม่มีลิงก์"],
  [8, "R-02", N.apptSent(5, key, date), "คนที่เลือกในขั้น 5", appointment],
  ...response(8, 5),
  [8, "R-07", N.returned(unit, key, date), "ผู้รับมอบยานพาหนะ", agencyJob],
  [10, "R-08", N.approvalSent(overhaul), approver, "อนุมัติปิดงาน",
    "AC ใช้ «คำขอปิดงานรถเลขทะเบียน {ทะเบียน} แผนเลขที่ {เลขแผน} รอการตอบรับ»"],
  [10, "R-10", N.notApproved(overhaul, reason), "กบค.", "หน้างานรายคัน ขั้น 6 พร้อมเหตุผล"],
  [10, "R-09", N.approved(overhaul), "กบค. · กรย. · คนที่เลือกขั้น 1 และ 5", plan,
    "AC ใช้ «ดำเนินการปิดงานรถเลขทะเบียน {ทะเบียน} แผนเลขที่ {เลขแผน} เรียบร้อยแล้ว»"],
  [10, "R-11 · ประกันหลังปิดงาน", N.warrantyEnd(date, key, "{N}", 30), "กบค. · กรย. · หน่วยงานเจ้าของยานพาหนะตาม dept_sap", plan,
    "รอบ 15 วันลงท้าย «โปรดเตรียมเอกสารคืนเงินค้ำประกัน» · UAT ยังปิด"],
];
