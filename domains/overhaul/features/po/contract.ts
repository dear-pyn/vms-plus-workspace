/** วันสิ้นสุดสัญญา = วันเริ่ม + จำนวนวัน − 1 (A9 · มติเจ้าของงาน 21/12/2569 — แทนมติบอร์ด P.1 ที่เคย "ไม่เอาระยะเวลาสัญญา")
 *  ⚠ pending: "นับวันเริ่มเป็นวันที่ 1" เป็นค่าเริ่มต้นของต้นแบบ ยังไม่ยืนยันกับ กฟภ. (EC-114)
 *  pure · ไม่ผูก alias @ui เพื่อให้เทสต์ node รันตรงได้ · รูปแบบวันที่ = dd/mm/yyyy (พ.ศ.) เหมือน parseThaiDate/formatThaiDate ใน packages/ui/DateField
 *  คำนวณด้วย Date.UTC เพื่อไม่ให้ timezone / DST เลื่อนวัน */
export const CONTRACT_DAYS_ERROR = "กรุณาระบุจำนวนวันเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป";
export const CONTRACT_END_HELP = "คำนวณจากวันเริ่มสัญญาและจำนวนวัน นับวันเริ่มเป็นวันที่ 1";

const pad = (n: number) => String(n).padStart(2, "0");

/** "dd/mm/yyyy" (พ.ศ.) → epoch-day (UTC) | null */
function toUtc(t: string): number | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3]) - 543];
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? ms : null;
}

/** จำนวนวันต้องเป็นจำนวนเต็ม ≥ 1 (ข้อความ/ทศนิยม/ศูนย์/ลบ = ไม่ผ่าน) */
export function isValidContractDays(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 1;
}

/** วันสิ้นสุด (dd/mm/yyyy พ.ศ.) · "" ถ้าวันเริ่มไม่ถูกต้อง หรือจำนวนวันไม่ถูกต้อง */
export function contractEndFrom(start: string, days: number | undefined): string {
  const s = toUtc(start);
  if (s == null || !isValidContractDays(days)) return "";
  const e = new Date(s + (days - 1) * 86_400_000);
  return `${pad(e.getUTCDate())}/${pad(e.getUTCMonth() + 1)}/${e.getUTCFullYear() + 543}`;
}

/** ค่าที่แสดงของจำนวนวัน — PO เดิมที่ไม่มีจำนวนวัน = "-" ห้ามคำนวณย้อนจากวันเริ่ม/สิ้นสุด (EC-114) */
export const displayContractDays = (days: number | undefined): string => (isValidContractDays(days) ? `${days} วัน` : "-");

/** จำนวนวันของ PO เดิมที่ไม่มีจำนวนวัน — คำนวณจากวันเริ่ม/สิ้นสุด (นับวันเริ่มเป็นวันที่ 1) ใช้พรีฟิลด์ตอนแก้ (A9 AC-06 · เจ้าของงาน 22/12/2569 "คำนวณมาให้") · ไม่ถูกต้อง/สิ้นสุดก่อนเริ่ม = undefined */
export function contractDaysFrom(start: string, end: string): number | undefined {
  const s = toUtc(start);
  const e = toUtc(end);
  if (s == null || e == null || e < s) return undefined;
  return Math.round((e - s) / 86_400_000) + 1;
}
