import { STYLE_TO_TARGET, type TARGET_HAIRSTYLES } from './hair-change';

export const canHandlePhoto = (group: string, guardianConsent: boolean) => group !== 'kids' || guardianConsent;

/** Catalogue references map to the closest supported shape, not an exact cut. */
export function catalogueTarget(name: string): (typeof TARGET_HAIRSTYLES)[number] {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (STYLE_TO_TARGET[id]) return STYLE_TO_TARGET[id];
  if (/braid|plait|cornrow/.test(id)) return 'braids';
  if (/bun|knot|chignon|twist|updo/.test(id)) return 'bun';
  if (/ponytail|pigtail/.test(id)) return 'high_ponytail';
  if (/afro/.test(id)) return 'afro';
  if (/curl|coil/.test(id)) return 'curly_hair';
  if (/wavy|wave/.test(id)) return 'wavy_hair';
  if (/pixie/.test(id)) return 'pixie_cut';
  if (/bob|lob|bowl/.test(id)) return 'bob_cut';
  if (/buzz|high-and-tight/.test(id)) return 'buzz_cut';
  if (/mohawk|hawk/.test(id)) return 'mohawk';
  if (/bang|fringe/.test(id)) return 'bangs';
  if (/centre|curtain/.test(id)) return 'middle_part';
  if (/side-part|side-swept|comb-over|business/.test(id)) return 'side_part';
  if (/straight|blowout/.test(id)) return 'straight_hair';
  if (/long|shoulder|u-cut|v-cut/.test(id)) return 'long_hair';
  if (/layer|shag|wolf|mullet|flow|butterfly|feather/.test(id)) return 'medium_long_hair';
  return 'short_hair';
}
