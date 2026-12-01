import { CalendarClock, Clock, Gift, Shuffle } from 'lucide-react';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { Banner } from '@/components/ui/Banner';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { homeBanners, type HomeBanner } from '../../home-banners';
import { getMyGroups } from '../../queries';
import styles from './styles.module.css';

const VIEW: Record<
  HomeBanner['kind'],
  { tone: 'accent' | 'warning' | 'info'; icon: ReactNode; cta: string }
> = {
  reveal: { tone: 'accent', icon: <Gift />, cta: 'Descubrir' },
  deadline: { tone: 'warning', icon: <Clock />, cta: 'Ver' },
  ready: { tone: 'info', icon: <Shuffle />, cta: 'Sortear' },
  event: { tone: 'info', icon: <CalendarClock />, cta: 'Ver' },
};

// Plain function (not a component): the text of each banner.
function messageFor(banner: HomeBanner): ReactNode {
  const name = <strong>«{banner.name}»</strong>;
  switch (banner.kind) {
    case 'reveal':
      return <>¡Descubre a tu amigo secreto en {name}!</>;
    case 'deadline':
      return (
        <>
          Las inscripciones de {name} cierran el <LocalDateTime iso={banner.deadline} />
        </>
      );
    case 'ready':
      return <>{name} está listo para el sorteo</>;
    case 'event':
      return (
        <>
          {name} es el <LocalDateTime iso={banner.eventAt} format="long" />. ¿Ya tienes el regalo?
        </>
      );
  }
}

// What needs my attention on Home (max 2). Reads the session: render inside <Suspense>.
export async function HomeBanners() {
  const groups = await getMyGroups();
  await connection();
  const banners = homeBanners(groups, new Date());
  if (banners.length === 0) return null;

  return (
    <div className={styles.banners}>
      {banners.map((banner) => {
        const view = VIEW[banner.kind];
        return (
          <Banner
            key={`${banner.kind}-${banner.groupId}`}
            tone={view.tone}
            icon={view.icon}
            action={
              <ButtonLink href={`/groups/${banner.groupId}`} size="s" variant="secondary">
                {view.cta}
              </ButtonLink>
            }
          >
            {messageFor(banner)}
          </Banner>
        );
      })}
    </div>
  );
}
