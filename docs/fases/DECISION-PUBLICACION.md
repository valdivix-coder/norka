# Decisión de publicación · una sola dirección, la del ícono

12-dic-2026. Decisión de la propietaria, con sus palabras:

> «No me interesa ver previews. Si hay algo que cambiar, después lo cambiamos nomás, pero cuando se fusione, que se envíe directo a la dirección propia de la aplicación. […] No quiero agregar para cada fase una dirección diferente.»

Rige desde esta fecha, para todas las fases, hasta que la propietaria la retire. Prevalece sobre las reglas anteriores que prohibían publicar en `main` o en producción (AGENTS.md, ENCARGO-EJECUTOR §5 y S-9, ENCARGO-IA-V8).

## Motivo

La vista previa de cada fase tenía su propia dirección. Para entrar con Google, Supabase exige que esa dirección esté en su lista de «Redirect URLs». Si no está, Supabase devuelve a la persona a producción sin avisar. Eso ya pasó en la fase 2 y volvió a pasar en la fase 4: la propietaria probó en el ícono, que tenía la fase 3, y no vio la tarjeta «Entendí».

## Regla

1. **Una sola dirección.**
   - La propietaria usa solo la app de producción: https://norka-kappa.vercel.app, que es la del ícono del teléfono.
   - Toda prueba física se hace ahí.
   - No se le pide abrir vistas previas.
2. **Supabase no cambia por fase.**
   - No se piden nuevas «Redirect URLs».
   - No se crea `NORKA_ORIGEN_ENTRADA` por rama.
   - La entrada de producción ya funciona.
3. **`main` sigue a la rama de la fase activa.**
   - Cada vez que se integra algo en `fase-N` con sus comprobaciones verdes (arnés, navegador y SQL cuando corresponda), en el mismo paso se avanza `main` a ese mismo commit, solo por avance rápido: `git push origin <sha>:main`.
   - No se fusiona ni se usa un PR para esto.
   - Vercel publica `main` en producción automáticamente.
4. **Comprobar después de publicar.**
   - Hay que registrar el despliegue de producción en estado READY, con el alias `norka-kappa.vercel.app` apuntando a ese commit.
   - Si el despliegue falla, Vercel mantiene la versión anterior. Se informa y se corrige en `fase-N`.
5. **Qué sigue igual.**
   - Las fases se aprueban con la frase «apruebo la fase N» y su acta, igual que antes. `main` ya no marca las fases aprobadas: lo hacen las actas.
   - Las migraciones siguen necesitando su frase y deben estar aplicadas antes de integrar el código que las usa. Nunca se publica código que dependa de una migración no aplicada.
   - Gemini, los datos familiares, las credenciales y el presupuesto $0 no cambian.
6. **Datos.**
   - Las vistas previas y producción ya usaban la misma base de Supabase (`yplhlooidqzqhrjbwrdp`), así que el riesgo sobre los datos no aumenta.
7. **Vistas previas.**
   - Vercel las sigue construyendo como comprobación automática de compilación.
   - Nadie las usa para probar.
8. **Señal S-9 (nuevo alcance).** Detente y consulta si vas a:
   - publicar en `main` algo que no esté integrado en `fase-N` con comprobaciones verdes;
   - forzar el historial de `main`;
   - revertir producción.

## Vuelta atrás

- **Inmediata:** «Instant Rollback» en Vercel al despliegue de producción anterior.
- **Definitiva:** `git revert` del commit en `fase-N`, comprobaciones verdes y avance rápido de `main`.
- Esta decisión se retira si la propietaria lo pide. En ese caso se vuelve a las reglas anteriores.

## Primer uso

- `main` (5d08c63, fase 3 aprobada) es ancestro de `fase-4`.
- El primer avance es `main` → `fase-4` @33606f1: V8-4 integrada con arnés y navegador verdes en c686415 (código idéntico).
- Después, la integración de A4 en `fase-4` avanza `main` en el mismo paso.
