"use client";
/** ต่อหน้าคลังสำรองเข้ากับสต็อกจำลอง (mock service อยู่ใน prototype ไม่อยู่ใน feature component)
 *  เจ้าของงาน 25 พ.ย. 2569: เพิ่ม/แก้ไขเป็น modal (ไม่มีหน้าฟอร์มแยก) · หน้ารายการ + หน้ารายละเอียดคงเดิม */
import { useState } from "react";
import { Button } from "@ui/Button";
import { EmptyState } from "@ui/EmptyState";
import { ConfirmDialog } from "@ui/Modal";
import { ReserveDetail } from "../features/reserve/ReserveDetail";
import { ReserveFormModal } from "../features/reserve/ReserveForm";
import { ReserveList } from "../features/reserve/ReserveList";
import { canDeleteReserve, type ReserveDraft } from "../features/reserve/types";
import { wait } from "../features/shared/time";
import { usePrototypeStock } from "./PrototypeStock";

export type ReserveRoute = { view: "reserve" } | { view: "reserveItem"; id: string };

export function ReservePages({ route, go, notify, openRefs }: { route: ReserveRoute; go: (r: ReserveRoute) => void; notify: (msg: string, tone?: "success" | "error", description?: string) => void; openRefs?: ReadonlySet<string> }) {
  const { reserves, saveReserve, deleteReserve } = usePrototypeStock();
  const [askDelete, setAskDelete] = useState<string | null>(null);
  /** null = ปิด · "" = เพิ่มใหม่ · id = แก้ไข */
  const [form, setForm] = useState<string | null>(null);
  const list = () => go({ view: "reserve" });

  async function persist(d: ReserveDraft, id?: string): Promise<true | string> {
    await wait(500);
    if (/error/i.test(d.matDetail)) return "500 Internal Server Error";
    saveReserve(d, id);
    setForm(null);
    notify(id ? "แก้ไขอะไหล่สำเร็จ" : "เพิ่มอะไหล่สำเร็จ");
    return true;
  }

  let body;
  const item = route.view === "reserveItem" ? reserves.find((r) => r.id === route.id && !r.deleted) : undefined;
  if (route.view === "reserve") {
    body = (
      <ReserveList items={reserves} openRefs={openRefs} onOpen={(id) => go({ view: "reserveItem", id })} onEdit={setForm} onDelete={setAskDelete} onCreate={() => setForm("")} />
    );
  } else if (item) {
    body = <ReserveDetail item={item} openRefs={openRefs} onBack={list} onEdit={() => setForm(item.id)} onDelete={() => setAskDelete(item.id)} />;
  } else {
    body = (
      <div className="p-8 max-md:px-4">
        <EmptyState kind="search-not-found" title="ไม่พบอะไหล่ในคลังสำรอง" description="รายการนี้ถูกลบหรือไม่มีอยู่" action={<Button variant="secondary" onClick={list}>กลับไปคลังสำรอง</Button>} />
      </div>
    );
  }
  const editing = form ? reserves.find((r) => r.id === form) : undefined;
  const target = reserves.find((r) => r.id === askDelete);
  return (
    <>
      {body}
      {form !== null && <ReserveFormModal key={form || "new"} item={editing} all={reserves} onClose={() => setForm(null)} onSave={(d) => persist(d, editing?.id)} />}
      <ConfirmDialog open={!!target} danger icon="delete" title="ลบอะไหล่ออกจากคลังสำรอง" confirmLabel="ลบอะไหล่"
        description={target ? `${target.matDetail} จะไม่แสดงในคลังสำรองและตอนเบิกอะไหล่อีก` : undefined}
        onClose={() => setAskDelete(null)}
        onConfirm={() => {
          if (!target) return;
          const ok = canDeleteReserve(target, openRefs) && deleteReserve(target.id);
          setAskDelete(null);
          notify(ok ? "ลบอะไหล่สำเร็จ" : "ลบไม่ได้ เพราะยังมีคงเหลือ", ok ? "success" : "error");
          if (ok) list();
        }} />
    </>
  );
}
