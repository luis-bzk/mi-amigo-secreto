'use client';

import { Controller, useFormContext, useWatch, useFormState } from 'react-hook-form';
import type { Suit } from '@/components/cards/suits';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { MEMBER_LIMITS, type MemberCardFormValues } from '../../schemas';
import type { SizeField } from '../../sizes';
import { CardPreview } from '../CardPreview';
import { InterestPicker } from '../InterestPicker';
import { SizeFields } from '../SizeFields';
import styles from './styles.module.css';

type MemberCardFormProps = {
  suit?: Suit;
  /** After the draw the name can no longer change. */
  nameLocked?: boolean;
  /** Sizes the organizer asked for (each one required). Empty: no sizes at all. */
  sizeFields?: readonly SizeField[];
};

// "Your card" fields. Must be rendered inside a react-hook-form <FormProvider>
// whose values include MemberCardFormValues (create group, join group, edit card).
export function MemberCardForm({ suit, nameLocked = false, sizeFields = [] }: MemberCardFormProps) {
  const { register, control } = useFormContext<MemberCardFormValues>();
  // useFormState (not formState from the context): react-hook-form mutates formState.errors in
  // place and the React Compiler would keep a render without the new error messages.
  const { errors } = useFormState({ control });
  const hint = useWatch({ control, name: 'hint' }) ?? '';

  return (
    <div className={styles.form}>
      <CardPreview suit={suit} />

      <TextField
        label="Tu nombre"
        required
        hint={
          nameLocked ? 'Ya no se puede cambiar: el sorteo está hecho' : 'Así aparecerás en tu carta'
        }
        error={errors.displayName?.message}
        maxLength={MEMBER_LIMITS.displayName.max}
        autoComplete="given-name"
        // readOnly (not disabled): react-hook-form submits disabled fields as undefined.
        readOnly={nameLocked}
        aria-readonly={nameLocked || undefined}
        {...register('displayName')}
      />

      <TextArea
        label="Una pista para tu amigo secreto"
        required
        placeholder="Me encantan las plantas y el café de especialidad"
        counter={{ current: hint.length, max: MEMBER_LIMITS.hint.max }}
        error={errors.hint?.message}
        maxLength={MEMBER_LIMITS.hint.max}
        {...register('hint')}
      />

      <Controller
        control={control}
        name="interests"
        render={({ field, fieldState }) => (
          <InterestPicker
            value={field.value ?? []}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <TextField
        label="Mejor evita…"
        hint="Algo que no te guste o no puedas usar"
        error={errors.avoid?.message}
        maxLength={MEMBER_LIMITS.avoid}
        {...register('avoid')}
      />

      <SizeFields fields={sizeFields} />
    </div>
  );
}
