import type { ReactElement } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { CategoryResponse, ProductResponse } from '@/payloads/responses/product'
import { useCreateProductMutation, useUpdateProductMutation } from '@/services/products'
import { errorMessage } from '@/utils/error-message'
import {
  CATALOG_LIMITS,
  productSchema,
  toProductForm,
  toProductRequest,
  type ProductForm,
} from '@/validations/admin'

/** Properties of {@link ProductFormDialog}. */
interface ProductFormDialogProps {
  /** Product to edit, or `undefined` to create one. */
  readonly product?: ProductResponse
  /** Categories to choose from. */
  readonly categories: readonly CategoryResponse[]
  /** Called after saving, with a message for the user. */
  readonly onSaved: (message: string) => void
  /** Closes without saving. */
  readonly onClose: () => void
}

/**
 * Form to create or edit a product. It is mounted only while open, so it always starts from the product's current
 * data.
 *
 * @param props product, categories and handlers.
 * @returns the product dialog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ProductFormDialog({ product, categories, onSaved, onClose }: ProductFormDialogProps): ReactElement {
  const [createProduct, creation] = useCreateProductMutation()
  const [updateProduct, update] = useUpdateProductMutation()
  const saving = creation.isLoading || update.isLoading
  const error = product ? update.error : creation.error
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    mode: 'onTouched',
    defaultValues: toProductForm(product),
  })

  const onSubmit = handleSubmit(async (form) => {
    const body = toProductRequest(form)
    try {
      if (product) {
        await updateProduct({ id: product.id, body }).unwrap()
        onSaved(`${body.name} was updated.`)
      } else {
        await createProduct(body).unwrap()
        onSaved(`${body.name} was added to the shop.`)
      }
    } catch {
      // The mutation state already holds the error shown above the form.
    }
  })

  const field = (name: Exclude<keyof ProductForm, 'categoryId'>) => {
    const { ref, ...rest } = register(name)
    return { ...rest, inputRef: ref, error: Boolean(errors[name]), helperText: errors[name]?.message }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{product ? 'Edit product' : 'New product'}</DialogTitle>
      <form noValidate onSubmit={(event) => void onSubmit(event)}>
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{errorMessage(error, 'We could not save the product.')}</Alert>}
            <TextField {...field('name')} label="Name" autoFocus />
            <Controller
              name="categoryId"
              control={control}
              render={({ field: { ref, ...category }, fieldState }) => (
                <TextField
                  {...category}
                  inputRef={ref}
                  select
                  label="Category"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                >
                  {categories.map((option) => (
                    <MenuItem key={option.id} value={String(option.id)}>
                      {option.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                {...field('price')}
                label="Price"
                fullWidth
                slotProps={{
                  input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                  htmlInput: { inputMode: 'decimal' },
                }}
              />
              <TextField {...field('stock')} label="Stock" fullWidth slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
            </Stack>
            <TextField
              {...field('description')}
              label="Description"
              multiline
              minRows={3}
              helperText={errors.description?.message ?? `Optional, up to ${String(CATALOG_LIMITS.descriptionMax)} characters`}
            />
            <TextField
              {...field('imageUrl')}
              label="Image URL"
              placeholder="https://…"
              helperText={errors.imageUrl?.message ?? 'Optional; the category illustration is shown without one'}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
