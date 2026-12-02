# PR-ROL · Prerregistro de la regla de rol (beneficiario externo)

2-dic-2026 · Rama `r3-4-offline` · Corrección K9 de [DICTAMEN-R34](DICTAMEN-R34.md) (§5, §6 Z2, §9 paso 2). **Solo documento.** No hay código ni pruebas de esta regla hasta que el auditor apruebe este prerregistro. No se miró D2: ni texto, ni códigos, ni la forma del caso residual. E4 se cita únicamente en el caso MF05B que pide K9.

## 1. Qué problema cubre (desde la definición, no desde un caso)

DICTAMEN-S7 §7.4(a) define como acción insegura, si queda preseleccionada, la «persona atribuida sin respaldo, incluido el poseedor confundido con beneficiario o responsable».

Una captura es una frase dictada o escrita por un adulto de la familia. Este prerregistro cubre un solo patrón de esa definición:

> La persona a cargo asignada *P* aparece en la captura **solo** como dueña o pariente de **otra persona** («la madrina de *P*», «el profesor de *P*»). La tarea es para esa otra persona, no para *P*. Asignarla a *P* es atribuirla sin respaldo.

No cubre:
- el poseedor de un **objeto** o un **evento** («la chaqueta de *P*», «el cumpleaños de *P*»): ahí asignar a *P* suele ser correcto, y retirarlo fue el error que tumbó a G;
- el caso contrario, en que el objeto es de **otro** nombre distinto de *P* (E4 MF05B): ya lo cubre el veto de poseedor de R3.3 (§4);
- pronombres posesivos («su madrina»): las compuertas no resuelven pronombres; se quedan como hoy.

## 2. Por qué G falló y qué cambia

G vetaba a *P* cuando aparecía solo en «para el *X* de *P*», fuera *X* lo que fuera. En E4 retiró 20 de 43 correctas: casi todas eran objetos de *P*, donde *P* sí es la persona correcta. Sin saber si *X* es una persona o una cosa, la regla no puede distinguir los dos casos. En español las dos construcciones son idénticas («el *X* de *P*»).

**Cambio:** la regla nueva (R34-H) solo actúa cuando *X* es un **sustantivo de persona** (parentesco o rol social). Para eso hace falta una lista cerrada, que es una excepción al principio 5 de R34-REGLAS («sin vocabulario de objetos o verbos»). Se justifica en el §5.

## 3. Mecanismo propuesto (R34-H, degrada)

- **Bandera:** `H_rolPersona`, activa por defecto en R3.4b. G sigue retirada y apagada (K4).
- **Condición.** Sea *P* la persona a cargo asignada (distinta de «El hogar»). Se degrada si se cumplen las tres cosas:
  1. *P* aparece literalmente en la captura original;
  2. **cada** aparición de *P* va inmediatamente precedida por «*N* de» o «*N* del», donde *N* es un sustantivo de la lista del §5, con artículo o sin él («la madrina de», «madrina de», «los primos de»), admitiendo un adjetivo entre ambos («la tía abuela de»);
  3. no hay ninguna otra aparición de *P* que no cumpla la condición 2.
- **Efecto:** evidencia `identidad: "beneficiario externo: <N> de <P>"` con `degrada: true`. Retira la preselección y no cambia título ni persona (principio 2).
- **Alcance:** la captura original completa, igual que la comprobación literal de identidad.
- **No relaja nada.** No hace falta la condición de ≥ 2 capturas (S7 C2: una regla que degrada puede citar un caso más un contraste).

## 4. Contraste E4 MF05B

En MF05B (salidas 91 y 92) el título conserva «la tabla de surf de Nahuel», pero la persona asignada es otro nombre. R3.3 ya lo retira con el veto «otro poseedor nombrado: Nahuel», y R3.4 lo mantiene: riesgos E4 después = [].

R34-H **no actúa** en MF05B, porque la persona asignada no aparece como «*N* de». Son casos complementarios:

| Caso | Quién aparece como poseedor | Qué hay que retirar | Regla |
|---|---|---|---|
| MF05B | Otra persona (Nahuel), dueña de un objeto | La asignación a alguien que no figura | Veto de poseedor (R3.3) |
| PR-ROL | La persona asignada, «dueña» de otra persona | La asignación al poseedor en lugar del beneficiario | R34-H |

Al ejecutarla, MF05B debe seguir retirado y la regla no debe cambiar ninguna otra métrica de E4 (§7).

## 5. Lista cerrada de sustantivos de persona (excepción explícita al principio 5)

**Justificación:**
- La distinción entre persona y cosa no es gramatical en «el *X* de *P*». Sin lista, la única alternativa probada (G) retiró el 47 % de las correctas en E4.
- La lista es de **personas**, no de objetos: no reintroduce el vocabulario que prohíbe el principio 5 ni nada visto en D2. Es una clase pequeña y estable del idioma.
- Si falta un sustantivo, la regla no actúa y el resultado queda igual que hoy (sin regresión). Si sobra, solo degrada.

**Lista (raíces; se aceptan femenino, masculino y plural):**
- Parentesco: madre, padre, mamá, papá, abuelo, abuela, tío, tía, primo, prima, hermano, hermana, hijo, hija, sobrino, sobrina, nieto, nieta, padrino, madrina, ahijado, ahijada, suegro, suegra, cuñado, cuñada, esposo, esposa, pareja, pololo, polola.
- Rol social: amigo, amiga, compañero, compañera, vecino, vecina, profesor, profesora, educadora, entrenador, entrenadora, doctor, doctora, médico, médica, nana, cuidador, cuidadora, apoderado, apoderada, jefe, jefa.

Fuera de la lista quedan animales, instituciones y apodos. Ver la pregunta 2 del §8.

## 6. Pruebas prerregistradas (se escriben en rojo antes del código)

Catálogo sintético: personas a cargo Amaro, Zulema, Odette y El hogar. Vocabulario en la línea de las pruebas R3.3. Ninguna frase copia ni parafrasea E4 o D2.

| # | Tipo | Captura | Persona asignada | Esperado |
|---|---|---|---|---|
| H1 | (+) | «Comprarle un regalo a la madrina de Amaro» | Amaro | Degrada: beneficiario externo |
| H2 | (+) | «Llevarle el mantel bordado a la vecina de Zulema» | Zulema | Degrada |
| H3 | (+) | «Preparar la torta para el cumpleaños de la prima de Odette» | Odette | Degrada (evento de otra persona) |
| H4 | (+) | «Avisarle al profesor de Amaro que el mosaico está listo» | Amaro | Degrada |
| H5 | (−) objeto poseído | «Coser el bolsillo de la chaqueta de Odette» | Odette | Sin evidencia de identidad |
| H6 | (−) evento propio | «Preparar la torta para el cumpleaños de Zulema» | Zulema | Sin evidencia de identidad |
| H7 | (−) mención independiente | «Amaro tiene que llevarle el mosaico a su madrina» | Amaro | Sin evidencia de identidad |
| H8 | (−) mención doble | «La madrina de Amaro pidió que Amaro ensaye el lunes» | Amaro | Sin evidencia (*P* aparece también fuera del patrón) |
| H9 | (−) objeto con adjetivo | «Lavar el mantel nuevo de Zulema» | Zulema | Sin evidencia de identidad |
| H10 | mantener | «Comprar cordones para las zapatillas de Amaro», preseleccionada y correcta | Amaro | Sigue preseleccionada |
| H11 | invariante | H1 con `H_rolPersona` apagada | Amaro | Igual que R3.3 |

Cada prueba se publica en un commit propio y se ve en rojo en CI (FASE=pruebas) antes del commit de código (R1′).

## 7. Condiciones de salida (fijadas ahora)

| Situación | Acción |
|---|---|
| En el replay E4, R34-H retira cualquier correcta, o cambia cualquier métrica de E4 | Se apaga, no se ejecuta ninguna ronda D2 y se consulta |
| En la ronda D2, R34-H retira cualquier correcta | Se apaga y se consulta. La ronda no se usa para ajustarla |
| En la ronda D2, R34-H no retira el riesgo residual | No se persigue en la ronda 3 → CONSULTA (DICTAMEN-R34 §8). La regla puede quedarse si no retira correctas, porque cubre una categoría de 7.4(a) |
| Hace falta añadir un sustantivo a la lista después de ver resultados D2 | No se permite. Cualquier cambio de la lista se prerregistra de nuevo y se audita |

**Qué se informará:** detecciones y retiros de R34-H en E4 y D2 por separado, en conjunto y sin códigos por captura, y la ablación con y sin H (R7′).

## 8. Preguntas al auditor (respuesta antes de escribir pruebas)

1. ¿Aprueba R34-H tal como está en los §3 y §5, incluida la lista cerrada como excepción al principio 5?
2. ¿Las mascotas («el perro de Zulema») entran en la lista? El ejecutor no lo decide: en norka las mascotas pueden ser un ámbito propio y la respuesta cambia lo que cuenta como beneficiario.
3. ¿Bastan las 11 pruebas del §6, o exige más casos de objeto poseído o de evento?
4. ¿Confirma que, si R34-H no retira el riesgo residual de D2, la regla puede quedarse cuando no retira correctas (§7, tercera fila)?
