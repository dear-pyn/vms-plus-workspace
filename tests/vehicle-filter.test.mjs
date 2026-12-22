import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesVehicleFilter, activeFilterCount, EMPTY_VEHICLE_FILTER } from '../domains/overhaul/features/vehicle/vehicle-filter.ts';

const v = (type, make = 'ISUZU', model = 'FTR') => ({ type, make, model });
const rows = [v('รถกระเช้า'), v('รถบรรทุก'), v('รถเครน', 'HINO', 'FM2P')];
const pick = (f) => rows.filter((r) => matchesVehicleFilter(r, { ...EMPTY_VEHICLE_FILTER, ...f })).map((r) => r.type);

test('A10: ประเภทยานพาหนะว่าง = ทั้งหมด', () => {
  assert.deepEqual(pick({}), ['รถกระเช้า', 'รถบรรทุก', 'รถเครน']);
  assert.deepEqual(pick({ type: [] }), ['รถกระเช้า', 'รถบรรทุก', 'รถเครน']);
});
test('A10: เลือกค่าเดียว', () => {
  assert.deepEqual(pick({ type: ['รถเครน'] }), ['รถเครน']);
});
test('A10: เลือกหลายค่า = OR', () => {
  assert.deepEqual(pick({ type: ['รถกระเช้า', 'รถเครน'] }), ['รถกระเช้า', 'รถเครน']);
});
test('A10: ผสมกับยี่ห้อ/รุ่น = AND ระหว่างเงื่อนไขคนละช่อง', () => {
  assert.deepEqual(pick({ type: ['รถกระเช้า', 'รถเครน'], make: 'HINO' }), ['รถเครน']);
  assert.deepEqual(pick({ make: 'ISUZU', model: 'FTR' }), ['รถกระเช้า', 'รถบรรทุก']);
});
test('A10: นับตัวกรองที่ใช้อยู่ — ประเภทหลายค่านับเป็น 1 ตัวกรอง', () => {
  assert.equal(activeFilterCount(EMPTY_VEHICLE_FILTER), 0);
  assert.equal(activeFilterCount({ type: ['a', 'b'], make: '', model: '' }), 1);
  assert.equal(activeFilterCount({ type: ['a'], make: 'x', model: 'y' }), 3);
});
