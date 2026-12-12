/**
 * Blossom brand tokens, taken from docs/brand/BRAND.md.
 * The MUI theme and components that need raw colours or gradients read them from here.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const brand = {
  /** Exact colours from the brand brief. */
  text: '#002958',
  heading: '#000951',
  logo: '#001D3D',
  blue: '#1A336A',
  night: '#070721',
  plum: '#342B56',
  white: '#FFFFFF',
  /** Colours sampled from the petals and leaves. */
  violet: '#5C4DBF',
  lavender: '#8A84E6',
  lilac: '#B2AAEC',
  leaf: '#347801',
  lime: '#96BF05',
  limeLight: '#BDD636',
  /** Proposed values: the brief does not define them. */
  error: '#C62828',
  surface: '#F7F6FD',
  /** Main brand gradient (night → plum) and the accent gradients. */
  gradient: 'linear-gradient(157deg, #070721 0%, #342B56 100%)',
  gradientPetal: 'linear-gradient(135deg, #5C4DBF 0%, #8A84E6 50%, #B2AAEC 100%)',
  gradientLeaf: 'linear-gradient(135deg, #347801 0%, #96BF05 60%, #BDD636 100%)',
} as const
