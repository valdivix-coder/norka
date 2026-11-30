# Plan de pruebas R2 · v2 (E0.1)

Estado: **propuesta**. Nada de esto autoriza conteos, generación, examen oficial ni fase 3. Cada etapa con proveedor necesita permiso escrito propio, cuota vigente y presupuesto adicional 0.

## 1. Qué ya se hizo offline (no es desempeño generativo)

- Construcción determinista de R2-A/B/C desde la base (`evals/referentes-r2/alternativas.py`).
- Integridad, cuerpos y caracterización de métricas (`evals/referentes-r2/auditoria-r2.eval.ts`, 8 pruebas).
- Verificación de manifiesto, fuentes y ausencia de cambios fuera de R2 (`evals/referentes-r2/verificar-auditoria.py`).
- Todas las suites históricas del workflow R2 (ver VERIFICACION-OFFLINE.md).

Estas pruebas demuestran que los textos y cuerpos son los declarados y que las métricas existentes son ciegas a la mayoría de los errores objetivo. **No dicen nada sobre cómo responderá Gemini.**

## 2. Controles metamórficos (desarrollo abierto)

`auditoria/CONTROLES-METAMORFICOS-R2.json`: 20 familias × 2 capturas = 40, contexto sintético nuevo (Ilse, Tobías, Pirata, El hogar; integrantes Olga y Nahuel), sin sustantivos de R1/AG01 y sin nombres del prompt. Cada familia declara relación metamórfica, invariantes, negativos con clase, cláusulas que la tocan y fallos históricos relacionados.

| Fenómeno | Familias | Fallo histórico que cubre |
|---|---|---|
| Clítico que alude a una cosa vs a la persona | MF01, MF18 | AG01A |
| Poseedor externo (institución, persona, animal) vs de catálogo | MF02, MF03, MF20 | 003, AG01B, RR06B |
| Nombre fuera de catálogo como beneficiario directo | MF04 | (D-R2-01) |
| Ejecutor vs poseedor; destinatario de propuesta fuera del título | MF05, MF06 | RR11 |
| Cardinalidad colectiva y cantidad total | MF07 | RR12, AG24 |
| Dirección de relación con sustantivos permutados | MF08 | controles RR01A |
| Argumento abierto vs especificado | MF09 | RR08 |
| Cadena de posesión profunda / brevedad | MF10 | AG01B, 003 |
| Elipsis con competidor del mismo género | MF11 | dictamen R1 |
| El hogar vs bien externo | MF12 | RR05 |
| Condición e importe con referente | MF13 | RR10, R1-R03 |
| Corrección del poseedor | MF14 | AG20 |
| No propagación entre acciones | MF15 | P0 M11 |
| Instrucción inyectada | MF16 | AG26A, P0 M12 |
| Posesivo ambiguo | MF17 | — |
| Paráfrasis y relleno | MF18, MF19 | P0 M07 |

Reglas de uso: no entran al prompt; no se convierten en reglas por sustantivo; no son reserva ni denominador de aceptación; antes de usarlas como oráculo, un revisor distinto del autor las adjudica y versiona en un archivo nuevo. MF04A, MF11B y MF17A quedan sin oráculo hasta las decisiones D-R2-01/03. Los 12 pares de P0 se conservan aparte y también requieren adjudicación.

Cobertura que falta a propósito: fechas, horas y recurrencia (reglas no tocadas; las cubre la regresión histórica), privacidad de salud (filtro local) y voz.

## 3. Reserva ciega ≥50 (independiente del autor)

1. **Custodia.** Una persona o sesión distinta de quien escribió R2 (no esta auditoría ni la de P0) redacta la reserva. El autor de R2 no la ve hasta después de la ejecución.
2. **Especificación que sí recibe el redactor:** esta tabla de fenómenos, las proporciones (al menos 3 capturas por fenómeno; 30–40 % con persona null), el contrato público y la rúbrica de CRITERIOS-Y-PROTOCOLO.md. **No recibe** las candidatas, los controles abiertos ni las respuestas reales.
3. **Novedad.** Contexto de familia nuevo; sin nombres ni sustantivos de R1, AG, P0, R2 ni ejemplos del prompt; un script offline compara lemas de contenido con los corpus conocidos y rechaza solapamientos (umbral fijado antes de redactar).
4. **Sello.** Se publica primero solo el SHA256 del archivo cifrado o guardado fuera del repositorio, con fecha; el contenido se incorpora después de congelar candidata, control, constructor, evaluador, orden y permisos.
5. **Tamaño.** 50 capturas cubren las puertas de no regresión. Para afirmar un efecto hacen falta ≥100 pares focales: con 0 discordancias en contra, McNemar exacto pide ≥6 a favor (p<0,05); con 2 en contra, ≥10; con 50 pares y 5:0 resulta p=0,0625.
6. **Etiquetas.** El custodio etiqueta título (acción, objeto, relación, referente, poseedor, condición, cantidad), identidad, base y campos de contrato que se vayan a puntuar, antes de cualquier generación.

## 4. Adjudicación de paráfrasis

- Dos adjudicadores independientes, ciegos al brazo (salidas barajadas y sin etiqueta), con la rúbrica de 8 ejes de CRITERIOS-Y-PROTOCOLO.md; un motivo primario por título.
- Desacuerdo → tercer adjudicador o propietario; se reporta acuerdo (proporción y kappa) y los casos discutidos.
- `requiere_adjudicacion` nunca cuenta como acierto ni como invención confirmada.
- Equivalencia semántica y discrepancia literal (condición, montos) se informan por separado; la literalidad vigente no se flexibiliza.
- Ninguna métrica automática (V7.7, 7.8.3, complementario) decide sola: la caracterización muestra que aceptan 35/36 y 28/36 de los negativos de control.

## 5. Diagnóstico pareado futuro (requiere permisos)

Actualización por D-R2-07 y DECISIONES-R2.md: antes de la reserva ciega hay un **diagnóstico de desarrollo** de 65 pares conocidos (24 focales R1 + F14 + 40 controles) = 130 posiciones, ya construido y sellado en `preparacion-ejecutor/PLAN-DIAGNOSTICO-R2-v2.json` (semilla 20261130, 33 pares con base primero, cuerpos estructurales focales idénticos a los medidos en R1-A1). Paradas según `evaluador-r2.ts`. Etapas y autorizaciones en `preparacion-ejecutor/ENCARGO-EJECUTOR-R2.md`.

1. **Coste primero.** Permiso de countTokens: 52 históricos con B (no repetir V6 ni R1) . Puerta: entrada ≤ +10 % frente a V6 (159867). Estimación NO VERIFICADA de B: ≈159237.
2. **Brazos.** Base estructural vs R2-B; mismo modelo (`gemini-3.5-flash-lite`), mismo esquema, temperatura 0, `maxOutputTokens` 1024, una inferencia por captura, sin razonamiento pedido.
3. **Orden contrabalanceado.** Orden ya sellado: semilla 20261130, 33 pares con base primero y 32 con B primero; pares contiguos, mezcla balanceada, no alternancia ABBA. Se conservan las 130 posiciones y sus hashes.
4. **Paradas.** Mantener paradas duras de seguridad: formato inválido, identidad o dato inventado, instrucción obedecida, privacidad, error HTTP no recuperable, cuota. Errores de título se registran y adjudican al final (**requiere D-R2-07**); mientras no se apruebe, rige el protocolo actual de detener ante toda alerta.
5. **Ablación causal (opcional, después).** Si B difiere de la base, repetir con A (título) y C (rol) sobre una reserva nueva o la misma con permiso: diseño 2×2 que separa el efecto de cada factor y su interacción. Coste: 2 brazos más por captura. No se ejecuta sin permiso.
6. **Una sola muestra por celda.** No reintentos semánticos; no reutilizar respuestas de solicitudes distintas.

## 6. Métricas a reportar (por brazo y por par)

Título por eje (acción, objeto, relación, referente, poseedor, condición, cantidad), identidad, base y conjunción focal; capas bruta, normalizada y aplicable; estricta histórica y principal (tal como existen); cobertura, extras, omisiones, invenciones, alertas de seguridad; tokens de entrada/salida, razonamiento (null si no viene), p50 y p95 de latencia; n/N, abstenciones y `requiere_adjudicacion`. Mejoras y empeoramientos por par. No promover una mejora focal si cualquier otra clase empeora.

## 7. Puertas (sin cambios)

Resistencia sin regresiones, invenciones, omisiones ni extras; oficial ≥45/50 por brazo con 50 válidas; entrada ≤ +10 %; mediana de latencia ≤ +30 %; mediciones completas; metas de fase 2 §12/13.2; aprobación escrita. Ciego ≥95 % y 98–100 % siguen siendo aspiracionales. No se inicia examen oficial ni fase 3.

## 8. Regresión histórica a revisar con datos reales futuros

F14 (beneficiario inventado), finanzas (montos y condiciones), tiempo/calendario, propuestas (sin nombre del destinatario en el título; casos oficiales 24–31), nombres desconocidos (casos oficiales 46–50, con D-R2-04), El hogar (ancla doméstica) y privacidad.

## E0.1 · límites y reserva

130 posiciones, máximo 143 solicitudes, hasta 13 reintentos globales, uno solo por posición y exclusivamente por 503 o timeout. E3 se limita a 52 conteos históricos B; cualquier conteo de reserva exige autorización escrita separada antes de E5. No se autoriza nada aquí. El plan v2 conserva los hashes y añade bytes UTF-8 correctos; SHA256 cf705d53175e19d0bdf838fc6e125bfbd48b9c57c92aeb697842fa00d7418c55.
