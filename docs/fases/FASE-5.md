# Fase 5 · Anticipación

Empezó el 1-ene-2027, con la [fase 4 aprobada](ACTA-PUERTA-FASE-4.md). Orden y hallazgos: [PREPARACION-FASE-5](PREPARACION-FASE-5.md).

## 2-ene-2027 UTC · 5.9 · Más de una casa, parte 1 · publicada en `bbf2ce1`; `0042` aplicada

- **Qué hace.** Desde Familia › «Vivimos en más de una casa»: casas con un toque, quién vive en cada una y dónde duerme cada persona a cargo («Siempre en…», «Semana por medio», «Días fijos», «Lo anoto cada vez»). Con dos casas o más aparece «En [casa]» en Hoy y en la ficha, la tira de 14 días y «Cambiar este día».
- **Con una sola casa no cambia nada.** `casas.py` recorre 11 pantallas, con cero casas y con una, y no encuentra la palabra ni ninguna pieza. Única excepción: la entrada en Familia. Por eso «Cómo le dicen en la casa» pasó a «en la familia» y «Beneficia a la casa» a «Beneficia al hogar»; `entendi.py` se adaptó a ese texto con la misma exigencia.
- **Sin totales.** La base no cuenta noches y el contrato rechaza cualquier campo de más. Una prueba revisa lo que llega a la pantalla.
- **Resguardos.** Escriben solo corresponsables; apoyo mira. Cada cambio queda en el historial y avisa dentro de la app a las demás personas corresponsables, un solo aviso mientras no lo lean.

**Decisiones distintas del prompt maestro.**
- *Sin nota libre* en un cambio de un día: la propietaria pidió evitar texto entre personas. Hay tres motivos opcionales de un toque.
- *Una sola pantalla* en vez de una hoja de tres pasos más otra de estadías. El segundo y el tercer paso aparecen al anotar la segunda casa.
- *No se siembra «Casa»* en cada familia: no tener casas anotadas equivale a vivir en una. Así `0042` no toca datos existentes.
- *El color no se guarda aparte*: sale del orden de la casa.

**Evidencia.** `casaDe` con sus cinco pruebas obligatorias (una semana, dos semanas, un día, varios días, cambio de año) y diez más; `0042` con `_antes`, `_despues` y `_prueba`; `casas.py` a 360 px, oscuro y claro, con axe en 0, medidas de la guía 7.25 y 7.26 y el gesto de mantener presionado.

**Publicación.** `arnes`, `sql` y `recorrido` en verde sobre `bbf2ce1`. La primera corrida de `recorrido` falló en `avisos.py`: cruzó la medianoche de Chile y «Vence hoy» pasó a «Vencida». Se repitió sin cambiar nada y pasó. `0042` (20270102141915): diez funciones idénticas a las probadas y permisos correctos.

**Límites.** Una prueba en teléfono real: NO VERIFICADA. El aviso de estadía no llega al teléfono; los avisos de «Cambio de casa» son de 5.10. En Hoy la pastilla va en una fila propia por persona. **Vuelta atrás:** `git revert`; las tablas pueden quedar sin uso.

## 2-ene-2027 UTC · 5.6 y 5.7 · La próxima y las ayudas del día a día · publicadas en `220de19`; `0040` y `0041` aplicadas

**5.6 · «¿Cuándo toca la próxima?» (R4).**
- Al cerrar una tarea de Salud, o una con seguimiento guardado, se abre una hoja. Un toque deja la próxima creada; «No hace falta» solo cierra.
- remo no dice cada cuánto corresponde: va marcado solo lo que la familia guardó. Siempre se lee «Es solo un recordatorio. Sigue la indicación de tu profesional.».
- Recordatorio «Pedir hora: …» 14 días antes, a las 08:00, en Hoy, Avisos y el teléfono, además del que ya existía para el mismo día.
- «Deshacer» vale para el cierre y la próxima juntos. Después de un pago, solo para la próxima.

**5.7 · R5, R6, R7, R8, R9, R12 y R13**, con los textos de §6.9. Solo dentro de la app, nunca al teléfono.
- Una por regla a la vez, después de las que tienen fecha; siguen siendo tres a la vista.
- Dejar mensual y actualizar el monto: un toque. Las demás abren una hoja con opciones.
- Cada respuesta usa la misma acción que su pantalla, con sus permisos, revisiones y avisos. El servidor vuelve a calcular; el navegador solo dice cuál y qué se eligió.

**Decisiones donde §6.9 no precisa.** R5 la ve quien marcó el último pago; R6 y R8, quien hace la tarea. R9 pide dos pagos seguidos con el mismo monto nuevo, para no molestar con cuentas que cambian cada mes. R7 espera 3 días y R13, 7. R12 y R13 se ofrecen una vez por persona; las demás pueden volver al año siguiente.

**`0040` y `0041`.** Una columna en `tareas`, seis funciones nuevas y tres reemplazadas con el mismo contrato. No modifican filas.

**Evidencia:** `0040_prueba.sql`, `0041_prueba.sql`, `ayudas.test.ts` (una prueba por regla) y `ayudas.py` en 360 px, oscuro y claro, axe 0.

**Límites.** «Resolver» no pregunta por la próxima; Hoy sí. Falta verlo en los teléfonos.

**Vuelta atrás.** `git revert`; las funciones y la columna pueden quedar.

## 1-ene-2027 UTC · 5.5 · «Fechas clave» · publicada en `6117b0c`; `0039` aplicada

- **Se llega** desde Familia, en una fila de lista (guía 10.8); desde Buscar, directo a la fecha; y al crear la familia, donde «Listo» basta.
- **Un toque** enciende o apaga cada fecha. Lo que la familia apaga, remo no lo vuelve a encender.
- **Fechas propias.** Nombre, día y si se repite. Puede partir con las tareas de otra fecha: es una copia, cambiarla no toca la original. Quitarla tiene «Deshacer».
- **Colegio.** Se elige o corrige el día, sin esperar a que remo pregunte.
- **Tareas de cada plan.** Cambiar, agregar y quitar. Rige desde la próxima vez. Si otras fechas usan las mismas tareas, lo dice.
- **Cuándo avisa.** No se pregunta: una semana antes de la primera tarea si esa tarea cambia. Sin tareas no avisa, tampoco al teléfono.
- **`0039`.** Cinco funciones nuevas y permiso para borrar fechas y planes propios. No modifica filas.
- **De paso.** La animación de entrada ensanchaba la página por un instante (hasta 385 px en 360). Corregido para todas las pantallas.

**Evidencia:** `0039_prueba.sql`, `fechas-familia.test.ts` y `fechas.py` en 360 px, oscuro y claro, axe 0.

**Límites.** El día de un cumpleaños se cambia en la ficha o el perfil. En la ficha, los días que faltan para un 29 de febrero siguen contando hasta el próximo bisiesto; aquí se usa el 28. Al crear la familia, Pascua, Día del Niño y Halloween se encienden cuando se agrega la primera hija o hijo.

**Vuelta atrás.** `git revert`; las funciones pueden quedar.

## 1-ene-2027 UTC · 5.4, parte 2 · «Se viene» en Avisos y al teléfono · publicada en `ef92c97`; `0037` y `0038` aplicadas

- **Avisos.** Las mismas tarjetas y los mismos botones que en Hoy.
- **Teléfono.** Una sugerencia al día por persona como máximo, dentro del máximo diario, después del silencio. Nunca a quien cumple años. Al tocarla se abre ese plan.
- **Perfil.** «Se viene» tiene su propio ajuste: al teléfono o solo en la app. Aparece cuando la base ya lo conoce.
- **Proceso de las 06:00 de Santiago (`0038`).** Una llamada al día y solo si alguien tiene avisos activos. Sin Gemini ni GitHub Actions. Guarda lo nuevo; el proceso de cada minuto, que ya existía, lo envía.
- **`0037`.** Reemplaza cuatro funciones de avisos con el mismo contrato, suma dos y admite el tipo nuevo en el registro de envíos. No modifica filas.

**Evidencia:** `0037_prueba.sql`, casos nuevos en `avisos-telefono.test.ts` y `plan-anticipacion.test.ts`, y `se-viene.py` con el toque del aviso y Avisos en 360 px. 58 verificaciones SQL locales.

**Orden para activarla:** publicar el código, aplicar `0037` y después `0038`.

**Límites.** `0038` solo se puede probar en Supabase. Lo que lleva más de 72 horas sin avisarse queda solo en la app. «Ahora no» vuelve a mostrar la tarjeta, sin otro aviso al teléfono. NO VERIFICADO en los teléfonos: se comprueba con el primer aviso real.

**Vuelta atrás.** `select cron.unschedule('remo-se-viene');` y `git revert`.

## 1-ene-2027 UTC · 5.4, parte 1 · «Se viene» en Hoy · publicada en `e1ab7ad`; `0036` aplicada

- **Hoy.** Hasta tres tarjetas, la más cercana primero, y «Ver todas». Quien cumple años no ve la suya. Sin sugerencias no hay bloque.
- **«Armar el plan».** Hoja con las tareas y sus fechas, quién lo lleva ya marcado y un toque para quitar cada paso. Nada se envía hasta que se cierra «Deshacer».
- **Un plan es una responsabilidad con sus tareas.** Para otra persona sale una sola propuesta y un solo aviso. Al aceptarla, las tareas pasan a quien aceptó.
- **«Ahora no»**, también deslizando a la izquierda. **«No sugerir esto»** está dentro de la hoja.
- **«Elegir fecha»** para el colegio. En invierno pide primer y último día.
- **Migración `0036`:** una columna en `sugerencias`, cuatro funciones y un disparador que solo actúa sobre planes. Si aún no está aplicada, Hoy se muestra igual, sin el bloque.

**Evidencia**
- `tests/arnes/plan-anticipacion.test.ts`, `supabase/verificaciones/0036_prueba.sql` y `tests/navegador/se-viene.py` (360 px, oscuro y claro, axe 0). 56 verificaciones SQL locales.

**Decisiones**
- La tarjeta lleva los dos botones de la guía 7.5; la tercera acción de §6.9 va en la hoja. El motivo no se repite en la tarjeta, porque la fecha ya está en el texto; se guarda en la base.
- El servidor vuelve a calcular la sugerencia al responder. El navegador solo dice cuál, qué pasos y quién.
- Abrir Hoy no escribe nada: la fila se guarda al responder.
- El plan queda en el ámbito de la mayoría de sus pasos; cada tarea conserva el suyo.
- `equilibrio.py` busca un texto dentro del contenido de la página: mientras carga, el mismo texto puede estar dos veces en el documento. La exigencia es la misma.

**Falta de 5.4 (parte 2):** tarjeta en Avisos, proceso de las 06:00 y aviso al teléfono. «¿Lo armo igual que el año pasado?» necesita un año de historia y queda para 5.5.

**Vuelta atrás.** `git revert`; en la base, quitar el disparador `responsabilidades_plan_titular`. Los planes ya armados siguen como tareas normales.

## 1-ene-2027 UTC · Bloque A · Las fechas · `0035` aplicada en la base real

Nada se ve todavía en el teléfono. Es la base de «Se viene».

- **5.1 · Datos.** Migración `0035`: `fechas_clave`, `guiones`, `guion_pasos` y `sugerencias`, con las 8 celebraciones, los 3 períodos escolares y los 13 guiones de §6.9. Cada familia nueva nace con ellos; las que existen los reciben al aplicar. Cada persona trae su cumpleaños; el día y el mes siguen guardados en un solo lugar, la persona.
- **5.2 · Fechas.** `src/core/usecases/fechas-clave.ts`: domingo N, Pascua y 29 de febrero.
- **5.3 · Motor.** `src/core/usecases/anticipacion.ts`: reglas R1, R2 y R3, «Ahora no», «No sugerir esto» y tres a la vista. Función pura, sin IA.

**Evidencia**
- Año simulado: las 20 sugerencias de la lista escrita a mano antes del motor, en su día exacto. Sin duplicados y nunca más de 3 a la vez.
- El catálogo de la migración se compara con las tablas del prompt maestro, paso por paso.
- SQL aislado: 54 verificaciones, con aislamiento entre familias y clave única.
- `0035` sobre una base que ya tenía familias inventadas: las filas existentes quedaron idénticas.

**Decisiones**
- P-1, P-2, P-3, P-4, P-7 y P-8 como estaban propuestas.
- **P-4.** `titular_desde` en `responsabilidades`. Lo que ya existe parte el día en que se aplica: no se inventa una fecha anterior.
- **P-9.** La pregunta del colegio se retira a los 45 días sin respuesta. Evita preguntar en abril qué día entran a clases. La fecha siempre se podrá ingresar en «Fechas clave» (5.5).
- Pascua, Día del Niño y Halloween se activan con la primera hija o hijo, salvo que la familia ya los haya tocado.
- Ámbito de cada paso: lo que se compra va en Compras; todo el inicio de clases y el traje, en Colegio; el resto, en Hogar.

**Límites**
- `0035` se aplicó el 1-ene-2027 UTC con autorización de la propietaria. Comprobación: [HISTORIAL](../../supabase/migrations/HISTORIAL.md).
- El proceso diario de las 06:00 llega con la 5.4, cuando exista algo que mostrar.
- Pendiente para 5.4: la ficha de una persona nacida un 29 de febrero cuenta los días hasta el próximo 29 real; §6.9 dice que se celebra el 28.

**Vuelta atrás.** Antes de aplicar: `git revert`. Después: una migración que quite los disparadores, devuelva `inicializar_familia` a `0017` y borre las 4 tablas y la columna.
