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
- [x] Cabeceras de seguridad en `next.config.ts` (`headers()`), en todas las rutas:
  - `X-Frame-Options: DENY`;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin` (los enlaces de invitación llevan un token);
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`;
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains`.
- [ ] **CSP:** hoy en modo `Content-Security-Policy-Report-Only`, que no bloquea nada. Permite `self`, Supabase (`https` + `wss` para Realtime), los avatares de Google (`lh3.googleusercontent.com`) y los scripts inline de Next. Para activarla:
  1. En `https://secreamigo.com`, abre DevTools → *Console* y recorre: landing, login con Google, crear grupo, sala (con la campana), sortear, revelar y cuenta.
  2. Si no aparece ningún aviso `Content Security Policy` **nuevo**, en `next.config.ts` cambia la clave `'Content-Security-Policy-Report-Only'` por `'Content-Security-Policy'`, haz push y vuelve a probar el login.
  - Aviso conocido e inofensivo: en `/login` salen 2 avisos `unsafe-eval`. Son de zod, que prueba `Function("")` dentro de un `try/catch` para ir más rápido; con la CSP activa usa el modo normal. **No** añadas `'unsafe-eval'`.
- [ ] El enlace de invitación usa un token de 48 caracteres hex, no el id del grupo.
- [ ] Los mensajes de error no revelan si un grupo existe a quien no tiene acceso.

## 3. Accesibilidad y rendimiento
- [ ] Lighthouse móvil: Accesibilidad ≥ 95, Rendimiento ≥ 85.
- [ ] Toda acción por gesto tiene alternativa con botón.
- [ ] Foco visible, modales con foco atrapado y `aria-label` en los botones con icono.
- [ ] `prefers-reduced-motion` probado (DevTools → Rendering → Emulate).

## 4. Producción

**Orden recomendado:**
1. Supabase prod (4.1).
2. Primer deploy en Vercel con la URL gratis `xxx.vercel.app` (4.3).
3. Probarlo todo.
4. Comprar el dominio (4.0) y conectarlo (4.5).
5. Resend (4.4).

No hace falta tener dominio para el primer deploy.

### 4.0 Dominio (Cloudflare Registrar)
Cloudflare vende los dominios a precio de coste, unos 10 USD al año por un `.com`, y renueva al mismo precio. Incluye DNS gratis.

**Ideas para buscar** (comprueba la disponibilidad en el buscador de Cloudflare):

| Estilo | Ideas |
|---|---|
| Directo | `amigosecreto.app`, `miamigosecreto.com`, `tuamigosecreto.com`, `amigo-secreto.app` |
| Juego de cartas | `sacatucarta.com`, `tomaunacarta.com`, `lacartasecreta.com`, `barajasecreta.com` |
| Regalo | `quientetoca.com`, `aquienleregalo.com`, `regalosecreto.app`, `elsorteo.app` |
| Navideño | `mesanavidena.com`, `navidadsecreta.app`, `sorteonavideno.com` |
| Corto | `amisec.app`, `secretito.app`, `sorteo.gift` |

- `.app` obliga a HTTPS (Vercel ya lo da) y queda bien para una app.
- `.com` es lo más fácil de recordar y dictar por WhatsApp.
- Evita guiones y tildes: la gente escribe "navidena" sin la ñ.

**Compra:**
1. Entra en https://dash.cloudflare.com → crea una cuenta gratis.
2. *Domain Registration → Register Domains* → busca el nombre → *Purchase*.
   - Cloudflare no vende todos los TLD (por ejemplo, no tiene `.ec`). Para esos, Porkbun o Namecheap.
3. Activa la renovación automática y deja el WHOIS privado, que es el valor por defecto.

### 4.1 Supabase prod
- [ ] Crear el proyecto `amigo-secreto-prod` (segundo proyecto Free), con una database password nueva.
- [ ] Aplicar las migraciones. El CLI 3.x apunta a la base de datos **local** si no le pasas `--remote`:
  ```bash
  npx supabase link --project-ref <prod-ref>
  npx supabase db push --remote          # o: npm run db:push
  npx supabase migration list --remote   # todas deben salir en Local y Remote
  npx supabase link --project-ref <dev-ref>   # volver a dev para seguir desarrollando
  ```
  ⚠️ Mientras estés enlazado a prod, `npm run db:push`, `db:types` y `db:check` actúan sobre **producción**.
**Tus proyectos:**

| | Project ref | URL |
|---|---|---|
| Dev | `mdnhsscdzwirydygxliu` | `https://mdnhsscdzwirydygxliu.supabase.co` |
| Prod | `wjvmeteriyovnoxtvfuq` | `https://wjvmeteriyovnoxtvfuq.supabase.co` |

Todo lo que sigue se hace en el proyecto **prod**. Al entrar en https://supabase.com/dashboard, elige `amigo-secreto-prod` en la lista. El nombre sale arriba a la izquierda: compruébalo siempre antes de tocar nada.

#### a) Las claves (para Vercel)
Barra lateral izquierda → ⚙️ **Project Settings** (abajo del todo):
- **Data API** → *Project URL* → `https://wjvmeteriyovnoxtvfuq.supabase.co`. Va en `NEXT_PUBLIC_SUPABASE_URL`.
- **API Keys** → pestaña *API Keys* (no "Legacy"):
  - *Publishable key* (`sb_publishable_…`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`;
  - *Secret keys* → **Reveal** → `sb_secret_…` → `SUPABASE_SECRET_KEY`. No la pegues en ningún otro sitio.

#### b) Email desactivado, registro activado
Barra lateral → 👤 **Authentication** → **Sign In / Providers**:
- **User Signups → Allow new users to sign up: ACTIVADO.** Si lo apagas, nadie nuevo podrá entrar con Google.
- **Auth Providers → Email:** ábrelo → *Enable Email provider*: **desactivado** → *Save*.
- **Google:** se configura en el paso 4.2-F, cuando tengas el Client ID.

#### c) URLs de tu app
Barra lateral → **Authentication** → **URL Configuration**:

| Campo | Qué poner | Notas |
|---|---|---|
| **Site URL** | `https://<proyecto>.vercel.app` (luego `https://secreamigo.com`) | La URL "principal" de tu app. **No** pongas la de Supabase |
| **Redirect URLs** → *Add URL* | `https://<proyecto>.vercel.app/auth/callback` | La ruta de **tu app** que recibe la sesión. Cuando tengas dominio, añade también `https://secreamigo.com/auth/callback` |

`<proyecto>.vercel.app` es la URL que te da Vercel en el primer deploy (4.3). Si aún no la tienes, haz primero el 4.3 y vuelve.

### 4.2 Google Cloud: el login con Google, campo por campo

**Cómo funciona** (así se entiende qué va en cada campo):
```
Tu app ──"entrar con Google"──▶ Google ──te devuelve a──▶ SUPABASE ──te devuelve a──▶ Tu app /auth/callback
                                   (consent screen)         (…supabase.co/auth/v1/callback)
```
- En **Google** se pone la URL de **Supabase**: Google devuelve el usuario a Supabase.
- En **Supabase** se pone la URL de **tu app**: Supabase devuelve el usuario a tu app.

**Decisión:** usa **el mismo proyecto de Google Cloud y el mismo cliente OAuth** que creaste para dev en la fase 01. Solo hay que **añadir** las URLs de prod; las de dev se quedan. Así tienes una única pantalla de consentimiento con el nombre y el logo.

#### A) Entrar al sitio correcto
1. Ve a https://console.cloud.google.com e inicia sesión con la cuenta con la que hiciste la fase 01.
2. **Arriba a la izquierda**, junto al logo de Google Cloud, hay un selector de proyecto. Elige el de Amigo Secreto.
3. Menú ☰ → **Google Auth Platform**. También puedes escribir "Google Auth Platform" en el buscador de arriba; antes se llamaba "OAuth consent screen".
4. A la izquierda verás: *Overview*, **Branding**, **Audience**, **Clients**, **Data access** y *Verification Center*. Lo vamos a recorrer en ese orden.

#### B) Branding (lo que ve la gente al entrar con Google)

| Campo | Qué poner | ¿Supabase? |
|---|---|---|
| **App name** | `Amigo Secreto` | No |
| **User support email** | Tu Gmail (desplegable) | No |
| **App logo** | **Déjalo vacío por ahora** (ver G) | No |
| **Application home page** | `https://<proyecto>.vercel.app` | No, tu app |
| **Application privacy policy link** | `https://<proyecto>.vercel.app/privacidad` | No, tu app |
| **Application terms of service link** | `https://<proyecto>.vercel.app/terminos` | No, tu app |
| **Authorized domains** → *+ Add domain* | 1) `wjvmeteriyovnoxtvfuq.supabase.co` 2) `<proyecto>.vercel.app` 3) más adelante `secreamigo.com` | **Sí, el 1.º es Supabase**; si está el de dev, déjalo |
| **Developer contact information** | Tu email | No |

→ **Save**.

Cuando tengas el dominio, vuelve aquí y cambia las 3 URLs de `<proyecto>.vercel.app` por `secreamigo.com`.

#### C) Audience (quién puede entrar)
- **User type:** *External*. Ya lo elegiste en la fase 01; no se cambia.
- **Publishing status:** si pone *Testing*, pulsa **Publish app** → *Confirm*. Debe quedar en **In production**.
  - En *Testing* solo entran los "test users" y la sesión caduca a los 7 días. En *In production* entra cualquier cuenta de Google.
  - Con los permisos básicos (email y perfil), Google **no exige verificación** para publicar.
- **Test users:** ya no hacen falta; puedes dejarlos.

#### D) Data access (permisos que pides)
→ **Add or remove scopes** → marca **solo** estos 3. Son los que pide Supabase y no son "sensibles":
- `.../auth/userinfo.email`
- `.../auth/userinfo.profile`
- `openid`

→ **Update** → **Save**. **No añadas ningún otro**: cualquier scope sensible obliga a una verificación de semanas.

#### E) Clients (las URLs de vuelta), el paso que más falla
1. **Clients** → haz clic en tu cliente existente (tipo *Web application*, el de la fase 01).
2. **Authorized JavaScript origins** → *+ Add URI*:
   - deja `http://localhost:3000` (dev);
   - añade `https://<proyecto>.vercel.app`;
   - más adelante, `https://secreamigo.com`.
   - Sin barra final ni rutas: solo `https://dominio`.
3. **Authorized redirect URIs** → *+ Add URI*:
   - deja la de dev: `https://mdnhsscdzwirydygxliu.supabase.co/auth/v1/callback`;
   - añade la de prod: **`https://wjvmeteriyovnoxtvfuq.supabase.co/auth/v1/callback`**.
   - ⚠️ Aquí va la URL de **Supabase**, **no** la de tu app (`/auth/callback`). Es el error más común: produce `Error 400: redirect_uri_mismatch`.
4. **Save**. Los cambios tardan de 5 minutos a unas horas en aplicarse.
5. Copia los datos para Supabase:
   - **Client ID:** aparece a la derecha, en *Additional information* (`…apps.googleusercontent.com`).
   - **Client secret:** en la sección *Client secrets*. Si no ves el valor completo (Google solo lo muestra al crearlo), pulsa **+ Add secret** y copia el nuevo. El antiguo sigue valiendo para dev.

#### F) Pegarlo en Supabase prod
Supabase (proyecto **prod**) → **Authentication** → **Sign In / Providers** → **Google**:

| Campo | Qué poner |
|---|---|
| **Enable Sign in with Google** | Activado |
| **Client IDs** | El *Client ID* del paso E |
| **Client Secret (for OAuth)** | El *Client secret* del paso E |
| **Skip nonce checks** | Desactivado |
| **Allow users without an email** | Desactivado |
| **Callback URL (for OAuth)** | Solo lectura: es la que pusiste en Google (E.3). Comprueba que coincide letra por letra |

→ **Save**.

#### G) Logo
Hay **dos logos distintos**:

| Para qué | Archivo | Qué hacer |
|---|---|---|
| **Icono de la pestaña del navegador** y del acceso directo en el móvil | `src/app/favicon.ico`, `src/app/icon.svg`, `src/app/apple-icon.png` | **Nada.** Ya están en el código y Next.js los publica solos en cada deploy |
| **Logo de la pantalla de Google** | `docs/brand/logo-google-120.png` (120×120 px, lo que pide Google) | Subirlo en *Branding → App logo*, **pero lee esto antes** ⬇️ |

- El archivo fuente es `docs/brand/logo.svg`; `logo-512.png` sirve para redes o WhatsApp.
- ⚠️ **Subir un logo en Google obliga a una "verificación de marca"**, que revisa una persona de Google y tarda varios días. Para pasarla hace falta:
  1. un **dominio propio** verificado. `vercel.app` no sirve porque no es tuyo;
  2. que la página de inicio y la política de privacidad estén en ese dominio.

  **Recomendación:** de momento **sin logo**: el login funciona igual y se ve el nombre "Amigo Secreto". Cuando tengas `secreamigo.com`:
  1. https://search.google.com/search-console → *Add property* → *Domain* → `secreamigo.com` → copia el registro **TXT** que te da → Cloudflare → *DNS → Add record* → Type `TXT`, Name `@`, Content el valor → *Verify* en Search Console.
  2. Google Auth Platform → *Branding*: cambia las URLs a `https://secreamigo.com/...`, añade `secreamigo.com` en *Authorized domains* y sube `logo-google-120.png` → *Save*.
  3. *Verification Center* → **Prepare for verification** / **Submit**. Responde a los correos de Google si te piden algo.

#### H) Qué verá el usuario y errores típicos
- La pantalla de Google dirá *"Elige una cuenta para continuar a wjvmeteriyovnoxtvfuq.supabase.co"*. Para que diga tu dominio hace falta un *Custom Domain* de Supabase, que es de pago. Es normal y aceptable.

| Síntoma | Causa | Arreglo |
|---|---|---|
| `Error 400: redirect_uri_mismatch` | Falta o está mal la URI de Supabase prod en E.3 | Copia exacta de la *Callback URL* de Supabase (F) |
| `Access blocked: … has not completed the Google verification process` / solo entran algunos | App en *Testing* | C → **Publish app** |
| Tras elegir la cuenta, vuelves a `localhost:3000` | *Site URL* de Supabase prod mal | 4.1-c |
| Vuelves a la app pero sin sesión, o a la Home en vez de al grupo | Falta `…/auth/callback` en *Redirect URLs* de Supabase | 4.1-c |
| `Unsupported provider: provider is not enabled` | Google no está activado en Supabase **prod** | F |

### 4.3 Vercel (paso a paso)

**1. Cuenta e importación**
1. Entra en https://vercel.com → *Sign Up* → **Continue with GitHub** (plan *Hobby*, gratis).
2. *Add New… → Project*.
   - Si el repo `mi-amigo-secreto` no aparece: *Adjust GitHub App Permissions* → da acceso a ese repo.
3. *Import*. En la pantalla de configuración:
   - **Framework Preset:** Next.js (se detecta solo);
   - **Root Directory:** `./`;
   - **Build / Install / Output:** déjalos por defecto (`next build`, `npm install`);
   - **Node.js version:** la de por defecto (≥ 20) sirve. Se cambia luego en *Settings → Build and Deployment*.

**2. Variables de entorno.** Antes de pulsar *Deploy*, despliega *Environment Variables*. Para cada una, marca solo el entorno **Production**:

| Variable | Valor | Sensitive |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<prod-ref>.supabase.co`, sin `/rest/v1` | no |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable de prod (*Project Settings → API Keys*) | no |
| `SUPABASE_SECRET_KEY` | Secret de prod | **sí** |
| `NEXT_PUBLIC_SITE_URL` | Primero `https://<proyecto>.vercel.app`; luego `https://tudominio.com` | no |
| `CRON_SECRET` | Uno **nuevo**, distinto del de dev (ver abajo) | **sí** |
| `RESEND_API_KEY` | API key de Resend. Puede quedar vacía al principio: la app funciona sin emails | **sí** |
| `EMAIL_FROM` | `Amigo Secreto <hola@tudominio.com>`; vacía hasta verificar el dominio | no |

Para generar el `CRON_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
- **Preview** (ramas y PR) puede apuntar al proyecto **dev** de Supabase: repite las variables con los valores de dev y marca solo *Preview*.
- Las `NEXT_PUBLIC_*` se incrustan **al compilar**. Si cambias una, haz **Redeploy**; guardarla no basta.

**3. Primer deploy**
1. Pulsa *Deploy* y espera el build (1–3 min). Si falla, abre los *Build Logs*. Lo típico es una variable que falta: `src/instrumentation.ts` la valida y te dice cuál.
2. Anota la URL de producción, `https://<proyecto>.vercel.app`, y úsala de momento en lugar de `tudominio.com` en:
   - Supabase prod → *Auth → URL Configuration*: Site URL `https://<proyecto>.vercel.app` y Redirect URL `https://<proyecto>.vercel.app/auth/callback`;
   - Google Cloud → *Authorized JavaScript origins*: `https://<proyecto>.vercel.app`.
3. Entra con Google en la URL y comprueba que vuelves logueado a la Home.

**4. Cron**
- *Settings → Cron Jobs*: debe aparecer `/api/cron/daily` a las `0 9 * * *` (09:00 UTC = 04:00 en Ecuador). En Hobby puede ejecutarse en cualquier momento dentro de esa hora.
- Pruébalo con *Run*: la respuesta debe ser `{"reminders":…,"emails":…}`.
- Sin auth responde 401:
  ```bash
  curl https://<proyecto>.vercel.app/api/cron/daily             # → 401
  curl -H "Authorization: Bearer <CRON_SECRET de prod>" https://<proyecto>.vercel.app/api/cron/daily
  ```

**5. Despliegues siguientes**
- Cada `git push` a `main` despliega a producción automáticamente.
- Cada push a otra rama crea una *Preview*.
- Si cambias una migración, aplícala a prod **antes** de hacer push del código que la usa (4.1).

### 4.4 Resend en prod
1. https://resend.com → *Domains → Add Domain* → `tudominio.com`. Región: la más cercana, por ejemplo `us-east-1`.
2. Resend muestra 3–4 registros (MX y TXT para SPF en `send`, TXT `resend._domainkey` para DKIM y DMARC opcional). Cópialos tal cual en Cloudflare → *DNS → Records*, con el proxy en **DNS only**.
3. *Verify*. Tarda de minutos a 1 h. Todo debe quedar en verde.
4. En Vercel: `EMAIL_FROM` = `Amigo Secreto <hola@tudominio.com>` → **Redeploy**.
- [ ] Envía un email de prueba haciendo un sorteo real con 3 cuentas propias.
- Sin dominio verificado, Resend solo entrega a tu propio correo (`onboarding@resend.dev`).

### 4.5 Conectar el dominio de Cloudflare a Vercel
1. Vercel → proyecto → *Settings → Domains → Add* → escribe `tudominio.com`.
   - Acepta la sugerencia de añadir también `www.tudominio.com`, con redirección al dominio raíz.
2. Vercel muestra los registros que necesita. En Cloudflare → tu dominio → *DNS → Records → Add record*:

| Tipo | Nombre | Valor | Proxy |
|---|---|---|---|
| `A` | `@` | `76.76.21.21`, o el que indique Vercel | **DNS only** (nube gris) |
| `CNAME` | `www` | `cname.vercel-dns.com`, o el que indique Vercel | **DNS only** (nube gris) |

   ⚠️ **Nube gris, no naranja.** Con el proxy de Cloudflare activo, los certificados SSL de Vercel y Cloudflare chocan y aparecen errores *too many redirects*.
3. Espera a que Vercel marque ✅ *Valid Configuration*. El SSL se emite solo, en minutos.
4. Cambia la URL temporal por el dominio en todos los sitios:
   - Vercel: `NEXT_PUBLIC_SITE_URL=https://tudominio.com` → **Redeploy**;
   - Supabase prod → *Auth → URL Configuration*: Site URL y Redirect URLs (`https://tudominio.com/auth/callback`). Puedes dejar también la de `vercel.app`;
   - Google Cloud: *Authorized JavaScript origins* y *Branding* (inicio, `/privacidad`, `/terminos` y *Authorized domains* con `tudominio.com`).
5. Prueba el login completo en `https://tudominio.com`.

### 4.6 SEO: que Google te encuentre

**Lo que ya hace el código** (no tienes que tocar nada):

| Qué | Dónde | Para qué |
|---|---|---|
| Landing pública en `/` | `src/app/(marketing)/bienvenida` + reescritura en `src/lib/supabase/proxy.ts` | Sin sesión (Google incluido), `/` muestra la landing. Con sesión, tus grupos. La URL indexada siempre es `/` |
| Título, descripción y palabras clave | `src/features/landing/content.ts` (`SEO`) | Lo que sale en los resultados de Google |
| `robots.txt` | `src/app/robots.ts` | Permite `/`, `/privacidad` y `/terminos`; bloquea todo lo privado (grupos, invitaciones, cuenta…) |
| `sitemap.xml` | `src/app/sitemap.ts` | Lista de páginas públicas para Google |
| `noindex` | `src/app/(app)/layout.tsx` y `/login` | Las páginas privadas nunca salen en Google |
| Imagen al compartir | `src/app/opengraph-image.png` (1200×630) | Vista previa en WhatsApp, Facebook y X |
| Datos estructurados | `StructuredData` (JSON-LD) | Google entiende que es una app web gratuita y lee las preguntas frecuentes |
| Iconos y manifest | `src/app/icon.svg`, `apple-icon.png`, `manifest.ts` | Pestaña, "añadir a pantalla de inicio" |
| Guías (contenido) | `/guias` + 4 artículos (`src/features/guides/content.ts`) | Búsquedas concretas con menos competencia: reglas, ideas de regalos, a distancia, amigo invisible. Enlazadas desde la landing y en el sitemap |
| 404 de verdad | `src/app/not-found.tsx` + proxy para guías inexistentes | Google penaliza los "soft 404" (página de error con estado 200) |

Para cambiar textos de la landing (y del FAQ que lee Google), edita **solo** `src/features/landing/content.ts`.

**Añadir una guía nueva:** añade un objeto al array `GUIDES` en `src/features/guides/content.ts` (slug, título, descripción, secciones). Página, sitemap, enlaces internos y datos estructurados salen solos. El test `content.test.ts` vigila que título y descripción tengan el largo que muestra Google. Lo ideal es publicar las guías de temporada en **septiembre–octubre**, antes del pico de búsquedas de noviembre y diciembre.

**Lo que haces tú, una vez, con el dominio ya funcionando:**
1. **Google Search Console:** https://search.google.com/search-console → *Add property* → **Domain** → `secreamigo.com`.
   - Te da un registro **TXT** → Cloudflare → *DNS → Add record* → Type `TXT`, Name `@`, Content el valor → *Save* → vuelve y pulsa *Verify*.
   - Es la misma verificación que pide Google para el logo (4.2-G): se hace una sola vez.
2. **Enviar el sitemap:** Search Console → *Sitemaps* → escribe `sitemap.xml` → *Submit*. Debe quedar en "Success".
3. **Pedir la indexación de la portada:** Search Console → arriba, *URL inspection* → pega `https://secreamigo.com/` → **Request indexing**.
4. **Comprobar los datos estructurados:** https://search.google.com/test/rich-results → pega tu URL. Debe detectar *FAQ* y *Software App* sin errores.
5. **Comprobar la vista previa al compartir:** pega el enlace en un chat de WhatsApp contigo mismo. Debe salir la imagen de las cartas con el título. Si sale una versión vieja, WhatsApp la tiene en caché unas horas.
6. **Velocidad:** https://pagespeed.web.dev → tu URL → objetivo: verde en las 4 métricas en móvil.

**Qué esperar:** Google tarda de unos días a unas semanas en indexar un dominio nuevo. Los primeros días, busca `site:secreamigo.com` para ver qué ha indexado. Lo que más ayuda después es que la gente comparta el enlace (cada invitación por WhatsApp es un enlace a tu dominio).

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
