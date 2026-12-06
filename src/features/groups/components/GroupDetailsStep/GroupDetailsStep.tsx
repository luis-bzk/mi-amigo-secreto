'use client';

import { useFormContext, useWatch, useFormState } from 'react-hook-form';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { GROUP_LIMITS, type CreateGroupFormValues } from '../../schemas';
import styles from './styles.module.css';

export function GroupDetailsStep() {
  const { register, control } = useFormContext<CreateGroupFormValues>();
  // useFormState (not formState from the context): react-hook-form mutates formState.errors in
  // place and the React Compiler would keep a render without the new error messages.
  const { errors } = useFormState({ control });
  const description = useWatch({ control, name: 'description' }) ?? '';

  return (
    <div className={styles.step}>
      <TextField
        label="Nombre del grupo"
        required
        placeholder="Navidad Oficina"
        maxLength={GROUP_LIMITS.name.max}
        error={errors.name?.message}
        autoFocus
        {...register('name')}
      />
      <TextArea
        label="Descripción o normas"
        placeholder="Nada de bromas pesadas, ¡que sea algo útil!"
        maxLength={GROUP_LIMITS.description}
        counter={{ current: description.length, max: GROUP_LIMITS.description }}
        error={errors.description?.message}
        {...register('description')}
      />
      <TextField
        label="Lugar"
        placeholder="Restaurante La Encina"
        maxLength={GROUP_LIMITS.location}
        error={errors.location?.message}
        {...register('location')}
      />
    </div>
  );
}
