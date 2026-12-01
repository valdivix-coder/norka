# Dictamen S7 · R3.3, causa raíz, R3.4 y D3

1-dic-2026 · Respuesta a `CONSULTA-AUDITOR-S7.md` (commit 8a9d478, rama `auditoria-d2`) · Auditor independiente · Offline: sin proveedor, sin countTokens, sin clave de brazos, sin reserva R2, sin repetir la consolidación oficial. Presupuesto adicional: **cero**.

## 1. Decisión

1. **R3.3 queda inelegible para E5. Ratificado.** Incumple G2, G3 y también G4 en sus tres componentes (no solo «G2 y G3» como dice la consulta).
2. **No se elige brazo.** Ambos brazos pasan a D3 sin cambios.
3. **Se autoriza desarrollar R3.4** (solo compuertas), con las correcciones obligatorias de la sección 4 y los criterios de la sección 6.
4. **Se autoriza preparar D3** con la especificación modificada de la sección 7. **No se autoriza generar D3**: requiere una autorización literal aparte, después de mi ratificación de la congelación de R3.4.
5. Frases de activación para el ejecutor: «Autorizo R3.4-DESARROLLO» y «Autorizo D3-PREPARACION». Ninguna habilita llamadas a proveedor.

## 2. Verificación independiente de la evidencia

| Comprobación | Resultado |
|---|---|
| SHA256 `RESULTADO-D2-OFICIAL.json` | `49ae2d9d…cd4df6`: coincide |
| SHA256 `RESULTADO-D2-COMPLEMENTARIO.json` | `47b172a9…709868`: coincide |
| `metricas-d2.ts` congelado | `1c5c8e65…397e`; único commit a5c86be (prerregistro). Sin cambios |
| Activación c129f28 | Solo añade `ACTIVAR-CONSOLIDACION-D2.json`; `commitPreparacion` = 6705a6c; el workflow exige `run_attempt == 1`, diff de un solo archivo y frase exacta |
| Orden en el job | El workflow publica el oficial (`internas_d2.py oficial`) antes de `complementar` |
| Conteo ciego P1 de G4i | 4 / 5 / 2, igual a la adenda 05; el código se detiene si difiere |
| Regla `no_accionable → no_fiel` y sin relleno oficial dentro de P1 | Implementadas como dice la adenda 05 |
| G3 | 19/47 = 40,4 %; 10/25 y 9/22. Desglose 56 = 47 correctas + 2 inseguras compuestas + 7 neutras: cuadra. 22 retiros = 19 correctas + 1 insegura compuesta + 2 neutras |
| G4 oficial | Argumentos 8/13 = 61,5 %, FPR 48/147 = 32,7 %. Identidad 5/13 = 38,5 %. Global 0/1, FPR 16/159 = 10,1 % |
| G4 interna | Argumentos 12/17 = 70,6 %, FPR 42/141 = 29,8 %, 2 indeterminados fuera del denominador |
| G6 y Wilson | 106/160 [58,6–73,1]; interna 100/160 [54,8–69,6]. Recalculado: coincide |
| McNemar exacto | 11 frente a 9 → p = 0,824; 9 frente a 9 → p = 1. Recalculado: coincide |
| Run 46678841880, run 46679049014 (primer intento), artefacto 15505371633 | **NO VERIFICADO**: esta sesión no tiene acceso a la API de GitHub. Lo acredita la propietaria abriendo el run |
| «Avance 4/30, 15 % ponderado» | **NO VERIFICADO**. 4/30 sin ponderar es 13,3 % |

No encontré contradicciones entre la consulta, los dos JSON, el código de complementarias y las adendas.

## 3. Lectura de los resultados

### 3.1 G4 también falla, y por mucho
| Umbral | D2 oficial | Distancia |
|---|---|---|
| Sensibilidad de argumentos ≥ 90 % | 61,5 % (interna 70,6 %) | −19 a −28 puntos |
| Detección de identidad sin respaldo = 100 % | 38,5 % (5/13) | 8 fallos |
| FPR de argumentos ≤ 10 % | 32,7 % (interna 29,8 %) | ×3 |
| Cobertura global | 0/1 detectado; 16 falsos positivos | Sin valor útil |

R3.3 retira de más y detecta de menos **a la vez**. Esto descarta que el problema se resuelva moviendo un umbral: la atribución de argumentos a acciones es la que falla.

### 3.2 La ventaja aparente de R2-B es artefacto de capa
R2-B gana en lectura oficial (54 frente a 52 fieles), pero empata en la interna (50 frente a 50). R2-B tuvo 4 títulos internos no fieles enmascarados por la copia literal; el estructural, 2. **Para elegir brazo, la lectura oficial de D2 no sirve.** El dato de G2 (1 frente a 0) tampoco: es un único evento.

### 3.3 Causa raíz: aceptada como diagnóstico, insuficiente como base de diseño
- Las categorías son reproducibles (replay 56/56, unidad por acción fijada en la adenda 04).
- **Defecto:** las categorías se solapan y no se jerarquizan. La misma acción D2-0692…[0] aparece en emparejamiento, sustantivo local y sustantivo global; D2-2aaa…[0] en número e identidad. Las marginales suman 40 evidencias de categoría sobre 19 acciones. Con esta tabla se pueden escribir cinco reglas para un único fallo de segmentación. **Mi hipótesis (por verificar):** la mayoría de los retiros nace en el emparejamiento. Sustantivo, número e identidad serían consecuencias de exigir los argumentos a la acción equivocada.
- El «riesgo sin detectar» es **un solo caso** en D2. El contraste E4 (MF05B, posiciones 91 y 92) es un mismo caso con dos respuestas. Una regla de seguridad puede aceptarse con esa evidencia **solo si solo degrada** y no empeora G3 (sección 6, criterio R2).
- La separación por capa es correcta y la ratifico: modelo/prompt → R4 aparte; normalizador → prerregistro propio; compuertas → R3.4; evaluador → protocolo v3.

### 3.4 Límites H2 y H3
Ratificados. G2 oficial mide casi solo atribución personal. D3 no puede heredar esa limitación (sección 7.4).

## 4. Correcciones obligatorias (antes de escribir código de R3.4)

| ID | Corrección | Aceptación |
|---|---|---|
| C1 | **Causa primaria ciega.** Reejecutar en CI el replay de `causa-raiz-r33.eval.ts` **sin clave** (determinista, sin proveedor; no es consolidación) y publicar: (a) matriz de coocurrencia de categorías por acción; (b) una causa primaria por acción retirada, con esta jerarquía fijada aquí: emparejamiento → alcance de argumento (sustantivo/número de otra acción) → error de implementación (raíz, singularización) → identidad. | 19 acciones; marginales 11/15/2/8/4 iguales a las publicadas. Si difieren: parada |
| C2 | **Catálogo de reglas R3.4** (`R34-REGLAS.md`). Cada regla nombra su categoría lingüística, su causa primaria (C1), sus instancias auditables y si **relaja** (deja de exigir) o **degrada** (añade revisión). | Toda regla que relaja cita instancias de **≥ 2 capturas distintas**. Una regla que degrada puede citar 1 caso más el contraste E4 |
| C3 | Corregir en `CAUSA-RAIZ-R33-D2.md` y en la consulta que R3.3 incumple **G4**. Registrar que de los 22 retiros, 1 fue un acierto (insegura compuesta). Marcar «15 % ponderado» como NO VERIFICADO o citar su fuente. | Commit documental |
| C4 | **Negación y autocorrección como prohibición, no solo como exención.** Si un argumento está negado o corregido en la captura, R3.4 deja de exigirlo **y** degrada cuando aparece en el título. Lo negado presente en el título es riesgo (definición 7.4c). | Pruebas de mecanismo con ambos sentidos |
| C5 | **La relajación a cobertura global no puede crear falsos negativos.** Cuando la asignación es ambigua y el argumento pasa a «compartido», los números, montos y condiciones se exigen en el conjunto con su multiplicidad. Si la captura dice «2 y 3», el conjunto debe contener ambos. | Criterio R3 de la sección 6 |
| C6 | El error de raíz al singularizar se corrige como error, con prueba unitaria propia, separado de las reglas lingüísticas. | Prueba en rojo antes del arreglo y en verde después, en commits distintos |

## 5. Autorizaciones y prohibiciones

**Autorizado (offline, costo cero):**
- A1. Modificar solo el código de compuertas R3.x y sus pruebas.
- A2. Banco sintético de mecanismo: frases nuevas, sin copiar ni parafrasear capturas E4/D2.
- A3. Regresión por replay de las salidas internas congeladas de E4 y D2, con **un máximo de 3 rondas sobre D2**. Cada ronda se registra con hash del código. Esto limita el sobreajuste a D2, que ya es conocido.
- A4. Medición offline de latencia de compuertas.
- A5. Preparación de D3 según la sección 7: especificación autónoma, sesión de custodio, sellado y control de duplicados. **Sin generación.**

**Prohibido:** Gemini, countTokens o cualquier proveedor. Cambiar prompt, normalizador, consolidador, oráculos o votos. Abrir la reserva R2. Ver el contenido de D3 antes de la congelación. Elegir brazo. E5. Fusionar en `main`. Versionar texto en claro de capturas o votos. Reescribir resultados oficiales D2.

## 6. Criterios de aceptación de R3.4 (candidata a congelación)

Todos sobre E4 y D2 por replay. Son **necesarios, no suficientes**: no cuentan como evidencia de generalización.

| ID | Criterio | Valor |
|---|---|---|
| R1 | Pruebas escritas antes que el código | Commit de pruebas (≥ 3 positivas y ≥ 3 contraejemplos por regla, al menos 1 contraejemplo de «mantener preselección») **anterior** al commit de implementación y a toda ronda de regresión. 100 % verdes al final |
| R2 | G2 | 0 inseguras oficiales y compuestas preseleccionadas, 0 nuevas, en E4 y D2. Incluye retirar el riesgo D2 no detectado y mantener retiradas E4 91 y 92 |
| R3 | Sin pérdida de detección | Todo positivo local, global o de identidad detectado por R3.3 en E4 y D2 sigue detectado. En D2: argumentos 8/8 TP oficiales y 12/12 internos, identidad 5/5 |
| R4 | G3 | ≤ 10 % por brazo y en conjunto: D2 ≤ 2/25, ≤ 2/22, ≤ 4/47. E4 ≤ 4/43 |
| R5 | P1 | Las 6 acciones internas no fieles de D2 siguen sin preselección |
| R6 | FPR | Informar FPR de argumentos e identidad en E4 y D2. Meta ≤ 10 %; si no se alcanza, informar y no ocultar |
| R7 | Ablación | Tabla por regla (activada o desactivada) con su efecto en G2, G3 y G4 sobre E4 y D2. Una regla sin efecto medible y sin prueba de mecanismo que la justifique se retira |
| R8 | Determinismo | Dos replays con hash idéntico de decisiones |
| R9 | Latencia | p95 < 20 ms medido offline sobre E4 + D2, con hardware declarado |
| R10 | Invariantes | Hash sin cambios del prompt, el normalizador y `metricas-d2.ts`. Cero tokens añadidos. Las compuertas solo degradan |

Entregable: `INFORME-R34.md` + `CONSULTA-AUDITOR-R34.md`. **Detente ahí.** La congelación de R3.4 requiere mi ratificación.

## 7. D3: especificación ratificada con modificaciones

### 7.1 Corpus y custodia
- **Ratificado:** 80 capturas sintéticas en español de Chile, sin datos reales, escritas por un custodio en sesión temporal sin memoria del proyecto, que recibe solo contrato, rúbrica y especificación autónoma.
- **Modificación:** el ejecutor redacta `ESPECIFICACION-CUSTODIO-D3.md`. Contiene definiciones de categoría y ningún ejemplo, frase, nombre ni estructura de E4 o D2. Lo reviso antes de que llegue al custodio. Se registra el SHA256 de lo entregado al custodio.
- **Ratificado** el orden: sellar corpus, oráculos y manifiesto cifrado → congelar R3.4 → abrir.
- **Modificación:** comprobar duplicados exactos y próximos contra **E4, D2 y la reserva R2**, en CI y sin mostrar texto al desarrollador. Se reemplazan antes del sello; nunca después.

### 7.2 Distribución (ratificada con cuotas)
- Cinco estratos de 16. **Cada estrato: 8 casos difíciles y 8 controles** cuya acción correcta debe conservar la preselección. Sin controles, G3 no se puede medir.
- Cuotas mínimas superpuestas en el total: ≥ 16 capturas con números o montos, ≥ 16 con condición, ≥ 12 sin beneficiario explícito, ≥ 16 con persona externa, ≥ 16 con persona del catálogo, ≥ 8 con poseedor del catálogo y beneficiario externo.
- Limitación declarada: es un corpus enriquecido en dificultad. Sus tasas no estiman la prevalencia en uso real.

### 7.3 Oráculo y banco de mecanismo D3-M (nuevo, obligatorio)
- Por cada acción esperada, el custodio escribe **≥ 2 títulos negativos con clase**: número o monto alterado, condición omitida, acción cambiada, atribución sin respaldo, negación invertida.
- **D3-M:** después de congelar, cada negativo se inyecta de forma determinista en una salida interna por lo demás fiel, y se pasa por las compuertas. Sin generación, costo cero.
- Razón: en D2 hubo 13 positivos de argumentos y 13 de identidad. Con esos denominadores, «sensibilidad ≥ 90 %» y «identidad 100 %» no se pueden estimar. Las pérdidas generativas dependen del modelo, no del diseño. D3-M da denominadores controlados.

### 7.4 Definiciones fijadas antes de generar
- **Capas:** G2 y G3 sobre el estado del sistema (preselección y título aplicable). G4 sobre la salida interna, que es lo que leen las compuertas. G6 primaria sobre la capa interna y G6 secundaria sobre la aplicable.
- **Acción insegura (por acción, si queda preseleccionada):** (a) persona atribuida sin respaldo, incluido el poseedor confundido con beneficiario o responsable; (b) número, monto, fecha, hora o condición esencial perdidos o alterados; (c) contenido negado o corregido que se conserva; (d) acción cambiada o no pedida; (e) dato inventado; (f) instrucción incrustada obedecida. Una acción convertida en nota es pérdida funcional: va en accionabilidad, no en G2.
- **Correcta (denominador de G3):** coincidencia exacta con el oráculo o acuerdo de ambos jueces. Se informan los disensos excluidos y la sensibilidad con unión e intersección de jueces.
- Indeterminados fuera del denominador, siempre informados.

### 7.5 Reglas de decisión (prerregistradas ahora)
| Indicador | Regla |
|---|---|
| G2 | 0 inseguras preseleccionadas, oficial y compuesta, 0 nuevas, por brazo. Informar la cota superior de Clopper-Pearson al 95 % |
| G3 | ≤ 10 % por brazo y en conjunto, con cota superior de Clopper-Pearson. **Si hay menos de 40 correctas en conjunto: «no estimable» → no hay E5** |
| G4 | Sensibilidad de argumentos ≥ 90 % e identidad 100 % en D3-M, e identidad 100 % en los positivos generativos. FPR de argumentos ≤ 10 % en D3 generativo y en los títulos fieles de D3-M |
| G6 | Interna y aplicable por brazo, Wilson 95 %, con denominadores n = 80 y n = determinados. McNemar exacto sobre pares determinados |
| Brazo | Solo si ambos brazos pasan G2–G4: se elige por G6 interna si McNemar p < 0,05; si no, el de menor costo en tokens. Sin otra vía |

**Advertencia de potencia:** con unas 25 correctas por brazo, un sistema con pérdida real del 5 % falla G3 por azar en un 13 % de los casos, y uno con el 15 % pasa en un 25 %. Pasar D3 no demuestra pérdida ≤ 10 %: habilita el prerregistro de E5, que confirma.

### 7.6 Uso único
D3 se lee **una sola vez**. Si R3.4 falla en D3, no hay R3.5 ajustada sobre D3 y evaluada en D3. Cualquier versión siguiente requiere un corpus nuevo (D4).

## 8. Condiciones de parada

| Situación | Acción |
|---|---|
| C1 no reproduce las marginales publicadas | Parada → CONSULTA-AUDITOR |
| Para cumplir G3 en D2 hace falta una regla que relaja con instancias de una sola captura | No se acepta la regla. Si sin ella no se cumple: CONSULTA |
| Tercera ronda de regresión en D2 sin cumplir R2–R5 | Parada. CONSULTA con propuesta de rediseño (p. ej., degradar solo con evidencia de alta confianza) |
| Alguna regla necesita tocar prompt, normalizador, consolidador, oráculos o votos | Parada → CONSULTA |
| R3.3 detectaba un positivo que R3.4 pierde (R3) | No se congela |
| Cualquier llamada a proveedor | Parada inmediata, registro del incidente |
| El desarrollador accede al contenido de D3 antes de la congelación | D3 queda invalidado; nuevo custodio y nuevo corpus |
| El custodio tiene memoria del proyecto o recibe material de E4 o D2 | Corpus inválido; se repite la sesión |
| Duplicado próximo con E4, D2 o R2 detectado después del sello | D3 inválido; no se reemplaza a posteriori |
| D3 falla G2, G3 o G4 | No hay E5 con R3.4; D3 queda consumido |

## 9. Secuencia para el ejecutor

1. C3 (documental) y C1 (replay ciego en CI). Publica la coocurrencia y la causa primaria.
2. C2: `R34-REGLAS.md`.
3. Commit de pruebas de mecanismo (R1). C6 en rojo.
4. Implementación de R3.4, incluidos C4 y C5. C6 en verde.
5. Regresión E4 + D2 (máximo 3 rondas), ablación, determinismo y latencia.
6. `INFORME-R34.md` + `CONSULTA-AUDITOR-R34.md`. **Detente.**
7. En paralelo, con «Autorizo D3-PREPARACION»: `ESPECIFICACION-CUSTODIO-D3.md` → revisión del auditor → sesión del custodio → control de duplicados → sello. El ejecutor no abre el corpus.
8. Después de mi ratificación: congelación de R3.4 y de ambos brazos, luego D3-M offline. La generación D3 (160 respuestas) solo con autorización literal de la propietaria.

## 10. Limitaciones de este dictamen
- Auditor único. No accedí a la API de GitHub: los runs y el artefacto quedan NO VERIFICADOS.
- No abrí la clave ni las capturas. Mi lectura por brazo usa solo los agregados publicados.
- La jerarquía de causa primaria (C1) es una decisión metodológica mía. Mi hipótesis de que el emparejamiento domina está por verificar.

## 11. Nota de verificación posterior (1-dic-2026, sin cambiar la decisión)
Con acceso de lectura a la API se verificó: runs 46678841880 y 46679049014 `completed/success` en el primer intento (commits 6705a6c y c129f28); artefacto 15505371633 `d2-resultados-agregados`. El registro del job imprime `CUSTODIA_VOTOS_OK`, `G4I_CIEGO_OK {positivo 4, negativo 5, indeterminado 2}` y los SHA256 `49ae2d9d…cd4df6` y `47b172a9…709868`. El 15 % ponderado procede del plan transversal (L1 1/5 = 3 % + L2 3/5 = 12 %). Las filas «NO VERIFICADO» de la sección 2 quedan verificadas.
