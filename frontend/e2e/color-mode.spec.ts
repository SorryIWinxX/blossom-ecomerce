import { expect, test } from '@playwright/test'

/** Background colour of the page in each scheme (theme `background.default`). */
const LIGHT_BACKGROUND = 'rgb(247, 246, 253)'
const DARK_BACKGROUND = 'rgb(11, 10, 28)'

/**
 * Colour schemes: the app follows the operating system until the user picks a scheme, and remembers the choice.
 */
test.describe('colour mode', () => {
  test('follows the system preference on the first visit', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')

    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND)
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })

  test('switches scheme from the app bar and keeps it after a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/login')
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_BACKGROUND)

    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND)

    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })
})
