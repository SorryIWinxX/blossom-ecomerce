import { useEffect, useState, type ReactElement } from 'react'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'

/** Pause after the last keystroke before searching, in milliseconds. */
export const SEARCH_DEBOUNCE_MS = 350

/** Properties of {@link SearchField}. */
interface SearchFieldProps {
  /** Current search, from the URL. */
  readonly value: string
  /** Applies a new search. */
  readonly onSearch: (value: string) => void
}

/**
 * Search box that waits for the user to stop typing before searching, so the API is not called on every key.
 * Enter, or leaving the field, searches at once: tapping "Show results" in the phone drawer right after typing
 * must not lose the search. It also follows outside changes of the search, such as "Clear filters".
 *
 * @param props current search and its setter.
 * @returns the search field.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function SearchField({ value, onSearch }: SearchFieldProps): ReactElement {
  const [draft, setDraft] = useState(value)
  const [applied, setApplied] = useState(value)

  // Adopt outside changes while rendering (React's recommended way to reset state from a prop).
  if (value !== applied) {
    setApplied(value)
    setDraft(value)
  }

  useEffect(() => {
    if (draft.trim() === value) return undefined
    const timer = setTimeout(() => onSearch(draft), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, value, onSearch])

  /** Applies the typed search now, if it differs from the current one. */
  const flush = (): void => {
    if (draft.trim() !== value) onSearch(draft)
  }

  return (
    <TextField
      label="Search"
      placeholder="Roses, tulips, cactus…"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={flush}
      onKeyDown={(event) => {
        if (event.key === 'Enter') flush()
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon />
            </InputAdornment>
          ),
        },
        htmlInput: { 'aria-label': 'Search products', type: 'search' },
      }}
    />
  )
}
