import { defineConfig } from '@playwright/test'

/**
 * Records the demo of the project: the screenshots in `docs/screenshots/` and the video in `docs/demo/`, from the
 * running stack (`docker compose up`). Slowed down so the video can be followed. Not part of the E2E suite.
 *
 * Run with `npm run docs:demo`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default defineConfig({
  testDir: './demo',
  outputDir: './demo-results',
  timeout: 180_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost',
    launchOptions: { slowMo: 300 },
  },
})
