'use client';

import clsx from 'clsx';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect } from 'react';
import { reducedTransition, springs } from '@/lib/motion';
import styles from './styles.module.css';

export type ToastItem = {
  id: number;
  message: string;
  tone?: 'success' | 'error' | 'info';
  href?: string;
  durationMs?: number;
};

type ToastMessageProps = {
  toast: ToastItem;
  onDismiss: (id: number) => void;
};

const ICONS = { success: CheckCircle2, error: AlertTriangle, info: Info } as const;

export function ToastMessage({ toast, onDismiss }: ToastMessageProps) {
  const reduceMotion = useReducedMotion();
  const tone = toast.tone ?? 'info';
  const Icon = ICONS[tone];

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.durationMs ?? 4000);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.durationMs, onDismiss]);

  const content = (
    <>
      <Icon className={styles.icon} aria-hidden="true" />
      <span>{toast.message}</span>
    </>
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
      transition={reduceMotion ? reducedTransition : springs.snappy}
      className={clsx(styles.toast, styles[tone])}
      data-surface="paper"
      role={tone === 'error' ? 'alert' : undefined}
    >
      {toast.href ? (
        <Link href={toast.href} className={styles.link} onClick={() => onDismiss(toast.id)}>
          {content}
        </Link>
      ) : (
        content
      )}
    </motion.div>
  );
}
