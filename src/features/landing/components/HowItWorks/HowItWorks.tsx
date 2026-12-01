import { HOW_IT_WORKS } from '../../content';
import styles from './styles.module.css';

export function HowItWorks() {
  return (
    <section id="como-funciona" className={styles.section} aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        Cómo funciona el sorteo
      </h2>
      <ol className={styles.steps}>
        {HOW_IT_WORKS.map((step, index) => (
          <li key={step.title} className={styles.step} data-surface="paper">
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
