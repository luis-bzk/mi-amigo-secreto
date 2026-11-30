import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { FormField, fieldDescribedBy, fieldStyles, type FieldMeta } from '../FormField';

type TextFieldProps = Omit<ComponentProps<'input'>, 'name'> &
  FieldMeta & {
    name: string;
  };

// Works with react-hook-form: {...register('name')} passes name, ref and handlers.
export function TextField({
  name,
  id,
  label,
  hint,
  error,
  counter,
  required,
  className,
  type = 'text',
  ...rest
}: TextFieldProps) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FormField
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      counter={counter}
      required={required}
      className={className}
    >
      <input
        id={fieldId}
        name={name}
        type={type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(fieldId, { error, hint })}
        className={clsx(fieldStyles.control)}
        {...rest}
      />
    </FormField>
  );
}
