import { test, expect } from '@playwright/test';

// The other tests ask for reduced motion. These run with movement on.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test.beforeEach(({ page }) => { page.on('pageerror', error => { throw error; }); });

test('a title travels to its page, and Back returns to the same place', async ({ page }) => {
  await page.goto('/#guides');
  const link = page.locator('#guide-index a[href="#guide/fines"]');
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
    document.querySelector('#topic-grid a[href^="#guide/"]').click();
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
  await expect(page.locator('#top-results')).toContainText('Notaris');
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

test('every digit of the pay that changes rolls, and ends as plain text', async ({ page }) => {
  await page.goto('/#tools/pay');
  const sum = page.locator('.pay-sum b');
  await expect(sum).toHaveText(/^€\d,\d{3}$/);
  await page.waitForTimeout(600);
  const rolling = value => page.evaluate(value => {
    const sum = document.querySelector('.pay-sum b'), field = document.querySelector('[name=month]');
    const old = sum.textContent;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return { old, now: sum.textContent, rolls: sum.querySelectorAll('.count').length, width: sum.getBoundingClientRect().width };
  }, value);
  const { old, now, rolls, width } = await rolling('5000');
  expect(now).toBe('€3,697');
  // The thousands stay the same, so only the last three digits move.
  expect(rolls).toBe([...now].filter((digit, i) => digit !== old[i]).length);
  expect(rolls).toBeGreaterThan(1);
  // A change that follows at once, as with the slider, is written and does not roll.
  expect((await rolling('5100')).rolls).toBe(0);
  await page.waitForTimeout(600);
  const last = await rolling('3400');
  expect(last.rolls).toBeGreaterThan(1);
  await expect(sum.locator('.count')).toHaveCount(0);
  await expect(sum).toHaveText(last.now);
  expect(Math.abs(await sum.evaluate(b => b.getBoundingClientRect().width) - last.width)).toBeLessThan(1);
  expect(width).toBeGreaterThan(0);
});

test('a sentence grows out of its place and goes back', async ({ page }) => {
  await page.goto('/#tools/say');
  const button = page.locator('[data-show]').nth(3);
  await button.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  // The first frame: the words in the window lie on the words in the list.
  const gap = await page.evaluate(() => {
    const button = document.querySelectorAll('[data-show]')[3];
    const middle = element => { const range = document.createRange(); range.selectNodeContents(element); const { left, top, width, height } = range.getBoundingClientRect(); return [left + width / 2, top + height / 2]; };
    button.focus();
    button.click();
    const dialog = document.querySelector('.large');
    const grow = dialog.getAnimations().find(({ id }) => id === 'grow');
    grow.pause();
    grow.currentTime = 0;
    const [from, to] = [middle(button.closest('.line').querySelector('.line-nl')), middle(dialog.querySelector('.large-nl'))];
    grow.play();
    return Math.hypot(from[0] - to[0], from[1] - to[1]);
  });
  expect(gap).toBeLessThan(2);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.large')).toBeHidden();
  await expect(button).toBeFocused();
  // Once more, closed halfway: it still ends in the middle of the screen the next time.
  await button.click();
  await page.keyboard.press('Escape');
  await button.click();
  await expect.poll(() => page.evaluate(() => { const { left, right, top, bottom } = document.querySelector('.large').getBoundingClientRect(); return Math.round(Math.abs(left + right - innerWidth) + Math.abs(top + bottom - innerHeight)); })).toBeLessThan(4);
  await expect(dialog).toBeVisible();
});

test('a tick takes the place of the icon and gives it back', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } }));
  await page.goto('/#tools/read');
  await page.getByRole('radio', { name: 'An unpaid energy bill' }).check();
  const copy = page.locator('[data-copy]').first();
  const before = await copy.innerHTML();
  await copy.click();
  await expect(copy.locator('svg')).toHaveCount(2);
  const boxes = await copy.evaluate(button => [...button.children].map(icon => [icon.offsetLeft, icon.parentElement.clientWidth]));
  expect(boxes[0]).toEqual(boxes[1]);
  await expect(copy.locator('svg')).toHaveCount(1, { timeout: 4000 });
  expect((await copy.innerHTML()).replace(/ style="[^"]*"/, '')).toBe(before);

  await page.goto('/#tools/write/deposit-back');
  const letter = page.locator('[data-copy-letter]');
  const mail = page.getByRole('link', { name: 'E-mail it' });
  const at = await mail.boundingBox();
  await letter.click();
  await expect(letter).toHaveText('Copied');
  expect((await mail.boundingBox()).x).toBe(at.x);
  await expect(letter).toHaveText('Copy the Dutch letter', { timeout: 4000 });
});

test('the panel under the language slides, also at twice the text size', async ({ page }) => {
  await page.goto('/#tools/write/deposit-back');
  const under = () => page.evaluate(() => {
    const tools = document.querySelector('.paper-tools'), box = tools.getBoundingClientRect(), panel = getComputedStyle(tools, '::before');
    const [x, y = 0] = panel.translate === 'none' ? [0, 0] : panel.translate.split(' ').map(parseFloat);
    const shift = panel.translate.includes('%') ? [x / 100 * parseFloat(panel.width), y / 100 * parseFloat(panel.height)] : [x, y];
    const here = tools.querySelector('label:has(:checked)').getBoundingClientRect();
    return Math.round(Math.abs(box.left + parseFloat(panel.left) + shift[0] - here.left) + Math.abs(box.top + parseFloat(panel.top) + shift[1] - here.top) + Math.abs(parseFloat(panel.width) - here.width));
  });
  for (const size of ['', '200%']) {
    await page.evaluate(size => { document.documentElement.style.fontSize = size; }, size);
    for (const lang of ['en', 'nl']) {
      await page.locator(`[name=letter-lang][value=${lang}]`).check();
      await expect.poll(under, { message: `${lang} ${size}` }).toBeLessThan(4);
    }
    expect(await page.evaluate(() => { const tools = document.querySelector('.paper-tools'); return tools.scrollWidth - tools.clientWidth; })).toBeLessThan(2);
  }
});
