# Auditoría independiente V7.8.2 · índice

| Archivo | Para qué |
| --- | --- |
| `INFORME-AUDITORIA-V7.8.2.md` | Informe completo: veredicto, resultados comparativos, 19 excesos, generalización, guardias, prefiltro, evaluador, compactación y hallazgos por gravedad |
| `RESULTADOS-AUDITORIA-V7.8.2.json` | Resultados estructurados: V7.8.1 frente a V7.8.2, prefiltro V1/V2, evaluador, excesos clasificados, invariantes y adjudicaciones |
| `resultados-detalle-v7-8-2.json` | Detalle caso por caso: salida, ajustes, preselección y estados |
| `contrastes-independientes-v7-8-2.json` + `SELLO.md` | Conjunto sellado de 90 casos (commit `c5a5107`, antes de probar) |
| `DECISIONES-RECOMENDADAS-V7.8.3.md` | D-44 a D-51, pendientes de aprobación escrita |
| `PLAN-V7.8.3.md` | Plan de optimización con criterios de salida |
| `PROPUESTA-COMPACTACION-REVISADA.md` | Evaluación de E10 y alternativa segura, sin activar |
| `HANDOFF-EJECUTOR-V7.8.3.md` / `PROMPT-EJECUTOR-V7.8.3.md` | Traspaso y prompt para el modelo ejecutor |

## Pruebas

| Prueba | Comando |
| --- | --- |
| Auditoría independiente | `npx vitest run --config evals/vitest.auditoria-independiente-v7-8-2.mts` |
| Excesos de confianza | `npx vitest run --config evals/vitest.exceso-confianza-v7-8-2.mts` (61 respuestas en local, 187 en CI) |

CI: `.github/workflows/auditoria-independiente-v7-8-2.yml`. Corre solo en esta rama y no usa proveedor.
