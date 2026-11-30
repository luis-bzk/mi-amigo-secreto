# 02 · Setup del proyecto y convenciones

## Objetivo
Crear el proyecto Next.js con la estructura de carpetas, las dependencias, los linters (incluido Stylelint para obligar a usar tokens) y las convenciones de código que se aplican en todas las fases.

## Prerrequisitos
- Fase 01 completa.

---

## Tareas

### 1. Crear el proyecto
La carpeta ya existe (contiene `prompt` y `docs/`), así que se crea en el directorio actual:
```bash
npx create-next-app@latest . --typescript --eslint --app --src-dir --import-alias "@/*" --no-tailwind --turbopack
```
- Si pregunta por React Compiler, responde **Sí**.
- Si se queja de que la carpeta no está vacía, crea el proyecto en una subcarpeta temporal y mueve los archivos.

```bash
git init
git add . && git commit -m "chore: scaffold Next.js"
```

### 2. Dependencias
```bash
# Runtime
npm i @supabase/supabase-js @supabase/ssr zod react-hook-form @hookform/resolvers motion lucide-react clsx server-only resend

# Desarrollo
npm i -D supabase stylelint stylelint-config-standard stylelint-declaration-strict-value postcss-custom-media prettier vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom @playwright/test
```

### 3. Supabase CLI: login y vínculo con el proyecto
```bash
npx supabase login                               # pega el access token de la fase 01
npx supabase init                                # crea /supabase con config.toml
npx supabase link --project-ref <project-ref>    # pide la database password
```

### 4. Scripts de `package.json`
```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint && stylelint \"src/**/*.css\"",
    "lint:css": "stylelint \"src/**/*.css\"",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:new": "supabase migration new",
    "db:push": "supabase db push",
    "db:types": "supabase gen types typescript --linked --schema public > src/types/database.ts"
  }
}
```
> En Next.js 16, `next lint` desaparece. Si es tu versión, cambia `lint` por `eslint . && stylelint "src/**/*.css"`.

### 5. Variables de entorno
- [ ] Crea `.env.local` con los valores de la fase 01 y `.env.example` sin valores.
- [ ] Comprueba que `.gitignore` incluye `.env*` y **excluye** `.env.example`:
  ```gitignore
  .env*
  !.env.example
  ```
- [ ] Crea `src/lib/env.ts`, que valida las variables con zod al arrancar. Si falta alguna, la app falla con un mensaje claro:
  ```ts
  import { z } from 'zod';

  const publicSchema = z.object({
    NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
    NEXT_PUBLIC_SITE_URL: z.string().url(),
  });

  export const publicEnv = publicSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
  ```
  Y `src/lib/env.server.ts`, que empieza con `import 'server-only'` y valida `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` (opcional hasta la fase 11), `EMAIL_FROM` y `CRON_SECRET`.

### 6. Estructura de carpetas
```
src/
  app/                          # Solo rutas: page.tsx, layout.tsx, loading.tsx, error.tsx
    (auth)/login/
    (app)/                      # Rutas protegidas, con layout que exige sesión
      page.tsx                  # Home
      groups/new/
      groups/[groupId]/
      notifications/
      account/
    invite/[token]/
    join/
    auth/callback/route.ts
    api/cron/daily/route.ts
  components/
    ui/                         # Átomos y moléculas genéricos: Button, Modal, BottomSheet...
    cards/                      # PlayingCard, CardBack, Deck, SuitIcon, HollyWreath
    layout/                     # AppHeader, PageContainer
  features/                     # Lógica por dominio
    auth/
    groups/        { components/, hooks/, actions.ts, schemas.ts, queries.ts }
    members/
    invites/
    draw/
    reveal/
    notifications/
    account/
  lib/
    supabase/      { client.ts, server.ts, admin.ts, proxy.ts }
    env.ts, env.server.ts
    errors.ts                   # Mapea códigos de error de la base de datos a mensajes en español
    result.ts                   # Tipo Result<T> que devuelven las Server Actions
    dates.ts
  styles/
    tokens/        { colors.css, spacing.css, typography.css, radius.css, shadows.css, motion.css, z-index.css, sizes.css }
    media.css                   # @custom-media
    reset.css
    globals.css
  types/
    database.ts                 # Generado con npm run db:types
supabase/
  migrations/
  config.toml
docs/plan/
```

### 7. Convenciones de código (obligatorias)

**Componentes**
- Un componente por carpeta:
  ```
  Button/
    Button.tsx
    styles.module.css
    index.ts          # export { Button } from './Button';
  ```
- **Atómicos:** si un componente pasa de ~120 líneas o hace dos cosas, se divide.
- **Máximo un `useEffect` por componente.** Si hace falta más lógica, va a un custom hook (`useXxx`) en `features/<dominio>/hooks/`.
- **Máximo 2–3 `useState` por componente.** Si hay más estado, se usa `useReducer` o un custom hook.
- **Server Components por defecto.** `'use client'` solo en hojas interactivas, lo más abajo posible del árbol.
- Props tipadas con `type XxxProps = {...}`. Nada de `any`.

**Estilos**
- **Sin Tailwind ni estilos inline.**
  - Única excepción: pasar valores dinámicos como CSS custom property, por ejemplo `style={{ '--rotation': \`${deg}deg\` }}`.
- **Prohibido escribir valores literales** de color, espaciado, tamaño de fuente, radio, sombra, duración o z-index en un `.module.css`. Siempre `var(--token)`.
- Breakpoints con `@custom-media` (las variables CSS **no funcionan** dentro de `@media`):
  ```css
  /* src/styles/media.css */
  @custom-media --sm (min-width: 480px);
  @custom-media --md (min-width: 768px);
  @custom-media --lg (min-width: 1024px);
  @custom-media --reduced-motion (prefers-reduced-motion: reduce);
  ```
  Uso:
  ```css
  @media (--md) { ... }
  ```
- **Mobile-first:** los estilos base son para el móvil y los breakpoints añaden.

**Formularios y datos**
- `react-hook-form` + `zodResolver`.
  - **El mismo esquema zod** vive en `features/<dominio>/schemas.ts` y se reutiliza en la Server Action.
- Toda mutación se hace en una **Server Action** que:
  1. valida con zod;
  2. llama a la función RPC de Supabase;
  3. devuelve `Result<T>` (`{ ok: true, data } | { ok: false, error: { code, message } }`). Nunca lanza errores al cliente.
- Los errores de la base de datos llegan como códigos (`GROUP_FULL`, `NOT_OWNER`...) y `lib/errors.ts` los traduce a mensajes en español.

**Iconos y animación**
- Iconos: `lucide-react`. Nunca emojis.
- Animación: `motion/react`.
  - Toda animación respeta `prefers-reduced-motion` (hook `useReducedMotion` de motion).

### 8. Configuración de PostCSS
`postcss.config.mjs`:
```js
export default {
  plugins: {
    'postcss-custom-media': {},
  },
};
```
- [ ] Importa `media.css` **antes** que cualquier otro estilo en `globals.css`.
- [ ] Verifica que `@media (--md)` funciona en un `.module.css`.
  - Si Next no resuelve las custom media de un archivo global dentro de un módulo, añade `@import '@/styles/media.css';` al inicio de los módulos que las usen.

### 9. Stylelint: obligar a usar tokens
`.stylelintrc.json`:
```json
{
  "extends": ["stylelint-config-standard"],
  "plugins": ["stylelint-declaration-strict-value"],
  "rules": {
    "selector-class-pattern": "^[a-z][a-zA-Z0-9]+$",
    "scale-unlimited/declaration-strict-value": [
      ["/color$/", "background-color", "fill", "stroke", "z-index", "font-size", "box-shadow", "border-radius", "transition-duration", "animation-duration", "/^(padding|margin|gap)/"],
      {
        "ignoreValues": ["0", "auto", "inherit", "transparent", "currentColor", "none", "100%", "unset"],
        "ignoreFunctions": false
      }
    ]
  },
  "ignoreFiles": ["src/styles/tokens/**/*.css"]
}
```
Así `padding: 12px` da error y `padding: var(--space-s)` pasa.

### 10. Prettier, Vitest y Playwright
- [ ] `.prettierrc`: `{ "singleQuote": true, "semi": true, "printWidth": 100 }`.
- [ ] `vitest.config.ts` con `environment: 'jsdom'`, `plugins: [react()]` y el alias `@`.
- [ ] `npx playwright install` (descarga los navegadores para los e2e de la fase 13).

### 11. CLAUDE.md (recomendado)
Crea `CLAUDE.md` en la raíz con un resumen de las convenciones de la tarea 7 y un enlace a `docs/plan/00-indice.md`. Así cualquier agente que trabaje en el repo las respeta.

---

## Criterios de aceptación
- [ ] `npm run dev` abre `http://localhost:3000` sin errores.
- [ ] `npm run lint`, `npm run typecheck` y `npm run test` pasan con el proyecto limpio.
- [ ] Un `padding: 12px` en un `.module.css` hace fallar `npm run lint:css`.
- [ ] `@media (--md)` funciona en un `.module.css`.
- [ ] Si falta una variable de entorno, la app falla al arrancar con un mensaje claro.
- [ ] `npx supabase link` está hecho (hay un `supabase/.temp/project-ref`).
- [ ] Primer commit hecho, y `.env.local` **no** está en Git.
