import { defineConfig, devices } from '@playwright/test';

const applications = [
  { name: 'without-boundaries', port: 4201, script: 'start:before' },
  { name: 'template-boundaries', port: 4202, script: 'start:template' },
  { name: 'router-boundaries', port: 4203, script: 'start:router' },
  { name: 'router-control', port: 4204, script: 'start:control' },
];

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: applications.map(({ name, port }) => ({
    name,
    use: { baseURL: `http://127.0.0.1:${port}` },
  })),
  webServer: applications.map(({ port, script }) => ({
    command: `npm run ${script}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { NX_DAEMON: 'false' },
  })),
});
