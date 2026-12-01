import { describe, expect, it } from 'vitest';
import { homeBanners } from './home-banners';
import type { MyGroup } from './status';

const now = new Date('2026-12-20T12:00:00Z');
const inHours = (hours: number) => new Date(now.getTime() + hours * 3600 * 1000).toISOString();

const group = (overrides: Partial<MyGroup>): MyGroup => ({
  id: overrides.name ?? 'g',
  name: 'Grupo',
  eventAt: inHours(24 * 10),
  joinDeadline: inHours(24 * 5),
  status: 'open',
  maxMembers: 10,
  memberCount: 4,
  isOwner: false,
  revealed: false,
  ...overrides,
});

describe('homeBanners', () => {
  it('puts "discover your friend" first and shows at most 2', () => {
    const banners = homeBanners(
      [
        group({ name: 'Ofi', isOwner: true, joinDeadline: inHours(20) }),
        group({ name: 'Familia', status: 'drawn' }),
        group({ name: 'Amigos', status: 'closed', isOwner: true }),
      ],
      now,
    );
    expect(banners.map((banner) => banner.kind)).toEqual(['reveal', 'deadline']);
  });

  it('only warns the owner about deadlines and ready groups', () => {
    expect(
      homeBanners(
        [group({ joinDeadline: inHours(20) }), group({ status: 'closed', memberCount: 5 })],
        now,
      ),
    ).toEqual([]);
  });

  it('needs 3 people for "ready" and an event in less than 3 days', () => {
    expect(homeBanners([group({ status: 'closed', isOwner: true, memberCount: 2 })], now)).toEqual(
      [],
    );
    const [banner] = homeBanners(
      [group({ name: 'Cena', status: 'drawn', revealed: true, eventAt: inHours(48) })],
      now,
    );
    expect(banner).toMatchObject({ kind: 'event', name: 'Cena' });
  });

  it('ignores deadlines already past or far away', () => {
    expect(homeBanners([group({ isOwner: true, joinDeadline: inHours(-1) })], now)).toEqual([]);
    expect(homeBanners([group({ isOwner: true, joinDeadline: inHours(60) })], now)).toEqual([]);
  });
});
