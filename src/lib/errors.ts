import { fail, type Result } from './result';

// Business error codes raised by the database (public.app_error) -> Spanish UI messages.
export const ERROR_MESSAGES = {
  UNAUTHENTICATED: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  NOT_OWNER: 'Solo el organizador puede hacer esto.',
  NOT_MEMBER: 'No formas parte de este grupo.',
  GROUP_NOT_FOUND: 'Esta invitación no es válida o ya no existe.',
  INVITE_INVALID: 'Esta invitación no es válida o ya no existe.',
  GROUP_CLOSED: 'Las inscripciones de este grupo están cerradas.',
  GROUP_FULL: 'Este grupo ya está completo.',
  BANNED: 'No puedes unirte a este grupo.',
  RATE_LIMITED: 'Demasiados intentos. Espera unos minutos.',
  DEADLINE_IN_PAST: 'La fecha límite tiene que ser futura.',
  EVENT_BEFORE_DEADLINE: 'El evento debe ser después de la fecha límite.',
  MAX_BELOW_CURRENT: 'Ya hay más participantes que ese máximo.',
  TOO_MANY_GROUPS: 'Ya tienes 10 grupos activos.',
  DRAW_ALREADY_DONE: 'El sorteo ya se hizo; esto ya no se puede cambiar.',
  NOT_ENOUGH_MEMBERS: 'Hacen falta al menos 3 participantes.',
  CONFIRM_MISMATCH: 'El nombre no coincide.',
  REDRAW_LIMIT: 'Ya no se puede repetir el sorteo más veces.',
  OWNER_CANNOT_LEAVE: 'El organizador no puede salir; puede eliminar el grupo.',
  CANNOT_KICK_OWNER: 'No puedes expulsar al organizador.',
  MEMBER_NOT_FOUND: 'Esa persona ya no está en el grupo.',
  NO_ASSIGNMENT: 'Aún no tienes un amigo secreto asignado.',
  GROUP_FINISHED: 'Este grupo ya terminó.',
  DRAW_FAILED: 'No pudimos hacer el sorteo. Inténtalo de nuevo.',
  INVALID_INPUT: 'Revisa los datos e inténtalo de nuevo.',
  SIZE_REQUIRED: 'Indica las tallas que pidió el organizador.',
  NAME_TAKEN:
    'Ya hay un participante con ese nombre. Añade algo que te distinga, como tu apellido o un apodo (ej. «Luis M.»).',
} as const;

export type ErrorCode = keyof typeof ERROR_MESSAGES;

export const GENERIC_ERROR_MESSAGE = 'Algo salió mal. Inténtalo de nuevo.';

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && value in ERROR_MESSAGES;
}

export function errorMessage(code: string): string {
  return isErrorCode(code) ? ERROR_MESSAGES[code] : GENERIC_ERROR_MESSAGE;
}

// Turns a Supabase/PostgREST error into a Result failure. Business errors carry
// their code in `message`; anything else becomes a generic error (never leak internals).
export function failFromDbError(error: { message?: string } | null | undefined): Result<never> {
  const code = error?.message ?? '';
  if (isErrorCode(code)) return fail(code, ERROR_MESSAGES[code]);
  return fail('UNKNOWN', GENERIC_ERROR_MESSAGE);
}
