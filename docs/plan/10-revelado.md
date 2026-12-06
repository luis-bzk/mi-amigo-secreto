# 10 · Revelado del amigo secreto

## Objetivo
Tras el sorteo, cada participante ve la baraja, saca una carta arrastrándola hacia abajo (o con un botón), la carta se revela con efecto póker y queda su amigo secreto en el centro de la mesa.

## Prerrequisitos
- Fase 09 completa.

## ✅ Estado: implementada (30-nov-2026)

Todo vive en `src/features/reveal/`.

- **Máquina de estados:** `state.ts` (reducer puro con tests) y `useRevealFlow`.
  - Estados: `shuffling → deck → pulling → revealed`.
  - El giro ocurre dentro de `pulling` en cuanto llega el amigo.
- **Servidor:** `RevealArea` decide la vista.
  - Si ya revelé: `RevealedView` renderizada en el servidor con `getSecretFriend` (que es idempotente).
  - Si no: `RevealFlow` en el cliente, con `key={drawCount}` para que un re-sorteo empiece de cero.
- **`revealAssignment` no llama a `revalidatePath`.** Refrescar la sala cortaría la animación; la siguiente visita ya pinta la carta desde el servidor.
- **Tiempo de espera:** `withTimeout` de 8 s (`src/lib/async.ts`). Una respuesta tardía después del error también se acepta.
- **Reduced motion:**
  - El dedo animado y el texto fijo "Desliza la carta hacia abajo" se alternan por **CSS** (`@media (--reduced-motion)`), no por JS, para evitar errores de hidratación.
  - `MotionConfig reducedMotion="user"` apaga las transformaciones.
- **Baraja a la esquina:** usa `layoutId` compartido (`DECK_LAYOUT_ID`) entre `DeckView`, `PokerReveal` y `RevealedView`.
- **Demo sin servidor:** en `/dev/ui`, sección "Revelado", con opción de simular un fallo.

---

## 1. Máquina de estados de la vista
Los datos de `get_my_member(groupId)` (`shuffle_seen`, `revealed`) y el `effective_status` del grupo determinan la vista. **Se guardan en la base de datos**, así la experiencia es la misma en el móvil y en el PC.

| shuffle_seen | revealed | Vista inicial |
|---|---|---|
| false | false | `ShuffleSequence` (fase 09) → `DeckView` |
| true | false | `DeckView` directamente |
| — | true | `RevealedView` directamente (con `reveal_assignment` en el servidor) |

**Lado cliente:** `useRevealFlow(initialState)` con un `useReducer`:
```
idle → shuffling → deck → pulling → revealing → revealed
```
El componente de página solo hace `switch` sobre el estado.

## 2. `DeckView`
- `Deck` centrado (fase 03) y el título "Toma una carta para conocer a tu amigo secreto".
- **Gesto principal:** la carta superior es `motion.div` con `drag="y"`, `dragConstraints={{ top: 0, bottom: 0 }}` y `dragElastic={0.6}`.
  - Al soltar (`onDragEnd`): si `offset.y > 120` **o** `velocity.y > 600`, se revela.
  - Si no, vuelve a su sitio con un spring.
  - Mientras se arrastra, la carta se inclina un poco según `offset.x` y la sombra crece (`--shadow-lifted`).
- **Botón alternativo** bajo la baraja: **Sacar carta** (secondary). Hace la misma revelación. Es obligatorio por accesibilidad.
- **Pista animada** (`DragHint`):
  - Un icono de dedo (`Pointer` o `Hand` de lucide) con un círculo blanco semitransparente de "toque".
  - Animación: aparece sobre la carta, se presiona, baja 90px arrastrando un "fantasma" blanco de la carta (opacidad 0,35) y se desvanece.
  - Se repite **cada 3 s** en bucle (`repeat: Infinity`, `repeatDelay`).
  - Se oculta para siempre en esta visita en cuanto el usuario toca la carta (`onPointerDown`).
  - Con *reduced motion*, se sustituye por un texto fijo con una flecha: "Desliza la carta hacia abajo".

## 3. Revelado (`pulling` → `revealing`)
1. Al confirmar el gesto o el botón: **en paralelo** se llama a la Server Action `revealAssignment(groupId)` → `rpc('reveal_assignment')`.
   - Esta llamada marca `revealed_at` y devuelve **solo** los datos de mi amigo.
   - Hasta este momento el cliente **no conoce** el nombre.
2. Animación "póker" (≈ 2 s):
   - la carta sale del mazo hacia abajo y luego sube al centro, escalando a 1,4;
   - flota ("en el aire"): `y` oscila ±6px y `rotateZ` ±2°;
   - cuando llega la respuesta del servidor, gira `rotateY` 180° y muestra el **frente** (`PlayingCard` con nombre, inicial y palo del amigo);
   - si la respuesta tarda, la carta sigue flotando boca abajo. Un tiempo de espera de 8 s muestra el error y un botón de reintentar.
3. A los ~1,2 s de mostrarse el frente:
   - el **mazo se desplaza a la esquina superior derecha** y se encoge (layout animation, como en la lámina "Carta revelada");
   - la carta da paso a `RevealedCard` (la versión detallada).
4. Celebración ligera: 6–8 hojas de acebo y bayas que saltan desde detrás de la carta y caen una vez (no en bucle). Se desactiva con *reduced motion*.

## 4. `RevealedView` (estado final y visitas posteriores)
Diseño: lámina "Carta revelada".
- Etiqueta "Tu amigo secreto es".
- `RevealedCard`: nombre grande, la **pista** entre comillas, chips de intereses (icono + texto), "Mejor evita" y "Talla".
- Bloque de datos del evento: entrega (fecha y hora), presupuesto y lugar.
- Pie: "Shh… solo tú puedes ver esta carta".
- En visitas posteriores se renderiza directamente en el servidor, sin animación.
- Si el amigo actualiza sus pistas, se verán actualizadas porque se leen en cada visita.

## 5. Estado de las cartas (todos los miembros)
`RevealProgress`: etiqueta destacada arriba de la sala tras el sorteo ("9/10 ya vieron su carta").
Al tocarla abre `RevealStatusSheet`:
- `rpc('get_reveal_status')`: cualquier miembro del grupo (migración `20261205000300`). Se carga
  en el servidor y se refresca al abrir la lista.
- Lista de participantes con "Ya la vio" ✓ o "Pendiente", marcando "(tú)".
- **Nunca** muestra a quién le tocó cada uno.

## 6. Banners de la vista sorteada
- Si hubo re-sorteo (`draw_count > 1`) y yo aún no he revelado: "⚠️ El sorteo se repitió. Vuelve a sacar tu carta".
- Si `finished`: "¡El evento ya pasó! Esperamos que hayas acertado con el regalo".

---

## Criterios de aceptación
- [ ] Primera entrada tras el sorteo: animación → baraja → pista del dedo cada 3 s.
- [ ] Si salgo y vuelvo sin revelar: veo directamente la baraja, sin animación.
- [ ] Arrastrar menos del umbral devuelve la carta; arrastrar lo suficiente la revela. El botón "Sacar carta" funciona igual.
- [ ] Hasta revelar, en la pestaña Network **no** aparece el nombre del amigo.
- [ ] Después de revelar, cada visita muestra directamente la carta, también desde otro dispositivo.
- [ ] Tras un re-sorteo, todos vuelven al estado "baraja con animación".
- [ ] El organizador ve quién reveló, pero no las asignaciones.
- [ ] Todo funciona con teclado y lector de pantalla gracias al botón alternativo, y con *reduced motion*.
