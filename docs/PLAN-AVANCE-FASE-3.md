# Plan de avance · de la puerta de fase 2 a la fase 3, con la inteligencia en paralelo

## 11-dic-2026 · Fase 3 APROBADA · 43 % · fusión autorizada como último paso

Origen: **mensaje de la propietaria al ejecutor, 2026-12-11**.

> apruebo la fase 3
>
> Autorizo fusionar fase-3 en main al terminar el cierre.
>
> Acepto las recomendaciones del auditor y autorizo aplicar las migraciones de la fase 4 con revisión del auditor.

Dictamen S-8: puerta técnica **aprobada sin bloqueos** sobre **063bae513d1e5f3391d3d70044fce9bf536c3040** (código d05b046). CI arnés **48883555611** (796/796), SQL **48883555529** y navegador **48883555398** success; Vercel **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao** READY, vista previa. [Acta aprobada](fases/ACTA-PUERTA-FASE-3.md) · [Dictamen y procedimiento](fases/DICTAMEN-S8-PUERTA-FASE-3.md).

**Hito 3.5 acreditado (+4): 43 %, 11/30 hitos**, pesos **3 + 10×4 = 43/100**, suma normativa 100; 36,7 % simple. No es porcentaje total de la aplicación. Fase 3 aprobada, 11/11 tareas. Fusión en main autorizada y programada como **último paso** mediante PR y merge commit, tras validar árbol/CI/producción previa. Incluye fases 2 y 3; sin código nuevo en este cierre. La Parte B de fase 4 requiere permiso posterior; no se inicia aún.

H-3.5-1 trasladado a **4.0**; B5 de contacto diferido según dictamen. NO VERIFICADOS: iPhone físico, envíos externos, proceso diario real, Web Push y entrada Google en producción. Sin migraciones ni lecturas familiares. Vuelta atrás si falla la verificación posterior: Instant Rollback al despliegue previo **dpl_HciqZeCUunEJYqSLcnptWMVRVh5D**, y revert del merge mediante PR si fuera necesario; nunca forzar main. Evidencia posterior A5–A8 en el informe y primer commit autorizado de fase-4. Antecedentes conservados.

## 11-dic-2026 · 3.11 CERRADA técnicamente e integrada · puerta de fase 3 pendiente

Semana automática de siete días con tres integrantes y dos personas a cargo sintéticas, aprobada en núcleo, PostgreSQL 17 aislado y pantallas sobre REST de prueba. Resultado coincidente: **16/17 tareas hechas**, un pago manual de 45.000, una propuesta pendiente sin reasignación, reejecución sin duplicados y aislamiento. Cambio de día chileno comprobado en cliente/servidor local, no a medianoche UTC. Capturas 360 px claro/oscuro, axe 0 y JS 0.

Código integrado por avance rápido **45a91fa → d05b046dd2c79ce77c285afaf6a1552da88e22d8**. En fase-3, todos success: [arnés 48883555611](https://github.com/valdivix-coder/norka/actions/runs/48883555611) (**796/796**, 77 archivos), [SQL 48883555529](https://github.com/valdivix-coder/norka/actions/runs/48883555529), [navegador completo 48883555398](https://github.com/valdivix-coder/norka/actions/runs/48883555398). Vercel **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao** READY, SHA correcto, fase-3, target null. Sin nuevas dependencias ni migraciones; Supabase real no se consultó en esta tarea.

**Fase 3: 11/11 tareas técnicas cerradas (100 % de tareas; fase aún no aprobada).** Avance transversal **39 %, 10/30 hitos**, pesos **3 + 9×4 = 39/100**. El hito 3.5 (+4 → 43 %) requiere revisión S-8 y la frase posterior de la propietaria «apruebo la fase 3», que no se da por recibida. No se abre fase 4. IA conserva V6 aprobado (47/50, cero invenciones tras revisión humana), sin evaluación nueva.

[Decisión y evidencia](fases/DECISION-3-11-SEMANA.md) · [Acta propuesta para revisión S-8](fases/ACTA-PUERTA-FASE-3.md). NO VERIFICADO: iPhone físico, llamadas/envíos externos y cron/Web Push reales; no los acredita esta simulación. Los sellos now() de SQL siguen siendo los de la transacción real, mientras el calendario se pasa por parámetros. H-3.5-1 sigue abierto. Vuelta atrás: revertir solo pruebas y runners con un commit probado; no hay esquema ni datos reales que revertir. Antecedentes conservados, main/producción/prompts/corpus intactos.

## 11-dic-2026 · 3.10 CERRADA e integrada · 39 % ponderado

Contacto contextual desde perfiles, avatares, tareas, propuestas y Resolver; Llamar/WhatsApp juntos, sin envío automático. Sin teléfono, pedido idempotente con aviso y límite semanal impuesto en la base. [Decisiones, evidencia, límites y vuelta atrás](fases/DECISION-3-10-CONTACTO.md).

Código integrado por avance rápido: **44314990bed5c750d27dc74c3c4004fc0f345b82**, desde fase-3 @ 5deb66f. En **fase-3**, todos success: [arnés 48838385318](https://github.com/valdivix-coder/norka/actions/runs/48838385318) (**794/794**, 76 archivos, tipos/lint aprobados), [SQL aislado 48838385375](https://github.com/valdivix-coder/norka/actions/runs/48838385375), [navegador completo 48838385235](https://github.com/valdivix-coder/norka/actions/runs/48838385235). Vercel **dpl_A5hL9JMLdge6McmAzNkZctrR1njh**, READY, SHA correcto, rama fase-3, target null. Capturas sintéticas a 360 px, claro/oscuro, axe 0 y JS 0 en evidencia-3-10.

**0020 aplicada y verificada**, versión **20261211173706**; SHA-256 3dc115bf48c2bc863fae89bf14f7cc304a4e4b85f82a19908a291095cd814d5a. Antes true/true/true; después sin error, cuerpo md5 idéntico, invoker/search_path vacío, RLS cerrada y permisos mínimos explícitos. QA solo aislada; sin leer filas familiares. Asesores: solo dos INFO esperados nuevos, WARN previo sin cambios.

**Hito 3.4 (3.8 + 3.10) acreditado: +4, 35 → 39 %.** Total **10/30 hitos**, 33,3 % simple; ponderación **3 + 9×4 = 39/100**, suma normativa de pesos 100. Es avance del plan transversal, no porcentaje total de la aplicación. Fase 3: **10/11 tareas cerradas (90,9 %)**. Queda **3.11 semana simulada**, que requiere permiso posterior a este informe. No se acredita 43 % ni se declara aprobada la fase 3. IA conserva V6 aprobado, 47/50 y cero invenciones tras revisión humana, sin nuevas llamadas.

NO VERIFICADO: apertura de Teléfono/WhatsApp en iPhone físico; comprobar opcionalmente con un teléfono de QA, revisando el borrador sin enviarlo. H-3.5-1 permanece abierto. Vuelta atrás: retirar accesos con commit probado, conservar avisos/pedidos e historial; DDL de reversión solo por migración específica. Sin cambios en main ni producción Vercel. Los antecedentes inferiores se conservan; esta entrada rige el estado actual.

## 11-dic-2026 · 3.7 CERRADA e integrada: 35 % ponderado

Autorización de la propietaria: «Sí, autorizo el avance de la fase, apruebo las sugerencias o recomendaciones y continúo avanzando hasta terminar. Si necesitas hacer alguna migración, también autorizo y apruebo sugerencias». Se cerró únicamente 3.7, sin adelantar 3.8.

Familia y fichas con anillos, edición contextual de tareas/responsabilidades, ámbitos, plantillas propias y archivo/recuperación. Código final **33d5c3635abd96038e365cb08c2c12ebd98b22ba**, avance rápido desde `22a3f09`. En **fase-3**, todos success: [arnés 48716953451](https://github.com/valdivix-coder/norka/actions/runs/48716953451) (**764/764**), [SQL aislado 48716953479](https://github.com/valdivix-coder/norka/actions/runs/48716953479), [navegador completo 48716953537](https://github.com/valdivix-coder/norka/actions/runs/48716953537). Vercel **dpl_5pjbYyXFhx6F93yvWUppAXFBNZYq**, READY, SHA correcto, rama fase-3, target null. [Decisiones, evidencia, límites y vuelta atrás](fases/DECISION-3-7-FAMILIA.md).

0017 aplicada una vez, versión **20261211045537**, SHA-256 `048769f4be9d521e48ff560ebdd736315eb1229fcf45f68a72ec353fa3312d32`: antes `0/true/true/0`; después verificación sin error, ocho cuerpos md5 idénticos, invoker/search_path vacío/execute solo service_role. Asesores: solo el INFO esperado de RLS cerrada de la nueva tabla; WARN preexistente sin cambio. Sin seleccionar filas familiares, sin QA real, sin Gemini, sin tocar corpus/prompts/catálogos congelados, main o producción Vercel.

**Grupo 3.5/3.6/3.7 completo → hito transversal 3.3, +4: 31 → 35 %.** Total **9/30 hitos** (30 % simple); pesos **1.1=3 + 2.1–2.5=20 + 3.1–3.3=12 = 35/100**, suma normativa de 30 pesos=100. Este es el avance transversal, no el porcentaje total de la aplicación. Fase 3: **8/11 tareas cerradas (72,7 %)**: 3.1–3.7 y 3.9. Restan **3.8 pagos manuales**, **3.10 contacto** y **3.11 semana simulada**; después, aprobación expresa de fase 3. IA conserva V6 aprobado (47/50, 0 invenciones tras revisión humana); esto no acredita nuevas evaluaciones universales.

Registro final solo documental e historial; no cambia código ni SQL. Vuelta atrás: retirar interfaz mediante commit probado sin borrar datos; cualquier reversión DDL requiere una migración específica. Antecedentes inferiores se conservan; esta entrada rige el estado operativo.


## 11-dic-2026 · 3.7 en validación autorizada

La propietaria autorizó terminar 3.7 y aplicar sus migraciones necesarias. Familia/ficha, edición contextual, ámbitos, plantillas propias y recuperación implementados en rama independiente desde `22a3f09`; [decisiones y límites](fases/DECISION-3-7-FAMILIA.md). Falta evidencia remota, aplicar/verificar 0017 e integrar en verde. Se mantienen **31 % (8/30), 7/11 tareas de fase 3** hasta cerrar esos requisitos. No se inicia 3.8; main, producción Vercel e inteligencia congelada intactos. Antecedentes inferiores conservados.


## 10-dic-2026 · 3.6 cerrada; 3.7 pendiente de autorización para continuar

Fase-3 (código `b73d9c0`): tareas 3.1, 3.2, 3.3, 3.4, 3.5, **3.6** y 3.9 cerradas (**7/11**). CI y vista previa integradas verdes; 0016 aplicada y verificada. [Evidencia](fases/DECISION-3-6-RESOLVER.md). Avance ponderado **31 % (8/30)**. La propietaria pidió recibir el informe de 3.6 y luego solicitar autorización para continuar 3.7; su reserva local no se integra y 0017 no se aplica. El siguiente hito ponderado sigue siendo 3.3, +4 solo al completar 3.5/3.6/3.7; no se acredita 35 % por cerrar solo Resolver.

**10-dic-2026 · Tarea e hito 3.1 acreditados: 7/30, 27 % ponderado.** La propietaria escribió literalmente «Autorizo integrar ejecutor/fase3-3-1a-2026-12-10 en fase-3». Se ejecutó el procedimiento del dictamen S-6 §5: avance rápido de fase-3 desde `3d2cdfd446f35b3ee7172c788452c5d873a86b10` hasta **`694c9a4a583e5a7928e56cde00d9763cf708b293`**, sin commit de fusión ni reescritura. El criterio 6 quedó cumplido en el commit integrado, después de las comprobaciones de esa rama.

**Evidencia de fase-3 @ 694c9a4 (todos success, intento 1):** [arnés 48578052360](https://github.com/valdivix-coder/norka/actions/runs/48578052360) (520/520 en 61 archivos), [SQL aislado 48578052612](https://github.com/valdivix-coder/norka/actions/runs/48578052612), [navegador completo 48578052353](https://github.com/valdivix-coder/norka/actions/runs/48578052353), con «Arnés completo aprobado». Vercel **`dpl_DRcxrEoy742DfL5Trp9gmpafV3ke` READY**, SHA integrado, rama `fase-3`, `target=null` (vista previa), comprobados por API.

**Cálculo acreditado:** 1.1 = 3 puntos; 2.1–2.5 = 5 × 4 = 20; 3.1 = 4. Total **3 + 6 × 4 = 27/100**, **7/30 hitos**, **27 % ponderado** y **23,3 % simple**. Se comprobó que los 30 pesos suman 100. Es el avance del plan transversal; **no es el avance total de la aplicación** ni la aprobación de toda la fase 3. Tarea 3.1 cerrada; fase 3 continúa (1/11 tareas cerradas).

Este es el **único commit posterior de acreditación, solo documental**, autorizado por la frase recibida. Su alcance son AHORA, IMPLEMENTATION_STATUS, FASE-3 y PLAN-AVANCE-FASE-3; se publica en la rama del ejecutor y solo con arnés/Vercel verdes se incorpora por avance rápido a fase-3, comprobando ambos también allí. La matriz histórica se conserva sin modificar: el registro vigente de esta acreditación es este, conforme al procedimiento específico del auditor. La migración 0010 ya estaba aplicada como `20261210140731`; su huella y el catálogo se conservan. No hay DDL, pruebas en el proyecto real, lectura familiar, Gemini, cambios de código, main ni producción en este paso.

**Siguiente tarea, registrada pero NO iniciada:** 3.2, recurrencia a 14 días y proceso diario a las 06:00 America/Santiago, solo cuando la propietaria lo pida y en una rama nueva desde fase-3 acreditada. Antes de implementar: S-10 para decidir con el auditor qué hacer con semanal `dias: []` y mensual `dia_mes: null` (propuesta: no generar tareas hasta que la familia complete el dato); pruebas del núcleo por tipo, fin de mes, bisiesto y reejecución sin duplicados; S-7 antes de programar cron (límites gratuitos de Vercel NO VERIFICADOS); S-4 ante migración. Incluir O1: rehacer la prueba de atomicidad con la llamada fallida como sentencia independiente, sin bloque exception que la envuelva y sin cambiar 0010. S-6 aceptó la atomicidad por diseño de transacción y revisión del cuerpo; el patrón M3 anterior no la demuestra por sí solo. O2–O4 quedan para 3.7. El grupo completo 3.2/3.3/3.4/3.9 sumará +4 → 31 %, no cada tarea por separado.

**Límites y vuelta atrás:** se mantienen los límites del dictamen S-6 y de las pruebas sintéticas; no se añade una validación física ni se simula. Ante evidencia que invalide la acreditación, conservar antecedentes y consultar al auditor para corregir hacia adelante. Esta anotación no autoriza mover ramas hacia atrás ni revertir 0010; cualquier reversión DDL requiere orden expresa, conserva datos y tiene los límites ya documentados. Las entradas inferiores son antecedentes; este es el estado vigente.


**10-dic-2026 · FASE 2 APROBADA; apertura de fase 3.** La propietaria escribió «Autorizo integrar claude/cierre-fase2-final en fase-2» y «apruebo la fase 2». E1 terminado antes de registrar la aprobación: avance rápido 0eb3b9d → 66435b1, arnés de fase-2 48547693041 success y Vercel dpl_6TTKn9vw1bcEmte7sPGku4uDWUJt READY con 66435b1, gru1; ninguna solicitud de evaluación cambió. Acta aprobada y propuesta del auditor preservada. A1 consolidado; A2 cumplido según revisión humana (50/50 válidas, 47/50, cero invenciones); tareas 2.1–2.9 verificadas por el auditor. Hito 2.5 acreditado: 6/30, pesos 3 + 5×4 = 23/100; 23 % ponderado (20 % simple), no avance total de la app.

Este único commit documental registra E2. Tras arnés local y CI verdes se integra en fase-2 y se crea fase-3 desde el mismo commit, sin cambios ni fusión. Fase 3 queda abierta; siguiente tarea 3.1 parte A (catálogo y activación puros, borrador de migración solo para revisión S-4). No se aplican migraciones ni se adelanta 3.2. No se llama a Gemini, no se modifica inteligencia activa, solicitudes, main ni producción. La aprobación cubre únicamente el registro y apertura; una integración posterior de desarrollo en fase-3 necesita su autorización específica. Vuelta atrás: adenda documental y revisión del cierre si aparece evidencia invalidante; no borrar o restaurar solicitudes de evaluación ni destruir datos.


**10-dic-2026 · Auditor.** Hasta cerrar la fase 2 manda [PLAN-CIERRE-FASE-2.md](fases/PLAN-CIERRE-FASE-2.md).
- **A2:** se completa con la **continuación de los casos 48, 49 y 50** (dictamen [DICTAMEN-V6-2026-12-10.md](inteligencia/DICTAMEN-V6-2026-12-10.md)), sin repetir el examen.
- **Si V6 no aprueba:** se sigue la tabla del dictamen, §8, y ya no las dos opciones abiertas de A3.
- **Antes de C8, el auditor ya decidió:** el corpus oficial sirve para V7.7 solo si V7.7 no agrega reglas de ámbito, persona a cargo o traspaso de persona entre acciones; si las agrega, hace falta un corpus nuevo (hito 1.4).
- **Avance:** 19 %, sin cambios.

**9-dic-2026 · A1, voz física recibida y expediente de cierre consolidado.** Tres imágenes aportadas por la propietaria muestran «Medición: + → guardado»: 8,0 / 6,3 / 5,1 s, en orden de envío; mediana 6,3 s, dentro de la meta <=8 s. Se conservan todos los intentos sin copiar imágenes, nombres, textos dictados ni avatares. La duración individual del habla (aproximadamente 5 s en el protocolo) y la versión exacta no son verificables solo por las imágenes del recibo; no se inventan. Compatible con MEDICION-2-9 v2.1; piloto comprobado feac9c1 (remo 1.14), gru1. No pedir otra tanda física por defecto: las modalidades de texto y voz ya tienen evidencia y el teclado fue confirmado. Texto de segundo plano, segunda tanda: mediana 5,2 s, aceptación expresa de la propietaria conservada como excepción individual, sin cambiar la meta histórica <=5 s. T-frío: mediana informativa 7,5 s. El primer intento sin línea de medición sigue registrado como dato ausente, sin sustitución.

Revisión de cambios de Claude: feac9c1 y 6dea961 en fase-2; dictado compartido useDictado, + abre hoja, micrófono inicia, avión envía, basurero cancela, sin mantener presionado. No se reinicia el cronómetro al enviar: los controles de la grabadora tienen etiquetas distintas de Capturar; el origen voz llega al recibo. CI feac9c1: arnés 48412619988 success y recorrido 48412620007 success. MEDICION-2-9 actualizado por Claude a v2.1. La documentación de auditoría V7.8.2 encontrada en otra rama es del 28-nov y no constituye dictamen del examen V6 del 9-dic. No se encontró una respuesta nueva a S-1 sobre el run 48411639223 en las ramas Claude revisadas.

A2 NO acreditado: el examen V6 ya fue autorizado y ejecutado; 47/50 válidas, 44 principales normalizadas, camposInventados=1 automático pendiente de revisión, parada timeout en caso 48; no repetirlo. Se incorpora sin pérdida el informe de ejecutor/examen-oficial-v6 a esta rama basada en fase-2 vigente, conservando los cambios de audio. Bloqueo restante: dictamen del auditor sobre la alerta y la cobertura incompleta de V6, consolidación de A1 (incluida aceptación expresa de texto y condiciones de voz), acta A3 revisada y luego aprobación de fase 2. No corresponde pedir nuevas autorizaciones de V6 ni nuevas pruebas físicas sin un motivo concreto del auditor. Avance acreditado 19 %; hito 2.5 llevaría a 23 % cuando se cierre íntegramente. Solo documentación: no Gemini, cambios de código, migraciones ni producción. Vuelta atrás: revertir esta adenda, preservando originales y solicitud oficial intacta.

## Ubicación actual · 8-dic-2026

La matriz transversal acredita 5 de 30 hitos y 19 % ponderado. Fases 0 y 1 aprobadas; fase 2 en cierre. El bloque M/O1/O2/O3 está publicado en remo 1.12, con servidor gru1, entrada directa y medición local. La propietaria hará A1 v2 durante el día. La apertura real del teclado en iPhone y los tiempos formales requieren ese registro.

El camino inmediato es A1 físico + A2 examen V6 → revisión del auditor → acta A3 → «apruebo la fase 2» → hito 2.5, 23 %. A2 tiene un flujo preparado y todavía requiere «Autorizo el examen oficial V6». El paso C3–C5 de la vía C ya cuenta con candidata y pruebas offline; C6 necesita su autorización específica. Informe en inteligencia/INFORME-C3-C5-V7.7.md.

Después se abre fase 3: catálogo y plantillas (27 %), servicios y búsqueda (31 %), Hoy/Resolver/Familia (35 %), fichas de pago y contacto (39 %), y semana simulada con aprobación de fase 3 (43 %). Los porcentajes son puntos del plan transversal, condicionados al cierre de todos los criterios de cada grupo. La vía C puede sumar hitos adicionales si supera sus puertas. Las fases 4–8 amplían reparto, anticipación, tratamientos, presupuesto y vida familiar; 9–10 corresponden a pulido y beta. Las autorizaciones de cada puerta se conservan.


**Autor:** modelo auditor, 8-dic-2026 (revisión 2, tras la primera respuesta del ejecutor). **Base:** `claude/ruta-fase3`. **Avance de partida:** 5/30 hitos, 19 % ponderado.

**Qué mide el porcentaje:** los 30 hitos del objetivo transversal «inteligencia familiar por voz» (`docs/inteligencia/MATRIZ-30-HITOS.md`). No es el avance total de la aplicación; ese se mide por fases (§13) y tareas cerradas.

**Quién lo usa:** el modelo ejecutor, siguiendo `docs/ENCARGO-EJECUTOR.md`. Este plan dice **qué** hacer y en qué orden; el encargo dice **cómo** trabajar y **cuándo detenerse a consultar al auditor**.

**Jerarquía:** prompt maestro y guía gráfica 4.0, después este plan, después el encargo. Ante un choque entre ellos, el ejecutor se detiene y consulta (señal S-10 del encargo).

---

## 1. Objetivos

1. **Abrir la fase 3** con evidencia: cumplir la puerta de §13.2 y obtener «apruebo la fase 2».
2. **Construir la infraestructura de la fase 3** (tareas 3.1 a 3.11 de §13.3), una por respuesta, hasta «apruebo la fase 3».
3. **Mejorar la inteligencia familiar universal en paralelo**, sin bloquear 1 ni 2. Se trabaja solo con frases de desarrollo; el corpus oficial nunca sirve para ajustar.
4. **Mantener vivo el laboratorio** con la propietaria y Belén: corregir lo que reporten, con la guía 4.0.

## 2. Las cuatro vías y su prioridad

En cada respuesta, el ejecutor elige la primera vía de esta lista que tenga un paso posible:

| Prioridad | Vía | Cuándo |
|---|---|---|
| 1 | **Arreglos (vía D)** | La CI está en rojo, falla un despliegue o la propietaria reportó una falla en el laboratorio. |
| 2 | **Puerta de fase 2 (vía A)** | Hasta que la propietaria escriba «apruebo la fase 2». |
| 3 | **Fase 3 (vía B)** | Solo después de «apruebo la fase 2». |
| 4 | **Inteligencia (vía C)** | Siempre en paralelo, en los pasos que no requieren autorización. |

Si el paso siguiente de una vía espera una frase de la propietaria, el ejecutor **no espera de brazos cruzados**: la pide, la deja escrita en la sección 6 de su respuesta y avanza en otra vía que sí tenga un paso posible.

---

## 3. Vía A · Puerta de fase 2 (camino crítico)

**Qué exige §13.2 y §12:**
- Captura por texto en 5 s o menos.
- Captura por voz en 8 s o menos, con una frase de 5 s.
- Interpretación correcta de persona a cargo, ámbito y plazo en ≥ 90 % de las 50 frases.
- 0 datos inventados.

Cumplido eso, la propietaria escribe «apruebo la fase 2».

**Decisión del auditor (8-dic-2026).** La puerta se intenta con **V6**, la versión vigente del laboratorio y de la aplicación:
- **V7.5 queda descartada:** inventó una fecha y la reprodujo (D-19, caso 18).
- **V6 no cambió desde su congelación:** sus instrucciones, contrato y corpus coinciden por blob con `3030411`.
- **El examen de V6 no queda contaminado:** el flujo V6 nunca se ajustó con el corpus oficial. Que los casos 1 a 18 se hayan visto en la corrida de V7.5 no cambia V6.
- **Si V6 aprueba,** la fase 3 se abre con ella. V7.7 (vía C) solo la reemplaza más adelante, si gana un A/B oficial.

### A1 · Tiempos de captura (lo hace la propietaria; el ejecutor prepara)

**Estado (8-dic):** guion y planilla listos en `docs/fases/MEDICION-2-9.md`; escritos por el auditor. Falta que la propietaria envíe los 9 tiempos. El ejecutor solo los registra, calcula las medianas y consulta al auditor (S-1). La captura de la familia todavía no tiene grabadora propia, así que se mide la voz de dos formas (V1 laboratorio, V2 dictado del teclado); el auditor decide en el acta cuál vale para §12.

Texto original del paso, como referencia:

- **El ejecutor:**
  - Escribe `docs/fases/MEDICION-2-9.md`: el guion de §13.2, tarea 2.9, con una planilla de 3 intentos por captura.
  - F1 es texto: se cronometra desde abrir la app hasta ver la tarea guardada.
  - F2 es voz: desde tocar el micrófono hasta ver la tarea guardada, con una frase de unos 5 s.
  - Pide a la propietaria que anote los segundos de cada intento.
- **La propietaria:** cronometra con el reloj del iPhone y responde con los 6 tiempos.
- **Aprueba:** la mediana de F1 es ≤ 5 s y la mediana de F2 es ≤ 8 s.
- **No aprueba:** el ejecutor consulta al auditor (S-1). No ajusta nada por su cuenta.

### A1-bis · Bajar los tiempos de captura (dictamen S-1 del auditor, 8-dic-2026)

**Resultado de la medición 1:** T con mediana de 9 s; V1 y V2 no acreditan. Diagnóstico completo en `docs/inteligencia/CONSULTAS-AUDITOR.md`. Los pasos van **en este orden, uno por respuesta**. Ninguno toca el contrato, las metas, el prompt ni Gemini; todos van en la vía D (arreglo) con versión nueva de remo y la CI en verde.

| Paso | Qué | Detalle obligatorio | «Hecho cuando» |
|---|---|---|---|
| **M** | **Cronómetro integrado, solo local** | • `src/lib/medicion-captura.ts` es una función pura: recibe marcas en milisegundos y devuelve los tramos total, app y escritura (texto) o presionar → guardado (voz). • Se activa con `?medir=1` en cualquier URL, que guarda `localStorage["remo-medir"]="1"`, y se apaga con `?medir=0`. Lectura y escritura dentro de try/catch. • Marcas: inicio = 0 de `performance` en arranque desde cero, o el `performance.now()` del último `visibilitychange` a visible si la app venía de segundo plano. Además: Capturar tocado, primera tecla, última tecla, guardar tocado y recibo visible. En voz (desde remo 1.14, grabadora igual a la del laboratorio): toque en + (Capturar) y recibo visible. • Se muestra **solo** con la medición activa, como una línea extra bajo el recibo: «Medición: total 4,8 s · app 1,9 s · escritura 2,9 s» o «Medición: + → guardado 6,4 s». Los textos van en `src/mensajes/es-CL.ts`. • **No** se envía, no se guarda en el servidor ni en IndexedDB y no lleva identificadores (§11 y regla de no seguimiento invasivo). | Prueba del núcleo de los tramos en el arnés; navegador CI en verde; captura de Playwright del recibo con la medición (390 px, oscuro) |
| **O1** | **Servidor en São Paulo** | • Nuevo `vercel.json` con `{"$schema":"https://openapi.vercel.sh/vercel.json","regions":["gru1"]}`. Según la documentación de Vercel, el plan Hobby puede elegir una región, sin costo. • `src/app/version/route.ts` agrega `region: process.env.VERCEL_REGION ?? "local"` a su JSON, para verificarlo sin acceso a Vercel. • Solo afecta a las compilaciones que contienen el archivo; `main` no se toca. • Riesgo: Gemini podría rechazar solicitudes desde esa región (NO VERIFICADO). La propietaria comprueba con un «Interpretar» normal en el laboratorio. Si falla por región o ubicación: revertir `vercel.json` y aplicar S-2. | `/version` muestra `"region":"gru1"` en el piloto; «Interpretar» del laboratorio funciona |
| **O2** | **Entrada directa a la familia** | • Con sesión activa, `/` (y `/entrar`) redirige a `/familia/<id>/hoy` en vez de a `/cuenta`: con 1 familia, esa; con varias, la última visitada (cookie `remo-ultima-familia` con el UUID, SameSite=Lax, 180 días, puesta al entrar a una familia); en cualquier otro caso, `/cuenta` como hoy. • El servidor **siempre** verifica que la cuenta pertenezca a esa familia antes de redirigir. Si no pertenece, va a `/cuenta`. • Función pura `destinoInicial(familias, ultima)` con pruebas: 0, 1 y 3 familias, cookie ajena y cookie inválida. • Antes, lee `node_modules/next/dist/docs/` sobre `redirect` y `cookies` en Next 16. `/cuenta` sigue accesible desde Perfil. | Pruebas en el arnés; recorrido de navegador en verde; aislamiento intacto |
| **O3** | **Teclado al primer toque** | • En iPhone, el teclado solo se abre si el campo recibe el foco **dentro del mismo toque**. Se hace con `focus()` sincrónico en el manejador del toque de Capturar, sobre un campo ya montado (o un campo puente que traspasa el foco). • Sin cambiar el diseño de la hoja (guía 4.0 §7 y §9). • NO VERIFICADO en emulación: la propietaria lo confirma en el iPhone durante la medición (el teclado aparece sin tocar el campo). | Arnés y navegador en verde; confirmación de la propietaria |
| **A1 de nuevo** | **Medición 2, versión 2** | Con M, O1, O2 y O3 publicados (remo 1.8 o posterior), pedir a la propietaria la planilla de `docs/fases/MEDICION-2-9.md` v2. Registrar todo, calcular las medianas y aplicar S-1. | Dictamen del auditor |

**Decisión pendiente de la propietaria** (pídela en el apartado 6 junto con M): qué cuenta como «abrir la app» en la meta de texto. Recomendación del auditor: «Para §12 vale la app en segundo plano».

**Si después de A1-bis el texto sigue sobre 5 s por el tramo de escritura y no por la app,** el auditor lo lleva a la propietaria como decisión. El ejecutor no cambia la meta.

### A2 · Examen oficial de V6 sola

1. **Integrar.** El ejecutor pide: «Autorizo integrar claude/ruta-fase3 en fase-2». Con esa frase, hace un avance rápido (sin fusión) de `fase-2` hasta la rama y comprueba la CI y Vercel. Así llega a `fase-2` el flujo `.github/workflows/evaluacion-v6-oficial.yml`. Ese flujo **no consulta a Gemini** mientras no exista el archivo de solicitud.
2. **Pedir la autorización:** «Autorizo el examen oficial V6». **El auditor ya revisó y aprobó este examen el 8-dic-2026**, así que la señal S-3 no aplica aquí: el ejecutor pide la frase directamente, sin consulta previa. S-3 se mantiene para congelar y examinar versiones nuevas (V7.7 en adelante).
3. **Lanzar.** Con esa frase exacta, el ejecutor crea `evals/solicitud-v6-oficial.json` con este contenido, en un commit propio, y lo publica en `fase-2`:
   ```json
   {"autorizacion":"Autorizo el examen oficial V6","corpus":"oficial","version":"6.0","semilla":20261208}
   ```
   Son 50 consultas individuales a `gemini-3.5-flash-lite`, en la cuota gratuita y sin respaldos.
4. **Seguir el run** por `gh api`. Del registro copia la línea `PUERTA_FASE2_IA` y descarga el artefacto `examen-oficial-v6`.
5. **Detenerse y consultar al auditor (S-1), siempre, con cualquier resultado.** El job puede quedar en rojo aunque se cumpla §12: el evaluador también exige cero discrepancias brutas. Interpretar eso le corresponde al auditor.
6. **Prohibido:**
   - repetir el examen;
   - cambiar la semilla;
   - tocar `evals/captura-cl.json` o `src/data/prompt-captura.ts`;
   - usar las frases oficiales en cualquier otro archivo.

### A3 · Acta de la puerta

Con A1 y A2 aprobados, y con el visto bueno del auditor, el ejecutor escribe `docs/fases/ACTA-PUERTA-FASE-2.md`. El acta trae:
- los 4 indicadores de la puerta, con su evidencia: tiempos, run, artefacto y revisión manual del auditor;
- los indicadores de §12 que NO aplican a la fase 2;
- los límites conocidos.

Después pide a la propietaria: «apruebo la fase 2».

**Al recibir la frase:**
- se acredita el hito **2.5** (+4): **23 %**;
- se crea la rama `fase-3` desde `fase-2`.

`main` **no se toca:** la fusión en `main` es una decisión aparte de la propietaria (S-9).

**Si V6 no aprueba.** El auditor decide entre:
- esperar a V7.7 (vía C) y examinarla;
- revisar con la propietaria si la meta se mide con la capa normalizada o con la bruta.

El ejecutor no elige.

---

## 4. Vía B · Fase 3, centro de control (solo después de «apruebo la fase 2»)

**Fuentes:**
- §13.3 del prompt maestro;
- `docs/fases/PREPARACION-FASE-3.md` (orden, riesgos y contrato de 3.5);
- secciones §6.1, §6.3–6.8, §6.11, §6.16–6.17 y §8.1;
- guía 4.0 completa antes de cada pantalla.

**Rama:** `fase-3`. Una tarea por respuesta, en este orden:

| Tarea | Qué | «Hecho cuando» (resumen; manda §13.3) | Consulta obligatoria al auditor | Hito al cerrar el grupo |
|---|---|---|---|---|
| 3.1 | Catálogo de 60 plantillas y activación con titular | 60 plantillas validadas por prueba; con 1 integrante no se pregunta titular; aislamiento | Antes de su migración (S-4) | **3.1** (+4) → 27 % |
| 3.2 | Recurrencia a 14 días y proceso diario 06:00 America/Santiago | Pruebas del núcleo por tipo, fin de mes, bisiesto, reejecución sin duplicados | Antes de configurar cualquier cron (S-7: límites gratuitos de Vercel NO VERIFICADOS) | |
| 3.3 | Plazos obligatorios por ámbito y recordatorios listados | Pruebas; sin Web Push (es 4.3) | — | |
| 3.4 | Cálculo de avance (§6.8) | Prueba de cuadratura y ejemplo de Emilia | — | |
| 3.9 | Buscar (§6.17) | Búsqueda acotada a la familia, con prueba de aislamiento | — | **3.2** (+4) → 31 % tras 3.2, 3.3, 3.4 y 3.9 |
| 3.5 | Pantalla Hoy, con gestos, respuesta inmediata y «Deshacer» | ≤ 2 toques hasta «Hecho»; 5 estados; 360 px; claro y oscuro | Antes de la primera pantalla nueva, si la guía no trae el componente (S-11) | |
| 3.6 | Modo Resolver | Recorrido de la sección correspondiente; no inventar estados | — | |
| 3.7 | Familia y ficha de persona a cargo, con anillos y edición | Cambios de titular por propuesta, nunca por asignación directa | — | **3.3** (+4) → 35 % tras 3.5, 3.6 y 3.7 |
| 3.8 | Fichas de pago y pagos manuales | Montos CLP enteros; migración aditiva con antes/después y vuelta atrás | Antes de su migración (S-4) | |
| 3.10 | Contacto en un toque | Prueba de los enlaces `tel:` y `wa.me` por contexto | — | **3.4** (+4) → 39 % tras 3.8 y 3.10 |
| 3.11 | Semana simulada | 3 integrantes, 2 personas a cargo, 7 días; recorrido automático verde | Antes de pedir «apruebo la fase 3» (S-8) | **3.5** (+4) → **43 %** con «apruebo la fase 3» |

El orden se aparta del número de tarea **solo** en un punto: 3.9 (Buscar) va después de 3.4, porque sus objetos dependen de 3.1 a 3.4. El ejecutor puede seguir la numeración estricta de §13.3 si lo prefiere; **no** puede adelantar trabajo de la fase 4.

**Reglas fijas de cada tarea de la fase 3:**
- **Migraciones:**
  - cada una lleva su archivo, sus consultas antes y después, y su vuelta atrás;
  - RLS sin políticas abiertas;
  - `familia_id` en cada fila;
  - se aplican solo con «Autorizo aplicar la migración NNNN», y antes las revisa el auditor;
  - el número es el siguiente libre según el historial real de Supabase (`list_migrations`), no el número histórico del prompt.
- **Arnés:** `npm run arnes` en verde. Si una prueba se pone en rojo, se arregla el código, nunca la prueba.
- **Pantallas:** leer antes la guía 4.0 y `node_modules/next/dist/docs/`. Usar los tokens, el componente `Marca` y el vocabulario de §5 y §6.19.
- **IA:** ninguna tarea de la fase 3 llama a Gemini. La captura sin IA sigue funcionando.

---

## 5. Vía C · Inteligencia familiar universal (en paralelo, siempre)

**Meta:** una candidata **V7.7** que mantenga lo bueno de V7.5 y V7.6 y **elimine la clase de error del caso 18**: fechas que el modelo calcula cuando la frase solo trae una recurrencia («cada N semanas el sábado»). El nombre es V7.7 porque V7.6 ya existe como validador experimental financiero. El ejecutor confirma el número en `docs/inteligencia/HISTORIAL-VERSIONES.md`.

**Regla de oro:** el corpus oficial (`evals/captura-cl.json`) **no se abre para diseñar**:
- no se copian, parafrasean ni adaptan sus frases;
- la clase de error se conoce por el informe de la parada D-19, y basta;
- las frases nuevas se inventan con otra redacción, otros quehaceres y otras personas.

### Pasos

| Paso | Qué | ¿Gemini? | ¿Autorización? |
|---|---|---|---|
| C1 | **HECHO por el auditor, 8-dic.** Los 19 elementos con recurrencia de los corpus de desarrollo (`desarrollo-cl-v6`, `-v7-1`, `-v7-1-catalogo`, `-v7-2`, `-v7-3`) tienen `plazo_fecha: null`, y ninguno trae fecha de inicio explícita. **Convención:** una recurrencia sin fecha explícita lleva `plazo_fecha: null`. Con una fecha explícita en la frase, la fecha se conserva, porque no es inventada. La regla de V7.7 solo borra fechas sin evidencia. Texto original: **Convención.** Confirmar en §6.2, §6.7 y en los corpus de desarrollo (`evals/desarrollo-*.json`) qué se espera en `plazo_fecha` cuando hay recurrencia sin fecha explícita: hoy, `null`. Comprobar también si alguna frase con fecha de inicio explícita («desde el lunes 5 de enero, cada lunes…») conserva la fecha. Si hay contradicción, S-10. | No | No |
| C2 | **Corpus de desarrollo** `evals/desarrollo-v7-7.json`: ≥ 20 frases nuevas de la clase (recurrencias con día de semana, quincenales, mensuales, «todos los días», con y sin hora) y ≥ 10 controles con fecha explícita que deben conservarla. Agregar al arnés una prueba anticopia: ninguna frase de desarrollo comparte 5 o más palabras seguidas con una frase del corpus oficial. | No | No |
| C3 | **Validador V7.7** `src/core/usecases/validar-interpretacion-v7-7.ts` = `validarV76` + una sola regla. Si un elemento tiene recurrencia y el texto no trae evidencia explícita de fecha (número de día, mes, «hoy», «mañana», «pasado mañana», fecha escrita), entonces `plazo_fecha = null` y se registra el ajuste `fecha_sin_evidencia_en_recurrencia`. La hora explícita se conserva. Las versiones anteriores no se tocan. | No | No |
| C4 | **Pruebas del núcleo** de la regla, con las frases de C2 (en positivo y en control), en el arnés. | No | No |
| C5 | **Replay sin red:** comparar el validador V7.7 con el V7.6 sobre las salidas ya guardadas, como hace `replay-v7-6.yml`. El replay no puede tener ningún caso empeorado. Si alguno empeora, S-2. | No | No |
| C6 | **Corrida de desarrollo con Gemini** (solo el corpus de C2). | Sí | «Autorizo N consultas a Gemini con corpus de desarrollo para V7.7» (N lo propone el ejecutor; suele ser 30) |
| C7 | **Congelar** V7.7: `docs/inteligencia/CONGELACION-V7.7.json` con huellas, `CAMBIOS-V7.7.md` y una fila en `HISTORIAL-VERSIONES.md`. | No | **Revisión del auditor antes de congelar (S-3)** |
| C8 | **Examen oficial A/B V6 vs V7.7**, con un flujo y una solicitud nuevos (`solicitud-v7-7.json`). `solicitud-v7-5.json` **no se toca nunca más**. | Sí | «Autorizo el examen oficial V7.7 con la puerta del protocolo». Si pasa: hito **1.3** (+3) |
| C9 | **Informe y decisión de versión.** El ejecutor redacta y el auditor revisa. Solo con «Autorizo adoptar V7.7» cambia la versión por defecto. | No | Sí. Hito **1.5** (+3) |

**Antes del paso C8, el auditor decide** si el corpus oficial sigue siendo válido para un A/B nuevo, porque sus casos 1 a 18 ya se vieron. Puede pedir otro corpus de 50 frases preetiquetadas (hito 1.4, +3).

### Entrada desde el laboratorio (vía D → vía C)

- El ejecutor solo lee **agregados** por SQL de solo lectura: conteos por clase de error, por versión y por gravedad. **Nunca** copia al repositorio el texto de una captura real, nombres ni datos de una familia.
- Si una clase de error aparece 3 o más veces en el laboratorio, la convierte en frases **sintéticas nuevas** para el corpus de desarrollo y avisa al auditor (S-12).

---

## 6. Vía D · Laboratorio y arreglos (la propietaria y Belén prueban; el ejecutor corrige)

- **Meta de uso:** 30 evaluaciones por versión en el laboratorio, entre la propietaria y Belén. El ejecutor recuerda la meta y su conteo, con un agregado SQL, una vez por semana. No presiona.
- **Cada falla reportada:**
  1. reproducirla, en local o con Playwright;
  2. corregir la causa;
  3. agregar una prueba;
  4. cumplir la guía 4.0;
  5. subir la versión de remo (`src/lib/version.ts`: 1.8, 1.9…);
  6. integrar en `fase-2` (con la autorización vigente);
  7. comprobar Vercel;
  8. explicarle a la propietaria cómo probarlo en el iPhone.
- **Prueba física:** si un cambio toca la grabadora, la captura, el modo sin conexión o la accesibilidad, el ejecutor indica qué controles F1–F8 de `docs/fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md` hay que repetir.

---

## 7. Mapa de porcentajes

| Evento | Hito | Peso | Acumulado |
|---|---|---:|---:|
| Hoy | — | — | 19 % |
| «apruebo la fase 2» (vía A) | 2.5 | +4 | 23 % |
| 3.1 terminada | 3.1 | +4 | 27 % |
| 3.2, 3.3, 3.4 y 3.9 terminadas | 3.2 | +4 | 31 % |
| 3.5, 3.6 y 3.7 terminadas | 3.3 | +4 | 35 % |
| 3.8 y 3.10 terminadas | 3.4 | +4 | 39 % |
| 3.11 y «apruebo la fase 3» | 3.5 | +4 | 43 % |
| A/B oficial V7.7 aprobado (vía C) | 1.3 | +3 | +3 |
| Informe y decisión de versión | 1.5 | +3 | +3 |
| Resistencia de V7.7 sin regresiones | 1.2 | +3 | +3 |

La vía C suma en paralelo, hasta **52 %** al cierre de la fase 3 si todo se cumple. **Un hito se acredita solo si se cumplen íntegramente sus criterios** de `docs/inteligencia/MATRIZ-30-HITOS.md`. Ante la duda, consulta al auditor (S-6).

## 8. Archivos que nadie modifica sin el auditor

- **Corpus y versiones congeladas:**
  - `evals/captura-cl.json`, el corpus oficial;
  - `src/data/prompt-captura.ts` (V6) y todo `src/data/prompt-captura-v7*.ts` congelado;
  - `docs/inteligencia/CONGELACION-*.json`;
  - los validadores `validar-interpretacion-v7*.ts` de versiones ya congeladas.
- **Contratos:** `src/core/contracts/interpretacion*.ts`, es decir, el contrato de §6.2.
- **Solicitudes y flujos:**
  - `evals/solicitud*.json`, salvo el paso indicado en A2 o C8 con su frase;
  - `.github/workflows/*` que llamen a Gemini.
- **Base de datos:** `supabase/migrations/*` ya aplicadas.
- **Marca:** `docs/marca/svg/*`, que nunca se modifican.

## 9. Vuelta atrás

- **Este plan:** se retira sin efecto en la aplicación.
- **El flujo `evaluacion-v6-oficial.yml`:** se borra; sin el archivo de solicitud no hace nada.
- **Cada paso** deja su propia vuelta atrás en su documento.
