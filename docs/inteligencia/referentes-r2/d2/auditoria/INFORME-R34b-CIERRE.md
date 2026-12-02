# Informe de cierre R3.4b (DICTAMEN-R34b §7 y §9)

2-dic-2026 · Rama `r3-4-offline` · Aplica [DICTAMEN-R34b](DICTAMEN-R34b.md). Sin proveedor, sin gasto y **sin D2**: `RONDA-D2` sigue en 2.

## Resultado

**La línea R3.x queda cerrada.** No se congela ni se ratifica ninguna compuerta. D3 sigue sellado y su preparación continúa (Z6). El riesgo residual de D2 queda declarado como no tratable en compuertas: [RIESGO-DECLARADO-ROL-D2](RIESGO-DECLARADO-ROL-D2.md).

## Correcciones aplicadas

| ID | Qué | Commit | Evidencia |
|---|---|---|---|
| K14 | Dictamen versionado literal (SHA256 `03db9c2a…cd93`) y recepción, con la nota de independencia y las líneas literales de CI | cb8e301 | [DICTAMEN-R34b-RECEPCION](DICTAMEN-R34b-RECEPCION.md) |
| K10 | Cotas Clopper-Pearson por brazo (26,0 % y 29,2 %), FP de «con B» (37) y «sin A, con B» (45), y pruebas K4 que no estuvieron en rojo | 579928e | Errata al final de [INFORME-R34b](INFORME-R34b.md) |
| K11 | Autorización literal de la ronda 2 | cb8e301 | Recepción |
| K13 | Riesgo residual declarado (estado, hoja L2 y D3-M) | 579928e | [RIESGO-DECLARADO-ROL-D2](RIESGO-DECLARADO-ROL-D2.md), [HOJA-DE-RUTA-POST-D2](HOJA-DE-RUTA-POST-D2.md) |
| K1′ y K12 · pruebas | 5 pruebas K1′ (4 (−) con frases nuevas y 1 (+)) y el valor por defecto de E1. En rojo: `R34_FASE pruebas R34_TOTAL 97 R34_FALLAN 6 R34_INVARIANTES_FALLAN 0` | 51141bc | [Run 46871605500](https://github.com/valdivix-coder/norka/actions/runs/46871605500) |
| K1′ y K12 · código | Las formas en «-a» o «-e» sin clítico (homógrafas de adjetivo) solo dan respaldo verbal con un determinante inmediatamente después y sin determinante dos palabras antes. Se excluye también «ya» hasta tres palabras antes. E1 queda apagada por defecto y B retirada definitivamente | d69c980 | [Run 46871778462](https://github.com/valdivix-coder/norka/actions/runs/46871778462): 97/97, equivalencia 4/4, arnés sintético 2/2, E4 1/1 |

K1′ se resolvió sin vocabulario de objetos ni de verbos: solo usa una lista gramatical de determinantes. No hizo falta la salida de K1.

## Replay E4 (Y2, con el arnés sin cambios desde 866097f)

- `R34_E4_SHA256 4281c662…12cc` (job 143427542028, JSON del runner). [REGRESION-E4-R34b-CIERRE.json](resultados/REGRESION-E4-R34b-CIERRE.json) (SHA256 `619d2bd2…ab33`) es la ejecución local sobre el mismo commit. El subconjunto que imprime CI es idéntico; solo difiere la latencia.
- Aserciones K5 en verde: 0/43 perdidas, riesgos después [], 0 nuevas, TP de argumentos (11 y 10) y de identidad (6 y 5) ⊇ R3.3, y exposición de H 0.
- **Todas las métricas E4 son idénticas** a las de [REGRESION-E4-R34b.json](resultados/REGRESION-E4-R34b.json). La ablación ya no incluye E1 porque está apagada.
- Trazabilidad: `compuertas.ts` SHA256 `4e5ca9af…640f`.

## Criterios de aceptación del cierre (§7)

| Criterio | Estado |
|---|---|
| K1′ y K10–K14 versionados | Cumple |
| Mecanismo 100 % con FASE=implementacion | Cumple: 97/97 |
| Equivalencia 4/4 | Cumple |
| Regresión E4 con K5 en verde | Cumple |
| `RONDA-D2` sigue en 2 | Cumple |
| `git diff --name-only 8a9d478..HEAD` sin congelados | Cumple (comprobado con filtro de patrones) |

## Estado de las reglas en el código

| Regla | Estado |
|---|---|
| A, C, D, E2, F | Activas |
| H | Activa, provisional hasta D3. No cuenta para R2. Lista y marco congelados |
| B | Retirada definitivamente |
| E1 | Retirada (apagada) |
| G | Retirada |

Las reglas retiradas quedan tras su bandera, con sus pruebas como documentación del mecanismo.

## Límites

- **Independencia:** el dictamen R34b declara que su identificador de sesión coincide con el del ejecutor. Si la propietaria lo confirma, vale como revisión reproducible y no como auditoría independiente. Antes de cualquier acción irreversible conviene una revisión de otra sesión.
- **Pruebas K1′:** usan frases sintéticas. La laguna previa de R3.3 con pretéritos sin «ya» («Compré el pan; …») sigue abierta y queda para D3-M.

## Vuelta atrás

Revertir d69c980 (código) y 51141bc (pruebas). Los commits documentales pueden quedarse.

## Detención

Fin de la secuencia del dictamen. Solo sigue, en paralelo y sin abrir el corpus, la preparación de D3 (Z6). Cualquier otro paso (R4, generar D3, nuevas compuertas) requiere decisión de la propietaria y CONSULTA.
