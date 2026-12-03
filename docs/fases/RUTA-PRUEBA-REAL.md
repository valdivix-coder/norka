# Ruta corta a una versión de prueba real (propuesta)

3-dic-2026 · Para decisión de la propietaria. Solo documento.

## 1. Diagnóstico honesto

- **La app** (rama `fase-2`, vista previa protegida) ya captura texto, guarda sin conexión, permite editar y deshacer, y pide consentimiento para la IA. **No tiene la IA conectada:** cada captura queda como una sola tarea «por revisar».
- **El intérprete** (prompts V7.x y compuertas R3.x) avanzó en unas 40 ramas de evaluación desde el 27-nov, **sin integrarse nunca a la app**. La última semana se fue en ciclos de auditoría sobre un solo caso de D2, que al final se declaró no tratable con compuertas.
- **Conclusión:** lo que falta para probar norka de verdad es conectar el intérprete a la app, no otra ronda de evaluación. Las puertas D3 y E5 siguen siendo necesarias para afirmar que norka está lista para familias reales, pero no para un prototipo privado en el que nada se guarda sin confirmación.

## 2. La ruta (4 pasos, cada uno con evidencia)

| Paso | Qué | Resultado visible |
|---|---|---|
| 1 | **Conectar el intérprete en el servidor**, detrás de un interruptor que solo se activa para la cuenta de la propietaria: prompt congelado más reciente, normalizador y compuertas R3.4b (pierden 4/47 correctas frente a 19/47 de R3.3, con la misma seguridad) | Una frase dictada o escrita produce varias tareas propuestas |
| 2 | **Hoja de revisión en la app:** cada tarea con título, «Para …» (L2-R1, ya hecho), fecha y ámbito; marca «por revisar» cuando una compuerta duda; editar, descartar y confirmar en lote, sin escribir nada antes de confirmar | Revisar y confirmar con un toque |
| 3 | **Prueba en el iPhone** de la propietaria con unas 20 frases inventadas (no datos reales de la familia), cronometrando texto y voz (§12) | Primera señal de uso real |
| 4 | **Ajustes por lo observado** y decisión: seguir a D3 y E5 para validar, o corregir antes | Lista corta de problemas reales, no hipotéticos |

## 2 bis. Método para mejorar el intérprete después de la prueba (propuesto)

Recoge la revisión externa de GPT del 3-dic, con la que el ejecutor está de acuerdo:
- **Un problema y un cambio por ciclo.** Antes de cambiar nada, separar dónde nació el error: en la respuesta de la IA (se trabaja el prompt) o en una transformación posterior (se trabaja esa transformación). Nunca las dos a la vez.
- **Comparación corta:** versión de referencia frente a una sola candidata, con las mismas ~20 frases nuevas. Sirve para decidir si vale la pena seguir, no para aprobar producción.
- **Tres números:**
  1. capturas fieles completas (acciones, personas, fechas, montos y condiciones);
  2. errores graves que quedaron listos para confirmar;
  3. capturas que pidieron corrección o aclaración.

  Si una candidata mejora la fidelidad pero agrega un error grave, no se adopta. Si empata, se conserva la versión más simple.
- **Auditoría independiente solo para decisiones grandes:** abrir D3, iniciar E5 o cambiar los criterios de lanzamiento. No para cada documento.
- **Las frases de prueba salen del uso real del prototipo** (paso 3), no de corpus ya usados. Primera hipótesis candidata: distinguir destinatario y responsable de la persona que solo se menciona («funda para el tablet de Amaro» frente a «regalo para la madrina de Amaro»).

## 3. Reglas que se mantienen

- Gemini solo desde el servidor, con el plan gratuito y presupuesto cero. La clave queda solo como secreto, nunca en el navegador ni en los registros.
- **Privacidad:** el plan gratuito de Gemini puede usar lo que se le envía. Por eso, **solo frases inventadas** hasta que haya una decisión sobre datos reales (L6). La app ya pide consentimiento antes de usar la IA.
- Nada se guarda sin confirmación (L2); la captura original siempre se conserva.
- Sin fusionar en `main` sin la aprobación de la Fase 2.

## 4. Decisión que se pide

**«Apruebo la ruta de prueba real»**, que autoriza los pasos 1 y 2 en la vista previa protegida, con la IA activada solo para la cuenta de la propietaria y frases inventadas. El ejecutor entrega cada paso con evidencia y avisa cuando la vista previa esté lista para probar en el teléfono.
