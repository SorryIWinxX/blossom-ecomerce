import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import type { CategoryResponse } from '@/payloads/responses/product'
import { useCreateCategoryMutation, useUpdateCategoryMutation } from '@/services/products'
import { errorMessage } from '@/utils/error-message'
import { categorySchema, type CategoryForm } from '@/validations/admin'

/** Properties of {@link CategoryFormDialog}. */
interface CategoryFormDialogProps {
  /** Category to rename, or `undefined` to create one. */
  readonly category?: CategoryResponse
  /** Called after saving, with a message for the user. */
  readonly onSaved: (message: string) => void
  /** Closes without saving. */
  readonly onClose: () => void
}

/**
 * Form to create or rename a category. It is mounted only while open.
 *
 * @param props category and handlers.
 * @returns the category dialog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function CategoryFormDialog({ category, onSaved, onClose }: CategoryFormDialogProps): ReactElement {
  const [createCategory, creation] = useCreateCategoryMutation()
  const [updateCategory, update] = useUpdateCategoryMutation()
  const saving = creation.isLoading || update.isLoading
  const error = category ? update.error : creation.error
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    mode: 'onTouched',
    defaultValues: { name: category?.name ?? '' },
  })

  const onSubmit = handleSubmit(async (body) => {
    try {
      if (category) {
        await updateCategory({ id: category.id, body }).unwrap()
        onSaved(`The category is now called ${body.name}.`)
      } else {
        await createCategory(body).unwrap()
        onSaved(`${body.name} was added.`)
      }
    } catch {
      // The mutation state already holds the error shown above the form.
    }
  })

  const { ref, ...name } = register('name')

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{category ? 'Rename category' : 'New category'}</DialogTitle>
      <form noValidate onSubmit={(event) => void onSubmit(event)}>
        <DialogContent sx={{ pt: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage(error, 'We could not save the category.')}
            </Alert>
          )}
          <TextField
            {...name}
            inputRef={ref}
            label="Name"
            autoFocus
            fullWidth
            sx={{ mt: 1 }}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            {category ? 'Save' : 'Create category'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
