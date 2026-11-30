'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// false while server-rendering / hydrating, true on the client afterwards.
// Use it for UI that depends on the browser (time zone, locale) to avoid hydration mismatches.
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
