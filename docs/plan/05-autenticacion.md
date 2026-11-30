# 05 · Autenticación con Google

## Objetivo
Login y registro solo con Google, sesión persistente mediante cookies, rutas protegidas y **redirección segura** al destino original (por ejemplo, un enlace de invitación).

## Prerrequisitos
- Fases 01, 02 y 04 completas.

---

## Flujo
```
Usuario sin sesión abre /invite/abc
  → proxy detecta que no hay sesión → redirige a /login?next=/invite/abc
  → "Continuar con Google" → signInWithOAuth({ redirectTo: SITE_URL/auth/callback?next=/invite/abc })
  → Google → Supabase (/auth/v1/callback) → tu app /auth/callback?code=...&next=/invite/abc
  → exchangeCodeForSession(code) → redirect a safeNext(next) = /invite/abc
```

## Tareas

### 1. Clientes de Supabase
- [ ] `src/lib/supabase/client.ts`, `server.ts` y `admin.ts` según la fase 04.
- [ ] Tipados con `Database` desde `src/types/database.ts`.

### 2. Refresco de sesión (`proxy.ts`)
- En Next.js 16 el archivo es `src/proxy.ts`. En Next 15 era `src/middleware.ts` con la función `middleware`; mismo contenido.
- Implementa el patrón oficial de `@supabase/ssr`:
  1. Crea un `createServerClient` que lee y escribe cookies sobre la request y la response.
  2. Llama a `supabase.auth.getUser()` para refrescar el token.
  3. Si **no hay usuario** y la ruta no es pública → redirige a `/login?next=<ruta+query>`.
  4. Si **hay usuario** y la ruta es `/login` → redirige a `/`.
- **Rutas públicas:** `/login`, `/auth/callback`, `/privacidad`, `/terminos`, `/api/cron/*` y los estáticos.
- `config.matcher` excluye `_next/static`, `_next/image`, `favicon.ico` e imágenes.
- ⚠️ En el servidor usa siempre `getUser()`, nunca `getSession()`, para decidir permisos. `getUser()` valida el token contra Supabase.

### 3. Validación de `next` (anti open-redirect)
`src/features/auth/safe-next.ts`:
```ts
export function safeNext(next: string | null | undefined): string {
  if (!next) return '/';
  // Solo rutas internas: empieza por "/", no por "//" ni "/\"
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/';
  try {
    const url = new URL(next, 'http://local');
    if (url.host !== 'local') return '/';
    return url.pathname + url.search;
  } catch {
    return '/';
  }
}
```
- [ ] Tests unitarios. Deben devolver `/` para: `https://evil.com`, `//evil.com`, `/\evil.com`, `javascript:alert(1)` y vacío.
- [ ] Deben aceptar `/invite/abc` y `/groups/1?x=2`.

### 4. Página `/login`
- Diseño: lámina "Login" del canvas (cartas en abanico, título y botón blanco con la "G" de Google).
- `LoginButton` (client) ejecuta:
  ```ts
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: 'select_account' }, // deja elegir cuenta si hay varias
    },
  });
  ```
- Mientras redirige: el botón pasa a `loading`.
- Si vuelve con `?error=...`: banner "No pudimos iniciar sesión. Inténtalo de nuevo".
- Si el `next` es una invitación (`/invite/...` o `/join`), el texto cambia: "Inicia sesión para unirte al grupo".
- Texto legal: "Solo usamos tu nombre y tu correo", con enlace a `/privacidad`.

### 5. Ruta `/auth/callback/route.ts`
```ts
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNext(searchParams.get('next'));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
```

### 6. Layout protegido `(app)/layout.tsx`
- Server Component: `getUser()`. Si no hay usuario → `redirect('/login')`. Es una segunda barrera además del proxy.
- Carga el perfil (`profiles`: `id, full_name, avatar_url`) y lo pasa a un `SessionProvider` de cliente mínimo (solo id y nombre).
- Renderiza `AppHeader`: logo/título, campana de notificaciones (fase 11) y avatar con enlace a `/account`.

### 7. Cerrar sesión
- Server Action `signOut()` → `supabase.auth.signOut()` → `redirect('/login')`.
- Está en `/account` (fase 12).

### 8. Helper `getCurrentUser()`
- `src/features/auth/queries.ts`: envuelto en `cache()` de React para no repetir la consulta en el mismo render.
- Lo usan todas las páginas y Server Actions.
- En las Server Actions, **siempre** se valida el usuario antes de nada.

---

## Criterios de aceptación
- [ ] Iniciar sesión con Google crea la fila en `profiles` con nombre y correo.
- [ ] Sin sesión, abrir `/groups/xyz` lleva a `/login?next=/groups/xyz`, y tras el login vuelve a `/groups/xyz`.
- [ ] `/login?next=https://evil.com` termina en `/` tras el login.
- [ ] Con sesión, abrir `/login` redirige a `/`.
- [ ] La sesión sobrevive a recargar la página y a cerrar el navegador.
- [ ] Un usuario que no es test user de Google ve el error de Google mientras la app está en *Testing*. Es lo esperado.
