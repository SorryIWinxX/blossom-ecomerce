import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests run against the real stack started with `docker compose up` (PostgreSQL + Spring Boot + nginx).
 * Override the target with E2E_BASE_URL, for example http://localhost:5173 for the Vite dev server.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
/** Specs that change the catalog data. */
const WRITING_SPECS = /(admin|cart-checkout|order-history|full-flow)\.spec\.ts/

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: WRITING_SPECS },
    {
      // These specs add products and orders, so they run after the specs that count the catalog.
      name: 'writes-chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: WRITING_SPECS,
      dependencies: ['desktop-chromium'],
    },
    {
      // The smoke test and the whole customer journey once more on a phone.
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
      testMatch: /(smoke|full-flow)\.spec\.ts/,
      dependencies: ['writes-chromium'],
    },
  ],
})
