'use client';

import { Check } from 'lucide-react';
import { SizeIcon } from '@/features/members/components/SizeIcon';
import { SIZE_FIELDS, SIZE_INFO, toSizeFields, type SizeField } from '@/features/members/sizes';
import styles from './styles.module.css';

type SizeFieldsPickerProps = {
  value: SizeField[];
  onChange: (value: SizeField[]) => void;
};

// Organizer: which sizes every participant must give (clothes as gifts). None = no clothes.
export function SizeFieldsPicker({ value, onChange }: SizeFieldsPickerProps) {
  const toggle = (field: SizeField) =>
    onChange(
      toSizeFields(
        value.includes(field) ? value.filter((item) => item !== field) : [...value, field],
      ),
    );

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>¿Se puede regalar ropa?</legend>
      <p className={styles.hint}>
        Marca las tallas que debe indicar cada participante. Si no marcas ninguna, no se piden
        tallas.
      </p>
      <div className={styles.options}>
        {SIZE_FIELDS.map((field) => {
          const selected = value.includes(field);
          const { label, examples } = SIZE_INFO[field];
          return (
            <button
              key={field}
              type="button"
              aria-pressed={selected}
              className={styles.option}
              onClick={() => toggle(field)}
            >
              {selected && <Check className={styles.check} aria-hidden="true" />}
              <SizeIcon field={field} className={styles.icon} />
              <span className={styles.label}>{label}</span>
              <span className={styles.examples}>{examples}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
