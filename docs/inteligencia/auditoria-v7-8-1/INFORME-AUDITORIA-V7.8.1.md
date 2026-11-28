# Auditoría independiente V7.8.1

28-nov-2026. Auditor independiente: arquitectura de IA, prompts, semántica del español de Chile, seguridad y evaluación.

## Alcance y condiciones

| Qué | Valor |
| --- | --- |
| Revisión técnica auditada | `c3d317df68cde2250d64f4df897f4b9dea31b023` |
| Punta de `ia-universal-v7-8-1` | `b80ce6c` (solo documentación encima de c3d317d) |
| Base V7.8 | `a791f2d2664f47a9cac51bdaa9e7b765da44cc62` |
| Rama auditora | `claude/beautiful-knuth-9zau24`, adelantada sin reescritura desde `b80ce6c` |
| Casos sellados | commit `cf648bc`, antes de ejecutar cualquier prueba |
| Prueba de auditoría | `evals/auditoria-v7-8-1.eval.ts` |

Condiciones respetadas:

- 0 llamadas a Gemini y 0 a countTokens.
- 0 datos reales y 0 gasto.
- Ningún flujo que pueda consumir proveedor.
- Sin cambios en main, fase-2, Supabase ni Vercel.
- La candidata, sus pruebas, las congelaciones, los corpus y las expectativas no se tocaron.

## 1. Veredicto

**Corregir antes de una nueva revisión offline. No detener la línea de trabajo.**

V7.8.1 no empeora ninguna respuesta archivada según las métricas existentes; eso está reproducido. Pero su principal mejora, «7 listas discrepantes → 0 y 2 preselecciones erróneas → 0», es **circular**:

- Las reglas nuevas se escribieron mirando esas mismas siete acciones.
- Sus disparadores léxicos coinciden palabra por palabra con los errores:
  - «pieza» del caso histórico #8,
  - «pelo» del #18,
  - «tareas» del #32,
  - «X y Y» de los casos #7 y 46037265864#1.
- En las 173 respuestas solo se activan en esas capturas y en dos más que ya tenían confianza baja.

Con 48 contrastes nuevos, escritos y sellados antes de probar, se ven tres problemas:

- **La garantía no se sostiene:** V7.8.1 preselecciona 3 acciones discrepantes. Una es inequívoca: una beneficiaria equivocada por nombre compuesto.
- **Deja pasar invenciones de acción** por negación con confianza alta.
- **Baja la confianza de clasificaciones correctas** (falsos positivos).

Además, el prompt alternativo probablemente supera la puerta de +10 % de tokens de entrada (estimación, ver P1-05).

## 2. Comandos y evidencia

| Comando | Resultado |
| --- | --- |
| `npm ci && npm run arnes` en `b80ce6c` | 44 archivos, 398/398 |
| `npm run arnes` con las pruebas de auditoría agregadas | 398/398. Las pruebas de auditoría son `.eval.ts` y no entran al arnés; pasan tsc y lint |
| `npx vitest run --config evals/vitest.auditoria-v7-8-1.mts` | 27 aprobadas y 29 «expected fail» (hallazgos reproducidos) |
| CI 46146794670, job 140984497562 (API) | Conclusión success en `c3d317d`. Digest del artefacto `0878c045…` coincide con el informe. CONGELACION_V77_OK (22 archivos), CONGELACION_V78_OK y PRESUPUESTO_V78 con tokens NO_VERIFICADO |
| R-1 (reproducción local) | Las 7 activaciones V7.8.1 de los fixtures versionados coinciden exactamente con `RESULTADOS-REPLAY-V7.8.1.json` |

**NO VERIFICADO:**
- El replay completo de 173 + 14 respuestas: cuatro de las cinco fuentes son artefactos de Actions y el host de blobs está bloqueado desde este contenedor. Se aceptan las cifras del registro y del JSON, reproducidas en parte con R-1.
- Tokens reales y latencia.
- Respuestas generativas de V7.8 y V7.8.1.

Resultados por caso: `resultados-sondas-v7-8-1.json`.

## 3. Conjunto contrastivo inédito

Archivo: `contrastes-v7-8-1.json`. SHA-256 `2300c56c…4c00`, sellado en `cf648bc`.

- 48 casos: 27 positivos, 11 negativos y 10 limítrofes, en 11 grupos:
  - nombres compuestos y homónimos,
  - conjunta frente a separadas,
  - reparador de títulos,
  - ámbito contextual,
  - «cancelar»,
  - prefiltro,
  - realizadas,
  - condiciones,
  - negación y citas,
  - cláusulas temporales,
  - español de Chile.
- Familia ficticia nueva: Ana, Ana María, Martín, Pipo; integrantes Carolina, Mario y Martina; fecha de referencia 8-sep-2027.
- Cada caso trae:
  - etiqueta en el contrato §6.2;
  - justificación;
  - según corresponda, una **sonda** (salida interna plausible o adversarial que se pasa al validador);
  - las expectativas sobre el validador, la preselección, la confirmación y el prefiltro.
- Sin 5-gramas compartidos con el corpus oficial, los desarrollos ni las demostraciones del prompt V7.8.1 (prueba I-1).
- **Excepción declarada:** K02 repite a propósito el texto F06 de la auditoría anterior. No es inédito; son 47 inéditos.
- No es ciego para su autor y no es un examen. La evaluación generativa ciega sigue pendiente.

Resultado de las 36 sondas: 21 cumplen y 15 no.

- Prefiltro: 3 de 4 cumplen.
- Preselección sobre la etiqueta perfecta: 0 de 3 cumplen.

## 4. Hallazgos

Reproducción: los identificadores H y C remiten a pruebas de `evals/auditoria-v7-8-1.eval.ts`.

### P0
Ninguno activo. La política no está integrada en la interfaz y la IA familiar sigue deshabilitada.

### P1 · alto

**P1-01 · Una beneficiaria equivocada se preselecciona por nombre compuesto (H1, N01).**
- Dónde: `contieneNombre78` (`semantica-captura-v7-8.ts:23`). Comprueba la subcadena con espacios: «Ana» está dentro de «Ana María». Lo usan B1 (`validar-interpretacion-v7-8.ts:13`) y la política.
- Reproducción: «Comprar zapatos para Ana María». El modelo da `persona_a_cargo: "Ana"` y el resultado queda con confianza alta y **preseleccionado** (`[0]`).
- Contradice la puerta «cero preselecciones discrepantes».
- Corrección:
  - resolver nombres por la **coincidencia más larga** contra el catálogo completo, consumiendo los tokens;
  - si la persona elegida es un prefijo de otra persona mencionada → anular o bajar la confianza;
  - prueba de propiedad con todos los pares de nombres donde uno es prefijo de otro.

**P1-02 · Una acción negada sale con confianza alta (H2/C06, H4/Q02, H5/Q01).**
- Reproducción:
  - «Pagar la matrícula de Ana y no la de Martín» con dos acciones: la de Martín queda alta.
  - «Comprar zapatos a Ana y no a Martín»: igual.
  - «Mario dijo que no compremos pan; comprar leche»: «Comprar pan» queda alta.
- La política de preselección se abstiene (por «no» y por la mención de Mario), pero el borrador queda «lista» y se confirma con un toque, sin que el motor lo señale.
- Ninguna capa de V7.7 a V7.8.1 mira la negación si el modelo no la puso en `descartes`. La marca de V7.4 depende de `descartes`.
- Corrección: detector de cláusulas negadas («no», «ni», «tampoco», «y no a/la/el de X») sobre el original. Si el objeto o el beneficiario de una acción solo aparece dentro de una cláusula negada, marcar `posible_accion_negada` y confianza baja, sin borrar.

**P1-03 · Las mejoras declaradas son circulares: no hay evaluación separada.**
- Dónde: `validar-interpretacion-v7-8-1.ts:31`. El léxico de ámbito contextual (`pieza|habitacion|dormitorio|cama|tareas|pelo|cabello|peluqueria`) y el patrón conjunto «P y Q» reproducen los errores históricos.
- `evals/replay-v7-8-1.eval.ts:74` fija como expectativa `hd.listasError < ha.listasError` después de ver los datos.
- En los contrastes nuevos:
  - **No se activan con sinónimos:** «clóset» (A01), rutina personal en Hogar (A06) y catálogo propio «Casa» (A05).
  - **Bajan la confianza de lo correcto:** «Hacer las tareas con X» en Colegio (A02), y el pelo de una mascota declarada en `tipos_persona` (A03).
  - Dos de esas sondas, A01 y A06, quedan **preseleccionadas** con un ámbito distinto de la etiqueta. Son etiquetas limítrofes, pero muestran que «0 preselecciones erróneas» no generaliza.
- Corrección:
  - Toda regla nueva se mide en un conjunto contrastivo escrito **antes** de la regla (el de esta auditoría sirve para la próxima ronda y debe renovarse después).
  - Reportar los falsos positivos sobre salidas perfectas (M-1).
  - Usar `tipos_persona` antes que el léxico.
  - Marcar el ámbito contextual por clase (posesivo de una persona más una actividad de rutina personal), no por lista de palabras.

**P1-04 · «Cancelar» ambiguo se mira en el título, no en el original (H11, K02).**
- Dónde: `validar-interpretacion-v7-8-1.ts:33`.
- Reproducción: con el original «Cancelar la mensualidad del gimnasio», si el modelo escribe «Pagar la mensualidad del gimnasio», el resultado queda con confianza alta. La intención fue elegida por el modelo y la capa no la ve.
- Corrección: condición sobre `canonSem78(texto)`. Si el original dice «cancelar» y el título no lo conserva, marcar.

**P1-05 · Presupuesto de tokens probablemente excedido (estimación, NO VERIFICADO).**
- Datos:
  - Instrucción: V7.5 9.536 caracteres, V7.8 9.864 y V7.8.1 10.313 (+777 caracteres, +8,1 %).
  - Entrada medida por solicitud: V6 2.788 tokens y V7.5 2.968 tokens (+6,45 %; resistencia 46039721333).
  - Corrida B: 3.007 tokens por solicitud (42.101 / 14).
- Con 3,6 a 4,5 caracteres por token en español, V7.8.1 sumaría entre 173 y 216 tokens: de **+12,7 % a +14,2 % frente a V6**. La puerta oficial es +10 %.
- V7.8 sola ya queda cerca del borde (+9,4 % aprox.).
- Corrección: no seguir agregando reglas al prompt. Compactar (por ejemplo, fusionar las reglas 1 y 3 y quitar la redundancia de la regla 10) y medir con countTokens solo cuando la propietaria lo autorice.

**P1-06 · El prefiltro de §11 tiene falsos negativos de privacidad (H21).**
- Dónde: `prefiltro-ia.ts:7` y `:9`.
- Pasan a la IA:
  - «Darle los antibióticos a Martín después de almuerzo» y «Darle sus medicamentos a Martín en la noche»: plural sin `s?` en el léxico.
  - «Darle las gotas a Pipo»: «gotas» solo cuenta con un número.
  - «Llamar al 22 345 6789»: teléfono fijo de Santiago.
- No está conectado, pero se presenta como la barrera de §11.
- Corrección:
  - plurales (`medicamentos?`, `antibioticos?`, `remedios?`, `gotas`);
  - verbo de administración («darle», «ponerle», «tomar») más fármaco;
  - teléfonos fijos con prefijo de área.
  - Pruebas con controles negativos.

### P2 · medio

**P2-01 · El prefiltro tiene falsos positivos de cobertura (H19).**
- «Comprar el remedio de Martín» y «Comprar el inhalador nuevo de Ana» se omiten como «tratamiento». En cambio, «Comprar remedios para Martín» (plural) sí se envía: incoherencia.
- «Dar de baja el plan del celular» se omite como «telefono»: la palabra sola dispara el filtro.
- Corrección:
  - separar «compra de insumo médico» (se envía; ámbito Salud) de «pauta de administración» (no se envía);
  - el teléfono se detecta por número, no por la palabra.
- Esto requiere revisar D-37 con la propietaria.

**P2-02 · La guardia de confirmación bloquea acciones no condicionadas (H14, G01).**
- Dónde: `preseleccion-v7-8.ts:16`. En «Si llueve, comprar un paraguas para Ana; barrer el patio», confirmar solo «Barrer el patio» lanza `CONDICION_NO_PRESERVADA`.
- La única salida es copiar la condición en un título ajeno, lo que corrompe los datos.
- Además, B3 (`validar-interpretacion-v7-8.ts:22`) baja la confianza de **todas** las acciones de una captura con «si».
- Corrección: asignar la condición por cláusula (la acción cuyo fragmento está dentro del alcance de la condición). En capturas mixtas, la guardia solo exige revisión explícita de la acción condicionada.

**P2-03 · «Si o si» se trata como condición (H13, G02).** En la escritura chilena sin tilde, «Comprar pan si o si» reescribe el título con el original y baja la confianza. Corrección: excluir `si o si`, `sí o sí`, `así` y «no sé si» (pregunta indirecta) de `cond`, con pruebas.

**P2-04 · Lista cerrada de pretéritos (H12, F01 y F04).** «Recién pagué la luz» y «Le pagué a la nana» quedan como tareas pendientes con confianza alta. Corrección: aceptar adverbios («recién», «hace rato», «ya») y clíticos antes del verbo, y detectar la morfología del pretérito de primera persona (-é, -í) con una lista de excepciones. Siempre como marca, nunca como conversión, salvo en una afirmación única.

**P2-05 · La preselección se bloquea por lote y es desproporcionada (H15, M-1).**
- Una acción dudosa anula la preselección de acciones independientes y limpias del mismo lote.
- Con salidas perfectas (las etiquetas de todos los corpus de desarrollo más los contrastes; 207 capturas y 182 acciones listas), V7.7 preselecciona 91, V7.8 85 y V7.8.1 76 (−16 % frente a V7.7).
- 9 capturas quedan bloqueadas solo por otra acción.
- La mención de un integrante como referencia temporal (T03, «antes de que llegue Mario») también bloquea.
- Corrección: preselección **por acción**, con bloqueo de lote solo ante señales que cruzan acciones (conjunta, herencia, condición o negación compartida, destinatario). Medir por separado la precisión de la preselección y su cobertura.

**P2-06 · Incoherencia de sensibilidad (H18, J02).** «Llevar al Pipo al vete» se preselecciona, mientras «veterinario» bloquea. Corrección: tratar la sensibilidad por ámbito (Salud, Mascotas en atención, Pagos), no por una lista de palabras.

**P2-07 · Hora sin fecha en responsabilidades (H17, T04).** Sigue exigiendo inventar una fecha (`fecha_para_hora`), contra D-34. Esto viene de la auditoría anterior y no está resuelto.

**P2-08 · Las métricas pueden ocultar daño semántico (H20).**
- Dónde: `tituloCompatible` (`metricas-acciones-v7-7.ts:5-6`). Descarta los tokens de menos de 3 letras y los verbos frecuentes. Por eso trata como compatibles:
  - «No pagar la luz» y «Pagar la luz»;
  - «20 lucas» y «30 lucas»;
  - «$15.000» y «$25.000»;
  - «Comprar pan si llueve» y «Comprar pan».
- `medirSemantica78` solo detecta una condición perdida en capturas de una acción (`metricas-semanticas-v7-8.ts:14`). Las mixtas quedan «por adjudicar» y nadie las adjudica.
- `coincidente` no considera la confianza: 19 excesos de confianza históricos siguen fuera de toda puerta.
- Corrección: comparar aparte los **invariantes semánticos** del título (polaridad, montos normalizados, condición, cantidad) como campos, con su denominador. La adjudicación humana obligatoria se registra por caso.

**P2-09 · V7.8.1 no está congelada.** No hay `CONGELACION-V7.8.1.json`. El replay solo verifica V7.7 y V7.8. Antes de cualquier solicitud, congelar el prompt, el validador, la política y el evaluador de V7.8.1.

### P3 · mejora

- **P3-01:** El prompt V7.8.1 se arma con `.replace()` sobre V7.8 y solo se prueba que difiera. Si un texto origen cambia, la regla desaparece sin aviso. Probar que cada reemplazo ocurra exactamente una vez.
- **P3-02:** `posibleConjunta` detecta enumeraciones solo por casualidad: «Ana» queda dentro de «Ana María» (C02). Si se corrige P1-01, la enumeración «A, B y C» dejará de detectarse. Hay que tratar la coma explícitamente.
- **P3-03:** El reparador de elipsis es seguro (no copia monto, condición ni persona ajena: C08 y R01) pero muy estrecho. Exige que el original sea literalmente «título1 y art de Q». «Hay que pagar…» (C05) o un vocativo (R03) no se reparan, aunque sí quedan marcados.
- **P3-04:** La invención bruta de F14 (Ámbar) no se reevaluó con generación. Sigue abierta.

## 5. Matriz de cobertura

Resultado por grupo y capa, en sondas cumplidas sobre el total:

- **Nombres:** validador 3/4 sondas (falla N01); preselección 0/1 (N01).
- **Conjunta / separadas:**
  - validador 7/9 (fallan C05 y C06);
  - reparador 2/3 de restauraciones esperadas (R02 y C04 sí; C05 no);
  - 0 atribuciones indebidas (C08, R01).
- **Ámbito contextual:** 1/6. Sin activación en A01, A05 y A06; falsos positivos en A02 y A03.
- **Cancelar:** 2/3 (falla K02).
- **Realizadas:** 3/5 (fallan F01 y F04).
- **Condiciones:** 0/2 sondas (G01 confirmación y G02 «si o si»).
- **Negación:** 0/2 (Q01, Q02), más C06.
- **Prefiltro:** 3/4 en los casos sellados. Las sondas adicionales H19 y H21 muestran 3 falsos positivos y 4 falsos negativos.
- **Preselección sobre salidas perfectas:** 0/3 (T03, T04, J02). Cobertura global 76/182 listas (41,8 %).

No cubierto:

- Comprensión generativa (cero llamadas).
- Latencia y tokens reales.
- Voz.
- Interfaz.
- Usuarios reales.
- Corpus ciego.

## 6. Recomendación priorizada

1. Corregir P1-01 y P1-02 (nombres por coincidencia más larga y cláusulas negadas) como funciones puras con pruebas de propiedad.
2. Reformular P1-03 y P1-04: señales sobre el original, `tipos_persona` y clases en vez de palabras.
3. Política por acción (P2-05), guardia de condición por cláusula (P2-02) y «si o si» (P2-03).
4. Prefiltro de privacidad (P1-06 y P2-01), con su decisión revisada con la propietaria.
5. Métricas de invariantes semánticos (P2-08) y congelación V7.8.2 (P2-09).
6. **No agregar texto al prompt** mientras no se mida el costo de tokens (P1-05). Preferir compactar.
7. Volver a correr esta prueba de auditoría y el replay de 187 respuestas.
8. Regla para pasar a una revisión offline siguiente: 0 preselecciones discrepantes **en los contrastes sellados**, sin bajar de 76/182 de cobertura sobre salidas perfectas.

No se autoriza ninguna llamada, examen ni integración.
