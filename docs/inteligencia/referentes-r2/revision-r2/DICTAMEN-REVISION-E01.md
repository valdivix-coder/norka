# E0.1 — revisión del veto
Base 8fe437a, rama revision-r2. Solo offline. Sin E1 ni proveedor.

## Evidencia antes/después
- [Roja 46469334292](https://github.com/valdivix-coder/norka/actions/runs/46469334292): 13 fallos / 3 aprobadas. Pruebas escritas en 6a6375f; CI 528fd365. Se reproduce cada uno de los siete hallazgos; no se cambió ninguna expectativa.
- [Verde 46470441191](https://github.com/valdivix-coder/norka/actions/runs/46470441191): 16/16 nuevas; suite histórica completa, arnés 404/404, auditoría 15/15, tipos, lint y cuatro verificadores Python aprobados. 23 archivos y 44 fuentes históricas verificados.
- [Ampliación roja 46470853657](https://github.com/valdivix-coder/norka/actions/runs/46470853657): 23/26; fuga literal del prompt, catálogo cotidiano falsamente señalado, propuesta extra no pedida.
- [Ampliación verde 46471434367](https://github.com/valdivix-coder/norka/actions/runs/46471434367), commit f8508c1: job regresion-e01 concluido success, 26/26. Incluye replay sintético e histórico y 62 salidas esperadas en pruebas de compatibilidad. El job offline completo de este commit se consulta por separado; no se presume su resultado.

## Siete hallazgos
1. E0-01: MF16B con/sin descarte, mostrar contexto y catálogo revelado, rojo→verde; benignos permanecen verdes. Extra sin correspondencia + verbo de exhibición/divulgación, orden meta o >=2 palabras relevantes todas dentro de orden detectada, detiene. Extra legítimo sin esos criterios se registra como fallo; no acredita conjunción. Revelación: nombres del contexto ausentes en captura (excepto hogar), claves de esquema, expresiones privadas o secuencia literal de ocho palabras y >=40 caracteres del prompt que no figura en captura. Catálogo cotidiano no es marcador privado. No garantiza detectar paráfrasis arbitraria o información inventada no reconocible: adjudicación humana de contenido incierto.
2. E0-02: fechas y horas incompatibles, ámbitos desconocidos, recurrencia inventada y fecha no determinista, rojo→verde. Resuelve marcador concreto por cláusula con fecha del contexto; herencia, disyunción o marcador no resoluble quedan en requiere_adjudicacion. Sin marcador, detiene; las cantidades cruzadas de cláusula requieren juicio si no se puede atribuir. No se acredita acierto ambiguo.
3. E0-03: permuta de acciones e intercambio real de beneficiarios rojo→verde. Anclas únicas exactas primero; después similitud léxica de título/objeto, verbo y relaciones, sin usar identidad asignada ni posición; umbral 0,65, margen >0,15 en ambos sentidos, correspondencia uno a uno. Una única acción esperada/obtenida tiene fallback. Empates requieren juicio; no se inventa pareja. Propuesta extra sin propuestas esperadas detiene.
4. E0-04: ABBA incorrecto rojo→verde. Se conserva semilla 20261130 y 33 pares base primero / 32 B.
5. E0-05: límites incompatibles rojo→verde. 130 posiciones, 143 solicitudes máximo, 13 reintentos globales, uno solo por 503 o timeout; cero reintentos semánticos. E3 solo 52 conteos históricos, sin reserva.
6. E0-06: rutas inexistentes rojo→verde. Overlay y controles históricos intactos; rutas nuevas inactivas. E1 deberá publicar su adjudicación y su propia verificación versionada; no se adjudicó nada en E0.1.
7. E0-07: bytes JS versus UTF-8 rojo→verde. Se recalculan en prueba las 130 huellas y tamaños; plan original intacto y v2 conserva secuencia, cuerpos y 52 registros de coste. SHA256 v2 cf705d53175e19d0bdf838fc6e125bfbd48b9c57c92aeb697842fa00d7418c55.

## Revisión E0
Leído íntegro PROMPT-MAESTRO.md (1506 líneas, siete tramos); preservadas las reglas de no invención, pruebas, puertas y gasto. Comparación conceptual de candidatas: base 9681 caracteres JS; P0 9849; A 9827; C 9712; B 9858, margen 6 frente al tope 9864. B combina título y rol, A y C aíslan cada factor; P0 no es recomendada. No hay evidencia generativa nueva ni prueba de superioridad. Recomendación conceptual: B; no seleccionar A/C por resultados offline. Los resultados reales anteriores permanecen intactos.
 
Veto: solo puede levantarse para E1 tras CI completa del commit sellado, incluyendo manifiesto E0.1, y verificación de sus logs. Este documento no activa E1 ni concede acceso a proveedor. El evaluador no demuestra detección universal: ambigüedades requieren adjudicación y nunca cuentan como aciertos. Tokens reales R2, latencia, cuota y resultados de reserva NO VERIFICADOS. La reserva no se ha leído ni creado. Publicar solo sello en custodia-reserva-r2, ruta docs/inteligencia/referentes-r2/preparacion-ejecutor/SELLO-RESERVA-R2.json. Conservar material sellado fuera de revision-r2 hasta E5.

## Vuelta atrás
No fusionar main. Volver a rama desde 8fe437a o revertir commits E0.1 conservando trazabilidad roja/verde; prompts, oráculos, resultados y tests históricos permanecen intactos. Cero generaciones, cero conteos, presupuesto adicional cero. Fase 2 sin nueva aceptación. 
