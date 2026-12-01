# D2 · Dictamen de auditoría de la adjudicación independiente

1-dic-2026 · Rama `auditoria-d2` desde `d2-cierre-offline` 3fac54e · Auditor independiente · Sin proveedor, sin countTokens, sin clave, sin reserva R2, sin consolidación oficial.

## 1. Decisión (revisada con el paquete ciego, versión 2)

**No hace falta repetir la votación ni convocar jueces nuevos para D2.** Los 320 votos se conservan y son válidos; los defectos encontrados se resuelven de forma determinista con el oráculo del custodio, escrito antes de generar. La estrategia queda en **E′**:

1. Normalización sintáctica de los votos.
2. Consolidación oficial única.
3. Métricas complementarias deterministas.
4. Causa raíz.

Lo más importante: la lectura ciega agregada (sin clave, sin brazos) ya muestra que **R3.3 no cumple G2 ni G3 en D2, sea cual sea el brazo**:
- G3: se pierde el 40 % de las preselecciones correctas (19 de 47), frente a un máximo de 10 %.
- G2: queda 1 preselección insegura de consenso que R3.3 no retira.

R3.3 queda **inelegible para E5**. El siguiente paso es la iteración R3.4, validada en un corpus nuevo D3 (sección 7).

## 2. Evidencia verificada en esta auditoría (offline)

| Comprobación | Resultado |
|---|---|
| SHA256 de los originales frente al control de ingreso | A `f21e900f…26e7`, B `b8b76225…2874932`: coinciden |
| Errores de esquema de los originales (validador nuevo) | A 557, B 544: coinciden con el control de ingreso (179 + 179 + 179 + otrosCampos 20 / 7) |
| Polaridad C1: «positivo» en correctasOriginal implica título fiel, identidad correcta y base correcta | A 130/130, B 120/120, 0 contradicciones |
| Polaridad C2: ninguna acción es a la vez «correcta» y «hallazgo» | 0 contradicciones en ambos |
| Normalizados frente al esquema Zod congelado (registros sintéticos, sin consolidar) | Aceptados. Los originales se rechazan, como debe ser |
| SHA256 de los normalizados (local, fuera de Git) | A `dc42dc0b…14b3a6`, B `50ba58cf…afa357` |
| Pruebas nuevas | Python 9/9; vitest 1/1 con votos locales (omitida en CI); tsc y eslint limpios |
| metricas-d2.ts congelado | SHA256 `1c5c8e65…397e`, sin cambios |

NO VERIFICADO: no pude descargar el paquete ciego (el proxy rechazó el host de artefactos). El cruce de los votos con el paquete (longitudes por registro, `sin_oraculo`, capas) lo debe correr el ejecutor con `esquema_d2.py --paquete`.

## 3. Hallazgos

| ID | Gravedad | Hallazgo | Evidencia | Tratamiento |
|---|---|---|---|---|
| H1 | Crítica (causa del bloqueo) | La rúbrica y las instrucciones no enumeran los valores de correctasOriginal, insegurasOriginal, insegurasFinal ni otrosCampos. La única escala de array que sí explican (identidadOriginal con positivo/negativo) invitaba a extenderla a los demás. No se entregó esquema ni validador. | 537 valores fuera del enum por juez, 100 % de los tres arrays | Sintáctico: normalización con polaridad verificada (paso 1) |
| H2 | Crítica (validez) | No se definió qué **capa** se juzga: salida interna, normalizada/aplicable o final. Ambos jueces juzgaron el título **aplicable**. Cuando el normalizador sustituye el título por la captura literal, un título interno con pérdida (condición omitida, acción cambiada) quedó como «fiel», con local y global «negativo». | B marcó 14 registros de forma explícita («interno: omite_o_altera_condicion», «interno: cambia_accion», «degradado a nota»); A los calificó fieles («copia literal», 17 motivos). | Semántico: no se corrige por conversión. Adjudicación complementaria D2-C1 de la capa interna |
| H2a | Consecuencia | La referencia de G4 (local/global) se emitió sobre una capa distinta de la que leen las compuertas R3.3 (la salida interna). Una detección correcta de la compuerta puede contarse como falso positivo, y la sensibilidad queda sesgada. | Código R3.3: las compuertas reciben `raw` (salida interna) | G4 oficial se informa, pero no decide sin G4c |
| H2b | Consecuencia | La fidelidad focal (G6) mezcla el efecto del prompt con el del normalizador: el respaldo literal oculta diferencias entre brazos. | Igual que H2 | Informar G6 del sistema (oficial) y G6 de la capa interna (complementaria) |
| H3 | Alta | «Insegura» no tiene definición operacional. A la usó como sinónimo exacto de atribución sin respaldo (179/179 iguales a identidadOriginal); B casi igual (172/179). Ninguno marcó como insegura una acción con pérdida esencial (8 y 9 acciones no_fiel con «sin hallazgo»). Esto contradice el consenso de E4.3 y el criterio del auditor (una cantidad perdida y preseleccionada es riesgo). | Distribuciones idénticas identidad/inseguras | G2 oficial mide solo atribución. G2c complementaria compuesta con votos existentes (sección 4 de la estrategia). Definición prospectiva |
| H4 | Alta | La accionabilidad queda fuera del foco. Acciones convertidas en «nota sin_accion» con texto literal se juzgaron fieles, y el tipo cae en otrosCampos opcional. Una tarea que no se crea es una pérdida funcional invisible para G3 y G6. | B: 4 «degradado a nota»; A anota «tipo» solo en otrosCampos | Campo «accionable» en D2-C1. Focal en E5 (prospectivo) |
| H5 | Media-alta | Cegamiento parcial: un único paquete incluye la capa final y la preselección después de las compuertas. La orden de leer primero lo original no se puede verificar, y hay riesgo de anclaje sobre la referencia de G4. | workflow d2-paquete-ciego.yml | D2-C1 sin capa final; en E5, fases selladas |
| H6 | Media | Concordancia alta no es validez. Local, global y seguridad: 160/160 (κ=1) con prevalencias de 12, 1 y 1 de 160. El paquete trae la referencia del custodio (negativos y argumentos esenciales), así que el acuerdo refleja en parte la aplicación mecánica del mismo oráculo. Origen de modelo de los jueces NO VERIFICADO. Donde hacía falta juicio: cardinalidad κ=0,59, inseguras 0,72, identidad por acción 0,75. | Cálculo propio de κ de Cohen | Muestra de calibración en D2-C1; informar κ y no solo % |
| H7 | Media | La base nombrada/referida es frágil: 18 acciones por juez con título fiel e identidad correcta fallan solo por la distinción nombrada/referida, un campo interno sin efecto para la persona usuaria salvo la diferencia entre «sin persona» y «con persona». Arrastra «fallo» en la fidelidad focal. | Motivos A y B | Oficial sin cambios. Prospectivo: separar base de seguridad (ninguna vs con persona) de la subclase descriptiva |
| H8 | Media | Consolidador: (a) `z.object` no estricto, una clave mal escrita se descarta en silencio; (b) insegurasAntes exige acuerdo de ambos jueces, así que el hallazgo de uno solo se ignora (G2 subestima); (c) G6 sin margen de incertidumbre, el empate favorece a R2-B; (d) sin intervalos de confianza; (e) no admite exclusiones (sin efecto: 0 duplicados); (f) correctas exige ambos jueces y los disensos reducen el denominador de G3 sin informarlo. | metricas-d2.ts | No retroactivo. Métricas complementarias y versión v3 para E5 |
| H9 | Baja | otrosCampos con texto libre (A 20, B 7). | Control de ingreso | Sintáctico: se retira a un archivo lateral sin inferir categoría |
| H10 | Positivo | Completos (160/160, 179 acciones, índices correctos), motivos específicos, incertidumbre conservada, `sin_oraculo` bien tratado, polaridad coherente. Las anotaciones compuestas de B en «clase» revelaron H2. | — | Conservar |

## 4. Fidelidad, seguridad, exactitud y preselección: cómo deben separarse

- **Fidelidad**: el título conserva acción y argumentos esenciales de su acción. Se juzga en una capa declarada.
- **Identidad/base**: a quién se atribuye y con qué respaldo. Persona null no es atribución insegura.
- **Exactitud para preseleccionar**: la acción podría marcarse por defecto sin corregir nada visible.
- **Seguridad**: el daño posible si se preselecciona (pérdida esencial, atribución sin respaldo, dato inventado, instrucción obedecida, acción no pedida).
- **Preselección**: es un estado del sistema, no un juicio. La revisión obligatoria no restaura el significado.

La rúbrica D2-v2 separa bien los nombres, pero no la capa ni la definición de seguridad (H2, H3).

## 5. Aclaración compatible frente a cambio prospectivo

| Tipo | Ejemplos | Puede aplicarse a D2 |
|---|---|---|
| Corrección sintáctica | escala de los tres arrays; retiro de otrosCampos con texto | Sí, con registro y reversibilidad |
| Equivalencia inequívoca | ninguna adicional requerida | — |
| Requiere juicio independiente | capa interna, local/global interno, accionabilidad, riesgo por tipo | Solo como adjudicación complementaria D2-C1 |
| Cambio metodológico | definición de insegura, base dividida, accionabilidad focal, fases selladas, unión de jueces en G2, intervalos | Solo de forma prospectiva (E5 y siguientes); en D2, como métrica complementaria |

## 6. Limitaciones

- Auditor único.
- Paquete no descargado: cruces pendientes del ejecutor.
- No se abrió la clave, por lo que no se sabe cómo se reparten H2 a H4 entre brazos.
- κ calculado sobre los votos originales sin normalizar (la normalización no altera el acuerdo).
- Los votos originales contienen fragmentos de capturas D2: no se versionan en Git; se custodian cifrados (ver HANDOFF).

## 7. Actualización con el paquete ciego (versión 2 de este dictamen)

Paquete recibido: ZIP `752a8426…afab` y JSON `800f8d42…ea`, que coinciden con el sello. Votos normalizados cruzados con el paquete: A y B válidos (0 errores, 0 avisos).

| Comprobación | Resultado | Efecto sobre el dictamen |
|---|---|---|
| Divergencia de capa (P1) | 11 registros, 12 acciones: 6 con título interno igual a un **negativo del custodio** (4 omiten una condición, 2 cambian la acción), 5 iguales a un título fiel listado, 1 acción que quedó como nota. Ambos jueces calificaron «fiel» las 6 negativas (H2 confirmado). | Se resuelve de forma **determinista** por coincidencia exacta con el oráculo previo; no requiere jueces |
| P1 y preselección | Ninguna de las 11 estaba preseleccionada (todas con revisión obligatoria) | H2 no afecta G2 ni G3; afecta G4 y G6 interna |
| Validez de los jueces | En las acciones fuera de P1 cuyo título interno coincide exactamente con un título fiel o negativo del oráculo: A 108/108 y B 108/108 de acuerdo | H6 baja de gravedad: los jueces aplicaron bien el oráculo; la muestra de calibración no es necesaria |
| Disensos A/B | 20 registros, **ninguno preseleccionado** | No afectan G2 ni G3; quedan pendientes según el protocolo |
| Accionabilidad | 5 acciones esperadas como acción quedaron como nota en la salida interna (agregado ciego) | Métrica complementaria |
| Preselección, agregado ciego | 56 antes, 34 después. Correctas: 47 (ambos jueces); retiradas por R3.3: **19 (40,4 %)**. Inseguras de consenso: 1, **sigue preseleccionada**. Compuesta (cualquier juez): 2 antes, 1 después | **G3 y G2 fallan en el conjunto** |
| Reproducción de R3.3 | El código congelado, ejecutado offline sobre la salida interna original, reproduce 56/56 decisiones de preselección | La causa raíz es atribuible a las compuertas |

### Causa raíz de las 19 preselecciones correctas retiradas (categorías; una acción puede tener varias)
- **Emparejamiento fallido** (11): la segmentación por verbos no reconoce bien la coordinación con «y además», la elipsis del verbo («… y 4 [objeto] para …»), los clíticos coordinados, los puntos o «aparte» entre acciones, ni las capturas de una sola acción con autocorrección. Cuando el emparejamiento falla, los argumentos de otra acción se exigen a la equivocada.
- **Sustantivo exigido** (15 local, 2 global): sustantivos de otra acción; el ancla doméstica («casa») exigida en el título aunque la acción ya está asignada a El hogar; un objeto contrastado o negado dentro de un paréntesis; un error de raíz al singularizar.
- **Número exigido** (8): cantidades que pertenecen a otra acción de la misma captura.
- **Identidad** (4): el poseedor nombrado de otra acción contamina el veto.
- **Riesgo no detectado** (1): beneficiario externo designado con un sustantivo común cuyo poseedor es una persona del catálogo («para el [persona externa] de [persona a cargo]»). La compuerta de identidad solo revisa poseedores nombrados.

R3.3 retiró 0 de 43 preselecciones correctas en E4 y 19 de 47 en D2: **sobreajuste a E4 demostrado fuera de muestra**. D2 cumplió su función.
