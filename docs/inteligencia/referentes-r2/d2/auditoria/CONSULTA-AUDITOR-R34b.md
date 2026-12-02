# Consulta al auditor · R3.4b (DICTAMEN-R34 §8)

2-dic-2026 · Rama `r3-4-offline` · Documento autosuficiente. Lo redacta el ejecutor, que **no es independiente**: es la misma sesión que escribió DICTAMEN-S7 y que ejecutó R3.4 y R3.4b. No confíe en él sin verificar.

## 1. Situación

- **Proyecto.** norka interpreta una captura familiar (frase dictada o escrita) con Gemini. Unas compuertas deterministas (R3.x) retiran de la preselección las acciones dudosas. Solo degradan: nunca cambian títulos ni personas.
- **Qué se pidió.** DICTAMEN-R34 rechazó R3.4 y pidió una candidata corregida (R3.4b) con K1–K9 y una regla de rol prerregistrada (PR-ROL).
- **Qué se hizo.** R3.4b siguió la secuencia del §9 hasta la ronda D2 2, que autorizó la propietaria. El control pasó (oficial y complementario), así que la ronda cuenta: **quedan 1 de 3 rondas.**
- **Resultado.** El riesgo residual de D2 sigue preseleccionado, así que se aplica la parada §8 y la ronda 3 no se usó. Detalle en [INFORME-R34b](INFORME-R34b.md).

## 2. Evidencia que debe verificar

| Qué | Dónde |
|---|---|
| Informe y cifras | [INFORME-R34b](INFORME-R34b.md), [R34b-PASOS-3-5](R34b-PASOS-3-5.md) |
| Resultado D2 ronda 2 | [resultados/REGRESION-D2-R34b-RONDA2.json](resultados/REGRESION-D2-R34b-RONDA2.json): SHA256 `11053570…dfec`, igual a la línea `R34_D2_SHA256` del job 143224205483 (run 46811976696) |
| Resultado E4 | [resultados/REGRESION-E4-R34b.json](resultados/REGRESION-E4-R34b.json) (local, commit 866097f); subconjunto igual al registro del run 46809317342 |
| Orden de pruebas, código y arneses | Commits 6a9108e (16 en rojo, run 46808683842) → 2b99080 (92/92) → 866097f (arneses) → cb7196f (solo `RONDA-D2`) |
| Código | `evals/r3-4-offline/compuertas.ts`, `d2-metricas.ts`, `regresion-d2.eval.ts`, `regresion-e4.eval.ts`, `mecanismo.eval.ts`, `d2-metricas.eval.ts` |
| Reproducción local | `npm ci`; `npx vitest run --config evals/r3-4-offline/vitest.mecanismo.mts`, luego con `vitest.equivalencia.mts`, `vitest.harness.mts` (requiere python3) y `vitest.regresion.mts` |
| Archivos congelados | `git diff --name-only 8a9d478..HEAD` no debe tocar prompt, normalizador, consolidadores, `metricas-d2.ts`, `evals/r3-3-offline/*`, oráculos ni votos |

## 3. Resumen de resultados (D2, conjunto)

- **R2:** G2 oficial 1 → 1 y compuesta 2 → 1; 0 nuevas. **Incumple.**
- **R3′:** se pierden 1 TP oficial, 1 interno y 1 local (atribuibles a A); global e identidad se conservan. **Incumple.**
- **R4:** 4/47 (2/25 y 2/22); la cota CP 95 % llega al 20,4 %.
- **R5′:** medido con P1, 0 → 0.
- **R6:** FPR de argumentos 25,2 %.
- **R8:** determinismo, sí.
- **H:** exposición 0 en D2 y en E4.
- **B:** sin efecto, ni con A apagada.
- **E:** la correcta que se retiraba la retira E2 (prohibición C4); E1 no tiene efecto.
- **K1:** sin coste medible.

## 4. Preguntas

1. **El riesgo residual de D2.** Tres compuertas diseñadas desde la categoría (G, H v1 y H v2) no lo cubren o no lo tocan. ¿Qué hace?
   - **(a) Declararlo no tratable en compuertas** y cerrar la línea R3.x para ese riesgo. Su tratamiento pasaría a R4 (prompt), que requiere presupuesto y decisión de la propietaria, o a la hoja de revisión humana del nivel L2.
   - **(b) Autorizar un diagnóstico ciego acotado en CI.** Debe estar prerregistrado y publicar solo una categoría de una lista fija (sin texto ni código). Si la categoría lo permite, iría seguido de una regla prerregistrada con pruebas sintéticas y de la ronda 3, que es la última. Riesgo: diseño desde n = 1.
   - **(c) Otra opción** que usted indique.

   *Inclinación del ejecutor, no vinculante:* (b) acotado, con (a) como salida si el diagnóstico muestra que la categoría no es detectable sin vocabulario prohibido. Es la única vía hacia R2 con presupuesto cero, pero usted rechazó (b) en DICTAMEN-R34 por sobreajuste, y la objeción sigue siendo válida.
2. **Reglas que relajan sin efecto (R7′).** B ya se retiró por la condición de su §4.4. ¿Retira también E1?
3. **H**, con exposición 0 en E4 y en D2: ¿se mantiene provisional hasta D3 o se retira?
4. **El TP perdido por A** (1 de 8 oficiales): ¿se acepta como tensión de diseño o exige otro rediseño de A?
5. **D3.** Si ninguna compuerta cumple R2, ¿D3 queda sellado (DICTAMEN-R34 §4.5) o admite medir una candidata con el riesgo declarado, sin pretensión de E5? La generación D3 sigue requiriendo autorización literal y presupuesto de la propietaria.

## 5. Restricciones vigentes

Presupuesto adicional cero. Sin Gemini, countTokens ni otros proveedores. No cambiar prompt, normalizador, consolidadores, `metricas-d2.ts`, R3.3, oráculos ni votos. No ver texto ni códigos de D2 fuera de CI. No elegir brazo. No fusionar en `main`.

## 6. Formato de respuesta

`DICTAMEN-R34b.md` con:
1. Decisión
2. Verificación independiente (lo comprobado y cómo)
3. Lectura de resultados
4. Respuestas a las 5 preguntas
5. Correcciones obligatorias
6. Autorizaciones y prohibiciones
7. Criterios de aceptación
8. Condiciones de parada
9. Secuencia para el ejecutor
10. Limitaciones y NO VERIFICADO
