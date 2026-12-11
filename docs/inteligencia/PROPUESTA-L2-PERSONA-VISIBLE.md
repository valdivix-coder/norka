# Propuesta L2-R1 · Persona asignada siempre visible en la hoja de revisión

2-dic-2026 · Para aprobación de la propietaria. **Solo documento:** sin código, sin Gemini y sin gasto. Origen: [RIESGO-DECLARADO-ROL-D2](referentes-r2/d2/auditoria/RIESGO-DECLARADO-ROL-D2.md) (corrección K13 de DICTAMEN-R34b). Ese documento cierra las compuertas para el riesgo 7.4(a) («persona atribuida sin respaldo») y lo pasa a la hoja de revisión humana del nivel L2.

## 1. El problema, en simple

A veces la IA asigna una tarea a la persona equivocada; por ejemplo, el niño en lugar de su madrina. Ningún filtro automático pudo detectar el caso que queda en D2. La única protección que queda es que **la persona adulta vea a quién quedó asignada cada tarea antes de confirmar** y pueda cambiarla.

## 2. Cómo está hoy (comprobado en el código)

- El motor de revisión (`src/laboratorio/motor-revision-universal.ts`) ya permite **editar** la persona de cada acción antes de confirmar. No escribe nada hasta la confirmación (L2 hitos 1 a 3).
- La revisión sintética (`src/laboratorio/revision-sintetica.ts`) solo marca la persona como pendiente («beneficiario») cuando **falta**. Si la IA asignó a alguien, la acción queda «lista» aunque esa persona sea la equivocada.
- Por eso una acción con la persona equivocada puede confirmarse con un toque sin que nadie la mire.

## 3. Opciones

| Opción | Qué cambia | A favor | En contra |
|---|---|---|---|
| **A (recomendada)** | En cada acción de la hoja y en el resumen del botón «Confirmar», la persona se ve siempre como una etiqueta («Para: Amaro») que se cambia con un toque. «El hogar» se muestra igual. No se añade ningún paso | Mantiene la meta de L2 de confirmar con **un toque** cuando todo está listo. Hace visible el error sin interrumpir | Depende de que la persona mire la etiqueta |
| B | Como A, y además la persona exige un toque de confirmación propio en cada acción | Más seguro | Rompe la meta de un toque y añade fricción en todas las capturas, también en las correctas (L5 mide aclaraciones innecesarias ≤ 10 %) |
| C | No cambiar nada y dejar el riesgo solo declarado | Sin trabajo | El error sigue siendo invisible |

**Recomendación: A.** Es la que mejor equilibra seguridad y fricción. Puede subir a B si las pruebas con personas de L5 muestran que la etiqueta no se mira.

## 4. Qué se haría si se aprueba A (tarea siguiente, con pruebas antes del código)

1. **Prueba nueva, que debe fallar antes del cambio:** en un escenario sintético, la IA asigna mal la persona («regalo para la madrina de Amaro» → Amaro). La hoja debe mostrar «Para: Amaro» en la acción y en el resumen, y la persona debe poder cambiarla a «sin persona» o a otra antes de confirmar. Se verifica que no se escriba nada hasta confirmar.
2. **Cambio en la hoja del laboratorio:** la etiqueta de persona se ve siempre y se edita con un toque, siguiendo la guía gráfica (componentes y textos de `docs/marca/`). Sin palabras prohibidas (§6.19): la etiqueta nombra a quién va la tarea, sin juicios.
3. **Accesibilidad:** la etiqueta se lee en el lector de pantalla («Para Amaro, cambiar») y funciona con texto al 200 % y en pantallas de 360 px. Se medirá dentro del hito 4 de L2 (prueba E2E).
4. **El escenario se suma a los 30 escenarios sintéticos de L2** (meta: ≥ 90 % completados sin recapturar).

Fuera de alcance: cambiar la IA, las compuertas o el prompt, y tocar persistencia o producción.

## 5. Para aprobar

La propietaria escribe una de estas:
- **«Apruebo L2-R1 opción A»** (u otra opción): el ejecutor hace la tarea del §4, en la rama de la fase 2, con evidencia, y se detiene.
- **«Cambia L2-R1: …»** con lo que quiera ajustar.
