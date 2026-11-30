import type { InvitePreview } from '../../types';

// Inline message under the code field for every non-joinable result.
export function reasonMessage(preview: InvitePreview): string | null {
  switch (preview.reason) {
    case 'invalid':
      return 'No encontramos ningún grupo con ese código. Revísalo e inténtalo de nuevo.';
    case 'banned':
      return `No puedes unirte a «${preview.group.name}».`;
    case 'closed':
      return `Las inscripciones de «${preview.group.name}» están cerradas.`;
    case 'full':
      return `«${preview.group.name}» ya está completo.`;
    default:
      return null;
  }
}
