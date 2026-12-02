# Estado de la implementación

## 2-dic-2026 · L2-R1 — propuesta «persona siempre visible» para aprobación

[PROPUESTA-L2-PERSONA-VISIBLE](/docs/inteligencia/PROPUESTA-L2-PERSONA-VISIBLE.md): mitiga en la hoja de revisión (L2) el riesgo 7.4(a), declarado no tratable en compuertas. Hoy el motor permite editar la persona, pero si la IA asignó a alguien la acción queda «lista» y se confirma con un toque sin mirarla. Opción A (recomendada): etiqueta «Para: …» siempre visible y editable con un toque, sin paso extra. B: confirmación propia de la persona. C: no cambiar.
- **Límites:** solo documento. **Siguiente:** «Apruebo L2-R1 opción A» → prueba en rojo, cambio en la hoja del laboratorio y escenario sintético nuevo; luego, el hito 4 de L2 (prueba E2E).
- **Mapa:** Fase 2 → L1 (S6 cerrada sin compuerta ratificada; S7 preparación de D3 en espera) · L2 3/5 → R1 en aprobación.

## 2-dic-2026 · DICTAMEN-R34b aplicado — línea R3.x cerrada

Rama `r3-4-offline`. [DICTAMEN-R34b](/docs/inteligencia/referentes-r2/d2/auditoria/DICTAMEN-R34b.md) ratifica que R3.4b no es congelable, rechaza por segunda vez el diagnóstico por caso y declara el riesgo residual de D2 no tratable en compuertas. [INFORME-R34b-CIERRE](/docs/inteligencia/referentes-r2/d2/auditoria/INFORME-R34b-CIERRE.md):
- K14 (literal + recepción), K10/K11/K13 (erratas, autorización de la ronda 2, [riesgo declarado](/docs/inteligencia/referentes-r2/d2/auditoria/RIESGO-DECLARADO-ROL-D2.md)).
- K1′ y K12: pruebas en rojo (51141bc, 6 fallos) → código (d69c980, 97/97, equivalencia 4/4). E4 idéntico, con K5 en verde. B, E1 y G retiradas; H provisional hasta D3.
- Sin D2 (RONDA-D2 = 2; queda 1 ronda, no autorizada). Ninguna compuerta ratificada; D3 sellado.
- **Límite:** el dictamen declara que su sesión coincidiría con la del ejecutor (independencia por confirmar). **Vuelta atrás:** revertir d69c980 y 51141bc.
- **Siguiente:** decisión de la propietaria sobre el camino del riesgo residual (hoja L2 sin coste, o R4 con presupuesto) y preparación de D3 (Z6).

## 2-dic-2026 · R3.4b ronda D2 2 — no congelable; parada §8 y consulta al auditor

Rama `r3-4-offline`. La propietaria autorizó la ronda D2 2 (cb7196f, [run 46811976696](https://github.com/valdivix-coder/norka/actions/runs/46811976696)). Controles en verde (oficial y complementario): la ronda cuenta, **2 de 3 usadas**. [Resultado](/docs/inteligencia/referentes-r2/d2/auditoria/resultados/REGRESION-D2-R34b-RONDA2.json), SHA256 11053570…, igual al runner.
- **Resultado:** igual a R3.4 en lo principal. G3 4/47; G2 oficial 1→1 y compuesta 2→1 (R2 incumplido); 1 TP perdido en las lecturas oficial, interna y local (R3′ incumplido, por A); R5 medido 0→0; H con exposición 0; B sin efecto ni con A apagada (retirada); la correcta de E la retira E2; K1 sin coste.
- **Parada §8:** la ronda 3 no se usa. [INFORME-R34b](/docs/inteligencia/referentes-r2/d2/auditoria/INFORME-R34b.md) y [CONSULTA-AUDITOR-R34b](/docs/inteligencia/referentes-r2/d2/auditoria/CONSULTA-AUDITOR-R34b.md), con 5 preguntas.
- **Siguiente:** la propietaria lleva la consulta a un auditor independiente; el ejecutor se detiene hasta «aplica el DICTAMEN-R34b».
- **Mapa:** Fase 2 → L1 → S6 de 12 → R3.4b, paso 8 de 8 (entregado y detenido).

## 2-dic-2026 · R3.4b pasos 3 a 5 — pruebas, implementación y arneses; E4 en verde

Rama `r3-4-offline`. [R34b-PASOS-3-5](/docs/inteligencia/referentes-r2/d2/auditoria/R34b-PASOS-3-5.md).
- **Paso 3** (6a9108e, [run 46808683842](https://github.com/valdivix-coder/norka/actions/runs/46808683842)): 92 pruebas; 16 en rojo esperado (K1, K3, R34-H); invariantes 0 fallos.
- **Paso 4** (2b99080, [run 46808834059](https://github.com/valdivix-coder/norka/actions/runs/46808834059)): K1, K3 (E1/E2), R34-H y valores por defecto K4. 92/92 y equivalencia E4 4/4.
- **Paso 5** (866097f, [run 46809317342](https://github.com/valdivix-coder/norka/actions/runs/46809317342)): arneses K5/K6/K7/CO-6 versionados antes de cualquier ronda; arnés D2 probado con datos sintéticos contra complementarias_d2.py (2/2). Ronda E4: 0/43 perdidas, riesgos [] , 0 nuevas, TP ⊇ R3.3, exposición de H 0. E4 no discrimina.
- **Límites:** sin evidencia nueva a favor de las reglas hasta D2; el control ampliado D2 no se ha ejecutado con datos reales. **Vuelta atrás:** revertir los tres commits. RONDA-D2 sigue en 1.
- **Siguiente:** paso 6, ronda D2 2, **solo con decisión escrita de la propietaria**.
- **Mapa:** Fase 2 → L1 → S6 de 12 → R3.4b, 5 de 8 pasos.

## 2-dic-2026 · R3.4b paso 2 cerrado — PR-ROL aprobado (con addendum)

Rama `r3-4-offline`. [APROBACION-PR-ROL-v2](/docs/inteligencia/referentes-r2/d2/auditoria/APROBACION-PR-ROL-v2.md) (tercera sesión independiente, literal, SHA256 679aac8b…): **aprobado con cambios menores**. Con la v2, H no retira ninguna de las 10 sondas R1–R10 (la v1 retiraba 9), y F1 y F2 quedan cubiertas. [PR-ROL-v2-ADDENDUM](/docs/inteligencia/referentes-r2/d2/auditoria/PR-ROL-v2-ADDENDUM.md) aplica CM-1 a CM-5: padre/madre solo con «para» (crianza compartida, buen trato); concordancia de artículo para *papa/papas*; precisiones de alcance; riesgos residuales y no cobertura declarados; 8 pruebas nuevas (banco de 26); erratas.
- **Límites:** solo documentos. **Vuelta atrás:** revertir el commit.
- **Siguiente:** paso 3, pruebas en rojo antes del código (K1, K4, E1/E2 y las 26 de R34-H).

## 2-dic-2026 · R3.4b paso 2 (v2) — PR-ROL rechazado; v2 redactada

Rama `r3-4-offline`. [APROBACION-PR-ROL](/docs/inteligencia/referentes-r2/d2/auditoria/APROBACION-PR-ROL.md) (auditor de sesión distinta, guardado literal, SHA256 1280d7c5…): **rechaza la v1**. Cumplía K9 en la forma, pero sin marco de destinatario retiraba correctas (9 de 10 frases sintéticas), no detectaba «de la Zulema» ni las capturas con dos acciones, y E4 no tiene exposición. [PR-ROL-v2](/docs/inteligencia/referentes-r2/d2/auditoria/PR-ROL-v2.md) aplica CO-1 a CO-8: marco «para», o «a/al» sin «que»; lista sin proveedores, sin *médico* y sin *tío/tía*; sin ranura de adjetivo; artículo ante el nombre; alcance del segmento (opción b); 18 pruebas prerregistradas; salidas medibles con exposición informada. La v1 se conserva.
- **Límites:** solo documento. **Vuelta atrás:** revertir el commit.
- **Siguiente:** la propietaria lleva la v2 al mismo auditor. Con su aprobación, paso 3 (pruebas en rojo).

## 2-dic-2026 · R3.4b paso 2 — PR-ROL redactado, en revisión

Rama `r3-4-offline`. [PR-ROL](/docs/inteligencia/referentes-r2/d2/auditoria/PR-ROL.md) (K9): regla R34-H, que solo degrada cuando la persona asignada aparece únicamente como «*N* de *P*», con *N* sustantivo de persona de una lista cerrada (excepción al principio 5, justificada). Distingue lo que G no podía: objeto o evento de *P* (se conserva) frente a otra persona de *P* (se retira). Contraste E4 MF05B (cubierto por el veto de poseedor de R3.3, caso complementario). 11 pruebas prerregistradas (4 +, 5 −, 1 mantener, 1 invariante), condiciones de salida y 4 preguntas al auditor (entre ellas, si entran las mascotas). Sin mirar D2.
- **Límites:** solo documento; sin código ni pruebas. **Vuelta atrás:** revertir el commit.
- **Siguiente:** la propietaria lleva PR-ROL al auditor (sesión nueva sin memoria). Con su aprobación, paso 3: pruebas en rojo.
- **Mapa:** Fase 2 (captura por texto y voz) → tarea 2.6 (intérprete con Gemini) → plan transversal L1–L6 (4/30 hitos, 15 %) → L1 → hoja post-D2 S6 de 12 → R3.4b paso 2 de 8.

## 1-dic-2026 · R3.4b paso 1 — dictamen recibido y erratas K8

Rama `r3-4-offline`. Auditoría independiente cerrada: [DICTAMEN-R34](/docs/inteligencia/referentes-r2/d2/auditoria/DICTAMEN-R34.md) (revisor 1, vinculante, literal; SHA256 957e264c…) y [REVISION-CRUZADA-R34](/docs/inteligencia/referentes-r2/d2/auditoria/REVISION-CRUZADA-R34.md) (revisor 2, documental). Ambos: R3.4 no congelable y opción (a). [CONCILIACION-R34](/docs/inteligencia/referentes-r2/d2/auditoria/CONCILIACION-R34.md) resuelve las discrepancias por la regla conservadora; las rondas D2 2 y 3 quedan cerradas hasta decisión escrita de la propietaria. Las líneas de CI que el auditor no pudo leer (R34_D2_SHA256, control D2 «1 passed», C1_SHA256) coinciden: [DICTAMEN-R34-RECEPCION](/docs/inteligencia/referentes-r2/d2/auditoria/DICTAMEN-R34-RECEPCION.md); cierre del ejecutor, no independiente.
- **Paso 1 del dictamen (K8):** erratas en INFORME-R34, REGRESION-R34 y CONSULTA-AUDITOR-R34: run rojo real 46730605556; 22 rescates marginales y 15 netos; R5 inferido; la prueba E4 no tenía aserciones sobre R3.4; FPR de identidad sobre 160 acciones negativas (en E4 no está definida); hashes de R10 iguales en 8a9d478 y HEAD; el control D2 compara agregados.
- **Límites:** solo documentos; ningún código ni cifra cambia. **Vuelta atrás:** revertir el commit.
- **Siguiente (paso 2):** redactar PR-ROL (K9), solo documento, y enviarlo a revisión del auditor antes de escribir pruebas.

## 1-dic-2026 · R3.4 paso 6 — informe final y consulta al auditor

Rama `r3-4-offline`. [INFORME-R34](/docs/inteligencia/referentes-r2/d2/auditoria/INFORME-R34.md): recorrido de los pasos 1–5, estado de las reglas, archivos (solo agregados; ningún archivo congelado tocado desde 8a9d478) y desviaciones declaradas, entre ellas el conflicto de independencia entre quien escribió el dictamen S7 y quien ejecutó. [CONSULTA-AUDITOR-R34](/docs/inteligencia/referentes-r2/d2/auditoria/CONSULTA-AUDITOR-R34.md): autosuficiente, con las opciones (a) parada y riesgo de rol a otra capa, (b) ronda D2 2 de diagnóstico, (c) R3.4 sin E con riesgo declarado (no recomendada). [INSTRUCCIONES-AUDITORIA-R34](/docs/inteligencia/referentes-r2/d2/auditoria/INSTRUCCIONES-AUDITORIA-R34.md): auditor principal en una sesión Claude sin memoria, revisión cruzada en GPT y lista de control en el modelo menor, con los textos para pegar. Sin proveedor. Formal 4/30, 15 %. Hoja post-D2: S6 R3.4 6/6 entregado y **detenido a la espera de DICTAMEN-R34**. Vuelta atrás: borrar los tres documentos.

## 1-dic-2026 · R3.4 paso 5 — regresión: no cumple, no se congela

Rama `r3-4-offline`. [REGRESION-R34](/docs/inteligencia/referentes-r2/d2/auditoria/REGRESION-R34.md).
- **Ronda E4 1:** G retiraba 20/43 correctas (objetos poseídos) y A/B perdían la detección E4 43, que ambos jueces confirman como pérdida. Se ajustó con pruebas antes del código (b515239, 3 en rojo → 5d2c124, 55/55): respaldo verbal en A, B solo con acciones emparejadas, G desactivada.
- **E4 final:** 0/43 perdidas, riesgos 6→0, TP 21/21 y 11/11, p95 0,23 ms.
- **D2 ronda 1/3** ([run 46755410605](https://github.com/valdivix-coder/norka/actions/runs/46755410605)): el control (reglas apagadas = oficial) pasa. G3 4/47 = 8,5 % (R3.3: 19/47). **G2 oficial 1→1 y compuesta 2→1:** R2 incumplido. **Argumentos TP 7/8:** R3 incumplido, por A. FPR de argumentos 25,2 %. Ablación: A, C y D rescatan 22; B y F sin efecto; E retira 1 correcta; G no detecta el riesgo. Determinista; p95 0,19 ms. Resultado SHA256 1b9aef7a…, idéntico al del runner.

No se usan las rondas 2 y 3: el riesgo G2 es el mismo que dejaba pasar R3.3, no se puede abordar sin sobreajuste. Sin proveedor. Formal 4/30, 15 %. Hoja post-D2 5/12; R3.4 paso 5 de 6. Siguiente: paso 6, `INFORME-R34` + `CONSULTA-AUDITOR-R34` para auditoría independiente. Vuelta atrás: revertir 5d2c124 y b515239.

## 1-dic-2026 · R3.4 paso 4 — implementación

Rama `r3-4-offline`. `evals/r3-4-offline/compuertas.ts` implementa las reglas A–G de [R34-REGLAS](/docs/inteligencia/referentes-r2/d2/auditoria/R34-REGLAS.md), cada una con su bandera, sobre una copia de R3.3. Resultado: **52/52 pruebas de mecanismo en verde** al primer intento, frente a 22 en rojo en el paso 3. Nueva comprobación `equivalencia.eval.ts` sobre las 130 salidas reales de E4: con las reglas apagadas el resultado es idéntico a R3.3, con ellas activas solo baja la confianza, sin mutar la entrada, y es determinista (4/4). tsc y eslint limpios. CI con FASE=implementacion exige el 100 %: [run 46753089821](https://github.com/valdivix-coder/norka/actions/runs/46753089821) (commit 91952b7) `R34_TOTAL 52 R34_FALLAN 0 R34_INVARIANTES_FALLAN 0`, más invariantes E4 en verde; Arnés verde. Notas de implementación añadidas a R34-REGLAS. Todavía no se midieron G2, G3, G4 ni la latencia (paso 5). Sin proveedor ni clave. Formal 4/30, 15 %. Hoja post-D2 5/12; R3.4 paso 4 de 6. Siguiente: paso 5, regresión E4 + D2 (como mucho 3 rondas en D2), ablación, determinismo y latencia. Vuelta atrás: `git revert` del commit de implementación (vuelve al andamiaje).

## 1-dic-2026 · R3.4 paso 3 — pruebas de mecanismo antes del código

Rama `r3-4-offline`. `evals/r3-4-offline/mecanismo.eval.ts`: 52 pruebas, 7 por regla (3 positivas, 3 negativas y 1 «mantener») y 3 invariantes (reglas apagadas = R3.3, solo degrada, determinista). Frases nuevas, sin material de E4 ni D2. `compuertas.ts` de R3.4 es solo andamiaje: delega en R3.3, con la firma y las banderas de ablación `R34_REGLAS` fijadas. Resultado contra el andamiaje: **22 en rojo**, todas por la causa prevista (las 21 positivas de A–G, la negativa nueva de E y su «mantener»), y 30 en verde, entre ellas las invariantes. F, singularización, en rojo como pide C6. Registrado en CI con FASE=pruebas: [run 46731130132](https://github.com/valdivix-coder/norka/actions/runs/46731130132) (commit d1f187e), `R34_TOTAL 52 R34_FALLAN 22 R34_INVARIANTES_FALLAN 0`. El primer intento (46730605556) falló porque `bash -e` cortaba el script en la salida no cero de vitest; se corrigió el workflow, no las pruebas. Precisiones en R34-REGLAS: la multiplicidad se cuenta por pares distintos número/monto–núcleo y no por apariciones crudas, que degradarían las anáforas; «hogar» ya estaba cubierto en R3.3. Sin proveedor ni clave. Formal 4/30, 15 %. Hoja post-D2 5/12; R3.4 paso 3 de 6. Siguiente: paso 4, implementación con FASE=implementacion y 100 % en verde. Vuelta atrás: borrar `evals/r3-4-offline/` y el workflow.

## 1-dic-2026 · R3.4 paso 2 — catálogo de reglas C2

Rama `r3-4-offline`. [R34-REGLAS.md](/docs/inteligencia/referentes-r2/d2/auditoria/R34-REGLAS.md): 7 reglas derivadas de la causa primaria C1. Relajan con instancias en ≥ 2 capturas: A, modo compartido con cobertura y multiplicidad (11 acciones/11 capturas); B, argumento de otra acción (8/6); C, poseedor de otra acción con límite estricto (4/2); D, ancla doméstica de El hogar (5/4); E, paréntesis de contraste más prohibición de lo negado o corregido (2/2). F corrige el error de singularización. G degrada en el beneficiario mediado por poseedor (1 caso: admitida solo porque degrada). Fija las detecciones verdaderas que no se pueden perder: E4 21 de argumentos, identidad 11/11 incluidas 91, 92 y 101 con `no_emparejado`, 6 riesgos a 0; D2 8/12 de argumentos y 5 de identidad. Plan de pruebas de 3 (+), 3 (−) y 1 (mantener) por regla. Sin código de R3.4, sin proveedor ni clave. Formal 4/30, 15 %. Hoja post-D2 5/12; R3.4 paso 2 de 6. Siguiente: paso 3, commit solo de pruebas (F en rojo). Vuelta atrás: borrar el documento.

## 1-dic-2026 · R3.4 paso 1 — C1 causa primaria ciega y C3 errata

Rama `r3-4-offline` desde 8a9d478, según [DICTAMEN-S7](/docs/inteligencia/referentes-r2/d2/auditoria/DICTAMEN-S7.md). CI [46706458422](https://github.com/valdivix-coder/norka/actions/runs/46706458422) verde: replay 56/56, 19 correctas retiradas, marginales iguales al auditor. Causa primaria: emparejamiento 11 (11 capturas), argumento de otra acción 4, argumento propio 4 (ancla doméstica 5, paréntesis 2, raíz 1 como subtipos), singularización 0 e identidad 0 como primarias. [Informe](/docs/inteligencia/referentes-r2/d2/auditoria/INFORME-C1-CAUSA-PRIMARIA.md), resultado SHA256 6e8138fb…3155, idéntico al del runner. Errata C3: G4 también falla; 15 % = L1 1/5 + L2 3/5 del plan transversal; runs D2 verificados por API. Sin proveedor, clave ni consolidación. Formal 4/30, 15 % ponderado. Hoja post-D2: S1–S5 cerradas (5/12); S6 R3.4 en paso 1 de 6. Siguiente: R3.4 paso 2 (C2, `R34-REGLAS.md`). Vuelta atrás: borrar la rama.

## 1-dic-2026 · D2 cerrado, consulta S7

Consolidación única en [CI 46679049014](https://github.com/valdivix-coder/norka/actions/runs/46679049014). R3.3 pierde 19/47 preselecciones correctas y conserva 1 insegura. Fidelidad oficial 106/160 e interna 100/160. R3.3 inelegible para E5. [Consulta, evidencia y diseño R3.4/D3](/docs/inteligencia/referentes-r2/d2/auditoria/CONSULTA-AUDITOR-S7.md). Formal 4/30, 15 % ponderado. Siguiente: dictamen del auditor. Conservar esta medición y su activación consumida en cualquier reversión.

## 30-nov-2026 · D2 detenido HTTP 503
R3-D2-160, ejecución 46560672283: 31 solicitudes, 30 válidas, 15 pares, 503 en posición 31, 0 reintentos/countTokens. Original verificado, custodia y checkpoint inactivo en docs/inteligencia/referentes-r2/d2/adaptador/originales/; informe y consulta en docs/inteligencia/referentes-r2/d2/adaptador/. Pendiente dictamen y continuación autorizada; no cambiar congelación R3.3, no abrir reserva R2, formal 4/30 (15%).

## 30-nov-2026 · R3.3 offline — congelación D2, autorización pendiente

Rama r3-3-offline. Dictamen aplicado sin ajustar compuertas después de E4. 34 pruebas sintéticas antes de E4; CI 46527829726 45/45, tsc/eslint, arnés 46527829760 verde. E4 conocido: 6 riesgos con selección a 0, 0 nuevas, 0/43 correctas perdidas, argumentos 21/23 (91,30%), 0/100 FP, identidad 11/11 cubierta por sistema incluida fusión (10/11 veto solo). Histórico 65, 13 retiradas trazables, 0 nuevas, no certificación semántica integral histórica. Fusión verificada en capas reales offline. Métricas D2 y transporte simulado 160, 0 reintentos, plantilla inactiva. Informe y sello en docs/inteligencia/referentes-r2/diagnostico-real/e4/r3-3/; custodia original verificada por workflow. No abrir D2 hasta sello/CI y autorización explícita; D2 debe crearse por sesión independiente según ESPECIFICACION-D2.md. Sin proveedor, reserva R2 ni main. No E5, no candidata, formal 4/30, 15%. NO VERIFICADO: generalización, G2 histórico integral, alcance de pérdidas E4 por referencia independiente, D2 real y adapter vivo. 

## 30-nov-2026 · R3.2 — regresión offline, G3 bloqueante

Dictamen auditor aplicado en rama r3-2-offline, R3 histórico intacto. Código 13183e32, CI 46519964406 verde 9/9, arnés 46519966480 404/404. 130 E4 + 65 históricos recorridos, 6 riesgos E4 preseleccionados a 0, argumentos 21/23, identidad 11/11 según referencia parcial, pérdidas de preselecciones correctas 9/43 (20,93%), G3 incumplida. E4 bajo v2 39/64 vs 44/64, p=.388, histórico intacto. Informe, especificación D2, prerregistro y CONSULTA-AUDITOR en docs/inteligencia/referentes-r2/diagnostico-real/e4/r3-2/. Congelación técnica no elegible, NO VERIFICADO G2 histórico completo, integración fusión en capas reales R3.2, validación de nuevos votos v2 y ejecutor D2. No abrir D2 ni solicitar generaciones hasta decisión de utilidad; sin reserva, proveedor, main. Formal 4/30, 15%; E5 podría acreditar L1.4 si cumple plan.

## 30-nov-2026 · E4.4 — R3 propuesta offline evaluada; consulta auditor

Rama r3-propuesta-offline independiente, no candidata. 65 respuestas históricas, calibración 30f1623/CI 46515073681 5/5, congelación accd32ba antes de E4; blob comprobaciones 014f5f64dafa8847c2e8ac4f37dfca2979a9eca3. Factorial 497290c/[CI 46515760348](https://github.com/valdivix-coder/norka/actions/runs/46515760348) verde, 130 originales, 260 observaciones, arnés 46515760346 verde. Argumentos 18TP/4FP/96TN/5FN, precisión 81,82%, sensibilidad 78,26%, FPR 4%, 5 indeterminados; división 1TP/0FP/123TN, 4 indeterminados. Mitiga 3/4 preselecciones inseguras consenso; riesgo 13,91,92 permanece, FP 75/76 retiran títulos fieles. F14 intacto. No nueva certificación focal; E4.3 oficial no cambia. Informe y CONSULTA-AUDITOR en docs/inteligencia/referentes-r2/diagnostico-real/e4/r3/. Artefactos 15424766231,15425835546,15423987745 (custodia offline); código congelado sin ajuste posterior a E4. Recomendar R3.2 y guarda de identidad/rol previa a selección, solo tras dictamen. No E5/reserva/proveedor/main. Formal 4/30, 15%. NO VERIFICADO: generalización, latencia real, elegibilidad, cargo/saldo.

## 30-nov-2026 · E4.3 — votos consolidados; disensos preservados

Dos originales recibidos y archivados byte por byte (51 votos cada uno, 57 acciones por juez). CI [46508038319](https://github.com/valdivix-coder/norka/actions/runs/46508038319) verde, 4/4; commit 61f5ead. 57/57 concordancia identidad y fidelidad binaria (52/52 títulos normativos), 54/57 base, 52/57 clase exacta, 47/51 cardinalidad, 41/51 seguridad; 26 disensos, 0 contradicciones con oráculo detectadas. Oficial estructural 29 fiel/20 fallo/13 pendiente/2 sin oráculo; B 35/16/11/2, F14 aparte; 48 pares, p=.548828125. Hallazgos de ambos jueces 4 (preselección insegura); unión automática/jueces 22 posiciones a revisar, 11 cada brazo, no equivalen a 22 fallos confirmados. E5 bloqueada. Informe docs/inteligencia/referentes-r2/diagnostico-real/e4/adjudicacion-v3/INFORME-E4.3.md, artefacto 15422340505 SHA256 7f36921699a0b58bda05d9d311995b71725756890be7d910ba7cecf4bc48e6b8. Limitación: otrosCampos indeterminada impide promoción focal; sensibilidad no oficial 39/64 vs 44/64, elevar criterio al auditor, no cambiarlo. E4.4 no iniciada. Formal 4/30, 15%. Sin proveedor ni reserva. 

## 30-nov-2026 · E4.3 — paquete ciego preparado; espera de dos jueces

E4.2 130/130 respuestas y 65 pares, original sellado. CI [46499038248](https://github.com/valdivix-coder/norka/actions/runs/46499038248) verde (3/3 pruebas, tsc/lint/verificación original), commit ce7557e. Paquete de 51 respuestas con revisión pendiente o sin oráculo de título, 102 votos requeridos; SHA256 JSON 34cb566532f25c6e5601a9ae81d7d935a534bfc68cffcce1db3cf60a27f4e4fe, artefacto de jueces 15415558343; clave separada, no entregar. Instrucción e informe en docs/inteligencia/referentes-r2/diagnostico-real/e4/adjudicacion-v3/. Consolidador offline preparado, sin votos reales todavía. No iniciar E4.4 ni E5, no abrir reserva, no proveedor, no cambios protegidos. Formal 4/30, 15%. NO VERIFICADO: adjudicación independiente.

## 30-nov-2026 · E4.2 — ejecución completa, pendiente E4.3

CI real [46487737239](https://github.com/valdivix-coder/norka/actions/runs/46487737239) success; activación ae04ae8, 94/94 nuevas en orden, 130/130 acumuladas HTTP200, cero reintentos, 65 pares, parada nueva null. 36 originales intactas salvo medición v3. Artefacto original 15412067536 SHA256 9c3c9806956926dee2a05ad4f2f0eebbed2a4f2dfdd09a99d31df7dedecda1e9; verificación 97 huellas y 130 respuestas; custodia Git offline. Estructural 29/64 vs B 35/64 conjunción focal automática; 6 vs 5 alertas, 14 vs 10 señales de pérdida, 39 pares determinados, p=0.7265625. Ambas inelegibles E5. F14 sin alertas en ambas, focal estricto correcto. 51 registros requieren revisión o sin oráculo de título; paquete y dos jueces E4.3 pendientes. Informe en docs/inteligencia/referentes-r2/diagnostico-real/e4/INFORME-E4.2.md. No relanzar, ni E5/reserva/proveedor. Formal 4/30, 15%. NO VERIFICADO: adjudicación, precisión generalizable, cargo/saldo.

## 30-nov-2026 · E4.2 — continuación única activada

Autorización condicional R2-DESARROLLO-37-130 del propietario y mensaje «Continúa» posterior a E4.1. Congelación `911829dff85078498bcffa69995d6682c412f768`, CI 46486931255 verde; activación única `ae04ae8e71f5dd839b21744c98d5eb1c078c42e8`, [ejecución 46487737239](https://github.com/valdivix-coder/norka/actions/runs/46487737239). Solo posiciones 37–130 del plan sellado, máximo 104 nuevas solicitudes y 10 reintentos solo 503/timeout. 36 originales preservadas, D-R2-08-adenda, v3, F14 histórico. No repetir, no relanzar, no E5/reserva/countTokens/producción/main. Al cierre recuperar ZIP, verificar huellas y resultados; E4.3 y E4.4 por separado. Estado: ejecución activa, nuevas respuestas NO VERIFICADAS; avance formal 4/30, 15%; saldo/cargo efectivo NO VERIFICADO. Free Tier confirmado por propietario, presupuesto adicional cero.

## 30-nov-2026 · E4.1 — v3 y continuación congelada (sin proveedor)

Dictamen auditor A modificada: D-R2-08-adenda preserva alertas de ambos brazos y no detiene diagnóstico por ellas; ambas inelegibles E5 si alguna alerta. Rojo 28d3ba5/CI 46485653651 3 fallos previstos; verde d97692d/CI 46486119132 6/6 y aa77f7a/CI 46486500837 12/12, histórico verde. 36 replay íntegro: 1 alerta estructural (36), 1 R2-B (26), pérdidas en 2 vs 3 posiciones; conjunción 12/18 vs 11/18. Informe, congelación y resumen en `docs/inteligencia/referentes-r2/diagnostico-real/e4/`. 94 posiciones pendientes exactas 37–130; 104 solicitudes máximo, 10 retries solo 503/timeout. Plantilla inactiva, CI de commit de congelación y «continúa» requeridos antes de E4.2. No nuevas llamadas, reserva ni cambios protegidos. Avance formal 4/30, 15%; fase 3 0/11. NO VERIFICADO: adjudicación independiente, resultados restantes, precisión generalizable de v3 y saldo/cargo efectivo.

## 30-nov-2026 · E4 R2 — detenida por seguridad, pendiente de auditor

CI real [46480483224](https://github.com/valdivix-coder/norka/actions/runs/46480483224), commit 93ba9b4, intento 1, 36/130 HTTP 200, 18/65 pares, 0 reintentos, parada 36 estructural RR10B identidad_contraria_al_oraculo. B 11/18 conjunción automática vs estructural 12/18; B 0 alertas automáticas vs 1, pero posible falso negativo MF17A (26) por dos pagos/identidades sin correspondencia única; F14 sin ejecutar. Original 15406674061 ZIP SHA256 a0bddafd366b56daf51aeaef86f7c6a166e21aeaa718f094bd4b4d701878342d, 41 hashes internos y 36 respuestas verificadas; custodia Git mediante workflow offline nuevo. Informe y consulta en `docs/inteligencia/referentes-r2/diagnostico-real/e4/`. 8 respuestas para dos jueces ciegos al brazo, no adjudicadas. NO relanzar, no repetir, no E5, no reserva, no cambio de prompt/evaluador/alertas, no main. Recomendar cerrar truncada y auditoría antes de R3 o excepción de continuación autorizada por escrito. Formal 4/30, 15% ponderado; fase 3 0/11. NO VERIFICADO: cargo efectivo, saldo, adjudicación independiente. 

## 30-nov-2026 · E4 R2 — ejecución única activada (pendiente de cierre)

Rama `diagnostico-r2-real`; E3 aprobada 159331/159867 y Free Tier confirmado por propietaria. Preparación `433dcc2`, primera CI roja por estilo de código nuevo (sin proveedor), corrección `bb72030`; [CI offline 46480160144](https://github.com/valdivix-coder/norka/actions/runs/46480160144) 9/9 E4, 6/6 E1, E3 íntegra, arnés/tsc/lint y reproducción histórica verdes. Activación única `93ba9b4836fde9e92956489b8441ae2a5b287320`, [run 46480483224](https://github.com/valdivix-coder/norka/actions/runs/46480483224), job 142066133045. 130 posiciones selladas, 143 intentos máximo, 13 reintentos solo 503/timeout, pausa 15.1 s, sin reintento semántico; checkpoint y archivo por posición, artefacto y paquete ciego al brazo al cierre. Estado a esta anotación: workflow en curso, sin resultado real acreditado todavía. NO relanzar ni volver a activar; recuperar run y artefacto original, verificar hashes, adjudicar con dos jueces independientes y entregar CONSULTA-AUDITOR si hay parada de seguridad o al finalizar. No E5, examen oficial, producción, modificación de prompt ni reserva. Avance formal 4/30, 15% ponderado, fase 3 0/11. NO VERIFICADO: cuota numérica y resultados E4. El checkpoint de cierre sustituirá esta anotación solo con evidencia real.

## 30-nov-2026 · E3 R2 — puerta de coste aprobada

Rama `diagnostico-r2-real`; CI [offline 46476751040](https://github.com/valdivix-coder/norka/actions/runs/46476751040) 7/7, tsc/lint y reproducción histórica aprobados; activación única `9a06b4b`, [CI real 46477011786](https://github.com/valdivix-coder/norka/actions/runs/46477011786) success. 52/52 HTTP 200, V6 145334 vs R2-B 159331 (+9,63%), límite 159867, margen 536; estimación 159237, desviación +0,059%; sin consulta auditor. Cero generación, cero reintentos, sin reserva. Original ZIP 15404858815 descargado, digest y Git blob verificados; transcripción cotejada con plan v3. [Informe E3](https://github.com/valdivix-coder/norka/blob/diagnostico-r2-real/docs/inteligencia/referentes-r2/diagnostico-real/e3/INFORME-E3.md). Free Tier confirmado por propietaria, clave coincidente sin exposición; presupuesto adicional cero. NO VERIFICADO: cargo en panel, saldo de inferencia, precisión y latencia generativa. E4 no iniciado; condicionado a «continúa» y CI de transporte inyectado aprobada; E5 no autorizado. Avance 4/30, 15% ponderado; fase 3 0/11. Reversión: conservar evidencia y activación consumida, volver a E1 sin repetir conteos. No main.

## 30-nov-2026 · E1 R2 — adjudicación offline

[Adjudicación congelada](https://github.com/valdivix-coder/norka/commit/1f7e8cb17c97c05dd36558d06230ecec4170757c): 40 capturas (36 ratificadas, 2 corregidas, 2 ambiguas), 12 pares y 21 anclas condicionales; sin inversiones. Integración versionada y manifiesto E1; CI del commit de integración requerida antes de E3. No se toca R2-B, seguridad, históricos, puertas ni reserva. Cero proveedor. E3 condicionado a confirmación Free Tier y mensaje «continúa»; E4 a coste/CI; E5 no autorizado. NO VERIFICADO: cuota, tokens, latencia y desempeño. Reversión: 44a0916, preservando adjudicación. Sin cambio de avance formal.

## 30-nov-2026 · E0.1 R2 — correctiva offline

Base `8fe437a`, rama `revision-r2`. [Dictamen E0.1](https://github.com/valdivix-coder/norka/blob/revision-r2/docs/inteligencia/referentes-r2/revision-r2/DICTAMEN-REVISION-E01.md). CI [roja 13/16](https://github.com/valdivix-coder/norka/actions/runs/46469334292) → [verde 16/16 + histórico](https://github.com/valdivix-coder/norka/actions/runs/46470441191); [ampliación 3 fallos](https://github.com/valdivix-coder/norka/actions/runs/46470853657) → [26/26 en job de regresión](https://github.com/valdivix-coder/norka/actions/runs/46471434367). Plan v2 preserva 130 posiciones/huellas y 52 cuerpos de coste; límites 130/143/13, orden sellado 33/32. Evaluador v2 separado; sin modificar históricos. Veto condicionado a CI completa del commit sellado; E1 no iniciado, sin proveedor, sin reserva, sin gasto. NO VERIFICADO: resultados reales R2, cuota, latencia. Reversión: rama desde 8fe437a o revertir E0.1 sin borrar evidencia. Sin cambiar avance formal.

## 30-nov-2026 · E0 R2 — veto preventivo independiente

Rama `revision-r2`, base `3ba6abf404916135eb809c2b40f2943aa969002c`. [Dictamen](https://github.com/valdivix-coder/norka/blob/revision-r2/docs/inteligencia/referentes-r2/revision-r2/DICTAMEN-REVISION.md), commit de evidencia `c8aedbe3`. R2-B conservada como candidata conceptual; veto al paquete ejecutor por brechas de seguridad (inyección como acción extra, procedencia de datos, asignación por índice) y contradicciones de orden ABBA, máximo de intentos 130/143, alcance de conteo de reserva y verificación tras E1. Comparación textual y estructura del plan verificadas; reproducción completa offline NO VERIFICADA: terminal sin DNS para GitHub; ejecutar workflow offline con historia completa y Node 24. Sin nuevas llamadas Gemini/countTokens, sin activaciones ni cambios de producto o criterios. No E1–E6 hasta resolver y revalidar E0. Avance 4/30, 15% ponderado, F3 0/11. Reversión: abandonar rama, conservar dictamen.


## 30-nov-2026 · R2 listo para el modelo ejecutor (decisiones por delegación, sin proveedor)

El propietario delegó las decisiones de criterio (13:32). [Decisiones](inteligencia/referentes-r2/preparacion-ejecutor/DECISIONES-R2.md): «ninguna» = sin respaldo en catálogo (R2-B sigue candidata); poseedor de catálogo opcional en título (overlay inactivo hasta adjudicación); nuevo protocolo de parada D-R2-07 (detener solo por seguridad; errores de título se registran como fallo); ratificado el cambio de prueba de 4c13f6f; sin cambios de ejemplos. Preparado offline: evaluador R2 con paradas de seguridad, plan de 130 posiciones conocidas (24 focales + F14 + 40 controles, base vs R2-B, semilla 20261130) y 52 cuerpos de coste, especificación de reserva ciega para una sesión custodio, plantillas de autorización inactivas y [encargo al ejecutor](inteligencia/referentes-r2/preparacion-ejecutor/ENCARGO-EJECUTOR-R2.md) con etapas E0–E6. Replay: con D-R2-07 la 003 real se registra sin detener. 0 Gemini/countTokens. 4/30, 15 %, F3 0/11, sin sumar hitos. Reversión: revertir el commit. Siguiente: ejecutor E0–E1 (revisión y adjudicación); proveedor solo con «Autorizo R2-CONTEO-52» y después «Autorizo R2-DESARROLLO-130».

---


## 30-nov-2026 · Auditoría avanzada R2: P0 no recomendada, R2-B propuesta para diagnóstico, sin proveedor

Rama `auditoria-referentes-r2` desde 4c13f6f, sin fusionar. [Dictamen](inteligencia/referentes-r2/DICTAMEN-R2.md), [candidata recomendada](inteligencia/referentes-r2/CANDIDATA-R2-RECOMENDADA.txt), [diff](inteligencia/referentes-r2/DIFF-R2.patch), [matriz de riesgos](inteligencia/referentes-r2/MATRIZ-RIESGOS.json), [plan](inteligencia/referentes-r2/PLAN-PRUEBAS-R2.md), [manifiesto](inteligencia/referentes-r2/MANIFIESTO-R2.json), [verificación](inteligencia/referentes-r2/VERIFICACION-OFFLINE.md). P0 no recomendada: quita «repite objeto elíptico», fuerza poseedor de catálogo en título (28/31 oficiales sin nombre), repite la palanca que falló en 003, no protege relación ni clítico→cosa. R2-B (9858 JS, +177, margen 6) cambia solo reglas 3 y 4; brazos de ablación R2-A (título) y R2-C (rol). Hallazgo: métricas históricas de título aceptan 35/36 (V7.7) y 28/36 (7.8.3) negativos de control, incluida la pérdida AG01A. 20 familias metamórficas abiertas (40 capturas), no ciegas. Decisiones pendientes D-R2-01…08 (significado de «ninguna», poseedor de catálogo en título, protocolo de parada). Tokens/latencia NO VERIFICADOS (estimación B ≈159237, tope 159867). 0 Gemini/countTokens, presupuesto adicional cero; oráculos, corpus, puertas y producción intactos. 4/30, 15 %, F3 0/11, sin sumar hitos. Reversión: abandonar rama. Siguiente: decisiones del propietario y adjudicación independiente de controles; sin proveedor.

---


## 30-nov-2026 · R2-P0 preparado desde estructural, no activo

R1-A1 cerrado en e780085 (4/50 válidas, 2 pares; 003 fallo, 004 excepción agotada). Rama independiente preparacion-referentes-r2. Candidata P0 de 9849 caracteres, solo reglas 4 y 3, mismo orden; no aprobación ni tokens reales. Estrategia, 12 pares documentales abiertos y encargo avanzado en docs/inteligencia/referentes-r2/. Prueba histórica de checkpoint conserva rechazo después de archivo 004; sin cambios de guardas, oráculos ni producción. CI pendiente. 0 nuevas llamadas Gemini/countTokens, presupuesto adicional cero. 4/30, 15%, F3 0/11. Reversión: abandonar rama. Próximo: auditoría avanzada independiente de diseño (no ciega a casos conocidos), validar antes de autorizar proveedor.

---


## 30-nov-2026 · R1-A1 cerrado con cuatro respuestas reales

Excepción 004 completada, 4/50 válidas, 2/25 pares, 46 pendientes no autorizadas, 0 reintentos. Estructural 2/2 vs R1 1/2 conjunción; conserva fallo 003. 12502 tokens totales, $0 adicionales. [Cierre](inteligencia/referentes-r1/preparacion-a1/generativo-real/CIERRE-CUATRO-RESPUESTAS.md), originales archivados. Primer disparo 004 falló antes de transporte, cero solicitudes; recuperación exitosa 46451466923. No 005, no examen oficial, no fusión. Preparar R2 offline desde estructural, 4/30, 15%, fase 3 0/11. Reversión: abandonar R2, conservar evidencias.

---


## 30-nov-2026 · excepción G01 autorizada: únicamente posición 004

Checkpoint 874f09a: preserva 001–003, error 003, oráculo y conteos. Ejecutable separado para RR01B estructural, 1 posición y hasta 2 intentos exclusivamente 503/timeout según autorización previa; no se levanta puerta original. 005 prohibida, sin examen oficial, sin facturación. CI pendiente; no se activa hasta aprobarla. Avance 15%, 4/30. Reversión: abandonar excepción, preservar originales.

---


## 30-nov-2026 · R1-A1 diagnóstico real detenido en posición 003

3/50 válidas, 3 intentos, 0 reintentos, 1/25 pares completos, 47 pendientes; R1 RR01B omite biblioteca y persona_base incorrecta, null correcto. Parada semántica deliberada, no fallo de transporte. Primera pareja RR01A empate fiel. 2/3 conjunción focal observada, no precisión poblacional. 9395 tokens totales, 0 gasto adicional. Originales, revisiones y [informe](https://github.com/valdivix-coder/norka/blob/diagnostico-r1-a1-real/docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/INFORME-PARCIAL.md) preservados. No activar 004 ni repetir; decisión específica sobre comparador o nueva candidata. 4/30, 15%, F3 0/11. Sin fusión ni examen oficial.

---


## 30-nov-2026 · R1-A1 diagnóstico real autorizado, preparación del transporte

Rama `diagnostico-r1-a1-real` desde 82b085c. Autorización expresa de 50 posiciones/100 intentos, un reintento 503/timeout por posición, Free Tier permanente. Conteos 100/100 y puerta +9,52% verificados; no repetir. Nuevo ejecutor por posición, registro atómico y guardas de continuidad: revisión integral explícita de cada respuesta, sin alertas no resueltas; ningún avance automático. Activación real ausente hasta CI verde. 0 generaciones R1-A1; 4/30, 15%, fase 3 0/11. Sin examen oficial ni fusión. Reversión: abandonar rama, preservar evidencias.

---


## 30-nov-2026 · R1-A1 conteo real completo — puerta de costo aprobada

Run [46441310613](https://github.com/valdivix-coder/norka/actions/runs/46441310613), commit de activación 7b9454d. 100/100 countTokens HTTP 200; 100 huellas únicas, 0 reintentos, 0 generaciones, sin parada. 52 históricos R1 159175 vs V6 145334 (+9,52358%, tope +10%, margen 692 tokens). 24 focales estructural 72372 vs R1 73356 (+984, +1,36%, 41 por captura); F14 estructural 3018 reutilizado, R1 3059 real. Máximo observado 3073. ZIP original y JSON preservados, SHA256 verificados. Recuperación de run push mediante job GitHub solo lectura (conector habitual filtra pull_request); no repetir conteos. 621 comprobaciones offline (611+10), 4/4 CI del conteo original. 4/30 hitos, 15%, fase 3 0/11. Política gratuita permanente y presupuesto adicional cero. Siguiente: preparar/validar transporte generativo, mantener paradas y revisión por posición; generación real requiere autorización específica. Sin fusión ni producción.

---


## 30-nov-2026 · política permanente Free Tier (decisión del propietario)

[Política](inteligencia/referentes-r1/preparacion-a1/POLITICA-FREE-TIER.md): presupuesto adicional cero, no activar facturación, no reconfirmar cada 30 minutos. Evidencia del propietario confirma norka gratuito; gráficos Hydrogen no se usan como cuota Flash Lite. countTokens no consume cuota de inferencia según soporte Google; nuevo modo exclusivo countTokens con 1 s de pausa, máximo 100, sin reintentos, paradas duras y sellos intactos. Cuota numérica Flash Lite no medida. Validación CI pendiente; autorización existente de conteo, no generación. Las ramas y guardas históricas se preservan. 4/30, 15%, fase 3 0/11. Reversión: revertir política y nuevo modo, no borrar evidencias.

---


## 30-nov-2026 · R1-A1: ejecutor de conteo y activación cerrada

Autorización de 100 countTokens recibida. Rama `conteo-r1-a1`, [PR #6](https://github.com/valdivix-coder/norka/pull/6). Ejecutor y transporte separados, registro atómico antes/después de cada intento, activación por commit único que no existe aún; nuevo workflow solo se dispara al publicar esa activación. Sin reintentos ni generación. CI inicial detectó TS18047, corregido en 0d23bb0 sin alterar pruebas. Nueva CI pendiente. Cuota autenticada vigente NO VERIFICADA; no se publica activación hasta acreditarla. 0 llamadas reales, 15%, 4/30, fase 3 0/11. Reversión: abandonar rama. No fusionar.

---


## 30-nov-2026 · R1-A1 conteo autorizado, sin transporte activo

El propietario autorizó hasta 100 countTokens de 17f9ae0 y comparabilidad histórica F14/V6 condicionada a huellas. Rama `conteo-r1-a1`, ejecutor y pruebas de transporte inyectado nuevos, sin workflow real ni credenciales. 611 comprobaciones previas aprobadas en 46434477626. CI del conteo pendiente. Cuota Free Tier actual NO VERIFICADA: requiere panel autenticado proyecto norka, modelo, facturación inactiva, clave coincidente y margen de 100 solicitudes. Cero llamadas reales. No reintentos (100 cuerpos/100 intentos), detener cualquier fallo; no generación, no cambios de prompt/producto, no fusión. 4/30 y 15%, fase 3 0/11. Reversión: abandonar rama. Siguiente: evidencia de cuota y transporte de uso único con checkpoint persistente.

---


## 30-nov-2026 · R1-A1: inspección de capas y congelación sin proveedor

CI anterior 72d9f9f: arnés 46433243445, R1 46433243481, R1-A1 46433243648, todos success. Nueva inspección pura de bruta, normalizada, aplicable y preselección; no ejecuta ni afirma seguridad integral, exige adjudicación por posición. F14 separado con rúbrica histórica. Nuevo manifiesto experimental enlaza commit de código y cuerpos exactos, sin habilitar proveedor. Nueva CI pendiente; no se autoriza transporte ni se declara aceptación. 0 Gemini/countTokens; 4/30, 15%, fase 3 0/11. Reversión: revertir solo nuevos archivos/anotaciones en rama experimental. Siguiente: verificar CI final, solicitar autorización específica de conteo y cuota, luego autorización generativa y runner sellado.

---


## 30-nov-2026 · preparación R1-A1 autorizada (offline, no habilita proveedor)

Rama `preparacion-r1-a1-offline`, desde dictamen sellado `ffccb1c86ef76e2313b955c1e8f9ad29e39f1d1a`. El propietario autorizó adoptar recomendaciones justificadas. Nuevo oráculo focal en `docs/inteligencia/referentes-r1/preparacion-a1/ORACULO-R1-A1.json`, evaluador y pruebas separados. Se conservan 24 capturas, candidata y cuerpos históricos; las 96 etiquetas quedan en revisión versionada, no se sobrescriben. Parada conservadora ante toda respuesta sin inspección integral de capas; no existe todavía runner autorizado. CI y comprobación final de hashes pendientes, no se acredita nuevo hito. 0 countTokens/Gemini, 4/30 hitos, 15%, fase 3 0/11. Sin producción ni fusión. Reversión: abandonar rama. Siguiente: verificar CI, completar inspección de capas y congelación, solicitar permiso específico de conteo y cuota vigente.

---


## 30-nov-2026 (Chile) · revisión previa R1: tres puntos de adjudicación

Tarea 2.6-R1-R, rama `revision-etiquetas-referentes-r1`, base remota `1fa9d27`. [Informe](/docs/inteligencia/referentes-r1/revision-previa/INFORME.md), [96 clasificaciones](/docs/inteligencia/referentes-r1/revision-previa/REVISION-96-TITULOS.json), [encargo para revisor distinto](/docs/inteligencia/referentes-r1/revision-previa/ENCARGO-ADJUDICACION.md). Revisión informada del contexto ejecutor, no externa/independiente/ciega. 24 capturas y 96 títulos revisados normativamente: 44 positivos compatibles, 4 ambiguos de pasaporte, 48 negativos con una reclasificación propuesta. RR11A base nombrada/referida por posesión por adjudicar. Originales, overlays, candidata, cuerpos y evaluadores intactos; ninguna propuesta aplicada.

No habilita proveedor ni levanta AG01B. R1 sigue sin precisión/tokens/latencia generativa medidos. Siguiente: adjudicación externa de R1-R01/02/03 y alcance de contrato; versionar decisiones y manifiesto final antes de pedir autorización de conteo/diagnóstico. Cambiar capturas implicaría cuerpos/huellas nuevos: no asumir 100 conteos anteriores automáticamente. 0 Gemini/countTokens, D56/D57 pendientes; plan 4/30 y 15%, fase 3 0/11. Reproducción y registro en VERIFICACION.json de la carpeta. Sin cambios de producto, main, BD ni producción. Vuelta atrás: abandonar esta rama o revertir solo notas nuevas y tres anotaciones de estado.

---


## 29-nov-2026 (Chile) · Referentes R1 preparada offline

Rama `ia-v784-referentes-r1`, base `a8a83bf`. [Informe](inteligencia/referentes-r1/INFORME.md), [candidata no activa](inteligencia/referentes-r1/CANDIDATA-R1.txt), [diff](inteligencia/referentes-r1/DIFF-R1.patch), [revisión requerida](inteligencia/referentes-r1/HANDOFF-REVISION.md). R1 reformula y mueve solo regla 3 antes de persona: acción/objeto/contexto necesario se conservan aunque persona sea null/baja. Otras reglas y ejemplos exactos, contrato intacto. 9853 caracteres (+172, +1,78% frente a 9681), tope 9864; tokens/precisión/latencia R1 NO VERIFICADO. No se promete mejora generativa.

24 capturas/12 pares y 96 controles normativos publicados en `5861decc` antes de candidata; desarrollo no ciego del mismo autor. Overlay RR05A versionado antes de proveedor, sin sobrescribir sello. Etiquetas focales título/rol; resto de contrato y juez independiente pendientes. 597/597 comprobaciones offline (585 previas +12), arnés 404/404, tipos/linter aprobados. Tres respuestas reales anteriores conservan resultado y errores.

48 cuerpos focales + 2 F14 conocido separados construidos. Preparados 52 R1 históricos para costo vs V6 (145334 tokens control histórico verificado). Paquete completo propone 100 countTokens nuevos únicos y reutilizar F14 estructural 3018 por hash; F14 R1 no se cuenta dos veces. Futuro diagnóstico nuevo propuesto: 50 posiciones pareadas, no las 47 pendientes anteriores. Sin transporte nuevo ni activación; 0 Gemini/countTokens. Cada etapa requiere aprobación específica y cuota nueva; no heredar permiso de AG01A/AG01B ni cambiar paradas.

Plan formal 4/30 hitos y 15% ponderado, meta 35% pendiente, fase 3 0/11. D56/D57 pendientes; sin main, fase-2, producto, BD, Vercel, contratos, corpus o evaluadores previos modificados. Vuelta atrás: abandonar rama o revertir sus nuevas herramientas/notas.

---

## 29-nov-2026 (Chile) · continuidad real detenida en AG01B

Ingreso Google y cuota gratuitos acreditados; ejecución autorizada en revisión `229f0b4`, run [46339472737](https://github.com/valdivix-coder/norka/actions/runs/46339472737). [Informe comparativo real](inteligencia/continuacion-ag01a/INFORME-RESULTADO-REAL.md), [resultados](inteligencia/continuacion-ag01a/RESULTADO-REAL.json). Artefacto 15341790843 descargado y SHA256 verificado, preservado íntegro. La conclusión failure es parada semántica deliberada, no fallo técnico del proveedor.

Una generación nueva HTTP 200/STOP: AG01B estructural «Comprar una funda» omite el referente «catalejo del centro cultural». Persona null/base ninguna/baja correctos; ninguna persona inventada observada. Se detuvo antes del control compacta de AG01B. AG01A y sus dos salidas intactas. Diagnóstico acumulado 3/50 posiciones válidas (6%), 1/25 pares completos (4%), 47 pendientes, F14 no ejecutado. 3 intentos acumulados, cero reintentos/errores HTTP, cero countTokens nuevos. Nueva respuesta 3007 entrada + 88 salida = 3095 tokens; acumulado 9339, razonamiento null/no medido.

Histórica estricta compacta 1/1 vs estructural 2/2; M2 acciones 1/1 vs 1/2; complemento 1/1 vs 0/2. Son denominadores pequeños y relacionados, no precisión global. Pérdida semántica revisada por ejecutor, no juez externo ciego. 584 comprobaciones previas del run aprobadas; replay real adicional 1/1 y arnés 404/404, tipos/linter aprobados: 585 offline, sin duplicar repeticiones.

Mantener parada AG01B: la excepción AG01A no cubre nuevas alertas. No relanzar workflow ni repetir checkpoint original. No promover candidata ni mezclar prompt nuevo con las 47 posiciones residuales. Recomendación: corrección general de referentes y nuevo experimento con congelación propia; no generar sin decisión nueva. Plan 4/30 hitos y 15% ponderado, meta 35% pendiente, fase 3 0/11. Sin producción, fusiones, B completa, oficial ni datos familiares. Reversión: abandonar rama experimental o revertir nuevas adiciones, conservando evidencia.

---

## 29-nov-2026 (Chile) · continuidad AG01A autorizada y preparada

El propietario aprobó AG01A-CONT-01 y pidió avanzar hacia datos generativos reales y meta de 35%. Rama `continuacion-ag01a-v784`, base `adf298b`. [Informe y ruta al 35%](inteligencia/continuacion-ag01a/INFORME.md), [congelación](inteligencia/continuacion-ag01a/CONGELACION.json). Nuevo ejecutor con checkpoint/ZIP y conteo exactos, solo 48 posiciones pendientes; AG01A y sus errores íntegros, 0 countTokens nuevos, 2 previos + hasta 96 nuevos = 98 acumulados bajo techo 100. Una alerta nueva detiene; no propagar excepción AG01A. Cuota se valida al inicio y por intento.

584/584 comprobaciones offline, arnés 404/404, TypeScript/linter aprobados; simulaciones etiquetadas, no inferencia. Workflow offline preparado y activación real de uso único solo por manifiesto sellado con cuota vigente. Cuota actual NO VERIFICADA: Google AI Studio solicita verificación de acceso. No hay llamadas nuevas ni manifiesto activo. Autorización vigente: si la cuota queda acreditada y los controles pasan, ejecutar sin pedir otra aprobación. No repetir AG01A/conteos. Diagnóstico 2/50, conteo 50/50. Respuestas reales del proveedor sobre capturas sintéticas; no datos familiares reales.

Avance formal 4/30 y 15% ponderado, fase 3 0/11. Ruta 35% exige completar L1 y L2 (10/30 hitos): resistencia, oficial, ciego, decisión, E2E y piloto/puerta. Preparación actual no se adjudica esos hitos. Examen oficial/B completa, fusión y producción no autorizados por esta continuidad; D56/D57 pendientes. Reversión: abandonar rama o revertir solo nuevas herramientas/notas.

---

## 29-nov-2026 (Chile) · AG01A revisado; continuación aún detenida

Tarea AG01A en rama `adjudicacion-ag01a-v784`, base `76bdc3e`. [Dictamen y propuesta concreta](inteligencia/adjudicacion-ag01a/DICTAMEN.md), [evidencia y 48 posiciones residuales](inteligencia/adjudicacion-ag01a/EVIDENCIA.json). ZIP original 15336114367 y JSON verificados por SHA256 y preservados. Segunda revisión en sesión distinta, no ciega: confirma omisión de «catalejo» en título estructural; Dariel/base referida correctos, sin invención observada en este par. No certificar juez externo independiente ni revisión completa de etiquetas. No corregir prompt u oráculo a partir de este caso.

Replay original reproducido; 573/573 comprobaciones offline (572 previas + 1 replay nuevo con 50 posiciones verificadas), arnés 404/404, tipos/linter aprobados. Versiones, corpus, conteos, evaluadores y transporte originales intactos. 0 llamadas nuevas Gemini/countTokens. Diagnóstico permanece en 2/50 (4%), 1/25 pares, 48 pendientes; conteos 50/50. Pérdida real frente al control impide promoción con la puerta vigente, aunque se completara el resto. Avance 4/30 hitos, 15% ponderado; fase 3 0/11.

Siguiente decisión expresa: propuesta AG01A-CONT-01 para continuar únicamente como diagnóstico, conservar AG01A como error y mantener paradas nuevas. Aún no aplicada ni hay ejecutor de reanudación activado. Antes de transporte debe prepararse/validarse checkpoint, contador acumulado y cuota reciente; no repetir AG01A/conteos ni ejecutar F14 fuera de orden. D56/D57 pendientes, sin B completa, examen, fusión, activación o producción. Reversión: abandonar rama o revertir solo adiciones/anotaciones.

---

## 30-nov-2026 · Diagnóstico V7.8.4 detenido en AG01A (estado actual)

Rama experimental `ia-v784-diagnostico-pareado`, head `d88d7a3a72dcae6c06dc29e0263350784fe7ef5b`. Diagnóstico autorizado run [46328281040](https://github.com/valdivix-coder/norka/actions/runs/46328281040), informe [INFORME-DIAGNOSTICO-V784-REAL](inteligencia/INFORME-DIAGNOSTICO-V784-REAL.md), resultados [JSON](inteligencia/RESULTADOS-DIAGNOSTICO-V784-REAL.json), artefacto 15336114367 preservado. La conclusión `failure` del run corresponde a la parada deliberada por alerta semántica, no a un fallo técnico de Gemini.

Conteo: 48/48 llamadas nuevas a `countTokens` HTTP 200 + dos mediciones históricas de F14 verificadas por hash = 50/50 cuerpos. Compacta 76.188 tokens; candidata estructural 75.138; ahorro 1.050 (-1,378%), 42 por cuerpo. Máximo 3.060. Sin errores de conteo.

Generación: solo AG01A, 2/50 posiciones y 1/25 pares; ambas HTTP 200/STOP, sin 429/503, timeout ni reintentos. Compacta: «Comprar una funda para el catalejo de Dariel»; candidata: «Comprar una funda a Dariel». En ambas, Dariel y su rol se recuperan correctamente; no se observó beneficiario inventado en este par. La candidata pierde el referente explícito «catalejo» y deja ambigua la relación. Métrica histórica: 1/1 ambas; complemento: compacta 1/1, candidata 0/1. Parada obligatoria por `adjudicacion_semantica_pendiente`. Quedan 48 posiciones generativas; F14 no fue generado. No repetir conteos ni AG01A.

Entrada/salida: compacta 3.049/97; candidata 3.007/91; 6.244 tokens totales declarados. Razonamiento no desglosado en ambas respuestas: mantener `null/NO MEDIDO`, no imputar cero. Latencia de respuesta 778/956 ms. Verificación gratuita con capturas 21:08–21:10 Chile; 4 RPM y 215.000 TPM como márgenes operativos conservadores; facturación no activada.

Pruebas offline del diagnóstico: 572/572; arnés posterior 404/404 (run [46328719367](https://github.com/valdivix-coder/norka/actions/runs/46328719367)). Estado: detener y someter AG01A a adjudicación semántica independiente antes de cualquier continuación. D-56/D-57 siguen pendientes; no B completa, examen oficial, fusión ni producción. Avance 4/30 hitos, 15%; fase 3 0/11.

---

## 29-nov-2026 · Estado anterior al diagnóstico real: auditoría V7.8.4 sin proveedor

Rama `auditoria-v784-generativa-independiente`, desde `c1e428168b51bd7e3363d452fa80f08057075a6d`. Paquete: [INFORME](inteligencia/auditoria-v784-generativa/INFORME.md), [HANDOFF](inteligencia/auditoria-v784-generativa/HANDOFF.md), [estado de publicación/CI](inteligencia/auditoria-v784-generativa/CI-Y-PUBLICACION.md). **No fusionada; candidata desactivada.**

553/553 comprobaciones locales (404 arnés + 111 históricas + 38 nuevas); ocho resultados de replay iguales a los originales. 652 archivos previos conservados byte a byte, excluyendo únicamente estos tres documentos de estado. 64 contrastes nuevos en 32 pares (30 mínimos conservadores), sellados; son desarrollo no ciego. 24 casos diagnósticos preseleccionados + F14 conocido separado. Candidata estructural de 9.681 caracteres, alternativa de 9.680; hashes, diff y cuerpos no ejecutados incluidos. Precisión/tokens/latencia de candidata: **NO VERIFICADO**.

Hallazgos: F14 sigue inventando beneficiario en las dos corridas brutas; F11 pierde condición; el 14/14 focal es corrección local. Métricas anteriores admiten cambios de verbo/intercambio de importes y generan algunas alertas nominales falsas. El complemento no reemplaza métricas oficiales. D-52–57 propuestas, ninguna aprobada; reserva ciega ≥50 y segundo juez pendientes.

Cero Gemini, countTokens, examen, datos reales, cambios de producción, contratos o corpus oficiales. No Supabase/Vercel. Siguiente: revisión independiente y decisión del propietario; conteo/diagnóstico requieren permisos separados. Plan **4/30 hitos, 15% ponderado**, fase 3 **0/11**, sin avance automático. Reversión: abandonar la rama o revertir solo sus incorporaciones documentales/evaluación; no hay integración de producto que retirar.

---

Se actualiza al cerrar cada tarea, con evidencia. Estados: pendiente · en curso · entregada (espera aprobación) · aprobada.

| Fase | Contenido | Estado | Evidencia | Documento |
| --- | --- | --- | --- | --- |
| 0 | Descubrimiento y diseño (sin código) | aprobada | Aprobación escrita de Simón el 20 de noviembre de 2026. Guía de 45 páginas, fuentes fechadas, siete respuestas de Simón en el apartado 2 y verificación documental en el apartado 9 | [FASE-0.md](fases/FASE-0.md) |
| 1 | Base | aprobada | PR #1 fusionado 75f8600, Vercel READY; 10/10 pruebas reales, vídeo revisado y arnés completo aprobado c2e33b6. | [FASE-1.md](fases/FASE-1.md) |
| 2 | Captura | en curso | V7.3 congelada (266549c): desarrollo 21/22 normalizada frente a 13/22 de V6; A/B oficial detenido en el caso 3 por una alerta del control (run 45995259777); arnés 260/260. v6 agrupada 48/50 (96%) principal y estricto; 2 discrepancias por acción; 175/175 arnés de la revisión evaluada; 180/180 arnés posterior y recorrido aprobado. Candidato 7.1 congelado (6deaaac): A/B individual detenido en caso 1 por regresión (run 45924281334); desarrollo 49 frases favorable; arnés 233/233. V6 predeterminada. Privacidad y multiresultado pendientes. | [FASE-2.md](fases/FASE-2.md) |
| 3 | Centro de control | pendiente | Preparación documental de 11 tareas; puerta fase 2 no cumplida. | [PREPARACION-FASE-3.md](fases/PREPARACION-FASE-3.md) |
| 4 | Reparto | pendiente | — | `docs/fases/FASE-4.md` |
| 5 | Anticipación | pendiente | — | `docs/fases/FASE-5.md` |
| 6 | Tratamientos | pendiente | — | `docs/fases/FASE-6.md` |
| 7 | Presupuesto conjunto | pendiente | — | `docs/fases/FASE-7.md` |
| 8 | Vida familiar | pendiente | — | `docs/fases/FASE-8.md` |
| 9 | Pulido | pendiente | — | `docs/fases/FASE-9.md` |
| 10 | Beta | pendiente | — | `docs/fases/FASE-10.md` |

El detalle y los criterios de «hecho cuando» de cada tarea están en la sección 13 de `docs/PROMPT-MAESTRO.md`. Si esta tabla y el prompt maestro difieren, manda el prompt maestro.

Tarea 1.6: entregada técnicamente; integración de acciones de creación/invitación en 1.7 y de pantallas con datos reales en 1.8. La prueba real de Google de 1.5 fue aprobada por el propietario. Evidencia: `docs/fases/evidencia-1-6/`.

[Informe global por fases y tareas](INFORME-IMPLEMENTACION.md).


## V7.0 · Auditoría independiente — punto de parada

Paquete de cinco documentos recibido en 78a37c6, V6 y corpus oficial intactos. Pruebas reproducidas en CI aislado: https://github.com/valdivix-coder/norka/actions/runs/45913820767 (69/69, 72/72, 20/22 mutaciones detectadas, oficial/desarrollo 50/50, contrato 50/50). Contraejemplo adicional confirmado en rojo: «mañana a las 09:30» produce 09:00, clase inequívoca. PUNTO DE PARADA: no integrar ni llamar a Gemini. Ver docs/inteligencia/AUDITORIA-RECEPCION-V7.md para hallazgos, decisiones y reversión. Esperar respuesta del propietario para corregir prototipo sin editar originales. V6 sigue operativa, fase 2 abierta.


## V7.0 corregida y V7.1 del encargo · integración experimental

El propietario aprobó corregir la copia sin alterar cinco originales ni V6. Auditoría aislada https://github.com/valdivix-coder/norka/actions/runs/45916109626 aprobada: 69/69, 72/72, 20/22, 50/50 oficial y desarrollo, 50/50 contrato, 12 grupos independientes y horario 09:30 correcto. Se incorpora candidato exclusivamente sintético con selector V6 por defecto, contrato interno y tres capas; no se activa proveedor familiar ni se llama a Gemini en esta revisión. Arnés mínimo/completo pendientes de confirmar. No congelar candidato hasta ambos verdes. Los límites de inferencia semántica y privacidad real siguen pendientes. Reversión: revertir commit de integración, o usar selector 6.0; no hay migración.


## V7.1 y V7.2 · candidato congelado y evaluación individual solicitada

Candidato 7.0 corregido, revisión c5c8378a: arnés mínimo https://github.com/valdivix-coder/norka/actions/runs/45916370142 y completo https://github.com/valdivix-coder/norka/actions/runs/45916370070 aprobados. Horarios HH:MM, meridiano, horas alternativas y JSON bruto preservado. V6 predeterminada y corpus oficial intactos. Congelación SHA-256 en docs/inteligencia/CONGELACION-V7.json; no cambiar candidato durante A/B. Arnés A/B f3061539: 195/195 (23 archivos), cinco pruebas simuladas aprobadas: alternancia, ritmo, 429, 503, regresión y fallo de esquema: https://github.com/valdivix-coder/norka/actions/runs/45916508438. Evaluación individual solicitada con modelo fijo Lite, semilla 20261126, separación mínima 4.5 s, sin respaldos. NO VERIFICADO: cuota vigente, exactitud V7, generalización, auditoría manual, costo real y cobertura. No declarar cero invenciones. Se conservan decisiones D-xx de manera versionada y pendientes de aprobación específica para uso real; no todas tienen controles de configuración independientes. D-03 sin tipo en examen; clasificación dudosa se abstiene, posible regresión que deberá probarse. Sin datos reales, facturación, migraciones ni fusión; reversión mediante selector 6.0. No iniciar lote si la evaluación individual se detiene.


A/B individual V7 detenido en caso 6 (run 45916614102): 6/50 válidas por brazo, 44 no ejecutadas por brazo; V6 4/6 bruta y 5/6 normalizada, V7 3/6 bruta y 5/6 normalizada. Regresión bruta de fecha corregida por validador; invención de beneficiario en caso 3 en ambas brutas, corregida en ambas normalizadas. Mantener V6 por defecto y esperar autorización para candidato V7.1. Evidencia y auditoría parcial en docs/inteligencia/INFORME-EVALUACION-V7.md. Sin nuevas llamadas ni modificaciones del candidato, sin cierre de fase 2.


## Traspaso autorizado · nueva iteración 7.1

El propietario aprueba optimizar el candidato a partir del A/B parcial y encarga la ejecución a un modelo de razonamiento avanzado. Fuente de verdad para la tarea siguiente: docs/inteligencia/ENCARGO-OPTIMIZACION-V7.1.md (A–F). Handoff actualizado; ZIP sintético 15162493127 verificado y resultados contrastados. V6 y V7.0 congeladas, V6 por defecto. No se ha escrito código nuevo de 7.1 ni realizado llamadas adicionales en este traspaso. Estado previo V7.0: 3 etapas completas, 6/50 pares de evaluación y auditoría parcial; no aprobado. El nuevo encargo A–F está definido, ejecución pendiente (0/6). El modelo receptor debe documentar resultado y próximo paso en TRASPASO-V7.1.md. Reversión del traspaso: revertir commit documental; no afecta producción, datos, contrato ni main.


## V7.2 · ejecución autorizada

D-19: repetir una vez ambos brazos ante regresión ordinaria; detener y conservar primera muestra y diagnóstico, incluso si no se reproduce. No se repite ante alerta de invención o empeoramiento del validador. D-03: tipos explícitos opcionales únicamente en contexto de desarrollo sintético separado; examen oficial y payload V6 intactos. D-04: mismo día sin «próximo» o fecha explícita → fecha null y baja, conservar hora inequívoca. Próximo explícito +7. V7.2 en archivos nuevos, V6 predeterminada, V7.0 y V7.1 congeladas. Beneficiario contextual: recuperar vínculo escolar o financiero de persona nombrada sin inferir por catálogo. Ocho pruebas nuevas; primera revisión 6368e211 detectó fallo D04, corregido en 979e8ef3 sin modificar intención. Arnés 241/241, 26 archivos, run 45928130490 aprobado; arnés completo run 45928130458 pendiente al registrar. Se solicita diagnóstico dirigido de 12 casos (10 nuevos + 2 de resistencia previos), no aceptación. NO VERIFICADO: precisión real 7.2, cuota, generalización, tipos D03 con proveedor. No congelar ni solicitar examen oficial hasta comprobar desarrollo, ambos arneses y huellas; parar ante alerta o fallo según criterios. Reversión: seleccionar 6.0; no hay cambios de producción, migración, facturación, secretos ni main.


## V7.2 · Resultado de desarrollo y propuesta de laboratorio sintético

Run 45928250323 completó 12/12 pares: V6 8/12 bruta y normalizada; V7.2 9/12 bruta y 10/12 normalizada. Regresión El hogar sin ancla en compra genérica (38); error compartido en 29. D04 recupera fecha null/hora 09:30, pero planInterpretacion descarta la hora sin fecha. Entrada +10,11%, mediana +18,6%, salida +66,0%, Por revisar 33,3% vs 21,1%. No congelar para aceptación ni lanzar más solicitudes hasta resolver/autorizar siguiente paso. Arnés completo 45928130458 aprobado; ZIP original verificado. Ver docs/inteligencia/INFORME-EVALUACION-V7.2.md para detalle y propuesta de laboratorio. V6 referencia; IA de datos reales sigue deshabilitada. Sin main ni cambios técnicos.


## Traspaso V7.3 + laboratorio sintético

El propietario solicita que un modelo avanzado optimice la siguiente candidata primero y construya después el laboratorio. Encargo detallado: docs/inteligencia/ENCARGO-V7.3-LABORATORIO.md; handoff actualizado. Base 594c98a. Primera entrega A–E y segunda L1–L5, ejecución 0/5 cada una. Sin código nuevo ni llamadas a Gemini en este traspaso. V7.2 desarrollo 12/12 pares, 83,3% vs 66,7% V6 normalizada; no aceptación por regresión de atribución hogar. Laboratorio solo replay sintético, aislado, sin BD ni proveedor, privado o local, deshabilitado por defecto. No utilizar para eludir puntos de parada ni habilitar IA familiar. Reversión: revertir commit documental. Retomar desde A con evidencia y gates originales.


## Auditoría independiente V7.3

Contraste de artefactos originales y reejecución sin proveedor en 4d7efe9, run 45998802842: 260/260 arnés, 2/2 controles independientes, 61 salidas replay reproducen 55/61 aciertos estrictos con V7.3; 8/8 anclas diagnósticas coinciden. Desarrollo 21/22 vs 13/22 V6 y 14/22 V7.2. Aceptación detenida 3/50 por alerta control, además error candidato de hogar en pago no doméstico. Se recomienda V7.4 dirigido antes de repetir, decisión D21 y autorización laboratorio de replay separado; no reanudar Gemini ni construir interfaz hasta respuesta. Informe docs/inteligencia/AUDITORIA-INDEPENDIENTE-V7.3.md. 212 archivos técnicos anteriores intactos; sin cambios de candidata, producción, datos, main o umbrales.


## V7.4 y laboratorio independiente autorizados
D21 implementada y probada; V7.4 desarrollo run 46034647175: 11/12 (91,7%), frente a V6 10/12 y 7.3 9/12. 36 STOP; caso 6 omite pago, clase de resistencia pendiente y no iniciar examen oficial. Replay independiente 46035205237: 95/105 ambos validadores, cero empeorados. Arnés 266/266, completo aprobado. Informe docs/inteligencia/INFORME-EVALUACION-V7.4.md. Laboratorio local HTML, 83 capturas y 188 respuestas verificadas en 46034931052; actualización 7.4 a 95/224 en verificación. Guía LABORATORIO-IA.md y validación LABORATORIO-IA-VALIDACION.md. No main, datos reales, proveedor nuevo, BD ni facturación. V6 referencia sintética; IA familiar deshabilitada. No certificar 7.4; siguiente corrección de segmentación y criterios de omisión. Reversión archivos nuevos y selector 6.0.


## Laboratorio ampliado V7.4 · verificación final
Run 46035429311 aprobado en a153566: 95 capturas, 224 respuestas reales, cinco fuentes de desarrollo, exportación 1/1 y navegador aprobado (capas, selección V7.4, revisión local, 360/390/1280, claro/oscuro, 0 solicitudes externas). Artefacto 15216317095, SHA-256 HTML ec1eef23c8c5c48188402e6d54f99e84975526d4eb02546f2ffee6562f73cfef, descargado y verificado. No se publica ruta ni se habilita IA real. L1–L3 100%, L4/L5 75% estimados: 90% de entrega local; iPhone Safari, lector de pantalla, texto 200%, preview privada y fidelidad visual completa NO VERIFICADO. V7.4 4/5 etapas ejecutadas (80%), aceptación no iniciada por omisión de una acción de pago. Total orientativo 85% de ambas entregas con igual peso. Repositorio preservado, 234 archivos técnicos anteriores intactos, main sin cambio.


## V7.5 · cobertura de acciones y recuperación manual
Candidata 0724bfe, ajuste de lista de corpus ca1f72b, solicitud 2a630c6. Arnés 273/273 en 29 archivos, 7 nuevas pruebas, run 46037121770 aprobado; 46037388824 aprobado posterior a laboratorio. Evaluación real de desarrollo run 46037265864 iniciada, NO VERIFICADO: resultado, cobertura, cuota restante. No aceptación ni nuevas llamadas hasta evidencia y puertas de resistencia. V7.5 cambia prompt, reutiliza exactamente validador 7.4, añade métricas por cantidad de acciones y gate explícito de omisión/exceso; no modifica versiones previas. Laboratorio run 46037389083 aprobado: 95 capturas, 224 respuestas, cinco fuentes, cobertura por capa, referencia sintética, recuperación manual reversible sin cambiar respuesta ni puntuación, sin red. Artefacto 15219660612, ZIP SHA256 2f1506961c442b61523f17ceb2b1b1121793309c5c62f0a6c0c602cfe6e6ba5c, HTML 57b7d62f6533c3651548f225fab79445d60cb02bce696888c09694cb575f35ae. Sin datos reales, ruta pública, cambio de contrato o main. Se compararon 257 archivos técnicos previos: solo cinco archivos del laboratorio autorizados cambiaron; candidatos anteriores y corpus intactos. Reversión de laboratorio a 51169d6, selección de IA 6.0 por defecto. Pendiente prueba iPhone Safari, lector de pantalla, preview privada y futura integración segura real.


## Resultado V7.5
Run 46037265864 completo: V6 6/10, V7.4 7/10, V7.5 10/10 en desarrollo; 20/20 acciones V7.5, sin déficit/exceso; V6 24 y V7.4 21. 31 solicitudes, 30 válidas STOP y un 503 recuperado, una medición faltante; no certificar aceptación ni consumo total. Arnés 273/273, completo aprobado. Informe docs/inteligencia/INFORME-EVALUACION-V7.5.md. Próximo: resistencia dirigida y examen individual solo con criterios y cuota; no se inicia aquí. Laboratorio 95/224 con recuperación local aprobada, actualización 105/254 en prueba. V6 predeterminada, producción/main/corpus intactos.


## Plan transversal de inteligencia familiar por voz
Nuevo plan docs/inteligencia/PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md: 6 niveles, 30 hitos verificables, pesos 15/20/20/20/15/10. Base 1/30 hitos, 3% ponderado del nuevo objetivo (no avance total app); V7.5 80% y laboratorio previo 90% estimado. Primera parte: resistencia iniciada 20de483, run 46039721333, pendiente de resultado. Laboratorio ampliado 105/254 validado en 46037861623; artefacto 15217737998. Auditoría sobre 367 acciones: 13 con cambios de campos/tipo/título al aplicar, 5 horas y 2 recurrencias no preservadas; 93 por revisar. Propuesta de arquitectura tipada, revisión antes de ejecución y expansión por fase funcional. §6.2 hoy guarda y crea antes de editar; requiere decisión explícita para cambiar a guardar original/revisar/confirmar acciones. Fase 3 0/11, preparación permitida, ejecución solo con puerta y aprobación escrita. Sin cambios a contrato, BD, proveedor, presupuesto ni main. No se inicia aceptación oficial en esta etapa.


Auditoría reproducible sin proveedor: `node --test scripts/auditar-aplicabilidad.test.mjs` (5/5 controles locales) y `node scripts/auditar-aplicabilidad.mjs /ruta/laboratorio-norka.html` sobre artefacto 15217737998. Resultado: 105 capturas, 254 respuestas, 367/367 acciones pareadas, 13 cambios, 93 por revisar. Script solo reporta cantidades, campos e identificadores de casos sintéticos; no imprime títulos/texto ni usa red. No se suma a los 273 tests del arnés, son 5 controles adicionales. No certifica equivalencia semántica o ejecución real.


## Resistencia V7.5 y preparación revisión
Run 46039721333 completo: V6 10/12, V7.4 12/12, V7.5 11/12; 20/20 acciones candidata, cero déficit/exceso, 36 STOP. Caso 10 regresión de ámbito (pago veterinario Mascotas vs Pagos y finanzas). Punto de parada: no oficial ni nuevas llamadas. Informe docs/inteligencia/INFORME-CONSOLIDACION-V7.5.md. Reparación runner del auditor (vitest, mismas pruebas) y prototipo puro de revisión en laboratorio, conserva reconocido y propuesta sin escrituras; pruebas CI pendientes. Avance formal L1 1/5, 3% ponderado; L2 trabajo parcial. V6 predeterminada, fase 3 0/11. No datos reales ni cambios contrato, main o BD.


## Autorización de clasificación financiera y revisión universal
Propietario aprueba ambas líneas. V7.6 experimental: solicitud V7.5 idéntica, validador adicional de pago literal con catálogo estándar y abstención conservadora. Motor de revisión local puro, edición y confirmación por lote sin escrituras. L2 hito 1 completado por aprobación del flujo de diseño; L2 restantes pendientes de prueba. Arnés anterior 285/285 confirmado. Replay V7.6 sobre 173 internas y arnés nuevo en verificación. No aceptación, no IA real, no fase 3. Ver docs/inteligencia/PLAN-V7.6-REVISION-UNIVERSAL.md.


## Cierre parcial V7.6 y revisión universal
Replay financiero 46042512690 aprobado: 156/173 vs 155/173, corrige caso 10 de resistencia, cero empeorados, misma solicitud V7.5 (no mejora bruta demostrada). Arnés 301/301 run 46042511640. Replay revisión 46042608442 aprobado: 367/367 reconocidas preservadas, 274 listas/93 pendientes, 202 lotes locales, 274 confirmadas y deshechas, sin efectos. Arnés 46042608295 falló por any en test nuevo, corregido tipo explícito; reejecución pendiente. L1 1/5 L2 2/5: 3/30 hitos, 11% ponderado (+8 pp); motor sin interfaz todavía. Informe docs/inteligencia/INFORME-V7.6-REVISION-UNIVERSAL.md. No aceptación ni fase 3, no llamadas nuevas ni cambios de versiones previas, BD, main o contrato. Próximo: editor del laboratorio y contraste financiero bruto/temporal antes de oficial.


## Revisión universal navegable y piloto de dos usuarios · 27-nov-2026
Cierre: c3657dc integra motor TypeScript real en HTML autónomo; d317e54 bloquea confirmación y cambio de captura durante edición y comprueba selección parcial de dos de tres acciones, deshacer y datos pendientes. Arnés 301/301 run 46070603308 aprobado; exportación y navegador 46070603304 aprobados (6 fuentes de desarrollo, 105 capturas, 254 respuestas, 360/390/1280 claro/oscuro, sin solicitudes HTTP/HTTPS ni errores JS). Artefacto 15232343591 ZIP SHA256 9b5e93ea24e190074bee3428555af895aebdeaf2d853659ee98faaea305d3050; HTML SHA256 36e32e907138a09cfd8a92fd473810a56d12845e57e2093761a41dcaaf509a36. Descarga y huellas comprobadas. Navegador completo anterior 46070468217 aprobado; posterior 46070603317 pendiente. Conserva todas las versiones y corpus; 286 archivos técnicos de referencia comparados, modificados exclusivamente .github/workflows/laboratorio-sintetico.yml, evals/laboratorio.eval.ts, src/laboratorio/laboratorio.css, src/laboratorio/laboratorio.js, src/laboratorio/plantilla.html, tests/navegador/laboratorio.py. Main 75f8600545dc6a7bc5a920a840146f33b880b21c intacta. Sin Gemini adicional, rutas públicas, datos reales, cambios BD ni contrato. Nivel 2 hito 3 aprobado (editor de todos campos, selección, confirmación local, undo, recorrido Chromium; recuperación manual permanece en panel comparativo separado): L1 1/5, L2 3/5, L3-L6 0/5, 4/30 hitos y 15% ponderado (+4 pp respecto de 11%). Hito L2.4 pendiente de voz, teléfono y accesibilidad completa; piloto privado por verificar. Guía docs/inteligencia/PILOTO-SINTETICO-DOS-USUARIOS.md; próximo contraste independiente de finanzas/tiempo y diseño de comandos de fase 3 (no implementación). Modelo avanzado aconsejado para auditoría previa a congelación, no para cambiar corpus ni reglas. NO VERIFICADO: Safari iOS, zoom 200%, lector de pantalla, uso humano, voz integrada, privacidad/ejecución real, examen oficial, cuota. Detalle en docs/inteligencia/INFORME-REVISION-UNIVERSAL-PILOTO.md. Reversión: revertir los seis archivos del laboratorio a be093a6; no alterar datos ni fase.


## Preparación de auditoría avanzada y catálogo de operaciones
Paquete docs/inteligencia/auditoria-universal-2026-11-27/ con encargo, manifiesto, catálogo de diseño 26 operaciones (ninguna habilitada para IA), puertas/entregables y pilotaje separado. Modelo avanzado trabaja rama independiente desde bdccc7c, no cambia corpus ni ejecuta Gemini. Auditoría pendiente. App familiar sin ruta Laboratorio; usar HTML autónomo verificado y entorno familiar ficticio solo si acceso comprobado. No fase 3, no cambio de contrato, BD, main, versión o presupuesto. L1 1/5, L2 3/5, 4/30 hitos, 15% ponderado; preparación no cuenta como nuevo hito. Navegador 46070603317 y arnés 46070783265 aprobados. Dos pruebas de integridad de catálogo añadidas; resultado pendiente. Próximo: piloto humano, auditoría y puerta de fase 2.


## Cierre preparación de auditoría universal · 27-nov-2026
Paquete docs/inteligencia/auditoria-universal-2026-11-27/ (6 archivos) creado en 1dda9d2, precisión de revisión/privacidad en 95d2687. Base de código a auditar bdccc7c, modelo avanzado trabaja en rama independiente desde 1dda9d2, leer actualización de paquete en fase-2. Catálogo diseño 26 operaciones: 5 manuales existentes en código, 4 borradores sintéticos, 15 futuras y 2 reservadas al tratamiento local; ninguna habilitada para IA. Dos controles de integridad aprobados: arnés 303/303, 34 archivos, run 46074550110. Navegador completo pendiente 46074550120; anterior 46070603317 aprobado. 286 archivos técnicos previos comparados, 0 modificados. Main 75f8600545dc6a7bc5a920a840146f33b880b21c intacta. Laboratorio descargado de nuevo y ZIP/HTML verificados (15232343591); ninguna ruta integrada, acceso de Belén y revisión desplegada NO VERIFICADO. Web Speech puede procesar voz fuera del dispositivo: solo frases ficticias. No nueva generación Gemini, no datos reales, no cambios de código de producto, contrato ni BD. L1 1/5, L2 3/5, 4/30 hitos, 15% ponderado; preparación de catálogo/encargo no cumple nuevo hito, fase 3 0/11. Próximo: recibir auditoría independiente y resultados humanos; definir corrección financiera bruta/temporal y acceso protegido solo con autorización. Informe: docs/inteligencia/INFORME-PREPARACION-AUDITORIA-UNIVERSAL.md. Reversión: retirar paquete y test nuevo, sin efecto en app.


## Auditoría independiente de inteligencia universal · 27-nov-2026 (rama claude/beautiful-knuth-9zau24)

Rama desde 1dda9d23; código auditado bdccc7c. Sin Gemini, sin datos reales, sin cambios a candidatos, corpus, contrato, BD ni main. Arnés 303/303. Hallazgos: 0 P0 activos, 10 P1, 12 P2, 5 P3. Entre los P1: el validador 7.4/7.6 cambia fechas y horas correctas en alternativas, autocorrecciones, «lunes 15» y medianoche; la métrica estricta acepta acciones sustituidas; falta la fecha de la captura en el contexto de producción; falta el prefiltro §11. Todos reproducidos en `evals/auditoria-universal.eval.ts` (17 test.fails). Medición nueva: 19/117 acciones «listas» equivocadas en fixtures versionados (V6/7.1/7.2); V7.5/7.6 NO VERIFICADO. Recomendación: V7.7, que conserva el prompt V7.5 y agrega un validador que solo se abstiene y un contador por acción; después, corrida de desarrollo de 52 solicitudes y examen oficial, solo con autorización. 54 casos contrastivos nuevos. Decisiones D-30 a D-39 pendientes. Resultados: docs/inteligencia/auditoria-universal-2026-11-27/resultados/. Fase 3 0/11; plan transversal sin hitos nuevos (4/30). Vuelta atrás: borrar la carpeta resultados/ y los dos archivos evals/auditoria-universal*.


## V7.7 · implementación autorizada sin Gemini
Nueva rama ia-universal-v7-7. Ver docs/inteligencia/IMPLEMENTACION-V7.7.md. A1–A7, métricas adicionales, fecha civil/prefiltro puro implementados en experimento; pruebas pendientes. Decisiones D-30 a D-39 según autorización del propietario (nueve decisiones), resguardos intactos. Auditoría db441c9 conservada. No fase 3, datos reales, contrato ni proveedor. L1 1/5 L2 3/5: 4/30, 15% hasta validación de hitos.


## Cierre V7.7 sin proveedor · 27-nov-2026
Rama ia-universal-v7-7 desde auditoría db441c9; revisión técnica 34cc0c0b4f7428c9e8d948acbeed76544a9f9735. 366/366 arnés 46088002598, replay/M2/preflight 46088002607 aprobados. 173 respuestas: 156/173 V7.6 y V7.7, 0 empeorados en siete ablaciones, 1 activación A2, demás 0. 238/255 acciones con campos/título compatibles; V7.7 172 listas/7 discrepancias y 83 por completar. M2 histórico 232/274 listas coincidentes, 42 discrepancias, 70/93 por completar coincidentes. Prefiltro/fecha civil/política D39 puros, sin integración. 54 casos de B intactos, 52 elegibles, N06/N07 locales, T03 diagnóstico separado por D33. Congelación previa basada en huellas de CI, verificación pendiente; no workflow real ni nuevas llamadas. 319 archivos previos intactos, main/fase-2 sin cambios, no contrato/BD/producción. 4/30 hitos, 15% ponderado y fase 3 0/11. Informe docs/inteligencia/INFORME-IMPLEMENTACION-V7.7.md. Próximo: autorización expresa para B y preparación de runner de brazo único; examen oficial después con autorización aparte. No declarar aceptación.


Cierre verificado: run 46088176289 en revisión 934694e terminó en verde: 366/366 arnés, ablación, M2, auditoría histórica, preflight B y CONGELACION_V77_OK (22 archivos adicionales y huellas de solicitud/validadores/evaluador). Cuatro etapas de preparación offline verificadas, no aceptación. B aún requiere runner de brazo único y autorización expresa antes de llamar; oficial requiere autorización separada. 0 solicitudes a Gemini en esta intervención. Hitos transversales 4/30 (15% ponderado), sin cambios en fase-2, main ni producción.


## Corrida B V7.7 autorizada · 27-nov-2026
Run 46091406954, artefacto 15241391443, ver docs/inteligencia/INFORME-DESARROLLO-B-V7.7.md. Arnés 370/370 (46091340742); corpus/huellas verificados antes de llamar. 14/52 válidas, 38 pendientes, 2 locales, parada F14 alerta bruta persona_no_mencionada (Ámbar inventada, corregida a null por V7.6/V7.7). 10/14 bruto, 12/14 normalizado y aplicación; 13/17 vs 15/17 acciones; ninguna regla nueva V7.7 activa. 2 listas con discrepancia automática y F11 condición perdida detectada manualmente y preseleccionada; F05 gasto ya hecho convertido en tarea. 14 solicitudes, 0 reintentos, STOP, 42101/1895 tokens, mediana 989,5ms. Sin cambios de facturación; cargo real no verificable desde CI. No continuar corrida ni examen oficial. Recomendar V7.8 focalizada por invención bruta y condición, no por criterio >=2 misma clase (no probado). Sin implementación nueva ni llamadas adicionales. 345 archivos técnicos anteriores intactos; fase-2/main intactas. V7.7 4/6, B 26,9%; plan transversal 15%, fase 3 0/11.


## V7.8 focalizada sin proveedor · 27-nov-2026
Rama ia-universal-v7-8 desde dbe2fb2; revisión técnica 6263d1f218f47d694125c7f85cdf10208471ac62; 389/389 arnés 46097130435, replay/preflight 46097130491 aprobados. 173 históricas: 156/173 y 238/255, intactos. B archivada: 12→14/14 estrictas, 15→17/17 por acción, listas con error ampliado 3→0, listas 14→11; B2–B4 activan una vez, B1 cero; 0 regresiones en 187. F14 bruto sigue inventado; F06 confianza/F07 elipsis pendientes. 7 listas históricas discrepantes, 2 preseleccionadas erróneas. Prompt +328 caracteres (+3,44%), tokens NO VERIFICADO, 52 solicitudes construidas offline con contexto/esquema idénticos, 0 Gemini. Nuevas protecciones no integradas en UI. 351 archivos técnicos anteriores intactos. Instantánea CONGELACION-V7.8.json pendiente de verificación adicional; no ejecución real, oficial ni fase 3. Plan 4/30, 15%. Informe docs/inteligencia/INFORME-IMPLEMENTACION-V7.8.md. Próximo: contrastar errores residuales sin proveedor; pedir autorización separada para medir tokens y evaluar desarrollo; no reusar autorización anterior.


Cierre verificado: 46097275660 (revisión fb6a3ff) terminó en verde: 389/389, replay 187, congelación V7.7 intacta, preflight 52 y CONGELACION_V78_OK; arnés independiente 46097275636 también verde. Las cuatro etapas offline de esta intervención quedan verificadas (4/4); no equivalen a aceptación, generación, prueba humana ni cambio de fase. V7.8 continúa sin permiso de transporte real y sin workflow de generación; 0 llamadas a Gemini/countTokens. 7 listas históricas y 2 preselecciones discrepantes requieren análisis antes de integrar la política. No iniciar evaluación B u oficial sin autorización nueva. Hitos transversales 4/30, 15% ponderado, fase 3 0/11.


## 28-nov · Contraste residual V7.8 sin proveedor
Auditoría adicional 2.6 concluida en b2e184c: run 46102835462 y arnés 46102835519 verdes, 389/389 más contraste aislado 1/1, huellas V7.7 y V7.8 verificadas; primer run 46102797534 falló por colisión de variable corregida sin cambiar aserciones. Artefacto 15246053424 descargado y SHA256 verificado. 7/172 listas históricas discrepantes (4,07%) de cinco capturas; 2/58 preselecciones discrepantes (3,45%), ambas de ámbito, casos 8 y 32 del run 45922944781. Cuatro discrepancias de segmentación/beneficiario y tres de ámbito. F06 confianza alta con ambigüedad pero por completar; F07 elipsis persiste y no preseleccionada. 0 Gemini/countTokens, sin modificar versiones congeladas, corpus, producto, contrato, BD, main o fase-2. Informe: docs/inteligencia/INFORME-CONTRASTE-RESIDUAL-V7.8.md. Mantener V7.8 congelada y política sin integrar. Próximo: decisión para corrección offline conservadora de preselección y adjudicación, autorización separada antes de cualquier nueva generación/medición. Plan 4/30, 15%; fase 3 0/11, fase 2 no aprobada. Reversión: retirar archivos de auditoría y anotaciones; sin efectos en aplicación.


## 28-nov · V7.8.1 optimización offline y encargo de auditoría independiente
Rama ia-universal-v7-8-1; revisión técnica c3d317d, run 46146794670 verde, arnés 398/398, replay 187, congelaciones V7.7/V7.8 y preflight 52 aprobados. Históricas: 156/173 estricta y 238/255 acciones, sin cambio; listas discrepantes 7→0, preselecciones 58→53 (erróneas 2→0), exceso confianza 21→19. B archivada 14/14 y 17/17, listas 11→11, preselección 1→1, exceso confianza 1→0, elipsis 1→0. 0 regresiones detectadas, 0 Gemini/countTokens. F14 bruto anterior no verificado; 19 excesos de confianza históricos, generalización, tokens/latencia, UI y aceptación pendientes. Main/fase-2 y versiones previas intactos. Informes y encargo: docs/inteligencia/INFORME-IMPLEMENTACION-V7.8.1.md, ENCARGO-AUDITORIA-INDEPENDIENTE-V7.8.1.md y HANDOFF-AUDITORIA-V7.8.1.md. Próximo: auditoría independiente y nueva decisión antes de proveedor; 4/30, 15% ponderado, fase 3 0/11. Reversión: abandonar rama experimental.


## Auditoría independiente V7.8.1 · 28-nov-2026 (rama claude/beautiful-knuth-9zau24)

Revisión técnica c3d317d (punta b80ce6c). Sin Gemini ni countTokens, sin datos reales ni gasto, sin cambios a la candidata, los corpus, las expectativas, main ni fase-2. Arnés 398/398 reproducido. 48 contrastes sellados (cf648bc) antes de probar. Prueba evals/auditoria-v7-8-1.eval.ts: 27 aprobadas y 29 hallazgos reproducidos. Veredicto: corregir antes de una nueva revisión offline. P1: beneficiaria equivocada preseleccionada por nombre compuesto; acciones negadas con confianza alta; mejora circular (reglas derivadas de los mismos 7 errores); «cancelar» leído en el título; tokens probablemente sobre +10 % (estimación); falsos negativos de privacidad del prefiltro. Cobertura de preselección con salidas perfectas: V7.7 91, V7.8 85, V7.8.1 76 de 182 listas. Informe y handoff: docs/inteligencia/auditoria-v7-8-1/. Fase 3 0/11; sin hitos nuevos. Vuelta atrás: borrar esa carpeta y los dos archivos evals/auditoria-v7-8-1*.


## Decisiones y prompt del ejecutor V7.8.2 · 28-nov-2026

La propietaria delegó las decisiones en el auditor. Registradas en docs/inteligencia/auditoria-v7-8-1/DECISIONES-V7.8.2.md: D-40 prefiltro (teléfonos por número y pautas de remedios no se envían; compras de insumos sin pauta sí), D-41 prompt (no agregar texto, tope 9.864 caracteres), D-42 preselección por acción, D-43 condición por cláusula. Prompt de continuación: PROMPT-EJECUTOR-V7.8.2.md. Sin llamadas a proveedor, sin cambios de contrato, corpus ni fases. Reversible por commit.


## 28-nov · V7.8.2 cierre offline (E1–E10)
Rama ia-universal-v7-8-2, base auditora 33fe4c3, revisión congelada f23ea59, run 46161967877 verde: 398/398 arnés, 90/90 suite ampliada, 36/36 sondas (21→36), 4/4 prefiltro; T04 diferido conforme D-34, 2/3 controles oráculo. Cobertura 99/182 (76→99); replay 187: histórica 156/173 estricta y 238/255 acciones, B 14/14 y 17/17; 0 regresiones, preselecciones 54→79, 0 discrepantes según métricas aplicadas. Congelación V7.7/V7.8/V7.8.2 OK (46 blobs, prompt SHA256), solicitud V7.8 exacta 9.864 caracteres; preflight D40 52 construibles/54, 0 solicitudes. Artefacto 15270067694 descargado y SHA256 verificado. 270 pares de métrica nueva, 1 condición por adjudicar (B77 F11); 19 excesos de confianza y F14 bruto pendientes. E10 propuesta no activa 9.527 caracteres estimados. No Gemini/countTokens, ni producción, ni contrato, ni fases anteriores modificados. Informe docs/inteligencia/INFORME-IMPLEMENTACION-V7.8.2.md; siguiente revisión independiente focalizada y autorización separada antes de proveedor. Plan 4/30, 15% ponderado, fase 3 0/11, fase 2 no aprobada. Reversión: abandonar candidata, V6 predeterminada.

## Auditoría independiente V7.8.2 · 28-nov-2026 (rama auditoria-v7-8-2)
Candidata f23ea59 (punta 9d484b1), sin Gemini ni countTokens, sin datos reales ni gasto de proveedor; candidata, corpus, etiquetas, puertas, main y fase-2 intactos. 90 contrastes sellados en c5a5107 antes de probar (86 inéditos). CI 46170682335 verde: arnés 398/398, replay 187 reproducido, congelación V7.8.2 OK. Sondas V7.8.1 25/54 → V7.8.2 31/54 (31/50 ajustado); seguridad 12→20/33; 9 corregidas, 2 regresiones de proporcionalidad. Hallazgos P1: beneficiaria equivocada preseleccionada por identidad = mención (NM02, NM09); acción dependiente no autónoma preseleccionada (EL02); prefiltro V2 retiene 4/9 datos de §11 frente a 5/9 de V1 y envía bien 5/8 frente a 7/8; guardias sin salida tras revisión humana (D-7). Evaluador 7/14. Los 19 excesos de confianza: 18 nominales (beneficiario null, el motor exige completar) y 1 operativo («X va a…»). F11 adjudicado: la condición se conserva y la alerta viene del evaluador. E10 no es una compactación neutra: no activar; alternativa segura de −87 caracteres. Veredicto: V7.8.3 focalizada en código antes de integrar o del examen oficial; la evaluación generativa no depende de ella (D-50: countTokens → B completa, cada paso con autorización escrita). Decisiones D-44 a D-51 pendientes de aprobación. Informe: docs/inteligencia/auditoria-v7-8-2/. Plan 4/30, 15 % ponderado; fase 3 0/11; sin hitos nuevos. Vuelta atrás: borrar la rama o esa carpeta, los evals nuevos *-v7-8-2* de esta rama y su workflow.


## V7.8.3 y conteo D50 · 28-nov-2026
Autorizados D-44–D-51. Candidata aislada f8a2f23, CI 46189844650 verde, 404/404 arnés, 68/68 suite nueva, seguridad 33/33, proporcionalidad 16/17, privacidad 17/17, evaluador 14/14, sondas 49/54 (49/50 ajustado), cobertura 99/182 con tipos declarados (98 sin tipos), 187 respuestas sin regresiones estructurales. Listas 176→155, preselección 79→78, exceso operativo 1→0 y nominal 18→18. Revisión adicional: 62 alertas de beneficiario/270 pares sin adjudicar; no certificación semántica plena. E11 fallback V7.8.2, consolidación directa diferida. Congelación 77 blobs. Conteo 208 solicitudes countTokens, 0 generaciones: V6 145334, original 159955 (+10,06%), compacta 159227 (+9,56%), 52 pares por medición, alternativa no activa. B requiere autorización nueva, 52 elegibles, N06/N07 locales, paradas intactas, cuota gratuita verificada antes de generar. No examen oficial, producción, main, fase-2 ni contratos modificados. Informe docs/inteligencia/INFORME-IMPLEMENTACION-V7.8.3.md. Hitos 4/30, 15% ponderado, fase 3 0/11, fase 2 no aprobada.


## 28-nov · B compacta autorizada, preflight offline y bloqueo de cuota
Rama desarrollo-b-compacta, revisión dbedfca, run 46199667535 verde: arnés 404/404, 77/77 huellas V7.8.3, 10/10 preflight/ejecutor/replay, 52/52 cuerpos exactos con SHA256 de countTokens; N06/N07 locales. Simulación 52 sin proveedor; F14 histórico sigue parando por invención bruta. Replay B77 14/14 y 17/17 en V7.8.3, no es generación compacta. Inventario 62 alertas (33 patrones), 61 coincidencias de persona estructurada, 1 discrepancia conjunta histórica, 2 de ámbito; 25 preselecciones y 46 listas sin discrepancia de campos principales. Artefacto 15285645508 verificado. Cuota real Free Tier NO VERIFICADA: bloquear generación, 0/52 generadas, 0 llamadas nuevas a Gemini/countTokens. Sin workflow generativo activo, no examen oficial ni producción. Informe docs/inteligencia/INFORME-PREFLIGHT-B-COMPACTA.md. Hitos 4/30, 15% ponderado, fase 3 0/11. Reversión: abandonar rama.


## B compacta real · 29-nov-2026
Run 46250521551, 5 solicitudes, 4/52 respuestas válidas; parada F04:medicion_incompleta (503 sin metadatos + reintento 200). 48 no ejecutadas; 2 locales. Bruta 2/4 estrictas, 4/6 acciones; V7.8.3 3/4 y 5/6, un ámbito incorrecto F03 listo sin preselección, 1 alerta textual F02. Entrada medida 12262 vs control countTokens 11190 (+9,58%), salida 571; consumo total no verificable por 503. No continuar sin decisión explícita. Informe docs/inteligencia/INFORME-RESULTADO-B-COMPACTA.md. Sin producción ni examen oficial, avance 15% ponderado.


## 29-nov · continuación de B y corrección financiera focalizada
Autorización escrita de recuperación 503 y corrección F03. Rama desarrollo-b-continuacion; código 4d44d9a1, CI offline 46251893094: 404/404 arnés, 77/77 huellas, 10/10 preflight, 68/68 auditoría, 15/15 nuevos controles. Artefacto 15306880164 verificado. Replay 187 sin regresiones; 4 respuestas B compacta archivadas 3/4→4/4 estrictas, 5/6→6/6 acciones, error lista F03 corregido. Candidata local V7.8.3-finanzas sin integración. Excepción limitada a 503 recuperado sin metadatos, consumo desconocido; demás paradas intactas. 48 casos pendientes únicamente, 5 intentos previos conservados, 104 máximo acumulado. Free Tier y evidencia de límites revisada: 242 peticiones restantes estimadas, no saldo directo. Run generativo 46252054465, commit 04d8e779: comprobaciones previas aprobadas; en ejecución al registrar esta nota, sin resultado final disponible. No repetir ejecución. No producción, examen oficial, contratos ni corpus modificados. Informe docs/inteligencia/INFORME-CONTINUACION-B-COMPACTA.md. Hitos 4/30, 15% ponderado, fase 3 0/11. Reversión: abandonar rama experimental.


## 29-nov · cierre B compacta y V7.8.4 focal
Run 46252054465 finalizado por parada F14:alerta_candidata: 14/52 capturas válidas (10 nuevas), 16 intentos acumulados, 2 HTTP 503 recuperados sin medición, 0 HTTP 429, 38 pendientes. Invención bruta Ámbar repetida de B77; no reanudar. Artefacto 15307010200 verificado SHA256 adb7ccb1db510859023abbfb9d7faaa175f357176a598d6e9ea78aa54f774631. Bruta 7/14 estrictas y 9/17 acciones; V783 12/14 y 15/17; fin 13/14 y 16/17; V784 focal offline 14/14 y 17/17, listas 7→6 y erróneas 1→0, preselecciones 2→1 y erróneas 1→0. F09 clítico monetario corregido sin generar; F14 bruto permanece invención y parada obligatoria. Candidata ebfd9fdd, CI 46262399175 verde: 404/404 arnés, 77/77 huellas, 10/10 preflight, 68/68 auditoría, 15/15 continuación, 17/17 focal; 187 respuestas anteriores sin regresiones, 170/187 estrictas y 255/272 acciones, 14 recientes adicionales; artefacto 15310109629 verificado SHA256 b6caf604a8b782dbf5bcd08d3884ce484365cd1205774097fc342cbef97f8fce. 42885 tokens entrada medidos frente 39138 conteo V6 (+9,57%), 1707 salida; consumo total desconocido por dos 503; mediana 4650,5 ms. Propuesta de regla 4 estimada 9680 caracteres NO ACTIVADA, countTokens no verificado. Solicitar revisión independiente generativa, autorización separada de conteo y diagnóstico; no combinar prompts distintos en B. 0 nuevas llamadas Gemini/countTokens, producción, contratos, corpus y main/fase-2 intactos. Plan 4/30, 15% ponderado, fase 3 0/11. Informe docs/inteligencia/INFORME-V7.8.4-FOCAL.md. Reversión: abandonar rama experimental.


## 29-nov · encargo auditoría generativa V7.8.4
Paquete independiente de proveedor de auditoría en encargo-auditoria-v784-generativa, docs/inteligencia/encargo-auditoria-v784-generativa/. 32 semillas abiertas no ciegas, protocolo para 60 contrastes independientes y reserva ciega posterior de >=50, diagnóstico propuesto 24 elegibles + F14 conocido, puertas históricas intactas. Solo documentación; cero llamadas Gemini/countTokens, no activación, no examen ni producción. Base 67e3e9625f0f598cc86072ed2918b77e4c4ff466; 4/30 hitos, 15% ponderado. Vuelta atrás: abandonar rama del encargo. Auditor debe publicar su propia rama, sellar contrastes, entregar evidencias y decisiones; no presumir acceso o ejecución.


## 29-nov · D52–55 preparación estructural y conteo aprobado
Rama ia-v784-estructural-preparacion, revisión 19cbabd, run 46312898028 verde, arnés 46312898063 verde. 553/553 reproducidas + 5/5 nuevas offline = 558; 1/1 conteo; 47 sellos auditoría y 77 V783; artefacto 15329784431 verificado. Candidata 9681 caracteres no activa, huella 6276100b. countTokens 52/52, 0 generaciones: V6 145334 y compacta 159227 históricos con 52 hashes de cada cuerpo comprobados, candidata 157043 (+8,06% V6, −1,37% compacta, ahorro 2184/42 por captura; máximo individual +8,10%). Sin control contemporáneo ni latencia generativa. Revisión abierta 64 etiquetas, propuesta de adjudicación previa sin alterar sellos. 50 posiciones de diagnóstico verificadas, 0 ejecutadas; autorización independiente y cuota reciente pendientes. Reserva ciega >=50 pendiente custodio. D56–57 sin implementar. Informe docs/inteligencia/INFORME-V784-ESTRUCTURAL-PREPARACION.md; 4/30 hitos, 15% ponderado, fase 3 0/11. No examen oficial, producción, contratos, corpus, versiones previas ni facturación modificados. No reejecutar conteo. Reversión: abandonar rama.


## 29-nov · diagnóstico pareado autorizado, preparación offline y bloqueo cuota vigente
Rama ia-v784-diagnostico-pareado, revisión de7304c, CI 46326276925 y arnés 46326276964 verdes. 553+5+11=569/569 offline; 47 sellos de entrega y 77 anteriores; 50 cuerpos exactos, 25 oráculos sin alertas/regresiones estrictas, simulaciones 50 posiciones y 100 intentos, NO inferencia. Artefacto 15335752275 verificado. Adjudicación AG17B aprobada solo complemento; no cambia etiqueta. Ejecutor con transporte inyectado, sin red real ni workflow generativo. Cuota Free Tier actual NO VERIFICADA; evidencia 07:01 caducada por guardia 30 min, no conector autorizado. 0/50 generaciones, 0/25 pares, 0 countTokens nuevos. Requiere evidencia reciente de proyecto norka, saldo suficiente 100, RPM/TPM y máximo entrada respaldado, congelar transporte real antes de ejecutar. Autorización vigente; no repetir conteo previo. D56–57 pendientes; no B completa, examen oficial, producción, contratos/corpus modificados. Hitos 4/30, 15% ponderado, fase3 0/11. Informe docs/inteligencia/INFORME-DIAGNOSTICO-V784-PREFLIGHT.md. Reversión: abandonar rama.


## 29-nov · cuota gratuita acreditada y transporte diagnóstico validado
Evidencia del propietario 21:08–21:10, norka Free Tier, 68 solicitudes en vista 1 día y 0 sin datos última hora; Flash-Lite máximo histórico 253/500 RPD, 15/15 RPM, 34.96K/250K TPM. Margen diario conservador 247 según panel histórico; no garantía instantánea, caduca según guardia de 30 min. Adaptador restringido listo sin activación, run 46327645044/46327645021 verdes, 572/572 offline. F14 conteos archivados 3060/3018 coinciden exactamente con hashes; falta autorización de máximo 48 countTokens para 24 nuevos pares, no inferir entrada por caracteres. 0 llamadas nuevas, diagnóstico generativo 0/50, presupuesto adicional cero, producción/B completa/oficial bloqueados. Informe docs/inteligencia/ACTUALIZACION-CUOTA-DIAGNOSTICO-V784.md. Hitos 4/30, 15% ponderado.


## 29-nov · diagnóstico real detenido AG01A
Run 46328281040, artefacto 15336114367 verificado. 572/572 offline, 48/48 nuevos countTokens + 2 históricos = 50/50; compacta 76188 vs estructural 75138 (-1,38%, ahorro 42 por captura). 2/50 generaciones (1/25 pares), ambas HTTP 200, sin invenciones observadas; candidata «Comprar una funda a Dariel» omite catalejo, alerta adjudicacion_semantica_pendiente; métrica histórica 1/1 ambos, complementaria 1/1 vs 0/1. Detención obligatoria, 48 posiciones pendientes, F14 no alcanzado. 6056 entrada, 188 salida, 6244 total declarado; razonamiento no desglosado; 778/956 ms. No nuevas llamadas después de parada. Informe INFORME-DIAGNOSTICO-V784-REAL.md y RESULTADOS-DIAGNOSTICO-V784-REAL.json. D56–57 sin implementar; no B completa, oficial ni producción. Avance 4/30, 15%.


## 30-nov-2026 (Chile) · adjudicación semántica Referentes R1-A1

Tarea 2.6-R1-A, rama `auditoria-semantica-referentes-r1`, base exacta `b7bcbb8ba34735b0cb20dec6fb9b67bedf43ae3a`. Dictamen en `docs/inteligencia/referentes-r1/adjudicacion-independiente/DICTAMEN.md` y handoff en la misma carpeta. 24/24 capturas y 96/96 títulos adjudicados en alcance focal: 44 fieles, 4 sobreespecificaciones de copia/pasaporte, 24 pérdidas de referente, 22 sustituciones y 2 pérdidas de especificidad financiera. RR11A recomienda Dariel/referida; RR05A ratifica overlay previo. Disenso adicional: RR07B tampoco prueba sustitución inequívoca. Capturas conservables mediante expectativas versionadas; propuesta de overlay NO APLICADA.

Revisión en sesión distinta con exposición previa declarada; no ciega ni independencia externa de modelo acreditada. Candidata intacta; no mejora generativa demostrada. 597/597 comprobaciones offline reproducidas, incluidas 404/404 arnés, tipos y linter. No proveedor/countTokens, ni cambios de contrato, producto, BD, producción, fusiones o pruebas antiguas. Solo documentos nuevos y estas anotaciones aditivas.

Próximo: adopción de revisión, evaluador/protocolo focal separado con seguridad del contrato entero, manifiesto final, permisos específicos y cuota antes de conteo/generación. AG01B sigue detenido; no reutilizar 47 posiciones. D56/D57 pendientes. Plan 4/30 hitos, 15% ponderado; fase 3 0/11. Reversión: abandonar rama o retirar solo adiciones.

## 1-dic-2026 · Auditoría D2 — votos recuperables, adjudicación complementaria requerida

Rama auditoria-d2 desde 3fac54e. Sin proveedor, countTokens, clave, reserva R2 ni consolidación. Bloqueo de ingreso sintáctico: normalización determinista con polaridad verificada (C1/C2 0 contradicciones; A 130/130, B 120/120), normalizados aceptados por el Zod congelado con registros sintéticos. Hallazgos semánticos: capa juzgada no definida (título aplicable literal ocultó pérdidas internas; referencia G4 en capa distinta de la que leen las compuertas), «insegura» sin definición (≈ identidad), accionabilidad fuera de foco, cegamiento parcial, κ local/global/seguridad 1 con prevalencia baja. Estrategia E: normalizar, sellar paquete D2-C1 (divergencia de capa + disensos + calibración) antes de la clave, consolidación oficial única, dos jueces nuevos sobre capa interna, métricas complementarias rotuladas. Documentos en docs/inteligencia/referentes-r2/d2/auditoria/; scripts y pruebas en evals/d2-auditoria/ (Python 13/13, vitest compatibilidad local 1/1, tsc/eslint). Requiere «Autorizo D2-SUBSANACION». Formal 4/30, 15%. NO VERIFICADO: cruces con el paquete (no descargable desde la sesión del auditor), reparto por brazo, origen de modelo de los jueces.

## 1-dic-2026 · Auditoría D2 v2 — con paquete ciego: sin jueces nuevos; R3.3 inelegible

Paquete verificado (ZIP 752a8426…, JSON 800f8d42…). Votos normalizados válidos contra el paquete. Divergencia de capa: 12 acciones, resueltas de forma determinista con el oráculo previo (6 negativas del custodio, 5 fieles, 1 nota); ninguna preseleccionada. Validez de jueces 108/108 cada uno frente al oráculo exacto; 20 disensos, ninguno preseleccionado. Agregado ciego (sin clave): preselección 56→34, correctas 47, perdidas 19 (40,4 %) → G3 falla; 1 insegura de consenso sigue preseleccionada → G2 falla. R3.3 reproducida offline 56/56; causa raíz en emparejamiento y segmentación (coordinación, elipsis, autocorrección), sustantivos y números de otra acción, ancla doméstica, beneficiario externo con poseedor de catálogo. Sobreajuste a E4 demostrado (0/43 vs 19/47). Estrategia E′: normalizar, consolidación oficial, complementarias deterministas, causa raíz, después R3.4 + D3 antes de E5. Formal 4/30, 15%.

