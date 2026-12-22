import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signaturesReset, rejectIntake, signIntake, intakeLocked, intakeRejections, bothSigned } from '../domains/overhaul/features/job/intake.ts';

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

test('B1: ส่งใหม่หลังมีฝ่ายปฏิเสธ → ล้างลายเซ็นเดิม แม้ข้อมูลร่วมไม่เปลี่ยน', () => {
  const afterB = signIntake(base(), 'B', 't', 'นาย ข');
  const r = rejectIntake(afterB, 'A', 't2', 'นาย ก', 'ข้อมูลผิด');
  assert.equal(signaturesReset(r.approvals, false), true);
  assert.equal(signaturesReset(r.approvals, true), true);
});
test('B1: ไม่มีใครเซ็น → ไม่มีอะไรให้ล้าง · ไม่มีฝ่ายปฏิเสธและข้อมูลร่วมไม่เปลี่ยน → คงลายเซ็น', () => {
  assert.equal(signaturesReset(base().approvals, true), false);
  const signedOnly = signIntake(base(), 'B', 't', 'นาย ข').approvals;
  assert.equal(signaturesReset(signedOnly, false), false);
  assert.equal(signaturesReset(signedOnly, true), true);
});
