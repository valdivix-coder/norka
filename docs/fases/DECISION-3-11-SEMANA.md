# 3.11 · Semana simulada · 11-dic-2026

Autorización textual de la propietaria: «Sí, avanza 3.11, autorizo aplicar migraciones y si hay recomendaciones o sugerencias ante alguna decisión, yo también acepto como seguir esa sugerencia.»

Rama `ejecutor/fase3-3-11-2026-12-11`, desde fase-3 @ `45a91fa1325e27f5b3a1aa44e8e8754beb3e0dc2`. Alcance exclusivo de 3.11, sin iniciar fase 4. Se mantienen **39 %, 10/30 hitos** hasta revisión y aprobación expresa de fase 3 por la propietaria.

## Decisiones

- No se necesita migración: se prueban las funciones ya aplicadas hasta 0020 en PostgreSQL 17 aislado, dentro de una transacción revertida. No se llama al conector de Supabase, no se consultan familias reales y no se ejecuta DDL en el proyecto real.
- Escenario del lunes 14 al domingo 20-dic-2026: tres integrantes (QA Mar, QA Luz, QA Alex) y dos personas a cargo (QA Sol y El hogar, que es una persona a cargo del dominio). Una segunda familia sintética acredita el aislamiento.
- Mismo resultado esperado por tres vías independientes: núcleo TypeScript, funciones PostgreSQL reales y pantallas reales sobre REST sintético. Totales semanales diarios 11/12/13/14/15/16/17; hechas 2/5/8/10/12/14/16. Al final queda una propuesta pendiente sin reasignar la tarea; no se implementa la aceptación, que corresponde a fase 4.
- Cada día genera la ventana móvil de recurrencia, crea y completa tareas; el martes registra un pago manual de 45.000 y el miércoles completa la pospuesta desde el lunes. La propuesta se envía el jueves y se comprueban los enlaces de contacto sin abrir servicios externos.
- Reloj de Next exclusivamente en el proceso local de QA, mediante un preload en tests y un archivo temporal compartido con REST; rechaza URL/clave que no sean QA local. No cambia src, relojes del producto, cron ni despliegues. Date.now y Date sin argumento avanzan; fechas explícitas y temporizadores conservan su comportamiento. El navegador usa su reloj de prueba.
- PostgreSQL recibe fecha/instante explícitos en generar_tareas_recurrentes y programar_recordatorios. Los sellos de auditoría de funciones que usan now() siguen siendo los de la transacción aislada; no se sustituyen funciones del sistema para falsificarlos. Se documenta esta diferencia, no se presenta como un viaje temporal completo del motor.
- Reejecución diaria sin duplicar ocurrencias, recordatorios, pago ni propuesta. Se comprueban cancelación de avisos de tareas cerradas, cambio de día chileno a las 03:00 UTC en esta semana, cuadratura en los cinco niveles, Resolver y ausencia de acceso a otra familia.

## Validación en curso — superada por «Cierre» (antecedente conservado)

SQL aislado: siete días aprobados, 16/17, pago único, propuesta sin reasignación y aislamiento. Pendientes arnés completo, navegador completo, CI, vista previa e integración antes del cierre técnico. No se acredita 43 % ni se solicita aprobación sin evidencia.

## Límites y vuelta atrás

El REST del navegador es un modelo sintético: no reemplaza las pruebas del motor PostgreSQL. No se verifica un iPhone físico, ni envíos externos, ni nuevos proveedores de IA. Cron real y Web Push no se ejecutan en esta tarea; se acredita la lógica programada de recurrencias y recordatorios. H-3.5-1 se mantiene sin corregir. Cero datos reales y cero llamadas a Gemini.

Vuelta atrás: revertir exclusivamente las pruebas nuevas y sus conexiones en los runners mediante un commit probado; no hay esquema ni datos reales que revertir. El archivo temporal del reloj se borra al finalizar, también si falla el recorrido. Antecedentes y pruebas anteriores se conservan.

## Evidencia local antes de CI

- Arnés: **796/796**, 77 archivos; tipos y lint aprobados. Dos pruebas nuevas: semana del núcleo y reloj aislado con rechazo de configuración externa.
- PostgreSQL 17 aislado: todas las verificaciones históricas y semana_simulada_prueba aprobadas. Salida: SEMANA_DIA 2026-12-14 total=11 hechas=2; 15: 12/5; 16: 13/8; 17: 14/10; 18: 15/12; 19: 16/14; 20: 17/16. Transacción revertida.
- Navegador local: SEMANA_UI_APROBADA, siete días, mismo vector de totales/hechas, sin duplicados, pago de 45.000, propuesta sin reasignación, aislamiento; axe 0 claro/oscuro y JS 0. Se añadió además la aserción de que Hoy no adelanta la tarea al día siguiente antes de medianoche chilena; se exige sobre esa versión en CI.
- Durante la construcción del arnés nuevo se corrigieron su exportación del archivo de reloj, compatibilidad de Date.parse/UTC con la instrumentación de Next y un selector que suponía un botón ausente. No eran fallos del producto ni se cambiaron aserciones de pruebas preexistentes.

Falta CI completa e integración para dar 3.11 por cerrada; no se pide todavía la aprobación de la fase.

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

## Cierre y aprobación formal · 11-dic-2026

Origen: **mensaje de la propietaria al ejecutor, 2026-12-11**.

> apruebo la fase 3
>
> Autorizo fusionar fase-3 en main al terminar el cierre.
>
> Acepto las recomendaciones del auditor y autorizo aplicar las migraciones de la fase 4 con revisión del auditor.

Dictamen S-8: puerta aprobada sin bloqueos sobre 063bae5. [Acta aprobada](ACTA-PUERTA-FASE-3.md); [dictamen](DICTAMEN-S8-PUERTA-FASE-3.md). Hito 3.5 acreditado: 43 %, 11/30, pesos 3 + 10×4. Fusión autorizada como último paso, con sus comprobaciones; Parte B de fase 4 pendiente de permiso posterior. Validación anterior conservada como antecedente superado.
