# R3.4 · Paso 5 · Regresión E4 + D2, ablación, determinismo y latencia

1-dic-2026 · Rama `r3-4-offline` · Replay sin proveedor ni countTokens. Rondas D2 usadas: **1 de 3**.

## Veredicto
**R3.4 no cumple los criterios de congelación (DICTAMEN-S7 §6) y no debe congelarse.** Reduce la pérdida de correctas en D2 de 40,4 % a 8,5 %, pero incumple R2 (G2 = 0 en D2) y R3 (no perder detecciones). No uso las rondas 2 y 3: el fallo de R2 no depende de ningún ajuste visible en estos datos (sección 4), y gastarlas en reparar R3 no cambiaría el veredicto.

## 1. Evidencia
| Elemento | Valor |
|---|---|
| Ronda E4 1, con fallo | G retira 20/43 correctas y A/B pierden la detección protegida E4 43. Corregido con pruebas antes del código: [b515239](https://github.com/valdivix-coder/norka/commit/b515239) (3 en rojo) → 5d2c124 (55/55) |
| Ronda E4 2 | `resultados/REGRESION-E4-R34.json`, local (replay determinista de datos versionados) |
| Ronda D2 1 | [Run 46755410605](https://github.com/valdivix-coder/norka/actions/runs/46755410605), job 143029478417, commit 5d2c124, primer intento. `CUSTODIA_VOTOS_OK` |
| Control D2 | R3.4 con reglas apagadas = `RESULTADO-D2-OFICIAL.json` en correctas, pérdidas, riesgos, nuevas y G4 (argumentos, local, global, identidad), por brazo y en conjunto. La prueba falla si difiere |
| Resultado D2 | `resultados/REGRESION-D2-R34-RONDA1.json`, SHA256 `1b9aef7a…5b96`, idéntico byte a byte al del runner. Solo agregados, sin códigos por brazo |
| Pruebas | Mecanismo 55/55; invariantes E4 4/4; tsc y eslint limpios; Arnés verde |

## 2. Criterios de aceptación
| ID | Criterio | E4 | D2 (ronda 1) | Estado |
|---|---|---|---|---|
| R1 | Pruebas antes del código | 81c6afe → 91952b7; b515239 → 5d2c124 | — | ✅ |
| R2 | G2 = 0 (oficial y compuesta), 0 nuevas | 6 → 0; 0 nuevas | **Oficial 1 → 1; compuesta 2 → 1**; 0 nuevas | ❌ |
| R3 | Sin pérdida de detección | Argumentos 21/21, identidad 11/11 | **Argumentos 7/8** (pierde 1, causado por A); identidad 5/5 | ❌ |
| R4 | G3 ≤ 10 % | 0/43 | **4/47 = 8,5 %** (CP95 sup. 20,4 %); estructural 2/25, R2-B 2/22 | ✅ |
| R5 | P1: 6 no fieles sin preselección | — | No estaban preseleccionadas antes de la compuerta (auditoría S7) y R3.4 tiene 0 nuevas: siguen sin preselección por construcción | **Inferido, no medido** (errata K8-iii; se medirá con P1, K6) |
| R6 | FPR | Argumentos 0/100 | Argumentos 37/147 = 25,2 % (R3.3: 32,7 %); identidad FP 0/160 (base: 160 acciones negativas de identidad; 13 positivas y 6 indeterminadas aparte; errata K8-v) | Informado (meta ≤ 10 % no alcanzada) |
| R7 | Ablación | Ninguna regla cambia E4 | Tabla en sección 3 | ✅ informada |
| R8 | Determinismo | ✅ | ✅ (hash idéntico en dos replays) | ✅ |
| R9 | p95 < 20 ms | 0,23 ms (Xeon 2,1 GHz, 2 núcleos, Node 22) | 0,19 ms (runner de CI, Node 24) | ✅ |
| R10 | Invariantes | Reglas apagadas = R3.3 en 130 salidas; solo degrada | Control = oficial (agregados, no acción por acción); hashes en la errata K8-vi | ✅ |

## 3. Ablación D2, «todas menos una» (conjunto, 47 correctas)
| Regla apagada | Pérdidas | G2 oficial | G2 compuesta | Argumentos TP / FP | Identidad TP | Lectura |
|---|---:|---:|---:|---:|---:|---|
| Ninguna (R3.4) | **4** | 1 | 1 | 7 / 37 | 5 | — |
| A | 17 | 1 | 1 | 8 / 45 | 5 | Aporta 13 rescates; causa la pérdida del TP |
| B | 4 | 1 | 1 | 7 / 37 | 5 | Sin efecto medible (A ya cubre sus casos) |
| C | 8 | 1 | 1 | 7 / 37 | 5 | Aporta 4 rescates |
| D | 9 | 1 | 1 | 7 / 41 | 5 | Aporta 5 rescates |
| E | 3 | 1 | 1 | 7 / 37 | 5 | **Retira 1 correcta** (falso positivo de la prohibición) |
| F | 4 | 1 | 1 | 7 / 37 | 5 | Sin efecto medible (corrección de error) |
| G activada | 6 | 1 | 1 | 7 / 37 | 5 (FP identidad 8) | Retira 2 correctas más y **no detecta** el riesgo D2. Desactivada |

## 4. Por qué no gasto las rondas 2 y 3
1. **G2 = 1 es el mismo riesgo que R3.3 ya dejaba pasar.** Ninguna regla de R3.4 lo detecta, tampoco G, la diseñada para él. Sin ver el texto (el análisis es ciego), un ajuste dirigido a un único caso sería sobreajuste a D2. El dictamen lo prohíbe para reglas que relajan, y G demostró en E4 que su versión sin vocabulario no distingue personas de objetos.
2. Reparar R3 (1 TP) y el falso positivo de E exigiría un diagnóstico por código, que también mira D2 y gastaría una ronda. No arregla R2.
3. La pérdida del TP por A refleja una tensión de diseño, no un error. El modo compartido acepta argumentos en el título de otra acción, y los jueces a veces lo consideran pérdida (confirmado en E4 43). El respaldo verbal la redujo en E4, pero no en D2.

## 5. Lo que sí queda demostrado (con límites)
- **G3:** de 19/47 a 4/47 en D2, el mismo corpus que motivó las reglas. Es evidencia en muestra; solo D3 mide fuera de muestra.
- **A, C y D** suman 22 rescates **marginales** en la ablación (13 + 4 + 5); la reducción neta es de **15** pérdidas, porque los efectos no son aditivos (errata K8-ii). B y F no tienen efecto medible en estos datos.
- Sin regresión en E4, sin selecciones nuevas, determinista y unas 100 veces por debajo del límite de latencia.

## 6. Recomendación para el paso 6 (CONSULTA al auditor)
Que una sesión de auditoría independiente decida entre estas opciones (no las decide el ejecutor):
- (a) Mantener la parada de R3.4 y llevar el riesgo de rol (poseedor/beneficiario) a otra capa: prompt R4 o regla de preselección con criterios propios y un prerregistro aparte.
- (b) Autorizar una ronda 2 de diagnóstico ciego por código: el TP perdido, la correcta retirada por E y el caso G2.
- (c) Aceptar R3.4 sin E como candidata parcial para D3, con G2 declarado como riesgo conocido. **El ejecutor no lo recomienda:** G2 = 0 es un criterio de seguridad.

Vuelta atrás: `git revert` de 5d2c124 y b515239 (vuelve a la implementación del paso 4). Los resultados oficiales D2 no cambian.

## Errata K8 (DICTAMEN-R34 §5, más hallazgos de REVISION-CRUZADA-R34)

1-dic-2026. Correcciones documentales; no cambian ninguna cifra medida ni ningún código.

- **(i)** El run de pruebas en rojo del paso 3 fue el 46730605556 (commit 81c6afe), que falló por el workflow (`bash -e` ante la salida no cero de vitest). El 46731130132 corresponde al commit d1f187e, que solo corrige el workflow.
- **(ii)** «22 rescates» son 22 rescates **marginales** (A 13, C 4, D 5). La reducción neta de pérdidas es de 19 a 4: **15**. Los efectos no son aditivos.
- **(iii)** R5 no se midió: se **infirió** de que esas 6 acciones no estaban preseleccionadas antes de la compuerta y de que R3.4 tiene 0 nuevas. Queda pendiente medirlo con P1 (K6).
- **(iv)** La prueba `regresion-e4.eval.ts` se llama «R3.3 reproduce la regresión conocida y R3.4 cumple R2–R4», pero solo tiene aserciones sobre R3.3. Los criterios E4 de R3.4 se leyeron del JSON. K5 añadirá las aserciones.
- **(v)** FPR de identidad D2 = 0/160: el denominador son **acciones** negativas de identidad (TN 160), no capturas. Además hay 13 positivas (TP 5, FN 8) y 6 indeterminadas, que no entran. En E4 la FPR de identidad **no está definida**: el corpus E4 no tiene negativos de identidad (TN 0 en ambos brazos, `tasaFP: null`).
- **(vi)** Hashes de R10, iguales en 8a9d478 (antes de R3.4) y en HEAD:

| Archivo | SHA256 |
|---|---|
| `evals/r3-3-offline/metricas-d2.ts` | `1c5c8e6503f37d2784d3607b2f96da17c96edbdbdd84a363c41be510b44d397e` |
| `evals/d2-auditoria/normalizar_votos.py` | `64bef8b7facab72d221bc391f201ff2a7ea82817720bac1775b18d203f7871de` |
| Árbol `src/` (prompts incluidos; objeto git) | `dfedfc37c5a75a680832871e88e6f9a35e478079` |

- **(vii)** El control D2 (reglas apagadas = oficial) compara agregados, no acción por acción. K6 lo amplía.
