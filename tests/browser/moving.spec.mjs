import { test, expect } from '@playwright/test';

const next = page => page.locator('#moving-hub .flow-actions .button').click();
const heading = page => page.locator('#moving-hub h2');
const number = page => page.locator('.plan-result strong');

async function finishCheck(page) {
  await page.goto('/#home');
  await page.getByRole('link', { name: 'See what you’re missing: Moving here' }).click();
  await page.getByRole('radio', { name: 'Another passport' }).check();
  await page.getByRole('radio', { name: '4 months or longer' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'Work', exact: true }).check();
  await page.getByRole('group', { name: 'Will you rent a home?' }).getByRole('radio', { name: 'Yes' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'With my partner' }).check();
  await page.getByRole('checkbox', { name: 'A cat' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'Just arrived' }).check();
  await next(page);
  await page.getByRole('checkbox', { name: 'Find a home' }).check();
  await next(page);
}

test('the check leads to what is missing, then to one task', async ({ page }) => {
  await finishCheck(page);
  await expect(heading(page)).toContainText('in your first weeks');
  await expect(heading(page)).toBeFocused();
  const missing = Number(await number(page).textContent());
  await expect(page.locator('.gap-list li')).toHaveCount(missing);
  const first = await page.locator('.gap-list a span').first().textContent();
  await page.getByRole('link', { name: 'Start with the first' }).click();
  await expect(page.locator('.task details[open] summary')).toHaveText(first);

  await page.getByRole('checkbox', { name: first }).check();
  await expect(page.locator('.task details[open] summary')).not.toHaveText(first);
  await page.goBack();
  await expect(number(page)).toHaveText(String(missing - 1));
  await page.reload();
  await expect(number(page)).toHaveText(String(missing - 1));
  await page.goto('/#home');
  await expect(page.locator('#move-lead')).toContainText(`${missing - 1} things to sort out in your first weeks`);
});

test('answers survive Back, and the job question follows studying', async ({ page }) => {
  await page.goto('/#first-steps/check/2');
  const job = page.getByRole('group', { name: 'Will you have a paid job while you study?' });
  await expect(job).toBeHidden();
  await page.getByRole('radio', { name: 'Study' }).check();
  await expect(job).toBeVisible();
  await next(page);
  await page.getByRole('checkbox', { name: 'A car' }).check();
  await page.getByRole('checkbox', { name: 'A dog' }).check();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Study' })).toBeChecked();
  await page.goForward();
  await expect(page.getByRole('checkbox', { name: 'A car' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'A dog' })).toBeChecked();
});

test('progress from the first checklist still counts', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nlhacks-checklist', '["bsn","digid","gone"]'));
  await page.goto('/#first-steps/arrival');
  await expect(page.getByRole('checkbox', { name: 'Register with your municipality' })).toBeChecked();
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
  await finishCheck(page);
  const missing = await number(page).textContent();
  await page.getByRole('button', { name: 'Clear answers' }).click();
  await expect(heading(page)).toHaveText('About you');
  await expect(page.getByRole('radio', { name: 'Another passport' })).not.toBeChecked();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(number(page)).toHaveText(missing);
});

test('the printed checklist lists every stage', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nlhacks-moving-checked', 'yes'));
  await page.goto('/#first-steps');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-list h3')).toHaveText(['Before you move', 'On arrival', 'Settling in']);
  await expect(page.locator('.print-list')).toBeVisible();
  await expect(page.locator('.gap-list')).toBeHidden();
});

test('the check works with the keyboard alone', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari needs a system setting to reach links with Tab.');
  await page.goto('/#first-steps/check/3');
  await page.getByRole('radio', { name: 'Just me' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'With my partner' })).toBeChecked();
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox', { name: 'A foreign driving licence' })).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(heading(page)).toHaveText('Where you are');
  await expect(heading(page)).toBeFocused();
});

for (const id of ['residence-permit', 'bsn', 'health-insurance', 'civic-integration', 'allowances']) {
  test(`${id} shows an official link on the first screen`, async ({ page }) => {
    await page.goto('/#guide/' + id);
    const link = await page.locator('.official-links a').first().boundingBox();
    const height = await page.evaluate(() => innerHeight);
    expect(link.y + link.height).toBeLessThanOrEqual(height);
  });
}
