import { expect, test } from '@playwright/test'
import { addToCart, Catalog, newCustomer, PASSWORD, signIn, unique } from './support.ts'

test.describe('cart and checkout', () => {
  let catalog: Catalog

  test.beforeEach(async ({ request }) => {
    catalog = await Catalog.open(request)
  })

  test.afterEach(async () => {
    await catalog.cleanUp()
  })

  test('a visitor fills the cart, signs in and places the order', async ({ page, request }) => {
    const tulips = await catalog.product(`E2E Tulips ${unique()}`, 12.5, 10)
    const candle = await catalog.product(`E2E Candle ${unique()}`, 30, 5)
    const email = await newCustomer(request)

    await addToCart(page, tulips, 2)
    await addToCart(page, candle, 1)
    await expect(page.getByRole('link', { name: 'Cart, 3 items' })).toBeVisible()

    await page.getByRole('link', { name: 'Cart, 3 items' }).click()
    await expect(page.getByTestId('cart-line')).toHaveCount(2)
    await expect(page.getByTestId('cart-total')).toHaveText('$55.00')

    await page.getByRole('button', { name: `Remove ${candle.name}` }).click()
    await page.getByRole('button', { name: `Increase ${tulips.name}` }).click()
    await expect(page.getByTestId('cart-line')).toHaveCount(1)
    await expect(page.getByTestId('cart-total')).toHaveText('$37.50')

    // The cart survives a reload.
    await page.reload()
    await expect(page.getByTestId('cart-total')).toHaveText('$37.50')

    await page.getByRole('button', { name: 'Sign in to place your order' }).click()
    await expect(page).toHaveURL('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/cart')
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByTestId('order-placed')).toContainText('3 items · $37.50')
    await expect(page.getByRole('link', { name: 'Cart, empty' })).toBeVisible()

    // The stock went down.
    await page.goto(`/products/${String(tulips.id)}`)
    await expect(page.getByTestId('product-detail')).toContainText('7 units available')
  })

  test('the order is refused when a product runs out meanwhile', async ({ page, request }) => {
    const peony = await catalog.product(`E2E Peony ${unique()}`, 20, 2)
    const email = await newCustomer(request)
    await signIn(page, email)

    await addToCart(page, peony, 2)
    await catalog.setStock(peony, 20, 1)

    await page.goto('/cart')
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByRole('alert')).toContainText(`Only 1 unit of ${peony.name} is left.`)
    await expect(page.getByTestId('cart-line')).toHaveCount(1)
  })
})
