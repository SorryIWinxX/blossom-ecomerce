import { expect, test } from '@playwright/test'

/**
 * Smoke test of the whole stack: the SPA is served, the API answers through the proxy and the database is up.
 */
test.describe('smoke', () => {
  test('home page shows the brand and a healthy backend', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle('Blossom')
    await expect(page.getByRole('link', { name: 'Blossom home' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Flowers that say it')

    const status = page.getByTestId('service-status')
    await expect(status.getByText('API: online')).toBeVisible()
    await expect(status.getByText('Database: online')).toBeVisible()
  })

  test('unknown routes show the not-found page', async ({ page }) => {
    await page.goto('/this/route/does/not/exist')

    await expect(page.getByRole('heading', { name: 'This page wilted' })).toBeVisible()
    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page).toHaveURL('/')
  })
})
