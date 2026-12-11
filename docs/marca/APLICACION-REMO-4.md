# Aplicación Remo 4.0 · interfaz existente de fase 2

**Entrada única y laboratorio:** portada animada compartida por `/` y `/entrar`; Google directo, sesión válida a Cuenta, invitaciones y errores preservados. Texto «Ayúdanos a entrenar la IA de remo», marca en minúsculas y aviso de nombres externos retirado del tutorial y captura; se mantiene la instrucción de órdenes inventadas. Sin cambios de OAuth, datos, IA ni producción. Pruebas de navegador actualizadas; ejecución y verificación física pendientes. Reversión: revertir el commit de esta revisión.

Fuente: [Guía gráfica original Remo 4.0](remo-guia-grafica-4.0.pdf), 77 páginas, SHA-256 `19023e2799a51e8457914ad7b69a4640edfb1b865dd966551f937184771312e9`. Es la fuente visual vigente para este cambio. `GUIA-GRAFICA.pdf` es el documento histórico de norka; no se alteró. El original se incorporó el 5 de diciembre tras verificar su huella.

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

## Revisión en iPhone: acceso y Hoy

Las capturas muestran la entrada Remo en un despliegue temporal y, después de Google, el acceso antiguo y Hoy en `norka-kappa.vercel.app` (producción). El salto cruza dos orígenes: la cookie de verificación PKCE no viaja, y la pantalla antigua exige empezar de nuevo. La causa más probable es el retorno no autorizado del despliegue temporal; no se leyó la lista de Supabase. No se añade una redirección de códigos entre sitios ni se cambian las cookies.

Usar [la entrada estable de fase 2](https://norka-git-fase-2-neuralia1.vercel.app/entrar). Su origen de OAuth está fijado exactamente al alias y el propietario ya había confirmado su acceso. La misma rama conserva la configuración del laboratorio. La revisión incorpora la firma en Cuenta, agua en calma con el isotipo exacto en el vacío real de Hoy (§7.36 y §8.3) y quita el marco de foco solo al título no interactivo: mantiene el foco programático para anunciar la pantalla y el indicador de teclado en controles. El estado del mar calculado y la gestión de plazos no se simulan.

Validación aislada: 337/337, TypeScript y linter. El recorrido de marca comprueba retorno incompleto en Remo y una entrada con retorno simulado desde el botón real, sesión y navegación a Hoy y al laboratorio protegido. La aceptación final sigue siendo abrir el enlace estable en Safari/iPhone y verificar Google con una cuenta real. No se modifica Site URL, protección Vercel, datos, Gemini ni producción. Para revertir la vista previa, revertir los commits visuales en fase 2 sin reescribir su historia.

La captura offline sí volvió a sincronizar y la primera recarga mostró el respaldo de Remo. El recorrido completo sigue pendiente: la prueba falla en la segunda recarga sin contexto local, en la misma comprobación que falló al probar `79b78eb` sin la guía. No se cambia ni se da por aprobada la recuperación offline.

## Instalación en pantalla de inicio y cierre del laboratorio

- [Entrada de instalación](https://norka-git-fase-2-neuralia1.vercel.app/): abrir en Safari o Chrome, no en el visor interno de otra app. El nombre instalado es **Remo**, sin cambiar el logotipo «remo» ni los nombres internos.
- Safari recibe un PNG opaco de 180 × 180 y el título de app. Chrome recibe el manifiesto con modo independiente, iconos 192/512 y versión de 512 con margen contra recortes. Se generan desde el SVG vigente con `node scripts/iconos.mjs`.
- En el laboratorio, el comprobante de evaluación queda arriba con una acción para otra prueba; se distinguen los estados y el formato de fechas/montos es de Chile. No se cambia lo que se guarda ni se crean tareas reales. La métrica histórica conserva el denominador.
- Belén coincide con una cuenta autorizada del laboratorio. El acceso a la vista protegida por Vercel es independiente; no se cambia su protección.
- Verificación: arnés, metadatos e iconos de instalación en Chromium emulado, recorrido de envío con datos ficticios. Falta comprobar el inicio desde el icono físico en iPhone/Android y la primera entrada de Belén. No se fusiona `main`.

## Bienvenida y acceso al piloto

La portada abre con «Te damos la bienvenida», firma oficial y la adaptación corta «Con varios remos, avanzamos». El acceso con Google mantiene la frase ancla completa, el fondo noche y el tratamiento del proveedor (§7.24, §9.7, §10.8); se compacta el espacio vertical y se indica qué cuenta usar si existe una invitación. Se mantienen navegación, retorno OAuth, instalación y acceso a la muestra.

A petición del propietario, la cabecera extendida añade Horizonte a la izquierda de la palabra «remo». Es una excepción acotada a la composición de §7.16: usa las piezas originales, recurso reducido en espacios estrechos, y no cambia la cabecera recogida. En la cuenta de una persona invitada, el laboratorio tiene una tarjeta con ilustración geométrica y un botón lima prioritario. Es una excepción de color solicitada para este acceso de piloto, no una regla general para la app. No se modifica la lista de acceso, la protección Vercel, la simulación ni los datos. La familia y la salida siguen disponibles.

## Portada para compartir y movimiento de Horizonte

- La portada declara Open Graph con nombre Remo, descriptor e imagen JPEG de 1200 × 630 accesible sin iniciar sesión, según la guía 4.0, A.4. La tarjeta usa la firma horizontal y los SVG oficiales. Se regenera con `python scripts/imagen-compartir.py` (fontTools, Pillow e Inkscape); no contiene datos familiares.
- La portada usa el «Oleaje suave» del Anexo C y §8.4: tres capas con la fórmula y las velocidades de referencia, degradado violeta y cresta de 1,5 px. El bote oficial sigue la altura de la ola principal con inercia de 180 ms y escora máxima de ±3° alrededor de su cubierta. Comparte fase con el agua y nunca se reinicia de golpe. Se conservan las tres capas y sus tonos, orden y distancia de referencia. Se amplía el alto útil de la franja para que el frente oscuro no desaparezca en el fundido inferior. En esta portada, como adaptación solicitada, el aro lima queda como sol detrás de la vela y se desplaza apenas por paralaje, sin inclinarse con el casco. Se conservan las trayectorias y los colores del SVG oficial; el logotipo queda fijo. Se adapta el alto de la franja y la escala del isotipo al espacio de bienvenida; no simula carga ni progreso familiar. Se detiene fuera de vista o en segundo plano; usa un cuadro fijo con movimiento reducido, ahorro de datos detectado o sin JavaScript.
- La excepción propuesta en Vercel se limita al alias estable del piloto. No cambia la producción, la lista del laboratorio ni las protecciones de las otras vistas previas. Las familias siguen protegidas por sesión y membresía. En este alias, las altas nuevas requieren un correo verificado autorizado para el piloto o una invitación familiar vigente, y las cuentas existentes pueden entrar como antes.
- Comprobación reproducible: `REMO_QA_URL=https://norka-git-fase-2-neuralia1.vercel.app python tests/navegador/compartir-remo.py`. Verifica metadatos e imagen sin sesión, manifest, Apple touch icon y animación en Chromium con pausa, reducción de movimiento y respaldo sin JavaScript. WhatsApp físico, instalación física y la sesión real de Belén se comprueban por separado.
- Vuelta atrás: retirar primero la excepción de protección del alias antes de revertir la restricción de altas; después se pueden revertir los cambios visuales sin tocar datos ni producción.


**4-dic-2026 · L-5 parcial y entrada §9.7.** Motor de agrupación por versión/modelo y panel privado por cuenta y familia (últimas 30 órdenes), diferencias por habilidad, fidelidad y esfuerzo; añade registro de tipo, recurrencia y clasificación de pago. Sin inferir origen, gravedad o nivel si faltan datos. Entrada con secuencia casco/horizonte/vela y letras/acentos, reducción de movimiento y oleaje posterior; compactación de escritorio sin recortar contenido. Sin cambios de prompt, Gemini, BD o main. Pendiente CI, navegador físico, métricas de gravedad/tiempo/origen y experimento L-6. Reversión: revertir este commit.
