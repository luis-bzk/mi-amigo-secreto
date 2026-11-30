'use client';

import { Controller, useFormContext, useWatch } from 'react-hook-form';
import type { Suit } from '@/components/cards/suits';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { CLOTHING_SIZES } from '../../interests';
import { MEMBER_LIMITS, type MemberCardFormValues } from '../../schemas';
import { CardPreview } from '../CardPreview';
import { InterestPicker } from '../InterestPicker';
import styles from './styles.module.css';

type MemberCardFormProps = {
  suit?: Suit;
  /** After the draw the name can no longer change. */
  nameLocked?: boolean;
};

const SIZE_OPTIONS = CLOTHING_SIZES.map((size) => ({ value: size, label: size }));

// "Your card" fields. Must be rendered inside a react-hook-form <FormProvider>
// whose values include MemberCardFormValues (create group, join group, edit card).
export function MemberCardForm({ suit, nameLocked = false }: MemberCardFormProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<MemberCardFormValues>();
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

      <div className={styles.sizes}>
        <Select
          label="Talla de ropa"
          placeholder="—"
          options={SIZE_OPTIONS}
          error={errors.clothingSize?.message}
          {...register('clothingSize')}
        />
        <TextField
          label="Talla de calzado"
          inputMode="decimal"
          error={errors.shoeSize?.message}
          maxLength={MEMBER_LIMITS.shoeSize}
          {...register('shoeSize')}
        />
      </div>
    </div>
  );
}
