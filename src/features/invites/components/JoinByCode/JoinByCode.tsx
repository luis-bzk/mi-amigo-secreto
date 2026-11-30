'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { previewByCode } from '../../actions';
import { CODE_LENGTH, formatCode, sanitizeCodeInput } from '../../code';
import type { InviteGroup } from '../../types';
import { JoinFlowModal } from '../JoinFlowModal';
import { reasonMessage } from './reasonMessage';
import styles from './styles.module.css';

type JoinByCodeProps = {
  defaultDisplayName: string;
};

export function JoinByCode({ defaultDisplayName }: JoinByCodeProps) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [group, setGroup] = useState<InviteGroup | null>(null);
  const [isPending, startTransition] = useTransition();

  const lookup = (value: string) => {
    setMessage(null);
    startTransition(async () => {
      const result = await previewByCode(value);
      if (!result.ok) {
        setMessage(result.error.message);
        return;
      }
      const preview = result.data;
      if (preview.reason === 'ok') setGroup(preview.group);
      else if (preview.reason === 'already_member') router.push(`/groups/${preview.group.id}`);
      else setMessage(reasonMessage(preview));
    });
  };

  const onChange = (raw: string) => {
    const next = sanitizeCodeInput(raw);
    setCode(next);
    // Auto-search as soon as the 8th character arrives (typing or pasting).
    if (next.length === CODE_LENGTH && code.length < CODE_LENGTH) lookup(next);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.length === CODE_LENGTH) lookup(code);
    else setMessage('El código tiene 8 caracteres, por ejemplo K7MP-Q2XA.');
  };

  return (
    <>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <TextField
          name="code"
          label="Código del grupo"
          hint="Te lo pasó quien organiza. No importan mayúsculas ni guiones."
          error={message ?? undefined}
          value={formatCode(code)}
          onChange={(event) => onChange(event.target.value)}
          placeholder="K7MP-Q2XA"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={CODE_LENGTH + 1}
          className={styles.field}
          autoFocus
        />
        <Button
          type="submit"
          fullWidth
          loading={isPending}
          iconLeft={<Search aria-hidden="true" />}
        >
          Buscar grupo
        </Button>
      </form>

      {group && (
        <JoinFlowModal
          group={group}
          target={{ code }}
          defaultDisplayName={defaultDisplayName}
          onCancel={() => router.push('/')}
        />
      )}
    </>
  );
}
