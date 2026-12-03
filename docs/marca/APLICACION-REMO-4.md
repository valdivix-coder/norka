# Aplicación Remo 4.0 · interfaz existente de fase 2

Fuente: `remo-guia-grafica-4.0.pdf`, 77 páginas, SHA-256 `19023e2799a51e8457914ad7b69a4640edfb1b865dd966551f937184771312e9`. Es la fuente visual vigente para este cambio. `GUIA-GRAFICA.pdf` es el documento histórico de norka; no se alteró. El PDF 4.0 se recibió por separado; no se copia a este repositorio.

- §§3.4–3.10: SVG exactos, cinco piezas, seis fondos, mínimos/firmas, cabecera de 32 px y favicon de 16/32/64. El violeta como fondo aparece solo en la tabla de marca del catálogo, no en pantallas operativas.
- §§4.1–4.2, 7.24, 7.36 y 13: tokens vigentes, estados del laboratorio, foco y menos lima en controles no incluidos en la lista permitida. Google conserva su imagen de proveedor y formulario; no se habilitan otros proveedores.
- §§9.7 y 10.8: firma vertical, frase ancla, resplandor de entrada, agua sin bote y movimiento reducido. Se conserva el aviso de privacidad del ingreso ya existente; no se agrega una aceptación de términos sin documentos enlazados.
- Pantallas actualizadas: presentación, entrada, cabecera de las pantallas interior/previa, laboratorio de evaluación y captura, catálogo y emergencia offline. Se mantienen rutas, callback, cookies, nombres de almacenamiento y protocolo del service worker. La llave de caché de recursos públicos cambia para actualizar la pantalla offline sin alterar los borradores.
- No se implementan pantallas o funciones de fases futuras ni se cambia Supabase/Gemini. No se renombra GitHub/Vercel ni se fusiona producción. Reversión: revertir el commit visual.
- Pruebas: `npm run arnes -- --completo` y matriz reproducible en `/muestra#marca`. La prueba aislada no usa Google real, datos de la familia ni Gemini.

## Evidencia local de esta revisión

- Node 24: 337/337 pruebas, TypeScript y linter; compilación Next.js correcta.
- Chromium móvil emulado, 360 px: 10 recorridos de la interfaz autenticada, 7 controles, 10 comprobaciones axe sin infracciones y sin error JS; Equilibrio al 200 %. Catálogo: 28 componentes existentes y 30 combinaciones por tema, en oscuro y claro, sin desbordamiento ni infracciones axe.
- Entrada y laboratorio con REST sintético: formulario Google, solo proveedor habilitado, retorno de invitación preservado, redirección sin sesión y las dos pantallas del laboratorio accesibles con la cuenta ficticia invitada.
- No verificado con iPhone físico, OAuth real ni Gemini en esta rama. Una vista previa con protección o configuración limitada no reemplaza la prueba del propietario.
