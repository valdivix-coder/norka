# Prueba física en iPhone · paso a paso (hito 2.4)

**9-dic-2026 · A1, voz física recibida y expediente de cierre consolidado.** Tres imágenes aportadas por la propietaria muestran «Medición: + → guardado»: 8,0 / 6,3 / 5,1 s, en orden de envío; mediana 6,3 s, dentro de la meta <=8 s. Se conservan todos los intentos sin copiar imágenes, nombres, textos dictados ni avatares. La duración individual del habla (aproximadamente 5 s en el protocolo) y la versión exacta no son verificables solo por las imágenes del recibo; no se inventan. Compatible con MEDICION-2-9 v2.1; piloto comprobado feac9c1 (remo 1.14), gru1. No pedir otra tanda física por defecto: las modalidades de texto y voz ya tienen evidencia y el teclado fue confirmado. Texto de segundo plano, segunda tanda: mediana 5,2 s, aceptación expresa de la propietaria conservada como excepción individual, sin cambiar la meta histórica <=5 s. T-frío: mediana informativa 7,5 s. El primer intento sin línea de medición sigue registrado como dato ausente, sin sustitución.

Revisión de cambios de Claude: feac9c1 y 6dea961 en fase-2; dictado compartido useDictado, + abre hoja, micrófono inicia, avión envía, basurero cancela, sin mantener presionado. No se reinicia el cronómetro al enviar: los controles de la grabadora tienen etiquetas distintas de Capturar; el origen voz llega al recibo. CI feac9c1: arnés 48412619988 success y recorrido 48412620007 success. MEDICION-2-9 actualizado por Claude a v2.1. La documentación de auditoría V7.8.2 encontrada en otra rama es del 28-nov y no constituye dictamen del examen V6 del 9-dic. No se encontró una respuesta nueva a S-1 sobre el run 48411639223 en las ramas Claude revisadas.

A2 NO acreditado: el examen V6 ya fue autorizado y ejecutado; 47/50 válidas, 44 principales normalizadas, camposInventados=1 automático pendiente de revisión, parada timeout en caso 48; no repetirlo. Se incorpora sin pérdida el informe de ejecutor/examen-oficial-v6 a esta rama basada en fase-2 vigente, conservando los cambios de audio. Bloqueo restante: dictamen del auditor sobre la alerta y la cobertura incompleta de V6, consolidación de A1 (incluida aceptación expresa de texto y condiciones de voz), acta A3 revisada y luego aprobación de fase 2. No corresponde pedir nuevas autorizaciones de V6 ni nuevas pruebas físicas sin un motivo concreto del auditor. Avance acreditado 19 %; hito 2.5 llevaría a 23 % cuando se cierre íntegramente. Solo documentación: no Gemini, cambios de código, migraciones ni producción. Vuelta atrás: revertir esta adenda, preservando originales y solicitud oficial intacta.


Para la propietaria. Duración aproximada: 25 minutos. Usa **solo frases inventadas** y **no pulses «Interpretar» con red** durante esta prueba (consumiría Gemini). La única excepción es el extra de F4, en modo avión: sin red la orden no sale del teléfono. Esta prueba es la única condición pendiente del hito 2.4. Si los 8 controles salen bien, el avance acreditado pasa de 15 % a **19 %**.

Versión que se prueba: **remo v1.7 · 7 dic 2026** (fase-2: grabadora «mensaje de audio» de un toque con transición suave y arreglo de «Interpretar» sin red). Si en la portada o en la cuenta ves una versión anterior (v1.0 a v1.6), no tienes la versión nueva: cierra la app y vuelve a abrirla (o borra la app de inicio y vuelve a agregarla).

## Estado al 7 dic 2026 (cuarta ronda: **8 de 8 controles OK**)

| Control | Estado |
|---|---|
| F1 · Captura escrita | **OK** |
| F2 · Dictado | **OK** (sonido sí; la vibración no se sintió en el iPhone 13, no es requisito §9.5) |
| F3 · Descartar | **OK** |
| F4 · Guardar sin conexión | **OK** |
| F5 · Recargar sin red | **OK** |
| F6 · Reconectar sin duplicados | **OK** |
| F7 · VoiceOver | **OK** (informado por la propietaria) |
| F8 · Texto 200 % y temas | **OK** |

Resultados según lo informado por la propietaria, iPhone 13, app instalada, versiones v1.2 a v1.6. **Hito 2.4 acreditado: el avance pasa de 15 % a 19 % (5/30).** No se anotaron los tiempos exactos de F1 y F2 (§12: ≤ 5 s y ≤ 8 s); se aceptan como OK por el informe de la propietaria. En v1.7 se amplió la pantalla de emergencia al laboratorio; basta una comprobación de 1 minuto de F5 en esa versión.

**Observación posterior (captura de Safari sin conexión).** Al actualizar sin red, Safari mostró su propia pantalla («Safari no puede abrir la página porque tu iPhone no está conectado a Internet»). Causas: (1) el service worker solo atendía `/`, `/entrar`, `/cuenta` y `/familia/…`: **corregido en v1.7**, que incluye `/laboratorio` y `/laboratorio/<familia>`; (2) si remo se abre desde un enlace dentro de otra aplicación (WhatsApp, correo), iOS abre una vista de Safari sin service worker y la pantalla es la de Safari: **no se puede cambiar desde remo**. NO VERIFICADO en el iPhone real: sin red, usa la app instalada.

**Fallo encontrado en F4 y corregido (v1.3).** En modo avión, «Interpretar» llamaba al servidor sin red; la llamada lanzaba un error que nadie atrapaba y Next.js mostraba su pantalla genérica en inglés («This page couldn't load»). Ahora: (1) sin red aparece la franja «Sin conexión · puedes dictar y escribir; para interpretar se necesita red» (guía §7.36); (2) si tocas «Interpretar» sin red, el texto queda intacto y aparece «Sin conexión. Tu orden quedó escrita aquí; cuando vuelva la red, toca Interpretar.»; (3) si cualquier otra pantalla fallara, remo muestra su propia pantalla de error (tarjeta con aviso, «Reintentar» e «Ir al inicio»), nunca la de Next.js. Evidencia: `tests/navegador/cierre-remo.py` toca «Interpretar» sin red y comprueba el mensaje y el texto.

## 0. Preparación (5 minutos)

1. Ten a mano un cronómetro (la app Reloj del iPhone) y una nota para anotar.
2. Abre **Safari** y entra a: **https://norka-git-fase-2-neuralia1.vercel.app/entrar**
3. Entra con Google con tu cuenta habitual.
4. Comprueba al final de la portada o en tu cuenta: debe decir **remo v1.7 · 7 dic 2026**.
5. **Agregar a inicio (PWA):** toca el botón **Compartir** (cuadrado con flecha) → **Agregar a inicio** → **Agregar**. Desde ahora abre remo con el ícono nuevo (en F2 se compara con Safari).
6. Abre remo desde el ícono. Si te pide entrar de nuevo, entra con Google (la app instalada guarda su propia sesión).
7. **Familia de prueba:** para no dejar capturas inventadas en tu familia real, usa una familia de prueba. Si no tienes, créala desde tu **Cuenta › Crear familia** con el nombre «Prueba». Los controles F1, F4 y F6 se hacen ahí. Al terminar puedes descartar esas capturas con «Deshacer» o «Editar».
8. Revisa en Ajustes del iPhone › Sonidos y vibraciones que la **vibración del sistema** esté activada (si no, no sentirás la vibración).

## 1. Controles (anota OK, FALLO o NO PROBADO)

**F1 · Captura escrita y tiempo (§12: ≤ 5 s).**
En la familia de prueba, toca **Capturar**, escribe «Comprar pan inventado» y guarda. Mide con el cronómetro **desde que tocas abrir hasta que aparece el recibo** («guardado»). Debe aparecer una sola captura con tu texto original.

**F2 · Dictado (§12: ≤ 8 s). Hazlo dos veces: primero en Safari y después en la app instalada.**
Antes: en Ajustes › Safari › Micrófono elige «Permitir», y en Ajustes › General › Teclado deja **Dictado** activado. Abre el Laboratorio (Cuenta › Entrar al laboratorio) y elige la familia.
- La primera vez, Safari pide permiso para el reconocimiento de voz: acéptalo y vuelve a intentar. Desde v1.2 se pide **un solo** permiso.
- **Toca una vez** el micrófono (a la derecha). Debes sentir una **vibración corta** (iPhone con iOS 18 o posterior, vibración del sistema activada) y oír un tono breve que sube; el botón se **tiñe de violeta desde el centro** (sin moverse de su lugar), el micrófono gira hacia el **avión de papel**, late suavemente y corre el tiempo «0:01, 0:02…».
- Di una frase inventada de unos 5 segundos (por ejemplo «el jueves hay que pagar el furgón y comprar la colación del viernes»). No hace falta mantener el dedo.
- Mientras hablas, el texto aparece en el campo y **la onda se mueve con cada palabra**, avanzando hacia la izquierda.
- **Toca el avión de papel**: vibración y tono que baja; el botón vuelve al micrófono verde y el texto queda en el campo para editarlo.
- Mide desde el primer toque hasta que el texto queda en el campo.
- Si aparece un mensaje de error, **copia el código entre paréntesis** (por ejemplo «(service-not-allowed)»).
- Vibración y sonido: anota si los sientes y oyes. Con el iPhone en silencio (interruptor lateral) el tono no suena; es normal. No son requisito para aprobar (guía §9.5: siempre van junto a una señal visual).

**F3 · Descartar una grabación.**
Toca el micrófono, habla algo y toca el **basurero** que aparece a la izquierda de la onda. No debe agregarse texto y el botón vuelve al micrófono.

**F4 · Guardar sin conexión.**
**En la familia de prueba (no en el laboratorio)**, espera unos 15 segundos en Hoy, sin aviso de que la captura sin conexión no se pudo preparar. Activa **modo avión** y apaga el Wi-Fi. Captura «Revisar la bicicleta inventada» y guarda. Debe aparecer un recibo local y una captura pendiente. Extra (v1.3): abre el laboratorio aún en modo avión, dicta o escribe y toca «Interpretar»: debe aparecer el mensaje «Sin conexión. Tu orden quedó escrita aquí…» y **no** la pantalla en inglés.

**F5 · Recargar sin red.**
Sin red, cierra y vuelve a abrir la app (o recarga) **dos veces**. Debe verse la pantalla de emergencia de remo y la captura guardada debe seguir.

**F6 · Volver a conectar sin duplicados.**
Desactiva el modo avión, vuelve a la familia y recarga. Debe haber **exactamente una** captura «Revisar la bicicleta inventada».

**F7 · VoiceOver.**
Ajustes › Accesibilidad › VoiceOver (o pide a Siri «activa VoiceOver»). Recorre la pantalla de captura y del laboratorio: los botones deben decir nombres comprensibles («Capturar por voz», «Interpretar», etc.) en un orden lógico. Con doble toque debes poder escribir y guardar una captura **sin usar el gesto de arrastre**. Desactiva VoiceOver al terminar.

**F8 · Texto al 200 % y temas.**
Ajustes › Pantalla y brillo › Tamaño del texto al máximo (o Accesibilidad › Texto más grande). Revisa la captura y el laboratorio: no deben perderse botones ni obligar a desplazar la pantalla de lado. Prueba modo claro y oscuro. Vuelve el texto a su tamaño normal.

## 2. Devolución (copia, completa y envíame)

```
Revisión: remo v1.7 · 7 dic 2026 · Fecha: ___ · iPhone ___ / iOS ___ · PWA o Safari: ___
F1 OK · F2 ___ (repaso v1.3) · F3 ___ (✕) · F4 ___ · F5 ___ · F6 ___ · F7 ___ · F8 ___
Texto ___ s · Voz ___ s
Dictado en Safari: transcribe sí/no · código de error ___
Dictado en app instalada: transcribe sí/no · código de error ___
Onda se mueve con la voz: sí/no · Vibración al tocar: sí/no · Tono: sí/no · Interpretar sin red muestra mensaje: sí/no · Aviso de recarga: sí/no
Observaciones: ___
```

Si un control falla, no repitas los demás: anota el fallo y lo corregimos; después repites solo ese control. No hace falta repetir pruebas que CI ya cubre (duplicados tras recarga, sincronización).

## 3. Después de la prueba: piloto L-6 (tú y Belén)

Para que el nivel de comprensión se pueda calcular se necesitan **30 órdenes evaluadas por versión**. Hoy hay 7. Cada una de ustedes:

1. Entra al Laboratorio, escribe o dicta una orden **inventada** pero realista (pagos, colegio, salud, compras, propuestas a otra persona, fechas y horas).
2. Pulsa **Interpretar** (esto sí usa Gemini, dentro del plan gratuito ya aprobado para el laboratorio).
3. Revisa cada propuesta: corrige lo que esté mal, o **Confirmar las N** si todo está bien.
4. Responde **¿Entendió bien?**, **¿Faltó alguna acción?** y, si hubo cambios, **¿Viste algún error grave?**. Escribe un comentario solo si aporta.
5. **Enviar evaluación**.

Meta: 15 a 20 órdenes cada una en una o dos semanas. Varía el tipo de orden; no repitas la misma frase.
