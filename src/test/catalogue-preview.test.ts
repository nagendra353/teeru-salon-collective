import { describe, expect, it } from 'vitest';
import { canHandlePhoto, catalogueTarget } from '@/lib/catalogue-preview';
import { MEN_STYLE_CATALOGUE } from '@/data/mens-hairstyles';
import { WOMEN_STYLE_CATALOGUE } from '@/data/womens-hairstyles';
import { KIDS_STYLE_CATALOGUE } from '@/data/kids-hairstyles';
import { TARGET_HAIRSTYLES } from '@/lib/hair-change';

describe('catalogue photo consent', () => {
  it('blocks child photos without guardian consent', () => expect(canHandlePhoto('kids', false)).toBe(false));
  it('allows child photos only after guardian consent', () => expect(canHandlePhoto('kids', true)).toBe(true));
  it('does not require guardian consent for adults', () => {
    expect(canHandlePhoto('men', false)).toBe(true);
    expect(canHandlePhoto('women', false)).toBe(true);
  });
});
describe('catalogue integration', () => {
  it('has unique selection IDs and supported Fal shapes across every catalogue', () => {
    for (const styles of [MEN_STYLE_CATALOGUE, WOMEN_STYLE_CATALOGUE, KIDS_STYLE_CATALOGUE]) {
      expect(new Set(styles.map(s => s.id)).size).toBe(styles.length);
      for (const style of styles) expect(TARGET_HAIRSTYLES).toContain(catalogueTarget(style.name));
    }
  });
  it('maps reference shapes for braids, bobs and buzz cuts', () => {
    expect(catalogueTarget('Twin Braids')).toBe('braids');
    expect(catalogueTarget('Sleek Bob')).toBe('bob_cut');
    expect(catalogueTarget('Soft Buzz Cut')).toBe('buzz_cut');
  });
});
