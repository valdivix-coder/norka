# V7.7 · C3–C5 · 8 de diciembre de 2026

## Qué se implementó

Candidata experimental, basada en validarV76. Cuando una respuesta recibida contiene recurrencia y una fecha, y en la captura no hay evidencia explícita de fecha, retira plazo_fecha, baja la confianza y registra fecha_sin_evidencia_en_recurrencia. Conserva los demás campos, incluida la hora que entregue el validador base. La evidencia incluye hoy, mañana, pasado mañana, mes escrito, fecha numérica y día numerado con contexto de fecha. Intervalos como «cada 14 días» y horas como «07:15» no son evidencia de fecha. Se distingue «por la mañana» como franja horaria.

Se comprueba la recurrencia recibida y la normalizada. Es necesario porque la base elimina cada_n como representación no admitida. Esta candidata solo retira fechas; los otros ajustes y límites heredados siguen visibles en el resultado. Las pruebas del nuevo corpus no equivalen a fidelidad integral de esos casos.

El alcance de evidencia es la captura completa, conforme a C3 del plan. Si una fecha pertenece a otra acción, esta regla por sí sola no prueba su pertenencia a la recurrencia. Tampoco certifica correferencias, ortografías temporales distintas o generalización. La app usa V6. Esta entrega no contiene adaptador Gemini ni solicitud de adopción de V7.7.

## Pruebas ejecutadas

- C4, corpus C2 intacto, 30 controles sintéticos. Se construye una respuesta interna controlada desde la etiqueta, con una fecha añadida en los 20 casos sin fecha explícita. Se verifica retirada de esa fecha, conservación de la hora, identidad de los restantes campos respecto de V7.6 y ausencia de mutación de la entrada. En los 10 controles con fecha, salida idéntica a V7.6. El corpus no se ejecutó contra Gemini.
- Controles adicionales de horas, intervalos, evidencia explícita y ausencia de ajustes duplicados. Se comprueba además un fragmento semanal literal: V7.6 recalcula una fecha y V7.7 la retira conservando 16:10. El caso sin recurrencia debe conservar el comportamiento de V7.6.
- C5, 173 respuestas internas históricas de desarrollo, mismas fuentes que replay-v7-6. V7.6 156/173 estrictas; V7.7 156/173; cero casos empeorados y cero regresiones de fecha antes correcta en los pares del evaluador. Cero respuestas ajustadas por la nueva regla. El replay demuestra compatibilidad en esa muestra y deja sin medir el efecto nuevo sobre salidas generadas.
- Comparación completa de campos por acción: solo se permite diferencia de fecha y confianza. El test de replay conserva el emparejamiento anterior para identificar fechas correctas que pudieran perderse, además del indicador estricto agregado.

Arnés completo local de esta entrega: 470/470 pruebas en 57 archivos, generación de tipos, TypeScript y linter aprobados. C5 se ejecutó por separado con la configuración de replay.

## Reproducción

En el checkout de esta entrega, ejecutar npm run arnes. Para C5, preparar los artefactos de desarrollo conforme a la sección de reproducción de la auditoría universal, en /tmp/replay-v73, /tmp/replay-v74, /tmp/replay-v75 y /tmp/replay-resistencia; después ejecutar:

```sh
./node_modules/.bin/vitest run --config evals/vitest.replay-v7-7.mts --silent=false
```

Resultado local:

```text
REPLAY_V77 {"n":173,"v76":156,"v77":156,"mejoran":0,"empeoran":[],"respuestasConAjustes":0}
```

El archivo auxiliar /tmp/replay-v77-resultado.json contiene fuente, caso, brazo, ajustes y métricas, sin texto familiar. Las fuentes son los tres fixtures de desarrollo del repositorio más los runs 45994191002, 46034647175, 46037265864 y 46039721333, descritos en la evidencia de auditoría previa. No se reutilizó el caso oficial de parada como ejemplo.

## Qué sigue

C6 necesita autorización específica para 30 consultas sintéticas de desarrollo y cuota gratuita disponible. Después corresponde revisión del auditor S-3 antes de C7. C5 tuvo cero exposición al comportamiento nuevo, así que una corrida generativa sigue siendo necesaria antes de atribuir una mejora a V7.7. La puerta de fase 2 avanza por A1 físico y A2 V6, sin depender de adoptar esta candidata.

Reversión de esta entrega mediante sus commits. Mantener el informe y las respuestas de cualquier prueba posterior incluso si hay una parada. El avance ponderado sigue en 19 %.
