'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Gift, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { MemberCardForm } from '@/features/members/components/MemberCardForm';
import { localInputToIso } from '@/lib/dates';
import { createGroup } from '../../actions';
import {
  CREATE_GROUP_STEPS,
  GROUP_LIMITS,
  createGroupFormSchema,
  type CreateGroupFormValues,
} from '../../schemas';
import { GroupDetailsStep } from '../GroupDetailsStep';
import { GroupScheduleStep } from '../GroupScheduleStep';
import { WizardProgress } from '../WizardProgress';
import styles from './styles.module.css';

type CreateGroupWizardProps = {
  defaultDisplayName: string;
};

type FormOutput = z.output<typeof createGroupFormSchema>;

const LAST_STEP = CREATE_GROUP_STEPS.length - 1;

export function CreateGroupWizard({ defaultDisplayName }: CreateGroupWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateGroupFormValues, unknown, FormOutput>({
    resolver: zodResolver(createGroupFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      description: '',
      location: '',
      eventAt: '',
      joinDeadline: '',
      currency: 'EUR',
      maxMembers: GROUP_LIMITS.members.default,
      sizeFields: [],
      displayName: defaultDisplayName,
      hint: '',
      interests: [],
      avoid: '',
      clothingSize: '',
      bottomSize: '',
      shoeSize: '',
    },
  });
  // The card step asks only for the sizes chosen on the dates step.
  const sizeFields = useWatch({ control: form.control, name: 'sizeFields' }) ?? [];

  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const goNext = async () => {
    const valid = await form.trigger([...CREATE_GROUP_STEPS[step].fields]);
    if (valid) goTo(step + 1);
  };

  const submit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await createGroup({
        ...values,
        eventAt: localInputToIso(values.eventAt) ?? '',
        joinDeadline: localInputToIso(values.joinDeadline) ?? '',
      });
      if (result.ok) {
        router.push(`/groups/${result.data.groupId}?created=1`);
      } else {
        setServerError(result.error.message);
      }
    });
  });

  // Enter on intermediate steps moves forward instead of submitting.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (step < LAST_STEP) {
      event.preventDefault();
      void goNext();
      return;
    }
    void submit(event);
  };

  return (
    <FormProvider {...form}>
      <form className={styles.wizard} onSubmit={onSubmit} noValidate>
        <WizardProgress
          step={step}
          total={CREATE_GROUP_STEPS.length}
          title={CREATE_GROUP_STEPS[step].title}
        />

        {step === 0 && <GroupDetailsStep />}
        {step === 1 && <GroupScheduleStep />}
        {step === 2 && (
          <>
            <p className={styles.note}>
              Tú también participas en el sorteo. Esta es tu carta para tu amigo secreto.
            </p>
            <MemberCardForm sizeFields={sizeFields} />
          </>
        )}

        {serverError && (
          <Banner tone="warning" icon={<TriangleAlert />}>
            {serverError}
          </Banner>
        )}

        <div className={styles.nav}>
          {step > 0 && (
            <Button
              variant="ghost"
              onClick={() => goTo(step - 1)}
              disabled={isPending}
              iconLeft={<ArrowLeft aria-hidden="true" />}
            >
              Atrás
            </Button>
          )}
          {step < LAST_STEP ? (
            <Button type="submit" className={styles.primary}>
              Siguiente <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="submit"
              className={styles.primary}
              loading={isPending}
              iconLeft={<Gift aria-hidden="true" />}
            >
              Crear grupo
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
