# Acta V8 · PARCIAL (14-dic-2026)

> **Estado: parcial.** La redacta la tarea V8-11 del [encargo V8](ENCARGO-IA-V8.md). No cierra V8: faltan V8-8 (corpus humano sellado), V8-9 (candidata con IA) y V8-10 (piloto). Se completa cuando esas tareas terminen. No declara ningún hito acreditado.

Autorización para avanzar con V8-8 pendiente (propietaria, 14-dic-2026): «Podemos avanzar dejando pendiente esto? No podemos hacerlo en este momento». Regla 15 del encargo: si la propietaria tarda en algo que bloquea V8, se avanza la siguiente tarea desbloqueada, en orden. V8-9 dice «No empieces sin el corpus sellado (V8-8)», y V8-10 depende de V8-9. Por eso la única desbloqueada es V8-11.

## 1 · Qué quedó

| Tarea | Estado |
|---|---|
| V8-0 a V8-7 | Cerradas e integradas; detalle y evidencia en `docs/AHORA.md` |
| V8-4.1 (adenda A4) | Barrera de efectos y ajustes fieles, integrada |
| Motor local 8.1 (14-dic) | Primera persona → quien escribe lo hace (0023 lo restringe al autor); «a quién beneficia» separado de «quién lo hace»; hora en lo que se repite; muletillas, «jueves 25», dos acciones con «y», vocabulario de ámbitos |
| V8-8 | **Parcial.** Reorganizada el 14-dic: se escribe con la familia real (seudonimizada al convertir) y la fecha real, y mide también «quién lo hace». Instrucciones, planilla, conversor y medición listos; corpus sintético de desarrollo (no es examen). **Falta la planilla humana** |
| V8-9 | **Bloqueada** por V8-8 |
| V8-10 | **Bloqueada** por V8-9 |
| V8-11 | Métricas implementadas (sección 4); esta acta, parcial |

## 2 · Medición local sobre el corpus sellado

**No existe todavía.** Solo hay mediciones de desarrollo, que no sirven como aceptación:

- 189 frases de desarrollo: ámbito 213, hora 230, 0 datos inventados;
- 50 frases sintéticas: 50/50, inflado porque se ajustó mirándolas;
- 49 frases nuevas de otra familia ficticia: 49/49.

Ver [DIAGNOSTICO-SINTETICO-V8-8](DIAGNOSTICO-SINTETICO-V8-8.md).

## 3 · Examen y piloto

- Herramienta del corpus: **modo examen** en remo (0024, 14-dic-2026). Lo escriben las personas adultas desde cero, sin IA, y se exporta seudonimizado al sellar. Frases escritas: ninguna a la fecha del acta.

- Examen oficial V8: **no corrió**. No hay corpus sellado ni frases G-1 o G-2, y no hubo consultas a Gemini.
- Piloto: **no existe**. No hay frase G-3, ni credencial, ni interruptores.

## 4 · Métricas no sensibles (V8-11)

Son registros del servidor, uno por evento. Solo llevan valores de listas cerradas, conteos y milisegundos: nunca ids, textos, nombres, apodos, fechas ni familia. Código en `src/core/usecases/metricas-comprension.ts` y `src/app/familia/entender-acciones.ts`.

| Registro | Cuándo | Forma |
|---|---|---|
| `comprension` | Captura entendida y aplicada | `{camino:"local",acciones:n,dudas:{persona,ambito,fecha,hora},ms}` (exacta del encargo) |
| `comprension_ajuste` | Ajuste guardado; una línea por campo | `{campo,aprendido}`. El campo sale de la lista cerrada de la acción; `aprendido` solo puede ser verdadero en el ámbito |
| `comprension_revisar` | La barrera o la reconciliación dejan la captura «Por revisar» | `{motivo}`, solo la categoría (permitido por la adenda A4.8) |

- No se registra nada si falla la sesión, si falta la captura, si ya estaba interpretada o si falla la aplicación.
- Un registro que falle no impide guardar.
- Pruebas: `tests/arnes/metricas-comprension.test.ts`, 9 casos. Comprueban la forma exacta y que ninguna línea contenga un id, un nombre, un apodo, el año ni palabras de la frase.
- Dónde se ven: registros de ejecución de Vercel (Runtime Logs), filtrando por `comprension`.
- NO VERIFICADO: cuánto tiempo los conserva el plan actual de Vercel. Se comprueba en el panel del proyecto, en Logs.

## 5 · Vuelta atrás

- `COMPRENSION_LOCAL=0` en Vercel apaga toda la comprensión y las capturas quedan «Por revisar». Está probada en el arnés (`comprension-supabase.test.ts`, `vista-previa.test.ts`). NO VERIFICADO en producción: no se ha apagado de verdad.
- Código: `git revert` del commit y publicación según DECISION-PUBLICACION.
- Métricas: quitarlas no toca datos ni la base.

## 6 · Hitos que se proponen al auditor (S-6)

Ninguno por ahora. La tabla del encargo vincula V8-11 con el hito 6.4. Se propondrá cuando V8 cierre completa con el corpus sellado. Avance sin cambios: 43 % (11/30).
