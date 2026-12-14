import { http, HttpResponse } from 'msw'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminCategories from '@/components/admin/admin-categories'
import AdminLayout, { SIDEBAR_STORAGE_KEY } from '@/components/admin/admin-layout'
import AdminProducts from '@/components/admin/admin-products'
import AppLayout from '@/components/layout/app-layout'
import type { CategoryResponse, ProductResponse } from '@/payloads/responses/product'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, adminState, categories as seedCategories, page, product } from '@/test/fixtures'

/** In-memory backend of the admin screen, so changes show up in the next fetch as they would for real. */
let products: ProductResponse[]
let categories: CategoryResponse[]
let requests: { method: string; path: string; body: unknown }[]

/** Records a request and returns its JSON body. */
const record = async (request: Request): Promise<unknown> => {
  const body: unknown = request.method === 'GET' || request.method === 'DELETE' ? null : await request.json()
  requests.push({ method: request.method, path: new URL(request.url).pathname, body })
  return body
}

/** Renders the store admin, as an administrator, at one of its sections. */
const renderAdmin = (path: string) =>
  renderWithProviders(<p>Unknown route</p>, {
    path,
    preloadedState: adminState,
    routes: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { path: 'products', element: <AdminProducts /> },
          { path: 'categories', element: <AdminCategories /> },
        ],
      },
      { path: '/', element: <AppLayout />, children: [{ index: true, element: <p>Home page</p> }] },
    ],
  })

/** Makes the layout believe it runs on a desktop screen (jsdom has no media queries). */
const useDesktopScreen = (): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

beforeEach(() => {
  products = [product(1, 'Classic Red Roses'), product(2, 'Jade Plant', { category: seedCategories[1] })]
  categories = [...seedCategories]
  requests = []
  server.use(
    http.get(`${API_URL}/categories`, () => HttpResponse.json(categories)),
    http.get(`${API_URL}/products`, ({ request }) => {
      const name = new URL(request.url).searchParams.get('name')?.toLowerCase()
      return HttpResponse.json(page(products.filter((item) => !name || item.name.toLowerCase().includes(name))))
    }),
    http.post(`${API_URL}/products`, async ({ request }) => {
      const body = (await record(request)) as ProductResponse & { categoryId: number }
      const created = product(10, body.name, { price: body.price, stock: body.stock })
      products = [...products, created]
      return HttpResponse.json(created, { status: 201 })
    }),
    http.put(`${API_URL}/products/:id`, async ({ request, params }) => {
      const body = (await record(request)) as { name: string; price: number }
      products = products.map((item) => (item.id === Number(params.id) ? { ...item, ...body } : item))
      return HttpResponse.json(products.find((item) => item.id === Number(params.id)))
    }),
    http.delete(`${API_URL}/products/:id`, async ({ request, params }) => {
      await record(request)
      products = products.filter((item) => item.id !== Number(params.id))
      return new HttpResponse(null, { status: 204 })
    }),
    http.post(`${API_URL}/categories`, async ({ request }) => {
      const body = (await record(request)) as { name: string }
      if (categories.some((item) => item.name.toLowerCase() === body.name.toLowerCase())) {
        return HttpResponse.json({ status: 409, message: 'A category with this name already exists.' }, { status: 409 })
      }
      categories = [...categories, { id: 9, name: body.name }]
      return HttpResponse.json(categories.at(-1), { status: 201 })
    }),
    http.delete(`${API_URL}/categories/:id`, async ({ request }) => {
      await record(request)
      return HttpResponse.json(
        { status: 409, message: 'This category has products, so it cannot be deleted.' },
        { status: 409 },
      )
    }),
  )
})

describe('Store admin products', () => {
  it('lists the products with their category and price', async () => {
    renderAdmin('/admin/products')

    const rows = await screen.findAllByTestId('admin-product-row')
    expect(rows).toHaveLength(2)
    expect(within(rows[1]).getByText('Succulents')).toBeInTheDocument()
    expect(within(rows[0]).getByText('$21.00')).toBeInTheDocument()
  })

  it('validates and creates a product', async () => {
    renderAdmin('/admin/products')
    await screen.findAllByTestId('admin-product-row')

    await userEvent.click(screen.getByRole('button', { name: 'New product' }))
    const dialog = screen.getByRole('dialog', { name: 'New product' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create product' }))
    expect(await within(dialog).findByText('Name is required')).toBeInTheDocument()
    expect(within(dialog).getByText('Choose a category')).toBeInTheDocument()

    await userEvent.type(within(dialog).getByLabelText('Name'), 'White Orchid')
    await userEvent.click(within(dialog).getByLabelText('Category'))
    await userEvent.click(screen.getByRole('option', { name: 'Succulents' }))
    await userEvent.type(within(dialog).getByLabelText('Price'), '39.9')
    await userEvent.type(within(dialog).getByLabelText('Stock'), '12')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create product' }))

    expect(await screen.findByText('White Orchid was added to the shop.')).toBeInTheDocument()
    expect(requests).toContainEqual({
      method: 'POST',
      path: '/api/products',
      body: { name: 'White Orchid', description: null, price: 39.9, stock: 12, imageUrl: null, categoryId: 3 },
    })
    expect(await screen.findByText('White Orchid')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('edits a product starting from its current data', async () => {
    renderAdmin('/admin/products')

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Jade Plant' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit product' })
    expect(within(dialog).getByLabelText('Price')).toHaveValue('22.00')
    await userEvent.clear(within(dialog).getByLabelText('Price'))
    await userEvent.type(within(dialog).getByLabelText('Price'), '25.50')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Jade Plant was updated.')).toBeInTheDocument()
    expect(requests[0]).toMatchObject({ method: 'PUT', path: '/api/products/2', body: { price: 25.5, categoryId: 3 } })
    expect(await screen.findByText('$25.50')).toBeInTheDocument()
  })

  it('asks before deleting a product', async () => {
    renderAdmin('/admin/products')

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Classic Red Roses' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete Classic Red Roses?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete product' }))

    expect(await screen.findByText('Classic Red Roses was removed from the shop.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByTestId('admin-product-row')).toHaveLength(1))
  })
})

describe('Store admin categories', () => {
  it('creates a category', async () => {
    renderAdmin('/admin/categories')
    expect(await screen.findAllByTestId('admin-category-row')).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: 'New category' }))
    const dialog = screen.getByRole('dialog', { name: 'New category' })
    await userEvent.type(within(dialog).getByLabelText('Name'), 'bouquets')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create category' }))
    expect(await within(dialog).findByText('A category with this name already exists.')).toBeInTheDocument()

    await userEvent.clear(within(dialog).getByLabelText('Name'))
    await userEvent.type(within(dialog).getByLabelText('Name'), '  Orchids ')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create category' }))

    expect(await screen.findByText('Orchids was added.')).toBeInTheDocument()
    expect(await screen.findAllByTestId('admin-category-row')).toHaveLength(3)
  })

  it('explains why a category with products cannot be deleted', async () => {
    renderAdmin('/admin/categories')

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Bouquets' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete Bouquets?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete category' }))

    expect(await within(dialog).findByText('This category has products, so it cannot be deleted.')).toBeInTheDocument()
    expect(requests).toContainEqual({ method: 'DELETE', path: '/api/categories/1', body: null })
  })

  it('shows the sidebar instead of the shop app bar', async () => {
    useDesktopScreen()
    renderAdmin('/admin/products')

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Blossom home' })).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Store admin' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Store admin/Products')
  })

  it('keeps only the open section in the breadcrumb on phones, without a stray separator', async () => {
    renderAdmin('/admin/products')

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent(/^Products$/)
  })

  it('moves between sections from the sidebar', async () => {
    const { router } = renderAdmin('/admin/products')
    const menu = screen.getByRole('navigation', { name: 'Store admin' })
    expect(within(menu).getByRole('link', { name: 'Products' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(within(menu).getByRole('link', { name: 'Categories' }))

    expect(router.state.location.pathname).toBe('/admin/categories')
    expect(await screen.findByRole('heading', { name: 'Categories' })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Categories' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('link', { name: 'View shop' })).toHaveAttribute('href', '/products')
  })

  it('collapses the sidebar to icons on desktop and remembers it', async () => {
    useDesktopScreen()
    renderAdmin('/admin/categories')
    const sidebar = screen.getByTestId('admin-sidebar')
    expect(sidebar).toHaveAttribute('data-state', 'expanded')
    expect(within(sidebar).getByText('Manage')).not.toHaveAttribute('aria-hidden', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))

    expect(sidebar).toHaveAttribute('data-state', 'collapsed')
    // Labels stay in place and fade out, so nothing jumps; they are hidden from assistive technology meanwhile.
    expect(within(sidebar).getByText('Manage')).toHaveAttribute('aria-hidden', 'true')
    // Entries keep their names for assistive technology.
    expect(within(sidebar).getByRole('link', { name: 'Products' })).toBeInTheDocument()
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed')

    await userEvent.keyboard('{Control>}b{/Control}')
    expect(sidebar).toHaveAttribute('data-state', 'expanded')
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded')
  })

  it('opens the sidebar over the page on phones and closes it after choosing', async () => {
    const { router } = renderAdmin('/admin/categories')

    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    // While it is open the rest of the page is hidden from assistive technology.
    const drawer = await screen.findByRole('presentation')
    await userEvent.click(within(drawer).getByRole('link', { name: 'Products' }))

    expect(router.state.location.pathname).toBe('/admin/products')
    await waitFor(() => expect(screen.queryByRole('presentation')).not.toBeInTheDocument())
  })

  it('shows the administrator at the bottom and signs out from there', async () => {
    const { store, router } = renderAdmin('/admin/products')

    await userEvent.click(screen.getByRole('button', { name: /^Account menu/ }))
    expect(screen.getByRole('menu')).toHaveTextContent('Ada Admin')
    expect(screen.getByRole('menuitem', { name: 'My account' })).toHaveAttribute('href', '/account')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    await waitFor(() => expect(store.getState().auth.session).toBeNull())
    expect(router.state.location.pathname).toBe('/')
  })
})
