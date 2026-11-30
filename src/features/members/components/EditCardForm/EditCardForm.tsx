'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { Suit } from '@/components/cards/suits';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useToast } from '@/components/ui/Toast';
import { updateMyMember } from '../../actions';
import { memberCardSchema, type MemberCardFormValues, type MemberCardValues } from '../../schemas';
import { MemberCardForm } from '../MemberCardForm';
import styles from './styles.module.css';

type EditCardFormProps = {
  groupId: string;
  suit: Suit;
  defaults: MemberCardFormValues;
  /** After the draw the name can no longer change (hints still can). */
  nameLocked: boolean;
};

export function EditCardForm({ groupId, suit, defaults, nameLocked }: EditCardFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<MemberCardFormValues, unknown, MemberCardValues>({
    resolver: zodResolver(memberCardSchema),
    mode: 'onTouched',
    defaultValues: defaults,
  });

  const submit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await updateMyMember({ ...values, groupId });
      if (result.ok) {
        toast({ message: 'Tu carta se guardó', tone: 'success' });
        router.push(`/groups/${groupId}`);
      } else if (result.error.code === 'NAME_TAKEN') {
        form.setError('displayName', { message: result.error.message }, { shouldFocus: true });
      } else {
        setServerError(result.error.message);
      }
    });
  });

  return (
    <FormProvider {...form}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <MemberCardForm suit={suit} nameLocked={nameLocked} />
        {serverError && (
          <Banner tone="warning" icon={<TriangleAlert />}>
            {serverError}
          </Banner>
        )}
        <div className={styles.actions}>
          <ButtonLink href={`/groups/${groupId}`} variant="ghost">
            Cancelar
          </ButtonLink>
          <Button
            type="submit"
            className={styles.primary}
            loading={isPending}
            iconLeft={<Save aria-hidden="true" />}
          >
            Guardar mi carta
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
