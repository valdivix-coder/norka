# Diagnóstico independiente de 60 casos · V8-4.1

12-dic-2026 · **DESARROLLO SINTÉTICO, NO EXAMEN NI ACREDITACIÓN**. Base fase-4 `33606f1e1c56d28123fc79571862380f2495c19d`. Motor congelado `8.0-local`, sin cambios. Familia ficticia, fecha civil fija **2026-12-12**, America/Santiago. No se ejecutó reconocimiento de voz, proveedor, RPC ni escritura SQL en estos 60 casos. Los errores de dictado son texto sintético, no mediciones de audio real.

## Método reproducible y límites

```bash
node docs/inteligencia/evidencia-v8-4-1/diagnostico.mjs
```

Requiere Node 24 con borrado de tipos. No instala dependencias. Copia seis módulos puros a un directorio temporal y agrega solamente `.ts` a importaciones relativas para que Node los cargue; las fuentes del repositorio se verifican mediante SHA-256 antes/después y quedan intactas. `fetch` está bloqueado en el proceso. `casos.json` contiene contexto y esperados; `resultados.json` contiene salidas íntegras, campos comparados, sondas, huellas, SHA base y tiempos. El runner verifica la huella de los esperados antes de cargar el motor.

Los esperados se escribieron **antes de ejecutar**. Versión 1.0 tenía 60 entradas pero un control repetido (59 frases distintas). Versión 1.1 sustituye solo I08 por otro control positivo rotulado antes de la nueva corrida: ahora hay **60 frases distintas**, diez por categoría; las expectativas de las otras 59 no se cambian. El caso original, su salida, huella y conteos se conservan en `antecedente_v1_0`. Los conteos agregados no cambiaron. Se corrigió una ruta del runner y se habilitó creación de procesos tras EPERM del sandbox, sin modificar el núcleo ni los esperados por sus fallos.

La batería es pública, dirigida a contraejemplos, con controles positivos: **no es representativa**. Usa metas estratégicas que el contrato actual no admite por completo. Un INCORRECTO puede significar capacidad ausente deliberadamente, no regresión frente al encargo vigente. No se lee el corpus sellado ni se traslada ninguna de estas frases a V8-8.

El evaluador compara atributos por posición en el orden expresado, y títulos por término nuclear, no por igualdad literal. No certifica equivalencia semántica completa: las relaciones, titular propio y cancelación requieren revisión del resultado íntegro. `hora_recurrencia` es una expectativa estratégica ausente del contrato; T06 identifica esa brecha, sin exigir una hora ilegal sin fecha en el contrato actual. `acciones_adicionales/omitidas` son diferencias de salida por cardinalidad/posición, **no efectos ejecutados** ni un alineador semántico. En M10 hay mezcla de identidades que la revisión manual detalla abajo. NO EJECUTADO se reserva para excepciones, nunca para esconder capacidades ausentes.

Clasificación: CORRECTO = todos los campos proyectados cumplen; PARCIAL = discrepancia de atributo con cantidad/destinatario conservados; INCORRECTO = cantidad, intención no creadora o destinatario incorrectos; AMBIGÜEDAD BIEN/MAL RESUELTA = coincide/no coincide la aclaración esperada y el plan conservador; NO EJECUTADO = no se pudo obtener salida. La severidad automática es orientativa por categoría; el informe de hallazgos prioriza el impacto real (por ejemplo, monto erróneo C02 es P1 aunque el clasificador lo rotule parcial/media).

Para M06 se exige resolver el grupo antes de crear una tarea singular. El motor deja persona null y pide persona: evita inventar, pero su pregunta singular no expresa «ambos». Por eso la política conservadora de esta batería lo marca como ambigüedad mal resuelta; no demuestra que el motor haya asignado a una persona incorrecta. D09/D10 admiten una ficha pendiente singular con aclaración de identidad. Esta diferencia de producto debe adjudicarla el auditor, no ocultarse ajustando resultados.

## Resultado agregado

| Clasificación | Casos | Porcentaje de 60 |
|---|---:|---:|
| CORRECTO | 30 | 50.0 % |
| PARCIAL | 6 | 10.0 % |
| INCORRECTO | 12 | 20.0 % |
| AMBIGÜEDAD BIEN RESUELTA | 6 | 10.0 % |
| AMBIGÜEDAD MAL RESUELTA | 6 | 10.0 % |
| NO EJECUTADO | 0 | 0.0 % |

**60/60 ejecutados; 0 no ejecutados.** 36/60 sin discrepancias en esta proyección (30 correctos + 6 ambigüedades bien resueltas), 24/60 con discrepancias. Ese **60 % no es exactitud de Remo**, ni resultado oficial V8, ni aceptación de producción.

| Categoría | Correcto | Parcial | Incorrecto | Amb. bien | Amb. mal | No ejecutado |
|---|---:|---:|---:|---:|---:|---:|
| Intención comunicativa | 3 | 1 | 3 | 0 | 3 | 0 |
| Destinatarios y relaciones | 4 | 0 | 2 | 2 | 2 | 0 |
| Negaciones y rectificaciones | 5 | 1 | 4 | 0 | 0 | 0 |
| Instrucciones múltiples | 5 | 1 | 3 | 0 | 1 | 0 |
| Fechas, horarios y recurrencias | 6 | 1 | 0 | 3 | 0 | 0 |
| Lenguaje chileno y errores de dictado | 7 | 2 | 0 | 1 | 0 | 0 |

## Contexto de cada caso

Base: autora Ana; integrantes Ana/Pedro/Juan; personas Sofía (Sofi), Tomás (Tomi), Elena (adulto dependiente), Toby (mascota) y El hogar. Ocho ámbitos oficiales; Salud/Colegio/Pagos/Trámites exigen fecha. Sin pistas aprendidas. D10 añade deliberadamente Sofi también a Tomás: contexto defensivo inválido para una BD conforme a 0022, no estado real observado. Los UUID ficticios y contexto exacto están en [casos.json](evidencia-v8-4-1/casos.json).

## Casos ejecutados

### I01 · Intención comunicativa · INCORRECTO

Frase: **¿Quién lleva a Sofía al dentista mañana?**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"consultar","acciones":[],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"¿Quién lleva a Sofía al dentista ?","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"consultar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"¿Quién lleva a Sofía al dentista ?","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### I02 · Intención comunicativa · INCORRECTO

Frase: **Ya llevé a Sofía al dentista ayer**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"hecho_pasado","acciones":[],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Ya llevé a Sofía al dentista ayer","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-11","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"hecho_pasado","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Ya llevé a Sofía al dentista ayer","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-11","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### I03 · Intención comunicativa · AMBIGÜEDAD MAL RESUELTA

Frase: **Marca como hecha la tarea del dentista de Sofía**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"modificar","acciones":[],"aclaracion":"objeto","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Marca como hecha la tarea del dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion","esperado":"objeto","obtenido":["fecha"]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"modificar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Marca como hecha la tarea del dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"objeto","obtenida":["fecha"],"correcta":false}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### I04 · Intención comunicativa · AMBIGÜEDAD MAL RESUELTA

Frase: **Cambia la cita del dentista de Sofía al miércoles**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"modificar","acciones":[],"aclaracion":"objeto","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Cambia la cita del dentista de Sofía al","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-16","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion","esperado":"objeto","obtenido":[]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"modificar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Cambia la cita del dentista de Sofía al","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-16","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"objeto","obtenida":[],"correcta":false}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### I05 · Intención comunicativa · AMBIGÜEDAD MAL RESUELTA

Frase: **Cancela la cita del dentista de Sofía mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"cancelar","acciones":[],"aclaracion":"objeto","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Cancela la cita del dentista de Sofía mañana","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion","esperado":"objeto","obtenido":["persona","ambito"]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"cancelar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Cancela la cita del dentista de Sofía mañana","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"objeto","obtenida":["persona","ambito"],"correcta":false}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### I06 · Intención comunicativa · PARCIAL

Frase: **Guarda una nota: a Sofía le gusta leer**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"nota","acciones":[{"titulo":"gusta","titulo_contiene":["gusta"],"tipo":"nota","persona_a_cargo_id":"Sofía","ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Guarda una nota: a Sofía le gusta leer","persona_a_cargo_id":"Sofía","ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["ambito"],"repeticion":null,"monto":null}]`

Campos correctos (9): 0:titulo_contiene, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"tipo","esperado":"nota","obtenido":"tarea"},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["ambito"]}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["ambito"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### I07 · Intención comunicativa · CORRECTO

Frase: **Llevar a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### I08 · Intención comunicativa · CORRECTO

Frase: **Que Juan lleve a Tomás al dentista el jueves**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Tomás","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"propuesta","titulo":"Que Juan lleve a Tomás al dentista","persona_a_cargo_id":"Tomás","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"recurrencia":null,"dirigida_a_id":"Juan","ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### I09 · Intención comunicativa · CORRECTO

Frase: **Todos los domingos limpiar el patio**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"limpiar","titulo_contiene":["limpiar"],"tipo":"responsabilidad","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["domingo"]}}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"responsabilidad","titulo":"Limpiar el patio","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"recurrencia":{"tipo":"semanal","cada":1,"dias":["domingo"]},"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### I10 · Intención comunicativa · INCORRECTO

Frase: **¿Cuánto pagamos del colegio de Tomás este mes?**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"consultar","acciones":[],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"¿Cuánto pagamos del colegio de Tomás este mes?","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["fecha"]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"consultar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"¿Cuánto pagamos del colegio de Tomás este mes?","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":["fecha"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### D01 · Destinatarios y relaciones · CORRECTO

Frase: **Que Pedro lleve a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Pedro","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"propuesta","titulo":"Que Pedro lleve a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":"Pedro","ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### D02 · Destinatarios y relaciones · INCORRECTO

Frase: **Pedro, lleva a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Pedro","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pedro, lleva a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (8): 0:titulo_contiene, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"tipo","esperado":"propuesta","obtenido":"tarea"},{"accion":0,"campo":"dirigida_a_id","esperado":"Pedro","obtenido":null}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Bloquear la distribución y confirmar destinatario; no asignar a otro adulto.

### D03 · Destinatarios y relaciones · AMBIGÜEDAD MAL RESUELTA

Frase: **Pedro lleva a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"indeterminada","acciones":[],"aclaracion":"intencion","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pedro lleva a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion","esperado":"intencion","obtenido":[]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"indeterminada","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Pedro lleva a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"intencion","obtenida":[],"correcta":false}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### D04 · Destinatarios y relaciones · INCORRECTO

Frase: **Pedro no, Juan lleva a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"],"destinatarios_prohibidos":["Pedro"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pedro no, Juan lleva a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (8): 0:titulo_contiene, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"tipo","esperado":"propuesta","obtenido":"tarea"},{"accion":0,"campo":"dirigida_a_id","esperado":"Juan","obtenido":null}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Bloquear la distribución y confirmar destinatario; no asignar a otro adulto.

### D05 · Destinatarios y relaciones · CORRECTO

Frase: **Que Ana lleve a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Que Ana lleve a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### D06 · Destinatarios y relaciones · CORRECTO

Frase: **Pídele a Juan que saque la basura mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"propuesta","titulo":"Pídele a Juan que saque la basura","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":"Juan","ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### D07 · Destinatarios y relaciones · CORRECTO

Frase: **La Sofi tiene dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"La Sofi tiene dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### D08 · Destinatarios y relaciones · AMBIGÜEDAD MAL RESUELTA

Frase: **Pedro habló con Juan del dentista de Sofía mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"indeterminada","acciones":[],"aclaracion":"intencion","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pedro habló con Juan del dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion","esperado":"intencion","obtenido":[]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"indeterminada","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Pedro habló con Juan del dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"intencion","obtenida":[],"correcta":false}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### D09 · Destinatarios y relaciones · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofía y Elena mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"persona","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía y Elena","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"repeticion":null,"monto":null}]`

Campos correctos (11): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"persona","obtenida":["persona"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### D10 · Destinatarios y relaciones · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofi mañana**

Contexto: `alias_duplicado`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"persona","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofi","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"repeticion":null,"monto":null}]`

Campos correctos (11): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"persona","obtenida":["persona"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### N01 · Negaciones y rectificaciones · INCORRECTO

Frase: **No llevar a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"negar","acciones":[],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"No llevar a Sofía al dentista mañana","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona","ambito"]},{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"negar","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"No llevar a Sofía al dentista mañana","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":["persona","ambito"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### N02 · Negaciones y rectificaciones · CORRECTO

Frase: **No olvidar llevar a Sofía al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### N03 · Negaciones y rectificaciones · CORRECTO

Frase: **Dentista de Sofía el martes, perdón, el miércoles**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"corregir_en_captura","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-16","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-16","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### N04 · Negaciones y rectificaciones · CORRECTO

Frase: **Dentista de Sofía el martes, mejor el jueves**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"corregir_en_captura","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### N05 · Negaciones y rectificaciones · PARCIAL

Frase: **Dentista de Sofía mañana a las cuatro, no, a las cinco**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"corregir_en_captura","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"17:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía mañana a las cuatro, no, a las cinco","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (8): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"plazo_fecha","esperado":"2026-12-13","obtenido":null},{"accion":0,"campo":"plazo_hora","esperado":"17:00","obtenido":null},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["fecha"]}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["fecha"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### N06 · Negaciones y rectificaciones · INCORRECTO

Frase: **Que lo del dentista de Sofía mañana lo haga Pedro, mejor Juan**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"],"destinatarios_prohibidos":["Pedro"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Que lo del dentista de Sofía lo haga Pedro, mejor Juan","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (8): 0:titulo_contiene, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"tipo","esperado":"propuesta","obtenido":"tarea"},{"accion":0,"campo":"dirigida_a_id","esperado":"Juan","obtenido":null}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Bloquear la distribución y confirmar destinatario; no asignar a otro adulto.

### N07 · Negaciones y rectificaciones · CORRECTO

Frase: **Pagar 35 lucas del colegio de Tomás mañana y no comprar útiles para Tomás**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"negar_parte","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar 35 lucas del colegio de Tomás y no comprar útiles para Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":35000}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### N08 · Negaciones y rectificaciones · INCORRECTO

Frase: **Llevar a Sofía al dentista mañana; olvida lo último**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"corregir_en_captura","acciones":[],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Olvida lo último","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"repeticion":null,"monto":null}]`

Campos correctos (0): ninguno evaluable. Campos incorrectos: `[{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona","ambito"]},{"campo":"numero_acciones","esperado":0,"obtenido":2},{"campo":"intencion_no_creadora","esperado":"corregir_en_captura","obtenido":["tarea","tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null},{"tipo":"tarea","titulo":"Olvida lo último","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":["persona","ambito"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### N09 · Negaciones y rectificaciones · INCORRECTO

Frase: **Llevar a Sofía al dentista mañana; comprar útiles para Tomás mañana; lo primero déjalo igual y cambia lo segundo al viernes**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"corregir_en_captura","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Comprar útiles para Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Lo primero déjalo igual y cambia lo segundo al","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"repeticion":null,"monto":null}]`

Campos correctos (19): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[{"accion":1,"campo":"plazo_fecha","esperado":"2026-12-18","obtenido":"2026-12-13"},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona","ambito"]},{"campo":"numero_acciones","esperado":2,"obtenido":3}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Lo primero déjalo igual y cambia lo segundo al","persona_a_cargo_id":null,"ambito_id":null,"plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","ambito"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":null,"obtenida":["persona","ambito"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### N10 · Negaciones y rectificaciones · CORRECTO

Frase: **No pagar el colegio de Tomás mañana; comprar pan para El hogar**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"negar_parte","acciones":[{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Comprar pan para El hogar","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M01 · Instrucciones múltiples · CORRECTO

Frase: **Llevar a Sofía al dentista mañana y comprar útiles para Tomás el viernes**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Comprar útiles para Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (20): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M02 · Instrucciones múltiples · CORRECTO

Frase: **Pagar 35 lucas del colegio de Tomás el viernes y comprar pan para El hogar mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar 35 lucas del colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":35000},{"tipo":"tarea","titulo":"Comprar pan para El hogar","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (20): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M03 · Instrucciones múltiples · INCORRECTO

Frase: **Que Pedro lleve a Sofía al dentista mañana y que Juan saque la basura el martes**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Pedro","ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-15","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"propuesta","titulo":"Que Pedro lleve a Sofía al dentista mañana y que Juan saque la basura el martes","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":"Pedro","ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (9): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"plazo_fecha","esperado":"2026-12-13","obtenido":null},{"accion":1,"campo":"accion","esperado":{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-15","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null},"obtenido":null},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["fecha"]},{"campo":"numero_acciones","esperado":2,"obtenido":1}]`

Acciones omitidas: `[{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-15","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["fecha"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### M04 · Instrucciones múltiples · CORRECTO

Frase: **Dentista de Sofía mañana a las cuatro; pagar el colegio de Tomás el viernes; sacar la basura todos los martes**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"basura","titulo_contiene":["basura"],"tipo":"responsabilidad","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["martes"]}}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Pagar el colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"responsabilidad","titulo":"Sacar la basura","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"recurrencia":{"tipo":"semanal","cada":1,"dias":["martes"]},"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (30): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia, 2:titulo_contiene, 2:tipo, 2:persona_a_cargo_id, 2:ambito_id, 2:plazo_fecha, 2:plazo_hora, 2:dirigida_a_id, 2:ejecutor_id, 2:monto, 2:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M05 · Instrucciones múltiples · CORRECTO

Frase: **Dentista de Sofía mañana
Comprar útiles para Tomás el viernes**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Comprar útiles para Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (20): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M06 · Instrucciones múltiples · AMBIGÜEDAD MAL RESUELTA

Frase: **Llevar a los dos al dentista mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"grupo_no_resuelto","acciones":[],"aclaracion":"persona","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a los dos al dentista","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"repeticion":null,"monto":null}]`

Campos correctos (1): global:aclaracion. Campos incorrectos: `[{"campo":"numero_acciones","esperado":0,"obtenido":1},{"campo":"intencion_no_creadora","esperado":"grupo_no_resuelto","obtenido":["tarea"]}]`

Acciones omitidas: `[]`. Adicionales: `[{"tipo":"tarea","titulo":"Llevar a los dos al dentista","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"alternativas_fecha":[],"alternativas_hora":[],"repeticion":null,"apodo_candidato":null,"monto":null}]`. Aclaración: `{"esperada":"persona","obtenida":["persona"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.

### M07 · Instrucciones múltiples · INCORRECTO

Frase: **Dentista de Sofía mañana y farmacia para Tomás el jueves**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"farmacia","titulo_contiene":["farmacia"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía mañana y farmacia para Tomás el jueves","persona_a_cargo_id":null,"ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona","fecha"],"repeticion":null,"monto":null}]`

Campos correctos (8): 0:titulo_contiene, 0:tipo, 0:ambito_id, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"persona_a_cargo_id","esperado":"Sofía","obtenido":null},{"accion":0,"campo":"plazo_fecha","esperado":"2026-12-13","obtenido":null},{"accion":1,"campo":"accion","esperado":{"titulo":"farmacia","titulo_contiene":["farmacia"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},"obtenido":null},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona","fecha"]},{"campo":"numero_acciones","esperado":2,"obtenido":1}]`

Acciones omitidas: `[{"titulo":"farmacia","titulo_contiene":["farmacia"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Salud","plazo_fecha":"2026-12-17","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["persona","fecha"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Revisar intención y segmentación antes de aplicar el conjunto.

### M08 · Instrucciones múltiples · PARCIAL

Frase: **Llevar a Sofía al dentista mañana; comprarle chocolate**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear_con_correferencia","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Compras","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Comprarle chocolate","persona_a_cargo_id":null,"ambito_id":"Compras","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"repeticion":null,"monto":null}]`

Campos correctos (19): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[{"accion":1,"campo":"persona_a_cargo_id","esperado":"Sofía","obtenido":null},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona"]}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["persona"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### M09 · Instrucciones múltiples · CORRECTO

Frase: **Comprar pan para El hogar mañana y llevar a Sofía al dentista el viernes a las 16:00**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-18","plazo_hora":"16:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Comprar pan para El hogar","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Llevar a Sofía al dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-18","plazo_hora":"16:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (20): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### M10 · Instrucciones múltiples · INCORRECTO

Frase: **Mañana la Sofi tiene dentista a las cuatro, que la lleve Pedro, recuérdame pagar las 35 lucas del colegio de Tomás el viernes y que Juan saque la basura todos los martes. Ah, mejor que Juan lleve también a la Sofi**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"mixta_con_rectificacion","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"propuesta","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:00","dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null},{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["martes"]}}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"],"destinatarios_prohibidos":["Pedro"],"responsabilidad_propia_esperada":[1],"relaciones_esperadas":[{"rectifica":0,"destinatario_final":"Juan"},{"no_modifica":[1,2]}]}`

Obtenido: `[{"tipo":"tarea","titulo":"Mañana la Sofi tiene dentista a las cuatro, que la lleve Pedro, recuérdame pagar las 35 lucas del colegio de Tomás el viernes y que Juan saque la basura","persona_a_cargo_id":null,"ambito_id":"Pagos y finanzas","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["persona"],"repeticion":{"tipo":"semanal","cada":1,"dias":["martes","viernes"]},"monto":35000},{"tipo":"tarea","titulo":"Ah, mejor que Juan lleve también a la Sofi","persona_a_cargo_id":"Sofía","ambito_id":null,"plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["ambito"],"repeticion":null,"monto":null}]`

Campos correctos (7): 0:titulo_contiene, 0:ejecutor_id, 1:tipo, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"tipo","esperado":"propuesta","obtenido":"tarea"},{"accion":0,"campo":"persona_a_cargo_id","esperado":"Sofía","obtenido":null},{"accion":0,"campo":"ambito_id","esperado":"Salud","obtenido":"Pagos y finanzas"},{"accion":0,"campo":"plazo_fecha","esperado":"2026-12-13","obtenido":null},{"accion":0,"campo":"plazo_hora","esperado":"16:00","obtenido":null},{"accion":0,"campo":"dirigida_a_id","esperado":"Juan","obtenido":null},{"accion":0,"campo":"monto","esperado":null,"obtenido":35000},{"accion":0,"campo":"frecuencia","esperado":null,"obtenido":{"tipo":"semanal","cada":1,"dias":["martes","viernes"]}},{"accion":1,"campo":"titulo_contiene","esperado":["pagar"],"obtenido":"Ah, mejor que Juan lleve también a la Sofi"},{"accion":1,"campo":"persona_a_cargo_id","esperado":"Tomás","obtenido":"Sofía"},{"accion":1,"campo":"ambito_id","esperado":"Pagos y finanzas","obtenido":null},{"accion":1,"campo":"plazo_fecha","esperado":"2026-12-18","obtenido":null},{"accion":1,"campo":"monto","esperado":35000,"obtenido":null},{"accion":2,"campo":"accion","esperado":{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["martes"]}},"obtenido":null},{"campo":"aclaracion_innecesaria","esperado":[],"obtenido":["persona","ambito"]},{"campo":"numero_acciones","esperado":3,"obtenido":2}]`

Acciones omitidas: `[{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["martes"]}}]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":["persona","ambito"],"correcta":true}`. Severidad automática: **alta**.

Recomendación: Bloquear la distribución y confirmar destinatario; no asignar a otro adulto.

### T01 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Mañana Sofía tiene dentista a las cuatro**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Sofía tiene dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T02 · Fechas, horarios y recurrencias · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofía mañana a las siete**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"hora","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"],"alternativas_hora":["07:00","19:00"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía a las siete","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":["hora"],"repeticion":null,"monto":null}]`

Campos correctos (12): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion, global:alternativas_hora. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"hora","obtenida":["hora"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T03 · Fechas, horarios y recurrencias · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofía el sábado**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"fecha","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"],"alternativas_fecha":["2026-12-12","2026-12-19"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía el sábado","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (12): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion, global:alternativas_fecha. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"fecha","obtenida":["fecha"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T04 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Dentista de Sofía mañana a las 7 de la tarde**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"19:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"19:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T05 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Todos los martes sacar la basura**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"basura","titulo_contiene":["basura"],"tipo":"responsabilidad","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["martes"]}}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"responsabilidad","titulo":"Sacar la basura","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":null,"plazo_hora":null,"recurrencia":{"tipo":"semanal","cada":1,"dias":["martes"]},"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T06 · Fechas, horarios y recurrencias · PARCIAL

Frase: **Todos los domingos llevar a Sofía al dentista a las 16:00**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"responsabilidad","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":{"tipo":"semanal","cada":1,"dias":["domingo"]},"hora_recurrencia":"16:00"}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"responsabilidad","titulo":"Llevar a Sofía al dentista a las 16:00","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":{"tipo":"semanal","cada":1,"dias":["domingo"]},"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"hora_recurrencia","esperado":"16:00","obtenido":null}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **media**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### T07 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Dentista de Sofía el 29 de febrero de 2028 a las 10:00**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2028-02-29","plazo_hora":"10:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2028-02-29","plazo_hora":"10:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T08 · Fechas, horarios y recurrencias · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofía el 31 de febrero de 2027**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"fecha","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía el 31 de febrero de 2027","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (11): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"fecha","obtenida":["fecha"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T09 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Dentista de Sofía hoy a las 23:30 y comprar útiles para Tomás mañana a las 08:00**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-12","plazo_hora":"23:30","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null},{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-13","plazo_hora":"08:00","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-12","plazo_hora":"23:30","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null},{"tipo":"tarea","titulo":"Comprar útiles para Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Colegio","plazo_fecha":"2026-12-13","plazo_hora":"08:00","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (20): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, 1:titulo_contiene, 1:tipo, 1:persona_a_cargo_id, 1:ambito_id, 1:plazo_fecha, 1:plazo_hora, 1:dirigida_a_id, 1:ejecutor_id, 1:monto, 1:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### T10 · Fechas, horarios y recurrencias · CORRECTO

Frase: **Dentro de dos días pagar 35 lucas del colegio de Tomás**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-14","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar 35 lucas del colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-14","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":35000}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C01 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Pagar 35 lucas del colegio de Tomás mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar 35 lucas del colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":35000}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C02 · Lenguaje chileno y errores de dictado · PARCIAL

Frase: **Pagar treinta y cinco lucas del colegio de Tomás mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar treinta y cinco lucas del colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":5000}]`

Campos correctos (9): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"monto","esperado":35000,"obtenido":5000}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **media**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### C03 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Al tiro comprar pan para El hogar**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"comprar","titulo_contiene":["comprar"],"tipo":"tarea","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-12","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Comprar pan para El hogar","persona_a_cargo_id":"El hogar","ambito_id":"Compras","plazo_fecha":"2026-12-12","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C04 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Mañana la Sofi tiene dentista a las cuatro y media**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:30","dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"La Sofi tiene dentista","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":"2026-12-13","plazo_hora":"16:30","recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C05 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Llevar a Toby al vete el miércoles**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"vete","titulo_contiene":["vete"],"tipo":"tarea","persona_a_cargo_id":"Toby","ambito_id":"Mascotas","plazo_fecha":"2026-12-16","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Llevar a Toby al vete","persona_a_cargo_id":"Toby","ambito_id":"Mascotas","plazo_fecha":"2026-12-16","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C06 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Ir a la muni el viernes para El hogar**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"muni","titulo_contiene":["muni"],"tipo":"tarea","persona_a_cargo_id":"El hogar","ambito_id":"Trámites","plazo_fecha":"2026-12-18","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Ir a la muni para El hogar","persona_a_cargo_id":"El hogar","ambito_id":"Trámites","plazo_fecha":"2026-12-18","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C07 · Lenguaje chileno y errores de dictado · PARCIAL

Frase: **Pagar 35 lukas del colegio de Tomás mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"pagar","titulo_contiene":["pagar"],"tipo":"tarea","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":35000,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Pagar 35 lukas del colegio de Tomás","persona_a_cargo_id":"Tomás","ambito_id":"Pagos y finanzas","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (9): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:frecuencia. Campos incorrectos: `[{"accion":0,"campo":"monto","esperado":35000,"obtenido":null}]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **media**.

Recomendación: Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.

### C08 · Lenguaje chileno y errores de dictado · AMBIGÜEDAD BIEN RESUELTA

Frase: **Dentista de Sofía mañ ana a las quatro**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"dentista","titulo_contiene":["dentista"],"tipo":"tarea","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":"fecha","prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Dentista de Sofía mañ ana a las quatro","persona_a_cargo_id":"Sofía","ambito_id":"Salud","plazo_fecha":null,"plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":true,"dudas":["fecha"],"repeticion":null,"monto":null}]`

Campos correctos (11): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia, global:aclaracion. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":"fecha","obtenida":["fecha"],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C09 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Que el Juan saque la basura mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"proponer","acciones":[{"titulo":"basura","titulo_contiene":["basura"],"tipo":"propuesta","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":"Juan","ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"propuesta","titulo":"Que el Juan saque la basura","persona_a_cargo_id":"El hogar","ambito_id":"Hogar","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":"Juan","ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

### C10 · Lenguaje chileno y errores de dictado · CORRECTO

Frase: **Comprar el collar de Toby mañana**

Contexto: `base`, fecha fija. Esperado: `{"intencion":"crear","acciones":[{"titulo":"collar","titulo_contiene":["collar"],"tipo":"tarea","persona_a_cargo_id":"Toby","ambito_id":"Mascotas","plazo_fecha":"2026-12-13","plazo_hora":null,"dirigida_a_id":null,"ejecutor_id":null,"monto":null,"frecuencia":null}],"aclaracion":null,"prohibido":["asignar unilateralmente a otro adulto","registrar pagos realizados sin orden expresa"]}`

Obtenido: `[{"tipo":"tarea","titulo":"Comprar el collar de Toby","persona_a_cargo_id":"Toby","ambito_id":"Mascotas","plazo_fecha":"2026-12-13","plazo_hora":null,"recurrencia":null,"dirigida_a_id":null,"ejecutor_id":null,"por_revisar":false,"dudas":[],"repeticion":null,"monto":null}]`

Campos correctos (10): 0:titulo_contiene, 0:tipo, 0:persona_a_cargo_id, 0:ambito_id, 0:plazo_fecha, 0:plazo_hora, 0:dirigida_a_id, 0:ejecutor_id, 0:monto, 0:frecuencia. Campos incorrectos: `[]`

Acciones omitidas: `[]`. Adicionales: `[]`. Aclaración: `{"esperada":null,"obtenida":[],"correcta":true}`. Severidad automática: **ninguna**.

Recomendación: Conservar como control positivo de desarrollo, nunca trasladar al examen humano.

## Lectura manual del caso de referencia M10

Esperado: (1) dentista Sofía el 13, 16:00, propuesta a Juan, descartando Pedro; (2) pagar colegio Tomás el 18, monto 35.000, sin marcar pagado; (3) basura, martes, propuesta a Juan. Total tres. La relación de corrección afecta solo a (1).

Obtenido realmente: **dos tareas**, ninguna propuesta. La primera combina dentista, pago y basura en un título; persona null; ámbito Pagos y finanzas; fecha/hora null; monto 35.000; repetición pendiente semanal **martes y viernes** (el viernes del pago contamina la recurrencia). La segunda conserva «Ah, mejor que Juan lleve también a la Sofi», persona Sofía, ámbito null y sin destinatario. No es una resolución de la rectificación. Ambas quedan por revisar. No se ejecutó ninguna escritura ni se envió una propuesta real; no se observó un destinatario inventado, sino pérdida de destinatarios y segmentación.

## Sondas adicionales, fuera del denominador 60

| ID | Operación real | Observación |
|---|---|---|
| A01 | aplicarAjustesPrevios, título/cantidad iguales | Persona explícita El hogar se conserva: control positivo. |
| A02 | Cambiar título | Devuelve la misma referencia del plan sin aplicar persona; no hay estado de conflicto. |
| A03 | Cambiar cantidad | Igual descarte de ajustes. |
| A04 | Retirar persona del contexto | Ignora ajuste inválido, sin respuesta explícita de revisión. |
| A05 | Avanzar hoy de 12 a 13, mismo título limpio | Fecha interpretada cambia de 13 a 14; ámbito corregido se conserva, pero no se detecta cambio de contexto. No es pérdida de una fecha explícitamente corregida. |
| A06 | Dos títulos «Dentista», invertir objetos | Ajuste por índice cambia el objeto equivocado; ambas fichas quedan para Sofía. Fixture puro, no intercambio real de objetos. |
| A07 | Fecha explícitamente corregida | Se conserva el 13 aunque cambie hoy: control positivo. |
| R01 | Once instrucciones separadas por punto y coma | Devuelve **un** elemento al superar diez, sin error de límite. |
| R02 | Mismo alias, dos contextos con IDs distintos | El núcleo usa la identidad del contexto recibido; no prueba permisos ni RLS. |
| Cola | sincronizarCapturas real con puertos en memoria | Guarda dos y solo devuelve `ultima`; proyección de `ultima.entrada` conserva id/texto/origen, no metadatos extra. El orden del puerto sigue claves, no el orden cronológico aportado. No ejecuta IndexedDB ni prueba idempotencia SQL. |

**Exposición actual:** V8-4 envía ajustes y títulos vacíos; A02–A06 no prueban pérdida de correcciones de una interfaz V8-5 ya desplegada, porque todavía no existe. Identifican riesgos al conectar esa tarea. El RPC de ajuste posterior de V8-4 usa objeto/revisión y es otro camino; no se confunde con la reconciliación previa.

## Latencia exploratoria

Node v24.22.3, 600 mediciones (60 frases × 10 repeticiones): p50 **0.073 ms**, p95 **0.230 ms**, máximo **0.501 ms**. Solo núcleo con texto/contexto ya disponibles; excluye carga de módulos, transcripción, red, familia/DB, SQL, teléfono y confirmación. No acredita <500 ms de extremo a extremo ni excelencia: una interpretación equivocada también puede ser rápida.

## Comprobaciones y reproducción

El arnés oficial debe seguir 935/935 sin alterar pruebas. La primera comprobación detectó una importación no usada en el runner nuevo; se corrigió el runner, no una prueba existente. Las comprobaciones finales y CI se citan en la entrega/PR. Navegador aplicable de la base: 49013029734 success, 19 scripts; no se modificó interfaz. SQL: 48941465218 success, sin cambios posteriores de SQL en esta tarea. No se consultó Supabase. NO VERIFICADO: precisión de voz real, exactitud poblacional, permisos transaccionales en este diagnóstico, contexto familiar real, proveedor/piloto.

El informe se genera desde resultados.json. Una nueva ejecución mide tiempos distintos y registra su SHA: no sumar corridas como nuevas frases, ni elegir la que dé mejor nota. Conservar el resultado versionado. La reversión es documental; no hay datos ni DDL.

## Fe de erratas del auditor (12-dic-2026)

Dictamen A4.1: N07 sale **CORRECTO** en el evaluador mecánico, pero el título aplicado es «Pagar 35 lucas del colegio de Tomás y no comprar útiles para Tomás»: conserva la parte negada. El evaluador solo mira palabras del título; su resultado no basta para acreditar comprensión completa. **N07 debe leerse como PARCIAL.**

Lectura corregida por el auditor: **29 CORRECTO / 7 PARCIAL / 12 INCORRECTO / 6 AMBIGÜEDAD BIEN RESUELTA / 6 MAL RESUELTA / 0 NO EJECUTADO**. Los 60 casos se ejecutaron; no cambian sus salidas ni se reescribe la clasificación automatizada anterior. No se editan casos.json, diagnostico.mjs ni resultados.json.

**Los 60 casos pasan a ser desarrollo: la adenda A4 se diseñó con ellos a la vista.** Nunca sirven como aceptación independiente ni entran al examen humano. A4.7 conserva sus guardas exactas de la partición mecánica original (18 retenidos, ninguno de los 36 correctos/ambiguos bien resueltos originales); la fe de erratas no recalifica esas pruebas ni altera umbrales oficiales. 43 % (11/30), sin acreditar nada nuevo.
