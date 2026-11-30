import { CheckCircle2, Clock, Lock, TriangleAlert, Users } from 'lucide-react';
import { Banner } from '@/components/ui/Banner';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import type { RoomBanner } from '../../banner';

type RoomStatusBannerProps = {
  banner: RoomBanner;
};

export function RoomStatusBanner({ banner }: RoomStatusBannerProps) {
  if (!banner) return null;
  switch (banner.kind) {
    case 'open':
      return (
        <Banner icon={<Clock />}>
          El sorteo aún no empieza ·{' '}
          <strong>
            {banner.count} de {banner.max}
          </strong>{' '}
          en la mesa
        </Banner>
      );
    case 'closingSoon':
      return (
        <Banner tone="warning" icon={<TriangleAlert />}>
          Las inscripciones cierran el <LocalDateTime iso={banner.deadline} /> ·{' '}
          <strong>
            {banner.count} de {banner.max}
          </strong>
        </Banner>
      );
    case 'full':
      return <Banner icon={<CheckCircle2 />}>¡Mesa completa! Esperando el sorteo</Banner>;
    case 'needMembers':
      return (
        <Banner tone="warning" icon={<Users />}>
          Hacen falta al menos 3 participantes para sortear (faltan {banner.missing}).
        </Banner>
      );
    case 'closed':
      return <Banner icon={<Lock />}>Inscripciones cerradas · esperando el sorteo</Banner>;
  }
}
