import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contractEndFrom, contractDaysFrom, isValidContractDays, displayContractDays, CONTRACT_DAYS_ERROR, CONTRACT_END_HELP } from '../domains/overhaul/features/po/contract.ts';

/* A9 (มติ 21/12/2569 · ยังไม่ยืนยันกับ กฟภ.): วันสิ้นสุด = วันเริ่ม + จำนวนวัน − 1 */
test('A9: 1 วัน = วันเดียวกับวันเริ่ม', () => assert.equal(contractEndFrom('01/01/2570', 1), '01/01/2570'));
test('A9: ข้ามเดือน', () => assert.equal(contractEndFrom('25/01/2570', 10), '03/02/2570'));
test('A9: ข้ามปี (พ.ศ.)', () => assert.equal(contractEndFrom('20/12/2569', 30), '18/01/2570'));
test('A9: ปีอธิกสุรทิน (2571 = ค.ศ. 2028)', () => {
  assert.equal(contractEndFrom('28/02/2571', 2), '29/02/2571');
  assert.equal(contractEndFrom('28/02/2571', 3), '01/03/2571');
  assert.equal(contractEndFrom('28/02/2570', 2), '01/03/2570'); // ปีไม่อธิกสุรทิน
});
test('A9: 365 วันจากต้นปี = สิ้นปี', () => assert.equal(contractEndFrom('01/01/2570', 365), '31/12/2570'));
test('A9: ข้อมูลไม่ถูกต้อง → ว่าง', () => {
  assert.equal(contractEndFrom('', 5), '');
  assert.equal(contractEndFrom('31/02/2570', 5), '');
  assert.equal(contractEndFrom('01/01/2570', 0), '');
  assert.equal(contractEndFrom('01/01/2570', 1.5), '');
  assert.equal(contractEndFrom('01/01/2570', undefined), '');
});
test('A9: จำนวนวันต้องเป็นจำนวนเต็ม >= 1', () => {
  for (const n of [1, 2, 365]) assert.ok(isValidContractDays(n));
  for (const n of [0, -1, 1.2, NaN, '3', undefined, null]) assert.ok(!isValidContractDays(n), String(n));
});
test('A9: PO เดิมไม่มีจำนวนวัน → "-" ไม่คำนวณย้อน', () => {
  assert.equal(displayContractDays(undefined), '-');
  assert.equal(displayContractDays(30), '30 วัน');
});
test('A9: ข้อความตามที่กำหนด', () => {
  assert.equal(CONTRACT_DAYS_ERROR, 'กรุณาระบุจำนวนวันเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
  assert.equal(CONTRACT_END_HELP, 'คำนวณจากวันเริ่มสัญญาและจำนวนวัน นับวันเริ่มเป็นวันที่ 1');
});
test('A9: PO เดิม — คำนวณจำนวนวันจากวันเริ่ม/สิ้นสุด (นับวันเริ่มเป็นวันที่ 1)', () => {
  assert.equal(contractDaysFrom('01/01/2570', '31/12/2570'), 365);
  assert.equal(contractDaysFrom('01/01/2570', '01/01/2570'), 1);
  assert.equal(contractDaysFrom('25/12/2569', '03/01/2570'), 10);
  assert.equal(contractDaysFrom('01/01/2570', '31/12/2569'), undefined);
  assert.equal(contractDaysFrom('', '31/12/2569'), undefined);
});
