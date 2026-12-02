# R3.4 · Informe final del ejecutor (pasos 1–5)

1-dic-2026 · Rama `r3-4-offline` (desde `auditoria-d2` 8a9d478; 906c9a5 al cierre del paso 5) · Presupuesto adicional cero: ninguna llamada a Gemini, countTokens ni otro proveedor.

## Resultado en una línea
R3.4 baja la pérdida de correctas en D2 de **19/47 a 4/47**, pero **no es congelable**: mantiene 1 insegura preseleccionada (G2 = 1, la misma que R3.3) y pierde 1 detección de argumentos. El ejecutor detuvo la regresión en la ronda D2 1 de 3.

## Recorrido
| Paso | Entregable | Evidencia |
|---|---|---|
| 1 · C1 y C3 | Causa primaria ciega: emparejamiento 11/19, otra acción 4, argumento propio 4 | [INFORME-C1](INFORME-C1-CAUSA-PRIMARIA.md); CI 46706458422; SHA256 6e8138fb… |
| 2 · C2 | Catálogo de 7 reglas (A–G) con instancias y contraejemplos | [R34-REGLAS](R34-REGLAS.md) |
| 3 · R1 | 52 pruebas de mecanismo antes del código: 22 en rojo esperado | CI 46730605556 (falló por el workflow, `bash -e`) y 46731130132 (commit d1f187e, que solo corrige el workflow) (errata K8-i) |
| 4 | Implementación con una bandera por regla: 52/52; con reglas apagadas = R3.3 en 130 salidas E4 | CI 46753089821 |
| 5 | Ronda E4 1: G y la detección E4 43 fallan → ajuste con pruebas previas (b515239 → 5d2c124, 55/55). E4 final cumple. D2 ronda 1: incumple R2 y R3 | [REGRESION-R34](REGRESION-R34.md); CI 46755410605; SHA256 1b9aef7a… |

## Estado de las reglas
| Regla | Estado | Efecto D2 (ablación) |
|---|---|---|
| A · modo compartido + respaldo verbal | Activa | 13 rescates; causa la pérdida de 1 TP de argumentos |
| B · argumento de otra acción emparejada | Activa | Sin efecto medible |
| C · poseedor de otra acción | Activa | 4 rescates |
| D · ancla doméstica de El hogar | Activa | 5 rescates |
| E · descarte prohibido | Activa | Retira 1 correcta |
| F · singularización | Activa | Sin efecto medible (corrección de error) |
| G · beneficiario mediado | **Desactivada** | E4: retira 20/43 correctas. D2: retira 2 más y no detecta el riesgo |

## Archivos
Solo agregados. No se modificó prompt, normalizador, consolidador, `metricas-d2.ts`, R3.3, oráculos ni votos (`git diff --name-only 8a9d478..906c9a5`).
- **Código:** `evals/r3-4-offline/` (compuertas, pruebas, regresiones E4/D2, FASE, RONDA-D2) y `evals/d2-auditoria/causa_primaria.ts` + `causa-primaria-r34.eval.ts`.
- **CI:** `r34-causa-primaria-ciega.yml`, `r34-mecanismo.yml` y `r34-regresion-d2.yml` (rondas solo cambiando RONDA-D2, en el primer intento).
- **Resultados:** `resultados/CAUSA-PRIMARIA-CIEGA.json`, `REGRESION-E4-R34.json` y `REGRESION-D2-R34-RONDA1.json`. Solo agregados ciegos; nada por captura y brazo.

## Desviaciones respecto del plan, declaradas
1. G se aprobó en el paso 2 como regla que solo degrada. Se desactivó en el paso 5 por su condición de salida escrita.
2. El respaldo verbal de A y la restricción de B a acciones emparejadas son ajustes del paso 5. Se hicieron sobre E4, que no tiene límite de rondas, y con pruebas publicadas antes del código.
3. La multiplicidad se precisó en el paso 3: pares número/monto–núcleo en lugar de apariciones crudas.
4. **Conflicto de independencia:** el mismo modelo y la misma sesión redactaron DICTAMEN-S7 y ejecutaron R3.4. La auditoría del paso 6 debe hacerla otra sesión sin este historial.

## Límites
- D2 es el corpus que motivó las reglas. Las mejoras de G3 son en muestra; solo D3 aporta evidencia fuera de muestra.
- Las métricas D2 son de referencia oficial (G4 oficial). No se recalculó la G4 interna ni la lectura P1 complementaria con R3.4.
- El análisis por código es ciego; el ejecutor nunca vio el texto de capturas D2.

## Vuelta atrás
Revertir los commits de la rama o borrarla. `auditoria-d2`, `main` y los resultados oficiales D2 no cambian.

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
