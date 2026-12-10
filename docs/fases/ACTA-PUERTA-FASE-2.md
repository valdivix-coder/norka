# Acta de puerta de fase 2 — aprobada

**Aprobada por la propietaria el 2026-12-10.**

Frase literal recibida en el chat:

> apruebo la fase 2

Commit aprobado: **66435b13547e3de8985455963dad3ebeb74fad16** (claude/cierre-fase2-final). La aprobación se registra solo después de E1: fase-2 avanzó sin fusión de 0eb3b9d78381f1a6f80fe55587008b7652a58f20 a 66435b13547e3de8985455963dad3ebeb74fad16 con la autorización literal «Autorizo integrar claude/cierre-fase2-final en fase-2». Arnés posterior [48547693041](https://github.com/valdivix-coder/norka/actions/runs/48547693041) success; arnés del auditor 48459821009 success; navegador heredado 48456229100 success, sin cambios de código de app desde esa revisión. Vercel dpl_6TTKn9vw1bcEmte7sPGku4uDWUJt READY, compilación 66435b13547e3de8985455963dad3ebeb74fad16, gru1. Ningún evals/solicitud*.json cambió en E1.

Se acepta la propuesta del auditor que se conserva íntegra debajo: A1 consolidado, A2 cumplido (50/50 válidas, 47/50 aciertos y 0 invenciones tras revisión humana), tareas 2.1–2.9 verificadas y límites declarados. Hito 2.5 acreditado: 6/30 hitos; 23 % ponderado, no porcentaje total de implementación ni precisión. Este registro documental autoriza abrir fase-3 desde su mismo commit una vez el arnés esté verde. No autoriza Gemini, migraciones, integración de desarrollos nuevos en fase-3, main ni producción.

---


## 10-dic-2026 · Propuesta de aprobación (auditor)

**Estado:** el auditor propone aprobar la fase 2. **La fase NO está aprobada** hasta que la propietaria escriba «apruebo la fase 2». Avance acreditado hasta entonces: 19 %.

**Base:** `fase-2` @ `0eb3b9d`, más los commits documentales de la rama `claude/cierre-fase2-final`. Dictamen: [DICTAMEN-V6-2026-12-10.md](../inteligencia/DICTAMEN-V6-2026-12-10.md), adenda final. Plan: [PLAN-CIERRE-FASE-2.md](PLAN-CIERRE-FASE-2.md).

### Indicadores de la puerta (§12 y §13.2)

| Indicador | Meta | Resultado y evidencia | Estado |
|---|---|---|---|
| Captura por texto (app en segundo plano) | ≤ 5 s | Mediana 5,2 s (5,4 / 4,7 / 5,2). Tandas anteriores y dato ausente conservados | **Aceptado expresamente por la propietaria** (9-dic). La meta de 5 s no cambia; no es cumplimiento numérico |
| Captura por voz, desde presionar + hasta guardado | ≤ 8 s, con una frase de 5 s | Mediana 6,3 s (8,0 / 6,3 / 5,1). La medición cubre del + al recibo, sin reinicio al enviar (verificado en el código) | **Cumplido en lo numérico.** La condición de la frase está **aceptada expresamente** (10-dic, «Acepto la medición de voz V3…») |
| Interpretación de persona, ámbito y plazo | ≥ 45/50 | 47/50 (94 %), capa normalizada. Original [48411639223](https://github.com/valdivix-coder/norka/actions/runs/48411639223) más continuación [48458045341](https://github.com/valdivix-coder/norka/actions/runs/48458045341); 50/50 válidas | **Cumplido** |
| Datos inventados | 0 en 50 | 0 tras la revisión humana del auditor, títulos incluidos. La señal automática = 1 es el error de clasificación del caso 11 | **Cumplido** |

### Tareas de §13.2, verificadas por el auditor el 10-dic con la evidencia indicada

| Tarea | Evidencia | Estado |
|---|---|---|
| 2.1 Migración de captura | `0005_captura.sql` (responsabilidades, tareas, capturas, trabajos_ia) aplicada en Supabase como 20261126030716, según `list_migrations` y `supabase/migrations/HISTORIAL.md` | Cumplida |
| 2.2 Capturar desde las 5 pantallas | `tests/navegador/captura.py`: «cinco destinos», recorrido de navegador en verde en la CI | Cumplida |
| 2.3 Captura sin conexión con cola | El mismo recorrido (`set_offline`, aparece al volver la red y sin duplicados) y la prueba en iPhone del 26-nov | Cumplida |
| 2.4 Contrato y reglas sin IA | `src/core/contracts/interpretacion.ts` y pruebas del núcleo (`revisar-interpretacion.test.ts`, entre otras). Hito 2.4 acreditado el 7-dic | Cumplida |
| 2.5 Las 50 frases | `evals/captura-cl.json`; `tests/arnes/evals.test.ts` comprueba las 50 frases y los seis recuentos | Cumplida |
| 2.6 Adaptador, cola, consentimiento y `npm run eval` | `src/data/gemini-sintetico.ts`, tabla `trabajos_ia`, `ConsentimientoCaptura.tsx`, y la evaluación que informa los aciertos y los datos inventados (este expediente) | Cumplida. La IA familiar sigue desactivada por consentimiento |
| 2.7 Tarjeta con Deshacer, Editar y «Por revisar» | `captura.py` prueba «Por revisar», «Editar» y «Deshacer»; revisiones físicas del 26-nov | Cumplida para la captura manual. La migración `0008_resultados_interpretados.sql` (resultados de la IA) está preparada y **no aplicada**; solo se necesita si se activa la IA familiar |
| 2.8 Voz | Grabadora del laboratorio en la familia (remo 1.14) en lugar de mantener presionado | **Cambio de forma aceptado por la propietaria** (9-dic) |
| 2.9 Medición | Este expediente y `MEDICION-2-9.md` | Cumplida |

**CI del expediente:** arnés y navegador en verde en `fase-2` @ `86a7d31` y `0eb3b9d` (runs 48456229100, 48456229049 y 48458045339). La CI del commit final se verifica al integrar.

### Límites declarados

- Texto: 5,2 s es una aceptación, no un cumplimiento.
- Voz: la duración de las frases no quedó registrada (aceptado). La marca inicial resta décimas de segundo.
- IA:
  - capa bruta del caso 3 corregida por el validador;
  - casos 11 y 14 discutibles, sin recalificar;
  - continuación en una corrida separada;
  - posible actualización del modelo del proveedor.
- La captura familiar no envía nada a Gemini mientras el consentimiento esté desactivado.

**Indicadores de §12 que no aplican a esta puerta:** los de fases posteriores (lista en la versión condicionada de abajo).

**No incluye:**
- fusión en `main` (decisión aparte, S-9);
- adopción de otra versión de la inteligencia;
- cambios en producción.

### Al recibir «apruebo la fase 2»

Se registra la frase literal y su fecha aquí, se acredita el hito 2.5 (23 %) y se crea `fase-3` desde el commit aprobado de `fase-2`.

---


## 10-dic-2026 · Propuesta de acta del auditor, versión condicionada (SUPERADA por la propuesta de aprobación de arriba; se conserva como antecedente)

Base: `fase-2` @ `9fa6ccf`. Dictamen: [DICTAMEN-V6-2026-12-10.md](../inteligencia/DICTAMEN-V6-2026-12-10.md). Plan y matriz completa: [PLAN-CIERRE-FASE-2.md](PLAN-CIERRE-FASE-2.md).

| Indicador de la puerta (§12 y §13.2) | Meta | Resultado | Estado |
|---|---|---|---|
| Captura por texto (app en segundo plano) | ≤ 5 s | Mediana 5,2 s (5,4 / 4,7 / 5,2), segunda tanda. La primera tanda se conserva, con un dato ausente | **Aceptado expresamente por la propietaria (9-dic).** No equivale a cumplir ≤ 5 s; la meta no cambia |
| Captura por voz, desde presionar + hasta guardado | ≤ 8 s, con una frase de 5 s | Mediana 6,3 s (8,0 / 6,3 / 5,1). Duración del habla no registrada; el intento de 5,1 s tuvo por fuerza menos de 5 s de habla | **Numérico: cumplido. Condición de la frase: pendiente** de aceptación expresa (plan, paso 2) |
| Interpretación de persona, ámbito y plazo | ≥ 45/50 | 44 contadas en 47 válidas; casos 48, 49 y 50 pendientes por falla del servicio | **Pendiente** (plan, pasos 3 a 5) |
| Datos inventados | 0 en 50 | 0 reales en 47 tras revisión humana. La señal automática = 1 es un error de clasificación (caso 11) | **Pendiente en 3 casos** |

**Medición de voz verificada en el código:** la marca inicial se toma al tocar el + y la final al mostrarse el recibo. Tocar el micrófono o el avión no reinicia el cronómetro (`src/lib/medicion-captura-web.tsx`, `src/components/familia/MarcoReal.tsx`). Matiz menor: la marca inicial se reemplaza al soltar el dedo del +, y eso resta la duración del toque (décimas de segundo). Con 1,7 s de margen en la mediana, no cambia el resultado.

**Cambios de forma aceptados por la propietaria:**
- §2.8: mantener presionado se reemplazó por la grabadora del laboratorio (remo 1.14);
- modalidad de texto: app en segundo plano.

**Límites conocidos que se declaran:**
- En la capa bruta, V6 asignó una persona sin evidencia en un caso, y el validador determinista la retiró antes de guardar. La medida registrada antes del examen es la capa normalizada.
- Los casos 11 y 14 son clasificaciones discutibles que no se recalifican.
- El modelo del proveedor puede haber cambiado entre la corrida y la continuación.
- La captura familiar no envía nada a Gemini mientras el consentimiento esté desactivado.

**Indicadores de §12 que no aplican a esta puerta:** crear la familia y diez responsabilidades, pruebas con 5 personas, toques hasta «Hecho», anticipación, presupuesto, tomas, reacciones, cambio de casa, contacto, logros, avisos, cabecera, transiciones, sonidos y rendimiento Lighthouse. Corresponden a fases posteriores.

**Condición para pasar a «propuesta de aprobación»:** filas 3 y 4 cumplidas tras la continuación y la revisión del auditor, y fila 2 aceptada o vuelta a medir. Si A2 no se cumple, se aplica el dictamen, §8. Hasta entonces, **no se pide «apruebo la fase 2»**. Avance acreditado: 19 %, sin cambios.

---


**9-dic-2026 · A1, voz física recibida y expediente de cierre consolidado.** Tres imágenes aportadas por la propietaria muestran «Medición: + → guardado»: 8,0 / 6,3 / 5,1 s, en orden de envío; mediana 6,3 s, dentro de la meta <=8 s. Se conservan todos los intentos sin copiar imágenes, nombres, textos dictados ni avatares. La duración individual del habla (aproximadamente 5 s en el protocolo) y la versión exacta no son verificables solo por las imágenes del recibo; no se inventan. Compatible con MEDICION-2-9 v2.1; piloto comprobado feac9c1 (remo 1.14), gru1. No pedir otra tanda física por defecto: las modalidades de texto y voz ya tienen evidencia y el teclado fue confirmado. Texto de segundo plano, segunda tanda: mediana 5,2 s, aceptación expresa de la propietaria conservada como excepción individual, sin cambiar la meta histórica <=5 s. T-frío: mediana informativa 7,5 s. El primer intento sin línea de medición sigue registrado como dato ausente, sin sustitución.

Revisión de cambios de Claude: feac9c1 y 6dea961 en fase-2; dictado compartido useDictado, + abre hoja, micrófono inicia, avión envía, basurero cancela, sin mantener presionado. No se reinicia el cronómetro al enviar: los controles de la grabadora tienen etiquetas distintas de Capturar; el origen voz llega al recibo. CI feac9c1: arnés 48412619988 success y recorrido 48412620007 success. MEDICION-2-9 actualizado por Claude a v2.1. La documentación de auditoría V7.8.2 encontrada en otra rama es del 28-nov y no constituye dictamen del examen V6 del 9-dic. No se encontró una respuesta nueva a S-1 sobre el run 48411639223 en las ramas Claude revisadas.

A2 NO acreditado: el examen V6 ya fue autorizado y ejecutado; 47/50 válidas, 44 principales normalizadas, camposInventados=1 automático pendiente de revisión, parada timeout en caso 48; no repetirlo. Se incorpora sin pérdida el informe de ejecutor/examen-oficial-v6 a esta rama basada en fase-2 vigente, conservando los cambios de audio. Bloqueo restante: dictamen del auditor sobre la alerta y la cobertura incompleta de V6, consolidación de A1 (incluida aceptación expresa de texto y condiciones de voz), acta A3 revisada y luego aprobación de fase 2. No corresponde pedir nuevas autorizaciones de V6 ni nuevas pruebas físicas sin un motivo concreto del auditor. Avance acreditado 19 %; hito 2.5 llevaría a 23 % cuando se cierre íntegramente. Solo documentación: no Gemini, cambios de código, migraciones ni producción. Vuelta atrás: revertir esta adenda, preservando originales y solicitud oficial intacta.


**9-dic-2026 · A2 V6 ejecutado una vez, NO acreditado.** Autorización recibida en el chat; solicitud 4985dea integrada por avance rápido tras arnés verde 48411426334. Run oficial 48411639223 failure: 47/50 válidas, 44 principales normalizadas, 43 brutas, comparador camposInventados=1 pendiente de revisión humana. Parada cobertura_incompleta:timeout en caso 48; 49 solicitudes, un 503 y un timeout, 2 casos no ejecutados. Artefacto 16339046186 recuperado y ZIP verificado por SHA-256. No se relanza, no se cambia V6 ni el corpus, no se modifican las pruebas ni el estándar. Informe inteligencia/INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md; consulta S-1 en CONSULTAS-AUDITOR.md. Arnés local e interno CI 470/470; el job oficial en rojo se conserva como evidencia y no se intenta reparar alterando el evaluador. Texto 5,2 s aceptado por la propietaria; teclado físico confirmado; voz espera modificación de grabadora por otra vía. Avance acreditado 19 %; fase 2 sigue abierta. Informe posterior en rama independiente, sin nueva integración de resultados pendientes de revisión. Reversión solo documental; nunca borrar/restaurar la solicitud para repetir.


**9-dic-2026 · Confirmación física de teclado y aceptación de texto.** La propietaria confirma que tocar + abre inmediatamente el teclado, alineado y con todo a la vista. Acepta expresamente la mediana observada de 5,2 s para esta prueba de texto y no solicita nuevas repeticiones. Se conserva el valor real y la meta histórica de 5 s: aceptación de la propietaria, no cumplimiento numérico de <=5 s ni modificación general del estándar. Se incorpora al expediente S-1 para el acta; no equivale a aprobar toda la fase 2.

La propietaria se refiere al «examen B6»; el contexto apunta a V6. El flujo exige la frase exacta «Autorizo el examen oficial V6», pendiente de confirmación. No se crea solicitud ni se llama a Gemini. Preparación verificada: corpus blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6, prompt V6 blob 865b9191dbeff277e47a6730d5d48c6a3accc086; solicitud V6 ausente.

La captura de audio está siendo modificada por otra vía para usar el patrón del laboratorio. No se modifica aquí ni se pide medir antes de que esté publicada y probada. Requisito de revisión: cronómetro desde el gesto inicial hasta el recibo, sin reiniciarlo al segundo toque para enviar; conservar origen voz y su línea de medición. La escucha actual de pointerdown sobre Capturar exige comprobar ese punto si se reutiliza el mismo botón para enviar. Conservar guardado local, permisos, texto original y cancelación; verificar con voz sintética sin Gemini antes de tres mediciones físicas. El guion anterior de mantener presionado aún no describe la modalidad nueva. Avance acreditado 19 % sin cambios; pendientes voz, V6, revisión del acta y aprobación de fase 2. Registro exclusivamente técnico. Vuelta atrás: revertir esta nota, conservando mediciones anteriores.


**9-dic-2026 · Segunda tanda confirmada en segundo plano.** La propietaria confirma la modalidad de las tres imágenes adicionales. En orden de envío: total/app/escritura (s) = 5,4/2,7/2,7; 4,7/2/2,7; 5,2/2,5/2,6. Mediana descriptiva total 5,2 s: 0,2 s sobre la meta de 5 s. Una de tres cumple individualmente. Se conserva la primera tanda completa con su dato ausente; no se sustituyen ni seleccionan intentos. Segunda imagen: contenido distinto de la frase fija; causa no comprobada, no se transcribe el contenido familiar. No acredita V3 ni cierre de A1. S-1 sigue pendiente, ahora con esta evidencia adicional; no pedir nuevas tandas de texto hasta dictamen. Tres V3 y confirmación de teclado pendientes. A2 V6 requiere autorización específica; puede prepararse en paralelo sin cambiar la meta de texto. Avance acreditado 19 % sin cambios. Solo registro documental, sin Gemini ni cambios de aplicación.


## 9-dic-2026 · A1 v2 · recepción parcial de prueba física de texto

Fuente: seis imágenes aportadas por la propietaria en el chat, en su orden original. Las primeras tres corresponden a segundo plano y las últimas tres a cierre completo, según su declaración. No se archivan imágenes, avatares ni datos familiares. Versión visible en imágenes: NO VERIFICADA; piloto vigente publicado: remo 1.13. Dispositivo: iPhone (iPhone 13 según antecedentes). Apertura del teclado sin desplazar: NO VERIFICADA por estas imágenes de resultado.

| Imagen | Modalidad declarada | Total s | App s | Escritura s | Observación |
|---|---|---:|---:|---:|---|
| 1 | Segundo plano, intento 1 | — | — | — | Captura guardada visible; línea Medición ausente. Tiempo no recuperable de esta imagen; intento conservado. |
| 2 | Segundo plano, intento 2 | 6,2 | 3 | 3,2 | Transcripción literal del cronómetro. |
| 3 | Segundo plano, intento 3 | 6,2 | 3,6 | 2,6 | Transcripción literal del cronómetro. |
| 4 | Cierre completo, intento 1 | 6 | 3,3 | 2,7 | Transcripción literal del cronómetro. |
| 5 | Cierre completo, intento 2 | 7,5 | 4,8 | 2,8 | Se conservan valores mostrados: el redondeo independiente puede producir una diferencia de 0,1 s en la suma. |
| 6 | Cierre completo, intento 3 | 7,7 | 5,3 | 2,4 | Transcripción literal del cronómetro. |

- Protocolo realizado según declaración: 6/9 intentos (66,7 %). Valores completos legibles: 5/9 (55,6 %). Estos cocientes describen recepción de evidencia, no aprobación ni porcentaje del proyecto.
- Segundo plano: falta un registro; los dos totales visibles son 6,2 s, sobre la meta de 5 s. No se imputa el faltante. Matemáticamente, dos totales iguales fijarían la mediana de tres en 6,2 s para cualquier tercer valor válido; esto no recupera ni sustituye el dato ausente. A1 no acreditado.
- Cierre completo, informativo: medianas total 7,5 s; app 4,8 s; escritura 2,7 s. Cada tramo se calcula por separado; no se suman medianas como si fueran un mismo intento.
- V3: no recibida, faltan 3 intentos de voz en la familia. No sirven laboratorio ni dictado del teclado.
- La etiqueta «app» es el residual total menos intervalo de escritura: incluye navegación y pausas entre toques; no identifica por sí sola tiempo de servidor ni permite atribuir el exceso a la escritura. No se modifican metas ni implementación.
- S-1: revisión del auditor necesaria antes de decidir corrección o repetición de texto. No pedir repetir toda la serie ni descartar el primer intento. Si existe evidencia original adicional del intento 1 se puede aportar; no se exige recrearla.
- Avance acreditado conservado: 19 % ponderado del objetivo transversal (5/30 hitos), no porcentaje total de implementación de la app. Cerrar fase 2 habilitaría el hito 2.5, 23 %, tras A1, A2 V6, revisión y aprobación.
- A2 V6 sigue pendiente de autorización específica y ejecución; no se llama a Gemini en esta entrega. Acta de cierre permanece no aprobatoria.
- Vuelta atrás: revertir solo el registro documental; conservar todas las mediciones originales.


**7-dic-2026 (Chile) · A1 medición 2.9 no aprobada.** iPhone 13, remo 1.7. T 8/9/12 s, mediana 9 (meta ≤5); V1 26/15/30 s, mediana 26 (meta ≤8); V2 30/21/17 s, mediana 21 (meta ≤8). Observación literal: «La mayor espera está en la interpretación». S-1 registrada; no repetir ni modificar captura hasta dictamen. Avance 19 % sin cambios. C2 CI roja por anticopia caso 14 (420/421; runs 47961450938 y 47961450895); corregir por vía independiente sin leer frases oficiales ni alterar prueba. Sin Gemini. Vuelta atrás: revertir registro documental; conservar evidencia original.

A2 y dictamen del auditor pendientes. No solicitar aprobación de fase 2. Los nueve tiempos se registran tal cual; la selección de modalidad válida para §12 corresponde al auditor.


**8-dic-2026 · Dictamen del auditor:**
- La medición 1 no acredita: V1 y V2 no son la modalidad de §12.
- La modalidad de voz válida es V3 (mantener presionado Capturar en la familia).
- Se repite con `MEDICION-2-9.md` v2 después de los pasos M, O1, O2 y O3 del plan (A1-bis).
- La meta de texto depende de la decisión de la propietaria sobre «abrir la app»; recomendado: con la app en segundo plano.

## 10-dic-2026 · Registro de aceptación y autorizaciones de la propietaria

Frases literales recibidas en el chat, independientemente de la aprobación final de fase:

> Autorizo integrar claude/cierre-fase2 en fase-2

> Autorizo completar el examen oficial V6 en los casos pendientes

> Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada

Queda registrada la aceptación expresa de la condición no registrada de duración del habla. Se conservan los tiempos 8,0/6,3/5,1 s, mediana 6,3 s, y el límite documentado. No se pide repetir la tanda. Esta adenda no cambia la propuesta del auditor ni declara A2 o fase 2 aprobados.

## 10-dic-2026 · Entrega de evidencia P3 al auditor (sin cambiar su propuesta)

Continuación 48458045341 success, commit de solicitud 0eb3b9d78381f1a6f80fe55587008b7652a58f20. Solo ids 48,49,50; 3 solicitudes sin fallos, 3/3 principales correctos según evaluador. Resultado combinado: 50 válidas, 47 principales normalizadas (94 %), 46 brutas, parada nula, huellas iguales. camposInventados=1 combinado se conserva por el caso 11 histórico; nuevos=0 automático. No se acredita A2 por el ejecutor: el auditor revisa los nuevos y completa su propuesta de aprobación. Informe con líneas literales y artefacto: ../inteligencia/INFORME-CONTINUACION-V6-2026-12-10.md. La aceptación expresa de voz ya está registrada en la adenda anterior. Se alcanza la parada P3 y se espera dictamen; no hay nuevas consultas ni petición de cierre todavía.
