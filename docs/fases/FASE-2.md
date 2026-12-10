# Fase 2 — Captura

**10-dic-2026 · FASE 2 APROBADA; apertura de fase 3.** La propietaria escribió «Autorizo integrar claude/cierre-fase2-final en fase-2» y «apruebo la fase 2». E1 terminado antes de registrar la aprobación: avance rápido 0eb3b9d → 66435b1, arnés de fase-2 48547693041 success y Vercel dpl_6TTKn9vw1bcEmte7sPGku4uDWUJt READY con 66435b1, gru1; ninguna solicitud de evaluación cambió. Acta aprobada y propuesta del auditor preservada. A1 consolidado; A2 cumplido según revisión humana (50/50 válidas, 47/50, cero invenciones); tareas 2.1–2.9 verificadas por el auditor. Hito 2.5 acreditado: 6/30, pesos 3 + 5×4 = 23/100; 23 % ponderado (20 % simple), no avance total de la app.

Este único commit documental registra E2. Tras arnés local y CI verdes se integra en fase-2 y se crea fase-3 desde el mismo commit, sin cambios ni fusión. Fase 3 queda abierta; siguiente tarea 3.1 parte A (catálogo y activación puros, borrador de migración solo para revisión S-4). No se aplican migraciones ni se adelanta 3.2. No se llama a Gemini, no se modifica inteligencia activa, solicitudes, main ni producción. La aprobación cubre únicamente el registro y apertura; una integración posterior de desarrollo en fase-3 necesita su autorización específica. Vuelta atrás: adenda documental y revisión del cierre si aparece evidencia invalidante; no borrar o restaurar solicitudes de evaluación ni destruir datos.


**10-dic-2026 · Dictamen final del auditor: fase 2 lista para pedir aprobación.**
- **A2 cumplido:** continuación 48458045341 sobre los casos 48 a 50. Combinado: 50/50 válidas, 47/50 aciertos (94 %) y 0 invenciones tras la revisión humana, títulos incluidos (run de solo lectura 48459482146).
- **A1 consolidado:** texto 5,2 s aceptado; voz 6,3 s con la condición de la frase aceptada; teclado confirmado.
- **Tareas 2.1 a 2.7:** verificadas por el auditor. La migración 0008 (resultados de la IA) está preparada y no aplicada; solo se necesita si se activa la IA familiar.
- **Acta:** pasa a «propuesta de aprobación».
- **Falta, en este orden:**
  1. «Autorizo integrar claude/cierre-fase2-final en fase-2»;
  2. con la CI en verde, «apruebo la fase 2».
- **Avance:** 19 % hasta esa frase; el hito 2.5 (23 %) llega después de ella.
- **Sin Gemini, migraciones, producción ni main.**

**10-dic-2026 · P3 terminado: continuación V6 success, entrega S-1 y parada.** Solicitud en commit propio 0eb3b9d (CI previa 48457868071 success), integrada por avance rápido. Run 48458045341, intento 1: success; guardia de autorización y huellas success ANTES de Gemini (02:38:44 UTC, llamadas desde 02:38:45). Solo casos 48,49,50: 3 solicitudes, 3 válidas y 3 aciertos normalizados/brutos, sin fallos. Combinado con las 47 anteriores intactas: 50/50 válidas, 47 principales normalizadas (94 %), 46 brutas, parada=null, huellasIguales=true. La señal automática combinada camposInventados=1 es la histórica del caso 11 ya explicada por el auditor; no se recalifica. Los nuevos dan 0 señales automáticas, pendientes de revisión humana.

Informe y líneas literales PUERTA_FASE2_IA_COMBINADA / CASO_NUEVO: inteligencia/INFORME-CONTINUACION-V6-2026-12-10.md. Artefacto 16360306061 descargado, ZIP SHA-256 aadebd0c89299c3c461cd39face3a4af9314b24a9801cddebab2c9dbdf07f20b. Arnés posterior de fase-2 48458045339 success; Vercel dpl_2yxJAr2EVsL4ij9gknouDFQ6wG9W READY en gru1. Aceptación literal de voz registrada en el acta. Se entrega consulta S-1 y se DETIENE conforme al encargo; A2 y el cierre los decide el auditor. No se modifica 19 %, no se pide aprobar fase 2 y no se crea fase-3. No se vuelve a consultar ni a cambiar solicitudes. Vuelta atrás solo documental; preservar corrida y solicitudes intactas.


**10-dic-2026 · Autorizaciones de cierre recibidas; P1 verificado.** La propietaria escribió en el chat las tres frases requeridas: «Autorizo integrar claude/cierre-fase2 en fase-2», «Autorizo completar el examen oficial V6 en los casos pendientes» y «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada». La aceptación de voz es independiente y queda agregada al acta, sin modificar la propuesta del auditor ni exigir otra tanda.

Antes de cualquier cambio, fase-2 y claude/cierre-fase2 ya coincidían exactamente en 86a7d31, descendiente de 9fa6ccf; no se realizó fusión ni se repitió la integración ya lograda. CI del objetivo: arnés 48456229049 success y navegador 48456229100 success, además del arnés del auditor 48454555887 success; Vercel success. El objetivo P1 queda comprobado. P2 autorizado: crear una sola solicitud de continuación para ids 48,49,50, original 48411639223, continuacionPrevia=null, en commit propio tras arnés. No se toca la solicitud oficial anterior ni se reconsultan respuestas válidas. No se acredita A2, no se modifica 19 % ni se cierra fase 2. Vuelta atrás: adenda documental; nunca borrar/restaurar disparadores para repetir una evaluación.


**10-dic-2026 · Dictamen del auditor sobre V6 y plan de cierre de fase 2.** Fase 2 **no cerrada todavía**. A2 V6 quedó incompleto por una falla del servicio (47/50; casos 48, 49 y 50 sin respuesta). La señal `camposInventados=1` es un error de clasificación del caso 11, no una invención: 0 invenciones reales en 47; los fallos de precisión son los casos 1, 11 y 14, con 44 aciertos contados. Camino: completar **solo** los 3 casos pendientes con V6 congelada (flujo `continuacion-v6-oficial.yml`, inerte sin solicitud; a lo sumo 6 solicitudes, $0).
- **Frases que necesita la propietaria:** «Autorizo integrar claude/cierre-fase2 en fase-2» y «Autorizo completar el examen oficial V6 en los casos pendientes».
- **A1:** texto aceptado (5,2 s). Voz numéricamente cumplida (6,3 s); falta la aceptación de la condición «frase de 5 s»: «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada».
- **No hubo llamadas a Gemini.** El artefacto se leyó por la run de solo lectura 48452923312. Arnés local 474/474 (4 pruebas nuevas, sin proveedor).
- **Avance:** 19 %, sin cambios. El hito 2.5 (23 %) llega con «apruebo la fase 2».
- **Documentos:** [dictamen](../inteligencia/DICTAMEN-V6-2026-12-10.md), [plan de cierre](PLAN-CIERRE-FASE-2.md), [acta](ACTA-PUERTA-FASE-2.md).
- **Vuelta atrás:** revertir el commit de esta rama. Nunca tocar `evals/solicitud-v6-oficial.json`.

**9-dic-2026 · A1, voz física recibida y expediente de cierre consolidado.** Tres imágenes aportadas por la propietaria muestran «Medición: + → guardado»: 8,0 / 6,3 / 5,1 s, en orden de envío; mediana 6,3 s, dentro de la meta <=8 s. Se conservan todos los intentos sin copiar imágenes, nombres, textos dictados ni avatares. La duración individual del habla (aproximadamente 5 s en el protocolo) y la versión exacta no son verificables solo por las imágenes del recibo; no se inventan. Compatible con MEDICION-2-9 v2.1; piloto comprobado feac9c1 (remo 1.14), gru1. No pedir otra tanda física por defecto: las modalidades de texto y voz ya tienen evidencia y el teclado fue confirmado. Texto de segundo plano, segunda tanda: mediana 5,2 s, aceptación expresa de la propietaria conservada como excepción individual, sin cambiar la meta histórica <=5 s. T-frío: mediana informativa 7,5 s. El primer intento sin línea de medición sigue registrado como dato ausente, sin sustitución.

Revisión de cambios de Claude: feac9c1 y 6dea961 en fase-2; dictado compartido useDictado, + abre hoja, micrófono inicia, avión envía, basurero cancela, sin mantener presionado. No se reinicia el cronómetro al enviar: los controles de la grabadora tienen etiquetas distintas de Capturar; el origen voz llega al recibo. CI feac9c1: arnés 48412619988 success y recorrido 48412620007 success. MEDICION-2-9 actualizado por Claude a v2.1. La documentación de auditoría V7.8.2 encontrada en otra rama es del 28-nov y no constituye dictamen del examen V6 del 9-dic. No se encontró una respuesta nueva a S-1 sobre el run 48411639223 en las ramas Claude revisadas.

A2 NO acreditado: el examen V6 ya fue autorizado y ejecutado; 47/50 válidas, 44 principales normalizadas, camposInventados=1 automático pendiente de revisión, parada timeout en caso 48; no repetirlo. Se incorpora sin pérdida el informe de ejecutor/examen-oficial-v6 a esta rama basada en fase-2 vigente, conservando los cambios de audio. Bloqueo restante: dictamen del auditor sobre la alerta y la cobertura incompleta de V6, consolidación de A1 (incluida aceptación expresa de texto y condiciones de voz), acta A3 revisada y luego aprobación de fase 2. No corresponde pedir nuevas autorizaciones de V6 ni nuevas pruebas físicas sin un motivo concreto del auditor. Avance acreditado 19 %; hito 2.5 llevaría a 23 % cuando se cierre íntegramente. Solo documentación: no Gemini, cambios de código, migraciones ni producción. Vuelta atrás: revertir esta adenda, preservando originales y solicitud oficial intacta.


**9-dic-2026 · A2 V6 ejecutado una vez, NO acreditado.** Autorización recibida en el chat; solicitud 4985dea integrada por avance rápido tras arnés verde 48411426334. Run oficial 48411639223 failure: 47/50 válidas, 44 principales normalizadas, 43 brutas, comparador camposInventados=1 pendiente de revisión humana. Parada cobertura_incompleta:timeout en caso 48; 49 solicitudes, un 503 y un timeout, 2 casos no ejecutados. Artefacto 16339046186 recuperado y ZIP verificado por SHA-256. No se relanza, no se cambia V6 ni el corpus, no se modifican las pruebas ni el estándar. Informe inteligencia/INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md; consulta S-1 en CONSULTAS-AUDITOR.md. Arnés local e interno CI 470/470; el job oficial en rojo se conserva como evidencia y no se intenta reparar alterando el evaluador. Texto 5,2 s aceptado por la propietaria; teclado físico confirmado; voz espera modificación de grabadora por otra vía. Avance acreditado 19 %; fase 2 sigue abierta. Informe posterior en rama independiente, sin nueva integración de resultados pendientes de revisión. Reversión solo documental; nunca borrar/restaurar la solicitud para repetir.


**9-dic-2026 · Confirmación física de teclado y aceptación de texto.** La propietaria confirma que tocar + abre inmediatamente el teclado, alineado y con todo a la vista. Acepta expresamente la mediana observada de 5,2 s para esta prueba de texto y no solicita nuevas repeticiones. Se conserva el valor real y la meta histórica de 5 s: aceptación de la propietaria, no cumplimiento numérico de <=5 s ni modificación general del estándar. Se incorpora al expediente S-1 para el acta; no equivale a aprobar toda la fase 2.

La propietaria se refiere al «examen B6»; el contexto apunta a V6. El flujo exige la frase exacta «Autorizo el examen oficial V6», pendiente de confirmación. No se crea solicitud ni se llama a Gemini. Preparación verificada: corpus blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6, prompt V6 blob 865b9191dbeff277e47a6730d5d48c6a3accc086; solicitud V6 ausente.

La captura de audio está siendo modificada por otra vía para usar el patrón del laboratorio. No se modifica aquí ni se pide medir antes de que esté publicada y probada. Requisito de revisión: cronómetro desde el gesto inicial hasta el recibo, sin reiniciarlo al segundo toque para enviar; conservar origen voz y su línea de medición. La escucha actual de pointerdown sobre Capturar exige comprobar ese punto si se reutiliza el mismo botón para enviar. Conservar guardado local, permisos, texto original y cancelación; verificar con voz sintética sin Gemini antes de tres mediciones físicas. El guion anterior de mantener presionado aún no describe la modalidad nueva. Avance acreditado 19 % sin cambios; pendientes voz, V6, revisión del acta y aprobación de fase 2. Registro exclusivamente técnico. Vuelta atrás: revertir esta nota, conservando mediciones anteriores.


**9-dic-2026 · Segunda tanda confirmada en segundo plano.** La propietaria confirma la modalidad de las tres imágenes adicionales. En orden de envío: total/app/escritura (s) = 5,4/2,7/2,7; 4,7/2/2,7; 5,2/2,5/2,6. Mediana descriptiva total 5,2 s: 0,2 s sobre la meta de 5 s. Una de tres cumple individualmente. Se conserva la primera tanda completa con su dato ausente; no se sustituyen ni seleccionan intentos. Segunda imagen: contenido distinto de la frase fija; causa no comprobada, no se transcribe el contenido familiar. No acredita V3 ni cierre de A1. S-1 sigue pendiente, ahora con esta evidencia adicional; no pedir nuevas tandas de texto hasta dictamen. Tres V3 y confirmación de teclado pendientes. A2 V6 requiere autorización específica; puede prepararse en paralelo sin cambiar la meta de texto. Avance acreditado 19 % sin cambios. Solo registro documental, sin Gemini ni cambios de aplicación.


**9-dic-2026 · A1 físico, texto recibido parcialmente.** Se conservan seis intentos declarados (3 segundo plano, 3 cierre completo) en fases/ACTA-PUERTA-FASE-2.md. Imagen 1 sin línea Medición; segundo plano imágenes 2/3: total 6,2/6,2 s, app 3/3,6 s, escritura 3,2/2,6 s. Cierre completo: 6/7,5/7,7 s (mediana informativa 7,5 s). 6/9 intentos realizados, 5/9 con valores legibles; no es aprobación. S-1 registrada: texto sobre meta en ambos registros visibles; no se atribuye el exceso al servidor o a la escritura ni se repite/cambia sin dictamen. Pendientes: 3 V3, primer dato ausente si existe evidencia adicional, confirmación de teclado, A2 V6 y revisión del acta. Avance acreditado 19 % sin cambios. Solo documentación; ninguna llamada a Gemini ni cambio de app. Vuelta atrás: revertir registro, preservar evidencia original.


**9-dic-2026 · Vía D · Accesos y captura de pruebas, remo 1.13.** Solicitud de la propietaria: entrada al laboratorio desde la app, captura visible con teclado y cronómetro activable sin enlaces. Perfil (avatar superior derecho) muestra arriba «Laboratorio de remo» solo para cuentas invitadas, con el cerrojo existente del servidor; debajo, «Cronómetro de pruebas» con activar/desactivar, estado accesible y preferencia local. El control elimina `medir` de la URL al cambiarlo para evitar reactivación por un enlace anterior. Para ocultar los controles y deshabilitar la medición en la entrega final: `MOSTRAR_PRUEBAS_CAPTURA=false` en `src/lib/version.ts`; no se modifica el protocolo ni se guardan tiempos. La hoja inferior escucha resize/scroll de visualViewport, ajusta altura y borde inferior al espacio sobre el teclado y compacta el campo a 52 px cuando este reduce el área visible. Conserva el foco sincrónico del primer toque, el resorte, Escape y retorno del foco (guía 4.0 §§6, 7.1, 7.11, 7.13, 7.33, 9.4 y 12).

Evidencia: arnés 470/470, 57 archivos; build aprobado; captura completa local aprobada, incluidos cuatro tamaños/temas y cronómetro. El recorrido autenticado, catálogo y marca pasan tras atender el rechazo esperado de ViewTransition.ready al cancelar una animación (sin alterar pruebas). La comprobación local de instalación se detiene en Chromium 151 por in-incognito; no se debilita la aserción: la CI usa Chromium fijado por Playwright 1.51.0. Se añaden comprobaciones de acceso desde Perfil, persistencia del interruptor, apagado frente a ?medir=1 y geometría de teclado simulada con offset, a 360/390 px en claro/oscuro, sin debilitar las aserciones anteriores. NO VERIFICADO: teclado Safari/PWA en iPhone físico (repetir F1 y apertura/cierre de captura en el teléfono). Código a8b9ad7 integrado en fase-2 por avance rápido autorizado. CI de la rama: arnés 48278362891 success y recorrido completo 48278362897 success (también ambos verdes para d60f27a: 48277997903 y 48277998077). Vercel del piloto dpl_CuvVCnEd5vNgHWovF91ne5VMPwDd READY, región gru1 y alias habitual. La CI posterior del piloto se conserva en runs 48278782536 (arnés) y 48278782601 (recorrido); comprobar sus conclusiones en GitHub. Invitación y captura local final, incluido cronómetro y geometría de teclado, aprobadas. Las aserciones históricas de cookie y de instalación se conservan. No se consulta Gemini ni se modifica información familiar real. Se parte del piloto verde 88ca9a2 en rama independiente; el ensayo emulado anterior y su consulta S-5 siguen conservados en ejecutor/ensayo-a1-emulado, sin integrar ni modificar sus pruebas. Avance acreditado 19 %; A1 físico y A2 V6 pendientes. Vuelta atrás: revertir esta entrega, conservando capturas y protocolo.


**7-dic-2026 (Chile) · A1 medición 2.9 no aprobada.** iPhone 13, remo 1.7. T 8/9/12 s, mediana 9 (meta ≤5); V1 26/15/30 s, mediana 26 (meta ≤8); V2 30/21/17 s, mediana 21 (meta ≤8). Observación literal: «La mayor espera está en la interpretación». S-1 registrada; no repetir ni modificar captura hasta dictamen. Avance 19 % sin cambios. C2 CI roja por anticopia caso 14 (420/421; runs 47961450938 y 47961450895); corregir por vía independiente sin leer frases oficiales ni alterar prueba. Sin Gemini. Vuelta atrás: revertir registro documental; conservar evidencia original.


**8-dic · C2 V7.7: corpus sintético de 30 casos (20 sin fecha y 10 con fecha explícita), controles de hora y prueba anticopia de cinco palabras normalizadas. Sin Gemini, sin cambio de validador ni corpus oficial; CI pendiente de verificar. Reversión: revertir el commit C2. Avance acreditado sin cambios: 19 %. Próximo C3 tras CI verde; A1 espera 9 tiempos y A2 autorización de integración.**


**4-dic · 2.2, 2.3, 2.7 y 2.9.** Si llega otra captura mientras se sincroniza, se solicita otra pasada serial sin esperar 30 s. La vista de emergencia revalida cuenta y familia al guardar; el contexto ambiguo queda como borrador sin destino. El arnés simula también caída del origen con red del navegador encendida y no envía ese borrador hasta confirmación. [Guion de iPhone](GUIA-PRUEBA-FASE-2-IPHONE.md). Sin cambios de OAuth, Supabase, laboratorio o Gemini. Reversión: revertir esta revisión, conservar IndexedDB y volver a publicar la versión pública anterior del worker.

**Entrada única y laboratorio:** portada animada compartida por `/` y `/entrar`; Google directo, sesión válida a Cuenta, invitaciones y errores preservados. Texto «Ayúdanos a entrenar la IA de remo», marca en minúsculas y aviso de nombres externos retirado del tutorial y captura; se mantiene la instrucción de órdenes inventadas. Sin cambios de OAuth, datos, IA ni producción. Pruebas de navegador actualizadas; ejecución y verificación física pendientes. Reversión: revertir el commit de esta revisión.

## Revisión de marca Remo 4.0
**Oleaje de bienvenida:** tres capas del Anexo C, aro al fondo y bote sincronizado, sin usar el estado familiar.

**Portada del piloto:** vista previa de enlaces, icono instalable y oleaje suave continuo. [Ver alcance, restricciones y comprobaciones](../marca/APLICACION-REMO-4.md#portada-para-compartir-y-movimiento-de-horizonte).


Esta entrega adapta lo ya implementado; no cambia el estado de captura ni habilita IA o fases nuevas. [Alcance, comprobaciones y vuelta atrás](../marca/APLICACION-REMO-4.md).

**3-dic-2026 · L2-R1 hecho y ruta corta a prueba real propuesta.** La línea de compuertas (rama `r3-4-offline`, DICTAMEN-R34b) se cerró: el riesgo 7.4(a) pasa a la revisión humana. L2-R1 opción A (aprobada): el resultado de la captura muestra «Para …» o «Sin persona asignada» en cada tarea (prueba en rojo efdcf71 → código 56799f3; arnés 305/305 en local y en CI). Por ahora no cambia nada visible, porque la captura manual no asigna persona; se verá al conectar el intérprete. [RUTA-PRUEBA-REAL](fases/RUTA-PRUEBA-REAL.md): conectar el intérprete a la vista previa solo para la propietaria y con frases inventadas. **Espera «Apruebo la ruta de prueba real».** Vuelta atrás: revertir 56799f3 y efdcf71. Nota: el estado de la inteligencia está en `r3-4-offline` (docs/AHORA.md de esa rama); esta rama no lo tenía.

## 2.1 · Migración 0005

Preparada a partir de la fase 1 autorizada; rama fase-2. 0003 del prompt ya está ocupada por sesiones, 0004 por familias; 0005 agrega responsabilidades, tareas, capturas y trabajos_ia. Todas las referencias a objetos familiares usan FK compuesta (familia_id,id). RLS sin políticas, solo servicio. El RPC guardar_captura es SECURITY INVOKER, comprueba pertenencia activa, guarda texto original y tarea sin clasificar atómicamente, e impide duplicación por reenvío del mismo UUID. No encola IA sin consentimiento. La referencia a ficha de pago queda pendiente de la tabla de fase posterior. Estados técnicos de trabajo: pendiente/reservado/aplicado/fallido; no se usa aún el modelo. Las consultas antes/después y prueba transaccional sin datos reales se encuentran en supabase/verificaciones. Aplicada el 26-nov (20261126030716), RPC solo servicio, prueba transaccional con rollback aprobada.

Siguiente: 2.2. No declarar fase 2 aprobada sin cumplir 2.9 y las metas del prompt maestro.

## 2.2–2.3 · Captura texto y cola local

Guardado atómico de original y tarea sin clasificar; acción valida cookie y cuenta esperada y RPC comprueba pertenencia activa. La cola IndexedDB solo retiene capturas pendientes, separadas por cuenta/familia; reintento al volver conexión, al abrir y cada 30 s. No se elimina hasta confirmación. No es cifrado frente a acceso local al dispositivo. En caso de fallo de IndexedDB, se intenta el servidor sin borrar texto si falla. Capturar en el marco de todas las pantallas, foco de campo al abrir; no se pide otro dato. No se promete recarga offline/PWA todavía. Falta validar en navegador y teléfono. Vuelta atrás: revertir código y conservar capturas guardadas y cola.

## 2.4 · Contrato y reglas puras

Zod 4.6.7 ya estaba en el lock como dependencia indirecta de desarrollo; se declara explícitamente como dependencia de ejecución, exigida por 6.2. Contrato estricto, fechas válidas, nombres exactos y únicos, notas sin clasificar, baja confianza por revisar, propuestas sin asignación directa, dos intentos máximos. Las pruebas no llaman a IA. El plan resultante aún no se escribe en BD: la persistencia atómica de propuestas (tabla programada en 4.1) y actividad (5.2 exige registro desde fase 2) requiere resolver esa dependencia del plan. NO VERIFICADO: precisión o invención de datos del modelo; se medirá con evals y Gemini. No se envían datos personales.

## 2.5 · Corpus sintético

50 frases y resultados esperados en evals/captura-cl.json; fecha y familia sintéticas. Recuentos de categorías y validación Zod comprobables en CI. El primer caso obligatorio cuenta en múltiples y pagos; el segundo es control sin plazo, de modo que las 50 frases cumplen los recuentos. No se han medido aciertos de Gemini.

## 2.7 · Resultado manual, editar y deshacer

Migración 0006 aplicada 20261126031155; función solo servicio, prueba transaccional de edición, revisión obsoleta, rechazo cuenta ajena, conservación original y descarte aprobada. Tarjeta del último envío confirmado, también tras reconectar; editar en hoja, deshacer descarta tarea sin borrar captura original. Solo autor activo y revisión vigente; no altera tareas interpretadas. Prueba de navegador pendiente. No se interpreta ni escribe propuestas mientras IA no habilitada.


### Dictado y evaluación (avance)
- 2.8: puerto de voz y vibración, Web Speech es-CL, pulsación 400 ms, deslizamiento horizontal >44 px cancela, soltar confirma y conserva texto si falla. Sin envío a Gemini ni audio al servidor de norka. El proveedor de reconocimiento del navegador puede procesar voz fuera del dispositivo; no asumir local. iPhone/Safari y tiempos reales pendientes.
- 2.6: `npm run eval` solo usa las 50 frases sintéticas versionadas y exige activación, clave y modelo en entorno privado. No se ejecutó sin credenciales. No se conecta con datos reales. Términos Gemini gratuito prohíben enviar información personal/confidencial/sensible: https://ai.google.dev/gemini-api/terms . Se requiere una decisión de privacidad y presupuesto antes de activar IA familiar.
- 2.4: interpretación pura no persistida; existe dependencia de tablas propuestas (4.1) y actividad. No se crean asignaciones ni propuestas simuladas.
- 2.9: medir en teléfono 10 capturas manuales desde pulsación hasta confirmación persistente (meta <=5 s); 10 dictados de frase de 5 s desde pulsación hasta confirmación (meta <=8 s), registrar red, dispositivo, fallos y mediana/máximo; evaluación de 50 casos >=90%, revisión de títulos y datos inventados =0. Aún sin medición física.

## 26-nov · Preparación sin clave y sin cambios de producción

- El propietario pospone rotar y almacenar la clave de Gemini hasta disponer de computador; no se utiliza la clave previamente compartida. Revocar esa clave y crear otra exclusiva de evaluación sin facturación; almacenar solo en GitHub Actions como GEMINI_API_KEY. No colocarla en Vercel ni copiarla al chat.
- Migración 0007 preparada en rama fase-2; **NO aplicada a producción**. Incluye propuestas (alta sin asignar a otro integrante), actividad interna sin texto, consentimiento individual nulo por defecto, reserva de trabajo con revisión, dos intentos, persistencia atómica, conservación del original y protección ante edición concurrente. La respuesta de una propuesta y sus avisos siguen en fase 4. Las nuevas tablas son prerrequisitos de 5.2/6.2/9.2, no avance formal de fase 4. El consentimiento no autoriza por sí solo el envío a un proveedor cuya modalidad no cumpla privacidad.
- Nuevo puerto y caso de uso de procesamiento, probado con sustitutos; no se activa desde ninguna pantalla. Falta adaptador de cola de producción, pantalla de consentimiento, política de privacidad del proveedor y tarjeta multiresultado. El arnés inicial 275ff86 detectó columna ambigua; se corrigió en 3cd070d. CI SQL aislado: https://github.com/valdivix-coder/norka/actions/runs/45830996056. Arnés de núcleo: https://github.com/valdivix-coder/norka/actions/runs/45830995992. No declarar éxito hasta confirmar conclusión.
- Evaluación sintética preparada en .github/workflows/evaluacion-gemini.yml: push únicamente en fase-2 al archivo evals/solicitud.json (no creado aún), sin PR externos ni ejecución automática con cambios normales; requiere secreto nuevo y proyecto sin facturación. La ejecución deja artefacto JSON de las frases ficticias y contabiliza aciertos, campos no sustentados por las expectativas, fallos y casos no procesados. Revisión manual de títulos/montos obligatoria; una discrepancia estructural no certifica por sí sola invención. El flujo no usa datos de Supabase. NO EJECUTADA.
- Modelo previsto gemini-3.8-flash según catálogo oficial; cuota/acceso de la cuenta NO VERIFICADOS. Ver https://ai.google.dev/gemini-api/docs/models y https://ai.google.dev/gemini-api/docs/rate-limits. Los servicios gratuitos no admiten datos personales, sensibles o confidenciales; https://ai.google.dev/gemini-api/terms. No activar interpretación real hasta resolver modalidad y restricciones (incluido acceso exclusivo de adultos). No se activa facturación.
- Fase 3: solo preparación documental en docs/fases/PREPARACION-FASE-3.md. Puerta de 13.2 todavía no cumplida; no fusionar fase 2 ni crear fase 3 funcional.

**Evidencia confirmada:** revisión 3cd070d: 145/145 pruebas del arnés mínimo aprobadas (https://github.com/valdivix-coder/norka/actions/runs/45830995992); PostgreSQL 17 aislado aplicó migraciones 0001–0007 y pasó las pruebas transaccionales 0005/0006/0007 (https://github.com/valdivix-coder/norka/actions/runs/45830996056). Incluye dos intentos, reserva previa, conservación del original, no asignación automática, revocación de consentimiento, conflicto de revisión, RLS e idempotencia. 0007 NO aplicada a Supabase de producción. Las pruebas no llamaron a Gemini. No se certifica aún el arnés completo de la última revisión, los 50 casos reales ni las metas físicas.

## 26-nov · Aplicación autorizada de 0007 en Supabase

El propietario autorizó expresamente aplicar 0007 con el conector, como excepción puntual a la regla de aplicación manual. Se comprobó que las tablas y la migración no existían, que la cola existía y que el SQL coincidía exactamente con la revisión 3cd070d aprobada en PostgreSQL aislado. Aplicada correctamente: `20261126145358` (0007_interpretacion), 11:53 Chile. Consultas posteriores: actividad y propuestas con RLS=true, 0 políticas, anon/authenticated sin acceso, service_role con permisos; cuatro funciones SECURITY INVOKER con EXECUTE solo del servidor; trigger captura_registro_interno habilitado. Prueba 0007_prueba.sql ejecutada sin errores dentro de BEGIN/ROLLBACK; sin registros sintéticos persistidos. Asesor de seguridad: INFO RLS sin políticas deliberado por arquitectura §9.2; WARN de protección de contraseñas filtradas, revisar antes de habilitar entrada con contraseña, fuera de alcance actual. No se habilitó Gemini ni se reinterpretaron capturas previas. No se cambió la configuración de autenticación. No fusionar fase 2 aún.

Arnés mínimo 145/145 y SQL aislado aprobados en 3cd070d; recorrido completo del código ab3be8c también aprobado (https://github.com/valdivix-coder/norka/actions/runs/45830947208); el cambio posterior 3cd070d solo corrige SQL. Pendientes: rotación de clave compartida y secreto GitHub Actions, evaluación sintética, política de privacidad para uso real, adaptador acotado de cola, consentimiento visible, resultado múltiple y deshacer, pruebas de voz/tiempos reales y aprobación fase 2. No requiere que el propietario repita ninguna migración hasta 0007. La fase 3 permanece en preparación documental.

## 26-nov · Evaluación y modelos preferidos

El propietario confirma revocación de clave anterior y secreto GEMINI_API_KEY guardado. Primera corrida 45845412670 (3.8 Flash): 7/50 intentados, 0 respuestas válidas, errores 503/429 y sin salida válida; 43 no ejecutados. No es medición de precisión. Se configura por instrucción del propietario 4 Hydrogen → 3.8 Flash → 3.5 Flash-Lite (identificadores oficiales, https://ai.google.dev/gemini-api/docs/pricing, 26-nov). Respaldo solo en evaluación sintética, límites por modelo: un intento por caso/modelo, suspende 429/404 en la corrida, 401/403 no rota, máximo 20 s por solicitud, sin facturación activada, no se puede verificar plan de cuenta desde GitHub. Se registra modelo usado por caso. Adaptador REST de cola familiar acotada implementado pero desconectado de Gemini; pruebas nuevas. No enviar datos reales al nivel gratuito. Pendiente evaluación de cadena y UI de consentimiento/multiresultado; no fusionar ni aprobar fase 2. Vuelta atrás: revertir commits de adaptadores y flujo; no cambiar esquema.

**Evidencia de esta revisión:** 152/152 pruebas del arnés mínimo en 9a7204b: https://github.com/valdivix-coder/norka/actions/runs/45845811205. Segunda evaluación sintética activada en 0ed13e2: https://github.com/valdivix-coder/norka/actions/runs/45845833051; en ejecución al registrar. No se conocen aún resultados de Hydrogen ni cuotas de este proyecto. La primera corrida falló por disponibilidad, no por evaluación de aciertos. Se amplía timeout global del test para corridas futuras (50 casos × hasta 3 solicitudes × 20 s); no se relanza automáticamente la ejecución vigente. No se usa Gemini para capturas familiares, no se cambia Supabase, no se configura clave en Vercel ni se fusiona main. No afirmar cierre de 2.6/2.9. 

## 26-nov · Gemma 4 como respaldo adicional

Por confirmación del propietario, orden de evaluación sintética: gemini-4-hydrogen → gemini-3.8-flash → gemini-3.5-flash-lite → gemma-4-26b-a4b-it. Se elige Gemma 4 26B A4B por su arquitectura con 4B parámetros activos; disponibilidad oficial en https://gemma.ai/deployment/gemini-api/ y acceso gratuito en https://ai.google.dev/gemini-api/docs/pricing. Cuotas efectivas del proyecto NO VERIFICADAS (https://aistudio.google.com/rate-limit). Gemma utiliza instrucción de JSON en texto y thinkingLevel minimal; acepta JSON completo o bloque único, omite partes thought, conserva validación Zod. Cuatro intentos máximos por caso en evaluación, uno por modelo; no cambia la regla de dos intentos del trabajo familiar. El límite de tiempo de la evaluación aumenta a 80 min (50 × 4 × 20 s máximo teórico 4000 s más preparación). No se relanza evaluación anterior ni se activa uso familiar real. Pruebas unitarias adicionales; sin nueva clave, migración, facturación ni fusión. Reversión: revertir commit.

## Diagnóstico individual del 26-nov

Run 45849037460: una frase sintética por modelo con contrato explícito. Hydrogen HTTP 503 (15.609 ms), Flash 3.8 HTTP 503 (2.790 ms), Flash-Lite 3.5 respuesta válida (3.589 ms), Gemma 4 timeout (20.001 ms). Se confirma acceso al menos a Lite; no es medición de precisión. 155/155 pruebas en e96c359. Fuentes: https://ai.google.dev/gemini-api/docs/generate-content/structured-output y https://github.com/valdivix-coder/norka/actions/runs/45849037460. Se optimiza prompt a partir de reglas §6.2, sin incluir respuestas esperadas, y se incorpora suspensión por dos fallos consecutivos durante un lote sintético, pausa de 2 s entre frases y diagnóstico por intento. Se activa tercera evaluación autorizada con 4 modelos; sin activar facturación, sin datos reales, no asumir cuotas o plan. No se ha completado el cierre. Reversión: revertir commits de adaptador/evaluación; sin cambios de producción.

## 2.6/2.7 · Interfaz preparada, sin activar IA familiar

Se extrae tarjeta ResultadoCaptura reutilizable para una o varias filas (tarea, responsabilidad o propuesta, detalle y Por revisar); se conecta la captura manual existente sin cambiar persistencia. La edición de cada fila conserva identidad por id. Se añade hoja ConsentimientoCaptura con opciones explícitas para cuando exista una modalidad autorizada; en ajustes de perfil se muestra actualmente desactivada y explica que no se envían capturas a Gemini. No se registra una aceptación ficticia ni se pide consentimiento para un proveedor incompatible con los términos. Guía gráfica 6.1–6.4, 7.1/7.2/7.11, 11.1–11.2; reutiliza tokens y componentes existentes, sin nuevas APIs de Next ni dependencias. NO VERIFICADO: flujo multiresultado de extremo a extremo (la edición/deshacer de la interpretación aún requiere persistencia). Reversión: revertir este commit, sin cambios en Supabase. 

## 26-nov · Incidencia al entrar a Capturar

El propietario informa texto de fase anterior. Verificado: producción norka-kappa.vercel.app sigue en fase 1 (75f8600), mientras preview fase-2 tiene captura real en /familia/{id}/hoy y la portada llevaba prioritariamente a /muestra/pantallas/hoy. El origen OAuth de fase-2 está configurado al alias estable de esa rama. NO VERIFICADO: URL exacta que abrió el propietario ni callback real de su sesión. Corrección: portada prioriza /cuenta (sesión existente o Google), muestra secundaria; hoja de muestra explica diferencia y ofrece entrar con cuenta sin campo ficticio. Mensajes centralizados y componentes/tokens existentes, sin modificar captura real ni datos. Se agrega prueba de entrada principal y retorno desde muestra a familia real antes de las pruebas de captura. Enlace para propietario: https://norka-git-fase-2-neuralia1.vercel.app/cuenta . Si Google vuelve al dominio de producción, revisar Redirect URLs en Supabase; no cambiar Site URL ni cookies ni desactivar protección. No fusionar main hasta puerta fase 2. Vuelta atrás: revertir este commit. CI pendiente.

## 26-nov · Retorno de Google y estado confirmado

La captura de pantalla del propietario confirma host final norka-kappa.vercel.app (producción fase 1). La corrección fc2993f está READY en alias https://norka-git-fase-2-neuralia1.vercel.app/; arnés completo y 156/156 pruebas aprobadas (https://github.com/valdivix-coder/norka/actions/runs/45849784386). Verificación HTTP autenticada de Vercel a /api/entrar/google: 307 hacia Supabase Auth con redirect_to exactamente https://norka-git-fase-2-neuralia1.vercel.app/api/entrar/retorno, sin cambio a producción desde código de preview. El retorno real de Google al host equivocado apunta a la lista Redirect URLs de Supabase; NO VERIFICADO su contenido, conector no ofrece edición de Auth config y consultas de logs no concluyentes. El propietario debe añadir URL exacta anterior en https://supabase.com/dashboard/project/yplhlooidqzqhrjbwrdp/auth/url-configuration, sin cambiar Site URL ni eliminar entradas, y abrir https://norka-git-fase-2-neuralia1.vercel.app/cuenta en Safari. No se modifica producción ni se desactiva protección Vercel ni se crea familia. Verificar el callback de sesión real con propietario.

Diagnóstico IA run 45849037460: Lite respuesta válida; Hydrogen/Flash HTTP 503; Gemma timeout. Tercera evaluación run 45849355850: 41/50 intentadas, 38 válidas (37 Lite, 1 Flash), 5 coincidencias exactas de campos (10% del corpus), 33 discordancias, 3 fallos, 9 sin ejecutar, 23 campos no coincidentes con valores esperados. El último conteo no prueba por sí solo invención; revisar títulos, montos y contexto. Meta §12 no cumplida. No repetir corrida sin diagnóstico de discrepancias y cuota. No activar IA familiar ni fusionar fase 2. Interfaz de consentimiento informativa y tarjeta multiresultado preparada, persistencia edición/deshacer múltiple y consentimiento efectivo aún pendientes. La prueba física del propietario sigue pendiente. No hay migración nueva ni secreto pendiente.

## 26-nov · Retroalimentación iPhone y corrección 2.7

Propietario confirmó acceso OAuth tras agregar Redirect URL, guardado escrito, dictado con pulsación y cancelación lateral. NO VERIFICADO aún: tiempos, transcripción en vivo, vibración y sincronización offline física. Incidencias: aviso fijo y sin acciones visibles en tareas previas. Causa de código: aviso sin temporizador y lista Por revisar de solo lectura; acciones solo en último resultado efímero. Se agrega temporizador 5 s (guía §7.12) no intercepta toques, controles Editar/Eliminar en filas propias pendientes incluso tras recarga, confirmación de eliminar y persistencia por RPC existente 0006 con autor/revisión y descarte lógico, sin borrar original. No mostrar controles en capturas ajenas ni interpretadas; la comprobación de servidor sigue intacta. Prueba adicional de edición/eliminación tras recarga y desaparición del aviso, más aislamiento del autor. No hay cambios de migración ni datos existentes. Pendiente CI y validación iPhone. Reversión: revertir commit, conservar datos.

## 26-nov · Segunda revisión física 2.7

Confirmado por propietario: eliminar tarea, aviso se desvanece, transcripción en vivo. Edición real falla al guardar (captura de pantalla), deshacer no visible. 0006_prueba.sql repetida contra Supabase y aprobada con rollback; no se identificó causa exacta de la sesión. Se normaliza revisión bigint, distingue conflicto/no editable/sesión/red, no sobreescribe cambios concurrentes, registra solo categoría técnica; se mueve Deshacer al comienzo de tarjeta y añade acceso en la última captura propia de Por revisar incluso después de recargar (confirmación de descarte). No se altera esquema ni se accede a capturas reales. Pruebas unitarias y de navegador adicionales. Pendientes físicos: editar, deshacer, cancelación sin guardado, offline, tiempos y vibración si disponible. No fusionar fase 2; IA aún no cumple meta. Revertir commit para volver atrás.

## 26-nov · 2.3: recarga sin conexión en iPhone

Propietario aprueba 11/12 pruebas físicas: acceso, texto, voz, transcripción, eliminar, edición, deshacer, cancelación sin crear tarea, aviso, metas de tiempo de texto y voz (autoinforme, sin segundos exactos). Único fallo físico pendiente: Safari muestra error al cortar red. Causa de código: IndexedDB ya conserva la cola pero no existía service worker para navegación/recarga sin red. Se incorpora SW que cachea únicamente recursos públicos de una vista mínima, nunca HTML autenticado, RSC, APIs ni respuestas privadas; navegación familiar usa red y, solo si falla, presenta formulario de texto local. Contexto por pestaña de familia/cuenta previamente autenticada (sin token), plazo conservador 24 h; si no existe, se pide conectar. Cola existente conserva la captura y sincroniza al volver a la vista autenticada, nunca envía con cuenta distinta. Guía 4, 5, 6.1, 7.2, 7.12 y 10.8; fuentes locales y tokens reutilizados; sin dependencias/migraciones/facturación. Voz offline NO VERIFICADA (depende del navegador). No se garantiza arranque en nueva pestaña o tras purga de datos iOS; requiere una visita online previa y misma pestaña. Pruebas automáticas de recarga, aislamiento, sincronización y no duplicados pendientes. Vuelta atrás: retirar SW y limpiar exclusivamente caché pública versionada; conservar IndexedDB. No fusionar fase 2: metas IA y multiresultado pendientes.

## 26-nov · Segunda corrección de recarga offline

Propietario confirma que reaparece el error nativo en el navegador integrado. CI 45869427153 también falla al buscar encabezado Sin conexión tras recarga pese a controlador presente; no se aprueba corrección anterior. Se amplía cobertura a /, /cuenta, /entrar y familia, se fuerza consulta de red no-store con timeout 4,5 s y salida local en error/5xx; respuesta HTML nueva conserva URL, recursos absolutos, fuentes opcionales. Se verifica explícitamente controlador y recursos públicos v2 mediante MessageChannel antes de mostrar estado preparado. No cachear autenticación ni datos privados. La entrada offline usa contexto de misma pestaña y retorna a familia online. Se incorpora public/** al disparador CI. No afirmar compatibilidad iPhone hasta prueba física; navegador integrado puede tener almacenamiento aislado. No garantía si iOS borra datos o usuario nunca visitó online. Pruebas pendientes, no fusionar. Reversión: nueva versión SW que elimina exclusivamente su caché pública, mantener IndexedDB.

## 26-nov · Tercera revisión física offline

CI v2 45871085439 y mínimo 45871085437 aprobados, pero iPhone muestra vista Sin conexión sin campo de captura. Confirmado en código: si sessionStorage pierde contexto o ruta no coincide, oculta el formulario. No comprobado qué evento de iOS reconstruye Hoy. V3 conserva destino mínimo en localStorage además de sesión de pestaña, elimina contexto al salir (incluidas otras pestañas), no guarda credenciales ni HTML privado, valida familia de ruta. Si falta contexto o está vencido, permite escribir borrador local sin destino; no se transmite hasta que una persona autenticada lo revise y elija Guardar en esta familia. Movimiento atómico IndexedDB, mantiene UUID, servidor valida sesión y membresía, ninguna asignación automática sin contexto. Navegación interna con red cortada se bloquea para evitar solicitar rutas al servidor, captura sigue disponible. Prueba reproduce pérdida de sessionStorage y después de ambos almacenamientos, exige captura local y ausencia de envío antes de confirmación. No garantiza iOS cuando borra todo el almacenamiento. Sin dependencias ni migraciones; no tocar producción. Reversión: conservar IndexedDB y retirar worker mediante versión posterior. Pendiente CI y prueba física. No fusionar fase 2.

## 26-nov · Validación física v3

Propietario aprueba acceso a Capturar al desconectarse, escritura/guardado local y persistencia tras recarga (3/4 verificaciones offline). Sincronización sin duplicados pendiente de prueba física, no informada como fallo. Arnés mínimo y recorrido completo de d9b1e13 aprobados (https://github.com/valdivix-coder/norka/actions/runs/45873225694 y https://github.com/valdivix-coder/norka/actions/runs/45873225615), incluidas pérdida de contexto, recuperación, adopción explícita de borrador sin destino y sincronización sin duplicados en navegador aislado. Para confirmar en iPhone: reconectar en la misma cuenta/familia; verificar Por revisar y, si hay borrador sin destino, Revisar borradores → Guardar en esta familia; recargar y comprobar una sola tarea por captura. No es necesario repetir las otras pruebas físicas. Mantener fase 2 abierta hasta sincronización física, privacidad, multiresultado y metas de IA. Cambio documental, sin código ni datos.

## 26-nov · Aprobación física final de captura offline

El propietario confirma expresamente: «APROBADA. Sincronización sin duplicados». Queda cerrada la tarea 2.3: 4/4 comprobaciones físicas offline aprobadas y 12/12 comprobaciones del listado de captura aprobadas. Evidencia técnica: revisión d9b1e13, 160/160 pruebas, arnés completo y recorrido offline sin duplicados (https://github.com/valdivix-coder/norka/actions/runs/45873225615). Metas de tiempo aprobadas por autoinforme, sin tiempos exactos registrados; vibración y reconocimiento de voz sin red no verificados. No requiere más pruebas del listado actual ni cambios de configuración del propietario. No equivale a aprobación de toda la fase 2: quedan 2.4 (reglas completas), 2.6 (evaluación y privacidad), 2.7 (multiresultado persistente), 2.8 (vibración no verificada) y 2.9 (evidencia completa y metas IA). No fusionar ni iniciar formalmente fase 3 hasta cumplir puerta y aprobación expresa. Cambio documental; no altera código, base de datos ni producción.

## Revisión de precisión y autorización de avance · 26-nov

El propietario autoriza continuar y fusionar lo que corresponda, sin consultas redundantes. Se mantiene la puerta objetiva §12/13.2: no fusionar una fase incompleta. Artefacto 15133141782 de la evaluación anterior analizado: 38 salidas válidas, 5 coincidencias exactas de 50; confusión repetida entre ejecutor y persona a cargo, ámbito de pagos, tareas de crianza cotidiana y recurrencia. Se corrige prompt con reglas generales y ejemplos ajenos al corpus; lista cerrada de nombres, ámbito y destinatario. No se cambian las 50 frases ni expectativas. Se añade métrica específica de persona/ámbito/plazo exigida por §12, sin retirar el criterio estricto previo ni el contador conservador de discrepancias. No se certifica cero invenciones sin revisión de títulos y montos. Se solicita cuarta evaluación sintética con cuatro modelos; no se transmiten datos familiares ni se activa facturación. Pendientes privacidad y multiresultado. No se inicia formalmente fase 3 todavía.

## 2.7 · Persistencia de resultados múltiples (preparación)

0008 preparada sin aplicar: RPC atómico restringido al servidor, autor de captura y familia, revisiones de cada objeto y propuesta. Edición de títulos y deshacer conjunto solo mientras no haya ejecución/titular/respuesta de otra persona; descarta tareas, archiva responsabilidades, retira exclusivamente propuestas todavía sin respuesta, conserva el original y registro interno. Prueba sintética de conflicto con rollback, aislamiento, revisión, retirada y conservación. Pendiente CI, integración con tarjeta y autorización de aplicación según §9.2.10; no modifica producción. Reversión: no llamar al RPC, no borrar datos.

## 26-nov · Verificaciones y límite de cierre

Cuarta evaluación 45884544064: 17/50 procesadas, 14 válidas (Lite), 6 aciertos exactos y de meta (12% del corpus), 8 discordancias, 3 fallos, 33 sin ejecutar, 5 campos no coincidentes con expectativas. NO cumple meta 90%/0; no interpretar como precisión representativa de todos los casos. Arnés mínimo 161/161 (45884545307) y completo (45884544071) de d20203f aprobados. SQL 0008 aislado 45884688374 aprobado, migración NO aplicada. Se añade contrato Zod y adaptador REST para gestionar resultados interpretados, sin conectarlo a pantalla ni a proveedor. Pendientes: completar integración, revisar casos con persona a cargo nula/recurrencia, definir política de uso real, evaluar. Términos oficiales de Gemini vigentes 23-mar-2026 (https://ai.google.dev/gemini-api/terms): nivel gratuito no admite información personal/confidencial/sensible; consentimiento no levanta restricción. No se habilita facturación ni se transmite información familiar. Alternativa sin costo: procesamiento local no generativo, sujeto a autorización de cambio del criterio §6.2/12, o modalidad de proveedor compatible expresamente aprobada. No fusionar ni iniciar formalmente fase 3 con puerta incumplida. Sin nuevos permisos ni datos de producción.

## 26-nov · Prompt 5.0 y diagnóstico de precisión

Propietario pide mantener las metas y evaluar antes de autorizar fase 3; considera pago, NO lo autoriza aún. Artefacto 15147944378 inspeccionado: 14 salidas válidas, errores concretos en casos 1,3,5,7,8,9,12,14 (beneficiario heredado o supuesto, notas clasificadas, propagación de fecha/hora, compras vs Hogar/Crianza). Se extrae prompt versionado 5.0 con nueve ejemplos completos de otra familia ficticia y reglas de prioridad, sin usar expectativas del corpus oficial. Gemini recibe systemInstruction separado de datos; Gemma conserva instrucción de texto. Diagnóstico agrupado de hasta 5 frases por solicitud (10 solicitudes exitosas para 50), exclusivamente sintético, valida IDs y preserva salida bruta junto a normalizada. No equivale a evaluación individual de producción: npm run eval por defecto mantiene tamaño 1; workflow manual permite 1 o 5, push dispara diagnóstico agrupado. No se cambian casos, expectativas ni umbrales, se añade contador conservador bruto. No certificar cero invenciones sin revisar títulos y montos. Sin datos reales, sin activar facturación, sin fusionar fase 2. Reversión: revertir commit. La evaluación de aceptación individual deberá completarse tras disponibilidad suficiente.

## 26-nov · Medición fiable y preparación de presupuesto

Arnés mínimo del prompt 5.0: 166/166 (45891159913); Vercel ec7c30a READY. Se añade distinción explícita entre una respuesta HTTP 429 y el hecho de que todos los modelos ya estén suspendidos, para no contabilizar como intentadas frases que nunca se enviaron. Se registra número real de solicitudes y tokens declarados por Google en respuestas válidas, sin textos ni secretos en la telemetría; las llamadas fallidas pueden consumir tokens y no se estiman como costo cero. Métricas de salida bruta separadas de normalizadas, sin alterar umbrales. La corrida 45891159871 se inició con la revisión ec7c30a, antes de estos cambios, por lo que su artefacto no contiene medición nueva de tokens. No se relanza automáticamente, no se activa facturación. Mantener evaluación individual como aceptación y diagnóstico agrupado como herramienta exploratoria.

## 26-nov · Informe de evaluación 5 y próximos refuerzos

Diagnóstico agrupado v5.0 (ec7c30a): 50/50 respuestas válidas, 41/50 (82%) en persona/ámbito/plazo, 39/50 (78%) en coincidencia estructural completa; 11 casos discrepantes, 8 campos brutos y normalizados discrepantes del oráculo. Run https://github.com/valdivix-coder/norka/actions/runs/45891159871, artefacto 15152500001. Las 50 respuestas provienen de Flash-Lite 3.5: 10 solicitudes válidas de cinco frases, 2 HTTP 503 de Hydrogen, 2 timeouts de Flash 3.8 (14 solicitudes en total), Gemma no utilizado. No equivale a evaluación individual ni certificación de cero invenciones. Arnés mínimo y completo a1ccf16: 168/168, https://github.com/valdivix-coder/norka/actions/runs/45891397156 y https://github.com/valdivix-coder/norka/actions/runs/45891397251.

Análisis de las 11 diferencias: caso 1 beneficiario implícito de cuota escolar; 5/44 clasificación de notas ambiguas (nota sin acción debe quedar sin campos); 7/8 propagación de plazo a otra acción; 18/22 intervalos explícitos de semanas/días codificados como cada_n; 19 mantenimiento de botiquín doméstico, 28/50 útiles escolares clasificados en Compras o Salud en vez de ámbito esperado; 46 mascota Bruno desconocida sustituida por Toby. Los 8 campos discrepantes no son ocho invenciones confirmadas: incluye errores de clasificación y omite asignaciones a acción equivocada cuando el valor está presente en otra acción. Auditoría semántica por elemento y monto/título pendiente. Caso de uso actual además convierte responsabilidad sin persona/ámbito a tarea y elimina hora sin fecha; resolver compatibilidad con §6.2 y esquema sin perder la recurrencia ni la hora original. 

Propuesta siguiente (NO implementada en esta revisión): prompt 6.0 compacto con reglas de precedencia y contraejemplos de desarrollo independientes; evidencia textual por acción en contrato interno experimental, calendario y normalización deterministas, validación semántica y correspondencia uno a uno de acciones en evaluación, revisión de títulos/montos, corpus adicional ciego y evaluación individual oficial intacta. No modificar expectativas ni umbrales. No enviar datos reales al nivel gratuito; eventual facturación requiere aprobación explícita y revisión de condiciones, acceso de menores, consentimiento, minimización y límite de gasto. Mantener la jerarquía de modelos solicitada; para comparación controlada, ensayar cada modelo por separado. Fase 3 no iniciada. Cambio exclusivamente documental.

## 26-nov · Candidato v6 autorizado

Se implementa prompt 6.0 y revisión determinista conservadora (nombres y unidades de recurrencia), auditoría uno a uno de acciones, métricas raw/normalizadas. Documentos en docs/inteligencia/ (maestro, contrato, protocolo, handoff, historial, informe). Se conserva corpus oficial, pruebas y umbrales. No se conecta IA real ni se aplica 0008. Calendario completo, evidencia por acción, auditoría semántica de montos, corpus adicional y evaluación individual pendientes. Evaluación agrupada disparada; verificar CI y actualizar informe. Reversión: revertir commit. Fase 3 no iniciada.

## Preparación de v7 sin modificar la evaluación v6 en curso

Se añade un calendario civil puro, sin reloj ni zona horaria implícitos, para expresiones temporales AISLADAS, con pruebas de bisiestos, fin de mes, cambio de año y rechazo de entradas ambiguas. No está conectado todavía al adaptador v6: resolver alcance por acción y convención de día de semana antes de usar en producción; no recalcular la evaluación v6 con una revisión posterior. Se añade corpus de desarrollo de 50 frases ficticias adicionales (evals/desarrollo-cl-v6.json), con etiquetas de referencia para revisión; las 50 oficiales permanecen intactas. El corpus nuevo no es ciego, no se ejecuta contra Gemini en esta intervención ni sustituye evaluación oficial. Validación de contrato y unicidad en arnés. Evaluación independiente de generalización pendiente, congelar candidato y encargarla por separado.

## Resultado medido · evaluación v6.0 (26-nov-2026)

Revisión evaluada 3030411, ejecución https://github.com/valdivix-coder/norka/actions/runs/45903011378, artefacto 15157160206. Diagnóstico agrupado de 5 frases por solicitud: 50/50 válidas, 48/50 (96%) precisión principal y estructural, tanto bruta como normalizada; 2 casos discordantes, 0 fallos por caso, 0 sin ejecutar. Mejora frente a v5 agrupada: +14 puntos porcentuales principal (82→96), +18 estructural (78→96). Todas las salidas válidas de ambas corridas provienen de Flash-Lite 3.5; el ensayo no es repetición controlada ni evaluación individual. No hubo ajustes de posprocesamiento en esta corrida: la mejora observada está en la salida del modelo. Se conserva el corpus oficial, blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6.

Errores restantes (verificados en salida bruta y normalizada): caso 8, “El sábado a las nueve llevar al Toby al veterinario y limpiar el patio de la casa”: plazo 2026-11-28 copiado a la limpieza pese a que la segunda acción independiente no lo tiene según el oráculo. Caso 24, “Que Pablo compre la comida del Toby mañana”: Compras en lugar de Mascotas; propuesta, beneficiario, destinatario y fecha correctos. El contador anterior marca 1 campo discrepante porque no distingue fechas compartidas entre acciones; el auditor nuevo detecta los dos. La primera discrepancia es una atribución temporal no respaldada según la convención de evaluación; la segunda es clasificación, no invención de un hecho. El test de aceptación falla y no se certifica cero invenciones. Revisión de los 50 títulos: se conserva el monto explícito de 15000 pesos (caso 36) y no se observan otros montos añadidos en los títulos; no equivale a certificación integral ni a una auditoría independiente. No se han evaluado negación, autocorrección ni homónimos en una corrida nueva.

13 solicitudes a proveedor: 10 válidas Lite y tres fallidas (Hydrogen 429; Flash 503 y timeout 45s). Lite: 29.010 tokens entrada, 5.506 salida, razonamiento reportado 0 (solo respuestas válidas), latencias de las diez respuestas agrupadas 1,314–2,629 s, mediana 1,557 s. No extrapolar a latencia individual ni costo total; llamadas fallidas sin medición. No se activó facturación. Gemma no fue utilizado. Arnés mínimo de la revisión 3030411 aprobado, 175/175, run 45903011433. Calendario civil y 50 casos de desarrollo en 6bda445 son posteriores a la revisión evaluada y no influyen en el 96%; validar CI por separado. 

Prioridad v7: diseñar alcance temporal por segmento, no por frase global; evidencia literal delimitada por acción (contrato interno opcional, traducción a §6.2); resolver calendario solo cuando se conoce la expresión exacta y el alcance; priorizar finalidad especializada de compra para mascotas sobre Compras, salvo pago/vencimiento; usar contraejemplos nuevos sin copiar el examen. Compactar instrucciones (v6 consume ~2900 tokens de entrada por lote de cinco); comparar v6-v7 con mismo modelo y configuración. No sumar nuevas llamadas sin hipótesis; examen individual obligatorio con cuotas suficientes. Privacidad, consentimiento, esquema para recurrencia sin beneficiario y multiresultado siguen pendientes de integración. Fase 3 no iniciada; no fusionar.


## Retoma · verificación de V6 y preparación de V7 (26-nov-2026)

Se contrastaron los registros originales de GitHub Actions: revisión 3030411, diagnóstico agrupado 45903011378, 50/50 válidas, 48/50 principal y estructural, 2 discrepancias por acción tanto brutas como normalizadas, aserción de cero discrepancias inventadas fallida (1 según contador previo). No certificar aceptación. Revisión posterior 6bda445: arnés 180/180 (45903154726) y recorrido completo aprobado (45903154594); revisión documental 9d9b63c: arnés 180/180, 21 archivos de prueba (45903297968). El calendario y corpus nuevo no se probaron contra Gemini; no confundir arnés con generalización.

Se congela V6 operativa en 3030411 como referencia de comparación y 9d9b63c como paquete documental de partida. Próxima tarea: entregar el encargo V7 al especialista en prompts, revisar su propuesta y solo entonces integrar un candidato versionado que preserve V6. No se ejecutaron solicitudes nuevas, no se cambiaron expectativas ni producción. Sin facturación, datos familiares, migraciones ni fusión. El propietario ya autorizó iterar dentro de fase 2; no requiere intervención técnica ahora. Reversión de este registro: revertir el commit documental.


## V7.0 · Auditoría independiente — punto de parada

Paquete de cinco documentos recibido en 78a37c6, V6 y corpus oficial intactos. Pruebas reproducidas en CI aislado: https://github.com/valdivix-coder/norka/actions/runs/45913820767 (69/69, 72/72, 20/22 mutaciones detectadas, oficial/desarrollo 50/50, contrato 50/50). Contraejemplo adicional confirmado en rojo: «mañana a las 09:30» produce 09:00, clase inequívoca. PUNTO DE PARADA: no integrar ni llamar a Gemini. Ver docs/inteligencia/AUDITORIA-RECEPCION-V7.md para hallazgos, decisiones y reversión. Esperar respuesta del propietario para corregir prototipo sin editar originales. V6 sigue operativa, fase 2 abierta.


## V7.0 corregida y V7.1 del encargo · integración experimental

El propietario aprobó corregir la copia sin alterar cinco originales ni V6. Auditoría aislada https://github.com/valdivix-coder/norka/actions/runs/45916109626 aprobada: 69/69, 72/72, 20/22, 50/50 oficial y desarrollo, 50/50 contrato, 12 grupos independientes y horario 09:30 correcto. Se incorpora candidato exclusivamente sintético con selector V6 por defecto, contrato interno y tres capas; no se activa proveedor familiar ni se llama a Gemini en esta revisión. Arnés mínimo/completo pendientes de confirmar. No congelar candidato hasta ambos verdes. Los límites de inferencia semántica y privacidad real siguen pendientes. Reversión: revertir commit de integración, o usar selector 6.0; no hay migración.


## V7.1 y V7.2 · candidato congelado y evaluación individual solicitada

Candidato 7.0 corregido, revisión c5c8378a: arnés mínimo https://github.com/valdivix-coder/norka/actions/runs/45916370142 y completo https://github.com/valdivix-coder/norka/actions/runs/45916370070 aprobados. Horarios HH:MM, meridiano, horas alternativas y JSON bruto preservado. V6 predeterminada y corpus oficial intactos. Congelación SHA-256 en docs/inteligencia/CONGELACION-V7.json; no cambiar candidato durante A/B. Arnés A/B f3061539: 195/195 (23 archivos), cinco pruebas simuladas aprobadas: alternancia, ritmo, 429, 503, regresión y fallo de esquema: https://github.com/valdivix-coder/norka/actions/runs/45916508438. Evaluación individual solicitada con modelo fijo Lite, semilla 20261126, separación mínima 4.5 s, sin respaldos. NO VERIFICADO: cuota vigente, exactitud V7, generalización, auditoría manual, costo real y cobertura. No declarar cero invenciones. Se conservan decisiones D-xx de manera versionada y pendientes de aprobación específica para uso real; no todas tienen controles de configuración independientes. D-03 sin tipo en examen; clasificación dudosa se abstiene, posible regresión que deberá probarse. Sin datos reales, facturación, migraciones ni fusión; reversión mediante selector 6.0. No iniciar lote si la evaluación individual se detiene.


A/B individual V7 detenido en caso 6 (run 45916614102): 6/50 válidas por brazo, 44 no ejecutadas por brazo; V6 4/6 bruta y 5/6 normalizada, V7 3/6 bruta y 5/6 normalizada. Regresión bruta de fecha corregida por validador; invención de beneficiario en caso 3 en ambas brutas, corregida en ambas normalizadas. Mantener V6 por defecto y esperar autorización para candidato V7.1. Evidencia y auditoría parcial en docs/inteligencia/INFORME-EVALUACION-V7.md. Sin nuevas llamadas ni modificaciones del candidato, sin cierre de fase 2.


## Traspaso autorizado · nueva iteración 7.1

El propietario aprueba optimizar el candidato a partir del A/B parcial y encarga la ejecución a un modelo de razonamiento avanzado. Fuente de verdad para la tarea siguiente: docs/inteligencia/ENCARGO-OPTIMIZACION-V7.1.md (A–F). Handoff actualizado; ZIP sintético 15162493127 verificado y resultados contrastados. V6 y V7.0 congeladas, V6 por defecto. No se ha escrito código nuevo de 7.1 ni realizado llamadas adicionales en este traspaso. Estado previo V7.0: 3 etapas completas, 6/50 pares de evaluación y auditoría parcial; no aprobado. El nuevo encargo A–F está definido, ejecución pendiente (0/6). El modelo receptor debe documentar resultado y próximo paso en TRASPASO-V7.1.md. Reversión del traspaso: revertir commit documental; no afecta producción, datos, contrato ni main.


## 27-nov-2026 · Candidato 7.1 ejecutado: punto de parada

Encargo A–F ejecutado por el modelo receptor. 7.1 = reglas V6 compactadas + decisiones explícitas `persona_base` y `alcance` + protecciones de 7.0, sin `evidencia` literal (salida −16 a −28 % frente a 7.0). Archivos nuevos, V6 y V7.0 intactas, selector 6.0 | 7.0 | 7.1 con 6.0 por defecto. Desarrollo real (49 frases nuevas): 7.1 superior a V6. Congelado en `6deaaac`; A/B individual oficial detenido en el caso 1 (regresión de beneficiario contextual en ambas capas; 1/50 pares; run 45924281334). Se midió no determinismo de V6 entre corridas con temperatura 0. Arnés 233/233, completo en CI aprobado. Detalle: [INFORME-EVALUACION-V7.1.md](../inteligencia/INFORME-EVALUACION-V7.1.md) y [TRASPASO-V7.1.md](../inteligencia/TRASPASO-V7.1.md). Sin datos reales, facturación, migraciones ni fusión. Fase 2 abierta.


## V7.2 · ejecución autorizada

D-19: repetir una vez ambos brazos ante regresión ordinaria; detener y conservar primera muestra y diagnóstico, incluso si no se reproduce. No se repite ante alerta de invención o empeoramiento del validador. D-03: tipos explícitos opcionales únicamente en contexto de desarrollo sintético separado; examen oficial y payload V6 intactos. D-04: mismo día sin «próximo» o fecha explícita → fecha null y baja, conservar hora inequívoca. Próximo explícito +7. V7.2 en archivos nuevos, V6 predeterminada, V7.0 y V7.1 congeladas. Beneficiario contextual: recuperar vínculo escolar o financiero de persona nombrada sin inferir por catálogo. Ocho pruebas nuevas; primera revisión 6368e211 detectó fallo D04, corregido en 979e8ef3 sin modificar intención. Arnés 241/241, 26 archivos, run 45928130490 aprobado; arnés completo run 45928130458 pendiente al registrar. Se solicita diagnóstico dirigido de 12 casos (10 nuevos + 2 de resistencia previos), no aceptación. NO VERIFICADO: precisión real 7.2, cuota, generalización, tipos D03 con proveedor. No congelar ni solicitar examen oficial hasta comprobar desarrollo, ambos arneses y huellas; parar ante alerta o fallo según criterios. Reversión: seleccionar 6.0; no hay cambios de producción, migración, facturación, secretos ni main.


## V7.2 · Resultado de desarrollo y propuesta de laboratorio sintético

Run 45928250323 completó 12/12 pares: V6 8/12 bruta y normalizada; V7.2 9/12 bruta y 10/12 normalizada. Regresión El hogar sin ancla en compra genérica (38); error compartido en 29. D04 recupera fecha null/hora 09:30, pero planInterpretacion descarta la hora sin fecha. Entrada +10,11%, mediana +18,6%, salida +66,0%, Por revisar 33,3% vs 21,1%. No congelar para aceptación ni lanzar más solicitudes hasta resolver/autorizar siguiente paso. Arnés completo 45928130458 aprobado; ZIP original verificado. Ver docs/inteligencia/INFORME-EVALUACION-V7.2.md para detalle y propuesta de laboratorio. V6 referencia; IA de datos reales sigue deshabilitada. Sin main ni cambios técnicos.


## Traspaso V7.3 + laboratorio sintético

El propietario solicita que un modelo avanzado optimice la siguiente candidata primero y construya después el laboratorio. Encargo detallado: docs/inteligencia/ENCARGO-V7.3-LABORATORIO.md; handoff actualizado. Base 594c98a. Primera entrega A–E y segunda L1–L5, ejecución 0/5 cada una. Sin código nuevo ni llamadas a Gemini en este traspaso. V7.2 desarrollo 12/12 pares, 83,3% vs 66,7% V6 normalizada; no aceptación por regresión de atribución hogar. Laboratorio solo replay sintético, aislado, sin BD ni proveedor, privado o local, deshabilitado por defecto. No utilizar para eludir puntos de parada ni habilitar IA familiar. Reversión: revertir commit documental. Retomar desde A con evidencia y gates originales.


## 27-nov-2026 · V7.3: punto de parada

**27-nov-2026 · V7.3: PUNTO DE PARADA.** 7.3 congelada en `266549c`. Desarrollo real (22 frases nuevas): normalizada V6 13/22, 7.2 14/22, 7.3 21/22; hogar FP 7→0; entrada +6,0 %. Replay sin proveedor sobre 61 salidas reales: validador 7.3 55/61 frente a 53/61 de 7.2. A/B oficial (run 45995259777) detenido en el caso 3 por una alerta de invención del **control V6** (3/50 pares). Arnés 260/260. Esperar al propietario: D-21 (alerta del control), autorización del laboratorio independiente y decisión sobre 7.4. Traspaso: [TRASPASO-V7.3-LABORATORIO.md](../inteligencia/TRASPASO-V7.3-LABORATORIO.md). Sin datos reales, facturación, migraciones ni fusión.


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

## Remo 4.0 · retorno del acceso y pantalla Hoy

Se reproduce a partir de las capturas el salto de un despliegue temporal a producción; no se reutiliza el código de Google entre sitios. Reutilizar el alias de fase 2 ya configurado ([entrada](https://norka-git-fase-2-neuralia1.vercel.app/entrar)) para validar la marca y el laboratorio. [Evidencia y límites](../marca/APLICACION-REMO-4.md). No cambia la puerta de aceptación de fase 2.

## Remo 4.0 · instalación y comprobante de evaluación

[Enlace estable de instalación y evidencia](../marca/APLICACION-REMO-4.md#instalación-en-pantalla-de-inicio-y-cierre-del-laboratorio). El cambio de nombre afecta la etiqueta instalada, no los datos, el inicio de sesión, las reglas del laboratorio ni la puerta de fase 2.

## Remo 4.0 · bienvenida, cabecera e invitación

[Diseño y excepciones acotadas](../marca/APLICACION-REMO-4.md#bienvenida-y-acceso-al-piloto). Solo cambia la presentación y el acceso visible tras iniciar sesión. El acceso real al laboratorio sigue restringido a invitados; no cambia la puerta de fase.


**4-dic-2026 · L-5 parcial y entrada §9.7.** Motor de agrupación por versión/modelo y panel privado por cuenta y familia (últimas 30 órdenes), diferencias por habilidad, fidelidad y esfuerzo; añade registro de tipo, recurrencia y clasificación de pago. Sin inferir origen, gravedad o nivel si faltan datos. Entrada con secuencia casco/horizonte/vela y letras/acentos, reducción de movimiento y oleaje posterior; compactación de escritorio sin recortar contenido. Sin cambios de prompt, Gemini, BD o main. Pendiente CI, navegador físico, métricas de gravedad/tiempo/origen y experimento L-6. Reversión: revertir este commit.


## Auditoría estratégica L5/L6 · 7-dic-2026

Uso real: 7 evaluaciones en total, 0 fieles; el bloqueo es uso y autorizaciones, no instrumentación. Corregido sesgo «Por definir» y nivel por versión (a5209c3, arnés 404/404, CI 47872776368/47872801175). Alias de fase-2 sirve d54445d, fuera de la historia de fase-2. Integración PR #10 → fase-2 preparada con árbol idéntico al validado (b32a85d, CI 47872782835/47872806319); publicarla requiere autorización. 4/30, 15 %. Informe: `docs/inteligencia/AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md`. Vuelta atrás: revertir a5209c3; la integración no está publicada.


## Integración PR #10 y ruta a fase 3 · 7-dic-2026

fase-2 = b32a85d por avance rápido; Vercel dpl_96wKQqFB7B4pp9gJ8se515AvVhwF READY y alias del piloto en b32a85d; PR #10 marcado fusionado. Rama claude/ruta-fase3 (84a9b14, arnés 47878379955 y navegador 47878384723 verdes, 408/408): fidelidad sin sesgo «Por definir», nivel por versión, «Confirmar las N», «¿Faltó alguna acción?» y gravedad de un toque, y CONGELACION-V7.5.json, que faltaba para el examen oficial. Se integra después de la prueba física, con autorización. Ruta: 19 % = prueba física; 23 % (26 % con 1.3) = examen oficial autorizado + decisión sobre su puerta automática + «apruebo la fase 2»; fase 3 = mismo evento. Detalle: `docs/inteligencia/RUTA-19-23-FASE-3.md`. Vuelta atrás: en Vercel, «Promote» del despliegue anterior (dpl_699J6Ao6uWrXju3MzSZ66FxatkVF) o revert de la fusión en fase-2; la rama claude/ruta-fase3 no está integrada.


## Grabadora por voz · 7-dic-2026

Botón a la derecha; la onda de amplitud real avanza hacia la izquierda (también en Safari, con medidor paralelo protegido); cancelar = deslizar ≥ 96 px a la izquierda; latido del botón; háptica de 10 ms al iniciar, terminar y cruzar el umbral (iPhone con Safari 18+ mediante interruptor nativo, NO VERIFICADO en cada modelo); una sola sesión de reconocimiento a la vez. Verificado en iPhone 13 emulado. Rama claude/ruta-fase3 (22b1106; CI arnés 47882233656 y navegador 47882241014 verdes); no integrada. La caída de Safari reportada («se volvió a cargar la página…») no se reprodujo aquí: NO VERIFICADO; se agregaron protecciones. Vuelta atrás: revertir los commits 7fff0c1 y siguientes en la rama; fase-2 no cambió.


## remo v1.1 en fase-2 · 7-dic-2026

Integrado en fase-2 por autorización (avance rápido): grabadora estilo mensajería (onda real, cancelar a la izquierda, háptica), «Confirmar las N», «¿Faltó alguna acción?», gravedad de un toque, fidelidad sin «Por definir», nivel por versión y congelación V7.5. PWA: https://norka-git-fase-2-neuralia1.vercel.app/entrar. Avance 4/30 = 15 %. Siguiente: prueba física (`docs/fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md`) → 19 %. Ejecutor: `docs/inteligencia/ENCARGO-EJECUTOR-RUTA-23.md`. Vuelta atrás: «Promote» en Vercel del despliegue dpl_96wKQqFB7B4pp9gJ8se515AvVhwF (b32a85d) o revert en fase-2.


## remo v1.2 · dictado iPhone · 7-dic-2026

Causa: el medidor paralelo de v1.1 abría un segundo acceso al micrófono que en iPhone deja sin audio al reconocimiento (onda plana, sin texto). Ahora el micrófono tiene un solo consumidor; la onda se mueve con la voz reconocida; los errores muestran su código. La vibración al iniciar no es posible en web iPhone. Informe: `docs/fases/INFORME-DICTADO-IPHONE.md`. Prueba: F2 en Safari y en la app instalada. Vuelta atrás: «Promote» del despliegue anterior en Vercel.


## remo v1.3 · grabadora de un toque y «Interpretar» sin red · 7-dic-2026

**Prueba física (segunda ronda de la propietaria):** F1, F2 y F3 OK (F2 y F3 en v1.2, con el gesto de mantener presionado y deslizar). F4: en modo avión se probó «Interpretar» del laboratorio y apareció la pantalla genérica de Next.js en inglés («This page couldn't load»).

**Causa:** sin red, la acción de servidor `interpretar` lanza una excepción en el navegador. Nadie la atrapaba y la aplicación no tenía `error.tsx`, así que Next.js mostraba su propia pantalla.

**Corrección:**
- Franja «Sin conexión» (guía §7.36).
- `interpretar` comprueba la red antes de llamar y atrapa la excepción, con el mensaje «Sin conexión. Tu orden quedó escrita aquí…». El texto no se pierde.
- `src/app/error.tsx` y `src/app/global-error.tsx` con `PantallaError`: una tarjeta con ícono de aviso en color de error, mensaje y salida, «Reintentar» e «Ir al inicio» (§7.36), con variante «Sin conexión».

**Grabadora de un toque (pedido de la propietaria):**
- Un toque empieza a grabar: vibración de 10 ms (§9.5), tono «voz-inicio» (§9.6), botón violeta con latido, ícono avión de papel, onda y transcripción en vivo.
- Otro toque envía, con vibración y tono «voz-fin», y vuelve al micrófono.
- La ✕ descarta (§9.3: todo gesto tiene botón).
- Se elimina mantener presionado y deslizar.
- Al ser un toque («click»), en iPhone con iOS 18+ la vibración ahora sí puede ocurrir **al iniciar y al terminar**: el toque cuenta como activación del usuario, a diferencia de presionar. Sigue NO VERIFICADO en cada modelo.
- Íconos: trazo de 2 px sobre círculo relleno (verde lima en reposo, violeta grabando). Se descartó el relleno completo del glifo porque la guía §8.1 fija íconos de trazo sin relleno.

**Evidencia:**
- Arnés 413/413 y lint limpio.
- `tests/navegador/cierre-remo.py` aprobado localmente: toque/enviar/✕, denegación, e «Interpretar» sin red con mensaje y texto intacto.
- iPhone 13 emulado: 29 barras de onda grabando y texto «pagar el furgón el jueves» tras enviar.

**Pendiente:**
- Repaso de 1 minuto de F2 y F3 en v1.3.
- F4 de nuevo (captura de familia en modo avión) y F5–F8.

**Vuelta atrás:** «Promote» en Vercel del despliegue de dbf78b6 (v1.2), o revert en fase-2.


## remo v1.4 · transición suave del botón de voz · 7-dic-2026

**Observación de la propietaria (capturas en iPhone):** al tocar el micrófono, el botón bajaba una línea y el cambio de lima a violeta era brusco.

**Causas:**
- La indicación pasaba de una a dos líneas.
- La línea de estado («Escuchando…»), vacía en reposo, ocupaba un espacio de la grilla que desaparecía al grabar.
- El color cambiaba en 120 ms.

**Corrección:**
- Las dos indicaciones van superpuestas en la misma celda, con fundido.
- Los estados pasajeros se anuncian solo al lector de pantalla; los errores siguen visibles.
- El violeta (marca) crece desde el centro en 380 ms (`--mov-marca-vela`, curva ease-in-out).
- Hay un fundido cruzado con giro entre el micrófono y el avión de papel.
- El halo pasa del lima al violeta.
- El latido es del 5 % y empieza después de la transición.
- Con movimiento reducido, solo un fundido.

**Evidencia:**
- Arnés 413/413, lint limpio y `cierre-remo.py` aprobado.
- Medición en iPhone 13 emulado a 390 y 320 px: el centro del botón, (620, 313) y (672, 245), y la parte superior de «Interpretar», 728 y 780, son idénticos en reposo, grabando y tras enviar.
- La captura a 140 ms muestra el violeta creciendo y los íconos cruzándose.

**Vuelta atrás:** «Promote» del despliegue de 15be2f5 (v1.3).


## remo v1.5 · basurero, tirar para actualizar y háptica · 7-dic-2026

**Prueba física (propietaria, iPhone 13, app instalada, v1.4):**
- OK: F1, F2, F3, F4, F5, F6 y F8. Pendiente: F7 (VoiceOver).
- Hay sonido y la transición del botón es fluida. No se siente la vibración.

**Cambios:**
- **Basurero.** El ícono de descartar pasa a ser un basurero de trazo de 2 px (§8.1, como en WhatsApp sin relleno).
- **Tirar para actualizar** (`ActualizarTirando`, guía §9.2 y §9.7):
  - Arrastre con bloqueo de eje a los 10 px; el contenido se mueve al 50 % del dedo y se activa a los 80 px visibles.
  - El horizonte del isotipo se dibuja de izquierda a derecha en proporción al arrastre, y el ícono escala a 1,2 al cruzar el umbral.
  - Al soltar, la vela sube (380 ms, curva-marca) y el casco avanza 3 unidades y vuelve (1200 ms). Luego se busca una versión nueva del service worker y se recarga.
  - Sin giro: la guía prohíbe que la marca gire. Por eso no se usó la idea de la «o» cargando en círculo; la versión de la guía hace lo mismo con el bote.
  - Pantallas: portada, entrada, cuenta, familia y sus subpantallas, y laboratorio. Nunca con una hoja abierta, un campo con texto, una grabación o una evaluación en curso (`data-sin-actualizar`).
  - Se anula el «actualizar» del navegador (`overscroll-behavior-y: contain`).
  - Con movimiento reducido, solo un fundido.
- **Háptica iOS.** Se crea un interruptor nuevo en cada toque, oculto con `display:none` en `<head>`, y se quita enseguida, como lo hacen las bibliotecas de háptica para iOS. NO VERIFICADO en el iPhone de la propietaria.

**Evidencia:**
- Arnés 416/416, con 3 pruebas nuevas del gesto. Lint limpio y `cierre-remo.py` aprobado.
- iPhone 13 emulado con toques reales (CDP):
  - en familia y laboratorio, tirar recarga;
  - con texto en el campo no recarga y el texto se conserva;
  - capturas a mitad del arrastre, en el umbral y cargando.

**Vuelta atrás:** «Promote» del despliegue de 6faaae1 (v1.4).


## remo v1.6 · tirar para actualizar en todas las pantallas y transiciones · 7-dic-2026

**Observación de la propietaria:** en el laboratorio, al tirar hacia abajo, no aparecía el isotipo, ni con red ni sin red. Además, los cortes entre pantallas, entre los pasos del tutorial y al recargar eran bruscos.

**Causa:** `ActualizarTirando` (v1.5) no iniciaba el gesto si había texto en un campo, como en su captura («Ya Belén tiene que comprar pan para mañana»), o si `navigator.onLine` era falso. Lo hacía para no perder borradores. Con el gesto bloqueado, el navegador hacía su rebote nativo sin indicador.

**Corrección:**
- **El gesto ya no se bloquea** por texto ni por falta de red. Solo se bloquea con una hoja abierta o durante una grabación. Funciona en todas las pantallas, salvo `/muestra`.
- **Qué pasa al soltar:**
  - Sin red: no recarga, porque el service worker mostraría la pantalla de emergencia. Avisa «Sin conexión · ves lo último que se cargó».
  - Hay versión nueva (`/version` distinto de `REMO_COMPILACION`, fijado al compilar) y nada que perder: la pantalla se funde en 220 ms y recarga.
  - En los demás casos: `router.refresh()` dentro de una transición. Trae datos nuevos del servidor y conserva lo escrito y el estado.
- **Resultado visible:** «Actualizado» o «Sin conexión…» se lee 1,1 s bajo el isotipo, dentro de los 80 px, y luego el contenido vuelve con curva-salida en 320 ms.
- **Transiciones, guía §9.4:**
  - `template.tsx` en la raíz y en `/laboratorio` usa `<ViewTransition>` de React. La pantalla saliente se funde en 120 ms y la entrante sube 8 px en 220 ms tras la salida. Así no anima refrescos ni cambios internos.
  - Dentro de la familia se mantienen sus transiciones propias, por pestaña y detalle.
  - Pasos del tutorial: el saliente sale 24 px a la izquierda y el entrante llega desde la derecha, sin encimarse. Los puntos de avance cambian de color en 320 ms.
  - Carga de la página: fundido y subida de 8 px.
  - Navegación entre documentos: `@view-transition`.
  - Con movimiento reducido: fundidos de 120 ms.

**Evidencia:**
- Arnés 416/416, lint, tipos y `cierre-remo.py` aprobados.
- iPhone 13 emulado con toques reales (CDP):
  1. Laboratorio con el texto de la captura: aparece el isotipo, no recarga, conserva el texto y muestra «Actualizado».
  2. Sin red: aparece el isotipo, no recarga y avisa.
  3. Versión nueva sin borrador: recarga.
  4. Versión nueva con borrador: no recarga y conserva el texto.
  5. Tutorial: capturas a 60 y 200 ms sin textos encimados.

**NO VERIFICADO:** las transiciones en el iPhone real. Safari 18 soporta View Transitions; las clases de transición requieren Safari 18.2 o posterior. Sin soporte, la app funciona igual y no anima.

**Vuelta atrás:** «Promote» del despliegue de a56a05e (v1.5).


## remo v1.7 · pantalla sin conexión del laboratorio y hito 2.4 acreditado · 7-dic-2026

**Prueba física:** F1–F8 OK (informe de la propietaria, iPhone 13, app instalada). Hito 2.4 acreditado; avance 5/30 = 19 %. Matriz actualizada.

**Observación (captura):** actualizando sin red, Safari mostró su pantalla nativa.

**Causa y corrección:**
- `esPagina` del service worker no incluía `/laboratorio`. Se agregan `/laboratorio` y `/laboratorio/<uuid>`, y el cache pasa a `-remo4-r4`.
- La pantalla de emergencia ahora lleva el isotipo Horizonte (paths originales, animación de §9.7), la franja de §7.36 (36 px, punto de 8 px) y fundido de entrada de §9.4 (con movimiento reducido, solo fundido).

**Límite:** una vista de Safari abierta desde otra app (WhatsApp, correo) no ejecuta service workers; ahí la pantalla es la de Safari. NO VERIFICADO en el iPhone real.

**Evidencia:**
- Nueva prueba del arnés sobre `esPagina` (rutas cubiertas y no cubiertas).
- Chromium emulando iPhone 13: sin red y recargando, `/laboratorio` y `/laboratorio/<id>` se sirven desde el service worker (estado 200, «Sin conexión · remo»).
- `recorrido` y `arnes` de la CI se registran al integrar.

**Vuelta atrás:** «Promote» del despliegue de be184a9 (v1.6).


## Examen oficial V7.5 · parada D-19 · 7-dic-2026

**Autorización:** «Autorizo el examen oficial V7.5 con la puerta del protocolo». Se aplicó la puerta del protocolo (commit eff5dcd) y se publicó la solicitud (commit bd41583); el run 47947204660 duró 219 s.

**Resultado:** parada D-19, regresión reproducida en la versión 7.5, caso 18. Se evaluaron 18 de 50 casos; 32 quedaron sin ejecutar y la comparación pareada no se completó. V7.5 inventó una fecha (2026-11-28) para una recurrencia sin fecha; V6 acertó (null).

**Consecuencias:** hito 1.3 sigue pendiente, 5/30 = 19 %. No se relanza (D-38 exige autorización). El corpus oficial no se usa para ajustar el prompt.

**Pendiente de decisión:** restaurar el disparador a «desarrollo» (dispararía una corrida con Gemini) y elegir el camino: V7.6 con corpus de desarrollo, examen de V6 sola (NO VERIFICADO que el flujo lo permita), o seguir sin examen.

**Evidencia:** run 47947204660, job 147075671900, artefacto 16116343561, `docs/inteligencia/INFORME-EXAMEN-OFICIAL-V7.5-PARADA-D19.md`.


## Plan de avance a la fase 3 y encargo del ejecutor · 8-dic-2026

**Documentos nuevos:**
- `docs/PLAN-AVANCE-FASE-3.md`, con cuatro vías: A puerta de fase 2 con V6, B tareas 3.1–3.11, C candidata V7.7 en paralelo y D laboratorio;
- `docs/ENCARGO-EJECUTOR.md`, con reglas, frases de autorización, formato §14 con «Tu parte ahora» y 17 señales de consulta al auditor;
- `docs/inteligencia/CONSULTAS-AUDITOR.md`.

**Flujo nuevo `.github/workflows/evaluacion-v6-oficial.yml`** (commit bfa119c):
- examen de un solo brazo con V6 sobre las 50 frases oficiales;
- verifica la frase exacta de autorización, las huellas del corpus (8a1add2d) y de V6 (865b9191), y el arnés;
- solo se dispara con `evals/solicitud-v6-oficial.json` en `fase-2`, archivo que aún no existe;
- simulación local sin red: 50 llamadas, sin parada.

**Límites:** NO VERIFICADO si V6 cumple §12 (≥ 45/50 y 0 inventados); se sabrá con el examen autorizado. Antes faltan los tiempos F1 y F2.

**Estado:** 5/30 hitos, 19 %; la fase 3 sigue en 0/11.

**Vuelta atrás:** borrar los tres documentos y el flujo, sin efecto en la app.


## Encargo del ejecutor, revisión 2 · 8-dic-2026

**Cambios en el encargo:**
- niveles de capacidad N1, N2 y N3;
- la CI como arnés sin terminal;
- integración por la API de referencias sin forzar;
- lectura del prompt maestro por secciones;
- S-3 aclarada (el examen de V6 ya está aprobado por el auditor);
- formato compacto de la lista de control.

**Pasos y flujos:**
- A1 (`docs/fases/MEDICION-2-9.md`) y C1 (convención de recurrencias: 19/19 con `plazo_fecha` null en desarrollo) quedan hechos por el auditor.
- Los flujos `navegador-fase-1` y `sql-fase-2` ahora también corren en `fase-3`, `ejecutor/**` y `claude/**`, sin secretos ni Gemini.

**Hallazgo:** la captura de la familia no tiene grabadora propia; la voz se mide de dos formas (V1 y V2) y el auditor decide en el acta.

**Vuelta atrás:** revertir los dos disparadores y los documentos.


## Dictamen S-1 de la medición 2.9 · 8-dic-2026

- **Medición 1** (T 9 s; V1 26 s; V2 21 s): no aprobada.
- **Causa:** el recorrido de apertura (`/` → `/cuenta` → toque → Hoy) y el servidor en `iad1` con la base en `sa-east-1`. La captura por texto no espera a Gemini (guarda primero en el teléfono).
- **Voz:** la de §12 es V3, mantener presionado Capturar en la familia (§2.8), que ya existe.
- **Plan A1-bis:** M (cronómetro local), O1 (`gru1`), O2 (entrada directa), O3 (teclado al primer toque) y después `MEDICION-2-9.md` v2.
- **C2:** casos 14 y 17 reescritos por anticopia; arnés 421/421.
- **Encargo:** nunca proponer un commit en rojo; usar la fecha real.

**Vuelta atrás:** solo documentos y dos frases de desarrollo.


**8-dic-2026 · A1-bis M · remo 1.8.** Rama ejecutor/c2-recurrencias avanzada sin fusión de acc8d66 a ad3a2e8 (CI base arnés 47970188892 y recorrido 47970188891, success). Cronómetro opcional local: ?medir=1 activa remo-medir en localStorage; ?medir=0 lo apaga. Conserva en memoria inicio frío o regreso visible, Capturar/pointerdown, primera y última edición, Guardar y recibo visible. Texto desglosa total/app/escritura; voz mide pointerdown→recibo. Solo el interruptor persiste; las marcas no se incorporan a capturas, servidor ni IndexedDB. Se reutiliza el texto secundario de la guía 4.0 §§7.13, 7.33 y 12. Núcleo con controles de tramos y marcas inválidas; recorrido de captura con screenshots 390 oscuro y 360 claro, permiso de dictado simulado. Avance acreditado 19 %. Falta decidir modalidad §12 de texto, autorización del examen V6 y autorización de integración de M; no se encontró autorización permanente registrada. Reversión: revertir el commit M; apagar con ?medir=0. O1 es el paso siguiente.

Evidencia local M: `npm run arnes` → 54 archivos, 424/424 pruebas, tipos y linter aprobados; `npm run build` aprobado. `tests/navegador/captura.py` → «Captura: cinco destinos + desconexión + persistencia sin duplicados aprobadas». Nuevos controles: total/app/escritura, voz, activación persistente y apagado; capturas `medicion-390-oscuro.png` y `medicion-360-claro.png` en artefacto del recorrido. CI de aplicación ca0d326: arnés [48040224832](https://github.com/valdivix-coder/norka/actions/runs/48040224832), recorrido [48040224942](https://github.com/valdivix-coder/norka/actions/runs/48040224942). Vercel preview READY, dpl_2VvHsp4kxhomJHAMuk8iZ356Npnu, commit ca0d326; alias de rama norka-git-ejecutor-c2-recurrencias-neuralia1.vercel.app. La primera simulación omitía onstart; corregida en ca0d326 y repetida con éxito. NO VERIFICADO: cronometraje físico iPhone y metas §12. Integración pendiente de autorización.


**8-dic-2026 · A1-bis O1 · remo 1.9.** Configuración de una región Vercel, gru1 (São Paulo), y /version informa VERCEL_REGION con respaldo local, conservando compilacion y Cache-Control no-store. Documentación Vercel consultada: Hobby admite una región y la variable se entrega en ejecución. Evidencia CI y despliegue se registra al verificar. Interpretar desde gru1 requiere prueba normal de la propietaria en el laboratorio; sin llamadas del ejecutor a Gemini. Avance acreditado 19 %. Reversión: revertir este commit para retirar vercel.json y volver a la región de proyecto; ante rechazo por ubicación, aplicar S-2.

**Decisiones de la propietaria, 8-dic-2026.** «Sí, continúa con lo uno y también para las decisiones yo consideraré las recomendaciones del auditor para que puedas continuar en base a las recomendaciones siempre». Se adopta para §12 la app en segundo plano (el arranque desde cero se informa aparte), y se autoriza integrar M y O1 por avance rápido en fase-2 con arnés y navegador verdes. La autorización general de publicación e implementación permanece vigente para las entregas recomendadas. Los exámenes Gemini conservan su autorización específica pendiente. No se solicita nuevamente permiso de publicación para estos pasos.

Evidencia O1 local: 55 archivos y 426/426 pruebas; tipos, linter y compilación Next.js aprobados. Prueba de /version comprueba gru1, compilacion conservada, respaldo local y Cache-Control no-store. CI de código 65e2c00: arnés [48042818149](https://github.com/valdivix-coder/norka/actions/runs/48042818149) y navegador [48042818192](https://github.com/valdivix-coder/norka/actions/runs/48042818192). La integración requiere ambas conclusiones success. Despliegue de rama dpl_Hn9ayCUB3MHms8x89BFbjoHJwhNH configurado en gru1; la confirmación final se obtiene consultando /version del piloto. Referencia Vercel: https://vercel.com/docs/functions/configuring-functions/region y https://vercel.com/docs/environment-variables/system-environment-variables . La prueba normal de Interpretar desde gru1 queda pendiente de la propietaria antes de acreditar O1 completo; si falla por ubicación se retira vercel.json y se aplica S-2.


**8-dic-2026 · A1-bis O2 · remo 1.10.** Entrada directa desde / y /entrar con sesión válida. Una familia abre Hoy; varias usan la última visitada solo si figura entre las pertenencias activas consultadas en servidor; sin coincidencia se abre /cuenta. Las invitaciones explícitas conservan prioridad. Una acción autenticada verifica cuenta y pertenencia antes de guardar remo-ultima-familia (UUID, HttpOnly, SameSite=Lax, 180 días). Perfil conserva /cuenta. Pruebas del núcleo: 0/1/3 familias, cookie ajena/inválida, sesión ausente o cambiada; navegador verifica entrada y cookie protegida. Reversión: revertir el commit O2; una cookie residual se ignora en la versión anterior. Avance acreditado 19 %; O3 y medición física A1 v2 pendientes.

**Validación O1, propietaria, 8-dic-2026.** «Ya probé interpretación y es muchísimo más rápido». Confirma interpretación desde gru1; no son tiempos formales de §12. Autoriza continuar O2 y seguir las recomendaciones del auditor para las decisiones. La autorización de integración de las entregas recomendadas con arnés y navegador verdes sigue vigente. Examen oficial Gemini conserva su autorización específica.


**8-dic-2026 · A1-bis O3 · remo 1.11.** Capturar monta la hoja durante el mismo toque y enfoca inmediatamente su campo. La hoja abre el diálogo en el efecto de layout, conservando restauración del foco y animación existente (guía 4.0 §§7.33 y 9). Playwright exige que el foco ocurra antes de terminar el evento de clic; la apertura real del teclado en iPhone queda NO VERIFICADA hasta la prueba física. La entrada directa conserva ?medir=1/0 hasta Hoy para activar el cronómetro desde el ícono o la portada. Sin cambios de interpretación o persistencia de capturas. Reversión: revertir el commit O3. Avance acreditado 19 %; con M/O1/O2/O3 publicados corresponde A1 v2, sin acreditar aún la puerta.

La autorización de la propietaria del 8-dic permite continuar las recomendaciones y publicar entregas con arnés y recorrido verdes. Se continúa hasta el punto de medición física que requiere su dispositivo. Pruebas y runs quedan en la entrega y su informe; la prueba de teclado iPhone no se atribuye a la emulación.

Evidencia O2: 429/429 pruebas y compilación local aprobadas; CI arnés 48046960233 y recorrido 48046960180 success antes del avance rápido a fase-2 @63502c1. O3: arnés local 429/429 y compilación aprobados; recorrido sintético de cinco destinos, medición, foco dentro del clic, cookie, desconexión y persistencia sin duplicados aprobado, 390 oscuro/360 claro. El control de foco comprueba la fase del evento de clic en el momento de focusin. NO VERIFICADO: teclado de iPhone, que debe abrirse sin tocar el campo en A1 v2. La prueba humana satisfactoria de O1 habilitó estos pasos.


**8-dic-2026 · Corrección de CI tras O3 · remo 1.12.** La rama 1797f0b pasó arnés 48047481048 y navegador 48047481105; el recorrido posterior en fase-2 (48047798355) falló al encontrar dos ilustraciones de Hoy durante entrada repetida. Se evita reescribir la cookie de última familia cuando ya coincide, después de autenticar y comprobar pertenencia, para no invalidar innecesariamente la entrada. Nuevo control de idempotencia de la cookie. Arnés local 430/430, compilación y recorrido de marca repetido con backend ficticio aprobados; nueva CI por comprobar. No se cambia la aserción de la ilustración que detectó el fallo. Vuelta atrás: revertir este commit. Si vuelve el mismo fallo se aplica S-13. Avance 19 %.


**8-dic-2026 · M/O1/O2/O3 publicados · remo 1.12.** fase-2 integrado por avances rápidos, código 5ce2e17. Cierre verificado: arnés local 430/430 (56 archivos), compilación aprobada, CI del piloto arnés [48048861136](https://github.com/valdivix-coder/norka/actions/runs/48048861136) y recorrido [48048861106](https://github.com/valdivix-coder/norka/actions/runs/48048861106) success. También verdes en la rama: 48048537225 y 48048537220. Vercel dpl_BBm4EWnSmkNj8HBZAgSjKu4ArgxA READY; /version público respondió compilacion=5ce2e177b08f02ebc832e2da4b44ff51286cc67a y region=gru1. O1 validado por la propietaria; O2 entrada directa con cookie autorizada; O3 foco dentro del clic probado a 390/360 px. Corrección de la corrida roja 48047798355 preservada abajo; ambas CI posteriores a la corrección pasaron sin alterar su aserción de la ilustración.

**Siguiente dependencia humana:** A1 con MEDICION-2-9.md v2: confirmar teclado sin tocar el campo en iPhone (NO VERIFICADO), tres intentos T-caliente (meta elegida), tres T-frío informativos y tres V3 con la grabadora familiar. Registrar todos los intentos y fallos. Después, calcular medianas y aplicar S-1 con el auditor. Avance acreditado 19 %; no se cierra fase 2 por estas optimizaciones. A2 continúa pendiente de «Autorizo el examen oficial V6»; no se ejecutaron consultas a Gemini. Autorización vigente de la propietaria para publicar e integrar entregas recomendadas con arnés y navegador verdes. Reversión de los cambios por sus commits; conservar el registro de resultados y la medición original.


**8-dic-2026 · Vía C, C3–C5 experimental.** Validador V7.7 acotado a retirar fecha en recurrencia sin evidencia explícita, con pruebas C2 de 20 casos sin fecha y 10 controles. Horas preservadas y entrada inmutable. Replay offline sobre 173 respuestas: V7.6 156/173, V7.7 156/173, cero regresiones y cero ajustes nuevos; no mide mejora generativa. App activa V6, remo 1.12. Avance acreditado 19 % (5/30). Informe inteligencia/INFORME-C3-C5-V7.7.md y ubicación actual en PLAN-AVANCE-FASE-3.md. Próximo hito 2.5: A1 v2 físico + A2 V6 autorizado + revisión y aprobación fase 2 → 23 %. La propietaria hará las mediciones durante el día. C6 generativo requiere autorización específica; no se ejecutó Gemini. Reversión: revertir la entrega experimental; corpus y versiones congeladas preservados.


## remo v1.14 · grabadora del laboratorio en la captura de la familia · 9-dic-2026

**Decisión de la propietaria (9-dic-2026):** la captura de la familia graba la voz «tal cual como en el laboratorio», con el estilo de WhatsApp, y se elimina mantener presionado el botón + para dictar. Esto reemplaza el gesto de §2.8 del prompt maestro.

**Cambios:**
- `src/components/voz/useDictado.ts`: el dictado sale del laboratorio y queda compartido. Una sola sesión, un solo consumidor del micrófono y la onda con la voz reconocida.
- `GrabadoraVoz` se usa en la hoja de captura de `MarcoReal`. Enviar guarda la captura con origen voz. Si hay un error, el texto queda en el campo.
- `BotonCaptura` queda en un toque, que abre la hoja.
- `MarcoRecorrido` ya no oculta la cabecera al grabar, porque se graba dentro de la hoja.
- Prueba nueva en `tests/navegador/captura.py` (grabar, descartar, enviar y ver en Por revisar). La prueba admite `REMO_QA_CHROMIUM` para correr en local.

**Evidencia:**
- arnés 421/421;
- `tests/navegador/cierre-remo.sh` aprobado (laboratorio y captura), con la captura de pantalla de la hoja grabando a 360 px.

**NO VERIFICADO:** el iPhone 13 real.

**Vuelta atrás:** revertir el commit; vuelve el gesto de mantener presionado.
