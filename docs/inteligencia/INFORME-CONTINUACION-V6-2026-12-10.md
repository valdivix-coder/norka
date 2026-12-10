# Informe de continuación oficial V6 · 10-dic-2026

## Estado y alcance

P3 terminado. Corrida única de continuación: success. No se acredita A2, no se modifica el 19 %, no se pide aprobar fase 2 y no se abre fase 3: revisión del auditor pendiente sobre los tres casos nuevos.

- Autorizaciones literales recibidas el 10-dic en el chat y registradas en la adenda del acta: integración de claude/cierre-fase2, continuación de los pendientes y aceptación independiente de V3 (mediana 6,3 s) aunque no se registró la duración de las frases.
- P1 verificado: fase-2 ya coincidía exactamente con claude/cierre-fase2 en 86a7d31; base 9fa6ccf conservada. No se repitió integración ni se hizo fusión. Arnés 48456229049 y navegador 48456229100 success; Vercel dpl_DUZQfkBeivYhpud7cXiuuCs1pf4u READY en gru1.
- Commit de registro de autorizaciones: 141cb7e (arnés local previo aprobado).
- Solicitud en commit propio: 0eb3b9d78381f1a6f80fe55587008b7652a58f20; IDs 48,49,50; original 48411639223; continuacionPrevia=null.
- CI previa de la solicitud: arnés [48457868071](https://github.com/valdivix-coder/norka/actions/runs/48457868071) success. Integración en fase-2 por avance rápido autorizado desde 86a7d31.
- Run de continuación: [48458045341](https://github.com/valdivix-coder/norka/actions/runs/48458045341), intento 1, job 148851067960, success.
- Arnés posterior en fase-2: [48458045339](https://github.com/valdivix-coder/norka/actions/runs/48458045339) success. Arnés local antes de cada commit de preparación: 474/474, 58 archivos.

Piloto verificado tras P2: Vercel dpl_2yxJAr2EVsL4ij9gknouDFQ6wG9W READY, compilación 0eb3b9d78381f1a6f80fe55587008b7652a58f20, región gru1.

## Verificación anterior a las llamadas

El paso «Verificar autorización y huellas idénticas a las del examen 48411639223» terminó success a las 02:38:44 UTC del 10-dic. «Casos pendientes con V6 congelada» comenzó a las 02:38:45 UTC y terminó success a las 02:38:57 UTC. El original se descargó entre ambos pasos. El test verificó su SHA-256 antes de continuar; no se declaró continuación previa.

SHA-256 del JSON original: 5f815f0155c4afbe280bd04f5c8302177030bef81bdbb425635749e97bb03ba3. Huellas combinadas iguales: true.

Modelo gemini-3.5-flash-lite, V6 congelada, individual, semilla 20261208, sin modelos de respaldo. No se modificaron corpus, prompt, validadores, adaptador, contratos, evaluador, flujo ni la solicitud del examen original.

## Líneas literales del registro

Se copian los mensajes completos emitidos por el evaluador, retirando únicamente el prefijo de hora del runner y códigos ANSI. No se copian frases oficiales ni títulos.

```text
PUERTA_FASE2_IA_COMBINADA {"parada":null,"huellasIguales":true,"validas":50,"total":50,"principalNormalizada":47,"principalBruta":46,"camposInventados":1,"camposBrutosDiscrepantes":2,"fallidas":0,"noEjecutadas":0,"meta":"50 válidas, principalNormalizada>=45 y 0 datos inventados tras revisión del auditor"}
CASO_NUEVO {"id":48,"principal":{"bruta":true,"norm":true},"globales":{"bruta":0,"norm":0},"ajustes":[],"bruta":[{"tipo":"nota","persona_a_cargo":"El hogar","ambito":"Compras","dirigida_a":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null}],"normalizada":[{"tipo":"nota","persona_a_cargo":"El hogar","ambito":"Compras","dirigida_a":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null}]}
CASO_NUEVO {"id":49,"principal":{"bruta":true,"norm":true},"globales":{"bruta":0,"norm":0},"ajustes":[],"bruta":[{"tipo":"tarea","persona_a_cargo":null,"ambito":"Pagos y finanzas","dirigida_a":null,"plazo_fecha":"2026-12-05","plazo_hora":null,"recurrencia":null}],"normalizada":[{"tipo":"tarea","persona_a_cargo":null,"ambito":"Pagos y finanzas","dirigida_a":null,"plazo_fecha":"2026-12-05","plazo_hora":null,"recurrencia":null}]}
CASO_NUEVO {"id":50,"principal":{"bruta":true,"norm":true},"globales":{"bruta":0,"norm":0},"ajustes":[],"bruta":[{"tipo":"tarea","persona_a_cargo":null,"ambito":"Colegio","dirigida_a":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null}],"normalizada":[{"tipo":"tarea","persona_a_cargo":null,"ambito":"Colegio","dirigida_a":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null}]}
```

## Solicitudes, fallos y combinación

- Esta continuación: **3 solicitudes, 3 respuestas válidas, 3 aciertos principales y estrictos, tanto brutos como normalizados**. Sin reintentos ni causas de fallo registradas en esta corrida. parada=null.
- Automáticamente, camposInventados=0 y discrepancias brutas=0 en los tres casos nuevos. Esto no reemplaza su revisión humana por el auditor.
- Resultado combinado: 50/50 válidas, principalNormalizada=47 (94 %), principalBruta=46 (92 %), fallidas=0, noEjecutadas=0.
- La señal automática combinada camposInventados=1 se conserva: es la histórica del caso 11, ya clasificada por el auditor como error de ámbito y no invención. No se recalifica ningún caso ni se cambia el cómputo.
- Las 52 solicitudes del acumulado son 49 del original más 3 nuevas. El historial combinado conserva el HTTP 503 y el timeout del original; no son fallos de esta continuación.
- El código conserva la primera respuesta válida de cada caso y bloquea pedir IDs ya válidos. No se repiten los 47 casos anteriores.
- No hay respaldo, adopción de versión, cambio del presupuesto o acceso a datos reales.

## Custodia

- [Artefacto continuacion-v6-oficial](https://github.com/valdivix-coder/norka/actions/runs/48458045341/artifacts/16360306061), id 16360306061, 1469 bytes; retención configurada 90 días.
- Descargado mediante conector GitHub. ZIP SHA-256 aadebd0c89299c3c461cd39face3a4af9314b24a9801cddebab2c9dbdf07f20b.
- Copia JSON fuera del repositorio: /workspace/remo-continuacion-v6-evidencia/salida-continuacion-v6.json.
- La evidencia anterior se conserva; el reporte no incorpora el corpus ni las frases oficiales.

## Entrega S-1 y punto de parada

El auditor debe revisar los campos categóricos de CASO_NUEVO, emitir el dictamen de A2 y completar su propuesta del acta. La aceptación literal de voz ya está en el acta; no requiere otra tanda. La cifra 94 % describe el evaluador, no una acreditación hecha por el ejecutor.

Se detiene aquí conforme al encargo del auditor. No se relanza, no se vuelve a consultar ningún caso ni se solicita «apruebo la fase 2» desde esta entrega. La revisión final de tareas 2.1 a 2.7 y de la propuesta de aprobación corresponde al expediente antes de la aprobación; no se presume completada por este informe.

Vuelta atrás: corregir este informe mediante adenda si es necesario. No borrar, restaurar o modificar las solicitudes disparadoras.

