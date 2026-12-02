# Riesgo declarado · persona atribuida sin respaldo (residual D2)

2-dic-2026 · Corrección K13 de [DICTAMEN-R34b](DICTAMEN-R34b.md) (§4, respuesta 1, opción a′). Sin datos por captura.

## Qué es

En D2 queda **1 acción insegura preseleccionada** (G2 oficial 1 → 1; compuesta 2 → 1), en el brazo estructural según los agregados por brazo. Ocurre igual con R3.3, R3.4 y R3.4b. Su categoría declarada es DICTAMEN-S7 §7.4(a): «persona atribuida sin respaldo, incluido el poseedor confundido con beneficiario o responsable». La hipótesis de forma (poseedor/beneficiario) **no está confirmada**: R34-H tiene exposición 0 en D2.

## Decisión

- **No tratable en la capa de compuertas** con la evidencia disponible. Se cierra la línea R3.x para este riesgo. Ya fallaron tres diseños desde la categoría (G, H v1 y H v2), y diseñar desde el caso sería sobreajuste con n = 1.
- **Prohibido:** diagnósticos D2 por caso, la ronda D2 3 y modificar la lista o el marco de H.

## Dónde se mitiga

| Capa | Acción | Coste | Estado |
|---|---|---|---|
| Hoja de revisión humana (nivel L2) | Registrar 7.4(a) como riesgo conocido: la persona asignada a una acción preseleccionada puede no tener respaldo; la hoja debe dejar ver y cambiar la persona antes de confirmar | Cero | Pendiente de incorporar a la especificación L2 |
| D3-M (banco de negativos) | Incluir la clase 7.4(a) con controles «*N* de *P*» con *P* correcta (sujeto que pide, proveedor, objeto poseído, progenitor que recibe algo para *P*, evento de un par de *P*) y con beneficiario externo | Cero (preparación Z6) | Pendiente; el ejecutor no abre el corpus |
| R4 (prompt) | Solo si la propietaria lo autoriza con presupuesto; requiere CONSULTA previa | Con coste | No autorizado |

Un diagnóstico ciego categorial solo podrá pedirse para especificar R4 o D3-M, nunca para diseñar una compuerta, y requerirá prerregistro y dictamen.
