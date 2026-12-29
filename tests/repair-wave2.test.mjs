import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as model from '../domains/repair/features/model.ts';
import * as ext from '../domains/repair/features/ext.ts';
import * as mode from '../domains/repair/prototype/extMode.ts';

/* Wave 2 งานซ่อม (25/12/2569): RS-04 Smart Inventory 5 ผล · RS-10 คืนอะไหล่ตามแหล่งที่มา · RS-08 แก้/ลบความคืบหน้า · RS-06 ยกเลิกพร้อมเหตุผล · RS-05 ซ่อมเอง/อู่
   ⚠ pending: ทุกข้อเป็นค่าเริ่มต้นที่เสนอ ยังไม่ยืนยันกับ กฟภ. (OQ-P1 · OQ-P2 · OQ-P3 · OQ-F2 · OQ-F3 · OQ-F4) */
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const NOW = '25/12/2569 10:00';
const MAIN = { a1: 0, a2: 6, a3: 2 };

/* ---------------- RS-04 ---------------- */
test('RS-04: SI 13 โหมดตาม §3.2 ครบ ตามลำดับ · ค่าเริ่ม ok', () => {
  assert.deepEqual(mode.SI_MODES.map((m) => m.value), ['ok', 'stock-retry', 'stock-reject', 'stock-slow', 'stock-unknown', 'send-timeout', 'send-rejected', 'sending', 'unknown', 'status-retry', 'cancel-retry', 'cancel-rejected', 'cancel-unknown']);
  assert.equal(mode.SI_MODES[0].label, 'ปกติ');
  assert.equal(mode.getSiMode(), 'ok');
});

test('RS-04: ดึงยอดคงคลัง 5 ผล (EC-R27) — ok มียอด+เวลา · ล้มไม่มียอด · ไม่ทราบผลแสดงยอดล่าสุด+เวลาเดิม', () => {
  const ok = ext.siStockFor('ok', MAIN, NOW);
  assert.deepEqual(ok, { outcome: 'ok', stock: MAIN, at: NOW });
  const retry = ext.siStockFor('stock-retry', MAIN, NOW);
  assert.equal(retry.outcome, 'retry'); assert.equal(retry.error.retryable, true); assert.equal('stock' in retry, false);
  const rej = ext.siStockFor('stock-reject', MAIN, NOW);
  assert.equal(rej.outcome, 'reject'); assert.equal(rej.error.retryable, false); assert.equal(rej.error.text, 'ไม่พบรหัสอะไหล่ใน Smart Inventory');
  assert.equal(ext.siStockFor('stock-slow', MAIN, NOW), null, 'ช้า = ยังไม่ตอบ');
  const last = { stock: { a1: 0, a2: 4 }, at: '25/12/2569 09:00' };
  const unk = ext.siStockFor('stock-unknown', MAIN, NOW, last);
  assert.equal(unk.outcome, 'unknown'); assert.deepEqual(unk.stock, last.stock); assert.equal(unk.at, last.at);
  for (const m of ['send-timeout', 'send-rejected', 'sending', 'unknown', 'status-retry', 'cancel-retry']) assert.equal(ext.siStockFor(m, MAIN, NOW).outcome, 'ok', `${m} ไม่กระทบการดึงยอด`);
});

test('RS-04: เลือกแหล่งอะไหล่ — SI ถ้ายอดพอ · ไม่พอ/ดึงยอดไม่ได้ = คลังสำรอง · ไม่มีเลย = จัดหาเอง (EC-R03)', () => {
  assert.equal(ext.pickSource({ main: 6, spare: 0 }, 2, 6), 'smart');
  assert.equal(ext.pickSource({ main: 0, spare: 1 }, 1, 0), 'spare');
  assert.equal(ext.pickSource({ main: 2, spare: 1 }, 3, 2), 'self');
  assert.equal(ext.pickSource({ main: 6, spare: 3 }, 2, undefined), 'spare', 'ดึงยอด SI ไม่ได้ → เหลือคลังสำรอง');
  assert.equal(ext.pickSource({ main: 6, spare: 0 }, 2, undefined), 'self');
  const lines = ext.withSources([{ partId: 'a2', qty: 2 }, { partId: 'a1', qty: 1 }], (id) => ({ a1: { main: 0, spare: 1 }, a2: { main: 6, spare: 0 } })[id], { a1: 0, a2: 6 });
  assert.deepEqual(lines.map((l) => l.source), ['smart', 'spare']);
});

test('RS-04: ส่งใบเบิก 5 ผล (EC-115) — ok มีเลขเอกสาร · ล้มทั้งสองแบบมีเหตุผล · ช้า · ไม่ทราบผล', () => {
  assert.deepEqual(ext.siSendFor('ok', 'SI-1'), { outcome: 'ok', docNo: 'SI-1' });
  const t = ext.siSendFor('send-timeout', 'SI-1');
  assert.equal(t.outcome, 'retry'); assert.equal(t.error.text, 'ระบบ Smart Inventory ไม่ตอบ'); assert.equal(t.error.retryable, true);
  const r = ext.siSendFor('send-rejected', 'SI-1');
  assert.equal(r.outcome, 'reject'); assert.equal(r.error.text, 'ไม่พบรหัสพนักงานของผู้อนุมัติ'); assert.equal(r.error.retryable, false);
  assert.equal(ext.siSendFor('sending', 'SI-1').outcome, 'slow');
  assert.equal(ext.siSendFor('unknown', 'SI-1').outcome, 'unknown');
  for (const m of ['stock-retry', 'stock-reject', 'stock-slow', 'stock-unknown', 'status-retry', 'cancel-retry']) assert.equal(ext.siSendFor(m, 'SI-1').outcome, 'ok', m);
});

test('RS-04: ส่งไม่สำเร็จ = ไม่เก็บแถว ไม่ตัดคลังสำรอง · modal ค้างข้อมูล (EC-115) · ผลที่บันทึกได้มีเฉพาะ ok', () => {
  assert.equal(ext.sendEffect({ outcome: 'ok', docNo: 'x' }), 'save');
  assert.equal(ext.sendEffect({ outcome: 'retry', error: ext.SI_ERRORS.timeout }), 'keep-open-toast');
  assert.equal(ext.sendEffect({ outcome: 'reject', error: ext.SI_ERRORS.employee }), 'keep-open-toast');
  assert.equal(ext.sendEffect({ outcome: 'slow' }), 'keep-open-sending');
  assert.equal(ext.sendEffect({ outcome: 'unknown' }), 'keep-open-unknown');
  const t = ext.siFailureToast(ext.SI_ERRORS.timeout);
  assert.equal(t.title, 'ส่งใบเบิกไป Smart Inventory ไม่สำเร็จ');
  assert.equal(t.description, 'ระบบ Smart Inventory ไม่ตอบ · ข้อมูลยังอยู่ในกล่อง แก้ไขแล้วกดยืนยันอีกครั้ง');
});

test('RS-04: ปุ่มยืนยันเบิกปิดจนมี ≥1 รายการ จำนวน >0 · ปิดตอนยอดช้า/กำลังส่ง', () => {
  const l = [{ partId: 'a2', qty: 1, source: 'smart' }];
  assert.equal(ext.canConfirmSend(l, 'ok', false), true);
  assert.equal(ext.canConfirmSend([], 'ok', false), false);
  assert.equal(ext.canConfirmSend([{ partId: 'a2', qty: 0 }], 'ok', false), false);
  assert.equal(ext.canConfirmSend(l, 'slow', false), false);
  assert.equal(ext.canConfirmSend(l, 'loading', false), false);
  assert.equal(ext.canConfirmSend(l, 'ok', true), false, 'กำลังส่ง');
  for (const ph of ['retry', 'reject', 'unknown']) assert.equal(ext.canConfirmSend(l, ph, false), true, `${ph} ยังเบิกคลังสำรอง/จัดซื้อได้`);
});

test('RS-04: บันทึกผลส่งสำเร็จ — เฉพาะแถว smart ได้เลขเอกสาร + PENDING_ORDER · แถวสำรอง/จัดหาเองไม่มี si', () => {
  const lines = ext.applySiSent([{ partId: 'a2', qty: 2, source: 'smart' }, { partId: 'a1', qty: 1, source: 'spare' }, { partId: 'a3', qty: 3, source: 'self' }], 'SI-9', NOW);
  assert.deepEqual(lines[0].si, { docNo: 'SI-9', status: 'PENDING_ORDER', checkedAt: NOW });
  assert.equal(lines[1].si, undefined); assert.equal(lines[2].si, undefined);
  assert.deepEqual(ext.siDocsOf(lines), ['SI-9']);
});

test('RS-04: ดึงสถานะใบเบิก 5 ผล (EC-R28) — ok เปลี่ยนป้าย · ล้มคงป้ายเดิม · ไม่พบใบ · ช้า · ไม่ทราบผล', () => {
  assert.deepEqual(ext.siStatusFor('ok', { status: 'PENDING_ORDER', at: NOW }), { outcome: 'ok', status: 'COMPLETED', at: NOW });
  assert.equal(ext.siStatusFor('status-retry', { status: 'PENDING_ORDER', at: NOW }).outcome, 'retry');
  const nf = ext.siStatusFor('ok', { status: 'PENDING_ORDER', at: NOW, found: false });
  assert.equal(nf.outcome, 'reject'); assert.equal(nf.error.text, 'ไม่พบใบเบิกใน Smart Inventory');
  assert.equal(ext.siStatusFor('sending', { at: NOW }).outcome, 'slow');
  assert.equal(ext.siStatusFor('unknown', { at: NOW }).outcome, 'unknown');
  const lines = ext.applySiSent([{ partId: 'a2', qty: 2, source: 'smart' }], 'SI-9', 't0');
  assert.equal(ext.applySiStatus(lines, 'SI-9', 'COMPLETED', NOW)[0].si.status, 'COMPLETED');
  const kept = ext.keepSiStatus(lines, 'SI-9', NOW, ext.SI_ERRORS.timeout);
  assert.equal(kept[0].si.status, 'PENDING_ORDER', 'ล้ม = คงป้ายเดิม'); assert.equal(kept[0].si.checkedAt, 't0'); assert.equal(kept[0].si.error.text, 'ระบบ Smart Inventory ไม่ตอบ');
  assert.equal(ext.applySiStatus(lines, 'SI-9', 'UNKNOWN', NOW)[0].si.status, 'UNKNOWN');
});

test('RS-04: ป้ายสถานะแถว §2 (ฟ้า/เหลือง/เขียว/เทา/เทา) + ใบที่ยังไม่เบิกครบ (เตือนตอนปิดงาน EC-68)', () => {
  assert.deepEqual(ext.SI_BADGE.SENDING, { label: 'กำลังส่งไป Smart Inventory', tone: 'info' });
  assert.deepEqual(ext.SI_BADGE.PENDING_ORDER, { label: 'รอเบิกจากคลัง', tone: 'warning' });
  assert.deepEqual(ext.SI_BADGE.COMPLETED, { label: 'เบิกแล้ว', tone: 'success' });
  assert.deepEqual(ext.SI_BADGE.UNKNOWN, { label: 'ไม่ทราบสถานะ', tone: 'gray' });
  assert.deepEqual(ext.SI_BADGE.CANCELLED, { label: 'ยกเลิกแล้ว', tone: 'gray' });
  const base = ext.applySiSent([{ partId: 'a2', qty: 2, source: 'smart' }, { partId: 'a1', qty: 1, source: 'spare' }], 'SI-9', 't');
  assert.equal(ext.siNotSettled(base).length, 1);
  assert.equal(ext.siNotSettled(ext.applySiStatus(base, 'SI-9', 'COMPLETED', 't')).length, 0);
  assert.equal(ext.siNotSettled(ext.applySiStatus(base, 'SI-9', 'CANCELLED', 't')).length, 0);
});

test('RS-04/RS-06: ยกเลิกใบเบิก 5 ผล (EC-R29)', () => {
  assert.equal(ext.siCancelFor('ok').outcome, 'ok');
  assert.equal(ext.siCancelFor('cancel-retry').outcome, 'retry');
  const rej = ext.siCancelFor('cancel-rejected');
  assert.equal(rej.outcome, 'reject'); assert.equal(rej.error.retryable, false);
  assert.equal(ext.siCancelFor('sending').outcome, 'ok', 'โหมดอื่นไม่กระทบ');
  assert.equal(ext.siCancelFor('cancel-unknown').outcome, 'unknown');
});

test('RS-04: ต่อสาย — แผง Mock มีโหมด SI 13 ตัว · StepParts มี modal เบิก SI + ป้าย + ทางเดิมยังอยู่ · ExtCalls ครบ 4 ฟังก์ชัน SI', () => {
  const tools = src('domains/repair/prototype/RepairMockTools.tsx');
  assert.match(tools, /label="Smart Inventory"/); assert.match(tools, /SI_MODES/); assert.match(tools, /useSiMode/);
  const calls = src('domains/repair/prototype/extCalls.ts');
  for (const f of ['siStock', 'siSend', 'siStatus', 'siCancel']) assert.match(calls, new RegExp(`async ${f}\\(`));
  const parts = src('domains/repair/features/SiRequisition.tsx');
  for (const t of ['ยืนยันเบิกอะไหล่', 'ตรวจสอบรายการเบิกอะไหล่', 'ข้อมูลส่วนหัวใบเบิก', 'ผู้อนุมัติการเบิก', 'ยอดคงคลัง ณ', 'ดึงยอด Smart Inventory ไม่ได้', 'ไม่พบรหัสอะไหล่ใน Smart Inventory', 'กำลังดึงยอดคงคลัง', 'ไม่ทราบยอดคงคลังจาก Smart Inventory', 'ส่งใบเบิกไป Smart Inventory สำเร็จ', 'เลขที่เอกสาร', 'ดึงสถานะอีกครั้ง', 'กำลังส่ง…', 'AddedTag']) assert.ok(parts.includes(t), t);
  const steps = src('domains/repair/features/ProcessSteps.tsx');
  assert.match(steps, /SiRequisition/);
  assert.match(steps, /ยืนยันเบิกอะไหล่/, 'ทาง "ยืนยันเบิกใน VMS Plus" เดิมยังอยู่ (OQ-P1)');
});

/* ---------------- RS-10 คืนอะไหล่ตามแหล่งที่มา (EC-R31) ---------------- */
test('RS-10: คืนเข้าคลังสำรองเฉพาะแถว source=spare · SI เหลือไม่คืนอัตโนมัติ · ใบเก่าไม่มี source = ไม่ระบุแหล่ง ไม่คืน', () => {
  const j = {
    id: 'j1', no: 'RRZ6900009',
    parts: { locked: true, lines: [{ partId: 'a1', qty: 3, source: 'spare' }, { partId: 'a2', qty: 5, source: 'smart' }, { partId: 'a3', qty: 2, source: 'self' }, { partId: 'a6', qty: 4 }] },
    post: { used: { a1: 1, a2: 2, a3: 0, a6: 1 } },
  };
  assert.deepEqual(model.spareReturns(j), [{ partId: 'a1', qty: 2 }]);
  assert.deepEqual(model.smartLeftovers(j), [{ partId: 'a2', qty: 3 }]);
  assert.equal(model.spareReturnCount(j), 1);
  assert.equal(model.SOURCE_LABEL.smart, 'Smart Inventory'); assert.equal(model.SOURCE_LABEL.spare, 'คลังสำรอง'); assert.equal(model.SOURCE_LABEL.self, 'จัดหาเอง'); assert.equal(model.SOURCE_LABEL.none, 'ไม่ระบุแหล่ง');
  assert.equal(model.SOURCE_LABEL.undefined, undefined);
  assert.deepEqual(model.spareReturns({ ...j, post: undefined }), [], 'ไม่ได้ระบุจำนวนที่ใช้ = ใช้ครบ ไม่คืน');
  assert.deepEqual(model.spareReturns({ ...j, parts: { locked: true, lines: [{ partId: 'a1', qty: 3, source: 'spare' }] }, post: { used: { a1: 3 } } }), [], 'ใช้ครบ ไม่มีของคืน');
});

test('RS-10: บัญชีคืนคลังสำรอง — รหัสรายการคงที่ต่อใบ+อะไหล่ (ปิดซ้ำไม่ซ้ำ) · ข้อความประวัติ "คืนจากใบแจ้งซ่อม {เลข}"', () => {
  const j = { id: 'j1', no: 'RRZ6900009', parts: { locked: true, lines: [{ partId: 'a1', qty: 3, source: 'spare' }] }, post: { used: { a1: 1 } } };
  const e1 = model.spareLedgerEntries(j, 'close', NOW);
  assert.deepEqual(e1, [{ id: 'j1:a1:close', at: NOW, partId: 'a1', qty: 2, jobNo: 'RRZ6900009', note: 'คืนจากใบแจ้งซ่อม RRZ6900009' }]);
  assert.deepEqual(model.spareLedgerEntries(j, 'close', NOW), e1);
  assert.equal(model.spareLedgerEntries(j, 'cancel', NOW)[0].qty, 3, 'ยกเลิก = คืนทั้งที่เบิกไว้');
  assert.equal(model.spareLedgerEntries(j, 'cancel', NOW)[0].id, 'j1:a1:cancel');
});

/* ---------------- RS-08 แก้/ลบความคืบหน้า (EC-R12) ---------------- */
test('RS-08: แก้ไขไม่เปลี่ยนเวลาเดิม เก็บ editedAt · ลบได้เมื่อมี ≥2 แถว · ลบแถวสุดท้ายไม่ได้', () => {
  const rows = [{ at: 'a', detail: 'x', pct: 10, id: 'r1' }, { at: 'b', detail: 'y', pct: 50, id: 'r2' }];
  const e = model.editProgress(rows, 'r2', { detail: ' ถอดซีล ', pct: 60, note: 'n' }, 'T');
  assert.deepEqual(e[1], { at: 'b', detail: 'ถอดซีล', pct: 60, note: 'n', id: 'r2', editedAt: 'T' });
  assert.deepEqual(e[0], rows[0]);
  assert.equal(model.editProgress(rows, 'nope', { detail: 'x', pct: 1, note: '' }, 'T'), null);
  assert.equal(model.canDeleteProgress(rows), true);
  assert.equal(model.canDeleteProgress([rows[0]]), false);
  assert.deepEqual(model.deleteProgress(rows, 'r1'), [rows[1]]);
  assert.equal(model.deleteProgress([rows[0]], 'r1'), null);
  assert.equal(model.deleteProgress(rows, 'nope'), null);
});

test('RS-08: ใบเก่าที่แถวไม่มี id ได้ id จากลำดับ · แถวใหม่มี id ไม่ซ้ำ', () => {
  const rows = [{ at: 'a', detail: 'x', pct: 10 }, { at: 'b', detail: 'y', pct: 50 }];
  assert.equal(model.progressId(rows[1], 1), 'p1');
  assert.equal(model.progressId({ ...rows[1], id: 'z' }, 1), 'z');
  const e = model.editProgress(rows, 'p0', { detail: 'q', pct: 11, note: '' }, 'T');
  assert.equal(e[0].detail, 'q');
  assert.deepEqual(model.deleteProgress(rows, 'p1').map((r) => r.detail), ['x']);
  const added = model.addProgress(rows, { detail: ' c ', pct: 70, note: '' }, 'T2', 'seed');
  assert.equal(added.length, 3); assert.equal(added[2].detail, 'c'); assert.ok(added[2].id);
  assert.notEqual(added[2].id, model.addProgress(added, { detail: 'd', pct: 80, note: '' }, 'T3', 'seed2')[3].id);
});

/* ---------------- RS-06 ยกเลิกใบแจ้งซ่อมพร้อมเหตุผล (EC-R29 · EC-R30) ---------------- */
test('RS-06: ใครยกเลิกได้ — ผู้แจ้ง · ผู้อนุมัติขั้นปัจจุบัน · กบค. · admin · ก่อนปิดงานเท่านั้น', () => {
  const j = (status, o = {}) => ({ status, ...o });
  assert.equal(model.canCancel('origin', j('waiting_unit_head_approval')), true);
  assert.equal(model.canCancel('unitHead', j('waiting_unit_head_approval')), true);
  assert.equal(model.canCancel('ecd', j('waiting_unit_head_approval')), false, 'ไม่ใช่ผู้อนุมัติขั้นนี้');
  assert.equal(model.canCancel('med', j('repair_in_progress')), true);
  assert.equal(model.canCancel('admin', j('repair_in_progress')), true);
  assert.equal(model.canCancel('medHead', j('waiting_closing_approval', { approverId: 'p7' })), true);
  assert.equal(model.canCancel('medHead', j('waiting_closing_approval', { approverId: 'p3' })), false, 'ผู้อนุมัติที่ถูกเลือกเท่านั้น');
  for (const s of ['job_closed', 'cancelled', 'not_approved']) assert.equal(model.canCancel('admin', j(s)), false, `${s} จบแล้ว`);
});

test('RS-06: ผลกระทบก่อนยกเลิก — อะไหล่คลังสำรองที่เบิกแล้ว · ใบเบิก SI ที่ยังไม่ยกเลิก', () => {
  const j = { status: 'repair_in_progress', parts: { locked: true, lines: [{ partId: 'a1', qty: 1, source: 'spare' }, { partId: 'a2', qty: 2, source: 'smart', si: { docNo: 'SI-1', status: 'PENDING_ORDER' } }, { partId: 'a6', qty: 1, source: 'smart', si: { docNo: 'SI-1', status: 'PENDING_ORDER' } }, { partId: 'a4', qty: 1, source: 'smart', si: { docNo: 'SI-0', status: 'CANCELLED' } }] } };
  assert.deepEqual(model.cancelImpact(j), { spareCount: 1, siDocs: ['SI-1'] });
  assert.deepEqual(model.cancelImpact({ status: 'waiting_unit_head_approval' }), { spareCount: 0, siDocs: [] });
});

test('RS-06: ยกเลิกต้องมีเหตุผล · เก็บขั้นที่ยกเลิก+จำนวนคืนคลังสำรอง · คง closedEarly ให้หน้าเดิมแสดง', () => {
  const j = { status: 'repair_in_progress', parts: { locked: true, lines: [{ partId: 'a1', qty: 1, source: 'spare' }] } };
  assert.deepEqual(model.cancelPatch(j, '  ', 'p1', 'T'), { error: 'reason' });
  const p = model.cancelPatch(j, ' ไม่ซ่อมแล้ว ', 'p1', 'T');
  assert.equal(p.status, 'cancelled');
  assert.deepEqual(p.patch.cancel, { reason: 'ไม่ซ่อมแล้ว', byId: 'p1', at: 'T', fromStatus: 'repair_in_progress', returnedSpare: 1 });
  assert.equal(p.patch.closedEarly, 'ไม่ซ่อมแล้ว');
});

test('RS-06: ยกเลิกใบเบิกไม่สำเร็จ/ไม่ทราบผล = ใบงานไม่ถูกยกเลิก (ผลของการเรียกยกเลิกทีละใบ)', () => {
  assert.equal(model.cancelFlowNext([]), 'cancel-job', 'ไม่มีใบเบิก');
  assert.equal(model.cancelFlowNext([{ outcome: 'ok' }, { outcome: 'ok' }]), 'cancel-job');
  assert.equal(model.cancelFlowNext([{ outcome: 'ok' }, { outcome: 'retry' }]), 'stop-retry');
  assert.equal(model.cancelFlowNext([{ outcome: 'reject' }]), 'stop-issued');
  assert.equal(model.cancelFlowNext([{ outcome: 'unknown' }]), 'stop-unknown');
  assert.equal(model.cancelFlowNext([{ outcome: 'slow' }]), 'stop-slow');
});

/* ---------------- RS-05 ซ่อมเอง 3 ฝ่าย + ขั้นอู่เพิ่ม (EC-R38) ---------------- */
test('RS-05: ใครซ่อมเอง — กรย. · ต้นทาง · อู่ไม่ใช่ซ่อมเอง', () => {
  /* 28/12/2569: กรย. ซ่อมเอง = กระบวนการ 7 ขั้นเหมือน กบค. (ไม่ใช่หน้า 3 ขั้น) */
  assert.equal(model.selfRepairBy({ status: 'waiting_ecd_action', method: 'ecd' }), null);
  assert.equal(model.processStep({ status: 'waiting_ecd_action', method: 'ecd' }), 1);
  assert.equal(model.canAct('ecd', { status: 'preparing_spare_parts', method: 'ecd' }), true);
  assert.equal(model.canAct('med', { status: 'preparing_spare_parts', method: 'ecd' }), false);
  assert.equal(model.canAct('med', { status: 'preparing_spare_parts', method: 'med' }), true);
  assert.equal(model.selfRepairBy({ status: 'returned_for_self_repair' }), 'origin');
  assert.equal(model.selfRepairBy({ status: 'self_repair_in_progress', method: 'garage' }), null);
  assert.equal(model.selfRepairBy({ status: 'self_repair_in_progress', method: 'garage', external: { garageId: 'g1' } }), null);
  assert.equal(model.selfRepairBy({ status: 'repair_in_progress', method: 'med' }), 'med');
});

test('RS-05: ปิดงานซ่อมเอง ต้องมีผลซ่อม + ค่าแรง ≥ 0 + อะไหล่ (หรือติ๊กไม่ใช้) — ปุ่มปิดจนครบ', () => {
  const ok = { result: 'เปลี่ยนซีลแล้ว', labor: '500', parts: [{ partId: 'a1', qty: 1 }], noParts: false };
  assert.deepEqual(model.selfResultErrors(ok), []);
  assert.deepEqual(model.selfResultErrors({ ...ok, result: '  ' }), ['result']);
  assert.deepEqual(model.selfResultErrors({ ...ok, labor: '' }), ['labor']);
  assert.deepEqual(model.selfResultErrors({ ...ok, labor: '0' }), [], 'ค่าแรง 0.00 ขึ้นไป');
  assert.deepEqual(model.selfResultErrors({ ...ok, labor: '-1' }), ['labor']);
  assert.deepEqual(model.selfResultErrors({ ...ok, parts: [] }), ['parts']);
  assert.deepEqual(model.selfResultErrors({ ...ok, parts: [], noParts: true }), []);
  assert.deepEqual(model.selfResultErrors({ result: '', labor: '', parts: [], noParts: false }), ['result', 'labor', 'parts']);
  assert.equal(model.SELF_ERRORS.result, 'กรุณาระบุผลการซ่อม');
  assert.equal(model.SELF_ERRORS.labor, 'กรุณาระบุค่าแรงตั้งแต่ 0.00 ขึ้นไป');
});

test('RS-05: ขั้นอู่เพิ่ม — ตรวจรับไม่ผ่านต้องมีเหตุผล · เปิดแล้วต้องตรวจรับผ่านก่อนปิดงาน · ปิดอยู่ = ทางเดิม', () => {
  assert.deepEqual(model.acceptancePatch({ extraSteps: true }, 'fail', ' ', 'p6', 'T'), { error: 'reason' });
  assert.equal(model.ACCEPT_REASON_ERROR, 'กรุณาระบุเหตุผลที่ตรวจรับไม่ผ่าน');
  const f = model.acceptancePatch({ extraSteps: true, stage: 3 }, 'fail', 'ยังรั่ว', 'p6', 'T');
  assert.equal(f.external.stage, 2, 'ไม่ผ่าน = กลับขั้นดำเนินการซ่อม');
  assert.deepEqual(f.external.acceptance, { result: 'fail', reason: 'ยังรั่ว', byId: 'p6', at: 'T' });
  const p = model.acceptancePatch({ extraSteps: true, stage: 3 }, 'pass', '', 'p6', 'T');
  assert.equal(p.external.acceptance.result, 'pass');
  assert.equal(model.garageCloseReady({ extraSteps: false }), true, 'ปิดอยู่ = ไม่ต้องตรวจรับ');
  assert.equal(model.garageCloseReady({ extraSteps: true }), false);
  assert.equal(model.garageCloseReady({ extraSteps: true, hireApproved: { at: 'T', byId: 'p1' }, acceptance: { result: 'pass', byId: 'p1', at: 'T' } }), true);
  assert.equal(model.garageCloseReady({ extraSteps: true, hireApproved: { at: 'T', byId: 'p1' }, acceptance: { result: 'fail', reason: 'x', byId: 'p1', at: 'T' } }), false);
});

test('ต่อสาย Wave 2: ความคืบหน้า แก้/ลบ · ยกเลิกทุกสถานะ · ซ่อมเองมีแผงบันทึกผล · ปิดงานมีคอลัมน์แหล่งที่มา', () => {
  const steps = src('domains/repair/features/ProcessSteps.tsx');
  for (const t of ['ลบบันทึกความคืบหน้า', 'ลบบันทึก', 'บันทึกการแก้ไขสำเร็จ', 'ลบบันทึกความคืบหน้าสำเร็จ', 'แก้ไขเมื่อ', 'แหล่งที่มา', 'คืนเข้าคลังสำรอง', 'ของเหลือจาก Smart Inventory ไม่คืนอัตโนมัติ']) assert.ok(steps.includes(t), t);
  const detail = src('domains/repair/features/RepairDetail.tsx');
  for (const t of ['ยกเลิกใบแจ้งซ่อม', 'มีอะไหล่ที่เบิกแล้ว', 'มีใบเบิก Smart Inventory', 'ยกเลิกใบเบิก Smart Inventory ไม่สำเร็จ', 'ยกเลิกไม่ได้ อะไหล่ถูกเบิกจ่ายแล้ว', 'ยกเลิกใบแจ้งซ่อมสำเร็จ', 'กำลังยกเลิก…']) assert.ok(detail.includes(t), t);
  const g = src('domains/repair/features/GarageSteps.tsx');
  for (const t of ['บันทึกผลการซ่อม', 'บันทึกและปิดงาน', 'ปิดงานซ่อม', 'ปิดงานแล้วแก้ไขข้อมูลไม่ได้', 'ปิดงานซ่อมสำเร็จ', 'ใบเสนอราคา', 'ระบุอู่และราคา', 'มีการเบิกอะไหล่']) assert.ok(g.includes(t), t);
  /* 29 ธ.ค. 2569: อู่ = ระบุอู่+ราคา → ปิดงาน · ตัดขั้นอนุมัติจ้าง/ตรวจรับ/นำรถเข้าอู่ */
  for (const t of ['อนุมัติจ้าง', 'ตรวจรับงาน', 'นำยานพาหนะเข้าอู่']) assert.ok(!g.includes(t), `ต้องไม่มี ${t}`);
});
