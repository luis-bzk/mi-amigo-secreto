'use client';

import { BookOpen, Coffee, Sprout } from 'lucide-react';
import { useState } from 'react';
import { Chip } from '@/components/ui/Chip';
import { DateTimeField } from '@/components/ui/DateTimeField';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import styles from './styles.module.css';

const CHIPS = [
  { id: 'plantas', label: 'Plantas', icon: <Sprout aria-hidden="true" /> },
  { id: 'cafe', label: 'Café', icon: <Coffee aria-hidden="true" /> },
  { id: 'lectura', label: 'Lectura', icon: <BookOpen aria-hidden="true" /> },
];

export function FormDemo() {
  const [hint, setHint] = useState('');
  const [maxMembers, setMaxMembers] = useState(10);
  const [selected, setSelected] = useState<string[]>(['cafe']);

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );

  return (
    <div className={styles.form}>
      <TextField
        name="displayName"
        label="Tu nombre"
        required
        hint="Así aparecerás en tu carta"
        defaultValue="Sofía"
      />
      <TextArea
        name="hint"
        label="Una pista para tu amigo secreto"
        required
        placeholder="Me encantan las plantas y el café de especialidad"
        value={hint}
        onChange={(event) => setHint(event.target.value)}
        counter={{ current: hint.length, max: 120 }}
      />
      <TextField
        name="avoid"
        label="Mejor evita…"
        error="Máximo 80 caracteres"
        defaultValue="Chocolate"
      />
      <Select
        name="clothingSize"
        label="Talla de ropa"
        placeholder="Elige una talla"
        options={['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((value) => ({ value, label: value }))}
      />
      <DateTimeField name="eventAt" label="Fecha y hora del evento" required />
      <Stepper
        name="maxMembers"
        label="Máximo de participantes"
        hint="Al completarse, las inscripciones se cierran solas"
        min={3}
        max={50}
        value={maxMembers}
        onChange={setMaxMembers}
      />
      <div className={styles.chips}>
        {CHIPS.map((chip) => (
          <Chip
            key={chip.id}
            icon={chip.icon}
            selected={selected.includes(chip.id)}
            onClick={() => toggle(chip.id)}
          >
            {chip.label}
          </Chip>
        ))}
        <Chip disabled>Deshabilitado</Chip>
      </div>
    </div>
  );
}
