"use client";
/** รายละเอียดอะไหล่ในคลังสำรอง (แบบเดียวกับหน้ารายละเอียดอู่/ศูนย์บริการ · เจ้าของงาน 25 พ.ย. 2569)
 *  ข้อมูลพัสดุ (กล่อง gray-50) + ประวัติการเคลื่อนไหว (เพิ่ม · ปรับยอด) · ลบได้เมื่อคงเหลือ 0 (EC-67) */
import { currency } from "@rules/currency.mjs";
import { Button } from "@ui/Button";
import { ContentItem as Item, PageHeader, SectionLabel } from "@ui/PageHeader";
import { DataTable, Td, Th } from "@ui/Table";
import { canDeleteReserve, DELETE_BLOCKED, MOVE_LABEL, type ReserveItem } from "./types";

const BOX = "grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg bg-gray-50 p-6 md:grid-cols-2 xl:grid-cols-4";

export function ReserveDetail({ item, openRefs, onBack, onEdit, onDelete }: { item: ReserveItem; openRefs?: ReadonlySet<string>; onBack: () => void; onEdit: () => void; onDelete: () => void }) {
  const moves = [...item.moves].reverse();
  const deletable = canDeleteReserve(item, openRefs);
  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader
        crumbs={[{ label: "คลังสำรอง", onClick: onBack }, { label: item.matNo ?? item.matDetail }]}
        title={item.matDetail}
        actions={
          <>
            <Button variant="secondaryDanger" iconLeft="delete" disabled={!deletable} title={deletable ? undefined : DELETE_BLOCKED} onClick={onDelete}>ลบอะไหล่</Button>
            <Button variant="secondary" iconLeft="stylus" onClick={onEdit}>แก้ไข</Button>
          </>
        }
      />
      <section className="flex flex-col gap-5">
        <SectionLabel title="ข้อมูลอะไหล่" />
        <dl className={BOX}>
          <Item label="ชื่ออะไหล่">{item.matDetail}</Item>
          <Item label="รหัสอะไหล่">{item.matNo ?? "—"}</Item>
          <Item label="คงเหลือ">{`${item.qty.toLocaleString()} ${item.unit}`}</Item>
          <Item label="ราคาต่อหน่วย (บาท)">{currency(item.price)}</Item>
          <Item label="อัปเดตล่าสุด">{item.updatedAt}</Item>
          <Item label="หมายเหตุ">{item.note ? <span className="whitespace-pre-wrap">{item.note}</span> : "—"}</Item>
        </dl>
      </section>
      <section className="flex flex-col gap-5">
        <SectionLabel title="ประวัติการเคลื่อนไหว" />
        <DataTable label="ประวัติการเคลื่อนไหว" cols={[180, 200, 220, 140, 140, 220]}>
          <thead><tr><Th>วันที่</Th><Th>รายการ</Th><Th>อ้างอิง</Th><Th>จำนวน</Th><Th>คงเหลือ</Th><Th>ผู้ทำรายการ</Th></tr></thead>
          <tbody>
            {/* MTD-827 empty state: ปกติมีแถว "เพิ่ม" ตั้งแต่สร้างเสมอ · ข้อมูลนำเข้า/ข้อมูลเก่าที่ไม่มีประวัติ แสดงแถวเดียวแทนตารางว่าง */}
            {!moves.length && (
              <tr><Td colSpan={6} className="text-center text-gray-600">ยังไม่มีประวัติการเคลื่อนไหว</Td></tr>
            )}
            {moves.map((m, i) => (
              <tr key={i}>
                <Td className="tabular-nums">{m.at}</Td>
                {/* feedback v2 1 ธ.ค. 2569: คอลัมน์ประเภทไม่ต้องมี sub text (หมายเหตุของรายการ) */}
                <Td>{MOVE_LABEL[m.kind]}</Td>
                <Td>{m.reference ?? "—"}</Td>
                <Td className="tabular-nums">{m.qty > 0 ? "+" : ""}{m.qty.toLocaleString()} {item.unit}</Td>
                <Td className="tabular-nums">{m.balance.toLocaleString()} {item.unit}</Td>
                <Td>{m.by}</Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </section>
    </div>
  );
}
