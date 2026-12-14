import { expect, type APIRequestContext, type Page } from '@playwright/test'

/**
 * Helpers shared by the specs that buy: they prepare their own products and customers through the API, so they never
 * touch the stock of the seed products other specs rely on.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */

/** Password of the customers created here. */
export const PASSWORD = 'Secret123!'

/**
 * Builds a value nobody has used yet, so the spec can run repeatedly against the same database.
 *
 * @returns a unique suffix.
 */
export const unique = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Product created for a test. */
export interface TestProduct {
  readonly id: number
  readonly name: string
}

/**
 * Talks to the API as the administrator to prepare and clean up products, so the checkout never touches the stock
 * of the seed products other specs rely on.
 */
export class Catalog {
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
export async function newCustomer(request: APIRequestContext): Promise<string> {
  const email = `e2e-shopper-${unique()}@example.com`
  const response = await request.post('/api/auth/register', {
    data: { fullName: 'Shopper Tester', email, password: PASSWORD },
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
export async function addToCart(page: Page, product: TestProduct, quantity: number): Promise<void> {
  await page.goto(`/products/${String(product.id)}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name)
  for (let unit = 1; unit < quantity; unit += 1) {
    await page.getByRole('button', { name: `Increase ${product.name}` }).click()
  }
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByText('Added to your cart.')).toBeVisible()
}

/**
 * Signs in through the login screen and waits for the session.
 *
 * @param page current page.
 * @param email login email.
 */
export async function signIn(page: Page, email: string): Promise<void> {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
}

/**
 * Places an order through the API, as a customer.
 *
 * @param request API client.
 * @param email customer's email.
 * @param product product to buy, one unit.
 * @returns the order number.
 */
export async function placeOrder(request: APIRequestContext, email: string, product: TestProduct): Promise<number> {
  const login = await request.post('/api/auth/login', { data: { email, password: PASSWORD } })
  const { token } = (await login.json()) as { token: string }
  const response = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${token}` },
    data: { items: [{ productId: product.id, quantity: 1 }] },
  })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { id: number }).id
}
