import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = {
  'home': 'home',
  'buying list, no answers': 'topic/mortgage',
  'buying list, everything answered': 'buying/step/5',
  'guide list': 'buying/guides',
  'guide panel': 'guide/buy-21',
  'guide panel with many links': 'guide/buy-2',
  'guide with a table': 'guide/gp',
  'guide with tables of figures': 'guide/pay',
  'guide with companies': 'guide/bank-account',
  'own page with figures': '/guide/residence-permit/',
  'own page with a table of grants': '/guide/student-finance/',
  'guide about life here': 'guide/losing-your-job',
  'guide with phone numbers': 'guide/emergency',
  'topic list': 'topic/help',
  'guide with many links': 'guide/residence-permit',
  'all guides': 'guides',
  'topic': 'topic/housing',
  'glossary': 'glossary',
  'term': 'term/notaris',
  'search results': 'search/notaris',
  'search without results': 'search/qqqqqq',
  'moving list, no answers': 'first-steps',
  'moving list, everything answered': 'first-steps/arrival',
  'saved, empty': 'saved',
  'search with a straight answer': 'search/4000',
  'search with a sentence to say': 'search/thank%20you',
  'search with topic, tasks and terms': 'search/work',
  'search with a typing mistake': 'search/insurence',
  'about': 'about',
  'unknown address': 'nope',
  'own page of a guide': '/guide/gp/',
  'own page of a home-buying guide': '/guide/expat-tax-scheme-and-your-mortgage/',
  'guide list without the app': '/guide/',
  'page for missing files': '/404.html',
  'all hacks': 'hacks',
  'hacks of one kind in one topic': 'hacks/banking/trap',
  'link to one hack': 'hack/late-train',
  'hacks that match nothing': 'hacks/mortgage/time',
  'search with hacks': 'search/deposit',
  'topic with hacks': 'topic/transport',
  'hacks without the app': '/hacks/',
  'all tools': 'tools',
  'letter reader': 'tools/read',
  'letters to send': 'tools/write',
  'a letter to fill in': 'tools/write/report-defects',
  'the year': 'tools/year',
  'take-home pay': 'tools/pay',
  'sentences': 'tools/say/start',
  'guide with letters': 'guide/ending-rental',
  'tools without the app': '/tools/',
  'words without the app': '/tools/read/',
  'letters without the app': '/tools/write/',
  'the year without the app': '/tools/year/',
  'pay without the app': '/tools/pay/',
  'sentences without the app': '/tools/say/',
};

for (const [name, hash] of Object.entries(pages)) {
  test(`${name}: accessible, fits the screen, no errors`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('requestfailed', request => problems.push(request.url()));
    page.on('request', request => {
      if (!request.url().startsWith('http://127.0.0.1')) problems.push('Third-party request: ' + request.url());
    });
    // The longest answers, after signing and with a limit that has passed.
    if (hash === 'buying/step/5') await page.addInitScript(() => localStorage.setItem('nlhacks-buying-answers', JSON.stringify({
      stage: 'signed', signed: '2026-01-05', transfer: `${new Date().getFullYear() + 3}-03-01`, financing: '2026-02-01', buyers: 'together', property: 'flat', use: 'live', age: 'young', funding: 'mortgage',
      history: 'before', facts: ['permit', 'records', 'money', 'ruling', 'debt', 'family', 'language'] })));
    // The longest answers, after arrival and with a limit that has passed.
    if (hash === 'first-steps/arrival') await page.addInitScript(() => localStorage.setItem('nlhacks-moving-answers', JSON.stringify({
      passport: 'CN', reason: 'family', sponsor: 'other', stay: 'long', home: 'rent', arrival: '2026-01-11', bring: ['kids', 'car', 'dog', 'cat', 'goods', 'medicine', 'licence'] })));
    if (hash === 'home') await page.addInitScript(() => localStorage.setItem('nlhacks-moving-answers', JSON.stringify({
      passport: 'VC', reason: 'family', sponsor: 'eu', stay: 'mid', home: 'host', arrival: '2030-01-11' })));
    await page.goto(hash.startsWith('/') ? hash : '/#' + hash);
    await expect(page.locator('h1, h2').filter({ visible: true }).first()).toBeVisible();
    if (hash === 'home') await page.getByRole('radio', { name: 'Waterschap' }).check();
    // A pasted letter, with every meaning open.
    if (hash === 'tools/read') {
      await page.getByRole('radio', { name: 'An unpaid energy bill' }).check();
      await page.getByRole('button', { name: 'Show every meaning' }).click();
    }
    // Open everything, so hidden content is checked too.
    await page.evaluate(() => {
      const all = [...document.querySelectorAll('main details, dialog details')];
      all.forEach(item => item.removeAttribute('name'));
      all.forEach(item => { item.open = true; });
    });

    const { violations } = await new AxeBuilder({ page })
      .options({ rules: { 'color-contrast-enhanced': { enabled: true }, 'target-size': { enabled: true },
      } })
      .analyze();
    const found = violations.map(({ id, help, nodes }) => `${id}: ${help}\n  ` + nodes.slice(0, 4).map(node => node.target + '  ' + node.html.slice(0, 120)).join('\n  '));
    expect(found.join('\n')).toBe('');

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'sideways scroll').toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

for (const hash of ['home', 'buying/step/2', 'first-steps/arrival', 'guide/bsn', 'glossary', 'tools/pay', 'tools/year']) {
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

test('light or dark can be chosen, and the choice stays on every page', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto('/guide/renting/');
  const button = page.getByRole('button', { name: 'Dark mode' });
  const dark = await button.getAttribute('aria-pressed') === 'true';
  const before = await background();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', String(!dark));
  const chosen = await background();
  expect(chosen).not.toBe(before);
  await page.goto('/#guide/renting');
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', String(!dark));
  expect(await background()).toBe(chosen);
  // Choosing what the system shows clears the choice.
  await page.getByRole('button', { name: 'Dark mode' }).click();
  expect(await page.evaluate(() => localStorage.getItem('nlhacks-theme'))).toBeNull();
  expect(await background()).toBe(before);
});

test('an unknown address says so and offers a way on', async ({ page }) => {
  await page.goto('/#guide/does-not-exist');
  await expect(page.locator('#page-title')).toHaveText('This page does not exist');
  await page.locator('#search').fill('gp');
  await expect(page.locator('#guide-list a').first()).toHaveAttribute('href', '#guide/gp');
});

test('search puts guides before terms and corrects spelling', async ({ page }) => {
  await page.goto('/#search/tax');
  const top = async id => (await page.locator(id).boundingBox()).y;
  expect(await top('#guide-list')).toBeLessThan(await top('#term-results'));
  const first = await page.locator('#guide-list a').first().boundingBox();
  expect(first.y + first.height).toBeLessThan(page.viewportSize().height);
  await page.goto('/#search/insurence');
  await page.getByRole('link', { name: 'insurance', exact: true }).click();
  await expect(page.locator('#guide-list')).toContainText('Health insurance');
  await page.goto('/#search/dog');
  await page.getByRole('link', { name: /Register your dog/ }).click();
  await expect(page.locator('#moving-hub')).toBeVisible();
});

test('a guide has its own page with a Save button that saves', async ({ page }) => {
  await page.goto('/#guide/gp');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://nlhacks.loc.cc/guide/gp/');
  await page.goto('/guide/gp/');
  await expect(page).toHaveTitle('Registering with a GP · nlhacks');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove from saved' })).toBeVisible();
  await page.goto('/#saved');
  await expect(page.locator('#guide-list li')).toHaveCount(1);
  await expect(page.locator('#guide-list')).toContainText('Registering with a GP');
});

test('the menu on a phone is closed until you open it', async ({ page }) => {
  test.skip(page.viewportSize().width > 650, 'There is no menu button on a wide screen.');
  await page.goto('/#guides');
  await expect(page.locator('#main-nav')).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('#main-nav').getByRole('link', { name: 'Buying a home' }).click();
  await expect(page.locator('#buying-hub')).toBeVisible();
  await expect(page.locator('#main-nav')).toBeHidden();
});

test('a page still shows if the script fails', async ({ page }) => {
  await page.route('**/assets/js/app.js', route => route.abort());
  await page.goto('/#glossary');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
});

test('the homepage leads to every topic one house at a time', async ({ page }) => {
  await page.goto('/#home');
  await expect(page.locator('#topic-grid .house')).toHaveCount(10);
  const street = page.viewportSize().width > 1000;
  const open = page.locator('#topic-grid ul:visible');
  await expect(open).toHaveCount(street ? 1 : 0);
  const work = page.getByRole('button', { name: 'Work', exact: true });
  await work.focus();
  await page.keyboard.press('Enter');
  await expect(work).toHaveAttribute('aria-expanded', 'true');
  await expect(open).toHaveCount(1);
  // Side by side, one house always stays open. In the list it closes again.
  await work.click();
  await expect(open).toHaveCount(street ? 1 : 0);
  if (!street) await work.click();
  await page.goto('/#glossary');
  await page.goBack();
  await expect(work).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('link', { name: /Losing your job/ }).click();
  await expect(page.locator('#page-title')).toHaveText('Losing your job');
});

test('the barge lies at the open house', async ({ page }) => {
  await page.goto('/#home');
  const boat = page.locator('.boat');
  const middle = async (locator) => { const { x, width } = await locator.boundingBox(); return x + width / 2; };
  const house = (name) => page.getByRole('button', { name, exact: true });
  if (page.viewportSize().width <= 1000) {
    await expect(boat).toBeHidden();
    await house('Money').click();
    await expect(boat).toBeVisible();
    const top = (await boat.boundingBox()).y;
    expect(top).toBeGreaterThan((await house('Money').boundingBox()).y);
    expect(top).toBeLessThan((await house('Getting around').boundingBox()).y);
    return;
  }
  await house('Money').click();
  expect(Math.abs(await middle(boat) - await middle(house('Money')))).toBeLessThan(2);
  // Pulled to another house, it opens that one and lies straight in front of it.
  const { x, y, width, height } = await boat.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 3);
  await page.mouse.down();
  await page.mouse.move(await middle(house('Work')) + 20, y + height / 3, { steps: 8 });
  await expect(house('Work')).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.up();
  expect(Math.abs(await middle(boat) - await middle(house('Work')))).toBeLessThan(2);
  await expect(page.locator('#topic-grid ul:visible')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Losing your job/ })).toBeVisible();
});

test('the house and the letter someone opened are still open after a reload', async ({ page }) => {
  await page.goto('/#home');
  await page.getByRole('button', { name: 'Money', exact: true }).click();
  await page.getByRole('radio', { name: 'CJIB' }).check({ force: true });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Money', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#letter')).toContainText('fine');
});

test('text at twice its size stays inside the page', async ({ playwright, baseURL, browserName }, { project }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can start with a larger font setting.');
  const browser = await playwright.chromium.launch({ args: ['--blink-settings=defaultFontSize=32'] });
  const page = await browser.newPage({ viewport: project.use.viewport, reducedMotion: 'reduce' });
  for (const path of ['#home', '#guides', '#guide/gp', '#guide/buy-21', '#glossary', '#term/notaris', '#search/rent', '#first-steps', '#topic/mortgage', '#buying/guides', 'guide/gp/', '#tools', '#tools/read', '#tools/write', '#tools/write/report-defects', '#tools/year', '#tools/pay', '#tools/say/gp', 'tools/write/', 'tools/pay/']) {
    await page.goto('about:blank');
    await page.goto(`${baseURL}/${path}`);
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)), path).toBe(34);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  // The hack of the day changes, and these days bring the longest words.
  for (const day of ['2026-12-20', '2027-03-07', '2027-05-05']) {
    await page.clock.setFixedTime(new Date(`${day}T10:00:00`));
    await page.goto('about:blank');
    await page.goto(`${baseURL}/#home`);
    await expect(page.locator('.hack-deck .hack').first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), day).toBeLessThanOrEqual(0);
  }
  await browser.close();
});
