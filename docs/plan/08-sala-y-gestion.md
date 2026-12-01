# 08 · Sala del grupo y gestión (opciones de carta y admin)

## Objetivo
La sala del grupo (`/groups/[groupId]`) antes del sorteo: cartas de los participantes, banners de estado, **opciones al tocar una carta**, **menú del organizador** y del participante, y edición de grupo y carta.

## Prerrequisitos
- Fase 07 completa.

## ✅ Estado: implementada (30-nov-2026)

Notas:
- **Estado efectivo.** Se calcula en TypeScript (`effectiveStatus`) con la misma regla que la base de datos, porque los tipos generados no conocen la columna virtual.
- **Nombre bloqueado tras el sorteo.** Se marca `readOnly`, no `disabled`, porque react-hook-form envía los campos `disabled` como `undefined`.
- **Editar grupo.** Se monta solo en el cliente (`ClientOnly`): las fechas se muestran en la zona horaria del navegador.
- **Pendiente para la fase 09:** el botón "Iniciar sorteo", "Estado de las cartas" y "Repetir sorteo".
- La vista del grupo sorteado llegó en la fase 10 (`RevealArea`); `DrawnPlaceholder` se eliminó.
- **Realtime de miembros: pospuesto.** La sala se actualiza al navegar o recargar.

---

## 1. Página y datos
`app/(app)/groups/[groupId]/page.tsx` (Server Component):
1. Consultas:
   - `groups`: `id, name, description, event_at, join_deadline, location, budget_min, budget_max, currency, max_members, status, effective_status, owner_id, draw_count`.
   - `group_members`: `user_id, display_name, suit, joined_at`, ordenados por `joined_at`.
   - `rpc('get_my_member')`: mi carta y mis flags `shuffle_seen` / `revealed`.
2. Si no soy miembro, RLS no devuelve el grupo → `notFound()`. Mensaje: "Este grupo no existe o ya no formas parte de él".
3. Decide la vista:

| effective_status | Vista |
|---|---|
| `open` / `closed` | **Mesa** (esta fase) |
| `drawn` / `finished` | **Revelado** (fase 10): animación, baraja o carta según mis flags |

Diseño: lámina "Sala · antes del sorteo".

## 2. Componentes de la mesa
- `GroupHeader`: botón volver, nombre del grupo y `IconButton` ⋯ (abre `GroupMenuSheet`).
- `GroupInfoStrip`: 3 celdas (Evento, Presupuesto, Unirse hasta). Al tocarla se abre `GroupInfoSheet` con descripción, lugar y fechas completas.
- `GroupStatusBanner`:

| Situación | Banner |
|---|---|
| open | "El sorteo aún no empieza · {n} de {max} en la mesa" |
| open y la fecha límite en < 48 h | "Las inscripciones cierran {en 1 día}" (tono warning) |
| closed (manual o fecha) | "Inscripciones cerradas · esperando el sorteo" |
| closed por cupo | "¡Mesa completa! Esperando el sorteo" |
| closed y yo organizador con < 3 | "Hacen falta al menos 3 participantes para sortear" |

- `CardTable`: rejilla de 3 columnas de `PlayingCard` (mi carta con `mine`). El organizador lleva la etiqueta "Organiza" bajo su carta.
  - La entrada de cartas nuevas se anima con un stagger corto.
  - **Opcional:** suscripción Realtime a `group_members` para ver llegar a la gente en vivo. Si no, `router.refresh()` al volver a la pestaña.
- `TableActions` (barra inferior fija) según rol y estado:

| Rol / estado | Acciones |
|---|---|
| Organizador · open | **Invitar** (secondary) · **Cerrar e iniciar sorteo** (primary) |
| Organizador · closed | **Iniciar sorteo** (primary, deshabilitado si < 3) · Reabrir (en el menú) |
| Participante · open/closed | **Editar mi carta** (secondary) |

## 3. Opciones al tocar una carta (`CardOptionsSheet`)
Tocar una carta abre un `BottomSheet` con la carta en grande arriba y las opciones debajo.

| Quién toca | Qué carta | Contenido |
|---|---|---|
| Cualquiera | **La mía** | "Tu carta" · **Editar mi carta** · (no organizador) **Salir del grupo** |
| Participante | Otra | Nombre · "Se unió el {fecha}" · etiqueta "Organiza" si aplica. Sin acciones, y **sin pistas**: son secretas hasta el sorteo. |
| Organizador | Otra | Nombre · fecha de unión · **Expulsar del grupo** (danger) |

**Expulsar** → `ConfirmDialog` (tone danger):
> **¿Expulsar a {nombre}?**
> Saldrá del grupo y **no podrá volver a unirse** con el enlace ni con el código. Podrás desbloquearle desde *Ajustes del grupo → Bloqueados*.

→ `kickMember(groupId, userId)` → toast "{nombre} fue expulsado" y su carta sale de la mesa con una animación.

**Salir del grupo** → `ConfirmDialog`: "¿Salir de «{grupo}»? Podrás volver a unirte con la invitación mientras esté abierto." → `leaveGroup` → `redirect('/')`.

## 4. Menú ⋯ del grupo (`GroupMenuSheet`)

**Organizador**

| Opción | Visible cuando | Acción |
|---|---|---|
| Invitar participantes | open | `InviteSheet` (fase 07) |
| Editar grupo | open / closed | `/groups/{id}/edit` |
| Cerrar inscripciones | open | `ConfirmDialog` → `rpc('set_group_open', false)` |
| Reabrir inscripciones | closed, fecha límite futura y cupo libre | `rpc('set_group_open', true)`. Si la fecha venció, sugiere "Edita la fecha límite primero". |
| Estado de las cartas | drawn | `RevealStatusSheet` (fase 10) |
| Bloqueados | siempre | `BansSheet`: lista con **Desbloquear** |
| Repetir sorteo | drawn y `draw_count < 4` | Flujo de re-sorteo (fase 09) |
| Eliminar grupo | siempre | `ConfirmDialog` danger con `requireText={groupName}` → `rpc('delete_group')` → Home |

**Participante**

| Opción | Visible cuando |
|---|---|
| Información del grupo | siempre |
| Editar mi carta | no finished (tras el sorteo solo las pistas) |
| Salir del grupo | open / closed |

## 5. Editar grupo (`/groups/[groupId]/edit`)
- Reutiliza los pasos 1–2 del formulario de creación con los valores actuales.
- Validaciones extra:
  - `maxMembers` ≥ participantes actuales, con el mensaje "Ya hay {n} participantes".
  - Si la fecha límite se mueve al futuro y el grupo estaba cerrado por fecha, se ofrece "¿Reabrir inscripciones?".
- `updateGroup` → `rpc('update_group')`.
- Solo `open` / `closed`. Tras el sorteo, la página muestra "El grupo ya está sorteado".

## 6. Editar mi carta (`/groups/[groupId]/card`)
- `MemberCardForm` con los valores de `get_my_member`.
- Tras el sorteo, el campo nombre queda deshabilitado con la nota "Tu nombre ya no se puede cambiar porque el sorteo está hecho".
- `updateMyMember` → `rpc('update_my_member')`.

## 7. Server Actions de esta fase (`features/groups/actions.ts`, `features/members/actions.ts`)
`kickMember`, `unbanMember`, `listBans`, `leaveGroup`, `setGroupOpen`, `updateGroup`, `deleteGroup` y `updateMyMember`.

Cada una:
1. comprueba el usuario con `getCurrentUser()`;
2. valida la entrada con zod (los `uuid` con `z.string().uuid()`);
3. llama a la RPC;
4. ejecuta `revalidatePath('/groups/{id}')` y `revalidatePath('/')`;
5. devuelve `Result`.

**La UI oculta botones, pero la seguridad la pone la RPC.**

## 8. Estados de carga y error
- `loading.tsx` de la sala: esqueleto de 6 cartas boca abajo (`CardBack`) con una animación de opacidad suave.
- `error.tsx`: "No pudimos cargar el grupo" + Reintentar.

---

## Criterios de aceptación
- [ ] Veo todas las cartas con mi carta destacada. Las cartas de otros **no** muestran pistas en ningún sitio, ni siquiera en la respuesta de red. Compruébalo en DevTools → Network.
- [ ] Tocar mi carta muestra Editar y Salir. Tocar otra como participante muestra solo información.
- [ ] Como organizador puedo expulsar. El expulsado recibe la notificación y no puede volver a unirse; tras desbloquearle, sí puede.
- [ ] Un participante no puede expulsar aunque llame a la action a mano: la RPC devuelve `NOT_OWNER`.
- [ ] Cerrar, reabrir, editar y eliminar funcionan con sus restricciones.
- [ ] Eliminar el grupo exige escribir el nombre exacto y notifica a los miembros.
- [ ] La vista se ve correcta a 360px, 390px y 430px de ancho.
