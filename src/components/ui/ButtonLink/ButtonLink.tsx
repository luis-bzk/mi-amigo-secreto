import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { buttonClassName, type ButtonSize, type ButtonVariant } from '../Button';

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  iconLeft?: ReactNode;
};

// A navigation link that looks like a Button.
export function ButtonLink({
  variant,
  size,
  fullWidth,
  iconLeft,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonClassName({ variant, size, fullWidth, className })} {...rest}>
      {iconLeft}
      {children}
    </Link>
  );
}
