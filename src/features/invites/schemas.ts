import { z } from 'zod';
import { memberCardSchema } from '@/features/members/schemas';
import { isValidCode, normalizeCode } from './code';

export const inviteTokenSchema = z.string().regex(/^[0-9a-f]{48}$/, 'Invitación no válida');

export const joinCodeSchema = z
  .string()
  .transform(normalizeCode)
  .refine(isValidCode, 'El código tiene 8 caracteres, por ejemplo K7MP-Q2XA');

// Join with EITHER the link token OR the code, plus the card.
export const joinGroupInputSchema = memberCardSchema
  .extend({
    token: inviteTokenSchema.optional(),
    code: joinCodeSchema.optional(),
  })
  .refine((data) => Boolean(data.token) !== Boolean(data.code), {
    message: 'Invitación no válida',
    path: ['token'],
  });

export type JoinGroupInput = z.input<typeof joinGroupInputSchema>;
