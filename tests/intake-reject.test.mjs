import { test } from 'node:test';
import assert from 'node:assert/strict';
import { intakeDataChanged, signaturesReset, rejectIntake, signIntake, intakeLocked, intakeRejections, bothSigned } from '../domains/overhaul/features/job/intake.ts';

const base = () => ({ date: '01/11/2569', mileageKm: 1, checks: [], photos: [], log: [], approvals: [
  { side: 'หน่วยงาน', staffId: 'A', sentAt: '02/12/2569 09:00', requestId: 'r1' },
  { side: 'กบค.', staffId: 'B', sentAt: '02/12/2569 09:01', requestId: 'r2' },
] });

test('MTD-858: reject needs a pending request of that signer and a reason', () => {
  const i = base();
  assert.equal(rejectIntake(i, 'A', 't', 'นาย ก', '   '), i);
  assert.equal(rejectIntake(i, 'Z', 't', 'นาย ซ', 'ข้อมูลผิด'), i);
  const signed = signIntake(i, 'A', 't', 'นาย ก');
  assert.equal(rejectIntake(signed, 'A', 't2', 'นาย ก', 'ข้อมูลผิด'), signed);
});

test('MTD-858: reject closes the request, unlocks step 2 and preserves the signed other side', () => {
  const afterB = signIntake(base(), 'B', '02/12/2569 09:05', 'นาย ข');
  const r = rejectIntake(afterB, 'A', '02/12/2569 09:10', 'นาย ก', ' เลขไมล์ไม่ตรง ');
  assert.deepEqual(r.approvals.map(a => [a.side, a.result, a.reason]), [['หน่วยงาน', 'rejected', 'เลขไมล์ไม่ตรง'], ['กบค.', 'approved', undefined]]);
  assert.equal(intakeLocked(r), false);
  assert.equal(bothSigned(r), false);
  assert.equal(r.approvals[1].at, '02/12/2569 09:05');
  assert.deepEqual(intakeRejections(r), [{ at: '02/12/2569 09:10', who: 'นาย ก', reason: 'เลขไมล์ไม่ตรง' }]);
});

test('MTD-858: a pending request still locks; rejection history keeps every round newest first', () => {
  assert.equal(intakeLocked(base()), true);
  let i = rejectIntake(base(), 'A', 't1', 'นาย ก', 'รอบ 1');
  i = { ...i, approvals: [{ side: 'หน่วยงาน', staffId: 'A', sentAt: 't2', requestId: 'r3' }] };
  i = rejectIntake(i, 'A', 't3', 'นาย ก', 'รอบ 2');
  assert.deepEqual(intakeRejections(i).map(h => h.reason), ['รอบ 2', 'รอบ 1']);
});

test('B1 (แบบ A): ปฏิเสธอย่างเดียวไม่แก้ข้อมูล → ไม่ล้างลายเซ็น · แก้ข้อมูลส่วนบน → ล้าง', () => {
  const afterB = signIntake(base(), 'B', 't', 'นาย ข');
  const r = rejectIntake(afterB, 'A', 't2', 'นาย ก', 'ข้อมูลผิด');
  assert.equal(signaturesReset(r.approvals, false), false);
  assert.equal(signaturesReset(r.approvals, true), true);
});
test('B1: ไม่มีใครเซ็น → ไม่มีอะไรให้ล้าง', () => {
  assert.equal(signaturesReset(base().approvals, true), false);
});
test('B1 (แบบ A): แก้วันที่ · เลขไมล์ · ชั่วโมงทำงาน · รายการตรวจ · รูป อย่างใดอย่างหนึ่ง = ข้อมูลถูกแก้', () => {
  const b = { date: '01/11/2569', mileageKm: 100, engineHours: 50, checks: [{ item: 'x', has: true }], photos: [] };
  assert.equal(intakeDataChanged(b, { ...b }), false);
  assert.equal(intakeDataChanged(b, { ...b, date: '02/11/2569' }), true);
  assert.equal(intakeDataChanged(b, { ...b, mileageKm: 101 }), true);
  assert.equal(intakeDataChanged(b, { ...b, engineHours: 51 }), true);
  assert.equal(intakeDataChanged(b, { ...b, checks: [{ item: 'x', has: false }] }), true);
  assert.equal(intakeDataChanged(b, { ...b, photos: [{ id: 'p1' }] }), true);
});
test('B1: ชั่วโมงทำงาน undefined กับ null ถือว่าเท่ากัน (ไม่ล้างโดยไม่ได้แก้)', () => {
  const b = { date: 'd', mileageKm: 1, checks: [], photos: [] };
  assert.equal(intakeDataChanged(b, { ...b, engineHours: null }), false);
});
