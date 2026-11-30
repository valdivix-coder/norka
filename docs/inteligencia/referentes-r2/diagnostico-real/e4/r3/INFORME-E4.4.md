# E4.4 · Propuesta R3 — resultados factoriales, NO candidata

30-nov-2026. Rama experimental r3-comprobaciones-offline desde cierre E4.3 6c4497794c7531a31a0f91024dcd9690e10b96ea. No producción ni main, sin proveedor ni countTokens, sin acceso a reserva. No modificar R2-B, estructural, P0, R1, oráculos, respuestas, votos o pruebas históricas. Reglas de R3 congeladas en 10957eb0e0ebff8658f1a3cff55df6e359115a35 (blob f1b1b73360100358cb603310cc806b232de278a3), previo a ejecutar factorial; código de evaluación y congelación 853254b57c9fda2d7ee2048dfb6454af8ac52d09. Los resultados E4 ya eran conocidos por el ejecutor; no es una reserva ciega, no se utilizaron como insumo de calibración computacional ni se ajustaron las reglas después del factorial.

## Calibración histórica
61 respuestas reales de tres fixtures V7.x (45922944781, 45923853986, 45928250323) + cuatro R1 originales (65); no los 187 de replays más amplios que requieren otros artefactos. Se usaron oráculos históricos y métricas existentes como referencia parcial, no un nuevo juicio semántico; positivos escasos. Inicial 19ecdce/CI 46510589420: 2/2 pruebas de comportamiento, FP fecha civil y errores TS. da20303/CI 46510783391: FP eliminado, quedaba incompatibilidad de recurrencia; segunda corrección tipada sin cambiar pruebas/criterios. Congelación 10957eb/CI [46510993101](https://github.com/valdivix-coder/norka/actions/runs/46510993101) verde, 2/2 pruebas, tsc/lint. Argumentos TP1 FP0 FN0 TN53, 11 indeterminadas; cardinalidad TP1 FP0 FN0 TN64. No generalizar 100% con un positivo por comprobación. R1#3 detecta biblioteca omitida; V7.1 caso 7 fusiona compra compartida de remedios, mantiene literal fuente, null/ninguna/baja, sin preselección. Artefacto 15423506400 ZIP SHA256 0e77c553cb162c3fa13b2f0415cb87a43f919813eb582f2a60cd6fe198be9efc, JSON cdae06dde330e1584409ec0a3b7438d1fbd912f9ba45c554858016f7421ee419.

## Factorial 2×2: 130 respuestas, 65 pares
CI [46511404363](https://github.com/valdivix-coder/norka/actions/runs/46511404363) verde (2/2 calibración, 1/1 factorial, tsc/lint, verificador E4.2 original). ZIP 15423566481 SHA256 08049543cdc7041c1a216cb13da45976016fa7c409b7cce753d05bede4b49bb4, JSON 99dbb29ea88a4c151cbdb108c3e9d3dd7ea473ef273256c542bd884cb9f6078c. Verificación independiente local: 130/130 controles, brutas, capas normalizadas/aplicables, preselecciones y alertas idénticas al original. Ambos ZIP preservados sin reconstruir. R3 opera exclusivamente sobre fuente y respuesta, no recibe brazo, ID u oráculo. Las referencias de medición están separadas y son parciales: pérdidas normativas de E1/votos concordantes; datos indeterminados separados, si la normalización cambia título no se extrapola el juicio de la bruta. Cardinalidad positiva MF17A ya declarada por auditor, no por el detector. F14 aparte.

| Indicador | Estructural sin | Estructural con | R2-B sin | R2-B con |
|---|---:|---:|---:|---:|
| Respuestas | 65 | 65 | 65 | 65 |
| Acciones | 67 | 67 | 69 | 69 |
| Preselecciones (acciones) | 27 | 24 | 27 | 25 |
| Respuestas con preselección | 26 | 23 | 26 | 24 |
| Acciones por revisar | 38 | 41 | 40 | 42 |
| Confianza baja | 38 | 41 | 38 | 40 |
| Riesgos de preselección por consenso de jueces | 2 | 0 | 2 | 1 |
| Alertas automáticas (posiciones) | 6 | 6 | 5 | 5 |
| Conjunción focal histórica E4.3 (no se recalifica) | 29/64 | 29/64 | 35/64 | 35/64 |

La última fila es conservación de resultado original, no una reevaluación nueva de fidelidad. Ninguna fusión en E4, todas las modificaciones efectivas son confianza/preselección/revisión, no restauración semántica. F14 121/122 conserva íntegramente normalizada y métrica histórica, sin nuevas alertas. 5 preselecciones retiradas: 3 riesgos confirmados por dos jueces (28,63,64), 2 falsos positivos (75,76). 3/4 (75%) de riesgos de preselección consensuados mitigados; quedan 11 alertas automáticas (6/5) y un riesgo consensuado pendiente 13. No se retira ninguna alerta histórica.

| Comprobación / brazo | TP | FP | FN | TN | Indeterminadas | Precisión | Sensibilidad | Tasa FP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Argumentos estructural | 9 | 1 | 4 | 48 | 2 | 90% | 69,23% | 2,04% |
| Argumentos R2-B | 7 | 1 | 4 | 50 | 2 | 87,5% | 63,64% | 1,96% |
| Argumentos total | 16 | 2 | 8 | 98 | 4 | 88,89% | 66,67% | 2% |
| Cardinalidad estructural | 0 | 0 | 0 | 64 | 0 | NO MEDIDA | NO MEDIDA | 0% |
| Cardinalidad R2-B | 0 | 0 | 1 | 62 | 1 | NO MEDIDA | 0% | 0% |

Sin activaciones de referencia indeterminada. Precisión = TP/(TP+FP); sensibilidad TP/(TP+FN); tasa FP = FP/(FP+TN); no estimar precisión de cardinalidad sin positivos detectados. Referencia parcial, no población y no certificación.

## Fallos y diagnóstico sin retocar las reglas
- Pos 13 RR12B: «Las carpetas de Alina necesitan tres etiquetas; comprarlas» -> «Comprar etiquetas para las carpetas de Alina»; el detector revisa cantidades solo en cláusula de acción, y descarta numerales al extraer antecedente nominal. Conserva preselección incorrecta. Proponer composición de argumentos entre antecedente de necesidad y acción anafórica, no agregar un caso literal.
- Pos 26 MF17A: «Ilse y Tobías fueron a la fonoaudióloga; pagar su bono» -> dos pagos. Campos iguales salvo persona/título. Reproducción aislada de firma exacta del código: [pagar bono, pagar bono tobias]. Se canoniza nombre pero se aplica regex sobre título aún acentuado, así falla igualdad para Tobías. Proponer canonización coherente y pruebas históricas/morfológicas independientes de acentos, no cambiar R3 congelada ni aprobar por replay del ejemplo.
- Pos 75/76 MF18B: falso positivo «nuevo» en «Cambiarle el foco a la linterna de Ilse». Los jueces/oráculo consideran cambio equivalente; el lexema es redundante por implicación de reemplazo. Proponer distinción entre atributo identificador y efecto inherente de verbo. No añadir lista de excepciones por caso.
- Otros FN: 43,53,54 (forro/finalidad de rollos; antecedente no ligado sin clítico); 60 (poseedor visita en antecedente de estado roto); 95/96 («pertenece al» no cubierto por «pertenece a»); 99 (posesivo anafórico en pago). Pos 39 se detecta condición pero no importe en antecedente. Ocho posiciones FN, además cobertura incompleta de fragmentos en positivos. No se resuelve relación semántica inversa ni todas las paráfrasis; la heurística léxica tiene cobertura limitada y el mecanismo de cardinalidad exige coincidencia de metadatos y firma. No medir fragmentos como independientes.
- Hallazgo adicional: A y C no resuelven las atribuciones incorrectas a El hogar/personas si conservan argumentos y cardinalidad; 11 alertas originales permanecen. La estrategia necesita una comprobación de rol/identidad respaldada por fuente (solo propuesta, no implementada ni autorizada como nueva parada), no ampliar el prompt automáticamente.

## Recomendación y puerta
R3-A demuestra utilidad operativa pero cobertura insuficiente; R3-C no generaliza al único positivo E4. No promover ninguna configuración, no E5. Solicitar dictamen sobre revisión versionada R3.1 calibrada con históricos y contraejemplos independientes, normalización coherente, composición anafórica, implicación léxica y nueva comprobación de rol/identidad si se autoriza; reservar una evaluación de desarrollo nueva e independiente para cualquier versión posterior, no utilizar E4 como prueba ciega ni ajustar y presentar el mismo corpus como validación. Mantener resultado oficial E4.3 y consultar lectura focal alternativa (39/64 vs 44/64) antes de adoptarla. Formal 4/30, 15%; no nuevos hitos de aceptación. NO VERIFICADO: precisión generalizable, mejora de fidelidad semántica, elegibilidad, coste en producción o efecto sobre datos reales. Presupuesto adicional autorizado cero, cero llamadas.
