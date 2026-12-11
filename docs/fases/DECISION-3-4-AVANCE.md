# Decisión del auditor · 3.4 cálculo de avance (§6.8)

**Fecha:** 10-dic-2026 · **Base:** `fase-3` @ `4eaafce` (3.3 cerrada) · **Rama:** `claude/fase3-3-4`
**Fuentes:** prompt maestro §6.3 (Hoy), §6.8 (fórmula única, 5 niveles, prueba de cuadratura, ejemplo de Emilia) y §13.3 (3.4).
**Instrucción de la propietaria:** «Autorizo avanzar con la fase 3.4 y apruebo recomendaciones en caso de surgir decisiones».
**Estado:** terminada. Sin migraciones: solo lee `tareas`.

## 1. Reglas (literal de §6.8 y decisiones donde el texto no alcanza)

| # | Regla | Fuente |
|---|---|---|
| A1 | Período: semana de lunes a domingo que contiene hoy (fecha civil de America/Santiago). También mes en curso. | §6.8 |
| A2 | Cuentan las tareas con `plazo_fecha` dentro del período, sin descartadas. Una pospuesta cuenta con su plazo nuevo. Sin plazo no entran. | §6.8 |
| A3 | Avance = hechas ÷ tareas del período, «X de Y». Si Y = 0, «Sin plazos esta semana», nunca 0 % ni 100 %. | §6.8 |
| A4 | Al día = hechas; Próximas = pendientes o pospuestas con plazo entre hoy y hoy+7; Vencidas = pendientes o pospuestas con plazo anterior a hoy. | §6.8 |
| D1 | **Las capturas «por revisar» no cuentan** hasta que alguien las confirme. | Decisión: una captura sin confirmar todavía no es tarea de la familia (§6.8 P3 de 3.3). |
| D2 | **En el período mensual**, lo pendiente a más de 7 días va en un cuarto grupo, «Más adelante», para que las cifras sumen siempre Y. En la semana este grupo siempre es 0. | Decisión: así la suma cuadra sin cambiar la definición de Próximas. |
| D3 | Las tareas sin persona a cargo o sin ámbito cuentan en un grupo propio («Sin persona a cargo»). | Decisión: sin él no cuadra la suma de §6.8. |
| D4 | Integrante cuenta solo las tareas donde es ejecutor; las tareas sin ejecutor no cuentan en ese nivel. | §6.8, tabla de niveles |
| D5 | En Hoy, los anillos pequeños por persona a cargo aparecen solo si la familia tiene tareas en la semana. | Decisión: evitar repetir «Sin plazos» por cada persona en una familia nueva. |
| D6 | Si el avance no se puede leer, Hoy dice «No se pudo calcular el avance ahora» y las cifras muestran «—». No se finge «Sin plazos». | Regla 0.7: no inventar |
| D7 | Más de 1 000 tareas en el período: no se muestra un total incompleto (`AVANCE_DEMASIADAS_TAREAS`). | Falla cerrada |

## 2. Implementación

- `src/core/usecases/avance.ts`: núcleo puro con `periodoSemana`, `periodoMes`, `tramoDe`, `calcularAvance` (los 5 niveles en una pasada) y `porcentaje`.
- `src/data/avance-supabase.ts`: una consulta REST por período (familia, rango de fechas, sin descartadas ni por revisar) que valida cada fila.
- `src/lib/familia/avance-presentacion.ts` y `avance.ts`: arman lo que muestra Hoy.
- **Hoy** muestra:
  - el anillo grande de la familia con sus tres tramos y las cifras reales;
  - una fila de anillos pequeños, uno por persona a cargo, con su color;
  - la sección «Lo que cuenta esta semana», agrupada por persona.

  Tocar un anillo lleva a su lista: ningún número sin detalle.
- Los anillos por ámbito y por integrante ya se calculan en el núcleo; sus pantallas llegan en 3.7 (Familia y ficha) y en Equilibrio.

## 3. Criterios y evidencia

| Criterio | Evidencia |
|---|---|
| Ejemplo de Emilia: 58 %, «7 de 12», 7/3/2 | `tests/arnes/avance.test.ts` |
| Prueba de cuadratura | 300 familias generadas de forma determinista (semana y mes). Se cumple: familia = Σ personas; persona = Σ sus ámbitos; familia = Σ ámbitos; cada cifra = suma de sus tramos; integrante = tareas con ejecutor. |
| Bordes | Lunes, domingo, cambio de año, bisiesto, fechas imposibles, descartada, por revisar, pospuesta dentro y fuera de la semana |
| Lectura segura | `tests/arnes/avance-datos.test.ts`: rechaza filas de otra familia, fuera del período, descartadas, por revisar, con estado o identificador inválido; límite; falla cerrada |
| Arnés | local 634/634 (67 archivos) |
| Pantalla | `tests/navegador/avance.py` (fechas calculadas desde hoy en Chile, vale cualquier día): local «QA avance: 4 controles, 0 infracciones axe, 0 errores JS»; claro y oscuro sin desborde; suite completa de navegador en verde |

## 4. Límites

- El período mensual se calcula, pero todavía no se muestra.
- Los anillos por ámbito e integrante se ven desde 3.7.
- Los gestos para marcar una tarea como hecha llegan en 3.5. Hasta entonces el anillo avanza solo cuando cambia el estado de la tarea.
- En producción no hay datos reales con plazo, así que el anillo mostrará «Sin plazos» hasta que se activen plantillas con recurrencia.

## 5. Vuelta atrás

Revertir los commits de la rama. No hay datos ni migraciones que deshacer: Hoy vuelve al anillo vacío.

## 6. Fallo intermitente conocido en `marca-remo.py:83` (no es de 3.4)

**Qué pasó.** La CI de `8fb8628` falló en `marca-remo.py:83`: la ilustración «calma» de Hoy apareció dos veces y la comprobación estricta se rompió.

**Diagnóstico** (servidor local, compilación de producción, 96 muestras cada 50 ms tras entrar):
- `/` y `/entrar` responden con un 307 real hacia Hoy.
- La copia extra está siempre dentro del contenedor oculto de React (`<div hidden id="S:0">`) mientras Hoy se revela en streaming.
- **Nunca hubo dos ilustraciones visibles.**

**Mediciones:**

| Versión | Muestras con copia oculta (de 96) |
|---|---|
| Antes de 3.4 (`4eaafce`, CI verde) | 0 y 3 |
| 3.4 sin optimizar | 15 |
| 3.4 con lecturas en paralelo y sesión validada una sola vez por solicitud (`cache()` de React en `cuentaActual` y `familiaDeCuenta`) | 2 y 4 |

**Conclusión.** Con la optimización, 3.4 queda al nivel de antes. La carrera ya existía y depende del tiempo de carga.

**Qué no se hizo.** La prueba no se modificó (regla: se arregla el código, no la prueba). Cambiar su selector a «solo visibles» queda como decisión de la propietaria.
