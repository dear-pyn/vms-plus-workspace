"use client";

import { useState } from "react";
import { Button } from "@ui/Button";
import { DateField, parseThaiDate } from "@ui/DateField";
import { EmptyState } from "@ui/EmptyState";
import { Modal } from "@ui/Modal";
import { SectionHeader } from "@ui/PageHeader";
import { DataTable, Td, Th } from "@ui/Table";
import { TextField } from "@ui/TextField";

export interface InstalledMachine {
  id: string;
  vehicleKey: string;
  name: string;
  serviceDate: string;
  serviceTask: string;
}

export function InstalledMachines({ rows, vehicleKey, onSave }: {
  rows: InstalledMachine[];
  vehicleKey: string;
  onSave: (row: InstalledMachine) => void;
}) {
  const [draft, setDraft] = useState<InstalledMachine | null>(null);
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <SectionHeader title="เครื่องมือกลและเครื่องจักรที่ติดตั้ง" actions={
        <Button variant="secondary" iconLeft="add" onClick={() => setDraft({ id: "", vehicleKey, name: "", serviceDate: "", serviceTask: "" })}>
          เพิ่มเครื่องจักร
        </Button>
      } />
      {rows.length ? (
        <DataTable label="เครื่องจักรที่ติดตั้ง">
          <thead><tr><Th>เครื่องจักร</Th><Th>งานบำรุงรักษา</Th><Th>วันนัดบำรุงรักษา</Th><Th>จัดการ</Th></tr></thead>
          <tbody>{rows.map((row) => (
            <tr key={row.id}>
              <Td>{row.name}</Td><Td>{row.serviceTask || "—"}</Td><Td>{row.serviceDate || "—"}</Td>
              <Td><Button variant="tertiary" onClick={() => setDraft(row)}>แก้ไข {row.name}</Button></Td>
            </tr>
          ))}</tbody>
        </DataTable>
      ) : <EmptyState kind="data-empty" title="ยังไม่มีเครื่องจักรที่ติดตั้ง" />}
      {draft && <Modal open title={draft.id ? "แก้ไขเครื่องจักร" : "เพิ่มเครื่องจักร"} confirmLabel="บันทึก" onClose={() => setDraft(null)}
        confirmDisabled={!draft.name.trim() || (!!(draft.serviceDate || draft.serviceTask) && (!parseThaiDate(draft.serviceDate) || !draft.serviceTask.trim()))}
        onConfirm={() => {
          onSave({ ...draft, id: draft.id || crypto.randomUUID(), name: draft.name.trim(), serviceTask: draft.serviceTask.trim() });
          setDraft(null);
        }}
      >
        <div className="flex flex-col gap-4">
          <TextField label="ชื่อเครื่องจักร" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <TextField label="งานบำรุงรักษา" optional value={draft.serviceTask} onChange={(e) => setDraft({ ...draft, serviceTask: e.target.value })} />
          <DateField label="วันนัดบำรุงรักษา" optional value={draft.serviceDate} onChange={(value) => setDraft({ ...draft, serviceDate: value })} />
        </div>
      </Modal>}
    </section>
  );
}
