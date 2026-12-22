import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkVendorId, displayVendorId, VENDOR_ID_ERROR, VENDOR_ID_MAX } from '../domains/overhaul/features/garage/vendor-id.ts';

/* A2 (มติ 21/12/2569): Vendor ID ช่องแยกจากรหัสอู่ · ไม่บังคับ · ตรวจแค่รูปแบบ/ความยาว (รูปแบบจริง pending) */
test('A2: ว่าง/ไม่มี = ผ่าน (ไม่บังคับ)', () => {
  for (const v of ['', '   ', undefined, null]) assert.equal(checkVendorId(v), '');
});
test('A2: ตัวเลข/ตัวอักษร/ขีด ไม่เกิน 20 ตัว = ผ่าน', () => {
  for (const v of ['1000012345', 'V-00123', ' AB12 ', 'a'.repeat(VENDOR_ID_MAX)]) assert.equal(checkVendorId(v), '', v);
});
test('A2: ยาวเกิน/อักขระแปลก = error', () => {
  for (const v of ['a'.repeat(VENDOR_ID_MAX + 1), 'ab cd', 'ab#1', '<script>', 'ไทย1']) assert.equal(checkVendorId(v), VENDOR_ID_ERROR, v);
});
test('A2: ไม่มีค่า → "-" (อู่เก่าที่ persist ไว้ไม่มี field ต้องไม่พัง)', () => {
  assert.equal(displayVendorId(undefined), '-');
  assert.equal(displayVendorId(''), '-');
  assert.equal(displayVendorId('  '), '-');
  assert.equal(displayVendorId(' 1000012345 '), '1000012345');
});
test('A2: mock มีทั้งอู่ที่มี และไม่มี Vendor ID (ข้อมูลสมมติ) และไม่ซ้ำกับรหัส VND', () => {
  const src = readFileSync('domains/overhaul/mock/garages.ts', 'utf8');
  const ids = [...src.matchAll(/vendorId: "([^"]+)"/g)].map((m) => m[1]);
  const rows = src.split('\n').filter((l) => /^\s*g\("G\d+"/.test(l));
  assert.ok(ids.length >= 2 && ids.length < rows.length, `${ids.length}/${rows.length}`);
  for (const id of ids) { assert.equal(checkVendorId(id), ''); assert.ok(!/^VND-/.test(id)); }
});
