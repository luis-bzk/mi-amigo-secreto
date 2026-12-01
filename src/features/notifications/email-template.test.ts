import { describe, expect, it } from 'vitest';
import {
  drawEmail,
  escapeHtml,
  reminderEmail,
  renderEmailHtml,
  renderEmailText,
} from './email-template';

describe('email template', () => {
  it('escapes user input in the HTML', () => {
    expect(escapeHtml(`<b>"Tom & Jerry's"</b>`)).toBe(
      '&lt;b&gt;&quot;Tom &amp; Jerry&#39;s&quot;&lt;/b&gt;',
    );
    const html = renderEmailHtml(
      drawEmail('<script>x</script>', 'https://a.test/g/1', 'https://a.test/account', false),
    );
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('links to the group and to the email preferences', () => {
    const content = reminderEmail('Familia', 'https://a.test/groups/1', 'https://a.test/account');
    const text = renderEmailText(content);
    expect(text).toContain('https://a.test/groups/1');
    expect(text).toContain('https://a.test/account');
    expect(content.subject).toBe('¡Faltan 2 días para «Familia»!');
  });

  it('has a different message for a redraw', () => {
    expect(drawEmail('Ofi', 'u', 'p', true).subject).toContain('se repitió');
    expect(drawEmail('Ofi', 'u', 'p', false).subject).toContain('Ya se hizo el sorteo');
  });
});
