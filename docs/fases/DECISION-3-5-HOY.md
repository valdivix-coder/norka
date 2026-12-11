# Decisión 3.5 · Hoy con gestos, respuesta inmediata y «Deshacer»

Tarea 3.5 del prompt maestro (§13.3): «Pantalla Hoy, con los gestos, la respuesta inmediata y «Deshacer» de la sección 8.1».
Fuentes: prompt maestro §6.3, §8.1, §6.8; guía gráfica 4.0 §2.5, §2.6, §7.2, §7.3, §7.10–7.12, §7.36, §9.2–9.6, §11.1–11.2.
Autorización: «Avanza con la 3.5, autorizo y apruebo recomendaciones que puedan surgir en decisiones.»

## 1. Qué se construyó

| Pieza | Archivo | Qué hace |
| --- | --- | --- |
| Migración 0015 | `supabase/migrations/0015_cambiar_tarea.sql` | Función `public.cambiar_tarea`: Hecho, Posponer, Cambiar plazo, Editar, Descartar y Restaurar, atómica, con revisión, integrante activo, plazo obligatorio (0013), actividad y recordatorios. |
| Núcleo | `src/core/usecases/cambiar-tarea.ts`, `src/core/usecases/hoy.ts` | El mismo cambio que hace la base, aplicado en pantalla al instante; inverso para «Deshacer»; listas «Te toca hoy» y «Esta semana»; filtros. |
| Contrato | `src/core/contracts/cambio-tarea.ts` | Lo único que el navegador puede pedir (Zod estricto). La cuenta sale de la cookie. |
| Datos | `src/data/tareas-supabase.ts`, `src/data/avance-supabase.ts` | Llamada a la función y validación de la respuesta; lectura de la semana con revisión y de mis vencidas anteriores. |
| Acción | `src/app/familia/tareas-acciones.ts` | Acción del servidor; registra solo categorías técnicas. |
| Pantalla | `src/components/familia/HoyTareas.tsx`, `FilaTarea.tsx` | Anillo y listas recalculados en cada toque, filas deslizables, hojas de detalle y menú, aviso «Deshacer», «Reintentar», sin conexión. |
| Sonido y háptica | `src/data/sonidos.ts`, `src/data/haptica.ts` | Sonidos «hecho» y «deshacer» (§9.6) y vibración 10·60·10 de «Deshacer» (§9.5). |

## 2. Decisiones (aprobadas por la propietaria como recomendaciones)

- **D1 · Cuándo se envía.** Hecho, Posponer y Descartar se envían **al cerrarse el aviso de 5 s** (guía §2.5 principio 3: «lo que llega a otra persona … se envía cuando se cierra ese aviso, para que un error no le llegue a nadie»). Si se toca «Deshacer» antes, no se envía nada. Un aviso nuevo, salir de Hoy u ocultar la app envían lo pendiente enseguida. Editar y Cambiar plazo se envían al instante.
- **D2 · Si el guardado falla.** Error de red o del servidor: el cambio **sigue en pantalla** con «No se pudo guardar. Tu cambio sigue aquí.» + «Reintentar» (guía §11.2 y §7.36). Rechazo definitivo (otra persona cambió la tarea, plazo obligatorio, ya cerrada): se **revierte** y se explica (prompt maestro §8.1). La guía y el prompt difieren en el primer caso; se siguió la guía, que es posterior y manda en textos.
- **D3 · Sin conexión.** El cambio queda en pantalla con «Sin conexión. Lo guardo y lo envío al volver.» y se envía al volver la red. Límite: la cola vive mientras la pestaña está abierta (no se guarda en el dispositivo); la cola persistente es de la PWA (fase 9).
- **D4 · Botones visibles.** El círculo de cada fila es «Hecho» (1 toque, guía §2.6). «Posponer», «Cambiar plazo», «Editar» y «Descartar» están en la hoja de detalle (tocar la fila) y en el menú (mantener presionado), como pide la guía §7.3.
- **D5 · Posponer.** A mañana y con la misma hora; si el plazo ya era futuro, al día siguiente de ese plazo. «Otra fecha» ofrece Mañana, En 3 días, El lunes y Elegir fecha (sin «Hoy» ni «Sin plazo»).
- **D6 · Cambiar plazo.** Opciones de un toque Hoy, Mañana, En 3 días, El lunes, Sin plazo (solo si el ámbito no exige plazo) y Elegir fecha con hora opcional (guía §7.10).
- **D7 · Proponer a…** queda para la tarea 4.1 (propuestas). El menú no lo muestra hasta que exista; no hay botones que no funcionen.
- **D8 · «Te toca hoy»** = mis tareas abiertas con plazo hoy o vencidas, incluidas las vencidas de semanas anteriores (hasta 100, las más antiguas). **«Esta semana»** = tareas abiertas de toda la familia de hoy al domingo que no estén en «Te toca hoy», por día.
- **D9 · Filtros** por persona a cargo y por ámbito, solo los que tienen tareas esta semana; filtran las listas y el anillo grande (que cambia su nombre: «Avance de Tomás»). Los anillos por persona no se filtran.
- **D10 · Quién puede.** Cualquier integrante activo puede cambiar cualquier tarea de su familia (la app no toma partido). Las tareas «por revisar» se corrigen en su tarjeta de captura (2.7), no desde Hoy.
- **D11 · Actividad.** Cada cambio deja una línea en `actividad`; solo el Hecho es visible (`en_actividad=true`) y un Hecho deshecho deja de serlo. La pantalla Actividad es de la fase 4.

## 3. Hallazgo H-3.5-1 (no corregido en 3.5)

Chromium entrega los tokens de tiempo calculados en segundos («.32s»), y `valorToken` los leía como milisegundos (0,32 ms). Efecto existente: los resortes de hojas y filas y el cierre de las hojas terminan en un cuadro en vez de durar lo que pide la guía (§9.1). En 3.5 se agregó `msToken` y se usa solo en los gestos nuevos (mantener 400 ms, salida de fila). Corregir `valorToken` cambia animaciones ya entregadas y el tiempo de pruebas existentes (`captura.py` toca la hoja mientras sube), por lo que se propone como tarea aparte (encaja en 9.1, «Movimiento»).

Medición del efecto existente en `captura.py` (línea 51, toque forzado en «Capturar por voz» recién abierta la hoja): al abrirse, la hoja queda en reposo un cuadro, salta fuera de pantalla un cuadro (botón a 1082 px con pantalla de 800 px) y vuelve, porque el resorte termina a los 0,32 ms. Si el toque cae en ese cuadro, la prueba falla. Antes de 3.5 (`256da00`): 4 de 5 aprobadas; con 3.5: 7 de 8. Es la misma tasa: no es regresión de 3.5. Ni la prueba ni el resorte compartido se tocaron. Se propone corregir `valorToken` y, con autorización, que la prueba espere a que la hoja termine de subir.

## 4. Evidencia

- **SQL local (PostgreSQL 16):** todas las verificaciones previas, más `0015_despues` y `0015_prueba` (hecha, recordatorios, revisión vieja, tarea cerrada, restaurar, posponer, plazo obligatorio sin efecto parcial, título, por revisar, aislamiento entre familias; 8 líneas de actividad).
- **Arnés local:** 69 archivos, 725/725 (ESLint, tsc, Vitest); `next build` correcto.
- **Navegador local:** `hoy-gestos.py` con 11 controles, 0 infracciones axe y 0 errores JS (deslizar a Hecho y Posponer, umbral y retorno, mantener → menú, círculo Hecho, Deshacer sin envío, envío al cerrar el aviso, Reintentar, sin conexión, filtros, 360 px oscuro).
- **CI en `claude/fase3-3-5` @ `80f5f6e`:** arnes, sql (con 0015) y recorrido en verde; Vercel vista previa correcta.
- **Producción (Supabase `yplhlooidqzqhrjbwrdp`):**
  - antes: `false|true|true|true`;
  - aplicada sin cambios como `20261210203536` (SHA-256 `39e0042d…816d`);
  - después: invoker, `search_path` vacío, sin permiso para anon, authenticated ni public, y service_role con permiso;
  - md5 del cuerpo `3158071c…5e02`, idéntico al archivo;
  - asesores iguales que antes (17 INFO + 1 WARN).
  - No se leyeron ni cambiaron datos familiares.

## 5. Límites

- La cola sin conexión vive en la pestaña (D3); la persistente es de la fase 9.
- «Proponer a…» espera la 4.1. La pantalla Actividad es de la fase 4.
- El porcentaje no cambia: 3.5, 3.6 y 3.7 suman juntas +4 → 35 %.
- H-3.5-1 sigue abierto fuera de los gestos nuevos.

## 6. Vuelta atrás

- **Pantalla:** revertir los commits de 3.5. Hoy vuelve al anillo de 3.4.
- **Base:** `drop function public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text);` solo con orden del auditor. Las tareas y la actividad se conservan.
