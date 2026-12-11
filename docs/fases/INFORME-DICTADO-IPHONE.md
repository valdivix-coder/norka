# Informe · dictado en iPhone (7-dic-2026)

## Lo que observó la propietaria (remo v1.1, PWA instalada en iPhone)
- Al mantener presionado: aparece el temporizador y «Escuchando…», pero la onda sale **plana** y **no se transcribe nada**. Al soltar: «No se pudo terminar el dictado».
- El micrófono se activa recién al aceptar el permiso y no registra.
- No hay vibración.

## Causa (diagnóstico)
1. **Dos consumidores del micrófono (causa principal, introducida en v1.1).** Para dibujar la onda en Safari, v1.1 abría un segundo acceso al micrófono (`getUserMedia`) mientras el reconocimiento de voz del sistema (`webkitSpeechRecognition`) ya lo usaba. En iPhone el micrófono tiene un solo dueño a la vez: el segundo acceso deja **a ambos sin audio**. Por eso la onda sale plana y el reconocimiento termina sin texto. En el iPhone emulado de escritorio no se reproducía, porque Chromium sí comparte el micrófono.
2. **Doble permiso.** El segundo acceso agregaba un segundo aviso de permiso a mitad del gesto. Mientras el aviso está abierto, el gesto se pierde y no se registra nada.
3. **Vibración.** Safari en iPhone no tiene una API de vibración. La alternativa que usa remo (un interruptor nativo, solo en iOS 18 o posterior) exige una «activación» de la persona. En pantallas táctiles, el momento de **apoyar** el dedo no cuenta como activación para WebKit; el de **levantarlo** sí. Por eso la vibración al empezar no ocurre. La de soltar podría ocurrir en iOS 18 o posterior (NO VERIFICADO). Como alternativa, una app instalada como paquete nativo podría usar la vibración del sistema; queda fuera de este alcance.
4. **Posible límite de iOS en la app instalada (NO VERIFICADO).** Hay reportes de que el reconocimiento de voz de Safari no funciona, o funciona distinto, cuando la web está instalada en la pantalla de inicio (modo app). Para separarlo, la prueba física compara **Safari** con la **app instalada**, y ahora la pantalla muestra el **código del error** (por ejemplo `service-not-allowed`).

## Corrección (remo v1.2)
- **Un solo consumidor del micrófono:** el reconocimiento del sistema usa el micrófono en exclusiva. Solo se mide amplitud si el navegador permite entregarle la **misma** pista (Chrome de escritorio). Se eliminó el segundo acceso.
- **Onda en iPhone:** se mueve con la **voz reconocida**. Cada palabra que llega levanta barras, y la onda avanza siempre hacia la izquierda. No es una amplitud inventada: depende de que el reconocimiento escuche.
- **Mensajes por causa**, con el código entre paréntesis:
  - permiso (`not-allowed`);
  - modo no permitido (`service-not-allowed`);
  - sin voz (`no-speech`);
  - micrófono ocupado (`audio-capture`);
  - sin red (`network`);
  - sin texto (`sin-texto`);
  - no alcanzó a iniciar (`sin-inicio`).
- Se mantiene una sola sesión de reconocimiento a la vez, y el cierre suave en el tutorial.

## Evidencia
- Pruebas del proyecto 413/413, incluida la de códigos de error.
- iPhone 13 emulado: con dos resultados parciales simulados, la onda muestra barras al llegar cada palabra (33 barras en 2 s), cancelar no agrega texto y soltar agrega «pagar el furgón el jueves».
- NO VERIFICADO en tu iPhone real: es justamente lo que mide la prueba física F2.

## Si en el iPhone sigue sin transcribir
- **Funciona en Safari pero no en la app instalada:** es un límite de iOS para apps instaladas. Usa remo desde Safari para dictar, o el **micrófono del teclado** del iPhone (siempre funciona dentro del campo de texto). Más adelante, una app nativa resolvería esto.
- **No funciona tampoco en Safari:** envía el código que aparece entre paréntesis. Lo más común es que falten permisos: Ajustes › Safari › Micrófono = Permitir, y Ajustes › General › Teclado › Dictado activado.

## Actualización v1.3 (7-dic-2026)

**Grabadora de un toque.** Un toque graba y otro toque envía; la ✕ descarta. Como el toque es un «click», cuenta como activación del usuario en iPhone, así que la vibración (iOS 18+, interruptor nativo) y el tono de la guía §9.6 pueden ocurrir al iniciar y al terminar. Con el iPhone en silencio, el tono no suena: es el comportamiento del sistema.

**«Interpretar» sin red.** Antes mostraba la pantalla genérica de Next.js en inglés. Causa: la acción de servidor lanza una excepción sin red y no había un manejador de errores. Ahora hay:
- una franja «Sin conexión»;
- un mensaje que conserva el texto;
- pantallas de error propias (`src/app/error.tsx` y `global-error.tsx`), según la guía §7.36.
