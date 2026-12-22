import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateCompare } from '../domains/overhaul/features/job/close-compare.ts';

/* A4 · EC-79 (กฟภ. 18/12/2569): เทียบราคาประเมินกับค่าใช้จ่ายจริง — แสดงอย่างเดียว ไม่เตือน ไม่บล็อก */
test('A4: ไม่มีราคาประเมิน (null/undefined) → ไม่มีส่วนต่าง', () => {
  for (const e of [null, undefined]) {
    const r = estimateCompare(e, 100_000);
    assert.equal(r.hasEstimate, false);
    assert.equal(r.estimate, null);
    assert.equal(r.diff, null);
    assert.equal(r.total, 100_000);
  }
});
test('A4: ค่าใช้จ่ายจริงเกินราคาประเมิน → ส่วนต่างบวก', () => {
  const r = estimateCompare(100_000, 125_500.5);
  assert.equal(r.hasEstimate, true);
  assert.equal(r.diff, 25_500.5);
  assert.equal(r.over, true);
});
test('A4: ไม่เกิน → ส่วนต่างลบ/ศูนย์ ไม่ถือว่าเกิน', () => {
  assert.equal(estimateCompare(100_000, 80_000).diff, -20_000);
  assert.equal(estimateCompare(100_000, 80_000).over, false);
  assert.equal(estimateCompare(100_000, 100_000).diff, 0);
  assert.equal(estimateCompare(100_000, 100_000).over, false);
});
test('A4: ราคาประเมิน 0 ถือว่ามีราคาประเมิน (ไม่ใช่ยังไม่ระบุ)', () => {
  const r = estimateCompare(0, 500);
  assert.equal(r.hasEstimate, true);
  assert.equal(r.diff, 500);
});
test('A4: ผลรวมทศนิยมไม่คลาดเคลื่อน', () => {
  assert.equal(estimateCompare(0.3, 0.1 + 0.2).diff, 0);
});

test('ส่วนต่างเป็น % ของราคาประเมิน ปัด 2 ตำแหน่ง · ประเมิน 0 หรือไม่มี = null', () => {
  assert.equal(estimateCompare(100_000, 125_500.5).diffPercent, 25.5);
  assert.equal(estimateCompare(100_000, 80_000).diffPercent, -20);
  assert.equal(estimateCompare(100_000, 100_000).diffPercent, 0);
  assert.equal(estimateCompare(3, 4).diffPercent, 33.33);
  assert.equal(estimateCompare(0, 500).diffPercent, null);
  assert.equal(estimateCompare(null, 500).diffPercent, null);
});
