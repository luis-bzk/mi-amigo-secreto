import clsx from 'clsx';
import Image from 'next/image';
import styles from './styles.module.css';

type AvatarProps = {
  name: string;
  src?: string | null;
  size?: 's' | 'm';
  className?: string;
};

const PIXELS = { s: 32, m: 40 } as const;

export function Avatar({ name, src, size = 'm', className }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <span className={clsx(styles.avatar, styles[size], className)}>
      {src ? (
        <Image
          src={src}
          alt=""
          width={PIXELS[size]}
          height={PIXELS[size]}
          className={styles.image}
          referrerPolicy="no-referrer"
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
      <span className={styles.srOnly}>{name}</span>
    </span>
  );
}
