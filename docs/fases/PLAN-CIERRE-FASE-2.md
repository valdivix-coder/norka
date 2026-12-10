# Plan de cierre de fase 2 y apertura de fase 3

> **Actualización del auditor · 10-dic-2026 (dictamen final).** Los bloqueos de la sección A quedaron resueltos.
> - **Continuación:** run 48458045341, con 3 respuestas correctas y sin invenciones.
> - **Voz:** aceptada expresamente.
> - **Combinado:** 50/50 válidas, 47/50 aciertos y 0 invenciones tras la revisión humana. **A2 cumplido; A1 consolidado.**
> - **Matriz:** las filas 5, 6, 7 y 8 pasan a cumplidas o aceptadas. La fila 9 está verificada por el auditor (acta, tabla de tareas). La fila 12 es la propuesta de aprobación.
> - **Pasos del plan:** 1 a 6 hechos.
> - **Pendiente:**
>   - integrar `claude/cierre-fase2-final` en `fase-2`;
>   - «apruebo la fase 2» (paso 7);
>   - el paso 8.
>
> El texto de abajo se conserva como antecedente.

**Auditor · 10-dic-2026.** Base verificada: `fase-2` @ `9fa6ccf` (remo 1.14 publicada en `feac9c1`, gru1). Rama de este trabajo: `claude/cierre-fase2`. Dictamen técnico de la inteligencia: [DICTAMEN-V6-2026-12-10.md](../inteligencia/DICTAMEN-V6-2026-12-10.md). Acta en preparación: [ACTA-PUERTA-FASE-2.md](ACTA-PUERTA-FASE-2.md).

## A. Dictamen ejecutivo

**La fase 2 no se puede cerrar todavía.** Falta un solo bloqueo técnico y una frase de la propietaria.

**Bloqueos reales:**
1. **A2 incompleto por una falla del servicio:** 47 de 50 respuestas válidas. Faltan los casos 48, 49 y 50. Con 44 aciertos contados, la meta de 45 se alcanza si al menos 1 de esos 3 es correcto y ninguno inventa datos.
2. **Condición de la frase de 5 s en la voz, no registrada:** la mediana de 6,3 s cumple la meta numérica de 8 s. Pero §12 pide una frase de 5 s, y el intento de 5,1 s tuvo por fuerza menos de 5 s de habla. Se resuelve con una aceptación expresa de la propietaria, igual que el texto, **sin repetir la prueba**. Solo si ella prefiere el cumplimiento estricto, se hace una tanda nueva.

**No bloquea:**
- **La señal `camposInventados=1`:** es un error de clasificación del caso 11, no una invención. Ya cuenta como fallo de precisión.
- **La invención del caso 3 en la capa bruta:** el validador la corrigió antes de guardar. Se declara como límite.

**Mejoras opcionales, después del cierre:**
- Mostrar la duración del habla en la línea de medición de voz.
- Fijar la marca inicial de la voz en el primer contacto con el + (hoy se corrige al soltar el dedo y resta décimas).

**Camino recomendado:**
1. Integrar esta rama.
2. Completar solo los 3 casos pendientes con V6 congelada: a lo sumo 6 solicitudes, $0.
3. El auditor revisa esos casos.
4. El auditor completa el acta.
5. La propietaria escribe «apruebo la fase 2».

**Fundamento:** cada caso es independiente, los pendientes los fijó la parada (no el resultado) y nada de lo ya respondido se toca. Detalle en el dictamen, §6.

**Incertidumbres que pueden cambiar la decisión:**
- el resultado de los 3 casos (no se pronostica);
- una posible actualización del modelo del proveedor detrás del mismo nombre.

## B. Matriz de cierre

| # | Requisito (criterio vigente) | Evidencia | Estado | Acción mínima · responsable |
|---|---|---|---|---|
| 1 | Texto ≤ 5 s, app en segundo plano (§12; modalidad fijada por la propietaria) | Segunda tanda 5,4 / 4,7 / 5,2 s, mediana 5,2 s ([acta](ACTA-PUERTA-FASE-2.md), [MEDICION-2-9](MEDICION-2-9.md)). Primera tanda conservada, con un dato ausente | **Aceptado expresamente por la propietaria:** 0,2 s sobre la meta, que se conserva | Ninguna |
| 2 | Texto con cierre completo de la app | 6 / 7,5 / 7,7 s, mediana 7,5 s | **No aplicable** a la puerta: es informativo | Ninguna |
| 3 | Teclado al primer toque (O3) | Confirmación física de la propietaria, 9-dic | **Cumplido** | Ninguna |
| 4 | Voz ≤ 8 s desde presionar + hasta guardado (§12; grabadora de remo 1.14, por decisión de la propietaria) | 8,0 / 6,3 / 5,1 s, mediana 6,3 s. El código mide desde el + hasta el recibo y no se reinicia al tocar el micrófono ni el avión (`src/lib/medicion-captura-web.tsx`) | **Cumplido en lo numérico** | Ninguna |
| 5 | La frase de voz dura unos 5 s (§12) | No registrada; el intento de 5,1 s tuvo menos de 5 s de habla | **Pendiente** | La propietaria escribe la frase de aceptación (C, paso 2), o pide una tanda nueva |
| 6 | 50 respuestas válidas de V6 | 47/50: run [48411639223](https://github.com/valdivix-coder/norka/actions/runs/48411639223), artefacto 16339046186 | **Pendiente** | Continuación de los casos 48–50 · ejecutor, con la frase de la propietaria |
| 7 | Precisión ≥ 45/50 en persona, ámbito y plazo (capa normalizada, registrada antes del examen) | 44 contadas; fallos en los casos 1, 11 y 14 | **Pendiente** | La misma continuación |
| 8 | 0 datos inventados (revisión humana) | 0 reales en 47 ([dictamen](../inteligencia/DICTAMEN-V6-2026-12-10.md), §3–4) | **Cumplido en 47, pendiente en 3** | El auditor revisa los casos nuevos |
| 9 | Tareas 2.1 a 2.7 y 2.9 | [FASE-2.md](FASE-2.md) e [IMPLEMENTATION_STATUS.md](../IMPLEMENTATION_STATUS.md). La IA familiar sigue desactivada por consentimiento; 2.6 se cumple con `npm run eval` | **Cumplido según el registro:** cada tarea tiene su sección en FASE-2.md y el ejecutor no señaló pendientes. El auditor no repitió esa verificación tarea por tarea. 2.9 se completa con este cierre | El ejecutor confirma en el acta, con enlaces, que no hay pendientes de 2.1 a 2.7 |
| 10 | Tarea 2.8: voz | Se reemplazó mantener presionado por la grabadora del laboratorio, por decisión de la propietaria (remo 1.14) | **Aceptado expresamente por la propietaria** (cambio de forma, no de meta) | Registrarlo en el acta · auditor (hecho) |
| 11 | Arnés y CI verdes en la revisión que se aprueba | `fase-2` @ `9fa6ccf`: arnés y navegador en verde. Rama de cierre: arnés local 474/474 | **Cumplido**; se vuelve a verificar en el commit final | Ejecutor, al integrar |
| 12 | Acta revisada por el auditor | Propuesta en el acta (sección del 10-dic) | **Pendiente:** faltan las filas 5 a 8 | Auditor, tras la continuación |
| 13 | «apruebo la fase 2» | — | **Pendiente** | Propietaria, al final |

Los indicadores de §12 que no corresponden a la fase 2 (Hoy, anticipación, presupuesto, pruebas con 5 personas, etc.) quedan como **no aplicables** en esta puerta y se listan en el acta.

## C. Plan de cierre

| Paso | Acción concreta | Depende de | Responsable | Éxito | Evidencia que se conserva | Detenerse si | Autorización |
|---|---|---|---|---|---|---|---|
| 1 | Integrar `claude/cierre-fase2` en `fase-2` por avance rápido, sin fusión | CI verde en la punta de la rama | Ejecutor | `fase-2` = punta de la rama; arnés y navegador verdes en `fase-2` | Ids de los runs de CI | La CI está roja o `fase-2` avanzó y el avance rápido no es posible (S-1) | «Autorizo integrar claude/cierre-fase2 en fase-2» |
| 2 | Aceptar la condición de la frase de voz. **En paralelo** con 1, 3 y 4 | — | Propietaria | Frase escrita en el chat y registrada en el acta | Frase literal y fecha | Ella prefiere una tanda nueva: el ejecutor la prepara con MEDICION-2-9 v2.1 | «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada» |
| 3 | Crear `evals/solicitud-v6-continuacion.json` en un commit propio y publicarlo en `fase-2` | Paso 1 terminado | Ejecutor | Se dispara el flujo «continuación del examen oficial V6» una vez | Commit, run, línea `PUERTA_FASE2_IA_COMBINADA`, líneas `CASO_NUEVO`, artefacto `continuacion-v6-oficial` | El flujo falla antes de llamar (huellas o frase), o la parada no es nula: S-1, sin relanzar | «Autorizo completar el examen oficial V6 en los casos pendientes» |
| 4 | Informe de la continuación y consulta S-1 | Paso 3 | Ejecutor | `docs/inteligencia/INFORME-CONTINUACION-V6-<fecha>.md` sin frases oficiales; S-1 en CONSULTAS-AUDITOR | El informe | Siempre se detiene aquí y espera al auditor | — |
| 5 | Revisión humana de los casos nuevos y decisión de A2 (tabla del dictamen, §8) | Paso 4 | Auditor | Dictamen con A2 cumplido o no cumplido | Adenda al dictamen | — | — |
| 6 | Completar el acta con las filas 5 a 8 | Pasos 2 y 5 | Auditor | El acta queda como «propuesta de aprobación» | El acta | Si A2 no se cumple: se aplica la alternativa del dictamen, §8 | — |
| 7 | «apruebo la fase 2» | Paso 6 | Propietaria | La frase en el chat | Frase y fecha | — | «apruebo la fase 2» |
| 8 | Hito 2.5 (+4, **23 %**), crear `fase-3` desde `fase-2` y actualizar los documentos | Paso 7 | Ejecutor | Rama `fase-3` creada; matriz al 23 % | Commit | — | La misma frase del paso 7 |

**Trabajo posible en paralelo mientras se espera:** el paso 2, la preparación documental de 3.1 (sección F) y la vía C sin Gemini.

**Alternativa condicionada (solo si el paso 5 no da A2 cumplido):** la del dictamen, §8.
- Con una invención real, no hay excepción y se sigue con la vía C.
- Con 44/50 y sin invenciones, la propietaria decide. El auditor recomienda abrir la fase 3 con una excepción expresa solo para la puerta, dejando A2 «no acreditado» como requisito de la v1.

## F. Preparación de fase 3

**Condiciones exactas para pedir «apruebo la fase 2»:**
1. Filas 1 a 11 de la matriz cumplidas, aceptadas o no aplicables.
2. Acta con la sección del auditor «propuesta de aprobación» y sus enlaces.
3. CI verde en el commit de `fase-2` que se aprueba.
4. Ningún S-1 abierto.

**Primera tarea de fase 3:** **3.1**, catálogo de 60 plantillas y activación con titular (§13.3; orden en [PREPARACION-FASE-3.md](PREPARACION-FASE-3.md)). Lleva migración: el auditor la revisa antes de aplicarla (S-4) y se aplica con «Autorizo aplicar la migración NNNN».

**Se puede preparar antes del cierre (solo documentación y lectura):**
- leer §5.3, §6.1 (pasos 5 y 6), §6.11 y la guía 4.0;
- escribir en `docs/fases/PREPARACION-FASE-3.md` el borrador del modelo de datos de 3.1 y la lista de fuentes de las 60 plantillas;
- consultar, solo en lectura, el siguiente número libre de migración con `list_migrations`.

**Debe esperar a la aprobación:**
- crear la rama `fase-3`;
- el código, las pruebas y la migración de 3.1;
- cualquier pantalla nueva;
- todo trabajo de §13.3 (el prompt maestro prohíbe adelantar tareas de una fase posterior).

## Vuelta atrás

Plan documental. Si se retira, el flujo de continuación sigue inerte sin su solicitud.
