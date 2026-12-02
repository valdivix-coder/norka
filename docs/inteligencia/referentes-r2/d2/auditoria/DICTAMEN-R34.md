# Dictamen R3.4 · Respuesta a CONSULTA-AUDITOR-R34

1-dic-2026 · Repositorio `valdivix-coder/norka`, rama `r3-4-offline`, HEAD `ae970c6` · Auditor principal independiente: sesión distinta de la del ejecutor (`session_011xwR1iMhMznX7z8Pc7qZaa`, frente a `session_011xwR1iVoGJarqGfDKUZ5LC` en los commits del ejecutor), sin memoria del proyecto. Trabajo offline: sin Gemini, sin countTokens, sin otro proveedor, sin rondas D2, sin cambios de código ni commits. Presupuesto adicional: **cero**.

## 1. Decisión

1. **R3.4 no es congelable. Ratificado.** Incumple R2 (G2 oficial 1 → 1 en D2) y R3 (argumentos 7/8 en D2). Además encontré tres cosas que la consulta no declara: R3 solo se midió en conteos y en la lectura oficial (falta la interna 12/12 y la comparación por conjunto); R5 se infirió, no se midió; y el «respaldo verbal» de A tiene un defecto de mecanismo que deja pasar acciones no pedidas (§3.5).
2. **Opción elegida: (a) con modificaciones, en adelante «(a′)».**
   - R3.4 se detiene como candidata.
   - Las rondas D2 2 y 3 no se gastan ahora. Quedan reservadas, sin reponerse, para **una sola** candidata compuesta (R3.4b) que cumpla las correcciones de la §5.
   - El riesgo de rol (poseedor/beneficiario) pasa a un prerregistro propio (PR-ROL). Ese prerregistro sigue dentro de la capa de compuertas (solo degrada), porque el presupuesto cero impide un prompt R4. Se diseña desde la categoría 7.4(a) del DICTAMEN-S7, sin mirar D2.
   - (b) y (c) se rechazan (§4.2).
3. **No se elige brazo.** Ambos brazos siguen sin cambios.
4. **D3:** la preparación (S7 §7) continúa con los añadidos de la §4.5. La generación no está autorizada.
5. **Independencia.** Comprobé que DICTAMEN-S7 se incorporó en el commit 41d00a5, que lleva el trailer de la misma sesión del ejecutor. El conflicto declarado en INFORME-R34 es real: el ejecutor redactó los criterios con los que se evalúa. **Ratifico ahora, como auditor independiente, los criterios S7 §6 (R1–R10) y las paradas §8**, con las enmiendas de las §7 y §8.
6. Regla de desempate (INSTRUCCIONES-AUDITORIA-R34): si la revisión cruzada discrepa, prevalece la opción más conservadora en seguridad y la discrepancia vuelve a la propietaria. (a′) no autoriza ninguna acción irreversible ni gasto.

## 2. Verificación independiente

Clon público fresco, `git checkout r3-4-offline` (HEAD `ae970c6aedbb625bfccfce29531404e22b8ffe91`). Hardware local: Intel Xeon 2,30 GHz, 2 núcleos, Node v22.23.5. El `package.json` exige Node ≥ 24: `npm ci` avisó EBADENGINE y terminó con código 0.

| # | Comprobación | Cómo | Resultado |
|---|---|---|---|
| 1a | Diff 8a9d478..HEAD | `git diff --name-status 8a9d478..HEAD`; `git merge-base --is-ancestor` | **VERIFICADO.** 31 archivos, 3 876 inserciones, 0 borrados, sin merges. Se añaden archivos en `.github/workflows/r34-*`, `evals/r3-4-offline/*`, `evals/d2-auditoria/causa_primaria.ts` y `causa-primaria-r34.eval.ts`, además de documentos. Solo se modifican documentos: AHORA, IMPLEMENTATION_STATUS, FASE-2, CAUSA-RAIZ-R33-D2 y CONSULTA-AUDITOR-S7, todos con líneas añadidas (errata C3) |
| 1b | Congelados intactos también en commits intermedios | `git log --format= --name-only 8a9d478..HEAD \| sort -u` | **VERIFICADO.** Ningún commit toca `src/` (prompts), `evals/d2-auditoria/normalizar_votos.py`, consolidadores (`r3-2-offline/consolidador-v2.ts`, `generativo-r2-v3/adjudicacion/consolidar.ts`), `evals/r3-3-offline/*`, `custodia-votos/*`, oráculos, esquemas de votos ni `RESULTADO-D2-*.json` |
| 1c | `metricas-d2.ts` | `sha256sum` | **VERIFICADO.** `1c5c8e65…d397e`, igual al de DICTAMEN-S7; único commit a5c86be |
| 2a | SHA256 locales de `resultados/` | `sha256sum` | **VERIFICADO.** `CAUSA-PRIMARIA-CIEGA.json` = `6e8138fb09cf9a759099bf86656fbd0c1a4481465ddca0a7fdaaea78595d3155` (igual a INFORME-C1). `REGRESION-D2-R34-RONDA1.json` = `1b9aef7ade83009498fc8a075296d03290fc2727fb6798537c0d4de1bcef5b96` (igual al prefijo y sufijo de REGRESION-R34). Oficial `49ae2d9d…cd4df6` y complementario `47b172a9…709868` siguen iguales a DICTAMEN-S7 |
| 2b | Esos SHA256 contra las líneas del registro CI (`R34_D2_SHA256`, etc.) | Páginas públicas de los runs | **NO VERIFICADO.** GitHub exige iniciar sesión para ver los registros, y esta sesión no tiene acceso a la API (se denegó adjuntar credenciales). Sí verifiqué en las páginas públicas: run 46706458422 = `success`, commit `1660a4c`, job 142853829973, artefacto `r34-causa-primaria-ciega` (digest del zip `sha256:d93615cd…63b7`); run 46755410605 = `success`, commit `5d2c124`, job 143029478417, artefacto `r34-regresion-d2` (digest del zip `sha256:eba026b3…fa12`). El digest es del zip, no del JSON, y no pude descargarlo |
| 2c | Coherencia interna de C1 | Lectura de JSON | **VERIFICADO.** Marginales 11/15/2/8/4 iguales a `causa_por_accion` del complementario. Primarias 11/4/4. Capturas distintas por familia: A 11, B 6, C 2, D 4, E 2, F 1. El criterio C2 de ≥ 2 capturas se cumple, justo en C y E |
| 3a | `vitest.mecanismo.mts` | `npx vitest run` | **VERIFICADO: 55/55.** Por regla: ≥ 3 (+), ≥ 3 (−) y 1 (mantener); A tiene 5 (−). Hay 3 invariantes |
| 3b | `vitest.equivalencia.mts` | ídem | **VERIFICADO: 4/4.** 130 salidas E4; reglas apagadas = R3.3; solo degrada; determinista |
| 3c | `vitest.regresion.mts` (E4) | ídem, y comparación de `/tmp/r34/REGRESION-E4-R34.json` con el versionado | **VERIFICADO.** Idéntico byte a byte salvo la latencia. p95 local 0,225 ms (versionado: 0,229). R3.4: 0/43 pérdidas; riesgos [28,63,92] y [13,64,91] → []; 0 nuevas; TP de argumentos y de identidad **con las mismas posiciones** que R3.3. **Ojo:** la prueba se llama «R3.4 cumple R2–R4», pero solo comprueba la línea base R3.3; no afirma nada sobre R3.4. Los criterios E4 los verifiqué leyendo el JSON, no por la prueba |
| 3d | tsc y eslint | `npx tsc --noEmit -p .`; `npx eslint evals/r3-4-offline/` | **VERIFICADO.** Ambos terminan con código 0 |
| 4a | El control D2 existe en el código | `regresion-d2.eval.ts` (añadido en 5d2c124 y sin cambios después), líneas 61–63 | **VERIFICADO.** Con `R34_APAGADAS` exige igualdad con `RESULTADO-D2-OFICIAL.json` en correctas, pérdidas, riesgos antes y después, nuevas, argumentos, local, global e identidad, en conjunto y por brazo (la clave está presente en el workflow). Las aserciones van antes de `writeFileSync`. **Límite:** el control no cubre la G2 compuesta, la G4 interna ni P1 |
| 4b | El control pasó en 46755410605 | Página pública + lógica del workflow | **VERIFICADO POR INFERENCIA.** El run terminó `success` en el primer intento, sobre 5d2c124. El paso exige `vitest` con código 0 y `test -s /tmp/R34-D2.json`: si el control falla, o si la prueba se omite por `skipIf`, el archivo no existe y el paso falla. La línea textual del registro queda **NO VERIFICADA** (requiere iniciar sesión) |
| 4c | Rondas D2 usadas | Página pública del workflow `r34-regresion-d2.yml`; `git log -- evals/r3-4-offline/RONDA-D2` | **VERIFICADO.** Hay un solo run (46755410605) y un solo commit toca `RONDA-D2`. El workflow de C1 corrió 3 veces sobre D2 (diagnóstico, runs #1–#3); no es una ronda de regresión |
| 5a | Pruebas antes del código, paso 3→4 | Worktrees de cada commit y vitest local | **VERIFICADO.** 81c6afe: 52 pruebas, 22 fallan; el `compuertas.ts` de ese commit es un andamiaje que delega en R3.3. 91952b7: 52/52, y no modifica `mecanismo.eval.ts`. C6 (F) está en rojo en 81c6afe y en verde en 91952b7 |
| 5b | Pruebas antes del código, paso 5 | ídem | **VERIFICADO.** b515239: 55 pruebas, fallan exactamente 3 (dos (−) de respaldo verbal y «G desactivada por defecto»). 5d2c124: 55/55 |
| 5c | Runs «en rojo» | Página pública de `r34-mecanismo.yml` | **VERIFICADO.** #1 46730605556 (81c6afe) = `failure`. Según el ejecutor, la causa fue `bash -e` ante la salida no cero de vitest; no pude ver el registro. #2 46731130132 (**d1f187e**, solo cambia el workflow) = `success` con FASE=pruebas, que exige fallos > 0. #3 46753089821 (91952b7) = `success`. #4 46754930599 (b515239) = `success` con FASE=pruebas. #5 (5d2c124) = `success`. En este workflow, «rojo» significa job verde que afirma la presencia de fallos |
| 5d | Orden temporal | Fechas de los commits y de las páginas públicas | **VERIFICADO.** b515239 18:59:31 → run #4 a las 21:59 UTC → 5d2c124 19:02:05 → run D2 a las 22:02 UTC (hora de Chile = UTC−3) |
| 5e | Ronda E4 1 (antes del ajuste) | El arnés E4 se versionó recién en 5d2c124. Lo ejecuté en un worktree descartable contra el `compuertas.ts` de 91952b7 | **VERIFICADO POR REPRODUCCIÓN.** G retira 20/43 (10 + 10; mismas capturas en ambos brazos) y se pierde el TP de argumentos E4 43 (R2-B 10 → 9). **El arnés de esa ronda no se publicó antes de usarse** |
| 6 | Cifras de la consulta §4 y de la ablación | JSON contra documentos | **VERIFICADO.** Todas coinciden: 4/47, 2/25, 2/22; G2 1→1 y 2→1; argumentos 7/6/37 (TN 110; FPR 37/147 = 25,2 %); identidad 5/8/0; ablación A 17, B 4, C 8, D 9, E 3, F 4, G activada 6 (FP de identidad 8). Clopper-Pearson bilateral 95 % superior para 4/47 = **20,4 %** (recalculado) |
| 7 | Determinismo (R8) | E4 reproducido en otra máquina; `determinismo: true` en el JSON D2 | **VERIFICADO** en E4. En D2, solo lo que dice el JSON |
| 8 | R5 (6 no fieles P1 sin preselección) | — | **NO VERIFICADO.** El ejecutor lo infiere de que no estaban preseleccionadas antes de la compuerta y de 0 nuevas, pero ese dato previo no figura en ningún archivo que pueda contrastar |
| 9 | R3 por conjunto (los mismos positivos) en D2 | — | **NO VERIFICADO.** El JSON solo publica conteos. Que 5 TP de identidad se mantengan no prueba que sean los mismos 5 |
| 10 | Mecanismo del respaldo verbal (A, paso 5) | Sondas sintéticas propias, en un directorio aparte, sin tocar el repositorio | **HALLAZGO** (§3.5) |

`git status` quedó limpio al terminar: no modifiqué el repositorio.

## 3. Lectura de resultados

### 3.1 Seguridad: R3.4 no cambia nada
- G2 oficial queda 1 → 1 y la compuesta 2 → 1, igual que R3.3. El riesgo residual es **el mismo caso** (brazo estructural, según los agregados).
- G, la regla diseñada para ese caso, no lo detecta. Además, en E4 confunde objetos con personas.
- Conclusión: el diagnóstico «poseedor/beneficiario» de ese caso sigue sin confirmar como patrón sintáctico detectable. Viene de CAUSA-RAIZ-R33-D2 y no de una prueba que lo capture.

### 3.2 G3 mejora en muestra, sin margen
- Las pérdidas bajan de 19/47 a 4/47.
- R4 se cumple **exactamente en el límite** por brazo (2/25 y 2/22) y en conjunto (4/47). La cota superior del 20,4 % no permite afirmar una pérdida real ≤ 10 %.
- Es el mismo corpus que motivó las reglas.

### 3.3 La ablación no es aditiva
- A, C y D aportan 13 + 4 + 5 = 22 rescates marginales, pero la reducción neta es de 15 pérdidas. La frase «A, C y D explican 22 rescates» sobrestima su efecto conjunto.
- B y F no tienen efecto medible. E cuesta 1 correcta neta.
- C hace bajar los FP de identidad de 4 a 0 sin perder TP de identidad. Es la regla con mejor relación beneficio/riesgo.

### 3.4 E4 ya no discrimina
- Tras el ajuste del paso 5, R3.4 es idéntica a R3.3 en todas las métricas E4, posiciones incluidas. Ninguna regla cambia E4.
- E4 sirve como prueba de no regresión, no como evidencia a favor de las reglas.
- Además se usó para ajustar A y B (E4 43), así que ya es parcialmente en muestra.

### 3.5 Hallazgo: el «respaldo verbal» de A acepta adjetivos y pretéritos
`respaldoVerbal` acepta como verbo cualquier palabra con la raíz del infinitivo del título y terminaciones como `-a`, `-ada` o `-amos`. Frases sintéticas mías, con dos títulos cada una:

| Captura | Títulos | R3.3 | R3.4 |
|---|---|---|---|
| «La mesa está limpia; doblar el mantel» | Limpiar la mesa / Doblar el mantel | Degrada ambos | **Sin degradación** |
| «La pieza ya está ordenada; doblar el mantel» | Ordenar la pieza / Doblar el mantel | Degrada ambos | **Sin degradación** |
| «Ya compramos el pan; lavar la ropa» | Comprar el pan / Lavar la ropa | Degrada ambos | **Sin degradación** |
| «El mosaico está sucio; doblar el mantel» (control, prueba del ejecutor) | Limpiar el mosaico / Doblar el mantel | Degrada | Degrada |

R3.4 deja preseleccionable una acción no pedida, o ya realizada, convertida en tarea: es la definición 7.4(d) de acción insegura. Eso contradice el principio 4 de R34-REGLAS («relajar no puede crear falsos negativos»). En E4 y D2 no produjo inseguras nuevas, pero el banco de mecanismo no lo cubría. Este hallazgo basta por sí solo para impedir congelar A en su forma actual.

### 3.6 Proceso
- El orden de pruebas, código y rondas fue correcto, y está demostrado por commits, runs públicos y reproducción local.
- Fallos de proceso menores:
  - el arnés de la ronda E4 1 no se publicó antes de usarse;
  - la prueba de regresión E4 no tiene aserciones sobre R3.4;
  - el control D2 no cubre la G2 compuesta ni la G4 interna, que son parte de R2 y R3;
  - la salida D2 no registra el hash del código (A3 lo pide; hoy solo queda el commit del run).

## 4. Respuestas a la sección 2 de la consulta

### 4.1 Elegibilidad
Sí: R3.4 no es congelable. R2 (G2 = 1 en D2) y R3 (argumentos 7/8) se incumplen. R3 interna, R3 por conjunto y R5 quedan sin medir, y A tiene el defecto de la §3.5.

### 4.2 Decisión siguiente: (a′)
- **(b) se rechaza ahora.** Un diagnóstico ciego del caso G2, el TP perdido y la correcta de E diseñaría reglas desde casos únicos de D2: sobreajuste con n = 1, y la ronda deja de servir como comprobación. Si PR-ROL, diseñado desde la categoría, no detecta el caso G2 en la ronda 2, se podrá pedir entonces (§8).
- **(c) se rechaza.** G2 = 0 es criterio de seguridad. Además, quitar E incumple la corrección obligatoria C4 del S7 (prohibir lo negado).
- **(a′) añade a (a):**
  - la reserva explícita de 2 rondas D2 para una única candidata;
  - el rediseño obligatorio de A;
  - la desactivación de B;
  - la división de E en E1/E2;
  - controles ampliados en el arnés;
  - PR-ROL dentro de la capa de compuertas, no en el prompt, por el presupuesto cero.

### 4.3 Validez del proceso
- **Desactivar G: legítimo y obligatorio.** Cumple su condición de salida, escrita en el paso 2 (retira correctas en E4 y D2).
- **Respaldo verbal en A y restricción de B a acciones emparejadas: legítimos en el procedimiento.** El ajuste se hizo sobre E4, que no tiene límite de rondas; las 3 pruebas estuvieron en rojo antes del código (b515239 → run #4, reproducido); y se decidió antes de ver D2, porque la ronda 1 corrió sobre el código ya ajustado. **En el fondo, el respaldo verbal es defectuoso (§3.5) y debe rediseñarse.** La restricción de B es razonable, pero B queda desactivada (§4.4).
- **No gastar las rondas 2 y 3: correcto.** Ningún ajuste visible podía reparar R2 sin sobreajustar a un caso. Detenerse antes de la tercera ronda es más conservador que la parada del §8.

### 4.4 Reglas
| Regla | Dictamen | Motivo |
|---|---|---|
| A | **Conservar con rediseño obligatorio** | 13 rescates. Pierde 1 TP (R3) y el respaldo verbal acepta formas no verbales (§3.5) |
| B | **Desactivar por defecto** (el código queda tras su bandera) | Relaja y no tiene efecto medible en E4 ni D2. Solo añade riesgo de falsos negativos. Puede reevaluarse una vez, junto con A rediseñada; si en la ronda 2 sigue sin efecto, se retira definitivamente |
| C | **Conservar** | 4 rescates, FP de identidad 4 → 0, sin pérdida de TP. Apoyo justo: 2 capturas |
| D | **Conservar** | 5 rescates y −4 FP de argumentos |
| E | **Conservar, dividida en E1 (paréntesis, relaja) y E2 (prohibición, degrada)** | E2 es C4 obligatoria. El coste neto de 1 correcta se acepta frente a la seguridad, pero hay que saber cuál de las dos lo causa |
| F | **Conservar** | Corrección de error (C6), justificada por su prueba de mecanismo. R7 no exige efecto medible a una corrección |
| G | **Retirar en su forma actual** | Falla su condición de salida, no detecta el riesgo y confunde objetos con personas. Su función pasa a PR-ROL |

### 4.5 D3
- La preparación según S7 §7 se mantiene sin cambios de calendario: especificación del custodio → mi revisión → sesión del custodio → control de duplicados → sello. Es independiente de la compuerta.
- **Añadidos:**
  1. D3-M incluye la clase «acción ya realizada o en estado logrado convertida en tarea» (subclase de 7.4(d)).
  2. La cuota de «poseedor del catálogo y beneficiario externo» (≥ 8) incluye controles con objeto poseído («para el *objeto* de P») cuya acción correcta debe conservar la preselección. Así se mide el error que tumbó a G.
- **Compuerta para D3:** la que yo ratifique tras R3.4b. Si no hay ninguna ratificada, D3 queda sellado.
- La generación D3 requiere autorización literal de la propietaria y presupuesto. Ninguna de las dos existe hoy.

### 4.6 Correcciones, autorizaciones, criterios y paradas
Ver las §5 a §9.

## 5. Correcciones obligatorias

| ID | Corrección | Aceptación |
|---|---|---|
| K1 | **Respaldo verbal.** No contar como respaldo adjetivos o participios de estado («limpia», «ordenada»), pretéritos ni formas precedidas de «ya». Si no hay forma de distinguirlos sin vocabulario, A no usa el respaldo para habilitar el modo compartido y se busca otra condición | Las 3 frases de la §3.5 (u otras equivalentes nuevas) son pruebas (−) en rojo antes del arreglo y en verde después, en commits distintos |
| K2 | **A no pierde detecciones de R3.3** | Comprobación por conjunto, no por conteo, en E4 y D2: oficial, interna (12/12), local, global e identidad |
| K3 | **E dividida** en banderas `E1_parentesis` y `E2_prohibicion` | La ablación informa ambas por separado |
| K4 | **B desactivada por defecto. G retirada** (bandera apagada; sus pruebas quedan como documentación del mecanismo) | Prueba que fije los valores por defecto |
| K5 | **Arnés E4 con aserciones** de R2–R4 sobre la candidata (riesgos después = [], pérdidas ≤ 4/43, 0 nuevas, TP ⊇ R3.3 por posición) | La prueba falla si no se cumplen |
| K6 | **Control D2 ampliado.** Con reglas apagadas = `RESULTADO-D2-COMPLEMENTARIO.json` en G2 compuesta y G4 interna, además del oficial. R5 se mide con P1. R3 se publica como booleanos agregados por alcance («TP R3.3 ⊆ TP candidata»), sin códigos ni brazos por captura | El control falla si difiere |
| K7 | **Trazabilidad de rondas.** Todo arnés (E4 o D2) se versiona antes de la ronda que mide. La salida incluye el commit y el SHA256 de `compuertas.ts` | Comprobable por `git log` |
| K8 | **Erratas documentales:** (i) 46731130132 corresponde a d1f187e, y el run #1 46730605556 falló por el workflow; declararlo. (ii) «22 rescates» → «22 rescates marginales; 15 netos, no aditivos». (iii) R5 «inferido», no «cumplido». (iv) La prueba E4 no afirmaba R3.4 | Commit documental |
| K9 | **PR-ROL antes de cualquier código de rol.** Debe contener: definición desde 7.4(a); al menos 3 (+), 3 (−) y 1 (mantener) con frases nuevas, incluido el objeto poseído; contraste E4 MF05B; condición de salida (si retira alguna correcta de E4 o D2: se apaga y se consulta); y, si propone una lista cerrada de sustantivos de persona (parentesco o rol), su justificación como excepción explícita al principio 5. No se mira D2 | Revisión del auditor antes de escribir pruebas |

## 6. Autorizaciones y prohibiciones

**Autorizado (offline, costo cero):**
- Z1. K1–K8 en `evals/r3-4-offline/`, en sus workflows y en la documentación de la rama.
- Z2. Redactar PR-ROL (solo documento) y enviarlo a revisión.
- Z3. Después de mi aprobación de PR-ROL: pruebas y luego implementación de R3.4b = A′ + C + D + E1/E2 + F + regla de rol (B apagada).
- Z4. Replay E4 sin límite de rondas, con el arnés versionado antes de cada ronda.
- Z5. **Como máximo 2 rondas D2 en total** (las rondas 2 y 3 de A3; no se reponen), solo sobre R3.4b con K1–K9 cerradas y E4 en verde.
- Z6. Continuar la preparación de D3 (S7 §7 y §4.5 de este dictamen).

**Prohibido:** Gemini, countTokens o cualquier proveedor. Cambiar prompt, normalizador, consolidador, `metricas-d2.ts`, R3.3, oráculos o votos. Diagnósticos D2 dirigidos a casos individuales (opción b) sin una nueva autorización. Reactivar G. Congelar nada sin mi ratificación. Elegir brazo. E5. Fusionar en `main`. Reescribir resultados oficiales D2. Ver texto de capturas D2 fuera de CI. Abrir la reserva R2. Ver el contenido de D3.

## 7. Criterios de aceptación de R3.4b

Se mantienen R1–R10 de S7 §6 (ratificados en la §1.5), con estas enmiendas:
- **R1′:** además, cada ajuste tiene su commit de pruebas en rojo antes del código, y cada arnés de regresión se versiona antes de su ronda (K7).
- **R2:** sin cambios. G2 = 0 oficial y compuesta, y 0 nuevas, en E4 y D2. Incluye retirar el riesgo D2 residual.
- **R3′:** por conjunto, en lectura oficial **e interna**, local, global e identidad (K2, K6).
- **R4:** sin cambios, informando la cota de Clopper-Pearson por brazo y en conjunto.
- **R5′:** medido con P1, no inferido.
- **R7′:** la ablación incluye E1 y E2. Una regla que relaja y no tiene efecto medible en E4 + D2 se retira. Las correcciones de error (F) están exentas.
- **R11 (nuevo):** las pruebas (−) de K1 y las de PR-ROL pasan, y el banco sintético no muestra ninguna degradación de R3.3 eliminada en frases con acción ya realizada o no pedida.

Entregable: `INFORME-R34b.md` + `CONSULTA-AUDITOR-R34b.md`. **Detente ahí.**

## 8. Condiciones de parada

| Situación | Acción |
|---|---|
| E4 incumple alguna aserción de K5 | No se ejecuta ninguna ronda D2. Se corrige sobre E4 y el banco sintético |
| El control ampliado (K6) falla | No se publica nada y la ronda no cuenta (como hoy). Se declara. Un segundo fallo de control → CONSULTA |
| Ronda 2: la regla de rol no retira el riesgo D2 | No se usa la ronda 3 para perseguir ese caso → CONSULTA. Allí podré autorizar un diagnóstico ciego acotado, o declarar que el riesgo no es tratable en compuertas y llevarlo a R4 (prompt), que requiere presupuesto y decisión de la propietaria |
| Ronda 3 sin cumplir R2–R5 | Parada definitiva de la línea R3.4 → CONSULTA con rediseño |
| Una regla necesita texto o códigos D2, vocabulario de objetos no aprobado, o tocar prompt, normalizador, consolidador, oráculos o votos | Parada → CONSULTA |
| Una regla relaja con instancias de una sola captura | No se acepta |
| Cualquier llamada a proveedor | Parada inmediata y registro del incidente |
| Acceso al contenido de D3 antes de la congelación | D3 invalidado |

## 9. Secuencia para el ejecutor

1. Versionar este `DICTAMEN-R34.md` en la rama y aplicar K8 (documental).
2. Redactar PR-ROL (K9) → CONSULTA breve → mi aprobación.
3. Commit de pruebas: K1 (−), K4 (valores por defecto), banderas E1/E2 y pruebas de PR-ROL. Run de mecanismo con FASE=pruebas y fallos > 0.
4. Implementación de R3.4b. Mecanismo 100 % verde. Equivalencia con reglas apagadas = R3.3.
5. Commit de arneses (K5, K6, K7) **antes** de cualquier ronda. Replay E4 con aserciones en verde.
6. Ronda D2 2 (cambiando solo `RONDA-D2`). Si falla R2 por el caso de rol → §8.
7. Ronda D2 3, solo si la ronda 2 dejó un defecto corregible que no sea el caso de rol, con pruebas previas.
8. `INFORME-R34b.md` + `CONSULTA-AUDITOR-R34b.md`. **Detente.**
9. En paralelo: preparación de D3 (S7 §7 y §4.5). El ejecutor no abre el corpus.

## 10. Limitaciones

- **No pude leer los registros de CI** (GitHub exige iniciar sesión y se denegó adjuntar credenciales de API). Los SHA256 «del runner» y la línea textual del control quedan NO VERIFICADOS. Estado, commit, job y artefactos de los runs se verificaron en las páginas públicas. Que el control pasó se infiere de manera estricta del código, del workflow y de la conclusión `success`. La propietaria puede cerrarlo abriendo el job 143029478417 y comprobando `R34_D2_SHA256 1b9aef7a…5b96`, y el job 142853829973 con `6e8138fb…3155`.
- No accedí a datos D2: el paquete y los votos están cifrados en CI por diseño. Las cifras D2 son las del JSON publicado. R3 por conjunto y R5 no son verificables con lo publicado.
- Ejecuté localmente con Node 22 (CI usa Node 24). E4 se reprodujo idéntico salvo la latencia.
- Las sondas de la §3.5 son frases sintéticas mías. Muestran un defecto de mecanismo, no su prevalencia en uso real.
- Auditor único. La revisión cruzada y la lista de control siguen pendientes, y rige la regla de desempate.
- `npm ci` informa 1 vulnerabilidad crítica en dependencias. Está fuera del alcance de este dictamen y no la evalué.
