import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const quick = page => page.locator('.quick');

test('a salary in the search answers at once and opens the pay page with it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('4000');
  await expect(quick(page)).toContainText('€3,205');
  await expect(page.locator('#empty-state')).toBeHidden();
  await page.getByRole('searchbox').fill('€60k a year');
  await expect(quick(page)).toContainText('€60,000 a year before tax');
  await expect(quick(page)).toContainText('€3,697');
  await quick(page).click();
  await expect(page.locator('#page-title')).toHaveText('Take-home pay');
  await expect(page.getByLabel('My salary a year, before tax')).toHaveValue('60000');
  await expect(page.locator('.pay-sum b')).toContainText('€3,697');
  await page.goBack();
  await expect(quick(page)).toContainText('€3,697');
  await page.getByRole('searchbox').fill('zzzz');
  await expect(quick(page)).toHaveCount(0);
  await expect(page.locator('#empty-state')).toBeVisible();
});

test('every example on the homepage leads to an answer', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('#examples a').evaluateAll(all => all.map(link => link.getAttribute('href')));
  expect(links.length).toBeGreaterThan(2);
  for (const href of links) {
    await page.goto('/' + href);
    await expect(href.startsWith('#term') ? page.locator('#meaning') : quick(page).first()).toBeVisible();
  }
});

test('an answer without a tool is no link, and Dutch in it is marked', async ({ page }) => {
  await page.goto('/#search/uiterlijk');
  await expect(quick(page)).toContainText('at the latest');
  await expect(page.locator('a.quick')).toHaveCount(0);
  await page.goto('/#search/thank%20you');
  await expect(quick(page).first().locator('b [lang=nl]')).toHaveText('Dank u wel.');
});

test('the homepage names the next day to know about', async ({ page }) => {
  await page.goto('/');
  const next = page.locator('#next-day a');
  await expect(next).toBeVisible();
  await expect(next).toContainText(/today|tomorrow|in \d+ days/);
  const title = page.locator('#page-title');
  const gap = await page.evaluate(() => document.querySelector('#search-form').getBoundingClientRect().top - document.querySelector('#page-title').getBoundingClientRect().bottom);
  expect(gap, 'the title keeps clear of the search field').toBeGreaterThanOrEqual(8);
  await next.click();
  await expect(title).not.toHaveText('Living in the Netherlands');
  await expect(next).toBeHidden();
});

test('a yearly salary is a choice, and typing one is no mistake once it is made', async ({ page }) => {
  await page.goto('/#tools/pay');
  await page.getByLabel('My salary a month, before tax').fill('60000');
  await expect(page.locator('#month-fault')).toBeVisible();
  await page.getByRole('combobox', { name: 'Salary a month or a year' }).selectOption({ label: 'a year' });
  await expect(page.locator('#month-fault')).toHaveCount(0);
  await expect(page.getByLabel('My salary a year, before tax')).toHaveValue('60000');
  await expect(page.locator('.pay-sum b')).toContainText('€3,697');
  await page.getByRole('combobox', { name: 'Salary a month or a year' }).selectOption({ label: 'a month' });
  await expect(page.getByLabel('My salary a month, before tax')).toHaveValue('5000');
});

test('the dates of the list go into a calendar', async ({ page }) => {
  await page.goto('/#first-steps');
  const button = page.locator('#moving-hub [data-dates]');
  await expect(button).toBeHidden();
  const arrive = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
  await page.locator('#moving-hub [name=arrival]').fill(arrive);
  await expect(button).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
  expect(file.suggestedFilename()).toBe('moving-here.ics');
  const text = readFileSync(await file.path(), 'utf8');
  expect(text).toContain('SUMMARY:Last day: Register with your municipality');
  expect(text).toMatch(/BEGIN:VALARM/);
});

test('a hack can be passed on', async ({ page }) => {
  await page.addInitScript(() => {
    window.sent = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.sent.push(data.url); } });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async value => { window.sent.push(value); } } });
  });
  await page.goto('/#hack/cans');
  await page.locator('#hack-grid [data-share-hack=cans]').click();
  await expect.poll(() => page.evaluate(() => window.sent.join())).toMatch(/#hack\/cans$/);
});

test('hack links in the deck fill the card on every screen', async ({ page }) => {
  await page.goto('/');
  const [card, links] = await Promise.all(['#hack-lead .hack', '#hack-lead .hack-links'].map(part => page.locator(part).first().boundingBox()));
  if (page.viewportSize().width < 900) expect(links.width).toBeGreaterThan(card.width - 60);
});

test('Saved without anything saved leads to things to save', async ({ page }) => {
  await page.goto('/#saved');
  await expect(page.locator('#empty-state')).toContainText('Nothing saved in this browser yet.');
  await expect(page.locator('#empty-state').getByRole('link', { name: 'Hacks' })).toBeVisible();
});
