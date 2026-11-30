# 03 · Design system

## Objetivo
Implementar los tokens globales, las fuentes, el reset y los componentes base de UI, incluidas las cartas navideñas en SVG. Todo lo visual posterior se construye con estas piezas.

**Referencia visual:** https://claude.ai/artifact/Scdp49ERv2KDA8a1fBLd4e. Las láminas que interesan son "Fundamentos", "Baraja navideña", "Componente · Frente" y "Componente · Reverso".

## Prerrequisitos
- Fase 02 completa.

---

## Tareas

### 1. Tokens (`src/styles/tokens/`)
Hay dos niveles: **primitivos** (el valor crudo) y **semánticos** (para qué se usa). Los componentes **solo usan semánticos**.

**`colors.css`**
```css
:root {
  /* Primitivos */
  --felt-950: #0B1A13;
  --felt-900: #12291F;
  --felt-700: #1D3F30;
  --felt-500: #2E5443;
  --felt-300: #B9CCC0;
  --paper-50:  #FFFDF8;
  --paper-100: #F6F1E7;
  --paper-200: #EFE6D4;
  --paper-400: #B8AE9C;
  --ink-900: #1A1A17;
  --ink-600: #4A4A44;
  --ink-500: #5C574D;
  --cranberry-500: #C0352B;
  --cranberry-600: #B02F26;
  --suit-red:   #C8312A;
  --suit-green: #1F4D33;
  --holly-500:  #2C6646;
  --gold-400: #E2B44B;
  --gold-300: #F3D27E;

  /* Semánticos */
  --color-bg:                var(--felt-900);
  --color-bg-raised:         var(--felt-700);
  --color-border-subtle:     var(--felt-500);
  --color-text:              var(--paper-100);
  --color-text-muted:        var(--felt-300);
  --color-surface:           var(--paper-100);
  --color-surface-text:      var(--ink-900);
  --color-surface-text-muted: var(--ink-600);
  --color-ink:               var(--ink-900);
  --color-shadow:            var(--felt-950);
  --color-action:            var(--cranberry-500);
  --color-action-text:       var(--paper-100);
  --color-danger:            var(--cranberry-500);
  --color-accent:            var(--gold-400);
  --color-accent-text:       var(--ink-900);
  --color-focus:             var(--gold-400);
}
```

**`spacing.css`**
```css
:root {
  --space-2xs: 4px;
  --space-xs:  8px;
  --space-s:   12px;
  --space-m:   16px;
  --space-l:   24px;
  --space-xl:  32px;
  --space-2xl: 48px;
  --space-3xl: 64px;
  --gutter:    var(--space-m);
}
```

**`typography.css`**
```css
:root {
  --font-display: 'Bricolage Grotesque', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --fs-xs: 0.75rem;   /* 12 */
  --fs-s: 0.875rem;   /* 14 */
  --fs-m: 1rem;       /* 16 */
  --fs-l: 1.125rem;   /* 18 */
  --fs-xl: 1.25rem;   /* 20 */
  --fs-2xl: 1.75rem;  /* 28 */
  --fs-3xl: 2.5rem;   /* 40 */
  --fw-regular: 400;
  --fw-medium: 500;
  --fw-semibold: 600;
  --fw-heavy: 800;
  --lh-tight: 1.05;
  --lh-snug: 1.3;
  --lh-body: 1.5;
  --tracking-label: 0.1em;
}
```

**`radius.css`**
```css
:root {
  --radius-s: 6px;
  --radius-m: 8px;
  --radius-card: 10px;
  --radius-pill: 999px;
}
```

**`shadows.css`**: sombras **duras**, sin blur.
```css
:root {
  --border-ink: 1.5px solid var(--color-ink);
  --shadow-press: 0 3px 0 var(--color-shadow);
  --shadow-card: 0 4px 0 var(--color-shadow);
  --shadow-lifted: 0 10px 0 var(--color-shadow);
}
```

**`motion.css`**
```css
:root {
  --duration-fast: 120ms;
  --duration-base: 220ms;
  --duration-slow: 400ms;
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-back: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```
Para las animaciones con `motion` se crea su equivalente en TypeScript en `src/lib/motion.ts`: `springs.card = { type: 'spring', stiffness: 380, damping: 30 }`, etc. **Ningún componente define su propio spring.**

**`z-index.css`**
```css
:root {
  --z-base: 0;
  --z-deck: 10;
  --z-header: 50;
  --z-sheet: 100;
  --z-modal: 200;
  --z-toast: 300;
}
```

**`sizes.css`**
```css
:root {
  --touch-min: 44px;
  --button-h: 52px;
  --header-h: 56px;
  --content-max: 480px;
  --card-ratio: 250 / 356;
}
```

### 2. Fuentes
Se cargan en `src/app/layout.tsx` con `next/font/google` y se exponen como variables:
```ts
import { Bricolage_Grotesque, Inter } from 'next/font/google';

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '800'], variable: '--font-display-loaded' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body-loaded' });
```
En `typography.css`, `--font-display` apunta a `var(--font-display-loaded)` con fallback.

### 3. Reset y globals
- `reset.css`: box-sizing, márgenes a 0, `img/svg` como bloque y `button` que hereda la fuente.
- `globals.css`: importa `media.css`, los tokens y el reset. Además define:
  - `body` con `background: var(--color-bg)`, `color: var(--color-text)`, `font-family: var(--font-body)` y `min-height: 100dvh`.
  - `:focus-visible` con `outline: 2px solid var(--color-focus)`.
- `<meta name="theme-color" content="#12291F">` en el layout.
- Contenedor de página: `max-width: var(--content-max)`, centrado y `padding-inline: var(--gutter)`. En escritorio la app se ve como una columna móvil centrada sobre el tapete.

### 4. Componentes base (`src/components/ui/`)
Cada uno con su `styles.module.css` y sin valores literales.

| Componente | Props clave | Notas |
|---|---|---|
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'danger'`, `size`, `loading`, `iconLeft` | Al pulsar baja 3px y pierde la sombra (`:active`). Altura `--button-h`. |
| `IconButton` | `icon`, `label` (obligatorio, va a `aria-label`) | 44×44 como mínimo |
| `Chip` | `selected`, `onToggle` | Para intereses |
| `TextField` | Compatible con `react-hook-form` vía `forwardRef`; `label`, `hint`, `error`, `maxLength` con contador | |
| `TextArea` | Igual que `TextField` | |
| `Select` | Nativo `<select>` estilizado | Moneda, talla |
| `DateTimeField` | `<input type="datetime-local">` estilizado | |
| `Stepper` | `min`, `max` | Máximo de participantes (3–50) |
| `Modal` | `open`, `onClose`, `title` | `<dialog>` nativo, foco atrapado y cierre con Esc |
| `ConfirmDialog` | `title`, `description`, `confirmLabel`, `tone: 'default' \| 'danger'`, `requireText?` | `requireText` obliga a escribir un texto (el nombre del grupo) antes de habilitar el botón |
| `BottomSheet` | `open`, `onClose`, `title` | Panel que sube desde abajo (motion), con fondo oscuro sin blur. Para las opciones de carta y el menú de admin. |
| `Banner` | `tone: 'info' \| 'accent' \| 'warning'`, `icon`, `action?` | Banners de estado del grupo |
| `Badge` | `tone` | "Sorteado", "Abierto" |
| `Toast` + `ToastProvider` | | Para "Código copiado", errores y notificaciones en vivo |
| `EmptyState` | `illustration`, `title`, `action` | |
| `Spinner` | | |
| `Avatar` | `name`, `src?` | Inicial sobre un círculo si no hay imagen |

### 5. Cartas (`src/components/cards/`)
Se trasladan los SVG del canvas ("Componente · Frente" y "Componente · Reverso") a componentes React. El `viewBox` es `0 0 250 356` y escalan al 100% del ancho de su contenedor.

| Componente | Props | Notas |
|---|---|---|
| `SuitIcon` | `suit: 'heart' \| 'diamond' \| 'spade' \| 'club'` | ♥ y ♦ en `--suit-red`; ♠ y ♣ en `--suit-green` |
| `HollyWreath` | `withBow?` | Corona de 10 ramitas de acebo con bayas. Lazo rojo opcional. |
| `PlayingCard` | `name`, `initial`, `suit`, `mine?` | Frente. `mine` añade doble marco rojo, lazo y la etiqueta "TÚ". Si el nombre tiene más de 7 caracteres, la fuente baja. |
| `CardBack` | | Reverso rojo con patrón de copos y acebo y el medallón con regalo |
| `Deck` | `count` | 3–5 `CardBack` apilados con pequeñas rotaciones. Es el mazo de la mesa. |
| `RevealedCard` | `member` (nombre, pista, intereses, evita, tallas) | Carta grande de la pantalla "Carta revelada" |

Detalles:
- Los colores del SVG se pasan como `fill="var(--suit-red)"`. Los tokens funcionan en atributos SVG inline.
- Los `id` de `<defs>` y `<pattern>` deben ser únicos por instancia: usa `useId()` de React.
- La sombra de la carta forma parte del SVG (un rectángulo desplazado 6px), así escala con la carta.
- Las ilustraciones (pájaros, stickers) quedan para más adelante; la carta funciona sin ellas.

### 6. Página de muestra (solo en desarrollo)
Crea `src/app/dev/ui/page.tsx` con todos los componentes en sus variantes, a modo de Storybook casero.
- Protégela: si `process.env.NODE_ENV === 'production'`, devuelve `notFound()`.

---

## Criterios de aceptación
- [ ] `/dev/ui` muestra todos los componentes y se ve como el canvas.
- [ ] `npm run lint:css` pasa: ningún módulo tiene valores literales.
- [ ] Cambiar `--space-m` en `spacing.css` cambia el espaciado en toda la app.
- [ ] `PlayingCard` y `CardBack` se ven nítidas a 100px y a 320px de ancho.
- [ ] `Modal`, `ConfirmDialog` y `BottomSheet` se cierran con Esc y atrapan el foco.
- [ ] El contraste del texto cumple 4.5:1 (revisado con las DevTools).
