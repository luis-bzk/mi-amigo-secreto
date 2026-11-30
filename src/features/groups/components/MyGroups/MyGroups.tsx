import { CardBack } from '@/components/cards/CardBack';
import { EmptyState } from '@/components/ui/EmptyState';
import { getMyGroups } from '../../queries';
import { GroupListItem } from '../GroupListItem';
import styles from './styles.module.css';

// Reads the session: render it inside <Suspense>.
export async function MyGroups() {
  const groups = await getMyGroups();

  if (groups.length === 0) {
    return (
      <EmptyState
        illustration={<CardBack />}
        title="Aún no estás en ningún grupo"
        description="Crea uno para tu familia, amigos u oficina, o únete con el código que te pasaron."
      />
    );
  }

  return (
    <section className={styles.section} aria-labelledby="my-groups-title">
      <h2 id="my-groups-title" className={styles.title}>
        Mis grupos
      </h2>
      <ul className={styles.list}>
        {groups.map((group) => (
          <li key={group.id}>
            <GroupListItem group={group} />
          </li>
        ))}
      </ul>
    </section>
  );
}
