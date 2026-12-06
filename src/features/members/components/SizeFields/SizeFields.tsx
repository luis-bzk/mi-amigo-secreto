'use client';

import { useFormContext, useFormState } from 'react-hook-form';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { CLOTHING_SIZES } from '../../interests';
import { MEMBER_LIMITS, type MemberCardFormValues } from '../../schemas';
import { SIZE_INFO, type SizeField } from '../../sizes';
import { SizeIcon } from '../SizeIcon';
import styles from './styles.module.css';

const TOP_OPTIONS = CLOTHING_SIZES.map((size) => ({ value: size, label: size }));

type SizeFieldsProps = {
  /** Only the sizes the organizer asked for (all of them required). */
  fields: readonly SizeField[];
};

// "Tus tallas": one row per size the group uses, with its drawing.
export function SizeFields({ fields }: SizeFieldsProps) {
  const { register, control } = useFormContext<MemberCardFormValues>();
  // useFormState subscribes to these fields and returns a fresh state on every change.
  // (Reading formState.errors from the context is not enough here: react-hook-form mutates
  // that object in place, so the React Compiler would keep the render without the errors.)
  const { errors } = useFormState({ control, name: ['clothingSize', 'bottomSize', 'shoeSize'] });
  if (fields.length === 0) return null;

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Tus tallas</legend>
      <p className={styles.hint}>El organizador pidió estas tallas por si te regalan ropa.</p>
      {fields.map((field) => {
        const { label, examples, formField, placeholder } = SIZE_INFO[field];
        const error = errors[formField]?.message;
        return (
          <div key={field} className={styles.row}>
            <SizeIcon field={field} className={styles.icon} />
            <div className={styles.input}>
              {field === 'top' ? (
                <Select
                  label={`${label} · ${examples}`}
                  required
                  placeholder="Elige"
                  options={TOP_OPTIONS}
                  error={error}
                  {...register('clothingSize')}
                />
              ) : (
                <TextField
                  label={`${label} · ${examples}`}
                  required
                  placeholder={placeholder}
                  inputMode={field === 'shoes' ? 'decimal' : 'text'}
                  maxLength={field === 'shoes' ? MEMBER_LIMITS.shoeSize : MEMBER_LIMITS.bottomSize}
                  error={error}
                  {...register(formField)}
                />
              )}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
