import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = {
  'home': 'home',
  'check, first screen': 'buying/check/1',
  'check, tasks': 'buying/check/5',
  'result': 'topic/mortgage',
  'step with calculator': 'buying/step/2',
  'guide list': 'buying/guides',
  'guide panel': 'guide/buy-21',
  'guide with tables': 'guide/health-insurance',
  'guide with long tables': 'guide/residence-permit',
  'all guides': 'guides',
  'topic': 'topic/housing',
  'glossary': 'glossary',
  'term': 'term/notaris',
  'search results': 'search/notaris',
  'search without results': 'search/qqqqqq',
  'moving check, first screen': 'first-steps/check/1',
  'moving check, several answers': 'first-steps/check/3',
  'moving check, tasks': 'first-steps/check/5',
  'moving result': 'first-steps',
  'moving stage': 'first-steps/arrival',
  'saved, empty': 'saved',
};

for (const [name, hash] of Object.entries(pages)) {
  test(`${name}: accessible, fits the screen, no errors`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('requestfailed', request => problems.push(request.url()));
    page.on('request', request => {
      if (!request.url().startsWith('http://127.0.0.1')) problems.push('Third-party request: ' + request.url());
    });
    if (hash === 'topic/mortgage') await page.addInitScript(() => localStorage.setItem('nlhacks-buying-checked', 'yes'));
    if (hash === 'first-steps') await page.addInitScript(() => localStorage.setItem('nlhacks-moving-checked', 'yes'));
    await page.goto('/#' + hash);
    await expect(page.locator('h1, h2').filter({ visible: true }).first()).toBeVisible();
    // Open everything, so hidden content is checked too.
    await page.evaluate(() => {
      const all = [...document.querySelectorAll('main details, dialog details')];
      all.forEach(item => item.removeAttribute('name'));
      all.forEach(item => { item.open = true; });
    });

    const { violations } = await new AxeBuilder({ page })
      .options({ rules: { 'color-contrast-enhanced': { enabled: true }, 'target-size': { enabled: true } } })
      // DESIGN.md: the very large count needs 3:1, which tests/design.mjs checks.
      .exclude('.plan-result strong')
      .analyze();
    const found = violations.map(({ id, help, nodes }) => `${id}: ${help}\n  ` + nodes.slice(0, 4).map(node => node.target + '  ' + node.html.slice(0, 120)).join('\n  '));
    expect(found.join('\n')).toBe('');

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'sideways scroll').toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

for (const hash of ['home', 'buying/step/2', 'first-steps/arrival', 'guide/bsn', 'glossary']) {
  test(`${hash} does not jump while it loads`, async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari does not report layout shifts.');
    // A slow script makes late content visible as a jump.
    await page.route('**/assets/js/app.js', async route => { await new Promise(done => setTimeout(done, 400)); await route.continue(); });
    await page.addInitScript(() => {
      window.shift = 0;
      new PerformanceObserver(list => list.getEntries().forEach(entry => { window.shift += entry.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/#' + hash);
    await expect(page.locator('html.loading')).toHaveCount(0);
    await expect(page.locator('main')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.shift)).toBeLessThan(0.1);
  });
}

test('a page still shows if the script fails', async ({ page }) => {
  await page.route('**/assets/js/app.js', route => route.abort());
  await page.goto('/#glossary');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
});
