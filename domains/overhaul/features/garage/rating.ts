/** คะแนนประเมินอู่/ศูนย์บริการ (A1 · feedback รีวิว กฟภ. 18 ธ.ค. 2569) — pure ไม่มี import alias
 *  ⚠ ที่มาของคะแนน (ใครประเมิน · เมื่อไร · เกณฑ์) ยัง pending — ต้นแบบมีเฉพาะข้อมูลสมมติ ไม่ใช่ข้อมูลที่ กฟภ. ยืนยัน */
export const NO_RATING = "ยังไม่มีการประเมิน";
/** แยกส่วนสำหรับแสดง "4.5 ★ (5 ครั้ง)" (A1 · เจ้าของงาน 22/12/2569: คะแนน · ไอคอนดาว · จำนวนครั้ง) — ไม่มี = null */
export const garageRatingParts = (r: { avg: number; count: number } | null | undefined): { score: string; count: string } | null => {
  if (!r || !Number.isFinite(r.avg) || !Number.isInteger(r.count) || r.count <= 0) return null;
  return { score: (Math.round((r.avg + Number.EPSILON) * 10) / 10).toFixed(1), count: `${r.count.toLocaleString("en-US")} ครั้ง` };
};
export const formatGarageRating = (r: { avg: number; count: number } | null | undefined): string => {
  if (!r || !Number.isFinite(r.avg) || !Number.isInteger(r.count) || r.count <= 0) return NO_RATING;
  return `${(Math.round((r.avg + Number.EPSILON) * 10) / 10).toFixed(1)} (${r.count.toLocaleString("en-US")} ครั้ง)`;
};

/* ===== A3 (มติเจ้าของงาน 21/12/2569): ประวัติการประเมินของอู่ ===== */
/** 1 ครั้งที่ประเมิน = 1 Purchase Order · date = dd/mm/yyyy (พ.ศ.) · score = คะแนนรวม
 *  ⚠ pending: ที่มา/สูตรคะแนนจากระบบประเมินจริง — UAT BE มีเส้นทางดูผลต่อ PO (GET /evaluations/contractor/:po_id) และผลระดับยัง "รอเคาะเกณฑ์" ·
 *    ยังไม่เห็นเส้นทางที่ดึงตามอู่ · ต้นแบบเป็นข้อมูลสมมติ ห้ามอ้างว่า BE รองรับ */
export interface GarageEvaluation { poId: string; date: string; score: number }
const validScore = (n: number) => Number.isFinite(n) && n >= 0 && n <= 5;
/** คะแนนเฉลี่ย + จำนวนครั้ง คำนวณจากรายการ (ไม่เก็บซ้ำ) · รายการที่คะแนนไม่ถูกต้องไม่นับทั้งเฉลี่ยและจำนวน · ไม่มี = undefined */
export function garageRating(evals: readonly GarageEvaluation[] | null | undefined): { avg: number; count: number } | undefined {
  const ok = (evals ?? []).filter((e) => validScore(e.score));
  if (!ok.length) return undefined;
  return { avg: ok.reduce((n, e) => n + e.score, 0) / ok.length, count: ok.length };
}
const dateKey = (d: string) => d.split("/").reverse().join("");
/** รายการที่นับ (คะแนนถูกต้อง) เรียงใหม่สุดก่อน — ไม่แก้ array เดิม */
export const sortEvaluations = (evals: readonly GarageEvaluation[] | null | undefined): GarageEvaluation[] =>
  (evals ?? []).filter((e) => validScore(e.score)).sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)));
