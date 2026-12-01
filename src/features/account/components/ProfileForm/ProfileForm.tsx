'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { updateProfile } from '../../actions';
import {
  PROFILE_LIMITS,
  profileSchema,
  type ProfileFormValues,
  type ProfileValues,
} from '../../schemas';
import styles from './styles.module.css';

export function ProfileForm({ fullName }: { fullName: string }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const form = useForm<ProfileFormValues, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: { fullName },
  });
  const { errors, isDirty } = form.formState;

  const submit = form.handleSubmit((values) =>
    startTransition(async () => {
      const result = await updateProfile(values);
      if (!result.ok) {
        form.setError('fullName', { message: result.error.message });
        return;
      }
      form.reset(values);
      toast({ message: 'Nombre guardado', tone: 'success' });
      router.refresh();
    }),
  );

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        label="Nombre por defecto"
        hint="Se propone al unirte a un grupo. No cambia las cartas que ya tienes."
        maxLength={PROFILE_LIMITS.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...form.register('fullName')}
      />
      <Button
        type="submit"
        variant="secondary"
        size="s"
        loading={isPending}
        disabled={!isDirty}
        iconLeft={<Save aria-hidden="true" />}
      >
        Guardar nombre
      </Button>
    </form>
  );
}
