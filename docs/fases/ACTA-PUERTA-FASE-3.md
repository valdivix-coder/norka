# Acta de puerta de fase 3 — Aprobada

## Aprobada por la propietaria · 11-dic-2026

Origen: **mensaje de la propietaria al ejecutor, 2026-12-11**.

> apruebo la fase 3
>
> Autorizo fusionar fase-3 en main al terminar el cierre.
>
> Acepto las recomendaciones del auditor y autorizo aplicar las migraciones de la fase 4 con revisión del auditor.

Dictamen del auditor: **puerta técnica aprobada sin bloqueos**, recibido en el mismo mensaje; [dictamen S-8](DICTAMEN-S8-PUERTA-FASE-3.md). Base aprobada **063bae513d1e5f3391d3d70044fce9bf536c3040**, código d05b046; arnés **48883555611**, SQL **48883555529** y navegador **48883555398**, todos success. Vercel **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao** READY, vista previa.

**Hito 3.5 acreditado: +4 → 43 %, 11/30 hitos (36,7 % simple); pesos 3 + 10×4 = 43/100**, con suma normativa de pesos 100. Es avance transversal, no avance total de la aplicación. Fase 3 aprobada, 11/11 tareas. Fusión en main autorizada y programada como último paso, sujeta a A5–A8 del dictamen. Las fases 2 y 3 se integrarán juntas; fase 4 no se inicia en esta respuesta.

H-3.5-1 pasa a **4.0** (tiempos reales y reducir movimiento). NO VERIFICADOS conservados: iPhone físico, envíos externos, proceso diario real, Web Push y entrada Google en producción. No se ejecutan pruebas con cuentas reales. Vuelta atrás de producción prevista: dpl_HciqZeCUunEJYqSLcnptWMVRVh5D; si falla A7, Instant Rollback y, si es necesario, revert mediante PR sin forzar main.

La evidencia posterior de fusión/producción irá en el informe y en el primer commit autorizado de fase-4, sin commits posteriores en main. Se conservan los antecedentes siguientes.

Fecha: 11-dic-2026. **No es una aprobación de la propietaria.** La autorización para implementar 3.11 y sus posibles migraciones no sustituye «apruebo la fase 3».

## Objeto

Verificar la puerta de §13.3 del prompt maestro: recorrido automático de una semana simulada aprobado, seguido de aprobación expresa de la propietaria. El avance permanece en **39 % (10/30 hitos)**; el hito 3.5 aportaría +4 → 43 % solo al completar esa puerta. No se inicia fase 4 con este documento.

## Antecedentes de las tareas

| Tarea | Evidencia y decisiones |
|---|---|
| 3.1 Catálogo y activación | DECISION-3-1-CATALOGO.md; DICTAMEN-S6-3-1-CIERRE.md; FASE-3.md |
| 3.2 Recurrencia | DECISION-3-2-RECURRENCIA.md |
| 3.3 Plazos y recordatorios | DECISION-3-3-RECORDATORIOS.md |
| 3.4 Avance | DECISION-3-4-AVANCE.md |
| 3.5 Hoy | DECISION-3-5-HOY.md |
| 3.6 Resolver | DECISION-3-6-RESOLVER.md |
| 3.7 Familia y edición | DECISION-3-7-FAMILIA.md |
| 3.8 Pagos manuales | DECISION-3-8-PAGOS.md |
| 3.9 Buscar | DECISION-3-9-BUSCAR.md |
| 3.10 Contacto | DECISION-3-10-CONTACTO.md; integración y cierre en fase-3 @ 45a91fa |
| 3.11 Semana simulada | DECISION-3-11-SEMANA.md; evidencia-3-11/ |

## Criterios de 3.11 que se presentan a revisión

Tres integrantes y dos personas a cargo sintéticas; siete días con creación, cierre y posposición de tareas, pago manual con registrar_pago y propuesta sin reasignación. Recurrencia a 14 días, recordatorios, Resolver y enlaces de contacto. Cuadratura semanal por los cinco niveles en el núcleo. Totales y hechas diarios coincidentes entre núcleo, SQL y UI; último día **16/17**, propuesta pendiente y un pago de **45.000**. Reejecución sin duplicados, aislamiento entre familias y cambio de día en America/Santiago. Navegador 360 px claro/oscuro con axe 0 y JS 0. Ejecuciones y estado de integración se registran al cierre en la decisión de 3.11.

## Límites explícitos

- El navegador usa REST sintético; la persistencia y la atomicidad se verifican separadamente con las funciones PostgreSQL reales en un motor aislado. No se presenta como una prueba end-to-end contra Supabase real.
- En SQL se simula el calendario de generación/recordatorios mediante los parámetros existentes; los sellos now() de auditoría siguen siendo reales en la transacción. En navegador se prueban tanto reloj de cliente como de servidor local.
- No se aplicaron migraciones en 3.11; el esquema real sigue hasta 0020. Ningún dato familiar real fue leído, escrito o publicado. No hubo llamadas a Gemini ni cambios en main o producción Vercel.
- NO VERIFICADO: interacción física iPhone, apertura o envío en Teléfono/WhatsApp, cron o Web Push reales; no son pruebas que esta simulación acredite. La aceptación de propuestas pertenece a fase 4 y no se adelantó.
- Hallazgo H-3.5-1 permanece abierto, sin ocultarlo ni corregirlo en estas tareas. La evidencia de IA sigue en V6, sin una nueva evaluación universal.

Vuelta atrás de 3.11: revertir sus pruebas/runners con commit probado, sin DDL ni datos reales que revertir. No borrar evidencias ni cambiar estándares anteriores.

## Decisión pendiente

Se solicita al auditor el dictamen S-8: declarar si la evidencia acredita la puerta técnica, identificar únicamente bloqueantes concretos (si existen), y entregar el encargo final para registrar la frase de aprobación de la propietaria y el 43 %. Si está conforme, no pedir repetir exámenes de IA ni pruebas físicas que esta puerta no exige. No dar por recibida la aprobación ni abrir fase 4 anticipadamente.

## Cierre sobre el commit integrado · 11-dic-2026

**3.11 cerrada técnicamente**, con avance rápido de fase-3 desde 45a91fa a **d05b046dd2c79ce77c285afaf6a1552da88e22d8**. Sin commits de fusión ni reescritura.

| Comprobación | Rama de trabajo | Commit integrado en fase-3 |
|---|---|---|
| Arnés 796/796, 77 archivos, tipos/lint | [48882393245](https://github.com/valdivix-coder/norka/actions/runs/48882393245) success | [48883555611](https://github.com/valdivix-coder/norka/actions/runs/48883555611) success |
| PostgreSQL aislado, toda la batería | [48882393453](https://github.com/valdivix-coder/norka/actions/runs/48882393453) success | [48883555529](https://github.com/valdivix-coder/norka/actions/runs/48883555529) success |
| Navegador completo, incluida semana | [48882393257](https://github.com/valdivix-coder/norka/actions/runs/48882393257) success | [48883555398](https://github.com/valdivix-coder/norka/actions/runs/48883555398) success |

Vercel integrado: **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao**, READY, SHA d05b046dd2c79ce77c285afaf6a1552da88e22d8, ref fase-3, target null, gru1. Rama de trabajo: dpl_D1xJkoooVFDeULZoJMHuebpsTEto READY con el mismo código.

Evidencia sintética: [resultados diarios y axe/JS](evidencia-3-11/semana.json), [claro 360](evidencia-3-11/semana-claro-360.png), [oscuro 360](evidencia-3-11/semana-oscuro-360.png), [SQL local](evidencia-3-11/sql-semana.txt) y [líneas literales SQL CI de fase-3](evidencia-3-11/sql-ci-fase-3.txt). El navegador de CI verifica también la aserción previa a medianoche chilena. No se modificaron pantallas, marca ni componentes gráficos; se usaron los existentes de la guía 4.0.

| Día simulado | Total semanal | Hechas | Vencidas |
|---|---:|---:|---:|
| 14-dic | 11 | 2 | 0 |
| 15-dic | 12 | 5 | 0 |
| 16-dic | 13 | 8 | 0 |
| 17-dic | 14 | 10 | 0 |
| 18-dic | 15 | 12 | 0 |
| 19-dic | 16 | 14 | 0 |
| 20-dic | 17 | 16 | 0 |

El único pendiente final es la propuesta no aceptada: no se reasigna a otra persona. Pago único por 45.000, idempotencia del pago y propuesta acreditada en SQL; UI acredita la interacción, las fechas y el resultado. Ninguna llamada ni mensaje externo se envió.

**11/11 tareas técnicas cerradas; 39 % ponderado y 10/30 hitos.** No se acredita 43 %, no se aprueba fase 3 y no se abre fase 4. [Acta propuesta](ACTA-PUERTA-FASE-3.md) y consulta S-8 preparadas para el auditor conforme a ENCARGO-EJECUTOR §5. El registro posterior a d05b046 solo agrega documentación y evidencia; el código probado no cambia.

Lista de control §14.2: 1 Sí · 2 Sí · 3 Sí · 4 No aplica (sin datos nuevos del producto) · 5 Sí · 6 No aplica · 7 No aplica · 8 Sí · 9 Sí · 10 No aplica (sin cambios visuales) · 11 Sí · 12 Sí · 13 No aplica · 14 Sí · 15 No aplica · 16 Sí (sin cambios de marca) · 17 No aplica · 18 No aplica · 19 No aplica (H-3.5-1 abierto) · 20 Sí.
