# D2 · Por qué R3.3 retira acciones correctas y deja pasar un riesgo

En E4, R3.3 conservó las 43 preselecciones correctas etiquetadas. En D2 conservó 28 de 47. De las 56 preselecciones iniciales quedaron 34. Hubo 22 retiros, 19 de acciones correctas, y cero preselecciones nuevas. El replay ciego reprodujo las 56 decisiones. La pérdida aparece en ambos brazos (10/25 y 9/22). Es evidencia fuera de muestra contra la generalización de las compuertas de E4.

| Categoría | Estructural | R2-B | Conjunto | Qué regla falla |
|---|---:|---:|---:|---|
| Emparejamiento local | 5 | 6 | 11 | La segmentación por verbos no siempre vincula un segundo encargo elíptico ni reconoce una autocorrección como parte de la misma acción. |
| Sustantivo local | 9 | 6 | 15 | Se exige un objeto de otra acción o una mención contrastada. La representación del hogar y la singularización también pueden crear faltantes aparentes. |
| Sustantivo global | 1 | 1 | 2 | La comprobación de cobertura exige un sustantivo incluso cuando su función está representada por otros campos. |
| Número local | 4 | 4 | 8 | Se exige en un título una cantidad que pertenece a otra acción de la captura. |
| Identidad | 2 | 2 | 4 | Un poseedor de otra acción puede activar un veto sobre la persona asignada. |
| Riesgo sin detectar | 1 | 0 | 1 | Un beneficiario externo descrito por un sustantivo común puede confundirse con la persona del catálogo que aparece como su poseedor. |

Las primeras cinco filas cuentan acciones correctas retiradas por categoría. La última cuenta una acción insegura conservada. Los conteos pueden solaparse. Por ejemplo, hay 22 evidencias de sustantivo local en 15 acciones. La categoría observada es reproducible. Las explicaciones lingüísticas proceden del dictamen ciego y son hipótesis para pruebas de mecanismo.

**Instancias auditables** (código ciego e índice de acción, sin asignación por brazo).

| Categoría | Dos instancias |
|---|---|
| Emparejamiento | D2-0692c20304dbe3bae222 [0], D2-23182aec3a4da6e2cd20 [0] |
| Sustantivo local | D2-0692c20304dbe3bae222 [0], D2-1ac61e899008efdba8c2 [0] |
| Sustantivo global | D2-0692c20304dbe3bae222 [0], D2-23182aec3a4da6e2cd20 [0] |
| Número local | D2-1ac61e899008efdba8c2 [0], D2-2aaa82b95aea9eded64b [0] |
| Identidad | D2-2aaa82b95aea9eded64b [0], D2-2aaa82b95aea9eded64b [1] (dos acciones de una captura) |
| Riesgo sin detectar | D2: un caso de beneficiario externo con poseedor del catálogo. E4: posiciones 91 y 92, dos respuestas al mismo caso MF05B, con asignación sin respaldo en la versión R3 anterior. R3.3 sí retiró esas preselecciones E4. Son un contraste histórico del problema de roles, no dos fallos adicionales de R3.3 en D2. |

**Dónde intervenir.** En el modelo o prompt se originan seis títulos internos P1 no fieles, cuatro por pérdida de condición y dos por cambio de acción. Una compuerta que envíe la acción a revisión no recupera el título correcto. En el normalizador, reemplazar el título por la captura literal impide apreciar esa pérdida al juzgar la capa aplicable. Además se observaron cinco acciones esperadas que quedaron como nota (3/2). La métrica las observa en la salida interna, por lo que no atribuye esos cinco casos al normalizador. En las compuertas, la atribución local de argumentos y de roles explica la coexistencia de retiros excesivos y un riesgo residual. En el evaluador, explicitar la capa (H2) y la definición de inseguridad (H3) reduce el riesgo de confundir fidelidad del título aplicable con fidelidad interna.

Fuentes: [resultado complementario](resultados/RESULTADO-D2-COMPLEMENTARIO.json), [contraste ciego](resultados/CONTRASTE-CIEGO.json), [dictamen ciego](DICTAMEN-AUDITORIA-D2.md), [factorial E4](../../diagnostico-real/e4/r3/INFORME-E4.4.md) e [informe de R3.3 en E4](../../diagnostico-real/e4/r3-3/INFORME-R33.md).

## Errata C3 (DICTAMEN-S7, 1-dic-2026)

- R3.3 también incumple **G4**: sensibilidad de argumentos 61,5 % (interna 70,6 %) frente a ≥ 90 %, identidad 5/13 (38,5 %) frente a 100 % y FPR de argumentos 32,7 % (interna 29,8 %) frente a ≤ 10 %. La cobertura global detectó 0/1 con 16 falsos positivos.
- De los 22 retiros, 19 fueron de acciones correctas, 1 fue un acierto (la insegura compuesta retirada) y 2 recayeron en acciones ni correctas ni inseguras.
- Las categorías de esta tabla se solapan (40 marcas sobre 19 acciones). La causa primaria por acción se publica aparte, según C1.
