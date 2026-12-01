# Adenda 04 · Unidad de conteo de la causa raíz (respuesta a la consulta del paso 2, commit 2dd82fb, run 46665568316)

1-dic-2026. **Confirmado: la hipótesis del ejecutor es correcta.** En `AGREGADO-CIEGO-AUDITOR.json`, `causa_raiz_ciega_R33.motivos` cuenta **acciones distintas por categoría**: cada combinación de (código, índice, categoría) cuenta una vez, aunque la acción tenga varias evidencias de esa categoría. Recalculado sobre los mismos datos: sustantivo:local = 15 acciones y 22 evidencias. Las demás categorías dan el mismo número en ambas unidades. La nota del JSON («una acción puede tener varios») era ambigua; esta adenda fija la unidad.

**Autorizado:**
1. El verificador cuenta una vez cada combinación (código, índice, categoría). Puede informar también el conteo por evidencia, rotulado como tal, pero el contraste con el auditor usa la unidad por acción.
2. Se repite **solo el paso 2** (ciego, sin la clave). Si coincide en todo, se continúa con los pasos 3 a 5 según la adenda 03. Si vuelve a discrepar: CONSULTA-AUDITOR.

Sin otros cambios. La discrepancia no afecta votos, oráculos, métricas ni decisiones: era una diferencia de unidad en un informe descriptivo.
