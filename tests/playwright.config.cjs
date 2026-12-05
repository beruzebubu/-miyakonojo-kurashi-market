const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const url = 'http://127.0.0.1:39417';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

module.exports = defineConfig({
  testDir: '.',
  use: {
    baseURL: url,
    browserName: 'chromium',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: 'python3 -m http.server 39417 --bind 127.0.0.1',
    cwd: path.resolve(__dirname, '..'),
    url,
  },
});
