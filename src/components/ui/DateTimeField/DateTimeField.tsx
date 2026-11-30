import type { ComponentProps } from 'react';
import { TextField } from '../TextField';
import type { FieldMeta } from '../FormField';

type DateTimeFieldProps = Omit<ComponentProps<'input'>, 'name' | 'type'> &
  Omit<FieldMeta, 'counter'> & {
    name: string;
  };

// Native datetime-local picker. The value has no time zone: convert it with
// new Date(value).toISOString() in the client before sending it (see src/lib/dates.ts).
export function DateTimeField(props: DateTimeFieldProps) {
  return <TextField type="datetime-local" {...props} />;
}
