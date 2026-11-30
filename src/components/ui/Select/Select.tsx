import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { FormField, fieldDescribedBy, fieldStyles, type FieldMeta } from '../FormField';
import styles from './styles.module.css';

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<ComponentProps<'select'>, 'name' | 'children'> &
  Omit<FieldMeta, 'counter'> & {
    name: string;
    options: readonly SelectOption[];
    placeholder?: string;
  };

// Native <select>: best UX on mobile (system picker).
export function Select({
  name,
  id,
  label,
  hint,
  error,
  required,
  options,
  placeholder,
  className,
  ...rest
}: SelectProps) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FormField
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      <div className={styles.wrapper}>
        <select
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldDescribedBy(fieldId, { error, hint })}
          className={clsx(fieldStyles.control, styles.select)}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </div>
    </FormField>
  );
}
