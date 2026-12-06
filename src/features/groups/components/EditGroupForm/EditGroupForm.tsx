'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Save, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useToast } from '@/components/ui/Toast';
import { dateToLocalInput, formatDate, localInputToIso } from '@/lib/dates';
import type { RoomGroup } from '@/features/room/types';
import { updateGroup } from '../../actions';
import { editOutcome, isClosedByHand } from '../../edit-outcome';
import { CURRENCIES, updateGroupFormSchema, type UpdateGroupFormValues } from '../../schemas';
import { GroupDetailsStep } from '../GroupDetailsStep';
import { GroupScheduleStep } from '../GroupScheduleStep';
import styles from './styles.module.css';

type EditGroupFormProps = {
  group: RoomGroup;
  memberCount: number;
};

type FormOutput = z.output<typeof updateGroupFormSchema>;

const asCurrency = (value: string) =>
  (CURRENCIES as readonly string[]).includes(value)
    ? (value as (typeof CURRENCIES)[number])
    : 'EUR';

// Dates are converted to the browser's zone: render it inside <ClientOnly>.
export function EditGroupForm({ group, memberCount }: EditGroupFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<UpdateGroupFormValues, unknown, FormOutput>({
    resolver: zodResolver(updateGroupFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: group.name,
      description: group.description ?? '',
      location: group.location ?? '',
      eventAt: dateToLocalInput(new Date(group.eventAt)),
      joinDeadline: dateToLocalInput(new Date(group.joinDeadline)),
      budgetMin: group.budgetMin ?? undefined,
      budgetMax: group.budgetMax ?? undefined,
      currency: asCurrency(group.currency),
      maxMembers: group.maxMembers,
      sizeFields: group.sizeFields,
    },
  });

  const closedByHand = isClosedByHand(group);

  const submit = form.handleSubmit((values) => {
    setServerError(null);
    const joinDeadline = localInputToIso(values.joinDeadline) ?? '';
    startTransition(async () => {
      const result = await updateGroup({
        ...values,
        groupId: group.id,
        eventAt: localInputToIso(values.eventAt) ?? '',
        joinDeadline,
      });
      if (!result.ok) {
        setServerError(result.error.message);
        return;
      }
      const outcome = editOutcome(group, result.data.status, joinDeadline);
      if (outcome.kind === 'reopened') {
        toast({
          message: `Inscripciones reabiertas hasta el ${formatDate(outcome.deadline, 'dateTime')}`,
          tone: 'success',
        });
      } else if (outcome.kind === 'stillClosedManual') {
        toast({
          message:
            'Cambios guardados. Las inscripciones siguen cerradas: reábrelas con «Reabrir inscripciones» en el menú del grupo.',
          tone: 'info',
          durationMs: 7000,
        });
      } else {
        toast({ message: 'Grupo actualizado', tone: 'success' });
      }
      router.push(`/groups/${group.id}`);
    });
  });

  return (
    <FormProvider {...form}>
      <form className={styles.form} onSubmit={submit} noValidate>
        {closedByHand && (
          <Banner tone="warning" icon={<Lock />}>
            Cerraste las inscripciones a mano. Cambiar la fecha límite no las reabre: usa{' '}
            <strong>«Reabrir inscripciones»</strong> en el menú del grupo.
          </Banner>
        )}
        <GroupDetailsStep />
        <GroupScheduleStep suggestDeadline={false} minMembers={memberCount} />
        {serverError && (
          <Banner tone="warning" icon={<TriangleAlert />}>
            {serverError}
          </Banner>
        )}
        <div className={styles.actions}>
          <ButtonLink href={`/groups/${group.id}`} variant="ghost">
            Cancelar
          </ButtonLink>
          <Button
            type="submit"
            className={styles.primary}
            loading={isPending}
            iconLeft={<Save aria-hidden="true" />}
          >
            Guardar cambios
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
