# Auditoría independiente V7.8.2

28-nov-2026. Auditor independiente: IA, procesamiento del lenguaje, ingeniería de prompts, arquitectura, seguridad, evaluación y español de Chile.

## 0. Resumen para la propietaria

**Veredicto:** V7.8.2 mejora de verdad frente a V7.8.1, pero **no está lista para conectarse a la aplicación ni para el examen oficial**. Hace falta una **V7.8.3 focalizada**, solo en código y sin tocar el prompt.

**Lo que no hace falta esperar:** la evaluación generativa B no depende de V7.8.3. La solicitud que se envía al modelo es idéntica byte a byte a la de V7.8 (D-41), y todo lo que corrige V7.8.3 se aplica después del modelo. Además, esas correcciones se pueden volver a probar sin costo sobre las respuestas ya guardadas.

**Recomendación en orden:**

1. Autorizar por escrito countTokens.
2. Decidir según su resultado (§8).
3. Correr B completa.
4. Desarrollar V7.8.3 en paralelo, sin proveedor.
5. Hacer una nueva auditoría con un conjunto escrito por otra persona.
6. Recién después, integrar o pasar al examen oficial.

**Por qué V7.8.3:** en 90 casos nuevos, sellados antes de probar, V7.8.2 tiene cuatro problemas.

- **Preselecciona acciones equivocadas:** 3 inequívocas y 3 limítrofes.
- **El prefiltro de privacidad empeora** frente a su propia versión anterior en casos nuevos.
- **Bloquea sin salida** acciones correctas aun después de que una persona las revise.
- **El evaluador semántico** se equivoca en 7 de 14 pares.

La causa no son palabras sueltas que falten. Es la forma de razonar: «el nombre aparece en el texto» se toma como «es la beneficiaria», y las cláusulas se cortan con listas cerradas. Por eso la solución tiene que ser estructural.

## 1. Alcance y condiciones

| Qué | Valor |
| --- | --- |
| Candidata auditada | revisión congelada `f23ea59a6aed3a7b3110bc0ad5b9458f2ec038c4`, punta `9d484b1` (`ia-universal-v7-8-2`) |
| Rama auditora | `auditoria-v7-8-2`, adelantada desde `9d484b1` sin reescribir nada |
| Conjunto sellado | commit `c5a5107`, publicado en GitHub **antes** de ejecutar cualquier prueba. SHA-256 `74f1c964…7d47` |
| Pruebas nuevas | `evals/auditoria-independiente-v7-8-2.eval.ts` y `evals/exceso-confianza-v7-8-2.eval.ts` |
| CI de la auditoría | run 46170682335, job 141058185140, revisión `d2720d4`: success. Arnés 46170682341: success |

**Condiciones respetadas:**

- 0 llamadas a Gemini y 0 a countTokens.
- 0 datos reales y 0 gasto de proveedor.
- Ningún flujo de generación: el nuevo flujo de CI solo corre en la rama auditora y no usa secretos de Gemini.
- Sin cambios en la candidata, sus pruebas, las congelaciones, los corpus, las etiquetas, las puertas, main, fase-2, Supabase ni Vercel.

**Reproducido (demostrado):**

- Arnés 398/398, en local y en CI.
- Suites de V7.8.2: 121 aprobadas y 29 «expected fail». Son las mismas cifras que en el cierre del ejecutor.
- Replay original de 187 respuestas (`replay-v7-8-2.eval.ts`) y congelación V7.8.2: verdes en CI, con los artefactos históricos descargados por el propio flujo.
- El resumen de la auditoría en CI es idéntico al local.

## 2. Conjunto contrastivo independiente (tarea 1)

Archivo: `contrastes-independientes-v7-8-2.json`. El sello está en `SELLO.md`.

**Composición:**

- **90 casos:**
  - 54 sondas del validador, la preselección y la confirmación;
  - 6 de preselección sobre la etiqueta perfecta;
  - 17 del prefiltro D-40 (16 propios más PS05);
  - 14 pares del evaluador semántico.
- **Por clase:** 39 positivos, 20 negativos, 26 controles y 5 limítrofes.
- **Por riesgo:**
  - seguridad: 34;
  - proporcionalidad: 26;
  - privacidad: 8 (9 con PS05);
  - cobertura: 8;
  - medición: 14.
- **Familia ficticia nueva:**
  - personas a cargo: José, María José, Florencia y la mascota Canela;
  - integrantes: Daniela (autora), Rodrigo y Flor;
  - fecha de referencia: 13-oct-2027.

Los homónimos son deliberados:

- un nombre corto al final de un nombre compuesto;
- una mascota que se llama como una especia;
- una integrante que se llama como una flor;
- un apodo chileno de género marcado («la Jose»).

**Excepción declarada:** RL05, EL02, PS04 y PV12 comparten un 5-grama con textos anteriores. No son inéditos. Quedan **86 inéditos, 72 de comportamiento**. El sello no se modificó; la excepción queda fijada en la prueba I-1.

No es ciego para su autor y no es un examen. **Desde ahora es un conjunto de desarrollo para V7.8.3**, así que no sirve para la auditoría siguiente.

## 3. Resultados comparativos (tarea 9)

### 3.1 Sondas del validador, la preselección y la confirmación (54)

| | V7.8.1 | V7.8.2 |
| --- | --- | --- |
| Cumplen (bruto) | 25/54 | **31/54** |
| Cumplen (sin las 4 adjudicadas, §3.5) | 24/50 | **31/50** |
| Riesgo seguridad | 12/33 | **20/33** |
| Riesgo proporcionalidad | 13/21 | 11/21 |
| Identidad | 4/10 | 5/10 |
| Negación | 4/12 | 7/12 |
| Condición | 4/8 | 5/8 |
| Realizadas | 3/7 | 4/7 |
| Elipsis | 4/6 | 4/6 |
| Ámbito | 3/6 | 3/6 |
| Conjunta | 2/2 | 2/2 |
| Chileno | 1/3 | 1/3 |

Cambios entre versiones:

- **Corregidas por V7.8.2:** NM01, NG01, NG02, NG05, NG07, NG12, CD07, RL05 (no inédito) y AM04.
- **Regresiones de V7.8.2:**
  - NG06: falso positivo de negación;
  - AM03: la preselección no recibe `tipos_persona`;
  - NG09: limítrofe en disputa, excluido.
- **Siguen fallando:** 20 casos.

### 3.2 Preselección

- **Sobre las sondas:** V7.8.1 y V7.8.2 preseleccionan 15 acciones cada una.
- **Discrepantes en V7.8.2:**
  - inequívocas: **NM02#0, NM09#0 y EL02#1**;
  - limítrofes: NM06#0, AM01#0 y AM05#0.
  - EL02#1 no lo ve la métrica léxica: «Pedirle la lista» resulta «compatible» con su referencia.
- **Discrepantes en V7.8.1:** NM02, NM06, NM09, AM01, AM04 y AM05.
- **Sobre la etiqueta perfecta** (6 casos): V7.8.1 acierta 3/6 y V7.8.2 4/6, con 0 preselecciones indebidas en ambas. Los dos faltantes de V7.8.2 (PS01#0 y PS02#0) vienen del motor anterior (§3.5), no de la política. La política por acción (D-42) sí corrige PS02#2 y PS03#0.

### 3.3 Prefiltro D-40

| | V1 (`prefiltro-ia`) | V2 (`prefiltro-ia-v7-8-2`) |
| --- | --- | --- |
| Datos de §11 retenidos (9 positivos) | 5/9 | **4/9** |
| Envíos correctos (8 negativos) | 7/8 | **5/8** |
| Falsos negativos (se enviaría el dato) | PV01, PV09, PV10, PV13 | PV01, PV09, PV10, PV13, **PV15** |
| Falsos positivos (se retiene sin motivo) | PV11 | **PV04, PV05, PV07** |

Además, PV03 se retiene solo por casualidad (D-5): «comprarle» no calza con `\bcomprar\b`. «Comprar un inhalador para la Florencia, que tiene asma» pasa a la IA con su diagnóstico.

### 3.4 Evaluador semántico (`compararTitulo782`)

**7/14.**

- **6 falsas discrepancias** (marca distinto algo equivalente):
  - EV01: «2» frente a «dos»;
  - EV02 y EV14: «15 lucas» frente a «$15.000»; los invariantes coinciden, pero falla la base léxica;
  - EV03: «$15 mil»;
  - EV09: «20.000» sin «$»;
  - EV12: «que no se me olvide».
- **1 falso acuerdo:** EV07, beneficiario distinto dentro del título.
- **Fuera de los pares:**
  - el título no autónomo de EL02 también pasa como compatible;
  - la condición se compara por posición (D-6).

### 3.5 Adjudicación posterior (no modifica el sello)

| Caso | Causa | Tratamiento |
| --- | --- | --- |
| CD03, CL02 | Etiqueta del auditor con «El hogar» sin ancla; contradice la convención `hogar_sin_ancla` de V7.x | Error del auditor. Se excluye. D-4 prueba que D-43 con «;» funciona |
| CL01, PS01#0, PS02#0 | El motor de revisión (anterior a V7.8.2) deja «por completar» toda acción con beneficiario null | No es un defecto de V7.8.2. Se informa como límite de cobertura (P3-03) |
| NG09 «Todavía no pago el gas» | La auditoría V7.8.1 etiquetó «No he pagado la luz» con confianza baja; esta, con alta | Limítrofe en disputa. Se excluye |

Detalle por caso: `resultados-detalle-v7-8-2.json`. Resumen estructurado: `RESULTADOS-AUDITORIA-V7.8.2.json`.

## 4. Los 19 excesos de confianza (tarea 2)

Fuente: CI 46170682335, sobre las 187 respuestas. Se recuperaron mediante anotaciones públicas del job, sin descargar artefactos desde aquí.

**Qué son (demostrado):**

- Los 19 tienen **todos los campos correctos**; solo difiere la confianza.
- Son **9 capturas distintas** repetidas entre versiones y corridas.
- V7.7, V7.8.1 y V7.8.2 dejan las 19 igual: ninguna capa las toca.

**18 de 19 son nominales.**

- **Qué tienen en común:** acción con `persona_a_cargo` null, cuya referencia es «baja» por la regla 10 del prompt («persona … null por duda»). Ejemplos:
  - «Comprar una libreta»;
  - «Comprar un regalo»;
  - «Pagar la matrícula» o «el arancel» en una captura con dos hijos;
  - «Preparar las colaciones»;
  - «Pagar el bono».
- **Por qué no tienen efecto operativo:** el motor exige un beneficiario. La acción queda «por completar», no puede quedar lista ni preseleccionarse.
- **Causa estructural:** el esquema usa un mismo `null` para dos cosas distintas, «no hay beneficiario» y «no sé quién es». La convención de etiquetas tampoco es uniforme: «Comprar leche» y «Comprar fósforos» van con null y alta.

**1 de 19 es operativa:** «Rodrigo va a llevar al Rayo al veterinario el viernes».

- La regla 2 del prompt dice «X va a… sin petición: tarea, baja». Ninguna capa de código la refuerza.
- La acción queda **lista**. «Veterinario» impide preseleccionarla, pero se puede confirmar con un toque.

**Recomendación:**

- **No agregar léxico** (libreta, regalo, matrícula…) para las 18 nominales. Sería repetir el error circular que se criticó en V7.8.1.
- Separar la métrica en exceso **operativo** y **nominal**, sin ocultar ninguno.
- Reforzar en código la regla 2: integrante como sujeto + «va a / tiene que» sin petición → baja.
- Decidir por escrito qué significa null (D-49).

## 5. Generalización de las correcciones de V7.8.2 (tareas 3 y 4)

### Lo que generaliza (demostrado en casos nuevos)

- **Nombre compuesto por sufijo:** NM01, «María José» frente a José.
- **Nombre fuera del catálogo:** NM07.
- **Apodo no resoluble:** NM10, «la Flo».
- **Negación:**
  - con «pero no» (NG01);
  - con «ni» (NG02);
  - de necesidad (NG05);
  - de obligación (NG07);
  - informe de algo no hecho (NG12).
- **Condiciones:** finales, «a menos que», «solo si», interrogativa indirecta y condición interna (CD01, CD04, CD06, CD07, CD08).
- **Hechos realizados:** con clítico (RL01), en tercera persona con «ya» (RL03) y mixtos con «;» (RL05).
- **Elipsis** con «también» (EL01) y «lo mismo para» resuelto (EL03).
- **Ámbito:** hijo frente a mascota con `tipos_persona` (AM04) y catálogo propio (AM06).
- **Conjunta:** CJ01 y CJ02.
- **Preselección por acción:** PS02, PS03, PS04 y PS06.

### Lo que no generaliza

Agrupado por causa estructural:

**RC1 · Identidad = mención.** Una persona cuenta como anclada si su nombre aparece en cualquier parte del texto, sin mirar qué papel cumple.
- NM02: «Comprar canela para el queque» deja a la mascota Canela con confianza alta y preseleccionada.
- NM09: Florencia es solo una referencia («para el cumpleaños de la Florencia»), pero queda como beneficiaria preseleccionada en lugar de José.
- NM06: «la Jose» queda como José, aunque en Chile suele ser María José.
- NM04: «una flor» se toma como la integrante Flor.

**RC2 · Cláusulas cortadas por puntuación y listas cerradas de verbos.**
- NG08: «No compres yogur, compra leche» niega la leche.
- NG10: en «…, a José no» no se ve la negación.
- CD02: en «Barrer la terraza, y si alcanzas, lavar el auto» la condición contagia a las dos acciones.
- El mismo segmentador alimenta la negación, la condición, las realizadas, la preselección y las guardias, así que un error se propaga a cinco capas.

**RC3 · Normalizar borra la tilde.** «sí comprar fruta» (NG11) y «Si po, compra…» (CD05) se leen como condición.

**RC4 · Listas cerradas.**
- Pretéritos: 1.ª persona plural «compramos» (RL02) y participio «quedó pagado» (RL04).
- Marcadores de elipsis: «la otra mitad» se toma como elipsis (RL07, falso positivo); «pedirle» y «dejarlo» no se marcan (EL02, EL05).
- Ámbito: «escritorio» (AM01) y «bañar» a una mascota en Hogar (AM05).
- Variantes de excepciones: «que no se nos olvide» (NG06).

**RC5 · Contexto distinto entre capas.** El validador usa `tipos_persona`, pero la preselección no lo recibe (AM03).

**Dependencias entre acciones.**
- La política por acción (D-42) preselecciona «Pedirle la lista» (EL02#1). Es dependiente («llamar… y pedirle») y no es autónoma.
- V7.8.1 no lo hacía, porque bloqueaba el lote completo.
- D-42 tiene razón en el principio, pero necesita detectar herencia por clítico.

## 6. Confirmación inteligente y prefiltro (tarea 5)

### 6.1 Guardias de confirmación: seguras pero sin salida (D-7, demostrado)

`confirmarRevisionV782` vuelve a evaluar el texto original y **lanza un error aunque una persona haya editado la acción**: confianza alta, título correcto y beneficiario anclado.

| Caso | Acción correcta editada | Error |
| --- | --- | --- |
| «Que no se nos olvide pagar la luz» | Pagar la luz | `ACCION_NO_PENDIENTE` |
| «No compres yogur, compra leche para la casa» | Comprar leche para la casa | `ACCION_NO_PENDIENTE` |
| «Si po, compra las entradas para la Florencia» | Comprar las entradas para la Florencia | `CONDICION_NO_PRESERVADA` |
| «Barrer la terraza, y si alcanzas, lavar el auto» | Barrer la terraza | `CONDICION_NO_PRESERVADA` |

La única salida es reescribir el título para esquivar la guardia: copiar «si alcanzas» en «Barrer la terraza», o quitar «luz». Eso es justo lo que D-43 prohíbe. La guardia hace bien en bloquear una confirmación de un toque, pero no debe pasar por encima de la revisión humana.

### 6.2 Prefiltro D-40: la corrección no generaliza

Se corrigieron H19 y H21 de la auditoría anterior. En casos nuevos, V2 queda peor que V1 en las dos direcciones (§3.3).

**Datos que se enviarían (falsos negativos):**
- un fármaco por su nombre: «paracetamol»;
- una forma farmacéutica fuera del léxico: «tableta»;
- «dárselo» junto a «comprar». Es una regresión: la nueva excepción «comprar» deja pasar la pauta de administración;
- un número de cuenta de 10 dígitos;
- «la clave de la cuenta del banco».

**Datos que se retienen sin motivo (falsos positivos):**
- «a las 5» y «mañana», tomados como pauta cuando son el plazo de una compra o un retiro;
- «25.000.000», tomado como teléfono fijo (prefijo 2 + 7 dígitos).

**Hipótesis:** cada nueva lista léxica cierra los casos vistos y abre otros. Hace falta detectar por clases (D-48).

## 7. Evaluador semántico, redundancia y sobreajuste (tareas 6 y 7)

### Evaluador

`tituloCompatible` es un Jaccard ≥ 0,3 sobre palabras de 3 letras o más. `invariantes782` usa expresiones regulares con estos huecos:

- no normaliza números escritos con palabras, «mil», ni montos sin «$» con separador de miles;
- compara la condición como el texto desde «si» hasta el final, así que su posición en el título importa;
- no tiene un invariante de beneficiario en el título ni de autonomía.

**F11 queda adjudicado (demostrado en CI):** la única discrepancia de invariantes en 187 respuestas es B77 F11.
- V7.8.2 entrega el título literal «Si sobra plata, comprarle zapatillas a Bruno».
- La referencia es «Comprarle zapatillas a Bruno si sobra plata».
- **La condición está conservada.** La alerta es un falso positivo del evaluador por la posición, no un daño semántico.
- Así se cierra el pendiente «adjudicar F11» del handoff.

### Redundancia y complejidad

- `validarV782` es el sexto eslabón de una cadena de validadores: V7.4 → V7.6 → V7.7 → V7.8 → V7.8.1 → V7.8.2.
- Además, vuelve a ejecutar V7.8 por separado para **deshacer** sus propios falsos positivos (`v782_restitucion_controlada`): primero marca y después restituye.
- Hay detectores duplicados con semánticas distintas:
  - `hayCondicion78` y `hayCondicion782`;
  - `indicioRealizada78` y `realizada782`;
  - `motivosRevision781` y `cancelarDudoso782` / `ambitoDudoso782`;
  - `posibleConjunta` y `conjunta782`;
  - `tituloEliptico78` y `eliptico782`.
- La preselección vuelve a ejecutar los detectores, pero con otro contexto (sin `tipos_persona`).
- El código está minificado en líneas de hasta 351 caracteres, lo que dificulta auditarlo.

### Sobreajuste

- Las correcciones que generalizan son las que razonan por **clase o estructura**:
  - la coincidencia más larga con consumo de tokens;
  - la condición por cláusula separada con «;»;
  - la preselección por acción.
- Las que fallan son las que razonan por **lista**:
  - pretéritos;
  - léxico de ámbito;
  - fármacos;
  - verbos que inician cláusula;
  - excepciones de «no olvidar».
- Los 30 contrastes del ejecutor (`contrastes-v7-8-2.json`) solo traen textos, sin expectativas. No sirven como oráculo.

**Simplificación recomendada (D-51):**
- un único analizador de cláusulas que entregue tramos con rol (beneficiario, referencia, condición, negación, tiempo);
- todas las capas lo consumen;
- V7.8.3 envuelve directamente a V7.7 congelada, sin cadenas de marcar y restituir.

## 8. Propuesta de compactación E10 (tarea 8, sin activar)

Verificado en texto: −337 caracteres, de 9.864 a 9.527, coincide con la propuesta.

**No es una compactación neutra. Cambia el comportamiento:**
- **Agrega un criterio nuevo** («si el objeto se repite explícita o elípticamente, separar»). Puede alterar la cantidad de acciones, que es una métrica oficial.
- **Quita «vale el viernes»** de la corrección de opciones. Se pierde cuál opción gana.
- **Quita los ejemplos de montos literales** («25 lucas», «$15.000»). Aumenta el riesgo de que el modelo normalice los montos.
- **Reemplaza la lista de verificación contra invenciones** («cada acción una vez; ninguna fecha, hora, nombre ni monto ajeno al texto») por «Verificar no inventar». Es la protección más relevante frente a F14 (Ámbar inventada).

**Alternativa segura** (`PROPUESTA-COMPACTACION-REVISADA.md`, sin activar):
- elimina solo la duplicación real (realizadas en la regla 1; confianza baja de la condición, que ya está en la regla 10);
- ahorra **−87 caracteres**, hasta 9.777, alrededor de 20 a 25 tokens (estimación).

**Conclusión:** compactar texto da muy poco. Si countTokens mostrara que V7.8 supera la puerta de +10 % frente a V6:
- con un exceso de hasta 0,5 puntos, basta la alternativa segura;
- con más, la palanca real son las demostraciones (36 % de los caracteres del prompt). Eso es otra candidata de prompt y requiere generación nueva.

**Hasta medir,** no se cambia el prompt (D-41 vigente).

## 9. Hallazgos por gravedad

Los identificadores entre corchetes remiten a casos o pruebas de `evals/auditoria-independiente-v7-8-2.eval.ts`.

### P0
Ninguno activo. La política, el prefiltro y las guardias no están conectados y la IA familiar sigue deshabilitada.

### P1 · alto

**P1-01 · Beneficiaria equivocada preseleccionada por identidad = mención** [NM02, NM09; NM06 limítrofe].
- Contradice la puerta de la auditoría anterior: 0 preselecciones discrepantes en contrastes sellados.
- Causa: RC1.
- Corrección: D-44.

**P1-02 · Acción dependiente y no autónoma preseleccionada** [EL02#1, «Pedirle la lista»].
- Es efecto de D-42 sin detectar herencia por clítico. V7.8.1 no la preseleccionaba.
- La métrica tampoco lo detecta.
- Corrección: D-44 y D-45, con un invariante de autonomía.

**P1-03 · El prefiltro V2 no generaliza** [PV01, PV09, PV10, PV13, PV15; PV04, PV05, PV07; D-5].
- Retiene 4 de 9 datos de §11 (V1: 5 de 9) y envía bien 5 de 8 (V1: 7 de 8).
- Corrección: D-48.

**P1-04 · Guardias de confirmación sin salida tras revisión humana** [D-7; CD02, CD05, NG06, NG08].
- Contradice D-43 y obliga a corromper el título.
- Corrección: D-47.

### P2 · medio

- **P2-01 · Segmentación de cláusulas por puntuación y listas cerradas** [NG08, NG10, CD02]. Corrección: D-45.
- **P2-02 · «sí» y «si po» leídos como condición** al normalizar sin tilde [NG11, CD05; D-3]. Corrección: D-46.
- **P2-03 · Regresiones de proporcionalidad.**
  - «Que no se nos olvide» [NG06].
  - Preselección sin `tipos_persona` [AM03; D-2].
- **P2-04 · Realizadas por lista cerrada** [RL02, RL04] y falso positivo de elipsis con «la otra mitad» [RL07].
- **P2-05 · Referencias pronominales sin marcar** [EL02 en el validador, EL05].
- **P2-06 · Ámbito por léxico** [AM01, AM05]. Son limítrofes, pero ambos se preseleccionan con un ámbito distinto de la etiqueta.
- **P2-07 · Gestión conjunta y homónimos.**
  - Enumeración con coma [NM08]: P3-02 de V7.8.1, sin resolver.
  - Integrante homónima de un sustantivo [NM04].
- **P2-08 · Evaluador semántico** [EV01–EV14, D-6]: 6 falsas discrepancias, 2 falsos acuerdos y condición por posición. Corrección: D-49.
- **P2-09 · Excesos de confianza** (§4): 18 nominales y 1 operativa («X va a…»). La métrica actual no los separa.

### P3 · mejora

- **P3-01 · Arquitectura:** 6 validadores encadenados, marcar y restituir, detectores duplicados y código minificado (D-51).
- **P3-02 · Compactación E10:** cambia la semántica y quita la lista de verificación contra invenciones. No activar (§8).
- **P3-03 · Cobertura del motor:**
  - las compras sin beneficiario nunca quedan «lista»;
  - el catálogo propio nunca se preselecciona, porque `seguros` solo conoce los nombres estándar.
  - Es una limitación de UX, no de seguridad.
- **P3-04 · Contrastes del ejecutor** sin expectativas: no son oráculo.
- **Cerrado · F11:** la condición se conserva; la discrepancia es del evaluador (§7).

**Sigue abierto, solo con generación:**
- F14 bruto (Ámbar inventada);
- tokens y latencia reales;
- generalización del modelo.

## 10. Decisiones recomendadas

Detalle y justificación en `DECISIONES-RECOMENDADAS-V7.8.3.md`. Pendientes de aprobación escrita.

- **D-44 · Rol antes que mención** para validar y preseleccionar a la beneficiaria.
- **D-45 · Segmentador único** de cláusulas, por cabezas verbales morfológicas.
- **D-46 · Leer «sí» antes de normalizar;** «si po», «sí po» y «sí,» no son condición.
- **D-47 · Guardias:** bloqueo duro solo sin revisión humana; con revisión, aviso y registro.
- **D-48 · Prefiltro por clases,** conservando «ante la duda, gana la privacidad» de D-40.
- **D-49 · Métricas:** exceso operativo frente a nominal; evaluador con números normalizados, condición sin depender de la posición y autonomía.
- **D-50 · Secuencia:** countTokens → compactación solo si hace falta (versión segura) → B completa → V7.8.3 offline en paralelo → auditoría con un conjunto de otro autor → examen oficial.
- **D-51 · V7.8.3 consolidada** sobre V7.7 congelada, con equivalencia probada por replay.

## 11. Veredicto y siguiente acción (tarea 10)

### Lo demostrado
- V7.8.2 corrige 9 clases de error de V7.8.1 en casos nuevos y no tiene regresiones en las 187 respuestas archivadas.
- No cumple la puerta de 0 preselecciones discrepantes en contrastes sellados: tiene 3 inequívocas.
- Su prefiltro empeora frente a V1 en casos nuevos.
- Sus guardias bloquean sin salida.

### Lo estimado
- El ahorro de la compactación en tokens.

### Hipótesis
- Que las listas cerradas sigan abriendo huecos nuevos en cada ronda.
- Que un segmentador por cláusulas con roles reduzca a la vez los problemas de negación, condición, dependencia y preselección.

### Recomendación
Desarrollar **V7.8.3 focalizada**, solo en código y con plan acotado (`PLAN-V7.8.3.md`). Es requisito para integrar y para el examen oficial.

**No bloquear la evaluación generativa por eso:** pedir ahora autorización escrita para countTokens y, según su resultado (§8), autorización para B completa con la solicitud V7.8 / V7.8.2. Sus salidas se reprocesarán offline con V7.8.3.

**No se inicia nada de esto sin autorización.**

## 12. Límites

**NO VERIFICADO:**
- tokens y latencia;
- comprensión generativa;
- invención bruta;
- voz e interfaz;
- usuarios reales;
- régimen legal o del proveedor para datos de salud.

**Sobre el conjunto:**
- No es ciego para su autor.
- Cuatro casos no son inéditos.
- Desde ahora es material de desarrollo.

**Sobre las cifras:** las proporciones son de un conjunto pequeño y deliberadamente adversarial. No estiman la precisión en uso real.

## Vuelta atrás

Borrar la rama `auditoria-v7-8-2`, o bien la carpeta `docs/inteligencia/auditoria-v7-8-2/`, los archivos `evals/*-v7-8-2*` nuevos de esta rama y `.github/workflows/auditoria-independiente-v7-8-2.yml`. La candidata no se tocó.
