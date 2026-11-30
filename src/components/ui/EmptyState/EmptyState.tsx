import type { ReactNode } from 'react';
import styles from './styles.module.css';

type EmptyStateProps = {
  illustration?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ illustration, title, description, action }: EmptyStateProps) {
  return (
    <section className={styles.empty}>
      {illustration && (
        <div className={styles.illustration} aria-hidden="true">
          {illustration}
        </div>
      )}
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </section>
  );
}
