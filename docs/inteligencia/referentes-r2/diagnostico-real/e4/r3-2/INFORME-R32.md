# R3.2 · regresión offline y puerta de utilidad no superada

Dictamen auditor E4.4 / R3 (8fc9fbc), recibido 30-11-2026. Rama independiente r3-2-offline, sin producción ni main, sin Gemini, countTokens, D2 ni reserva. E4 quemado: solo regresión conocida. Código nuevo evals/r3-2-offline/; R3-propuesta-1 y oráculos históricos intactos.

## Resultados y evidencia

Implementación inicial d5062d6; regresión 42117086, CI 46519575226 (8 pruebas, verde), artefacto 15425588613 SHA256 991d4c6f063df81cc24ab5be8aa038679268da059f12d6060b84fd19b8f0dae5. E4: 6 preselecciones de riesgo conocido a 0; 33/43 preselecciones correctas etiquetadas retiradas (76,74%); sensibilidad argumentos 23/23. Detectado defecto general de adyacencia al eliminar nombres antes de identificar núcleos nominales y artículos capitalizados confundidos con nombres. Corrección 13183e32c579091ad27aaca0a6baf52c50cdc9fc, CI 46519964406 verde 9/9, tsc/eslint, verificación 97 huellas E4; arnés 46519966480 verde 404/404. Artefacto 15426926176, ZIP 14231 bytes SHA256 ce47cc130e1fe5de480064399a0fd44656b088b1c2296c09b3f049e77553a6de. JSON REGRESION-E4-R32.json SHA256 401761afe064ced19057279d1e4587902b0b0d6128ed371924b29fecfa3ff255; E4-CONSOLIDADOR-V2.json c8374170f4949f9c440128369b8ef9f917dff749e168d53135b56f02fc64f5d3; REGRESION-HISTORICA-R32.json b2889bde0d2346d9ec3f54bf97f8f02cd12596f18266c1b518b2a7bbfea6a710.

| Indicador E4 | Estructural | R2-B |
|---|---:|---:|
| Preselecciones antes/después |27/19|27/19|
| Riesgos conocidos antes/después |3/0|3/0|
| Correctas etiquetadas antes / retiradas |21/5|22/4|
| G3 pérdida correcta |23,81%|18,18%|
| Argumentos TP/FN/FP/TN/indet |11/1/4/45/3|10/1/5/46/2|
| Sensibilidad argumentos |91,67%|90,91%|
| FPR argumentos |8,16%|9,80%|
| Identidad TP/FN/FP/TN/indet |6/0/23/35/0|5/0/23/35/1|
| Sensibilidad identidad |100%|100%|
| FPR identidad |39,66%|39,66%|

Total pérdidas correctas 9/43 (20,93%), G3 incumplida. Argumentos 21/23=91,30%, FP 9/100=9%, identidad 11/11, FPR 46/116=39,66%. Referencias parciales por captura; identidad positiva por alertas y oráculo focal existentes, no adjudicación integral. No equiparar veto preventivo sobre beneficiario null con identidad errónea. El histórico recorre 65 respuestas, 52 con revisión y una fusión, pero no hay referencia integral de preselecciones correctas/incorrectas y no se mide G2 histórico completo. F14 conserva una acción sin preselección en cada brazo; no se acreditan todas las puertas históricas de aceptación por esto. El ensayo comprueba monotonicidad de salida interna y proyección de selección sobre capas históricas sin fusión; NO VERIFICADO integración de fusión con normalizador real R3.2 en capas pública/aplicable (solo salida interna y exclusión). No candidato ni producción. No se ha construido ni validado ejecutor D2 ni validación independiente de votos nuevos con otrosCampos opcional; el consolidador v2 implementado reanaliza los votos congelados.

## E4 bajo consolidador v2

Histórico oficial 29/64 vs 35/64 intacto. Reanálisis prospectivo autorizado 39/64 (60,94%) vs 44/64 (68,75%); fallos 21/17, pendientes 2/1, sin oráculo 2/2, F14 aparte. 60 pares determinados, 8 mejoras, 4 regresiones; p=0,3876953125. No superioridad demostrada. OtrosCampos informado aparte, no decide focal; clase exacta descriptiva. No recertificar las salidas fusionadas con estos votos.

## Bloqueo y decisión

Quedan falsas exigencias de categorías gramaticales (p.ej. predicados adjetivales confundidos con núcleo nominal al plegar acentos) y contaminación entre acciones independientes: exigir a cada título la ventana completa incluye sustantivos de otra obligación y poseedores de otro objeto. La compuerta identidad ortográfica no equivale a reconocimiento de entidades completo; no se garantiza detectar nombres externos escritos en minúscula. El prototipo usa heurística nominal, no un etiquetador POS validado. Proponer corrección general de distinción acentual/categoría y atribución de argumentos/poseedores a acciones mediante correspondencia global de toda la captura, sin regresar al corte de cláusula que pierde antecedentes; requiere ratificar cambio de interpretación de la regla literal c. No parchear casos ni relajar G3. D2 especificado, no creado ni visto. Congelación técnica de versión no elegible para conservar evidencia; no abrir D2 ni solicitar 160 generaciones mientras el conflicto de utilidad esté pendiente. Solicitar dictamen sobre interpretación de ventana completa; si autoriza, nueva versión, regresión y congelación antes de D2. G1 parcial (arnés verde, dos brazos aún); G2 E4 favorable solamente, histórico/D2 no acreditados; G3 no; G4 D2 no ejecutado; G5 parcial; G6/G7 pendientes. 4/30 hitos, 15% ponderado. E5 podría aportar L1.4 validación independiente ciega (3 puntos ponderados) si cumple criterio del plan; no acredita L1.3 oficial ni L1.5 por sí sola. 
