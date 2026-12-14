import AxeBuilder from '@axe-core/playwright'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/** WCAG 2.1 A and AA rules, the level BRAND.md asks for. */
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/** Who looks at a screen: nobody signed in, the demo customer or the administrator. */
type Viewer = 'visitor' | 'customer' | 'admin'

/** Credentials of the demo accounts. */
const ACCOUNTS: Record<Exclude<Viewer, 'visitor'>, { email: string; password: string }> = {
  customer: { email: 'customer@blossom.net', password: 'Customer123!' },
  admin: { email: 'admin@blossom.net', password: 'Admin123!' },
}

/** Screens audited, each with the viewer that can open it. */
const SCREENS: { name: string; path: string; viewer: Viewer }[] = [
  { name: 'home', path: '/', viewer: 'visitor' },
  { name: 'catalog', path: '/products', viewer: 'visitor' },
  { name: 'product detail', path: '/products/first', viewer: 'visitor' },
  { name: 'sign in', path: '/login', viewer: 'visitor' },
  { name: 'register', path: '/register', viewer: 'visitor' },
  { name: 'not found', path: '/no-such-page', viewer: 'visitor' },
  { name: 'cart', path: '/cart', viewer: 'customer' },
  { name: 'orders', path: '/orders', viewer: 'customer' },
  { name: 'account', path: '/account', viewer: 'customer' },
  { name: 'admin products', path: '/admin/products', viewer: 'admin' },
  { name: 'admin categories', path: '/admin/categories', viewer: 'admin' },
]

/**
 * Prepares the browser before the app loads: colour mode, a session for signed-in viewers and a cart line.
 *
 * @param page current page.
 * @param request API client.
 * @param viewer who looks at the screen.
 * @param mode colour mode.
 */
async function prepare(page: Page, request: APIRequestContext, viewer: Viewer, mode: 'light' | 'dark'): Promise<void> {
  const products = (await (await request.get('/api/products?size=1')).json()) as {
    content: { id: number; name: string; price: number; imageUrl: string | null; category: unknown; stock: number }[]
  }
  const first = products.content[0]
  const session =
    viewer === 'visitor'
      ? null
      : await (await request.post('/api/auth/login', { data: ACCOUNTS[viewer] })).text()
  const cart = { items: [{ productId: first.id, name: first.name, price: first.price, imageUrl: first.imageUrl, category: first.category, stock: first.stock, quantity: 1 }] }
  await page.addInitScript(
    ({ session, cart, mode }) => {
      localStorage.setItem('mui-mode', mode)
      localStorage.setItem('blossom-cart', JSON.stringify(cart))
      if (session) sessionStorage.setItem('blossom-auth', session)
    },
    { session, cart, mode },
  )
  page.firstProductId = first.id
}

declare module '@playwright/test' {
  interface Page {
    firstProductId?: number
  }
}

for (const mode of ['light', 'dark'] as const) {
  test.describe(`accessibility in ${mode} mode`, () => {
    for (const screen of SCREENS) {
      test(`the ${screen.name} screen meets WCAG 2.1 AA`, async ({ page, request }) => {
        await prepare(page, request, screen.viewer, mode)
        await page.goto(screen.path.replace('first', String(page.firstProductId)))
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
        await page.waitForLoadState('networkidle')

        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze()

        const summary = violations.map(
          (violation) => `${violation.id} (${violation.impact ?? 'n/a'}): ${violation.nodes.map((node) => node.target.join(' ')).slice(0, 4).join(', ')}`,
        )
        expect(summary).toEqual([])
      })
    }
  })
}

test('keyboard users skip to the content and always see where the focus is', async ({ page }) => {
  await page.goto('/products')
  await expect(page.getByTestId('product-card').first()).toBeVisible()

  // The first Tab reveals the skip link; following it lands in the main region, past the app bar.
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  // Every control shows a ring in the brand colour, chips included.
  const bouquets = page.getByRole('button', { name: 'Bouquets' })
  await bouquets.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(bouquets).toBeFocused()
  await expect(bouquets).toHaveCSS('outline-style', 'solid')
  await expect(bouquets).toHaveCSS('outline-width', '2px')
})
