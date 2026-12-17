import { test, expect } from '@playwright/test';

const heading = page => page.locator('#buying-hub .flow-heading');
const row = (page, id) => page.locator(`#buying-hub .task:has([data-task="CHK-${id}"])`);
const answer = (page, label, value) => page.getByRole('combobox', { name: label, exact: true }).selectOption({ label: value });
const save = (page, answers) => page.addInitScript(value => {
  if (!localStorage.getItem('nlhacks-buying-answers')) localStorage.setItem('nlhacks-buying-answers', value);
}, JSON.stringify(answers));

test('the homepage leads to the whole list', async ({ page }) => {
  await page.goto('/#home');
  const lead = page.locator('#buy-lead');
  await expect(lead.locator('.gap-list li')).toHaveCount(3);
  const total = (await lead.locator('.button').textContent()).match(/\d+/)[0];
  await lead.locator('.button').click();
  await expect(heading(page)).toHaveText(`${total} things to arrange`);
  await expect(heading(page)).toBeFocused();
});

test('each answer changes the list at once', async ({ page }) => {
  await page.goto('/#topic/mortgage');
  await expect(row(page, '03-1')).toHaveCount(0);
  await page.getByLabel('Kind of home').focus();
  await answer(page, 'Kind of home', 'An existing flat');
  await expect(row(page, '03-1')).toBeVisible();
  await expect(page.getByLabel('Kind of home')).toBeFocused();
  await expect(page.getByLabel('Age on transfer day')).toBeHidden();
  await answer(page, 'Who will live there', 'My main home');
  await expect(page.getByLabel('Age on transfer day')).toBeVisible();
  await answer(page, 'How you pay', 'Without a mortgage');
  await expect(row(page, '01-1')).toHaveCount(0);
  await expect(page.locator('.payments')).toHaveCount(0);
});

test('signing folds the earlier steps and gives dates', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-08T10:00:00'));
  await page.goto('/#topic/mortgage');
  await answer(page, 'Where you are now', 'Signed the purchase agreement');
  await expect(page.locator('.past > summary')).toContainText('Earlier steps');
  await page.getByLabel('Signed copy received').fill('2027-01-07');
  await expect(row(page, '04-4').locator('.task-when')).toHaveText('By 11 Jan 2027');
  await page.getByLabel('Transfer day', { exact: true }).fill('2027-03-01');
  await expect(row(page, '07-1').locator('.task-when')).toHaveText('By 28 Feb 2027');
  await page.reload();
  await expect(row(page, '04-4').locator('.task-when')).toHaveText('By 11 Jan 2027');
});

const later = new Date().getFullYear() + 3;
test('one contract date fills in every task that needs it', async ({ page }) => {
  await save(page, { stage: 'signed', property: 'newHouse' });
  await page.goto('/#buying/step/6/07-4');
  await expect(row(page, '07-4').locator('details')).toHaveAttribute('open', '');
  await row(page, '07-4').getByLabel('Handover day').fill(`${later}-03-01`);
  for (const id of ['07-2', '07-4']) await expect(row(page, id).locator('.task-when')).toHaveText(`By 1 Mar ${later}`);
  await expect(row(page, '07-4').getByLabel('Handover day')).toBeFocused();
});

test('ticking a task opens the next one, lowers the count and is remembered', async ({ page }) => {
  await page.goto('/#topic/mortgage');
  const open = page.locator('#buying-hub .task details[open] .task-title');
  const total = Number((await heading(page).textContent()).match(/\d+/)[0]);
  const first = await open.textContent();
  await page.getByRole('checkbox', { name: first }).check();
  await expect(open).not.toHaveText(first);
  await expect(heading(page)).toHaveText(`${total - 1} things to arrange`);
  await page.reload();
  await expect(page.getByRole('checkbox', { name: first })).toBeChecked();
});

test('old links, answers and progress still work', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('nlhacks-buying-tasks', '["CHK-01-5","gone"]');
    localStorage.setItem('nlhacks-buying-answers', '{"property":1,"buyers":1,"stage":2}');
  });
  await page.goto('/#buying/check/3');
  await expect(page.getByLabel('Kind of home')).toHaveValue('flat');
  await expect(page.getByRole('checkbox', { name: 'Book an introductory call' })).toBeChecked();
  await page.goto('/#buying/step/2/01-3');
  await expect(row(page, '01-3').locator('details')).toHaveAttribute('open', '');
  await expect(row(page, '01-3')).toBeInViewport();
});

test('the payment comparison calculates', async ({ page }) => {
  await page.goto('/#topic/mortgage');
  await page.locator('.calculator > summary').click();
  const form = page.locator('.payments');
  for (const [label, value] of [['Loan (€)', '400000'], ['Annual rate (%)', '3.8'], ['Term (years)', '30']]) await form.getByLabel(label).fill(value);
  await form.getByRole('button').click();
  await expect(form.locator('table')).toContainText('1,863.83');
  // Answers rebuild the list, but not what someone typed here.
  await answer(page, 'Kind of home', 'An existing house');
  await expect(form.locator('table')).toBeVisible();
  await expect(form.getByLabel('Loan (€)')).toHaveValue('400000');
});

test('a guide opens over the page and gives focus back', async ({ page }) => {
  await page.goto('/#buying/step/1');
  const link = page.locator('.task details[open] a[href^="#guide/"]');
  await link.click();
  const panel = page.getByRole('dialog');
  await expect(panel.getByRole('heading', { level: 2 })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page).toHaveURL(/#buying\/step\/1$/);
  await expect(link).toBeFocused();
});

test('a guide opened directly closes to the guide list', async ({ page }) => {
  await page.goto('/#guide/buy-21');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(heading(page)).toHaveText('All guides');
  await page.getByRole('link', { name: 'Buying a home', exact: true }).first().click();
  await expect(heading(page)).toContainText('things to arrange');
});

test('cleared answers can be brought back', async ({ page }) => {
  await save(page, { property: 'flat', buyers: 'together' });
  await page.goto('/#topic/mortgage');
  await page.getByRole('button', { name: 'Clear answers' }).click();
  await expect(page.getByLabel('Kind of home')).toHaveValue('');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Kind of home')).toHaveValue('flat');
});

test('one orange button on the list, and none in print', async ({ page }) => {
  await page.goto('/#topic/mortgage');
  await expect(page.locator('#buying-hub .button:visible')).toHaveCount(1);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#buying-hub .list h3')).toHaveText(['Before you view homes', 'Before you sign', 'Before transfer day', 'After the transfer']);
  for (const part of ['.sentence', '.task-body', '.calculator']) await expect(page.locator('#buying-hub ' + part).first()).toBeHidden();
});

test('Dutch is set in italics and nothing else is', async ({ page }) => {
  for (const hash of ['home', 'glossary', 'topic/mortgage', 'buying/step/4', 'buying/guides', 'guide/buy-21', 'first-steps/before', 'first-steps/arrival', 'first-steps/settling', 'guide/gp', 'guide/allowances', 'guide/local-taxes', 'guide/rental-contract']) {
    await page.goto('/#' + hash);
    const wrong = await page.evaluate(() => [...document.querySelectorAll('main *, dialog *')].filter(element =>
      element.checkVisibility() && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()) &&
      (getComputedStyle(element).fontStyle === 'italic') !== Boolean(element.closest('[lang=nl]'))).map(element => element.outerHTML.slice(0, 120)));
    expect(wrong, hash).toEqual([]);
  }
});
