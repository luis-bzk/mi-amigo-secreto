import { z } from 'zod';
import { CLOTHING_SIZES, INTEREST_IDS, MAX_INTERESTS } from './interests';
import { SIZE_INFO, type SizeField } from './sizes';

export const MEMBER_LIMITS = {
  displayName: { min: 2, max: 40 },
  hint: { min: 5, max: 120 },
  avoid: 80,
  shoeSize: 10,
  bottomSize: 10,
} as const;

// Empty optional text inputs arrive as "": normalize them to undefined.
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => value || undefined);

// The participant's card. Shared by the client form and the Server Actions.
// Limits mirror the database check constraints. Sizes are optional HERE: which ones are
// required depends on the group (see requireSizes and public.require_sizes).
export const memberCardSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(MEMBER_LIMITS.displayName.min, 'Escribe al menos 2 caracteres')
    .max(MEMBER_LIMITS.displayName.max, 'Máximo 40 caracteres'),
  hint: z
    .string()
    .trim()
    .min(MEMBER_LIMITS.hint.min, 'Cuéntale algo a tu amigo secreto (mín. 5 caracteres)')
    .max(MEMBER_LIMITS.hint.max, 'Máximo 120 caracteres'),
  interests: z.array(z.enum(INTEREST_IDS)).max(MAX_INTERESTS, 'Elige hasta 5'),
  avoid: optionalText(MEMBER_LIMITS.avoid, 'Máximo 80 caracteres'),
  clothingSize: z
    .union([z.enum(CLOTHING_SIZES), z.literal('')])
    .optional()
    .transform((value) => value || undefined),
  bottomSize: optionalText(MEMBER_LIMITS.bottomSize, 'Máximo 10 caracteres'),
  shoeSize: optionalText(MEMBER_LIMITS.shoeSize, 'Máximo 10 caracteres'),
});

export type MemberCardFormValues = z.input<typeof memberCardSchema>;
export type MemberCardValues = z.output<typeof memberCardSchema>;

type SizeValues = Partial<Pick<MemberCardFormValues, 'clothingSize' | 'bottomSize' | 'shoeSize'>>;

/** Adds an error to every size the group asks for that is empty. Use inside superRefine. */
export function addMissingSizeIssues(
  data: SizeValues,
  fields: readonly SizeField[],
  ctx: z.RefinementCtx,
) {
  for (const field of fields) {
    const { formField, label } = SIZE_INFO[field];
    if (!data[formField]?.toString().trim()) {
      ctx.addIssue({
        code: 'custom',
        path: [formField],
        message: `Indica tu talla (${label.toLowerCase()})`,
      });
    }
  }
}

/** The card schema for a group that asks for these sizes (client forms). */
export const cardSchemaFor = (fields: readonly SizeField[]) =>
  memberCardSchema.superRefine((data, ctx) => addMissingSizeIssues(data, fields, ctx));

export const MEMBER_CARD_FIELDS = [
  'displayName',
  'hint',
  'interests',
  'avoid',
  'clothingSize',
  'bottomSize',
  'shoeSize',
] as const satisfies readonly (keyof MemberCardFormValues)[];
