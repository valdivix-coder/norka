# Prueba física en iPhone · paso a paso (hito 2.4)

Para la propietaria. Duración aproximada: 25 minutos. Usa **solo frases inventadas** y **no pulses «Interpretar»** durante esta prueba (no consume Gemini y no es parte del control). Esta prueba es la única condición pendiente del hito 2.4. Si los 8 controles salen bien, el avance acreditado pasa de 15 % a **19 %**.

Versión que se prueba: **remo v1.2 · 7 dic 2026** (fase-2, revisión que contiene la grabadora nueva). Si en la portada o en la cuenta ves una versión anterior (v1.0 o v1.1), no tienes la versión nueva: cierra la app y vuelve a abrirla (o borra la app de inicio y vuelve a agregarla).

## 0. Preparación (5 minutos)

1. Ten a mano un cronómetro (la app Reloj del iPhone) y una nota para anotar.
2. Abre **Safari** y entra a: **https://norka-git-fase-2-neuralia1.vercel.app/entrar**
3. Entra con Google con tu cuenta habitual.
4. Comprueba al final de la portada o en tu cuenta: debe decir **remo v1.2 · 7 dic 2026**.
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
- **Mantén presionado** el micrófono, que está a la derecha: el botón **late** y corre el tiempo «0:01, 0:02…».
- Di una frase inventada de unos 5 segundos (por ejemplo «el jueves hay que pagar el furgón y comprar la colación del viernes»).
- Mientras hablas, el texto aparece en el campo y **la onda se mueve con cada palabra** que remo reconoce, avanzando hacia la izquierda.
- **Suelta**: el texto queda en el campo y lo puedes editar.
- Mide desde que presionas hasta que el texto queda en el campo.
- Si aparece un mensaje de error, **copia el código entre paréntesis** (por ejemplo «(service-not-allowed)»).
- Vibración: en iPhone solo puede ocurrir **al soltar** y solo con iOS 18 o posterior. Anota si la sientes; no es requisito para aprobar.

**F3 · Cancelar deslizando a la izquierda.**
Mantén presionado el micrófono, habla algo y, **sin soltar, desliza el dedo hacia la izquierda**. Al pasar el umbral debe **vibrar** y aparecer «**Suelta para cancelar**». Suelta: no debe agregarse texto. Prueba también arrepentirte: desliza a la izquierda, vuelve hacia la derecha y suelta: en ese caso sí se guarda.

**F4 · Guardar sin conexión.**
En la familia, espera el aviso «Captura sin conexión preparada». Activa **modo avión** y apaga el Wi-Fi. Captura «Revisar la bicicleta inventada» y guarda. Debe aparecer un recibo local y una captura pendiente.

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
Revisión: remo v1.2 · 7 dic 2026 · Fecha: ___ · iPhone ___ / iOS ___ · PWA o Safari: ___
F1 ___ · F2 ___ · F3 ___ · F4 ___ · F5 ___ · F6 ___ · F7 ___ · F8 ___
Texto ___ s · Voz ___ s
Dictado en Safari: transcribe sí/no · código de error ___
Dictado en app instalada: transcribe sí/no · código de error ___
Onda se mueve con la voz: sí/no · Vibración al soltar: sí/no · Aviso de recarga: sí/no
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
