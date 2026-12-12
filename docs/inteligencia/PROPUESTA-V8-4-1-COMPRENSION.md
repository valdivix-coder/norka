# V8-4.1 · Consolidación de comprensión familiar

12-dic-2026 · **PROPUESTA PENDIENTE DE DICTAMEN S-10. No autoriza implementación.** Rama ejecutor/v8-4-1-consolidacion-semantica, base fase-4 `33606f1e1c56d28123fc79571862380f2495c19d`. Encargo de la propietaria: diagnóstico, 60 casos sintéticos, arquitectura incremental, continuidad y PR borrador; cero modificaciones de motores/contratos congelados, migraciones o proveedores.

## Dictamen ejecutivo propuesto

La infraestructura de captura, revisión y almacenamiento ya permite construir sobre lo existente. El problema principal observado no es velocidad: es decidir **qué quiso hacer la persona, a qué acción corresponde cada dato y cuándo una corrección sigue siendo válida**. No se recomienda reemplazar la app ni añadir IA antes de resolver esas fronteras.

Los 60 casos ejecutados arrojan 30 CORRECTO, 6 PARCIAL, 12 INCORRECTO, 6 AMBIGÜEDAD BIEN RESUELTA, 6 MAL RESUELTA y 0 NO EJECUTADO. Son casos adversariales de desarrollo frente a objetivos estratégicos, no una muestra poblacional ni examen: **no se puede afirmar «Remo comprende el 60 %»**. La comparación mecánica por índice/término nuclear no evalúa toda la semántica. [Informe completo](DIAGNOSTICO-60-CASOS-V8-4-1.md), [esperados previos](evidencia-v8-4-1/casos.json), [salida íntegra](evidencia-v8-4-1/resultados.json), [runner sin red](evidencia-v8-4-1/diagnostico.mjs).

## Estado real y fuentes

| Fuente/puerta | Verificación al comenzar | Consecuencia |
|---|---|---|
| fase-4 | 33606f1; código c686415; sin V8-5 integrada | Mantener base, no repetir V8-4. |
| Avance oficial operativo | 43 % ponderado = 3 + 10×4; 11/30 hitos (36,7 % simple); V8-0…3 cerradas, 4/12 entregas V8 | Esta propuesta no suma hitos ni cambia porcentajes. |
| V8-4 | Integrada técnicamente; no hay confirmación física posterior de la propietaria en el registro | Sigue pendiente. Probar claro/oscuro, Familia al cargar/primer toque, voz, Entendí, fichas, editar, Deshacer y frecuencia. |
| CI de la base | Arnés 49013472449 success y 49014040173 success; navegador 49013029734 success, 19 scripts sobre código c686415 (solo docs separan la punta) | No es aceptación semántica universal. |
| SQL aplicable | 48941465218 success en fase-4 @8523bff; esquema de V8-1 intacto desde esa evidencia | No se reaplica, no se consulta familia ni se simula aprobación de migración nueva. |
| PR #12 | [Abierto, draft, merged=false](https://github.com/valdivix-coder/norka/pull/12), base fase-4; cabeza 7426da59b323a8cd615834d2a87f0eed399b1bba | Revisado directamente; **no fusionado ni aprobado por existir**. |
| Auditoría | [Informe en su commit](https://github.com/valdivix-coder/norka/blob/7426da59b323a8cd615834d2a87f0eed399b1bba/docs/inteligencia/AUDITORIA-REMO-VOZ-20261212.md), rama auditoria/remo-voz-20261212 | Complemento, no reemplazo de ENCARGO-IA-V8. Sus 12 ejemplos son evidencia del auditor, no 12 mediciones adicionales nuestras. |
| Trabajo posterior observado | Tras el código, registros V8-4 y PR #12 documental; no V8-5 en fase-4 ni confirmación física encontrada | Conservar esos antecedentes. Comprobar de nuevo la punta antes de cualquier implementación futura. |
| Discrepancia documental | MATRIZ-30-HITOS.md aún registra 23 %/6 de 30; AHORA/acta fase 3 registran 43 %/11 de 30 | No recalcular ni editar acreditaciones. S-10-D8 pide sincronización documental por el auditor. |

Lectura: AGENTS → AHORA → PROMPT-MAESTRO; IMPLEMENTATION_STATUS, ENCARGO-EJECUTOR, FASE-4, ENCARGO-IA-V8 con A1/A2/A3, PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ y referencias de la tarea. El plan de voz de noviembre es histórico/propositivo; la ejecución V8 vigente es local primero. Los umbrales nuevos no se deducen de una aspiración histórica. No se abrió ningún corpus humano sellado para generar casos.

## Hallazgos y decisiones por prioridad

| ID | Prioridad | Evidencia / alcance real | Cambio mínimo propuesto, no ejecutado |
|---|---|---|---|
| H01 intención | P0 | I01/I02/I10 convierten consultas/hechos en planes de tarea. I03–I05 no representan modificar/cancelar. SQL 0021 solo admite tarea/responsabilidad/propuesta. «Nota» I06 tampoco es un resultado nativo local. | Barrera de intención **antes de aplicar interpretación**; abstención/revisión explícita para operaciones no admitidas. D1 decide también qué hacer con la tarea original que ya creó guardar_captura. |
| H02 destinatarios | P0 | «Que Pedro…» funciona; vocativo D02 y rectificación D04/N06 pierden destinatario. No se observó imposición de ejecutor en estos 60 casos. | Separar autor, beneficiario, destinatario propuesto y menciones. Si hay conflicto, una pregunta de destinatario; nunca asignar a un adulto ni asumir aceptación. D1/D4. |
| H03 múltiples | P1 | M03 y M07 producen 1 de 2 elementos; M10 produce 2 de 3 mezclados, con viernes del pago dentro de recurrencia martes/viernes. R01, once instrucciones → un elemento. | Segmentación con límites explícitos, evidencia por acción y correferencias; no repartir atributos del mensaje entero ni colapsar >10 sin avisar. Mantener los patrones simples M01/M02/M04/M05/M09. |
| H04 rectificaciones | P1 | N03/N04 corrigen fecha; N05 pierde fecha y hora al corregir solo la hora. N08/N09 convierten rectificaciones referenciales en elementos extra. | Resolver la corrección sobre su acción/campo, conservar lo no modificado y preguntar si el antecedente no es único. No pedir siempre toda la captura otra vez. |
| H05 contexto | P1 | Sofi se reconoce (D07); múltiples nombres/alias duplicado no inventan identidad (D09/D10), aunque la selección de un grupo no está representada (M06). Pronombre de M08 se pierde. | Contexto versionado, alias consentidos, resolución única o aclaración de grupo. No inferir parentesco/género/casa por nombre o rol. D4. |
| H06 ajustes previos | P0 antes de V8-5 | A02/A03 descartan ajustes por título/cantidad. A04 ignora destino retirado. A06 cruza corrección con títulos iguales. A05 cambia fecha relativa sin detectar cambio de contexto; A07 demuestra que fecha explícitamente ajustada sí se conserva. | Reconciliación que devuelva aplicada/revisión requerida, con identidad y evidencia; nunca «devuelve plan sin ajustes y continúa» cuando hubo elección explícita. D2. **Riesgo de la futura V8-5; no prueba de pérdida en la V8-4 actual que manda ajustes vacíos.** |
| H07 offline | P1 antes de habilitar ajuste previo | V8-5 decide descartar ajustes offline; cola guarda/proyecta id/texto/origen/cuenta/familia, sin secuencia cronológica. Sincronizar devuelve solo ultima y borra la entrada tras guardar, antes de entender. | Sobre local versionado con ajustes, identidad, secuencia y fase recuperable. Respaldar cada reconocimiento de guardado sin volver a interpretar/enviar a ciegas. D3 cambia una decisión explícita, no se implementa unilateralmente. |
| H08 un toque | P0 por consecuencias | Enviar guarda primero; entenderCapturaAccion luego aplica sin confirmación separada. SQL crea propuestas para otros y programa recordatorios en la transacción. Una pregunta de persona/ámbito no resuelve intención/destinatario. T02 puede tener dudas de hora con por_revisar=false. | Separar conservar captura de aplicar un conjunto con efectos; barreras de intención/destinatario antes de campo cosmético. Recuperación de dudas críticas aunque se cierre la tarjeta de voz. D1/D4/D5. |
| H09 privacidad/confiabilidad | P0 antes del piloto | Filtros familia_id y autor en adaptador/acción; RPC revalida integrante/persona/ámbito/destinatario con bloqueos. Son defensas existentes, no penetración ni certificación de despliegue. Voz usa SpeechRecognition del navegador; el motor local no prueba que el audio sea local. | Mantener validación transaccional e idempotencia, probar revocación/cambio de familia y explicar transcripción. No enviar datos reales ni inferir consentimiento. D7. |
| F01 monto y persistencia | P1 | C02: 35.000 esperados → 5.000; C07 «lukas» → null. Monto vive en ElementoLocal/ficha, pero el adaptador aplicarComprensionLocal lo omite del DTO. Título conserva texto original de monto. | Analizador de monto con evidencia en candidata nueva; abstenerse ante conflicto. Antes de prometer pagos estructurados, decidir borrador/persistencia. **No hubo registro de pago ni transferencia.** D5. |
| F02 recurrencia con hora | P1 funcional | T06 frecuencia reconocida; plazo_hora null por contrato, hora queda en texto. El contrato público prohíbe hora sin fecha y V8-9 repite esa regla. | Hora local de recurrencia en borrador separado, solo si aprobada; no introducir fecha ficticia ni violar §6.2. No prometer un recordatorio a las 16:00 solo porque se ve la frecuencia. D5. |
| F03 olvido y contexto parcial | P1 privacidad/UX | olvidar_pistas borra pistas, no apodos; texto de V8-6 «remo vuelve a ordenar como al principio» es amplio. Lecturas limitan 200 apodos sin orden y 500 pistas con empates sin desempate explícito. | D7 debe definir olvido parcial/total, invalidación local y contexto incompleto. No afirmar que el botón actual borra todos los datos aprendidos: V8-6 aún no existe. |
| F04 fusión futura | P0 antes de V8-9 | La tabla oficial fusionarConLocal mezcla por índice si cantidades iguales; si difieren conserva IA. Especificación, no código implementado. Misma cardinalidad no prueba identidad. | Aplicar el mismo reconciliador de D2; no sustituir decisiones humanas por salida de IA ni mezclar dos acciones parecidas. Requiere adenda antes de cambiar la tabla fija. |

P0 es prioridad de diseño/puerta, no afirmación de una filtración o incidente de producción. Severidad y clasificación diagnóstica son dimensiones distintas.

## Arquitectura incremental: doce etapas

| Etapa | Existe / funciona | Falta o cambio mínimo propuesto | Reutilizar / verificación / dependencia |
|---|---|---|---|
| 1 Captura | MarcoReal, guardarCaptura, cola local; voz/texto, recuperación probada | Sobre de borrador separado de orden ejecutable; no reconstruir grabadora | captura.py, unidad capturas; D3, teléfono V8-4 |
| 2 Transcripción/normalización | vozWeb, es-CL, transcripción parcial/final; normalización de nombres/números | Separar error oído/transcrito de error semántico; no autocorregir cifras dudosas sin evidencia | Puerto voz actual, simulación existente; dispositivo real NO VERIFICADO |
| 3 Intención | tipo tarea/responsabilidad/propuesta, filtros negativos limitados | Intención explícita + desconocida; guard antes de aplicar | Motor congelado como línea base; I01–I10; D1 |
| 4 Contexto | Integrantes activos, personas no archivadas, ámbitos, apodos/pistas por familia | Versión/fecha civil y completitud; identidad única o abstención | leerContextoComprension; D4; prueba dos familias y cambio de sesión |
| 5 Separación | Infinitivos, punto y coma, saltos, máximo diez | Segmentos con anclas/evidencia; grupos/correferencias y límite explícito | M01–M10, R01; D4; sin sustitución total del parser |
| 6 Atributos | Campos actuales, monto local, alternativas de fecha/hora | Extraer por segmento; monto fiable; distinguir dato reconocido de persistido | Reusar calendario civil/validadores congelados; C02/T06, DTO; D5 |
| 7 Negación/corrección | Patrones temporales sencillos y exclusiones | Operaciones de rectificación referida a una acción/campo | N01–N10; no aplicar última frase a todo el lote; D4 |
| 8 Coherencia | Contratos cerrados, revisiones y RPC transaccional | Verificar identidad del borrador contra contexto/texto nuevos; no aceptar pérdida silenciosa | A01–A07; D2; sin alterar validadores congelados |
| 9 Ambigüedad | Dudas persona/ámbito/fecha/hora, preguntaDe fija ese orden | Intención, destinatario, objeto/grupo; prioridad por riesgo, no solo enum | T02, D03, I04; textos/componentes exactos del auditor antes de UI |
| 10 Vista/confirmación | Entendí posterior V8-4; V8-5 todavía pendiente | Un toque confirma conjunto inequívoco; pregunta previa no ejecuta; objeto dudoso editable sin perder otros | TarjetaEntendi y HojaInferior, guía 4.0; D1/D2, puerta física |
| 11 Ejecución | RPC 0021 atomicidad por captura, propuestas, ya_aplicada y revisiones | Revalidar autorización al confirmar; recibo recuperable por acción y lote | Mismos adaptadores, funciones y propuestas; D1/D3; SQL aislado solo tras dictamen si hace falta DDL |
| 12 Aprendizaje | Pistas al corregir, RPC de alias, olvido de pistas | Consentimiento claro por aprendizaje, significado de olvido y caché invalidada | V8-6, 0022, D7; no entrenar proveedor ni registrar texto |

### Borrador interno recomendado, todavía sin implementar

Diseñar un sobre versionado distinto de `Interpretacion`/`ElementoAplicable`: capturaId, borradorId, versión del intérprete, fecha civil de interpretación, versión del contexto y acciones con actionId, segmento/evidencia, intención, atributos, dudas y ajustes humanos. Cada ajuste referencia actionId+versión, campo permitido y valor. Los IDs/fingerprints no son autorización ni deben ir a telemetría; la pertenencia y revisión se revalidan en servidor.

Los segmentos pueden tener offsets UTF-16 sobre el texto original y huella de la evidencia, pero **un offset o título no garantiza identidad después de editar o resegmentar**. Si no hay correspondencia única, devolver revisión_requerida con plan anterior, ajustes y plan nuevo; no aplicar ninguno automáticamente. Dos acciones iguales, cambio de nombres/alias, de día o de cantidad deben activar esa reconciliación. No usar emparejamiento difuso silencioso. Ajustes explícitos válidos predominan; los ya inválidos se conservan para explicar el conflicto, no se fuerzan a la BD.

No es necesario cambiar hoy el contrato público §6.2 ni añadir infraestructura. Una candidata aditiva nueva puede reutilizar el motor congelado para segmentos inequívocos, y conservarlo como control de regresión. Antes de escribirla, el auditor debe entregar archivos exactos/alcance y aprobar D1–D5. No modificar archivos copiados del auditor ni «arreglar» el diagnóstico en su motor.

### La barrera no puede prometer cero tareas sin decidir sobre el guardado original

`guardar_captura` crea una tarea original por revisar **antes** de entender. Devolver un plan vacío no sirve: 0021 exige 1–50 elementos y la acción actual no tiene resultado semántico «consulta». Opción mínima: conservar la captura original pendiente y evitar efectos interpretados; eso no equivale a «ninguna fila en tareas». Opción completa: bandeja no operativa para consultas/notas y confirmar antes de materializar tareas; requiere contrato/SQL nuevos, S-4 y revisión. D1 debe decidir el producto y la transición, no disfrazar una consulta de tarea o nota por conveniencia de tipos.

### Offline sin infraestructura adicional

Sobre local versionado con captura, ajustes y fase (pendiente_guardar / guardada_pendiente_interpretar / revisión_requerida / aplicada), secuencia persistida dentro de la familia/cuenta, capturaId/UUID de idempotencia y versión del contexto. Conservar evidencia hasta el recibo del servidor; reanudar cada fase y revalidar contexto, sin duplicar guardar/interpretar/proponer. La secuencia no puede deducirse de un UUID aleatorio. Compatibilidad de entradas antiguas sin metadatos y recuperación entre pestañas deben probarse. Este diseño **cambia la decisión V8-5 de descartar ajustes**: solo se implementa tras D3. No se aplica ni propone aquí una migración nueva concreta.

## Privacidad y fiabilidad: demostrado frente a pendiente

Revisión estática: el adaptador usa HTTPS, no-store, redirect:error y timeout; filtra/verifica familia_id; la acción toma sesión y exige cuentaEsperada/autor; el RPC revisa membresía activa y objetos de esa familia en transacción. Se conserva todo. El arnés existente cubre transportes falsos/errores y la CI SQL histórica cubre SQL aislado: no es una nueva auditoría transaccional desplegada.

Pendientes para el plan aprobado: baja de miembro entre vista/envío, objeto archivado, contexto truncado, borrar aprendizaje y descartar borradores obsoletos, fallo entre guardar/entender/recibo, dos reintentos y dos pestañas. R02 solo demuestra aislamiento funcional del núcleo con contexto suministrado; no prueba acceso a BD. No se ha demostrado fuga y no se declara S-16 por una hipótesis genérica.

La cola revisada guarda transcripción y origen, no un archivo de audio. SpeechRecognition/medición de micrófono no demuestran procesamiento exclusivamente en dispositivo: destino y retención del reconocimiento del navegador **NO VERIFICADOS**. Seudonimizar nombres no elimina detalles escolares/médicos del texto. Antes de V8-10: S-4, minimización con ejemplos ficticios, consentimiento/revocación al momento de enviar, descarte de respuesta tardía si revocada, y retorno al camino local. Nunca texto/audio/apodos/IDs/fingerprints en métricas. No se hizo ninguna consulta externa de IA en este encargo.

## Qué se pide al auditor

| Decisión | Alternativa recomendada | Alternativa que debe descartar o aprobar explícitamente |
|---|---|---|
| D1 intención/efectos | Guardar original, bloquear aplicación interpretada insegura y explicitar revisión; decidir después bandeja no operativa si se exige cero tareas | Mantener automatismo actual o ampliar bandeja/RPC ahora. No suponer que ambos tienen las mismas consecuencias. |
| D2 fidelidad/identidad | Reconciliador versionado con ajuste humano dominante y conflicto explícito | Solo título/índice/hash de título: A02/A03/A06 lo refutan. Extender también la tabla V8-9. |
| D3 offline | Persistir ajustes y fase antes de habilitar corrección previa, compatible con capturas antiguas | Mantener descarte decidido y diferir/restringir la pregunta previa. Aprobar la excepción de V8-5, no inventarla. |
| D4 segmentación/roles/rectificación | Candidata aditiva con evidencia por acción, destinatario propuesto y aclaración mínima | Parches globales por regex sin anclas o reemplazo arquitectónico total. Límite explícito, sin colapsar once a una. |
| D5 dinero/tiempo/revisión | Conservar atributos reconocidos en borrador y distinguir persistencia; revisar por_revisar ante hora crítica | Forzar hora sin fecha, crear fechas ficticias o prometer monto persistido/pago realizado. |
| D6 evaluación | Sidecar semántico humano pre-sellado y protocolo adicional separado; conservar los 50 oficiales y umbrales | Meter 60 sintéticos al examen, reducir puertas o cambiar adjudicación después del sellado. |
| D7 olvido/privacidad | Definir pistas frente a apodos, revocación y contexto incompleto con caché invalidada | Afirmar que olvidar_pistas borra alias o que local implica audio sin red. |
| D8 gobierno/alcance | Formalizar V8-4.1 como propuesta y eventual implementación acotada, lista exacta de archivos/huellas; reparar matriz histórica con evidencia del acta | Acreditar esta propuesta, integrar PR #12 automáticamente o ejecutar V8-5 antes de sus puertas. |

## Reversión y condición de entrega

Solo documentación, fixtures y runner independientes en esta rama; draft PR hacia fase-4, **sin fusión**. Revertir el commit documental o cerrar el borrador; no hay motor, datos, permisos, variables, despliegue de producción ni migración que revertir. Los borradores/candidatas futuras necesitan su propia versión, CI y rollback antes de integrar.

Se entrega al auditor al terminar la batería y el arnés; no se espera la prueba física para redactar, pero se mantiene como puerta de V8-4 y no se implementa V8-5. Cualquier supuesto de las decisiones D1–D8 sigue pendiente hasta dictamen escrito. [Continuidad detallada](PLAN-OPTIMIZADO-V8-CONTINUIDAD.md).
