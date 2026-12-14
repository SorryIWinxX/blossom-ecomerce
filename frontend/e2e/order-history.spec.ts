import { expect, test } from '@playwright/test'
import { addToCart, Catalog, newCustomer, placeOrder, signIn, unique } from './support.ts'

/**
 * Order history against the real stack. Each test buys products it created, as a customer it registered.
 */
test.describe('order history', () => {
  let catalog: Catalog

  test.beforeEach(async ({ request }) => {
    catalog = await Catalog.open(request)
  })

  test.afterEach(async () => {
    await catalog.cleanUp()
  })

  test('a customer places orders and finds them in the history, newest first', async ({ page, request }) => {
    const lilies = await catalog.product(`E2E Lilies ${unique()}`, 18.25, 10)
    const ribbon = await catalog.product(`E2E Ribbon ${unique()}`, 4.5, 10)
    const email = await newCustomer(request)
    const first = await placeOrder(request, email, ribbon)
    await signIn(page, email)

    await addToCart(page, lilies, 2)
    await addToCart(page, ribbon, 1)
    await page.goto('/cart')
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByTestId('order-placed')).toContainText('3 items · $41.00')

    // The confirmation opens the order.
    await page.getByRole('link', { name: 'View order' }).click()
    await expect(page).toHaveURL(/\/orders\/\d+$/)
    const detail = page.getByTestId('order-detail')
    await expect(detail.getByTestId('order-line')).toHaveCount(2)
    await expect(detail.getByTestId('order-total')).toHaveText('$41.00')
    await expect(detail.getByTestId('order-status')).toHaveText('Pending')

    // The account menu leads to the history.
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('menuitem', { name: 'My orders' }).click()
    await expect(page).toHaveURL('/orders')
    await expect(page.getByText('2 orders, newest first.')).toBeVisible()
    const cards = page.getByTestId('order-card')
    await expect(cards).toHaveCount(2)
    await expect(cards.nth(0).getByTestId('order-card-total')).toHaveText('$41.00')
    await expect(cards.nth(1)).toContainText(`Order #${String(first)}`)
    await expect(cards.nth(1).getByTestId('order-card-total')).toHaveText('$4.50')

    await cards.nth(0).getByRole('button', { name: /Order #/ }).click()
    const lines = cards.nth(0).getByTestId('order-line')
    await expect(lines).toHaveCount(2)
    await expect(lines.filter({ hasText: lilies.name })).toContainText('2 × $18.25')
    await expect(lines.filter({ hasText: lilies.name }).getByTestId('order-line-subtotal')).toHaveText('$36.50')
  })

  test('a new customer has no orders yet', async ({ page, request }) => {
    await signIn(page, await newCustomer(request))

    await page.goto('/orders')
    await expect(page.getByTestId('orders-empty')).toContainText('No orders yet')
  })

  test('customers cannot open the orders of others', async ({ page, request }) => {
    const fern = await catalog.product(`E2E Fern ${unique()}`, 9.99, 5)
    const order = await placeOrder(request, await newCustomer(request), fern)
    await signIn(page, await newCustomer(request))

    await page.goto(`/orders/${String(order)}`)
    await expect(page.getByTestId('order-unavailable')).toContainText('This order belongs to another customer.')
  })

  test('the history asks visitors to sign in', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL('/login')
  })
})
