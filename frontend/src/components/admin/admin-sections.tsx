import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'

/**
 * Sections of the store admin, in menu order. The sidebar lists them and the top bar names the open one.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const ADMIN_SECTIONS = [
  { to: '/admin/products', label: 'Products', icon: <Inventory2RoundedIcon fontSize="small" /> },
  { to: '/admin/categories', label: 'Categories', icon: <CategoryRoundedIcon fontSize="small" /> },
] as const
