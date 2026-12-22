import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_ID, standardTemplate, matchesTemplate, specificity, selectTemplate, templateConflicts, takeSnapshot, checksFromItems, validateTemplate, canDeleteTemplate, resolveChecks, newItemId,
} from '../domains/overhaul/features/job/checklist-template.ts';
import { emptyChecks, validateIntakeForSign, INTAKE_CHECKS, BATTERY } from '../domains/overhaul/features/job/intake.ts';

/* A6 (มติ 21/12/2569 · ยังไม่ยืนยันกับ กฟภ.): แม่แบบรายการตรวจรับ dynamic ตามประเภท/ยี่ห้อ/รุ่น (หลายค่า) */
const T = (id, name, scope, createdAt, items = [{ id: 'i1', label: 'ข้อ 1', kind: 'check' }]) => ({ id, name, scope: { types: [], brands: [], models: [], ...scope }, items, createdAt });
const V = (type, brand, model) => ({ type, brand, model });
const std = standardTemplate();

test('A6: แม่แบบมาตรฐาน = 13 ข้อเดิม ลบไม่ได้ · ข้อแบตเตอรี่เป็น brand-qty', () => {
  assert.equal(std.id, STANDARD_ID);
  assert.deepEqual(std.items.map((i) => i.label), INTAKE_CHECKS);
  assert.equal(std.items.length, 13);
  assert.equal(std.items.find((i) => i.label === BATTERY).kind, 'brand-qty');
  assert.equal(std.items.filter((i) => i.kind === 'brand-qty').length, 1);
  assert.equal(canDeleteTemplate(std), false);
  assert.equal(canDeleteTemplate(T('x', 'x', { types: ['a'] }, 1)), true);
});

test('A6: จับคู่ — ทุก scope ที่ไม่ว่างต้องมีค่าของยานพาหนะ (หลายค่า)', () => {
  const t = T('a', 'ก', { types: ['รถเครน 10 ตัน', 'รถกระเช้า'], brands: ['HINO', 'ISUZU'] }, 1);
  assert.equal(matchesTemplate(t, V('รถกระเช้า', 'ISUZU', 'FVM')), true);
  assert.equal(matchesTemplate(t, V('รถกระเช้า', 'FUSO', 'FJ')), false, 'ยี่ห้อไม่อยู่ในรายการ');
  assert.equal(matchesTemplate(t, V('รถเจาะหลุมปักเสา', 'HINO', 'X')), false, 'ประเภทไม่อยู่ในรายการ');
  assert.equal(matchesTemplate(T('b', 'ข', { models: ['FM2P'] }, 1), V('ใดก็ได้', 'ใดก็ได้', 'FM2P')), true, 'scope ที่ว่างไม่จำกัด');
});

test('A6: ความเฉพาะเจาะจง = รุ่น 4 + ยี่ห้อ 2 + ประเภท 1 (เฉพาะ scope ที่ไม่ว่าง)', () => {
  assert.equal(specificity(T('a', 'a', { types: ['t'] }, 1)), 1);
  assert.equal(specificity(T('a', 'a', { brands: ['b'] }, 1)), 2);
  assert.equal(specificity(T('a', 'a', { models: ['m'] }, 1)), 4);
  assert.equal(specificity(T('a', 'a', { types: ['t', 'u'], brands: ['b', 'c'], models: ['m', 'n'] }, 1)), 7);
});

test('A6: เลือกแม่แบบ — รุ่น > ยี่ห้อ > ประเภท > มาตรฐาน', () => {
  const byType = T('t', 'ตามประเภท', { types: ['รถเครน 10 ตัน'] }, 1);
  const byBrand = T('b', 'ตามยี่ห้อ', { brands: ['HINO'] }, 2);
  const byModel = T('m', 'ตามรุ่น', { models: ['FM2P'] }, 3);
  const all = [byType, byBrand, byModel];
  const v = V('รถเครน 10 ตัน', 'HINO', 'FM2P');
  assert.equal(selectTemplate(all, v).template.id, 'm');
  assert.equal(selectTemplate([byType, byBrand], v).template.id, 'b');
  assert.equal(selectTemplate([byType], v).template.id, 't');
  assert.equal(selectTemplate([byType, byBrand, byModel], V('รถกระเช้า', 'ISUZU', 'FVM')).template.id, STANDARD_ID, 'ไม่ตรงใด → มาตรฐาน');
  assert.equal(selectTemplate([], v).template.id, STANDARD_ID);
  /* ประเภท+ยี่ห้อ (3) ชนะ รุ่นล้วน? ไม่ — รุ่น 4 ชนะ 3 · แต่ ยี่ห้อ+ประเภท (3) ชนะ ยี่ห้อล้วน (2) */
  const typeBrand = T('tb', 'ประเภท+ยี่ห้อ', { types: ['รถเครน 10 ตัน'], brands: ['HINO'] }, 4);
  assert.equal(selectTemplate([byBrand, typeBrand], v).template.id, 'tb');
  assert.equal(selectTemplate([typeBrand, byModel], v).template.id, 'm');
});

test('A6: คะแนนเท่ากัน → ใช้แม่แบบที่สร้างก่อน และรายงานว่าชน', () => {
  const a = T('a', 'ก', { brands: ['HINO'] }, 10);
  const b = T('b', 'ข', { brands: ['HINO', 'ISUZU'] }, 5);
  const r = selectTemplate([a, b], V('x', 'HINO', 'y'));
  assert.equal(r.template.id, 'b');
  assert.deepEqual(r.tie.map((t) => t.id), ['b', 'a']);
  assert.equal(selectTemplate([a, b], V('x', 'ISUZU', 'y')).tie.length, 1, 'ไม่ชนถ้าตรงใบเดียว');
  assert.equal(selectTemplate([a], V('x', 'HINO', 'y')).tie.length, 1);
});

test('A6: เตือนแม่แบบชนกัน — รวมจากชุดยานพาหนะ', () => {
  const a = T('a', 'ก', { brands: ['HINO'] }, 10);
  const b = T('b', 'ข', { brands: ['HINO'] }, 5);
  const c = T('c', 'ค', { models: ['FVM'] }, 1);
  const fleet = [V('รถเครน', 'HINO', 'FM2P'), V('รถเครน 5', 'HINO', 'FG8J'), V('กระเช้า', 'ISUZU', 'FVM')];
  const w = templateConflicts([a, b, c], fleet);
  assert.equal(w.length, 1);
  assert.deepEqual(w[0].templateIds.sort(), ['a', 'b']);
  assert.equal(w[0].vehicleCount, 2);
  assert.equal(w[0].winnerId, 'b');
  assert.deepEqual(templateConflicts([a, c], fleet), []);
});

test('A6: snapshot คัดลอกรายการ — แก้แม่แบบทีหลังไม่เปลี่ยน snapshot', () => {
  const t = T('a', 'ก', { brands: ['HINO'] }, 1, [{ id: 'i1', label: 'ข้อ 1', kind: 'check' }, { id: 'i2', label: 'ข้อ 2', kind: 'brand-qty' }]);
  const snap = takeSnapshot(t, '21/12/2569 10:00');
  assert.equal(snap.templateId, 'a'); assert.equal(snap.templateName, 'ก'); assert.equal(snap.items.length, 2);
  t.items[0].label = 'แก้แล้ว'; t.items.push({ id: 'i3', label: 'ใหม่', kind: 'check' }); t.name = 'เปลี่ยนชื่อ';
  assert.equal(snap.items[0].label, 'ข้อ 1'); assert.equal(snap.items.length, 2); assert.equal(snap.templateName, 'ก');
  const checks = checksFromItems(snap.items);
  assert.deepEqual(checks.map((c) => [c.item, c.kind]), [['ข้อ 1', 'check'], ['ข้อ 2', 'brand-qty']]);
  assert.equal(checks[0].brand, undefined); assert.equal(checks[1].brand, ''); assert.equal(checks[1].count, '');
  assert.ok(checks.every((c) => c.has === null && c.damaged === false));
});

test('A6: งานเก่าไม่มี snapshot ใช้ 13 ข้อเดิม · ลบแม่แบบหลังมี snapshot งานไม่พัง', () => {
  assert.deepEqual(resolveChecks({ intake: undefined, snapshot: undefined }).map((c) => c.item), INTAKE_CHECKS);
  const old = emptyChecks().slice(0, 3);
  assert.equal(resolveChecks({ intake: { checks: old }, snapshot: undefined }), old, 'ข้อมูลที่บันทึกแล้วมาก่อน');
  const snap = takeSnapshot(T('gone', 'ถูกลบ', { brands: ['HINO'] }, 1, [{ id: 'i1', label: 'ข้อ X', kind: 'check' }]), 'x');
  assert.deepEqual(resolveChecks({ intake: undefined, snapshot: snap }).map((c) => c.item), ['ข้อ X']);
  assert.equal(resolveChecks({ intake: { checks: [] }, snapshot: snap }).length, 1, 'checks ว่างในงานใหม่ → ใช้ snapshot');
});

test('A6: ตรวจก่อนบันทึกแม่แบบ — ชื่อ · รายการ · scope · ชื่อซ้ำ · รายการซ้ำ', () => {
  const ok = { name: 'ใหม่', scope: { types: ['a'], brands: [], models: [] }, items: [{ id: 'i1', label: 'ก', kind: 'check' }] };
  assert.deepEqual(validateTemplate(ok, []), {});
  assert.ok(validateTemplate({ ...ok, name: '  ' }, []).name);
  assert.ok(validateTemplate({ ...ok, items: [] }, []).items);
  assert.ok(validateTemplate({ ...ok, items: [{ id: 'i1', label: ' ', kind: 'check' }] }, []).items);
  assert.ok(validateTemplate({ ...ok, items: [{ id: 'i1', label: 'ก', kind: 'check' }, { id: 'i2', label: 'ก', kind: 'check' }] }, []).items);
  assert.ok(validateTemplate({ ...ok, scope: { types: [], brands: [], models: [] } }, []).scope);
  assert.ok(validateTemplate(ok, [T('o', 'ใหม่', { types: ['x'] }, 1)]).name, 'ชื่อซ้ำ');
  assert.ok(validateTemplate(ok, [T('o', 'มาตรฐาน', {}, 1), std]).name === undefined);
  assert.ok(validateTemplate({ ...ok, name: std.name }, [std]).name, 'ชื่อซ้ำกับมาตรฐาน');
  assert.deepEqual(validateTemplate(ok, [T('self', 'ใหม่', { types: ['x'] }, 1)], 'self'), {}, 'แก้ใบตัวเองไม่ถือว่าซ้ำ');
  assert.equal(newItemId([{ id: 'i1' }, { id: 'i2' }]), 'i3');
});

test('A6: validateIntakeForSign อ่านรายการจาก snapshot (ไม่ผูก 13 ข้อ)', () => {
  const snap = takeSnapshot(T('a', 'ก', { brands: ['HINO'] }, 1, [{ id: 'i1', label: 'ข้อ 1', kind: 'check' }, { id: 'i2', label: 'ปั๊มไฮดรอลิก', kind: 'brand-qty' }]), 'x');
  const base = { date: '01/11/2569', mileage: '1,000', hours: '', delivererId: 'a', receiverId: 'b' };
  const unanswered = checksFromItems(snap.items);
  assert.ok(validateIntakeForSign({ ...base, checks: unanswered }).checks, 'ยังไม่ตอบ');
  const answered = unanswered.map((c) => ({ ...c, has: false }));
  assert.deepEqual(validateIntakeForSign({ ...base, checks: answered }), {}, 'มี 2 ข้อก็ผ่าน ไม่ต้อง 13');
  const has = answered.map((c) => (c.kind === 'brand-qty' ? { ...c, has: true } : c));
  const e = validateIntakeForSign({ ...base, checks: has });
  assert.ok(e.brand1 && e.count1, JSON.stringify(e));
  const filled = has.map((c) => (c.kind === 'brand-qty' ? { ...c, brand: 'X', count: '2' } : c));
  assert.deepEqual(validateIntakeForSign({ ...base, checks: filled }), {});
  /* รายการเฉพาะคัน (custom) ต้องตอบ */
  const custom = [...answered, { item: 'รายการเฉพาะคัน', has: null, damaged: false, wrongModel: false, note: '', kind: 'check', custom: true }];
  assert.ok(validateIntakeForSign({ ...base, checks: custom }).checks);
  assert.ok(validateIntakeForSign({ ...base, checks: [] }).checks, 'ไม่มีรายการเลย = ไม่ผ่าน');
});

import { parseItemsText } from '../domains/overhaul/features/job/checklist-template.ts';
test('A6: วางหลายบรรทัด → รายการ (ตัดเลขนำหน้า · | ยี่ห้อ = brand-qty · ข้ามว่าง/ซ้ำ)', () => {
  const r = parseItemsText('1. ยางอะไหล่\n2) แบตเตอรี่ | ยี่ห้อ+จำนวน\n\n- ประแจถอดล้อ\n• ยางอะไหล่\nแม่แรง |ยี่ห้อ\n', [{ id: 'i1', label: 'แม่แรง' }]);
  assert.deepEqual(r.items.map((i) => [i.id, i.label, i.kind]), [['i2', 'ยางอะไหล่', 'check'], ['i3', 'แบตเตอรี่', 'brand-qty'], ['i4', 'ประแจถอดล้อ', 'check']]);
  assert.deepEqual(r.skipped, ['ยางอะไหล่', 'แม่แรง']);
  assert.deepEqual(parseItemsText('  \n\n', []), { items: [], skipped: [] });
});
