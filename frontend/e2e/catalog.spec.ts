import { expect, test, type Locator } from '@playwright/test'

/**
 * Reads the prices shown on the product cards.
 *
 * @param cards product card locator.
 * @returns the prices in dollars.
 */
async function pricesOf(cards: Locator): Promise<number[]> {
  const texts = await cards.getByTestId('product-price').allTextContents()
  return texts.map((text) => Number(text.replace(/[$,]/g, '')))
}

/**
 * Product catalog against the real stack and the seed data (20 products in 5 categories).
 */
test.describe('catalog', () => {
  test('lists the catalog in pages', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Shop', exact: true }).click()

    await expect(page).toHaveURL('/products')
    await expect(page.getByTestId('catalog-count')).toHaveText('20 products')
    await expect(page.getByTestId('product-card')).toHaveCount(12)

    await page.getByRole('button', { name: 'Go to page 2' }).click()
    await expect(page).toHaveURL('/products?page=2')
    await expect(page.getByTestId('product-card')).toHaveCount(8)
  })

  test('searches by name', async ({ page }) => {
    await page.goto('/products')
    await page.getByLabel('Search products').fill('rose')

    await expect(page).toHaveURL('/products?q=rose')
    await expect(page.getByTestId('product-card')).toHaveCount(1)
    await expect(page.getByTestId('product-card')).toContainText('Classic Red Roses')
  })

  test('filters by category', async ({ page }) => {
    await page.goto('/products')
    await page.getByRole('button', { name: 'Succulents' }).click()

    const cards = page.getByTestId('product-card')
    await expect(page.getByTestId('catalog-count')).toHaveText('4 products')
    await expect(cards).toHaveCount(4)
    for (const card of await cards.all()) await expect(card).toContainText('Succulents')
  })

  test('filters by price range with the slider', async ({ page }) => {
    await page.goto('/products')
    await expect(page.getByTestId('product-card')).toHaveCount(12)

    const min = page.getByRole('slider', { name: 'Minimum price' })
    await min.focus()
    for (let step = 0; step < 4; step += 1) await min.press('ArrowRight')
    const max = page.getByRole('slider', { name: 'Maximum price' })
    await max.focus()
    for (let step = 0; step < 14; step += 1) await max.press('ArrowLeft')

    await expect(page).toHaveURL('/products?min=20&max=30')
    await expect(page.getByTestId('price-range')).toHaveText('$20 – $30')
    await expect(page.getByTestId('catalog-count')).toHaveText('6 products')
    for (const price of await pricesOf(page.getByTestId('product-card'))) {
      expect(price).toBeGreaterThanOrEqual(20)
      expect(price).toBeLessThanOrEqual(30)
    }
  })

  test('sorts by price', async ({ page }) => {
    await page.goto('/products')
    await page.getByLabel('Sort by').click()
    await page.getByRole('option', { name: 'Price: low to high' }).click()

    await expect(page).toHaveURL('/products?sort=price%2Casc')
    await expect(page.getByTestId('product-card').first()).toContainText('Flower Care Kit')
    const prices = await pricesOf(page.getByTestId('product-card'))
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  test('opens a product and goes back to its category', async ({ page }) => {
    await page.goto('/products?q=snake')
    await page.getByTestId('product-card').getByRole('link').click()

    const detail = page.getByTestId('product-detail')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Snake Plant')
    await expect(detail).toContainText('$29.90')
    await expect(detail).toContainText('35 units available')

    await detail.getByRole('link', { name: 'Indoor Plants' }).click()
    await expect(page.getByTestId('catalog-count')).toHaveText('5 products')
  })

  test('adds products to the cart from the hero and the shop without opening them', async ({ page }) => {
    await page.goto('/')
    const showcase = page.getByTestId('showcase-product')
    await expect(showcase).toHaveCount(3)
    const featured = (await showcase.first().getByRole('link').textContent()) ?? ''
    await showcase.first().getByRole('button', { name: `Add ${featured} to cart` }).click()
    await expect(page.getByRole('alert')).toContainText(`${featured} added to your cart.`)

    await page.goto('/products?q=snake')
    const card = page.getByTestId('product-card')
    await card.getByRole('button', { name: 'Add Snake Plant to cart' }).click()
    await card.getByRole('button', { name: 'Add Snake Plant to cart' }).click()
    await expect(card.getByTestId('quick-add-count')).toContainText('2')
    await expect(page).toHaveURL('/products?q=snake')

    await page.getByRole('alert').getByRole('link', { name: 'View cart' }).click()
    const lines = page.getByTestId('cart-line')
    await expect(lines).toHaveCount(2)
    await expect(lines.filter({ hasText: featured })).toHaveCount(1)
    await expect(lines.filter({ hasText: 'Snake Plant' }).getByTestId('cart-line-subtotal')).toHaveText('$59.80')
  })

  test('shows a friendly page for unknown products', async ({ page }) => {
    await page.goto('/products/999999')

    await expect(page.getByTestId('product-not-found')).toContainText('This product is not available')
    await page.getByRole('link', { name: 'Back to the shop' }).click()
    await expect(page).toHaveURL('/products')
  })
})
