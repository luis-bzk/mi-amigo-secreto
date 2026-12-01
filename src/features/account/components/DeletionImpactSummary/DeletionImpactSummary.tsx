import { isEmptyImpact, type DeletionImpact } from '../../impact';
import styles from './styles.module.css';

const list = (names: string[]) => names.map((name) => `«${name}»`).join(', ');
const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

// The real consequences, before confirming.
export function DeletionImpactSummary({ impact }: { impact: DeletionImpact }) {
  return (
    <div className={styles.summary}>
      <p>Se borrarán tu perfil, tus cartas y tus notificaciones.</p>
      {isEmptyImpact(impact) ? (
        <p>No estás en ningún grupo.</p>
      ) : (
        <ul className={styles.list}>
          {impact.deleted.length > 0 && (
            <li>
              Se eliminarán{' '}
              <strong>
                {impact.deleted.length}{' '}
                {plural(impact.deleted.length, 'grupo que organizas', 'grupos que organizas')}
              </strong>
              : {list(impact.deleted)}. Avisaremos a sus participantes.
            </li>
          )}
          {impact.drawUndone.length > 0 && (
            <li>
              En{' '}
              <strong>
                {impact.drawUndone.length}{' '}
                {plural(impact.drawUndone.length, 'grupo ya sorteado', 'grupos ya sorteados')}
              </strong>{' '}
              se deshará el sorteo y el organizador tendrá que repetirlo: {list(impact.drawUndone)}.
            </li>
          )}
          {impact.left.length > 0 && (
            <li>
              Saldrás de{' '}
              <strong>
                {impact.left.length} {plural(impact.left.length, 'grupo', 'grupos')}
              </strong>
              : {list(impact.left)}.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
