'use client';

import { Chip } from '@/components/ui/Chip';
import { INTEREST_IDS, INTERESTS, MAX_INTERESTS, type InterestId } from '../../interests';
import styles from './styles.module.css';

type InterestPickerProps = {
  value: InterestId[];
  onChange: (value: InterestId[]) => void;
  error?: string;
};

// Controlled chip group (use with react-hook-form <Controller>). Max 5 selected.
export function InterestPicker({ value, onChange, error }: InterestPickerProps) {
  const isFull = value.length >= MAX_INTERESTS;

  const toggle = (id: InterestId) =>
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>
        Intereses{' '}
        <span className={styles.count}>
          {value.length}/{MAX_INTERESTS}
        </span>
      </legend>
      <p className={styles.hint}>Elige hasta 5. Ayudan a tu amigo secreto a acertar.</p>
      <div className={styles.chips}>
        {INTEREST_IDS.map((id) => {
          const { label, icon: Icon } = INTERESTS[id];
          const selected = value.includes(id);
          return (
            <Chip
              key={id}
              selected={selected}
              disabled={!selected && isFull}
              onClick={() => toggle(id)}
              icon={<Icon aria-hidden="true" />}
            >
              {label}
            </Chip>
          );
        })}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
