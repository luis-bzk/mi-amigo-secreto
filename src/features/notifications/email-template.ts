// Minimal transactional email in the "Mesa navideña" colors. Pure (testable).
// Email clients ignore CSS variables and classes, so the colors here are literal on purpose.

export type EmailContent = {
  subject: string;
  heading: string;
  line: string;
  ctaLabel: string;
  ctaUrl: string;
  /** Where to turn emails off. */
  preferencesUrl: string;
};

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Group names are user input: always escape before putting them into HTML. */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ESCAPES[char]);

export function renderEmailHtml(content: EmailContent): string {
  const heading = escapeHtml(content.heading);
  const line = escapeHtml(content.line);
  const ctaLabel = escapeHtml(content.ctaLabel);
  const ctaUrl = escapeHtml(content.ctaUrl);
  const preferencesUrl = escapeHtml(content.preferencesUrl);

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#12291f;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="100%" style="max-width:480px;background:#f6f1e7;border:1.5px solid #1a1a17;border-radius:12px;box-shadow:0 4px 0 #0b1a13;">
          <tr><td style="padding:28px 24px;color:#1a1a17;">
            <p style="margin:0 0 8px;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#8a6a12;">Amigo Secreto</p>
            <h1 style="margin:0 0 12px;font-size:24px;line-height:1.2;">${heading}</h1>
            <p style="margin:0 0 24px;font-size:16px;line-height:1.5;">${line}</p>
            <a href="${ctaUrl}" style="display:inline-block;padding:14px 22px;background:#c0352b;color:#f6f1e7;border:1.5px solid #1a1a17;border-radius:8px;font-weight:bold;text-decoration:none;">${ctaLabel}</a>
          </td></tr>
        </table>
        <p style="max-width:480px;margin:16px 0 0;font-size:12px;line-height:1.5;color:#b9ccc0;">
          Recibes este correo porque participas en un grupo de Amigo Secreto.
          <a href="${preferencesUrl}" style="color:#f3d27e;">Dejar de recibir emails</a>
        </p>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function renderEmailText(content: EmailContent): string {
  return `${content.heading}\n\n${content.line}\n\n${content.ctaLabel}: ${content.ctaUrl}\n\nDejar de recibir emails: ${content.preferencesUrl}`;
}

// The two emails the app sends. NEVER include who got whom.
export function drawEmail(
  groupName: string,
  groupUrl: string,
  preferencesUrl: string,
  redraw: boolean,
): EmailContent {
  return redraw
    ? {
        subject: `El sorteo de «${groupName}» se repitió`,
        heading: 'El sorteo se repitió',
        line: `El organizador de «${groupName}» hizo un sorteo nuevo. Vuelve a sacar tu carta para conocer a tu amigo secreto.`,
        ctaLabel: 'Sacar mi carta',
        ctaUrl: groupUrl,
        preferencesUrl,
      }
    : {
        subject: `¡Ya se hizo el sorteo en «${groupName}»!`,
        heading: '¡Ya se hizo el sorteo!',
        line: `Las cartas de «${groupName}» ya están repartidas. Entra y descubre a quién te toca regalar.`,
        ctaLabel: 'Descubrir a mi amigo secreto',
        ctaUrl: groupUrl,
        preferencesUrl,
      };
}

export function reminderEmail(
  groupName: string,
  groupUrl: string,
  preferencesUrl: string,
): EmailContent {
  return {
    subject: `¡Faltan 2 días para «${groupName}»!`,
    heading: '¡Faltan 2 días!',
    line: `El intercambio de «${groupName}» es muy pronto. ¿Ya tienes el regalo? Repasa la pista de tu amigo secreto.`,
    ctaLabel: 'Ver mi carta',
    ctaUrl: groupUrl,
    preferencesUrl,
  };
}
