// Date helpers for the notification list. Pure: pass `now` (and a time zone in tests).

export type DayBucket = 'today' | 'yesterday' | 'older';

export const BUCKET_LABELS: Record<DayBucket, string> = {
  today: 'Hoy',
  yesterday: 'Ayer',
  older: 'Anteriores',
};

const dayKey = (date: Date, timeZone?: string) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

/** "Hoy" / "Ayer" / "Anteriores", by calendar day in the viewer's zone. */
export function dayBucket(iso: string, now: Date, timeZone?: string): DayBucket {
  const date = new Date(iso);
  if (dayKey(date, timeZone) === dayKey(now, timeZone)) return 'today';
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  return dayKey(date, timeZone) === dayKey(yesterday, timeZone) ? 'yesterday' : 'older';
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
];

/** "hace 5 minutos", "hace 2 horas", "ahora". */
export function relativeTime(iso: string, now: Date): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const format = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return 'ahora';
}
