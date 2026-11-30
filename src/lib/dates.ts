// Date helpers. Storage is always ISO 8601 with offset (timestamptz).
// <input type="datetime-local"> works with local "YYYY-MM-DDTHH:mm" strings without a zone.

const pad = (value: number) => String(value).padStart(2, '0');

/** Local "YYYY-MM-DDTHH:mm" (browser zone) -> ISO with offset. Returns null if invalid. */
export function localInputToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Date -> local "YYYY-MM-DDTHH:mm" for datetime-local inputs. */
export function dateToLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

/**
 * Suggested join deadline for an event: 3 days before at 23:59.
 * If that is already past, falls back to 1 hour before the event; empty if even that is past.
 */
export function suggestedDeadline(eventLocal: string, now: Date = new Date()): string {
  const event = new Date(eventLocal);
  if (Number.isNaN(event.getTime())) return '';
  const deadline = new Date(event);
  deadline.setDate(deadline.getDate() - 3);
  deadline.setHours(23, 59, 0, 0);
  if (deadline > now && deadline <= event) return dateToLocalInput(deadline);
  const hourBefore = new Date(event.getTime() - 60 * 60 * 1000);
  return hourBefore > now ? dateToLocalInput(hourBefore) : '';
}

export type DateFormat = 'dateTime' | 'day' | 'long';

const FORMATS: Record<DateFormat, Intl.DateTimeFormatOptions> = {
  dateTime: { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' },
  day: { day: 'numeric', month: 'short' },
  long: { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' },
};

/** "24 dic, 21:00" style formatting in Spanish. Pass timeZone for deterministic tests. */
export function formatDate(iso: string, format: DateFormat, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es', { ...FORMATS[format], timeZone })
    .format(date)
    .replace(/\./g, '');
}
