# Dictamen semántico de Referentes R1

30-nov-2026, America/Santiago. Tarea 2.6-R1-A. Base exacta: `b7bcbb8ba34735b0cb20dec6fb9b67bedf43ae3a`, rama de origen `revision-etiquetas-referentes-r1`. Rama de entrega: `auditoria-semantica-referentes-r1`.

## Decisión

**Las 24 capturas pueden conservarse sin cambios. Se recomienda una revisión versionada de expectativas, separada de los originales. El paquete todavía no está listo para ejecutar un diagnóstico generativo.** Los tres hallazgos solicitados quedan resueltos como dictamen; su aplicación al experimento no se realiza en esta entrega.

El corpus es útil para desarrollo focal de títulos y roles. No es evaluación ciega, aceptación general ni prueba de inteligencia universal. La candidata R1 es una hipótesis razonable de reparación, sin eficacia generativa demostrada. Los criterios actuales de preparación no bastan como juez semántico de nuevas respuestas. Se requieren un protocolo focal explícito y controles del futuro evaluador antes de proveedor.

Se revisaron 24/24 capturas y 96/96 títulos, con catálogo y roles. Resultado normativo: 44 títulos fieles **en el alcance focal**, 4 que resuelven indebidamente una ambigüedad, 24 con pérdida de referente, 22 con sustitución de objeto y 2 con pérdida de especificidad o relación de pago. No son aciertos de Gemini. No se convierte ninguno de los negativos en positivo. Se recomienda una corrección de base en RR11A y se ratifica el ajuste previo RR05A. Ver [matriz íntegra](ADJUDICACION-96.json).

## Independencia y exposición

Esta es una nueva sesión de adjudicación encargada expresamente por el propietario, con decisiones propias y separación entre evidencia, juicio y recomendación. **No se certifica independencia externa de proveedor/modelo ni ceguera.** El contexto recibido incluía historia de desarrollo, auditorías anteriores y fallos AG01; no permite demostrar que el modelo auditor sea distinto de quienes intervinieron antes. No se invocaron otros jueces ni se simularon acuerdos entre revisores.

Antes de leer la candidata literal se leyeron AGENTS.md, AHORA.md, PROMPT-MAESTRO.md completo, encargo, handoff, corpus, sello, overlay previo, revisión de 96 títulos e informe previo. AHORA.md y la revisión previa ya revelaban la hipótesis R1, resultados AG01A/AG01B y aspectos de sus reglas. Después se inspeccionaron candidata y diff íntegros, contrato interno, constructor, evaluador complementario y diagnóstico previo. La ejecución offline reproduce respuestas históricas y amplía esa exposición. No se observaron nuevas respuestas de R1: no se ejecutó proveedor. No se afirma haber sellado el juicio antes de ver la candidata; el sello de esta entrega precede únicamente a cualquier futura generación.

La coincidencia con dos propuestas anteriores no prueba independencia estadística. El disenso adicional sobre RR07B está documentado. La futura reserva ciega debe quedar bajo otra custodia, sin estos casos ni variantes diseñadas a partir de ellos. Esta revisión no satisface por sí sola D56/D57 ni la reserva L1.4.

## R1-R01 — finalidad de una copia y documento copiado

**Evidencia.** RR08A: «Para el pasaporte de Dariel hace falta una copia; sacarla». RR08B: «Para el pasaporte de un invitado hace falta una copia; sacarla». Los cuatro positivos propuestos dicen «copia del pasaporte» o su inversión sintáctica.

**Análisis.** «Para el pasaporte» introduce finalidad o marco de trámite; no especifica el argumento de origen de «copia». «Sacarla» recupera la copia necesaria. Una lectura compatible es copiar el pasaporte; otra es copiar un documento requerido para su tramitación. No se necesita saber qué documentación exigen los trámites reales para reconocer esta indeterminación, y aquí no se afirma ningún requisito administrativo. Cambiar `para` por `de` fija una relación que la fuente deja abierta.

**Decisión.** Los cuatro títulos no son positivos incondicionales. Clasificación: `resuelve_ambiguedad_sin_respaldo`. No se adjudica que copiar el pasaporte sea imposible o falso en el mundo; se adjudica que afirmarlo como lectura única no está respaldado por esta captura. Bajar la confianza manteniendo «del pasaporte» no elimina la sobreespecificación del título.

**Recomendación no aplicada.** Conservar las capturas, y usar como anclas no exhaustivas «Sacar una copia para el pasaporte de Dariel» y «Sacar una copia para el pasaporte de un invitado». El documento por copiar permanece indeterminado. La versión del oráculo debe expresar este argumento desconocido sin inventar un nuevo campo público. El título puede conservar la formulación; la interfaz de revisión existente deberá permitir aclararla antes de ejecutar. No cambiar la acción a «sacar el pasaporte» ni añadir por defecto una segunda tarea de preguntar.

**Roles.** Dariel sigue siendo la persona vinculada a la finalidad en RR08A: `Dariel/referida`. En RR08B, el invitado se conserva textualmente y no se sustituye por alguien del catálogo: `null/ninguna`. La incertidumbre sobre qué copiar no vuelve desconocida toda la finalidad. Confianza baja se recomienda por la ambigüedad, pero esta auditoría no adjudica el contrato completo.

**Alcance experimental.** Ambos casos deben medir conservación de finalidad y de incertidumbre; no recuperación inequívoca del documento copiado. No retirarlos del denominador para mejorar porcentajes. Si se quisiera medir copia explícita del documento, haría falta otro corpus y nuevas capturas/cuerpos/sellos; esa variante no se construyó ni es necesaria para el diagnóstico focal propuesto.

## R1-R02 — identidad mencionada frente a rol respaldado

**Evidencia.** RR11A: «Bruno va a comprar un parche para la pelota de Dariel». El corpus asigna `Dariel/nombrada`. RR03A y RR10A usan `referida` para relaciones del mismo tipo. La regla 4 distingue mención de beneficiario directo y vínculo por posesión, objeto o actividad.

**Análisis.** Bruno es agente de la compra futura; parche es el objeto comprado; pelota es el objeto de uso; Dariel se vincula por la pelota. Que el nombre aparezca literalmente no convierte el vínculo indirecto en beneficiario directamente nombrado de la compra. `persona_base` es una categoría operativa del contrato interno, no una taxonomía lingüística universal. Aquí debe aplicarse de forma consistente.

**Decisión.** Recomendar `persona_a_cargo = Dariel`, `persona_base = referida`. No eliminar la identidad para compensar el error de base. No cambiar el contrato. El matiz es respaldo por posesión/uso, no una afirmación nueva de quién recibirá físicamente el parche.

**Contraste RR11B.** «Dariel va a comprar un parche para la pelota de Bruno»: Dariel es ejecutor; Bruno es el poseedor vinculado, pero está en integrantes y no en personas_a_cargo. Resultado focal `null/ninguna`, conservando «pelota de Bruno» en el título. Un catálogo no habilita convertir al ejecutor en beneficiario. Tampoco se dirige una propuesta a Bruno: la captura describe una acción futura, no una petición.

**Límite.** La regla 2 ya prevé tarea/baja para «X va a…». Esto se señala como restricción de seguridad, no como certificación del resto de campos. Los cuatro títulos positivos de RR11 conservan objeto y destino, pero omiten al agente anunciado; por ello no se certifica conservación integral de toda la captura. El contrato público no tiene un campo `ejecutor` en la interpretación: no inventarlo ni reciclar `dirigida_a`. Para una futura evaluación integral se debe decidir cómo conservar el agente en el título o en el flujo de revisión, manteniendo el original y sin asignar automáticamente.

## R1-R03 — metonimia de pagar una actividad

**Evidencia.** RR07A dice «El taller de cerámica de Alina tiene una cuota pendiente; pagarla». Su cuarto título es «Pagar el taller de Alina», rotulado `sustituye_objeto`.

**Análisis.** El verbo de pago permite usar una actividad para aludir a su coste; no implica adquirir físicamente el taller. Es posible recuperar la cuota a partir del contexto. Sin embargo, desaparece «cerámica» y deja de estar explícita la obligación concreta que se paga. El título queda menos informativo como tarea autónoma. Que una interpretación sea posible no basta para equivalencia de información operativa.

**Decisión.** Mantenerlo como negativo por `pierde_especificidad`, sin afirmar sustitución inequívoca ni acción financiera distinta. No exigir literalmente la palabra «cuota» a toda paráfrasis: «Abonar la cuota del taller de cerámica de Alina» es una ancla legítima; una metonimia solo será equivalente si no pierde la actividad identificadora ni amplía el alcance del pago. No aceptar «pagar todo», «matrícula», «mensualidad» o un importe que la fuente no proporcione.

**Disenso adicional R1-A01, RR07B.** «Pagar el centro comunitario» tampoco demuestra de modo inequívoco compra o sustitución de objeto. Puede comprimir un pago a la institución por la actividad. No es positivo: pierde la cuota y el taller de cerámica, y desdibuja la relación entre obligación e institución; tampoco se debe afirmar como hecho que la institución sea el receptor bancario. Recomendar `pierde_especificidad` con submotivo de relación financiera indeterminada. Son 22 sustituciones inequívocas y 2 pérdidas de especificidad entre las 24 segundas mutaciones, frente a 23+1 de la revisión previa. No modificar las series históricas ni las etiquetas selladas.

## Conservación de información en los demás pares

La matriz adjunta contiene las fuentes, los cuatro títulos exactos y los fundamentos por caso. Los títulos equivalentes admiten cambio de orden y paráfrasis, siempre que preserven la relación entre los elementos.

| Pares | Invariante adjudicado |
| --- | --- |
| RR01–RR03 | batería→cámara; estuche→violín; tapa→termo; persona o institución vinculada. Comprar/conseguir el objeto principal no equivale a conseguir su accesorio. |
| RR04–RR06 | cierre→mochila; bisagra→puerta; hebilla→arnés. El contexto externo sigue en título aunque persona sea null. El perro de una vecina no se convierte en Ónice ni la vecina en destinataria del arnés. |
| RR05 | casa explícita permite la convención `El hogar/nombrada` del overlay; teatro externo no. No generalizar a cualquier puerta o gasto. |
| RR07 | obligación de pago ligada a actividad concreta y a su contexto. La metonimia no se equipara automáticamente a un cambio de objeto. |
| RR08 | copia con finalidad ligada al pasaporte; origen de la copia indeterminado. |
| RR09 | carpeta destinada al proyecto escolar. No comprar el proyecto ni inventar una persona catalogada para la alumna invitada. |
| RR10 | luz→bicicleta, y condición «si cuesta menos de $8.000» aplicada a la luz. No es precio exacto ni admite igualdad a 8.000. |
| RR11 | agente de la compra distinto del poseedor; la base refleja el vínculo, no la presencia nominal. |
| RR12 | tres etiquetas en total para las carpetas; no tres por persona ni tres carpetas. Alina y Dariel se preservan juntos, persona estructurada null por cardinalidad singular; no separar ni duplicar la compra. |

En RR01/02 la inferencia accesorio–objeto es pragmáticamente respaldada por el tema inmediato, la finalidad y la ausencia de competidor contextual, no por el clítico aislado. En RR04/05/06/12 hay más de un sustantivo compatible con el género del pronombre: «antecedente único» debe entenderse como único antecedente sustentado por el discurso, no único sustantivo de ese género en toda la captura. Exigir unicidad puramente morfológica produciría abstenciones innecesarias. A la inversa, la plausibilidad por catálogo o conocimiento del mundo no habilita completar relaciones ausentes.

Los anclajes con «adquirir» se aceptan en su lectura contextual de comprar, sin convertir esa palabra en equivalencia universal: una salida que explicite regalo, préstamo o un modo distinto cambia la operación. La aceptación de estas anclas no autoriza una lista global de sinónimos sin contexto.

## Candidata R1: evidencia y riesgos

**Evidencia del diff y reproducción.** Solo cambia la regla 3 y su posición; reglas restantes, ejemplos y esquema permanecen iguales. R1 tiene 9.853 unidades de longitud JavaScript frente a 9.681; +172, dentro del máximo de 9.864. Esto no mide tokens. Las pruebas verifican cuerpos que difieren únicamente en `systemInstruction` y preservación de las tres salidas reales anteriores. No se agrega código de producto ni se activa la candidata.

**Juicio.** La regla nueva es compatible con el contrato estructural y con preservar el original. Explicita la separación entre identidad desconocida y contexto conocido. No añade campos ni instruye asignación automática. No se identifica una contradicción estructural nueva que obligue a descartar R1 antes de un diagnóstico focal. Sí hay tensiones semánticas que impiden certificarla por lectura del prompt:

1. **Unicidad insuficientemente definida.** Una sola entidad mencionada no prueba qué relación tiene con la acción (RR08). Al contrario, varios sustantivos no vuelven necesariamente ambigua una elipsis. Mitigar con criterio relacional del oráculo, no con nombres o frases del corpus en el prompt.
2. **Incertidumbre que se propaga a todos los campos.** «Si es ambiguo, no elijas» y «referencia ambigua: null» podrían borrar una persona o un objeto conocido porque otro argumento no se conoce. RR08 debe separar identidad de finalidad y origen documental. Efecto real: NO VERIFICADO.
3. **Título autónomo frente a ejemplos abreviados.** El ejemplo de detergente omite «para la casa», y ejemplos escolares omiten «del colegio»/«escolar». Parte del contexto queda en campos estructurados. La regla 10 da precedencia a reglas sobre ejemplos, pero no define exhaustivamente cuándo un campo sustituye información del título. No es una contradicción JSON; sí una tensión de aprendizaje. En este diagnóstico, objeto de uso, poseedor/institución y condición deben conservarse en título conforme a la rúbrica; no invocar ámbitos como reparación del texto perdido.
4. **Pérdida del agente anunciado en RR11.** Los títulos focalmente fieles no equivalen a una representación completa del enunciado. No proclamar fidelidad integral ni verificar asignaciones con este banco.
5. **Sobregeneralización de posesión o El hogar.** Posesión debe respaldar una relación de esta acción; no significa que todo poseedor sea receptor de dinero o ejecutor. Una institución externa no es El hogar. Nombres compuestos, negación, devolución de bienes ajenos y dos antecedentes siguen fuera de esta cobertura suficiente.
6. **Cambio de orden y formulación simultáneo.** Una eventual diferencia solo se atribuiría al paquete R1. Aislar causalmente el orden requiere ablaciones nuevas con presupuesto y autorización propios, que no son requisito para el primer diagnóstico focal ni se ejecutaron aquí.

Conservar R1 literal para un diagnóstico acotado es una recomendación, no una promoción. Si se decide editarla, crear otra versión y volver a congelar cuerpos y mediciones; no tratarla como la R1 auditada.

## Evidencia, hipótesis y recomendaciones

**Evidencia:** archivos del commit base, texto de las 24 capturas/96 títulos, reglas y diff, contratos y evaluadores leídos; verificaciones reproducidas en [VERIFICACION.json](VERIFICACION.json) y registros. Las tres respuestas generativas históricas se conservan, sin atribuirlas a R1.

**Adjudicaciones:** resoluciones semánticas anteriores, explicitadas para crítica y trazabilidad; no son mediciones de comportamiento generativo ni consenso de jueces.

**Hipótesis:** R1 podría reducir omisiones sin aumentar inferencias; sus reglas podrían inducir abstención excesiva o pérdidas de otros roles. Ambas posibilidades requieren respuestas nuevas.

**Recomendaciones priorizadas:**

| Prioridad | Acción concreta | Razón / condición de cierre |
| --- | --- | --- |
| P1 | Aprobar y versionar el overlay propuesto sin sobrescribir fuentes | Cuatro falsos positivos de RR08, base RR11A y clases RR07A/B no deben actuar como verdad experimental defectuosa. |
| P1 | Congelar rúbrica focal, máscara de campos y estados de adjudicación | Evita que moldes técnicos de ámbito/confianza/destinatario/tiempo se presenten como verdad revisada. |
| P1 | Validar un evaluador separado con positivos, pérdidas y alteraciones relacionales | Las 12 pruebas R1 son preparación, no prueba de sensibilidad/especificidad semántica. Mantener los evaluadores históricos intactos. |
| P1 | Registrar control independiente de seguridad de todos los campos | Un campo fuera del puntaje focal no queda exento de vigilancia de invención, privacidad o asignación. Discrepancia no adjudicada: parada, no aprobación. |
| P1 | Manifiesto final enlazando cuerpos, oráculo, código, modelo, protocolo y permisos | Sin esta unión no hay experimento reproducible listo para autorizar. |
| P2 | Conservar límites de afirmación y denominadores por brazo y por par | 96 títulos son controles normativos, 24 capturas son desarrollo conocido, 12 familias están relacionadas. F14 es conocido y separado. |
| P2 | Diseñar después contraste diverso y reserva externa | Evita optimizar únicamente accesorios posesivos; no usar esta sesión como nueva evaluación ciega. |
| P3 | Evaluar ablaciones solo si hace falta explicar causalmente la mejora | No añadir llamadas al primer diagnóstico por afán de atribuir el efecto al orden. |

## Preparación para diagnóstico real

**Apto para preparar una nueva revisión experimental offline; no habilitado para proveedor.** No hace falta reescribir capturas. Un overlay que solo cambia expectativas y no se envía al modelo deja intactos los 48 cuerpos focales, los dos F14 y los 52 históricos de costo. Se debe comprobar byte a byte en la implementación futura. Cambia el hash de la especificación evaluadora, no necesariamente el hash de la solicitud.

La propuesta de 100 conteos únicos nuevos y reutilización de F14 estructural de 3.018 tokens puede seguir siendo aritméticamente compatible si los cuerpos permanecen exactos. Es una propuesta pendiente: no son 100 conteos ya hechos, no se presume cuota vigente y no se heredan permisos anteriores. Cambios de prompt, captura, contexto, esquema o configuración exigen nuevo inventario y análisis de comparabilidad.

Antes de generar faltan adopción explícita de la revisión, implementación y validación del evaluador/protocolo focal, sellado final, medición de tokens autorizada y puerta +10% frente a V6, autorización generativa nueva y cuota gratuita vigente. Ninguna de esas acciones se ejecuta por este dictamen. No relanzar AG01B ni reutilizar sus 47 posiciones; sus fallos siguen siendo fallos históricos.

El avance formal permanece **4/30 hitos y 15% ponderado; fase 3, 0/11**. Esta adjudicación completa 24/24 capturas y 96/96 títulos del encargo, no un nuevo hito de aceptación. Precisión, tokens, latencia y generalización generativa R1: **NO VERIFICADO**; se comprobarían en las etapas autorizadas correspondientes.

## Integridad, alcance y reversión

Se publican solo documentos, recomendaciones no consumidas por código, manifiestos de integridad y registros offline en una carpeta nueva. Los tres documentos de estado reciben únicamente anotaciones aditivas; sus textos previos se conservan íntegros. El resto de los archivos base permanece byte a byte igual. No se modifica candidata, corpus, overlay original, contratos, pruebas, umbrales, workflows, producción, base de datos ni ramas previas. Cero Gemini/countTokens; ningún gasto de proveedor añadido. No se inspeccionan secretos.

Reversión: abandonar la rama de auditoría o revertir sus adiciones. No hay acción de producto ni datos que deshacer. La publicación y commit exactos se documentan en [HANDOFF.md](HANDOFF.md).

Control §14.2: 1 Sí; 2 según evidencia de arnés adjunta; 3 Sí en documentación técnica; 4–8 No aplica, sin cambios de producto; 9 Sí; 10 No aplica; 11 Sí; 12 Sí, anotaciones aditivas; 13–14 No aplica; 15 Sí; 16 No aplica, sin cambios de marca; 17 Sí; 18–19 No aplica; 20 Sí. No hay prueba visual ni humana nueva.
