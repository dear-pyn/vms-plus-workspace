import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, PHONE_ERROR, checkOptionalPhone, displayPhone, needsManualPhone } from '../domains/overhaul/features/shared/phone.ts';

/* A8 (กฟภ. 18/12/2569): ผู้ลงนามไม่มีเบอร์ → กบค. กรอกเอง · ไม่บังคับ · ตรวจรูปแบบเมื่อกรอก */
test('A8: ว่าง = ผ่าน (ไม่บังคับ)', () => {
  assert.equal(checkOptionalPhone(''), '');
  assert.equal(checkOptionalPhone('   '), '');
  assert.equal(checkOptionalPhone(undefined), '');
});
test('A8: รูปแบบเบอร์ที่ถูกต้อง', () => {
  for (const v of ['02-000-0123', '081-234-5678', '0812345678', '034000999', ' 02-000-0123 ']) assert.equal(checkOptionalPhone(v), '', v);
});
test('A8: รูปแบบผิด → ข้อความตามที่กำหนด', () => {
  assert.equal(PHONE_ERROR, 'กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง');
  for (const v of ['abc', '12345', '123456789', '02-000-01a3', '0', '02 000 0123 99999999999']) assert.equal(checkOptionalPhone(v), PHONE_ERROR, v);
});
test('A8: ใช้ regex เดียวกับฟอร์มอู่', () => {
  assert.ok(PHONE.test('02-000-0000'));
});
test('A8: ช่องเบอร์กรอกเองได้เฉพาะเมื่อเลือกผู้ลงนามแล้วและไม่มีเบอร์ใน HR', () => {
  assert.equal(needsManualPhone(undefined), false);
  assert.equal(needsManualPhone({ phone: '02-000-0123' }), false);
  assert.equal(needsManualPhone({ phone: '' }), true);
  assert.equal(needsManualPhone({ phone: '  ' }), true);
});
test('A8: เบอร์ที่แสดง = เบอร์ของพนักงาน ถ้าไม่มีใช้ที่ กบค. กรอก', () => {
  assert.equal(displayPhone('02-000-0123', '081-234-5678'), '02-000-0123');
  assert.equal(displayPhone('', '081-234-5678'), '081-234-5678');
  assert.equal(displayPhone(undefined, undefined), '');
});
