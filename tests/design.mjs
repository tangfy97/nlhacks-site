import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { files } from '../scripts/pages.mjs';

// Checks the measurable rules in DESIGN.md.
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const styles = read('assets/css/styles.css');
const buying = read('assets/css/buying.css');
const [light, dark] = [...styles.matchAll(/:root \{([^}]*)\}/g)].map(([, block]) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value])));
const themes = {light, dark:{...light, ...dark}};

const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + .05) / (low + .05);
};

test('text and controls keep their contrast in light and dark', () => {
  for (const [name, colours] of Object.entries(themes)) {
    const check = (front, back, least) => {
      const value = contrast(colours[front], colours[back]);
      assert(value >= least, `${name}: --${front} on --${back} is ${value.toFixed(2)}, needs ${least}`);
    };
    for (const back of ['page', 'hover']) for (const front of ['ink', 'muted', 'link']) check(front, back, 7);
    check('ink', 'lead', 7);
    check('on-fill', 'fill', 7);
    check('control', 'page', 3);
    check('accent', 'page', 3);
  }
});

test('colours live in the variables, and DESIGN.md lists the same values', () => {
  const rest = styles.replace(/:root \{[^}]*\}/g, '') + buying.replace(/#buy-topic::backdrop[^}]*\}/, '');
  assert.deepEqual(rest.match(/(?<=[:\s,(])#[0-9a-f]{3,8}\b(?=[\s;,)])/gi) ?? [], []);
  const design = read('DESIGN.md');
  for (const name of Object.keys(light))
    assert(design.includes(`| \`--${name}\` | \`${light[name]}\` | \`${themes.dark[name]}\` |`), `--${name} differs from DESIGN.md`);
});

test('text is at least 15px and nothing loads from another server', () => {
  for (const [, size] of (styles + buying).matchAll(/font(?:-size)?:[^;}]*?(?<![\d.])(\d*\.?\d+)rem/g))
    assert(Number(size) * 17 >= 15, `${size}rem is below 15px`);
  assert.doesNotMatch(styles + buying, /url\(['"]?(https?:)?\/\//);
  for (const file of ['index.html', ...files.keys()].filter(file => file.endsWith('.html')))
    assert.doesNotMatch(read(file), /src="(https?:)?\/\/|<link rel="(?!canonical)[^>]*href="(https?:)?\/\//, file);
});

test('every guide has its own up-to-date page', () => {
  for (const [path, content] of files) assert.equal(read(path), content, `${path} is out of date: run node scripts/pages.mjs`);
  assert.deepEqual(readdirSync(new URL('../guide', import.meta.url)).sort(), [...files.keys()].filter(path => /^guide\/.+\//.test(path)).map(path => path.split('/')[1]).concat('index.html').sort());
  const all = [...files].filter(([path]) => path.startsWith('guide/'));
  for (const part of [/<title>(.*)<\/title>/, /name="description" content="([^"]+)"/]) assert.equal(new Set(all.map(([, html]) => part.exec(html)[1])).size, all.length);
  const missing = all.flatMap(([, html]) => [...html.matchAll(/href="\/(guide\/[^"]+)"/g)].map(match => match[1])).filter(path => !files.has(path + 'index.html'));
  assert.deepEqual(missing, []);
});

test('every module loads at once', () => {
  const listed = [...read('index.html').matchAll(/(?:modulepreload" href|module" src)="assets\/js\/([^"]+)"/g)].map(match => match[1]).sort();
  assert.deepEqual(listed, readdirSync(new URL('../assets/js', import.meta.url)).filter(file => file.endsWith('.js')).sort());
});

test('nothing moves unless the visitor allows it', () => {
  const css = styles + buying;
  const outside = css.replace(/@media\s?\(prefers-reduced-motion:no-preference\) \{[\s\S]*?\n\}/g, '');
  assert.doesNotMatch(outside, /\b(transition|animation)(-[a-z]+)?:|transition:\s?all/);
});
