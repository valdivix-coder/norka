# Versión visible en Perfil

12-dic-2026. Pedido de la propietaria: poder ver si el teléfono tiene la última versión, para no adivinar cuando una prueba «no muestra» lo nuevo.

## Motivo

Con la decisión de [publicación en una sola dirección](DECISION-PUBLICACION.md), la app del ícono se actualiza sola, pero un iPhone con la app instalada puede conservar en memoria el código anterior al volver del fondo. En la prueba física de V8-4 (20:45 de Chile) la captura se guardó dos minutos después de publicar y no apareció la tarjeta «Entendí». Los registros de Supabase mostraron que el servidor nunca intentó la comprensión (sin lecturas de ámbitos ni personas, sin llamada de comprensión), compatible con código antiguo en el teléfono. Causa NO VERIFICADA hasta repetir la prueba tras cerrar y reabrir la app.

## Qué hace

En **Perfil**, sección «Versión de remo»:

- «En tu teléfono: abc1234»: la compilación (siete primeros caracteres del commit) con la que se cargó la app.
- «Última publicada: def5678»: la compilación que responde `/version` en ese momento (ruta existente, sin caché).
- «Estás al día.» si coinciden. Si no, «Hay una versión nueva. Toca «Actualizar ahora».» y el botón **Actualizar ahora**, que recarga la página entera (`location.reload()`); el refresco suave no reemplaza el código ya cargado.
- Sin conexión o con error: «No se pudo comprobar. Revisa tu conexión.» y «Volver a comprobar».
- No expone secretos: solo el identificador de commit que Vercel ya fija al compilar (`REMO_COMPILACION`).

## Archivos

| Archivo | Cambio |
|---|---|
| `src/lib/version-app.ts` | nuevo · `versionCorta`, `estadoVersion`, `leerVersionPublicada` (nunca lanza) |
| `src/components/familia/VersionApp.tsx` | nuevo · componente de cliente |
| `src/app/familia/[familiaId]/perfil/page.tsx` | monta `<VersionApp/>` antes de `AjustesRecorrido` (2 líneas) |
| `src/mensajes/es-CL.ts` | exporta `version` (al final del archivo) |
| `tests/arnes/version-app.test.ts` | nuevo · 5 pruebas |
| `tests/navegador/version.py` | nuevo · recorrido (390/360 px, oscuro/claro, axe) |
| `tests/navegador/ejecutar.sh` | una línea: corre `version.py` después de `entendi.py` |

No se tocó SQL, motor de comprensión, contratos congelados, corpus, prompts, variables ni Gemini.

## Evidencia (local, 12-dic-2026)

- Arnés: **940/940 en 86 archivos** (base 935/85), TypeScript y linter aprobados.
- Contraprueba: con `estadoVersion` forzado a «al día», la prueba «distingue al día, versión nueva y sin comprobar» falla; restaurado, pasa.
- Navegador, solo `version.py` con el mismo servidor de prueba y construcción de la suite: `VERSION_APROBADA` en las cuatro combinaciones, con axe en 0 y sin errores de JavaScript. Cubre tres estados: al día; versión nueva (publicada simulada) con recarga real comprobada con un marcador de `window`; y servidor de versiones caído con reintento.
- NO VERIFICADO: suite completa de 20 scripts con este cambio (se comprueba en la CI de `fase-4`); iPhone físico; que en Vercel `VERCEL_GIT_COMMIT_SHA` esté disponible al compilar (el comportamiento ya existía para «tirar para actualizar»; si no estuviera, Perfil mostraría «local» en ambas líneas).

## Cómo integrar

Rama `claude/version-visible`, desde `fase-4` @33606f1. Aplicar por avance rápido o `git cherry-pick`; es independiente de A4 y de la decisión de publicación. Tras la CI verde, avanzar `main` según DECISION-PUBLICACION. Al integrar, el ejecutor agrega su entrada a `docs/AHORA.md`, `docs/IMPLEMENTATION_STATUS.md` y `docs/fases/FASE-4.md` (este documento no las edita para evitar conflictos con la rama de A4).

## Vuelta atrás

`git revert` del commit. No hay datos, DDL ni variables que deshacer.
