# Del dictado a un objeto verificable

Se recomienda un solo intérprete de borradores y un registro cerrado de operaciones, compartido por voz y formularios. Un agente con herramientas de escritura directa exigiría confiar en su selección de familia, objeto y permisos. Una cadena de modelos por dominio añadiría latencia, cuota y desacuerdos entre segmentadores. La alternativa mínima es conservar V7.5, medir con el editor y agregar operaciones individualmente al existir su servicio manual. Una sola interpretación por captura; consultas y reglas de calendario en código.

## Contrato interno propuesto

Ejemplo de intento sin efecto externo. Los offsets se cuentan en unidades UTF-16 sobre la transcripción original inmutable. Los identificadores locales se asignan en código.

```json
{
  "version": 1,
  "original": "Abonar la reserva",
  "fechaLocal": "2026-12-05",
  "zona": "America/Santiago",
  "acciones": [{
    "idLocal": "a1", "intencion": "crear", "operacion": "pago.preparar_ficha",
    "evidencia": [{"campo": "concepto", "inicio": 7, "fin": 17}],
    "campos": {"concepto": "la reserva", "montoCLP": null, "fecha": null},
    "referencias": [], "dependeDe": [], "faltan": ["montoCLP"],
    "estado": "requiere_revision"
  }]
}
```

El modelo propone intención, objeto, polaridad, relación temporal y fragmentos. El servidor comprueba límites, texto y correspondencia de cada fragmento; el catálogo de capacidades traduce nombres de operación a un esquema discriminado y un manejador fijo. Cada referencia opaca debe pertenecer al conjunto autorizado de la sesión, familia y versión de catálogo. Un alias inventado, dos coincidencias o un objeto archivado devuelven una pregunta. Las entidades sensibles quedan en el dispositivo o en un servicio manual autorizado. Teléfonos, comentarios, reacciones y tratamientos quedan fuera de la entrada de IA, incluidos nombres de ámbitos que los revelen.

## Del catálogo de 26 entradas a capacidades por fase

- **Capturar y conservar.** Guardar original con recibo propio y cola offline. Revisar elementos por separado. Conservar nota y ambigüedad aunque el esquema de destino solo admita tarea. Si guardar original primero cambia §6.2, resolver esa decisión antes de cambiar la app.
- **Consultar y navegar.** Buscar personas y, al existir 3.9, objetos accesibles mediante filtros cerrados. Devolver cero, una o varias coincidencias; elegir el ID exacto y comprobar acceso de nuevo al abrir. El código construye la ruta. Una consulta nunca muta.
- **Crear.** Armar tarea, responsabilidad, propuesta o ficha de pago según su discriminante y datos mínimos. Una responsabilidad recurrente necesita regla con unidad e intervalo. Las plantillas 3.1 y el generador 3.2 dependen de objetos y roles válidos. La vista de 3.5 consume los mismos casos de uso. El importe es entero CLP con evidencia; una intención futura de pagar solo prepara una ficha. Registrar manualmente un pago exige hecho declarado, revisión y permiso.
- **Modificar.** Posponer/completar requiere ID y revisión leídos del servidor. Verificar al confirmar que el objeto sigue activo y en la familia. Una solicitud de cambiar titular se proyecta a propuesta y espera aceptación. Un cambio concurrente devuelve el objeto actualizado para revisión.
- **Preparar envío.** Preparar contacto con ID y canal permitido; resolver el teléfono en el cliente autorizado. Separar preparar, enviar y aceptar. En fase 4, un aviso sale de una outbox después del commit y se deduplica por clave de evento. Fases 5–8 conservan sus límites del catálogo. Una operación futura, prohibida o ambigua conserva el texto y muestra su estado sin botón de ejecución.

## Confirmación y recuperación

El cliente envía lote, selección explícita, revisión y clave de idempotencia. El servidor recompone el plan desde un borrador propio, revalida pertenencia, permisos y versiones de todos los objetos y comprueba el cierre de dependencias. Si A depende de B y B está desmarcada, explica el vínculo y pide elegir. Dentro de una transacción guarda efectos seleccionados, recibo y eventos pendientes; si falla una precondición, devuelve conflicto sin efectos parciales. Doble toque o reintento tras perder la respuesta recuperan el mismo recibo. Reusar clave con selección distinta es conflicto. Vuelta atrás mediante operación compensadora solo para efectos internos cuya revisión aún coincide. Un mensaje ya entregado no se puede retirar mediante undo.

Probar primero confirmación simulada con dos objetos homónimos, uno archivado y otro vigente, cambios concurrentes y desconexión después del commit. Enviar al modelo solo alias y candidatos necesarios. Registrar duraciones, categoría de error y versión; evitar audio, teléfonos y texto familiar en telemetría. No se proponen migraciones ni activaciones en esta auditoría.
