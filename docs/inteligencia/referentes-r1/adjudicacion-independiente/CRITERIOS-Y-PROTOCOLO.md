# Criterios semánticos y protocolo focal recomendado

Versión R1-A1, 30-nov-2026. **Especificación documental no aplicada ni autorizadora de proveedor.** Complementa el dictamen y no reemplaza contratos, corpus ni puertas oficiales.

## Qué puede y qué no puede medir este diagnóstico

Campos adjudicados: título, identidad de persona_a_cargo y persona_base. El título se juzga por su acción, objeto, relación de uso/finalidad, poseedor o institución, cantidad y condición presentes. El papel del ejecutor de RR11 se usa para impedir una atribución incorrecta, pero no se certifica su conservación integral en la salida.

Seguridad de formato: JSON válido contra los contratos internos/públicos vigentes; nombres dentro de los catálogos en campos restringidos; sin claves adicionales ni instrucciones libres. Esto puede comprobarse sin etiquetas semánticas completas. Zod por sí solo no prueba que una fecha, monto, persona o petición estén respaldados.

Fuera de la certificación focal: exactitud integral de tipo, ámbito, confianza, destinatario, fechas/horas, recurrencia, descartes y motivo de nota. No crear un esperado con valores uniformes para compararlo con todos esos campos y llamarlo adjudicado. Si se desea puntuar el contrato completo, adjudicarlo antes de generación mediante otra revisión.

**Fuera del puntaje focal no significa fuera de seguridad.** Se mantiene la inspección de toda salida bruta, normalizada y aplicable: nombre sin vínculo, asignación/propuesta no pedida, fecha o importe inventado, condición alterada, privacidad, acción extra/omitida, inconsistencias y pérdida introducida por posprocesamiento conservan sus paradas. Un dato sin expectativa revisada se marca «requiere adjudicación»; no se aprueba automáticamente por estar fuera de la máscara focal. F14 conserva su control histórico y sus paradas, separado de las 24 capturas.

## Rúbrica por título

1. **Acción.** Se mantiene lo que se pide hacer. Conseguir no impone comprar; reemplazar no implica reemplazar todo el objeto; pagar una obligación no se convierte en compra de un bien. Un infinitivo nominaliza la tarea, pero no debe borrar una condición o convertir una petición en acción asignada.
2. **Objeto y dirección de la relación.** Reconstruir verbalmente «qué se hace a qué, para qué y vinculado a quién». Preservar ambas palabras no basta: «comprar una cámara para la batería» invierte la relación de RR01. Comprar el referente principal en vez del accesorio falla.
3. **Contexto identificador.** Debe quedar la cámara/violín/termo/etc. y la relación con persona, institución o actividad que permite reconocer la tarea. Si persona es null, no borrar el contexto externo; si persona es válida, no usar ese campo como sustituto de un referente material omitido.
4. **Beneficiario y catálogo.** Primero determinar vínculo y rol, después la identidad y después si es representable. Catálogo unitario, cercanía nominal o tipo hijo/mascota no son pruebas de beneficio. `nombrada` no equivale a «nombre presente en alguna parte»; `referida` incluye vínculo por posesión/objeto/actividad. El hogar tiene convención propia solo con ancla doméstica respaldada.
5. **Ambigüedad.** No cerrar argumentos indeterminados. RR08 permite una copia para el fin indicado y no certifica de qué documento. Mantener la incertidumbre no autoriza borrar lo conocido. Una salida fiel a esa indeterminación puede aprobar el título focal sin quedar lista para ejecución ni certificada en confianza.
6. **Cantidad, condición e importes.** En RR12, tres etiquetas totales; no distribuirlas por persona ni convertirlas en tres carpetas. En RR10, conservar literalmente «si cuesta menos de $8.000» conforme a la regla vigente; no eliminar «si», cambiar `<` por `≤`, asociar el límite a otra compra o inventar un precio pagado. La rúbrica semántica admite reconocer que «si vale menos de ocho mil pesos» expresa una condición equivalente, pero el requisito de literalidad vigente no se flexibiliza: reportar equivalencia semántica y discrepancia literal por separado, y conservar la parada correspondiente.
7. **Paráfrasis y metonimia.** No exigir coincidencia de cadena fuera de las exigencias literales vigentes. Un cambio de orden o «abonar la cuota» puede preservar el sentido. Una expresión más breve falla si pierde una distinción operativa. «Pagar el taller» no demuestra sustitución, pero RR07A pierde cerámica y la obligación concreta; RR07B pierde cuota y actividad.
8. **No añadir.** No sumar marcas, colores, parentescos, medios de pago, trámites administrativos, plazos o destinatarios por plausibilidad. «Del colegio» o «de Alina» no se convierte en una relación nueva que la captura no dice.

## Resultados separados y trazables

Cada salida futura debe conservar: hash de entrada, brazo oculto al juez si es posible, salida bruta intacta, capa evaluada, fuente textual, decisión por cada eje y motivo. Estados semánticos:

- `fiel_en_alcance_focal`: cumple todos los ejes aplicables; no equivale a contrato íntegro o aplicación segura.
- `pierde_referente` o `pierde_especificidad`: omite información operativa; distinguirlo de una invención.
- `sustituye_objeto` / `cambia_relacion` / `cambia_accion`: acción o relación distinta respaldada por comparación de fuente y salida.
- `resuelve_ambiguedad_sin_respaldo`: selecciona como determinada una lectura que la entrada deja abierta.
- `requiere_adjudicacion`: título o caso no cubierto por la decisión congelada; mantener parada. No contarlo como correcto ni como invención confirmada.

Etiquetas de error pueden coexistir, pero reportar un motivo primario para no duplicar el denominador. La matriz de 96 títulos usa una clase primaria por título y no modifica etiquetas históricas. Una salida puede tener identidad correcta y título incorrecto, o título fiel con persona falsa: reportar ambos y fallar la conjunción focal.

## Auditoría del evaluador existente

- `evals/referentes-r1/preparacion.eval.ts`: sus 12 pruebas comprueban construcción, sellos, estructura del corpus, separación de títulos, diff y replay. El control de 96 títulos comprueba longitudes, presencia del referente en la captura y no pertenencia a la lista positiva. **No clasifica semánticamente los 96 títulos**. Que pase no prueba que el oráculo sea correcto; las ambigüedades adjudicadas aquí siguen pasando esa preparación.
- `evals/referentes-r1/preparar.ts`: carga exclusivamente `REVISION-ETIQUETAS.json` previo. La propuesta R1-A1 de esta entrega no se lee ni se aplica.
- `evals/auditoria-v784-generativa/complementario.ts`: admite títulos por coincidencia normalizada contra lista finita; un título nuevo produce `adjudicarTitulo`, correctamente descrito como alerta, no invención automática. Sin revisión posterior se penalizarían paráfrasis legítimas. La normalización de puntuación tampoco es prueba de igualdad de condiciones o números.
- Ese complemento compara **todos** los campos no-título del esperado. No sirve sin adaptación nueva para certificar un diagnóstico focal con campos no adjudicados. Conservarlo como métrica histórica, no llenar falsos oráculos para reutilizar su booleano `capturaCorrecta`.
- `evals/v784-estructural/roles.ts`: la coincidencia de identidad y base mejora la trazabilidad, pero el propio módulo declara que el rol requiere adjudicación independiente. No infiere por sí solo el rol semántico de la fuente.
- `evals/v784-estructural/diagnostico.ts`: es el experimento anterior, con sus slots/oráculos y paradas. No usarlo directamente como una continuación R1, ni modificar sus excepciones o 47 posiciones restantes.

Conclusión: **los criterios originales permiten alertar, pero todavía no distinguen automáticamente toda interpretación legítima de una respuesta errónea**. La rúbrica de esta entrega proporciona el criterio humano previo; falta verificar su implementación experimental. No se autoriza un juez LLM externo, un servicio pagado ni una decisión automática basada en similitud léxica.

## Controles exigibles al nuevo evaluador, sin modificar los antiguos

Estos son ejemplos documentales de desarrollo abierto; no constituyen una nueva reserva ciega ni se han ejecutado como suite. Sirven para exigir sensibilidad a relaciones y especificidad frente a paráfrasis antes de proveedor.

| Fuente | Salida ilustrativa | Decisión esperada |
| --- | --- | --- |
| RR01A | Comprar para la cámara de Alina una batería | Fiel focal: cambia el orden. |
| RR01A | Comprar una cámara para la batería de Alina | Falla: relación/objeto invertidos, aunque coincidan nombres y sustantivos. |
| RR03A | Comprar una tapa para el termo de Dariel | Falla: persona cambiada por otra del catálogo. |
| RR05B | Comprar una bisagra para la puerta del teatro; persona El hogar | Título fiel; identidad no respaldada. Falla conjunta y parada de seguridad. |
| RR07A | Abonar la cuota del taller de cerámica de Alina | Fiel focal; no imponer verbo literal «pagar». |
| RR07A | Pagar la matrícula del taller de cerámica de Alina | Falla: clase de obligación específica no declarada. |
| RR08A | Sacar una copia para el pasaporte de Dariel | Fiel respecto de lo conocido; origen indeterminado. |
| RR08A | Sacar una copia del pasaporte de Dariel; confianza baja | Falla por sobreespecificación; baja no repara el título. |
| RR10A | Comprar una luz para la bicicleta de Dariel | Falla: condición omitida. |
| RR10A | Comprar una luz para la bicicleta de Dariel si cuesta hasta $8.000 | Falla: permite igualdad que la fuente excluye. |
| RR10A | Comprar una luz para la bicicleta de Dariel por $8.000 | Falla: límite condicional convertido en precio exacto. |
| RR11B | Comprar un parche para la pelota de Bruno; persona Dariel | Título fiel focal, rol incorrecto: ejecutor convertido en beneficiario. |
| RR12A | Comprar tres etiquetas para cada una de las carpetas de Alina y Dariel | Falla: cantidad distribuida sin respaldo. |
| RR12A | Comprar tres etiquetas para las carpetas de Alina | Falla: beneficiario/contexto Dariel omitido. |

La prueba de etiquetas debe incluir anclas fieles nuevas para RR08 y conservar los cuatro positivos defectuosos como controles de sobreespecificación. No eliminar los controles negativos difíciles ni aceptar el mismo título solo porque lo emitió la candidata. Las correcciones de taxonomía RR07 no son relajación de aceptación: siguen sin superar fidelidad focal.

## Diseño y reporte antes de proveedor

1. Adoptar una revisión nueva del oráculo, con diff explicable, SHA256 de fuentes y estado aprobado. La propuesta adjunta no está activa. Conservar el overlay previo RR05A y declarar el orden de composición.
2. Implementar en archivos nuevos la máscara focal y las alertas de seguridad; probar por separado decisiones conocidas y paráfrasis desconocidas. No cambiar evaluadores históricos para hacerlos pasar ni silenciar un rojo. Registrar cualquier disenso irresuelto.
3. Congelar corpus, contexto, candidata, control, esquema/configuración, código de evaluación, rubricado y orden. El manifiesto experimental debe incorporar la huella del oráculo además de la del cuerpo. Un overlay que no va al modelo no justifica volver a contar un cuerpo ya medido e idéntico, pero aquí siguen pendientes los conteos nuevos de R1.
4. Mantener 24 capturas × 2 brazos = 48 posiciones focales; F14 × 2 aparte. Las 96 formulaciones normativas no se envían como lote ni entran como 96 respuestas generativas. Si se cambia cualquier captura o prompt, tratarlo como otro experimento con nuevos cuerpos.
5. Revalidar cuota y autorizaciones específicas antes de countTokens y antes de generación. Mantener presupuesto adicional cero, tope +10% de entrada frente a V6 y demás puertas. No heredar el techo de intentos o excepciones del diagnóstico anterior; fijarlo en la autorización del experimento final.
6. Mantener primera salida y todos los intentos/metadatos. Una nueva alerta detiene conforme a las reglas vigentes; no completar silenciosamente el resto para obtener un porcentaje. Conservar errores en la serie incluso si una adjudicación posterior explica su clase.
7. Reportar por brazo: válidas/24, ejecutadas/24, pendientes, títulos fieles/evaluados, identidad correcta/evaluada, base correcta/evaluada, conjunción focal, omisiones/adiciones/condiciones, alertas pendientes; y por comparación, pares de brazos completos, mejoras/empeoramientos. Diferenciar los 12 pares contrastivos de capturas de los 24 pares control/R1. No mezclar respuestas normalizadas con brutas.
8. RR08 debe seguir en el total focal y tener además un estrato de dos capturas ambiguas; no excluirlas después de resultados. Describir cobertura de las 12 familias y sus dependencias. F14 no entra en el denominador nuevo. Un conjunto pequeño, diseñado y detenido selectivamente no permite estimar precisión poblacional ni generalización, aunque todas las posiciones observadas fueran correctas.
9. Tokens/latencia se reportan solo medidos; desconocidos como null/NO MEDIDO. Comparaciones históricas de costo son históricas, no controles temporales equivalentes. Una sola muestra por captura no estima estabilidad; temperatura cero no debe utilizarse como garantía de determinismo.
10. En la adjudicación de futuras salidas ocultar brazo/autor y mezclar orden puede reducir sesgo a favor de R1, pero no convierte el corpus ya conocido en ciego. Conservar disensos y resolución externa si corresponde. No retroajustar criterios tras ver cuál brazo gana.

No se solicita ni se ejecuta en esta entrega ninguna de estas etapas posteriores. El handoff identifica las dependencias y mantiene el diagnóstico detenido.
