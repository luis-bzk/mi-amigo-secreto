import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { FormField, fieldDescribedBy, fieldStyles, type FieldMeta } from '../FormField';
import styles from './styles.module.css';

type TextAreaProps = Omit<ComponentProps<'textarea'>, 'name'> &
  FieldMeta & {
    name: string;
  };

export function TextArea({
  name,
  id,
  label,
  hint,
  error,
  counter,
  required,
  className,
  rows = 3,
  ...rest
}: TextAreaProps) {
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
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(fieldId, { error, hint })}
        className={clsx(fieldStyles.control, styles.textarea)}
        {...rest}
      />
    </FormField>
  );
}
