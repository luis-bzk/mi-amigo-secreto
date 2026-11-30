'use client';

import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react';

// Syncs a native <dialog> with an `open` prop. The native modal dialog gives us
// focus trapping, Esc handling (cancel event) and inert background for free.
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  // A click whose target is the <dialog> itself landed on the backdrop.
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return { ref, onCancel, onClick };
}
