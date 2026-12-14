import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProductArt from '@/components/catalog/product-art'

const product = { id: 1, name: 'Aloe Vera', imageUrl: 'https://img.example/aloe.jpg', category: { id: 3, name: 'Succulents' } }

describe('ProductArt', () => {
  it('shows the photo of the product', () => {
    render(<ProductArt product={product} />)

    expect(screen.getByRole('img', { name: 'Aloe Vera' })).toHaveAttribute('src', product.imageUrl)
  })

  it('falls back to the category illustration when the photo does not load', () => {
    render(<ProductArt product={product} />)

    fireEvent.error(screen.getByRole('img', { name: 'Aloe Vera' }))

    const art = screen.getByRole('img', { name: 'Aloe Vera' })
    expect(art.tagName).toBe('DIV')
    expect(art.querySelector('img.product-art')).toBeInTheDocument()
  })

  it('draws the category illustration when the product has no photo', () => {
    render(<ProductArt product={{ ...product, imageUrl: null }} />)

    expect(screen.getByRole('img', { name: 'Aloe Vera' }).tagName).toBe('DIV')
  })
})
