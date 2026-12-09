"use client";
/** คลังสำรอง — รายการ (แบบเดียวกับเมนู อู่/ศูนย์บริการ · เจ้าของงาน 25 พ.ย. 2569)
 *  คอลัมน์: รหัสอะไหล่ (MatNo) · ชื่ออะไหล่ (MatDetail) · คงเหลือ · ราคาต่อหน่วย · หมายเหตุ (feedback v2 30 พ.ย. 2569) · อัปเดตล่าสุด · เมนู 3 จุด (คำเดียวกับ modal เพิ่มอะไหล่ขั้น 6)
 *  ปุ่ม: เพิ่มอะไหล่ (modal) · ลบได้เมื่อคงเหลือ 0 (EC-67) · เจ้าของงาน 25 พ.ย. 2569: ตัดการโอนจาก Smart Inventory ออกก่อน */
import { useMemo, useState } from "react";
import { currency } from "@rules/currency.mjs";
import { Button } from "@ui/Button";
import { EmptyState } from "@ui/EmptyState";
import { PageHeader } from "@ui/PageHeader";
import { Pagination } from "@ui/Pagination";
import { RowMenu } from "@ui/RowMenu";
import { SearchInput } from "@ui/SearchInput";
import { DataTable, Td, Th } from "@ui/Table";
import { canDeleteReserve, DELETE_BLOCKED, type ReserveItem } from "./types";

export function ReserveList({ items, openRefs, onOpen, onEdit, onDelete, onCreate }: {
  items: ReserveItem[];
  /** อ้างอิงงานที่ยังไม่ปิด (MTD-827 EC-03) */
  openRefs?: ReadonlySet<string>;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const live = useMemo(() => items.filter((r) => !r.deleted), [items]);
  const rows = useMemo(() => {
    const k = q.trim().toLowerCase();
    return live
      .filter((r) => !k || [r.matNo ?? "", r.matDetail].some((s) => s.toLowerCase().includes(k)))
      .sort((a, b) => a.matDetail.localeCompare(b.matDetail, "th"));
  }, [live, q]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * size, cur * size);

  return (
    <div className="flex flex-col gap-6 p-8 max-md:px-4">
      <PageHeader crumbs={[{ label: "คลังสำรอง" }]} title="คลังสำรอง" subtitle="อะไหล่ที่เก็บสำรองไว้นอก Smart Inventory · ใช้เลือกในแท็บคลังสำรองตอนเบิกอะไหล่" />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="ค้นหาชื่อหรือรหัสอะไหล่" aria-label="ค้นหาอะไหล่ในคลังสำรอง" className="w-80 max-md:w-full" />
        <div className="ml-auto flex items-center gap-3 max-md:ml-0">
          <Button iconLeft="add" onClick={onCreate}>เพิ่มอะไหล่</Button>
        </div>
      </div>

      {live.length === 0 ? (
        <EmptyState kind="data-empty" title="ยังไม่มีอะไหล่ในคลังสำรอง" description="เพิ่มอะไหล่ที่เก็บไว้ในคลังสำรอง" action={<Button iconLeft="add" onClick={onCreate}>เพิ่มอะไหล่</Button>} />
      ) : shown.length === 0 ? (
        <EmptyState kind="search-not-found" title="ไม่พบอะไหล่" description="ไม่มีอะไหล่ที่ตรงกับคำค้น" action={<Button variant="secondary" onClick={() => setQ("")}>ล้างคำค้น</Button>} />
      ) : (
        <>
          <DataTable label="รายการอะไหล่ในคลังสำรอง" striped cols={[150, 340, 130, 140, 240, 160, 56]}>
            <thead>
              <tr><Th>รหัสอะไหล่</Th><Th>ชื่ออะไหล่</Th><Th>คงเหลือ</Th><Th className="text-right">ราคาต่อหน่วย</Th><Th>หมายเหตุ</Th><Th>อัปเดตล่าสุด</Th><Th aria-label="จัดการ" /></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <Td className="tabular-nums">{r.matNo ?? "—"}</Td>
                  <Td title={r.matDetail}>
                    <span className="line-clamp-2 font-semibold break-words whitespace-normal text-black">{r.matDetail}</span>
                  </Td>
                  <Td className="tabular-nums">{r.qty.toLocaleString()} {r.unit}</Td>
                  <Td className="text-right tabular-nums">{currency(r.price)}</Td>
                  <Td title={r.note}><span className="line-clamp-2 break-words whitespace-normal">{r.note || "—"}</span></Td>
                  <Td className="tabular-nums">{r.updatedAt}</Td>
                  <Td className="w-14 text-right">
                    <RowMenu
                      label={`จัดการ ${r.matDetail}`}
                      items={[
                        { label: "ดูรายละเอียด", icon: "quick_reference_all", onSelect: () => onOpen(r.id) },
                        { label: "แก้ไข", icon: "stylus", onSelect: () => onEdit(r.id) },
                        { label: canDeleteReserve(r, openRefs) ? "ลบอะไหล่" : DELETE_BLOCKED, icon: "delete", danger: true, disabled: !canDeleteReserve(r, openRefs), onSelect: () => onDelete(r.id) },
                      ]}
                    />
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
          <Pagination page={cur} pageSize={size} total={rows.length} onPageChange={setPage} onPageSizeChange={(s) => { setSize(s); setPage(1); }} />
        </>
      )}
    </div>
  );
}
