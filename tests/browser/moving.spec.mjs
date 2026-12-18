import { test, expect } from '@playwright/test';

const hub = page => page.locator('#moving-hub');
const heading = page => page.locator('#moving-hub h2');
const row = (page, id) => page.locator(`#moving-hub .task:has([data-task="${id}"])`);
const answer = (page, label, value) => page.getByRole('combobox', { name: label, exact: true }).selectOption({ label: value });
const save = (page, answers) => page.addInitScript(value => {
  if (!localStorage.getItem('nlhacks-moving-answers')) localStorage.setItem('nlhacks-moving-answers', value);
}, JSON.stringify(answers));
const pack = async (page, label) => {
  if (!await page.locator('#moving-hub .more').evaluate(element => element.open)) await page.locator('#moving-hub .more summary').click();
  await page.getByRole('checkbox', { name: label, exact: true }).check();
};

test('the sentence on the homepage changes the list at once', async ({ page }) => {
  await page.goto('/#home');
  const lead = page.locator('#move-lead');
  await expect(lead.locator('.gap-list li')).toHaveCount(3);
  await expect(lead).toContainText('Check whether you need a residence permit');
  await answer(page, 'Passport', 'Germany');
  await expect(lead).not.toContainText('residence permit');
  await answer(page, 'Reason for moving', 'Joining my partner or family');
  await expect(page.getByLabel('Passport of the person you join')).toBeHidden();
  await page.getByLabel('Passport', { exact: true }).focus();
  await answer(page, 'Passport', 'India');
  await expect(page.getByLabel('Passport of the person you join')).toBeVisible();
  await expect(page.getByLabel('Passport', { exact: true })).toBeFocused();
  await expect(lead).toContainText('Arrange your residence permit');

  const all = lead.locator('.button');
  const total = (await all.textContent()).match(/\d+/)[0];
  await all.click();
  await expect(heading(page)).toHaveText(`${total} things to arrange`);
  await expect(heading(page)).toBeFocused();
  await expect(page.getByLabel('Passport', { exact: true })).toHaveValue('IN');
});

test('an arrival date turns periods into dates', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-04T10:00:00'));
  await page.goto('/#first-steps');
  const when = row(page, 'bsn').locator('.task-when');
  await expect(when).toHaveText('Within 5 days of arriving');
  await page.getByLabel('Arrival date').fill('2027-01-11');
  await expect(when).toHaveText('By 15 Jan 2027');
  await expect(page.locator('.past')).toHaveCount(0);
  await page.getByLabel('Arrival date').fill('2026-12-20');
  await expect(when).toHaveText('Was due 24 Dec 2026');
  await expect(hub(page)).toContainText('I arrived on');
  await expect(page.locator('.past > summary')).toBeVisible();
  await page.reload();
  await expect(when).toHaveText('Was due 24 Dec 2026');
});

test('a limit that starts on another day asks for that day', async ({ page }) => {
  await save(page, { reason: 'job', arrival: '2027-01-11' });
  await page.goto('/#first-steps/arrival/ruling');
  const task = row(page, 'ruling');
  await expect(task.locator('.task-when')).toHaveText('Within 4 months of starting work');
  await task.getByLabel('First working day').fill('2027-02-01');
  await expect(task.locator('.task-when')).toHaveText('By 31 May 2027');
  await expect(task.getByLabel('First working day')).toBeFocused();
});

test('ticking a task opens the next one, lowers the count and is remembered', async ({ page }) => {
  await page.goto('/#first-steps');
  const open = page.locator('.task details[open] .task-title');
  const total = Number((await heading(page).textContent()).match(/\d+/)[0]);
  const first = await open.textContent();
  await page.getByRole('checkbox', { name: first }).check();
  await expect(open).not.toHaveText(first);
  await expect(heading(page)).toHaveText(`${total - 1} things to arrange`);
  await page.reload();
  await expect(page.getByRole('checkbox', { name: first })).toBeChecked();
  await page.goto('/#home');
  await expect(page.locator('#move-lead .button')).toHaveText(`See all ${total - 1}`);
});

test('what you bring adds tasks', async ({ page }) => {
  await page.goto('/#first-steps');
  await expect(row(page, 'pet')).toHaveCount(0);
  await pack(page, 'A cat');
  await expect(row(page, 'pet')).toBeVisible();
  await expect(page.locator('#moving-hub .more summary')).toHaveText(/a cat/);
});

test('old links, answers and progress still work', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('nlhacks-checklist', '["bsn","digid","gone"]');
    localStorage.setItem('nlhacks-moving-answers', '{"passport":2,"reason":1,"job":1,"bring":[1]}');
  });
  await page.goto('/#first-steps/check/3');
  await expect(heading(page)).toContainText('things to arrange');
  await expect(page.getByRole('checkbox', { name: 'Register with your municipality' })).toBeChecked();
  await expect(page.getByLabel('Reason for moving')).toHaveValue('study');
  await expect(row(page, 'pet')).toBeVisible();
  await page.goto('/#first-steps/settling/rent');
  await expect(row(page, 'rent').locator('details')).toHaveAttribute('open', '');
  await expect(row(page, 'rent')).toBeInViewport();
});

test('a guide opens from a task and Back returns to it', async ({ page }) => {
  await page.goto('/#first-steps/arrival');
  const link = page.locator('.task details[open] a[href^="#guide/"]');
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.goBack();
  await expect(link).toBeFocused();
});

test('cleared answers can be brought back', async ({ page }) => {
  await save(page, { passport: 'CN', reason: 'job' });
  await page.goto('/#first-steps');
  await page.getByRole('button', { name: 'Clear answers' }).click();
  await expect(page.getByLabel('Passport', { exact: true })).toHaveValue('');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Passport', { exact: true })).toHaveValue('CN');
});

test('one orange button at a time', async ({ page }) => {
  for (const hash of ['home', 'first-steps']) {
    await page.goto('/#' + hash);
    await expect(page.locator('.button:not(.is-quiet):visible')).toHaveCount(1);
  }
});

test('a letter leads to what it means', async ({ page }) => {
  await page.goto('/#home');
  await page.getByRole('radio', { name: 'CAK' }).check();
  const help = page.locator('#letter');
  await expect(help).toContainText('no Dutch health insurance');
  await help.getByRole('link', { name: /Guide/ }).click();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'CAK' })).toBeChecked();
});

test('the printed list shows every stage and nothing else', async ({ page }) => {
  await page.goto('/#first-steps');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#moving-hub .list h3')).toHaveText(['Before you move', 'On arrival', 'Settling in']);
  await expect(page.locator('#moving-hub .sentence')).toBeHidden();
  await expect(page.locator('.task-body').first()).toBeHidden();
});

test('the sentence works with the keyboard alone', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari needs a system setting to reach every control with Tab.');
  await page.goto('/#first-steps');
  await page.getByLabel('Passport', { exact: true }).focus();
  await page.keyboard.type('Germ');
  await expect(page.getByLabel('Passport', { exact: true })).toHaveValue('DE');
  await expect(row(page, 'permit')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Reason for moving')).toBeFocused();
});

for (const id of ['residence-permit', 'bsn', 'health-insurance', 'civic-integration', 'allowances', 'buy-11', 'buy-17', 'buy-35']) {
  test(`${id} shows an official link on the first screen`, async ({ page }) => {
    await page.goto('/#guide/' + id);
    const link = await page.locator('.official-links a').first().boundingBox();
    const height = await page.evaluate(() => innerHeight);
    expect(link.y + link.height).toBeLessThanOrEqual(height);
  });
}

test('ticks made in two tabs are both kept', async ({ page, context }) => {
  const other = await context.newPage();
  await page.goto('/#first-steps');
  await other.goto('/#first-steps');
  await row(page, 'permit').getByRole('checkbox').check();
  await expect(row(other, 'permit').getByRole('checkbox')).toBeChecked();
  await row(other, 'documents').getByRole('checkbox').check();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nlhacks-checklist')).sort())).toEqual(['documents', 'permit']);
});

test('a date with an unlikely year says what to enter', async ({ page }) => {
  await page.goto('/#first-steps');
  const date = hub(page).getByLabel('Arrival date');
  await date.fill('1950-01-01');
  await date.blur();
  await expect(hub(page).locator('.date-note')).toContainText('Enter a year from 2000');
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await date.fill('2026-01-01');
  await expect(hub(page).locator('.date-note')).toHaveCount(0);
});

test('on a phone a finished sentence folds to one line above the list', async ({ page }) => {
  await save(page, { passport: 'DE', reason: 'job', stay: 'long', home: 'rent', arrival: '2026-11-20' });
  await page.goto('/#first-steps');
  const fold = hub(page).locator('.side-fold');
  if (page.viewportSize().width > 900) { await expect(fold).toBeHidden(); return; }
  await expect(fold).toContainText('Germany');
  await expect(hub(page).locator('.sentence')).toBeHidden();
  await fold.click();
  await expect(hub(page).locator('.sentence')).toBeVisible();
});

test('only a ticked task is struck through with forced colours', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can imitate forced colours.');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/#first-steps');
  const line = id => row(page, id).locator('.task-title').evaluate(title => getComputedStyle(title).textDecorationLine);
  expect(await line('documents')).toBe('none');
  await row(page, 'documents').getByRole('checkbox').check();
  expect(await line('documents')).toBe('line-through');
});
