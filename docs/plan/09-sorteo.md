# 09 · Sorteo y animación de barajado

## Objetivo
El organizador inicia el sorteo; el servidor asigna de forma segura y la pantalla muestra el barajado de cartas. También el re-sorteo con doble confirmación.

## Prerrequisitos
- Fase 08 completa. La función `draw_group` (fase 04) ya existe.

## ✅ Estado: implementada (30-nov-2026)

- **Animación:** `useShuffleSequence` (`useAnimate` de motion) + `ShuffleStage`.
  - Fases: reunir → girar → riffle ×2 → asentar.
  - Dura ~3,2 s; con *reduced motion*, ~0,4 s.
  - La geometría (`offsetsToCenter`, `tilt`, `riffleSide`) son funciones puras con tests.
- **Acción en paralelo:** `drawGroup` se lanza a la vez que la animación (`useDrawFlow`). Si falla, incluido un fallo de red, la mesa vuelve y aparece un toast.
- **StrictMode:** la limpieza del efecto cancela la ejecución y no se usa una ref de "solo una vez". `useAnimate` detiene las animaciones en el desmontaje simulado y esa ref dejaba la animación colgada.
- **Re-sorteo:** desde el menú, con 2 diálogos y escribiendo el nombre del grupo. Límite de 4 sorteos en total.
- **Pendiente:**
  - emails del sorteo: fase 11;
  - "Estado de las cartas" y el banner "el sorteo se repitió": hechos en la fase 10.

## Regla de oro
**La animación es decorativa.** El resultado lo decide `draw_group` en Postgres **antes** de animar. El navegador nunca recibe asignaciones ajenas, ni siquiera el del organizador.

---

## 1. Iniciar el sorteo (organizador)
1. El organizador pulsa **Iniciar sorteo** (o **Cerrar e iniciar sorteo** si el grupo está `open`).
2. `ConfirmDialog`:
   > **¿Hacer el sorteo ahora?**
   > Hay {n} participantes en la mesa. Al sortear se cierran las inscripciones y ya no se podrán editar nombres, expulsar ni salir.

   Botones: **Barajar** / Cancelar.
3. Server Action `drawGroup(groupId)`:
   1. `rpc('draw_group', { p_group_id })`;
   2. si va bien, envía los emails "¡Ya se hizo el sorteo!" (fase 11), sin bloquear la respuesta: `after()` de Next o `void sendDrawEmails(...)`;
   3. `revalidatePath`;
   4. devuelve `Result<{ drawCount }>`.
4. Mientras la acción está en curso empieza la **fase 1** de la animación (recoger las cartas), así la espera no se nota.
5. Si la acción falla:
   - se interrumpe la animación;
   - las cartas vuelven a la rejilla;
   - toast con el error (por ejemplo `NOT_ENOUGH_MEMBERS`).
6. Si va bien, se completa la animación. Al terminar:
   - `rpc('mark_shuffle_seen')` para el organizador;
   - transición a la vista de baraja (fase 10), porque el organizador también es participante.

## 2. Animación de barajado (`features/draw/`)
Componente `ShuffleSequence` (client) + hook `useShuffleSequence` que orquesta con `useAnimate` de `motion/react`. **Un solo `useEffect`**, dentro del hook.

**Secuencia** (≈ 3,5 s en total):

| Fase | Duración | Qué pasa |
|---|---|---|
| 1. Recoger | 0,8 s | Cada `PlayingCard` vuela desde su celda al centro con un stagger de 40 ms y una rotación aleatoria de ±8°. Sus posiciones se calculan con `getBoundingClientRect`. |
| 2. Dar la vuelta | 0,4 s | Al llegar al centro, cada carta gira `rotateY` 0→180° y muestra el `CardBack`. Las dos caras en un contenedor con `backface-visibility: hidden`. |
| 3. Barajar | 1,6 s | **Riffle** × 2: el mazo se parte en dos mitades que se separan (x ±70px, rotate ±6°) y se intercalan de vuelta con un stagger de 25 ms. Después, un **overhand**: 3 bloques pequeños pasan de abajo arriba. |
| 4. Asentar | 0,5 s | El mazo queda centrado como pila, con desplazamientos de 1–2px y rotaciones de ±2° por carta. Sombra `--shadow-card`. |
| 5. Mensaje | — | Aparece "Toma una carta para conocer a tu amigo secreto" (fase 10) |

**Rendimiento**
- Anima solo `transform` y `opacity`, nunca `top`/`left`/`width`.
- Con más de 20 participantes, el mazo visual se limita a 20 cartas. El resto se funde en la pila; no se nota y evita tirones en móviles modestos.
- Los springs y duraciones salen de `src/lib/motion.ts` (tokens de movimiento).
- `prefers-reduced-motion` → sustituye todo por un fundido de 300 ms de la rejilla a la pila.

**Sonido:** ninguno en la v1 (backlog).

## 3. Animación para participantes (primera entrada tras el sorteo)
Si `shuffle_seen = false`, la sala reproduce la **misma** `ShuffleSequence` con las cartas actuales (fases 1–4) y luego llama a `rpc('mark_shuffle_seen')`.

Si el usuario sale a mitad de la animación, `shuffle_seen` sigue en false y la verá de nuevo. Es correcto.

## 4. Re-sorteo (organizador)
Desde el menú ⋯ → **Repetir sorteo**. Solo si `status = drawn` y `draw_count < 4`.

1. **Primer diálogo** (danger):
   > **¿Seguro que quieres repetir el sorteo?**
   > Todos perderán su amigo secreto actual, incluso quienes ya lo vieron.

   Botones: Continuar / Cancelar.
2. **Segundo diálogo** (danger, `requireText={groupName}`):
   > **Esta acción es irreversible**
   > Escribe **{nombre del grupo}** para confirmar. Quedan {4 - draw_count} re-sorteos disponibles.

   Botón **Repetir sorteo** habilitado solo si el texto coincide exactamente.
3. `drawGroup(groupId, confirmName)` → `rpc('draw_group', { p_confirm_name })`.
4. Efectos (en la base de datos):
   - nuevas asignaciones;
   - `shuffle_seen` y `revealed` se reinician para todos;
   - notificación `redraw_done` a todos.
5. La sala de todos muestra el banner "⚠️ El sorteo se repitió el {fecha}" y vuelve a la animación.

## 5. Tests del algoritmo
La lógica está en SQL, así que se prueba en el SQL Editor o con un script (`scripts/test-draw.ts`, secret key, **solo contra el proyecto dev**):
- Crear un grupo con N usuarios de prueba, con N ∈ {3, 4, 5, 10, 50}.
- Ejecutar `draw_group` 200 veces (con re-sorteos o grupos nuevos). Comprobar:
  - nadie se tiene a sí mismo;
  - todos dan exactamente una vez y reciben exactamente una vez;
  - la distribución por pareja dador→receptor es razonablemente uniforme (cada receptor posible aparece entre el 15% y el 50% de las veces para N=3, aproximadamente).

---

## Criterios de aceptación
- [ ] Con < 3 participantes el botón está deshabilitado, y la RPC devuelve `NOT_ENOUGH_MEMBERS` si se fuerza.
- [ ] Tras sortear, todos los participantes reciben la notificación `draw_done`.
- [ ] En DevTools → Network no aparece ninguna asignación salvo la propia, y solo después de revelar (fase 10).
- [ ] La animación va fluida en un móvil de gama media y se reduce con *reduced motion*.
- [ ] El re-sorteo exige los dos diálogos y el nombre exacto; a la 4.ª ejecución da `REDRAW_LIMIT`.
- [ ] Un doble clic en "Barajar" no hace dos sorteos (el botón se deshabilita y el bloqueo de fila protege).
