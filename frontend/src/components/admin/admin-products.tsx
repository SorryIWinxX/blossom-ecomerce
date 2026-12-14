import { useState, type ReactElement } from 'react'
import { useAdminNotify } from '@/components/admin/admin-context'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import ProductFormDialog from '@/components/admin/product-form-dialog'
import ProductArt from '@/components/catalog/product-art'
import SearchField from '@/components/catalog/search-field'
import StockChip from '@/components/catalog/stock-chip'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import PageHeading from '@/components/admin/page-heading'
import ErrorState from '@/components/ui/error-state'
import type { ProductResponse } from '@/payloads/responses/product'
import { useDeleteProductMutation, useGetCategoriesQuery, useSearchProductsQuery } from '@/services/products'
import { errorMessage } from '@/utils/error-message'
import { formatPrice } from '@/utils/format'

/** Rows per page of the table. */
const ROWS_PER_PAGE = 10

/** Dialog open on the products section. */
type ProductDialog =
  | { readonly kind: 'create' }
  | { readonly kind: 'edit'; readonly product: ProductResponse }
  | { readonly kind: 'delete'; readonly product: ProductResponse }

/**
 * Products section of the store admin: searchable, paged table with create, edit and delete.
 *
 * @returns the products section.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function AdminProducts(): ReactElement {
  const notify = useAdminNotify()
  const [name, setName] = useState('')
  const [page, setPage] = useState(0)
  const [dialog, setDialog] = useState<ProductDialog | null>(null)
  const { data: categories = [] } = useGetCategoriesQuery()
  const { data, isLoading, isFetching, error, refetch } = useSearchProductsQuery({
    name: name || undefined,
    page,
    size: ROWS_PER_PAGE,
    sort: 'name,asc',
  })
  const [deleteProduct, deletion] = useDeleteProductMutation()

  const saved = (message: string): void => {
    setDialog(null)
    notify(message)
  }

  const confirmDelete = async (product: ProductResponse): Promise<void> => {
    try {
      await deleteProduct(product.id).unwrap()
      // The last row of the last page is gone: step back so the table is not left empty.
      if (data?.content.length === 1 && page > 0) setPage(page - 1)
      saved(`${product.name} was removed from the shop.`)
    } catch {
      // The mutation state already holds the error shown in the dialog.
    }
  }

  let body: ReactElement
  if (error) {
    body = <ErrorState message={errorMessage(error, 'We could not load the products.')} onRetry={() => void refetch()} />
  } else if (isLoading || !data) {
    body = <Skeleton variant="rounded" height={420} aria-label="Loading products" />
  } else if (data.content.length === 0) {
    body = (
      <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }} data-testid="admin-products-empty">
        {name ? `No products match “${name}”.` : 'There are no products yet.'}
      </Typography>
    )
  } else {
    body = (
      <TableContainer component={Paper} variant="outlined" sx={{ opacity: isFetching ? 0.6 : 1 }}>
        <Table aria-label="Products">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Category</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Stock</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.content.map((product) => (
              <TableRow key={product.id} hover data-testid="admin-product-row">
                <TableCell>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    {/* The name next to it already says what it is, so screen readers skip the picture. */}
                    <Box
                      aria-hidden
                      data-testid="admin-product-image"
                      sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: '12px', overflow: 'hidden' }}
                    >
                      <ProductArt product={product} />
                    </Box>
                    <Link component={RouterLink} to={`/products/${String(product.id)}`} underline="hover" sx={{ fontWeight: 600 }}>
                      {product.name}
                    </Link>
                  </Stack>
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{product.category.name}</TableCell>
                <TableCell align="right">{formatPrice(product.price)}</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <span>{product.stock}</span>
                    <StockChip stock={product.stock} />
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit">
                    <IconButton aria-label={`Edit ${product.name}`} onClick={() => setDialog({ kind: 'edit', product })}>
                      <EditRoundedIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      aria-label={`Delete ${product.name}`}
                      color="error"
                      onClick={() => {
                        deletion.reset()
                        setDialog({ kind: 'delete', product })
                      }}
                    >
                      <DeleteOutlineRoundedIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={data.totalElements}
          page={page}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
          onPageChange={(_event, next) => setPage(next)}
        />
      </TableContainer>
    )
  }

  return (
    <Stack spacing={3}>
      <PageHeading title="Products" subtitle="Add, edit and remove what customers can buy." />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1, maxWidth: { sm: 360 } }}>
          <SearchField
            value={name}
            onSearch={(next) => {
              setName(next.trim())
              setPage(0)
            }}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => setDialog({ kind: 'create' })}
          disabled={categories.length === 0}
          sx={{ alignSelf: { sm: 'center' } }}
        >
          New product
        </Button>
      </Stack>

      {body}

      {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <ProductFormDialog
          product={dialog.kind === 'edit' ? dialog.product : undefined}
          categories={categories}
          onSaved={saved}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.product.name}?`}
          confirmLabel="Delete product"
          loading={deletion.isLoading}
          error={deletion.error ? errorMessage(deletion.error, 'We could not delete the product.') : undefined}
          onConfirm={() => void confirmDelete(dialog.product)}
          onClose={() => setDialog(null)}
        >
          It disappears from the shop right away. Orders that already include it keep it.
        </ConfirmDialog>
      )}
    </Stack>
  )
}
