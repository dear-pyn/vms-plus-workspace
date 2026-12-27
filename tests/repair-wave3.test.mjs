import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as model from '../domains/repair/features/model.ts';
import * as ext from '../domains/repair/features/ext.ts';
import * as mode from '../domains/repair/prototype/extMode.ts';
import * as dash from '../domains/repair/features/dashboard.ts';

/* Wave 3 งานซ่อม (25/12/2569): RS-09 ประกัน · RS-11 Dashboard · RS-12 เตือนงานค้าง · RS-13 พิกัด/เช่า · RS-15 แจ้งเตือนส่งไม่สำเร็จ ·
   RS-16 ข้อเสนอ · RS-17 อู่ · RS-18 ชนกัน · RS-19 PDF · RS-20 มูลค่าสินทรัพย์ — ⚠ pending ทั้งหมด (OQ-C1 C2 C3 R1..R5 N1 N2) */
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const NOW = '25/12/2569 10:00';

/* RS-09 */
test('RS-09: เปิดสวิตช์ประกัน = ค่าเริ่ม 180 วัน · วันเริ่มเติมจากวันต้นทางยืนยันรับคืน (แก้ได้) · ไม่ทับค่าที่กรอกแล้ว', () => {
  assert.equal(model.WARRANTY_DEFAULT_DAYS, 180);
  assert.deepEqual(model.warrantyOnDefaults({ on: true, start: '', days: null }, '20/12/2569', '25/12/2569'), { on: true, start: '20/12/2569', days: 180 });
  assert.deepEqual(model.warrantyOnDefaults({ on: true, start: '', days: null }, undefined, '25/12/2569'), { on: true, start: '25/12/2569', days: 180 });
  assert.deepEqual(model.warrantyOnDefaults({ on: true, start: '01/12/2569', days: 90 }, '20/12/2569', '25/12/2569'), { on: true, start: '01/12/2569', days: 90 });
});
test('RS-09: หาใบที่ยังอยู่ในประกันของยานพาหนะคันเดียวกัน (เตือนไม่บล็อก EC-R34)', () => {
  const closed = (id, plate, start, days, extra = {}) => ({ id, no: `N-${id}`, plate, status: 'job_closed', post: { warranty: { on: true, start, days } }, ...extra });
  const jobs = [closed('a', '80-1001', '01/12/2569', 180), closed('b', '80-1001', '01/01/2569', 30), closed('c', '80-1002', '01/12/2569', 180), { id: 'd', no: 'N-d', plate: '80-1001', status: 'repair_in_progress' }];
  const w = model.activeWarrantyJob(jobs, '80-1001', '25/12/2569');
  assert.equal(w.no, 'N-a'); assert.equal(w.until, '30/05/2570');
  assert.equal(model.activeWarrantyJob(jobs, '80-1003', '25/12/2569'), undefined);
  assert.equal(model.activeWarrantyJob(jobs, '80-1001', '25/12/2569', 'a'), undefined, 'ไม่นับใบตัวเอง');
  assert.equal(model.activeWarrantyJob([closed('e', '80-1001', '01/12/2569', 180, { post: undefined, external: { warranty: { on: true, start: '01/12/2569', days: 10 } } })], '80-1001', '25/12/2569'), undefined, 'หมดแล้ว');
});

/* RS-12 */
test('RS-12: งานค้างของยานพาหนะ (ในโมดูล + ข้ามโมดูล) เตือนไม่บล็อก', () => {
  const jobs = [{ id: 'a', no: 'N-a', plate: 'P1', status: 'repair_in_progress' }, { id: 'b', no: 'N-b', plate: 'P1', status: 'job_closed' }, { id: 'c', no: 'N-c', plate: 'P1', status: 'cancelled' }, { id: 'd', no: 'N-d', plate: 'P2', status: 'waiting_ecd_review' }];
  assert.deepEqual(model.openJobsOf(jobs, 'P1').map((j) => j.id), ['a']);
  assert.deepEqual(model.openJobsOf(jobs, 'P1', 'a'), []);
  const w = model.dupWarning(jobs, { P1: [{ label: 'อยู่ในแผน Overhaul' }] }, 'P1');
  assert.equal(w.count, 2); assert.equal(w.items.length, 2);
  assert.equal(model.dupWarning(jobs, {}, 'P9'), null);
  assert.equal(model.DUP_BADGES.repair, 'มีใบแจ้งซ่อมค้าง'); assert.equal(model.DUP_BADGES.overhaul, 'อยู่ในแผน Overhaul');
});

/* RS-13 */
test('RS-13: พิกัด — ข้อความไม่บังคับ · ใช้ตำแหน่งปัจจุบัน/ปฏิเสธสิทธิ์ · ยานพาหนะเช่ามี Alert', () => {
  assert.equal(model.geoText(13.7563, 100.5018), '13.7563, 100.5018');
  assert.equal(model.GEO_DENIED, 'ไม่ได้รับสิทธิ์ตำแหน่ง กรุณาระบุเอง');
  assert.equal(model.RENTED_ALERT, 'ยานพาหนะเช่า: เส้นทางซ่อมรอยืนยันกับ กฟภ.');
  assert.deepEqual(model.locationOf({ text: ' อ.เมือง ', lat: 1, lng: 2 }), { text: 'อ.เมือง', lat: 1, lng: 2 });
  assert.equal(model.locationOf({ text: '  ' }), undefined, 'ว่าง = ไม่เก็บ');
});

/* RS-15 */
test('RS-15: แจ้งเตือน 5 ผล — ผลส่งเก็บต่อผู้รับ · เดินงานต่อเสมอ · 4xx ไม่มีปุ่มส่งซ้ำ', () => {
  assert.deepEqual(mode.NOTIFY_MODES.map((m) => m.value), ['ok', 'retry', 'reject', 'slow', 'unknown']);
  assert.deepEqual(ext.notifyDeliveryFor('ok'), { delivery: 'sent' });
  assert.equal(ext.notifyDeliveryFor('retry').delivery, 'failed'); assert.equal(ext.notifyDeliveryFor('retry').error.retryable, true);
  assert.equal(ext.notifyDeliveryFor('reject').error.retryable, false); assert.equal(ext.notifyDeliveryFor('reject').error.text, 'ไม่พบผู้รับ');
  assert.deepEqual(ext.notifyDeliveryFor('slow'), { delivery: 'sending' });
  assert.deepEqual(ext.notifyDeliveryFor('unknown'), { delivery: 'unknown' });
  assert.equal(ext.deliveryText('นายตัวอย่าง', 'sent'), 'แจ้งเตือน นายตัวอย่าง: ส่งแล้ว');
  assert.equal(ext.deliveryText('นายตัวอย่าง', 'failed'), 'แจ้งเตือน นายตัวอย่าง: ส่งไม่สำเร็จ');
  assert.equal(ext.deliveryText('นายตัวอย่าง', 'failed', ext.NOTIFY_ERRORS.reject), 'แจ้งเตือน นายตัวอย่าง: ส่งไม่สำเร็จ · ไม่พบผู้รับ');
  assert.equal(ext.deliveryText('x', 'sending'), 'แจ้งเตือน x: กำลังส่ง'); assert.equal(ext.deliveryText('x', 'unknown'), 'แจ้งเตือน x: ไม่ทราบผล');
  assert.equal(ext.canResendNotice('failed', ext.NOTIFY_ERRORS.retry), true);
  assert.equal(ext.canResendNotice('failed', ext.NOTIFY_ERRORS.reject), false);
  assert.equal(ext.canResendNotice('unknown'), true); assert.equal(ext.canResendNotice('sent'), false); assert.equal(ext.canResendNotice('sending'), false);
  const ns = [{ id: 'n1', delivery: 'failed' }, { id: 'n2' }];
  const r = ext.applyDelivery(ns, 'n1', { delivery: 'sent' });
  assert.equal(r[0].id, 'n1'); assert.equal(r[0].delivery, 'sent'); assert.equal(r[0].error, undefined); assert.equal(r.length, 2, 'id เดิม ไม่ซ้ำ');
});

/* RS-16 */
test('RS-16: ยานพาหนะที่ถูกเสนอ — รวมต่อทะเบียน · ป้ายตามชนิด · ข้อความที่มา', () => {
  const jobs = [{ id: 'a', no: 'N-a', plate: 'P1', proposal: { kind: 'overhaul', at: 't', byId: 'p1' } }, { id: 'b', no: 'N-b', plate: 'P2', proposal: { kind: 'dispose', at: 't', byId: 'p1' } }, { id: 'c', no: 'N-c', plate: 'P3' }];
  const r = model.proposedVehicles(jobs, () => 41.234);
  assert.deepEqual(r.map((x) => x.plate), ['P1', 'P2']);
  assert.equal(model.PROPOSAL_BADGE.overhaul, 'เสนอเข้าแผน Overhaul'); assert.equal(model.PROPOSAL_BADGE.dispose, 'เสนอจำหน่าย');
  assert.equal(r[0].text, 'เสนอจากใบแจ้งซ่อม N-a · 41.2%');
});

/* RS-18 */
test('RS-18: ชนกัน — เวอร์ชันไม่ตรง = ไม่เขียน + Modal โหลดใหม่', () => {
  assert.equal(model.jobVersion({ history: [1, 2, 3] }), 3);
  assert.equal(model.isStale(3, 3), false); assert.equal(model.isStale(3, 4), true);
  assert.equal(model.CONFLICT_TITLE, 'ข้อมูลถูกแก้ไขแล้ว');
});

/* RS-20 */
test('RS-20: มูลค่าสินทรัพย์ 5 ผล — ไม่สำเร็จ = "ตรวจเกณฑ์ 30% ไม่ได้" ไม่บล็อก', () => {
  assert.deepEqual(ext.assetValueFor('ok', 1000000, NOW), { outcome: 'ok', value: 1000000, source: 'mock', at: NOW });
  for (const m of ['retry', 'reject', 'unknown']) assert.equal(ext.assetValueFor(m, 1, NOW).outcome, m);
  assert.equal(ext.assetValueFor('slow', 1, NOW), null);
  assert.equal(ext.assetValueFor('reject', 1, NOW).error.retryable, false);
  assert.equal(ext.assetCheck({ outcome: 'ok', value: 100, source: 'mock', at: NOW }).canCheck, true);
  const bad = ext.assetCheck({ outcome: 'retry', error: ext.ASSET_ERRORS.retry });
  assert.equal(bad.canCheck, false); assert.equal(bad.badge, 'ตรวจเกณฑ์ 30% ไม่ได้');
  assert.equal(ext.assetCheck(undefined).canCheck, false);
  assert.equal(ext.NO_ASSET_VALUE, 'ไม่มีข้อมูลมูลค่าสินทรัพย์');
  assert.deepEqual(mode.ASSET_MODES.map((m) => m.value), ['ok', 'retry', 'reject', 'slow', 'unknown']);
});

/* RS-11 */
test('RS-11: Dashboard — กลุ่มสถานะ · กรองภาค/เขต/หน่วยงาน/ช่วงวันที่ · ค่าใช้จ่ายตามหน่วยงาน/ประเภท', () => {
  const jobs = [
    { id: 'a', status: 'repair_in_progress', createdAt: '05/11/2569', updatedAt: '05/11/2569', plate: 'A' },
    { id: 'b', status: 'job_closed', createdAt: '01/12/2569', updatedAt: '11/12/2569', plate: 'B' },
    { id: 'c', status: 'job_closed', createdAt: '03/12/2569', updatedAt: '05/12/2569', plate: 'A' },
    { id: 'd', status: 'cancelled', createdAt: '20/12/2569', updatedAt: '21/12/2569', plate: 'B' },
    { id: 'e', status: 'waiting_unit_head_approval', createdAt: '22/12/2569', updatedAt: '22/12/2569', plate: 'B' },
  ];
  const unitOf = (p) => (p === 'A' ? 'กฟน.1' : 'กฟฉ.3');
  const typeOf = (p) => (p === 'A' ? 'เครน' : 'กระเช้า');
  const g = dash.statusGroups(jobs);
  assert.deepEqual(g.map((x) => [x.id, x.count]), [['waiting', 1], ['doing', 1], ['closed', 2], ['stopped', 1]]);
  assert.equal(dash.filterJobs(jobs, {}, unitOf).length, 5);
  assert.equal(dash.filterJobs(jobs, { unit: 'กฟน.1' }, unitOf).length, 2);
  assert.equal(dash.filterJobs(jobs, { region: dash.regionOf('กฟฉ.3') }, unitOf).length, 3);
  assert.equal(dash.filterJobs(jobs, { from: '01/12/2569', to: '10/12/2569' }, unitOf).length, 2);
  const m = dash.monthly(jobs);
  assert.deepEqual(m.map((x) => [x.key, x.count]), [['2569-11', 1], ['2569-12', 4]]);
  assert.equal(dash.avgCloseDays(jobs), 6, '(10 + 2) / 2');
  assert.equal(dash.avgCloseDays([jobs[0]]), null);
  const c = dash.costBy(jobs, unitOf, () => 100);
  assert.deepEqual(c.find((x) => x.key === 'กฟน.1'), { key: 'กฟน.1', count: 2, total: 200 });
  assert.equal(dash.costBy(jobs, typeOf, () => 100).length, 2);
  assert.equal(dash.EXPORT_TOAST, 'กำลังเตรียมไฟล์'); assert.equal(dash.EMPTY_TITLE, 'ไม่พบข้อมูลในช่วงที่เลือก');
});

/* ต่อสาย */
test('ต่อสาย Wave 3: แผง Mock มีแจ้งเตือน/มูลค่า/ชนกัน · หน้า Dashboard · ใบรับยานพาหนะ · ข้อความตาม §2', () => {
  const tools = src('domains/repair/prototype/RepairMockTools.tsx');
  for (const t of ['แจ้งเตือน VMS', 'มูลค่าสินทรัพย์', 'จำลองมีคนแก้ก่อน']) assert.ok(tools.includes(t), t);
  const page = src('src/app/(prototype)/prototypes/repair/page.tsx');
  for (const t of ['ข้อมูลถูกแก้ไขแล้ว', 'โหลดข้อมูลใหม่', 'มีผู้ดำเนินการกับใบแจ้งซ่อมนี้ก่อนคุณ', 'บันทึกสำเร็จ แต่ส่งแจ้งเตือนไม่สำเร็จ', '/dashboard']) assert.ok(page.includes(t), t);
  const d = src('domains/repair/features/RepairDashboard.tsx');
  for (const t of ['ภาพรวมงานซ่อม', 'ส่งออก', 'Excel', 'PDF', 'กำลังเตรียมไฟล์ ระบบจะแจ้งเมื่อพร้อมดาวน์โหลด', 'ไม่พบข้อมูลในช่วงที่เลือก', 'เปลี่ยนตัวกรองแล้วลองอีกครั้ง', 'ยานพาหนะที่ถูกเสนอ']) assert.ok(d.includes(t), t);
  const sheet = src('domains/repair/features/RepairIntakeSheet.tsx');
  for (const t of ['พิมพ์ใบรับยานพาหนะ', 'ตัวอย่าง · รอแบบฟอร์ม กฟภ.']) assert.ok(sheet.includes(t), t);
  const n = src('domains/repair/features/RepairNew.tsx');
  for (const t of ['ตำแหน่งที่รถเสีย', 'ระบุสถานที่ เช่น อำเภอ จังหวัด', 'ใช้ตำแหน่งปัจจุบัน', 'ยานพาหนะนี้มีงานค้าง', 'ตรวจสอบก่อนส่ง ระบบไม่บล็อกการแจ้งซ่อม', 'ยานพาหนะนี้ยังอยู่ในระยะรับประกันงานซ่อม']) assert.ok(n.includes(t), t);
  const detail = src('domains/repair/features/RepairDetail.tsx');
  for (const t of ['ส่งแจ้งเตือนอีกครั้ง', 'มูลค่าสินทรัพย์']) assert.ok((detail + src('domains/repair/features/parts.tsx') + src('domains/repair/features/ui.tsx')).includes(t), t);
  const steps = src('domains/repair/features/ProcessSteps.tsx');
  assert.ok(steps.includes('ค่าเริ่มต้น 180 วัน แก้ได้'));
  const g = src('domains/repair/features/GarageSteps.tsx');
  assert.ok(g.includes('นำทาง'));
  const ov = src('domains/repair/prototype/RepairOverview.tsx');
  for (const t of ['RS-04', 'RS-11', 'RS-18', 'RS-19', 'RS-20']) assert.ok(ov.includes(t), `Overview ${t}`);
  const ec = src('domains/repair/edge-cases.md');
  for (const c of ['EC-R32', 'EC-R33', 'EC-R34', 'EC-R35', 'EC-R36']) assert.match(ec, new RegExp(`\\| ${c} \\|`), c);
});
