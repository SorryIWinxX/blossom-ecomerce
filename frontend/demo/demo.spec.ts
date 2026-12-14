import { devices, expect, test, type APIRequestContext, type Page } from '@playwright/test'

/** Where the screenshots and the video go, from `frontend/`. */
const SCREENSHOTS = '../docs/screenshots'
const VIDEO = '../docs/demo/blossom-demo.webm'

/** Size of the desktop screenshots and of the video. */
const DESKTOP = { width: 1280, height: 800 }

/** Products bought in the demo, from the seed. Their stock is put back at the end. */
const BOUGHT = ['Classic Red Roses', 'Desert Cactus Set']

/** Product as the API returns it. */
interface ApiProduct {
  readonly id: number
  readonly name: string
  readonly description: string | null
  readonly price: number
  readonly stock: number
  readonly imageUrl: string | null
  readonly category: { readonly id: number }
}

/**
 * Finds a seed product by its exact name.
 *
 * @param request API client.
 * @param name product name.
 * @returns the product.
 */
async function findProduct(request: APIRequestContext, name: string): Promise<ApiProduct> {
  const page = (await (await request.get(`/api/products?name=${encodeURIComponent(name)}`)).json()) as {
    content: ApiProduct[]
  }
  const product = page.content.find((candidate) => candidate.name === name)
  if (!product) throw new Error(`${name} is not in the catalog`)
  return product
}

/**
 * Saves a screenshot of the viewport.
 *
 * @param page page to capture.
 * @param name file name without extension.
 */
async function shoot(page: Page, name: string): Promise<void> {
  await page.waitForLoadState('networkidle')
  // Lets transitions and images settle, and gives the video a moment on each screen.
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${SCREENSHOTS}/${name}.png` })
}

test('records the customer journey and the store admin', async ({ browser, request }) => {
  const products = await Promise.all(BOUGHT.map((name) => findProduct(request, name)))
  const admin = (await (
    await request.post('/api/auth/login', { data: { email: 'admin@blossom.net', password: 'Admin123!' } })
  ).json()) as { token: string }
  const email = `ana.demo.${Date.now().toString(36)}@example.com`
  const password = 'Blossom2026!'

  const context = await browser.newContext({ viewport: DESKTOP, recordVideo: { dir: 'demo-results', size: DESKTOP } })
  const page = await context.newPage()
  try {
    await page.goto('/')
    await page.evaluate(() => localStorage.setItem('mui-mode', 'light'))
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByTestId('showcase-product')).toHaveCount(3)
    await shoot(page, '01-home')

    // Registration signs the customer in straight away.
    await page.getByRole('link', { name: 'Create an account' }).click()
    await page.getByLabel('Full name').fill('Ana Gómez')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(password)
    await page.getByLabel('Confirm password').fill(password)
    await shoot(page, '02-register')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByRole('button', { name: /^Account menu/ })).toBeVisible()

    // Sign out and back in.
    await page.getByRole('button', { name: /^Account menu/ }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await page.getByRole('link', { name: 'Sign in' }).click()
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(password)
    await shoot(page, '03-login')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('button', { name: /^Account menu/ })).toBeVisible()

    // Listing and search.
    await page.getByRole('link', { name: 'Shop', exact: true }).click()
    await expect(page.getByTestId('product-card').first()).toBeVisible()
    await shoot(page, '04-catalog')
    await page.getByLabel('Search products').pressSequentially('rose', { delay: 120 })
    await page.getByRole('button', { name: 'Bouquets' }).click()
    await expect(page.getByTestId('product-card')).not.toHaveCount(20)
    await shoot(page, '05-search')

    // Detail and cart.
    await page.getByTestId('product-card').filter({ hasText: BOUGHT[0] }).getByRole('link').first().click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(BOUGHT[0])
    await page.getByRole('button', { name: `Increase ${BOUGHT[0]}` }).click()
    await shoot(page, '06-product-detail')
    await page.getByRole('button', { name: 'Add to cart' }).click()
    // The second product goes to the cart straight from the shop, with the quick add button.
    await page.goto(`/products?q=${encodeURIComponent(BOUGHT[1])}`)
    await page.getByTestId('product-card').getByRole('button', { name: `Add ${BOUGHT[1]} to cart` }).click()
    await expect(page.getByRole('alert')).toContainText(`${BOUGHT[1]} added to your cart.`)
    await shoot(page, '16-quick-add')
    await page.getByRole('link', { name: 'Cart, 3 items' }).click()
    await expect(page.getByTestId('cart-line')).toHaveCount(2)
    await shoot(page, '07-cart')

    // Order creation.
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByTestId('order-placed')).toBeVisible()
    await shoot(page, '08-order-placed')
    await page.getByRole('link', { name: 'View order' }).click()
    await expect(page.getByTestId('order-detail')).toBeVisible()
    await shoot(page, '09-order-detail')

    // Order history.
    await page.getByRole('button', { name: /^Account menu/ }).click()
    await page.getByRole('menuitem', { name: 'My orders' }).click()
    await page.getByTestId('order-card').first().getByRole('button', { name: /Order #/ }).click()
    await expect(page.getByTestId('order-line').first()).toBeVisible()
    await shoot(page, '10-order-history')

    // Dark mode.
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await page.getByRole('link', { name: 'Shop', exact: true }).click()
    await expect(page.getByTestId('product-card').first()).toBeVisible()
    await shoot(page, '11-catalog-dark')
    await page.getByRole('button', { name: 'Switch to light mode' }).click()

    // Store admin.
    await page.getByRole('button', { name: /^Account menu/ }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await page.getByRole('link', { name: 'Sign in' }).click()
    await page.getByLabel('Email').fill('admin@blossom.net')
    await page.getByLabel('Password', { exact: true }).fill('Admin123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('button', { name: /^Account menu/ })).toBeVisible()
    await page.goto('/admin/products')
    await expect(page.getByTestId('admin-product-row').first()).toBeVisible()
    await shoot(page, '12-admin-products')
    await page.getByRole('button', { name: `Edit ${BOUGHT[0]}` }).click()
    await expect(page.getByRole('dialog', { name: 'Edit product' })).toBeVisible()
    await shoot(page, '13-admin-edit-product')
    await page.keyboard.press('Escape')
  } finally {
    await context.close()
    await page.video()?.saveAs(VIDEO)
    // The demo bought seed products: give them their stock back, so the catalog looks the same afterwards.
    for (const product of products) {
      await request.put(`/api/products/${String(product.id)}`, {
        headers: { Authorization: `Bearer ${admin.token}` },
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          imageUrl: product.imageUrl,
          categoryId: product.category.id,
        },
      })
    }
  }

  // The same shop on a phone.
  const phone = await browser.newContext({ ...devices['Pixel 7'] })
  const mobile = await phone.newPage()
  await mobile.goto('/products')
  await mobile.evaluate(() => localStorage.setItem('mui-mode', 'light'))
  await mobile.reload()
  await expect(mobile.getByTestId('product-card').first()).toBeVisible()
  await shoot(mobile, '14-mobile-catalog')
  await mobile.getByRole('button', { name: 'Filters' }).click()
  await shoot(mobile, '15-mobile-filters')
  await phone.close()
})
