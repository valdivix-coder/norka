# Decisión 4.5 y 4.6 · Equilibrio y sugerencia de traspaso

23-dic-2026 UTC. Fuentes: prompt maestro §7.1 y §7.2; guía 4.0 §7.5, §7.8, §9.3, §10.3 y §11.2. Base `d63f536`.
**Estado:** construida y probada; no cambia la base de datos. «Cambiar lo acordado» va aparte (ver al final).

## Reglas

| Tema | Regla |
|---|---|
| Orden | El de la familia, siempre. Nunca por porcentaje. |
| Un corresponsable | Muestra su tiempo; no hay porcentaje, acuerdo ni frase. |
| Marca | Separa lo acordado: una con dos personas, dos con tres. Si el acuerdo falta o no suma 100, no aparece. |
| Desglose | Por ámbito y por persona a cargo, solo corresponsables. No se escribe «0 %» de nadie. |
| Sin tiempo estimado | Se dice cuántas tareas hechas no lo tienen, porque suman 0 minutos de ejecución. |
| Sin titular | Solo responsabilidades activas. Elegirme rige enseguida; elegir a otra persona envía una propuesta. |
| Opción marcada | Quien está más por debajo de su objetivo; en empate, quien elige. Se cambia con un toque. |
| Envío | Al cerrarse «Deshacer», al salir de la pantalla o al ocultar la app. |
| Propuestas ajenas | Una propuesta entre otras dos personas no se muestra. |
| Sugerencia | Una sola, solo fuera del margen: el traspaso que más acerca, recalculando §7.1 con otro titular. Lo que cada persona hizo no cambia. |
| No insistir | Lo declinado en las últimas 4 semanas no se repite. «Ahora no» la oculta en ese teléfono hasta la semana siguiente. |

## Decisiones donde el texto dejaba espacio

- **Frase fuera del margen.** Se usa la de la guía («Este mes, el reparto se alejó de lo acordado.») y no la del prompt maestro, que nombra a una persona.
- **Quién propone el traspaso.** Solo la persona titular: la base no permite aceptar algo que hoy tiene una tercera persona. Las demás ven la frase y «Ver en su ficha».
- **Quién ve la sugerencia.** Solo los corresponsables, que son quienes acuerdan el reparto.
- **Umbral.** Se sugiere si la distancia total a lo acordado baja al menos 2 puntos entre todas las personas.
- **Pestaña «Presupuesto».** Llega en 7.3; hasta entonces no se muestran pestañas.

## Privacidad y límites

Lee solo identificadores, minutos y fechas de cierre, y el título de las responsabilidades. Ni teléfonos, ni enlaces, ni montos. Si no puede leer todo, dice que no se pudo cargar: no muestra un reparto incompleto.

- Con 1000 o más tareas hechas en la ventana no se muestra el reparto.
- NO VERIFICADO: lectura con la voz del teléfono (VoiceOver o TalkBack). Se comprueba en un equipo real.

## «Cambiar lo acordado»

**Estado:** construida y probada en una base aislada. La migración 0029 NO está aplicada en la base real: espera autorización escrita. Sin ella, la pantalla no muestra esta sección.

| Tema | Regla |
|---|---|
| Quién | Solo corresponsables, con dos o más. Los apoyos no la ven. |
| Cuándo rige | Cuando aceptan todos. Hasta entonces se mantiene el acuerdo anterior. |
| Uno a la vez | Hay un solo cambio en espera por familia. Quien lo propuso puede retirarlo. |
| Declinar | No pide motivo. El aviso del resultado no dice quién declinó. |
| Cambia la familia | Si entra o sale un corresponsable, lo que estaba en espera vence y no se aplica. |
| Avisos | Llega a la campana, con «Ver en Equilibrio». |

**Límite.** No llega como aviso al teléfono: eso exige reemplazar la función de 0027 que ya está en uso.

**Para activarla:** 0029_antes, aplicar 0029, 0029_despues y huellas; después publicar esta rama. Vuelta atrás: publicar la versión anterior; lo acordado queda como esté.
