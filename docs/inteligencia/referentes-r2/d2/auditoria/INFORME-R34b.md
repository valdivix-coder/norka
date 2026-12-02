# Informe R3.4b · Pasos 1 a 6 y ronda D2 2

2-dic-2026 · Rama `r3-4-offline` · Secuencia de [DICTAMEN-R34](DICTAMEN-R34.md) §9. Sin proveedor, sin gasto, sin texto de capturas D2 fuera de CI. Ninguna cifra se publica por captura y brazo.

## 1. Veredicto

**R3.4b no es congelable.** Incumple R2: el riesgo D2 residual sigue preseleccionado (G2 oficial 1 → 1, compuesta 2 → 1). También incumple R3′: pierde 1 TP de argumentos en las lecturas oficial, interna y local, el mismo que perdía R3.4 por A.

Se aplica la parada de DICTAMEN-R34 §8 («Ronda 2: la regla de rol no retira el riesgo D2 → no se usa la ronda 3 para perseguir ese caso → CONSULTA»). **La ronda 3 no se usa.** El ejecutor se detiene.

## 2. Recorrido

| Paso | Qué | Evidencia |
|---|---|---|
| 1 | Erratas K8 y hallazgos documentales de la revisión cruzada | 6f59938 · [CONCILIACION-R34](CONCILIACION-R34.md) |
| 2 | PR-ROL (K9): v1 rechazada → v2 aprobada con cambios menores → addendum | [APROBACION-PR-ROL](APROBACION-PR-ROL.md), [PR-ROL-v2](PR-ROL-v2.md), [APROBACION-PR-ROL-v2](APROBACION-PR-ROL-v2.md), [addendum](PR-ROL-v2-ADDENDUM.md) |
| 3 | 92 pruebas; 16 en rojo antes del código | 6a9108e · [run 46808683842](https://github.com/valdivix-coder/norka/actions/runs/46808683842) |
| 4 | K1, K3 (E1/E2), K4 y R34-H; 92/92; equivalencia E4 | 2b99080 · [run 46808834059](https://github.com/valdivix-coder/norka/actions/runs/46808834059) |
| 5 | Arneses K5/K6/K7/CO-6 versionados antes de la ronda; E4 en verde | 866097f · [run 46809317342](https://github.com/valdivix-coder/norka/actions/runs/46809317342) · [R34b-PASOS-3-5](R34b-PASOS-3-5.md) |
| 6 | Ronda D2 2, autorizada por la propietaria | cb7196f · [run 46811976696](https://github.com/valdivix-coder/norka/actions/runs/46811976696) |
| 7 | Ronda D2 3 | **No se usa** (§8) |

Detalles de la ronda 2:
- El único cambio del commit es `RONDA-D2` (de 1 a 2), en el primer intento.
- Los controles pasaron: con las reglas apagadas, el resultado es igual al oficial y al complementario en G2 compuesta, G4 interna (local y argumentos) y P1 (4/5/2). Por tanto la ronda cuenta. **Rondas D2 usadas: 2 de 3.**
- `R34_D2_SHA256 11053570…dfec`. [REGRESION-D2-R34b-RONDA2.json](resultados/REGRESION-D2-R34b-RONDA2.json) se reconstruyó desde la línea `R34_D2` del registro y reproduce ese mismo SHA256.
- Trazabilidad: commit cb7196f; `compuertas.ts` SHA256 `153e853c…9eb6`.

## 3. Resultados (D2, conjunto salvo indicación)

| Criterio | R3.3 (oficial) | R3.4 ronda 1 | **R3.4b ronda 2** | ¿Cumple? |
|---|---|---|---|---|
| R2 · G2 oficial (antes → después) | 1 → 1 | 1 → 1 | **1 → 1** | No |
| R2 · G2 compuesta | 2 → 1 | 2 → 1 | **2 → 1** | No |
| R2 · nuevas | 0 | 0 | **0** | Sí |
| R3′ · TP de R3.3 conservados (oficial / interna / local / global / identidad) | — | no medido por conjunto | **no / no / no / sí / sí** (1, 1, 1, 0 y 0 perdidos) | No |
| R4 · G3 | 19/47 | 4/47 | **4/47 = 8,5 %** (2/25 y 2/22) | Sí en muestra; la cota de Clopper-Pearson al 95 % llega al 20,4 % |
| R5′ · no fieles P1 preseleccionadas (antes → después) | — | inferido | **0 → 0** (medido con P1) | Sí |
| R6 · FPR de argumentos | 48/147 | 37/147 | **37/147 = 25,2 %** | Informado (meta ≤ 10 % no alcanzada) |
| Identidad: FP sobre correctas / matriz | 4 | 0 | **0** / TP 5, FN 8, FP 0, TN 160 | — |
| G4 interna, argumentos | TP 12 | — | **TP 11**, FN 6, FP 31, TN 110 | Pierde 1 TP (R3′) |
| R8 · determinismo | — | sí | **sí** | Sí |
| p95 por captura | — | 0,19 ms | **0,18 ms** | — |

**En las métricas principales, R3.4b coincide con R3.4.** K1 endureció A sin aumentar las pérdidas (siguen en 4/47).

### Ablación «todas menos una» y configuraciones (conjunto)

| Configuración | Pérdidas | G2 después | TP argumentos | FP argumentos | FP identidad |
|---|---|---|---|---|---|
| R3.4b completa | 4 | 1 | 7 | 37 | 0 |
| sin A | 17 | 1 | 8 | 45 | 0 |
| sin C | 8 | 1 | 7 | 37 | 4 |
| sin D | 9 | 1 | 7 | 41 | 0 |
| sin E1 | 4 | 1 | 7 | 37 | 0 |
| sin E2 | **3** | 1 | 7 | 37 | 0 |
| sin F | 4 | 1 | 7 | 37 | 0 |
| sin H | 4 | 1 | 7 | 37 | 0 |
| con B | 4 | 1 | 7 | — | — |
| sin A, con B | 17 | 1 | 8 | — | — |

## 4. Lectura

1. **H no toca D2.** La exposición es de 0 elementos preseleccionados, así que retira 0 correctas y deja el riesgo igual. Con exposición 0 en E4 y en D2, su permanencia no se aplica sola: la decide el auditor (APROBACION-PR-ROL, respuesta 4). No se ensancha después de ver D2 (PR-ROL v2 §7).
2. **B no tiene efecto ni con A apagada** («sin A, con B» = «sin A»). Por R7′ y DICTAMEN-R34 §4.4 («si en la ronda 2 sigue sin efecto, se retira definitivamente»), **B queda retirada.** Esto también responde a la pregunta del revisor 2 (CONCILIACION-R34).
3. **K3 identifica la causa.** La correcta que retiraba E la retira **E2** (la prohibición, corrección obligatoria C4 del dictamen S7). E1 no tiene efecto medible y relaja, así que por R7′ correspondería retirarla.
4. **El TP perdido sigue siendo atribuible a A:** «sin A» recupera 8 TP de argumentos, frente a 7. A sigue siendo la regla que más rescata (13 pérdidas evitadas).
5. **El riesgo residual es el mismo de R3.3, R3.4 y R3.4b**, en el brazo estructural (agregado por brazo: 1 y 0). Ninguna regla de compuertas diseñada desde la categoría lo detecta.
6. **K1 no cambia D2 ni E4.** Corrige un defecto de mecanismo (DICTAMEN-R34 §3.5) sin coste medible.

## 5. Desviaciones y límites

- El ejecutor sigue siendo la misma sesión que redactó DICTAMEN-S7 (conflicto declarado en INFORME-R34). Las tres revisiones de esta línea son de sesiones distintas, pero de la misma familia de modelos, salvo la revisión cruzada.
- Los resultados D2 están en muestra: D2 motivó las reglas y ya se midió dos veces. La generalización solo la mide D3.
- R3′ se publica como booleanos y conteos agregados en conjunto, sin códigos (K6).
- El artefacto de CI no se pudo descargar desde el entorno del ejecutor (proxy). El JSON versionado se reconstruyó desde el registro con SHA256 idéntico.

## 6. Archivos

Solo se añadieron o modificaron archivos de `evals/r3-4-offline/`, sus workflows y documentos. Ningún archivo congelado se modificó (prompt, normalizador, consolidadores, `metricas-d2.ts`, R3.3, oráculos, votos, resultados oficiales).

## 7. Vuelta atrás

Revertir los commits de R3.4b. La ronda D2 2 no se puede deshacer: queda 1 ronda de las 3.

## Errata K10 y registros K11/K13 (DICTAMEN-R34b)

- **(i) Cotas de Clopper-Pearson por brazo (R4):** 2/25 → 26,0 % y 2/22 → 29,2 % (bilateral 95 %, límite superior). En conjunto, 4/47 → 20,4 %.
- **(ii) FP de argumentos que faltaban en la tabla de configuraciones:** «con B» 37; «sin A, con B» 45.
- **(iii) Las pruebas de valores por defecto de K4 nunca estuvieron en rojo:** los valores entraron en el mismo commit que sus pruebas (6a9108e, «andamiaje»). R1′ pedía rojo antes del código. Desde K12, el valor por defecto de E1 sí se prueba en rojo antes del cambio.
- **K11:** la autorización literal de la ronda 2 está en [DICTAMEN-R34b-RECEPCION](DICTAMEN-R34b-RECEPCION.md).
- **K13:** el riesgo residual queda registrado como no tratable en compuertas en [RIESGO-DECLARADO-ROL-D2](RIESGO-DECLARADO-ROL-D2.md).

