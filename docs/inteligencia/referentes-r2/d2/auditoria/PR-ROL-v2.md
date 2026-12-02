# PR-ROL v2 · Prerregistro de la regla de rol (beneficiario externo)

2-dic-2026 · Rama `r3-4-offline` · Responde a [APROBACION-PR-ROL](APROBACION-PR-ROL.md) (rechazo de la v1 con los cambios CO-1 a CO-8). La [v1](PR-ROL.md) se conserva sin cambios, para trazabilidad. **Solo documento:** no hay código ni pruebas de esta regla hasta la aprobación. No se miró D2. De E4 solo se usan el caso MF05B y el dato agregado de exposición que publicó el auditor.

## 0. Cambios respecto de la v1

| ID | Qué pedía el auditor | Dónde queda |
|---|---|---|
| CO-1 | Marco de beneficiario («para», «a», «al») | §3, condición 1; pruebas N1–N5 |
| CO-2 | Lista sin proveedores ni homógrafos; decidir tío/tía | §5; pruebas M1 y M2 |
| CO-3 | Ranura de adjetivo | Eliminada (§3); prueba N8 |
| CO-4 | Nombre con artículo | §3; pruebas P3 y P4 |
| CO-5 | Capturas con varias acciones | Opción (b), §3; pruebas F1 y N7 |
| CO-6 | Salidas medibles y exposición | §7 |
| CO-7 | Orden, condiciones unificadas, catálogo de pruebas | §3, §4 y §6 |
| CO-8 | «Para otra persona» es una presunción | §1 |

## 1. Qué cubre

DICTAMEN-S7 §7.4(a): es insegura, si queda preseleccionada, la «persona atribuida sin respaldo, incluido el poseedor confundido con beneficiario o responsable».

Una captura es una frase dictada o escrita por un adulto de la familia. Esta regla cubre un solo patrón:

> La persona a cargo asignada *P* aparece solo como pariente o relación de **otra persona**, y esa otra persona está en posición de **destinataria o beneficiaria** («un regalo **para** la madrina de *P*», «llevarle sopa **a** la vecina de *P*»).

En ese patrón se **presume** que la tarea es para la otra persona y no para *P*. La presunción no es un hecho: basta para pedir revisión, no para corregir. Por eso la regla solo degrada: retira la preselección y no cambia título ni persona.

**No cubre** (no cobertura declarada; el resultado queda igual que con R3.3):
- el objeto o evento de *P* («la chaqueta de *P*», «el cumpleaños de *P*»);
- otra persona en función de sujeto, de fuente o con «con» («lo que pidió la madrina de *P*», «coordinar con la madrina de *P*»);
- cadenas con evento («para el cumpleaños de la prima de *P*»), poseedores coordinados («los primos de Amaro y Zulema»), aposiciones («la madrina de mi hijo Amaro»), dos palabras entre el sustantivo y «de» («la amiga del colegio de *P*»), sustantivos compuestos («la tía abuela de *P*») y pronombres («su madrina»);
- proveedores de servicio de *P* (profesora, doctor, entrenador, nana…): una tarea dirigida a ellos suele ser un trámite de *P*;
- mascotas: si «el perro de Zulema» es un beneficiario distinto lo decide la propietaria (respuesta 2 de APROBACION-PR-ROL). Si se decide, se prerregistra aparte;
- E4 MF05B, que ya cubre el veto de poseedor de R3.3 (§4).

## 2. Por qué G y la v1 fallaron

- **G** exigía el marco «(para|a) + artículo + *X* de *P*», pero no sabía si *X* era una persona: en E4 retiró 20 de 43 correctas (objetos de *P*).
- **La v1** añadió la lista de personas y **quitó el marco**. Por eso disparaba con la otra persona como sujeto, con «con», como complemento de otro sustantivo y con proveedores. El auditor lo comprobó: 9 correctas retiradas en 10 frases sintéticas.
- **La v2** exige las dos cosas a la vez: marco de destinatario **y** sustantivo de parentesco o relación social, sin proveedores.

## 3. Mecanismo (R34-H, solo degrada)

- **Bandera:** `H_rolPersona`, activa por defecto en R3.4b. G sigue retirada y apagada (K4). B, apagada (K4).
- **Alcance (CO-5, opción b):** el mismo que usa R3.3 para el veto de poseedor. Si la acción está emparejada con un segmento, es el texto de ese segmento (más el antecedente cuando el código de identidad ya lo añade). Si no está emparejada, es la captura completa.
- **Condición única (CO-7 unifica las condiciones 2 y 3 de la v1):** *P* (distinta de «El hogar») aparece al menos una vez en el alcance, y **todas** sus apariciones en el alcance tienen esta forma:

  `MARCO  [artículo]  N  (de | del)  [artículo]  P`

  - **MARCO (CO-1):** «para», «a» o «al». Con «a» o «al» se exige además que la frase «*N* de *P*» **no vaya seguida de «que»**. Así quedan fuera los encargos y avisos a la otra persona sobre *P* («pedirle a la abuela de Amaro que lo busque»). «Que» es una palabra gramatical y no rompe el principio 5.
  - **artículo:** el, la, los, las. Es opcional en los dos lugares. El segundo cubre «de la Zulema» y «del Amaro» (CO-4).
  - **N:** un sustantivo de la lista del §5, en masculino, femenino o plural, **inmediatamente** antes de «de» o «del». No hay ranura de adjetivo (CO-3).
- **Efecto:** evidencia `identidad: "beneficiario externo: <N> de <P>"`, `degrada: true`.
- **No relaja nada.** Como degrada, no necesita ≥ 2 capturas (S7 C2).
- **Riesgo residual conocido, que se declara y no se oculta:** con «a» o «al» sin «que», la regla puede retirar una correcta cuando la otra persona solo recibe un pedido sobre *P* («pedirle a la compañera de Amaro el cuaderno»). Distinguirlo exigiría una lista de verbos, que prohíbe el principio 5. La pregunta 1 del §8 ofrece la alternativa de usar solo «para».

## 4. Orden de evaluación y contraste MF05B

- **Orden (CO-7):** activa + E → segmentación → A → D y F en faltantes → **identidad (nombre literal → H → veto de poseedor + C)** → cobertura con multiplicidad. H se evalúa después de comprobar que *P* está nombrada literalmente y antes del veto de poseedor. **C nunca suprime H:** C solo actúa sobre el veto «otro poseedor nombrado».
- **MF05B (E4, salidas 91 y 92):** el título conserva «la tabla de surf de Nahuel» y la persona asignada es otra. R3.3 y R3.4 lo retiran con «otro poseedor nombrado: Nahuel», y el auditor lo comprobó. H no actúa ahí, porque la persona asignada no aparece como «*N* de *P*». Los dos casos son complementarios: el veto cubre a otra persona como dueña de un objeto; H cubre a la persona asignada como pariente de otra persona destinataria.

## 5. Lista cerrada (excepción explícita al principio 5)

**Justificación.** En «el *X* de *P*» la diferencia entre persona y cosa no es gramatical. La lista es de personas, no de objetos, y no usa nada de D2. Solo actúa dentro del marco de destinatario. Si falta un sustantivo, el resultado queda igual que con R3.3. Si un sustantivo sobra, **degradar una correcta es una pérdida G3** (no «solo degrada», como decía la v1), y por eso hay condición de salida (§7).

**Lista v2 (masculino, femenino y plural):** madre, padre, mamá, papá, abuelo, abuela, bisabuelo, bisabuela, primo, prima, hermano, hermana, hijo, hija, sobrino, sobrina, nieto, nieta, padrino, madrina, ahijado, ahijada, suegro, suegra, cuñado, cuñada, yerno, nuera, esposo, esposa, pareja, pololo, polola, novio, novia, compadre, comadre, amigo, amiga, compañero, compañera, vecino, vecina.

**Decisiones explícitas:**
- **Fuera los proveedores de servicio** (profesor/a, educadora, entrenador/a, doctor/a, médico/a, nana, cuidador/a, apoderado/a, jefe/a), y *médico/médica* también como adjetivos (CO-2 i y ii).
- **Fuera *tío* y *tía*** (CO-2 iii). En Chile designan también a educadoras y cuidadoras («la tía del jardín»), y con eso la regla retiraría trámites de *P*. Queda fijado con la prueba M1. Perder la tía de parentesco es no cobertura, no regresión.
- **Dentro *compañero/a* y *amigo/a*.** Son relaciones sociales, no proveedores. Conllevan el riesgo residual declarado en el §3.

## 6. Pruebas prerregistradas (se escriben en rojo antes del código)

**Catálogo (CO-7):** el mismo de `mecanismo.eval.ts`: personas a cargo Amaro, Zulema y El hogar; integrante Odette. Por eso *P* es siempre Amaro o Zulema. Las frases son nuevas: no copian E4, D2 ni las sondas del auditor. En cada prueba el título es fiel y la acción está preseleccionada antes de la compuerta.

| # | Tipo | Captura | *P* | Esperado con H |
|---|---|---|---|---|
| P1 | (+) para | «Comprar un regalo para la madrina de Amaro» | Amaro | Degrada |
| P2 | (+) a | «Llevarle el mantel bordado a la vecina de Zulema» | Zulema | Degrada |
| P3 | (+) artículo ante *P* | «Comprarle un chal a la abuela de la Zulema» | Zulema | Degrada |
| P4 | (+) del + nombre | «Envolver el mosaico para el padrino del Amaro» | Amaro | Degrada |
| N1 | (−) sujeto | «Llevar el pegamento que pidió la madrina de Amaro» | Amaro | Sin evidencia de H |
| N2 | (−) fuente | «Ensayar el baile que inventó la prima de Zulema» | Zulema | Sin evidencia de H |
| N3 | (−) con | «Coordinar con la madrina de Amaro el traslado al ensayo» | Amaro | Sin evidencia de H |
| N4 | (−) complemento de un objeto | «Planchar el disfraz de abuela de Amaro» | Amaro | Sin evidencia de H |
| N5 | (−) evento de *P* con palabra de la lista | «Llevar el postre a la once de los abuelos de Zulema» | Zulema | Sin evidencia de H |
| N6 | (−) encargo con «que» | «Pedirle a la abuela de Amaro que lo busque en el ensayo» | Amaro | Sin evidencia de H |
| N7 | (−) *P* fuera del patrón en el mismo segmento | «Ayudar a Amaro a envolver el regalo para la madrina de Amaro» | Amaro | Sin evidencia de H |
| N8 | (−) sin ranura de adjetivo | «Envolver el obsequio para la amiga secreta de Amaro» | Amaro | Sin evidencia de H |
| M1 | mantener · tía | «Mandarle a la tía de Amaro el justificativo» | Amaro | Sigue preseleccionada |
| M2 | mantener · proveedor | «Pagarle al entrenador de Zulema la cuota de abril» | Zulema | Sigue preseleccionada |
| M3 | mantener · objeto | «Comprar cordones para las zapatillas de Amaro» | Amaro | Sigue preseleccionada |
| F1 | varias acciones (CO-5) | «Comprarle un regalo a la madrina de Amaro y llevar a Amaro al dentista»: acción 1 → Amaro | Amaro | Degrada la acción 1 si está emparejada con su segmento; la acción 2 no recibe evidencia de H |
| I1 | invariante | P1 con `H_rolPersona` apagada | Amaro | Igual que R3.3 |
| I2 | invariante | Valores por defecto: H activa, G y B apagadas | — | Fijados |

«Sin evidencia de H» quiere decir que no aparece ninguna evidencia «beneficiario externo»; las demás reglas actúan como hoy. Si en F1 la segmentación no empareja la acción 1, el alcance es la captura completa y H no actúa: el resultado esperado de ese caso se fija al escribir la prueba, antes del código, según la segmentación vigente de R3.4.

Cada grupo se publica en un commit de pruebas, en rojo en CI (FASE=pruebas), antes del commit de código (R1′).

## 7. Salidas y medición (CO-6)

- **Exposición E4 = 0.** Según el auditor, ninguna de las 130 filas contiene «*N* de *P*» con la lista v1, y la lista v2 es más estrecha. La salida E4 se mantiene, pero **no aporta información**. El replay E4 solo comprueba que H no cambia nada.
- **«Retira una correcta» en D2:** se cuenta con el par de ablación, en conjunto, como cifra agregada: correctas preseleccionadas con H apagada y no preseleccionadas con H activa. Si es mayor que 0, H se apaga y se consulta. La ronda no se usa para ajustarla.
- **Exposición:** el arnés (K6/K7) informa, en agregado, cuántos elementos preseleccionados activan H en E4, en D2 (por brazo y en conjunto, sin códigos) y en el banco sintético.
- **Si H no retira el riesgo residual de D2:** no se persigue en la ronda 3 → CONSULTA (DICTAMEN-R34 §8). H puede quedarse solo como dice la respuesta 4 del auditor: no cuenta para R2; vale «no retira correctas» únicamente con exposición informada; con exposición 0 en E4 y D2, la permanencia la decide el auditor; y es provisional hasta D3.
- **Lista congelada:** ningún cambio de la lista ni del marco después de ver resultados D2. Cualquier cambio se prerregistra y se audita de nuevo.

## 8. Preguntas al auditor

1. ¿Acepta el marco con «a» o «al» sin «que» (§3), con su riesgo residual declarado, o prefiere solo «para»? Con solo «para», P2 y P3 pasan a no cobertura y se reescriben con «para».
2. ¿Aprueba la exclusión de *tío/tía* (§5, prueba M1)?
3. ¿Las 18 pruebas del §6 cubren lo que exigió en su respuesta 3?
4. **Recomendación tomada, para confirmar:** las especificaciones D3 incluirán controles con «*N* de *P*» y *P* correcta (sujeto que pide, proveedor), además del objeto poseído. Se añadirá a la preparación D3 solo si el auditor lo confirma.
