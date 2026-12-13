# Elegir familia (13-dic-2026)

## Pedido de la propietaria

«Necesito que exista una opción para seleccionar familia, porque me invitaron a una y yo creé una que en el fondo son la misma, pero no tengo cómo cambiar entre una y otra. Así que necesito que implementes el mejor camino para poder seleccionar una, borrarlas, editarlas y ese tipo de cosas.»

## Situación antes del cambio

- remo ya recordaba la última familia abierta (cookie `remo-ultima-familia`, 1.7/3.x) y al entrar abre esa.
- Pero la pantalla «Tu cuenta» solo ofrecía «Mi familia», que llevaba siempre a la **primera** familia de la lista. Con dos familias, no había forma de cambiar.
- En el plan (prompt maestro): cambiar el nombre y eliminar la familia son del administrador (§6.11). Salir de la familia y eliminar la cuenta son la tarea **10.2** (Fase 10), con «Salir sin romper» (§6.19). Elegir entre varias familias no estaba escrito como tarea: es un hueco del plan.

## Qué se implementa ahora (sin migraciones ni cambios de datos)

- «Tu cuenta», si la cuenta está en más de una familia, muestra «Tus familias»: una fila por familia, en orden alfabético, con la última abierta destacada y la etiqueta «Abierta ahora». Tocar una abre su Hoy, y remo la recuerda para la próxima vez.
- Perfil muestra «Cambiar de familia» solo si hay más de una; lleva a «Tu cuenta».
- Con una sola familia nada cambia: sigue el botón «Mi familia».

Archivos: `src/lib/familia/elegir-familia.ts`, `src/app/cuenta/page.tsx`, `src/app/familia/[familiaId]/perfil/page.tsx`, textos en `src/mensajes/es-CL.ts` (`familia.cuenta`), estilos en `invitacion-laboratorio.module.css`. Pruebas: `tests/arnes/elegir-familia.test.ts` (3) y `tests/navegador/elegir-familia.py` (390/360 × oscuro/claro, axe 0), con una cuenta sintética propia en dos familias.

## Qué queda fuera y por qué

- **Cambiar el nombre de la familia (administrador):** necesita una acción de servidor con control de permiso y registro en Actividad (§6.11). Propuesto como tarea siguiente; no requiere migración si la tabla `familias` ya admite actualizar `nombre` por la clave de servicio (NO VERIFICADO: revisar políticas y si hace falta RPC).
- **Salir de una familia / eliminar una familia:** tarea 10.2. Toca datos reales y reglas de borrado (archivar 30 días, «Sin titular»), así que necesita migración y autorización expresa. No se adelanta sin «autorizo».
- Mientras tanto, la familia duplicada simplemente no se usa: con el selector se elige la correcta y remo la recuerda.

## Vuelta atrás

`git revert` del commit. No hay datos, DDL ni variables que deshacer.
