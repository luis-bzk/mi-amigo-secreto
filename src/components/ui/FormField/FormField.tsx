import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

export type FieldMeta = {
  label: string;
  hint?: string;
  error?: string;
  /** Shows "current/max" next to the label. */
  counter?: { current: number; max: number };
  required?: boolean;
};

type FormFieldProps = FieldMeta & {
  id: string;
  children: ReactNode;
  className?: string;
};

// Shared shell for inputs: label, required mark, counter, hint and error.
// Inputs link to the hint/error through fieldDescribedBy().
export function FormField({
  id,
  label,
  hint,
  error,
  counter,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={clsx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
        {counter && (
          <span
            className={clsx(styles.counter, counter.current > counter.max && styles.counterOver)}
          >
            {counter.current}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className={styles.hint}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function fieldDescribedBy(id: string, { error, hint }: Pick<FieldMeta, 'error' | 'hint'>) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
