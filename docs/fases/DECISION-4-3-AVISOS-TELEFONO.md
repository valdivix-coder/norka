# Decisión 4.3 · Avisos al teléfono

23-dic-2026 UTC. Fuentes: prompt maestro §6.15, §9.2.8, §9.2.16 y §13.4; guía 4.0 §7.12, §9.6 y §10. Base `aa8eee2`.
**Estado:** autorizada por la propietaria el 23-dic-2026, con la condición de que el proceso no consuma Gemini ni GitHub Actions; comprobado. El registro de aplicación está en HISTORIAL.

## Reglas

| Tema | Regla |
|---|---|
| Silencio | De 21:00 a 07:30. Lo que llega en ese rato espera y sale junto en un solo aviso a la mañana. |
| Máximo | 6 al día por integrante. Lo que sobra se junta a la mañana siguiente. |
| Mismo minuto | Varios avisos o varios recordatorios van en uno. Si es uno solo, abre su objeto exacto. |
| «Tu día» y «Tu semana» | A su hora, solo si hay algo. No cuentan en el máximo ni esperan al silencio, porque la persona eligió la hora. Si el proceso estuvo detenido más de 2 horas, ese día no salen. |
| «Tu semana» | Cuenta lo pendiente de lunes a domingo siguientes: lo propio y el total de la familia. |
| No se envía | Lo ya leído, archivado o respondido; una tarea cerrada, traspasada o con otro plazo; a quien está en pausa. |
| Repetición | Se reserva antes de enviar. Si falla, hasta tres intentos. Un corte a mitad no repite el aviso. |
| Teléfono | Queda atado a la sesión: al cerrarla deja de recibir. Si entra otra persona en él, la anterior deja de recibir. |
| Permiso | Pantalla previa una sola vez, después de la primera tarea propia y sin otra hoja abierta. |

## Decisiones donde el texto dejaba espacio

- «Propuestas y respuestas» no ofrece «Apagado»: una propuesta espera respuesta y esconderla dejaría a la otra persona sin saberlo.
- «Tu día» y «Tu semana» ofrecen «Al teléfono» o «Apagado»: dentro de la app, Hoy ya lo muestra.
- «Recordatorios» en «Apagado» tampoco se listan en Hoy.
- Quedan para su fase: «Silenciar a…» y las categorías de reacciones, sugerencias, tomas, cambio de casa y resumen familiar.
- (Cambió el 1-ene-2027, ver el final.) Los botones dentro del aviso («Hecho», «Aceptar») que la guía marca como de plataforma no se incluyen: iPhone web no los muestra (NO VERIFICADO en equipo físico).
- Dependencia nueva: `web-push` 4.0.0 (MPL-2.0), para el cifrado estándar. `npm audit --omit=dev`: 0.

## Privacidad y costo

- El contenido viaja cifrado hasta el teléfono por el servicio del navegador (Apple, Google, Mozilla o Microsoft). El registro guarda qué objeto se avisó, no el texto.
- El servidor solo llama a esos cuatro servicios.
- La revisión de cada minuto ocurre dentro de Supabase (`hay_envios_telefono`). Solo se llama a Vercel si en ese momento hay algo que enviar; sin uso, no hay llamadas. No interviene Gemini ni GitHub Actions.
- Supabase Free: 5 GB de salida y 500 MB de base, sin cobro por excedente (documentación oficial, 23-dic-2026). Vercel Hobby: 1 millón de llamadas y 4 horas de CPU activa al mes; al excederse pausa, no cobra (resumen de búsqueda de su documentación). El consumo real se mide después de encender.

## Para publicar, con autorización

1. Aplicar 0027 (antes, después y huellas).
2. Crear las claves y guardarlas en Vercel (`AVISOS_*`) y en Vault de Supabase (`remo_avisos_url`, `remo_avisos_secreto`). Nunca en el repositorio.
3. Publicar el código. Sin las claves la función queda apagada y la app sigue igual.
4. Aplicar 0028 y comprobar con un aviso de prueba en un teléfono de la familia.

## Vuelta atrás

`select cron.unschedule('remo-avisos-telefono');` detiene los envíos de inmediato. Quitar las variables `AVISOS_*` esconde la función. El código se revierte sin borrar datos.

## Al instante · 1-ene-2027

- Lo que una persona hace para otra (proponer, responder, pedir el número) se envía apenas se guarda, con `after` de Next.js. Recordatorios, «Tu día» y «Tu semana» siguen con el proceso de cada minuto, que además reintenta.
- Si coinciden los dos, `reservar_envio` deja pasar solo uno.
- La propuesta de cambiar lo acordado abre Equilibrio; el resultado abre Avisos.

## Directo a la propuesta · 1-ene-2027

- Al tocar un aviso, la app abierta va al lugar exacto por sí misma; navegar o abrir una ventana queda de respaldo.
- Android muestra «Aceptar» y «Declinar» en el aviso de una propuesta suelta. Abren remo con la respuesta puesta y «Deshacer»: nada se envía sin esos 5 segundos.
- La propuesta de acuerdo no lleva botones en el aviso: se acepta viendo los porcentajes, que no van en la pantalla bloqueada. Se abre en una hoja.
