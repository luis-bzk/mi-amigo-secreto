# 14 · Backlog (fase 2)

Ideas anotadas para después del lanzamiento, sin orden estricto. Cada una necesitará su propio documento de fase cuando se aborde.

## Funcionalidades
- **Chat anónimo con tu amigo secreto.** Le preguntas cosas a la persona que te tocó sin que sepa quién eres; ella responde a "su amigo secreto". Tabla `secret_messages` con RLS por asignación y Realtime.
- **Lista de deseos con enlaces.** Hasta 5 enlaces o productos en tu carta (título, URL y precio aproximado). Validar URLs y mostrarlas con `rel="noopener noreferrer nofollow"`.
- **Exclusiones.** "Que a X no le toque Y" (parejas, convivientes). El algoritmo pasa a ser un desarreglo con restricciones: rechazo con límite o backtracking, avisando si es imposible.
- **Día de la revelación.** Tras el evento, el organizador activa "Revelar todo" y cada uno ve quién le regalaba. Animación de cartas boca arriba.
- **Transferir el rol de organizador** a otro participante antes del sorteo.
- **Grupo recurrente.** "Repetir el año que viene" clona el grupo y su configuración e invita a los mismos.
- **Varios idiomas** (i18n con `next-intl`). Hoy solo español.
- **Notificaciones push (web push / PWA)** e instalación como app.

## Visual y experiencia
- **Ilustraciones propias** para las cartas (pájaros, bastones, regalos), encargadas o con licencia, y stickers para estados vacíos y celebraciones.
- **Temas de baraja** elegibles por grupo (navidad clásico, nórdico, minimal).
- **Sonidos** opcionales de barajar y voltear, desactivados por defecto.
- **Modo claro** de la mesa (mantel blanco).

## Técnico
- Dominio personalizado de Supabase para que Google muestre tu dominio en el consentimiento.
- Observabilidad: Sentry o similar para errores en cliente y servidor.
- Rate limiting general de Server Actions (Upstash Redis o una tabla en Postgres).
- Analítica respetuosa con la privacidad (Plausible / Umami).
