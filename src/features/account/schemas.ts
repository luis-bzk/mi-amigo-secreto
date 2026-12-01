import { z } from 'zod';

export const PROFILE_LIMITS = { fullName: 60 } as const;

// Default name: only pre-fills "Tu nombre" when joining a group (existing cards keep theirs).
export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre.')
    .max(PROFILE_LIMITS.fullName, `Máximo ${PROFILE_LIMITS.fullName} caracteres.`),
});

export type ProfileFormValues = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;

// Text the user must type in the second confirmation.
export const DELETE_CONFIRM_TEXT = 'ELIMINAR';
