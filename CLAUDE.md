@AGENTS.md

# Amigo Secreto

Mobile-first web app for Secret Santa draws. The plan is executed in phases: see `docs/plan/00-indice.md` (Spanish). Each phase doc has tasks and acceptance criteria. Do not skip ahead.

Stack: Next.js 16 (App Router, Cache Components on, React Compiler), Supabase (Postgres + RLS + Auth with Google only), CSS Modules, react-hook-form + zod 4, motion, lucide-react.

UI copy is in Spanish. Code, identifiers and comments are in English.

## Commands
- `npm run dev`, `npm run build`
- `npm run lint` (ESLint + Stylelint), `npm run typecheck`, `npm test`, `npm run test:e2e`
- `npm run db:new -- <name>`, `npm run db:push`, `npm run db:types`

## Non-negotiable conventions
- One component per folder: `Name/Name.tsx`, `Name/styles.module.css`, `Name/index.ts`. Keep components small and single-purpose.
- At most ONE `useEffect` per component; extract logic into custom hooks (`features/<domain>/hooks/`). At most 2–3 `useState`; otherwise `useReducer` or a hook.
- Server Components by default; `'use client'` only on interactive leaves.
- No Tailwind and no inline styles. The only exception is passing dynamic values as CSS custom properties.
- Never write literal colors, spacing, font sizes, radii, shadows, durations or z-index in a `.module.css`. Always use `var(--token)` from `src/styles/tokens/`. Stylelint enforces this.
- Breakpoints use `@custom-media` (`@media (--md)`), defined in `src/styles/media.css` and injected globally by PostCSS.
- Mutations go through Server Actions that:
  - validate with the shared zod schema (`features/<domain>/schemas.ts`);
  - call a Supabase RPC;
  - return `Result<T>` (`src/lib/result.ts`) and never throw to the client.
- Business rules and permissions live in Postgres (RLS + `security definer` functions), not only in the UI.
- Secrets (`SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `CRON_SECRET`) only in files that `import 'server-only'` (`src/lib/env.server.ts`).
- Icons: lucide-react, never emojis in UI. Animations: `motion/react`, and they must respect reduced motion.
- Visual style "Mesa navideña": flat colors, 1.5px ink borders, HARD offset shadows (no blur), small radii.
  - No glassmorphism, no backdrop blur, no gradient backgrounds, no radii ≥ 24px.
  - Design canvas: https://claude.ai/artifact/Scdp49ERv2KDA8a1fBLd4e
- Never commit `.env.local` or the `llaves` file.
