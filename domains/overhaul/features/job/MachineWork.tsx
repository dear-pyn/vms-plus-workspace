"use client";

import { useState } from "react";
import { currency } from "@rules/currency.mjs";
import { Button } from "@ui/Button";
import { DateField, parseThaiDate } from "@ui/DateField";
import { Modal } from "@ui/Modal";
import { SectionHeader } from "@ui/PageHeader";
import { DataTable, Td, Th } from "@ui/Table";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { MoneyField, parseMoney } from "../plan/VehicleModals";
import type { MachineWorkEntry } from "../po/types";

export function MachineWork({ entries, onChange }: { entries: MachineWorkEntry[]; onChange?: (entries: MachineWorkEntry[]) => void }) {
  const [draft, setDraft] = useState<MachineWorkEntry | null>(null);
  const [labor, setLabor] = useState("");
  const [partsCost, setPartsCost] = useState("");
  function open(entry?: MachineWorkEntry) {
    setDraft(entry ?? { id: "", machine: "", parts: "", labor: 0, partsCost: 0, operator: "", start: "", end: "" });
    setLabor(entry ? currency(entry.labor) : "");
    setPartsCost(entry ? currency(entry.partsCost) : "");
  }
  const start = draft && parseThaiDate(draft.start);
  const end = draft && parseThaiDate(draft.end);
  const laborValue = parseMoney(labor);
  const partsValue = parseMoney(partsCost);
  const valid = draft?.machine.trim() && draft.operator.trim() && start && end && end >= start && Number.isFinite(laborValue) && Number.isFinite(partsValue);
  if (!onChange && !entries.length) return null;
  return (
    <section className="flex flex-col gap-4">
      <SectionHeader title="รายการซ่อมบำรุงเครื่องจักร" actions={onChange && (
        <Button variant="secondary" iconLeft="add" onClick={() => open()}>เพิ่มรายการ</Button>
      )} />
      {entries.length > 0 && (
        <DataTable label="รายการซ่อมบำรุงเครื่องจักร">
          <thead><tr><Th>เครื่องจักร</Th><Th>อะไหล่ที่ใช้</Th><Th>ค่าแรง (บาท)</Th><Th>ค่าอะไหล่ (บาท)</Th><Th>ผู้ดำเนินการ</Th><Th>วันที่เริ่ม–สิ้นสุด</Th>{onChange && <Th>จัดการ</Th>}</tr></thead>
          <tbody>{entries.map((entry) => (
            <tr key={entry.id}>
              <Td>{entry.machine}</Td><Td><span className="whitespace-pre-wrap">{entry.parts || "—"}</span></Td>
              <Td>{currency(entry.labor)}</Td><Td>{currency(entry.partsCost)}</Td><Td>{entry.operator}</Td>
              <Td>{entry.start} – {entry.end}</Td>
              {onChange && <Td><Button variant="tertiary" onClick={() => open(entry)}>แก้ไข {entry.machine}</Button></Td>}
            </tr>
          ))}</tbody>
        </DataTable>
      )}
      {draft && onChange && (
        <Modal open title={draft.id ? "แก้ไขรายการซ่อมบำรุง" : "เพิ่มรายการซ่อมบำรุง"} confirmLabel="บันทึก" onClose={() => setDraft(null)}
          confirmDisabled={!valid}
          onConfirm={() => {
            if (!valid) return;
            const entry = { ...draft, id: draft.id || crypto.randomUUID(), machine: draft.machine.trim(), operator: draft.operator.trim(), parts: draft.parts.trim(), labor: laborValue, partsCost: partsValue };
            onChange(draft.id ? entries.map((row) => row.id === draft.id ? entry : row) : [...entries, entry]);
            setDraft(null);
          }}
        >
          <div className="flex flex-col gap-4">
            <TextField label="เครื่องจักร" value={draft.machine} onChange={(e) => setDraft({ ...draft, machine: e.target.value })} />
            <TextArea label="อะไหล่ที่ใช้" optional value={draft.parts} onChange={(e) => setDraft({ ...draft, parts: e.target.value })} />
            <MoneyField label="ค่าแรง (บาท)" placeholder="0.00" value={labor} onChange={setLabor} />
            <MoneyField label="ค่าอะไหล่ (บาท)" placeholder="0.00" value={partsCost} onChange={setPartsCost} />
            <TextField label="ผู้ดำเนินการ" value={draft.operator} onChange={(e) => setDraft({ ...draft, operator: e.target.value })} />
            <DateField label="วันที่เริ่มดำเนินการ" value={draft.start} onChange={(value) => setDraft({ ...draft, start: value })} />
            <DateField label="วันที่สิ้นสุดการดำเนินการ" value={draft.end} min={start || undefined} onChange={(value) => setDraft({ ...draft, end: value })} />
          </div>
        </Modal>
      )}
    </section>
  );
}
