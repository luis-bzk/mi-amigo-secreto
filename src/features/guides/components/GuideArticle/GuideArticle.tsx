import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { Guide } from '../../content';
import styles from './styles.module.css';

// One guide as a readable article: h1, intro, sections with h2.
export function GuideArticle({ guide }: { guide: Guide }) {
  return (
    <article className={styles.article}>
      <nav aria-label="Migas de pan" className={styles.breadcrumb}>
        <Link href="/guias">
          <ChevronLeft aria-hidden="true" />
          Guías
        </Link>
      </nav>
      <h1 className={styles.title}>{guide.title}</h1>
      <p className={styles.intro}>{guide.intro}</p>
      {guide.sections.map((section) => (
        <section key={section.heading} className={styles.section}>
          <h2 className={styles.heading}>{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          {section.list && (
            <ul className={styles.list}>
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className={styles.updated}>
        Actualizado el <time dateTime={guide.updated}>{formatUpdated(guide.updated)}</time>
      </p>
    </article>
  );
}

// Static date, same output on server and client: "1 de diciembre de 2026".
function formatUpdated(isoDate: string) {
  return new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
