// Sizes a group may ask for (groups.size_fields in the database, same order).
// The organizer picks which ones apply; each picked size is REQUIRED on every card.
export const SIZE_FIELDS = ['top', 'bottom', 'shoes'] as const;
export type SizeField = (typeof SIZE_FIELDS)[number];

/** Card form field that stores each size (clothing_size / bottom_size / shoe_size). */
export type SizeFormField = 'clothingSize' | 'bottomSize' | 'shoeSize';

export const SIZE_INFO: Record<
  SizeField,
  { label: string; examples: string; formField: SizeFormField; placeholder?: string }
> = {
  top: { label: 'Superior', examples: 'Camisetas, camisas, suéteres', formField: 'clothingSize' },
  bottom: {
    label: 'Inferior',
    examples: 'Pantalones, faldas, shorts',
    formField: 'bottomSize',
    placeholder: 'Ej. M, 32 o 40',
  },
  shoes: {
    label: 'Calzado',
    examples: 'Zapatos, zapatillas',
    formField: 'shoeSize',
    placeholder: 'Ej. 38 o 9 US',
  },
};

const isSizeField = (value: string): value is SizeField =>
  (SIZE_FIELDS as readonly string[]).includes(value);

/** Known values only, in canonical order (top, bottom, shoes), without duplicates. */
export function toSizeFields(values: readonly string[] | null | undefined): SizeField[] {
  const set = new Set((values ?? []).filter(isSizeField));
  return SIZE_FIELDS.filter((field) => set.has(field));
}
