# Decisión del auditor · 3.3 plazos obligatorios y recordatorios por defecto

**Fecha:** 10-dic-2026 · **Base:** `fase-3` @ `029b0ee` (3.2 cerrada) · **Rama:** `claude/fase3-3-3`
**Fuentes:** prompt maestro §6.7 (recordatorios por defecto), §6.8 (plazos y `exige_plazo`), §9.2.15 (proceso diario) y §13.3 (3.3: «se guardan y se listan en la app; el envío al teléfono es la tarea 4.3»).
**Instrucción de la propietaria (10-dic-2026):** acepta plazos obligatorios en Pagos y finanzas, Salud, Trámites y Colegio; acepta las recomendaciones; «estoy de acuerdo con crear y agregar la tabla… implementala»; no pedir autorización para decisiones técnicas.
**Estado:** terminada. 0013 aplicada (`20261210172644`) y 0014 aplicada (`20261210172712`). Se integra en `fase-3` por avance rápido de esta rama.

## 1. Reglas

| # | Regla | Fuente |
|---|---|---|
| P1 | Ámbitos con plazo obligatorio: Colegio, Pagos y finanzas, Salud y Trámites (`ambitos.exige_plazo`, ya existente y comprobado en producción). | §6.8 |
| P2 | Crear o editar a mano una tarea sin fecha en esos ámbitos se rechaza con `PLAZO_OBLIGATORIO`. | §6.8 |
| P3 | Una captura (voz o texto) sin fecha en esos ámbitos no se pierde: queda `por_revisar`. | §6.8 |
| P4 | El control vive en la base (disparador `tareas_plazo_obligatorio`), así ninguna ruta lo salta. El núcleo `revisarPlazo` repite la regla para avisar antes. | Defensa en profundidad |
| R1 | Pagos y finanzas: aviso 3 días antes a las 09:00 y el mismo día a las 09:00. | §6.7 |
| R2 | Otro ámbito con hora: 1 hora antes. Sin hora: el día del plazo a las 08:00. Sin plazo: ninguno. | §6.7 |
| R3 | Horas de Chile (America/Santiago), con el cambio de hora resuelto como PostgreSQL: hora ambigua → horario estándar; hora inexistente → desfase estándar. Núcleo TS y SQL dan lo mismo en 16 casos calculados a mano. | Determinismo |
| R4 | Destinatario: quien ejecuta la tarea. Sin ejecutor no hay recordatorio (no se inventa a quién avisar). | Buen trato §6.19 |
| R5 | Se programan solo tareas pendientes o pospuestas, no `por_revisar`, con plazo entre hoy y hoy+14 y aviso futuro. | §9.2.15 |
| R6 | Si la tarea cambia (plazo, ejecutor, estado), el programador cancela el aviso viejo y crea el nuevo. Nunca borra: marca `cancelado`. | Trazabilidad |
| R7 | Idempotencia: índice único parcial `(tarea_id, destinatario_id, enviar_en)` en avisos vigentes. Dos ejecuciones no duplican. | §9.2.15 |
| R8 | En 3.3 no se envía nada al teléfono: el estado `enviado` existe para 4.3. | §13.3 |

## 2. Implementación

- `src/core/usecases/recordatorios.ts`: núcleo puro (`recordatoriosPorDefecto`, `instanteSantiago`, `revisarPlazo`).
- `0013_recordatorios.sql`: tabla `recordatorios` (RLS sin políticas, solo servidor), función `recordatorios_por_defecto`, disparador de plazo obligatorio y `programar_recordatorios(p_ahora, p_familia)`.
- `0014_proceso_diario_recordatorios.sql`: pg_cron a las 09:05 y 10:05 UTC (06:05 de Chile en verano e invierno), cinco minutos después de la recurrencia de 3.2.
- Al activar plantillas, la app genera tareas y programa sus avisos al instante; si falla, el proceso diario repone.
- Hoy muestra **«Tus recordatorios»** (solo los de quien entra, pendientes y futuros, máximo 30). Hoy lee capturas y recordatorios en paralelo.

## 3. Criterios y evidencia

| Criterio | Evidencia |
|---|---|
| Reglas por defecto correctas, incluso con cambio de hora y cambio de año | `casos-recordatorios.json` 16/16 en Vitest y en SQL (`0013_conformidad.sql`) |
| Plazo obligatorio en base | `0013_prueba.sql`: manual sin fecha rechazado, captura → `por_revisar` |
| Sin duplicados bajo concurrencia | PostgreSQL 16 local: 4 sesiones simultáneas sobre 40 tareas → 60 avisos, 60 distintos, 0 errores |
| Arnés | local 595/595; CI arnés 48601548120 success |
| SQL aislado | CI 48600646133 success (0013 después, conformidad y prueba) |
| Pantalla | CI navegador 48601548576 success: «QA recordatorios: 2 controles, 0 infracciones axe, 0 errores JS»; claro y oscuro sin desborde |
| Producción | 0013: antes `false/false/0/true`, después aprobado, md5 de los 3 cuerpos idénticos al archivo. 0014: `0014_despues.sql` aprobado; ejecución real 17:29 UTC `succeeded` con trabajo temporal eliminado. Asesores: 1 INFO nuevo esperado (`rls_enabled_no_policy` en `recordatorios`). |

SHA-256: 0013 `4a377d6ca5a5b39db3a94cace95d10f0a58a8e7a2912603485588c14b71dc4c8`; 0014 `01da4f9bdafafa3e2c5bb770e9bd05b8c1376e1be20631408a68d3698ad8b524`.

## 4. Límites

- No hay avisos al teléfono hasta 4.3. Hoy en producción hay 0 recordatorios y 0 tareas generadas (ninguna familia tiene recurrencias activas).
- La edición de tareas y responsabilidades (y el aviso «falta elegir días») llega en 3.7; O2–O4 siguen diferidas a 3.7.
- La pausa del plan gratuito de Supabase por inactividad podría saltarse días del proceso: **NO VERIFICADO**. Se repone al día siguiente porque la ventana es de 14 días.

## 5. Vuelta atrás

1. Detener: `select cron.unschedule('remo-recordatorios-0905-utc'); select cron.unschedule('remo-recordatorios-1005-utc');` (no borra datos).
2. Código: revertir los commits de esta rama; Hoy vuelve a no mostrar la sección.
3. SQL completo: bloque comentado al final de `0013_recordatorios.sql`, solo con orden del auditor.
