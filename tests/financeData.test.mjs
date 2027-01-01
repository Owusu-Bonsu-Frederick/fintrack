import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyticsDays,
  currentMonthKey,
  DEFAULT_BUDGETS,
  reconcileBudgetHistory,
  parseBudgetAmount,
  sumBudgetAllocations,
  reconcileMonthlyBudgetHistory,
} from '../src/context/financeData.js';

const now = new Date(2027, 0, 3);
const expense = (id, amount, date = '2026-12-28', category = 'Food') =>
  ({ id, amount, date, category, type: 'expense' });
const income = (id, amount, date = '2026-12-28') =>
  ({ id, amount, date, category: 'Income', type: 'income' });
const reconcile = (transactions, history = {}, budgets = DEFAULT_BUDGETS) =>
  reconcileBudgetHistory(transactions, budgets, history, '2027-01');

test('month key uses local calendar and zero-padded month', () => {
  assert.equal(currentMonthKey(now), '2027-01');
  assert.equal(currentMonthKey(new Date(2026, 11, 31)), '2026-12');
});

test('historical analytics uses full calendar month, including leap years', () => {
  for (const [month, days] of [['2026-12', 31], ['2026-02', 28], ['2024-02', 29], ['2026-04', 30]]) {
    assert.equal(analyticsDays(month, [], now), days);
  }
});

test('current month analytics includes elapsed days and recorded later dates', () => {
  assert.equal(analyticsDays('2027-01', [], now), 3);
  assert.equal(analyticsDays('2027-01', [expense('later', 25, '2027-01-17')], now), 17);
});

test('new historical snapshots group expenses by month and category only', () => {
  const history = reconcile([
    expense('a', 25), expense('b', 55), expense('c', 40, '2026-11-15'),
    expense('d', 7, '2026-12-28', 'Housing'), income('e', 100),
    expense('current', 100, '2027-01-01'), expense('future', 200, '2027-02-01'),
  ]);
  assert.deepEqual(Object.keys(history).sort(), ['2026-11', '2026-12']);
  assert.deepEqual(history['2026-12'].Food, { budget: 600, spent: 80 });
  assert.deepEqual(history['2026-12'].Housing, { budget: 800, spent: 7 });
  assert.equal(history['2026-11'].Food.spent, 40);
  assert.equal(history['2026-12'].Utilities.spent, 0);
});

test('legacy stale spending is rebuilt without changing recorded budget limits', () => {
  const previous = { '2026-12': { Food: { budget: 123, spent: 999 } } };
  const history = reconcile([expense('a', 31)], previous);
  assert.deepEqual(history['2026-12'].Food, { budget: 123, spent: 31 });
  assert.deepEqual(previous['2026-12'].Food, { budget: 123, spent: 999 });
});

test('deleting a historical expense preserves remaining amounts and original budget', () => {
  const transactions = [expense('a', 25), expense('b', 55), expense('c', 40, '2026-11-15')];
  const original = reconcile(transactions);
  const remaining = transactions.filter(t => t.id !== 'a');
  const history = reconcile(remaining, original, { ...DEFAULT_BUDGETS, Food: 100 });
  assert.deepEqual(history['2026-12'].Food, { budget: 600, spent: 55 });
  assert.equal(history['2026-11'].Food.spent, 40);
  assert.equal(original['2026-12'].Food.spent, 80);
});

test('backdated expenses increase historical spending without rewriting limits', () => {
  const original = reconcile([expense('a', 55)]);
  const history = reconcile([expense('a', 55), expense('b', 12)], original,
    { ...DEFAULT_BUDGETS, Food: 100 });
  assert.deepEqual(history['2026-12'].Food, { budget: 600, spent: 67 });
});

test('month deletion removes only the empty month and clear-all removes history', () => {
  const transactions = [expense('a', 25), expense('b', 40, '2026-11-15')];
  const original = reconcile(transactions);
  const remaining = reconcile([transactions[1]], original);
  assert.deepEqual(Object.keys(remaining), ['2026-11']);
  assert.equal(remaining['2026-11'].Food.spent, 40);
  assert.deepEqual(reconcile([], original), {});
});

test('budget amount accepts zero and two decimal places, rejects invalid amounts', () => {
  for (const [value, expected] of [['0', 0], ['4000', 4000], ['123.45', 123.45], [' 100.5 ', 100.5]]) {
    assert.equal(parseBudgetAmount(value), expected);
  }
  for (const value of ['', ' ', '-1', '100.001', 'NaN', 'Infinity', '1e9', '999999999999999999999', null]) {
    assert.equal(parseBudgetAmount(value), null);
  }
});

test('allocation totals preserve legacy category settings and round pesewas', () => {
  assert.equal(sumBudgetAllocations(DEFAULT_BUDGETS), 2350);
  assert.equal(sumBudgetAllocations({ ...DEFAULT_BUDGETS, Food: 123.45 }), 1873.45);
  assert.equal(sumBudgetAllocations({ Food: 0.1, Other: 0.2 }), 0.3);
});

test('legacy historical snapshots migrate to their recorded category total', () => {
  const old = reconcile([expense('old', 25)]);
  assert.deepEqual(reconcileMonthlyBudgetHistory(old, {}, old, 4000), { '2026-12': 2350 });
});

test('newly closed months use recurring limit, preserve existing limits including zero', () => {
  const old = reconcile([expense('old', 25)]);
  const newer = reconcile([expense('old', 15), expense('earlier', 5, '2026-11-15')], old);
  assert.deepEqual(reconcileMonthlyBudgetHistory(newer, {'2026-12': 0}, old, 4000),
    {'2026-12': 0, '2026-11': 4000});
  assert.deepEqual(reconcileMonthlyBudgetHistory({}, {'2026-12': 4000}, old, 5000), {});
});
