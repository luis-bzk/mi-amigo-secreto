'use client';

import { useSyncExternalStore } from 'react';
import { formatDate, type DateFormat } from '@/lib/dates';

type LocalDateTimeProps = {
  iso: string;
  format?: DateFormat;
};

const subscribe = () => () => {};

// Formats a date in the VIEWER's time zone. The server (UTC) renders a stable fallback;
// after hydration React switches to the browser value (useSyncExternalStore pattern),
// so there is no hydration mismatch and no useEffect.
export function LocalDateTime({ iso, format = 'dateTime' }: LocalDateTimeProps) {
  const text = useSyncExternalStore(
    subscribe,
    () => formatDate(iso, format),
    () => formatDate(iso, format, 'UTC'),
  );
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  );
}
