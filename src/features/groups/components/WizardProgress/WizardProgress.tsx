import type { CSSProperties } from 'react';
import styles from './styles.module.css';

type WizardProgressProps = {
  step: number;
  total: number;
  title: string;
};

export function WizardProgress({ step, total, title }: WizardProgressProps) {
  return (
    <div className={styles.progress}>
      <p className={styles.label}>
        Paso {step + 1} de {total}
      </p>
      <h2 className={styles.title}>{title}</h2>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step + 1}
        aria-label={`Paso ${step + 1} de ${total}`}
      >
        <span
          className={styles.fill}
          style={{ '--progress': `${((step + 1) / total) * 100}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}
