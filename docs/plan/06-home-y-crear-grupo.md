# 06 · Home y crear grupo

## Objetivo
Home con la lista de mis grupos y sus estados, y el flujo para crear un grupo: datos del grupo y mi carta.

## Prerrequisitos
- Fases 03, 04 y 05 completas.

## ✅ Estado: implementada (30-nov-2026)

Cambios respecto al borrador:
- **Nueva migración 10 `my_groups()`.** La Home necesita "¿yo ya revelé?", y `revealed_at` no es legible por columna desde el cliente. Una sola RPC devuelve todo lo que la lista necesita.
- **Fechas.** Se formatean en el navegador con el componente `LocalDateTime` (patrón `useSyncExternalStore`). El servidor corre en UTC y mostraría horas equivocadas.
- **Fecha límite sugerida.** Se rellena desde el `onChange` del campo del evento, sin `useEffect`, mientras el usuario no la haya tocado.
- **Sala provisional.** `/groups/[groupId]` es temporal (`GroupRoomPreview`) para que crear un grupo no termine en un 404. La fase 08 la reemplaza.

---

## Home (`/`)
Diseño: lámina "Home · mis grupos".

**Datos (Server Component)**
```ts
supabase.from('group_members')
  .select('group_id, groups!inner(id, name, event_at, join_deadline, status, max_members, owner_id, effective_status)')
  .eq('user_id', user.id)
```
- Además, el conteo de miembros por grupo, con una consulta agregada o una RPC `my_groups_summary()` si resulta más limpio.
- Orden: primero los grupos que requieren acción (sorteado y sin revelar), luego los abiertos, luego los cerrados y por último los finalizados.

**Componentes**
- `GreetingHeader`: "Hola, {nombre}" y la campana (fase 11).
- `HomeBanners`: banners de acción calculados en el servidor (fase 11). Por ejemplo, "¡Ya se hizo el sorteo en X! Descubre a tu amigo secreto".
- `GroupList` → `GroupListItem`:
  - mini carta (reverso si está sorteado; si no, el número de participantes);
  - nombre del grupo;
  - línea de estado contextual (abajo);
  - `Badge` con el estado.
- `EmptyState` si no tengo grupos: "Aún no estás en ningún grupo", con las dos acciones.
- Acciones fijas abajo: **Crear grupo** (primary) y **Unirme con código** (secondary → `/join`).

**Línea de estado contextual**

| Estado | Texto |
|---|---|
| `open` | "Inscripción hasta el 15 dic · 7/50" |
| `closed` | "Inscripciones cerradas · esperando sorteo" |
| `drawn` y yo sin revelar | "¡Descubre a tu amigo secreto!" (resaltado) |
| `drawn` y yo revelé | "Evento el 24 dic · 21:00" |
| `finished` | "Finalizado" (atenuado) |

---

## Crear grupo (`/groups/new`)

Formulario en **3 pasos** dentro de una misma página. Un único `useForm`; cada paso valida solo sus campos con `trigger([...])`.

**Paso 1 · El grupo**

| Campo | Tipo | Validación |
|---|---|---|
| Nombre del grupo* | texto | 3–60 |
| Descripción / normas | textarea | ≤ 500. Placeholder: "Nada de bromas pesadas, ¡que sea algo útil!" |
| Lugar | texto | ≤ 120 |

**Paso 2 · Fechas, presupuesto y participantes**

| Campo | Tipo | Validación |
|---|---|---|
| Fecha y hora del evento* | `DateTimeField` | Futura |
| Fecha límite para unirse* | `DateTimeField` | Futura y ≤ evento. Por defecto, 3 días antes del evento a las 23:59. |
| Presupuesto mín. / máx. | número + moneda (`Select`: EUR, USD, MXN, PEN, COP, ARS, CLP) | ≥ 0; máx ≥ mín |
| Máximo de participantes* | `Stepper` | **3–50**, por defecto 10. Ayuda: "Al completarse, las inscripciones se cierran solas". |

**Paso 3 · Tu carta** (el organizador también participa)
- Es el mismo componente `MemberCardForm` de la fase 07 (nombre, pista, intereses, evita, tallas).
- Arriba, una vista previa en vivo de su `PlayingCard`.

**Envío**
- Server Action `createGroup(input)`:
  1. valida con `createGroupSchema` (zod, compartido con el cliente);
  2. convierte las fechas a ISO con zona horaria;
  3. llama a `rpc('create_group', ...)`;
  4. devuelve `Result<{ groupId }>`.
- Si va bien → `redirect('/groups/{id}?created=1')`. La sala abre automáticamente la hoja "Invitar participantes" (fase 07).

**Fechas y zona horaria**
- `datetime-local` no lleva zona horaria. El cliente la convierte con `new Date(value).toISOString()`, que usa la hora local del organizador, y envía ISO.
- Se muestra siempre con `Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })` en la zona del que mira. Helpers en `src/lib/dates.ts`.

**Esquema zod** (`features/groups/schemas.ts`)
```ts
export const groupDetailsSchema = z.object({
  name: z.string().trim().min(3).max(60),
  description: z.string().trim().max(500).optional(),
  location: z.string().trim().max(120).optional(),
  eventAt: z.coerce.date(),
  joinDeadline: z.coerce.date(),
  budgetMin: z.coerce.number().min(0).optional(),
  budgetMax: z.coerce.number().min(0).optional(),
  currency: z.enum(['EUR', 'USD', 'MXN', 'PEN', 'COP', 'ARS', 'CLP']),
  maxMembers: z.coerce.number().int().min(3).max(50),
})
  .refine(d => d.joinDeadline > new Date(), { path: ['joinDeadline'], message: 'Debe ser una fecha futura' })
  .refine(d => d.eventAt >= d.joinDeadline, { path: ['eventAt'], message: 'El evento debe ser después de la fecha límite' })
  .refine(d => d.budgetMin == null || d.budgetMax == null || d.budgetMax >= d.budgetMin,
          { path: ['budgetMax'], message: 'Debe ser mayor o igual que el mínimo' });

export const createGroupSchema = groupDetailsSchema.and(memberCardSchema); // memberCardSchema: fase 07
```

---

## Criterios de aceptación
- [ ] Crear un grupo me lleva a su sala, y en Home aparece con el badge "Abierto".
- [ ] No se puede elegir una fecha límite pasada ni un evento anterior a la fecha límite. Error en el cliente **y** en el servidor (pruébalo saltándote el cliente con una llamada directa a la action).
- [ ] El máximo de participantes solo acepta 3–50.
- [ ] Home muestra los estados correctos y el orden por prioridad.
- [ ] Home vacía muestra el `EmptyState` con las dos acciones.
