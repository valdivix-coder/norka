# Aceptación física del hito transversal L2.4 · iPhone y accesibilidad

7-dic-2026. Ejecutar solo sobre una revisión identificada del PR #10 disponible en un entorno de prueba autorizado; no confundir el alias de fase-2 con una revisión aún no integrada. Antes de comenzar, registrar SHA/despliegue, fecha, modelo de teléfono, iOS, Safari o PWA, y si se trata de un entorno sintético. Si no está disponible la revisión exacta, parar y registrar NO VERIFICADO. No fusionar ni cambiar protecciones para hacer la prueba. No usar información familiar real ni enviar nuevas consultas Gemini en esta aceptación. El laboratorio de voz se comprueba con frases inventadas sin pulsar Interpretar; las interpretaciones sintéticas son responsabilidad de CI.

## Recorrido breve (8 controles; todos requeridos para este protocolo)
| ID | Acción | Resultado esperado |
|---|---|---|
| F1 | Abrir captura escrita en familia de prueba; guardar texto ficticio | Aparece recibo y una sola fila; conservar original |
| F2 | Presionar micrófono, dictar frase ficticia de 5 s, soltar | Transcripción visible, editable; distinguir estado del reconocimiento. No almacenar audio adicional |
| F3 | Presionar y deslizar para cancelar | No se añade texto ni se crea una fila |
| F4 | Esperar unos 15 segundos en Hoy, sin aviso de que la captura sin conexión no se pudo preparar, activar modo avión y apagar Wi-Fi; guardar texto | Recibo local explícito y una captura pendiente |
| F5 | Recargar dos veces sin red | Pantalla pública de emergencia, conserva captura guardada; no afirmar conservación de texto no guardado |
| F6 | Volver a conectar y regresar a familia; recargar | Exactamente una fila por captura, no duplicados. Si falta destino, adopción explícita antes de enviar |
| F7 | Activar VoiceOver: recorrer encabezados, campo, botones de captura, estado y confirmación; usar doble toque o teclado alternativo | Nombres comprensibles, orden lógico, foco visible/estado anunciado, salida utilizable sin gesto de arrastre obligatorio |
| F8 | Aumentar tamaño de texto/zoom a 200%, comprobar claro y oscuro si están disponibles | No pierde controles ni contenido, no obliga a desplazamiento horizontal de toda la página, permite completar las mismas acciones |

En F1 y F2 medir segundos reales por separado. Texto: abrir con sesión válida hasta recibo servidor, meta §12 ≤5 s; voz: presionar, dictar 5 s y hasta guardado servidor ≤8 s si se realiza captura manual, no contar el fin de dictado como guardado. Si no se mide el intervalo completo, poner no medido. Web Speech puede depender de servicio externo; no afirmar voz offline. Repetir en Safari y PWA si ambas se usan, registrar diferencias. No usar screenshots con nombres familiares, tokens o texto privado. Limpiar solo las capturas sintéticas propias mediante los controles habituales; no tocar registros ajenos.

## Registro de devolución (copiar y rellenar)
Revisión: ___ · Fecha: ___ · iPhone/iOS: ___ · Safari/PWA: ___
F1 ___; F2 ___; F3 ___; F4 ___; F5 ___; F6 ___; F7 ___; F8 ___ (OK / FALLO / NO PROBADO).
Texto ___ s; voz ___ s; observaciones ___.
Una falla se documenta y corrige, sin cambiar el criterio. No afirmar que la aceptación física se realizó con la aprobación histórica de 2.3. Este protocolo complementa, no sustituye, los requisitos completos del plan transversal, el examen oficial ni la aprobación de fase 2.


## Ajuste 7-dic: grabadora estilo mensajería (si se integra antes de la prueba)
- F2: el botón del micrófono está a la derecha. Al mantenerlo presionado debe sentirse una vibración breve (iPhone con iOS 18 o posterior), el botón late y la onda avanza hacia la izquierda siguiendo tu voz. Soltar termina con otra vibración.
- F3: deslizar **a la izquierda** (≥ 96 px). Al cruzar el umbral, vibra y aparece «Suelta para cancelar»; soltar no agrega texto.
- Anota también: si la onda no aparece (indica «Escuchando…» sin barras), si Safari pidió el micrófono una o dos veces y si apareció el aviso «Se volvió a cargar la página…». Con esos tres datos se decide si el medidor queda activo en iPhone.


## Ajuste 7-dic (v1.2)
F2 se hace en Safari y en la app instalada, y se registra el código de error si aparece. La onda en iPhone sigue a la voz reconocida; la amplitud solo se mide donde el navegador comparte la pista. La vibración en iPhone no es requisito (§9.5: solo si la plataforma lo permite). Detalle en INFORME-DICTADO-IPHONE.md.

## Ajuste 7-dic (v1.3)
- F1–F3 OK según la propietaria; F2 y F3 se hicieron en v1.2.
- F2 y F3 se repasan en v1.3:
  - F2: tocar para grabar y tocar el avión de papel para enviar.
  - F3: descartar con la ✕, que reemplaza deslizar a la izquierda.
- F4 se rehace como captura de la familia en modo avión. Como extra, se comprueba que «Interpretar» sin red muestre el mensaje propio y no la pantalla de Next.js.

## Cierre 7-dic (v1.7)
F1–F8 OK según la propietaria (iPhone 13, app instalada, incluido VoiceOver). Hito 2.4 acreditado; ver MATRIZ-30-HITOS.md.
