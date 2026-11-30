import { Gift } from 'lucide-react';
import { Deck } from '@/components/cards/Deck';
import { Banner } from '@/components/ui/Banner';
import styles from './styles.module.css';

// TEMPORARY: drawn/finished groups. Phases 09–10 bring the shuffle and the reveal.
export function DrawnPlaceholder({ finished }: { finished: boolean }) {
  return (
    <div className={styles.wrapper}>
      <Banner tone="accent" icon={<Gift />}>
        {finished
          ? '¡El evento ya pasó! Esperamos que hayas acertado con el regalo.'
          : 'El sorteo ya se hizo. Muy pronto podrás sacar tu carta.'}
      </Banner>
      <div className={styles.deck}>
        <Deck />
      </div>
    </div>
  );
}
