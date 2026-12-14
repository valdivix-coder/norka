# Corpus V8 humano · instrucciones para escribir las 50 frases

Este es el examen con el que se mide, de forma honesta, cuánto entiende remo. Por eso las frases y sus respuestas **las escriben personas**: usted y una segunda persona que usted elija. Ninguna inteligencia artificial puede escribir ni completar frases ni respuestas. No se registra el nombre de la segunda persona ni quién escribió cada frase.

Una vez entregado y sellado, el examen **no se cambia nunca** y no se usa para ajustar remo. Solo se usa para medir.

## La familia ficticia (úsela siempre)

No use nombres reales de su familia. Todas las frases usan esta familia inventada:

| Quién | Qué es |
|---|---|
| Martina | hija o hijo a cargo |
| Lucas | hija o hijo a cargo |
| Canela | perra |
| El hogar | la casa |
| Carla | integrante; es quien escribe las frases |
| Andrés | el otro integrante |

**Imagine que hoy es lunes 15 de marzo de 2027, a las 09:00, en Chile.** «Mañana» es el martes 16, «el jueves» es el 18, «el 20» es el sábado 20 de marzo.

Ámbitos posibles: Salud, Colegio, Pagos y finanzas, Crianza diaria, Hogar, Mascotas, Trámites, Compras.

## Qué escribir: 50 frases en tres grupos

| Grupo | Cuántas | Cómo |
|---|---|---|
| **diaria** | 20 | Cosas de todos los días de una familia: salud, colegio, pagos, compras, hogar, mascotas y trámites. Cada frase con **una o dos** cosas por hacer. |
| **voz** | 15 | Dígalas en voz alta al dictado del teléfono y **copie exactamente lo que escribió el teléfono**, con sus errores. No las corrija. |
| **dos casas** | 15 | Crianza entre dos casas, con **lenguaje neutro**: sin suponer pareja, padre, madre ni culpas. Por ejemplo, «la otra casa», «quien lo recoja». |

Escriba como hablaría de verdad: frases cortas, largas, con apuros, con abreviaturas. Lo importante es que sean naturales.

## Cómo llenar la planilla

La planilla es [`planilla-corpus-v8.csv`](planilla-corpus-v8.csv). Se abre en Excel, Numbers o Google Sheets. Ya trae las filas 1 a 50 con su grupo. Por cada frase:

1. **Frase:** lo que diría o dictaría Carla.
2. **Intención:** qué quiere Carla con esa frase. Una de estas palabras:

   | Palabra | Significa |
   |---|---|
   | crear | quiere que quede algo por hacer |
   | proponer | le pide algo a Andrés |
   | consultar | pregunta algo, no pide hacer nada |
   | hecho | cuenta algo que ya hizo |
   | cambiar | quiere cambiar algo que ya existía |
   | nota | solo deja un recordatorio o dato, sin tarea |
   | indeterminada | ni ella misma lo sabría decir |

3. **Por cada cosa por hacer** (Acción 1, y Acción 2 o 3 si la frase pide más):
   - **tipo:** `tarea` (una vez), `responsabilidad` (se repite: «todos los lunes»), `propuesta` (se le pide a Andrés) o `nota`;
   - **persona a cargo:** Martina, Lucas, Canela o El hogar. Vacío si no se sabe o si es nota;
   - **ámbito:** uno de los ocho de arriba. Vacío si no se sabe o si es nota;
   - **fecha:** como `2027-03-18`. Vacía si la frase no la dice;
   - **hora:** como `16:00`. Vacía si la frase no la dice.

   **Si la frase no lo dice, deje la casilla vacía.** No adivine: el examen premia no inventar.

Deje vacías las columnas de las acciones que no use.

## Tres ejemplos ya llenos (no cuentan para el examen)

| N.º | Grupo | Frase | Intención | Acción 1 | Acción 2 |
|---|---|---|---|---|---|
| ej. 1 | diaria | Pedir hora al pediatra para Martina el jueves a las 10 | crear | tarea · Martina · Salud · 2027-03-18 · 10:00 | — |
| ej. 2 | diaria | Comprar alimento para la Canela y pagar la cuota del colegio de Lucas el 20 | crear | tarea · Canela · Mascotas · vacía · vacía | tarea · Lucas · Pagos y finanzas · 2027-03-20 · vacía |
| ej. 3 | dos casas | Andrés, ¿puedes llevar a Martina a la otra casa el viernes a las 6 de la tarde? | proponer | propuesta · Martina · Crianza diaria · 2027-03-19 · 18:00 | — |

Estas tres frases no se pueden usar en el examen; si aparecen, el conversor las rechaza.

## Cómo entregarla

Guarde la planilla como CSV y envíela al ejecutor. El ejecutor **no cambia ni completa nada**:

1. la convierte con `node evals/planilla-corpus-v8.mjs planilla.csv evals/corpus-v8-humano.json`, que revisa que haya 50 frases (20/15/15), que los valores sean válidos y que no estén los ejemplos. Si encuentra un error, le devuelve el mensaje para que usted lo corrija;
2. sella el examen en un commit propio («corpus V8 humano sellado») y anota su huella en `docs/inteligencia/HISTORIAL-VERSIONES.md`;
3. agrega la prueba anticopia (`tests/arnes/corpus-v8.test.ts`) y corre una vez la medición local, sin Gemini: `npx vitest run --config evals/vitest.local-v8.mts --silent=false`. Ese resultado es el número honesto del motor local.
