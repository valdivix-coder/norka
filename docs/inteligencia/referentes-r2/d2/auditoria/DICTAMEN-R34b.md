# Dictamen R3.4b · Respuesta a CONSULTA-AUDITOR-R34b

2-dic-2026 · Repositorio `valdivix-coder/norka`, rama `r3-4-offline`, HEAD `34793543e3e25a62e6680fabd0854e31704bdd6b` (3479354).

**Condiciones del trabajo.** Trabajé offline, con presupuesto adicional **cero**:
- No usé Gemini, countTokens ni ningún otro proveedor.
- No ejecuté rondas D2 ni vi texto o códigos de D2. De D2 solo leí los agregados ya publicados en `resultados/`.
- No modifiqué el repositorio ni hice commits. `git status` quedó limpio, y los worktrees temporales se eliminaron.
- Mis sondas sintéticas están en un directorio aparte, fuera del repositorio.

**Independencia (léase primero).**
- No tengo memoria del trabajo del ejecutor, y todo lo marcado como VERIFICADO lo reproduje yo.
- **Sí hay un problema:** el identificador de sesión que mi entorno usa para la atribución es `…iVoGJarqGfDKUZ5LC`, el mismo que llevan los commits del ejecutor. Por tanto, mi independencia es de contexto, no de sesión. La propietaria debe confirmarlo.
- Si se confirma, este dictamen vale como revisión reproducible y no como auditoría independiente de sesión. Antes de cualquier acción irreversible conviene una revisión cruzada de otra sesión.
- Esto no cambia las decisiones: todas son las más conservadoras disponibles y no autorizan gasto ni acciones irreversibles.

## 1. Decisión

1. **R3.4b no es congelable. Ratificado.** Hay dos incumplimientos, comprobados contra el JSON de la ronda 2:
   - **R2:** G2 oficial pasa de 1 a 1, y la compuesta de 2 a 1.
   - **R3′:** se pierden 1 TP oficial, 1 interno y 1 local.
2. **La parada §8 se aplicó correctamente.** La ronda D2 2 cuenta: el control pasó, aunque lo compruebo por inferencia (§2, fila 4c). **La ronda 3 no se autoriza.** Queda sin usar, no se repone y no puede gastarse sin un nuevo dictamen.
3. **Riesgo residual de D2: opción (a′).** Se declara no tratable en la capa de compuertas con la evidencia disponible, y se cierra la línea R3.x para ese riesgo. (b) se rechaza por segunda vez (§4, respuesta 1).
4. **Hallazgo nuevo (§3.4): K1 quedó incompleta.** El respaldo verbal de A sigue aceptando adjetivos de estado cuando no hay verbo copulativo delante («Tengo la mesa limpia; …»). Por eso R11 no se cumple en mis sondas. K1 cumple su criterio formal de aceptación, pero no su texto. Es una corrección obligatoria (K1′) antes de que A forme parte de cualquier candidata que se mida en otra parte.
5. **Reglas:**
   - B queda retirada definitivamente.
   - E1 se retira (R7′).
   - H se mantiene como provisional hasta D3, sin contar para R2.
   - El TP perdido por A **no** se acepta como tensión que habilite una congelación, y tampoco se exige rediseñar A desde D2.
6. **D3 sigue sellado** (DICTAMEN-R34 §4.5): no hay compuerta ratificada. La preparación continúa (Z6).
7. **No se elige brazo.** Nada se congela. No se fusiona en `main`.

## 2. Verificación independiente

Entorno: clon público fresco; Node v22.23.5 (el `package.json` exige ≥ 24 y CI usa Node 24); Python 3.13. `npm ci` terminó con código 0 y avisó de vulnerabilidades en dependencias, que no evalué.

| # | Comprobación | Cómo | Resultado |
|---|---|---|---|
| 1a | Diff 8a9d478..HEAD | `git diff --name-status 8a9d478..HEAD`; `merge-base --is-ancestor`; `git log --merges` | **VERIFICADO.** 49 archivos, 9 073 inserciones y 0 borrados netos; sin merges; 8a9d478 es ancestro. Se añaden archivos en `.github/workflows/r34-*`, `evals/r3-4-offline/*`, `evals/d2-auditoria/causa_primaria.ts` y `causa-primaria-r34.eval.ts`, además de documentos y `resultados/` nuevos. Solo se **modifican** documentos: AHORA, IMPLEMENTATION_STATUS, FASE-2, CAUSA-RAIZ-R33-D2 y CONSULTA-AUDITOR-S7 |
| 1b | Congelados intactos también en commits intermedios | `git log --format= --name-only 8a9d478..HEAD \| sort -u` (49 = mismo conjunto que el diff neto) y filtro por patrones | **VERIFICADO.** Ningún commit toca `src/` (prompts), `normalizar_votos.py`, `consolidador-v2.ts`, `adjudicacion/consolidar.ts`, `evals/r3-3-offline/*`, `custodia-votos/*`, oráculos, esquemas de votos ni `RESULTADO-D2-*.json`. Las líneas borradas dentro del rango están solo en archivos nuevos de `r3-4-offline` y en la errata K8 (6f59938: INFORME-R34, REGRESION-R34 y CONSULTA-AUDITOR-R34, todos documentos) |
| 1c | Hashes de congelados | `sha256sum` | **VERIFICADO.** `metricas-d2.ts` = `1c5c8e65…d397e`, con un único commit (a5c86be). `RESULTADO-D2-OFICIAL.json` = `49ae2d9d…cd4df6` y `RESULTADO-D2-COMPLEMENTARIO.json` = `47b172a9…709868`, iguales a DICTAMEN-R34. `complementarias_d2.py` (77269a9) e `internas_d2.py` (6705a6c) son anteriores a 8a9d478 y no se tocan en el rango |
| 2a | Orden de commits | `git log --format='%h %p %ad'` | **VERIFICADO.** La cadena es lineal: 6a9108e (01:16:30) → 2b99080 (01:17:46) → 866097f (01:21:49) → 6fcb956 (01:24:17; documentos y JSON E4) → cb7196f (01:44:01) → 3479354 (01:46:25), en hora de Chile. **cb7196f solo cambia `RONDA-D2` (1 → 2)**. 2b99080 no modifica `mecanismo.eval.ts` |
| 2b | Pruebas en rojo antes del código | Worktrees descartables de cada commit y `vitest` local | **VERIFICADO.** En 6a9108e (FASE=pruebas): 92 pruebas, **16 fallan** y ninguna invariante falla. Son K1 ×4, K3 ×3 y R34-H ×9 (P1–P5, F1 y RR1–RR3), igual que la lista del ejecutor. La equivalencia da 4/4. En 2b99080: 92/92 y equivalencia 4/4. Las 26 frases R34-H del banco coinciden con las capturas prerregistradas en PR-ROL v2 §6 y en el addendum §4 (comparación automática; no falta ninguna) |
| 2c | Ninguna ronda D2 antes de 866097f | Disparadores de **todos** los workflows que usan la custodia D2; `git log -- RONDA-D2`; commits de todas las ramas | **VERIFICADO.** `r34-regresion-d2.yml` solo se dispara con un push que cambie `evals/r3-4-offline/RONDA-D2`, y solo en el primer intento. No tiene `workflow_dispatch`. `RONDA-D2` cambió únicamente en 5d2c124 (ronda 1, R3.4) y en cb7196f (ronda 2). El workflow C1 depende de rutas que no se tocan desde 1660a4c. Los demás workflows con acceso a la custodia están en otras ramas, y **no hay commits en ninguna rama** después del 1-dic 19:03 fuera de `r3-4-offline`. La página pública del job 143224205483 muestra «#2» |
| 2d | Runs públicos | Páginas públicas de los runs y jobs (los registros exigen iniciar sesión) | **VERIFICADO (estado y commit).** 46808683842: `success`, 6a9108e, 04:16 UTC. Con FASE=pruebas, `success` implica fallos > 0 e invariantes = 0 por la lógica del workflow. 46808834059: `success`, 2b99080, 04:17 UTC. 46809317342: `success`, 866097f, 04:21 UTC, con el artefacto `r34b-regresion-e4` (digest del zip `sha256:051ed3ff…cad6b`). 46811976696: el job 143224205483 está `succeeded`, sobre cb7196f, 29 s. La página del run en sí no la pude leer (límite de peticiones); leí la del job |
| 3 | Suites locales (HEAD) | `npx vitest run --config …` | **VERIFICADO.** mecanismo **92/92**, equivalencia **4/4**, harness **2/2** (llama a `python3 -I complementarias_d2.py`) y regresión E4 **1/1**, con aserciones K5 sobre la candidata. `tsc --noEmit` y `eslint evals/r3-4-offline/` terminan con código 0. Mi salida E4 es igual a `REGRESION-E4-R34b.json` salvo `trazabilidad.commit` y la latencia, incluidos el SHA256 de `compuertas.ts` y del arnés |
| 4a | `d2-metricas.ts` frente a `metricas-d2.ts` | Lectura línea a línea y comparación con `oficial.eval.mjs` (cómo se construyeron los registros oficiales) | **VERIFICADO POR LECTURA.** `etiqueta`, `union`, `conf`, correctas, pérdidas, inseguras antes y después, nuevas e identidadFP tienen la misma fórmula. La detección local, global y de identidad usa el mismo predicado que `oficial.eval.mjs`. `alertasExactas` es la del adaptador; solo cambia el nombre del campo del paquete |
| 4b | Frente a `complementarias_d2.py` e `internas_d2.py` | Lectura | **VERIFICADO POR LECTURA**, con dos diferencias sin efecto en las métricas: (i) si un negativo trae `clase: null`, Python da `None` y TS `"sin_clase"`; en ambos casos la referencia queda «indeterminado»; (ii) Python `\w` frente a TS `[\p{L}\p{N}_]`, equivalentes para texto ordinario. Coinciden P1 (divergencia, orden nota → fiel → no fiel, `perdida_argumento_interna`), `referencias_p1` (incluida la excepción «no accionable» si hay fiel), la G2 compuesta, `localI = refP1 ?? refLocal` y la G4 interna (local y argumentos) |
| 4c | El control ampliado existe y pasó en 46811976696 | Código de `regresion-d2.eval.ts` (sin cambios desde 866097f) y lógica del workflow | Existencia: **VERIFICADA.** Control 1 = oficial en 9 campos, en conjunto y por brazo. Control 2 = complementario en G2 compuesta (antes y después), G4 interna local y argumentos, y P1 4/5/2. Las aserciones van antes de `writeFileSync`. Que pasó: **VERIFICADO POR INFERENCIA.** El job terminó `succeeded`, y el paso exige `vitest` con código 0 y `test -s /tmp/R34-D2.json`. Si el control falla, o si la prueba se omite por `skipIf`, no hay archivo y el paso falla. La línea textual del registro queda **NO VERIFICADA** |
| 4d | La prueba sintética del arnés | Lectura | **VERIFICADO, con límite.** Contrasta con Python solo P1 y la compuesta *antes*. La compuesta *después* y la G4 interna solo se contrastan en el control con datos reales |
| 5a | Cifras del informe frente al JSON D2 | Extracción programática de `REGRESION-D2-R34b-RONDA2.json` | **VERIFICADO: coinciden todas.** 4/47 (2/25 y 2/22); G2 1 → 1 y compuesta 2 → 1; 0 nuevas. Argumentos TP 7, FN 6, FP 37, TN 110 (FPR 25,2 %). Identidad 5/8/0/160 y FP sobre correctas 0. G4 interna de argumentos 11/6/31/110. R3′: perdidos 1/1/1/0/0. R5′: P1 no fieles preseleccionadas 0 → 0. Exposición de H 0; correctas retiradas por H 0; determinismo verdadero; p95 0,177 ms. Ablación y configuraciones idénticas a la tabla del informe. Trazabilidad: commit cb7196f; `compuertas.ts` `153e853c…9eb6`, igual al de HEAD; `d2-metricas.ts` y el arnés, iguales a HEAD |
| 5b | Línea base R3.3 | `RESULTADO-D2-OFICIAL.json` y `-COMPLEMENTARIO.json` | **VERIFICADO.** 19/47; argumentos TP 8 y FP 48/147; identidad FP 4; interna de argumentos TP 12; P1 con 6 no fieles. Estos datos confirman que R5′ (0 → 0) se mide sobre las 6 no fieles |
| 5c | Clopper-Pearson al 95 % | Cálculo propio | **VERIFICADO.** Conjunto 4/47 → **20,4 %**. Por brazo: 2/25 → **26,0 %** y 2/22 → **29,2 %**. El informe no publica las cotas por brazo, que R4 exige (§5, K10) |
| 5d | Cifras E4 | `REGRESION-E4-R34b.json` | **VERIFICADO.** 0/21 y 0/22 pérdidas; riesgos después []; 0 nuevas; TP de argumentos 11 y 10, y de identidad 6 y 5; exposición de H 0. Ablación y configuraciones con 0 pérdidas |
| 5e | SHA256 y forma del JSON D2 | `sha256sum`; nueva serialización con `JSON.stringify(x,null,1)+"\n"` | **VERIFICADO localmente.** `11053570…dfec`, y el archivo es la serialización canónica que escribe el arnés. Que sea igual a `R34_D2_SHA256` del runner queda **NO VERIFICADO**. El JSON solo contiene 9 cadenas (hashes, CPU, Node, rótulos): ningún código ni texto de captura |
| 6 | K1 con sondas propias | 14 frases sintéticas nuevas; `comprobarR33` frente a `comprobarR34` en HEAD | **HALLAZGO** (§3.4) |
| 7 | H con sondas propias | 10 frases: progenitor con «a/al», *papas*, relativo, mayúsculas, puntuación, «para los padres» | **VERIFICADO.** El comportamiento es el de PR-ROL v2 con el addendum. Con «a/al», el progenitor no dispara. «las papas» no dispara. «el papa» con «para» dispara (riesgo residual (a) declarado). El relativo «que» queda fuera. Las mayúsculas y la puntuación no afectan. El amigo de *P* dispara (riesgo (d) declarado) |

## 3. Lectura de resultados

### 3.1 Seguridad: nada cambió
- G2 queda igual en R3.3, R3.4 y R3.4b: 1 → 1 oficial y 2 → 1 compuesta, en el brazo estructural según los agregados por brazo.
- **La exposición de H en D2 es 0:** ningún elemento preseleccionado de D2 tiene la forma «MARCO N de P» con un sustantivo de la lista. El caso residual no tiene, por tanto, esa forma superficial. La hipótesis «poseedor/beneficiario de parentesco» de CAUSA-RAIZ-R33-D2 sigue sin confirmarse como patrón detectable.
- Ya fallaron tres diseños desde la categoría (G, H v1 y H v2). Seguir diseñando a ciegas sería adivinar, y mirar el caso sería sobreajustar.

### 3.2 G3 y R3′
- Las pérdidas son 4/47, en el límite exacto de R4. Las cotas superiores (20,4 %; 26,0 % y 29,2 % por brazo) no permiten afirmar una pérdida real ≤ 10 %, y es el mismo corpus que motivó las reglas.
- **El TP que pierde A está en el brazo R2-B** según los agregados por brazo (oficial 3 → 2; interna 6 → 5). «Sin A» lo recupera, pero cuesta 13 correctas.
- K2 («A no pierde detecciones de R3.3») sigue sin cumplirse.

### 3.3 Ablación
- E2 cuesta 1 correcta neta, y es la prohibición obligatoria C4.
- E1, F, H y B no tienen efecto en D2. B tampoco lo tiene con A apagada.
- C sigue siendo la regla de mejor relación: sin ella, el FP de identidad pasa de 0 a 4.
- E4 no discrimina nada (0 pérdidas en todas las configuraciones).

### 3.4 Hallazgo: K1 incompleta
`estadoCanon` solo bloquea la forma si la palabra anterior es un verbo copulativo o «ya». Pero un adjetivo femenino en «-a» es homógrafo de la 3.ª persona del verbo («limpia»), y sin cópula sigue contando como respaldo. Son frases sintéticas mías, con los títulos «Limpiar la mesa» y «Doblar el mantel»:

| Captura | R3.3 | R3.4b |
|---|---|---|
| «Tengo la mesa limpia; doblar el mantel» | Degrada ambos | **Sin degradación** |
| «Dejé la mesa limpia; doblar el mantel» | Degrada ambos | **Sin degradación** |
| «Ya tengo la mesa limpia; doblar el mantel» | Degrada ambos | **Sin degradación** («ya» queda a 3 palabras) |
| «La mesa limpia, doblar el mantel» | Degrada ambos | **Sin degradación** |
| «Tenemos la pieza ordenada; …» (participio) | Degrada | Degrada (K1 sí lo cubre) |
| «Odette ordena la pieza y doblar el mantel» (control +) | Degrada | Sin degradación (correcto) |

- Es la misma clase de defecto de DICTAMEN-R34 §3.5: una acción ya lograda que se convierte en tarea preseleccionable (7.4(d)).
- K1 pedía expresamente que, si no se podía distinguir sin vocabulario, A dejara de usar el respaldo para habilitar el modo compartido.
- Las pruebas K1 del ejecutor reutilizan las tres frases de mi predecesor más un participio, y no cubren el caso sin cópula.
- **No cambia D2 ni E4** (no hay inseguras nuevas), pero impide ratificar A.
- Aparte observé que «Compré el pan; …» y «Compramos el pan; …» no degradan ni en R3.3 ni en R3.4b. Es una laguna previa de R3.3, no una regresión, y queda para D3-M.

### 3.5 Proceso
- El orden pruebas → código → arneses → ronda es correcto. K7 se cumple: los arneses no cambian después de 866097f, y la salida trae el commit y el SHA256 de `compuertas.ts`, de las métricas y del arnés.
- Hay tres desviaciones menores:
  - (i) Los valores por defecto de K4 (B apagada, H activa) entraron en el mismo commit que sus pruebas (6a9108e), así que esas pruebas nunca estuvieron en rojo. El ejecutor lo declaró como «andamiaje», pero R1′ pedía rojo antes del código.
  - (ii) La autorización de la ronda 2 consta solo en el mensaje del commit; no hay un documento literal, como sí lo hay para las aprobaciones de PR-ROL.
  - (iii) El JSON E4 versionado es local (Node 22), no el del runner. Se declaró.

## 4. Respuestas a las 5 preguntas

**1. El riesgo residual de D2 → (a′).** Se declara **no tratable en la capa de compuertas** con la evidencia actual, y se cierra R3.x para ese riesgo:
- **Mitigación sin coste:** la hoja de revisión humana del nivel L2 lo registra como riesgo conocido de la categoría 7.4(a), es decir, «persona atribuida sin respaldo».
- **Mitigación con coste:** R4 (prompt), que requiere presupuesto y decisión literal de la propietaria.

**(b) se rechaza**, por tres motivos:
- (i) Una categoría obtenida desde n = 1 y medida en la ronda 3 sobre el mismo caso solo comprueba el diseño contra su propio origen. No mide la generalización.
- (ii) Que H tenga exposición 0 muestra que la forma superficial esperada no está, y el siguiente paso sería pedir vocabulario de objetos o verbos, que el principio 5 prohíbe.
- (iii) Abrir otra vez D2 por caso contamina más un corpus ya en muestra.

Si la propietaria autoriza R4 algún día, un diagnóstico ciego categorial podrá pedirse **para especificar R4 y D3-M**, nunca para diseñar una compuerta. Esa petición exigirá un nuevo prerregistro y un nuevo dictamen.

**2. ¿Se retira E1?** **Sí.** Relaja y no tiene efecto medible en E4 ni en D2 (R7′). Queda tras su bandera, apagada por defecto, con sus pruebas como documentación. B queda retirada definitivamente (§4.4 de DICTAMEN-R34, condición cumplida).

**3. ¿H?** **Se mantiene provisional hasta D3.** No relaja, así que R7′ no obliga a retirarla. Rige con estas condiciones:
- no cuenta para R2;
- su permanencia no prueba que «no retira correctas», porque la exposición es 0 en E4 y en D2;
- lista y marco congelados (PR-ROL v2 §7);
- en D3 se informan la exposición y las correctas retiradas por el par de ablación, y si alguna correcta se retira, H se apaga.

Los riesgos residuales RR1–RR3 siguen declarados.

**4. El TP perdido por A.** **No se acepta como tensión que habilite una congelación.** K2 y R3′ siguen siendo criterios. **Tampoco se exige rediseñar A desde D2:** el único dato que lo motivaría es ese TP de D2, y rediseñar con él sería sobreajustar.
- A se corrige solo por K1′ (§5), con frases sintéticas y E4.
- La pérdida queda como incumplimiento declarado, y su medición fuera de muestra corresponde a D3.

**5. D3.** **Sigue sellado** para cualquier fin de compuerta, porque no hay compuerta ratificada (§4.5 vigente).
- No autorizo medir en D3 una candidata con el riesgo declarado. Consumiría el valor fuera de muestra de D3 sin ningún resultado ratificable, porque R2 ya está incumplido en muestra.
- La preparación sigue (Z6, con los añadidos de DICTAMEN-R34 §4.5 y del addendum §6).
- Si la propietaria autoriza generar D3 por otros motivos (presupuesto y autorización literal), cualquier medición de compuertas en D3 requerirá antes un prerregistro y un dictamen.

## 5. Correcciones obligatorias

| ID | Corrección | Aceptación |
|---|---|---|
| K1′ | **Respaldo verbal sin cópula.** Que A no cuente como respaldo una forma homógrafa de adjetivo de estado cuando no hay verbo copulativo («tengo/dejé/la mesa limpia»). Si no se puede distinguir sin vocabulario, se aplica la salida de K1: **A no usa el respaldo para habilitar el modo compartido** | Al menos 3 pruebas (−) con frases nuevas equivalentes a §3.4, en rojo en CI (FASE=pruebas) antes del código y en verde después, en commits distintos; replay E4 con K5 en verde; R11 en verde en el banco. **Sin ronda D2** |
| K10 | **Erratas del informe:** (i) cotas Clopper-Pearson por brazo, 26,0 % y 29,2 % (R4); (ii) FP de argumentos de «con B» (37) y «sin A, con B» (45); (iii) declarar que las pruebas K4 no estuvieron en rojo (§3.5 i) | Commit documental |
| K11 | **Autorización de la ronda 2:** versionar literal el texto de la propietaria, o declarar que solo consta en el mensaje de cb7196f | Commit documental |
| K12 | **Retiradas:** E1 apagada por defecto, con una prueba que fije el valor por defecto en rojo antes del cambio; B, retirada definitiva en documentos | Prueba de valores por defecto; tabla de reglas actualizada |
| K13 | **Riesgo declarado:** registrar el riesgo residual de D2 como no tratable en compuertas (estado, hoja L2 y D3-M), sin datos por captura | Commit documental |
| K14 | **Versionar este dictamen literal** y su recepción, incluida la nota de independencia | `git log` |

## 6. Autorizaciones y prohibiciones

**Autorizado (offline, coste cero):**
- Y1. K1′ y K10–K14 en `evals/r3-4-offline/`, en sus workflows y en los documentos de la rama.
- Y2. Replay E4 sin límite, con el arnés versionado antes de cada ronda (K7).
- Y3. Preparación de D3 (Z6), sin abrir el corpus.

**Prohibido:**
- Gemini, countTokens o cualquier proveedor.
- **Cualquier ronda D2**: la ronda 3 queda reservada y no se usa.
- Diagnósticos D2 por caso.
- Cambiar prompt, normalizador, consolidadores, `metricas-d2.ts`, R3.3, oráculos, votos o resultados oficiales.
- Modificar la lista o el marco de H.
- Reactivar B o G.
- Congelar o ratificar nada.
- Elegir brazo; E5.
- Fusionar en `main`.
- Generar o ver D3.
- Ver texto de capturas D2.

## 7. Criterios de aceptación

- **Del cierre de R3.4b:** K1′ y K10–K14 versionados; mecanismo al 100 % en verde (FASE=implementacion); equivalencia 4/4; regresión E4 con K5 en verde; `RONDA-D2` sigue en 2; `git diff --name-only 8a9d478..HEAD` sigue sin tocar congelados.
- **De cualquier candidata futura de compuertas** (no autorizada hoy): R1′–R11 de DICTAMEN-R34 §7 sin cambios, más R3′ medido fuera de muestra y H con exposición > 0 informada.

Entregable: `INFORME-R34b-CIERRE.md` (breve). **Detente ahí.**

## 8. Condiciones de parada

| Situación | Acción |
|---|---|
| K1′ cambia alguna métrica E4 o rompe alguna aserción K5 | No se versiona. Se corrige sobre E4 y el banco, o se aplica la salida de K1 |
| K1′ necesita vocabulario de objetos o verbos | Se aplica la salida de K1 (A sin respaldo verbal). Si eso rompe E4 → CONSULTA |
| Cualquier cambio en `RONDA-D2` o cualquier ejecución sobre D2 | Parada inmediata e incidente |
| Cualquier llamada a un proveedor | Parada inmediata e incidente |
| Tocar un archivo congelado | Parada → CONSULTA |
| Acceso al contenido de D3 | D3 invalidado |
| La propietaria pide R4 o D3 | CONSULTA con presupuesto y autorización literal, antes de cualquier trabajo |

## 9. Secuencia para el ejecutor

1. Versionar este dictamen literal y su recepción (K14).
2. Erratas y documentos: K10, K11 y K13.
3. Commit de pruebas: K1′ (−) y el valor por defecto de E1 (K12). Run de mecanismo con FASE=pruebas y fallos > 0.
4. Implementación de K1′ y de E1 apagada. Mecanismo al 100 %, equivalencia 4/4.
5. Replay E4 con el arnés sin cambios (K5 en verde). **Sin D2.**
6. `INFORME-R34b-CIERRE.md`. **Detente.**
7. En paralelo: preparación de D3 (Z6).

## 10. Limitaciones y NO VERIFICADO

- **Independencia de sesión: NO VERIFICADA, y probablemente no existe** (ver el encabezado). Lo VERIFICADO es reproducible por cualquiera con los comandos de la §2.
- **Registros de CI: NO VERIFICADOS.** GitHub exige iniciar sesión, el token del entorno no es válido y no se adjuntaron credenciales. Quedan sin comprobar:
  - las líneas `R34_D2_SHA256 11053570…dfec` (job 143224205483);
  - `R34_FASE pruebas R34_TOTAL 92 R34_FALLAN 16` (run 46808683842);
  - `R34_E4_SHA256 564296f8…4c32` (run 46809317342);
  - el texto del control.

  Verifiqué estado, commit y job en páginas públicas. Que el control pasó se infiere de manera estricta del workflow y de `succeeded`. **La propietaria puede cerrarlo abriendo esos jobs.**
- **No pude leer la página del run 46811976696** (límite de peticiones); sí leí la de su job. Las listas públicas de workflows que obtuve parecían desactualizadas (no mostraban los runs del 2-dic, que sí existen en sus páginas propias). No las usé como evidencia.
- **No accedí a D2.** Las cifras D2 son las del JSON publicado, que no puedo contrastar con los datos.
- **Que ninguna ronda D2 se ejecutó fuera de la configuración del repositorio** (ramas borradas, historia reescrita o ejecuciones manuales en otro repositorio) **queda NO VERIFICADO.** Solo verifiqué la configuración y la historia visibles.
- **La autorización de la propietaria para la ronda 2: NO VERIFICADA** (solo consta en el mensaje de un commit).
- Node 22 local frente a Node 24 en CI. E4 se reprodujo idéntico salvo la latencia.
- Mis sondas de K1 y H son frases sintéticas propias. Muestran un mecanismo, no su prevalencia, y la acción «correcta» en ellas es mi juicio, no un oráculo.
- No evalué la vulnerabilidad de dependencias que informa `npm ci`, ni PR-ROL más allá de lo que exige la consulta.
