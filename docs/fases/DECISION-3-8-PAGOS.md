# 3.8 · Fichas de pago y pagos manuales · 11-dic-2026

## Alcance y autorización

La propietaria pidió retomar 3.8 «desde donde la dejó Códex». No había trabajo publicado de 3.8: ninguna rama, PR, migración aplicada ni documento. Entonces eligió **«Empezar la 3.8 desde cero»**. Rama `claude/fase3-3-8`, base `fase-3` @ `4df6dfc`.

Rige la autorización ya registrada: «Sí, autorizo el avance de la fase, apruebo las sugerencias o recomendaciones y continúo avanzando hasta terminar. Si necesitas hacer alguna migración, también autorizo y apruebo sugerencias».

Fuentes:
- prompt maestro §5 (`fichas_de_pago`, `pagos`), §6.5, §9.3 y §13.3;
- guía 4.0: §2.6 «Registrar un pago | 2 | Deslizar a la derecha › ¿Quién lo pagó? (la primera opción es quien marca)», §5 montos «$ 1.240.000», actividad sin monto y palabras prohibidas.

Sin dependencias nuevas, proveedores, gastos ni Gemini.

## Resultado implementado

**Ficha de pago**
- Se abre desde Hoy y desde Resolver en las tareas cuya responsabilidad tiene una ficha.
- Muestra el monto habitual grande, copiable, y los datos en el orden de §6.5: destinatario, RUT, banco, tipo de cuenta, número y correo.
- Botones «Copiar datos de transferencia» y «Abrir portal».
- Historial de pagos anteriores: monto, fecha y quién pagó.
- Aviso fijo: «remo no realiza pagos». No hay pago automático, «un clic» ni transferencia prellenada, que §6.5 prohíbe.

**Al volver a la app**
- Si la persona copió datos o abrió el portal y regresa, aparece «¿Quedó pagado?» con «Sí» o «Todavía no».
- «Ya está pagado» está siempre visible, por si pagó por otra vía.

**«¿Quién lo pagó?»**
- Integrantes en orden, con quien marca primero y elegido por omisión.
- Monto habitual ya escrito y editable. Solo pesos enteros: «12,5» o «12.50» no se aceptan.
- «Guardar pago» registra el pago y cierra la tarea en un solo paso de la base, con sonido y vibración de «hecho».

**Gestos**
- En una tarea con ficha, el círculo, el deslizamiento a la derecha y «Hecho» del detalle se convierten en «Pagar».
- La fila vuelve con resorte y no sale de la lista hasta que el pago queda guardado.
- Las tareas sin ficha conservan «Hecho» como en 3.5.

**Gestión de la familia**
- Sección «Ficha de pago» en la hoja de cada responsabilidad activa.
- Permite crear y unir en un paso, cambiar campos, usar una ficha existente o quitar la ficha sin borrarla.
- Valida en el teléfono y otra vez en la base.

**Buscar**
- El grupo «Fichas de pago» busca solo por nombre y destinatario y muestra el monto habitual.
- El número de cuenta, el RUT y el correo nunca entran al índice.

**Puerto de pagos (§9.3)**
- `src/core/ports/pagos.ts` define un único adaptador `manual` (`src/data/pagos-manual.ts`): copiar, abrir y registrar.
- Las pantallas no llaman al portapapeles ni a `window.open` por su cuenta.
- Un proveedor futuro sería otro adaptador, sin cambiar pantallas ni tablas.

## Decisiones (recomendaciones aplicadas con la autorización vigente)

1. **La ficha se une a la responsabilidad** (`responsabilidades.ficha_de_pago_id`, FK pendiente del §5). Una tarea suelta, sin responsabilidad, no tiene ficha. Así cada cuota mensual reutiliza la misma ficha sin repetir datos.
2. **Un pago por tarea**, guardado junto con el cierre (`unique(familia_id, tarea_id)`). El identificador del pago lo crea el teléfono, así que reintentar no anota dos veces.
3. **Sin «Deshacer» después de guardar un pago.** El pago se confirma antes con monto y pagador explícitos. Corregir un pago queda para una tarea posterior. Límite registrado: `pagos` no tiene UPDATE ni DELETE, ni siquiera para service_role.
4. **Actividad `pago_registrado` sin monto**, por la guía: «Pablo pagó Cuota de curso», nunca la cifra. Las altas, cambios y uniones de fichas se registran como `en_actividad=false`.
5. **Validación:**

   | Dato | Regla |
   |---|---|
   | RUT | módulo 11, guardado como `12345678-K` y mostrado con puntos |
   | Correo | formato básico, en minúsculas |
   | Portal | solo `https://`, sin usuario ni clave |
   | Número de cuenta | dígitos y guiones |
   | Montos | CLP enteros de 1 a 999.999.999 |

   Las mismas reglas están en el núcleo puro y en las restricciones `check` de 0018.
6. **Tipos de cuenta:** corriente, vista, de ahorro y RUT. **NO VERIFICADO:** el rótulo exacto «Cuenta RUT» con que cada banco lo nombra. Para comprobarlo, se revisa con la propietaria en un comprobante propio, sin compartir datos.
7. **Las fichas no se archivan en 3.8.** Quitar una ficha la conserva para otras responsabilidades.
8. **Historial:** los 12 pagos más recientes de cada ficha, tomados de los 500 más recientes de la familia. Un historial largo no impide pagar.
9. **Sin fichas legibles, la app sigue funcionando.** Hoy, Resolver, Gestión y Buscar toleran una lectura fallida de pagos y siguen con «Hecho», sin ocultar tareas.
10. Las sugerencias de pagos R5/R9 corresponden a la fase 5 y el presupuesto a la fase 7. No se adelantan.

## Seguridad y datos

**Acciones de servidor** (`src/app/familia/pagos-acciones.ts`):
- comparan la cuenta de la cookie con la esperada;
- validan el pedido con un Zod estricto (`src/core/contracts/pagos.ts`);
- registran solo categorías técnicas, nunca nombres, montos ni datos bancarios.

**Lecturas** (`src/data/pagos-supabase.ts`):
- una fila de otra familia invalida toda la respuesta;
- si una lista supera su límite, se considera incompleta y no se muestra un total parcial;
- cada escritura comprueba que lo guardado sea lo pedido.

**0018:**
- tablas con RLS activa y sin políticas, y FK compuestas `(familia_id, id)`;
- funciones `security invoker`, con `search_path` vacío y ejecución solo para service_role;
- `pagos` permite únicamente SELECT e INSERT;
- orden de bloqueo: primero la tarea, después la idempotencia.

Pruebas SQL solo en PostgreSQL aislado con rollback y datos de ejemplo (`@example.invalid`, RUT de ejemplo). Nunca se probó en Supabase real ni con datos bancarios reales.

## Validación y evidencia

**Local**

| Prueba | Resultado |
|---|---|
| Arnés (tipos, lint, pruebas) | **784/784**, incluidas 20 nuevas en `tests/arnes/pagos.test.ts` |
| SQL completo, 0001–0018 en PostgreSQL 16 | verificaciones de CI en verde, más `0018_despues` y `0018_prueba` |
| Navegador | `tests/navegador/pagos.py`: 6 controles, 0 errores JS, 3 pasadas seguidas en verde |

`0018_prueba` cubre:
- RUT, normalización, idempotencia, `ID_EN_USO`, datos inválidos sin efecto parcial, edición con revisión y aislamiento;
- unir, crear y unir, y quitar;
- pago atómico, reintento, `TAREA_CERRADA`, conflicto, `SIN_FICHA`, pagador inválido, monto 0 y otra familia;
- UPDATE y DELETE denegados, y violación de FK.

`pagos.py` corre a 360 px y comprueba axe en claro y oscuro en tres estados:
- la ficha;
- «¿Quién lo pagó?»;
- la gestión.

Resultado: 0 violaciones. Capturas en `evidencia-3-8/`.

La suite completa detectó una regresión propia: la hoja de responsabilidad quedaba con dos estados anunciados. Se corrigió el código (la ficha usa el aviso de la hoja), no la prueba de 3.7.

Pendiente de registrar en este documento: CI remota, aplicación real de 0018 e integración en fase-3.

## Límites

- remo no verifica que el pago ocurrió: anota lo que la familia declara.
- No hay corrección ni anulación de pagos en esta tarea.
- No hay archivo de fichas.
- No se envían recordatorios de pago al teléfono (4.3).
- No se calcula equilibrio de gastos (fase 7).
- Si la tarea se pospuso y el pago se intenta antes de que el servidor confirme ese cambio, la base responde «La tarea cambió»: no se pierde nada y basta abrirla de nuevo.

## Vuelta atrás

**Interfaz:** se retira con un commit probado. Las tareas vuelven a «Hecho» y los datos se conservan.

**Base de datos:** la reversión requiere una migración específica, ordenada por el auditor:
- drop de las cuatro funciones;
- drop de la FK `responsabilidades_ficha_de_pago_fk` y de su índice;
- drop de las tablas `pagos` y `fichas_de_pago`.

El bloque comentado al final de `0018_fichas_de_pago.sql` lo describe. Nunca se borra con datos familiares sin respaldo.
