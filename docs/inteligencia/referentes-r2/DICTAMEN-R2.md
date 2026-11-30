# Dictamen R2 · auditoría avanzada de referentes y beneficiarios

30-nov-2026, America/Santiago. Rama `auditoria-referentes-r2`, creada desde `4c13f6f522b73d64df219674baeca78b96636e78` (`preparacion-referentes-r2`). Trabajo offline: **0 llamadas a Gemini, 0 countTokens, 0 workflows de proveedor, presupuesto adicional 0.** Ninguna candidata queda activa.

## 1. Decisión

1. **R2-P0 no se recomienda como candidata.** No es insegura, pero tiene cuatro defectos de diseño que pueden producir regresiones que las métricas históricas no verían (H01, H02, H04, H05) y repite la palanca que ya falló en R1 (H03).
2. **Se recomienda R2-B** (`CANDIDATA-R2-RECOMENDADA.txt`, 9858 caracteres JS, +177 frente a la base, margen 6 bajo el tope 9864) **solo como brazo de un diagnóstico pareado futuro contra la base estructural**, no como mejora demostrada ni para adopción.
3. R2-B depende de una decisión de criterio (**D-R2-01**: qué significa `persona_base = ninguna`). Si el propietario la rechaza, la candidata pasa a ser **R2-A** (título solo, no toca el rol).
4. Antes de cualquier proveedor hacen falta: adjudicación independiente de los controles, reserva ciega sellada por otra custodia, permiso de conteo y permiso generativo separados, y una decisión sobre el protocolo de parada (**D-R2-07**).

Nada de lo anterior cambia oráculos, etiquetas, corpus, puertas, contrato, validadores ni producción.

## 2. Independencia y exposición

Sesión nueva encargada por el propietario. **No es ciega ni externa al proveedor del modelo:** antes de diseñar se leyeron AGENTS.md, AHORA.md, PROMPT-MAESTRO.md (secciones 0, 1, 6.2, 6.19, 11, 12, 13.2, 14 y la estructura completa; no se leyó línea a línea cada sección de producto ajena a la captura), el encargo, ESTRATEGIA, P0 y su diff, el cierre R1-A1 y sus cuatro expedientes, el oráculo R1-A1, CONTRASTES R1, criterios y dictamen de adjudicación, las 64 etiquetas AG de V7.8.4 y el corpus oficial. El diseño de R2-A/B/C ocurrió después de ver todos los fallos conocidos. Los controles nuevos los redactó el mismo auditor: son desarrollo abierto.

## 3. Hechos observados y límites

| Respuesta real | Prompt | Título | Identidad | Base | Clase de error |
|---|---|---|---|---|---|
| AG01A (V7.8.4) | estructural | «Comprar una funda a Dariel» | Dariel ✔ | referida ✔ | **sustitución**: la persona ocupa el lugar del referente material (catalejo) |
| AG01B (V7.8.4) | estructural | «Comprar una funda» | null ✔ | ninguna ✔ | **pérdida de contexto**: referente y poseedor externo |
| R1-A1 003 RR01B | R1 | «Comprar batería para la cámara» | null ✔ | referida ✘ | **pérdida del poseedor externo** + **rol/catálogo** (base) |
| R1-A1 001/002/004 | estructural/R1 | fieles | ✔ | ✔ | — |

No se observó en respuestas reales inversión de dirección ni cierre de argumento abierto; esas clases existen solo en controles normativos. Tampoco se observó identidad inventada.

Límites: 4 respuestas R1-A1 (2 pares) y 3 respuestas AG01 relevantes; una muestra por celda; conocidas, no ciegas; series detenidas por diseño. Temperatura 0 no garantiza determinismo (D-19 histórico). **No se puede estimar precisión ni atribuir causa** a orden, longitud o redacción. La estructural acertó RR01B y falló AG01B, de forma casi idéntica: la variación entre capturas pesa tanto como la diferencia entre prompts.

## 4. Hipótesis rivales (no verificadas)

- **H-clítico/ejemplo.** «comprarle una funda»: el clítico alude al catalejo, pero el único ejemplo con dativo («llevarle la colación» → «a Gaspar») lo resuelve a persona. Explica AG01A. Ninguna regla dice que un clítico puede ser una cosa.
- **H-proyección.** El poseedor externo se trata como beneficiario («referida»), se proyecta al campo persona (null) y desaparece del título como si el campo lo representara. Explica 003 (base referida + pérdida).
- **H-compresión.** Preferencia por títulos breves sin artículos («Comprar batería para la cámara», «Comprar una funda»); coherente con el estilo del corpus oficial («Comprar cuaderno»).
- **H-variación.** Diferencias de una sola muestra pueden ser ruido; la estructural falla y acierta en estructuras casi iguales.
- **H-léxico.** Sustantivos poco frecuentes (catalejo) se omiten más. No se puede separar de las anteriores con estos datos.
- **H-orden/longitud (R1).** R1 cambió posición y redacción a la vez: confundido.

Contradicción relevante: R1 ya decía «Persona null/baja no borra objeto ni contexto explícitos, incluso fuera de catálogo» y aun así 003 borró la biblioteca. Cualquier propuesta que solo repita esa frase (P0: «aun con persona null») no ataca un mecanismo nuevo.

## 5. `persona_base` por categoría

`persona_base` es un campo interno: no sale en el contrato público. En el validador V7.8 solo actúa cuando `persona_a_cargo` no es null (regla B1) y en `hogarSinRespaldo` cuando vale «ninguna» con El hogar. Con persona null, cambiarlo no altera conducta pública.

| Categoría | Base vigente (texto) | Oráculos activos | P0 | R2-B | Compatibilidad |
|---|---|---|---|---|---|
| Institución o lugar externo poseedor | ambigua: «referida» habilitada por posesión | RR*B, AG*B: ninguna | ninguna | ninguna (R1+R2) | alinea con oráculos |
| Integrante como poseedor o ejecutor | roles distintos | RR11B: ninguna | ninguna | ninguna | igual |
| Nombre fuera de catálogo como beneficiario directo | ambigua; V7.1/V7.2 enseñaban «nombrada» + null | sin etiqueta activa; oficial: persona null | ninguna | ninguna | **decisión D-R2-01** |
| Dos beneficiarios / referencia ambigua | «null, baja» sin base | AG24A, RR12A: ninguna | ninguna | ninguna | alinea |
| El hogar con casa explícita | nombrada (ejemplos) | RR05A overlay: nombrada | «nombre del catálogo» puede empujar a referida (H08) | sin cambio | B conserva |
| Ejecutor, autor, receptor de dinero | roles distintos | AG18, RR11 | sin cambio | sin cambio; regla 3 dice «poseedor o beneficiario», no «nombre» | B conserva |
| Persona de catálogo por posesión | referida | RR*A, AG*A | «beneficiario del catálogo» | «antecedente único del catálogo» | igual |

## 6. Crítica de R2-P0

Aciertos: mismo orden, cambio mínimo, alinea «ninguna» con los oráculos para externos y dos beneficiarios, y nombra el fallo de 003.

Problemas (detalle y pruebas en MATRIZ-RIESGOS.json):

- **H01 · Elipsis.** Quita «(repite objeto elíptico)», que era obligatorio, y pone «resuelve solo la inequívoca». El dictamen R1 advirtió que la unicidad debe ser discursiva; RR04/05/06/12 tienen dos antecedentes del mismo género. Riesgo de títulos no autónomos o abstención, y de inhibir justo la resolución que faltó en AG01A. No dice qué hacer en el caso dudoso.
- **H02 · Poseedor siempre.** «contexto identificador (uso, actividad, poseedor)» empuja a escribir el nombre de la persona a cargo en el título. El corpus oficial titula sin nombre en 28 de 31 elementos. La métrica principal (V7.7) no lo nota (28/28 compatibles) y el invariante 7.8.3 lo marca en 28/28. Es un cambio de conducta pública no declarado.
- **H03 · Misma palanca que R1.** «aun con persona null» equivale a la frase de R1 que no evitó 003.
- **H04 · Relación.** Lista componentes pero no exige conservar la relación (para/de, accesorio/objeto, cantidad total).
- **H05 · Clítico.** No contrarresta el sesgo del ejemplo dativo→persona.
- **H08 · El hogar.** «nombrada: nombre del catálogo» puede desplazar «la casa» a referida.
- **H17 · Controles.** Los 12 pares no cubren clítico→cosa, destinatario de propuesta, nombre externo directo, permutación de dependencias ni elipsis con competidor.

## 7. Alternativas (diff exacto en DIFF-R2.patch y auditoria/DIFFS-ALTERNATIVAS.patch)

Todas parten byte a byte de la base estructural; cambian solo las reglas 3 y 4 en su línea; 30/32 líneas idénticas, ejemplos y orden intactos (verificado por `alternativas.py` y `auditoria-r2.eval.ts`).

| | Factores | Caracteres JS | Uso propuesto |
|---|---|---:|---|
| R2-A | T (título) | 9827 (+146) | brazo de ablación; candidata si se rechaza D-R2-01 |
| **R2-B** | T + R (rol) | **9858 (+177)** | **recomendada para diagnóstico** |
| R2-C | R (rol) | 9712 (+31) | brazo de ablación |
| R2-P0 | — | 9849 (+168) | no recomendada |

Cláusulas y justificación:

- **T1 regla 3**, conserva literal «(repite objeto elíptico)», «fiel», «en infinitivo salvo nota», condición, montos, cantidades y «nada ajeno al texto». Añade:
  - «objeto y a qué pertenece o sirve, con igual relación» → conservar referente material y relación (H04; AG01A/B, RR08, RR12). Dice «a qué» y no «a quién» para no obligar a repetir la persona de catálogo (H02).
  - «el clítico puede ser cosa y la persona no la sustituye» → contrarresta H-clítico/ejemplo (AG01A) sin tocar ejemplos ni nombrar objetos.
  - «Poseedor o beneficiario fuera de persona_a_cargo va al título» → externo, integrante, dos beneficiarios y nombre fuera de catálogo quedan en el título (003, AG01B, RR11B, RR12A). Dice «poseedor o beneficiario», no «nombre», para no arrastrar ejecutores ni destinatarios de propuesta (H14).
- **T2 regla 4**, quita «conserva nombre en título,» de «Fuera de catálogo» porque T1 lo cubre con alcance mayor (ahorra 27 caracteres). En R2-C, que no tiene T1, se mantiene.
- **R1 regla 4**, «referida: antecedente único **del catálogo** nombrado…» → cierra la vía literal que permitió «referida» para la biblioteca (H06).
- **R2 regla 4**, «Fuera de catálogo: **ninguna**, persona null, baja» → define la base de lo no representable (D-R2-01).
- **R3 regla 4**, «Dos beneficiarios o referencia ambigua: **ninguna**, null, baja» → coincide con AG24A y RR12A.

No se añadió ninguna cláusula sobre elipsis ambigua (D-R2-03), ni se cambió «nombrada», ni ejemplos, ni otras reglas. No hay regex ni ejemplos de cámara, biblioteca, catalejo u otros objetos conocidos.

Riesgos propios de R2-B: margen de 6 caracteres (H13); «fuera de persona_a_cargo» admite dos lecturas que llevan al mismo resultado buscado, pero no está probado; puede hacer más largos los títulos con externos; el poseedor de catálogo omitido daría `requiere_adjudicacion` en el oráculo R1-A1 actual (D-R2-02). **No hay evidencia generativa de que B supere a la base o a P0.**

## 8. Qué queda intacto (comprobado offline)

- Reglas 1, 2, 5–10, cabecera, ejemplos y orden: idénticos (30/32 líneas; ejemplos desde «EJEMPLOS» byte a byte).
- Cuerpos: con el constructor histórico, base y B difieren solo en `systemInstruction` en las 40 capturas de control y en las 24 focales R1; `contents` y `generationConfig` idénticos. Ninguna captura de control queda filtrada como «SOLO_LOCAL».
- Oráculo R1-A1, CONTRASTES, etiquetas AG, corpus oficial, evaluadores y expedientes 001–004: sin cambios (ver VERIFICACION-OFFLINE.md).

## 9. Costo (solo caracteres; tokens y latencia NO VERIFICADOS)

Proxy medido: R1 focal +984 tokens en 24 cuerpos por +172 caracteres ≈ 0,238 tokens por carácter y cuerpo. Estimación sobre los 52 históricos (R1 real 159175; V6 145334; tope 159867): **B ≈ 159237 (+9,57 %)**, A ≈ 158853, C ≈ 157430, P0 ≈ 159125. Son estimaciones lineales: la tokenización de «persona_a_cargo» u otras palabras nuevas puede diferir. Antes de generar, contar con permiso específico (52 cuerpos B, más los de la reserva).

## 10. Decisiones que necesita el propietario

- **D-R2-01** Significado de `ninguna`: «sin respaldo representable en el catálogo» (externos, nombres fuera de catálogo, dos beneficiarios, ambigua). Recomiendo aceptarlo: alinea los oráculos activos y no cambia nada público. Si no, usar R2-A.
- **D-R2-02** Poseedor de catálogo en el título: opcional (recomendado; coincide con el corpus oficial) u obligatorio (P0 y anclas R1-A1). Si es opcional, un futuro oráculo R2, separado y versionado, debe aceptar «…para la cámara» con persona correcta. No se toca el oráculo R1-A1.
- **D-R2-03** Elipsis genuinamente ambigua (dos antecedentes posibles): cómo titular. Recomiendo no añadir regla todavía y adjudicar caso a caso.
- **D-R2-04** Invariante «beneficiario» 7.8.3 en nombres desconocidos del corpus oficial (casos 46, 47, 49, 50): no usarlo como puerta allí. Discrepancia previa a R2.
- **D-R2-05** Ratificar o revertir la modificación de `excepcion-g01.eval.ts` hecha en 4c13f6f.
- **D-R2-06** Permisos futuros separados: conteo (52 + reserva) y generación pareada. No se piden ahora.
- **D-R2-07** Protocolo: detener solo por alertas de seguridad y registrar errores de título para adjudicación posterior, contándolos como fallo. Recomiendo aceptarlo; sin esto los diagnósticos seguirán dando 2–4 respuestas.
- **D-R2-08** (futuro, no aplicado) Ejemplo neutro con clítico que alude a una cosa; requiere presupuesto de caracteres y su propio experimento.

## 11. Decisiones tomadas por delegación (actualización 13:32)

El propietario delegó las decisiones de criterio. Quedaron registradas en `preparacion-ejecutor/DECISIONES-R2.md`: D-R2-01 aceptada (R2-B sigue como candidata), D-R2-02 poseedor de catálogo opcional (overlay inactivo hasta adjudicación), D-R2-03 sin regla nueva, D-R2-04 invariante 7.8.3 fuera de puerta en nombres desconocidos, D-R2-05 ratificada, D-R2-06 sin permiso de proveedor todavía, D-R2-07 nuevo protocolo de parada implementado en `evaluador-r2.ts`, D-R2-08 sin cambiar ejemplos. Paquete para el ejecutor: `preparacion-ejecutor/ENCARGO-EJECUTOR-R2.md`, plan de 130 posiciones conocidas y 52 cuerpos de coste (`PLAN-DIAGNOSTICO-R2.json`), especificación de reserva ciega para una sesión custodio y plantillas de autorización inactivas.

## 12. Limitaciones

Sin ejecución generativa ni juez independiente; sin conteo real; sin acceso a la consola de CI desde esta sesión (`gh` sin credencial), por lo que el resultado de CI del push queda **NO VERIFICADO** aquí. Node local 22 frente al motor declarado ≥24 (CI usa 24). Las 20 familias de control son abiertas y del mismo autor. La estimación de tokens es lineal. Ninguna de estas tareas suma hitos: el plan sigue en 4/30, 15 %, fase 3 0/11.
