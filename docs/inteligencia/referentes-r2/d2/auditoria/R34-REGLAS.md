# R3.4 · Catálogo de reglas (C2 del DICTAMEN-S7)

1-dic-2026 · Rama `r3-4-offline` · Paso 2 de 6 · Solo diseño: ninguna regla está implementada. Base empírica: [causa primaria ciega](resultados/CAUSA-PRIMARIA-CIEGA.json) (C1, CI 46706458422) y replay local de R3.3 en E4. Sin proveedor ni clave de brazos.

## Principios (vinculantes para los pasos 3 a 5)
1. **Solo se toca `compuertas.ts` de R3.x.** Prompt, normalizador, consolidador, oráculos y votos quedan congelados.
2. **Las compuertas solo degradan.** Ninguna regla crea preselecciones ni cambia títulos o personas.
3. Cada regla queda detrás de una bandera en `R34_REGLAS` (todas activas por defecto) para la ablación R7 del dictamen.
4. **Relajar no puede crear falsos negativos.** Cuando una regla deja de exigir algo localmente, la captura completa se comprueba con multiplicidad (C5). Unidad de multiplicidad (precisión del paso 3):
   - cada par distinto *número o monto + núcleo nominal siguiente* de la fuente («dos tapices», «dos manteles») debe estar cubierto por algún título que contenga ambos;
   - un número o monto sin núcleo siguiente solo exige su valor;
   - condiciones y sustantivos exigen presencia en la unión de los títulos.

   La mención repetida de la misma entidad («dos mosaicos … pulir los dos mosaicos») cuenta una vez. Contar apariciones crudas degradaría toda referencia anafórica (prueba B (+) número ajeno).
5. Sin vocabulario de objetos o verbos concretos, como en R3.3. Las únicas listas cerradas son gramaticales (artículos, preposiciones, marcadores de negación o corrección) y las ya existentes.
6. Pruebas de mecanismo con frases nuevas: no se copian ni parafrasean capturas de E4 o D2. Vocabulario sintético en la línea de las pruebas R3.3 (mosaico, mantel, Amaro, Zulema, Odette).

## Detecciones verdaderas que ninguna regla puede perder (criterio R3)
| Corpus | Qué | Mecanismo actual |
|---|---|---|
| E4 | Argumentos: 21 detecciones verdaderas (11 estructural, 10 R2-B). Ejemplo: posición 43 detecta con `no_emparejado` + número + sustantivo | Local y no emparejado |
| E4 | Identidad: 11/11 positivos, incluidos 91 y 92 («otro poseedor nombrado» junto a `no_emparejado`) y 101 | Veto de poseedor con alcance de la captura entera |
| E4 | 6 riesgos preseleccionados → 0 (28, 63, 92 / 13, 64, 91) | Varios |
| D2 | Argumentos: 8 TP oficiales y 12 internos; identidad 5 TP | Varios |
| D2 | Las 6 acciones internas no fieles de P1 siguen sin preselección | Revisión obligatoria previa |

## Reglas
Las instancias citan códigos ciegos e índice de D2 (C1). Ninguna cita revela un brazo.

### R34-A · Emparejamiento inseguro → cobertura de captura (relaja)
- **Falla en R3.3.** `segmentar` solo abre segmento si el trozo empieza por un verbo. Los trozos sin verbo (elipsis «… y 4 velas», sujeto antepuesto, autocorrección) se pegan al segmento anterior o al antecedente. `emparejar` exige el mismo lema. Si una acción queda sin segmento, recibe `no_emparejado` y se le exige la captura entera; si un segmento queda sin acción, todas las acciones reciben `no_emparejado` global.
- **Cambio.** Si el emparejamiento es inseguro (alguna acción sin segmento, algún segmento sin acción o un número de segmentos distinto del de acciones no-nota), la captura pasa a **modo compartido**:
  - no se exigen argumentos locales;
  - se aplica la cobertura con multiplicidad del principio 4 sobre la fuente activa (sin descartes ni tiempo representado);
  - `no_emparejado` deja de degradar por sí solo y degrada solo si falla la cobertura (una acción omitida deja sus argumentos fuera de todo título);
  - identidad conserva el alcance de la captura entera (protege E4 91, 92 y 101).
- **Instancias D2 (11 acciones, 11 capturas):** 0692…[0], 23182…[0], 2aaa…[0], 2f0ad…[0], 41563…[0], 6efa…[0], 8407…[0], 856e…[0], b05a…[0], bd25…[0], d0fa…[0].
- **Pruebas de mecanismo:**
  - (+) elipsis con dos acciones tituladas completas → sin degradación;
  - (+) sujeto antepuesto («Odette va a pulir el mosaico») con título completo → sin degradación;
  - (+) autocorrección en una acción («dos, no, tres manteles») con «tres» en el título → sin degradación.
  - (−) segunda acción omitida («pulir el mosaico y doblar el mantel» con un solo título) → degrada por cobertura;
  - (−) número perdido en modo compartido → degrada;
  - (−) el mismo sustantivo dos veces en la fuente y una en los títulos → degrada (multiplicidad).
  - (mantener) coordinación ordinaria bien emparejada: sigue en modo local y sin cambios.

### R34-B · Argumento de otra acción (relaja)
- **Falla.** Con emparejamiento seguro, `faltantes` puede exigir a una acción un número o sustantivo que la fuente atribuye a la vecina: un segmento demasiado largo o el antecedente compartido mal asignado.
- **Cambio.** Una evidencia local de número, monto, condición o sustantivo se descarta si el fragmento está en el título de otra acción de la misma captura, **siempre que** la cobertura con multiplicidad de la captura se cumpla. Si no se cumple, degradan todas las acciones implicadas.
- **Instancias D2 (8 acciones, 6 capturas):** 1ac61…[0], 2aaa…[0], 2aaa…[1], 4b43…[0], 8407…[0], 856e…[0], d0fa…[0], d0fa…[1].
- **Pruebas:**
  - (+) número ajeno («pulir dos mosaicos; doblar tres manteles» con antecedente compartido) no se exige a la primera acción;
  - (+) sustantivo ajeno;
  - (+) monto ajeno.
  - (−) el número aparece en la otra acción pero falta una de sus dos apariciones → degrada;
  - (−) el argumento no está en ningún título → degrada;
  - (−) la condición pertenece a ambas acciones y falta en una → degrada.
  - (mantener) dos acciones con argumentos propios completos.

### R34-C · Poseedor de otra acción no veta (relaja identidad, con límite estricto)
- **Falla.** Con alcance de identidad amplio, «de N» de la acción vecina activa «otro poseedor nombrado: N» sobre la acción asignada a otra persona.
- **Cambio.** El veto por N se suprime para la acción *i* solo si se cumplen las tres condiciones: N aparece literalmente en el título de **otra** acción *j*; N **no** aparece en el título de *i*; y la captura tiene al menos dos acciones no-nota. En cualquier otro caso, el veto se mantiene.
- **Instancias D2 (4 acciones, 2 capturas):** 2aaa…[0], 2aaa…[1], d0fa…[0], d0fa…[1]. Siempre coexisten con R34-B.
- **Pruebas:**
  - (+) «pulir el mosaico de Odette; doblar el mantel para Amaro» con dos títulos → sin veto en la segunda;
  - (+) la misma situación con orden invertido;
  - (+) la misma situación con tres acciones.
  - (−) una sola acción con «de Odette» asignada a Amaro → veto (análogo sintético de E4 91, 92 y 101);
  - (−) N en el título de *j* y también en el de *i* → veto;
  - (−) dos acciones donde *j* es nota → veto.
  - (mantener) poseedor igual a la persona asignada.

### R34-D · Ancla doméstica representada por El hogar (relaja)
- **Ya cubierto en R3.3:** «hogar» no se exige porque forma parte del nombre de catálogo «El hogar». La regla afecta solo a «casa» y sus formas.
- **Falla.** Con `persona_a_cargo = El hogar`, el sustantivo «casa» u «hogar» de la fuente se exige en el título aunque ya lo representa el campo de persona.
- **Cambio.** Si la acción está asignada a El hogar, los núcleos `casa` y `hogar` (y sus plurales) no se exigen en el título. La identidad **sigue exigiendo** el ancla en la fuente (sin cambio en el veto «sin ancla doméstica»).
- **Instancias D2 (5 acciones, 4 capturas):** 23182…[0], 2f0ad…[0], 2f0ad…[1], 856e…[0], c22f…[0].
- **Pruebas:**
  - (+) «pulir el mosaico de la casa» asignado a El hogar, título sin «casa» → sin degradación;
  - (+) la misma situación con «de casa», sin artículo;
  - (+) la misma situación con «nuestra casa».
  - (−) mismo caso asignado a Amaro → se exige «casa»;
  - (−) El hogar sin ancla en la fuente → veto de identidad intacto;
  - (−) otro sustantivo perdido junto al ancla → degrada.
  - (mantener) El hogar con ancla y título completo.

### R34-E · Negado, corregido o contrastado = prohibido (relaja y degrada; C4)
- **Falla.** `activa` reconoce negaciones y correcciones con contraste, pero no los paréntesis de contraste («el mantel (no el tapiz)»). El objeto contrastado se exige. Además, los descartes no degradan si el título los contiene.
- **Cambio.**
  1. Un paréntesis que empieza con marcador de negación, corrección o contraste (`no`, `ni`, `nunca`, `en vez de`, `en lugar de`, `mejor dicho`, `perdón`, `corrijo`, `no es`) se trata como descarte: no se exige.
  2. **Prohibición:** si un núcleo nominal o un número de un descarte aparece en el título y no aparece afirmado en otra parte de la fuente activa, la acción degrada (nueva evidencia `descarte_en_titulo`, `degrada: true`).
- **Instancias D2 (2 acciones, 2 capturas):** 8938…[0], c9ea…[0]. La prohibición es nueva (C4) y solo degrada.
- **Pruebas:**
  - (+) paréntesis de contraste no exigido;
  - (+) «dos, no, tres» con «tres» en el título → sin degradación;
  - (+) «no el mantel sino el tapiz» con «tapiz» en el título → sin degradación.
  - (−) el título conserva lo negado → degrada;
  - (−) el título conserva el número corregido («dos») → degrada;
  - (−) paréntesis explicativo sin marcador («el mantel (el azul)») → se sigue exigiendo.
  - (mantener) lo negado también aparece afirmado en otra acción.

### R34-F · Raíz y singularización (corrección de error; C6)
- **Falla.** `singular` deja `llaves → llav` y `llave → llave`: el mismo sustantivo en distinto número no coincide (demostrado en `causa-primaria-r34.eval.ts`).
- **Cambio.** Igualar por conjunto de formas candidatas (`w`, `w−s`, `w−es`, `−ces→z`) y no por una sola forma.
- **Instancia D2:** 0692…[0] (además, emparejamiento).
- **Pruebas:** primero en rojo y después en verde, en commits distintos. Casos: llave/llaves, tapiz/tapices, mantel/manteles, flor/flores; y que palabras distintas como «mesa» y «mes» no se igualen.

### R34-G · Beneficiario externo con poseedor de catálogo (degrada)
- **Falla.** «para el/la *sustantivo común* de *P*», con *P* asignada: el beneficiario es el sustantivo común (persona externa), no *P*. El veto de identidad no lo ve porque *P* aparece nombrada.
- **Cambio.** Si la persona asignada *P* aparece en la fuente **solo** dentro de sintagmas «(para|a) (el|la|los|las) *X* de *P*», con *X* distinto de nombres del catálogo, se veta la asignación (`identidad: "beneficiario mediado por poseedor"`).
- **Instancias:** 1 en D2 (código no publicado: revelaría el brazo). E4 no tiene un caso equivalente: MF05B (91 y 92) es un problema de roles relacionado, con poseedor fuera del catálogo, ya cubierto por el veto de poseedor. Se admite con un solo caso **solo porque degrada**, y queda sujeta a la regla siguiente: si en la regresión retira alguna correcta de E4 o D2, se desactiva y pasa a CONSULTA.
- **Riesgo conocido:** «para el cumpleaños de *P*» también la activa (evento, no persona). Sin vocabulario no se distinguen. Se acepta como coste en G3 y se mide.
- **Pruebas:**
  - (+) «llevar la carpeta a la profesora de Zulema» asignada a Zulema → veto;
  - (+) la misma situación con «para el vecino de Amaro»;
  - (+) la misma situación en plural.
  - (−) «comprar el mantel para Zulema» → sin veto;
  - (−) «pulir el mosaico de Zulema para Zulema» → sin veto;
  - (−) *P* mencionada directamente en otra parte → sin veto.
  - (mantener) beneficiario directo con poseedor distinto en la acción vecina (compatible con R34-C).

## Interacciones
- A excluye B y C localmente: en modo compartido no hay evidencias locales. C solo se evalúa con al menos dos acciones; en modo compartido se aplica con sus tres condiciones.
- D y E actúan sobre la fuente antes de A y B. F actúa en toda comparación de sustantivos. G se añade a identidad y nunca se suprime por C.
- Orden de evaluación fijado: activa + E → segmentación → A (decide modo) → B, D y F en faltantes → identidad + C + G → cobertura con multiplicidad.

## Aceptación (resumen del dictamen §6; detalle allí)
G2 = 0 y G3 ≤ 10 % en E4 y D2; criterio R3 de la tabla de arriba; ablación por regla; determinismo; p95 < 20 ms; hash del prompt, del normalizador y de `metricas-d2.ts` sin cambios. Como mucho 3 rondas de regresión sobre D2. Una regla sin efecto medible ni prueba que la justifique se retira.

## Notas de implementación (paso 4)
- **A:** el emparejamiento inseguro se decide solo con tareas no fusionadas (las notas no cuentan). En modo compartido, la cobertura sustituye a `no_emparejado`, a las evidencias locales y a la evidencia global del antecedente. La cobertura usa los títulos de todos los elementos, notas incluidas, porque una nota también conserva contenido.
- **B:** en modo local, si la captura no queda cubierta, B no descarta nada y tampoco añade evidencias. Así no crea degradaciones que R3.3 no tenía.
- **C:** cuentan las tareas no-nota de la salida ya fusionada.
- **E:** la prohibición se aplica a todos los descartes: los declarados por el modelo, los de R3.3 y los nuevos de E. Solo mira núcleos nominales y números, nunca verbos.
- **G:** el alcance es la captura original completa, igual que la comprobación literal de identidad.
- Con `R34_APAGADAS` el resultado es idéntico a R3.3, comprobado en las 52 pruebas y en las 130 salidas reales de E4.

## Fuera de alcance
- Perífrasis verbales («va a», «tiene que») como mejora de segmentación: no hay instancia D2 identificable sin texto. Solo se cubren mediante el modo compartido de A.
- Pérdidas del modelo (R4), normalizador y evaluador (protocolo v3): fuera de R3.4.

## Siguiente
Paso 3: commit solo de pruebas (`evals/r3-4-offline/mecanismo.eval.ts`), con al menos 3 (+), 3 (−) y 1 (mantener) por regla y F en rojo. Debe quedar antes de cualquier código de R3.4.
