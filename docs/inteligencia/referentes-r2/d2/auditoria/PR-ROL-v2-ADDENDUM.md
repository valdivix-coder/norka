# PR-ROL v2 · Addendum CM-1 a CM-5

2-dic-2026 · Rama `r3-4-offline` · Responde a [APROBACION-PR-ROL-v2](APROBACION-PR-ROL-v2.md), que aprueba la v2 **con cambios menores** (guardada literal, SHA256 `679aac8b…`). Solo documento. Se versiona en un commit **anterior** al de pruebas, como exige la aprobación. [PR-ROL-v2](PR-ROL-v2.md) (SHA256 `30725e30…`) no se modifica: este addendum la completa y, si se contradicen, prevalece el addendum.

## 1. Decisión del ejecutor: padre y madre solo con «para»

La aprobación lo permite (§4, último párrafo). **Los sustantivos padre, madre, mamá y papá, en singular y plural, solo cuentan con el marco «para».** Con «a» o «al» no disparan.

**Motivo:** norka sirve igual a adultos separados (AGENTS.md, buen trato). En la crianza compartida, mandarle o transferirle algo al otro progenitor es un trámite corriente **del hijo**. Son los casos S1–S3 y A6 del auditor: «transferirle al papá de *P*» una cuota de *P*. Retirarlos sería una pérdida G3 frecuente en el dominio propio de la app.

**Coste declarado:** «comprarle un regalo a la mamá de la Zulema» (F2 de la primera auditoría) pasa a no cobertura; el resultado es el mismo que con R3.3. P3 («a la abuela de la Zulema») sigue cubriendo el nombre con artículo (CO-4), porque abuela no es progenitor.

## 2. Precisiones del mecanismo (CM-4)

1. **Palabras canónicas.** Todo se compara sobre las palabras canónicas del alcance: sin tildes, en minúsculas y sin puntuación (las funciones `canon` y `ws` de R3.3). Las comas no separan.
2. **Homógrafo *papa/papas*.** Tras normalizar, *papás* = *papas* y *papá* = *papa*. Para esas dos formas se exige concordancia de artículo: *papas* solo con «los» y *papa* solo con «el». Sin artículo, o con «la» o «las», no cuentan. «Para las papas de Zulema» (comida) no dispara; «para los papás de Zulema» sí. El criterio es gramatical (concordancia de género) y no añade vocabulario.
3. **«Seguida de que».** Se evalúa sobre esas mismas palabras: la palabra canónica inmediatamente posterior a *P* es «que».
4. **Alcance sin emparejar.** Es el texto activo tras los descartes (`s`), no la captura original.
5. **Antecedente, sin remitir al código.** Si la acción está emparejada con un segmento, el alcance es el texto del segmento. Se le añade el antecedente de la captura cuando el segmento es el propio de la acción o retoma un antecedente, **salvo** que el segmento ya contenga «para *P*» o «a *P*».

## 3. Riesgos residuales y no cobertura (CM-2 y CM-3)

Se añaden al §3 y al §1 de la v2.

**Riesgo residual declarado (puede retirar una correcta; se mide con la exposición y la salida D2):**
- (a) progenitor de *P* con «para» cuando lo destinado es de *P* («imprimir el informe para los papás de *P*»). Con «a/al» ya no ocurre (§1).
- (b) «que» no inmediato: una palabra o un inciso entre *P* y «que» («pedirle a la vecina de *P* hoy que…», «…de *P*, si puede, que…»).
- (c) relación social de *P* cuya persona recibe un pedido sobre *P* («pedirle a la compañera de *P* el cuaderno»), ya declarado en la v2.
- (d) evento de un par de *P* («regalo para el amigo de *P*»), donde *P* puede ser la responsable. Es discutible, según los dos auditores.

**No cobertura declarada (el resultado queda como con R3.3):**
- oración de relativo tras «*N* de *P*» con «a/al» («a la vecina de *P* que está enferma»): la exclusión por «que» la deja pasar (CM-3);
- progenitor de *P* con «a/al» (decisión del §1);
- una o más palabras entre *N* y «de» («la abuela materna de *P*»). Corrige el «dos palabras» del §1 de la v2;
- «pa» como marco coloquial.

## 4. Pruebas añadidas (se escriben en rojo antes del código, junto con las 18 de la v2)

Mismo catálogo: personas a cargo Amaro, Zulema y El hogar; integrante Odette. Frases nuevas.

| # | Tipo | Captura | *P* | Esperado con H |
|---|---|---|---|---|
| N9 | (−) homógrafo adjetivo en marco (CM-1) | «Llevar el paquete a la oficina vecina de Zulema» | Zulema | Sin evidencia de H |
| N10 | (−) relativo, no cobertura (CM-3) | «Llevarle mermelada a la madrina de Zulema que se mudó» | Zulema | Sin evidencia de H |
| N11 | (−) homógrafo *papas* (CM-4) | «Calentar la salsa para las papas de Amaro» | Amaro | Sin evidencia de H |
| M4 | mantener · progenitor con «a/al» (§1) | «Transferirle a la mamá de Amaro la mitad del furgón escolar» | Amaro | Sigue preseleccionada |
| P5 | (+) progenitor con «para» | «Comprar una tarjeta para el papá de Zulema» | Zulema | Degrada |
| RR1 | riesgo residual declarado (a) | «Imprimir el informe para los papás de Zulema» | Zulema | Degrada |
| RR2 | riesgo residual declarado (b), palabra | «Pedirle a la vecina de Amaro hoy que lo lleve al ensayo» | Amaro | Degrada |
| RR3 | riesgo residual declarado (b), inciso | «Pedirle a la vecina de Amaro, si puede, que lo lleve al ensayo» | Amaro | Degrada |

Las pruebas RR fijan un comportamiento conocido y no deseado. Así queda a la vista en la medición de exposición y en la salida D2. No son objetivos de diseño. El banco queda en **26 pruebas**: 5 (+), 11 (−), 4 de mantener, F1, 2 invariantes y 3 RR.

## 5. Erratas de la v2 (CM-5)

1. **§7:** donde dice «la lista v2 es más estrecha», debe decir: «exposición E4 = 0 recalculada con la lista v2 (APROBACION-PR-ROL-v2 §3.4)». La lista v2 añade bisabuelo/a, yerno, nuera, novio/a y compadre/comadre.
2. **§1:** «dos palabras» → «una o más palabras» entre *N* y «de».
3. **§6, I1:** «igual que R3.3» → «igual que R3.4b con H apagada, en todo el banco».
4. **§6:** M2, N4 y F1 derivan de R7, R6 y F1 de las sondas del auditor, como permite su respuesta 3. No es exacto que «no copian las sondas del auditor».
5. **§0:** la fila de CO-1 cita también la prueba N9 (CM-1).

## 6. Recomendación D3 confirmada

La especificación del custodio D3 incluirá controles «*N* de *P*» con *P* correcta: sujeto que pide, proveedor, objeto poseído, progenitor de *P* que recibe algo para *P* y evento de un par de *P* (APROBACION-PR-ROL-v2, respuesta 4). Se aplicará en la preparación D3 (Z6). El ejecutor no abre el corpus.

## 7. Qué sigue

Con este commit, PR-ROL queda aprobado. El siguiente paso es el 3 (DICTAMEN-R34 §9): un commit de pruebas con K1 (−), K4 (valores por defecto), las banderas E1/E2 y las 26 pruebas de R34-H, en rojo en CI con FASE=pruebas y antes de cualquier código.
