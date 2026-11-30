'use client';

import { RotateCcw } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { EmptyState } from '@/components/ui/EmptyState';

export default function GroupError({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageContainer>
      <EmptyState
        title="No pudimos cargar el grupo"
        description="Puede ser un problema de conexión. Inténtalo de nuevo."
        action={
          <>
            <Button onClick={reset} iconLeft={<RotateCcw aria-hidden="true" />}>
              Reintentar
            </Button>
            <ButtonLink href="/" variant="secondary">
              Volver a mis grupos
            </ButtonLink>
          </>
        }
      />
    </PageContainer>
  );
}
