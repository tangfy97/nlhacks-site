// Draws assets/images/share.png, the picture that shows when someone shares a page.
// Only needed after a change to the houses: node scripts/share-image.mjs (see README.md for the browser).
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { house } from '../assets/js/houses.js';

const font = name => `data:font/woff2;base64,${readFileSync(new URL(`../assets/fonts/${name}.woff2`, import.meta.url)).toString('base64')}`;
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1200, height: 630}});
await page.setContent(`<style>
  @font-face { font-family:Book; src:url(${font('SourceSerif4')}); font-weight:200 900; }
  body { margin:0; height:630px; background:#d5e6f3; color:#22324a; overflow:hidden; position:relative; }
  h1 { margin:0; padding:64px 72px; font:600 88px/1.05 Book; letter-spacing:-.012em; }
  div { position:absolute; inset:auto 40px 70px; display:flex; align-items:flex-end; gap:2px; }
  svg { flex:1; min-width:0; height:auto; display:block; } .pane { fill:#43597a; } .shop { fill:#f7f9fb; } svg:nth-child(3n+1) .pane { fill:#ffcf7d; }
  footer { position:absolute; inset:auto 0 0; height:58px; background:#1b3450; border-top:12px solid #8496ab; }
</style><h1>Living in the Netherlands</h1><div>${['residence', 'housing', 'work', 'family', 'health', 'tax', 'transport', 'help'].map(house).join('')}</div><footer></footer>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({path: new URL('../assets/images/share.png', import.meta.url).pathname});
await browser.close();
