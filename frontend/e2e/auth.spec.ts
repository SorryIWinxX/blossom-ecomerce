import { expect, test, type Page } from '@playwright/test'

/** Password used by the accounts created in these tests. */
const PASSWORD = 'Secret123!'

/**
 * Builds an email nobody has registered yet, so tests can run in parallel and repeatedly against the same database.
 *
 * @returns a unique email.
 */
const uniqueEmail = (): string => `e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@example.com`

/**
 * Fills and submits the login form.
 *
 * @param page current page, already on the login screen.
 * @param email login email.
 * @param password login password.
 */
async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

/**
 * Authentication flow against the real stack: registration, sign out, sign in, wrong credentials and the private
 * route guard.
 */
test.describe('authentication', () => {
  test('a new customer registers, signs out and signs in again', async ({ page }) => {
    const email = uniqueEmail()

    await page.goto('/')
    await page.getByRole('link', { name: 'Create an account' }).click()
    await expect(page).toHaveURL('/register')

    await page.getByLabel('Full name').fill('Erika Tester')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByLabel('Confirm password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Create account' }).click()

    // Signed in straight away and back home.
    await expect(page).toHaveURL('/')
    await page.getByRole('button', { name: 'Account menu' }).click()
    await expect(page.getByRole('menu')).toContainText(email)
    await page.getByRole('menuitem', { name: 'My account' }).click()
    await expect(page.getByTestId('account-profile')).toContainText('Erika Tester')
    await expect(page.getByTestId('account-profile')).toContainText('Customer')

    // The session survives a reload.
    await page.reload()
    await expect(page.getByTestId('account-profile')).toContainText(email)

    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()

    await page.getByRole('link', { name: 'Sign in' }).click()
    await signIn(page, email, PASSWORD)
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
  })

  test('registering an email that already exists shows the conflict', async ({ page }) => {
    await page.goto('/register')
    await page.getByLabel('Full name').fill('Duplicate')
    await page.getByLabel('Email').fill('customer@blossom.net')
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByLabel('Confirm password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByRole('alert')).toHaveText('An account with this email already exists.')
  })

  test('wrong credentials show an error and keep the visitor signed out', async ({ page }) => {
    await page.goto('/login')
    await signIn(page, 'customer@blossom.net', 'Wrong-password-1')

    await expect(page.getByRole('alert')).toHaveText('Invalid email or password.')
    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })

  test('a private page sends visitors to sign in and then back to it', async ({ page }) => {
    await page.goto('/account')
    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()

    await signIn(page, 'customer@blossom.net', 'Customer123!')

    await expect(page).toHaveURL('/account')
    await expect(page.getByTestId('account-profile')).toContainText('customer@blossom.net')
  })
})
