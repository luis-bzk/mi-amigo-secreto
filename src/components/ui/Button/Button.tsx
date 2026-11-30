import clsx from 'clsx';
import type { ComponentProps, ReactNode } from 'react';
import { Spinner } from '../Spinner';
import styles from './styles.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'm' | 's';

type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
};

// Shared with ButtonLink so links and buttons look identical.
export function buttonClassName({
  variant = 'primary',
  size = 'm',
  fullWidth = false,
  className,
}: ButtonStyleOptions) {
  return clsx(
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  );
}

type ButtonProps = ComponentProps<'button'> &
  ButtonStyleOptions & {
    loading?: boolean;
    iconLeft?: ReactNode;
  };

export function Button({
  variant,
  size,
  fullWidth,
  className,
  loading = false,
  iconLeft,
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner size="s" label="Procesando" /> : iconLeft}
      {children}
    </button>
  );
}
