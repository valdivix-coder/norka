# Corpus V8 humano · cómo escribir las 50 frases (versión 2, con su familia real)

Este es el examen con el que se mide, de forma honesta, cuánto entiende remo. Por eso las frases y sus respuestas **las escriben personas**: usted y la otra persona adulta de la familia. Ninguna inteligencia artificial puede escribir ni completar frases ni respuestas.

Una vez entregado y sellado, el examen **no se cambia nunca** y no se usa para ajustar remo. Solo se usa para medir.

> **Cambio del 14-dic-2026, por decisión de la propietaria:** se escribe con **su familia real** y con **la fecha real** del día en que se escribe cada frase. Ya no hay familia inventada ni que imaginar otra fecha.
>
> **Privacidad:** el repositorio de remo es público. Por eso las planillas que ustedes llenen **nunca se suben**. Al convertirlas, cada nombre y apodo real se cambia por uno inventado y fijo, tanto en las frases como en las respuestas. Lo que queda guardado no tiene sus nombres. Ustedes escriben con naturalidad; el cambio lo hace el conversor.

> **Desde el 14-dic-2026 la forma principal es el modo examen dentro de remo** (Perfil → Examen de comprensión), explicado en [GUIA-EXAMEN.md](GUIA-EXAMEN.md). Estas planillas quedan como alternativa, por ejemplo si no hay conexión; el resultado y el sellado son los mismos.

## Son dos planillas

### 1 · Planilla de familia (`familia-corpus-v8.csv`)

Una fila por persona, con tres columnas:

| Nombre | Apodos | Tipo |
|---|---|---|
| el nombre como aparece en remo | hasta 3, separados por comas, como los dicen en casa | `integrante`, `hija`, `hijo`, `mascota`, `adulto dependiente` o `casa` |

Incluyan a ustedes dos como `integrante`, a cada hija, hijo o mascota, y la casa si la usan («El hogar», «Casa»). Por ejemplo, una fila podría ser `Carla;Carli;integrante`.

### 2 · Planilla de frases (`planilla-corpus-v8.csv`)

Ya trae las filas 1 a 50 con su grupo. Por cada frase:

1. **Escrita el:** la fecha del día en que la escriben, como `14-12-2026`. Si escriben varias el mismo día, basta con ponerla en la primera de ese día: una casilla vacía significa «el mismo día que la fila anterior».
2. **Escribe:** quién de ustedes la escribió (su nombre).
3. **Frase:** tal como la diría o dictaría esa persona, con nombres y apodos reales.
4. **Intención:** qué quiere quien escribe:

   | Palabra | Significa |
   |---|---|
   | crear | quiere que quede algo por hacer |
   | proponer | le pide algo a la otra persona adulta |
   | consultar | pregunta algo, no pide hacer nada |
   | hecho | cuenta algo que ya hizo |
   | cambiar | quiere cambiar algo que ya existía |
   | nota | solo deja un dato, sin tarea |
   | indeterminada | ni ustedes sabrían decirlo |

5. **Por cada cosa por hacer** (Acción 1, y Acción 2 o 3 si la frase pide más):
   - **tipo:** `tarea` (una vez), `responsabilidad` (se repite: «todos los lunes»), `propuesta` (se le pide al otro adulto) o `nota`;
   - **a quién beneficia:** la hija, hijo, mascota o casa para quien es. Vacío si la frase no lo dice;
   - **quién lo hace:** quién de ustedes la hace. Si dice «tengo que…», «yo llevo…», es quien escribe. Si se le pide al otro, es el otro. Vacío si la frase no lo dice («hay que…»);
   - **ámbito:** Salud, Colegio, Pagos y finanzas, Crianza diaria, Hogar, Mascotas, Trámites o Compras. Vacío si no se sabe;
   - **fecha:** como `18-12-2026`, contando desde el día en que se escribió. Vacía si la frase no la dice;
   - **hora:** como `16:00`. Vacía si la frase no la dice.

   **Si la frase no lo dice, dejen la casilla vacía. No adivinen:** el examen premia no inventar.

## Los tres grupos

| Grupo | Cuántas | Cómo |
|---|---|---|
| **diaria** | 20 | Cosas de todos los días: salud, colegio, pagos, compras, casa, mascotas, trámites. Una o dos cosas por frase |
| **voz** | 15 | Díganlas en voz alta al dictado del teléfono y **copien exactamente lo que escribió el teléfono**, con sus errores. No las corrijan |
| **coordinación** | 15 | Lo que se dicen entre ustedes: pedirle algo al otro («¿puedes…?»), repartirse («yo llevo a…, tú lo buscas»), «me toca», «te toca», avisos, y cosas con abuelos u otras casas si les pasa |

Escriban como hablan de verdad: frases cortas y largas, con apuros, muletillas, abreviaturas y apodos.

**Para no exponer datos de más:** no escriban direcciones, RUT, teléfonos ni apellidos. A otras personas, como la profesora o el doctor, nómbrenlas por su rol («la profe», «el pediatra») o solo por su nombre.

## Dos ejemplos ya llenos (no cuentan para el examen)

Con una familia de ejemplo: Carla escribe, Andrés es el otro adulto, Martina («Marti») es hija y Canela es la perra. Se escribieron el 14-12-2026.

| Escribe | Frase | Intención | Acción 1 |
|---|---|---|---|
| Carla | Tengo que pedir hora al pediatra para la Marti el jueves a las 10 | crear | tarea · beneficia a Martina · la hace Carla · Salud · 17-12-2026 · 10:00 |
| Carla | Andrés, ¿puedes comprar el alimento de la Canela mañana? | proponer | propuesta · beneficia a Canela · la hace Andrés · Mascotas · 15-12-2026 · vacía |

## Cómo entregarlas

Abran las dos planillas en Excel, Numbers o Google Sheets, guárdenlas como CSV y adjúntenlas en el chat. El ejecutor **no cambia ni completa nada**:

1. las guarda fuera del repositorio (`evals/privado/`, que git ignora) y las convierte con `node evals/planilla-corpus-v8.mjs familia.csv planilla.csv evals/corpus-v8-humano.json`. El conversor revisa que haya 50 frases (20/15/15), que los valores sean válidos y que no estén los ejemplos, y cambia los nombres reales por inventados. Si encuentra un error, les devuelve el mensaje para que ustedes lo corrijan;
2. revisa a mano que no quede ningún nombre real; el conversor avisa las palabras parecidas a un nombre, como las mal dictadas;
3. sella el examen en un commit propio («corpus V8 humano sellado») y anota su huella en `docs/inteligencia/HISTORIAL-VERSIONES.md`;
4. agrega la prueba anticopia (`tests/arnes/corpus-v8.test.ts`) y corre una vez la medición local, sin Gemini: `npx vitest run --config evals/vitest.local-v8.mts --silent=false`. Ese resultado es el número honesto del motor local, e incluye «quién lo hace».
