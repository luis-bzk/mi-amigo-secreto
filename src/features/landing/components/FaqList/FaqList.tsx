import { ChevronDown } from 'lucide-react';
import { FAQ } from '../../content';
import styles from './styles.module.css';

// Native <details>: works without JavaScript and the answers are in the HTML for crawlers.
export function FaqList() {
  return (
    <section className={styles.section} aria-labelledby="faq-title">
      <h2 id="faq-title" className={styles.title}>
        Preguntas frecuentes
      </h2>
      <div className={styles.list}>
        {FAQ.map((item) => (
          <details key={item.question} className={styles.item}>
            <summary className={styles.question}>
              <h3 className={styles.questionText}>{item.question}</h3>
              <ChevronDown className={styles.chevron} aria-hidden="true" />
            </summary>
            <p className={styles.answer}>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
