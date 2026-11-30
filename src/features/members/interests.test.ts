import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTEREST_IDS } from './interests';

// Guard: the client list must stay in sync with the database check constraint.
describe('INTEREST_IDS', () => {
  it('matches the group_members.interests check constraint', () => {
    const dir = join(process.cwd(), 'supabase', 'migrations');
    const schema = readdirSync(dir)
      .filter((file) => file.endsWith('_schema.sql'))
      .map((file) => readFileSync(join(dir, file), 'utf8'))
      .join('\n');
    const block = schema.match(/interests <@ array\[([\s\S]*?)\]::text\[\]/);
    expect(block).not.toBeNull();
    const dbIds = [...block![1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
    expect([...INTEREST_IDS].sort()).toEqual(dbIds.sort());
  });
});
