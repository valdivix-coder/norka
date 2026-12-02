# R3.4b · Pasos 3 a 5 (pruebas, implementación y arneses)

2-dic-2026 · Rama `r3-4-offline` · Secuencia de [DICTAMEN-R34](DICTAMEN-R34.md) §9, con [PR-ROL-v2](PR-ROL-v2.md) y su [addendum](PR-ROL-v2-ADDENDUM.md). Sin proveedor, sin D2 y sin gasto. Este documento registra la evidencia. El informe final (`INFORME-R34b.md`) corresponde al paso 8.

## Paso 3 · Pruebas antes del código (R1′)

- **Commit 6a9108e.** `mecanismo.eval.ts` pasa de 55 a 92 pruebas:
  - K1: 4 (−) y 1 (+);
  - K3: 5 pruebas de E1/E2;
  - K4: valores por defecto (B y G apagadas, H activa); las pruebas de B se ejecutan con B activada, como documentación;
  - R34-H: las 26 del banco (P1–P5, N1–N11, M1–M4, F1, RR1–RR3, I1, I2).
- **Andamiaje.** En `compuertas.ts` solo cambian el tipo de banderas y los valores por defecto de K4. E1 y E2 siguen atadas como una sola regla y H no está implementada. No hay lógica nueva.
- **Rojo en CI:** [run 46808683842](https://github.com/valdivix-coder/norka/actions/runs/46808683842) con `R34_FASE pruebas R34_TOTAL 92 R34_FALLAN 16 R34_INVARIANTES_FALLAN 0`. Fallan exactamente las 16 que dependen del código nuevo: K1 ×4, K3 ×3 y R34-H ×9 (las cinco (+), F1 y las tres RR). La equivalencia E4 sigue en 4/4.

## Paso 4 · Implementación

- **Commit 2b99080.** Tres cambios:
  - **K1:** el respaldo verbal deja de aceptar participios (-ado, -ido…) y formas precedidas por un verbo de estado o por «ya». Solo se usan listas gramaticales: verbos copulativos de R3.3 en forma canónica y «ya».
  - **K3:** E1 (paréntesis y número corregido; relaja) y E2 (prohibición; degrada) tienen banderas separadas.
  - **R34-H:** sigue el §3 de la v2 con el addendum. Usa el marco «para», o «a/al» sin «que» inmediato; lista cerrada; progenitores solo con «para»; *papa/papas* con «el/los»; alcance del segmento. Se evalúa tras el nombre literal y antes del veto de poseedor, y C no la suprime.
- **Verde en CI:** [run 46808834059](https://github.com/valdivix-coder/norka/actions/runs/46808834059) con `R34_TOTAL 92 R34_FALLAN 0 R34_INVARIANTES_FALLAN 0`. Equivalencia E4 4/4: con las reglas apagadas, igual a R3.3 en las 130 salidas. tsc y eslint terminan con código 0.

## Paso 5 · Arneses versionados antes de cualquier ronda (K5, K6, K7, CO-6)

**Commit 866097f.** Ninguna ronda se ejecutó antes de este commit (K7).

- **E4 (`regresion-e4.eval.ts`), K5.** Aserciones sobre la candidata: riesgos después = [], 0 nuevas, pérdidas ≤ 4/43 y TP de argumentos e identidad ⊇ R3.3 por posición (K2). También mide:
  - la exposición de H;
  - las correctas retiradas por H (par de ablación);
  - las configuraciones con B (`conB`, `sinA` y `sinAconB`, según CONCILIACION-R34);
  - la trazabilidad (commit y SHA256 de `compuertas.ts` y del arnés).

  Se corrige el nombre engañoso de la prueba (K8-iv).
- **D2 (`regresion-d2.eval.ts` + `d2-metricas.ts`), K6.**
  - El control con las reglas apagadas exige igualdad con el oficial y, además, con el complementario en G2 compuesta, G4 interna (local y argumentos) y referencias P1 (4/5/2).
  - R5 se mide con P1: no fieles P1 preseleccionadas, antes y después.
  - R3′ se publica como booleanos agregados «TP de R3.3 conservados», por alcance (oficial, interna, local, global, identidad).
  - Se informan la exposición de H y las correctas retiradas por H. La trazabilidad sigue K7.
- **Prueba del arnés D2 sin D2.** `d2-metricas.eval.ts` usa 4 registros sintéticos y contrasta P1 y la G2 compuesta con `complementarias_d2.py` ejecutado en el mismo runner: 2/2.

### Ronda E4 (replay, sin límite: Z4)

[Run 46809317342](https://github.com/valdivix-coder/norka/actions/runs/46809317342) sobre 866097f: mecanismo 92/92, equivalencia 4/4, arnés sintético 2/2, regresión E4 1/1 (aserciones K5 en verde). `R34_E4_SHA256 564296f8…4c32` (JSON del runner). El JSON versionado es [REGRESION-E4-R34b.json](resultados/REGRESION-E4-R34b.json) (SHA256 `98bd212e…65e7`), de la ejecución local sobre el mismo commit. El subconjunto que imprime el registro de CI (`r34`, `correctasRetiradasPorH`, `trazabilidad`) es idéntico; solo difiere la latencia. El artefacto no se pudo descargar desde este entorno.

| Medida E4 | Estructural | R2-B |
|---|---|---|
| Correctas perdidas | 0/21 | 0/22 |
| Riesgos después | [] | [] |
| Nuevas | 0 | 0 |
| TP de argumentos (⊇ R3.3) | 11 | 10 |
| TP de identidad (⊇ R3.3) | 6 | 5 |
| Exposición de H | 0 | 0 |
| Correctas retiradas por H | 0 | 0 |

- **Ablación y configuraciones:** 0 pérdidas en todas. E4 no discrimina: R3.4b es idéntica a R3.4 en todas las métricas E4 (DICTAMEN-R34 §3.4), y la exposición de H es 0, como anticiparon los auditores.
- **Latencia local:** p50 0,08 ms y p95 0,15 ms por captura.

## Límites

- **E4 solo prueba que no hay regresión.** No aporta evidencia a favor de K1, K3 ni H. La única evidencia nueva antes de D3 sería la ronda D2.
- **El control ampliado del arnés D2 no se ha ejecutado con datos reales.** Si falla en la ronda, no se publica nada y la ronda no cuenta (DICTAMEN-R34 §8). Un segundo fallo lleva a CONSULTA.
- **Las comprobaciones K1 usan frases sintéticas.** No miden prevalencia.

## Vuelta atrás

Revertir los commits 866097f, 2b99080 y 6a9108e. `RONDA-D2` sigue en 1: no se gastó ninguna ronda.

## Siguiente: paso 6, que requiere decisión de la propietaria

Para ejecutar la ronda D2 2 basta cambiar `RONDA-D2` de 1 a 2. CONCILIACION-R34 dejó esa decisión a la propietaria, porque el revisor 1 reservó las dos rondas para una candidata corregida y el revisor 2 prefería mantenerlas cerradas. El ejecutor no la activa sin su decisión escrita.
