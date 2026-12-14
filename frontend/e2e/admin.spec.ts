import { expect, test, type Page } from '@playwright/test'

/**
 * Builds a name nobody has used yet, so the spec can run repeatedly against the same database.
 *
 * @param prefix readable start of the name.
 * @returns a unique name.
 */
const uniqueName = (prefix: string): string => `${prefix} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * Signs in through the login screen and waits to leave it.
 *
 * @param page current page.
 * @param email login email.
 * @param password login password.
 */
async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
}

/**
 * Store administration against the real stack. Everything created here is removed at the end, so the catalog keeps
 * its seed products.
 */
test.describe('store admin', () => {
  test('customers cannot open the store admin', async ({ page }) => {
    await signIn(page, 'customer@blossom.net', 'Customer123!')
    await page.getByRole('button', { name: 'Account menu' }).click()
    await expect(page.getByRole('menuitem', { name: 'Store admin' })).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.goto('/admin')
    await expect(page.getByTestId('admin-only')).toContainText('Admins only')
  })

  test('an administrator creates, edits and deletes a product', async ({ page }) => {
    const name = uniqueName('E2E Orchid')
    await signIn(page, 'admin@blossom.net', 'Admin123!')
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('menuitem', { name: 'Store admin' }).click()
    await expect(page).toHaveURL('/admin/products')
    // The store admin replaces the shop app bar with its sidebar.
    await expect(page.getByRole('navigation', { name: 'Store admin' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Blossom home' })).toHaveCount(0)

    await page.getByRole('button', { name: 'New product' }).click()
    const create = page.getByRole('dialog', { name: 'New product' })
    await create.getByLabel('Name').fill(name)
    await create.getByLabel('Category').click()
    await page.getByRole('option', { name: 'Gifts' }).click()
    await create.getByLabel('Price').fill('39.90')
    await create.getByLabel('Stock').fill('5')
    await create.getByLabel('Description').fill('Created by the end-to-end tests.')
    await create.getByRole('button', { name: 'Create product' }).click()
    await expect(page.getByText(`${name} was added to the shop.`)).toBeVisible()

    // Customers see it in the catalog.
    await page.goto(`/products?q=${encodeURIComponent(name)}`)
    await expect(page.getByTestId('product-card')).toHaveCount(1)
    await expect(page.getByTestId('product-card')).toContainText('$39.90')

    await page.goto('/admin')
    await expect(page).toHaveURL('/admin/products')
    await page.getByLabel('Search products').fill(name)
    await expect(page.getByTestId('admin-product-row')).toHaveCount(1)
    // Without a photo, the row pictures the product with its category illustration.
    const thumbnail = page.getByTestId('admin-product-image')
    await expect(thumbnail.getByRole('img', { name, includeHidden: true })).toBeVisible()
    await page.getByRole('button', { name: `Edit ${name}` }).click()
    const edit = page.getByRole('dialog', { name: 'Edit product' })
    await expect(edit.getByLabel('Price')).toHaveValue('39.90')
    await edit.getByLabel('Price').fill('42')
    const photoUrl = new URL('/favicon.svg', page.url()).href
    await edit.getByLabel('Image URL').fill(photoUrl)
    await edit.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByTestId('admin-product-row')).toContainText('$42.00')
    // With a photo, the row shows it.
    const photo = thumbnail.locator('img')
    await expect(photo).toHaveAttribute('src', photoUrl)
    await expect.poll(() => photo.evaluate((img) => (img as unknown as { naturalWidth: number }).naturalWidth)).toBeGreaterThan(0)

    await page.getByRole('button', { name: `Delete ${name}` }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete product' }).click()
    await expect(page.getByTestId('admin-products-empty')).toBeVisible()

    await page.goto(`/products?q=${encodeURIComponent(name)}`)
    await expect(page.getByTestId('catalog-empty')).toBeVisible()
  })

  test('an administrator creates, renames and deletes a category, then signs out', async ({ page }) => {
    const name = uniqueName('E2E Category')
    await signIn(page, 'admin@blossom.net', 'Admin123!')
    await page.goto('/admin/products')
    await page.getByRole('navigation', { name: 'Store admin' }).getByRole('link', { name: 'Categories' }).click()
    await expect(page).toHaveURL('/admin/categories')

    await page.getByRole('button', { name: 'New category' }).click()
    const create = page.getByRole('dialog', { name: 'New category' })
    await create.getByLabel('Name').fill(name)
    await create.getByRole('button', { name: 'Create category' }).click()
    await expect(page.getByText(`${name} was added.`)).toBeVisible()

    await page.getByRole('button', { name: `Rename ${name}` }).click()
    const rename = page.getByRole('dialog', { name: 'Rename category' })
    await rename.getByLabel('Name').fill(`${name} renamed`)
    await rename.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('admin-category-row').filter({ hasText: `${name} renamed` })).toBeVisible()

    await page.getByRole('button', { name: `Delete ${name} renamed` }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete category' }).click()
    await expect(page.getByText(`${name} renamed was deleted.`)).toBeVisible()
    await expect(page.getByTestId('admin-category-row').filter({ hasText: name })).toHaveCount(0)

    // A category with products stays, and the dialog says why.
    await page.getByRole('button', { name: 'Delete Gifts' }).click()
    const refuse = page.getByRole('dialog', { name: 'Delete Gifts?' })
    await refuse.getByRole('button', { name: 'Delete category' }).click()
    await expect(refuse).toContainText('This category has products, so it cannot be deleted.')
    await refuse.getByRole('button', { name: 'Cancel' }).click()

    // Signing out from the sidebar goes back to the shop.
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })
})
