import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

// Exercise the same production JavaScript bundle a user receives, without a network.
const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8');
const entry = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/);
assert.ok(entry, 'Production entry script missing; run npm test to build the app first.');
const bundle = readFileSync(new URL(entry[1].replace(/^\//, ''), dist), 'utf8');


const now = new Date();
const dateKey = date => [
  date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0'),
].join('-');
const today = dateKey(now);
const previousDate = dateKey(new Date(now.getFullYear(), now.getMonth() - 1, 15));
const previousMonth = previousDate.slice(0, 7);
const budget = { Housing: 800, Food: 600, Transport: 300, Utilities: 250, Other: 400 };
const expense = (id, amount, date = today) =>
  ({ id, name: 'Expense ' + id, amount, date, category: 'Food', type: 'expense' });
const income = (id, amount, date = today) =>
  ({ id, name: 'Salary deposit', amount, date, category: 'Income', type: 'income' });
const goal = { id: 'g', name: 'Existing goal', target: 100, saved: 20 };
const defaults = {
  ft_name: 'Test User', ft_onboarded: 'true',
  ft_transactions: [], ft_goals: [], ft_budgets: budget, ft_budget_history: {},
};
const clean = text => text.replace(/\s+/g, ' ').trim();
const tick = () => new Promise(resolve => setTimeout(resolve, 15));

async function waitFor(predicate, description) {
  const deadline = Date.now() + 3000;
  do {
    const result = predicate();
    if (result) return result;
    await tick();
  } while (Date.now() < deadline);
  assert.fail('Timed out: ' + description);
}

async function mount(t, overrides = {}, omitted = []) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'https://fintrack.test', runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const w = dom.window;
  const errors = [];
  w.addEventListener('error', e => errors.push(String(e.error || e.message)));
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  for (const [key, value] of Object.entries({ ...defaults, ...overrides })) {
    if (!omitted.includes(key)) w.localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  t.after(() => {
    dom.window.close();
    assert.deepEqual(errors, [], 'Unexpected window errors');
  });
  w.eval(bundle);
  await waitFor(() => w.document.querySelector('button'), 'app mount');
  const stored = key => JSON.parse(w.localStorage.getItem(key));
  const body = () => clean(w.document.body.textContent);
  const button = label => [...w.document.querySelectorAll('button')].find(el =>
    clean(el.textContent) === label || [...el.querySelectorAll('span')].some(span => clean(span.textContent) === label));
  async function click(label) {
    const el = await waitFor(() => button(label), 'button ' + label);
    el.click();
    await tick();
  }
  async function input(selector, value) {
    const el = await waitFor(() => w.document.querySelector(selector), 'input ' + selector);
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
    await tick();
  }
  async function selectMonth(month) {
    const el = await waitFor(() => w.document.querySelector('select'), 'month selector');
    el.value = month;
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
    await tick();
  }
  return { w, stored, body, click, input, selectMonth, button };
}

test('new user has zero transactions and no fabricated growth rates', async t => {
  const app = await mount(t, {}, ['ft_transactions']);
  await waitFor(() => app.w.localStorage.getItem('ft_transactions') !== null, 'initial storage');
  assert.deepEqual(app.stored('ft_transactions'), []);
  assert.match(app.body(), /Test User/);
  assert.doesNotMatch(app.body(), /\+12%|-8%/);
});

test('legacy fictional salary is removed while genuine income, budgets, goals and name survive', async t => {
  const genuine = income('real', 5400);
  const app = await mount(t, {
    ft_transactions: [{ ...income('example-1', 5400), isExample: true }, genuine],
    ft_budgets: { ...budget, Food: 123 }, ft_goals: [goal],
  });
  await waitFor(() => app.stored('ft_transactions').length === 1, 'legacy sample cleanup');
  assert.deepEqual(app.stored('ft_transactions'), [genuine]);
  assert.equal(app.stored('ft_budgets').Food, 123);
  assert.deepEqual(app.stored('ft_goals'), [goal]);
  assert.equal(app.w.localStorage.getItem('ft_name'), 'Test User');
});

test('expense recorded through UI persists and is displayed', async t => {
  const app = await mount(t);
  await app.click('Add transaction');
  await app.input('input[name=name]', 'Synthetic groceries');
  await app.input('input[name=amount]', '25.50');
  await app.click('Food');
  await app.click('Add expense');
  await waitFor(() => app.stored('ft_transactions').length === 1, 'expense persisted');
  const [saved] = app.stored('ft_transactions');
  assert.equal(saved.amount, 25.5);
  assert.equal(saved.name, 'Synthetic groceries');
  assert.equal(saved.category, 'Food');
  assert.equal(saved.type, 'expense');
  await app.click('Transactions');
  await waitFor(() => app.body().includes('Synthetic groceries'), 'expense visible');
});

test('stored transactions survive a fresh application mount', async t => {
  const app = await mount(t, { ft_transactions: [income('real', 100)] });
  await app.click('Transactions');
  await waitFor(() => app.body().includes('Salary deposit'), 'stored income visible');
  assert.deepEqual(app.stored('ft_transactions'), [income('real', 100)]);
});

test('savings goal creation and funds persist', async t => {
  const app = await mount(t);
  await app.click('Savings goals');
  await app.click('New goal');
  await app.input('input[placeholder="e.g. New laptop, Holiday fund..."]', 'Laptop');
  await app.input('input[placeholder="0.00"]', '100');
  await app.click('Create goal');
  await waitFor(() => app.stored('ft_goals').length === 1, 'goal persisted');
  await app.click('+ Add funds');
  await app.input('input[placeholder="Amount (GH₵)"]', '30');
  await app.click('Add funds');
  await waitFor(() => app.stored('ft_goals')[0].saved === 30, 'funds persisted');
  assert.equal(app.stored('ft_goals')[0].target, 100);
  assert.equal(app.stored('ft_goals')[0].name, 'Laptop');
});

test('clear-all cancellation preserves data; confirmation clears only transaction history', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('a', 10), expense('b', 20, previousDate)],
    ft_goals: [goal], ft_budgets: { ...budget, Food: 123 }, ft_monthly_budget: 4000,
  });
  await app.click('Settings');
  await app.click('Clear all');
  await app.click('Cancel');
  assert.equal(app.stored('ft_transactions').length, 2);
  await app.click('Clear all');
  await app.click('Yes, clear all');
  await waitFor(() => app.stored('ft_transactions').length === 0, 'transactions cleared');
  assert.deepEqual(app.stored('ft_budget_history'), {});
  assert.deepEqual(app.stored('ft_monthly_budget_history'), {});
  assert.equal(app.stored('ft_monthly_budget'), 4000);
  assert.deepEqual(app.stored('ft_goals'), [goal]);
  assert.equal(app.stored('ft_budgets').Food, 123);
  assert.equal(app.w.localStorage.getItem('ft_name'), 'Test User');
  assert.equal(app.w.localStorage.getItem('ft_onboarded'), 'true');
});

test('month deletion removes historical expense and preserves current month', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('current', 10), expense('historical', 20, previousDate)],
    ft_budget_history: { [previousMonth]: { Food: { budget: 123, spent: 20 } } },
  });
  await app.click('Settings');
  const buttons = [...app.w.document.querySelectorAll('button')].filter(el => clean(el.textContent) === 'Delete month');
  assert.equal(buttons.length, 2);
  buttons[1].click(); // Settings displays newest month first.
  await waitFor(() => app.stored('ft_transactions').length === 1, 'month deleted');
  assert.deepEqual(app.stored('ft_transactions'), [expense('current', 10)]);
  assert.equal(app.stored('ft_budget_history')[previousMonth], undefined);
});

test('individual historical transaction deletion updates snapshot without altering limit', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('remove', 10, previousDate), expense('keep', 20, previousDate)],
    ft_budget_history: { [previousMonth]: { Food: { budget: 123, spent: 999 } } },
  });
  await waitFor(() => app.stored('ft_budget_history')[previousMonth]?.Food.spent === 30, 'legacy snapshot corrected');
  await app.click('Transactions');
  await app.selectMonth(previousMonth);
  const row = await waitFor(() => [...app.w.document.querySelectorAll('p')].find(p => clean(p.textContent) === 'Expense remove')?.closest('.group'), 'historical row');
  row.querySelector('button').click();
  await waitFor(() => app.stored('ft_transactions').length === 1, 'individual expense deleted');
  assert.deepEqual(app.stored('ft_budget_history')[previousMonth].Food, { budget: 123, spent: 20 });
});

test('analytics uses selected historical month and includes late-month expenses', async t => {
  const days = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const app = await mount(t, {
    ft_transactions: [expense('late', days * 10, previousMonth + '-28')],
  });
  await app.selectMonth(previousMonth);
  await app.click('Analytics');
  await waitFor(() => app.body().includes('Daily spending · ' + previousMonth), 'selected analytics month');
  assert.match(app.body(), /Avg daily spendGH₵ 10/);
  assert.doesNotMatch(app.body(), /No expenses in this month/);
});

test('reset restores FinTrack defaults and leaves unrelated origin storage intact', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('a', 10, previousDate)],
    ft_goals: [goal], ft_budgets: { ...budget, Food: 123 },
    ft_monthly_budget: 4000, ft_monthly_budget_history: { [previousMonth]: 3000 },
    'unrelated-key': 'keep',
  });
  await app.click('Settings');
  await app.click('Reset app');
  await waitFor(() => app.w.localStorage.getItem('ft_onboarded') === 'false', 'reset persisted');
  assert.deepEqual(app.stored('ft_transactions'), []);
  assert.deepEqual(app.stored('ft_goals'), []);
  assert.deepEqual(app.stored('ft_budget_history'), {});
  assert.deepEqual(app.stored('ft_budgets'), budget);
  assert.equal(app.stored('ft_monthly_budget'), 2350);
  assert.deepEqual(app.stored('ft_monthly_budget_history'), {});
  assert.equal(app.w.localStorage.getItem('ft_name'), null);
  assert.equal(app.w.localStorage.getItem('unrelated-key'), 'keep');
});

const monthlyInput = '#monthly-budget-input';

async function editMonthly(app, value) {
  await app.click('Edit monthly budget');
  await app.input(monthlyInput, value);
  await app.click('Save monthly budget');
}

test('existing users migrate their customised category total without altering other records', async t => {
  const app = await mount(t, {
    ft_budgets: { ...budget, Food: 123.45 }, ft_goals: [goal],
    ft_transactions: [expense('keep', 25)],
  });
  await waitFor(() => app.stored('ft_monthly_budget') !== null, 'monthly budget migrated');
  assert.equal(app.stored('ft_monthly_budget'), 1873.45);
  assert.equal(app.stored('ft_budgets').Food, 123.45);
  assert.deepEqual(app.stored('ft_goals'), [goal]);
  assert.deepEqual(app.stored('ft_transactions'), [expense('keep', 25)]);
});

test('overall budget can be edited without changing allocations; sidebar reflects it', async t => {
  const app = await mount(t);
  await app.click('Manage budget');
  await editMonthly(app, '4000.50');
  await waitFor(() => app.stored('ft_monthly_budget') === 4000.5, 'new limit persisted');
  assert.deepEqual(app.stored('ft_budgets'), budget);
  assert.match(app.body(), /UnallocatedGH₵ 1,650.5/);
  assert.match(app.body(), /Monthly budget · \d{4}-\d{2}GH₵ 4,000.5/);
  const restored = await mount(t, {ft_monthly_budget: app.stored('ft_monthly_budget'), ft_budgets: app.stored('ft_budgets')});
  await restored.click('Budgets');
  assert.match(restored.body(), /UnallocatedGH₵ 1,650.5/);
});

test('category adjustment can be zero and does not change the overall budget', async t => {
  const app = await mount(t, {ft_monthly_budget: 4000});
  await app.click('Budgets');
  app.w.document.querySelector('[aria-label="Edit Food budget"]').click();
  await app.input('[aria-label="Food budget (GH₵)"]', '0');
  await app.click('Save');
  await waitFor(() => app.stored('ft_budgets').Food === 0, 'category updated');
  assert.equal(app.stored('ft_monthly_budget'), 4000);
  assert.match(app.body(), /UnallocatedGH₵ 2,250/);
});

test('overallocated plan warns without changing category limits or spending', async t => {
  const app = await mount(t, {ft_transactions: [expense('keep', 25)]});
  await app.click('Budgets');
  await editMonthly(app, '1000');
  await waitFor(() => app.stored('ft_monthly_budget') === 1000, 'lower budget saved');
  assert.match(app.body(), /OverallocatedGH₵ 1,350/);
  assert.match(app.body(), /Category allocations exceed your monthly budget/);
  assert.deepEqual(app.stored('ft_budgets'), budget);
  assert.deepEqual(app.stored('ft_transactions'), [expense('keep', 25)]);
});

test('invalid input does not replace a saved monthly limit; cancellation preserves it', async t => {
  const app = await mount(t, {ft_monthly_budget: 4000});
  await app.click('Budgets');
  await app.click('Edit monthly budget');
  for (const value of ['-1', '12.345', '']) {
    await app.input(monthlyInput, value);
    await app.click('Save monthly budget');
    assert.match(app.body(), /Enter a valid non-negative amount/);
    assert.equal(app.stored('ft_monthly_budget'), 4000);
  }
  await app.click('Cancel');
  assert.equal(app.stored('ft_monthly_budget'), 4000);
});

test('zero monthly limit reports spending over budget without dividing by zero', async t => {
  const app = await mount(t, {ft_transactions: [expense('keep', 25)]});
  await app.click('Budgets');
  await editMonthly(app, '0');
  await waitFor(() => app.stored('ft_monthly_budget') === 0, 'zero budget saved');
  assert.match(app.body(), /Over monthly limitGH₵ 25/);
  assert.doesNotMatch(app.body(), /Infinity|NaN/);
});

test('legacy history uses recorded limits, and changing recurring budget leaves them unchanged', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('older', 20, previousDate)],
    ft_budget_history: { [previousMonth]: { Food: { budget: 123, spent: 20 } } },
  });
  await waitFor(() => app.stored('ft_monthly_budget_history') !== null, 'historical overall limit migrated');
  assert.equal(app.stored('ft_monthly_budget_history')[previousMonth], 1873);
  await app.click('Budgets');
  await editMonthly(app, '4000');
  await waitFor(() => app.stored('ft_monthly_budget') === 4000, 'new recurring limit');
  assert.equal(app.stored('ft_monthly_budget_history')[previousMonth], 1873);
  await app.click('Dashboard');
  await app.selectMonth(previousMonth);
  await app.click('Budgets');
  assert.equal(app.button('Edit monthly budget'), undefined);
  assert.match(app.body(), /Historical budgets are read-only/);
  assert.match(app.body(), /Monthly budget · \d{4}-\d{2}GH₵ 1,873/);
  await app.click('Go to current month');
  assert.ok(app.button('Edit monthly budget'));
});

test('historical month deletion removes the corresponding overall limit, retaining current budget', async t => {
  const app = await mount(t, {
    ft_transactions: [expense('older', 20, previousDate)],
    ft_monthly_budget: 4000, ft_monthly_budget_history: { [previousMonth]: 3000 },
  });
  await app.click('Settings');
  await app.click('Delete month');
  await waitFor(() => app.stored('ft_transactions').length === 0, 'historical month removed');
  assert.deepEqual(app.stored('ft_monthly_budget_history'), {});
  assert.equal(app.stored('ft_monthly_budget'), 4000);
});
