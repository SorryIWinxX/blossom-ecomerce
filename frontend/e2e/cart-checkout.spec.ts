import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/** Password of the customers created here. */
const PASSWORD = 'Secret123!'

/**
 * Builds a value nobody has used yet, so the spec can run repeatedly against the same database.
 *
 * @returns a unique suffix.
 */
const unique = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Product created for a test. */
interface TestProduct {
  readonly id: number
  readonly name: string
}

/**
 * Talks to the API as the administrator to prepare and clean up products, so the checkout never touches the stock
 * of the seed products other specs rely on.
 */
class Catalog {
  private readonly created: number[] = []
  private readonly request: APIRequestContext
  private readonly token: string
  private readonly categoryId: number

  private constructor(request: APIRequestContext, token: string, categoryId: number) {
    this.request = request
    this.token = token
    this.categoryId = categoryId
  }

  /** Signs in as the administrator. */
  static async open(request: APIRequestContext): Promise<Catalog> {
    const login = await request.post('/api/auth/login', { data: { email: 'admin@blossom.net', password: 'Admin123!' } })
    const { token } = (await login.json()) as { token: string }
    const categories = (await (await request.get('/api/categories')).json()) as { id: number; name: string }[]
    return new Catalog(request, token, categories.find((category) => category.name === 'Gifts')?.id ?? 0)
  }

  /** Creates a product in the Gifts category. */
  async product(name: string, price: number, stock: number): Promise<TestProduct> {
    const response = await this.request.post('/api/products', {
      headers: { Authorization: `Bearer ${this.token}` },
      data: { name, description: 'Created by the end-to-end tests.', price, stock, categoryId: this.categoryId },
    })
    expect(response.status()).toBe(201)
    const created = (await response.json()) as TestProduct
    this.created.push(created.id)
    return created
  }

  /** Changes the stock of a product, as if other customers had bought it. */
  async setStock(product: TestProduct, price: number, stock: number): Promise<void> {
    const response = await this.request.put(`/api/products/${String(product.id)}`, {
      headers: { Authorization: `Bearer ${this.token}` },
      data: { name: product.name, price, stock, categoryId: this.categoryId },
    })
    expect(response.status()).toBe(200)
  }

  /** Removes the products created by the test from the shop. */
  async cleanUp(): Promise<void> {
    for (const id of this.created) {
      await this.request.delete(`/api/products/${String(id)}`, { headers: { Authorization: `Bearer ${this.token}` } })
    }
  }
}

/**
 * Registers a new customer through the API.
 *
 * @param request API client.
 * @returns the customer's email.
 */
async function newCustomer(request: APIRequestContext): Promise<string> {
  const email = `e2e-cart-${unique()}@example.com`
  const response = await request.post('/api/auth/register', {
    data: { fullName: 'Cart Tester', email, password: PASSWORD },
  })
  expect(response.status()).toBe(201)
  return email
}

/**
 * Opens a product and adds units of it to the cart.
 *
 * @param page current page.
 * @param product product to add.
 * @param quantity units to add.
 */
async function addToCart(page: Page, product: TestProduct, quantity: number): Promise<void> {
  await page.goto(`/products/${String(product.id)}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name)
  for (let unit = 1; unit < quantity; unit += 1) {
    await page.getByRole('button', { name: `Increase ${product.name}` }).click()
  }
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByText('Added to your cart.')).toBeVisible()
}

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
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()

    await addToCart(page, peony, 2)
    await catalog.setStock(peony, 20, 1)

    await page.goto('/cart')
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByRole('alert')).toContainText(`Only 1 unit of ${peony.name} is left.`)
    await expect(page.getByTestId('cart-line')).toHaveCount(1)
  })
})
