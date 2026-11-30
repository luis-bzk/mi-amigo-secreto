'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { DateTimeField } from '@/components/ui/DateTimeField';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import { TextField } from '@/components/ui/TextField';
import { suggestedDeadline } from '@/lib/dates';
import { CURRENCIES, GROUP_LIMITS, type CreateGroupFormValues } from '../../schemas';
import styles from './styles.module.css';

const CURRENCY_OPTIONS = CURRENCIES.map((code) => ({ value: code, label: code }));

// '' -> undefined, otherwise a number (NaN is rejected by the schema with a message).
const toOptionalNumber = (value: unknown) =>
  value === '' || value == null ? undefined : Number(value);

type GroupScheduleStepProps = {
  /** Create: suggest a deadline from the event date. Edit: never overwrite the saved one. */
  suggestDeadline?: boolean;
  /** Edit: the max cannot go below the people already at the table. */
  minMembers?: number;
};

export function GroupScheduleStep({
  suggestDeadline = true,
  minMembers = GROUP_LIMITS.members.min,
}: GroupScheduleStepProps) {
  const {
    register,
    control,
    setValue,
    getFieldState,
    formState: { errors },
  } = useFormContext<CreateGroupFormValues>();

  const eventField = register('eventAt', {
    // Suggest a deadline while the user has not chosen one.
    onChange: (event: { target: { value: string } }) => {
      if (!suggestDeadline || getFieldState('joinDeadline').isDirty) return;
      setValue('joinDeadline', suggestedDeadline(event.target.value), { shouldValidate: false });
    },
  });

  return (
    <div className={styles.step}>
      <DateTimeField
        label="Fecha y hora del evento"
        required
        error={errors.eventAt?.message}
        {...eventField}
      />
      <DateTimeField
        label="Fecha límite para unirse"
        required
        hint="Después de esta fecha nadie más podrá entrar"
        error={errors.joinDeadline?.message}
        {...register('joinDeadline')}
      />

      <fieldset className={styles.budget}>
        <legend className={styles.legend}>Presupuesto (opcional)</legend>
        <div className={styles.budgetRow}>
          <TextField
            label="Mínimo"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            error={errors.budgetMin?.message}
            {...register('budgetMin', { setValueAs: toOptionalNumber })}
          />
          <TextField
            label="Máximo"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            error={errors.budgetMax?.message}
            {...register('budgetMax', { setValueAs: toOptionalNumber })}
          />
          <Select label="Moneda" options={CURRENCY_OPTIONS} {...register('currency')} />
        </div>
      </fieldset>

      <Controller
        control={control}
        name="maxMembers"
        render={({ field, fieldState }) => (
          <Stepper
            name={field.name}
            label="Máximo de participantes"
            required
            hint="Tú cuentas como participante. Al completarse, las inscripciones se cierran solas."
            min={Math.max(GROUP_LIMITS.members.min, minMembers)}
            max={GROUP_LIMITS.members.max}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
    </div>
  );
}
