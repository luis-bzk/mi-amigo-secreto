'use client';

import type { ReactNode } from 'react';
import { useIsClient } from '@/hooks/useIsClient';

type ClientOnlyProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

// Renders children only in the browser (e.g. forms that show dates in the viewer's zone).
export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  return useIsClient() ? children : fallback;
}
