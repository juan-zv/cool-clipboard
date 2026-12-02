import { describe, expect, it } from 'vitest';
import { DEFAULT_PALETTE_KEY, nextPaletteKey, paletteKeyFromLegacy, type PaletteKey } from './palette';

describe('palette', () => {
  it('cycles through every swatch and wraps back to the default', () => {
    const seen = new Set<PaletteKey>();
    let key: PaletteKey = DEFAULT_PALETTE_KEY;

    for (let step = 0; step < 6; step += 1) {
      seen.add(key);
      key = nextPaletteKey(key);
    }

    expect(seen.size).toBe(6);
    expect(key).toBe(DEFAULT_PALETTE_KEY);
  });

  it('maps v1 hex values onto keys so old libraries keep their colours', () => {
    expect(paletteKeyFromLegacy('#BFE8D3')).toBe('mint');
    expect(paletteKeyFromLegacy('#f7e7a6')).toBe('butter');
    expect(paletteKeyFromLegacy('lilac')).toBe('lilac');
  });

  it('falls back instead of storing junk', () => {
    expect(paletteKeyFromLegacy('#123456')).toBe(DEFAULT_PALETTE_KEY);
    expect(paletteKeyFromLegacy(undefined)).toBe(DEFAULT_PALETTE_KEY);
    expect(paletteKeyFromLegacy(42)).toBe(DEFAULT_PALETTE_KEY);
  });
});
