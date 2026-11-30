'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';

// Celebrates a successful join once (?joined=1) and cleans the URL.
export function JoinedToast({ joined }: { joined: boolean }) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!joined) return;
    toast({ message: '¡Ya estás en la mesa!', tone: 'success' });
    router.replace(pathname, { scroll: false });
  }, [joined, toast, router, pathname]);

  return null;
}
