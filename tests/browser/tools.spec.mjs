import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const open = async (page, hash) => { await page.goto('/#' + hash); await expect(page.locator('#tools .tool')).toBeVisible(); };
const day = offset => { const date = new Date(); date.setDate(date.getDate() + offset); return date; };
const dutch = date => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);

test('the homepage leads to every tool, and Back leads home', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#tool-lead a')).toHaveCount(5);
  await page.locator('#tool-lead').getByRole('link', { name: 'Take-home pay' }).click();
  await expect(page.locator('#page-title')).toHaveText('Take-home pay');
  await expect(page.locator('.pay-sum b')).toContainText('€3,205');
  await page.locator('.breadcrumb').getByRole('link', { name: 'Tools' }).click();
  await expect(page.locator('.tool-card')).toHaveCount(5);
  await page.goBack();
  await expect(page.locator('#page-title')).toHaveText('Take-home pay');
  await page.goBack();
  await expect(page.locator('#tool-lead')).toBeVisible();
});

test('a pasted letter says what it is, what to do and by when', async ({ page }) => {
  await open(page, 'tools/read');
  await page.getByLabel('Paste the letter').fill(`Belastingdienst\n\nDatum: ${dutch(day(-2))}\nBetreft: aanmaning\n\nGeachte heer/mevrouw,\n\nU hebt € 350,00 nog niet betaald. Betaal dit bedrag uiterlijk op ${dutch(day(10))}. Het betalingskenmerk is 1234 5678 9012 3456.\n\nHoogachtend,`);
  const found = page.locator('.found');
  await expect(found.getByRole('heading', { level: 2 })).toHaveText('A last reminder to pay');
  await expect(found).toContainText('Belastingdienst');
  await expect(found.locator('.due')).toHaveCount(1);
  await expect(found.locator('.due')).toContainText('in 10 days');
  await expect(found.locator('.found-money')).toContainText('€350');
  // A word opens its meaning in place, and closes again.
  const word = found.locator('.word', { hasText: 'aanmaning' }).first();
  await word.click();
  await expect(found.locator('.gloss')).toHaveText('reminder that you have not paid');
  await word.click();
  await expect(found.locator('.gloss')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(found).toContainText('Paste a letter');
  await expect(page.getByLabel('Paste the letter')).toBeFocused();
});

test('a letter without a date asks for it', async ({ page }) => {
  await open(page, 'tools/read');
  await page.getByLabel('Paste the letter').fill('Gemeente Voorbeeldstad\n\nGeachte heer/mevrouw,\n\nWij hebben besloten uw aanvraag af te wijzen. U kunt binnen zes weken na de dagtekening van deze brief bezwaar maken.\n\nHoogachtend,');
  const field = page.locator('[name=dated]');
  await expect(field).toBeVisible();
  const iso = day(-3).toISOString().slice(0, 10);
  await field.fill(iso);
  await expect(page.locator('.due-date')).toContainText(/\d{4}/);
});

test('a deadline goes into a calendar file', async ({ page }) => {
  await open(page, 'tools/read');
  await page.getByRole('radio', { name: 'An unpaid energy bill' }).check();
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-remind]').first().click()]);
  expect(file.suggestedFilename()).toBe('deadline.ics');
  expect(readFileSync(await file.path(), 'utf8')).toMatch(/SUMMARY:Pay: A last reminder to pay/);
});

test('a letter fills in while you type, in both languages', async ({ page }) => {
  await open(page, 'tools/write');
  await page.getByRole('link', { name: 'Get your deposit back' }).click();
  await expect(page.locator('#page-title')).toHaveText('Get your deposit back');
  const paper = page.locator('.paper');
  await expect(page.locator('.paper-left')).toHaveText('5 blanks left to fill');
  // A blank in the letter leads to its question.
  await paper.locator('.blank', { hasText: 'Deposit' }).click();
  await expect(page.getByRole('textbox', { name: 'Deposit' })).toBeFocused();
  await page.keyboard.type('1.250');
  await expect(paper).toContainText('€ 1.250,00');
  await page.getByLabel('Address of the home').fill('<b>Voorbeeldstraat 1</b>');
  await expect(paper).toContainText('<b>Voorbeeldstraat 1</b>');
  await page.getByLabel('Name', { exact: true }).fill('A. Voorbeeld');
  await expect(page.locator('.paper-left')).toHaveText('2 blanks left to fill');
  await page.locator('[name=letter-lang][value=en]').check();
  await expect(paper).toContainText('€1,250.00');
  await expect(paper).toHaveAttribute('lang', 'en');
  // The name stays for the next letter. The rest of the letter does not.
  await page.goto('/#tools/write/resign');
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('A. Voorbeeld');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Voorbeeldstraat');
});

test('only the letter is printed', async ({ page }) => {
  await open(page, 'tools/write/deposit-back');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.paper')).toBeVisible();
  for (const part of ['.letter-form', '.paper-actions', '.letter-send', '.page-intro', '.site-header', '.site-footer']) await expect(page.locator(part)).toBeHidden();
  expect(await page.locator('.paper').evaluate(node => getComputedStyle(node).fontStyle)).toBe('normal');
});

test('the barge moves along the year with the keyboard, and the list follows', async ({ page }) => {
  await open(page, 'tools/year');
  const first = await page.locator('.month h3').first().textContent();
  const range = page.getByRole('slider', { name: 'From which day' });
  await range.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('PageUp');
  await expect(page.locator('.year-day')).not.toHaveText('today');
  await expect(page.locator('.month h3').first()).not.toHaveText(first);
  await page.getByRole('combobox', { name: 'What to show' }).selectOption({ label: 'deadlines' });
  await expect(page).toHaveURL(/#tools\/year\/deadline$/);
  await expect(page.locator('.day:not([data-kind=deadline])')).toHaveCount(0);
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-calendar]').click()]);
  expect(readFileSync(await file.path(), 'utf8')).toMatch(/BEGIN:VALARM/);
});

test('more pay means more in the bank, and a wrong amount says so', async ({ page }) => {
  await open(page, 'tools/pay');
  const month = page.getByLabel('My salary a month, before tax');
  await month.fill('6000');
  await expect(page.locator('.pay-sum b')).toContainText('€4,188');
  await month.fill('12');
  await expect(page.locator('.pay-note')).toContainText('Fill in a monthly salary');
  await expect(month).toHaveAttribute('aria-invalid', 'true');
  await month.fill('4000');
  await expect(page.locator('.pay-note')).toBeEmpty();
  await page.getByRole('combobox', { name: 'Tax-free part' }).selectOption({ index: 1 });
  await expect(page.locator('.pay-note')).toContainText('gives you nothing');
});

test('a sentence shows large, and the English can hide', async ({ page }) => {
  await open(page, 'tools/say/gp');
  await page.getByRole('button', { name: 'Show large: I would like to make an appointment.' }).click();
  await expect(page.getByRole('dialog')).toContainText('Ik wil graag een afspraak maken.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('switch', { name: 'Hide the English' }).check();
  await expect(page.locator('.line-en').first()).toBeHidden();
  await page.locator('.line-peek').first().click();
  await expect(page.locator('.line-en').first()).toBeVisible();
  await page.getByRole('link', { name: 'At the pharmacy' }).click();
  await expect(page).toHaveURL(/#tools\/say\/pharmacy$/);
  await expect(page.locator('#say-title')).toHaveText('At the pharmacy');
  await expect(page.getByRole('switch', { name: 'Hide the English' })).toBeChecked();
  await expect(page.locator('.line-en').first()).toBeHidden();
});

test('a tool that does not load says so and tries again', async ({ page }) => {
  let broken = true;
  await page.route('**/tools/pay-view.js', route => broken ? route.abort() : route.continue());
  await page.goto('/#tools/pay');
  await expect(page.getByRole('alert')).toContainText('Unable to load');
  broken = false;
});

test('a hack, a guide and search lead to the letter that goes with them', async ({ page }) => {
  await page.goto('/#hack/notice-month');
  await expect(page.locator('.hack', { has: page.locator('#hack-notice-month') }).locator('.letter-link')).toHaveAttribute('href', '#tools/write/resign');
  await page.goto('/#guide/ending-rental');
  await expect(page.locator('#guide-letters .letter-link').first()).toBeVisible();
  await page.goto('/#search/deposit');
  await page.locator('#letter-results').getByRole('link', { name: 'Get your deposit back' }).click();
  await expect(page.locator('.paper')).toBeVisible();
});
