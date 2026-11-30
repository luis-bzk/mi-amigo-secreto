# 00 · Índice y visión general

Plan de ejecución de **Amigo Secreto**, una web mobile-first para organizar sorteos de amigo secreto con login de Google, grupos con invitación por enlace o código, sorteo con animación de cartas y revelado tipo póker.

Cada documento es **una fase ejecutable**. Se hacen en orden: cada fase deja algo funcionando y verificable antes de pasar a la siguiente.

| # | Documento | Resultado al terminar |
|---|---|---|
| 01 | [Cuentas y servicios](01-cuentas-y-servicios.md) | Supabase y Google OAuth creados, todas las llaves en `.env.local` |
| 02 | [Setup del proyecto](02-setup-proyecto.md) | Next.js corriendo, linters y convenciones aplicadas |
| 03 | [Design system](03-design-system.md) | Tokens, fuentes, componentes base y cartas SVG |
| 04 | [Base de datos](04-base-de-datos.md) | Tablas, RLS y funciones RPC migradas en Supabase |
| 05 | [Autenticación](05-autenticacion.md) | Login con Google, sesión y redirección segura |
| 06 | [Home y crear grupo](06-home-y-crear-grupo.md) | Lista de mis grupos y creación de grupo |
| 07 | [Invitaciones y unión](07-invitaciones-y-union.md) | Enlace, código, compartir, pop-up y formulario de carta |
| 08 | [Sala y gestión](08-sala-y-gestion.md) | Sala con cartas, opciones por carta y menú de admin |
| 09 | [Sorteo](09-sorteo.md) | Sorteo seguro en servidor, animación de barajado y re-sorteo |
| 10 | [Revelado](10-revelado.md) | Baraja, gesto de arrastre y carta del amigo secreto |
| 11 | [Notificaciones](11-notificaciones.md) | Notificaciones internas en tiempo real y emails |
| 12 | [Cuenta y privacidad](12-cuenta-y-privacidad.md) | Ajustes de cuenta, borrado de cuenta y páginas legales |
| 13 | [Calidad y despliegue](13-calidad-y-despliegue.md) | Tests, producción en Vercel y checklist de seguridad |
| 14 | [Backlog fase 2](14-backlog-fase-2.md) | Ideas futuras anotadas |

---

## Stack

| Capa | Elección | Motivo |
|---|---|---|
| Framework | **Next.js** (App Router, última estable) + TypeScript | SSR, Server Actions y validación en servidor |
| BaaS | **Supabase** (Postgres, Auth, Realtime) | Transacciones para el sorteo, RLS y Google OAuth integrado |
| Estilos | **CSS Modules** + design tokens en CSS custom properties | Sin Tailwind; un cambio de valor se hace en un solo sitio |
| Formularios | **react-hook-form** + **zod** | Un esquema compartido entre cliente y servidor |
| Animación | **motion** (`motion/react`) | Drag, springs y layout animations para las cartas |
| Iconos | **lucide-react** | Iconos de línea, coherentes con el estilo |
| Email | **Resend** (plan gratuito) | 3.000 correos al mes |
| Hosting | **Vercel** (Hobby) | Despliegue de Next.js y cron diario gratis |

## Diseño

La dirección visual "Mesa navideña" está en el canvas: https://claude.ai/artifact/Scdp49ERv2KDA8a1fBLd4e

- Tapete verde de fondo, cartas de papel con borde de tinta y sombras **duras** (sin blur).
- Baraja navideña: frente con corona de acebo, palo e inicial en las esquinas, y reverso rojo con patrón de copos y acebo.
- **Prohibido:** glassmorphism, sombras difusas, degradados de fondo, radios ≥ 24px y emojis como iconos.

## Reglas de negocio clave (resumen)

- Solo login con Google. Del perfil de Google se guarda únicamente el nombre, el correo y el avatar.
- **Grupo:** nombre, fecha y hora del evento, **fecha límite para unirse**, lugar, presupuesto y **máximo de participantes (3–50, lo elige el organizador)**.
- **Estados del grupo:** `open` → `closed` → `drawn` → `finished`.
  - Pasa a `closed` cuando el organizador cierra, cuando vence la fecha límite o cuando se llena el cupo.
- **Unirse:** siempre con un pop-up de confirmación y el formulario de "tu carta" (nombre, pista obligatoria, opcionales rápidos).
- **El organizador también participa.** Mínimo 3 participantes para sortear.
- **Sorteo:** solo en el servidor, aleatorio y sin que a nadie le toque él mismo.
  - **Nadie puede ver las asignaciones de otros, tampoco el organizador.**
- **Re-sorteo:** doble confirmación y escribir el nombre del grupo. Máximo 3 re-sorteos.
- **Expulsar** implica bloquear: el expulsado no puede volver a entrar salvo que el organizador lo desbloquee.
- **Si alguien borra su cuenta** con el grupo sorteado: se deshace el sorteo, el grupo vuelve a `closed` y se notifica a todos.
- **Notificaciones internas** en tiempo real. Email solo para "se hizo el sorteo" y "faltan 2 días".

## Cómo usar estos documentos

1. Abre la fase y lee **Objetivo** y **Prerrequisitos**.
2. Ejecuta las **Tareas** en orden y marca los checkboxes.
3. No pases a la siguiente fase sin cumplir los **Criterios de aceptación**.
4. Si una decisión cambia, actualiza el documento afectado y el resumen de este índice.
