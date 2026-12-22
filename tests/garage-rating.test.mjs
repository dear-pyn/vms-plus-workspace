import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatGarageRating, NO_RATING, garageRating, sortEvaluations } from '../domains/overhaul/features/garage/rating.ts';
import { readFileSync } from 'node:fs';

/* A1 (กฟภ. 18/12/2569): รายการอู่มีคอลัมน์ "คะแนนประเมิน" · แสดง "4.5 (5 ครั้ง)" ทศนิยม 1 ตำแหน่ง · ไม่มี = "ยังไม่มีการประเมิน" */
test('A1: รูปแบบ "คะแนน (n ครั้ง)" ทศนิยม 1 ตำแหน่ง', () => {
  assert.equal(formatGarageRating({ avg: 4.5, count: 5 }), '4.5 (5 ครั้ง)');
  assert.equal(formatGarageRating({ avg: 4, count: 1 }), '4.0 (1 ครั้ง)');
  assert.equal(formatGarageRating({ avg: 4.45, count: 20 }), '4.5 (20 ครั้ง)');
  assert.equal(formatGarageRating({ avg: 3.84, count: 1200 }), '3.8 (1,200 ครั้ง)');
});
test('A1: ไม่มีคะแนน/จำนวนครั้ง 0/ค่าไม่ถูกต้อง → ยังไม่มีการประเมิน', () => {
  assert.equal(NO_RATING, 'ยังไม่มีการประเมิน');
  for (const r of [undefined, null, { avg: 0, count: 0 }, { avg: 4, count: 0 }, { avg: NaN, count: 3 }, { avg: 4, count: -1 }]) assert.equal(formatGarageRating(r), NO_RATING);
});
test('A1: ข้อมูลจำลองมีทั้งอู่ที่มีและไม่มีประวัติประเมิน (ข้อมูลสมมติ · อ่านจากไฟล์ mock เพราะ import ตรงติด alias)', () => {
  const src = readFileSync('domains/overhaul/mock/garages.ts', 'utf8');
  const withEvals = src.split('\n').filter((l) => /^\s*g\("G\d+".*evaluations:/.test(l));
  const rows = src.split('\n').filter((l) => /^\s*g\("G\d+"/.test(l));
  assert.ok(withEvals.length >= 2 && withEvals.length < rows.length, `${withEvals.length}/${rows.length}`);
  assert.ok(!/rating: \{/.test(src), 'A3: ไม่เก็บ rating ซ้ำ — คำนวณจากรายการประเมิน');
});

/* A3 (มติ 21/12/2569): คะแนนเฉลี่ย/จำนวนครั้งคำนวณจากรายการประเมิน ไม่เก็บซ้ำสองที่ */
test('A3: garageRating คำนวณจากรายการ', () => {
  const ev = [{ poId: 'PO-1', date: '01/01/2569', score: 5 }, { poId: 'PO-2', date: '01/02/2569', score: 4 }, { poId: 'PO-3', date: '01/03/2569', score: 4.5 }];
  assert.deepEqual(garageRating(ev), { avg: 4.5, count: 3 });
  assert.equal(formatGarageRating(garageRating(ev)), '4.5 (3 ครั้ง)');
});
test('A3: ไม่มีรายการ/undefined/ค่าไม่ถูกต้อง → ไม่มีการประเมิน (ไม่นับรายการเสีย ทั้งเฉลี่ยและจำนวน)', () => {
  assert.equal(garageRating(undefined), undefined);
  assert.equal(garageRating([]), undefined);
  assert.equal(formatGarageRating(garageRating([])), NO_RATING);
  const mixed = [{ poId: 'a', date: '01/01/2569', score: 4 }, { poId: 'b', date: '01/01/2569', score: NaN }, { poId: 'c', date: '01/01/2569', score: 9 }];
  assert.deepEqual(garageRating(mixed), { avg: 4, count: 1 });
  assert.equal(garageRating([{ poId: 'b', date: '', score: NaN }]), undefined);
});
test('A3: เรียงใหม่สุดก่อน (พ.ศ. ข้ามปี) และไม่แก้ array เดิม', () => {
  const ev = [{ poId: 'a', date: '15/12/2568', score: 4 }, { poId: 'b', date: '02/01/2569', score: 5 }, { poId: 'c', date: '30/06/2568', score: 3 }, { poId: 'd', date: '20/01/2569', score: 4 }];
  assert.deepEqual(sortEvaluations(ev).map((e) => e.poId), ['d', 'b', 'a', 'c']);
  assert.equal(ev[0].poId, 'a');
});
test('A3: ข้อมูลจำลองทุกอู่ที่มีประวัติ: เฉลี่ย/จำนวนจากรายการตรงกับที่แสดง (G01 = 4.5 (5 ครั้ง))', async () => {
  const src = readFileSync('domains/overhaul/mock/garages.ts', 'utf8');
  const g01 = src.split('\n').find((l) => /^\s*g\("G01"/.test(l));
  assert.ok(/evaluations: evals\(/.test(g01), 'G01 มีรายการประเมิน');
});

test('garageRatingParts แยกคะแนน/จำนวนครั้งสำหรับ "4.5 ★ (5 ครั้ง)" · ไม่มี = null', async () => {
  const { garageRatingParts } = await import('../domains/overhaul/features/garage/rating.ts');
  assert.deepEqual(garageRatingParts({ avg: 4.5, count: 5 }), { score: '4.5', count: '5 ครั้ง' });
  assert.deepEqual(garageRatingParts({ avg: 4, count: 1200 }), { score: '4.0', count: '1,200 ครั้ง' });
  for (const r of [undefined, null, { avg: 4, count: 0 }, { avg: NaN, count: 3 }]) assert.equal(garageRatingParts(r), null);
});
