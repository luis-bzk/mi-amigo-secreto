import clsx from 'clsx';
import type { ComponentProps, ReactNode } from 'react';
import styles from './styles.module.css';

type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'> & {
  label: ReactNode;
  description?: ReactNode;
};

// On/off preference. A real checkbox with role="switch": keyboard and screen readers for free.
export function Switch({ label, description, className, id, name, ...rest }: SwitchProps) {
  const inputId = id ?? `switch-${name}`;
  const descriptionId = description ? `${inputId}-description` : undefined;
  return (
    <label htmlFor={inputId} className={clsx(styles.row, className)}>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        {description && (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        )}
      </span>
      <input
        id={inputId}
        name={name}
        type="checkbox"
        role="switch"
        aria-describedby={descriptionId}
        className={styles.input}
        {...rest}
      />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </label>
  );
}
