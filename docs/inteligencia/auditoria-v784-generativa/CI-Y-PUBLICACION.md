# Publicación y CI

Rama: `auditoria-v784-generativa-independiente`, base `c1e428168b51bd7e3363d452fa80f08057075a6d`. No hay merge ni activación. Entrega técnica remota: `f24bb9fd9d0355e2aa640fbbd607e81a7abff7d2`; árbol `a96c4cf3a81bd4659a9e743786d33cd9b7ea2e27` idéntico al commit local e122515.

Git directo no encontró credenciales. Se usó la conexión autorizada de GitHub para publicar los blobs y reconstruir los seis árboles, idénticos a los locales. Los commits remotos tienen metadatos de publicación distintos. La congelación ocurrió localmente antes de las pruebas; **no es un sello remoto ni notariado previo**. La publicación posterior no se presenta como evidencia temporal independiente.

| Commit local | Equivalente remoto, mismo árbol |
|---|---|
| `ad3dac95b7918254393876b80361e4e1d6138425` | `462d21181b5d9133982fa9d35f1bbc92d886df1c` |
| `1d2b1deb99f06ef806bc69cd872f5f7e408a237b` | `31dd0f0c545a1cc3a4d23709a3e0d93b1e8ff6ee` |
| `81c90985ac193230fbe3cef967bc03b30ee21181` | `de14e986436689693487f984950ee8c531635897` |
| `486f8c665cbd377dbbd6eb37cc227f1eb616bde7` | `7dbced1c940c9a635932bace1d03d669d7808c94` |
| `b46f0cdce7dd881b349eab59aaad8f258eefa08c` | `5da930c0b98eb27b99851767c5e1f87e630cc27f` |
| `e122515e824f793842baad7866512f2106478581` | `f24bb9fd9d0355e2aa640fbbd607e81a7abff7d2` |

[PUBLICACION.json](PUBLICACION.json) registra las equivalencias y SHA256 de [HISTORIAL-LOCAL.bundle](HISTORIAL-LOCAL.bundle). El bundle conserva los commits locales originales y requiere c1e4281, disponible en el repositorio. Comprobación y recuperación opcional de la rama local original:

```sh
git bundle verify docs/inteligencia/auditoria-v784-generativa/HISTORIAL-LOCAL.bundle
git fetch docs/inteligencia/auditoria-v784-generativa/HISTORIAL-LOCAL.bundle HEAD:refs/heads/auditoria-v784-sellos-locales
```

Validación local final: **553/553**, con registros preservados. **CI remoto: NO VERIFICADO.** No se añadió ni despachó workflow; el arnés existente puede ejecutarse automáticamente al publicar. Consultar Actions de la rama para confirmar su estado posterior. No se accedió a Vercel/Supabase ni se activó un runner generativo. La cabeza final incluye este documento y el bundle; se identifica mediante la referencia de la rama.
