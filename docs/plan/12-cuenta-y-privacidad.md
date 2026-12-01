# 12 · Cuenta, borrado y privacidad

## Objetivo
Página de cuenta con preferencias, cierre de sesión, **borrado de cuenta** con sus efectos sobre los grupos y páginas legales mínimas.

## Prerrequisitos
- Fase 11 completa.

## ✅ Estado: implementada (30-nov-2026)

- **Migración `…1200_account_impact.sql`:** `get_my_groups_impact()`, de solo lectura, con las mismas reglas que `prepare_account_deletion`. Revoke/grant explícitos (`anon` no puede ejecutarla).
- **`features/account/`:**
  - `ProfileForm` (react-hook-form + zod);
  - `EmailPreference` (`Switch` optimista, nuevo en `components/ui`);
  - `DeleteAccount` con dos `ConfirmDialog`: impacto real y luego escribir **ELIMINAR**.
- **`deleteAccount`:**
  1. `prepare_account_deletion` con la sesión del usuario;
  2. `auth.admin.deleteUser` con la secret key;
  3. `signOut({ scope: 'local' })`;
  4. redirige a `/login?deleted=1`.
- **Páginas legales:** `/privacidad` y `/terminos` son estáticas, en el grupo `(legal)`, con enlaces desde el login y la cuenta.
- **Pendiente:** el contacto real en `/privacidad` lo pone el responsable de la app.

---

## 1. Página `/account`
- Avatar (de Google), nombre y correo (solo lectura). Texto: "Tu cuenta está vinculada a Google".
- **Nombre por defecto:** editable (`profiles.full_name`). Solo prellena "Tu nombre" al unirse a grupos; no cambia las cartas existentes.
- **Preferencias:** interruptor "Recibir emails (sorteo y recordatorios)" → `profiles.email_notifications`.
- **Cerrar sesión** → `signOut()`.
- **Zona peligrosa:** botón **Eliminar mi cuenta**.

## 2. Eliminar cuenta
**Antes de confirmar**, mostrar el impacto real con `rpc('get_my_groups_impact')` o una consulta equivalente:
- "Se eliminarán **{n} grupos que organizas**: A, B".
- "En **{m} grupos ya sorteados** se deshará el sorteo y el organizador tendrá que repetirlo: C".
- "Saldrás de {k} grupos abiertos".

**Confirmación doble**
1. `ConfirmDialog` danger: "¿Eliminar tu cuenta?", con el resumen anterior.
2. `ConfirmDialog` con `requireText="ELIMINAR"`: "Esta acción es irreversible".

**Server Action `deleteAccount()`**
1. `getCurrentUser()`.
2. `rpc('prepare_account_deletion')` **con el cliente del usuario**. Así `auth.uid()` es correcto y las notificaciones salen.
3. `createAdminClient().auth.admin.deleteUser(user.id)`. Necesita la **secret key**. El `on delete cascade` borra el perfil, las membresías, las notificaciones, etc.
4. `signOut()` y `redirect('/login?deleted=1')`, con el mensaje "Tu cuenta se eliminó".
- Si el paso 3 falla tras el 2, el usuario queda sin grupos pero con su cuenta. Se registra el error y se muestra "Inténtalo de nuevo"; el paso 2 es seguro de repetir.

## 3. Páginas legales (públicas)
- `/privacidad`. Qué datos guardamos y para qué:
  - de Google: nombre, correo y avatar;
  - lo que escribes en tu carta;
  - notificaciones.

  Además: quién los ve (los miembros de tu grupo solo ven tu nombre; tu amigo secreto ve tu pista y tus intereses), dónde se alojan (Supabase y Vercel), los emails (Resend), cómo borrar la cuenta y el contacto.
- `/terminos`: uso personal, sin garantías y conducta (no invitar a desconocidos para molestar).
- Enlaces en el login y en `/account`.
- Las URLs de ambas páginas se añaden en Google Auth Platform → *Branding* (fase 13).

> No es asesoría legal. Si la app va a ser pública en la UE, revisa el RGPD (base legal, derechos, encargados del tratamiento).

---

## Criterios de aceptación
- [ ] Cambiar la preferencia de emails se respeta en el siguiente sorteo.
- [ ] Borrar una cuenta que organiza un grupo elimina ese grupo y notifica a sus miembros.
- [ ] Borrar una cuenta que participa en un grupo sorteado deja el grupo en `closed`, sin asignaciones, y avisa a todos.
- [ ] Tras borrarla, la fila de `auth.users` no existe y volver a iniciar sesión con Google crea un perfil nuevo y vacío.
- [ ] `/privacidad` y `/terminos` son accesibles sin sesión.
