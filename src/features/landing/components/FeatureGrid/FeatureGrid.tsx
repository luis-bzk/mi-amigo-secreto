import {
  BellRing,
  Gift,
  Lightbulb,
  ShieldCheck,
  Smartphone,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { FEATURES } from '../../content';
import styles from './styles.module.css';

const ICONS: Record<(typeof FEATURES)[number]['id'], LucideIcon> = {
  fair: ShieldCheck,
  hints: Lightbulb,
  mobile: Smartphone,
  reminders: BellRing,
  groups: Users,
  free: Gift,
};

export function FeatureGrid() {
  return (
    <section className={styles.section} aria-labelledby="features-title">
      <h2 id="features-title" className={styles.title}>
        Todo lo que necesita tu intercambio de regalos
      </h2>
      <ul className={styles.grid}>
        {FEATURES.map((feature) => {
          const Icon = ICONS[feature.id];
          return (
            <li key={feature.id} className={styles.feature}>
              <span className={styles.icon} aria-hidden="true">
                <Icon />
              </span>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.text}>{feature.text}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
