# Aprobación PR-ROL v2 · Comprobación de CO-1 a CO-8 (R34-H)

2-dic-2026 · Repositorio `valdivix-coder/norka`, rama `r3-4-offline`, HEAD `deb1a18856f09e67f5cf22eb95da63b784b93b2c` · Auditor independiente: sesión `session_011xwR1fVULX4S53dbtPDwDX`. Es distinta de la del ejecutor (`…iVoGJarqGfDKUZ5LC`, trailer de deb1a18) y de la del auditor de APROBACION-PR-ROL (`…id5Kk7yz4Bq6HGhqu`). No tengo memoria del proyecto. Trabajé offline: sin Gemini, sin countTokens, sin otro proveedor, sin rondas D2, sin texto ni códigos D2, sin cambios en el repositorio y sin commits. Presupuesto adicional: **cero**.

Documentos revisados:
- `PR-ROL-v2.md`, SHA256 `30725e30eaf3ceec317de879f2a56035cae571a227baddfad48a27b97cc6e550`
- `APROBACION-PR-ROL.md`, SHA256 `1280d7c5fc254caf45fb6a5080acac228c39a6431ffe37030271cd19e11f520e`
- `PR-ROL.md` (v1), SHA256 `96ab1205…08fd8ade`, igual al registrado por el auditor anterior

Alcance: es el que anunció la §1 de APROBACION-PR-ROL. Compruebo los CO y no reabro lo que su §2 dio por verificado: la forma K9, el contraste MF05B, la excepción al principio 5 «en principio», ni la exclusión de mascotas.

## 1. Decisión

**APROBADO CON CAMBIOS MENORES.** PR-ROL v2 puede pasar al commit de pruebas (DICTAMEN-R34 §9, paso 3) después de que los cambios CM-1 a CM-5 de la §4 queden versionados. Basta un addendum solo documental, en un commit anterior al de pruebas. No hace falta otra ronda de revisión completa: el auditor de la CONSULTA R34b los verificará por lectura.

Motivo, en breve:
1. **Se aplican siete de los ocho CO por completo. A CO-1 le falta una prueba.** El marco de destinatario funciona: con una implementación literal de la §3, **R34-H no dispara en ninguna de las 10 sondas R1–R10**, cuando la v1 retiraba 9 acciones correctas. De las fugas, F1 y F2, que estaban dentro del patrón, quedan cubiertas. Falta la (−) de homógrafo adjetivo (equivalente de R4/R10) que la aceptación de CO-1 exigía. El mecanismo ya la cumple por construcción, pero la prueba no está escrita (CM-1).
2. **Las 18 pruebas de la §6 dan el resultado esperado** con mi implementación, que con H apagada reproduce byte a byte la salida actual de `comprobarR34` en todas las sondas.
3. **Quedan riesgos nuevos y acotados que no están declarados.** Ninguno obliga a rediseñar. Son tres: (a) con «a/al», un padre o una madre de *P* que recibe algo **para *P*** («transferirle al papá de Amaro la mitad de la mensualidad del jardín»); (b) «que» separado de *P* por otra palabra o por un inciso; (c) una fuga: la oración de relativo tras «*N* de *P*» («a la vecina de Zulema que está enferma») queda excluida por la regla de «que». También hay un homógrafo que crea la normalización: *papás* sin tilde es *papas*. Se resuelven declarándolos y fijándolos con pruebas (CM-2 a CM-4).
4. **Una afirmación del §7 es falsa, aunque su conclusión es cierta.** La lista v2 **no es más estrecha** que la v1: añade 8 sustantivos que la v1 no tenía. Recalculé la exposición de E4 con la lista v2 y sigue en 0 (§3.4). Hay que corregir el texto (CM-5).

La regla de desempate no cambia la decisión. Aprobar autoriza solo pruebas e implementación offline (Z3), no gasta nada y no ejecuta rondas. La salida en D2 (cualquier correcta retirada → se apaga) cubre el coste G3 que quede.

## 2. Verificación por CO

Clon público fresco de `r3-4-offline` en deb1a18. Node v22.23.5 (CI usa Node 24). `npm ci` terminó con código 0. Mis sondas están en un directorio aparte, fuera del repositorio. Copié `compuertas.ts` allí, añadí R34-H tras la comprobación de nombre literal y solo cambié las rutas de importación. `git status` quedó limpio. `git show --stat deb1a18` muestra solo documentos: PR-ROL-v2, APROBACION-PR-ROL y tres líneas de estado. No aparecen `rolPersona`, «R34-H» ni «beneficiario externo» en `evals/`, `src/` ni `.github/` (K9 respetado).

| CO | Estado | Dónde | Prueba |
|---|---|---|---|
| CO-1 Marco de beneficiario | **RESUELTO, falta una prueba** | §3 MARCO; §1 «No cubre»; §6 N1–N5 | Con la implementación literal, R1, R2, R3, R4, R6 y R10 ya no disparan (§3.2). Hay equivalentes nuevas como (−) de R1 (N1), R2 (N2), R3 (N3) y R6 (N4). **Falta la equivalente de R4/R10, el homógrafo adjetivo** (CM-1). La cadena de evento (H3) queda como no cobertura declarada, como admitía CO-1. La exclusión «a/al … *P* que» es un añadido del ejecutor; la evalúo en §3.3 y en la pregunta 1 |
| CO-2 Lista | **RESUELTO** | §5 | (i) No queda ningún proveedor en la lista v2 (lo comprobé término a término). (ii) Ya no están *médico/médica*. (iii) *tío/tía* fuera, fijado con M1. Las equivalentes de R7 (M2) y R8 (M1: misma forma que R8, con *tía*) son (mantener). H4 ya no es (+). Hay 4 (+) (P1–P4) ≥ 3. Se añadieron, como opcionales, bisabuelo/a, yerno, nuera, novio/a y compadre/comadre. **Observación:** esos añadidos hacen falsa la frase del §7 «la lista v2 es más estrecha» (CM-5) |
| CO-3 Ranura de adjetivo | **RESUELTO** | §3 «inmediatamente antes»; N8 | N8 y R9 no disparan. «la tía abuela de Amaro» ya no dispara, coherente con la no cobertura declarada de compuestos. Imprecisión: el §1 declara «dos palabras» entre *N* y «de», pero sin ranura basta **una** («la abuela materna de *P*», L5) (CM-5) |
| CO-4 Nombre con artículo | **RESUELTO** | §3 segundo artículo; P3 y P4 | F2 («la mamá de la Zulema») y «la madrina del Amaro» disparan. P3 es la equivalente nueva de F2 |
| CO-5 Varias acciones | **RESUELTO** | §3 Alcance, opción (b); F1 y N7 | Con la segmentación vigente, F1 empareja la acción 1 con su segmento: degrada la acción 1, y la acción 2 no recibe evidencia de H. N7 no dispara. Coincide con `alcanceIdent` (compuertas.ts l. 231). Precisión pendiente: sin emparejar, el código usa el texto activo `s` (sin descartes), no la «captura completa», y la regla del antecedente se define por remisión al código (CM-4) |
| CO-6 Salidas medibles | **RESUELTO EN TEXTO** | §7 | (i) Exposición E4 = 0 declarada; la confirmo recalculada con la lista v2 (§3.4). (ii) «Retira una correcta» se define con el par de ablación, como agregado: si es > 0, se apaga. (iii) La exposición se informa en E4, en D2 (por brazo y en conjunto) y en el banco. Los **campos del arnés K6/K7 no pueden existir todavía**, porque K9 prohíbe código antes de la aprobación: NO VERIFICADO (§6) |
| CO-7 Precisiones | **RESUELTO** | §3, §4 y §6 | C nunca suprime H (§4). El orden encaja en el de R34-REGLAS: identidad = nombre literal → H → veto + C. Las condiciones están unificadas («condición única»). El catálogo de las pruebas coincide con `mecanismo.eval.ts` l. 10: personas a cargo Amaro, Zulema y El hogar, integrante Odette |
| CO-8 Presunción | **RESUELTO** | §1 | «Se **presume** … La presunción no es un hecho: basta para pedir revisión, no para corregir» |

## 3. Resultados de las sondas

### 3.1 Método

Implementé R34-H literalmente según los §3 y §5 de la v2:
- **Lista:** la v2, en forma canónica (sin tildes y en minúsculas, como `canon` de R3.3), con la forma base y el plural en «-s».
- **Tokens:** las palabras del alcance; la puntuación se ignora, como en `ws`.
- **Patrón:** para cada aparición de *P* se exige, hacia atrás, `[artículo] (de|del) N [artículo] MARCO`, con MARCO = para, a o al. Si el MARCO es «a» o «al», la palabra siguiente a *P* no puede ser «que».
- **Condición:** todas las apariciones de *P* en el alcance cumplen el patrón. Nunca se aplica a El hogar.
- **Alcance:** `alcanceIdent` del código vigente (opción b).

Cada frase se pasó por `comprobarR33`, por `comprobarR34` del repositorio y por mi copia con H apagada y con H encendida. Los títulos son fieles y la acción está preseleccionada antes de la compuerta. Con H apagada, la copia es idéntica a `comprobarR34` en las 68 filas de sondas: comprobé la igualdad del JSON completo.

«pre» significa que no hay ninguna evidencia que degrade; «degr» significa que la hay.

### 3.2 Banco de la v2 (§6) y sondas de APROBACION-PR-ROL

| # | R3.3 | R3.4 | R3.4 + H | Evidencia de H | Lectura |
|---|---|---|---|---|---|
| P1, P2, P3, P4 | pre | pre | **degr** | madrina / vecina / abuela / padrino | Como se esperaba |
| N1–N8 | pre | pre | pre | — | Como se esperaba |
| M1, M2, M3 | pre | pre | pre | — | Como se esperaba |
| F1 (v2) acción 1 / acción 2 | pre / pre | pre / pre | **degr** / pre | madrina / — | Como se esperaba (alcance b) |
| I1 (H apagada) | — | — | = R3.4 | — | Se cumple. El texto dice «igual que R3.3» (CM-5) |
| R1, R2, R3, R4, R6, R7, R8, R9, R10 | pre | pre | **pre** | — | **CO-1/CO-2/CO-3 eficaces: 0 retiradas (la v1 retiraba 9)** |
| R5 | degr | degr | degr | — | Ya degradaba por `no_emparejado` (fuera de alcance) |
| F1 acción 1 / acción 2 | pre / pre | pre / pre | **degr** / pre | madrina / — | **Cubierta** (CO-5) |
| F2 «la mamá de la Zulema» | pre | pre | **degr** | mama | **Cubierta** (CO-4) |
| F4 «la comadre de Zulema» | pre | pre | **degr** | comadre | Cubierta por el añadido opcional de la lista |
| F3 (profe), F5 (coordinados), F6 (aposición), F7 (dos palabras) | — | — | sin H | — | No cobertura declarada en el §1; no son regresiones |
| «la madrina del Amaro» | pre | pre | **degr** | madrina | Control |
| «la tía abuela de Amaro» | pre | pre | pre | — | Compuesto: no cobertura declarada (antes disparaba por «abuela») |

### 3.3 Sondas nuevas del auditor (frases sintéticas propias)

**A. Acciones plausiblemente correctas que H retira** (en todas, R3.3 y R3.4 preseleccionan y R3.4 + H degrada)

| # | Captura (→ *P*) | Qué ocurre | ¿Declarado en la v2? |
|---|---|---|---|
| S1 | «Transferirle al papá de Amaro la mitad de la mensualidad del jardín» → Amaro | Padre o madre de un dependiente que recibe algo **para *P***. Es el mismo argumento que llevó a retirar a los proveedores en CO-2 («una tarea dirigida a quien atiende a *P* suele ser sobre *P*»). El prompt operativo asigna «Transferir 25 lucas de la mensualidad del jardín» → Renata | **No** |
| S2 | «Mandarle a la mamá de Zulema el certificado de alumna regular» → Zulema | Ídem | **No** |
| S3 | «Pagarle a la mamá de Odette la mitad del uniforme» → Odette | Ídem | **No** |
| A6 | «Mandarle la foto del acto al papá de Zulema» → Zulema | Ídem | **No** |
| S4 | «Pedirle a la compañera de Amaro el cuaderno de ciencias» → Amaro | Pedido sobre *P* sin «que» | **Sí** (§3, riesgo residual) |
| S5 | «Pedirle a la abuela de Amaro mañana que lo busque» → Amaro | Encargo, pero con una palabra entre *P* y «que» | **No**: la v2 solo prevé «que» inmediato |
| S6 | «Pedirle a la abuela de Amaro, por favor, que lo busque» → Amaro | La segmentación une los trozos sin comas («… de Amaro por favor que …») y «que» deja de ser la palabra siguiente | **No** |
| S7 | «Comprar el regalo para el amigo de Zulema» → Zulema | El cumpleaños de un amigo de *P*: *P* es plausiblemente la **responsable** (7.4(a) dice «beneficiario o responsable»). Es la misma duda que el auditor anterior marcó en R9 como «discutible» | No (discutible) |
| L11 acción 2 | «Llevar a Amaro al cumpleaños y comprarle un regalo a la amiga de Amaro» → Amaro | Ídem. Con el alcance (b), H retira la acción 2 aunque *P* aparece directamente en la acción 1 | No (discutible) |
| S8 | «Calentar la salsa para las papas de Zulema» → Zulema | Homógrafo creado por la normalización: *papás* sin tilde es *papas* | **No** |
| S9 | «Llevar a los abuelos de Amaro al acto de fin de año» → Amaro | «a» de complemento directo. El acto es probablemente de *P* | No (discutible) |

**B. Disparos dentro del patrón que considero correctos:** S11 («Ayudar a la abuela de Odette a ordenar el living»), L6 («a la mama de Zulema», escrito sin tilde), L7 (dos destinatarios coordinados, ambos dentro del patrón), L10 («hoy» entre el objeto y el marco), L12 («para los papás de Zulema»), L13 («para la novia del Amaro»), A5 («al compadre del Amaro»). También aciertan los controles de **no disparo**: S10 («Avisarle al papá de Zulema que hay reunión»: «que» inmediato), A3 («a la casa vecina de Zulema»: adjetivo homógrafo tras un sustantivo) y A4 («a la hermana mayor de Amaro»: una palabra en medio, sin ranura).

**C. Lo que pasa dentro del patrón que la v2 declara cubrir** (*P* asignada, destinatario o beneficiario externo, y R3.4 + H preselecciona)

| # | Captura | Por qué no dispara | ¿Declarado? |
|---|---|---|---|
| L1 | «Llevarle sopa a la vecina de Zulema que está enferma» | La regla de «que» confunde la oración de relativo con un encargo | **No** |
| L2 | «Llevarle a la vecina de Zulema, que está enferma, una sopa» | Ídem: la segmentación quita las comas y deja «Zulema que» juntos | **No** |
| L3 | «Comprarle un regalo a la abuela de Amaro que vive en Talca» | Ídem | **No** |
| L4 | «Comprar flores pa la abuela de Odette» | «pa» no es MARCO | No (menor; forma escrita coloquial) |
| L5 | «Comprar flores para la abuela materna de Odette» | Una palabra entre *N* y «de» | Sí en la prueba (N8). El §1 dice «dos palabras» (CM-5) |
| L9 | «Comprarle un regalo a su madrina, la de Amaro» | Pronombre | Sí (§1) |

### 3.4 Exposición de E4 con la lista v2

Corrí la sonda sobre las 130 filas de E4 y publico solo agregados (no imprimí capturas):
- 62 de 130 filas contienen «de|del [art] *P*» con *P* del catálogo. Coincide con el 62 del auditor anterior, lo que valida que mi carga de E4 es la misma.
- **0 filas** contienen «*N* de *P*» con *N* de la lista v2, con marco o sin él, e incluso admitiendo una palabra en medio.
- 0 filas con la unión de las listas v1 y v2.
- 0 de 135 elementos reciben evidencia de H, y 0 filas cambian de revisiones entre H apagada y H activa.

La conclusión del §7 (E4 no aporta información) es correcta. Su justificación («la lista v2 es más estrecha») no lo es.

## 4. Cambios exigidos (menores)

| ID | Cambio | Aceptación |
|---|---|---|
| CM-1 | **Completar la aceptación de CO-1.** Añadir una (−) de homógrafo adjetivo, equivalente nueva de R4/R10, con una palabra de la lista usada como adjetivo **dentro de un marco** (forma del tipo «a la *casa vecina* de *P*») | Prueba en rojo antes del código, con el resultado «sin evidencia de H» |
| CM-2 | **Ampliar el riesgo residual declarado del §3** con (a) padre o madre de *P* que recibe algo **para *P*** con «a/al» (S1–S3, A6), indistinguible de P3 o F2 sin vocabulario de verbos u objetos; y (b) «que» no inmediato, por una palabra o un inciso entre *P* y «que» (S5, S6) | Una prueba por caso, rotulada «riesgo residual declarado», con el resultado esperado (degrada) escrito antes del código. Así la medición de exposición y la salida D2 lo cuentan a la vista |
| CM-3 | **Declarar la fuga de la oración de relativo:** con «a/al», «*N* de *P* que …» con sentido de relativo no dispara (L1–L3). Es no cobertura, no regresión | Una prueba con el resultado «sin evidencia de H» y una línea en el §1 «No cubre» |
| CM-4 | **Precisiones del mecanismo:** (i) las comparaciones se hacen sobre las palabras canónicas del alcance (sin tildes, en minúsculas, sin puntuación), y se declara el homógrafo *papa/papas* (S8); (ii) «seguida de que» se evalúa sobre esas mismas palabras; (iii) sin emparejar, el alcance es el texto activo tras los descartes (`s`), no la captura original; (iv) escribir la regla del antecedente sin remitir al código: se añade si el segmento es el propio o retoma, salvo que el segmento contenga «para\|a *P*» | Lectura del addendum |
| CM-5 | **Erratas:** (i) §7: sustituir «la lista v2 es más estrecha» (añade bisabuelo/a, yerno, nuera, novio/a y compadre/comadre) por «exposición 0 recalculada con la lista v2 (APROBACION-PR-ROL-v2 §3.4)»; (ii) §1: «dos palabras» → «una o más palabras» entre *N* y «de»; (iii) §6 I1: «igual que R3.3» → «igual que R3.4b con H apagada, en todo el banco»; (iv) §6: M2, N4 y F1 derivan de R7, R6 y F1 del auditor, cosa que su respuesta 3 permite; decirlo en vez de afirmar que «no copian las sondas del auditor»; (v) §0: la fila de CO-1 debe citar también la prueba de CM-1 | Lectura del addendum |

No exijo sacar a padre/madre del marco «a/al». Sin vocabulario, S1 («transferirle al papá de *P*» una cuota de *P*) no se distingue de F2 («comprarle un regalo a la mamá de *P*»), que el auditor anterior trató como el riesgo que había que cubrir. Si el ejecutor prefiere restringir padre/madre/mamá/papá a «para», puede hacerlo en el addendum, con P3 como (+) y una prueba que fije la restricción.

## 5. Respuestas a las 4 preguntas del §8 de la v2

**1. ¿«a/al» sin «que», con su riesgo residual, o solo «para»?**
Acepto «a/al» sin «que», condicionado a CM-2 y CM-3. Tres razones:
- El propio CO-1 pedía «para» o «a/al».
- En el español de Chile, el clítico con «a» («comprarle … a la abuela de *P*») es la forma corriente de marcar al destinatario. Con solo «para», la regla perdería P2, P3, F2 y F4, que son la mitad del patrón probado.
- La exclusión por «que» acierta en el caso que dice tratar (N6, S10).

Pero es frágil por los dos lados: deja pasar oraciones de relativo (L1–L3) y no detecta el encargo si algo se interpone (S5, S6). Además, hay un coste que no se declaró: padre o madre de *P* como receptor de algo para *P* (S1–S3, A6). Todo eso tiene que quedar declarado y medido. La salida en D2 (> 0 correctas retiradas → se apaga) y la exposición informada (CO-6 iii) acotan el daño G3.

**2. ¿Aprueba la exclusión de *tío/tía*?**
Sí. En Chile, «la tía» designa también a la educadora o cuidadora, y el resultado sería el mismo error que CO-2 corrigió con los proveedores. M1 fija la decisión y funciona como equivalente de R8. Perder la tía de parentesco es no cobertura, no regresión. Lo mismo vale para «tía abuela», que además queda excluida como compuesto.

**3. ¿Las 18 pruebas cubren lo que exigió la respuesta 3?**
Casi todo:
- sujeto/fuente: N1 y N2;
- «con»: N3;
- objeto: N4;
- evento con palabra de la lista: N5, mejor que el «apoderados» propuesto, que ya no está en la lista;
- proveedor (mantener): M2, más M1;
- nombre con artículo: P3 y P4;
- F1: F1 y N7;
- *tío/tía*: M1;
- ranura: N8.

**Falta la (−) de homógrafo adjetivo (R4/R10)** (CM-1). Por las sondas de esta revisión hay que añadir las pruebas de CM-2 y CM-3. El banco queda entonces en unas 22 pruebas.

**4. Recomendación D3: ¿confirmada?**
Sí, la confirmo. Las especificaciones D3 deben incluir controles «*N* de *P*» con *P* correcta: sujeto que pide, proveedor y objeto poseído. Añado dos controles, porque es donde la v2 todavía falla o es discutible: **padre o madre de *P* como receptor de algo para *P*** (S1) y **evento de un par de *P*** («regalo para el amigo de *P*», S7). Sigue siendo una recomendación sobre la preparación (Z6). El ejecutor no abre el corpus D3.

## 6. Lo que queda NO VERIFICADO

- **El caso residual de D2.** Por diseño, no sé si R34-H v2 lo detecta. No miré texto ni códigos de D2.
- **Cuál es la persona correcta en mis frases S y L.** Es mi juicio, apoyado en el ejemplo del prompt operativo citado por el auditor anterior, no en el oráculo ni en la rúbrica de jueces. S7, L11 y S9 son discutibles. S1–S3 y A6 me parecen correctas para *P*, pero no están adjudicadas.
- **Prevalencia.** Las sondas muestran comportamientos del mecanismo, no su frecuencia en capturas reales. El efecto G3 real es desconocido; E4 no tiene exposición.
- **Mi implementación es una lectura de los §3 y §5.** La del ejecutor puede diferir en la tokenización (puntuación), en el tratamiento de las tildes o en el alcance sin emparejar. Por eso pido las precisiones de CM-4.
- **I2 (valores por defecto) y los campos K6/K7 del §7.** No existen todavía: K9 prohíbe el código antes de la aprobación. Solo verifiqué el texto.
- **La exposición de E4 la calculó mi sonda,** con salida solo agregada. La coincidencia del 62 con el auditor anterior es mi único control externo.
- Ejecuté con Node 22, no con el Node 24 de CI. No corrí CI, ni las suites del repositorio, ni leí registros de runs.
- Soy un solo auditor de la misma familia de modelos que el ejecutor y que los auditores anteriores. Las sesiones son distintas, pero la independencia es de sesión, no de modelo.
- Leí completos APROBACION-PR-ROL y PR-ROL-v2. De DICTAMEN-R34 leí K9 y las §5 a §9; de R34-REGLAS, los principios, la regla G, las interacciones y el orden; de `compuertas.ts`, el archivo completo; de PR-ROL v1, la §5. No leí el resto de la carpeta.

## Anexo · Núcleo de la sonda (para reproducirla)

```ts
// Lectura literal de PR-ROL v2 §3/§5. Se inserta en identidad() de una copia de compuertas.ts,
// después de la comprobación de nombre literal; s = alcanceIdent (opción b). LISTA = §5 v2, canónica.
const FORMAS=new Set(LISTA.flatMap(w=>[w,w+"s"])), ART=new Set(["el","la","los","las"]);
function hDispara(alc:string,p:string):string|null{
 if(p==="El hogar")return null;
 const t=ws(alc),P=ws(p)[0],occ=t.flatMap((w,i)=>w===P?[i]:[]);if(!occ.length)return null;
 let n:string|null=null;
 for(const i of occ){
  let k=i-1;if(ART.has(t[k]))k--;
  if(t[k]!=="de"&&t[k]!=="del")return null;k--;
  if(!FORMAS.has(t[k]))return null;n=t[k];k--;
  if(ART.has(t[k]))k--;
  const m=t[k];if(m!=="para"&&m!=="a"&&m!=="al")return null;
  if(m!=="para"&&t[i+1]==="que")return null;
 }
 return n; // evidencia: identidad "beneficiario externo: <n> de <p>", degrada
}
```

Catálogos: el de `mecanismo.eval.ts` para las pruebas de la v2, y {Amaro, Zulema, Odette, El hogar} con el integrante Iván para R1–R10, F1–F7 y las sondas S, L y A, igual que el auditor anterior. Comprobación de fidelidad: con `H_rolPersona: false`, la copia produce el mismo JSON que `comprobarR34` del repositorio en todas las filas.
