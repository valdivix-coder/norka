# Ruta corta a una versión de prueba real (propuesta)

3-dic-2026 · Para decisión de la propietaria. Solo documento.

## 1. Diagnóstico honesto

- **La app** (rama `fase-2`, vista previa protegida) ya captura texto, guarda sin conexión, permite editar y deshacer, y pide consentimiento para la IA. **No tiene la IA conectada:** cada captura queda como una sola tarea «por revisar».
- **El intérprete** (prompts V7.x y compuertas R3.x) avanzó en unas 40 ramas de evaluación desde el 27-nov, **sin integrarse nunca a la app**. La última semana se fue en ciclos de auditoría sobre un solo caso de D2, que al final se declaró no tratable con compuertas.
- **Conclusión:** lo que falta para probar norka de verdad es conectar el intérprete a la app, no otra ronda de evaluación. Las puertas D3 y E5 siguen siendo necesarias para afirmar que norka está lista para familias reales, pero no para un prototipo privado en el que nada se guarda sin confirmación.

> **3-dic-2026:** los pasos de esta sección se reemplazan por la ruta del [Laboratorio de Remo](LABORATORIO-REMO.md) (prueba en la familia real con órdenes inventadas, dos evaluadores, seudonimización y confirmación simulada), si la propietaria la aprueba.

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

## 2 ter. Cómo se mide con uso real (propuesto, 3-dic)

La propietaria quiere conservar hitos, niveles y porcentajes, pero **calculados con su propio uso**, no solo con corpus sintéticos.

### Qué se registra en cada captura (sin trabajo extra)
1. **Automático:** la diferencia entre lo que propuso la IA y lo que se confirmó, campo por campo (acciones, título, persona, quién la hace o a quién se delega, fecha y hora, recurrencia, monto, ámbito, tipo). También qué acciones se descartaron y cuánto se tardó en confirmar.
2. **Un toque después de confirmar:** «¿Entendió bien?» → Sí / En parte / No.
3. **Botón «Faltó algo»:** las acciones que la IA no detectó no aparecen en la diferencia, así que hay que marcarlas a mano.
4. **En capturas de voz:** se muestra lo transcrito, para separar errores de dictado de errores de comprensión.

### Indicadores (ventana: últimas 30 capturas evaluadas, por versión del intérprete)
- **Fidelidad completa:** % de capturas confirmadas sin ningún cambio, sin acciones sobrantes ni faltantes.
- **Errores graves:** acciones listas para confirmar con persona, monto o fecha equivocados, o con datos inventados.
- **Esfuerzo:** % de capturas que necesitaron corrección, cambios promedio por captura y % confirmadas con un toque.
- **Comprensión por habilidad:** % de acierto en detectar acciones, persona, responsable y delegación, fechas, montos, recurrencia, ámbito y tipo (tarea, responsabilidad o propuesta).
- **Velocidad:** de frase a guardado (meta §12: voz ≤ 8 s, texto ≤ 5 s).

### Nivel de comprensión real (0 a 5)
| Nivel | Condición, sobre las últimas 30 capturas evaluadas |
|---|---|
| 1 · Funciona | IA conectada y 30 capturas evaluadas |
| 2 · Útil | ≥ 60 % fieles completas y ≤ 1 error grave |
| 3 · Confiable | ≥ 80 % fieles completas, 0 errores graves y ≤ 20 % con corrección |
| 4 · Fluida | ≥ 90 % fieles completas, ≥ 80 % confirmadas con un toque, tiempos §12 |
| 5 · Validada | Nivel 4 sostenido, más D3 y E5 aprobados por auditoría independiente |

Los hitos formales L1–L6 se mantienen. El nivel real alimenta sobre todo L2 (hitos 4 y 5) y L5, y es lo que se mira día a día.

**Límite declarado:** frases escritas por la propietaria, que conoce el sistema. Es señal real de uso, no validación independiente. Para ampliarla, después se suma otra persona adulta de la familia, siempre con frases inventadas.

### Pasos de implementación
1. Conectar el intérprete en el servidor (solo para la cuenta de la propietaria).
2. Hoja de revisión en la app, con registro automático de diferencias.
3. Evaluación de un toque, «Faltó algo» y transcripción visible.
4. Panel privado de indicadores y nivel, por versión.

El registro necesita una tabla nueva en Supabase. Su migración se prueba primero en una base aislada y **se aplica solo con autorización expresa de la propietaria**.

## 3. Reglas que se mantienen

- Gemini solo desde el servidor, con el plan gratuito y presupuesto cero. La clave queda solo como secreto, nunca en el navegador ni en los registros.
- **Privacidad:** el plan gratuito de Gemini puede usar lo que se le envía. Por eso, **solo frases inventadas** hasta que haya una decisión sobre datos reales (L6). La app ya pide consentimiento antes de usar la IA.
- Nada se guarda sin confirmación (L2); la captura original siempre se conserva.
- Sin fusionar en `main` sin la aprobación de la Fase 2.

## 4. Decisión que se pide

**«Apruebo la ruta de prueba real»**, que autoriza los pasos 1 y 2 en la vista previa protegida, con la IA activada solo para la cuenta de la propietaria y frases inventadas. El ejecutor entrega cada paso con evidencia y avisa cuando la vista previa esté lista para probar en el teléfono.
