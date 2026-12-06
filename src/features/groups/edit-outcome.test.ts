import { describe, expect, it } from 'vitest';
import { editOutcome, isClosedByHand } from './edit-outcome';

const DEADLINE = '2026-12-20T22:59:00.000Z';

describe('editOutcome', () => {
  it('announces the reopening when a closed group comes back open', () => {
    expect(editOutcome({ status: 'closed', closedReason: 'deadline' }, 'open', DEADLINE)).toEqual({
      kind: 'reopened',
      deadline: DEADLINE,
    });
    // Open in the DB but past its deadline (cron not run yet) counts as closed too.
    expect(editOutcome({ status: 'closed', closedReason: null }, 'open', DEADLINE).kind).toBe(
      'reopened',
    );
    expect(editOutcome({ status: 'closed', closedReason: 'full' }, 'open', DEADLINE).kind).toBe(
      'reopened',
    );
  });

  it('reminds to use the button when it was closed by hand', () => {
    expect(editOutcome({ status: 'closed', closedReason: 'manual' }, 'closed', DEADLINE)).toEqual({
      kind: 'stillClosedManual',
    });
  });

  it('is a plain save otherwise', () => {
    expect(editOutcome({ status: 'open', closedReason: null }, 'open', DEADLINE).kind).toBe(
      'saved',
    );
    expect(
      editOutcome({ status: 'closed', closedReason: 'deadline' }, 'closed', DEADLINE).kind,
    ).toBe('saved');
  });
});

describe('isClosedByHand', () => {
  it('is only true for a manual close', () => {
    expect(isClosedByHand({ status: 'closed', closedReason: 'manual' })).toBe(true);
    expect(isClosedByHand({ status: 'closed', closedReason: 'deadline' })).toBe(false);
    expect(isClosedByHand({ status: 'open', closedReason: null })).toBe(false);
  });
});
