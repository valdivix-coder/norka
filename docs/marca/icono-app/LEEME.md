# Ícono de la app (definitivo)

Guía gráfica 4.0, sección 3.4. Primer plano, nivel marejada: fondo noche #0B0A1A, isotipo «Horizonte» intacto como bote con la proa 4° arriba y las tres capas de ola de la animación (una detrás del bote, dos por delante). La cubierta queda siempre sobre el agua. El horizonte lima entra en la zona segura de Android (401 de 410 px desde el centro).

| Archivo | Dónde se usa |
| --- | --- |
| `remo-icono.svg` | Original vectorial 1024 × 1024 (esta carpeta) |
| `remo-icono-1024.png` | Original en imagen (esta carpeta). Copia en `public/icono-tienda.png` para las tiendas |
| `public/icons/remo-icono-192.png` y `-512.png` | Manifiesto de la PWA, `purpose: any` (Android, escritorio) |
| `public/icons/remo-icono-maskable-512.png` | Manifiesto de la PWA, `purpose: maskable` (Android, que recorta en círculo o gota) |
| `src/app/apple-icon.png` (180 × 180) | iPhone y iPad: Next.js agrega solo la etiqueta `apple-touch-icon` |
| `src/app/manifest.ts` | Manifiesto de la PWA; Next.js lo sirve en `/manifest.webmanifest` |

- Todos los PNG son opacos (RGB, sin transparencia) y de esquinas rectas: iPhone y Android aplican su propia máscara. No los redondees.
- El favicon de la pestaña (`src/app/icon.svg`) no cambia: a 16 px la escena no se lee.
- `npm run iconos` ya no toca el ícono de tienda; solo regenera el favicon.
