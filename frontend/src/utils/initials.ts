/**
 * Builds the avatar initials of a name: the first letter of its first and last words.
 *
 * @param fullName name of the user.
 * @returns one or two upper-case letters, or `?` when the name is empty.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const first = words[0].charAt(0)
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : ''
  return (first + last).toUpperCase()
}
