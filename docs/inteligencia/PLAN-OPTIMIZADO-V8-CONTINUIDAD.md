# Continuidad V8 · propuesta ejecutable tras dictamen

## Actualización del 21-dic-2026 · empezar aquí

La secuencia de diciembre quedó superada por A4 y los cierres físicos de V8-4 y V8-5. No repetir V8-0 a V8-7. Vigentes [encargo y adendas](ENCARGO-IA-V8.md), [acta parcial](ACTA-V8.md) y la decisión de examen del 14-dic. Base publicada `c47efa0`. 43 % ponderado, 11/30 hitos y 8/12 entregas V8.

**Siguiente operación** — [dictamen de custodia y medición S-16 y S-10](CONSULTAS-AUDITOR.md). Conservar respuestas sin exportar. Tras el dictamen aplicar [plan de mejora, apartados 1–4](../PLAN-MEJORA-INTEGRAL.md) solo en el alcance aprobado. Orden propuesto — conversión privada, protocolo independiente, evaluación de intención y efecto, sincronización, precisión y accesibilidad, sello, comparación y piloto bajo sus autorizaciones. Si falta decisión, no abrir el conjunto humano. Las tareas posteriores conservan su numeración y sus umbrales.

## Registro histórico del 12-dic-2026

12-dic-2026 · **PENDIENTE S-10 D1–D8; no modifica ENCARGO-IA-V8 ni acredita hitos.** Base verificada fase-4 @33606f1. La fuente oficial continúa siendo ENCARGO-IA-V8 con A1/A2/A3. Un modelo futuro debe leer AGENTS/AHORA/maestro y el dictamen escrito antes de ejecutar este plan. Si el dictamen rechaza una propuesta, conservar la alternativa vigente explícitamente; no escogerla por intuición.

## Ruta y puertas

```text
V8-4: confirmación física pendiente ──────────────────────────┐
V8-4.1: diagnóstico (esta rama) → dictamen S-10 D1…D8 ─────────┤
                                                            ↓
     implementación acotada de consolidación, solo si aprobada
                                                            ↓
V8-5 → V8-6 → V8-7 → V8-8 humano/sellado → V8-9 G-1/S-1/G-2/S-1
                                              ↓
                              V8-10 S-4/G-3/consentimiento/credencial
                                              ↓
                              V8-11 acta / S-6 / aprobación
```

La implementación acotada no es una entrega ya autorizada ni un nuevo hito oficial: el auditor deberá fijar su nombre/versión, archivos exactos, límites y pruebas. El encargo V8-4.1 actual termina con diagnóstico y draft PR. **V8-5 no comienza mientras falte la prueba física y la resolución de sus contradicciones.** No equiparar 43 % transversal, 11/30, 4/12 V8, precisión o avance global de app.

Reglas comunes a todas las entregas futuras: rama nueva desde fase-4 actualizada; una tarea por respuesta; no modificar versiones/corpus/contratos congelados salvo dictamen exacto; arnés antes de commit, build/navegador completo si hay interfaz, SQL aislado si hay SQL; commit integrado solo verde y avance rápido autorizado. No cambios de main/producción. Sin gastos ni proveedores hasta sus frases específicas. Una adenda no sustituye consentimiento. Cada fila de archivos es **anticipación de alcance, no permiso**; el auditor deberá cerrar la lista si cambia el encargo o excede S-14. Las decisiones desconocidas se detienen, no se completan con diseño imaginado.

## V8-4 · cierre de validación física de Entendí

- **Objetivo:** confirmar la interfaz ya integrada, sin reimplementar. Dependencia: vista previa de fase-4 con A1/A2/A3 y CI verde, hoy cumplida técnicamente; falta respuesta física.
- **Archivos previstos:** solo registro nuevo en AHORA, IMPLEMENTATION_STATUS y FASE-4 y acta/evidencia que exija el encargo; no editar los parches. No acreditar por autorizar V8-4.1.
- **Aceptación/pruebas:** en teléfono real, ambos temas; cargar Familia y desplazarse inmediatamente, Agregar desde plantillas al primer toque; captura voz/texto, Entendí, ajustar, editar, Deshacer y «Todos los domingos». Usar datos de prueba. Sin cronómetro. Registrar dispositivo/tema/resultado, no datos familiares ni capturas sensibles.
- **Riesgos/bloqueo:** permiso del micrófono, caché o fallo funcional; si falla el primer toque/flujo, guardar evidencia sintética y aplicar S-5. No inferir aprobación de silencio ni de la aprobación de fase 3.
- **Reversión/evidencia:** conservar actas anteriores y rollback de A3 mediante commit nuevo revisado; respuesta literal de la propietaria, SHA, runs y despliegue. Solo entonces registrar cierre V8-4 (el 43 % no cambia por sí solo).

## V8-4.1 · consolidación semántica y distribución (diagnóstico actual)

- **Objetivo:** reproducir H01–H09, cuantificar 60 casos de desarrollo y acordar D1–D8, sin cambiar aplicación. Dependencias: fuentes oficiales, PR #12 leído aunque no fusionado, versión congelada, contexto ficticio.
- **Archivos:** PROPUESTA-V8-4-1-COMPRENSION.md; DIAGNOSTICO-60-CASOS-V8-4-1.md; este plan; evidencia-v8-4-1/{casos.json,diagnostico.mjs,resultados.json}; CONSULTAS-AUDITOR; tres seguimientos. No fusionar PR #12 ni esta propuesta automáticamente.
- **Aceptación/pruebas actuales:** 60/60 ejecutados y diez por categoría; esperados previos/huella, salidas íntegras, límites de evaluador, siete sondas de ajustes y dos complementarias, fuentes intactas, arnés verde y draft PR. No se exige que los 60 casos estratégicos pasen con un motor que no admite sus intenciones.
- **Riesgos/bloqueo:** confundir diagnóstico con aceptación o modificar el motor para mejorar la nota. Las expectativas que exceden §6.2 requieren dictamen, no una regresión inventada. Preservar 43 %/11 de 30 y prueba física pendiente.
- **Reversión/evidencia:** cerrar draft/revertir documentos; ningún efecto operativo. SHA de base, esperado, fuentes, runner y resultados; CI del arnés, revisión S-10.
- **Si se aprueba implementación posterior:** candidata aditiva interna, sin sobrescribir 8.0-local ni copiar frases al examen. Archivos sugeridos nuevos: `src/core/contracts/borrador-familiar-v8.ts`, `src/core/usecases/reconciliar-borrador-v8.ts`, `src/core/usecases/intencion-familiar-v8.ts`, `src/core/usecases/interpretar-familia-v8.ts` y pruebas nuevas. Adaptación de entender-acciones solo tras lista aprobada. El auditor debe definir el DTO/resultados, algoritmo mínimo y excepciones a congelación/huellas; estos nombres no crean autorización. Exigir controles positivos actuales, todos los negativos que apruebe, contador de acciones sin colapso, 0 cambios explícitos perdidos y 0 propuestas a destinatario descartado. No prometer resolver cualquier frase con reglas locales.

## V8-5 · vista previa, aclaración mínima y corrección contextual

- **Objetivo:** las fichas previas se corrigen sin servidor y la elección se conserva al enviar; resolver Por revisar sin reconstruir captura. Reutilizar TarjetaEntendi. Dependencias: V8-4 confirmada, D1/D2/D3/D4 adjudicadas y consolidación que el auditor exija; contexto disponible.
- **Archivos oficiales previstos:** MarcoReal.tsx, TarjetaEntendi.tsx, PantallaReal.tsx, src/data/capturas-supabase.ts, src/core/domain/captura.ts, src/app/familia/[familiaId]/[pantalla]/page.tsx, servidor_qa.py, entendi.py y pruebas nuevas de dominio/acciones. Los módulos nuevos de reconciliación solo si están aprobados. Respetar 14 archivos/1100 líneas o S-14.
- **Decisión pendiente:** oficial dice descartar ajustes en cola. Recomendación D3: persistirlos antes de habilitar pregunta previa; alternativa autorizable: diferir/restringir ese envío. **No implementar una opción hasta dictamen.** La tabla de preguntas prioriza riesgo intención/destinatario antes de persona/ámbito si D4 lo aprueba; textos exactos y componentes de guía se reciben del auditor, no se inventan.
- **Aceptación/pruebas:** previsualización local con demora 400 ms/debounce y silueta oficial; una corrección no llama a RPC; enviar conserva dato; Por revisar desaparece solo tras validación. Añadir cambio de título, cantidad, títulos repetidos, persona archivada, cambio de día/alias y reversión de contexto: resultado revisión requerida, **0 escrituras interpretadas** cuando no hay correspondencia. Mostrar campos cambiados sin recapturar. Una confirmación para lote inequívoco solo si D1 autoriza ese orden de efectos.
- **Bloqueo/riesgo:** ajustes silenciosamente ignorados, borrador ajeno, contexto parcial, texto nuevo durante un ajuste. No resolver con heurística por índice/título ni registrar texto. No aceptar una nota/query como orden por el simple hecho de tocar Enviar.
- **Reversión/evidencia:** revertir esta entrega, conservar captura original y ajustes en sobre compatible si D3 lo aprueba; no eliminar pendientes. Arnés + build + todos los scripts vigentes a 360/390 claro/oscuro, axe 0, teclado/foco, SHA, CI y vista previa antes del teléfono.

## V8-6 · memoria familiar, apodos, preferencias y olvido

- **Objetivo:** apodos opcionales y pistas explícitas, aisladas y reversibles. Dependencias: V8-5 y D7; no generalizar «preferencias» a datos no autorizados.
- **Archivos previstos oficiales:** entender-acciones.ts, PersonasReales.tsx, src/app/familia/[familiaId]/page.tsx y perfil/page.tsx para leer contexto, PantallaReal.tsx/AjustesRecorrido, MarcoReal.tsx, TarjetaEntendi.tsx, servidor_qa.py, entendi.py y pruebas nuevas. Si Perfil necesita componente cliente nuevo, fijar su archivo en el encargo antes de escribirlo. Ningún componente de consentimiento se cambia aquí por inferencia.
- **Aceptación/pruebas:** listas completas de hasta cinco, trim/vacíos/errores conforme a 0022; guardar solo por gesto; hogar sin apodos; guardar persona y fallar apodos mantiene hoja recuperable; aprende Benja solo con Sí. Olvido con semántica precisa D7, contexto recargado e invalidación de borrador previo. Probar dos familias y apodo ambiguo/retirado/saturado; un resultado incompleto no inventa identidad.
- **Bloqueo/riesgo:** perder alias por envío parcial, creer que olvidar_pistas borra apodos, caché compartida o aprendizaje sin permiso. Si se necesita borrar todo con SQL nuevo, S-4 y autorización específica; **no editar 0021/0022**.
- **Reversión/evidencia:** retirar UI/acción nuevas conservando filas y vía manual; no borrar datos para volver atrás. Pruebas del arnés/transportes y navegador completo, confirmación de qué se olvida, SHA/CI/capturas ficticias.

## V8-7 · sincronización sin pérdida de correcciones

- **Objetivo:** entender cada captura guardada, recuperar cada fase y conservar orden/ajustes conforme a D3. Dependencias: V8-6; sobre compatible si aprobado. No cambiar unilateralmente EntradaCaptura/contrato público.
- **Archivos oficiales previstos:** src/core/usecases/capturas.ts (guardadas aditivo), MarcoReal.tsx, tests/arnes/capturas.test.ts con pruebas nuevas sin alterar las existentes, servidor_qa.py/entendi.py. Si se aprueba retención: cola-capturas-web.ts, puerto/capa local del borrador y pruebas independientes nuevos, lista y límite S-14 en el dictamen.
- **Aceptación/pruebas:** secuencial, máximo cinco comprensiones por vuelta; solo última aplicada visible, todas las demás revisables. Dos capturas offline corregidas → recarga/cierre → reconexión: ninguna corrección perdida, dos interpretadas, orden según secuencia persistida, 0 duplicados tras repetir dos veces. Cortar entre guardar, quitar de cola, interpretar, crear propuesta y recibir respuesta; reanudar por recibo/estado, no por nuevo UUID. Compatibilidad sin metadatos y dos pestañas; cerrar sesión/cambiar familia nunca envía el contexto anterior.
- **Bloqueo/riesgo:** UUID no es reloj; la última no demuestra que se entendieron todas; ya_aplicada requiere recuperar el recibo si se perdió la respuesta, no rehacer efectos. Solo metadatos/QA: no ensayar sobre la familia real.
- **Reversión/evidencia:** lector compatible para sobre nuevo antes de apagar escritor; no desinstalar DB local ni vaciar cola. Arnés + navegador completo + recibos/contadores QA; SQL aislado si el auditor determina un nuevo RPC (S-4). Sin nueva infraestructura por defecto.

## V8-8 · evaluación humana multidimensional antes del sellado

- **Objetivo:** etiquetas humanas y comparabilidad con V6; no escribir las frases del examen con IA. Dependencias: V8-7 y adenda D6 antes de generar/sellar planilla; dos personas disponibles, sin registrar nombre de la segunda.
- **Archivos oficiales previstos:** docs/inteligencia/v8/CORPUS-V8-INSTRUCCIONES.md; evals/corpus-v8-humano.json, HISTORIAL-VERSIONES.md, tests/arnes/corpus-v8.test.ts, evals/medir-local-v8.eval.ts y evals/vitest.local-v8.mts. **Este encargo no crea ni abre ninguno de esos datos sellados.**
- **Diseño oficial intacto:** 50 frases humanas: 20 cotidianas, 15 dictadas tal cual, 15 dos casas; Martina/Lucas/Canela/El hogar, Carla/Andrés; 15-mar-2027 09:00 America/Santiago. La persona etiqueta tipo, beneficiario, ámbito, fecha, hora. Los tres ejemplos no entran al corpus.
- **Propuesta D6:** sidecar humano por caso/acción con intención, cantidad, destinatario, recurrencia, negación/rectificación, aclaración, relaciones y acciones prohibidas. Definir cómo anotar intención fuera de los cuatro tipos **sin forzar equivalencias**; conservar evaluación oficial de sus campos y reportar semántica separada. Si se quieren consultas/hechos de cero acciones fuera del reparto actual, pedir ampliación humana auxiliar, no reemplazar casos de los 50 ni usar los 60 sintéticos. No cambiar el formato/lector comparativo sin adenda.
- **Aceptación/pruebas:** validar consistencia de anotación antes de sellar; esperados exclusivamente humanos; commit propio, blob anotado, anticopia y medición local única conforme a instrucciones. Tras sellar, no consultar para ajustar, editar o mover casos difíciles. Guardar resultados de todas las ejecuciones; las invenciones requieren S-2.
- **Bloqueo/riesgo:** falta de personas, ambigüedad de etiquetas o sidecar no aprobado. Puede prepararse una planilla vacía tras dictamen, nunca completar frases por la propietaria. No considerar este diagnóstico como corpus.
- **Reversión/evidencia:** antes del sellado, revertir herramientas/plantilla; después, preservar corpus sellado y corregir adjudicación solo por protocolo del auditor, nunca reescribirlo. Blob/SHA, planilla, etiquetas, anticopia, medición e informe con denominadores.

## V8-9 · motor híbrido autorizado y comparación oficial

- **Objetivo:** candidata seudonimizada y comparación pareada, sin sustituir elecciones humanas. Dependencias: V8-8 sellado, D2/D4/D5/D6; S-3 antes de consultas, G-1 desarrollo y luego G-2 examen, cada frase exacta vigente.
- **Archivos oficiales previstos:** prompt-captura-v8.ts nuevo; seudonimizar-v8.ts y fusionar-v8.ts nuevos; evaluacion-v8.yml, ab-v8.eval.ts, vitest.v8.mts y ensayo-v8.json. solicitud-v8.json **solo** con G-1 o G-2 en commit propio; no tocar ninguna otra solicitud. Estos archivos no se crean ahora.
- **Decisión pendiente:** la tabla fija fusiona por índice y conserva IA si cambia cantidad. No cambiarla sin adenda D2. Recomendación: identidad/evidencia y conflicto explícito; IA no pisa un ajuste humano, tampoco si orden/cantidad parecen coincidir.
- **Aceptación/pruebas:** un caso por fila de fusión aprobada, homónimos/apodos seudonimizados, no texto/PII en registros, restauración verificable y fallback local. Primero 30 de desarrollo nuevos fuera del sellado y fuera de desarrollo-*.json; después **S-1 siempre**. Solo con G-2 el examen mismo corpus V6/V8 y D19/D21. Mantener **50/50 válidas, principal ≥90 %, 0 invenciones confirmadas a mano, ningún caso peor que V6, entrada ≤1,15× y mediana ≤1,3×** simultáneamente. No confundir esos números con 95/90 estratégicos.
- **Bloqueo/riesgo:** sin frase exacta no se genera solicitud ni se llama a Gemini; fallo/cuota se maneja según protocolo, sin repetir para mejorar. Tras examen S-1; no piloto por aprobar código.
- **Reversión/evidencia:** conservar candidata y resultados, apagar selección de candidata en servidor con decisión autorizada; no borrar solicitudes que ya corrieron ni relanzarlas. SHA/huellas, tokens, latencias, líneas/artefactos, informe al auditor y dictamen antes de G-3.

## V8-10 · piloto familiar privado, consentido y reversible

- **Objetivo:** una familia, ruta local siempre disponible. Dependencias: revisión del examen, **G-3**, S-4 previa al código que cambia datos salientes, credencial, consentimiento actual. La autorización histórica de piloto no sustituye sus otras puertas.
- **Archivos previstos oficiales:** entender-acciones.ts, InterpretadorCaptura V8/puerto y adaptador que apruebe S-4, ConsentimientoCaptura.tsx solo aquí, acción decidirConsentimientoIaAccion y servidor_qa.py/entendi.py. Lista exacta del dictamen S-4 antes de ampliar.
- **Aceptación/pruebas:** IA solo con IA_FAMILIA_ACTIVA=1, familia en IA_FAMILIAS_PILOTO, GEMINI_API_KEY y consentimiento; en cualquier fallo local. Gemini falso exclusivamente con qa-local; off/on, revocación antes de cola/en vuelo y cambio de cuenta/familia. Restauración apodos única, sin texto sensible en logs. El microprocesamiento local no certifica proveedor de transcripción local.
- **Bloqueo/riesgo:** nadie introduce credencial en chat/repositorio; propietaria configura **Preview, fase-4**, nunca Production. Minimización real no se demuestra solo ocultando nombres. Si presupuesto cero no permite tratamiento autorizado, mantener local/manual.
- **Reversión/evidencia:** propietaria apaga IA_FAMILIA_ACTIVA en la vista previa según instrucciones; no borrar capturas para revertir. Verificar vuelta a local, resultado funcional físico y consentimiento revocado, errores sin texto. No pedir esta activación ahora.

## V8-11 · medición, auditoría y propuesta de acreditación

- **Objetivo:** demostrar comportamiento integral, no sumar pruebas como hitos. Dependencias: entregas anteriores y piloto revisado; aceptación humana/corpus/consentimiento completos.
- **Archivos oficiales previstos:** métricas de entender-acciones.ts y ajuste, ACTA-V8.md; pruebas agregadas que autorice el alcance. Formato oficial de logs solo camino, número acciones, conteo dudas, ms; en ajuste campo/aprendido. No agregar IDs, textos o hashes rastreables por iniciativa propia.
- **Aceptación/pruebas:** métricas sin PII, exactitud/omisiones/extras por captura/acción y denominadores; distinguir transcripción, interpretación y guardado. Incluir resultado oficial, errores, casos fuera de alcance, rollback probado y evidencia de piloto. Enviar **S-6** para proponer hitos; no acreditarlos automáticamente.
- **Bloqueo/riesgo:** pequeñas muestras/selección de casos, «0 observados» confundido con garantía, privacidad de telemetría y objetivos no aprobados convertidos en bloqueos arbitrarios.
- **Reversión/evidencia:** retirar métricas nuevas sin perder recibos ni borrar actas; conservar versiones y dictamen. Acta y evidencias con fuentes; siguiente tarea únicamente la aprobada por el auditor/propietaria.

## Objetivos estratégicos adicionales: propuesta, no puertas oficiales

| Métrica | Definición para adjudicar antes de medir | Objetivo propuesto |
|---|---|---:|
| Comprensión completa por captura | Todas las acciones/campos/intención correctos; cantidad correcta, aclaración legítima y cero efecto prohibido. Denominador: capturas evaluables, reportar abstenciones/errores de servicio aparte sin descartarlos | ≥95 % |
| Correctas sin ajustes | Capturas inequívocas correctas al primer resultado / todas las inequívocas etiquetadas; reportar también sobre todas | ≥90 % |
| Destinatarios incorrectos | Propuestas a persona errónea o asignaciones unilaterales, por captura y acción | 0 observados |
| Invenciones/duplicados | Etiquetados/adjudicados por humanos; distinguir dato mencionado equivocado de dato inventado | 0 observados |
| Interpretación local | p50/p95/máximo desde texto+contexto disponible, y tiempos separados de contexto/DB; dispositivo y tamaño de captura declarados | Inferior a 500 ms; adjudicar percentil en D6 |
| Confirmación inequívoca | Un gesto confirma conjunto válido; medir correcciones y preguntas innecesarias separadas | Un toque |

No se afirma cumplirlos con 60 sintéticos o con las 600 repeticiones del microbenchmark. Mantener los criterios oficiales simultáneos de V8-9. Si se aprueban objetivos adicionales como puertas, versionarlos **antes** de recolectar/sellar y no reducir los ya vigentes.

## Reducir esperas sin omitir controles

Preparar ahora las preguntas del auditor, casos reproducibles y agenda humana; confirmar la prueba física en paralelo al dictamen. Tras aprobación, preparar planilla vacía/estados de QA mientras se revisa diseño, sin producir frases humanas ni adelantar implementación. Ejecutar primero núcleo específico, luego una vez las comprobaciones obligatorias; no cambiar pruebas para obtener verde ni repetir exámenes. La latencia del núcleo es pequeña en esta máquina; priorizar intención y pérdida de ajustes antes de introducir caché, más llamadas o infraestructura. Revisar la punta y autorizaciones al retomar: no crear ramas o integrar tareas basándose solo en este documento.

**Punto de parada actual:** entregar los tres documentos, runner/resultados, consulta S-10 y draft PR. No fusionar la propuesta. No implementar V8-5, motor, contrato o migración hasta el dictamen correspondiente y las puertas vigentes.
