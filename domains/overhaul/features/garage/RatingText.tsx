import { Icon } from "@ui/Icon";
import { NO_RATING, garageRatingParts } from "./rating";

/** คะแนนประเมินอู่ "4.5 ★ (5 ครั้ง)" · ไม่มีการประเมิน = ข้อความ "ยังไม่มีการประเมิน" ไม่มีดาว (A1 · เจ้าของงาน 22/12/2569) */
export function RatingText({ rating }: { rating: { avg: number; count: number } | null | undefined }) {
  const p = garageRatingParts(rating);
  if (!p) return <span>{NO_RATING}</span>;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
      {p.score}
      <Icon name="star" size={16} filled className="text-warning-600" />
      <span>({p.count})</span>
    </span>
  );
}
