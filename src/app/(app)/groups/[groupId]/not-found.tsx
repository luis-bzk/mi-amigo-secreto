import { CircleSlash } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { EmptyState } from '@/components/ui/EmptyState';

// Same message whether the group does not exist or you are not part of it.
export default function GroupNotFound() {
  return (
    <PageContainer>
      <EmptyState
        illustration={<CircleSlash />}
        title="Este grupo no existe o ya no formas parte de él"
        action={
          <ButtonLink href="/" variant="secondary">
            Volver a mis grupos
          </ButtonLink>
        }
      />
    </PageContainer>
  );
}
