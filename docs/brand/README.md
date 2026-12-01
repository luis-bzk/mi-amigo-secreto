# Marca

| Archivo | Uso |
|---|---|
| `logo.svg` | Original del logo (carta con lazo y corazón sobre el verde mesa) |
| `logo-512.png` | Redes, WhatsApp, avatar |
| `logo-google-120.png` | Google Auth Platform → Branding → App logo (ver docs/plan/13, 4.2-G) |

Generados a partir de `logo.svg` (con `sharp`):
- `src/app/favicon.ico` (16/32/48), `src/app/icon.svg` y `src/app/apple-icon.png` (180): pestaña y móvil.
- `public/icon-192.png` y `public/icon-512.png`: `manifest.ts` (añadir a pantalla de inicio).

**Imagen para compartir** (`src/app/opengraph-image.png`, 1200×630). Es la que aparece al pegar el enlace en WhatsApp o redes. Para regenerarla:
1. `npm run dev`.
2. Abre `/dev/og`.
3. Captura el marco de 1200×630 (por ejemplo, con Playwright: `getByTestId('og-frame').screenshot()`), ocultando antes el indicador de desarrollo de Next.
