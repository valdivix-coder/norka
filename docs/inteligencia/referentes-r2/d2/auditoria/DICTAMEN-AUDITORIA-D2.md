# D2 · Dictamen de auditoría de la adjudicación independiente

1-dic-2026 · Rama `auditoria-d2` desde `d2-cierre-offline` 3fac54e · Auditor independiente · Sin proveedor, sin countTokens, sin clave, sin reserva R2, sin consolidación oficial.

## 1. Decisión

**Los 320 votos originales se conservan y son recuperables, pero no bastan por sí solos para decidir las compuertas G2, G4 y G6.**

- El bloqueo de ingreso es **sintáctico** y se resuelve con una normalización determinista cuya polaridad quedó verificada: 0 contradicciones en ambos jueces.
- La auditoría encontró además **dos defectos semánticos de diseño** que ninguna conversión puede corregir:
  - la **capa** de la respuesta que se juzga no está definida;
  - el concepto **«insegura»** no tiene definición operacional.
- Estrategia: **E (híbrida)**. Detalle en `ESTRATEGIA-SUBSANACION-D2.md`.
  1. Normalización sintáctica.
  2. Consolidación oficial única con el consolidador congelado.
  3. Adjudicación complementaria focalizada de la capa interna, con dos jueces nuevos.
  4. Métricas complementarias rotuladas como tales.
- No corresponde reemitir ni readjudicar todo (B o D).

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
