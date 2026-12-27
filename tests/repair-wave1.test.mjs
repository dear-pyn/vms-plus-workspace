import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as model from '../domains/repair/features/model.ts';
import * as ext from '../domains/repair/features/ext.ts';
import * as mode from '../domains/repair/prototype/extMode.ts';
import { STATUSES, PEOPLE } from '../domains/repair/mock/data.ts';

/* Wave 1 งานซ่อม (25/12/2569): RS-01 ส่งอนุมัติ/แก้ไขผู้อนุมัติ · RS-02 HR 5 ผล · RS-03 ส่งกลับแก้ไข · RS-07 ปฏิเสธลงนาม · RS-14
   ⚠ pending: ทุกข้อยกเว้น G7 (ผู้ส่งเลือกผู้อนุมัติปิดงาน) เป็นค่าเริ่มต้นที่เสนอ ยังไม่ยืนยันกับ กฟภ. (OQ-F1 · OQ-F5 · OQ-A1..A5) */
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const people = PEOPLE.filter((p) => ['p3', 'p7', 'p8', 'p9'].includes(p.id));
const job = (o = {}) => ({ id: 'j1', no: 'RRZ6900001', status: 'waiting_closing_approval', ...o });

test('ฐาน: สถานะใหม่ returned_for_edit + cancelled มีครบ ติดป้ายเพิ่มใหม่', () => {
  for (const c of ['returned_for_edit', 'cancelled']) {
    const s = STATUSES.find((x) => x.code === c);
    assert.ok(s, c);
    assert.equal(s.evidence, 'added');
  }
  assert.equal(STATUSES.find((x) => x.code === 'not_approved')?.terminal, true, 'ทาง "ไม่อนุมัติ" เดิมยังเป็นสถานะจบ (EC-R16)');
  assert.equal(STATUSES.find((x) => x.code === 'returned_for_edit')?.terminal, undefined);
});

test('ฐาน: ผู้แจ้ง (origin) ทำต่อได้ที่ returned_for_edit คนอื่นไม่ได้ · admin ทำได้', () => {
  assert.deepEqual(model.ACTOR.returned_for_edit, ['origin']);
  assert.equal(model.canAct('origin', 'returned_for_edit'), true);
  assert.equal(model.canAct('unitHead', 'returned_for_edit'), false);
  assert.equal(model.canAct('admin', 'returned_for_edit'), true);
});

test('RS-01: คนที่ไม่ได้ถูกเลือกไม่เห็นงานรออนุมัติ (ปิดงาน/รับงาน) · คนที่ถูกเลือกเห็น', () => {
  for (const status of ['waiting_closing_approval', 'waiting_med_head_approval']) {
    const j = job({ status, approverId: 'p3' }); // เลือกหัวหน้าหน่วยงาน
    assert.equal(model.canAct('unitHead', j), true, `${status} ถูกเลือก`);
    assert.equal(model.canAct('medHead', j), false, `${status} ไม่ได้ถูกเลือก`);
    assert.equal(model.canAct('admin', j), true);
  }
  assert.equal(model.canAct('medHead', job({ approverId: 'p7' })), true);
  assert.equal(model.canAct('medHead', job()), true, 'ใบเก่าไม่มี approverId = ตาม role เดิม');
  assert.equal(model.canAct('unitHead', job()), false);
  assert.equal(model.canAct('medHead', job({ status: 'found_additional_symptoms', approverId: 'p3' })), true, 'สถานะอื่นไม่กรองตามผู้ถูกเลือก');
});

test('RS-01: ส่งอนุมัติ เก็บผู้อนุมัติ/เบอร์/ผู้ส่ง/ขั้นเดิม', () => {
  const p = model.sendApprovalPatch(job({ status: 'waiting_med_closing_report' }), 'close', { id: 'p7', phone: ' 081-000-0006 ' }, 'p4', '25/12/2569 10:00', 'n1');
  assert.equal(p.approverId, 'p7');
  assert.deepEqual(p.approvals, [{ kind: 'close', approverId: 'p7', approverPhone: '081-000-0006', sentById: 'p4', sentAt: '25/12/2569 10:00', noticeId: 'n1', fromStatus: 'waiting_med_closing_report', cancelledAt: undefined }].map(({ cancelledAt, ...r }) => r));
  const r = model.sendApprovalPatch(job({ status: 'waiting_unit_head_approval' }), 'request', { id: 'p3' }, 'p1', 't', 'n0');
  assert.equal('approverId' in r, false, 'ส่งแจ้งซ่อม (request) ไม่ตั้ง approverId ที่ inbox กรอง');
});

test('RS-01/EC-R24: แก้ไขผู้อนุมัติ = ยกเลิกการส่งเดิม + ส่งใหม่ id ใหม่ · ถอนแจ้งเตือนเดิม · ไม่มีผู้แทนอัตโนมัติ', () => {
  const sent = { ...job({ approverId: 'p7' }), ...model.sendApprovalPatch(job({ status: 'waiting_med_closing_report' }), 'close', { id: 'p7' }, 'p4', 't1', 'n-old') };
  const j = job({ ...sent, notices: [{ id: 'n-old', to: 'medHead' }, { id: 'other', to: 'med' }] });
  const r = model.changeApproverPatch(j, { id: 'p3', phone: '' }, 'p4', 't2', 'n-new');
  assert.equal('error' in r, false);
  assert.equal(r.patch.approverId, 'p3');
  assert.equal(r.patch.approvals.length, 2);
  assert.equal(r.patch.approvals[0].cancelledAt, 't2');
  assert.equal(r.patch.approvals[1].noticeId, 'n-new');
  assert.notEqual(r.patch.approvals[1].noticeId, r.patch.approvals[0].noticeId);
  assert.deepEqual(r.patch.notices.map((n) => n.id), ['other']);
  assert.equal(model.activeApproval({ status: j.status, approvals: r.patch.approvals }).approverId, 'p3');
  assert.deepEqual(model.changeApproverPatch(j, { id: 'p7' }, 'p4', 't2', 'x'), { error: 'same' });
});

test('RS-01: ผู้อนุมัติดำเนินการแล้ว (ไม่ใช่สถานะรออนุมัติ) เปลี่ยนผู้อนุมัติไม่ได้', () => {
  assert.deepEqual(model.changeApproverPatch(job({ status: 'job_closed', approvals: [] }), { id: 'p3' }, 'p4', 't', 'n'), { error: 'acted' });
  assert.deepEqual(model.changeApproverPatch(job({ approvals: [] }), { id: 'p3' }, 'p4', 't', 'n'), { error: 'none' });
});

test('RS-02: HR 5 ผล — ok มีรายชื่อ · ที่เหลือไม่มีรายชื่อบางส่วน ไม่ตกไปใช้ mock เงียบ ๆ', () => {
  assert.deepEqual(mode.HR_MODES.map((m) => m.value), ['ok', 'retry', 'reject', 'slow', 'unknown']);
  const ok = ext.approversFor('ok', people);
  assert.equal(ok.outcome, 'ok');
  assert.deepEqual(ext.withoutSender(ok.people, 'p7').map((p) => p.id), ['p3', 'p8', 'p9'], 'ตัดผู้ส่งออก (EC-R37)');
  for (const m of ['retry', 'reject', 'unknown']) {
    const r = ext.approversFor(m, people);
    assert.equal(r.outcome, m);
    assert.equal('people' in r, false, `${m} ต้องไม่มีรายชื่อ`);
    assert.match(r.error.text, /[฀-๿]/);
  }
  assert.equal(ext.approversFor('slow', people), null);
  assert.equal(ext.HR_ERRORS.retry.retryable, true);
  assert.equal(ext.HR_ERRORS.reject.retryable, false, 'ลองใหม่ไม่ได้ = ไม่มีปุ่มลองใหม่');
  assert.equal(ext.HR_ERRORS.unknown.retryable, true);
});

test('RS-02: เฟสช่อง (ช้า = หลัง 10 วินาที) และปุ่มส่งอนุมัติปิดทุกผลที่ไม่ใช่สำเร็จ', () => {
  assert.equal(ext.SLOW_AFTER_MS, 10_000);
  assert.equal(ext.approversPhase(undefined, false), 'loading');
  assert.equal(ext.approversPhase(undefined, true), 'slow');
  assert.equal(ext.approversPhase({ outcome: 'retry', error: ext.HR_ERRORS.retry }, true), 'retry');
  for (const ph of ['loading', 'slow', 'retry', 'reject', 'unknown']) assert.equal(ext.canSendApproval(ph, 'p3', people), false, ph);
  assert.equal(ext.canSendApproval('ok', '', people), false, 'ยังไม่เลือก');
  assert.equal(ext.canSendApproval('ok', 'p1', people), false, 'ไม่อยู่ในรายชื่อแล้ว (EC-R37)');
  assert.equal(ext.canSendApproval('ok', 'p3', people), true);
  assert.equal(ext.canSendApproval('ok', 'p3', people, '12'), false, 'เบอร์ที่แก้ผิดรูปแบบ');
});

test('RS-14: เบอร์ผู้อนุมัติ — ว่าง = "-" · กรอกแล้ว 9–10 หลัก', () => {
  assert.equal(ext.phoneText(undefined), '-');
  assert.equal(ext.phoneText(' 081-000-0006 '), '081-000-0006');
  assert.equal(ext.checkApproverPhone(''), '');
  for (const v of ['081-000-0006', '0810000006', '021234567']) assert.equal(ext.checkApproverPhone(v), '', v);
  for (const v of ['12345', 'abc', '08100000066', '1810000006']) assert.equal(ext.checkApproverPhone(v), ext.PHONE_9_10_ERROR, v);
  assert.equal(ext.PHONE_9_10_ERROR, 'กรุณากรอกเบอร์โทร 9–10 หลัก');
});

test('RS-03: ส่งกลับแก้ไข ต้องมีเหตุผล · เก็บขั้นที่ตีกลับ · ส่งใหม่กลับขั้นเดิม · ไม่ทับ "ไม่อนุมัติ"', () => {
  assert.deepEqual(model.returnForEditPatch({ status: 'waiting_ecd_review' }, '  ', 'p8', 't'), { error: 'reason' });
  const r = model.returnForEditPatch({ status: 'waiting_ecd_review' }, ' ระบุอาการให้ชัด ', 'p8', 't1');
  assert.equal(r.status, 'returned_for_edit');
  assert.deepEqual(r.patch.returns, [{ reason: 'ระบุอาการให้ชัด', byId: 'p8', at: 't1', fromStatus: 'waiting_ecd_review' }]);
  const j = { status: 'returned_for_edit', returns: r.patch.returns };
  assert.equal(model.resubmitStatus(j), 'waiting_ecd_review');
  assert.equal(model.lastReturn(j).reason, 'ระบุอาการให้ชัด');
  assert.equal(model.lastReturn({ ...j, status: 'waiting_ecd_review' }), undefined);
  const two = model.returnForEditPatch({ status: 'waiting_med_head_approval', returns: j.returns }, 'อีกรอบ', 'p7', 't2');
  assert.equal(two.patch.returns.length, 2, 'เก็บทุกรอบ');
  assert.equal(model.resubmitStatus({}), 'waiting_unit_head_approval');
  assert.equal(model.RETURN_TARGET_ROLE.waiting_ecd_review, 'ecd');
});

test('RS-07: ปฏิเสธลงนาม ต้องมีเหตุผล · ล้างคำขอและลายเซ็นทั้งสองฝั่ง · ปลดล็อกให้ กบค. แก้', () => {
  const intake = { signReq: true, signed: [false, true], docs: {}, check: {}, notes: {} };
  const post = { signReq: true, signed: [false, true], signedAt: '25/12/2569', mileage: '1', hours: '', check: {}, notes: {}, used: {} };
  assert.deepEqual(model.signRejectPatch({ intake }, 'intake', ' ', 'p6', 't'), { error: 'reason' });
  const a = model.signRejectPatch({ intake, post }, 'intake', 'ข้อมูลไม่ตรง', 'p6', 't');
  assert.equal(a.intake.signReq, false);
  assert.deepEqual(a.intake.signed, [false, false]);
  assert.deepEqual(a.intake.signReject, { reason: 'ข้อมูลไม่ตรง', byId: 'p6', at: 't' });
  assert.equal('post' in a, false);
  const b = model.signRejectPatch({ intake, post }, 'post', 'ไม่รับ', 'p6', 't');
  assert.equal(b.post.signedAt, undefined);
  assert.deepEqual(b.post.signed, [false, false]);
  assert.deepEqual(model.signRejectPatch({}, 'post', 'x', 'p6', 't'), { error: 'none' });
});

test('K-rule: ช่องผู้อนุมัติไม่อ่าน PEOPLE ตรง ๆ (ไม่ตกไปใช้ mock เงียบ ๆ) · ใช้ context', () => {
  const ui = src('domains/repair/features/ui.tsx');
  const block = ui.slice(ui.indexOf('export function useApprovalPick'), ui.indexOf('export function ApprovalFields'));
  assert.ok(block.length > 200, 'ต้องมี useApprovalPick');
  assert.doesNotMatch(block, /PEOPLE/);
  assert.match(block, /useExt\(\)/);
});

test('ต่อสาย: ต้นแบบมีปุ่ม Mock · Prototype + ExtContext · ทาง "ไม่อนุมัติ" เดิมยังอยู่ · ปุ่มส่งกลับแก้ไขติด AddedTag', () => {
  const page = src('src/app/(prototype)/prototypes/repair/page.tsx');
  assert.match(page, /RepairMockTools/);
  assert.match(page, /ExtContext\.Provider/);
  const detail = src('domains/repair/features/RepairDetail.tsx');
  assert.match(detail, /status: "not_approved"/);
  assert.match(detail, /ส่งกลับแก้ไข/);
  assert.match(detail, /AddedTag/);
  const tools = src('domains/repair/prototype/RepairMockTools.tsx');
  assert.match(tools, /HR · รายชื่อผู้อนุมัติ/);
  assert.match(tools, /มีผลกับการเรียกครั้งถัดไป/);
});

test('EC: ทะเบียน EC-R23..R26 + R37 ถูกเพิ่ม · EC-R20 เปลี่ยนเป็น EC-115 (ไม่ใช่ EC-88)', () => {
  const ec = src('domains/repair/edge-cases.md');
  for (const c of ['EC-R23', 'EC-R24', 'EC-R25', 'EC-R26', 'EC-R37']) assert.match(ec, new RegExp(`\\| ${c} \\|`), c);
  const r20 = ec.split('\n').find((l) => l.startsWith('| EC-R20 |'));
  assert.match(r20, /EC-115/);
  assert.doesNotMatch(r20.split('|')[4] ?? '', /ใช้แบบ Overhaul EC-88/);
});
