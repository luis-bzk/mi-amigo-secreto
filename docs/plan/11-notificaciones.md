# 11 · Notificaciones internas y emails

## Objetivo
Un centro de notificaciones interno en tiempo real (campana, lista y banners en Home), emails gratuitos para los momentos clave y un cron diario que cierra grupos y envía recordatorios.

## Prerrequisitos
- Fases 04–10. Las RPC ya insertan las notificaciones; aquí se muestran.
- Para emails: cuenta de Resend y, para enviar a terceros, un dominio verificado (fase 01, tarea 7).

## ✅ Estado: implementada (30-nov-2026)

- **Textos:** `features/notifications/messages.ts` (`describeNotification`, con tests).
- **Campana:** `NotificationBell`, en el servidor, da el contador inicial. `BellButton` + `useUnreadNotifications` se suscriben a Realtime.
  - Tras abrir `/notifications` se hace `router.refresh()`. La campana lleva `key={count}`, así que se remonta con 0.
- **`/notifications`:**
  - se renderiza solo en el cliente (`ClientOnly`) porque "Hoy/Ayer" y "hace 5 min" dependen de la zona y del reloj del navegador;
  - paginación por cursor `created_at`;
  - "Borrar leídas".
- **Banners de inicio:** `homeBanners()` (función pura con tests) + `HomeBanners`.
- **Emails:** `email.ts` + `email-template.ts`.
  - Un envío por destinatario: nadie ve los correos de los demás.
  - El nombre del grupo se escapa en el HTML.
  - Sin `RESEND_API_KEY` solo se registra en el log.
  - Sin `EMAIL_FROM` se usa `onboarding@resend.dev`, que solo entrega al dueño de la cuenta de Resend.
- **Cron:** `/api/cron/daily` compara el secreto con `timingSafeEqual`; `vercel.json` lo programa a las 09:00 UTC.

---

## 1. Catálogo de notificaciones
Textos en `features/notifications/messages.ts`: una función `(payload) => { title, body, href, icon }` por tipo.

| type | Para | Título | Enlace | Icono |
|---|---|---|---|---|
| `joined_group` | Yo | Te uniste a «{group}» | `/groups/{id}` | `UserPlus` |
| `member_joined` | Organizador | {member} se unió a «{group}» | `/groups/{id}` | `UserPlus` |
| `member_left` | Organizador | {member} salió de «{group}» | `/groups/{id}` | `UserMinus` |
| `kicked` | Expulsado | Te sacaron de «{group}» | — | `UserX` |
| `group_closed` | Miembros u organizador | Inscripciones cerradas en «{group}» (texto según `reason`: manual / fecha límite / mesa completa) | `/groups/{id}` | `Lock` |
| `draw_done` | Todos | ¡Ya se hizo el sorteo en «{group}»! Descubre a tu amigo secreto | `/groups/{id}` | `Gift` |
| `redraw_done` | Todos | El sorteo de «{group}» se repitió. Vuelve a sacar tu carta | `/groups/{id}` | `Shuffle` |
| `draw_undone` | Todos | {member} dejó la app y el sorteo de «{group}» se deshizo | `/groups/{id}` | `AlertTriangle` |
| `group_deleted` | Miembros | «{group}» fue eliminado | — | `Trash2` |
| `event_reminder` | Todos | ¡Faltan 2 días para «{group}»! ¿Ya tienes el regalo? | `/groups/{id}` | `CalendarClock` |

## 2. Campana y contador en tiempo real
- `NotificationBell` (en `AppHeader`): `IconButton` con un badge rojo con el número sin leer (máximo "9+").
- El contador inicial llega del servidor:
  ```ts
  select('id', { count: 'exact', head: true }).is('read_at', null)
  ```
- Hook `useUnreadNotifications(initialCount)`:
  - **un** `useEffect` que se suscribe a `postgres_changes` (INSERT) en `notifications` con `filter: user_id=eq.{uid}`;
  - incrementa el contador y lanza un **toast** con el título y el enlace;
  - limpia la suscripción al desmontar.
- RLS aplica a Realtime: cada usuario solo recibe las suyas (fase 04, migración 8).

## 3. Página `/notifications`
- Lista paginada (20 por página, "Cargar más") agrupada por "Hoy", "Ayer" y "Anteriores".
- Cada `NotificationItem`: icono, título, tiempo relativo ("hace 5 min", con `Intl.RelativeTimeFormat('es')`) y un punto si no se ha leído. Al tocarla navega a su `href`.
- Al abrir la página: Server Action `markAllRead()` → `update notifications set read_at = now() where read_at is null`. RLS limita la actualización a las propias.
- Opción "Borrar leídas".
- Si está vacía: `EmptyState` "Aquí verás lo que pase en tus grupos".

## 4. Banners de Home (`HomeBanners`)
Se calculan en el servidor a partir de mis grupos (no de notificaciones), así siempre reflejan el estado real:
1. Grupos `drawn` donde yo no he revelado: "¡Descubre a tu amigo secreto en «X»!" (tono accent).
2. (Organizador) grupos `open` con la fecha límite en < 48 h: "Las inscripciones de «X» cierran {mañana}".
3. (Organizador) grupos `closed` con ≥ 3 y sin sortear: "«X» está listo para el sorteo".
4. Eventos en < 3 días: "«X» es el {sábado}. ¿Ya tienes el regalo?"

Se muestran como máximo 2. El banner 1 tiene prioridad.

## 5. Emails (Resend)
Solo dos tipos de email, para no hacer spam y para no pasar del plan gratuito:

| Email | Cuándo | Desde |
|---|---|---|
| "¡Ya se hizo el sorteo!" (y "El sorteo se repitió") | Tras `draw_group` | Server Action `drawGroup`, con `after()` |
| "Faltan 2 días" | Cron diario | `/api/cron/daily` |

**Implementación** (`features/notifications/email.ts`, `server-only`):
- `getRecipients(groupId)`:
  - usa el **admin client** (secret key) para leer `profiles.email` y `email_notifications` de los miembros;
  - filtra `email_notifications = true`.
- `resend.batch.send([...])`, hasta 100 por llamada (un grupo tiene ≤ 50).
- Plantilla HTML sencilla con los colores de la marca:
  - título, una línea y el botón "Ir al grupo" → `${SITE_URL}/groups/{id}`;
  - **nunca** el nombre del amigo secreto en el email.
- Enlace para darse de baja → `/account` (preferencia `email_notifications`).
- Si `RESEND_API_KEY` no está configurada, se registra un aviso en el log y se omite. **La app funciona sin emails.**

**Límites del plan gratuito de Resend:** 3.000 emails al mes y 100 al día. Un sorteo de 50 personas = 50 emails.

## 6. Cron diario (`/api/cron/daily/route.ts`)
```ts
export async function GET(request: Request) {
  if (request.headers.get('authorization') !== `Bearer ${serverEnv.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  const admin = createAdminClient();
  const { data, error } = await admin.rpc('run_daily_maintenance');
  if (error) return new Response(error.message, { status: 500 });
  await sendReminderEmails(data); // agrupado por grupo
  return Response.json({ reminders: data.length });
}
```
`vercel.json`:
```json
{ "crons": [{ "path": "/api/cron/daily", "schedule": "0 9 * * *" }] }
```
- Vercel envía `Authorization: Bearer $CRON_SECRET` automáticamente si la variable `CRON_SECRET` existe en el proyecto.
- El plan Hobby permite cron diario.
- **Efecto extra:** la consulta diaria mantiene activo el proyecto Free de Supabase, que no se pausa.

> El cierre por fecha límite **no depende** del cron: `effective_status` lo calcula en tiempo real en cada consulta y unión. El cron solo lo persiste y avisa.

**Probar en local:**
```bash
curl -H "Authorization: Bearer <CRON_SECRET>" http://localhost:3000/api/cron/daily
```

---

## Criterios de aceptación
- [ ] Al unirse alguien, el organizador ve el contador subir y un toast **sin recargar**.
- [ ] Todos los tipos de la tabla generan su notificación con el texto correcto.
- [ ] Abrir `/notifications` marca todas como leídas y el contador vuelve a 0.
- [ ] El sorteo envía el email a los miembros con `email_notifications = true`, y el email no revela asignaciones.
- [ ] El cron sin el header correcto responde 401; con él, cierra los grupos vencidos y crea los recordatorios una sola vez.
- [ ] Sin `RESEND_API_KEY` todo funciona, solo que sin emails.
