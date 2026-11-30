import { z } from 'zod';
import { CLOTHING_SIZES, INTEREST_IDS, MAX_INTERESTS } from './interests';

export const MEMBER_LIMITS = {
  displayName: { min: 2, max: 40 },
  hint: { min: 5, max: 120 },
  avoid: 80,
  shoeSize: 10,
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
// Limits mirror the database check constraints.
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
  shoeSize: optionalText(MEMBER_LIMITS.shoeSize, 'Máximo 10 caracteres'),
});

export type MemberCardFormValues = z.input<typeof memberCardSchema>;
export type MemberCardValues = z.output<typeof memberCardSchema>;

export const MEMBER_CARD_FIELDS = [
  'displayName',
  'hint',
  'interests',
  'avoid',
  'clothingSize',
  'shoeSize',
] as const satisfies readonly (keyof MemberCardFormValues)[];
