import { defineConfig } from '@playwright/test';

const port = 4174;
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: `node tests/browser/server.mjs ${port}`, port, stdout: 'ignore', stderr: 'ignore' },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 860 }, colorScheme: 'light' } },
    { name: 'phone', use: { browserName: 'webkit', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, colorScheme: 'light' } },
    { name: 'small-dark', use: { browserName: 'chromium', viewport: { width: 320, height: 700 }, colorScheme: 'dark' } },
  ],
});
