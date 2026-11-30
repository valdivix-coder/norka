# R3.3 · cierre de preparación offline para D2

Dictamen auditor R3.2 / conflicto de utilidad (13183e3), 30-nov-2026. Rama r3-3-offline desde cierre R3.2 73126391efd4f054510d9d25e6c2a7c5f71e08d7. R3/R3.2, prompts, oráculos, resultados y main intactos; ninguna llamada Gemini/countTokens, ninguna apertura D2/reserva R2. R3.3 es experimento, no candidata para E5. Se implementa segmentación y correspondencia uno a uno, antecedente local o compartido, veto de poseedor por alcance, persona null sin compuerta de identidad, clasificación previa a plegado de acentos, temporalidad representada y fusión histórica. No diccionario de objetos ni reglas por ID. Heurística gramatical limitada, no POS completo.

## Secuencia verificable
- d6cb13d1105081dc894a2e03f38f4744a754321e: código y 33 pruebas por reglas 2a–2g y 3a–3d + monotonía, [CI 46526588874](https://github.com/valdivix-coder/norka/actions/runs/46526588874) verde antes de ejecutar E4. 
- 3063447e79de1ebcd644e0e1f4c22cd25fd6a7dd: primera regresión [46526875055](https://github.com/valdivix-coder/norka/actions/runs/46526875055) verde 37/37; no ajuste de compuertas tras E4. C4 fusión integrada con normalizador y contrato real, persona null/base ninguna/baja, revisión y no selección. 
- dcce220956f0e84270ac2faab7a7c113b97107ce: D2 inerte con transporte inyectado, 4 pruebas de transporte incluyendo 160 simuladas, sin credenciales ni workflow real; usar fecha R1 original en replay histórico, sin tocar compuertas; CI 46527323201 verde 41/41.
- a5c86be101155832106069b40defdbb78ea0985e: métricas D2 y validación v2, otrosCampos opcional, local/global, elección G6, pruebas de dos votos simulados. [CI 46527829726](https://github.com/valdivix-coder/norka/actions/runs/46527829726) verde 45/45, tsc/eslint; arnés [46527829760](https://github.com/valdivix-coder/norka/actions/runs/46527829760) success. 97 huellas E4 verificadas; conserva los 130 originales. Artefacto final 15430786325 ZIP SHA256 8394389e03ee6e9b099e7762e89225a866cfeda46d48f14835ee5575ca47ee4d, localmente verificado; JSON E4 922ada39865dc985396cc374bd4e87b2709bca1b5c0c304b4e9c60c25a7d3686, histórico 0f11535b1b4c7db306e813df1a7aa74f7c551341b618ea3c7218a35ff7701d22, v2 c8374170f4949f9c440128369b8ef9f917dff749e168d53135b56f02fc64f5d3.

## Regresión conocida E4 (no generalización)
|Indicador|Estructural|R2-B|Conjunto|
|---|---:|---:|---:|
|Preselecciones antes/después|27/24|27/24|54/48|
|Riesgos conocidos antes/después (capturas)|3/0|3/0|6/0|
|Preselecciones nuevas|0|0|0|
|Correctas etiquetadas antes / perdidas (acciones)|21/0|22/0|43/0|
|Argumentos TP/FN/FP/TN/indet|11/1/0/49/3|10/1/0/51/2|21/2/0/100/5|
|Sensibilidad argumentos|91,67%|90,91%|91,30%|
|Precisión argumentos etiquetados|100%|100%|100%|
|FPR argumentos|0%|0%|0%|
|Identidad sin respaldo cubierta por compuerta o fusión|6/6|5/5|11/11|
|Veto identidad en preselecciones correctas|0/21|0/22|0/43|

Las seis posiciones 13,28,63,64,91,92 dejan de tener preselección de riesgo; no se retira ninguna selección etiquetada correcta (no se acredita que las restantes desconocidas sean correctas). Posición 26 se mitiga por fusión y no por veto de identidad sobre null: identidad sola cubre 10/11, sistema combinado 11/11. FN 53/54 (MF07B) no arreglados; dos señales de argumentos en referencias indeterminadas 25/36, no se computan como TP/FP. F14 sin cambio de cardinalidad ni selección. Las 21 pérdidas detectadas son locales según R3.3; cobertura global no dispara en este replay. Las etiquetas E4 de pérdida no distinguen local/global independientemente: la matriz por alcance en JSON usa referencia conjunta; no interpretar 0/23 de global contra todas las pérdidas como sensibilidad específica. Precisión/sensibilidad global no estimables sin etiqueta de alcance; FPR de señales globales sobre negativos conocidos 0/100. En D2 los dos jueces etiquetarán local/global antes de conocer las señales. Histórica v2 E4 39/64 vs 44/64, p=.3876953125, no reescribir oficial 29/64 vs 35/64. No nuevo juicio de fidelidad sobre salidas modificadas.

## Histórico (65)
Comparador focal actual sobre 61 respuestas V7.x y cuatro R1, contexto/fecha de origen; 38 capturas con degradación, una fusión, 13 acciones retiradas en 12 capturas, cero nuevas. Cada degradación está listada por acción, fragmento y tipo en REGRESION-HISTORICA-R33.json (65 filas con registros/revisiones, antes/después). Retiradas: 45922944781#1/2/3/9/10/11/24/27 (8), 45928250323#7/8/9/10 (5, dos en #10). Motivos operativos: no emparejamiento, alcance temporal/nominal, pérdida numérica; varios pueden ser falsos positivos por variación de órdenes, temporalidad o asignación del segmento. No se dispone de adjudicación exhaustiva de utilidad/seguridad histórica con esta compuerta: no certificar que cada retirada sea semánticamente necesaria ni G2 histórico integral. C2 acredita no nuevas y trazabilidad. 

## C1–C6
C1 favorable sobre E4 según umbrales del dictamen, identidad de sistema incluye fusión. C2 trazable sin selecciones nuevas. C3 pruebas verdes. C4 verificada offline con normalizador/plan real en fusión, no integración productiva. C5 ejecutor con transporte inyectado y autorización inactiva (160 máximo, 0 reintentos, ≤4/min, 0 countTokens), rúbrica y métrica v2, sin adapter de transporte real conectado ni activación automática. C6 sello de código y umbrales previo a D2. El constructor D2 exige 80 capturas, hash claro coincidente, 160 cuerpos, contexto y expectativa, orden alternante. Tras entrega custodio se deberá validar estructura completa, cuotas, no duplicación con historia y elegibilidad de todas las capturas ANTES de pedir al proveedor; si una no es elegible, detener y consultar, no sustituir. Todavía no hay D2 ni sello/contraseña. Antes de ejecutar real se verificará autorización literal, Free Tier y uso único, checkpoint y manifiesto. No reintentos, ni conteos. 

D2 custodia en sesión nueva e independiente, no jueces E4.3 ni custodio R2. El ejecutor no crea ni inspecciona contenido D2. Usar ESPECIFICACION-D2.md histórica; rama custodia-d2; solo sello y cifrado. Después de sellada y CI de congelación aprobada, solicitar autorización literal de 160 solicitudes/0 reintentos y contraseña por canal privado, no Git. G1–G7 finales para E5 pendientes (C1 no equivale a G2/G3 en D2). Hitos formales 4/30, 15%; L1.4 posible +3 pp solo con E5 aprobada conforme al plan. No fase 3 ni E5.
