# Aprobación PR-ROL · Revisión K9 del prerregistro de la regla de rol (R34-H)

2-dic-2026 · Repositorio `valdivix-coder/norka`, rama `r3-4-offline`, HEAD `25fea2d896409971be6a4212c76b3a15dc40a504` · Auditor independiente: sesión `session_011xwR1id5Kk7yz4Bq6HGhqu`, distinta de la del ejecutor (`…iVoGJarqGfDKUZ5LC`, trailer de 25fea2d) y de la del auditor de DICTAMEN-R34 (`…iMhMznX7z8Pc7qZaa`). Sin memoria del proyecto. Trabajo offline: sin Gemini, sin countTokens, sin otro proveedor, sin rondas D2, sin texto ni códigos D2, sin cambios de código ni commits. Presupuesto adicional: **cero**.

Documento revisado: `PR-ROL.md`, SHA256 `96ab1205fda15381390b6d3dbb8b78a4a0c59d85fe24ec2aaaf1d03009fd8ade`.

## 1. Decisión

**RECHAZADO en la versión revisada. PR-ROL no pasa a pruebas.** Se reenvía como PR-ROL v2 con los cambios obligatorios de la §3. Mi revisión de la v2 se limitará a comprobar esos cambios; no reabre lo que la §2 da por verificado.

Motivo, en breve:
1. **En la forma, K9 está completo.** El documento contiene los cinco elementos exigidos (§2.1).
2. **En el fondo, el mecanismo no distingue el rol, solo la persona.** La lista cerrada separa «persona» de «cosa», que era el error de G. Pero R34-H dispara ante cualquier «*N* de *P*», sea cual sea la función de *N* en la frase. Probé 10 frases sintéticas nuevas en las que *P* es la persona correcta: R34-H dispara en las 10. En 9 de ellas, R3.3 y R3.4 dejan hoy la acción preseleccionada, así que **R34-H retiraría 9 acciones correctas** (§2.2). Los casos típicos son *N* como sujeto que pide algo para *P* («la profesora de *P* pidió…»), proveedores de servicio de *P* («pagarle al entrenador de *P*») y homógrafos adjetivos («certificado médico de *P*»).
3. **Deja pasar variantes del mismo riesgo que dice cubrir.** Entre ellas, el nombre con artículo, frecuente en Chile («la mamá de la Zulema»), y las capturas con dos acciones (§2.2).
4. **La condición de salida en E4 no puede activarse.** E4 no tiene ninguna captura con «*N* de *P*» (0 de 130 filas). La única evidencia real sobre la G3 de la regla sería D2, que tiene 2 rondas sin reposición. Gastar una ronda en un mecanismo con esta tasa de falsos positivos sintéticos va contra la regla de desempate (§2.3).

La regla de desempate no cambia la decisión. Rechazar ahora no autoriza nada irreversible ni gasta nada. Sin PR-ROL aprobado, ninguna ronda D2 puede ejecutarse (DICTAMEN-R34 §6 Z5 y §9).

## 2. Verificación

Clon público fresco de `r3-4-offline`, Node v22.23.5 (CI usa Node 24), `npm ci` terminó con código 0. Las sondas son mías: están en un directorio aparte, fuera del repositorio, y solo importan módulos del repositorio para leerlos. `git status` quedó limpio.

### 2.1 Requisitos K9

| Requisito K9 | Dónde | Resultado |
|---|---|---|
| Definición desde 7.4(a) | §1 | **CUMPLE.** Cita literalmente DICTAMEN-S7 §7.4(a) y acota un solo subpatrón. *Reparo:* la frase «La tarea es para esa otra persona, no para *P*» presenta como hecho lo que es una presunción. Las pruebas de la §2.2 muestran que a menudo es falsa (CO-8) |
| ≥ 3 (+), ≥ 3 (−) y 1 (mantener), frases nuevas, objeto poseído incluido | §6 | **CUMPLE EN NÚMERO:** 4 (+) (H1–H4), 5 (−) (H5–H9), 1 (mantener) (H10), 1 invariante (H11). Objeto poseído en H5 y H9, y en H10. No encontré copia de E4 (consulté E4 solo de forma agregada; no miré D2). **No cumple en función:** las 5 (−) prueban casos que la regla excluye por construcción (*N* que no es persona, o *P* repetida). Ninguna prueba el riesgo nuevo que introduce la lista: *N* persona que no es beneficiaria. H4 es una (+) discutible: la R8 tiene la misma forma y la acción correcta va a *P* |
| Contraste E4 MF05B | §4 | **CUMPLE Y VERIFICADO.** Corrí R3.3 y R3.4 sobre E4: en las posiciones 91 y 92 (fuente MF), ambas dan la evidencia `identidad: "otro poseedor nombrado: Nahuel"`. Mi implementación de R34-H no dispara en ninguna de las dos |
| Condición de salida | §7 | **CUMPLE EN TEXTO.** Coincide con K9 (si retira una correcta de E4 o D2: se apaga y se consulta). **Pero en E4 nunca puede activarse** (§2.3), y en D2 falta definir cómo se mide «retira una correcta» (CO-6) |
| Justificación de la lista cerrada como excepción al principio 5 | §5 | **CUMPLE EN FORMA.** Los argumentos son válidos (la lista es de personas, no de objetos; no usa nada de D2). Hay dos afirmaciones incorrectas: (i) «si sobra, solo degrada»: degradar una correcta es una pérdida G3 y activa la salida; (ii) «clase pequeña y estable»: la lista incluye adjetivos homógrafos (*médico*, *médica*) y sustantivos de proveedor cuya relación con *P* es la contraria a la de beneficiario externo (CO-2) |

### 2.2 El mecanismo R34-H, probado

**Cómo.** Implementé R34-H literalmente según los §3 y §5: lista con femenino, masculino y plural; «*N* de|del *P*», con artículo o sin él; una palabra cualquiera entre *N* y «de» (la «ranura de adjetivo»: sin vocabulario no hay otra forma de detectar un adjetivo); todas las apariciones de *P* en la captura completa; nunca para «El hogar». La sonda reproduce los resultados esperados de H1–H10 (10/10). Después pasé cada frase por `comprobarR33` y `comprobarR34`, con la configuración por defecto, un catálogo sintético (Amaro, Zulema, Odette, El hogar) y un título fiel. Todas las frases son mías y nuevas.

**A. Acciones correctas que R34-H retiraría.** En todas estas frases, *P* es la persona a cargo plausible. El propio prompt operativo asigna al dependiente cuando la contraparte es un proveedor: «Pagar la consulta» → Gaspar, y «Transferir 25 lucas de la mensualidad del jardín» → Renata (`PROMPT-OPERATIVO-V7.1.md`).

| # | Captura | Qué falla | R3.3 / R3.4 hoy | R34-H |
|---|---|---|---|---|
| R1 | «Llevar las dos cartulinas que pidió la profesora de Amaro» | *N* de *P* es el sujeto que pide algo para *P* | Preselecciona | **Retira** |
| R2 | «Darle el jarabe que recetó el doctor de Zulema» | *N* de *P* es la fuente de la instrucción | Preselecciona | **Retira** |
| R3 | «Pedir hora con la doctora de Odette para el control» | Proveedor, con «con» | Preselecciona | **Retira** |
| R4 | «Llevar el certificado médico de Amaro al colegio» | Homógrafo adjetivo | Preselecciona | **Retira** |
| R5 | «Ir a la reunión de apoderados de Odette» | *N* dentro de un evento de *P* | Ya degrada (`no_emparejado`)¹ | Dispara |
| R6 | «Comprar el disfraz de abuela de Amaro para el acto» | *N* como complemento de un objeto | Preselecciona | **Retira** |
| R7 | «Pagarle al entrenador de Odette la cuota de marzo» | Pago de una actividad de *P* a su proveedor | Preselecciona | **Retira** |
| R8 | «Mandarle al profesor de Amaro el justificativo» | Misma forma que H4; el trámite es de *P* | Preselecciona | **Retira** |
| R9 | «Comprar el regalo para el amigo secreto de Zulema» | Ranura de adjetivo; *P* es probablemente el responsable (7.4(a) dice «beneficiario **o responsable**») | Preselecciona | **Retira** (discutible) |
| R10 | «Renovar la ficha médica de Odette» | Homógrafo adjetivo | Preselecciona | **Retira** |

¹ R5 ya degrada por algo ajeno a esta revisión: `infinitivo` exige al menos una letra antes de «ir», así que el verbo «ir» no se reconoce. Es anterior a R3.4 y queda fuera del alcance.

**Por qué falla.** G exigía «(para|a) + artículo + *X* de *P*», es decir, un marco de destinatario o beneficiario. Su error estaba en no saber si *X* era una persona. R34-H corrige eso, pero **elimina la exigencia del marco**. Por eso ahora dispara con *N* en posición de sujeto (R1, R2), con «con» (R3) o como complemento de otro sustantivo (R4, R6, R10). Los sustantivos de proveedor (profesor, doctor, entrenador, educadora, nana, cuidador, apoderado, jefe) designan a quien atiende a *P*. Una tarea dirigida a ellos suele ser sobre *P* (R7, R8), y eso vale también con el marco de destinatario.

**B. Fugas: el riesgo 7.4(a) pasa sin degradar.**

| # | Captura (asignada a *P*) | Por qué no dispara |
|---|---|---|
| F1 | «Comprarle un regalo a la madrina de Amaro y llevar a Amaro al dentista» (acción 1 → Amaro) | El alcance es la captura completa: *P* aparece fuera del patrón en la otra acción |
| F2 | «Comprarle un regalo a la mamá de la Zulema» | Nombre con artículo («de la *P*»): «de» no precede directamente a *P*. El §3 admite «del *P*» pero no «de la *P*» |
| F3 | «Comprarle flores a la profe de Odette» | «profe» no está en la lista (pero ver CO-2) |
| F4 | «Llevarle sopa a la comadre de Zulema» | «comadre» no está en la lista |
| F5 | «Comprarle regalos a los primos de Amaro y Odette» (→ Odette) | Poseedores coordinados |
| F6 | «Comprarle un regalo a la madrina de mi hijo Amaro» | Aposición |
| F7 | «Comprarle un regalo a la amiga del colegio de Zulema» | Dos palabras entre *N* y «de» |

Controles: «la madrina del Amaro» y «la tía abuela de Amaro» sí disparan. **Nota:** «tía abuela» dispara por «abuela», que está en la lista, sin usar la ranura. El ejemplo que el §3 da para justificar la ranura no la necesita.

F3–F7 no son regresiones: si falta un caso, el resultado es el de R3.3. F1 y F2, en cambio, están dentro del patrón que el propio §1 declara cubrir, y F2 es una forma corriente en el español de Chile.

### 2.3 Exposición de E4

Corrí la sonda sobre las 130 filas de E4 y publico solo agregados. 62 filas contienen «de *P*» con *P* del catálogo (por eso G retiró 20 de 43). **0 filas contienen «*N* de *P*» con *N* de la lista.** R34-H no dispara en ningún elemento de E4. Consecuencias:
- La primera fila del §7 de PR-ROL («si en E4 retira alguna correcta…») se cumplirá siempre, sin informar nada.
- La frase del §4 «la regla no debe cambiar ninguna otra métrica de E4» es cierta, pero solo porque E4 no tiene exposición.
- Antes de D2, toda la evidencia sobre la G3 de R34-H vendrá del banco sintético. Por eso el banco necesita (−) que prueben la función de *N*, no solo su clase.

(Comprobación de la sonda: contó 38 correctas preseleccionadas en R3.4, una menos que las 39 = 43 − 4 publicadas. Atribuyo la diferencia a cómo mapeé los índices. No cambia la conclusión, porque R34-H no dispara en ningún elemento, correcto o no.)

### 2.4 Otras comprobaciones

| Comprobación | Resultado |
|---|---|
| 25fea2d solo añade documentos (PR-ROL y tres líneas de estado) | **VERIFICADO** (`git show --stat`) |
| No hay código ni pruebas de rol antes de la aprobación (K9) | **VERIFICADO.** No aparece `rolPersona`, «R34-H» ni «beneficiario externo» en `evals/` ni en `.github/` |
| SHA256 de DICTAMEN-R34 = `957e264c…fba45d`, el registrado en CONCILIACION-R34 | **VERIFICADO** |
| G como dice el §2 de PR-ROL | **VERIFICADO** en `evals/r3-4-offline/compuertas.ts`: «(para\|a) (el\|la\|los\|las) *X* de *P*», con *X* fuera del catálogo y alcance de captura completa; la bandera está apagada por defecto. 20/43 = 46,5 % (dato de DICTAMEN-R34 §2 5e) |
| R34-H solo degrada y no requiere ≥ 2 capturas | **CONFORME** con R34-REGLAS (principio 2) y con S7 C2 |
| Las condiciones 2 y 3 del §3 dicen lo mismo | Redundancia sin efecto; unificar (CO-7) |

## 3. Cambios obligatorios (PR-ROL v2)

| ID | Cambio | Aceptación |
|---|---|---|
| CO-1 | **Marco de beneficiario.** Disparar solo cuando «*N* de *P*» sea complemento de «para» o de «a/al» (destinatario o beneficiario), con artículo opcional. Se excluyen *N* sujeto, con «con» y como complemento de otro sustantivo. Si se quiere cubrir el evento de otra persona (H3), la cadena se prerregistra explícitamente («para el *X* de la *N* de *P*») con sus propias pruebas | Equivalentes nuevas de R1, R2, R3, R4, R6 y R10 como (−), en rojo antes del código |
| CO-2 | **Lista.** (i) Retirar los sustantivos de proveedor de servicio: profesor/a, educadora, entrenador/a, doctor/a, médico/a, nana, cuidador/a, apoderado/a, jefe/a. (ii) Retirar *médico/médica* también como homógrafos adjetivos. (iii) *tío/tía*: decidirlo explícitamente, porque en Chile también designan a educadoras y cuidadores («la tía del jardín»), y fijar la decisión con una prueba. Añadir parentesco que falte (novio/a, compadre/comadre, bisabuelo/a, yerno, nuera…) es opcional | Equivalentes de R7 y R8 como (mantener). H4 deja de ser (+). Se mantienen ≥ 3 (+) (H1, H2 y una nueva o H3 bajo CO-1) |
| CO-3 | **Ranura de adjetivo.** Eliminarla (su ejemplo no la necesita) o especificarla como «exactamente una palabra cualquiera» con una (−) equivalente a R9 | Prueba que fije el comportamiento elegido |
| CO-4 | **Nombre con artículo.** Admitir «*N* de|del [el\|la\|los\|las] *P*» | Equivalente nueva de F2 como (+) |
| CO-5 | **Capturas con varias acciones (F1).** Declarar el alcance elegido y fijarlo con una prueba: (a) captura completa, con F1 como no cobertura declarada, o (b) alcance de identidad de la acción (el que usa R3.3 para el veto de poseedor) cuando la acción está emparejada con un segmento, y captura completa si no. Con CO-1 y CO-2, la opción (b) es razonable; si se elige, añadir una (−) con *P* fuera del patrón en el mismo segmento | Prueba de F1 con el resultado esperado escrito antes del código |
| CO-6 | **Salidas medibles.** (i) Declarar que E4 tiene exposición 0, así que la salida E4 no aporta información. (ii) Definir «retira una correcta» en D2: correctas preseleccionadas con H apagada y no preseleccionadas con H activa (par de ablación), como conteo agregado; si es > 0, se apaga. (iii) Informar la exposición agregada, es decir, cuántos elementos preseleccionados activan H, en E4, en D2 y en el banco | Texto del §7 y campos en el arnés K6/K7 |
| CO-7 | **Precisiones.** H nunca se suprime por C. Fijar su lugar en el orden de evaluación de R34-REGLAS. Unificar las condiciones 2 y 3. Declarar el catálogo de las pruebas (en el §6 Odette es persona a cargo y en `mecanismo.eval.ts` es integrante) | Lectura de la v2 |
| CO-8 | Reformular el §1: «la tarea es para esa otra persona» es una **presunción** que justifica degradar a revisión, no un hecho | Lectura de la v2 |

Con estos cambios, la regla queda más estrecha. Puede no detectar el riesgo residual de D2; eso se resuelve por DICTAMEN-R34 §8 (CONSULTA) y no ensanchando la regla después de ver D2 (§7, cuarta fila, que se mantiene).

## 4. Respuestas a las 4 preguntas del §8 de PR-ROL

**1. ¿Aprueba R34-H tal como está en los §3 y §5, incluida la lista cerrada?**
No. La excepción al principio 5 es **aceptable en principio**: una lista de personas, pequeña, que solo degrada y no usa nada de D2. Pero solo con el marco de beneficiario (CO-1) y limitada a parentesco y relaciones sociales (CO-2). Sin el marco, la lista resuelve «persona o cosa» y no «beneficiario u otra función», y retira correctas (§2.2 A). Los sustantivos de proveedor y los homógrafos adjetivos quedan fuera de la excepción.

**2. ¿Entran las mascotas en la lista?**
No en esta regla. En norka una mascota puede ser persona a cargo por sí misma (el prompt operativo asigna «Bañar a Chispa» → Chispa, ámbito Mascotas). Por eso, si «el perro de Zulema» es un beneficiario distinto de Zulema depende del catálogo y de la semántica del oráculo. Esa decisión es de la propietaria, no de una compuerta. Incluirla ahora ampliaría la excepción al principio 5 sin base en la categoría 7.4(a), y arriesga retirar correctas («Llevar al perro de Zulema al veterinario», con la mascota sin nombre en la captura). Dejarla fuera no empeora nada respecto de R3.3. Si la propietaria decide que una mascota sin nombrar es beneficiaria distinta, se prerregistra aparte, con pruebas para la mascota nombrada en el catálogo y para la no nombrada.

**3. ¿Bastan las 11 pruebas del §6?**
No. Ninguna (−) prueba el riesgo que introduce la lista, y ese es justamente el error de G trasladado del «qué» al «quién». Exijo, con frases nuevas del ejecutor (o las mías de la §2.2):
- (−) *N* de *P* como sujeto o fuente (R1/R2);
- (−) *N* con «con» (R3);
- (−) homógrafo adjetivo (R4/R10);
- (−) *N* dentro de un objeto o evento de *P* (R6, y una de evento como «la reunión de apoderados de *P*»);
- (mantener) destinatario proveedor con trámite de *P* (R7/R8);
- (+) nombre con artículo (F2);
- una prueba que fije F1;
- la prueba de *tío/tía* (CO-2) y, si se conserva la ranura, la de R9 (CO-3).

Sobre objeto y evento: no hacen falta más casos de objeto con *N* que no es persona (ya los cubren H5, H6, H9 y H10). Sí hacen falta casos de **objeto o evento que contienen una palabra de la lista**, que es donde la lista falla.

**4. Si R34-H no retira el riesgo residual de D2, ¿puede quedarse si no retira correctas?**
Sí, con condiciones:
- (a) Quedarse no es evidencia de cobertura del riesgo ni cumple R2. R3.4b sigue sin ser congelable y se va a CONSULTA (DICTAMEN-R34 §8).
- (b) «No retira correctas» solo vale si hubo exposición. Con exposición 0 en E4 y una exposición desconocida en D2, la ausencia de retiros no prueba nada. Por eso hay que informar la exposición (CO-6 iii). Si es 0 en E4 y en D2, la permanencia la decide el auditor en esa CONSULTA, no se aplica sola.
- (c) La permanencia es provisional hasta D3. Allí la cuota «poseedor del catálogo y beneficiario externo» y sus controles (DICTAMEN-R34 §4.5) darán la primera medición sin sesgo de diseño.

R7′ no la retira, porque solo afecta a reglas que relajan, y S7 R7 la admite si su prueba de mecanismo la justifica.

*Recomendación, no vinculante y fuera de mi encargo:* que los controles D3 de esa cuota incluyan también «*N* de *P*» con *P* correcta (sujeto que pide, proveedor), no solo el objeto poseído. Si no, D3 no medirá el fallo que muestra la §2.2 A.

## 5. Lo que queda NO VERIFICADO

- **El caso residual de D2.** Por diseño, no sé si R34-H, en la forma actual o en la v2, lo detecta. No miré texto ni códigos de D2.
- **Cuál es la persona correcta en mis frases R.** Es mi juicio, apoyado en los ejemplos del prompt operativo, no en el oráculo ni en la rúbrica de jueces. R9 y H4 son discutibles; las demás me parecen claras, pero no están adjudicadas.
- **Prevalencia.** Las sondas muestran un defecto de mecanismo, no su frecuencia en capturas reales. El efecto G3 real de R34-H es desconocido.
- **Mi implementación es una lectura de los §3 y §5.** La del ejecutor puede diferir en la formación de plurales y femeninos (por ejemplo, *mamás*, *profesoras*) o en cómo resuelve la «ranura de adjetivo».
- **La exposición de E4 la calculó mi sonda,** con la diferencia de una correcta (38 frente a 39) explicada en la §2.3. Que R34-H no disparara en ningún elemento sí lo comprobé directamente.
- Ejecuté con Node 22, no con el Node 24 de CI. No corrí CI ni leí registros de runs.
- Soy un solo auditor de la misma familia de modelos que el ejecutor y que el auditor anterior. Las sesiones son distintas, pero la independencia es de sesión, no de modelo.
- No leí completos REVISION-CRUZADA-R34 ni el resto de los documentos de la carpeta. La revisión se limitó a lo encargado y a las referencias indicadas (R34-REGLAS principio 5 y regla G, DICTAMEN-S7 §7.4, `identidad` de R3.3 y de R3.4).

## Anexo · Núcleo de la sonda (para reproducirla)

```ts
// Lectura literal de PR-ROL §3/§5. N = lista §5 con femenino, masculino y plural (canon sin tildes).
// Dispara si todas las apariciones de P en la captura van precedidas de «N de|del», o de «N x de|del» (x = una palabra).
for (cada aparición i de P en tokens(canon(captura))) {
  ap++;
  const d = t[i-1], n1 = t[i-2], n2 = t[i-3];
  if ((d === "de" || d === "del") && (N.has(n1) || (N.has(n2) && n1 !== undefined))) ok++;
}
dispara = P !== "El hogar" && ap > 0 && ok === ap;
```

Las frases H1–H10, R1–R10 y F1–F9 son las de la §2.2. Se pasaron por `comprobarR33` y `comprobarR34` con títulos fieles y el catálogo {Amaro, Zulema, Odette, El hogar}, con el integrante Iván.
