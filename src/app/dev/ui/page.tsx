import { BookOpen, Clock, Coffee, Gift, Plus, Sprout, TriangleAlert } from 'lucide-react';
import { notFound } from 'next/navigation';
import { CardBack } from '@/components/cards/CardBack';
import { Deck } from '@/components/cards/Deck';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { RevealedCard } from '@/components/cards/RevealedCard';
import { SuitIcon } from '@/components/cards/SuitIcon';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { FormDemo } from './_components/FormDemo';
import { InviteDemo } from './_components/InviteDemo';
import { RevealDemo } from './_components/RevealDemo';
import { RoomDemo } from './_components/RoomDemo';
import { ShuffleDemo } from './_components/ShuffleDemo';
import { OverlayDemo } from './_components/OverlayDemo';
import { ToastDemo } from './_components/ToastDemo';
import styles from './styles.module.css';

// Home-made Storybook: every UI piece in its variants. Development only.
export default function DevUiPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Design system</p>
        <h1 className={styles.title}>Mesa navideña</h1>
      </header>

      <section className={styles.section} data-testid="reveal-demo">
        <h2 className={styles.sectionTitle}>Revelado: sacar carta</h2>
        <RevealDemo />
      </section>

      <section className={styles.section} data-testid="shuffle-demo">
        <h2 className={styles.sectionTitle}>Sorteo: barajar</h2>
        <ShuffleDemo />
      </section>

      <section className={styles.section} data-testid="room-demo">
        <h2 className={styles.sectionTitle}>Sala (organizador)</h2>
        <RoomDemo />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Botones</h2>
        <div className={styles.stack}>
          <Button iconLeft={<Gift aria-hidden="true" />}>Iniciar sorteo</Button>
          <Button variant="secondary">Compartir código</Button>
          <Button variant="ghost">Ahora no</Button>
          <Button variant="danger">Expulsar del grupo</Button>
          <Button loading>Guardando</Button>
          <Button disabled>Deshabilitado</Button>
          <ButtonLink href="/dev/ui" variant="secondary" iconLeft={<Plus aria-hidden="true" />}>
            Enlace con aspecto de botón
          </ButtonLink>
          <div className={styles.row}>
            <Button size="s">Pequeño</Button>
            <Button size="s" variant="secondary">
              Pequeño
            </Button>
            <Spinner />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Banners y badges</h2>
        <div className={styles.stack}>
          <Banner icon={<Clock />}>
            El sorteo aún no empieza · <strong>9 de 50</strong> en la mesa
          </Banner>
          <Banner tone="warning" icon={<TriangleAlert />}>
            Las inscripciones cierran mañana
          </Banner>
          <Banner tone="accent" icon={<Gift />}>
            ¡Ya se hizo el sorteo en <strong>Familia García</strong>! Descubre a tu amigo secreto.
          </Banner>
          <div className={styles.row}>
            <Badge tone="action">Sorteado</Badge>
            <Badge>Abierto</Badge>
            <Badge tone="accent">Organiza</Badge>
            <Badge tone="muted">Finalizado</Badge>
            <Avatar name="Sofía" />
            <Avatar name="Marta" size="s" />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Formularios</h2>
        <FormDemo />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Modales, hojas y toasts</h2>
        <div className={styles.stack}>
          <OverlayDemo />
          <ToastDemo />
          <InviteDemo />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Cartas</h2>
        <div className={styles.cardGrid}>
          <PlayingCard name="Marta" suit="spade" />
          <PlayingCard name="Javier" suit="heart" />
          <PlayingCard name="Carmen" suit="diamond" />
          <PlayingCard name="Sofía" suit="heart" mine />
          <PlayingCard name="Maximiliano" suit="club" />
          <PlayingCard name="María José Fernández" suit="diamond" />
          <PlayingCard name="Luis Berrezueta" suit="spade" mine />
          <PlayingCard name="Bartolomé Esteban de la Fuente y Cordero" suit="club" />
          <PlayingCard name="Anastasia Wolkonsky-Pérez de los Ríos" suit="heart" />
        </div>
        <div className={styles.row}>
          <SuitIcon suit="heart" />
          <SuitIcon suit="diamond" />
          <SuitIcon suit="spade" />
          <SuitIcon suit="club" />
        </div>
        <div className={styles.cardSizes}>
          <div className={styles.cardTiny}>
            <PlayingCard name="Diego" suit="club" />
          </div>
          <div className={styles.cardTiny}>
            <CardBack />
          </div>
          <div className={styles.cardLarge}>
            <PlayingCard name="Lucía" suit="heart" />
          </div>
          <div className={styles.cardLarge}>
            <CardBack />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Baraja</h2>
        <div className={styles.deck}>
          <Deck count={4} />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Carta revelada</h2>
        <div className={styles.center}>
          <RevealedCard
            name="Lucía"
            suit="heart"
            hint="Me encantan las plantas y el café de especialidad"
            interests={[
              { id: 'plantas', label: 'Plantas', icon: <Sprout aria-hidden="true" /> },
              { id: 'cafe', label: 'Café', icon: <Coffee aria-hidden="true" /> },
              { id: 'lectura', label: 'Lectura', icon: <BookOpen aria-hidden="true" /> },
            ]}
            avoid="Chocolate"
            sizes={[
              { id: 'top', label: 'Superior', value: 'M' },
              { id: 'bottom', label: 'Inferior', value: '32' },
              { id: 'shoes', label: 'Calzado', value: '38' },
            ]}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Estado vacío</h2>
        <EmptyState
          illustration={<CardBack />}
          title="Aún no estás en ningún grupo"
          description="Crea uno o únete con el código que te pasaron."
          action={
            <>
              <Button>Crear grupo</Button>
              <Button variant="secondary">Unirme con código</Button>
            </>
          }
        />
      </section>
    </main>
  );
}
