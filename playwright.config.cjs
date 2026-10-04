const { defineConfig, devices } = require('@playwright/test');

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const port = Number(process.env.SWM_TEST_PORT || 47931);
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 12'] } }
  ],
  webServer: {
    command: 'node scripts/test-server.cjs',
    url: `${baseURL}/tests/browser/fixture.html`,
    reuseExistingServer: false
  }
});
