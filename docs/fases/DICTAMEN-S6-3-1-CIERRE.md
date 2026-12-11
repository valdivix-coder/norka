# Dictamen del auditor · S-6 · cierre técnico de la tarea 3.1

**Fecha:** 10-dic-2026.
**Responde a:** consulta S-6 del ejecutor.
- **Rama:** `ejecutor/fase3-3-1a-2026-12-10`.
- **Punta revisada:** `457694d0daad35940ceb1e0f5a2d3212f55b606f`.
- **Antecedentes:**
  - S-4 en `2d0c03f`;
  - registro de la etapa B en `366345e`;
  - implementación de la etapa C en `9a84560`.

**Rigen:**
- [DECISION-3-1-CATALOGO.md](DECISION-3-1-CATALOGO.md);
- [DICTAMEN-S4-3-1-0010.md](DICTAMEN-S4-3-1-0010.md).

## 1. Conclusión

**A) CIERRE TÉCNICO APROBADO PARA INTEGRACIÓN.**

- **Qué se integra:** la rama `ejecutor/fase3-3-1a-2026-12-10`. Su punta debe ser el commit que contiene este dictamen, descendiente directo de `457694d` y solo con documentación.
- **Criterios cumplidos:** los criterios 1 a 5 y 7 de la §6 de la decisión se cumplen con evidencia.
- **Criterio 6 pendiente:** «CI verde en el commit integrado en `fase-3`» es un paso formal. Solo puede cumplirse **después** de la frase de integración de la propietaria, y no se da por cumplido aquí.
- **Avance:** sigue en **23 %**. El hito 3.1 (+4 → **27 %**) se registra únicamente con el procedimiento de la §5.

**No hay bloqueos.** Las cuatro observaciones de la §4 son mejoras diferidas, con su tarea de destino.

## 2. Qué comprobé y cómo

| Comprobación | Resultado | Tipo |
|---|---|---|
| Punta de la rama del ejecutor | `457694d`, sin cambios posteriores. `fase-3` sigue en `3d2cdfd` | **Reproducido** (`git fetch`) |
| Huellas | 0010 `e4b48209…2e80`; catálogo en `docs` y en `src` `5c1207dc…0bd` | **Reproducido** |
| Alcance desde `2d0c03f` | 21 archivos, todos dentro de la lista autorizada de la etapa C. Ningún archivo protegido modificado; `src/core/usecases/plantillas.ts` sin cambios | **Reproducido** (`git diff`) |
| `npm run arnes` | 520/520 en 61 archivos | **Reproducido** en local |
| SQL aislado, con y sin 0008 (PostgreSQL 16 local) | `0010_despues`, `0010_prueba` y bloque M3 aprobados en ambas variantes | **Reproducido** |
| **Producción, solo catálogo del sistema** (sin filas familiares): índice presente, único y parcial; `prosecdef = false`; `anon` y `authenticated` sin `EXECUTE`; `service_role` con `EXECUTE`; `search_path=""`; RLS activa en responsabilidades, propuestas y actividad | Todo conforme | **Reproducido** (`execute_sql` de lectura) |
| **Cuerpo de la función en producción idéntico al archivo aprobado** | md5 de `prosrc` = md5 del cuerpo del archivo = `e697aa1c…dde2` | **Reproducido** |
| Historial real | `activar_plantillas` = `20261210140731`, una sola vez; 0008 ausente. Coincide con `HISTORIAL.md` | **Reproducido** (`list_migrations`) |
| Pantalla a 360 px: un integrante, elección de titular con varios, «otro» con propuesta, claro y oscuro, «Saltar» fijo | Conforme. La cabecera translúcida es comportamiento previo de toda la aplicación (Familia muestra lo mismo), no de 3.1 | **Reproducido** en local con el servidor QA ficticio y capturas propias |
| CI remota en `457694d`: arnés 48570152863, SQL 48570153029 y navegador 48570152858 | `success`. El registro del navegador lista los controles, 4 axe sin infracciones, 4 capturas y 0 errores JS. El registro SQL muestra los avisos de 0010, incluida la atomicidad | **Leído** (API de GitHub) |
| Artefacto 16416584477 | No descargable desde esta sesión (proxy de red). Lo sustituí por mis capturas locales | **No reproducido** |
| Vercel `dpl_5MXBHXs4K9w9gLmjndY7F4gXncGR` | `READY`, commit `457694d`, rama del ejecutor, `target: null` (vista previa, no producción), región gru1 | **Leído** (API de Vercel) |
| Salidas «antes» y «después» de la etapa B | Documentadas por el ejecutor. Las posteriores las confirmé yo mismo (fila «Producción» de esta tabla) | Antes: **leído**; después: **reproducido** |

**Tres niveles de evidencia que no se confunden:**
- **Navegador:** usa un REST ficticio (`servidor_qa.py`). Acredita la interfaz, el teclado, la accesibilidad y el flujo, no la base de datos.
- **CI SQL:** acredita la función sobre PostgreSQL aislado.
- **Producción:** solo se verificó su estructura y permisos (y el cuerpo idéntico). Nunca se ejecutó `0010_prueba.sql` ni se leyeron filas familiares.

## 3. Criterios de la §6, uno por uno

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | 60 plantillas validadas, copia idéntica | **Cumplido** | `plantillas-catalogo.test.ts` y huellas reproducidas |
| 2 | Lógica pura: oferta, integrante único, tres modos, duplicado y reactivación | **Cumplido** | `plantillas-activacion.test.ts` y `0010_prueba.sql` |
| 3 | 0010 aplicada tras S-4, con prueba SQL verde y consultas «después» en el proyecto | **Cumplido** | `20261210140731`; catálogo y cuerpo verificados por el auditor |
| 4 | Aislamiento en SQL y en el servidor | **Cumplido** | `0010_prueba.sql` (otra familia, persona ajena); `plantillas-accion.test.ts` (sin sesión no lee nada; cuenta ajena rechazada antes de toda lectura; persona ajena, archivada o ausente rechazada sin RPC); navegador: la ruta de una familia ajena no muestra la pantalla |
| 5 | Recorrido de navegador: 1 integrante sin pregunta; 2 integrantes con «otro», propuesta y «Sin titular»; duplicado sin segunda fila; 360 px en claro y oscuro | **Cumplido** | Run 48570152858 y capturas propias |
| 6 | Arnés y toda la CI en verde **en el commit integrado en `fase-3`** | **Pendiente (formal)** | Requiere la frase de la propietaria |
| 7 | Documentación con evidencia, límites y vuelta atrás | **Cumplido** | `FASE-3.md`, consulta S-6 y `HISTORIAL.md` |

**Puntos que pidió revisar el encargo:**
- **Sesión y pertenencia primero:**
  - la cuenta sale de `cuentaActual()`;
  - sin sesión, redirige a `/entrar` antes de cualquier lectura;
  - `almacenFamiliaActual` y `verFamilia` se ejecutan antes de leer a la persona;
  - la función SQL lo valida de nuevo.
- **Campos del cliente:** el esquema Zod es estricto. Rechaza título, minutos, ámbito, cuenta, recurrencia y seguimiento (hay prueba de cada uno) antes de leer la familia.
- **Valores del catálogo:** el RPC recibe exactamente los valores de `prepararActivacion` (hay prueba del cuerpo completo de la llamada). El catálogo está congelado en profundidad (M1).
- **Titular:**
  - con un integrante, se ignora el modo enviado;
  - con varios, el modo es obligatorio;
  - «otro» se traduce en `p_modo='otro'` y `p_para`, sin asignación directa;
  - los integrantes los lista el servidor y solo cuentan los activos (`estado=eq.activo` en el adaptador de Supabase).
- **Idempotencia:** el UUID se genera en el cliente una sola vez por intento. Tras un error se reutiliza el mismo; solo un toque nuevo, después de un recibo confirmado, abre otro intento. Hay prueba con una respuesta perdida.
- **Errores:** solo se devuelven códigos conocidos y el cuerpo de PostgREST nunca se propaga. Persona archivada y tipo no admitido muestran el mismo mensaje (M2, con prueba).
- **Accesibilidad:**
  - `role="status"` con `aria-live="polite"` en cada fila;
  - el foco vuelve al botón original;
  - `aria-expanded` y `aria-controls` en la elección de titular, con `fieldset` y `legend`;
  - 4 axe sin infracciones y sin desbordamiento horizontal.
- **Diseño:** solo compone componentes y tokens existentes, citando las secciones de la guía en el CSS.
- **Vocabulario:** los textos nuevos están en `es-CL`, son neutros («Sin titular. Se envió una propuesta a …») y no contienen palabras prohibidas (el arnés lo comprueba).

## 4. Observaciones no bloqueantes (diferidas)

**O1. La prueba M3 de atomicidad no puede fallar.**
- **Problema:** envuelve la llamada en un bloque `begin … exception`, que en PL/pgSQL crea un punto de guardado y deshace **todo** lo hecho dentro del bloque. Reproduje que una función deliberadamente no atómica también deja 0 filas con ese patrón.
- **Por qué no bloquea:** la atomicidad real está garantizada por diseño:
  - cada RPC es una sola sentencia y transacción;
  - el único manejador de la función rodea la primera escritura y no escribe nada después de capturar el error;
  - el cuerpo en producción es idéntico al revisado.
- **Cómo corregirla:** en la base desechable de la CI, confirmar los datos de prueba, ejecutar la llamada fallida como sentencia propia (sin un bloque `exception` que la envuelva) y comprobar los recuentos en una sentencia posterior.
- **Destino:** la próxima tarea que toque SQL de responsabilidades (3.2), sin cambiar 0010.

**O2. Familia ajena: página de error en lugar de 404.**
- **Problema:** `plantillas/page.tsx` llama a `almacenFamiliaActual` fuera del `try`. Con una familia ajena se ve la página de error, en vez de 404 como en las demás pantallas.
- **Por qué no bloquea:** no expone datos.
- **Corrección:** capturar `FueraDeFamilia`, `SesionInvalida` y `RegistroAusente` igual que `[pantalla]/page.tsx`.
- **Destino:** 3.7 (Familia).

**O3. Plantillas ya activas al volver a entrar.**
- **Problema:** al volver a entrar, la pantalla no marca las plantillas ya activas. Solo lo sabe al tocar («Ya está activa», sin duplicar).
- **Destino:** 3.7 (Familia y plantillas propias).

**O4. Un error de destinatario no se puede corregir en la misma fila.**
- **Problema:** tras un error determinista (por ejemplo, `PARA_INVALIDO` porque un integrante se retiró), el reintento reenvía la misma elección. El mensaje orienta a volver a Familia.
- **Mejora:** permitir elegir de nuevo en la fila.
- **Destino:** 3.7.

## 5. Procedimiento restante para acreditar 3.1

1. **Incorporar este dictamen.** El ejecutor avanza su rama por avance rápido hasta el commit de este dictamen.
2. **Frase de la propietaria:** «Autorizo integrar ejecutor/fase3-3-1a-2026-12-10 en fase-3».
   - Cubre la punta aprobada de esa rama (el commit de este dictamen) y **un único** commit posterior **solo de documentación** que registre la acreditación del paso 5.
   - No cubre código nuevo, ni otro commit, ni `main`, ni producción.
3. **Integración.** `fase-3` avanza por avance rápido desde `3d2cdfd` hasta la punta aprobada. Nada de fusiones, rebases ni empujes forzados.
4. **Comprobaciones en el commit integrado de `fase-3`:**
   - arnés, SQL aislado y navegador en `success`;
   - Vercel `READY` con `target: null` (vista previa).
5. **Acreditación** en un commit de documentación en la rama del ejecutor, sobre el commit integrado:
   - hito 3.1;
   - **7/30 hitos**;
   - pesos 3 + 6 × 4 = **27/100**, es decir **27 % ponderado** (23,3 % simple). Es el avance del plan transversal, no el avance total de la aplicación.
   - Con su CI verde, `fase-3` avanza por avance rápido hasta ese commit.
6. **Siguiente tarea: 3.2**, sin implementarla todavía (ver el encargo).

## 6. Vuelta atrás

**Antes de integrar:** basta con no integrar; la rama queda como evidencia.

**Después de integrar:** se puede volver `fase-3` a `3d2cdfd` solo con instrucción escrita (es la única reescritura posible y requiere autorización). Lo normal es corregir hacia adelante.

**La migración 0010 no se revierte por integrar o no integrar.** Su reversión (`drop function` y `drop index`) la ordena el auditor y tiene los límites de la §3 del dictamen S-4: los datos creados se conservan.
