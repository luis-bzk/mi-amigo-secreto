'use client';

import { Minus, Plus } from 'lucide-react';
import { FormField, fieldDescribedBy, type FieldMeta } from '../FormField';
import styles from './styles.module.css';

type StepperProps = Omit<FieldMeta, 'counter'> & {
  name: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  id?: string;
};

// Controlled number picker. With react-hook-form, use it inside <Controller>.
export function Stepper({
  name,
  id,
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  hint,
  error,
  required,
}: StepperProps) {
  const fieldId = id ?? `field-${name}`;
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  return (
    <FormField id={fieldId} label={label} hint={hint} error={error} required={required}>
      <div className={styles.stepper}>
        <button
          type="button"
          className={styles.button}
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Restar ${step}`}
        >
          <Minus aria-hidden="true" />
        </button>
        <input
          id={fieldId}
          name={name}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(clamp(Number(event.target.value) || min))}
          aria-describedby={fieldDescribedBy(fieldId, { error, hint })}
          className={styles.input}
        />
        <button
          type="button"
          className={styles.button}
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Sumar ${step}`}
        >
          <Plus aria-hidden="true" />
        </button>
      </div>
    </FormField>
  );
}
