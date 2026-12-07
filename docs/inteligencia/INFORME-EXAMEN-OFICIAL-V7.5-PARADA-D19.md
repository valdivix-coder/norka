# Examen oficial V7.5 · parada D-19 en el caso 18 · 7-dic-2026

**Resultado: examen INCOMPLETO. El hito 1.3 NO se acredita. El avance sigue en 19 % (5/30).**

## Qué se autorizó y qué se hizo

- Autorización de la propietaria, frase exacta: «Autorizo el examen oficial V7.5 con la puerta del protocolo».
- Preparación (encargo §5, C1):
  - Huellas congeladas verificadas.
  - Blobs del corpus oficial (`8a1add2d…`) y del prompt V6 (`865b9191…`) intactos.
  - Puerta del protocolo aplicada en `evals/ab-v7-5.eval.ts` (commit `eff5dcd`: solo las dos líneas indicadas).
  - Arnés 418/418.
- Lanzamiento (C2): solicitud `aceptacion` / `oficial` / semilla 20261130 / revisión `b0f2854`, publicada en fase-2 con el commit `bd41583`.
- Run: **47947204660**, job `147075671900`, artefacto `evaluacion-v7-5-aceptacion-oficial` (id 16116343561). Duración: 219 s.
- Modelo: `gemini-3.5-flash-lite`, sin respaldos. Costo: 0 (cuota gratuita).

## Qué ocurrió

La puerta **D-19** detuvo el examen: «regresión reproducida» en la versión 7.5, caso **18**. Se evaluaron **18 de 50 casos** por brazo; **32 quedaron sin ejecutar**. La comparación pareada quedó incompleta (`comparacionCompleta: false`), por lo que el criterio «≥ 45/50» no se pudo medir.

### Caso 18 (corpus oficial, frase sintética)

- Frase: «Cada dos semanas el sábado limpiar el patio de la casa».
- Esperado: `plazo_fecha: null` (es una responsabilidad recurrente, sin fecha concreta).
- V6: `plazo_fecha: null`. Correcto.
- V7.5: `plazo_fecha: "2026-11-28"`. **Fecha que no está en la frase**, y se repitió en la segunda corrida (D-19: `regresion_reproducida`).
- El resto de los campos (título, persona, ámbito, recurrencia semanal cada 2 sábados) coincide.

### Cifras parciales (18 casos, no concluyentes)

| Medida | V6 | V7.5 |
|---|---:|---:|
| Principal bruta | 15/18 | 15/18 |
| Estricta bruta | 15/18 | 15/18 |
| Normalizada principal | 16/18 | 15/18 |
| Campos inventados | 0 | **1** (caso 18) |
| Omisiones / extras | 0 / 0 | 0 / 0 |
| Fallos | 0 | 1 respuesta HTTP 503 (reintentada) |
| Tokens de entrada | 50 226 | 53 457 (+6,4 %) |
| Mediana de latencia | 1032 ms | 1127 ms (+9 %) |

## Qué significa y qué NO significa

- **Significa:** V7.5 repite la invención de una fecha en recurrencias del tipo «cada N semanas el sábado» (confirmada por lectura manual: la frase no trae ninguna fecha; 2026-11-28 es un sábado, calculado por el modelo a partir de «el sábado»). Es una invención confirmada, y la puerta del protocolo la trata como reprobación.
- **No significa:** que V7.5 fallaría las otras 32 frases. No se ejecutaron, así que no hay dato.
- **No significa:** que V6 apruebe el §12. V6 tiene 48/50 en una corrida agrupada, no individual.

## Reglas que se respetaron

- No se relanzó el examen (parada D-19: el encargo exige detenerse y reportar).
- El corpus oficial **no se usa para ajustar el prompt** (prohibido). Los casos 1 a 18 ya quedaron expuestos a esta corrida; cualquier mejora se diseña con corpus de desarrollo.
- Sin gasto, sin facturación, sin reserva R2, sin otros proveedores, sin cambios de credenciales.

## Estado del disparador

`evals/solicitud-v7-5.json` **quedó en modo `aceptacion` / `oficial`** en fase-2. Restaurarlo a «desarrollo» (encargo §5, C3.5) es un cambio sobre ese archivo, y **cualquier push que lo toque dispara una corrida con Gemini**. Por eso no se restauró: se hará junto con la decisión de la propietaria. Mientras tanto, ningún otro push (código, documentos) lo dispara.

## Opciones (decide la propietaria)

1. **No repetir el examen con V7.5 tal cual.** El caso 18 se reproduce, así que repetirlo probablemente se detendría en el mismo punto (NO VERIFICADO: el resultado puede variar). La D-38 permite repetir desde cero solo con autorización.
2. **Diseñar una V7.6 que corrija las fechas inventadas en recurrencias**, con corpus de desarrollo (nunca el oficial), congelarla de nuevo y pedir un examen oficial nuevo. Es lo más seguro, pero toma varios ciclos.
3. **Examinar V6 sola**, que es la versión que usa hoy el laboratorio, para evaluar la puerta de fase 2 (§12: ≥ 90 % y 0 inventados). NO VERIFICADO: el flujo actual compara brazos y puede no tener un modo de un solo brazo; requeriría un cambio de código y una autorización nueva.
4. **Dejar la inteligencia como está** y avanzar solo con lo que no depende del examen (piloto L-6 con Belén, 30 evaluaciones por versión).

## Evidencia

Run 47947204660; job 147075671900; artefacto 16116343561; líneas `RESUMEN` y `REPETICIONES_D19` del registro. Vuelta atrás: ninguna necesaria (solo se agregaron dos commits de evaluación y este informe).
