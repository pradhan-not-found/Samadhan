import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

/**
 * End-to-end checks against the production build, run with no external services:
 * in-memory storage, process-local accounts (LOCAL_ACCOUNTS) and the offline triage engine.
 * Run `npm run build` first; `npm run test:e2e` starts the server itself.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx next start -p ${String(PORT)}`,
    url: `http://localhost:${String(PORT)}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      LOCAL_ACCOUNTS: 'true',
      ADMIN_EMAILS: 'officer@e2e.test',
      // Without the service-role key Supabase is off: in-memory storage and local accounts.
      SUPABASE_SERVICE_ROLE_KEY: '',
      GEMINI_API_KEY: '',
      SESSION_SECRET: 'e2e-session-secret-0123456789abcdefghijklmnop',
    },
  },
});
