# 13 · Calidad, seguridad y despliegue a producción

## Objetivo
Tests, revisión de seguridad y publicación en Vercel con un proyecto de Supabase de producción separado.

## Prerrequisitos
- Fases 01–12 completas.

---


## 1. Tests

**Unitarios (Vitest)**
- `safeNext` (fase 05).
- Esquemas zod: grupo, carta y código.
- `normalizeCode` y `formatCode` en el cliente (`k7mp q2xa` → `K7MPQ2XA` → `K7MP-Q2XA`).
- `messages.ts` de notificaciones: cada tipo tiene texto.
- Helpers de fechas.
- Reducers: `useRevealFlow` y los pasos de creación.

**Base de datos (script contra el proyecto dev)**
`scripts/db-tests.ts`, ejecutado con `npx tsx scripts/db-tests.ts`:
- Crea usuarios de prueba con `admin.auth.admin.createUser({ email, password, email_confirm: true })`.
  - Requiere el proveedor **Email activado solo en el proyecto dev** y nunca en prod.
- Inicia sesión como cada usuario con `signInWithPassword` y ejecuta los escenarios de los criterios de la fase 04:
  - RLS;
  - cupo concurrente;
  - expulsión y bloqueo;
  - sorteo sin autoasignaciones (200 iteraciones);
  - re-sorteo con límite;
  - borrado de cuenta;
  - rate limit.
- Al terminar, borra los usuarios de prueba.

**E2E (Playwright)**, en el proyecto dev:
- Sesión inyectada: el script de setup inicia sesión con un usuario de prueba y guarda el `storageState` con las cookies de Supabase.
- Flujos:
  1. crear grupo → copiar código;
  2. segundo usuario se une por código (pop-up, carta);
  3. tercer usuario por enlace;
  4. organizador sortea;
  5. cada uno revela su carta con el botón "Sacar carta";
  6. comprobar que cada uno ve a alguien distinto de sí mismo.
- Viewport móvil: `devices['iPhone 13']`.

## 2. Revisión de seguridad (checklist)
- [ ] Ninguna tabla tiene RLS desactivado. Usa el *Security Advisor* de Supabase (Database → Advisors) y corrige todo lo que marque.
- [ ] `assignments`, `group_bans`, `group_events` y `join_attempts` no son accesibles con la publishable key.
- [ ] `select hint from group_members` falla para `authenticated`.
- [ ] `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` y `CRON_SECRET` solo aparecen en archivos con `import 'server-only'`.
  - `grep -r "SECRET" src` y revisar.
  - Buscar en el bundle del cliente (`.next/static`) que no aparecen.
- [ ] Toda Server Action valida el usuario y la entrada con zod.
- [ ] No hay `dangerouslySetInnerHTML`.
- [ ] `safeNext` se usa en el callback y en el login.
- [ ] Cabeceras de seguridad en `next.config.ts` (`headers()`):
  - `X-Frame-Options: DENY`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `X-Content-Type-Options: nosniff`;
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`;
  - una `Content-Security-Policy` básica que permita `self`, el dominio de Supabase (https y wss para Realtime), `lh3.googleusercontent.com` (avatares) y las fuentes. Si usas `next/font`, las fuentes se sirven desde el propio dominio.
- [ ] El enlace de invitación usa un token de 48 caracteres hex, no el id del grupo.
- [ ] Los mensajes de error no revelan si un grupo existe a quien no tiene acceso.

## 3. Accesibilidad y rendimiento
- [ ] Lighthouse móvil: Accesibilidad ≥ 95, Rendimiento ≥ 85.
- [ ] Toda acción por gesto tiene alternativa con botón.
- [ ] Foco visible, modales con foco atrapado y `aria-label` en los botones con icono.
- [ ] `prefers-reduced-motion` probado (DevTools → Rendering → Emulate).

## 4. Producción

### 4.1 Supabase prod
- [ ] Crear el proyecto `amigo-secreto-prod` (segundo proyecto Free), con una database password nueva.
- [ ] Aplicar las migraciones:
  ```bash
  npx supabase link --project-ref <prod-ref>
  npx supabase db push
  npx supabase link --project-ref <dev-ref>   # volver a dev para seguir desarrollando
  ```
- [ ] *Auth → Providers → Google*: activar con el mismo Client ID / Secret (o con un cliente OAuth separado para prod).
- [ ] *Auth → Providers → Email*: **desactivado**.
- [ ] *Auth → URL Configuration*:
  - **Site URL:** `https://tudominio.com`;
  - **Redirect URLs:** `https://tudominio.com/auth/callback` y, si quieres previews, `https://*-<tu-equipo>.vercel.app/auth/callback`.
- [ ] Copiar la URL, la publishable key y la secret key de prod.

### 4.2 Google Cloud
- [ ] En el cliente OAuth, añadir:
  - **Authorized JavaScript origins:** `https://tudominio.com`;
  - **Authorized redirect URIs:** `https://<prod-ref>.supabase.co/auth/v1/callback`.
- [ ] *Branding*: completar la página de inicio (`https://tudominio.com`), la política de privacidad (`/privacidad`), los términos (`/terminos`) y los dominios autorizados (`tudominio.com` y `<prod-ref>.supabase.co`).
- [ ] *Audience* → **Publish app** (pasar a *In production*). Con scopes básicos no hace falta verificación.
- [ ] Nota: la pantalla de Google mostrará "continuar a <prod-ref>.supabase.co". Para mostrar tu dominio hace falta un dominio personalizado de Supabase, que es de pago. Es aceptable en la v1.

### 4.3 Vercel
- [ ] Sube el repo a GitHub (privado).
- [ ] En https://vercel.com → *Add New → Project* → importa el repo (framework Next.js autodetectado).
- [ ] *Settings → Environment Variables* (entorno **Production**):

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de prod |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable de prod |
| `SUPABASE_SECRET_KEY` | Secret de prod (marcar como *Sensitive*) |
| `NEXT_PUBLIC_SITE_URL` | `https://tudominio.com` |
| `RESEND_API_KEY` | API key de Resend (*Sensitive*) |
| `EMAIL_FROM` | `Amigo Secreto <hola@tudominio.com>` |
| `CRON_SECRET` | Uno **nuevo** para prod (*Sensitive*) |

- **Preview** puede apuntar al proyecto **dev** de Supabase.
- [ ] *Settings → Domains*: añade tu dominio y configura el DNS que indique Vercel. Si no tienes dominio, usa `xxx.vercel.app` como `SITE_URL` en todos los pasos anteriores.
- [ ] Haz el deploy y verifica que `vercel.json` registró el cron (*Settings → Cron Jobs*).

### 4.4 Resend en prod
- [ ] El dominio está verificado (SPF y DKIM en verde).
- [ ] Envía un email de prueba haciendo un sorteo real con 3 cuentas propias.

## 5. Checklist de lanzamiento
- [ ] Flujo completo en producción con 3 cuentas reales de Google: crear, invitar (enlace y código), unirse, expulsar, sortear, revelar y notificaciones.
- [ ] Probado en iOS Safari y Android Chrome.
- [ ] El cron se ejecuta manualmente con éxito (*Vercel → Cron Jobs → Run*).
- [ ] El *Security Advisor* y el *Performance Advisor* de Supabase no muestran avisos críticos.
- [ ] Backups: el plan Free no incluye PITR. Si hay datos importantes, programa `supabase db dump` de forma periódica.

---

## Criterios de aceptación
- [ ] `npm run lint`, `typecheck`, `test` y `test:e2e` pasan.
- [ ] La app está en producción con Google funcionando para cualquier cuenta, no solo test users.
- [ ] El checklist de seguridad está completo.
