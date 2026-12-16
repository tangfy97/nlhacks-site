import test from 'node:test';
import assert from 'node:assert/strict';
import { comparePayments } from '../assets/js/payments.js';

test('400k example uses monthly payments without rounding intermediate balances', () => {
  const {annuity, linear} = comparePayments(400000, 3.8, 30);
  assert.equal(annuity[0].toFixed(2), '1863.83');
  assert.equal((annuity[2] - linear[2]).toFixed(2), '42345.25');
  for (const payments of [annuity, linear]) {
    let balance = 400000;
    let interest = 0;
    for (let month=0; month<360; month++) {
      const due = balance * 0.038 / 12;
      interest += due;
      balance -= payments === annuity ? payments[0] - due : 400000 / 360;
      if (month === 359 && payments === linear) assert(Math.abs(due + 400000/360 - payments[1]) < 1e-6);
    }
    assert(Math.abs(balance) < 1e-6);
    assert(Math.abs(interest - payments[2]) < 1e-6);
  }
});

test('zero interest and incomplete or invalid figures', () => {
  assert.deepEqual(comparePayments(120000,0,10), {annuity:[1000,1000,0], linear:[1000,1000,0]});
  for (const args of [[0,1,1],[5,NaN,10],[100,undefined,10],[100,-1,5],[100,3,0],[100,3,2.5],[100,3,51]]) {
    assert.equal(comparePayments(...args), null);
  }
});
