"use client";
/** ตั้งค่ารายการตรวจรับยานพาหนะ (A6 · มติเจ้าของงาน 21/12/2569) — ลิสต์แม่แบบ · สร้าง/แก้/ลบ (ยกเว้นมาตรฐาน) · ช่อง "ทดสอบ" เลือกยานพาหนะแล้วดูว่าใช้แม่แบบไหน
 *  แม่แบบ = ชื่อ + ประเภท/ยี่ห้อ/รุ่น (เลือกได้หลายค่า · ตัวเลือกมาจากข้อมูลยานพาหนะในต้นแบบ) + รายการ (เพิ่ม/แก้/ลบ/เรียงลำดับ · ชนิด มี/ไม่มี หรือ มี/ไม่มี + ยี่ห้อ·จำนวน)
 *  ปุ่มบันทึกกดไม่ได้จนมีชื่อ + อย่างน้อย 1 รายการ + (ไม่ใช่มาตรฐาน) scope อย่างน้อย 1 ช่อง · ชื่อซ้ำไม่ได้
 *  ⚠ pending ทั้งหมด (ยังไม่ยืนยันกับ กฟภ.): ระดับแม่แบบ · กติกาคะแนน · ใครแก้ได้ · มาตรฐานแก้ไม่ได้ · ช่องกรอกพิเศษรองรับแค่ brand-qty (EC-116–118)
 *  component: Page header · Table · Row menu · Text input · Combobox · TagMultiSelect · Alert · Modal (ConfirmDialog) — ไม่มี store ในไฟล์นี้ (รับ props) */
import { useMemo, useState } from "react";
import { Alert } from "@ui/Alert";
import { Pill } from "@ui/Badge";
import { Button } from "@ui/Button";
import { Combobox } from "@ui/Combobox";
import { EmptyState } from "@ui/EmptyState";
import { ConfirmDialog } from "@ui/Modal";
import { PageHeader, SectionHeader } from "@ui/PageHeader";
import { RowMenu } from "@ui/RowMenu";
import { SelectField } from "@ui/SelectField";
import { DataTable, Td, Th } from "@ui/Table";
import { TextArea } from "@ui/TextArea";
import { TextField } from "@ui/TextField";
import { Modal } from "@ui/Modal";
import { TagMultiSelect } from "../shared/TagMultiSelect";
import { useLeaveGuard } from "../shared/useLeaveGuard";
import {
  canDeleteTemplate, newItemId, parseItemsText, selectTemplate, templateConflicts, validateTemplate,
  type ChecklistTemplate, type ItemKind, type TemplateDraft, type VehicleFacts,
} from "./checklist-template";

export interface SettingsVehicle extends VehicleFacts { plate: string }
const KINDS: { value: ItemKind; label: string }[] = [
  { value: "check", label: "มี / ไม่มี" },
  { value: "brand-qty", label: "มี / ไม่มี + ยี่ห้อ และจำนวน" },
];
const sorted = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
const scopeText = (t: ChecklistTemplate) => {
  const parts = [t.scope.types.length && `ประเภท: ${t.scope.types.join(", ")}`, t.scope.brands.length && `ยี่ห้อ: ${t.scope.brands.join(", ")}`, t.scope.models.length && `รุ่น: ${t.scope.models.join(", ")}`].filter(Boolean);
  return parts.length ? parts.join(" · ") : "ยานพาหนะที่ไม่ตรงแม่แบบอื่น";
};
const emptyDraft = (): TemplateDraft => ({ name: "", scope: { types: [], brands: [], models: [] }, items: [{ id: "i1", label: "", kind: "check" }] });

export function ChecklistSettings({ templates, vehicles, onSave, onDelete, onBack }: {
  templates: ChecklistTemplate[];
  /** ยานพาหนะในต้นแบบ — ใช้เป็นตัวเลือกประเภท/ยี่ห้อ/รุ่น · ช่องทดสอบ · ตรวจแม่แบบชนกัน */
  vehicles: SettingsVehicle[];
  /** คืน true เมื่อบันทึกสำเร็จ · id ว่าง = สร้างใหม่ */
  onSave: (draft: TemplateDraft, id?: string) => boolean;
  onDelete: (id: string) => boolean;
  onBack?: () => void;
}) {
  const [editing, setEditing] = useState<{ id?: string; draft: TemplateDraft; readOnly?: boolean } | null>(null);
  const [asking, setAsking] = useState<ChecklistTemplate | null>(null);
  const [testPlate, setTestPlate] = useState("");
  const conflicts = useMemo(() => templateConflicts(templates, vehicles), [templates, vehicles]);
  /** แม่แบบที่แต่ละคันใช้จริง (ตามกติกาเลือก) → นับต่อแม่แบบ ให้เห็นผลของการตั้งค่าโดยไม่ต้องไล่ทดสอบทีละคัน */
  const usage = useMemo(() => {
    const m = new Map<string, number>();
    for (const v of vehicles) { const id = selectTemplate(templates, v).template.id; m.set(id, (m.get(id) ?? 0) + 1); }
    return m;
  }, [templates, vehicles]);
  const nameOf = (id: string) => templates.find((t) => t.id === id)?.name ?? id;
  const tested = vehicles.find((v) => v.plate === testPlate);
  const result = tested ? selectTemplate(templates, tested) : null;

  if (editing) {
    return <TemplateForm key={editing.id ?? "new"} templates={templates} vehicles={vehicles} id={editing.id} initial={editing.draft} readOnly={editing.readOnly}
      onCancel={() => setEditing(null)} onSave={(d) => { if (onSave(d, editing.id)) { setEditing(null); return true; } return false; }} />;
  }
  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader
        crumbs={[{ label: "จัดการงาน Overhaul", onClick: onBack }, { label: "ตั้งค่ารายการตรวจรับยานพาหนะ" }]}
        title="ตั้งค่ารายการตรวจรับยานพาหนะ"
        subtitle="กำหนดรายการตรวจรับตามประเภท ยี่ห้อ หรือรุ่นของยานพาหนะ ยานพาหนะที่ไม่ตรงแม่แบบใดจะใช้แม่แบบมาตรฐาน"
        actions={<Button iconLeft="add" onClick={() => setEditing({ draft: emptyDraft() })}>เพิ่มแม่แบบ</Button>}
      />
      {conflicts.map((c) => (
        <Alert key={c.templateIds.join("|")} tone="warning" title={`แม่แบบ ${c.templateIds.map((id) => `"${nameOf(id)}"`).join(" และ ")} ตรงกับยานพาหนะชุดเดียวกัน (${c.vehicleCount} รายการ) ที่คะแนนเท่ากัน`}>
          ระบบใช้ "{nameOf(c.winnerId)}" เพราะสร้างก่อน · ปรับประเภท ยี่ห้อ หรือรุ่นของแม่แบบให้ต่างกันเพื่อไม่ให้ชน
        </Alert>
      ))}
      <section className="flex flex-col gap-4">
        <SectionHeader title="แม่แบบรายการตรวจรับ" />
        <DataTable label="รายการแม่แบบรายการตรวจรับ" striped cols={[220, 400, 120, 160, 64]}>
          <thead><tr><Th>ชื่อแม่แบบ</Th><Th>ขอบเขต</Th><Th>จำนวนรายการ</Th><Th>ใช้กับยานพาหนะ</Th><Th><span className="sr-only">จัดการ</span></Th></tr></thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.id}>
                <Td><span className="flex flex-wrap items-center gap-2 font-semibold text-black">{t.name}{t.standard && <Pill tone="gray">ค่าตั้งต้น</Pill>}</span></Td>
                <Td className="whitespace-normal">{scopeText(t)}</Td>
                <Td className="tabular-nums">{t.items.length}</Td>
                <Td className="tabular-nums">{usage.get(t.id) ?? 0} คัน</Td>
                <Td className="text-right">
                  <RowMenu label={`จัดการ ${t.name}`} items={[
                    t.standard
                      ? { label: "ดูรายการ", icon: "quick_reference_all", onSelect: () => setEditing({ id: t.id, draft: { name: t.name, scope: t.scope, items: t.items }, readOnly: true }) }
                      : { label: "แก้ไข", icon: "stylus", onSelect: () => setEditing({ id: t.id, draft: structuredClone({ name: t.name, scope: t.scope, items: t.items }) }) },
                    ...(canDeleteTemplate(t) ? [{ label: "ลบแม่แบบ", icon: "delete", danger: true, onSelect: () => setAsking(t) }] : []),
                  ]} />
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </section>
      <section className="flex flex-col gap-4" aria-label="ทดสอบการเลือกแม่แบบ">
        <SectionHeader title="ทดสอบการเลือกแม่แบบ" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Combobox label="ยานพาหนะ" placeholder="ค้นหาทะเบียน ยี่ห้อ หรือรุ่น" value={testPlate} onChange={setTestPlate}
            options={vehicles.map((v) => ({ value: v.plate, label: v.plate, sub: `${v.brand} ${v.model} · ${v.type}`, keywords: `${v.brand} ${v.model} ${v.type}` }))} />
          <div className="flex flex-col justify-end text-md text-black" aria-live="polite">
            {result && tested ? (
              <>
                <span>ยานพาหนะคันนี้ใช้แม่แบบ: <strong>{result.template.name}</strong> ({result.template.items.length} รายการ)</span>
                {result.tie.length > 1 && <span className="text-sm text-warning-700">คะแนนเท่ากับ: {result.tie.slice(1).map((t) => t.name).join(", ")} · ใช้ที่สร้างก่อน</span>}
              </>
            ) : <span className="text-gray-600">เลือกยานพาหนะเพื่อดูว่าใช้แม่แบบไหน</span>}
          </div>
        </div>
      </section>
      <ConfirmDialog
        open={!!asking}
        danger
        icon="delete"
        title="ลบแม่แบบ"
        description={asking ? `ต้องการลบ "${asking.name}" หรือไม่ ? งานที่เปิดขั้นตรวจรับไปแล้วจะยังใช้รายการเดิม` : ""}
        footerAlign="fill"
        confirmLabel="ลบ"
        onClose={() => setAsking(null)}
        onConfirm={() => { if (asking) onDelete(asking.id); setAsking(null); }}
      />
    </div>
  );
}

function TemplateForm({ templates, vehicles, id, initial, readOnly, onCancel, onSave }: {
  templates: ChecklistTemplate[]; vehicles: SettingsVehicle[]; id?: string; initial: TemplateDraft; readOnly?: boolean; onCancel: () => void; onSave: (d: TemplateDraft) => boolean;
}) {
  const [d, setD] = useState<TemplateDraft>(initial);
  const [touched, setTouched] = useState({ name: false, items: false });
  const [saving, setSaving] = useState(false);
  const [paste, setPaste] = useState<{ text: string } | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const errors = validateTemplate(d, templates, id);
  const standard = !!templates.find((t) => t.id === id)?.standard;
  /* มาตรฐานไม่มี scope — ไม่นับ scope เป็นเงื่อนไขของมาตรฐาน (แต่ฟอร์มมาตรฐานเป็นดูอย่างเดียวอยู่แล้ว) */
  const blocked = readOnly || !!errors.name || !!errors.items || (!standard && !!errors.scope);
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const { requestLeave, runSave, dialog } = useLeaveGuard(!readOnly && dirty, onCancel);
  const setScope = (k: keyof TemplateDraft["scope"], v: string[]) => setD((x) => ({ ...x, scope: { ...x.scope, [k]: v } }));
  const setItem = (i: number, p: Partial<TemplateDraft["items"][number]>) => setD((x) => ({ ...x, items: x.items.map((it, j) => (j === i ? { ...it, ...p } : it)) }));
  const move = (i: number, by: -1 | 1) => setD((x) => {
    const j = i + by;
    if (j < 0 || j >= x.items.length) return x;
    const items = [...x.items]; [items[i], items[j]] = [items[j], items[i]];
    return { ...x, items };
  });
  const types = useMemo(() => sorted(vehicles.map((v) => v.type)), [vehicles]);
  const brands = useMemo(() => sorted(vehicles.map((v) => v.brand)), [vehicles]);
  const models = useMemo(() => sorted(vehicles.filter((v) => !d.scope.brands.length || d.scope.brands.includes(v.brand)).map((v) => v.model).concat(d.scope.models)), [vehicles, d.scope.brands, d.scope.models]);
  /* ตัวอย่างสด: จำลองว่าบันทึกแม่แบบนี้แล้ว ยานพาหนะคันไหนจะใช้ (คิดรวมแม่แบบอื่นที่เฉพาะเจาะจงกว่า) — ไม่ต้องบันทึกก่อนค่อยไปทดสอบ */
  const preview = useMemo(() => {
    if (standard) return null;
    const me = { id: id ?? "__draft", name: d.name || "(แม่แบบนี้)", scope: d.scope, items: d.items, createdAt: templates.find((t) => t.id === id)?.createdAt ?? Number.MAX_SAFE_INTEGER };
    const all = [...templates.filter((t) => t.id !== id), me];
    return vehicles.filter((v) => selectTemplate(all, v).template.id === me.id);
  }, [standard, id, d.name, d.scope, d.items, templates, vehicles]);
  const title = readOnly ? `แม่แบบ ${d.name}` : id ? `แก้ไขแม่แบบ ${initial.name}` : "เพิ่มแม่แบบ";

  async function save() {
    setTouched({ name: true, items: true });
    if (blocked || saving) return;
    setSaving(true);
    await runSave(async () => onSave({ ...d, name: d.name.trim(), items: d.items.map((i) => ({ ...i, label: i.label.trim() })) }), (r) => r);
    setSaving(false);
  }
  return (
    <div className="flex flex-col gap-8 p-8 max-md:px-4">
      <PageHeader crumbs={[{ label: "ตั้งค่ารายการตรวจรับยานพาหนะ", onClick: () => requestLeave() }, { label: title }]} title={title} badge={standard ? <Pill tone="gray">ค่าตั้งต้น · แก้ไขไม่ได้</Pill> : undefined} />
      <section className="flex flex-col gap-4">
        <SectionHeader title="ข้อมูลแม่แบบ" />
        <TextField label="ชื่อแม่แบบ" placeholder="เช่น รถเครน HINO" readOnly={readOnly} value={d.name} onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))} error={touched.name || d.name.trim() ? errors.name : undefined} />
        {!standard && (
          <>
            <p className="text-sm text-gray-600">เลือกอย่างน้อย 1 ช่อง · เลือกได้หลายค่า · แม่แบบใช้กับยานพาหนะที่ตรงทุกช่องที่เลือก (ช่องที่ว่างไม่จำกัด)</p>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <TagMultiSelect label="ประเภทยานพาหนะ" optional placeholder="เลือกประเภทยานพาหนะ" options={types} value={d.scope.types} onChange={(v) => setScope("types", v)} />
              <TagMultiSelect label="ยี่ห้อ" optional placeholder="เลือกยี่ห้อ" options={brands} value={d.scope.brands} onChange={(v) => setScope("brands", v)} />
              <TagMultiSelect label="รุ่น" optional placeholder="เลือกรุ่น" options={models} value={d.scope.models} onChange={(v) => setScope("models", v)} />
            </div>
          </>
        )}
      </section>
      {preview && (
        <section className="flex flex-col gap-2" aria-label="ยานพาหนะที่จะใช้แม่แบบนี้" aria-live="polite">
          <SectionHeader title="ยานพาหนะที่จะใช้แม่แบบนี้" />
          {preview.length === 0
            ? <p className="text-md text-gray-600">ยังไม่มียานพาหนะที่ใช้แม่แบบนี้ — เลือกประเภท ยี่ห้อ หรือรุ่น</p>
            : <p className="text-md text-black"><strong>{preview.length} คัน</strong> · {preview.slice(0, 6).map((v) => v.plate).join(", ")}{preview.length > 6 ? ` และอีก ${preview.length - 6} คัน` : ""}</p>}
        </section>
      )}
      <section className="flex flex-col gap-4">
        <SectionHeader title="รายการตรวจรับ" actions={!readOnly && (
          <div className="flex items-center gap-2">
            <Button variant="secondary" iconLeft="content_paste" onClick={() => setPaste({ text: "" })}>วางหลายรายการ</Button>
            <Button variant="secondary" iconLeft="add" onClick={() => setD((x) => ({ ...x, items: [...x.items, { id: newItemId(x.items), label: "", kind: "check" }] }))}>เพิ่มรายการ</Button>
          </div>
        )} />
        {skipped.length > 0 && <Alert tone="warning" title={`ข้ามรายการที่ชื่อซ้ำ ${skipped.length} รายการ`}>{skipped.join(" · ")}</Alert>}
        {touched.items && errors.items && <p className="text-sm text-error-600">{errors.items}</p>}
        {d.items.length === 0 ? <EmptyState kind="data-empty" title="ยังไม่มีรายการ" description="กดเพิ่มรายการเพื่อกำหนดรายการตรวจรับ" /> : (
          <ol className="flex flex-col gap-3" aria-label="รายการตรวจรับในแม่แบบ">
            {d.items.map((it, i) => (
              <li key={it.id} className="grid grid-cols-1 items-end gap-3 rounded-lg border border-gray-200 p-4 md:grid-cols-[2rem_minmax(0,1fr)_16rem_auto]">
                <span className="pb-2 text-md font-semibold text-gray-600">{i + 1}.</span>
                <TextField aria-label={`ชื่อรายการที่ ${i + 1}`} placeholder="ชื่อรายการ" readOnly={readOnly} value={it.label} onChange={(e) => setItem(i, { label: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, items: true }))} />
                <SelectField aria-label={`ชนิดรายการที่ ${i + 1}`} readOnly={readOnly} value={it.kind} onChange={(e) => setItem(i, { kind: e.target.value as ItemKind })} options={KINDS} />
                {!readOnly && (
                  <div className="flex items-center gap-1">
                    <Button variant="tertiary" iconOnly="arrow_upward" aria-label={`เลื่อนรายการที่ ${i + 1} ขึ้น`} disabled={i === 0} onClick={() => move(i, -1)} />
                    <Button variant="tertiary" iconOnly="arrow_downward" aria-label={`เลื่อนรายการที่ ${i + 1} ลง`} disabled={i === d.items.length - 1} onClick={() => move(i, 1)} />
                    <Button variant="tertiary" iconOnly="delete" aria-label={`ลบรายการที่ ${i + 1}`} onClick={() => setD((x) => ({ ...x, items: x.items.filter((_, j) => j !== i) }))} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" size="lg" onClick={() => requestLeave()}>{readOnly ? "ย้อนกลับ" : "ยกเลิก"}</Button>
        {!readOnly && <Button size="lg" onClick={save} loading={saving} disabled={blocked}>บันทึก</Button>}
      </div>
      <Modal
        open={!!paste}
        onClose={() => setPaste(null)}
        title="วางหลายรายการ"
        description="พิมพ์หรือวางรายการ 1 บรรทัดต่อ 1 ข้อ · ต่อท้ายบรรทัดด้วย | ยี่ห้อ ถ้าข้อนั้นต้องระบุยี่ห้อและจำนวน"
        size="lg"
        confirmLabel="เพิ่มรายการ"
        confirmDisabled={!paste?.text.trim()}
        onConfirm={() => {
          if (!paste) return;
          /* แถวว่าง (เช่นแถวตั้งต้นของแม่แบบใหม่) ถูกแทนที่ด้วยรายการที่วาง */
          const kept = d.items.filter((i) => i.label.trim());
          const r = parseItemsText(paste.text, kept);
          setD((x) => ({ ...x, items: [...kept, ...r.items] }));
          setSkipped(r.skipped);
          setTouched((t) => ({ ...t, items: true }));
          setPaste(null);
        }}
      >
        <TextArea label="รายการ" rows={12} placeholder={"ยางอะไหล่\nแบตเตอรี่ | ยี่ห้อ\nประแจถอดล้อ"} value={paste?.text ?? ""} onChange={(e) => setPaste({ text: e.target.value })} />
      </Modal>
      {dialog}
    </div>
  );
}
