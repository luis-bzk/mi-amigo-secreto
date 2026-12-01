# Amigo Secreto 🎁

Web app mobile-first para organizar el sorteo del amigo secreto: creas un grupo, invitas por enlace o código, cada uno escribe su carta con pistas, el organizador baraja y cada participante saca su carta para descubrir a quién regalar.

**Producción:** https://secreamigo.com

## Qué hace

- **Login solo con Google.**
- **Grupos de 3 a 50 personas**:
  - fecha del evento, fecha límite para unirse, presupuesto y lugar;
  - el organizador puede cerrar y reabrir las inscripciones, expulsar (con bloqueo) y editar el grupo.
- **Invitaciones por enlace o código de 8 caracteres**, siempre con confirmación. Los nombres son únicos por grupo, sin distinguir mayúsculas ni acentos.
- **"Tu carta"**: nombre, pista, intereses, qué evitar y tallas.
- **Sorteo en el servidor**:
  - nadie se toca a sí mismo y nadie, ni el organizador, ve las parejas;
  - animación de barajado mientras se hace;
  - se puede repetir hasta 3 veces, con doble confirmación.
- **Revelado**: arrastras la carta del mazo (o pulsas "Sacar carta"), gira estilo póker y aparece tu amigo secreto con sus pistas.
- **Notificaciones**:
  - campana en tiempo real y página `/notifications`;
  - banners en el inicio;
  - emails (sorteo y "faltan 2 días") con Resend;
  - cron diario.
- **Cuenta**: nombre por defecto, preferencia de emails y borrado de cuenta (avisando del impacto en tus grupos).
- **Público**:
  - landing, guías de SEO, `/privacidad` y `/terminos`;
  - `robots.txt`, `sitemap.xml`, Open Graph y JSON-LD.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, React Compiler, Turbopack), React 19 |
| Backend | Supabase: Postgres + RLS + funciones `security definer`, Auth (Google), Realtime |
| UI | CSS Modules con tokens globales (sin Tailwind), `motion`, `lucide-react` |
| Formularios | `react-hook-form` + `zod` 4 |
| Emails | Resend |
| Tests | Vitest (unitarios) y Playwright (E2E) |
| Hosting | Vercel (con cron diario) + dominio en Cloudflare |

## Empezar en local

Requisitos: Node.js 20 o superior, una cuenta de Supabase y un cliente OAuth de Google (ver [docs/plan/01](docs/plan/01-cuentas-y-servicios.md)).

```bash
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev                  # http://localhost:3000
```

Variables de `.env.local`:

| Variable | Qué es |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto (`https://<ref>.supabase.co`, **sin** `/rest/v1`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_…`). Solo servidor |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` en local |
| `CRON_SECRET` | Mínimo 32 caracteres: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `RESEND_API_KEY` | Opcional: sin ella la app funciona, pero no envía emails |
| `EMAIL_FROM` | Opcional: `Amigo Secreto <hola@tudominio.com>` (dominio verificado en Resend) |

Las variables se validan al arrancar (`src/instrumentation.ts`): si falta alguna, el error dice cuál. **Nunca** subas `.env.local` ni el archivo `llaves`.

`/dev/ui` (solo en desarrollo) muestra todos los componentes, el barajado y el revelado sin necesidad de servidor.

## Scripts

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build de producción y servirlo |
| `npm run lint` | ESLint + Stylelint (obliga a usar tokens en el CSS) |
| `npm run typecheck` | Tipos de rutas + TypeScript |
| `npm test` | Tests unitarios (Vitest) |
| `npm run test:e2e` | Tests E2E (Playwright) |
| `npm run db:new -- <nombre>` | Nueva migración en `supabase/migrations/` |
| `npm run db:push` | Aplica las migraciones al proyecto enlazado |
| `npm run db:types` | Regenera `src/types/database.ts` |
| `npm run db:check` | Comprobaciones de la base de datos (en una transacción que se deshace) |

> **Supabase CLI 3.x:** los comandos van contra la base de datos **local** salvo que pases `--remote` (los scripts `db:*` ya lo hacen). Todos actúan sobre el proyecto **enlazado**. Para cambiar entre dev y prod, usa `npx supabase link --project-ref <ref>` y comprueba a cuál apuntas antes de hacer `db:push`.

## Estructura

```
src/
  app/                  Rutas (App Router)
    (app)/              Zona privada: inicio, grupos, invitaciones, cuenta, notificaciones
    (auth)/login        Login con Google
    (marketing)/        Landing pública (/) y guías (/guias)
    (legal)/            /privacidad y /terminos
    api/cron/daily      Cron diario (Vercel)
    dev/                Solo desarrollo: /dev/ui y /dev/og
  components/           UI genérica (ui/, cards/, layout/)
  features/<dominio>/   Lógica por dominio: actions, queries, schemas, hooks, components
  lib/                  Supabase (client/server/admin/proxy), env, Result, fechas, motion
  styles/               Tokens (colores, espacios, tipografía…) y breakpoints
  proxy.ts              Sesión + redirecciones + landing en "/" para visitantes sin sesión
supabase/
  migrations/           Esquema, RLS, RPCs y permisos (fuente de verdad de las reglas)
  tests/db-checks.sql   Comprobaciones de seguridad y del sorteo
docs/
  plan/                 Plan por fases (00–14), con estado y decisiones de cada una
  brand/                Logo y cómo regenerar iconos e imagen para compartir
```

## Convenciones

Resumen (el detalle está en [CLAUDE.md](CLAUDE.md)):

- **Componentes:** uno por carpeta (`Name/Name.tsx`, `styles.module.css`, `index.ts`), máximo un `useEffect` por componente y pocos estados.
- **Estilos:** sin Tailwind ni estilos inline. En los `.module.css` solo se usan tokens `var(--…)`, y Stylelint lo comprueba.
- **Mutaciones:** Server Actions que validan con zod, llaman a una RPC y devuelven un `Result`.
- **Reglas de negocio y permisos:** viven en Postgres (RLS + RPCs), no solo en la UI.
- **Textos de la UI en español;** el código y los comentarios en inglés.

## Despliegue

Guía completa y paso a paso en [docs/plan/13-calidad-y-despliegue.md](docs/plan/13-calidad-y-despliegue.md):

- **Supabase prod:** proyecto separado de dev.
- **Google Auth Platform:** campo por campo.
- **Vercel:** variables de entorno y cron.
- **Dominio en Cloudflare.**
- **Resend.**
- **SEO** y Search Console.

Cada push a `main` despliega a producción automáticamente.

## Documentación

El índice del plan está en [docs/plan/00-indice.md](docs/plan/00-indice.md). Cada fase indica qué se hizo, las decisiones tomadas y lo que queda pendiente.
