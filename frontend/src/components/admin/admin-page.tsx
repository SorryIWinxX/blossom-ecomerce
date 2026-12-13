import { useState, type ReactElement } from 'react'
import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Snackbar from '@mui/material/Snackbar'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AdminCategories from '@/components/admin/admin-categories'
import AdminProducts from '@/components/admin/admin-products'

/** Tabs of the administration, as written in the URL (`?tab=`). */
type AdminTab = 'products' | 'categories'

/**
 * Store administration: products and categories, one tab each. The open tab lives in the URL so a reload or a
 * shared link keeps it, and saved changes are confirmed in a snackbar.
 *
 * @returns the administration page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AdminPage(): ReactElement {
  const [params, setParams] = useSearchParams()
  const tab: AdminTab = params.get('tab') === 'categories' ? 'categories' : 'products'
  const [notice, setNotice] = useState<string | null>(null)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h3" component="h1">
        Store admin
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage what customers see in the shop.
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_event, next: AdminTab) => setParams(next === 'products' ? {} : { tab: next }, { replace: true })}
        >
          <Tab label="Products" value="products" />
          <Tab label="Categories" value="categories" />
        </Tabs>
      </Box>

      {tab === 'products' ? <AdminProducts notify={setNotice} /> : <AdminCategories notify={setNotice} />}

      <Snackbar
        open={notice !== null}
        autoHideDuration={4000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setNotice(null)} sx={{ width: '100%' }}>
          {notice}
        </Alert>
      </Snackbar>
    </Container>
  )
}
