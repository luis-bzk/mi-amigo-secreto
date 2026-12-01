import { describe, expect, it } from 'vitest';
import { describeNotification, type NotificationType } from './messages';

const GROUP = '11111111-1111-4111-8111-111111111111';
const ALL_TYPES: NotificationType[] = [
  'joined_group',
  'member_joined',
  'member_left',
  'kicked',
  'group_closed',
  'draw_done',
  'redraw_done',
  'draw_undone',
  'group_deleted',
  'event_reminder',
];

describe('describeNotification', () => {
  it('has a text for every type and never prints raw placeholders', () => {
    for (const type of ALL_TYPES) {
      const { title } = describeNotification(type, { group_name: 'Familia' }, GROUP);
      expect(title).toContain('«Familia»');
      expect(title).not.toMatch(/undefined|null|\{/);
    }
  });

  it('links to the group except when you no longer have access', () => {
    expect(describeNotification('draw_done', {}, GROUP).href).toBe(`/groups/${GROUP}`);
    expect(describeNotification('kicked', {}, GROUP).href).toBeNull();
    expect(describeNotification('group_deleted', {}, null).href).toBeNull();
  });

  it('uses the member name and the close reason', () => {
    expect(
      describeNotification('member_joined', { group_name: 'Ofi', member_name: 'Luis' }, GROUP)
        .title,
    ).toBe('Luis se unió a «Ofi»');
    expect(
      describeNotification('group_closed', { group_name: 'Ofi', reason: 'full' }, GROUP).title,
    ).toContain('La mesa está completa');
  });

  it('survives a malformed payload', () => {
    expect(describeNotification('member_left', null, GROUP).title).toBe(
      'Alguien salió de «tu grupo»',
    );
  });
});
