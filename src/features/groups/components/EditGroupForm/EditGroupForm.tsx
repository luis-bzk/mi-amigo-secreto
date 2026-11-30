'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useToast } from '@/components/ui/Toast';
import { dateToLocalInput, localInputToIso } from '@/lib/dates';
import type { RoomGroup } from '@/features/room/types';
import { updateGroup } from '../../actions';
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
    },
  });

  const submit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await updateGroup({
        ...values,
        groupId: group.id,
        eventAt: localInputToIso(values.eventAt) ?? '',
        joinDeadline: localInputToIso(values.joinDeadline) ?? '',
      });
      if (!result.ok) {
        setServerError(result.error.message);
        return;
      }
      toast({ message: 'Grupo actualizado', tone: 'success' });
      router.push(`/groups/${group.id}`);
    });
  });

  return (
    <FormProvider {...form}>
      <form className={styles.form} onSubmit={submit} noValidate>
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
