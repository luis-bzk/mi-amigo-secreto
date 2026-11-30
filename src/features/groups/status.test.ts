import { describe, expect, it } from 'vitest';
import { effectiveStatus, sortGroups, summarizeGroup, type MyGroup } from './status';

const base: MyGroup = {
  id: 'g',
  name: 'Grupo',
  eventAt: '2026-12-24T20:00:00Z',
  joinDeadline: '2026-12-20T22:59:00Z',
  status: 'open',
  maxMembers: 10,
  memberCount: 4,
  isOwner: false,
  revealed: false,
};

describe('summarizeGroup', () => {
  it('open shows deadline and count', () => {
    expect(summarizeGroup(base)).toEqual({
      kind: 'open',
      badge: 'Abierto',
      deadline: base.joinDeadline,
      count: 4,
      max: 10,
    });
  });

  it('drawn and not revealed asks you to reveal', () => {
    expect(summarizeGroup({ ...base, status: 'drawn' }).kind).toBe('reveal');
  });

  it('drawn and revealed shows the event date', () => {
    expect(summarizeGroup({ ...base, status: 'drawn', revealed: true }).kind).toBe('event');
  });
});

describe('effectiveStatus', () => {
  const now = new Date('2026-12-10T12:00:00Z');
  it('open before the deadline stays open', () => {
    expect(effectiveStatus('open', '2026-12-20T00:00:00Z', now)).toBe('open');
  });
  it('open after the deadline counts as closed', () => {
    expect(effectiveStatus('open', '2026-12-01T00:00:00Z', now)).toBe('closed');
  });
  it('other statuses are unchanged', () => {
    expect(effectiveStatus('drawn', '2026-12-01T00:00:00Z', now)).toBe('drawn');
  });
});

describe('sortGroups', () => {
  it('puts groups that need action first, then by nearest event', () => {
    const groups: MyGroup[] = [
      { ...base, id: 'finished', status: 'finished' },
      { ...base, id: 'open-late', status: 'open', eventAt: '2026-12-30T20:00:00Z' },
      { ...base, id: 'event', status: 'drawn', revealed: true },
      { ...base, id: 'reveal', status: 'drawn' },
      { ...base, id: 'open-soon', status: 'open', eventAt: '2026-12-10T20:00:00Z' },
      { ...base, id: 'closed', status: 'closed' },
    ];
    expect(sortGroups(groups).map((group) => group.id)).toEqual([
      'reveal',
      'open-soon',
      'open-late',
      'closed',
      'event',
      'finished',
    ]);
  });
});
