import clsx from 'clsx';
import styles from './styles.module.css';

type SpinnerProps = {
  size?: 's' | 'm';
  label?: string;
  className?: string;
};

export function Spinner({ size = 'm', label = 'Cargando', className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={clsx(styles.spinner, styles[size], className)}
    />
  );
}
