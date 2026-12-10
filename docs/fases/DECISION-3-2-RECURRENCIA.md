# Decisión del auditor · 3.2 recurrencia a 14 días

**Fecha:** 10-dic-2026 · **Base:** `fase-3` @ `7fb60ca` (3.1 acreditada, 27 %) · **Rama:** `claude/fase3-3-2`
**Fuentes:** prompt maestro §6.7, §9.2.15 y §13.3 (3.2); catálogo 3.1 (SHA-256 `5c1207dc…eab0bd`); dictamen S-6 (O1).
**Estado (10-dic-2026, 16:10 UTC):** etapas A, B y C **terminadas**. 0011 aplicada (`20261210160144`) y 0012 aplicada (`20261210160519`). Integrada en `fase-3` con CI verde: **3.2 cerrada**.

## 1. S-10 resuelta: reglas de negocio

| # | Regla | Motivo |
|---|---|---|
| R1 | Tipos: `diaria`, `semanal` (con días), `mensual` (día del mes), `anual` (mes y día), `cada_n` (cada N días). `cada` entre 1 y 366. | §6.7 |
| R2 | **Una recurrencia incompleta no genera tareas** hasta que la familia la complete: semanal con `dias: []`, mensual sin `dia_mes`, anual sin `mes` o sin `dia_mes`. La edición llega en 3.7. | No inventar datos (regla 0.7). El catálogo trae 29 de 60 plantillas en este estado. |
| R3 | Una recurrencia inválida (tipo desconocido, `cada` 0, `dia_mes` 32, fecha `inicio` imposible) no genera nada. | Contrato estricto. |
| R4 | Ventana: **hoy .. hoy+13** (14 días) en **America/Santiago**. | §6.7 |
| R5 | Ancla: `recurrencia.inicio` o, si falta, el día de creación de la responsabilidad en Santiago. Nunca se genera antes del ancla. | Una responsabilidad creada a las 23:30 de Chile pertenece a ese día, no al siguiente en UTC. |
| R6 | Día del mes inexistente: se usa el último día del mes (31 → 30/29/28; 29-feb → 28-feb en años no bisiestos). | §13.3 exige fin de mes y bisiesto. |
| R7 | `semanal cada N`: semanas de lunes a domingo contadas desde la semana del ancla. `mensual cada N`: diferencia de meses. `anual cada N`: diferencia de años. | Determinista y explicable. |
| R8 | Solo genera una responsabilidad con `estado = 'activa'`. Pausada o archivada: nada. | |
| R9 | Tarea generada: título de la responsabilidad, `plazo_fecha` = ocurrencia, sin hora, `ejecutor_id` = titular, minutos estimados, `por_revisar = false`, estado `pendiente`. | No se inventa hora ni ejecutor. |
| R10 | Idempotencia: clave única `(familia_id, responsabilidad_id, ocurrencia)`. La ocurrencia se conserva aunque la tarea se posponga o cambie de fecha, así que **nunca se regenera**. | §9.2.15: dos ejecuciones el mismo día no duplican. |

## 2. S-7 resuelta: dónde corre el proceso diario

- **Vercel Cron no sirve en fase 3.** La documentación de `vercel.json` dice que los cron jobs se ejecutan solo en el despliegue de producción. Producción es `main` (fase 1), que no se toca hasta aprobar la fase. Límites del plan Hobby: **NO VERIFICADO** (la búsqueda en la documentación no los mostró; comprobar en vercel.com/docs/cron-jobs/usage-and-pricing).
- **Recomendado: `pg_cron` de Supabase.** `pg_cron` 1.6.4 y `pg_net` están **disponibles y no instalados** en el proyecto (consulta `list_extensions`, solo lectura). La plataforma alojada lo admite (`create extension pg_cron with schema pg_catalog`). Costo en el plan actual: **NO VERIFICADO** de forma explícita; comprobar en el panel de facturación de Supabase antes de activar. Presupuesto adicional: $0.
- `pg_cron` usa UTC. 06:00 de Santiago es 09:00 UTC en verano (UTC−3) y 10:00 UTC en invierno (UTC−4). **Se programan las dos horas**: como la generación es idempotente (R10), la segunda ejecución crea 0 tareas. El proceso calcula «hoy» en Santiago, no en UTC.

## 3. Etapas

| Etapa | Contenido | Requisito |
|---|---|---|
| **A · entregada** | Contrato Zod `src/core/contracts/recurrencia.ts`; núcleo puro `src/core/usecases/recurrencia.ts`; vector de 26 casos calculados a mano `tests/arnes/casos-recurrencia.json`; 33 pruebas; borrador `0011_recurrencia.sql` con verificaciones `antes`, `despues`, `conformidad` (generada del mismo vector) y `prueba`; corrección O1 `0010_atomicidad.sql`; CI SQL ampliada. | Ninguno (no toca datos). |
| **B · aplicar 0011 · HECHA** | Aplicar el archivo exacto (SHA-256 abajo) con `apply_migration`, con `0011_antes` y `0011_despues` en el proyecto real. Nunca `0011_prueba` en el proyecto real. | Frase de la propietaria: **«Autorizo aplicar la migración 0011 de recurrencia en Supabase»**. |
| **C · programar y conectar · HECHA** | (1) Migración 0012: `pg_cron` y dos trabajos (09:00 y 10:00 UTC) que llaman `generar_tareas_recurrentes((now() at time zone 'America/Santiago')::date)`. (2) Al activar una plantilla con recurrencia completa, la acción del servidor genera sus 14 días; si falla, la activación se conserva y el proceso diario repone. (3) El aviso «falta elegir los días» **pasa a 3.7**: sin pantalla de edición no hay dónde completarlo. | La propietaria pidió cerrar B y C (10-dic). Costo: la documentación de Supabase describe Cron como módulo dentro de la base existente y no figura entre las partidas facturables; dos ejecuciones SQL diarias sin red. |

## 4. Criterios de 3.2 («hecho cuando»)

1. Pruebas del núcleo para cada tipo, fin de mes y año bisiesto — **cumplido en A** (26 casos + 7 pruebas de propiedades).
2. El predicado SQL da exactamente las mismas fechas que el núcleo — **cumplido en A** (`0011_conformidad.sql`, 26/26, PostgreSQL 16 local con y sin 0008).
3. Dos ejecuciones el mismo día no duplican, también en paralelo — **cumplido en A** (prueba transaccional y 4 sesiones simultáneas: 280 tareas, 280 claves distintas).
4. 0011 aplicada en el proyecto real con verificaciones `antes`/`despues` — **cumplido**: antes `false/false/false/0`; `apply_migration` → success; `0011_despues` aprobado; md5 de los cuerpos en producción idénticos al archivo (`13848992…922b`, `8eb40597…e4a3`); seguridad sin hallazgos nuevos (16 INFO + 1 WARN previos).
5. Proceso diario programado y una ejecución real observada — **cumplido**: 0012 antes `false/true`; después pg_cron 1.6.4, dos trabajos activos, comando exacto, `anon`/`authenticated` sin acceso a `cron`. Ejecución real del programador con un trabajo temporal idéntico (16:08:00 UTC, `succeeded`, 4 ms), luego eliminado; 0 tareas porque no hay responsabilidades recurrentes activas. La no duplicación está probada en SQL aislado (reejecución y 4 sesiones en paralelo).
6. CI verde en el commit integrado en `fase-3` — **cumplido**: frase recibida; avance rápido a `0d486ff`; arnés 48595014323, SQL 48595014318 y navegador 48595014380 success; Vercel dpl_8afhN2MY7hCkUZyqFtUZ2M2qVs8T READY.

El hito acreditable es el grupo **3.2 + 3.3 + 3.4 + 3.9 → 31 %**; 3.2 sola no mueve el porcentaje (sigue **27 %**).

## 5. Huellas

- `supabase/migrations/0011_recurrencia.sql`: SHA-256 `16d4e70bee22fc1768de09d8a1c8a7b4b4c4cb2334618b9e1de6c16c018642ce`
- `tests/arnes/casos-recurrencia.json`: SHA-256 `f063b50763761587808eb118077220125ed2dda699c63bdcb6024048bdd449b5`
- `supabase/migrations/0012_proceso_diario.sql`: SHA-256 `f1876e28ff24cc14e30a5516c1763ae1033aa66de30da627918c8c1195ebbdad`
- Sin cambios: catálogo `5c1207dc…eab0bd`, 0010 `e4b48209…2a80`, migraciones 0001–0010.

## 6. O1 corregida

`supabase/verificaciones/0010_atomicidad.sql` lanza `activar_plantilla` como **sentencia propia** (sin bloque `exception` que la envuelva), con un disparador que hace fallar la actividad, y cuenta después: 0 responsabilidades, 0 propuestas, 0 actividad. **Control negativo:** una función de QA que traga el error deja 1 fila huérfana y el mismo método la detecta; así la prueba ya no es tautológica. 0010 no cambia.

## 7. Límites

- En Supabase solo se ejecutaron: comprobaciones de catálogo y agregados (sin leer filas familiares), las dos migraciones autorizadas y el trabajo temporal de prueba. `0011_prueba.sql` nunca se ejecutó en el proyecto real.
- La CI aislada no tiene pg_cron y omite 0012; esa migración se verifica con `0012_despues.sql` en Supabase.
- El proceso diario solo genera recurrencias. Tomas (fase 6), anticipación y recordatorios (3.3/4.3) se sumarán al mismo proceso más adelante.
- NO VERIFICADO: si el plan gratuito pausa el proyecto por inactividad aunque corra Cron (los trabajos no corren con el proyecto pausado). Comprobar en el panel de Supabase.
- El núcleo TS y el SQL se mantienen alineados por el vector compartido; cambiar una regla exige cambiar ambos y el vector.
- Las tareas generadas aún no se ven en la interfaz (hoy, semana: 3.3 y siguientes).

## 8. Vuelta atrás

- Etapa A: retirar los archivos nuevos y las cuatro líneas de la CI; sin efecto en datos.
- Proceso diario: `select cron.unschedule('remo-recurrencia-0900-utc'); select cron.unschedule('remo-recurrencia-1000-utc');` detiene la generación sin tocar tareas.
- 0011: el bloque comentado al final del archivo quita funciones, índice, restricción y columna; **borra la marca de ocurrencia** de las tareas generadas (quedan como tareas sueltas). Solo por orden del auditor y después de detener el proceso diario.
- Código: revertir el commit; la activación de plantillas vuelve a no generar tareas.
