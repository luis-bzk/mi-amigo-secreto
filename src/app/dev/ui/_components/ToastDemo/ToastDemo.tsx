'use client';

import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import styles from './styles.module.css';

export function ToastDemo() {
  const toast = useToast();
  return (
    <div className={styles.row}>
      <Button
        size="s"
        variant="secondary"
        onClick={() => toast({ message: 'Código copiado', tone: 'success' })}
      >
        Toast éxito
      </Button>
      <Button
        size="s"
        variant="secondary"
        onClick={() => toast({ message: 'Este grupo ya está completo.', tone: 'error' })}
      >
        Toast error
      </Button>
      <Button
        size="s"
        variant="secondary"
        onClick={() => toast({ message: 'Javier se unió a «Navidad Oficina»', href: '/dev/ui' })}
      >
        Toast con enlace
      </Button>
    </div>
  );
}
