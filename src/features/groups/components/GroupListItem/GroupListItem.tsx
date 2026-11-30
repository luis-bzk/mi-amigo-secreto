import clsx from 'clsx';
import Link from 'next/link';
import { CardBack } from '@/components/cards/CardBack';
import { Badge } from '@/components/ui/Badge';
import { summarizeGroup, type GroupSummary, type MyGroup } from '../../status';
import { GroupStatusLine } from '../GroupStatusLine';
import styles from './styles.module.css';

type GroupListItemProps = {
  group: MyGroup;
};

const BADGE_TONE: Record<GroupSummary['kind'], 'action' | 'outline' | 'muted'> = {
  reveal: 'action',
  open: 'outline',
  closed: 'muted',
  event: 'action',
  finished: 'muted',
};

export function GroupListItem({ group }: GroupListItemProps) {
  const summary = summarizeGroup(group);
  const drawn = summary.kind === 'reveal' || summary.kind === 'event';

  return (
    <Link
      href={`/groups/${group.id}`}
      className={clsx(styles.item, summary.kind === 'finished' && styles.finished)}
      data-surface="paper"
    >
      <span className={styles.thumb} aria-hidden="true">
        {drawn ? <CardBack /> : <span className={styles.count}>{group.memberCount}</span>}
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{group.name}</span>
        <GroupStatusLine summary={summary} />
      </span>
      <Badge tone={BADGE_TONE[summary.kind]}>{summary.badge}</Badge>
    </Link>
  );
}
