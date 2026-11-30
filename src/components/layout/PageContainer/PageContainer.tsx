import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type PageContainerProps = {
  children: ReactNode;
  className?: string;
};

// Mobile column centered on the table; on desktop the app reads as a phone-width column.
export function PageContainer({ children, className }: PageContainerProps) {
  return <main className={clsx(styles.container, className)}>{children}</main>;
}
