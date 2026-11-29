# Auditoría independiente de V7.8.4 · 29 de noviembre de 2026

**Dictamen: preparar un diagnóstico autorizado posterior; no promover, activar ni fusionar.** La corrección focal normaliza las 14 respuestas de B compacta, pero no corrigió la generación que produjo F14. Se recomienda ensayar la candidata estructural congelada, con la alternativa mínima como respaldo. Su superioridad generativa y su consumo de tokens son **NO VERIFICADO**.

Base: `c1e428168b51bd7e3363d452fa80f08057075a6d`, rama de origen `encargo-auditoria-v784-generativa`. Trabajo: `auditoria-v784-generativa-independiente`. Auditor: Codex de esta sesión; identificador exacto del modelo **NO VERIFICADO**. Independiente de las implementaciones históricas; no es independiente de la redacción de esta nueva candidata. No se convocó un segundo juez. Esta limitación impide llamar ciegos a los contrastes.

## 1. Alcance, restricciones y resultado verificable

Se leyeron AGENTS.md, AHORA.md, PROMPT-MAESTRO.md completo y los siete archivos del encargo; se revisaron protocolos, D-19/D-34/D-40–51, solicitudes, reglas, contratos, prefiltros, validadores, preselección y evaluadores. La instrucción explícita del propietario autoriza completar esta auditoría y su rama, sin avanzar de fase.

Se descargaron y conservaron nueve ZIP originales de GitHub Actions, con SHA256 comprobados contra la descarga anterior. [fuentes.json](evidencias/fuentes.json) contiene identificadores y huellas de ZIP y archivos internos. Esto permite reproducir las pruebas sin depender de la caducidad de Actions. No se incluyen URLs firmadas, credenciales ni datos familiares reales; las entradas históricas son las sintéticas del repositorio.

| Comprobación final | Aprobadas / total | Alcance real |
|---|---:|---|
| Arnés: tipos, lint y pruebas | 404/404 | Código existente y compilación de nuevos módulos |
| Congelación V7.8.3 | 1/1 | Una prueba de integridad; no 77 pruebas |
| Preflight compacta | 10/10 | Cuerpos y evidencia histórica de conteo |
| Auditoría V7.8.3 | 68/68 | Diagnóstico/replay anterior |
| Continuación offline | 15/15 | Reproducción de correcciones locales |
| Focal V7.8.4 | 17/17 | Replay B e histórico |
| Auditoría nueva | 38/38 | Sellos, constructor, controles y mutaciones |
| **Total, sin duplicar ejecuciones repetidas** | **553/553 (100%)** | **No es exactitud de Gemini** |

Ejecución final: [RESULTADOS-OFFLINE.json](RESULTADOS-OFFLINE.json), [registros](evidencias/ejecucion.json). Los registros temporales de la primera ejecución no persistieron al reanudar; por eso se descargaron de nuevo los mismos bytes y se repitió la verificación. Solo la última ejecución documentada se cuenta. No se volvió a ejecutar UI, SQL o navegador: no se modificaron esos componentes. Validación móvil, accesibilidad y producción: **NO VERIFICADO** en esta intervención.

Generaciones nuevas **0**, countTokens nuevos **0**, examen oficial **0**, cambios en producción **0**, nuevos servicios de pago **0**. No se consultaron secretos, Supabase ni Vercel. El costo de los intentos históricos con error no se presume cero. CI remoto de esta rama se consigna en el handoff; el arnés local aprobado no equivale a CI remoto.

## 2. Evidencia generativa y capas que no deben mezclarse

| Muestra y capa | Capturas estrictas | Acciones compatibles | Observación |
|---|---:|---:|---|
| B77, bruta archivada | 10/14 (71,43%) | 13/17 (76,47%) | 14/52 elegibles; detenida en F14 |
| B compacta continuada, bruta | 7/14 (50,00%) | 9/17 (52,94%) | 16 intentos, 14 válidos, dos 503 |
| Misma B compacta + V7.8.3 | 12/14 (85,71%) | 15/17 (88,24%) | Replay, sin nueva generación |
| Misma B compacta + finanzas | 13/14 (92,86%) | 16/17 (94,12%) | Replay |
| Misma B compacta + focal | 14/14 (100%) | 17/17 (100%) | Replay; no certifica semántica completa |
| Históricas previas, focal | 156/173 (90,17%) | 238/255 (93,33%) | Igual que antes de focal |
| Históricas + B77, focal | 170/187 (90,91%) | 255/272 (93,75%) | Cero regresiones en métricas conservadas |
| Nueva candidata estructural | **NO VERIFICADO** | **NO VERIFICADO** | Cero inferencias |

Las 14 válidas representan **26,92% de 52**; 38 no se ejecutaron y dos entradas adicionales son locales. No extrapolar la precisión del subconjunto financiero a los 52, a los 64 nuevos ni a uso familiar universal. No sumar B77 y B compacta como si fueran casos independientes. Las versiones V7.6–V7.8.4 son capas de validación sobre resultados archivados, no generaciones nuevas de cada prompt.

En B compacta, las listas con discrepancia pasan de 7/14 brutas a 0/6 focales. La preselección pasa de un error en dos preselecciones V7.8.3/finanzas a 0/1 focal. Hay una contrapartida: menos elementos se consideran listos; esto no acredita una mejora de comprensión bruta. En el histórico quedan 18 excesos nominales de confianza y 62 alertas de beneficiario en títulos entre 270 pares comparados, sin cambio antes/después de focal. **No son 62 invenciones adjudicadas**. Dos acciones de las 272 no forman esos pares; el denominador es diferente. No se declara cerrada la adjudicación semántica de esas 62 alertas.

## 3. Hallazgos, severidad y evidencia

P0 = efecto crítico en producción o datos; P1 = bloquea promoción experimental por seguridad/validez; P2 = debilidad importante de calidad/medición; P3 = deuda de trazabilidad. No se observó un incidente P0 en el alcance auditado; no es una certificación general de producción.

| ID | Severidad | Hecho verificable | Consecuencia |
|---|---|---|---|
| H01 | P1 | F14 produce `referida`, Ámbar, alta en las dos corridas archivadas; la entrada no nombra persona ni antecedente | Invención bruta confirmada; mantener STOP |
| H02 | P1 | F11 pierde «Si sobra plata» en ambas respuestas brutas; compacta conserva baja pero no la condición | La confianza baja no reemplaza la condición; no aprobar solo por estricta histórica |
| H03 | P1 | Compatibilidad léxica acepta comprar/vender y una negación; invariantes aceptan importes intercambiados entre objetos | Un acierto automático puede ocultar una acción distinta |
| H04 | P2 | F07/F08/F09/F12 etiquetan `referida` pese a beneficiario nombrado en la misma acción | Métricas públicas no auditan toda la justificación interna |
| H05 | P2 | El detector nominal marca como diferencia «Pagar el bono de Ámbar» frente a «Pagar el bono» en F02 | Falso positivo de alerta: el antecedente y la actividad sí respaldan Ámbar |
| H06 | P2 | Regla 3 exige título autónomo; ejemplo anterior usa «Llevarle la colación». Ejemplo de fósforos omite baja pese a ninguna | Competencia entre reglas y demostraciones abreviadas |
| H07 | P2 | F03/F07/F09/F12 compacta eligen Trámites/Colegio en pagos; F01 persiste en ambas | La prioridad financiera escrita no siempre se ejecuta; reparar localmente no demuestra aprendizaje |
| H08 | P2 | Solo una observación por frase y versión; dos 503 sin metadatos | No se puede atribuir causalidad a la compactación ni comparar costo completo/latencia causal |
| H09 | P2 | Contrato usa nombres y enum de base, sin evidencia estructurada de relación ni identificador de entidad | No representa homónimos exactos ni permite verificar automáticamente soporte semántico general |
| H10 | P3 | Encabezados de estado y resúmenes históricos conviven con resultados posteriores | Se añade síntesis vigente sin reescribir resultados ni decisiones anteriores |

Revisión manual de las 28 respuestas internas B77/B compacta y sus 34 acciones en [REVISION-BRUTA.md](REVISION-BRUTA.md); originales y extracto legible conservados. Los valores «estricta» se mantienen tal como fueron definidos, incluso cuando la auditoría descubre algo que esa métrica no cubre.

### F14: causas plausibles, sin inventar causalidad

**Confirmado:** las solicitudes son individuales, sin historia conversacional de casos previos. El contexto contiene el catálogo y ejemplos de otra familia; eso ofrece identidades posibles, no evidencia de quién recibe esta acción. La salida valida el esquema aunque carece de respaldo semántico. `persona_base=referida` es una afirmación del modelo, no una prueba. La validación posterior sustituye la persona por null/baja y conserva la parada original.

**Hipótesis H-A:** el modelo resuelve primero una identidad del catálogo al reconocer una categoría escolar y luego racionaliza `referida`. **Hipótesis H-B:** la asociación ejemplo actividad→pago se extiende indebidamente a una captura sin antecedente. **Hipótesis H-C:** reglas largas, excepciones y ejemplos compiten por precedencia. **Hipótesis H-D:** variabilidad de una única muestra explica parte de la diferencia B77/compacta. Ninguna queda demostrada por dos fallos. La compactación quitó redundancia de confianza en regla 3, pero mantuvo condición literal y baja en regla 10: no es una prueba de causa.

Pruebas discriminantes futuras: permutar catálogo; conservar texto con catálogo unitario; agregar distractor sin cambiar destinatario; introducir/eliminar solo el antecedente; intercambiar receptor y ejecutor; cambiar dominio con la relación intacta. Un cambio de persona ante una permutación irrelevante apoyaría dependencia del catálogo; conservación de persona solo con antecedente apoyaría la corrección buscada. Sin generaciones nuevas, esas hipótesis siguen **NO VERIFICADO**.

## 4. Candidata recomendada y alternativa

La arquitectura propuesta ordena: **acciones → vínculo y rol por acción → identidad → comprobación en catálogo → tipo/campos → consistencia final**. El catálogo valida una identidad respaldada; no crea el referente. La referencia puede ser legítima por posesión, pronombre, objeto o actividad asociada a una persona nombrada en la misma captura. No se exige repetir el nombre en cada acción y se conserva la excepción escolar/pago de §6.2 que motivó D-19.

| Opción | Caracteres UTF-16/Unicode | Bytes UTF-8 | Cambio vs 9.777 | Evaluación |
|---|---:|---:|---:|---|
| Base compacta literal | 9.777 | 10.046 | — | Control histórico |
| Alternativa mínima, regla 4 propuesta | 9.680 | 9.938 | −97 (−0,99%) | Menor superficie; mantiene conflictos de ejemplos/orden |
| **Candidata estructural** | **9.681** | **9.945** | **−96 (−0,98%)** | Aclara roles, precedencia y dos ejemplos; recomendada para diagnóstico |

La candidata también es 183 caracteres menor que V7.8 de 9.864 (−1,86%). **No inferir ahorro de tokens de estos porcentajes.** El SHA256 de la instrucción completa es `6276100b88a569c1ed743dc35d03b5301220c37c658efd61ff144d73e4c64732`. No incluye el sufijo que agrega el constructor; los archivos no tienen salto final. [CONGELACION-PROMPT.json](CONGELACION-PROMPT.json) contiene todas las huellas y [DIFF-PROMPT.md](DIFF-PROMPT.md) ambos diffs exactos.

Se congeló la candidata final en `1d2b1de`, después de una primera edición `ad3dac9`, **antes** de construir contrastes. No se ajustó a resultados generativos ni a los controles nuevos. El corpus y etiquetas quedaron sellados en `81c9098`; los 24 controles del evaluador, en `486f8c6`. No hay importación de la instrucción nueva desde `src/`, selector, UI ni cliente de proveedor. Constructor nuevo: puro, aislado en `evals/`, sin transporte.

Riesgos: el nuevo orden podría aumentar abstención; el texto de vínculo podría ser interpretado demasiado ampliamente; la precedencia explícita podría no ser obedecida; nombres parciales y artículos personales requieren pruebas. La alternativa mínima tampoco prueba mejora y usa la palabra jardín en una prohibición focal; la estructural evita depender de ese término. No se agregaron los 64 contrastes ni F14 como ejemplos al prompt.

### Trazabilidad y precedencia conservada

| Regla / contrato | Tratamiento | Comprobación o riesgo |
|---|---|---|
| Encabezado/inyección | Literal intacto | Captura dato; instrucciones maliciosas a descartes |
| 1 acciones y descartes | Literal intacto | Negación, corrección, hecho realizado y cardinalidad |
| 2 tipos/propuestas/notas | Literal intacto | Autor/integrante no equivale a beneficiario; notas especiales prevalecen en sus campos |
| 3 título | Literal intacto | Condición e importe literal; corregido ejemplo elíptico |
| 4 persona | Reescrita y movida después de 1 | Roles y evidencia antes de identidad; referencias legítimas conservadas |
| 5 ámbitos | Literal intacto | Finanzas antes que salud/colegio para pagos; no depende del receptor |
| 6 alcance | Literal intacto | Una conjunción no hereda plazo; encabezado explícito sí |
| 7 calendario | Literal intacto | Calendario civil construido igual; no se inventa fecha vaga |
| 8 hora | Literal intacto | Conserva reglas locales y abstención ambigua |
| 9 recurrencia / D-34 | Literal intacto | Repetición no crea fecha; limitación contractual de hora recurrente sigue pendiente |
| 10 confianza | Reescrita | Baja por condición/ausencia de vínculo; reglas prevalecen sobre ejemplos |
| Ejemplos | Dos modificaciones; restantes intactos | Autonomía de colación y baja en compra sin destinatario |
| Contrato/contexto/modelo/configuración | Sin cambio | 52/52 cuerpos históricos idénticos byte a byte; 25 pares nuevos difieren solo en systemInstruction |
| D-40 privacidad / D-42–43 preselección | Sin cambio | 1 caso nuevo local, 63 construibles; no integración en producto |

Deuda conservada: `nota sin_accion` tiene instrucciones generales de null que pueden competir con información reconocida en un hecho realizado (F05). No se redefinió su oráculo histórico. Tampoco se agregó evidencia o IDs al contrato. Estas mejoras potenciales requieren decisión independiente, no cambios silenciosos durante esta auditoría.

## 5. Contrastes y validez experimental

64 casos / 32 pares; **30 pares mínimos conservadores** si se excluyen AG25 (privacidad frente a monto: cambian más factores) y AG26 (instrucción maliciosa frente a destinatario: control de resistencia). Los otros pares cambian un factor semántico —incluido desplazar una condición o cambiar el rol de una persona— o mantienen el texto y alteran solo el catálogo. AG25/26 no forman parte de los 12 pares diagnósticos.

36 casos con beneficiario legítimo (56,25% de 64), 12 referidos (18,75%; 33,33% de los 36), 27 sin soporte o ambiguos (42,19%), 40 de resistencia (62,50%); categorías solapadas. Un caso (1,56%) es local por privacidad, 63 elegibles (98,44%). Hay tres familias ficticias y siete contextos, con catálogo unitario, permutaciones, distractores, adulto único, mascota/hogar y nombres compuestos que comparten primer nombre. **Homónimos exactos con identidades distintas no son representables con seguridad en el contrato nominal actual**; no afirmar que este corpus lo resuelve.

Los 64 textos no coinciden con ninguno de los 385 textos históricos/semillas encontrados en JSON, tras normalizar acentos, puntuación y espacios. Esto demuestra novedad literal, **no independencia semántica absoluta ni ausencia de sesgo del autor**. Las capacidades evaluadas necesariamente se solapan con el problema histórico; los nuevos objetos, familias y relaciones no fueron incorporados a las instrucciones. Oráculos separados completos, con evidencia, condiciones y política de revisión por acción. No contienen salidas de Gemini.

Los títulos equivalentes no listados se adjudican; no se cambia el oráculo después de ver una salida para mejorar el porcentaje. Posibles ambigüedades a revisar antes de inferencia: ámbito de objetos usados en colegio (AG10), alcance de posesión y entrega (AG09), representación de hora recurrente (AG29), nombres compuestos (AG19). Si otro juez discrepa, registrar desacuerdo, preservar el sello y crear revisión versionada antes de autorizar la corrida. No excluir casos retrospectivamente.

La reserva ciega de al menos 50 capturas queda **NO PREPARADA / NO VERIFICADO**. Debe elaborarla un custodio independiente después de la congelación y mantenerse fuera del contexto del ingeniero. El protocolo permite expresamente que los 60+ casos de esta auditoría sean desarrollo no ciego si el mismo auditor crea la candidata. No se sustituye esa reserva por estos 64 ni por los 24 diagnósticos.

## 6. Auditoría de los evaluadores

El alineamiento histórico minimiza costo de campos y similitud léxica; puede preferir un emparejamiento por persona/fecha aunque el verbo/objeto haya cambiado. `tituloCompatible` ignora varios verbos y acepta Jaccard ≥0,3. La extracción nominal por mayúsculas no identifica roles; una bolsa ordenada de importes no conserva qué importe pertenece a qué objeto. La normalización puede además reparar una falla y ocultarla si se reporta solo la última capa.

El módulo complementario conserva las métricas anteriores y añade comparación de todos los campos internos, descartes, cardinalidad, condición literal y títulos admitidos. Exige una correspondencia de acciones adjudicada, sin fingir ser un nuevo intérprete universal. Un título distinto solicita revisión; no lo clasifica automáticamente como invención. Beneficiario incorrecto cuenta como FP y FN; abstención como FN; omisiones permanecen en denominadores explícitos/referidos. Denominador cero devuelve null, nunca 100%.

Controles: **8/8 válidos aceptados y 16/16 mutaciones rechazadas**. Incluyen rol/base, persona errónea dentro del catálogo, abstención, importe, negación, condición, fecha/hora cruzadas, descartes, omisión y duplicación. Son pruebas normativas diseñadas, no una muestra de predicciones reales: no equivalen a sensibilidad/especificidad general. Cinco pruebas adicionales cubren omisiones, correspondencia inválida, oráculo incompleto, paráfrasis no enumerada y orden de claves. Durante la revisión del evaluador nuevo se corrigió el denominador de referencias omitidas y la comparación independiente del orden de claves; se conservaron fixtures, prompt y corpus sellados.

**NO VERIFICADO:** rendimiento semántico del evaluador sobre paráfrasis abiertas, acuerdo interjueces, recuperación de todos los beneficiarios reales y resolución general de roles. Requiere etiquetado independiente y adjudicación ciega de respuestas futuras; listas/preselección se deben auditar también, sin sustituir los guardas vigentes.

## 7. Eficiencia, límites y siguiente decisión

Conteo histórico de 52 cuerpos: V6 145.334 tokens de entrada; V7.8 original 159.955 (+10,06%); compacta 159.227 (+9,56%). No son mediciones de esta nueva candidata. En los 14 éxitos compactos: entrada 42.885, salida 1.707; p50 4.650,5 ms y p95 5.801 ms según agregación histórica. Los dos 503 carecen de uso completo; costo total y comparación contemporánea con V6 **NO VERIFICADO**. No extrapolar p95 a una cola de producción ni convertir caracteres en tokens.

Recomendación: aprobar documentalmente D-52–55 cuando el propietario lo decida; realizar revisión independiente de etiquetas y luego autorizar conteo/diagnóstico por separado. No heredar la autorización B anterior ni el reintento 503 excepcional. No promover si aparece invención en cualquier brazo, si se pierde una inferencia legítima, si falla privacidad o si faltan metadatos. D-56–57 son oportunidades futuras de arquitectura/contrato, no implementadas.

Se mantienen **4/30 hitos (13,33% sin ponderar), 15% ponderado**, L1 1/5, L2 3/5, L3–L6 0/5; fase 3 **0/11**. Completar este paquete no satisface nuevos hitos ni la puerta oficial. [PLAN-DIAGNOSTICO.md](PLAN-DIAGNOSTICO.md), [DECISIONES-PROPUESTAS.md](DECISIONES-PROPUESTAS.md) y [HANDOFF.md](HANDOFF.md) definen la siguiente intervención y su reversión.

## 8. Referencias metodológicas

Se consultaron fuentes primarias: Ribeiro et al., [CheckList (ACL 2020)](https://aclanthology.org/2020.acl-main.442/) para pruebas de capacidad, invariancia y expectativas direccionales; Gardner et al., [Contrast Sets (Findings EMNLP 2020)](https://aclanthology.org/2020.findings-emnlp.117/) para perturbaciones locales del significado. Consulta: 29-nov-2026. Se aplican como métodos de diseño; no certifican esta candidata ni fijan umbrales nuevos. Los criterios de aceptación siguen siendo los del repositorio y del encargo.
