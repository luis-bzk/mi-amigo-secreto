// Join codes: 8 characters without ambiguous ones (no I, L, O, 0, 1). Case-insensitive.
// Must match public.generate_join_code / public.normalize_code in the database.
export const CODE_LENGTH = 8;
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const VALID_CODE = /^[A-HJKMNP-Z2-9]{8}$/;

/** "k7mp-q2xa" / " K7MP Q2XA " -> "K7MPQ2XA" (keeps only letters and digits, upper case). */
export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Normalizes and drops characters that can never appear in a code, capped at 8. */
export function sanitizeCodeInput(input: string): string {
  return normalizeCode(input)
    .split('')
    .filter((char) => CODE_ALPHABET.includes(char))
    .join('')
    .slice(0, CODE_LENGTH);
}

export function isValidCode(code: string): boolean {
  return VALID_CODE.test(code);
}

/** "K7MPQ2XA" -> "K7MP-Q2XA" (display only; the dash is never stored). */
export function formatCode(code: string): string {
  const clean = normalizeCode(code);
  return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
}

export type ShareMessageInput = {
  groupName: string;
  link: string;
  joinUrl: string;
  code: string;
  deadline: string; // already formatted for humans
};

export function buildShareMessage({ groupName, link, joinUrl, code, deadline }: ShareMessageInput) {
  return [
    `🎁 ¡Te invito al amigo secreto «${groupName}»!`,
    `Únete aquí: ${link}`,
    `o entra en ${joinUrl} con el código ${formatCode(code)}`,
    `Tienes hasta el ${deadline}.`,
  ].join('\n');
}
