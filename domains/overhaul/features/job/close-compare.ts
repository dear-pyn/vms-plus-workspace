/** เทียบราคาประเมิน Overhaul กับค่าใช้จ่ายจริง (pure · ไม่มี import ที่ต้องใช้ alias เพื่อให้ node:test โหลดได้)
 *  A4 · EC-79 · feedback รีวิว กฟภ. 18 ธ.ค. 2569: แสดงอย่างเดียว — ไม่เตือน ไม่บล็อก สีปกติ ไม่มี Alert */
export interface EstimateCompare {
  hasEstimate: boolean;
  estimate: number | null;
  total: number;
  /** ค่าใช้จ่ายจริง − ราคาประเมิน (บวก = เกินราคาประเมิน) · ไม่มีราคาประเมิน = null */
  diff: number | null;
  over: boolean;
  /** ส่วนต่างเป็น % ของราคาประเมิน (22/12/2569 เจ้าของงานเลือกแสดง % ก่อน) · ปัด 2 ตำแหน่ง · ราคาประเมิน 0 หรือไม่มี = null */
  diffPercent: number | null;
}
export function estimateCompare(estimate: number | null | undefined, total: number): EstimateCompare {
  if (estimate === null || estimate === undefined || !Number.isFinite(estimate)) return { hasEstimate: false, estimate: null, total, diff: null, over: false, diffPercent: null };
  const diff = Math.round((total - estimate) * 100) / 100;
  const diffPercent = estimate === 0 ? null : Math.round(((total - estimate) / estimate) * 10000) / 100;
  return { hasEstimate: true, estimate, total, diff, over: diff > 0, diffPercent };
}
