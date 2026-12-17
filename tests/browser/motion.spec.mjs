import { test, expect } from '@playwright/test';

// The other tests ask for reduced motion. These run with movement on.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test.beforeEach(({ page }) => { page.on('pageerror', error => { throw error; }); });

test('a title travels to its page, and Back returns to the same place', async ({ page }) => {
  await page.goto('/#guides');
  const link = page.locator('#guide-list a[href="#guide/fines"]');
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page.locator('#page-title')).toHaveText('Fines');
  await expect(page.locator('#page-title')).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThan(3);
  // Nothing keeps a name that a later movement could pick up.
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('[style*=view-transition-name]:not([style*="none"])').length + Number('turn' in document.documentElement.dataset))).toBe(0);
});

test('a second click during a page turn wins', async ({ page }) => {
  await page.goto('/#home');
  await page.evaluate(() => {
    document.querySelector('#topic-grid a[href="#topic/work"]').click();
    document.querySelector('.site-footer a[href="#glossary"]').click();
  });
  await expect(page.locator('#page-title')).toHaveText('Dutch A–Z');
  await expect(page.locator('#dictionary')).toBeVisible();
  await expect(page.locator('#guide-list')).toBeHidden();
});

test('typing on the homepage keeps every letter', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('#search').focus();
  await page.keyboard.type('notaris');
  await expect(page.locator('#search')).toHaveValue('notaris');
  await expect(page.locator('#search')).toBeFocused();
  await expect(page.locator('#term-results')).toContainText('Notaris');
});

test('lists, ticks and the panel end in their resting state', async ({ page }) => {
  await page.goto('/#first-steps');
  const reason = page.getByRole('combobox', { name: 'Reason for moving' });
  for (const index of [1, 5, 3]) await reason.selectOption({ index });
  await page.locator('.task > label input').first().check();
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('.task')].some(row => getComputedStyle(row).translate !== 'none' && getComputedStyle(row).translate !== '0px'))).toBe(false);
  await page.goto('/#buying/guides');
  await page.locator('.library a').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#buy-topic')).toBeHidden();
  await expect(page.locator('#buy-topic')).toBeEmpty();
});
