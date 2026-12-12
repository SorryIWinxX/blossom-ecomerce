import type { ReactElement } from 'react'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useColorScheme } from '@mui/material/styles'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'

/**
 * Switches between the light and dark colour schemes. Until the user picks one, the app follows the operating
 * system; the choice is then remembered by MUI in `localStorage`.
 *
 * @returns the colour mode button.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ColorModeToggle(): ReactElement {
  const { mode, systemMode, setMode } = useColorScheme()
  // "system" resolves to the scheme the operating system asks for.
  const dark = (mode === 'system' ? systemMode : mode) === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} color="primary" onClick={() => setMode(dark ? 'light' : 'dark')}>
        {dark ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
      </IconButton>
    </Tooltip>
  )
}
