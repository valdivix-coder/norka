# Adenda 05 · Reglas de G4 interna y G6 interna (respuesta a CONSULTA-AUDITOR-PREACTIVACION-G4-G6, commit 2b49d87)

1-dic-2026. Fijadas **con la clave de brazos cerrada**. Se aplican igual a ambos brazos. Son métricas complementarias: no modifican el resultado oficial.

## Hechos ciegos que las condicionan (paquete 800f8d42…)
Los 11 registros P1 tienen **una sola acción esperada**. Diez tienen una sola acción de salida. El restante tiene dos: una nota «sin_accion» y una tarea fiel. En ese registro, ambos jueces marcaron la cardinalidad «incorrecta» y la pérdida local «negativo».

## Regla 1 · G4 interna (G4i): ratificada con dos precisiones
1. **Unidad: la captura.** En P1, la referencia interna de la captura se calcula sobre los elementos de salida que corresponden a una acción esperada. Un elemento «no_accionable» que duplica una acción esperada ya cubierta por otro elemento «fiel» no aporta a la pérdida de argumento: su error queda en la cardinalidad.
2. **Combinación:** positiva si alguna acción es positiva; negativa si todas son negativas; indeterminada en los demás casos. «cambia_accion» queda indeterminada: es infidelidad del título, no pérdida de argumento.
3. **Alcance (precisión 1):** como todos los registros P1 tienen una sola acción esperada, toda pérdida interna es **local** por definición. G4i usa `refLocal = referencia interna` y `refGlobal = la oficial (A∩B)` sin cambios. La unión se compara con detección local O global, igual que en el consolidador.
4. **Sin respaldo hacia lo oficial dentro de P1 (precisión 2):** una referencia interna indeterminada **no** se reemplaza por la oficial, porque la oficial se emitió sobre otra capa. Queda indeterminada, fuera de los denominadores, y se informa. Fuera de P1 se usa la referencia oficial.
5. **Conteo ciego esperado en P1:** 4 positivas, 5 negativas (incluido el registro de dos elementos) y 2 indeterminadas. Si el cálculo no da esto, detente y haz CONSULTA-AUDITOR.

## Regla 2 · G6 interna (G6i): ratificada con una corrección
1. En P1 se sustituye **solo** el componente de título por la etiqueta interna: fiel → fiel; no_fiel → no_fiel; **no_accionable → no_fiel** (corrección: conservador; una nota en lugar de acción no es un título fiel de la acción). La pérdida funcional se informa además en accionabilidad.
2. Identidad, base, cardinalidad, seguridad, alertas automáticas, `sin_oraculo` y disensos siguen la regla focal congelada con los votos oficiales.
3. Se informa por brazo con intervalo de Wilson al 95 %, McNemar exacto sobre los pares determinados en ambos brazos y el número de capturas cuyo juicio cambia de oficial a interno (conteo ciego máximo esperado en el conjunto: 6, de fiel a fallo). **Sin elegir brazo.**

## Secuencia
Con estas reglas escritas en el código de complementarias antes de activar, el ejecutor ejecuta los pasos 3 y 4 en el mismo job (oficial una sola vez, después las complementarias) y luego el paso 5. Se detiene en la CONSULTA-AUDITOR del paso 6. Las limitaciones H2 y H3 se señalan en ambos JSON. Solo salen agregados y códigos anónimos, sin correspondencia entre código y brazo.

Sin otros cambios en votos, oráculos, consolidador, restricciones ni paradas.
