import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canRequisition, requisitionsOf, withdrawnParts, requisitionValue, nextRequisitionNo, activeRequisitions, withNewRequisition, withCancelledRequisition, withCancelledLine, lineStatus, activeLines, requisitionRows, closeParts, notIssued, lineOfGuid } from '../domains/overhaul/features/job/requisition.ts';

const line = (partId, qty, cat = 'body', price = 100) => ({ partId, name: partId, unit: 'ชิ้น', price, qty, cat });
const req = (no, lines, status = 'pending') => ({ id: `r${no}`, no, at: '23/11/2569 10:00', by: 'กบค.', lines, status });

test('v2 EC-56: requisitions open before any Purchase Order and until "ซ่อมสำเร็จ" (V6), locked after', () => {
  assert.equal(canRequisition(undefined), true);
  for (const c of ['V1', 'V2', 'V3', 'V4.1', 'V5']) assert.equal(canRequisition(c), true, c);
  for (const c of ['V6', 'V7', 'V10.2', 'V11']) assert.equal(canRequisition(c), false, c);
});

test('jobs saved before requisitions existed: none before step 3, one issued legacy slip from step 3 on', () => {
  assert.deepEqual(requisitionsOf(undefined), []);
  assert.deepEqual(requisitionsOf(undefined, 'V2'), []);
  const legacy = requisitionsOf(undefined, 'V10.1');
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0].status, 'issued');
  assert.deepEqual(requisitionsOf([], 'V10.1'), []);
});

test('closing table starts from summed withdrawals per part and category; cancelled slips are ignored', () => {
  const reqs = [req(1, [line('a', 2), line('h', 1, 'tools', 5000)]), req(2, [line('a', 3)]), req(3, [line('a', 10)], 'cancelled')];
  const body = withdrawnParts(reqs, 'body');
  assert.equal(body.length, 1);
  assert.equal(body[0].qty, 5);
  assert.equal(body[0].withdrawn, 5);
  assert.equal(withdrawnParts(reqs, 'tools')[0].withdrawn, 1);
  assert.equal(requisitionValue(reqs), 5 * 100 + 5000);
  assert.equal(activeRequisitions(reqs).length, 2);
  assert.equal(nextRequisitionNo(reqs), 4);
});

test('new slips start pending and number on; only pending slips can be cancelled, with a reason', () => {
  const { next, added } = withNewRequisition([req(1, [line('a', 1)], 'issued')], [line('b', 2)], '23/11/2569 16:00', 'กบค.', 'x');
  assert.equal(added.no, 2);
  assert.equal(added.status, 'pending');
  assert.equal(withCancelledRequisition(next, 'r1', 'ผิด', 'now'), null); // issued
  assert.equal(withCancelledRequisition(next, 'x', '  ', 'now'), null); // no reason
  const after = withCancelledRequisition(next, 'x', 'เบิกผิดรุ่น', 'now');
  assert.equal(after.find((r) => r.id === 'x').status, 'cancelled');
  assert.equal(withdrawnParts(after, 'body').length, 1);
});

test('owner 23 Nov: no slip handling — cancel one pending line at a time; totals and closing table skip it', () => {
  const reqs = [req(1, [line('a', 2), line('b', 3)]), req(2, [line('c', 1)], 'issued')];
  const after = withCancelledLine(reqs, 'r1', 'a', 'เบิกผิด', 'now');
  assert.equal(lineStatus(after[0], after[0].lines[0]), 'cancelled');
  assert.equal(lineStatus(after[0], after[0].lines[1]), 'pending');
  assert.equal(activeLines(after).length, 2);
  assert.equal(requisitionValue(after), 3 * 100 + 1 * 100);
  assert.equal(withdrawnParts(after, 'body').some((p) => p.name === 'a'), false);
  assert.equal(withCancelledLine(after, 'r1', 'a', 'ซ้ำ', 'now'), null); // already cancelled
  assert.equal(withCancelledLine(reqs, 'r2', 'c', 'คลังจ่ายแล้ว', 'now'), null); // issued
  assert.equal(withCancelledLine(reqs, 'r1', 'b', ' ', 'now'), null); // reason required
});

test('step 3 table: qty edits change only the pending part, never below what was already issued', async () => {
  const { partQty, withPartQty, withCancelledPart } = await import('../domains/overhaul/features/job/requisition.ts');
  const reqs = [req(1, [line('a', 2)], 'issued'), req(2, [line('a', 3), line('b', 1)])];
  assert.deepEqual(partQty(reqs, 'a', 100), { issued: 2, total: 5, pending: 3 });
  const up = withPartQty(reqs, 'a', 100, 7, 'now', 'กบค.', 'x');
  assert.equal(partQty(up, 'a', 100).total, 7);
  assert.equal(up.length, 2, 'adds onto the latest pending line');
  const down = withPartQty(reqs, 'a', 100, 2, 'now', 'กบค.', 'x');
  assert.equal(partQty(down, 'a', 100).total, 2);
  assert.equal(down[1].lines.length, 1, 'pending line at 0 is removed');
  assert.equal(withPartQty(reqs, 'a', 100, 1, 'now', 'กบค.', 'x'), null, 'below issued');
  const fresh = withPartQty([req(1, [line('a', 2)], 'issued')], 'a', 100, 4, 'now', 'กบค.', 'x');
  assert.equal(fresh.length, 2);
  assert.equal(fresh[1].status, 'pending');
  assert.equal(fresh[1].lines[0].qty, 2);
  const cut = withCancelledPart(reqs, 'a', 100, 'ไม่ใช้แล้ว', 'now');
  assert.deepEqual(partQty(cut, 'a', 100), { issued: 2, total: 2, pending: 0 });
  assert.equal(withCancelledPart(cut, 'a', 100, 'x', 'now'), null);
  assert.equal(withCancelledPart(reqs, 'a', 100, ' ', 'now'), null);
});

test('shortage allocation stays separate from stock and follows pending quantity reductions', async () => {
  const { withPartQty } = await import('../domains/overhaul/features/job/requisition.ts');
  const reqs = [req(1, [{ ...line('a', 7), shortage: { qty: 2, method: 'self' } }])];
  assert.equal(withdrawnParts(reqs, 'body', true)[0].qty, 5);
  const reduced = withPartQty(reqs, 'a', 100, 6, 'now', 'กบค.', 'x');
  assert.deepEqual(reduced[0].lines[0].shortage, { qty: 1, method: 'self' });
  assert.equal(withdrawnParts(reduced, 'body', true)[0].qty, 5);
  assert.equal(withPartQty(reqs, 'a', 100, 8, 'now', 'กบค.', 'x'), null);
});

test('reducing an allocated request removes shortage first and keeps the saved warehouse split consistent', async () => {
  const { withPartQty } = await import('../domains/overhaul/features/job/requisition.ts');
  const requests = [req(1, [{ ...line('a', 7), stockAllocation: { main: 3, spare: 2 }, shortage: { qty: 2, method: 'self' } }])];
  const reduced = withPartQty(requests, 'a', 100, 4, 'now', 'กบค.', 'x');
  assert.deepEqual(reduced[0].lines[0].stockAllocation, { main: 3, spare: 1 });
  assert.equal(reduced[0].lines[0].shortage, undefined);
  assert.equal(withPartQty(reduced, 'a', 100, 5, 'now', 'กบค.', 'x'), null);
});

test('warehouse rows cancel independently and closing combines only a shared canonical part', () => {
  const main = { ...line('main:a', 3), canonicalPartId: 'a', stockSource: { warehouse: 'main', itemId: 'a' }, stockAllocation: { main: 3, spare: 0 } };
  const spare = { ...line('spare:b', 2), canonicalPartId: 'a', stockSource: { warehouse: 'spare', itemId: 'b' }, stockAllocation: { main: 0, spare: 2 } };
  const requests = [req(1, [main, spare])];
  assert.equal(withdrawnParts(requests, 'body').length, 2);
  assert.deepEqual(withdrawnParts(requests, 'body', true).map((part) => part.qty), [5]);
  const cancelled = withCancelledLine(requests, 'r1', 'main:a', 'ผิดคลัง', 'now');
  assert.deepEqual(activeLines(cancelled).map((part) => part.partId), ['spare:b']);
});

test('a reservation linked to Smart Inventory cannot be cancelled locally', () => {
  const linked = { ...req(1, [line('a', 2)]), docNo: '6900000001' };
  assert.equal(withCancelledLine([linked], linked.id, 'a', 'แก้ไขจำนวน', 'now'), null);
  const synced = req(2, [{ ...line('a', 2), smartInventory: { guid: 'mock-line', status: 'APPROVED', stockQty: 2, buyQty: 0 } }]);
  assert.equal(withCancelledLine([synced], synced.id, 'a', 'แก้ไขจำนวน', 'now'), null);
});

test('step 3 parts table sorts by วันที่ทำรายการ (newest first by default, undated rows last)', () => {
  const at = (no, when, ...ids) => ({ ...req(no, ids.map((id) => line(id, 1))), at: when });
  const reqs = [at(1, '', 'old'), at(2, '02/11/2569 09:00', 'nov2'), at(3, '25/11/2569 08:00', 'nov25'), at(4, '10/10/2569 16:30', 'oct10')];
  assert.deepEqual(requisitionRows(reqs).map((r) => r.line.partId), ['nov25', 'nov2', 'oct10', 'old']);
  assert.deepEqual(requisitionRows(reqs, 1).map((r) => r.line.partId), ['oct10', 'nov2', 'nov25', 'old']);
});

test('step 6 rows follow the Smart Inventory return: one row per line (Guid), no category, no price, MatCount = MatSt + MatBu', () => {
  const l = (partId, qty, extra = {}) => ({ partId, name: partId, code: partId === 'seal' ? '' : 'C-' + partId, unit: 'ชิ้น', price: 500, qty, cat: 'body', ...extra });
  const reqs = [
    { ...req(1, [l('oil', 30, { shortage: { qty: 5, method: 'smart-inventory' } }), l('seal', 1, { stockSource: { warehouse: 'spare', itemId: 'rs-1' } })], 'issued') },
    { ...req(2, [l('bat', 3, { shortage: { qty: 1, method: 'self' } })]) },
  ];
  const rows = closeParts(reqs);
  const oil = rows.find((r) => r.name === 'oil');
  assert.deepEqual([oil.qty, oil.price, oil.source, oil.si.matSt, oil.si.matBu, oil.si.matCount, oil.si.status], [30, 0, 'smart', 25, 5, 30, 'COMPLETED']);
  assert.equal(rows.find((r) => r.name === 'seal').si.matNo, null);
  assert.equal(rows.find((r) => r.name === 'seal').source, 'spare');
  assert.deepEqual(rows.filter((r) => r.name === 'bat').map((r) => [r.source, r.qty]), [['smart', 2], ['self', 1]]);
  assert.deepEqual(notIssued(rows).map((r) => r.name), ['bat']);
});

test('cancel picks the cancellable line when a requisition has the same part twice, and step 6 guid maps back to it', () => {
  const r = { ...req(1, [{ ...line('a', 1), cancelled: { reason: 'x', at: 't' } }, line('a', 2)]) };
  const next = withCancelledLine([r], 'r1', 'a', 'เบิกผิด', 'now');
  assert.ok(next);
  assert.deepEqual(next[0].lines.map((l) => !!l.cancelled), [true, true]);
  assert.deepEqual(lineOfGuid([r], 'r1:a'), { reqId: 'r1', partId: 'a' });
  assert.equal(lineOfGuid([{ ...r, status: 'issued' }], 'r1:a'), null);
});

test('spare-store lines are issued on confirm and never trigger the Smart Inventory close warning (owner 08/12/2569)', () => {
  const spare = { ...line('s', 2), stockSource: { warehouse: 'spare', itemId: 'rs-1' } };
  const { added } = withNewRequisition([], [spare, line('m', 1)], 'now', 'กบค.', 'r9');
  assert.equal(lineStatus(added, added.lines[0]), 'issued');
  assert.equal(lineStatus(added, added.lines[1]), 'pending');
  const rows = closeParts([added]);
  assert.deepEqual(notIssued(rows).map((r) => r.source), ['smart']);
});
