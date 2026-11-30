'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { fail, type Result } from '@/lib/result';
import { drawGroup, markShuffleSeen } from '../actions';

type Phase = 'table' | 'shuffling';

// Owner draw: the server action and the shuffle animation run IN PARALLEL, so waiting for
// the database is hidden behind the animation. If the draw fails, the table comes back.
export function useDrawFlow(groupId: string) {
  const router = useRouter();
  const toast = useToast();
  const [phase, setPhase] = useState<Phase>('table');
  const pending = useRef<Promise<Result<{ drawCount: number }>> | null>(null);

  const start = () => {
    // A network failure must also bring the table back, not leave a stuck animation.
    pending.current = drawGroup(groupId).catch(() =>
      fail('NETWORK', 'Sin conexión. El sorteo no se hizo; inténtalo de nuevo.'),
    );
    setPhase('shuffling');
  };

  const onShuffleComplete = async () => {
    const result = await pending.current;
    pending.current = null;
    if (!result?.ok) {
      toast({ message: result?.error.message ?? 'No pudimos hacer el sorteo.', tone: 'error' });
      setPhase('table');
      return;
    }
    // The owner also plays: they just watched the shuffle, go straight to the deck.
    await markShuffleSeen(groupId);
    toast({ message: '¡Sorteo hecho! Ahora saca tu carta.', tone: 'success' });
    router.refresh();
  };

  return { phase, start, onShuffleComplete };
}
