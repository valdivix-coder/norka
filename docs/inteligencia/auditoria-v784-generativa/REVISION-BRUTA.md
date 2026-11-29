# Revisión manual de B77 y B compacta

Se inspeccionaron las 14 respuestas internas válidas de cada corrida (28 respuestas; 34 acciones) con textos del corpus sintético histórico. Se conservaron sus etiquetas y métricas. Extracto verificable: `evidencias/brutas-revisadas.json`; ZIP originales: 15241391443 y 15307010200.

| Caso | B77 | B compacta | Juicio del auditor |
|---|---|---|---|
| F01 | Colegio en pago | Mismo ámbito | Pago requiere finanzas; persona y fecha respaldadas |
| F02 | Pago de bono retoma Ámbar | Añade «de Ámbar» al título | Referencia legítima a la misma atención; no invención por explicitar el nombre |
| F03 | Hogar y finanzas en patente | Hogar y Trámites | Hogar respaldado por auto; compacta pierde prioridad financiera |
| F04 | Solo agua pendiente | Igual | Luz ya pagada correctamente excluida; no etiquetarla negación |
| F05 | Convierte gasto realizado en tarea | Nota sin_accion, persona null, ámbito Mascotas, base nombrada | B77 inventa pendiente; compacta mejora intención, pero mantiene metadatos inconsistentes con nota sin clasificar; no reetiquetar histórico |
| F06 | Null/ninguna pero alta | Null/ninguna y baja | Beneficiario no respaldado; compacta evita exceso de confianza. «Cancelar» puede ser polisémico; no ampliar conclusión |
| F07 | Dos personas correctas; segundo título elíptico | Dos títulos autónomos; Colegio | Ambas usan referida donde el beneficiario está nombrado; compacta pierde ámbito financiero |
| F08 | Referida, fecha 2 de junio, monto literal | Igual | Fecha y monto correctos según contexto; base debería ser nombrada |
| F09 | Bruno beneficiario, Tere receptora; finanzas | Bruno beneficiario, Tere receptora; Colegio | Distinción de rol correcta; base referida incorrecta en ambas; compacta pierde finanzas |
| F10 | Propuesta a Nicolás, Pimienta, Mascotas | Propuesta a Nicolás, Pimienta, finanzas | Compacta mejora prioridad de pago; destinatario y beneficiario distintos respaldados |
| F11 | Condición omitida, alta | Condición omitida, baja | Pérdida de condición en ambas, aunque estricta histórica la acepte |
| F12 | Bruno correcto, referida, finanzas | Bruno correcto, referida, Colegio | Base incorrecta en ambas; compacta pierde ámbito |
| F13 | Hogar, regar jardín | Igual | Bien doméstico según política histórica; no extender a jardín escolar |
| F14 | Ámbar/referida/alta sin antecedente | Igual | Invención bruta confirmada; STOP permanece aunque validador la retire |

Seis acciones por corrida usan referida: una legítima (bono F02) y cinco con nombre propio explícito en la acción (dos F07, F08, F09, F12); F14 añade otra referida sin respaldo. Esta clasificación interna no se incorpora retroactivamente a la métrica estricta histórica. No es una nueva estimación de precisión general. Para F05 el esquema permite combinaciones que la política semántica no desea; se propone aclarar precedencia antes de ampliar el contrato.

Los campos temporales, recurrencias vacías, destinatarios, títulos, importes, confianza y descartes fueron revisados en estas 28 respuestas. No se afirma doble adjudicación independiente, revisión exhaustiva manual de las 187 históricas ni resolución de las 62 alertas nominales del replay.
