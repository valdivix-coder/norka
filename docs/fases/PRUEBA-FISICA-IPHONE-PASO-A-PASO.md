# Prueba física en iPhone · paso a paso (hito 2.4)

Para la propietaria. Duración aproximada: 25 minutos. Usa **solo frases inventadas** y **no pulses «Interpretar» con red** durante esta prueba (consumiría Gemini). La única excepción es el extra de F4, en modo avión: sin red la orden no sale del teléfono. Esta prueba es la única condición pendiente del hito 2.4. Si los 8 controles salen bien, el avance acreditado pasa de 15 % a **19 %**.

Versión que se prueba: **remo v1.5 · 7 dic 2026** (fase-2: grabadora «mensaje de audio» de un toque con transición suave y arreglo de «Interpretar» sin red). Si en la portada o en la cuenta ves una versión anterior (v1.0 a v1.4), no tienes la versión nueva: cierra la app y vuelve a abrirla (o borra la app de inicio y vuelve a agregarla).

## Estado al 7 dic 2026 (tercera ronda: iPhone 13, app instalada)

| Control | Estado | Qué falta |
|---|---|---|
| F1 · Captura escrita | **OK** | — |
| F2 · Dictado | **OK** en v1.4: toque para grabar y toque para enviar; transcribe, la onda se mueve, hay sonido y la transición es fluida | Vibración: **no se sintió** (no es requisito, §9.5). v1.5 cambia la técnica; anota si ahora vibra. |
| F3 · Descartar | **OK** | En v1.5 la ✕ pasa a ser un **basurero**. |
| F4 · Guardar sin conexión | **OK** | — |
| F5 · Recargar sin red | **OK** | — |
| F6 · Reconectar sin duplicados | **OK** | — |
| F7 · VoiceOver | **Pendiente**: único control que falta | Pasos detallados abajo. |
| F8 · Texto 200 % y temas | **OK** | — |

Resultados según lo informado por la propietaria. El hito 2.4 se acredita cuando F7 esté OK; entonces el avance pasa de 15 % a **19 %**.

**F7 paso a paso (10 minutos):**
1. Actívalo con «Oye Siri, activa VoiceOver», o en Ajustes › Accesibilidad › VoiceOver.
2. Con VoiceOver, **un toque** lee un elemento, **doble toque** lo activa, y **deslizar a la derecha o a la izquierda** pasa al siguiente o al anterior. Para desplazarte, usa tres dedos hacia arriba o hacia abajo.
3. Abre remo, entra a la familia de prueba y desliza a la derecha varias veces. Cada botón debe decir un nombre que se entienda (por ejemplo «Capturar», «Buscar» o «Avisos»), en un orden lógico de arriba hacia abajo.
4. Escribe y guarda una captura sin usar gestos: llega a «Capturar», doble toque, doble toque en el campo, escribe «Prueba voz inventada», llega a «Guardar» y doble toque. Debe anunciarse el guardado.
5. Laboratorio: llega a «Capturar por voz» y haz doble toque. Debe anunciar «Enviar dictado» y «Descartar grabación». Haz doble toque en «Descartar grabación».
6. Desactívalo con «Oye Siri, desactiva VoiceOver».
7. Anota «F7 OK», o el nombre de cada botón que se leyó mal o no se pudo alcanzar.

**Fallo encontrado en F4 y corregido (v1.3).** En modo avión, «Interpretar» llamaba al servidor sin red; la llamada lanzaba un error que nadie atrapaba y Next.js mostraba su pantalla genérica en inglés («This page couldn't load»). Ahora: (1) sin red aparece la franja «Sin conexión · puedes dictar y escribir; para interpretar se necesita red» (guía §7.36); (2) si tocas «Interpretar» sin red, el texto queda intacto y aparece «Sin conexión. Tu orden quedó escrita aquí; cuando vuelva la red, toca Interpretar.»; (3) si cualquier otra pantalla fallara, remo muestra su propia pantalla de error (tarjeta con aviso, «Reintentar» e «Ir al inicio»), nunca la de Next.js. Evidencia: `tests/navegador/cierre-remo.py` toca «Interpretar» sin red y comprueba el mensaje y el texto.

## 0. Preparación (5 minutos)

1. Ten a mano un cronómetro (la app Reloj del iPhone) y una nota para anotar.
2. Abre **Safari** y entra a: **https://norka-git-fase-2-neuralia1.vercel.app/entrar**
3. Entra con Google con tu cuenta habitual.
4. Comprueba al final de la portada o en tu cuenta: debe decir **remo v1.5 · 7 dic 2026**.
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
**En la familia de prueba (no en el laboratorio)**, espera el aviso «Captura sin conexión preparada». Activa **modo avión** y apaga el Wi-Fi. Captura «Revisar la bicicleta inventada» y guarda. Debe aparecer un recibo local y una captura pendiente. Extra (v1.3): abre el laboratorio aún en modo avión, dicta o escribe y toca «Interpretar»: debe aparecer el mensaje «Sin conexión. Tu orden quedó escrita aquí…» y **no** la pantalla en inglés.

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
Revisión: remo v1.5 · 7 dic 2026 · Fecha: ___ · iPhone ___ / iOS ___ · PWA o Safari: ___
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
