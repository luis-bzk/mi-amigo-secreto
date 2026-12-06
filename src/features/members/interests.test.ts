import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTEREST_IDS, INTERESTS } from './interests';

// Guard: the client list must stay in sync with the database check constraint.
// The constraint is redefined by later migrations: the LAST one that defines it wins.
describe('INTEREST_IDS', () => {
  it('matches the group_members.interests check constraint', () => {
    const dir = join(process.cwd(), 'supabase', 'migrations');
    const blocks = readdirSync(dir)
      .filter((file) => file.endsWith('.sql'))
      .sort()
      .flatMap((file) => [
        ...readFileSync(join(dir, file), 'utf8').matchAll(
          /interests <@ array\[([\s\S]*?)\]::text\[\]/g,
        ),
      ]);
    const block = blocks.at(-1);
    expect(block).toBeDefined();
    const dbIds = [...block![1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
    expect([...INTEREST_IDS].sort()).toEqual(dbIds.sort());
  });

  it('has a label and an icon for every interest', () => {
    for (const id of INTEREST_IDS) {
      expect(INTERESTS[id].label.length, id).toBeGreaterThan(0);
      expect(INTERESTS[id].icon, id).toBeDefined();
    }
  });
});
