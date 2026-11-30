'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Home, TriangleAlert } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { MemberCardForm } from '@/features/members/components/MemberCardForm';
import {
  memberCardSchema,
  type MemberCardFormValues,
  type MemberCardValues,
} from '@/features/members/schemas';
import { useJoinGroup, type JoinTarget } from '../../hooks/useJoinGroup';
import styles from './styles.module.css';

type JoinCardStepProps = {
  target: JoinTarget;
  defaultDisplayName: string;
};

// Step B of joining: "Tu carta". Nobody is a member until this is submitted.
export function JoinCardStep({ target, defaultDisplayName }: JoinCardStepProps) {
  const form = useForm<MemberCardFormValues, unknown, MemberCardValues>({
    resolver: zodResolver(memberCardSchema),
    mode: 'onTouched',
    defaultValues: {
      displayName: defaultDisplayName,
      hint: '',
      interests: [],
      avoid: '',
      clothingSize: '',
      shoeSize: '',
    },
  });
  const { submit, isPending, error } = useJoinGroup(form, target);

  return (
    <FormProvider {...form}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <MemberCardForm />
        {error && (
          <Banner tone="warning" icon={<TriangleAlert />}>
            {error.message}
          </Banner>
        )}
        {error?.blocking ? (
          <ButtonLink href="/" variant="secondary" fullWidth iconLeft={<Home aria-hidden="true" />}>
            Volver a Home
          </ButtonLink>
        ) : (
          <Button type="submit" fullWidth loading={isPending}>
            Unirme a la mesa
          </Button>
        )}
      </form>
    </FormProvider>
  );
}
