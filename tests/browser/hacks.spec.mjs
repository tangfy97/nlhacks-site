import { test, expect } from '@playwright/test';

const cards = page => page.locator('#hack-grid .hack');

test('the sentence filters the hacks in place and keeps the address', async ({ page }) => {
  await page.goto('/#hacks');
  const all = await cards(page).count();
  expect(all).toBeGreaterThan(70);
  await expect(page.locator('#hack-count')).toHaveText(`${all} hacks`);
  await page.getByRole('combobox', { name: 'Kind of hack' }).selectOption({ label: 'traps to avoid' });
  await expect(page).toHaveURL(/#hacks\/all\/trap$/);
  await expect(cards(page).first()).toContainText('Avoid a trap');
  await page.getByRole('combobox', { name: 'Topic' }).selectOption({ label: 'Getting around' });
  await expect(page).toHaveURL(/#hacks\/transport\/trap$/);
  const some = await cards(page).count();
  expect(some).toBeLessThan(all);
  await expect(page.locator('#hack-count')).toHaveText(new RegExp(`^${some} hacks?$`));
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Topic' })).toHaveValue('transport');
  await expect(cards(page)).toHaveCount(some);
});

test('a link to one hack shows it among the others and gives it focus', async ({ page }) => {
  await page.goto('/#hack/cans');
  await expect(page.locator('#hack-cans')).toBeFocused();
  await expect(page.locator('#hack-cans')).toBeInViewport();
  await expect(page.getByRole('combobox', { name: 'Topic' })).toHaveValue('housing');
});

test('a kind a topic does not have says so and leads back', async ({ page }) => {
  await page.goto('/#hacks/mortgage/money');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.locator('#hack-empty')).toBeVisible();
  await page.locator('#hack-empty a').click();
  await expect(page).toHaveURL(/#hacks$/);
  await expect(cards(page).first()).toBeVisible();
});

test('a saved hack shows under Saved and can be removed there', async ({ page }) => {
  await page.goto('/#hack/late-train');
  const save = page.getByRole('button', { name: 'Save hack: Claim your fare back for a late train' });
  await save.click();
  await expect(page.getByRole('button', { name: 'Remove hack: Claim your fare back for a late train' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#saved-count')).toHaveText('(1)');
  await page.goto('/#saved');
  await expect(page.locator('#directory-hacks .hack')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove hack: Claim your fare back for a late train' }).click();
  await expect(page.locator('#directory-hacks')).toBeHidden();
  await expect(page.locator('#saved-count')).toBeHidden();
});

test('the hack of the day turns with buttons, arrow keys and a swipe', async ({ page }) => {
  await page.goto('/#home');
  const title = page.locator('.hack-deck .hack-title');
  const first = await title.textContent();
  await page.getByRole('button', { name: 'Next hack' }).click();
  await expect(title).not.toHaveText(first);
  await expect(page.locator('#hack-lead-title')).toHaveText('Another hack');
  await page.getByRole('button', { name: 'Next hack' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Next hack' })).toBeFocused();
  await expect(title).toHaveText(first);
  await expect(page.locator('#hack-lead-title')).toHaveText('Hack of the day');
  const box = await page.locator('.hack-deck .hack-text').boundingBox();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 80, box.y + 12, { steps: 6 });
  await page.mouse.up();
  await expect(title).not.toHaveText(first);
});

test('search finds a hack and opens it', async ({ page }) => {
  await page.goto('/#search/train%20delay');
  await page.locator('#hack-results a').first().click();
  await expect(page).toHaveURL(/#hack\/late-train$/);
  await expect(page.locator('#hack-late-train')).toBeFocused();
});

test('a guide shows its hacks, and a topic its first three', async ({ page }) => {
  await page.goto('/#guide/public-transport');
  await expect(page.locator('#guide-hacks .hack').first()).toBeVisible();
  await expect(page.locator('#guide-hacks .hack-guide')).toHaveCount(0);
  await page.goto('/#topic/transport');
  await expect(page.locator('#directory-hacks .hack')).toHaveCount(3);
  await page.locator('#directory-hacks .all-hacks').click();
  await expect(page).toHaveURL(/#hacks\/transport$/);
});
