import { Ban, CircleSlash, Home, Lock, Users } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import type { InvitePreview } from '../../types';
import styles from './styles.module.css';

type InviteStatusScreenProps = {
  /** Any non-joinable preview ('ok' and 'already_member' are handled before). */
  preview: InvitePreview;
};

// Why you cannot join. Same message for "does not exist" and "revoked" on purpose.
export function InviteStatusScreen({ preview }: InviteStatusScreenProps) {
  const { icon, title, body } = describe(preview);
  return (
    <section className={styles.screen}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.body}>{body}</p>
      <ButtonLink href="/" variant="secondary" fullWidth iconLeft={<Home aria-hidden="true" />}>
        Volver a Home
      </ButtonLink>
    </section>
  );
}

function describe(preview: InviteStatusScreenProps['preview']) {
  switch (preview.reason) {
    case 'banned':
      return {
        icon: <Ban />,
        title: 'No puedes unirte',
        body: `No puedes unirte a «${preview.group.name}».`,
      };
    case 'closed':
      return {
        icon: <Lock />,
        title: 'Inscripciones cerradas',
        body: (
          <>
            Las inscripciones de «{preview.group.name}» cerraron el{' '}
            <LocalDateTime iso={preview.group.joinDeadline} />, o el organizador ya las cerró.
          </>
        ),
      };
    case 'full':
      return {
        icon: <Users />,
        title: 'Mesa completa',
        body: `«${preview.group.name}» ya tiene a sus ${preview.group.maxMembers} participantes.`,
      };
    default:
      // 'invalid' (unknown or revoked: same message on purpose)
      return {
        icon: <CircleSlash />,
        title: 'Invitación no válida',
        body: 'Esta invitación no es válida o ya no existe. Pide a quien te invitó un enlace nuevo.',
      };
  }
}
