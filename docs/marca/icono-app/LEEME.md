# Ícono de la app de Remo (definitivo)

Guía 4.0, sección 3.4. Primer plano, nivel marejada: fondo noche #0B0A1A, isotipo «Horizonte» intacto como bote (proa 4° arriba) y las tres capas de ola de la animación: una detrás del bote y dos por delante. La cubierta queda siempre sobre el agua. El horizonte lima queda a 401 de 410 px del centro, dentro de la zona segura de Android (40 % del lado), por eso el mismo archivo sirve como `any` y como `maskable`.

El original es `remo-icono.svg`. **Todo lo demás se genera con `python3 scripts/icono-app.py`** (requiere `rsvg-convert` y Pillow). No redibujes ni recortes: todos los PNG son RGB, sin transparencia y de esquinas rectas; cada sistema pone su máscara.

## Dónde se usa cada archivo

| Uso | Archivo |
| --- | --- |
| PWA, Android y escritorio (`any`) | `public/remo-192-v2.png`, `public/remo-512-v2.png` |
| PWA, Android recortado (`maskable`) | `public/remo-maskable-512-v2.png` |
| iPhone y iPad, pantalla de inicio | `src/app/apple-icon.png` (180 px); Next.js agrega solo la etiqueta |
| Manifiesto | `src/app/manifest.ts` (nombre «remo») |
| Ícono de tienda de la app web | `public/icono-tienda.png` (1024 px) |
| App Store (si se empaqueta) | `exportaciones/tiendas/remo-app-store-1024.png` y `exportaciones/ios/` (1024 a 20 px) |
| Google Play y Android nativo | `exportaciones/android/` (48 a 192 px y `play-store-512`) |
| WhatsApp, Instagram, Facebook, LinkedIn, X, YouTube (foto de perfil) | `exportaciones/redes/` (400, 640 y 800 px); las redes lo recortan en círculo y el horizonte cabe |
| Vista previa de enlaces (WhatsApp, Facebook, X, Slack) | `public/remo-compartir-v1.jpg` (1200 × 630), tarjeta A.4 con logotipo y frase; no cambia |
| Pestaña del navegador | `src/app/icon.svg` y `icon16/32/64.png`: isotipo sobre noche; a 16 px la escena no se lee |

Los nombres con `-v2` obligan a teléfonos y navegadores a descargar el ícono nuevo en vez de conservar el anterior.

Si algún día se empaqueta la app para tiendas, Android pide además capas adaptativas (primer plano y fondo por separado); eso no existe aún y no se necesita para la PWA.
