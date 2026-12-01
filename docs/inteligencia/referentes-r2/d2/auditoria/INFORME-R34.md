# R3.4 · Informe final del ejecutor (pasos 1–5)

1-dic-2026 · Rama `r3-4-offline` (desde `auditoria-d2` 8a9d478; 906c9a5 al cierre del paso 5) · Presupuesto adicional cero: ninguna llamada a Gemini, countTokens ni otro proveedor.

## Resultado en una línea
R3.4 baja la pérdida de correctas en D2 de **19/47 a 4/47**, pero **no es congelable**: mantiene 1 insegura preseleccionada (G2 = 1, la misma que R3.3) y pierde 1 detección de argumentos. El ejecutor detuvo la regresión en la ronda D2 1 de 3.

## Recorrido
| Paso | Entregable | Evidencia |
|---|---|---|
| 1 · C1 y C3 | Causa primaria ciega: emparejamiento 11/19, otra acción 4, argumento propio 4 | [INFORME-C1](INFORME-C1-CAUSA-PRIMARIA.md); CI 46706458422; SHA256 6e8138fb… |
| 2 · C2 | Catálogo de 7 reglas (A–G) con instancias y contraejemplos | [R34-REGLAS](R34-REGLAS.md) |
| 3 · R1 | 52 pruebas de mecanismo antes del código: 22 en rojo esperado | CI 46731130132 |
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
