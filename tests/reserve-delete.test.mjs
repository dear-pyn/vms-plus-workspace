import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canDeleteReserve } from '../domains/overhaul/features/reserve/types.ts';

const item = (qty, moves = []) => ({ id: 'r', matNo: null, matDetail: 'x', unit: 'ชิ้น', price: 0, qty, updatedAt: '', moves });
const issue = (reference) => ({ at: '', kind: 'issue', qty: -1, balance: 0, by: 'กบค.', reference });

test('reserve item can be deleted only at 0 left and with no open job that issued it (MTD-827 EC-03 · owner 08/12/2569)', () => {
  const open = new Set(['80-6620 · PO-699999']);
  assert.equal(canDeleteReserve(item(1), open), false);
  assert.equal(canDeleteReserve(item(0), open), true);
  assert.equal(canDeleteReserve(item(0, [issue('80-6620 · PO-699999')]), open), false);
  assert.equal(canDeleteReserve(item(0, [issue('72-9015 · PO-100000')]), open), true);
});
