'use client';

import { useState, useTransition } from 'react';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/ui/Toast';
import { setEmailNotifications } from '../../actions';

// Optimistic toggle: flips at once and goes back if the server says no.
export function EmailPreference({ initial }: { initial: boolean }) {
  const toast = useToast();
  const [enabled, setEnabled] = useState(initial);
  const [isPending, startTransition] = useTransition();

  const toggle = (next: boolean) => {
    setEnabled(next);
    startTransition(async () => {
      const result = await setEmailNotifications(next);
      if (!result.ok) {
        setEnabled(!next);
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      toast({
        message: next ? 'Te avisaremos por email' : 'Ya no recibirás emails',
        tone: 'success',
      });
    });
  };

  return (
    <Switch
      name="email-notifications"
      label="Recibir emails"
      description="Cuando se haga el sorteo y 2 días antes del evento."
      checked={enabled}
      disabled={isPending}
      onChange={(event) => toggle(event.target.checked)}
    />
  );
}
