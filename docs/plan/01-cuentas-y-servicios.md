# 01 · Cuentas y servicios externos

## Objetivo
Crear el proyecto de Supabase, configurar Google OAuth y reunir todas las llaves en `.env.local`. Al terminar no hay código, pero sí todo lo necesario para empezar.

## Prerrequisitos
- Una cuenta de Google personal (para Google Cloud Console).
- Node.js 20 LTS o superior instalado (`node -v`).
- Git instalado.

> Los menús de Supabase y Google cambian a veces de nombre. Si no encuentras una opción exactamente donde se indica, busca el nombre de la opción en el panel; el concepto es el mismo.

---

## Tareas

### 1. Crear el proyecto de Supabase (desarrollo)
- [ ] Entra en https://supabase.com y crea una cuenta (puedes usar GitHub o Google).
- [ ] Crea una **organización** (plan Free).
- [ ] Crea un **proyecto** llamado `amigo-secreto-dev`:
  - **Database password:** genera una fuerte y **guárdala en tu gestor de contraseñas**. La necesitarás para la CLI.
  - **Region:** la más cercana a tus usuarios (por ejemplo `eu-west` para España o `sa-east` para Sudamérica).
- [ ] Espera a que termine de aprovisionarse (1–2 minutos).
- [ ] Anota el **Project ref**: es el identificador de la URL `https://<project-ref>.supabase.co`. Lo verás en *Project Settings → General*.

> El plan Free permite 2 proyectos activos: uno será **dev** y, en la fase 13, otro **prod**. Los proyectos Free se pausan tras 7 días sin actividad; se reactivan desde el panel.

### 2. Obtener las llaves de Supabase
En *Project Settings → API Keys* (o el botón **Connect** del proyecto):

| Llave | Dónde | Uso | ¿Pública? |
|---|---|---|---|
| **Project URL** | *Project Settings → Data API* o **Connect** | Cliente de Supabase | Sí |
| **Publishable key** (`sb_publishable_...`) | *API Keys → Publishable key* | Cliente en el navegador y en el servidor con la sesión del usuario | Sí (protegida por RLS) |
| **Secret key** (`sb_secret_...`) | *API Keys → Secret keys → Create new secret key* | Solo servidor: borrar cuentas, cron, emails | **NO. Nunca en el cliente ni en Git** |

> Si tu proyecto muestra las llaves antiguas **anon** y **service_role**, son equivalentes: `anon` = publishable y `service_role` = secret. Usa las nuevas si están disponibles.

### 3. Configurar Google OAuth (Google Cloud Console)
- [ ] Entra en https://console.cloud.google.com y crea un proyecto llamado `amigo-secreto`.
- [ ] Ve a **Google Auth Platform** (antes *APIs & Services → OAuth consent screen*) y pulsa **Get started**:
  - **App name:** `Amigo Secreto`.
  - **User support email:** tu correo.
  - **Audience:** **External**.
  - **Contact email:** tu correo.
- [ ] En **Data Access → Add or remove scopes**, añade solo `openid`, `.../auth/userinfo.email` y `.../auth/userinfo.profile`.
  - Son scopes no sensibles, así que Google **no exige verificación**.
- [ ] En **Audience**, mientras desarrollas, deja el estado en *Testing* y añade tu correo en **Test users**.
  - Antes de lanzar (fase 13) pulsa **Publish app** para pasar a *In production*.
  - Si sigue en *Testing*, solo los test users pueden iniciar sesión.
  - ⚠️ **No subas logo** por ahora: subir un logo activa la verificación de marca, que tarda días.
- [ ] En **Clients → Create client**:
  - **Application type:** *Web application*. **Name:** `amigo-secreto-web`.
  - **Authorized JavaScript origins:**
    - `http://localhost:3000`
  - **Authorized redirect URIs:**
    - `https://<project-ref>.supabase.co/auth/v1/callback` ← la de tu proyecto dev.
  - Pulsa **Create** y copia el **Client ID** y el **Client secret**.

> La redirect URI apunta a **Supabase**, no a tu app. Supabase recibe la respuesta de Google y luego redirige a tu app.

### 4. Activar Google en Supabase
- [ ] En Supabase: *Authentication → Sign In / Providers → Google* → **Enable**.
- [ ] Pega el **Client ID** y el **Client Secret** de Google y guarda.
- [ ] Verifica que la **Callback URL** que muestra Supabase coincide exactamente con la que pusiste en Google.
- [ ] Desactiva **Email** si aparece activado (*Sign In / Providers → Email*), porque solo queremos Google.
  - Excepción: en la fase 13 lo activaremos **solo en el proyecto dev** para tests automáticos.

### 5. Configurar las URLs de redirección en Supabase
*Authentication → URL Configuration*:
- [ ] **Site URL:** `http://localhost:3000` (en prod se cambiará por el dominio real).
- [ ] **Redirect URLs:** añade:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/**` (cómodo para desarrollo; en prod pondremos rutas exactas)

### 6. Supabase CLI y token de acceso
La CLI se instala como dependencia del proyecto en la fase 02, pero el login se prepara ya:
- [ ] En Supabase: *Account (avatar) → Access Tokens → Generate new token*. Nombre: `cli-local`.
- [ ] Guarda el token en tu gestor de contraseñas. Se usará con `npx supabase login` y **no va en `.env`**.

> No necesitas Docker. Trabajaremos contra el proyecto de Supabase en la nube con migraciones versionadas (`supabase db push`). Docker solo haría falta para levantar Supabase en local, y es opcional.

### 7. Resend (emails). Puede esperar a la fase 11
- [ ] Crea una cuenta en https://resend.com.
- [ ] **Para enviar a cualquier correo necesitas un dominio propio verificado.**
  - Sin dominio, Resend solo deja enviar a tu propio correo desde `onboarding@resend.dev`. Sirve para desarrollo.
- [ ] Si tienes dominio: *Domains → Add domain* y añade en tu DNS los registros que te indique (SPF, DKIM y opcionalmente DMARC).
- [ ] *API Keys → Create API Key* con permiso **Sending access**.

### 8. Generar el secreto del cron
- [ ] Genera un valor aleatorio para proteger la ruta del cron diario:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

---

## Variables de entorno

Se crean en `.env.local` (fase 02) y en Vercel (fase 13). **Nunca se suben a Git.**

| Variable | Valor / Origen | Dónde se usa | Pública |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` | Cliente y servidor | Sí |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key | Cliente y servidor | Sí |
| `SUPABASE_SECRET_KEY` | Secret key | Solo servidor (`server-only`) | **No** |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` (dev), dominio real (prod) | Links de invitación y redirecciones | Sí |
| `RESEND_API_KEY` | Resend → API Keys | Solo servidor | **No** |
| `EMAIL_FROM` | `Amigo Secreto <hola@tudominio.com>` | Solo servidor | No |
| `CRON_SECRET` | Valor generado en la tarea 8 | Ruta `/api/cron/daily` | **No** |

**Fuera de `.env`:**

| Valor | Dónde vive |
|---|---|
| Google Client ID / Secret | Panel de Supabase (Auth → Google) |
| Database password | Gestor de contraseñas (lo pide `supabase link`) |
| Supabase access token | Gestor de contraseñas (lo pide `supabase login`) |

Plantilla `.env.example`, que **sí** se sube a Git y lleva los valores vacíos:
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=
EMAIL_FROM=
CRON_SECRET=
```

---

## Criterios de aceptación
- [ ] El proyecto `amigo-secreto-dev` existe en Supabase y tienes la URL, la publishable key y la secret key.
- [ ] El cliente OAuth de Google está creado, con tu correo como test user.
- [ ] El proveedor Google está activo en Supabase con la Callback URL coincidente.
- [ ] Email/password está desactivado.
- [ ] Las URLs de redirección están configuradas.
- [ ] Tienes el access token de la CLI y la database password guardados.
- [ ] Tienes el `CRON_SECRET` generado.
