'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { describeNotification } from '../../messages';
import { relativeTime } from '../../time';
import type { AppNotification } from '../../types';
import styles from './styles.module.css';

type NotificationItemProps = {
  notification: AppNotification;
  now: Date;
};

export function NotificationItem({ notification, now }: NotificationItemProps) {
  const {
    title,
    href,
    icon: Icon,
  } = describeNotification(notification.type, notification.payload, notification.groupId);
  const unread = !notification.readAt;
  const content = (
    <>
      <span className={styles.icon} aria-hidden="true">
        <Icon />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <time className={styles.time} dateTime={notification.createdAt}>
          {relativeTime(notification.createdAt, now)}
        </time>
      </span>
      {unread && <span className={styles.dot} aria-label="Sin leer" />}
    </>
  );

  return href ? (
    <Link href={href} className={clsx(styles.item, styles.link)}>
      {content}
    </Link>
  ) : (
    <div className={styles.item}>{content}</div>
  );
}
