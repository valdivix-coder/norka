# Diagnóstico del motor local con el corpus sintético V8-8 (14-dic-2026)

## Qué es este corpus y qué no es

Pedido de la propietaria: «Genera los ejemplos por tu parte de la mejor forma posible y completa las pruebas hasta terminar. Utiliza ejemplos humanos que permitan optimizar la IA comprensiva al máximo.»

- `evals/sintetico-v8-8.json`: **50 frases escritas por el auditor (IA)**, imitando el habla real: 20 del día a día, 15 con estilo de dictado (minúsculas, sin puntuación, muletillas, números en palabras) y 15 de crianza en dos casas con lenguaje neutro. Mismo formato, familia ficticia y fecha que el corpus humano (lunes 15-mar-2027 09:00). Etiquetado con las convenciones de `desarrollo-cl-v6.json` (una nota o consulta no lleva persona ni ámbito).
- **Es un corpus de desarrollo para optimizar, no el examen.** No cumple V8-8 paso 2 ni el hito 1.4: el corpus humano sellado sigue pendiente y es el único número de aceptación. Usar un corpus como examen y a la vez para ajustar el motor inflaría el resultado (regla absoluta 6).
- No se llama `desarrollo-*.json` para no alterar los conteos fijos de `tests/arnes/entender-cl-corpus.test.ts` (189 casos). Cuando se selle el corpus humano, la prueba anticopia debe incluir también este archivo.
- Originalidad comprobada: ninguna frase coincide con otro corpus de `evals/` ni con `tests/arnes/entender-cl.test.ts`.

Medición: `npx vitest run --config evals/vitest.sintetico-v8.mts --silent=false` (`evals/medir-sintetico-v8.eval.ts`, mismo cálculo que la medición local más la lista de diferencias). Sin Gemini.

## Resultado

| Medida | Resultado |
|---|---|
| Frases con el número correcto de acciones | **48/50** |
| Ámbito correcto | **33/49** acciones |
| Persona a cargo correcta | **44/49** |
| Fecha correcta | **45/49** |
| Hora correcta | **46/49** |
| Personas «inventadas» | 4: todas son frases de consulta, hecho o aviso que el motor convierte en tarea con la persona **que sí nombra la frase**. Ninguna persona ajena al texto |
| Fechas «inventadas» | 2: «jueves 25» tomado como jueves 18 (falla real); «hasta el martes» en un aviso (la fecha está en la frase) |
| Horas inventadas | 0 |

## Fallas, de mayor a menor impacto (causa aislada con variantes)

1. **Una muletilla al inicio anula toda la frase.** «ehh mañana llevar a la martina al dentista a las cuatro y media» → todo vacío. Sin «ehh» → Martina, Salud, 16-mar, 16:30, perfecto. Pasa también con «a las 16:30». Afecta de lleno al dictado por voz.
2. **Día de la semana con número.** «el lunes 22 a las nueve» → sin fecha ni hora; «el 22» solo → 22-mar correcto. «al jueves 25» → jueves 18 (fecha equivocada, la más dañina). El número debería mandar sobre el día de la semana.
3. **La hora de una responsabilidad se pierde.** «todos los martes… natación a las cinco» o «a las 17:00» → sin hora.
4. **Vocabulario de ámbitos** (10 acciones): libreta y libro de lenguaje → Colegio; certificado de nacimiento → Trámites (salió Pagos); antialérgico, terapias → Salud; bolso, ropa o pijama «para la otra casa» → Crianza diaria (salió Hogar o Colegio); buscar al colegio en propuesta → Colegio.
5. **Dos acciones unidas por «y» con fecha o «para» compartidos** no se separan (#12, #17).
6. **Frases que no piden nada** («ya pagué…», «¿a qué hora era…?», «anotar que ya tomó…», «se queda hasta el martes») se convierten en tareas. La barrera de A4 las deja «Por revisar», así que no se aplican solas, pero ensucian la lista.

## Recomendación

Las fallas 1 a 3 son errores generales del motor, no ajustes a estas frases: corregirlas mejora cualquier dictado. Requieren tocar `src/core/usecases/entender-cl.ts`, que está congelado, así que necesitan autorización expresa de la propietaria y una adenda con pruebas propias (frases nuevas, distintas de este corpus, para no sobreajustar). Después se vuelve a medir con este corpus y, cuando exista, con el humano sellado.

## Seguimiento · motor 8.1 (14-dic-2026)

Con la autorización de la propietaria («apruebo las modificaciones que consideres pertinentes»), el motor pasa a `8.1-local` y corrige las seis fallas de arriba, además de asignar a quien habla en primera persona y separar «a quién beneficia» de «quién lo hace». Nueva medición con este corpus: **50/50 en conteo, ámbito, persona, fecha y hora (53 acciones), 0 inventadas**. Ese número está inflado porque el ajuste se hizo mirando estas frases; la evidencia independiente son las 49 pruebas de `tests/arnes/entender-cl-8-1.test.ts` (otra familia ficticia, otra fecha, frases escritas después y no usadas para ajustar): 49/49. El corpus de desarrollo de 189 frases sube en ámbito (212→213) y hora (219→230) sin bajar en nada.

Corrección de etiqueta, caso 27: «llevar la mochila del Pedro al colegio» pasa de Colegio a **Crianza diaria**, porque el prompt maestro §3 clasifica los traslados al colegio como Crianza diaria. Es una corrección del corpus, no del motor. Detalle completo en AHORA.md, entrada «Motor local 8.1».
