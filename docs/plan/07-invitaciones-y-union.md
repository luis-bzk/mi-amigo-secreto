# 07 · Invitaciones y unión a un grupo

## Objetivo
Invitar por enlace o código, compartir, y unirse con el pop-up de confirmación **siempre** seguido del formulario "Tu carta".

## Prerrequisitos
- Fase 06 completa.

---

## 1. Hoja "Invitar participantes" (organizador)
`InviteSheet` (`BottomSheet`). Se abre desde la sala y automáticamente con `?created=1`.

**Datos:** `rpc('get_group_invite', { p_group_id })`. Solo el organizador obtiene resultado.

**Contenido**
- **Código:** se muestra como `K7MP-Q2XA`, en tipografía display grande. Botón **Copiar código** (`navigator.clipboard.writeText`) con el toast "Código copiado".
- **Enlace:** `${SITE_URL}/invite/{token}`. Botón **Copiar enlace**.
- Botón **Compartir** (primary):
  - Usa `navigator.share({ title, text })` si existe (móvil); si no, copia el mensaje completo.
  - Mensaje:
    ```
    🎁 ¡Te invito al amigo secreto «{nombre}»!
    Únete aquí: {enlace}
    o entra en {SITE_URL}/join con el código {K7MP-Q2XA}
    Tienes hasta el {fecha límite}.
    ```
    Los emojis valen en el texto compartido, no en la UI.
- Acción secundaria: **Regenerar enlace y código**. Pide confirmación ("Los enlaces anteriores dejarán de funcionar") y llama a `rpc('regenerate_invite', { p_kind: 'both' })`.
- Si el grupo no está `open`: el contenido se sustituye por "Las inscripciones están cerradas" y un botón para reabrir (si se puede).

**Hook:** `useShareInvite(invite)` encapsula copiar y compartir y devuelve `{ share, copyCode, copyLink }`. El componente no lleva lógica.

## 2. Unirse por enlace (`/invite/[token]`)
Server Component:
1. Si no hay sesión, el proxy ya redirigió a `/login?next=/invite/{token}`.
2. `rpc('get_invite_preview', { p_token: token })`.
3. Según `reason`:

| reason | Comportamiento |
|---|---|
| `already_member` | `redirect('/groups/{id}')` sin pop-up |
| `invalid` | Pantalla "Esta invitación no es válida o ya no existe" + botón a Home |
| `banned` | "No puedes unirte a este grupo" + Home |
| `closed` | "Las inscripciones de «{nombre}» cerraron el {fecha}" + Home |
| `full` | "«{nombre}» ya está completo" + Home |
| `ok` | Sobre la mesa (fondo), se abre `JoinConfirmModal` |

## 3. Unirse por código (`/join`)
- `JoinCodeForm`: un campo de 8 caracteres con máscara `XXXX-XXXX`. Pasa a mayúsculas, ignora espacios y guiones y filtra caracteres fuera del alfabeto.
  - Admite pegar "k7mp q2xa", que se normaliza.
  - `inputMode="text"`, `autoCapitalize="characters"`, `autoComplete="off"`.
- Al completar los 8 caracteres o pulsar "Buscar grupo" → Server Action `previewByCode(code)` → `rpc('get_invite_preview', { p_code })`.
- Mismos casos de `reason` que la tabla anterior. Los mensajes se muestran **en línea** bajo el campo, no en pantalla aparte. `invalid` → "No encontramos ningún grupo con ese código".
- `RATE_LIMITED` → "Demasiados intentos. Espera unos minutos".
- Si `ok` → `JoinConfirmModal`.

## 4. `JoinConfirmModal` (pop-up obligatorio)
Es un `Modal` en dos pasos.

**Paso A · Confirmación**
- Título: "Te invitaron a «{nombre}»".
- Subtítulo: "Organiza {owner_name}".
- Datos: fecha y hora del evento, lugar, presupuesto, "{n} de {max} participantes" y "Puedes unirte hasta el {fecha límite}".
- Botones:
  - **Unirme** (primary) → paso B.
  - **Ahora no** (ghost) → `router.push('/')`. No se guarda nada; puede volver con el mismo enlace o código mientras esté abierto.

**Paso B · Tu carta**
- `MemberCardForm` con la vista previa de su `PlayingCard`.
- Enviar → Server Action `joinGroup({ token | code, ...card })` → `rpc('join_group', ...)`.
  - Si va bien → `redirect('/groups/{id}?joined=1')`. La sala muestra el toast "¡Ya estás en la mesa!".
  - Si falla, el error se muestra en el modal. Puede pasar que el grupo se haya llenado o cerrado mientras rellenaba (`GROUP_FULL`, `GROUP_CLOSED`); en ese caso el botón cambia a "Volver a Home".
- Cerrar el modal en el paso B pide confirmación: "¿Salir sin unirte?".

> **Nadie es miembro hasta enviar su carta.** No existen participantes "a medias" en el sorteo.

## 5. `MemberCardForm` (compartido: crear grupo, unirse y editar mi carta)
Ubicación: `features/members/components/MemberCardForm/`.

| Campo | Componente | Validación | Texto de ayuda |
|---|---|---|---|
| Tu nombre* | `TextField` | 2–40. Prellenado con el nombre de Google. | "Así aparecerás en tu carta" |
| Una pista para tu amigo secreto* | `TextArea` | 5–120, con contador | Placeholder: "Me encantan las plantas y el café de especialidad" |
| Intereses | `Chip` × 18, máximo 5 | Lista fija (abajo) | "Elige hasta 5" |
| Mejor evita… | `TextField` | ≤ 80 | "Algo que no te guste o no puedas usar" |
| Talla de ropa | `Select` | XS, S, M, L, XL, XXL | |
| Talla de calzado | `TextField` | ≤ 10 | |

**Intereses** (`features/members/interests.ts`). Los `id` deben coincidir con el `check` de la base de datos:
```ts
export const INTERESTS = [
  { id: 'lectura', label: 'Lectura', icon: BookOpen },
  { id: 'videojuegos', label: 'Videojuegos', icon: Gamepad2 },
  { id: 'plantas', label: 'Plantas', icon: Sprout },
  { id: 'cafe', label: 'Café', icon: Coffee },
  { id: 'te', label: 'Té', icon: CupSoda },
  { id: 'dulces', label: 'Dulces', icon: Candy },
  { id: 'musica', label: 'Música', icon: Music },
  { id: 'deporte', label: 'Deporte', icon: Dumbbell },
  { id: 'arte', label: 'Arte', icon: Palette },
  { id: 'cocina', label: 'Cocina', icon: ChefHat },
  { id: 'viajes', label: 'Viajes', icon: Plane },
  { id: 'cine', label: 'Cine y series', icon: Clapperboard },
  { id: 'tecnologia', label: 'Tecnología', icon: Cpu },
  { id: 'moda', label: 'Moda', icon: Shirt },
  { id: 'manualidades', label: 'Manualidades', icon: Scissors },
  { id: 'mascotas', label: 'Mascotas', icon: PawPrint },
  { id: 'juegos-de-mesa', label: 'Juegos de mesa', icon: Dice5 },
  { id: 'fotografia', label: 'Fotografía', icon: Camera },
] as const;
```

**Esquema** (`features/members/schemas.ts`)
```ts
export const memberCardSchema = z.object({
  displayName: z.string().trim().min(2).max(40),
  hint: z.string().trim().min(5).max(120),
  interests: z.array(z.enum(INTEREST_IDS)).max(5).default([]),
  avoid: z.string().trim().max(80).optional(),
  clothingSize: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']).optional(),
  shoeSize: z.string().trim().max(10).optional(),
});
```

**Seguridad del texto libre:** React escapa todo. **Prohibido** `dangerouslySetInnerHTML`. Las longitudes se limitan en zod **y** en la base de datos.

---

## Criterios de aceptación
- [ ] Copiar el código y el enlace funciona. "Compartir" abre la hoja nativa en el móvil.
- [ ] Un usuario sin sesión que abre el enlace → login → vuelve al pop-up de ese grupo.
- [ ] "Ahora no" vuelve a Home sin crear la membresía.
- [ ] Unirse requiere completar la carta; tras enviarla aparece en la sala.
- [ ] Un miembro que abre de nuevo el enlace entra directo a la sala.
- [ ] Un código en minúsculas con guion o espacios funciona.
- [ ] Un código inexistente muestra el error en línea; al 11.º intento en 10 minutos aparece el aviso de demasiados intentos.
- [ ] Un grupo cerrado, lleno o con la fecha límite vencida muestra el mensaje correspondiente.
- [ ] Tras regenerar, el enlace y el código anteriores dan "no válida".
