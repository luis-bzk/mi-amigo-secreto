import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { GUIDES } from '../../content';
import styles from './styles.module.css';

type GuideListProps = {
  title: string;
  /** Leave one guide out (the one being read). */
  excludeSlug?: string;
  /** Heading level: h2 on the landing, h1 on /guias. */
  as?: 'h1' | 'h2';
};

// Internal links to the guides: they help people AND tell Google these pages matter.
export function GuideList({ title, excludeSlug, as: Heading = 'h2' }: GuideListProps) {
  const guides = GUIDES.filter((guide) => guide.slug !== excludeSlug);
  return (
    <section className={styles.section} aria-labelledby="guides-title">
      <Heading id="guides-title" className={styles.title}>
        {title}
      </Heading>
      <ul className={styles.list}>
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guias/${guide.slug}`} className={styles.card} data-surface="paper">
              <span className={styles.cardTitle}>{guide.title}</span>
              <span className={styles.cardText}>{guide.description}</span>
              <span className={styles.more}>
                Leer guía <ArrowRight aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
