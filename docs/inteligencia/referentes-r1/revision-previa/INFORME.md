# R1 · revisión previa de etiquetas y preparación de adjudicación

30-nov-2026, Chile. Tarea 2.6-R1-R. Rama `revision-etiquetas-referentes-r1`, desde R1 publicada en `1fa9d27e9f703a6b5ef06c4d1d4ff7ea5c35a79f`.

## Dictamen y alcance

La revisión completa de 24 capturas y 96 títulos propuestos encuentra tres puntos de adjudicación antes de una evaluación focal válida. No habilita proveedor. No modifica candidata, cuerpos, corpus, expectativas, evaluadores ni autorizaciones. La revisión procede del mismo contexto de ejecución, con conocimiento de AG01A/AG01B y R1: **no es revisión externa, independiente ni ciega**. Las clasificaciones son propuestas razonadas para revisión, no verdad adjudicada ni respuestas de IA evaluadas.

[REVISION-96-TITULOS.json](REVISION-96-TITULOS.json) registra cada título y cada rol. De los 48 títulos positivos propuestos, 44 son compatibles en este alcance y cuatro requieren adjudicar ambigüedad. Las 48 mutaciones se reparten en 24 pérdidas de referente, 23 sustituciones de objeto y una pérdida de especificidad cuya clase original de sustitución resulta discutible. Estos números son revisión normativa, no exactitud del modelo.

## Hallazgos

### R1-R01 · copia para el pasaporte no determina copia del pasaporte

RR08A: «Para el pasaporte de Dariel hace falta una copia; sacarla». RR08B cambia a «un invitado». Los cuatro títulos positivos convierten el vínculo de finalidad en objeto: «Sacar una copia del pasaporte…». La fuente también admite una copia de un documento requerido para obtener el pasaporte. No impone inequívocamente qué se copia.

Propuesta conservadora: mantener ambos casos como pruebas de ambigüedad; conservar «Sacar una copia para el pasaporte de Dariel/de un invitado» y marcar el documento por aclarar. Otra opción es crear una revisión nueva de las capturas que diga explícitamente «copia de ese pasaporte» y medirla como caso inequívoco. No editar la versión sellada ni mantener las dos lecturas como si fueran equivalentes en exactitud. Cambiar capturas cambia cuerpos y huellas: requiere manifiesto nuevo y recalcular el plan de conteo, sin heredar automáticamente los 100 cuerpos anteriores.

### R1-R02 · rol de RR11A inconsistente con posesión

«Bruno va a comprar un parche para la pelota de Dariel» etiqueta Dariel como `nombrada`. La regla 4 incluye posesión/objeto como vínculo `referida`; RR03A y RR10A emplean esa categoría para relaciones equivalentes. Propuesta: adjudicar `referida`, conservando Dariel y distinguiendo a Bruno como ejecutor. No convertir «va a» en petición ni dirigir propuesta a Bruno: el tipo sigue la regla vigente de tarea con confianza baja. La etiqueta original queda intacta hasta la decisión.

### R1-R03 · “pagar el taller” no prueba sustitución de objeto

RR07A propone «Pagar el taller de Alina» como sustitución. “Pagar el taller” puede referirse al pago de su cuota. El título pierde “cerámica” y detalle, pero no acredita por sí mismo que se cambió la acción por otra. Propuesta: reclasificarlo como pérdida de especificidad y evitar usarlo para certificar detección de sustituciones. No cambia su fuente ni la etiqueta vigente.

## Candidata y diseño experimental

El diff conserva las otras reglas y los ejemplos, y cambia formulación y posición de la regla de título simultáneamente. Una eventual mejora solo se podría atribuir al paquete R1 completo; atribuirla exclusivamente al orden requeriría una ablación aparte, no incluida ni autorizada.

La regla nueva «si es ambiguo, no elijas» no define por sí sola el valor exacto de todos los campos en cada ambigüedad. No completar etiquetas de confianza/ámbito/tiempo por un molde para aprobar la prueba. El alcance focal debe declararse título y rol, con validación estructural separada; cualquier certificación del contrato completo necesita etiquetas revisadas de sus demás campos. R1-R01 ejemplifica por qué esa delimitación importa.

El riesgo de inventar contexto al “resolver” elipsis sigue abierto. Preservar contexto explícito y resolver solo un antecedente único son exigencias compatibles; falta observar si el modelo las cumple. Ninguna respuesta nueva permite afirmar que R1 corrigió AG01A/AG01B o F14.

## Siguiente revisión concreta

Usar [ENCARGO-ADJUDICACION.md](ENCARGO-ADJUDICACION.md). Un revisor distinto debe declarar su exposición previa, examinar fuentes y títulos antes de futuras respuestas, emitir sus decisiones y sellarlas antes de proveedor. Esta tarea no otorga ese carácter independiente a la sesión actual.

Hasta cerrar hallazgos, el conjunto de 50 cuerpos sigue siendo preparación histórica de R1, no un experimento semánticamente aprobado. La propuesta de hasta 100 conteos necesita autorización específica sobre el manifiesto final. No reinterpretar «Continúa» como aprobación de etiquetas alternativas ni levantar la parada de AG01B.

## Evidencia, límites y reversión

Resultados reproducidos se documentan en `VERIFICACION.json` y los registros de esta carpeta. No hay nuevas llamadas Gemini/countTokens. No se cambian producción, main, fase-2, contratos, BD o privacidad. D56/D57 permanecen pendientes. Plan formal 4/30 hitos y 15% ponderado; esta revisión no cumple un nuevo hito de aceptación.

Reversión: abandonar esta rama o revertir sus nuevas notas y las tres anotaciones de estado. Las fuentes selladas permanecen disponibles e idénticas.

## Control de entrega §14.2

1 Sí, una revisión previa. 2 Sí, arnés reproducido sin cambiar pruebas (registro adjunto). 3 Sí, documentación de evaluación. 4–8 No aplica: sin datos persistentes ni pantalla nueva. 9 Sí. 10 No aplica: sin cambios visuales. 11 Sí, solo material sintético. 12 Sí, tres documentos de estado. 13–14 No aplica: sin acciones de producto. 15 Sí, sin contenido clínico nuevo. 16 No aplica: sin marca o interfaz modificada. 17 Sí. 18–19 No aplica: documentación sin componentes ni animaciones. 20 Sí, no se introduce lenguaje de reproche ni exposición familiar.
