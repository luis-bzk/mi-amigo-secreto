import styles from './styles.module.css';

export function GroupListSkeleton() {
  return (
    <div className={styles.list} aria-busy="true" aria-label="Cargando tus grupos">
      <span className={styles.row} />
      <span className={styles.row} />
    </div>
  );
}
