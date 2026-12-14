import { useState, type ReactElement } from 'react'
import { useAdminNotify } from '@/components/admin/admin-context'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import CategoryFormDialog from '@/components/admin/category-form-dialog'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import PageHeading from '@/components/admin/page-heading'
import ErrorState from '@/components/ui/error-state'
import type { CategoryResponse } from '@/payloads/responses/product'
import { useDeleteCategoryMutation, useGetCategoriesQuery } from '@/services/products'
import { errorMessage } from '@/utils/error-message'

/** Dialog open on the categories section. */
type CategoryDialog =
  | { readonly kind: 'create' }
  | { readonly kind: 'rename'; readonly category: CategoryResponse }
  | { readonly kind: 'delete'; readonly category: CategoryResponse }

/**
 * Categories section of the store admin: list with create, rename and delete. Categories that have products cannot
 * be deleted; the backend explains why and the dialog shows it.
 *
 * @returns the categories section.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function AdminCategories(): ReactElement {
  const notify = useAdminNotify()
  const [dialog, setDialog] = useState<CategoryDialog | null>(null)
  const { data: categories, isLoading, error, refetch } = useGetCategoriesQuery()
  const [deleteCategory, deletion] = useDeleteCategoryMutation()

  const saved = (message: string): void => {
    setDialog(null)
    notify(message)
  }

  const confirmDelete = async (category: CategoryResponse): Promise<void> => {
    try {
      await deleteCategory(category.id).unwrap()
      saved(`${category.name} was deleted.`)
    } catch {
      // The mutation state already holds the error shown in the dialog.
    }
  }

  let body: ReactElement
  if (error) {
    body = <ErrorState message={errorMessage(error, 'We could not load the categories.')} onRetry={() => void refetch()} />
  } else if (isLoading || !categories) {
    body = <Skeleton variant="rounded" height={280} aria-label="Loading categories" />
  } else if (categories.length === 0) {
    body = <Typography color="text.secondary">There are no categories yet.</Typography>
  } else {
    body = (
      <Paper variant="outlined">
        <List aria-label="Categories" disablePadding>
          {categories.map((category, index) => (
            <ListItem
              key={category.id}
              divider={index < categories.length - 1}
              data-testid="admin-category-row"
              secondaryAction={
                <>
                  <Tooltip title="Rename">
                    <IconButton
                      aria-label={`Rename ${category.name}`}
                      onClick={() => setDialog({ kind: 'rename', category })}
                    >
                      <EditRoundedIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      aria-label={`Delete ${category.name}`}
                      color="error"
                      onClick={() => {
                        deletion.reset()
                        setDialog({ kind: 'delete', category })
                      }}
                    >
                      <DeleteOutlineRoundedIcon />
                    </IconButton>
                  </Tooltip>
                </>
              }
            >
              <ListItemText primary={category.name} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
            </ListItem>
          ))}
        </List>
      </Paper>
    )
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 640 }}>
      <PageHeading title="Categories" subtitle="Group the products customers filter the shop by." />
      <Button
        variant="contained"
        startIcon={<AddRoundedIcon />}
        onClick={() => setDialog({ kind: 'create' })}
        sx={{ alignSelf: 'flex-start' }}
      >
        New category
      </Button>

      {body}

      {(dialog?.kind === 'create' || dialog?.kind === 'rename') && (
        <CategoryFormDialog
          category={dialog.kind === 'rename' ? dialog.category : undefined}
          onSaved={saved}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.category.name}?`}
          confirmLabel="Delete category"
          loading={deletion.isLoading}
          error={deletion.error ? errorMessage(deletion.error, 'We could not delete the category.') : undefined}
          onConfirm={() => void confirmDelete(dialog.category)}
          onClose={() => setDialog(null)}
        >
          Only categories without products can be deleted.
        </ConfirmDialog>
      )}
    </Stack>
  )
}
