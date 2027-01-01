# Preparación de la fase 5 · Anticipación · 27-dic-2026

**Documento de planificación.** La fase 5 empezó el 1-ene-2027, con la [fase 4 aprobada](ACTA-PUERTA-FASE-4.md). Lo construido va en [FASE-5](FASE-5.md). Fuentes: PROMPT-MAESTRO §13.5, §6.9, §6.15 y §6.18; guía gráfica 4.0 §7.5. Sin código, sin migraciones y sin datos familiares.

## 1. Qué gana la familia

remo avisa a tiempo de lo que viene (un cumpleaños, el inicio de clases) y ofrece el plan armado. Un toque lo acepta. Nada se crea sin que alguien lo acepte.

## 2. Orden

Cada bloque se puede publicar solo. El orden de 5.8 al final ya está decidido en PLAN-ESTRATEGICO §3.

| Bloque | Tareas | Se ve en el teléfono |
|---|---|---|
| A · Las fechas | 5.1, 5.2 y 5.3 | Nada todavía: datos, fechas y motor, con la simulación de un año |
| B · «Se viene» | 5.4 | La tarjeta en Hoy y en Avisos, y «Armar el plan». **Primer valor real** |
| C · Mis fechas | 5.5 | Activar celebraciones, agregar fechas, responder las del colegio |
| D · Ayudas del día a día | 5.6 y 5.7 | «¿Cuándo toca la próxima?», pagos que se repiten, lo que sigue sin titular |
| E · Más de una casa | 5.9 y 5.10 | Estadías y cambio de casa. Con una sola casa, no se nota que existe |
| F · Repetir | 5.8 | «¿Lo armo igual que el año pasado?» |

La puerta pide que la propietaria acepte un plan desde su teléfono: se puede probar desde el bloque B.

## 3. Lo que ya existe

Comprobado en las migraciones `0001` a `0033`. La 5.1 es más corta de lo que dice su enunciado.

- **Ya están:** cumpleaños de integrantes y personas a cargo, `va_al_colegio`, `seguimiento_meses`, `plantillas_familia`, el canal `canal_sugerencias` y el resumen del domingo (R11, construido en 4.3).
- **Faltan:** `fechas_clave`, `guiones`, `guion_pasos` y `sugerencias`, con las 8 celebraciones y los 13 guiones.
- **La próxima migración libre es la `0035`.**

## 4. Hallazgos al preparar

| # | Hallazgo | Resolución propuesta |
|---|---|---|
| P-1 | La pregunta «¿Qué día entran a clases?» y el plan del inicio de clases son la misma regla (R3), el mismo objeto y el mismo año. La clave única de §5.2 impediría guardar los dos | Distinto `objeto_tipo` para la pregunta y para el plan. La clave no cambia |
| P-2 | El año de una sugerencia puede ser el de la fecha o el del día en que aparece. Con el segundo, un cumpleaños de enero chocaría con el del año siguiente | Es siempre el año de la fecha clave |
| P-3 | «Revisar si el colegio pide traje» solo va si alguien va al colegio, y `guion_pasos` no tiene dónde decirlo | Un campo `solo_colegio` en el paso |
| P-4 | R7 necesita saber desde cuándo una responsabilidad no tiene titular, y hoy no se guarda | Guardar esa fecha desde 5.1. Lo que no se guarda no se recupera |
| P-5 | R8 cuenta las veces que se pospuso. Existe en `actividad`, pero «Deshacer» deja la marca | Descontar las que se deshicieron |
| P-6 | El motor vive en la app y los procesos diarios de hoy viven en la base | Una sola llamada diaria al servidor, a las 06:00 de Chile. Sin Gemini, sin GitHub Actions y sin costo |
| P-7 | «Faltan los días de Aparece» puede ser ese día exacto o desde ese día. Si fuera exacto, una fecha agregada tarde no avisaría nunca | Desde ese día y hasta el día anterior a la fecha |
| P-8 | El cumpleaños no se muestra a quien cumple | El filtro va en el servidor y cubre Hoy, Avisos, el teléfono y el número de pendientes |
| P-9 | Una pregunta del colegio sin respuesta quedaría a la vista todo el año | Se retira a los 45 días |

**R10** (fin de tratamiento) es de la fase 6. No se adelanta.

## 5. Decisión de la propietaria

Solo una; no frena nada hasta el bloque B.

**Cuando el plan llega con poco tiempo.** Si faltan 4 días para un cumpleaños, el texto actual deja seis tareas para mañana. Recomendación: antes de confirmar, la hoja muestra los pasos y cada uno se quita con un toque. Lo que quede atrasado sigue siendo para mañana.

## 6. La simulación de un año (5.3)

Lista escrita a mano desde §6.9, antes de que exista el motor: así la prueba no copia lo que el motor haga. Un cálculo aparte dio los mismos 20 días.

**Familia inventada.** Ana y Pablo, corresponsables; Rosa, apoyo, sin cumpleaños anotado; Emilia, que va al colegio; Julieta; y Luna, mascota. Se crea el 1 de enero de 2027. Nadie acepta ni aplaza nada. Las fechas del colegio son de ejemplo y se responden el mismo día en que remo pregunta.

| Aparece | Regla | Qué | Fecha clave | Comprueba |
|---|---|---|---|---|
| 1 ene | R1 | Cumpleaños de Ana | 5 ene 2027 | Fecha agregada con la ventana abierta; Ana no la ve |
| 15 ene | R3 | «¿Qué día entran a clases?» | — | Pregunta |
| 25 ene | R3 | Inicio de clases | 3 mar 2027 | Pregunta y plan en el mismo año |
| 3 feb | R1 | Cumpleaños de Emilia | 12 mar 2027 | 37 días |
| 18 feb | R1 | Cumpleaños de Luna | 28 feb 2027 | Nació un 29 de febrero |
| 14 mar | R2 | Pascua de Resurrección | 28 mar 2027 | Fecha calculada |
| 25 abr | R2 | Día de la Madre | 9 may 2027 | Segundo domingo |
| 15 may | R3 | «¿Qué días son las vacaciones de invierno?» | — | Pregunta con inicio y fin |
| 6 jun | R2 | Día del Padre | 20 jun 2027 | Tercer domingo |
| 7 jun | R3 | Vacaciones de invierno | 5 jul 2027 | 28 días |
| 25 jul | R2 | Día del Niño | 8 ago 2027 | El mes empieza en domingo |
| 9 ago | R1 | Cumpleaños de Pablo | 30 ago 2027 | Pablo no la ve |
| 28 ago | R2 | Fiestas Patrias | 18 sep 2027 | El paso del traje, por Emilia |
| 10 oct | R2 | Halloween | 31 oct 2027 | 21 días |
| 15 oct | R3 | «¿Qué día salen de vacaciones de verano?» | — | Pregunta |
| 19 oct | R3 | Vacaciones de verano | 10 dic 2027 | 52 días |
| 3 nov | R2 | Navidad | 25 dic 2027 | 52 días |
| 14 nov | R1 | Cumpleaños de Julieta | 21 dic 2027 | 37 días |
| 15 dic | R1 | Cumpleaños de Ana | 5 ene 2028 | Cambio de año; segunda de Ana, sin choque |
| 22 dic | R2 | Año Nuevo | 1 ene 2028 | Cambio de año |

Son 20 sugerencias; nunca más de 3 a la vez. El Año Nuevo de 2027 no aparece, porque es el mismo día en que se crea la familia.

**Casos aparte, uno por prueba:** la misma familia sin hijas, 5 celebraciones; correr el motor dos veces el mismo día, nada nuevo; saltarse tres días, aparece al volver; «Ahora no» tres veces, se descarta; «No sugerir esto», no vuelve ese año y sí al siguiente; un 29 de febrero en 2028, cae el 29; cuatro a la vez, tres y «Ver todas»; y Pascua de 2026 a 2030.

## 7. Riesgos

- **Demasiados avisos.** Solo R1, R2 y R3 llegan al teléfono, uno al día por persona y dentro del máximo diario.
- **Familias distintas.** Los textos no suponen quién es madre o padre ni a quién se regala.
- **Dos casas.** remo no cuenta noches ni muestra porcentajes. Una prueba lo comprueba en las respuestas del servidor.
- **NO VERIFICADO:** que el proceso diario llegue a su hora en el cambio de hora de Chile. Se mide al activarlo.

**Estado:** 5.2 y 5.3 hechas; 5.1 construida, sin aplicar en la base real. Vuelta atrás: borrar este documento.
