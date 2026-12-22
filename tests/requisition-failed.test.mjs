import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as req from '../domains/overhaul/features/job/requisition.ts';

const { sendOutcome, SPIMS_ERRORS } = req;

/* B2 (มติ 22/12/2569): ส่งไม่สำเร็จ = ไม่เก็บใบในตาราง · ข้อมูลค้างใน modal · ผู้ใช้แก้แล้วยืนยันใหม่หรือปิดเอง
   ⚠ pending: ค่าเริ่มต้นที่เสนอ ยังไม่ยืนยันกับ กฟภ. */
const OK = { status: 'CREATED' };
const TIMEOUT = { status: 'SEND_FAILED', error: SPIMS_ERRORS.timeout };
const REJECT = { status: 'SEND_FAILED', error: SPIMS_ERRORS.employee };

test('B2: 5 ผลลัพธ์ของ Smart Inventory → outcome', () => {
  assert.equal(sendOutcome(null), 'sent');
  assert.equal(sendOutcome(OK), 'sent');
  assert.equal(sendOutcome(TIMEOUT), 'failed-retry');
  assert.equal(sendOutcome(REJECT), 'failed-fix');
  assert.equal(sendOutcome({ status: 'SENDING' }), 'in-progress');
  assert.equal(sendOutcome({ status: 'UNKNOWN' }), 'unknown');
});

test('B2: ความล้มเหลวทั้งสองแบบมีเหตุผลภาษาไทยให้แสดงใน toast', () => {
  for (const e of [SPIMS_ERRORS.timeout, SPIMS_ERRORS.employee]) assert.match(e.text, /[฀-๿]/);
});

test('B2: ไม่มีตรรกะเก็บ/ส่งใหม่/แก้ไข/ยกเลิกใบที่ส่งไม่สำเร็จเหลือ (ใบที่ส่งไม่สำเร็จไม่ถูกเก็บ)', () => {
  for (const name of ['withFailedSend', 'withResendResult', 'withFixedResend', 'withDiscardedFailed', 'sendFailure', 'isSendFailed', 'hasSendFailed', 'canResend', 'withResent'])
    assert.equal(req[name], undefined, `${name} ต้องถูกลบ`);
});
