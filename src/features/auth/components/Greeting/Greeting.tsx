import { getCurrentProfile } from '../../queries';
import styles from './styles.module.css';

// "Hola, Sofía". Reads the session: render it inside <Suspense>.
export async function Greeting() {
  const profile = await getCurrentProfile();
  const firstName = profile.fullName.split(' ')[0];
  return (
    <div className={styles.greeting}>
      <span className={styles.hello}>Hola,</span>
      <h1 className={styles.name}>{firstName}</h1>
    </div>
  );
}
