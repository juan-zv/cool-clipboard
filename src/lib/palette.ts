/**
 * Colours are referenced by key, never stored as hex, so the same node renders in
 * both themes: each theme supplies its own value for the swatch variables.
 */
export type PaletteKey = 'paper' | 'butter' | 'mint' | 'sky' | 'blush' | 'lilac';

export interface Swatch {
  key: PaletteKey;
  name: string;
}

export const PALETTE: readonly Swatch[] = [
  { key: 'paper', name: 'Paper' },
  { key: 'butter', name: 'Butter' },
  { key: 'mint', name: 'Mint' },
  { key: 'sky', name: 'Sky' },
  { key: 'blush', name: 'Blush' },
  { key: 'lilac', name: 'Lilac' },
];

export const DEFAULT_PALETTE_KEY: PaletteKey = 'paper';

/** The value handed to CSS for a node's fill. Resolves per theme. */
export const swatchVar = (key: PaletteKey): string => `var(--swatch-${key})`;

export function nextPaletteKey(current: PaletteKey): PaletteKey {
  const index = PALETTE.findIndex((swatch) => swatch.key === current);
  const next = PALETTE[(index + 1) % PALETTE.length];
  return next?.key ?? DEFAULT_PALETTE_KEY;
}

/** v1 stored hex values; map them onto keys once, during the v2 migration. */
const LEGACY_HEX: Record<string, PaletteKey> = {
  '#f4f2ec': 'paper',
  '#f7e7a6': 'butter',
  '#f6e7a9': 'butter',
  '#bfe8d3': 'mint',
  '#c6dbf5': 'sky',
  '#c4daf5': 'sky',
  '#f7c9c1': 'blush',
  '#f6c9c2': 'blush',
  '#dccdf2': 'lilac',
};

export function paletteKeyFromLegacy(value: unknown): PaletteKey {
  if (typeof value !== 'string') return DEFAULT_PALETTE_KEY;
  const lowered = value.trim().toLowerCase();
  if (PALETTE.some((swatch) => swatch.key === lowered)) return lowered as PaletteKey;
  return LEGACY_HEX[lowered] ?? DEFAULT_PALETTE_KEY;
}
