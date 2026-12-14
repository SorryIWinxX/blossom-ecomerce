import { expect, test } from '@playwright/test'
import { Catalog, PASSWORD, unique } from './support.ts'

// This journey is the demo of the project: it is always recorded.
test.use({ video: 'on' })

/**
 * The whole journey of a new customer: register, sign in, search, open a product, buy it and find the order in the
 * history.
 */
test('a new customer registers, buys a product and finds the order in the history', async ({ page, request, isMobile }) => {
  const catalog = await Catalog.open(request)
  try {
    const bouquet = await catalog.product(`E2E Spring Bouquet ${unique()}`, 34.9, 8)
    const email = `e2e-journey-${unique()}@example.com`

    await test.step('register and sign out', async () => {
      await page.goto('/')
      await page.getByRole('link', { name: 'Create an account' }).click()
      await page.getByLabel('Full name').fill('Journey Tester')
      await page.getByLabel('Email').fill(email)
      await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
      await page.getByLabel('Confirm password').fill(PASSWORD)
      await page.getByRole('button', { name: 'Create account' }).click()
      await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
      await page.getByRole('button', { name: 'Account menu' }).click()
      await page.getByRole('menuitem', { name: 'Sign out' }).click()
      await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
    })

    await test.step('sign in', async () => {
      await page.getByRole('link', { name: 'Sign in' }).click()
      await page.getByLabel('Email').fill(email)
      await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
      await page.getByRole('button', { name: 'Sign in' }).click()
      await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
    })

    await test.step('search the catalog and open the product', async () => {
      await page.goto('/products')
      // Phones keep the filters in a drawer; the side panel is still in the page, hidden.
      if (isMobile) await page.getByRole('button', { name: 'Filters' }).click()
      await page.getByLabel('Search products').filter({ visible: true }).fill(bouquet.name)
      if (isMobile) await page.getByRole('button', { name: 'Show results' }).click()
      await expect(page.getByTestId('product-card')).toHaveCount(1)
      await page.getByTestId('product-card').getByRole('link', { name: bouquet.name }).first().click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(bouquet.name)
    })

    await test.step('add two units and place the order', async () => {
      await page.getByRole('button', { name: `Increase ${bouquet.name}` }).click()
      await page.getByRole('button', { name: 'Add to cart' }).click()
      await page.getByRole('link', { name: 'Cart, 2 items' }).click()
      await expect(page.getByTestId('cart-total')).toHaveText('$69.80')
      await page.getByRole('button', { name: 'Place order' }).click()
      await expect(page.getByTestId('order-placed')).toContainText('2 items · $69.80')
    })

    await test.step('find the order in the history', async () => {
      await page.getByRole('button', { name: 'Account menu' }).click()
      await page.getByRole('menuitem', { name: 'My orders' }).click()
      const card = page.getByTestId('order-card')
      await expect(card).toHaveCount(1)
      await expect(card.getByTestId('order-card-total')).toHaveText('$69.80')
      await card.getByRole('button', { name: /Order #/ }).click()
      await expect(card.getByTestId('order-line')).toContainText(bouquet.name)
      await expect(card.getByTestId('order-line')).toContainText('2 × $34.90')
    })
  } finally {
    await catalog.cleanUp()
  }
})
