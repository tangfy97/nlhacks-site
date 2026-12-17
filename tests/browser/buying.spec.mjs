import { test, expect } from '@playwright/test';

const next = page => page.locator('.flow-actions .button').click();
const heading = page => page.locator('#buying-hub h2');

async function finishCheck(page) {
  await page.goto('/#home');
  await page.getByRole('link', { name: 'See the steps: Buying a home' }).click();
  await page.getByRole('link', { name: 'Fit the steps to you' }).click();
  await page.getByRole('radio', { name: 'Together' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'Apartment' }).check();
  await page.getByRole('radio', { name: 'Main home' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'With a mortgage' }).check();
  await next(page);
  await page.getByRole('radio', { name: 'Viewing homes' }).check();
  await next(page);
  await page.getByRole('checkbox').first().check();
  await next(page);
}
const count = async page => Number(await page.locator('.plan-result strong').textContent());

test('the check leads to what is missing, then to one task', async ({ page }) => {
  await finishCheck(page);
  await expect(heading(page)).toContainText('before you make an offer');
  await expect(heading(page)).toBeFocused();
  const missing = await count(page);
  await expect(page.locator('.gap-list li')).toHaveCount(missing);

  const first = await page.locator('.gap-list a span').first().textContent();
  await page.getByRole('link', { name: 'Start with the first' }).click();
  await expect(page.locator('.task details[open] summary')).toHaveText(first);

  // Ticking a task moves on to the next one and lowers the count.
  await page.getByRole('checkbox', { name: first }).check();
  await expect(page.locator('.task details[open] summary')).not.toHaveText(first);
  await page.goBack();
  await expect(page.locator('.plan-result strong')).toHaveText(String(missing - 1));
  await expect(heading(page)).toBeFocused();

  await page.reload();
  await expect(page.locator('.plan-result strong')).toHaveText(String(missing - 1));
});

test('answers survive Back, and the age question follows the use', async ({ page }) => {
  await page.goto('/#buying/check/2');
  const age = page.getByRole('group', { name: 'How old will you be at transfer?' });
  await expect(age).toBeHidden();
  await page.getByRole('radio', { name: 'Main home' }).check();
  await expect(age).toBeVisible();
  await next(page);
  await expect(heading(page)).toHaveText('Your money');
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Main home' })).toBeChecked();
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

test('cleared answers can be brought back', async ({ page }) => {
  await finishCheck(page);
  const missing = await count(page);
  await page.getByRole('button', { name: 'Clear answers' }).click();
  await expect(heading(page)).toHaveText('About you');
  await expect(page.getByRole('radio', { name: 'Together' })).not.toBeChecked();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.plan-result strong')).toHaveText(String(missing));
});

test('the check works with the keyboard alone', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari needs a system setting to reach links with Tab.');
  await page.goto('/#buying/check/1');
  await page.getByRole('radio', { name: 'Alone' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Together' })).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await expect(page.locator('.flow-actions .button')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading(page)).toHaveText('The home');
  await expect(heading(page)).toBeFocused();
});

test('Dutch is set in italics and nothing else is', async ({ page }) => {
  for (const hash of ['home', 'glossary', 'buying/step/4', 'guide/buy-21', 'first-steps/before', 'first-steps/arrival', 'first-steps/settling', 'guide/gp', 'guide/allowances', 'guide/local-taxes', 'guide/rental-contract']) {
    await page.goto('/#' + hash);
    const wrong = await page.evaluate(() => [...document.querySelectorAll('main *, dialog *')].filter(element =>
      element.checkVisibility() && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()) &&
      (getComputedStyle(element).fontStyle === 'italic') !== Boolean(element.closest('[lang=nl]'))).map(element => element.outerHTML.slice(0, 120)));
    expect(wrong, hash).toEqual([]);
  }
});
