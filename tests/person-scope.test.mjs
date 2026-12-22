import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_USER_AGENCY, defaultGiverId, agencyGivers, giverOptions, receiverOptions, approverOptions, personOption, PERSON_SEARCH_PLACEHOLDER, validateIntakeForSign, emptyChecks } from '../domains/overhaul/features/job/intake.ts';
import { seedStaff, AGENCY_WITHOUT_STAFF } from '../domains/overhaul/mock/staff.ts';
import { seedVehicles } from '../domains/overhaul/mock/vehicles.ts';

/* D1 (มติเจ้าของงาน — ยังไม่ยืนยันกับ กฟภ.): ผู้ส่งมอบ = กรองตามหน่วยงานดูทะเบียนของยานพาหนะ · ผู้รับมอบ = ไม่กรอง · ผู้อนุมัติ = กรองตามหน่วยงานที่ login */
const staff = seedStaff();

test('D1: ข้อมูลจำลองทุกคนมีหน่วยงาน (ชื่อสมมติ)', () => {
  assert.ok(staff.length > 0);
  for (const s of staff) assert.ok((s.agency ?? '').trim(), s.id);
  for (const s of staff) assert.ok(s.name.includes('ตัวอย่าง'), `fictional name ${s.id}`);
});
test('D1: ผู้ส่งมอบ — เห็นเฉพาะพนักงานของหน่วยงานดูทะเบียนของยานพาหนะ', () => {
  const ag = staff.find((s) => s.unit === 'หน่วยงาน').agency;
  const got = giverOptions(staff, ag);
  assert.ok(got.length > 0);
  assert.ok(got.every((s) => s.agency === ag));
  assert.ok(got.every((s) => s.unit !== 'กบค.'));
});
test('D1/P2 (22/12/2569): หน่วยงานที่ไม่มีพนักงาน → ไม่กรอง ค้นได้ทั้ง กฟภ. (ไม่รวม กบค.) · ไม่ตั้งต้นใคร', () => {
  assert.deepEqual(agencyGivers(staff, 'กฟฟ.ไม่มีพนักงาน'), []);
  const all = giverOptions(staff, 'กฟฟ.ไม่มีพนักงาน');
  assert.ok(all.length > 0 && all.every((s) => s.unit !== 'กบค.'));
  assert.equal(defaultGiverId(staff, 'กฟฟ.ไม่มีพนักงาน'), undefined);
  assert.ok(giverOptions(staff, undefined).length > 0);
});
test('D1: ผู้ส่งมอบที่เลือกไว้เดิมยังอยู่ในตัวเลือก (ข้อมูลเดิม/ต้นแบบ)', () => {
  const other = staff.find((s) => s.unit === 'หน่วยงาน');
  const got = agencyGivers(staff, 'กฟฟ.ไม่มีพนักงาน', other.id);
  assert.deepEqual(got.map((s) => s.id), [other.id]);
  const ag = other.agency;
  assert.equal(new Set(giverOptions(staff, ag, other.id).map((s) => s.id)).size, giverOptions(staff, ag, other.id).length);
});
test('D1: ผู้รับมอบ — ไม่กรอง ทุกหน่วยงาน', () => {
  assert.equal(receiverOptions(staff).length, staff.length);
});
test('D1: ผู้อนุมัติ — กรองตามหน่วยงานที่ login (ค่ากำหนดเดียว)', () => {
  assert.equal(CURRENT_USER_AGENCY, 'กบค.');
  const got = approverOptions(staff);
  assert.ok(got.length > 0 && got.every((s) => s.agency === CURRENT_USER_AGENCY));
  const ag = staff.find((s) => s.unit === 'หน่วยงาน').agency;
  assert.ok(approverOptions(staff, ag).every((s) => s.agency === ag));
  assert.deepEqual(approverOptions(staff, 'กฟฟ.ไม่มีพนักงาน'), []);
});
test('D1: ตัวเลือกค้นด้วยหน่วยงานได้ (keywords) + placeholder ช่องค้นหา', () => {
  const s = staff.find((x) => x.unit === 'หน่วยงาน');
  const o = personOption(s);
  assert.equal(o.value, s.id);
  assert.ok(o.keywords.includes(s.agency) && o.keywords.includes(s.id));
  assert.equal(PERSON_SEARCH_PLACEHOLDER, 'ค้นหาชื่อ-นามสกุล, รหัสพนักงาน, หน่วยงาน');
});
test('D1: ข้อความ error ผู้รับมอบไม่มีป้าย (กบค.)', () => {
  const e = validateIntakeForSign({ date: '', mileage: '', hours: '', checks: emptyChecks(), delivererId: '', receiverId: '' });
  assert.equal(e.receiverId, 'กรุณาเลือกผู้รับมอบยานพาหนะ');
});
test('D1: ทุกหน่วยงานของยานพาหนะในต้นแบบมีผู้ส่งมอบจำลอง ยกเว้นหน่วยงานทดสอบ EC-112', () => {
  const fleet = [...new Set(seedVehicles().map((v) => v.affiliation))];
  assert.ok(fleet.includes(AGENCY_WITHOUT_STAFF));
  for (const a of fleet) assert.equal(agencyGivers(staff, a).length > 0, a !== AGENCY_WITHOUT_STAFF, a);
});
test('D1: รหัสพนักงานจำลองไม่ซ้ำ', () => {
  const ids = staff.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('ผู้ส่งมอบ: ทุกหน่วยงานของรถใน fleet (vehicles + PROVINCES) มีพนักงานให้เลือก ยกเว้น AGENCY_WITHOUT_STAFF', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../domains/overhaul/mock/fleet.ts', import.meta.url), 'utf8');
  const provs = [...src.match(/const PROVINCES = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => `กฟฟ.${m[1]}`);
  const agencies = new Set([...seedVehicles().map((v) => v.affiliation), ...provs]);
  assert.equal(agencies.size, 60);
  for (const a of agencies) {
    if (a === AGENCY_WITHOUT_STAFF) continue;
    assert.ok(agencyGivers(staff, a).length > 0, `ไม่มีผู้ส่งมอบ ${a}`);
  }
});
