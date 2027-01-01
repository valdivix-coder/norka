# Fase 4 · Reparto

## 25-dic-2026 UTC · 4.8 · Propuestas sin conflicto · publicada

La propietaria pidió «continúa con las tareas que consideres más estratégicas», un mapa nuevo del trabajo y qué falta para cerrar la fase 4.

- **4.8.** Al «Ajustar» ya no hay texto libre; lo declinado descansa 30 días; el «no» habla de la tarea y no de la persona; la sugerencia no propone lo que sobrecargaría a la otra persona. Reglas, pruebas adaptadas y evidencia: [DECISION-4-8](DECISION-4-8-PROPUESTAS-SIN-CONFLICTO.md).
- **Mapa.** Una sola lista de fases: 4.8 entra en la fase 4 y el cierre del mes en dos bloques, C0–C2 y C3–C6. Nada se renumera. 36 de 91 tareas. Ver [PLAN-ESTRATEGICO](../PLAN-ESTRATEGICO.md) §3.
- **Evidencia.** Arnés local 1367/1367; 50 verificaciones SQL en PostgreSQL local; `avisos.py`, `equilibrio.py`, `resolver.py` y `familia-gestion.py`.
- **Publicada** en `4238930` (`fase-4` y `main`, Vercel `dpl_3bYgiCGa6cEbb554Uv56MoC25eGj`), con arnés, recorrido y SQL en verde sobre esa versión. Después se aplicó `0033` en la base real; `0033_despues.sql` pasa y las dos funciones son idénticas a las del archivo. Autorización: «Sí, autorizo publicar la 4.8 y aplicar el cambio en la base».
- **Límites.** El 43 % no cambia. NO VERIFICADO en dos teléfonos reales.
- **De paso.** La limpieza diaria de avisos antiguos corrió bien el 25-dic a las 08:20 UTC.

**Falta para la fase 4:** prueba 4.7 con 5 personas; aviso de una respuesta entre dos teléfonos; «apruebo la fase 4». Vuelta atrás: `git revert`.

## 23-dic-2026 UTC · 4.5 y 4.6 · Equilibrio y sugerencia de traspaso

4.4 quedó publicada en `d63f536` (`fase-4` y `main`, Vercel `dpl_QyHwjtywi683XkQVs4pWo3M5RKHZ`). La propietaria autorizó 4.5 y seguir con la siguiente: «Si, avanza y haz el mejor trabajo posible. Cuando termines, y si lo consideras pertinente, puedes seguir avanzando con la siguiente tarea contemplada en la planificación estratégica».

- **4.5.** Equilibrio muestra el reparto, lo acordado, el aporte de apoyos, el desglose por ámbito y por persona a cargo y las responsabilidades sin titular, con «Elegir titular».
- **4.6.** Fuera del margen, una sola sugerencia de traspaso con «Proponer» y «Ahora no». Nunca cambia el titular.
- **Reglas y decisiones:** [DECISION-4-5-4-6-EQUILIBRIO](DECISION-4-5-4-6-EQUILIBRIO.md). Sin migraciones ni cambios en la base real.

**Evidencia.** `equilibrio.test.ts`, 21 pruebas; arnés local 1330/1330. `equilibrio.py`: familias de 1, 2, 3 y 6 integrantes con capturas, axe 0 en claro y oscuro a 360 px, proponer, deshacer, sin conexión, reintento y salida de la pantalla.

**Publicada** en `f2bb153` (`fase-4` y `main`, Vercel `dpl_cYMhFvuAhvNTHQhgC53RJf8TFA3d`); arnés y recorrido en verde.

**«Cambiar lo acordado».** Construida en `claude/4-5-acuerdo`: `acuerdo.test.ts`, 6 pruebas; `0029_prueba.sql` y las 42 verificaciones SQL en PostgreSQL local; recorrido en `equilibrio.py`. El recorrido completo superó los 15 minutos y se cortó en el último guion, sin fallas; el límite sube a 25 y no se quita ninguna prueba. 0029 aplicada en la base real con autorización escrita (`20261223160159`) y publicada en `89ad1ed` (`fase-4` y `main`), con arnés, recorrido y SQL en verde sobre esa versión. NO VERIFICADO: el uso entre dos teléfonos reales; se comprueba proponiendo un cambio y respondiéndolo desde el otro.

**4.7:** guion, planilla e imagen entregados (`docs/fases/DECISION-4-7-PRUEBA-EQUILIBRIO.md`). La prueba con cinco personas NO está hecha. Se retira de todas las pantallas el mensaje «Captura sin conexión preparada.»; queda solo el aviso de falla.

La prueba pasa a formato autoaplicable: PDF por WhatsApp y respuesta en audio.

**Titular sugerido en plantillas (§7.1).** Publicado en `a9dfa52` (`fase-4` y `main`), Vercel `dpl_5BwftV53EbExxuGn1qhmVavEwton`. Las demoras del recorrido venían del servidor de pruebas; ver `docs/fases/DECISION-4-7-B-TITULAR-SUGERIDO.md`.

**«Cambiar lo acordado», nuevo diseño.** Publicado en `be2f4b7` (`fase-4` y `main`). La propietaria lo vio antiguo en su teléfono. Ahora es una sola barra con el color de cada persona: se arrastra de 5 en 5, se usan las flechas o se escribe el número. Se retiran los botones − y +. En la cabecera, el logotipo y el título ya no se superponen al bajar. Pruebas: `acuerdo.test.ts` y `equilibrio.py`. Sin cambios en la base. Vuelta atrás: `git revert`.

**Color de cada persona y barra de «Cambiar lo acordado».** Publicado en `f1332ff` (Vercel `dpl_34qV9HpfVwG3UbQxkgKMQKZ9Tmwm`); los colores libres se retiraron después, ver abajo. Pedido de la propietaria: «los colores que deben haber para cada persona son los colores que cada persona eligió», más una rosa cromática y una barra «más moderna» que avance de 5 % con señal háptica. Tu perfil deja elegir color: ocho sugeridos y un círculo «+» con rueda, brillo y código de 000000 a FFFFFF; también al editar una persona a cargo. El texto y el trazo se ajustan solos para que se lean. **Excepción a la guía 4.4 y 9.5, decidida por la propietaria:** colores libres para personas (no para ámbitos) y un pulso de 10 ms por escalón, máximo cada 60 ms. NO VERIFICADO: la vibración al arrastrar en iPhone; se comprueba en el teléfono. Pruebas: `color-persona.test.ts`, `familias.test.ts` y `equilibrio.py`. Sin cambios en la base. Vuelta atrás: `git revert`; un color libre ya guardado se vería rosa hasta elegir otro.

**Colores de la guía y barra según la guía.** Publicado en `b01db2b` (`fase-4` y `main`), Vercel `dpl_CojyQXREZTmoqXGmiv9naDhK7Cyg`. La propietaria decidió el 24-dic-2026 volver a «colores predeterminados que vayan en línea con la guía gráfica» y retirar los libres, y pidió apegar la barra a la guía. Se retiran la rueda, el brillo y el código. Tu perfil y las personas a cargo muestran los ocho colores de 4.4 con su nombre; en Tu perfil, una inicial indica cuál usa otra persona. Un color libre ya guardado se muestra como el más parecido de la guía. «Cambiar lo acordado» usa la barra partida de 7.8, su marca sobre lo acordado y el círculo de 7.35, sin lima. Siguen el paso de 5 % y su pulso (excepción a 9.5). Pruebas: `color-persona.test.ts`, `familias.test.ts`, `equilibrio.py`. Sin cambios en la base. Vuelta atrás: `git revert`.

**«Cambiar lo acordado» avisa al teléfono.** Publicado en `664470a` (`fase-4` y `main`), Vercel `dpl_AH11joXKk98bteLH6C2VVYekmzLk`; después se aplicó `0031` en la base real (24-dic-2026 02:08 UTC). La función coincide por huella con la probada, conserva permisos y el proceso de cada minuto siguió corriendo bien. A esa hora había 1 teléfono con avisos activados y ningún envío registrado. Llega a los demás corresponsables cuando alguien propone, y a los demás participantes del acuerdo cuando empieza a regir o se declina, sin decir quién declinó ni mostrar porcentajes. Usa el canal «Propuestas y respuestas», el silencio y el máximo diario que ya existen; no se avisa lo de hace más de 48 horas. **Orden obligatorio:** primero publicar el código y después aplicar `0031`; al revés, el código anterior rechazaría todos los avisos. Pruebas: `avisos-telefono.test.ts` y `0031_prueba.sql`. NO VERIFICADO: la llegada en teléfonos reales. Vuelta atrás: migración con el cuerpo de `0027` y después `git revert`.

**Falla intermitente de contraste en el recorrido, resuelta.** Causa: las auditorías a veces medían durante el fundido de entrada de 220 ms. Reproducida congelando el fundido; con la pantalla quieta, 0 infracciones. Ocurrió en `51484828695` y también en `51461320556` (repetición sobre `fase-4` de `f1332ff`, que en su rama había salido en verde). `axe-quieto.js` espera el fin de las animaciones y audita lo mismo; un contraste malo puesto a propósito se sigue detectando.

**Colores iniciales sin rosa y celeste (`0030`).** Autorizada por la propietaria y aplicada en la base real el 24-dic-2026, después de `0031`; la función coincide por huella con la probada y conserva permisos. El archivo está en `main` desde `eccd4e6`. Las personas nuevas parten en turquesa, naranja, lila, amarillo, azul, verde, celeste y rosa, en ese orden. No cambia a quienes ya tienen color. Prueba: `0030_prueba.sql` y todas las verificaciones SQL en PostgreSQL local. Vuelta atrás: volver a crear `color_integrante` con el cuerpo de `0004`.

**Revisión de cierre de la fase 4.** Publicada en `eccd4e6` (`fase-4` y `main`), Vercel `dpl_GqMVD3PoCg3gtDC9NMFTPUVBp8ha`, con las tres revisiones en verde en esa misma versión: [REVISION-CIERRE-FASE-4](REVISION-CIERRE-FASE-4.md). Lo construido calza con lo pedido, salvo una falla ya corregida: el aviso de un pago de la semana siguiente no abría su tarea. Arnés local 1355/1355 y `avisos-telefono.py` con un viernes simulado. Quedaban pendientes los recordatorios dentro de Avisos (abajo). No aprueba la fase ni acredita hitos. Vuelta atrás: `git revert`, sin datos.

**Recordatorios en Avisos y «Cambiar plazo» a la vista.** Publicado en `cf411e0` (`fase-4` y `main`), Vercel `dpl_5yiCuuqEHfWmC38Bu5B5KJht7C7p`; después se aplicó `0032` en la base real (24-dic-2026 03:04 UTC), ambas cosas con autorización de la propietaria. Las dos funciones coinciden por huella con las probadas, conservan permisos y el proceso de cada minuto siguió corriendo bien. NO VERIFICADO: cómo se ve en un teléfono de la familia; se comprueba abriendo Avisos con un recordatorio que ya llegó. Un recordatorio aparece en Avisos desde su hora, por 7 días, uno por tarea y solo para quien la hace; se va al cerrar la tarea, cambiar su plazo o pasarla a otra persona, y no aparece con los recordatorios en «Apagado». Se puede leer, archivar y deshacer. Si la tarea está vencida, muestra «Vencida · Cambiar plazo», también en su detalle en Hoy. El prompt maestro (§6.7) dice «Reprogramar», pero la guía 4.0 §11.1 lo prohíbe y manda «Cambiar plazo». Pruebas locales: arnés 1356/1356, 48/48 verificaciones SQL en PostgreSQL aislado, `avisos.py`, `hoy-gestos.py`, `contacto-tarea.py` y `avisos-telefono.py`. Vuelta atrás: `git revert`; en la base, otra migración con los cuerpos de `0026`.

**Consumo del proceso de cada minuto, medido.** Solo lectura de cifras técnicas en la base real, 24-dic-2026 03:06 UTC, con autorización de la propietaria. Desde el 23-dic 14:31 UTC: 756 corridas de 756 minutos, todas correctas y ninguna con llamada al servidor; 14,1 ms en promedio, 35 ms la más larga, cerca de 20 segundos de base al día. Las dos respuestas guardadas en `net._http_response` son comprobaciones manuales de la puesta en marcha. La base completa pesa 15,6 MB y el historial de todos los procesos 0,5 MB; conservando una semana llegaría a unos 6 MB. No llama a Gemini ni a GitHub Actions. NO VERIFICADO: el costo de un envío real, porque todavía no hubo ninguno, y la limpieza del historial, cuya primera corrida es a las 08:20 UTC; se comprueba en `cron.job_run_details`.

**Sigue:** la propietaria hace la prueba 4.7 y decide si aprueba la fase 4. Vuelta atrás: `git revert`, sin datos.

## 23-dic-2026 UTC · 4.4 · fórmula de la carga

Autorizada por la propietaria: «Al terminar esta acción, autorizo la siguiente si lo consideras pertinente». Solo núcleo (`src/core/usecases/carga.ts`): no cambia pantallas ni datos.

- **Calcula** ejecución, titularidad, total, proporción en enteros que suman 100, distancia al objetivo, tolerancia de ±10 puntos y aporte de apoyos (§7.1).
- **Ventana.** Cuatro semanas completas, de lunes a domingo, y la semana en curso, en hora de Chile.
- **Titular sugerido.** Quien está más por debajo de su objetivo. Sin tareas hechas no sugiere a nadie.
- **Interpretaciones.** El titular es el actual de la responsabilidad. Una tarea sin minutos cuenta 0 de ejecución y 5 de titularidad. Quien ya no está en la familia no suma. La tolerancia se mide sobre el porcentaje entero que se muestra.

**Evidencia.** `carga.test.ts`, 11 pruebas: Ana 70 % y Pablo 30 %, casos con 1, 3 y 6 integrantes, apoyos, redondeo, bordes de tolerancia y de ventana.

**Límites.** Aún no se usa en la app: la pantalla es 4.5 y la sugerencia, 4.6. El titular sugerido se conecta a las plantillas en esa etapa. Las tomas de tratamientos se suman en 6.5.

**Sigue:** 4.5, pantalla Equilibrio y «Cambiar lo acordado». Vuelta atrás: `git revert`, sin datos.

## 23-dic-2026 UTC · 4.3 · avisos al teléfono · publicada

4.2 quedó publicada en `aa8eee2` (`fase-4` y `main`, Vercel `dpl_GLK8tPWRcFCNA9KvcTCXB2YbaqHN`). La propietaria autorizó construir 4.3 y después activarla.

- **Qué hace.** Avisa propuestas, respuestas, pedidos de número, recordatorios, «Tu día» y «Tu semana», con silencio, máximo diario y agrupación. Al tocar el aviso se abre su objeto.
- **Dónde.** Pantalla previa una sola vez y ajustes en Perfil. Reglas y decisiones: [DECISION-4-3-AVISOS-TELEFONO](DECISION-4-3-AVISOS-TELEFONO.md).
- **Propuestas antiguas.** La propietaria autorizó crear sus avisos. En la base real había 0 propuestas, así que no se escribió nada.

**Evidencia.** `avisos-telefono.test.ts`: silencio, máximo, agrupación, horas programadas y cambio de hora; un teléfono de prueba descifra el aviso sin la librería que lo cifró. `0027_prueba.sql` y las 40 verificaciones SQL en PostgreSQL local. `avisos-telefono.py`: permiso, ajustes, negar, iPhone sin instalar y envío al service worker real; axe 0 en claro y oscuro.

**Límites.** NO VERIFICADO: entrega real en iPhone o Android, con la pantalla bloqueada; se comprueba al publicar. 0028 usa pg_cron, pg_net y Vault y no se puede probar en la base aislada.

**Consumo.** La base revisa cada minuto y solo llama a la app si hay algo que enviar. Sin Gemini ni GitHub Actions.

**Publicada** en `9789ec8` (`fase-4` y `main`, Vercel `dpl_8CcQy8io7C12DyAnNzH3aXjKxq7t`), con `arnes`, `recorrido` y `sql` en verde. 0027 y 0028 aplicadas; el proceso corre cada minuto.

**Sigue:** prueba en un teléfono de la familia y medir el consumo tras 24 horas. Avance oficial sin cambios. Vuelta atrás: detener el proceso y `git revert`.

## 23-dic-2026 UTC · 4.2 · pantalla Avisos

Autorizada por la propietaria al publicarse 4.1 (`8a939f8`, en `fase-4` y `main`).

- **Campana.** Número de avisos sin leer, máximo «9+», sin número si es cero.
- **Propuestas recibidas.** «Aceptar», «Ajustar» y «Declinar» en la tarjeta. Deslizar a la derecha acepta; a la izquierda abre «Ajustar» y «Declinar».
- **Respuestas** a lo que propuse y pedidos de número, en la misma lista.
- **Deshacer.** La respuesta se envía al cerrarse el aviso de 5 segundos, al cambiar de pantalla o al dejar la app en segundo plano.
- **Leer y archivar.** Un aviso queda leído tras un segundo en pantalla. «Marcar todo como leído» y archivar, con «Deshacer».
- **Actualización.** Al volver a la app, al tirar hacia abajo y cada 30 segundos con Avisos o Actividad abiertas.
- **Sonido «acuerdo»** de la guía §9.6. `PeticionesTelefono.tsx` se retiró: su aviso vive ahora en la lista.
- **Decisión.** El prompt maestro pide archivar al deslizar a la izquierda y la guía reserva ese gesto en propuestas para «Ajustar» y «Declinar». Una propuesta sin responder no se archiva; todo lo demás, sí.

**Evidencia.** `avisos.py` (nueva): contador, lectura, deshacer, envío a los 5 segundos, cambio de pantalla, segundo plano, gestos, tercera persona, sin conexión, archivar; axe 0 en claro y oscuro. `propuestas.test.ts` suma seis casos.

**Límites.** Si se cierra la app a la fuerza dentro de los 5 segundos, la respuesta puede no salir: la propuesta sigue abierta y se puede responder de nuevo. Las propuestas anteriores a la 0026 no aparecen, porque no tienen aviso; se consulta a la propietaria. NO VERIFICADO en un iPhone físico: se comprueba enviando una propuesta de prueba entre dos teléfonos.

**Sigue:** 4.3, avisos al teléfono, con autorización. Avance oficial sin cambios. Vuelta atrás: `git revert`, sin datos ni migraciones.

## 23-dic-2026 UTC · 4.1 · responder propuestas y avisos (base y núcleo)

Autorizada por la propietaria, incluida la migración 0026 en la base real. Empieza la etapa de Reparto.

- **Responder.** Solo quien recibe una propuesta puede aceptarla, ajustarla o declinarla.
- **Avisos.** Cada propuesta y cada respuesta dejan un aviso a la persona que corresponde. Se pueden leer, archivar y recuperar.
- **Decisiones** sobre «Ajustar», terceras personas y repeticiones: `docs/fases/DECISION-4-1-PROPUESTAS.md`.
- **Sin cambios en pantalla.** La bandeja, el contador y los botones son de 4.2.

**Evidencia.** `0026_prueba.sql` y las 37 comprobaciones SQL anteriores. Prueba local con conexiones simultáneas, 12 rondas: sin respuestas dobles ni tareas quitadas a una tercera persona. `propuestas.test.ts`: 20 casos. CI de `c9802ee` en verde (arnés, SQL y recorrido). Aplicación y huellas en `HISTORIAL.md`.

**Límites.** Las propuestas enviadas antes de la 0026 no tienen aviso; se consulta con 4.2. No se probó responder con datos reales. La prueba de conexiones simultáneas no está en la CI.

**Sigue:** 4.2, pantalla Avisos, con autorización. Avance oficial sin cambios. Vuelta atrás: publicar la versión anterior; la 0026 es aditiva y las filas se conservan.

## 23-dic-2026 UTC · A5-7 · mensaje de WhatsApp desde una tarea

Pedido de la propietaria: avanzar con la próxima tarea que no dependa del examen.

- **Fecha legible.** «20 de diciembre» en lugar de «2026-12-20», desde Hoy, Resolver y Familia. También en la tarjeta de Resolver.
- **Teléfono de la propia tarea.** Saluda «Hola, te escribo por…», sin usar el título como nombre.
- **Límite semanal de pedidos de número.** Queda escrito que se cuenta por destinatario (`DECISION-3-10-CONTACTO.md`). No cambia.
- **Sin cambios** en la base de datos, el examen ni la comprensión. remo prepara el texto y no envía nada.

**Evidencia.** `contacto-tarea.py` (nueva) lee los enlaces reales en Resolver y Hoy, sin abrirlos; axe 0 en claro y oscuro. `contacto.test.ts` suma cuatro casos. `resolver.py` y `contacto.py` pasan sin cambios.

**Límite.** NO VERIFICADO que WhatsApp abra en un iPhone físico: se comprueba tocando el botón y revisando el texto, sin enviarlo.

Con A5-7 se cierran las tareas A5 que no dependen del sello. Avance oficial sin cambios. Vuelta atrás: `git revert`, sin datos.

## 22-dic-2026 UTC · A5-6 · «mañana» según el día en que se escribió

Autorizada por la propietaria. Una captura sin conexión que llegaba otro día contaba «hoy» y «mañana» desde el día de llegada. Ahora cuenta desde el día en que se escribió, en hora de Santiago.

- **Hasta 7 días:** se interpreta con el día en que se escribió.
- **Más de 7 días, día futuro o sin día guardado:** no se adivina. La captura se guarda y queda en «Por revisar».
- **Pantalla «Sin conexión» y borradores:** guardan el mismo día. Al adoptar un borrador se conserva el día en que se escribió.
- **Dónde va el día.** En el registro local del turno, sin texto. No se envía al guardar ni se agrega a la base de datos.
- **Sin cambios** en el motor, la barrera, la reconciliación, el examen ni las migraciones.

**Evidencia.** `dia-captura.py` (nueva): capturas de 0, 1, 7 y 8 días, de la cola a la tarjeta. `cola-orden.py` suma guardar, recargar, reenviar y adoptar. Arnés: medianoche en verano e invierno, cambios de hora de abril y septiembre, límites de la ventana, ajustes de la vista previa y reanudación sin efecto doble.

**Límites.** Las capturas que ya estaban en espera sin día quedan en «Por revisar». Si el teléfono tiene la fecha adelantada, sus capturas también. NO VERIFICADO en un iPhone físico: se comprueba escribiendo «comprar fruta mañana» en modo avión y reconectando al día siguiente.

Avance oficial sin cambios. Siguiente: A5-7. Vuelta atrás: `git revert`; el código anterior ignora el día guardado.

## 22-dic-2026 UTC · A5-5 · capturas sin conexión en orden

Autorizada por la propietaria. Las capturas pendientes se envían en el orden en que se escribieron; antes dependía de un identificador al azar.

- **App y pantalla «Sin conexión».** Las dos escriben en la misma cola y dan el turno del mismo modo. La segunda no figuraba en la instrucción.
- **Dónde va el turno.** En una base local aparte (`norka-capturas-orden`), sin texto. La captura guardada conserva su forma y las pruebas existentes quedan intactas.
- **Si el turno falla,** la captura se guarda igual. Las que ya estaban en espera van primero.
- **Sin cambios** en la base de datos, el examen, la interpretación ni las pantallas.

**Evidencia.** `tests/navegador/cola-orden.py` (nueva): orden inverso, dos pestañas, escrituras simultáneas, recarga, otra familia y otra cuenta, entrada antigua, pantalla sin conexión, borradores y falla del turno. Con el código anterior falla (`[2, 9]`); con el nuevo pasa. `tests/arnes/capturas.test.ts` suma la tanda 5+2.

**Límite.** NO VERIFICADO en un iPhone físico: se comprueba escribiendo dos capturas en modo avión y reconectando.

**Prueba inestable anterior.** En local, `captura.py` línea 61 falla a veces porque observa otra petición: 2 de 4 intentos con 805b561 y 3 de 4 con este cambio. No se modificó la prueba. La puerta es el CI.

También se corrigió la instrucción de A5-6 en `docs/inteligencia/ENCARGO-IA-V8.md`. Avance oficial sin cambios. Siguiente: A5-6. Vuelta atrás: `git revert`; las capturas en espera siguen legibles.

## 22-dic-2026 UTC · Examen V8-8 · reparto 25 y 25 visible

Pedido de la propietaria: revisar cuántas frases escribe cada persona, porque la pantalla solo contaba hasta 50, y ajustarlo.

- **Regla.** 50 frases entre las dos personas, 25 cada una: 10 de Día a día y, entre Por voz y Coordinación, 8 de uno y 7 del otro.
- **Pantalla.** «Llevas N de 25», lo de la otra persona, la suma «Van N de 50» y, por grupo, lo propio y el total. Al llegar a la parte propia, el formulario se guarda y avisa cuántas faltan; se puede seguir si se pide.
- **Si alguien ya pasó de 25**, la parte de la otra persona baja para que siempre sumen 50. Con más de 40 se avisa que la otra persona no alcanzaría las 10 mínimas y no se ofrece escribir más.
- **Sin cambios en la base.** 0024 y 0025 intactas: el sello sigue exigiendo 20/15/15, dos personas y 10 como mínimo cada una. Ninguna frase guardada cambia ni se borra. No se consultó el examen real.

**Evidencia.** Pruebas nuevas del reparto en `tests/arnes/examen.test.ts`, incluida la comprobación de que las dos partes suman 50 en todos los casos. `examen.py` amplía 25/12, 5/30 y 41/0 en 390/360 × oscuro/claro, axe 0. Ninguna comprobación anterior cambió.

Avance oficial sin cambios. Siguiente: corregir la instrucción de A5-6 (la cola descarta `capturadaEl`) y A5-5. Vuelta atrás: `git revert`, sin datos.

## 22-dic-2026 UTC · A5-4 · sello, medición y retirada en la app

Implementados adaptador, acciones autenticadas, estado de sello y pantalla con casillas, copia de huella/versiones/conteos y confirmación de retirada. No se muestran Borrar en las frases selladas. Solo texto exacto A5.5 y tokens, sin lima en sello. Anticopia por huellas derivadas y comprobación de actualización. Sin modificar motor, contratos, datos de origen ni 0025.

Prueba nueva 25/25. Arnés local 1174/1174 en 100 archivos, TypeScript y linter limpios. Build aprobado. Examen local 390/360 × oscuro/claro aprobado, axe 0 y errores_js vacíos, incluido guardar la frase 50, confirmaciones, sellar, copiar, recargar y retirar. Capturas sintéticas en docs/inteligencia/evidencia-a5-4/. La suite completa local se detiene antes en instalación por in-incognito del Chromium instalado; no se modifica esa prueba. El navegador completo de CI, su arnés y el despliegue se verifican antes de integrar y se citan en el informe final.

Ninguna consulta real a tablas del examen, ningún Gemini ni migración. Las pruebas no indican el resultado del examen humano. Avance intacto 43 %, 11/30 y 8/12. Siguiente entrega A5-5, cola por orden. Cuando la familia selle y entregue el JSON, A5-8 según su dependencia. Reversión por commit nuevo con CI; 0025 y cualquier sello real permanecen congelados. Solo la familia retira su examen desde la app.


## 22-dic-2026 UTC · A5-3 · medición pura

Copias exactas de medicion-examen.ts y su prueba, con las huellas de A5.9. La función devuelve conteos, conserva la serie histórica y agrega tipo, intención, omisiones, adicionales y las cifras de la barrera. No se modifica motor, contratos ni evaluación histórica. Prueba dirigida 13/13 y arnés local 1149/1149 en 99 archivos, TypeScript y ESLint limpios. Solo datos ficticios y de desarrollo. El arnés, CI e integración se registran con enlaces en el informe de cierre. No hay código que llame a la medición desde la app todavía.

Sin migraciones, Gemini ni lectura o conteo de datos del examen. 0025 ya aplicada, versión 20261222015101. Avance 43 %, 11/30 y 8/12 V8 sin cambios. Siguiente A5-4, sellar, medir y retirar en la app; esperar esa pantalla aunque se completen las 50 frases. Ruta PDF de una página actualizada. Reversión de esta entrega mediante git revert en rama con CI, sin revertir 0025 ni borrar respuestas.


## 22-dic-2026 UTC · A5-2 cerrada · 0025 aplicada y verificada

Recuperación aprobada en 41f8487. Segundo intento por iniciar registrado y publicado en e29bb57. Previo LIMPIO (sin sesiones ni bloqueos) y 0025_antes 5/5 true. Una sola nueva llamada apply_migration con los bytes aprobados, respuesta success. Estado posterior APLICADA: 1 tabla, 5 funciones, 1 disparador y 1 entrada de historial, sin actividad en curso. Versión real 20261222015101. 0025_despues sin error. Cinco md5 idénticos al dictamen. Asesores 25→26 INFO por examen_sellos sin políticas y el mismo WARN previo de protección de contraseñas filtradas. Ninguna consulta de filas o conteos del examen, ninguna ejecución de 0025_prueba en proyecto real.

SHA-256 cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58. HISTORIAL incluye autorización, los dos intentos y los cinco cuerpos. La autorización de la propietaria ya registrada cubre esta aplicación; migraciones futuras conservan revisión individual del auditor.

Siguiente tarea A5-3, medición pura, en otra respuesta. Después A5-4, pantalla de sellar, medir y retirar. Si la familia llega a 50 antes, debe esperar esa pantalla. Avance sin acreditaciones nuevas: 43 %, 11/30 y 8/12 V8. Informe de una página actualizado. Reversión documental por commit nuevo con CI. La 0025 aplicada no se revierte sin el auditor.


## 22-dic-2026 UTC · A5-2 · recuperación de 0025 aprobada · falta aplicar

El auditor comprobó en Supabase, solo con metadatos, que no quedó nada aplicado ni en curso (`LIMPIO`). [Procedimiento y evidencia](../inteligencia/CONSULTAS-AUDITOR.md). **Siguiente paso del ejecutor:** `0025_estado.sql`, una sola llamada nueva con los mismos bytes y `0025_estado.sql` otra vez. Sin tercer intento. 0025 sigue sin aplicar y el avance oficial no cambia.


## 22-dic-2026 UTC · A5-2 · aplicación no confirmada, V-2 y S-4

Autorización de la propietaria, mensaje del 21-dic en Santiago: «Autorizo obligar la migración 0025 y en general autorizo obligar las migraciones hacia adelante porque tengo los permisos». En contexto se interpretó el error de dictado como aplicar 0025. Las migraciones siguientes conservan revisión del auditor y su alcance específico.

Antes de aplicar: historial hasta 0024 y 0025_antes con cinco true. Huella del texto enviado cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58, idéntica al archivo aprobado. Una sola llamada apply_migration, name 0025_examen_sello. El entorno de herramientas se reinició sin devolver su resultado. No se repitió la llamada.

Después del reinicio: list_migrations no incluye 0025; 0025_despues falló con QA_0025_FUNCION public.sellar_examen(uuid,uuid,text,jsonb). No hay aplicación confirmada. Detención V-2 y consulta S-4, sin reparación SQL ni reversión. No se ejecutó 0025_prueba en Supabase. Ninguna lectura ni conteo de tablas del examen. Sin Gemini ni datos reales. Avance 43 %, 11/30, 8/12. No avanzar A5-4. Próximo: auditor decide la recuperación; A5-3 permanece independiente, para otra respuesta. Reversión del registro documental por commit nuevo; ninguna reversión de base sin auditor.


## 21-dic-2026 · A5-2 · copia de 0025, aplicación pendiente

Cuatro archivos copiados byte a byte, huellas A5.9 idénticas. CI sql-fase-2 incorpora 0025_despues y 0025_prueba antes de semana_simulada. Código de preparación a59eba6. [SQL 50906794250](https://github.com/valdivix-coder/norka/actions/runs/50906794250) success en PostgreSQL 17, con las tres líneas QA 0025 exigidas. Arnés local 1136/1136. Sin código consumidor. No se aplicó la migración por faltar AUT-1. No se consultaron ni contaron tablas del examen. HISTORIAL no registra aplicación inexistente. Integrar únicamente con arnés y SQL verdes. Sin cambios visuales de aplicación, Gemini ni datos reales. Avance intacto 43 %, 11/30 y 8/12.

Siguiente A5-3 si AUT-1 tarda. A5-4 requiere 0025 aplicada y medición integrada. Reversión del paquete por commit inverso en rama con CI; una migración aplicada no se revierte sin el auditor.

Pedido permanente de la propietaria, 21-dic-2026: entregar al final de cada respuesta una versión actualizada de informe de avance de máximo una página PDF, con ruta visual, destino y fases, siguiendo Remo 4.0. Fuente vigente docs/informes/RUTA-AVANCE-ACTUAL.html y PDF homónimo. Mantener accesibilidad y distinguir progreso ponderado, entregas y fases.


## 21-dic-2026 · A5-1 · S-5 resuelta y cierre técnico comprobado

Causa confirmada por el auditor: avisos ficticios vencidos. La base 0d2561f reproduce el fallo sin A5-1. Corrección 5704118 limitada a fijar el reloj QA para recordatorios.py en ejecutar.sh y retirarlo al terminar. Prueba, datos y aplicación intactos. Dictamen incorporado por avance rápido hasta 30fea5b.

[Navegador completo 50896407312](https://github.com/valdivix-coder/norka/actions/runs/50896407312) success, intento 1, EXAMEN_APROBADO en 390/360 y oscuro/claro, axe 0 y errores_js vacíos, final Arnés completo aprobado. [Arnés 50896407052](https://github.com/valdivix-coder/norka/actions/runs/50896407052) success. Desde 5704118 esta entrega solo modifica docs/. El registro final se integra únicamente tras arnés verde en su SHA y se comprueba Vercel READY, SHA y alias en el informe de cierre.

Informe actualizado en docs/informes/AVANCE-A5-1-2026-12-21.pdf. Avance 43 %, 11/30, 8/12. Sin consultas a las tablas del examen, Gemini, migraciones ni datos familiares. Siguiente A5-2, copia exacta y CI de 0025, aplicación solo con AUT-1. El texto de las 50 frases conserva la copia autorizada, pero el botón de sello llega en A5-4. Si la familia llega antes, debe esperar.

Vuelta atrás: git revert 5704118 en rama nueva con CI, sin datos. Para retirar la entrega completa, revertir sus cambios en rama y publicar solo con comprobaciones verdes y el procedimiento vigente.


## 21-dic-2026 · S-5 de A5-1 resuelta por el auditor · falta integrar

Causa: los avisos ficticios de `recordatorios.py` eran del 17 y el 18-dic y ya pasaron. La base `0d2561f` falla igual sin A5-1. Corrección en `5704118`, solo `tests/navegador/ejecutar.sh`. [Evidencia y alcance autorizado](../inteligencia/CONSULTAS-AUDITOR.md). **Siguiente paso del ejecutor:** avance rápido de su rama hasta `claude/a5-1-s5-recordatorios` e integrar A5-1. Avance oficial intacto. Vuelta atrás: `git revert 5704118`.


## 21-dic-2026 · A5-1 pendiente de S-5 · no integrada

Código edbff9d en ejecutor/a5-1-custodia. Arnés local y CI 50880561836 aprobados, 1136/1136. Build aprobado. CI navegador 50880561851 falla en tests/navegador/recordatorios.py:29, región Tus recordatorios ausente, antes de alcanzar examen.py. No se modificó esa prueba ni la funcionalidad de recordatorios. Causa NO VERIFICADA. Consulta S-5 en CONSULTAS-AUDITOR.md. Sin relanzadas. fase-4 y main conservan 0d2561f. El PDF refleja este bloqueo. Recorrido local limitado por instalación en incógnito en Chromium del entorno. Sin datos familiares ni consultas al examen. Esperar dictamen para continuar la integración. Avance oficial intacto.


## 21-dic-2026 · A5-1 · salida del examen cerrada

Programa de exportación deshabilitado con mensaje exacto de A5 y código 3, sin lectura ni escritura. Funciones exportadas intactas. Aviso en el SQL de exportación y textos exactos de privacidad en pantalla y guía. Se añadió una prueba, sin alterar las existentes. Arnés local 1136/1136 en 98 archivos, TypeScript y linter aprobados. Build local aprobado. Recorrido completo local y CI exigidos antes de integrar, con evidencia final en la respuesta de esta entrega. Informe PDF en docs/informes/AVANCE-A5-1-2026-12-21.pdf, guía 4.0, fuentes oficiales y paletas de tokens, tres páginas etiquetadas y ocho combinaciones del HTML sin infracciones axe ni desbordamiento.

Siguiente A5-2, copia y CI de 0025. Su aplicación requiere AUT-1. El sello todavía no está disponible, corresponde a A5-4. Sin lectura ni conteo de tablas del examen, Gemini, migraciones o cambios del motor. Avance 43 % ponderado, 11/30 y 8/12 V8. Reversión mediante git revert en rama nueva con CI y avance rápido.

## 21-dic-2026 · A5-0 integrada · dictamen publicado

Dictamen del auditor `9c590ef898a0235d446cb1f76a319b3a86bf9b11` incorporado por avance rápido desde `c47efa0` en fase-4 y main. Diferencia de 22 archivos, todos en docs/. Las seis huellas A5.9 coinciden. Arnés local 1135/1135 en 98 archivos, tipos y linter aprobados. [CI del dictamen](https://github.com/valdivix-coder/norka/actions/runs/50811828511) y [CI de fase-4](https://github.com/valdivix-coder/norka/actions/runs/50816122945) en success. Vercel producción `dpl_HethwRTGfMp4vh3rTYpZmbEyzuRf` READY, mismo SHA, región gru1 y alias norka-kappa.vercel.app comprobados.

Siguiente tarea A5-1, cerrar el programa de exportación y actualizar los textos exactos. No se implementó en A5-0. Sin consultas a tablas del examen, sin migraciones, Gemini ni cambios funcionales. El material SQL y de medición sigue solo en docs/, para copiar en sus tareas. Avance 43 % ponderado, 11/30 y 8/12 V8. Reversión documental mediante git revert en rama nueva con CI y avance rápido, según DECISION-PUBLICACION. Este registro acompaña el cierre de A5-0.

## 21-dic-2026 UTC · Dictamen del auditor · S-16 y S-10 resueltas, Adenda A5

[Dictamen integral](../auditoria/2026-12-21/DICTAMEN.md) · [Adenda A5 del encargo V8](../inteligencia/ENCARGO-IA-V8.md#adenda-a5--custodia-sello-y-medición-del-examen-humano-y-continuidad-de-v8-respuesta-a-s-16-y-s-10-del-21-dic-2026) · [Encargo para el ejecutor](../auditoria/2026-12-21/ENCARGO-EJECUTOR-A5.md).

**Siguiente tarea del ejecutor: A5-0**, que integra este dictamen (solo documentos) en `fase-4` y `main`. Después sigue A5-1 … A5-10 en el orden de A5.3, una por respuesta. **Donde PLAN-MEJORA-INTEGRAL difiera, manda A5.**

**Decisión central.** El examen se sella y se mide **en la base**, y nadie lo exporta:
- migración 0025, escrita y probada por el auditor, que se aplica con AUT-1 «Autorizo aplicar la migración 0025»;
- en Git solo entran la huella y números.

**Antes del sello, obligatorio:** A5-0 a A5-4. **Después:** motor 8.2 (A5-9) y voz (A5-10). Mientras se espera a la familia, fase 4 desde 4.1.

**Sin cambios:** 43 % ponderado, 11/30, 8/12 V8, umbrales y guía 4.0. Ningún hito acreditado.

**Evidencia del auditor:**
- sondas reproducidas 5/5, idénticas;
- arnés 1135/1135;
- 0025 probada en PostgreSQL 16 con seis contrapruebas;
- medición 13/13 y equivalente a la serie histórica;
- sin datos reales, Gemini, producción ni migraciones aplicadas.

Vuelta atrás: `git revert` del commit documental.

## 21-dic-2026 UTC · Pista V8 y Reparto · auditoría integral

[Plan y reglas de decisión](../PLAN-MEJORA-INTEGRAL.md) · [Auditoría reproducible](../auditoria/2026-12-21/AUDITORIA.md) · [Informe gráfico y narrado](../auditoria/2026-12-21/INFORME.pdf) · [Consultas pendientes](../inteligencia/CONSULTAS-AUDITOR.md).

`fase-4` y `main` en `c47efa0` al corte. 43 % ponderado, 11/30 hitos y 8/12 entregas V8. Fase 4 abierta, 4.0 cerrada, 4.1–4.7 pendientes. V8-8 tiene examen en la aplicación y formato 2, sin cierre humano acreditado. V8-11 parcial. V8-9 y piloto bloqueados. Conservar lo escrito. Resolver primero S-16 preventiva y S-10 sobre custodia, puntuación y alcance. No exportar ni sellar mientras estén pendientes.

Evidencia sobre la base — arnés local 1.135/1.135, [CI de fase](https://github.com/valdivix-coder/norka/actions/runs/49548539756), [navegador](https://github.com/valdivix-coder/norka/actions/runs/49548539944) y [SQL de 0024](https://github.com/valdivix-coder/norka/actions/runs/49387678066) en verde. Diagnóstico adicional de desarrollo 142/189 frases con cinco campos coincidentes. Sin nota humana V8. Sin datos reales, Gemini, migraciones ni cambios de aplicación. Reversión por commit inverso documental en rama, sin tocar registros ni evidencia anterior.

## 14-dic-2026 · V8-7 concluida, integrada y publicada

V8-7 cerrada técnicamente según ENCARGO-IA-V8, con A4.8 y D3 intactas. **43 % ponderado (11/30 hitos), 8/12 entregas V8 completadas**; no se acredita un hito nuevo ni se cierra la fase 4 general. Autorización de continuar registrada textualmente en la entrada previa. Código **a00e0215fd410018769959099ef680c231662da0**, rama ejecutor/v8-7-sincronizar; avance rápido de fase-4 y luego main tras las comprobaciones verdes. Este registro posterior agrega únicamente documentos y evidencia sintética.

| Comprobación | Resultado |
|---|---|
| Arnés local | 1030/1030, 93 archivos; TypeScript y linter aprobados |
| Build local | aprobado |
| Arnés de rama [49310284290](https://github.com/valdivix-coder/norka/actions/runs/49310284290) | success, intento 1 |
| Navegador de rama [49310284224](https://github.com/valdivix-coder/norka/actions/runs/49310284224) | success, intento 1; 21 guiones completos |
| Arnés de fase-4 [49312754294](https://github.com/valdivix-coder/norka/actions/runs/49312754294) | success, intento 1 |
| Navegador de fase-4 [49312754282](https://github.com/valdivix-coder/norka/actions/runs/49312754282) | success, intento 1; Arnés completo aprobado |
| Navegador V8-7 | 390/360 × oscuro/claro; 2 capturas interpretadas; 0 ajustes persistidos; axe 0; errores_js=[] |
| Vercel producción | dpl_Aynm1ziKM1t92EyFaZEqvDL1fwy9, READY, norka-kappa.vercel.app, gru1 |
| /version | a00e0215fd410018769959099ef680c231662da0, región gru1 |
| SQL | no aplica, sin migraciones ni cambios en supabase/** |
| Alcance | 5 archivos técnicos / 108 líneas añadidas y eliminadas; sin dependencias nuevas |

El resultado aditivo guardadas preserva el orden efectivo de envío y los campos anteriores. MarcoReal guarda como máximo cinco por vuelta y comprende todas, una por una, con la acción y barrera existentes. El coordinador continúa la cola sin envíos simultáneos. Solo se muestra la última interpretación aplicada de la tanda; las demás dudas permanecen en Por revisar. Pruebas de fallo parcial, cuenta/familia ajena, tandas 5+2, reejecución vacía y recibos conservados aprobadas. Las pruebas anteriores se mantienen. Prueba real de navegador: red cortada con proxy y context.set_offline(True), dos capturas locales, reconexión, tarjeta de la segunda enviada, ambas interpretadas según /qa/estado-capturas, dudas visibles sin recarga completa, elección previa descartada y ausencia de ajustes/vistos/contexto en IndexedDB. El endpoint existe solo en REST sintético y devuelve id/estado de la familia ficticia. Evidencia: docs/inteligencia/evidencia-v8-7/interfaz-v8-7.json y cuatro PNG. Guía 4.0 §7.33 y estados sin conexión: componentes, textos, estilo y movimientos existentes.

Límites: la cola conserva su orden previo por clave local, no garantiza cronología de captura; el escenario fija UUID sintéticos crecientes para reproducir el orden de envío. Una comprensión fallida conserva la captura original para revisión manual, sin reintento oculto ni otro id. D3 impide persistir las elecciones previas. NO VERIFICADO: iPhone físico de V8-7; puede contrastarse desde el ícono en una familia de prueba con dos capturas escritas en modo avión, Wi-Fi apagado y reconexión. No se agrega una puerta de aprobación física que el encargo V8-7 no exige. Primer arnés restringido: spawnSync EPERM, resuelto al ejecutar con permisos locales de subproceso; pruebas y límites intactos.

Sin Gemini, proveedores adicionales, secretos, datos familiares reales, migraciones ni cambios de motor, contratos, barrera, reconciliador, prompts, corpus, solicitudes o validadores. Vuelta atrás: revert de a00e021 en rama nueva, CI e integración/publicación según DECISION-PUBLICACION; las capturas y los resultados guardados permanecen. Instant Rollback al anterior dpl_oJXDejsx7M611cGLAcRAS43vfE5g solo conforme al procedimiento S-9. El SHA y las comprobaciones del registro documental se consignan en el informe de entrega. Próxima tarea: V8-8, planilla de 50 frases humanas y sellado posterior; no se inicia en esta respuesta.

## 14-dic-2026 · V8-7 implementada · validación completa en curso

Autorización de la propietaria al ejecutor, 14-dic-2026: «Continúa con la v8.7 y no te detengas hasta que la completes, a no ser que debas hacerme alguna consulta muy importante o vayas a consultarle algo al auditor. Yo acepto las recomendaciones del modelo basadas en el plan maestro, basadas en la guía gráfica y autorizo también aplicar migraciones y todo.» Se ejecuta únicamente V8-7; no requiere ni aplica migraciones. Rama ejecutor/v8-7-sincronizar desde fase-4/main @9e47feacf1aebb17afa8d9b6bda1b67989ae6b35.

Cambio aditivo: sincronizarCapturas devuelve guardadas con entrada/recibo en el orden efectivo de envío, conservando enviadas/ultima/pendientes. Su límite opcional mantiene el comportamiento anterior por defecto; MarcoReal usa cinco por vuelta. El coordinador existente solicita otra vuelta cuando quedan capturas tras una tanda completa, sin paralelizar guardados ni interpretaciones. Cada captura confirmada pasa por entenderCapturaAccion y la barrera A4 intactas. Se muestra solo la última respuesta aplicada de la tanda; las demás quedan disponibles en Hoy, y las dudas en Por revisar. Si falla una comprensión, su captura original ya guardada conserva la revisión manual; no se reenvía con otro id ni se oculta el recibo. Se conservan los borradores sin destino y las particiones por cuenta/familia.

D3 intacta: no se persisten ajustes, vistos ni contexto en IndexedDB. Se conserva el orden existente de la cola (por clave local); no se introduce una promesa nueva de orden cronológico de captura. La prueba fija UUID sintéticos crecientes para comprobar el orden de envío de forma reproducible. No se modifica el formato de la cola, el motor, los contratos, la acción de servidor, prompts, corpus, validadores ni migraciones. Guía 4.0 §7.33 y estados sin conexión: mismos componentes, textos, fichas y estilos; sin cambio visual ni dependencias.

Comprobaciones locales: npm run arnes aprobado, 1030/1030 en 93 archivos, TypeScript y linter verdes; build aprobado. Primer intento restringido: 6 fallos ambientales de spawnSync EPERM; el arnés completo sin esa restricción pasa sin editar pruebas ni límites. Pruebas nuevas del núcleo: orden/recibos, fallo parcial, aislamiento de destino, tandas 5+2 y cola vacía sin duplicación. Navegador completo de CI, capturas y publicación pendientes de registrar al concluir; no se integra un estado rojo. SQL no aplica (sin cambios de supabase/**).

Avance oficial intacto: 43 % ponderado, 11/30 hitos; 7/12 V8 hasta concluir esta entrega. NO VERIFICADO: iPhone físico de V8-7 (se puede contrastar con dos capturas escritas en modo avión y reconexión desde el ícono). Sin Gemini ni proveedores adicionales, secretos o acceso a filas familiares reales. Vuelta atrás: revert del commit de V8-7 en una rama nueva con CI y publicación según DECISION-PUBLICACION; las capturas y sus resultados guardados permanecen, sin DDL. Alternativa de despliegue: Instant Rollback al anterior dpl_oJXDejsx7M611cGLAcRAS43vfE5g conforme al procedimiento S-9. V8-8 no se inicia en esta respuesta.

## 14-dic-2026 · V8-6 concluida e integrada · V8-5 cerrada por la propietaria

V8-5 cerrada con la confirmación literal de la propietaria en claro y oscuro (transcripción preservada en la entrada del 14-dic). V8-6 concluida conforme a sus siete puntos, sin agregar una puerta física que ese encargo no exige. **43 % ponderado (11/30 hitos), 7/12 entregas V8 completadas**. Es un recuento de tareas, sin acreditar los hitos a los que estas apoyan. La fase 4 general sigue abierta.

Código de aplicación **b5719402478f2c3eabc46a42b42e8803a4d716f8**; entrega **ea3707ea9a2c223a51e367aa3e89c7c7067099d4** con ajuste del runner integrada por avance rápido en fase-4 y luego main, tras comprobaciones verdes en la rama y el commit integrado. Este registro posterior cambia únicamente documentos.

| Evidencia | Resultado |
|---|---|
| Arnés local | 1028/1028, 93 archivos, TypeScript y linter verdes |
| Build local | aprobado |
| Arnés rama [49292126242](https://github.com/valdivix-coder/norka/actions/runs/49292126242) | success, intento 1 |
| Navegador rama [49292126440](https://github.com/valdivix-coder/norka/actions/runs/49292126440) | success, intento 1, suite completa con 21 guiones |
| Arnés fase-4 [49294511700](https://github.com/valdivix-coder/norka/actions/runs/49294511700) | success, intento 1 |
| Navegador fase-4 [49294511884](https://github.com/valdivix-coder/norka/actions/runs/49294511884) | success, intento 1; ENTENDI_APROBADO en 390/360 × oscuro/claro, axe 0, errores_js=[]; «Arnés completo aprobado.» |
| Vercel producción ea3707e | dpl_EV2x4efw8GYPyF2d6h5AD7QQCdUE, READY, target production, alias norka-kappa.vercel.app, región gru1 |
| /version comprobada en la dirección habitual | compilacion ea3707ea9a2c223a51e367aa3e89c7c7067099d4, región gru1 |
| Alcance técnico | 13 archivos, 213 líneas añadidas/eliminadas, dentro de S-14; sin dependencias nuevas |
| SQL | no aplica, sin migraciones ni modificaciones de supabase/** |

Incidencia de infraestructura resuelta: el run anterior 49289566372 fue cancelado por «The job has exceeded the maximum execution time of 10m0s», sin una aserción fallida. Se cambió únicamente el límite global de navegador-fase-1.yml a 15 minutos. Se conservaron todas las pruebas, los 5000 ms de fronteras, Vitest, ESLint y ejecutar.mjs. Repo público y runner estándar ubuntu-24.04, gratuito según https://docs.github.com/en/billing/concepts/product-billing/github-actions. Sin servicio ni coste adicional. La rama y el commit integrado de ea3707e completaron la suite con ese margen.

Casos verificados: lista completa Sofi/Sofita, rechazo sin red de seis apodos, trim/vacíos, destinos exclusivos, sesión y errores cerrados; error parcial después de guardar persona y reintento con su revisión actualizada; sugerencia Benja aceptada y reconocida después; edición de mis apodos persistente tras recargar; olvido que borra pistas y conserva apodos. Ocho PNG y JSON en docs/inteligencia/evidencia-v8-6/. Se preservan las aserciones de V8-5 y A4. El código anterior de entender-acciones.ts se conserva byte a byte y se agrega únicamente guardarApodosAccion al final. Motor, comprension.ts, barrera, reconciliador, corpus, prompts, solicitudes, validadores y migraciones congelados intactos.

NO VERIFICADO: iPhone físico de V8-6; la propietaria realiza las pruebas en paralelo. No se utiliza su aprobación de V8-5 como si fuera una prueba de apodos. Las listas se reemplazan completas según el contrato, no se introduce actualización parcial ni control de revisión nuevo sobre apodos. Si el contexto no se puede leer, se oculta el campo opcional y la pantalla continúa disponible. «Olvidar» está disponible con sesión y conserva los apodos, que se editan en cada persona. Sin Gemini, proveedores nuevos, datos reales del ejecutor ni cambios de credenciales/protecciones.

Vuelta atrás del código: git revert de b571940 en rama nueva con CI y publicación según DECISION-PUBLICACION, o Vercel Instant Rollback al despliegue anterior dpl_3gSxVkBQLEeuBRs5uNW1ghrpogvn. Los apodos guardados permanecen, sin DDL ni borrados de datos. Los SHA y las comprobaciones del registro documental se consignan en el informe de entrega. Siguiente tarea V8-7, comprensión de todas las capturas sincronizadas sin conexión, manteniendo barrera y D3. No se inicia V8-7 en esta respuesta.

## 14-dic-2026 · V8-6, límite global del runner ajustado a 15 minutos

La rama b571940 pasó arnés 49287660145 y navegador completo 49287660057, ambos success, intento 1. Tras integrar el mismo SHA en fase-4, arnés 49289566416 success y navegador 49289566372 cancelled. Anotación literal de GitHub del check-run 151653138503: «The job has exceeded the maximum execution time of 10m0s». El registro contiene 1028/1028 y ENTENDI_APROBADO en las cuatro combinaciones antes de ser cancelado, sin una aserción fallida que explique la cancelación. No se publica ese estado en main.

Decisión de infraestructura bajo la autorización vigente de continuar y aceptar recomendaciones: cambiar únicamente timeout-minutes de 10 a 15 en navegador-fase-1.yml para que termine la suite creciente, sin relanzar a ciegas, omitir guiones, cambiar aserciones ni modificar los 5000 ms de fronteras, Vitest, ESLint o ejecutar.mjs. Se mantienen 21 guiones, los mismos umbrales y las mismas máquinas ubuntu-24.04. Alcance técnico total: 13 archivos, dentro de S-14 (14/1100).

Coste verificado antes del cambio: API GitHub devuelve private=false, visibility=public; documentación oficial https://docs.github.com/en/billing/concepts/product-billing/github-actions indica «Standard GitHub-hosted runners in public repositories» como uso gratuito que no reduce el cómputo incluido. No se contrata un runner grande ni servicio nuevo. La modificación no cambia los límites de aceptación del producto. Se verificará de nuevo la CI del commit y de su integración antes de main. Vuelta atrás del ajuste: restituir el valor 10 en un commit nuevo, manteniendo intactas todas las pruebas.

## 14-dic-2026 · V8-6 implementada · CI e integración pendientes

La propietaria autorizó avanzar mientras probaba V8-5 y después confirmó su cierre físico (transcripción literal en la entrada siguiente). Rama ejecutor/v8-6-apodos desde fase-4/main @5f41564. La regla 3.15 del encargo permite avanzar tareas desbloqueadas durante esa espera. No se dedujo ninguna aprobación física: V8-5 se cerró únicamente con su mensaje del 14-dic. **43 % ponderado (11/30), 6/12 entregas V8 cerradas** antes de la aceptación técnica de V8-6. La fase 4 general continúa abierta.

Implementado según V8-6 y D7: guardarApodosAccion valida destino exclusivo, normaliza la lista completa, rechaza más de cinco sin red y usa cuenta de sesión, adaptador y RPC existentes. Campos opcionales en edición de persona y Perfil; ocultos si falla la lectura, excluidos de crear persona y El hogar. Primero guarda la persona y solo escribe apodos si cambió el texto. Si los apodos fallan, conserva la hoja abierta y la revisión actualizada para reintentar. La copia local temporal deja de usarse al recibir contexto nuevo del servidor. Guardar apodos de Perfil tiene botón propio, estado ocupado y error local. Ningún texto sensible se registra.

La tarjeta ofrece guardar el apodo tras una elección explícita, envía la lista completa y suprime la sugerencia con cinco apodos. El olvido está siempre disponible con sesión, sin depender de Gemini ni del consentimiento, con confirmación D7 literal: borra solo pistas, conserva apodos. No se modifican motor, comprension.ts, barrera ni reconciliador A4. entender-acciones.ts recibe únicamente una función nueva al final, conservando el código anterior byte a byte.

Comprobaciones locales: arnés **1028/1028 en 93 archivos**, TypeScript y linter aprobados; build aprobado. Recorrido Entendí con todas las aserciones anteriores y V8-6 aprobado en 390/360 × oscuro/claro, axe 0 y errores_js=[]. Casos nuevos: Sofi → Sofi/Sofita y reapertura, fallo de lista de seis con hoja abierta y reintento sin conflicto de revisión, Benja propuesto/aceptado/reconocido en captura posterior, olvido que elimina pistas y conserva las tres filas de apodos, Mis apodos guardados y persistentes tras recargar. El selector nuevo de Guardar se limita al formulario de Mis apodos y espera la confirmación antes de recargar. Evidencia real: docs/inteligencia/evidencia-v8-6/ (ocho PNG y JSON).

Fuente visual: guía Remo 4.0, campos y HojaInferior existentes; sin CSS, iconos ni dependencias nuevos. Almacenamiento y RPC de 0022 existentes; sin migraciones ni cambios en permisos. CI completa de 21 guiones y publicación se verificarán antes de integrar; sus SHA, runs y despliegue final constarán en la entrega y registro posterior. NO VERIFICADO: iPhone físico de V8-6; la propietaria realizará pruebas en paralelo. No se introduce un requisito de aprobación física adicional que el encargo no establece para V8-6.

Sin Gemini, proveedores adicionales, corpus, solicitudes, prompts, validadores ni datos familiares reales. No se inicia V8-7 en esta entrega. Vuelta atrás: revertir el commit de V8-6 en rama nueva con CI o Vercel Instant Rollback al despliegue anterior, conforme a DECISION-PUBLICACION; los apodos ya guardados permanecen y los datos no se revierten mediante DDL. V8-5 sigue preservada y cerrada.

## 14-dic-2026 · V8-5 cerrada por validación física · V8-6 en desarrollo autorizado

Mensaje de la propietaria al ejecutor, 14-dic-2026, transcripción literal:

> Probé V8-5 en claro y oscuro.
> La vista previa, la elección antes de enviar y la resolución
> de Por revisar funcionan correctamente.
>
> Apruebo el cierre de V8-5.

V8-5 cerrada sobre la entrega publicada @5f41564 (código @ffb705e). Se conserva la evidencia de CI, publicación y las pruebas anteriores. **43 % ponderado (11/30 hitos), 6/12 entregas V8 cerradas**. La fase 4 general sigue abierta. La propietaria ya autorizó avanzar con V8-6 mientras probaba V8-5; no se vuelve a pedir esa autorización. Rama ejecutor/v8-6-apodos desde fase-4 @5f41564.

V8-6 implementada en desarrollo: apodos explícitos de persona e integrante, sugerencia consentida y olvido solo de pistas. Arnés local 1028/1028 en 93 archivos y build aprobados. Recorrido local Entendí con V8-6, V8-5 y las guardas anteriores aprobado en 390/360 × oscuro/claro, axe 0 y errores_js=[]. Falta la CI completa y la integración/publicación, que se registrarán con su evidencia real al finalizar. Se mantienen 6/12 hasta concluir esa entrega. Sin migraciones, proveedores externos ni datos familiares reales. Vuelta atrás de esta etapa: conservar fase-4/main publicados y descartar/revertir en la rama ejecutora mediante commit nuevo, sin datos ni DDL que deshacer.

## 14-dic-2026 · V8-5 integrada y publicada · pendiente exclusivamente de prueba física

Código **ffb705ea611ada991c04abead082da86e06ca9ef** integrado por avance rápido en fase-4 y luego main desde 79eaddb, tras las comprobaciones verdes. Este registro posterior modifica únicamente AHORA, IMPLEMENTATION_STATUS y FASE-4. No cambia el código probado. S-5 de inicio resuelta por dictamen @0c311a8, sin arreglo especulativo del refresco.

| Evidencia | Resultado |
|---|---|
| Arnés local final | 1012/1012, 92 archivos, TypeScript y linter aprobados |
| Arnés de la rama [49188698580](https://github.com/valdivix-coder/norka/actions/runs/49188698580) | success, intento 1 |
| Navegador de la rama [49188698571](https://github.com/valdivix-coder/norka/actions/runs/49188698571) | success, intento 1, suite completa de 21 guiones |
| Arnés integrado en fase-4 [49189839973](https://github.com/valdivix-coder/norka/actions/runs/49189839973) | success, intento 1 |
| Navegador integrado [49189839995](https://github.com/valdivix-coder/norka/actions/runs/49189839995) | success, intento 1; 1012 pruebas, ENTENDI_APROBADO en 390/360 × oscuro/claro, axe 0, errores_js=[]; «Arnés completo aprobado.» |
| Vercel producción de ffb705e | dpl_2QYeBktKr1ahmUZDvyRKTSdGCCYs, READY, target production, alias norka-kappa.vercel.app, región gru1 |
| GET https://norka-kappa.vercel.app/version | {"compilacion":"ffb705ea611ada991c04abead082da86e06ca9ef","region":"gru1"} |
| Alcance técnico de implementación | 13 archivos, 254 líneas añadidas/eliminadas, dentro de S-14; sin dependencias nuevas |
| SQL | no aplica, sin supabase/** ni migraciones |

Las seis huellas protegidas de A4.5 (barrera, reconciliador, acción y tres pruebas) siguen idénticas. El guion Entendí conserva sus aserciones y añade las guardas y escenarios exigidos. Evidencia local versionada en docs/inteligencia/evidencia-v8-5/: ocho PNG de previa/fila y JSON. La suite completa de CI verifica también las nuevas aserciones de foco tras resolver. Código y fuentes congeladas, solicitudes y corpus permanecen intactos.

**V8-5 NO cerrada** hasta recibir la prueba física de la propietaria en el ícono, en claro y oscuro, con sus palabras. Protocolo mínimo: (1) escribir «Comprar pan», ver la previa, elegir «El hogar» antes de enviar y comprobar el resultado sin esa pregunta; (2) enviar «Comprar pañales» sin elegir persona, cerrar el resultado y resolver su fila en Por revisar con «El hogar», comprobando que desaparece. No se repiten navegación, voz ni frecuencias ya aprobadas en V8-4. Comprobar antes «Estás al día» en Perfil. Si falla la prueba física, S-5 antes de tocar código.

**43 % ponderado (11/30), 5/12 entregas V8** sin nueva acreditación. Fase 4 general abierta. No se empieza V8-6. NO VERIFICADO: prueba física de V8-5, comportamiento físico con conectividad intermitente y capacidades de entregas futuras. D3 se mantiene: los ajustes previos no se persisten sin conexión y la captura queda para revisar con aviso. Sin Gemini, proveedores adicionales ni acceso del ejecutor a datos reales. Vuelta atrás del código: git revert de ffb705e en una rama nueva con CI y publicación conforme a DECISION-PUBLICACION, o Vercel Instant Rollback al despliegue anterior de A4 dpl_7jLDxPvd3SsK3nicVmMDLJmmF3kK, siguiendo la señal aplicable. Sin datos, DDL ni variables que deshacer. Los SHA y las comprobaciones del commit documental se consignan en el informe de entrega.

## 14-dic-2026 · V8-5 implementada · comprobaciones e integración en curso, cierre físico pendiente

Autorización vigente de la propietaria: «Comienza avanzando por la prueba 8.5» y «Te doy mi autorización para implementar migraciones y si hay alguna duda en torno a decisiones, yo acepto las sugerencias». No se necesita ni se aplica una migración en esta entrega. Dictamen S-5 incorporado por avance rápido desde claude/dictamen-s5-v8-5 @0c311a8. Se retira el hallazgo histórico de A4.9 por no reproducible, sin modificar router.refresh() a ciegas. Guardas reforzadas con avance ausente inicialmente y window.__sinRecarga, conservando las aserciones previas.

Implementado: espera local de 400 ms y silueta, tarjeta previa con pregunta de un toque, Titular deshabilitado en la previa, barrera antes de mostrar, plan visto original y ajustes enviados al servidor congelado. Cambio posterior del texto incompatible muestra «Algo cambió antes de guardar. Revisa la captura en Por revisar.». El camino en línea conserva ajustes solo en memoria durante el envío local primero; si la captura queda pendiente en la cola los descarta y avisa «Sin conexión: guardé la captura, pero no lo que elegiste. Revísala al reconectar.». Sin campos nuevos en IndexedDB ni cambios de sincronización posteriores V8-7. COMPRENSION_LOCAL=0 impide leer el contexto y dibujar tanto la previa como las fichas de la lista, manteniendo la captura habitual.

Por revisar: solo las capturas propias muestran fichas y pregunta, sin etiqueta/pastilla/título duplicados ni controles de resultado, con ámbito familiar, sesión y revisión verificados por la acción existente. Elegir actualiza y refresca, con salida de la fila al resolver y persistencia tras recargar. Se mantienen Editar/Deshacer/Eliminar. Mensajes de error limitados a la fila que se intentó ajustar. Lecturas ampliadas sin exponer autor ni datos de otra familia. Se reutilizan TarjetaEntendi y clases aprobadas de guía 4.0 §7.10/7.33 y adendas A2/A3, sin CSS ni iconos nuevos.

Evidencia local: arnés 1012/1012, 92 archivos, TypeScript/linter verdes y 11 pruebas nuevas, incluidos interruptor sin I/O y no mutación del plan visto. Build aprobado. Recorrido Entendí completo con casos V8-5 aprobado en 390/360 × oscuro/claro, axe 0 y errores_js=[]. Incluye previa Comprar pan, elección El hogar antes de enviar, resultado sin pregunta, cambio a Comprar pan hoy con aviso y sin tarjeta, Comprar pañales resuelta en la lista sin recarga y ausente tras recargar. Capturas y JSON en docs/inteligencia/evidencia-v8-5/ (v85-previa-* y v85-fila-*). La CI completa de 21 guiones y sus runs, SHA final y publicación se consignan en el informe de entrega, sin presumir resultados antes de concluir.

Incidencias de desarrollo: importación de un módulo nuevo ajustada a ruta relativa para el arnés; caso sintético nuevo cambiado de basura (que el motor ya vincula a El hogar) a compra genérica para verificar una selección pendiente; las recargas de QA reinician su tema, por lo que se fija explícitamente antes de los escenarios nuevos. No se modificaron ni debilitaron aserciones históricas. Se agregó una guarda nueva que conserva el plan visto original incluso al cambiar el texto y elegir un segundo campo, para no reasociar los ajustes por índice. La comparación con A4 mantiene intactos barrera-captura.ts, reconciliar-ajustes.ts, entender-acciones.ts y sus tres pruebas.

**Estado de aceptación:** V8-5 requiere además la prueba física de la propietaria en el ícono, claro y oscuro, de vista previa al escribir, elección antes del envío y resolución de Por revisar con un toque. Hasta que conste en sus palabras permanece NO cerrada. **43 % (11/30), 5/12 entregas V8**, sin nueva acreditación ni inicio V8-6. NO VERIFICADO: esa prueba física y el comportamiento de aprendizaje/sincronización de entregas futuras. Sin Gemini, migraciones, cambios del motor/contratos/prompts/validadores/corpus ni datos familiares reales. Vuelta atrás: git revert en rama nueva con CI y publicación conforme a DECISION-PUBLICACION o Vercel Instant Rollback, sin datos, DDL ni variables que deshacer. Publicación autorizada solo tras CI verde de la rama, avance rápido de fase-4 y comprobaciones en el commit integrado, luego main y producción READY.

## 14-dic-2026 · V8-5 iniciada · diagnóstico del refresco, consulta S-5

Autorización de la propietaria recibida para V8-5 y sus recomendaciones, tras el cierre físico V8-4 y la integración A4 @79eaddb. Rama ejecutor/v8-5-vista-previa desde esa base. 43 % (11/30 hitos), 5/12 V8. V8-5 no cerrada.

Primer punto de A4.9 investigado antes de implementar la vista previa. Build de la base vigente aprobado. Dos guardas aditivas en entendi.py comprueban sin recargar el avance de una captura fechada hoy y la captura original en Por revisar del paso 8. Recorrido local sintético completo de Entendí aprobado en 390/360 × oscuro/claro, axe 0, errores JS 0. JSON en docs/inteligencia/evidencia-v8-5/diagnostico-refresco.json. Conservadas todas las aserciones anteriores, incluida la persistencia tras recargar.

Se corrigió una falsa señal del diagnóstico: «mañana» en domingo queda fuera del avance semanal. Se usó hoy en el nuevo caso. La comprobación definitiva se ejecutó tras recompilar 79eaddb, sin usar como prueba una compilación anterior. El problema histórico de refresco no se reprodujo con estas dos sondas. Causa histórica NO VERIFICADA, sin atribuirla a un arreglo concreto ni declarar ausencia de carreras. A4.9 exige consultar S-5 si no se encuentra la causa: propuesta de continuar con guardas y sin corrección especulativa, registrada en CONSULTAS-AUDITOR.md. Esperar dictamen antes de avanzar al siguiente punto.

Arnés local aprobado: 1001/1001, 91 archivos, TypeScript y linter verdes. La CI del paquete se informa con su resultado real en la entrega, sin presuponerlo. No se modificó código de la aplicación ni se inició implementación de vista previa/ajustes/cola. Sin migraciones, Gemini, corpus, secretos ni datos reales. Fase-4 y main se conservan en 79eaddb. Vuelta atrás: descartar esta rama de diagnóstico o revertir su commit mediante uno nuevo, sin datos ni variables que deshacer. No hace falta trabajo físico de la propietaria para resolver esta consulta técnica.

## 13-dic-2026 · V8-4 cerrada por validación física · integración A4 autorizada

Mensaje de la propietaria al ejecutor, 13-dic-2026, transcripción literal:

> He realizado las pruebas A, B y C en mi iPhone,
> en tema claro y oscuro.
>
> Todas funcionan correctamente.
>
> Apruebo el cierre de V8-4 y autorizo continuar
> con la integración de A4 y posteriormente V8-5.

**V8-4 cerrada**: navegación al primer toque, voz y permanencia de Entendí ante preguntas, selección, Deshacer, frecuencia semanal y edición confirmadas por la propietaria en ambos temas. Se satisface la puerta física de A4.9. **5/12 entregas V8 (41,7 % simple de entregas)**. El avance transversal sigue en **43 % ponderado (11/30 hitos)**. La fase 4 general continúa abierta.

Comprobación local previa al commit documental: vuelve a exceder 5000 ms la misma prueba de fronteras (6139 ms). Se conserva como limitación ambiental ya resuelta por el auditor, sin relanzar ni tocar pruebas. La comprobación canónica de este registro será la CI normal antes de integrar.

A4 conserva las siete huellas A4.5, 7 archivos técnicos y 448 líneas. Código combinado probado @348026e: arnés 49155544096 success (1001/1001, 91 archivos), navegador 49155544123 success (21 guiones, cuatro combinaciones, axe 0, errores JS 0). Registro documental @d50745f: arnés 49158370877 success. Dictamen S-5 incorporado @5ba2de1: tiempo agotado local ambiental, sin cambiar prueba ni límite. Las puntas fase-4/main verificadas antes de integrar son eb96fd9, ancestro de esta rama.

Se autoriza y prepara el avance rápido de fase-4 hasta el commit de este registro, comprobación de CI del commit integrado y luego main según DECISION-PUBLICACION. El SHA final, runs, publicación y cierre del PR #13 se consignan en el informe de entrega, sin presumir resultados. PR #12 no se integra. Sin Gemini, migraciones ni lecturas familiares reales. La confirmación física procede exclusivamente del mensaje anterior.

**Parada A4.9:** no iniciar V8-5 en esta respuesta. Autorización posterior de V8-5 recibida, sin volver a pedirla. Su primer punto será resolver el refresco de Hoy con prueba de regresión, después la vista previa y Por revisar de un toque. Vuelta atrás: revertir A4 mediante nuevo commit y revisión conforme a DECISION-PUBLICACION, sin reescribir historia, datos, DDL ni variables.

## 13-dic-2026 · S-5 resuelta · A4 verde sobre fase-4 publicada, en espera de la prueba física

Dictamen del auditor recibido el 13-dic-2026 e incorporado por avance rápido desde `claude/dictamen-s5-v8-4-1` **@5ba2de19de3a41b1677affc9c23d21e6c1603c79**; resolución íntegra en [CONSULTAS-AUDITOR](../inteligencia/CONSULTAS-AUDITOR.md). No requiere cambios de código, pruebas, límites ni configuración. Esta entrada documental conserva los antecedentes de la parada sin sustituirlos.

Evidencia canónica del commit combinado **348026ebb4ffe187a1a334ca798ff343b6293843** (padres 22fd3f7 y eb96fd9), comprobada nuevamente por el ejecutor mediante la API de GitHub:

- Arnés [49155544096](https://github.com/valdivix-coder/norka/actions/runs/49155544096): **success**, intento 1; **1001/1001, 91 archivos**; fronteras, 20 pruebas en 2700 ms, según el registro verificado por el auditor.
- Navegador completo [49155544123](https://github.com/valdivix-coder/norka/actions/runs/49155544123): **success**, intento 1; **21 guiones** con `set -euo pipefail`; «Arnés completo aprobado.» 1001/1001; `ENTENDI_APROBADO`, pasos 1–8 y 6a–6d en 390/360 × oscuro/claro, axe 0 y `errores_js=[]`; `VERSION_APROBADA` y `ELEGIR_FAMILIA_APROBADO`, según el registro verificado por el auditor.
- **Las siete huellas SHA-256 de A4.5 son idénticas**. Alcance técnico distinto de eb96fd9: **7 archivos / 448 líneas** (440 añadidas y 8 eliminadas, límite 450). Parche A4: `6624d45f3f9f95e66ba6f6e17fa11ff0f691cd57fe04df6da237a3e9fb4aef56`. Esta actualización modifica únicamente AHORA, IMPLEMENTATION_STATUS y FASE-4.

Tiempo agotado local en fronteras.test.mjs (5584/7807/6650 ms) documentado como limitación del entorno; CI canónica 2700 ms; prueba y límite intactos.

**NO VERIFICADO:** causa concreta en la máquina local; el auditor establece que no hace falta para continuar. No se relanza a ciegas ni se modifica el arnés. Los resultados de la CI que se dispare por este commit documental se consignan en el informe de entrega; no se presuponen verdes.

**Punto de parada:** A4 preparada y S-5 resuelta; falta registrar con las palabras de la propietaria la aprobación física de V8-4 en **claro y oscuro** y su cierre. No integrar en fase-4, no avanzar main, no cerrar PR #13 y no iniciar V8-5. Tras esa aprobación: comprobar la punta vigente, conservar A4 sobre ella si avanzó con las mismas huellas y nueva CI; avance rápido de fase-4, comprobaciones del commit integrado y después main según DECISION-PUBLICACION. PR #12 no se integra. **43 % (11/30), 4/12 V8**, sin hitos nuevos. Sin Gemini, migraciones ni acceso a datos familiares. Vuelta atrás de este registro: nuevo commit documental que revierta esta entrada, conservando dictamen y antecedentes; nunca reescribir historia ni modificar las ramas publicadas durante esta espera.

## 13-dic-2026 · A4 sobre eb96fd9: parada S-5, sin integración

Se completó la combinación en la rama ejecutora, conservando las siete huellas exactas de A4 y todos los arreglos publicados de fase-4 @eb96fd9. **No está aceptada esta combinación**: TypeScript y linter pasan, pero `npm run arnes` termina con **1 failed / 1000 passed (1001), 1 failed / 90 passed (91 archivos)**. La única falla es `tests/arnes/fronteras.test.mjs:16`, `TestTimeoutError: Test timed out in 5000ms`, al ejecutar `eslint.lintFiles` del núcleo: 5584 ms y 7807 ms en dos ejecuciones normales. Una comprobación diagnóstica con afinidad de una CPU (`taskset -c 0 npm run arnes`) conserva el límite y las aserciones y falla igual, 6650 ms. No hay infracción de fronteras informada antes del vencimiento; la causa exacta y su reproducibilidad en CI están **NO VERIFICADAS**. No se cambian pruebas, tiempos, configuración, dependencias ni código aprobado. Parada S-5; sin más reintentos locales.

Registros locales: `/tmp/remo-a4-actual-arnes.log`, `/tmp/remo-a4-actual-arnes-2.log`, `/tmp/remo-a4-arnes-un-cpu.log`. La evidencia verde anterior (22fd3f7: arnés 49033132882 y navegador 49033132843) no acredita la combinación actual. No se repitieron build ni navegador sobre esta combinación tras la parada; faltan comprobaciones de su commit. SQL no aplica: sin cambios supabase. Se conserva el trabajo en un commit de la rama ejecutora para revisión; nunca se integra un commit rojo ni se cambia main/fase-4/producción. Consulta documentada conforme al §6 de ENCARGO-EJECUTOR, sin ampliar el alcance técnico de A4 (7 archivos, 448 líneas).

Continúa la puerta física de V8-4: falta confirmación literal en claro y oscuro, incluida la corrección de voz publicada. **43 % (11/30), 4/12 V8**; no se acredita ni inicia V8-5. La vuelta atrás sigue siendo conservar las ramas publicadas y revertir en una rama nueva si lo ordena el auditor; no se aplica DDL ni se altera el historial.

## 13-dic-2026 · A4 retomada sobre fase-4 publicada · sin integrar, falta cierre físico

Al retomar, A4 @22fd3f7 ya tenía **arnés 49033132882 y navegador completo 49033132843 success** (986/986, 88 archivos y 19 scripts; primera ejecución normal). Build y contraprueba aprobados; Vercel dpl_5AgwfXCQZUFPTH4YFjBJzkLYekon READY, target null. Es la evidencia de la base anterior, no de los cambios posteriores.

Mientras tanto, el auditor publicó otros avances: **fase-4 y main @eb96fd93a532fb2b912f92928c3baf153c79c8f8**, con corrección del autocierre por voz, versión visible, datos de navegador ajustados a semana civil y selección de familia. Se conserva íntegro ese trabajo. Conforme a A4.9 («A4 espera y se rehace sobre el arreglo»), se incorpora fase-4 actual **solo en ejecutor/v8-4-1-barrera**, sin rebase, push forzado ni cambios en main/fase-4. Solo hubo conflictos en AHORA/IMPLEMENTATION_STATUS: se conservaron ambos registros históricos. **Las siete huellas técnicas de A4 siguen idénticas**; no se corrige a mano ningún archivo aprobado. Se repiten arnés/build y navegador completo sobre la combinación; los totales incluirán las nuevas pruebas heredadas de versión/familias y los resultados se informarán al terminar. No se presentan como si fueran la antigua base 986/19.

La instrucción vigente de uso de la propietaria está en **DECISION-PUBLICACION.md**: teléfono mediante el ícono/la dirección única **https://norka-kappa.vercel.app**, sin pedir vistas previas distintas. Esta rama no se publica ni integra mientras falte la puerta física. El registro de una prueba parcial de la tarjeta no equivale a aprobación completa en **oscuro y claro** ni a cierre de V8-4. A4 no requiere otra prueba física propia. PR #13 sigue abierto hasta la integración condicionada; PR #12 no se integra. No se inicia V8-5; su primer trabajo sigue siendo el refresco de Hoy de A4.9.

**43 % (11/30), 4/12 V8**, sin acreditación nueva; matriz y fe de erratas N07 de A4 conservadas. Sin Gemini, DDL/migraciones, edición del motor/contratos/corpus ni acceso familiar real. NO VERIFICADO: confirmación física completa e integración A4. Vuelta atrás de esta preparación: conservar fase-4/main publicados, descartar/revertir el merge solo en la rama ejecutora mediante commit nuevo si fuera necesario; nunca reescribir referencias remotas ni retirar avances ajenos. El informe de entrega registra SHA y CI finales de esta rama.


## 12-dic-2026 · Adenda A4 / V8-4.1 preparada en rama · integración pendiente de teléfono

Dictamen oficial **S-10 D1–D8 resuelto por Adenda A4** de ENCARGO-IA-V8, rama claude/adenda-v8-4-1 @443cb16. Rama ejecutora **ejecutor/v8-4-1-barrera** desde esa punta, que contiene fase-4 @33606f1 y el PR #13 @3ca148c. Las propuestas anteriores se conservan como antecedentes: rigen las decisiones A4, incluido el descarte offline actual (sin persistencia nueva) y el rechazo de sobre con offsets. No se implementa V8-5.

Aplicado `adenda-a4.diff.txt` con `git apply`; SHA-256 **6624d45f3f9f95e66ba6f6e17fa11ff0f691cd57fe04df6da237a3e9fb4aef56**, siete huellas posteriores idénticas a A4.5. Barrera antes del RPC para intención/riesgo, reconciliación exacta de lo visto y saneado de monto/hora. La captura original queda «Por revisar»; no es una bandeja nueva ni ejecución de consultas. Sin ajustes se conserva compatibilidad con V8-4.

**986/986 en 88 archivos**, TypeScript/linter y build aprobados. Guardas exactas: 6 de las 189 frases de desarrollo retenidas, 18 mal resueltas de los 60 y ninguna de las 36 favorables de la partición mecánica original. Contraprueba en copia temporal de src y de entender-barrera.test.ts sin alterar la prueba: desactivar solo motivoRevision y planSeguro en el controlador temporal → **4 failed / 3 passed (7), exit 1**; fallan pregunta, hecho pasado, vocativo y saneado de monto. Controlador real intacto: **445785ff7243a9654dbe7fd18bc784e6da06426a325bb6fc27ea43b056eb4780**. Contraprueba negativa deliberada, no CI roja de la rama. La CI, el navegador completo (19 scripts, paso 8 Entendí en cuatro combinaciones, axe 0) y los SHA/runs finales se comprueban en el informe; no se afirman verdes por anticipado.

A4.6: matriz sincronizada con actas de fase 3 (**43 %, 11/30; 36,7 % simple**, pesos 3+20+20), sin acreditar ningún hito nuevo ni cambiar otros renglones. Fe de erratas del auditor agregada al diagnóstico: N07 debe leerse PARCIAL; lectura corregida **29/7/12/6/6/0**, sin editar casos.json, diagnostico.mjs ni resultados.json. Los 60 son desarrollo porque A4 se diseñó con ellos: no aceptación ni examen humano.

**No se avanza fase-4**: V8-4 sigue pendiente de aprobación física literal en **oscuro y claro** y de su cierre. La vista previa de fase-4 @33606f1 se conserva para esa prueba: Familia al cargar/desplazarse/Agregar desde plantillas al primer toque, captura voz/texto, Entendí, ajuste, edición, Deshacer y «Todos los domingos». **A4 no requiere prueba física propia**. Tras esa confirmación y con esta rama verde: avance rápido a la punta A4, CI del commit integrado, documentación y cierre del PR #13 con comentario del SHA integrado, **sin fusionarlo por GitHub**. Hasta entonces PR #13 permanece abierto; PR #12 no se integra.

**43 % (11/30), 4/12 V8 cerradas, sin nuevos porcentajes.** Sin Gemini, migraciones, SQL 0001–0022, motor entender-cl.ts, comprension.ts, interpretacion.ts, prompts, validadores, corpus, solicitudes, variables, main ni producción. A4 solo siete archivos técnicos aprobados y estos cinco documentos. SQL no aplica por ausencia de supabase/**. NO VERIFICADO: teléfono, integración A4 y actualización inmediata de Hoy. Este último hallazgo es previo y diferido por A4.9: V8-5 debe corregirlo primero con prueba que falle sin el arreglo; no se corrige ahora.

Vuelta atrás prevista: nuevo git revert del commit A4 en rama, arnés/navegador y avance rápido autorizado; no hay datos/DDL/variables que deshacer y COMPRENSION_LOCAL=0 conserva el apagado. Antes de integración basta mantener esta rama sin publicar en fase-4. Capturas retenidas permanecen en Por revisar. Punto actual: terminar comprobaciones y esperar confirmación física; no cerrar/integrar por anticipado ni comenzar V8-5.


### Evidencia literal de la contraprueba A4 (copia temporal, no rama)

```text
CONTRAPRUEBA_EXIT 1
 FAIL  tests/arnes/entender-barrera.test.ts > «¿Quién lleva a Sofía al dentista mañana?» queda «Por revisar» (consulta) sin llamar a la aplicación
 FAIL  tests/arnes/entender-barrera.test.ts > «Ya llevé a Sofía al dentista ayer» queda «Por revisar» (hecho) sin llamar a la aplicación
 FAIL  tests/arnes/entender-barrera.test.ts > «Pedro, lleva a Sofía al dentista mañana» queda «Por revisar» (destinatario) sin llamar a la aplicación
 FAIL  tests/arnes/entender-barrera.test.ts > una tarea clara se aplica igual que antes y el plan enviado pasa por planSeguro
 Test Files  1 failed (1)
      Tests  4 failed | 3 passed (7)
CONTROLADOR_REAL_INTACTO 445785ff7243a9654dbe7fd18bc784e6da06426a325bb6fc27ea43b056eb4780
```

Se copiaron src/, package.json, tsconfig.json y la prueba aprobada a un directorio temporal; la prueba conserva su SHA. Solo en el controlador temporal: motivo=null y plan=conciliado.plan. Vitest ejecutó entender-barrera.test.ts con los mismos mocks; no fue un fallo de infraestructura. Se eliminó la copia temporal y se verificó la huella de la aplicación real. El arnés positivo real permanece 986/986. El informe de entrega cita la CI y el commit finales.

## 12-dic-2026 · V8-4.1 · diagnóstico y continuidad propuestos, pendiente S-10

Encargo oficial de la propietaria: consolidación semántica **documental**, 60 casos sintéticos y propuesta al auditor, sin modificar motor/contratos congelados ni adelantar V8-5. Rama **ejecutor/v8-4-1-consolidacion-semantica** desde **fase-4 @33606f1**. PR #12 **abierto y en borrador, no fusionado**, auditoría leída en 7426da59b323a8cd615834d2a87f0eed399b1bba; no se integra su rama. No se encontró V8-5 integrada ni confirmación física posterior.

Ejecutado núcleo real sin red: **60/60, 60 frases distintas**, diez por categoría; **30 correctos, 6 parciales, 12 incorrectos, 6 ambigüedades bien resueltas, 6 mal resueltas, 0 no ejecutados**. Siete sondas de ajustes, simulación de sincronización con puertos en memoria, límite once acciones y contexto doble. Son contraejemplos frente al objetivo de producto, **no exactitud global ni examen humano**. Una primera batería tenía un control repetido: se conserva su antecedente y se sustituyó por otro control rotulado antes de reejecutar; conteos agregados idénticos. Ningún esperado se adaptó al motor para mejorar la nota.

Tres entregables en docs/inteligencia/: **PROPUESTA-V8-4-1-COMPRENSION.md**, **DIAGNOSTICO-60-CASOS-V8-4-1.md**, **PLAN-OPTIMIZADO-V8-CONTINUIDAD.md**. Evidencia y runner en **evidencia-v8-4-1/**; SHA de esperados **e3388861eca1e049a270fa10beac7306e09b35ce56b85593f3d10875e3390ca9**. Consulta **S-10 D1–D8** arriba en CONSULTAS-AUDITOR.md: intención/efectos, identidad/ajustes, conservación offline, roles/segmentación/correcciones, monto/hora, evaluación humana, olvido/privacidad y gobierno. M10 devuelve dos elementos frente a tres esperados; C02 interpreta 35 lucas en palabras como 5000; A02/A03 descartan ajuste si cambian título/cantidad. Los riesgos de ajustes previos son de la futura V8-5: V8-4 actual no envía correcciones previas.

Comprobaciones de base: arnés 49013472449/49014040173 success, navegador 49013029734 success (19 scripts; código idéntico a c686415), SQL 48941465218 success y sin SQL nuevo. El arnés se ejecuta antes de commit; enlaces/SHA/CI de esta propuesta se informan en su draft PR y entrega. No hay cambios de interfaz ni necesidad de repetir navegador/SQL para esta documentación. Una importación no usada del runner nuevo se corrigió tras linter; no se alteró ninguna prueba oficial.

**43 % ponderado (11/30), fase 4 abierta, V8-0…3 cerradas (4/12). V8-4 técnicamente integrada y pendiente de prueba física.** La matriz antigua aún dice 23 %; se consulta esa discrepancia sin recalcular ni acreditar. Prueba de teléfono pendiente en **claro y oscuro**: cargar Familia/desplazarse/Agregar desde plantillas al primer toque; voz/texto, Entendí, ajustar fichas, editar, Deshacer, «Todos los domingos». Instrucciones ya entregadas; falta confirmación literal, no se deduce de este nuevo encargo.

Alcance: solo diez archivos documentales/diagnóstico, expresamente solicitados; ningún src/, prueba histórica, contrato, corpus/solicitud, SQL, marca, variable, main o producción cambia. Sin Gemini, migraciones ni datos familiares reales. **No fusionar esta propuesta ni adelantar V8-5:** esperar el dictamen S-10; no se ejerce A-6 para integrar una propuesta sin aprobación propia. NO VERIFICADO: voz real, precisión de población, escritura/autorización SQL en esta batería y piloto. Vuelta atrás: cerrar draft o revertir únicamente el commit documental/runner; no hay efectos de datos que revertir.


## 12-dic-2026 · V8-4 integrada técnicamente · espera prueba física, no acreditada

Autorización literal de la propietaria: «Autorizo integrar claude/adenda-v8-4-a3 en fase-4.» Ejecutado avance rápido **9668f72** (adenda A3, desde 3b6c751), incorporada sin conflictos en ejecutor/v8-4-tarjeta. Respuesta exacta registrada bajo S-5. Parche `adenda-a3.diff.txt` aplicado con `git apply`: las tres huellas previas y cuatro posteriores coinciden; también se conservan A1 y las dos huellas de A2. Código **c6864157ab7c72c06ff27f2548b64132aef5e846**: solo PantallaReal, nueva prueba Hidratación, línea del ejecutor y las dos líneas autorizadas de Captura, más la respuesta documental. Plantillas y las demás aserciones históricas intactas.

**935/935, 85 archivos; TypeScript/linter y build aprobados.** [Arnés 49012037944](https://github.com/valdivix-coder/norka/actions/runs/49012037944) y [navegador completo 49012037964](https://github.com/valdivix-coder/norka/actions/runs/49012037964) **success en el primer intento, sin relanzadas**. Salida literal: `Arnés completo aprobado.` **19 scripts**: Hidratación conserva desplazamiento (903 px en CI) y foco antes de navegar; un toque abre Plantillas y enfoca el título en 390/360. Plantillas y Captura pasan; Entendí pasa las cuatro combinaciones (390/360, oscuro/claro), pasos 1–7 y 6a–6d, medidas A2, **axe 0 y errores_js=[]**. Localmente pasan build y los cuatro recorridos afectados; la suite completa se acredita en CI con su navegador fijado. Se conserva el fallo anterior como antecedente, no se oculta ni se reintenta para obtener verde.

Código integrado por avance rápido **fase-4 9668f72 → c686415** tras esas comprobaciones. Vercel de la entrega **dpl_ASe6451czg1UKfVrYYis6NhqPyBX**, READY, target null. Las ejecuciones y el despliegue de la punta final integrada se comprueban en el informe; no se afirman sus estados antes de terminarlos. El registro documental posterior se integra solo después de arnés y Vercel verdes, conservando código idéntico. **S-5 resuelta técnicamente**: no hace falta otra consulta al auditor para A3.

Evidencia: **evidencia-v8-4/S5-RESUELTO.json**, con SHA, huellas antes/después, JSON literal de Hidratación/Entendí extraído del registro CI y las salidas locales. [Artefacto 16632734212](https://github.com/valdivix-coder/norka/actions/runs/49012037964/artifacts/16632734212), capturas de los recorridos. **NO VERIFICADO:** contenido del ZIP en este entorno (descarga HTTP 403); los resultados sí están verificados por el registro CI y archivos locales. Para consultar las capturas, abrir ese artefacto en GitHub. Guía 4.0 §§4.1, 4.3, 6.1, 7.10, 7.33 y 12; foco accesible conservado durante hidratación y movido solo al navegar.

**Pendiente exclusivamente de la puerta física:** la propietaria debe probar la vista previa de fase-4 en **oscuro y claro**, incluida Familia → desplazarse apenas cargue → un toque en «Agregar desde plantillas», y la tarjeta Entendí al enviar/ajustar/editar/deshacer; comprobar la frecuencia «Todos los domingos». No hacen falta cronómetros. Solo se acredita V8-4 cuando confirme que ambos temas funcionan. **43 % ponderado (11/30), 4/12 entregas V8 cerradas; no se acredita 5/12.** Fase 4 abierta, sin cerrar tareas adicionales de Reparto. **No se adelanta V8-5.**

Sin nuevas migraciones, cambios del motor/contratos congelados, solicitudes, corpus, variables, Gemini, lecturas familiares reales, main ni producción. SQL idéntico al aprobado (referencia 48941465218 success). NO VERIFICADO: iPhone físico y adopción/precisión con corpus humano sellado; confirmar teléfono y medir aceptación en su tarea prevista. Vuelta atrás: nuevo `git revert` de c686415 en rama, con revisión/CI antes de integrar; retira A3 y reintroduce el comportamiento anterior del encabezado. No forzar referencias ni deshacer datos; no hay DDL. Antecedentes inferiores conservados.


## 12-dic-2026 · V8-4/A2 visual aprobada en pruebas · S-5 en navegador completo

Autorización literal de la propietaria: «Autorizo integrar claude/adenda-v8-4-a2 en fase-4.» Ejecutado **fase-4 9ffae2a → 3b6c751131f36b2fb199cf3ba22d7d00ecc9b404**, por avance rápido. Adenda incorporada en ejecutor/v8-4-tarjeta; respuesta exacta anotada bajo S-10 visual. Parche aplicado con `git apply`, código **f318479aca0e2d5924a64c843093421c9c8bb99e**. Las cuatro huellas antes/después coinciden con A2. Solo cambian CSS y prueba A2, más la respuesta documental; no se alteran motor, contratos congelados ni migraciones. A1 conserva sus dos copias exactas.

**Arnés 935/935, 85 archivos**, TypeScript/linter aprobados; [CI 49001464223](https://github.com/valdivix-coder/norka/actions/runs/49001464223) success. Build aprobado. `ENTENDI_APROBADO`: cuatro combinaciones (390/360, oscuro/claro), pasos 1–7 y 6a–6d, **axe 0 y errores_js=[]**, con medidas A2 de alto/bordes/recorte/tinta/sombras. Guía 4.0 §§4.1, 4.3, 6.1, 7.33 y 12. Resultado, huellas, SHA y límites en **evidencia-v8-4/S10-A2-RESUELTO.json** (nuevo, exigido explícitamente por A2 paso 6); antecedente CONTRASTE intacto. Vercel **dpl_BVie9rp1b7xjgnTaDj8xMEJ78WoR**, READY, target null.

**No se cumple la puerta del navegador completo:** [run 49001464297](https://github.com/valdivix-coder/norka/actions/runs/49001464297) failure en **plantillas.py:21**, antes de llegar a Entendí. Tocar «Agregar desde plantillas» deja la URL en Familia. Reproducido con el script histórico intacto en local; instrumentación sintética separada registra primer clic en SECTION, sin petición de navegación; el segundo sí llega a A y navega. La causa queda NO VERIFICADA. Una hipótesis acotada (retirar la clave añadida al contenedor) no corrigió el fallo y fue restaurada, sin cambios persistentes. No se cambian esperas/aserciones ni se acepta el segundo clic. **S-5 registrada arriba en CONSULTAS-AUDITOR.md** con evidencia y pedido de corrección en código y alcance, sin relanzar CI a ciegas.

NO VERIFICADO: recorrido completo aprobado e iPhone físico; se comprobarán tras resolver S-5, con los 18 scripts, CI y luego prueba de la propietaria en ambos temas. Obstáculos locales de herramientas conservados: ffmpeg ausente, diferencia PWA del Chromium del sistema y fallo de espacio al preparar el navegador de CI; no se confunden con el fallo de Plantillas reproducido. Entorno temporal retirado y espacio recuperado. **La implementación no se integra en rojo**: fase-4 queda en 3b6c751; rama de trabajo conserva el código para revisión. Ninguna migración nueva; SQL no cambia (referencia 48941465218 success). Sin Gemini, datos familiares reales, variables, main ni producción.

**43 % ponderado (11/30), 4/12 entregas V8 cerradas; V8-4 pendiente, no se acredita 5/12.** Fase 4 abierta, sin cierre adicional de Reparto. Vuelta atrás: revertir f318479 en la rama de trabajo para retirar A2; revierte CSS y la prueba, sin DDL ni datos. Fase-4 todavía no lleva la tarjeta. Sigue dictamen S-5 y terminar V8-4; no se adelanta V8-5 ni se pide probar una entrega no integrada.


## 12-dic-2026 · V8-4 implementada para revisión · nueva S-10 visual, sin cierre

Autorización textual de la propietaria: «Autorizo integrar claude/adenda-v8-4 en fase-4». Ejecutado avance rápido **06458f6 → 9ffae2a**, luego incorporación sin conflictos en **ejecutor/v8-4-tarjeta** (merge **032efaa**). La respuesta exacta del auditor está bajo la consulta de recurrencia. A1 copiada con `cp`, sin editar originales ni copias: comprensión **ac3fab78f36e1245a96c23d552480c9e3d893cdc40e7e610559d335e83e325b5** y pruebas **1b455289b570a3395b33270f06e06b4f1c30908bf920c20108a48bfc9006b713**. Ambas parejas SHA-256 idénticas; arnés de A1 **913/913**.

Implementada tarjeta posterior al guardado, contexto de servidor, pregunta prioritaria, ajustes, pistas, propuesta, edición, Deshacer y cierre por voz con pausa al tocar; apodos sin conexión de guardado (V8-6), sin pregunta previa (V8-5). Mensajes y bloque CSS exactos del encargo. Emulación REST exclusivamente sintética, familia nueva aislada; familias y pruebas históricas conservadas. La lógica de A1 conserva frecuencias al convertir, ajustar y editar. **Arnés 935/935, 85 archivos, TypeScript/linter aprobados; build aprobado.** Navegador específico local completo en oscuro 390/360, incluidos 6a–6d, pasa; claro 390 falla antes de completar por contraste. No se acredita el recorrido completo.

**Nueva S-10:** el CSS exacto de ENCARGO-IA-V8 §8 («Copia este bloque tal cual») produce Salud **#038058** sobre **#d7ebe4**, 12 px, contraste **3,99:1** frente a **4,5:1** (axe-core 4.10.3); botones de datos **36 px** frente a **44 px** de guía 4.0 §§6.1/12. Diagnóstico en `docs/fases/evidencia-v8-4/S10-A2-CONTRASTE.json`; consulta y propuesta mínima A2 arriba en CONSULTAS-AUDITOR.md. Dos reglas temporales equivalentes en el DOM dan axe 0 y 44 px en esa pantalla, sin modificar el CSS del producto. Se pide dictamen concreto, no rebajar aceptación ni ocultar el fallo. La implementación se conserva en la rama para revisión; **no se integra en fase-4 con el navegador rojo**. Los enlaces/estado de CI y el SHA de entrega se informan en el informe final: no se afirman verdes por anticipado.

**V8-4 no cerrada. 43 % ponderado (11/30), 4/12 entregas V8 cerradas; fase 4 abierta.** Fase-4 queda solo con la adenda @ 9ffae2a. Sin Gemini, migraciones nuevas, lecturas familiares, secretos, variables, main ni producción. SQL no cambia; referencia vigente 48941465218 success. NO VERIFICADO: claro completo (incluido 360 px), recorrido completo con todos los scripts y prueba física de la propietaria; se comprobarán tras A2 con navegador completo/CI y luego vista previa de fase-4. La primera ejecución completa local no llegó a las pruebas porque faltaba Chromium de Playwright; el diagnóstico posterior usa Chromium instalado, sin alterar aserciones. No se pide probar una vista previa no integrada. Vuelta atrás: revertir solo esta implementación en su rama; fase-4 y la base quedan intactas, sin DDL. Sigue resolución S-10 y cierre V8-4; no V8-5.


## 12-dic-2026 · V8-4 detenida por S-10 · recurrencia de responsabilidades

Autorización: «Si, continúa con v8.4». Rama **ejecutor/v8-4-tarjeta** desde fase-4 @ **06458f66dd98e2f4e37c8f9a81eef682d8484612**. Leída la guía gráfica 4.0 completa y el alcance V8-4. La lectura previa detecta una contradicción entre la proyección de fichas de V8-3 y V8-4(b)4/(c)4/(d)6: el plan conserva recurrencia, pero la ficha no la incluye; además se exige repeticion=null al convertir. La regla de render prescrita produciría «Sin plazo», mientras el navegador exige «Todos los domingos».

Reproducido con el núcleo real y datos sintéticos, en dos casos: responsabilidad completa al guardar y conversión tras ajuste (esta última simula la actualización literal del encargo, no una UI construida). [Salida de la sonda](evidencia-v8-4/S10-RECURRENCIA.json); ejecutar `node docs/fases/evidencia-v8-4/repro-s10.mjs`. Consulta S-10 con referencias, alternativa recomendada de separar recurrencia activa de repeticion pendiente y alternativa B registrada arriba en CONSULTAS-AUDITOR.md. El ejecutor no elige ni cambia el contrato de ficha sin el dictamen. No se construyó la interfaz ni se tocaron pruebas, motor, estilos, mensajes o SQL para eludir la contradicción.

**V8-4 no cerrada ni integrada.** Fase 4 abierta; 4.0 y V8-0 a V8-3 cerradas. **43 % (11/30 hitos), 4/12 entregas V8 cerradas**; no se acredita 5/12. Se conservan 0021/0022 sin cambios. Sin Gemini, datos familiares, variables, main ni producción. NO VERIFICADO: tarjeta V8-4, build/recorrido de esta interfaz y prueba de la propietaria; dependen de resolver S-10. Arnés del estado de base se comprueba antes del commit documental; sus resultados se entregan en el informe. Vuelta atrás: revertir solo este registro y la sonda; no hay cambios ejecutables de la aplicación ni de datos. Sigue el dictamen S-10 y luego V8-4; no se adelanta V8-5.

## 12-dic-2026 · V8-3 · evidencia de cierre y situación de fase 4

Código de la entrega **9da234fc1719a40c8d9467548ac4ffbd5166f140**, en ejecutor/v8-3-datos-locales. Local: **906/906 pruebas, 82 archivos**, TypeScript y linter aprobados; **68 nuevas**, sin alterar pruebas históricas, motor, corpus, solicitudes, contratos ni validadores congelados. El núcleo separa ajustes/fichas/Deshacer; el adaptador conserva los filtros/proyecciones exactos y aísla familia/autor; las acciones usan cuenta de sesión, listas cerradas de entrada/error y solo categorías en registros. Borrar fecha elimina su hora dependiente según el check ya existente en 0005.

Evidencia de código: [arnés 48984280925](https://github.com/valdivix-coder/norka/actions/runs/48984280925) **success**; [navegador completo 48984280898](https://github.com/valdivix-coder/norka/actions/runs/48984280898), comprobación obligatoria de la entrega. Vercel **dpl_3msBhMFX9pf7eE2uRn7dajfxpiSk**, READY, SHA 9da234f, target null, gru1. SQL no cambia: [48941465218](https://github.com/valdivix-coder/norka/actions/runs/48941465218) success en fase-4 @ 8523bff; migraciones 0021/0022 ya aplicadas/verificadas, no se reaplican ni se consultan filas familiares. Este registro documental se integra por avance rápido después de su arnés verde y el navegador verde del código idéntico; el cierre se confirma con SHA/ejecuciones de la punta integrada en el informe. Nunca integrar en rojo.

**Estado del plan al cerrar esta puerta:** fase 3 aprobada; fase 4 abierta, con **4.0 y V8-0 a V8-3 cerradas**. V8 lleva **4/12 entregas técnicas (33,3 % de tareas, no precisión ni adopción)**. El plan transversal mantiene **43 % ponderado (11/30 hitos)**; no es el avance total de la app ni de la fase 4. Siguen pendientes de cierre las tareas de Reparto **4.1 propuestas/avisos; 4.2 pantalla Avisos; 4.3 avisos al teléfono; 4.4 fórmula de carga; 4.5 Equilibrio; 4.6 sugerencia de traspaso; 4.7 prueba con cinco personas**. V8 tiene prioridad. Puerta de fase 4 y fusión en main siguen sin aprobar; no se deducen de esta autorización de V8-3.

**Nada visible nuevo todavía.** NO VERIFICADO: captura/tarjeta conectada a estas acciones (V8-4), pregunta previa (V8-5), interfaz de apodos/olvido (V8-6), sincronización integrada (V8-7), corpus humano sellado (V8-8), iPhone físico. La aceptación futura de V8 no se sustituye por el corpus de desarrollo. No se llama a Gemini ni se modifican variables, main o producción Vercel; sin dependencias ni migraciones nuevas. Vuelta atrás: git revert de V8-3 con arnés y navegador verdes; aún sin llamador en interfaz y sin DDL nuevo. Conservar funciones/filas de 0021/0022. Sigue **V8-4 · tarjeta Entendí después de enviar**, con autorización posterior al informe. Antecedentes inferiores intactos.

## 12-dic-2026 · V8-3 · datos y acciones de comprensión local implementados

Autorización de la propietaria: «Continúa con v8.3 y dime cómo quedó la fase 4». Rama **ejecutor/v8-3-datos-locales**, desde fase-4 @ **7fa2964ee4ff40d40e40aa563f33210a73ad30ee**. V8-2 quedó cerrada en esa punta: [arnés 48942270630](https://github.com/valdivix-coder/norka/actions/runs/48942270630) y [navegador completo 48942270697](https://github.com/valdivix-coder/norka/actions/runs/48942270697) success, Vercel **dpl_E6MgDwkc7gZ5kP8uXjUV9ppnuHmz** READY, target null, gru1. SQL vigente de V8-1 [48941465218](https://github.com/valdivix-coder/norka/actions/runs/48941465218) success; 0021/0022 aplicadas y verificadas, sin cambios en esta tarea.

V8-3 implementa núcleo de contexto/ajustes/fichas/Deshacer, adaptador de servidor para contexto, captura y los cuatro RPC, y tres acciones autenticadas. La lectura de captura del paso 3 vive en el mismo adaptador, con la proyección y filtros exactos de familia, captura y autor. No hay consultas desde componentes ni lecturas familiares reales durante el desarrollo. La cuenta procede de la sesión y debe coincidir con cuentaEsperada; toda fila se comprueba contra familia_id. HTTPS, timeout 10 s, no-store y redirect:error. Ningún texto, nombre, apodo, título ni id se registra: solo categorías técnicas cerradas.

Pruebas locales **906/906, 82 archivos**, TypeScript/linter aprobados; **68 pruebas nuevas** de núcleo, transporte falso y acciones, además de las 36 del motor y sus guardas anteriores. Cubren cinco lecturas aisladas, proyección mínima, cada mensaje de error del encargo, cuerpos exactos de los cuatro RPC, sesión/autor, límites y extras, interruptor COMPRENSION_LOCAL, idempotencia, captura modificada/en proceso, fallos de red, ajustes válidos/ajenos, conversión a responsabilidad y contrato congelado de Deshacer. Al quitar la fecha se quita la hora dependiente para conservar el check de 0005; no se modifica SQL. Compatibilidad de recurrencia solo en la asignación tipada, sin alterar el motor ni el contrato congelado. La primera prueba detectó importaciones de alias no resolubles en el ejecutor de pruebas; se corrigieron las importaciones del código, sin modificar pruebas históricas ni su configuración.

Esta entrega necesita CI de arnés y navegador completo verdes antes de integrarse por avance rápido; la evidencia de la punta integrada se informa en el cierre. No se adelanta V8-4. **Nada visible nuevo**: aún no hay llamador de estas acciones desde la captura; la tarjeta Entendí corresponde a V8-4. NO VERIFICADO: experiencia integrada de captura/tarjeta (V8-4), ajustes previos de la hoja (V8-5), apodos visibles/olvido (V8-6), iPhone físico y aceptación humana (V8-8). No hubo migraciones, Gemini, cambios de variables, main ni producción Vercel.

Estado del plan: **43 % ponderado (11/30 hitos), sin incremento**. Fase 3 aprobada; fase 4 abierta, 4.0 cerrada; prioridad V8 sobre Reparto. V8-0 a V8-2 cerradas y V8-3 en integración (al cerrar serán **4/12 entregas técnicas, 33,3 % de tareas V8**, no precisión ni adopción). Las tareas 4.1–4.7 siguen pendientes de cierre: propuestas/avisos, pantalla Avisos, avisos al teléfono, fórmula de carga, Equilibrio, traspaso y prueba con cinco personas. Se conservan los servicios de propuestas y avisos existentes de fase 3, que no equivalen a cerrar 4.1. La aprobación de fase 4 y su fusión no se dan por recibidas.

Vuelta atrás: revertir V8-3 con arnés/navegador verdes; sin consumidores nuevos todavía y sin cambios de esquema. Conservar funciones y filas de 0021/0022; cualquier reversión DDL requiere otra migración revisada. Se conservan los antecedentes inferiores. Sigue V8-4 (tarjeta después de enviar), con autorización posterior a este informe.

## 12-dic-2026 · V8-2 · registro de cierre y puerta de integración

Motor y pruebas exactos del auditor, código **807fcd4795b03616b5ab0adf046275f7ffeb91db**, rama ejecutor/v8-2-motor-local. Local: **36/36** específicas y **838/838, 80 archivos**, tipos/lint aprobados; métrica MEDICION_LOCAL_V8 idéntica a la línea base (189 casos / 236 acciones, cero personas/fechas/horas inventadas). No es aceptación ni adopción: el corpus humano sellado sigue en V8-8.

Evidencia: [arnés 48941605699](https://github.com/valdivix-coder/norka/actions/runs/48941605699) **success**; [navegador completo 48941605753](https://github.com/valdivix-coder/norka/actions/runs/48941605753), comprobación obligatoria de la entrega. Vercel **dpl_Acyx3EMXKEFKJKAz1AXE1ANuo69q**, READY, SHA 807fcd4, target null. SQL no cambia en V8-2: [48941465218](https://github.com/valdivix-coder/norka/actions/runs/48941465218) **success** en fase-4 @ 8523bff (V8-1 integrada). Las ocho huellas SQL y tres pares fuente/copia del motor se conservan en las entradas inferiores; son idénticos al encargo §13.

Este registro solo documental se integra por avance rápido después de su arnés verde y del navegador completo verde del código idéntico; el cierre queda sujeto a la verificación final de la punta integrada, con SHA y ejecuciones en el informe de la entrega. No se integra un commit rojo. Antecedentes conservados; ninguna prueba se edita para que pase.

**43 % (11/30), sin hito nuevo.** V8-1 aplicó/verificó 0021/0022 con las autorizaciones exactas; V8-2 no aplica migraciones adicionales. NO VERIFICADO: motor conectado a captura/servidor (V8-3), tarjeta (V8-4), corpus humano (V8-8), iPhone físico. SQL local no pudo iniciar por falta de espacio; sí pasó PostgreSQL aislado en CI. Un arnés local quedó bloqueado por spawnSync EPERM del sandbox y pasó con procesos habilitados, sin cambiar archivos de pruebas. Sin Gemini, datos familiares, main ni producción Vercel.

Vuelta atrás: revertir V8-2 con arnés/navegador verdes; nadie llama todavía al motor. Conservar funciones/filas de 0021/0022; DDL de reversión solo por migración revisada. Sigue V8-3, sin adelantarla. Consulta de olas: bienvenida ya implementada en fase 2; mar calculado de Hoy/Pronóstico (§7.30/7.31/8.4) aún sin tarea explícita en el plan; requiere asignación del auditor, sin bloquear V8.

## 12-dic-2026 · V8-2 · motor local copiado y probado

La propietaria autorizó V8-1 y continuar V8-2 tras terminarla, en su mensaje al ejecutor del 12-dic-2026. Se ejerce esa autorización explícita para estas dos tareas en esta respuesta, conservando ramas y puertas separadas. **V8-1 cerrada**: avance rápido **550b27f → 8523bffdaeb53295ae125743bd5d4c46534435e3**, con [arnés 48940768977](https://github.com/valdivix-coder/norka/actions/runs/48940768977), [SQL 48940769007](https://github.com/valdivix-coder/norka/actions/runs/48940769007) y [navegador completo 48940767707](https://github.com/valdivix-coder/norka/actions/runs/48940767707), success. Vercel **dpl_7siGP652dbqo4ZwMGDoc21xRX29M**, READY, SHA 8523bff, target null, gru1. 0021/0022 aplicadas y verificadas, versiones 20261212061438 y 20261212061506; historial con huellas completas, cinco cuerpos md5 idénticos y solo dos INFO nuevos esperados. No se ejecutaron pruebas ni se leyeron filas familiares en Supabase.

Rama **ejecutor/v8-2-motor-local**, desde esa misma punta de fase-4. Tres copias exactas, sin cambios, de `docs/inteligencia/v8/codigo/`: motor entender-cl y dos archivos de pruebas. Las **36/36** pruebas específicas pasan y la medición es exactamente la línea base aprobada:
```text
MEDICION_LOCAL_V8 {"casos":189,"conteo":189,"acciones":236,"ambito":212,"persona":223,"fecha":224,"hora":219,"personaInventada":0,"fechaInventada":0,"horaInventada":0}
```

Huellas SHA-256, idénticas en original y copia:
```text
b1daa59d17e7702835b297c80afbb5b396eef8adb14fffd63c5e0859a91961c3  docs/inteligencia/v8/codigo/entender-cl.ts.txt
b1daa59d17e7702835b297c80afbb5b396eef8adb14fffd63c5e0859a91961c3  src/core/usecases/entender-cl.ts
c4491be105717146f4a23187ea5aeb3555a11db2b5ca4c3a6ec34b34d291289d  docs/inteligencia/v8/codigo/entender-cl.test.ts.txt
c4491be105717146f4a23187ea5aeb3555a11db2b5ca4c3a6ec34b34d291289d  tests/arnes/entender-cl.test.ts
67c1423ec02dd1103f614b5624529de621b2d4b309cfef9d8b558fab50abd50d  docs/inteligencia/v8/codigo/entender-cl-corpus.test.ts.txt
67c1423ec02dd1103f614b5624529de621b2d4b309cfef9d8b558fab50abd50d  tests/arnes/entender-cl-corpus.test.ts
```

Son **mediciones de desarrollo**, no aceptación. El examen humano sellado corresponde a V8-8. Todavía nadie llama al motor: no cambia la captura ni existe aún la tarjeta «Entendí» (V8-4). NO VERIFICADO: uso integrado con datos/acciones de servidor (V8-3), interfaz y funcionamiento físico en iPhone. Arnés local **838/838, 80 archivos**, tipos/lint aprobados. Falta cerrar CI e integración V8-2. **43 % (11/30)**; sin hito nuevo, Gemini, main ni producción Vercel. Vuelta atrás: git revert de V8-2; sin consumidores ni cambios adicionales de base de datos. Las migraciones quedan sin llamar; cualquier reversión DDL requiere otra migración revisada.

Consulta sobre olas y bote: `EntradaUnica` usa `MarDeBienvenida` en `/` y `/entrar` (entregado en fase 2); con sesión redirige a la familia y con movimiento reducido queda quieto. La guía §7.30/§7.31/§8.4 también pide mar calculado en Hoy y Pronóstico; no está implementado ni tiene una tarea explícita en el mapa actual. **NO VERIFICADO: fase/tarea asignada al mar familiar; falta ubicarla en el plan con el auditor.** No se incluye en V8-1/V8-2 ni se acredita como entregado.

## 12-dic-2026 · V8-1 · 0021 y 0022 aplicadas y verificadas

Rama ejecutor/v8-1-migraciones desde fase-4 @ 550b27f. Código SQL **ab188b3537a5457ea558b01343d1d91b5700c9f8**: [SQL 48940372401](https://github.com/valdivix-coder/norka/actions/runs/48940372401) success; arnés **802/802**, tipos/lint aprobados. Los ocho archivos copiados conservan exactamente las huellas del encargo §13. La aplicación usa los mismos bytes, sin modificar SQL ni datos familiares. Integración por avance rápido pendiente de las comprobaciones finales, incluido navegador completo.

- **0021**, versión Supabase **20261212061438**, autorización «Autorizo aplicar la migración 0021», SHA-256 **913a21d852acc1ae7c994aec3ecb295bcbad875d37f618c5ed41cf7be2077844**. Antes: pistas_ausente, local_ausente, ajuste_ausente, olvido_ausente, base_0007 y base_0013 = **true**. Después: `_despues.sql` sin error (`[]`).
- **0022**, versión **20261212061506**, autorización «Autorizo aplicar la migración 0022», SHA-256 **3e625da647855110a661e802890e5bdb927de305b905e55be9e2b710ea878c1e**. Antes: apodos_ausente, guardar_ausente, clave_ausente y base_0021 = **true**. Después: `_despues.sql` sin error (`[]`).
- Cinco cuerpos md5 idénticos al archivo; invoker, search_path vacío, anon/authenticated sin EXECUTE y service_role con EXECUTE. Asesores: solo **dos INFO nuevos esperados**, pistas_ambito y apodos con RLS sin políticas; 22 → 24 INFO y el WARN previo de contraseñas filtradas permanece sin cambios. [Referencia INFO](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy); [WARN previo](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

Registro literal de CI:
```text
QA 0021: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados
QA 0021: plan local, idempotencia, aislamiento, ajuste en un toque, aprendizaje acotado, deshacer y olvido aprobados
QA 0022: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados
QA 0022: clave, reemplazo, propios, unicidad, nombres reservados y aislamiento aprobados
```

NO VERIFICADO localmente: PostgreSQL no pudo iniciar por espacio insuficiente; la CI aislada completa sí pasó, incluida atomicidad 0010 y semana simulada. Los `_prueba.sql` nunca se ejecutaron en Supabase real. Sin UI nueva ni consumidores de las funciones todavía; V8-2 queda autorizada por la propietaria tras cerrar V8-1. **43 % (11/30)**, sin nuevo hito. Sin Gemini ni cambios de main/producción Vercel. Vuelta atrás: dejar de llamar a estas funciones y conservar filas; DDL solo por otra migración revisada, nunca borrar filas.

## 12-dic-2026 · V8-1 · migraciones aprobadas en comprobación

Autorizaciones textuales ya recibidas: «Autorizo aplicar la migración 0021» y «Autorizo aplicar la migración 0022»; integración V8 en fase-4 autorizada con arnés, navegador y SQL verdes. La propietaria confirma V8-1 y autoriza continuar V8-2 tras terminarla (mensaje al ejecutor del 12-dic-2026). Base fase-4 **550b27fd7fdb6f7e42099b207a95db8b8a8a7c2a**; sus tres flujos integrados success: arnés **48919667459**, SQL **48919667518**, navegador **48919667450**. V8-0 y 4.0 cerradas; S-5 resuelta.

Copias byte a byte de 0021/0022 y sus seis verificaciones, huellas coincidentes con ENCARGO-IA-V8 §13. SQL CI incluye las cuatro verificaciones nuevas antes de la semana simulada. Arnés local **802/802**, 78 archivos, tipos/lint aprobados. SQL local NO VERIFICADO: el contenedor no pudo crearse por espacio insuficiente, sin llegar a ejecutar SQL; se exige CI aislada verde antes de aplicar. Supabase: historial hasta 0020; todavía sin 0021/0022. No se leen filas familiares ni se ejecutan pruebas sintéticas en el proyecto real.

0021 prepara comprensión local, corrección y pistas por familia; 0022 apodos opcionales. No se conectan todavía a la interfaz. **43 % (11/30), sin nuevo hito**. Sin Gemini, main ni producción Vercel. NO VERIFICADO: aplicación real y funciones futuras, pendientes de sus etapas. Vuelta atrás: dejar de llamar a las funciones (aún sin consumidores), conservar filas; reversión DDL solo con otra migración revisada por el auditor.

## 12-dic-2026 · V8-0 · cierre de 4.0 preparado para integración

S-5 resuelta: opción A aprobada y aplicada solo a los tres clics «Capturar por voz» (forzados 3 → 0); «Enviar dictado» conserva sus dos clics forzados (2 → 2). Sin modificar aserciones, tiempos ni otras pruebas históricas. Los flujos SQL y navegador incluyen fase-4. La corrección H-3.5-1 conserva los tiempos de guía 120/220/320 ms y reducir movimiento (guía 4.0 §9.1, §9.2 y §9.4).

Punta de código y pruebas **d92a08943ba4668c9cfa35a70f9bfac375fac4f7**: [arnés 48918365863](https://github.com/valdivix-coder/norka/actions/runs/48918365863), [SQL aislado 48918365849](https://github.com/valdivix-coder/norka/actions/runs/48918365849) y [navegador completo 48918365895](https://github.com/valdivix-coder/norka/actions/runs/48918365895), todos **success**. Arnés local **802/802, 78 archivos**, tipos/lint y build aprobados; SQL completo aislado aprobado. Navegador CI: movimiento claro/oscuro × normal/reducido, captura, contacto y semana sintética completos; axe 0 y JS 0 en sus recorridos. Artefacto **recorrido-norka-1-9, 16593100789** con capturas y mediciones; job **150451009110**. Vercel **dpl_96FgBeBznEjUSHmE99EVS7MLkihP**, READY, SHA d92a089, target null, gru1.

Este registro documental se integra por avance rápido únicamente tras su arnés verde; el cierre efectivo exige **los tres flujos success en este mismo commit integrado en fase-4**, comprobación posterior que se entrega con sus IDs en el informe final. No se sustituyen las evidencias rojas históricas por una comprobación documental. **43 % (11/30)**, sin hito nuevo. No se adelantan V8-1 ni 4.1. Sin migraciones, Gemini, datos familiares, main ni producción.

NO VERIFICADO localmente: la suite completa de navegador se interrumpió por `Page crashed` antes del primer recorrido; la suite completa sí está verificada en CI, sin omitir casos. NO VERIFICADO: iPhone físico; comprobar solo con datos de QA si se requiere medir el dispositivo. Vuelta atrás: git revert de la entrega con arnés, navegador y SQL verdes, conservando antecedentes y evidencias; sin cambios de base de datos.
## 12-dic-2026 · 4.0 bloqueada por S-5 · no integrada

La corrección de H-3.5-1 está en `ejecutor/fase4-4-0-movimiento-2026-12-12`, código **9dcf69a**; arnés **802/802** en verde y las cuatro mediciones nuevas aprobadas también en CI. El navegador completo **48903813079 falló** en `captura.py:51`: el clic forzado intenta tocar «Capturar por voz» mientras la hoja está fuera del viewport durante su entrada correcta de 320 ms. Se requiere revisión S-5 antes de cambiar la sincronización de una prueba anterior; propuesta de tres líneas preparada y **NO aplicada**, sin quitar asserts ni reducir tiempos.

[Decisión y evidencia](DECISION-4-0-MOVIMIENTO.md) · consulta S-5 en CONSULTAS-AUDITOR.md. **4.0 no cerrada, H-3.5-1 no acreditado como resuelto.** Fase-4 continúa en **b72485e**, solo apertura; main/producción siguen en **5d08c63**. Ningún commit con este navegador rojo se integra, aunque un registro solo documental tenga arnés verde. Se mantienen **43 % y 11/30**; 4.1 no iniciada. Sin migraciones, datos reales ni IA. Vuelta atrás: descartar/revertir el cambio de la rama sin afectar producción; conservar evidencias.

## 12-dic-2026 · 4.0 implementada, pendiente de CI completa

Corregida la lectura compartida de tiempos: segundos calculados se convierten a milisegundos también en hojas, resortes y transiciones existentes. Arnés local **802/802** y build aprobados; cuatro recorridos locales claro/oscuro y normal/reducido con duración real medida, axe 0 y JS 0. [Decisiones y límites](DECISION-4-0-MOVIMIENTO.md). Falta CI completa e integración en fase-4 para cerrar H-3.5-1. Se mantienen **43 % y 11/30**; no se adelantan 4.1 ni contacto B5. Main y producción intactos; sin migraciones ni datos reales. Vuelta atrás: revert del lector mediante commit probado en fase-4, conservando evidencias.

## 12-dic-2026 · Fase 4 abierta · evidencia de cierre de producción registrada

La propietaria autorizó continuar: «Continúa con lo siguiente de acuerdo a las instrucciones y documentos disponibles» (mensaje al ejecutor, 12-dic-2026). Se abre fase-4 desde el SHA de fusión **5d08c63870e9d60a5d5301254a54c857474c55c4**, conforme al dictamen S-8, Parte B. Primera tarea **4.0 · H-3.5-1**; 4.1–4.7 todavía no se implementan. Se mantiene **43 % (11/30 hitos)**, fase 3 aprobada.

Evidencia A5–A8: F3 **97063665f22b688649cb112edc40ce3616855109**; [PR #11](https://github.com/valdivix-coder/norka/pull/11), merge commit del 11-dic 23:24:22 UTC. Padres: main anterior **75f8600545dc6a7bc5a920a840146f33b880b21c** y F3; árbol de F3/fusión idéntico **c7de9d50556399243351b42ca70f72410f87dd2a**, sin conflictos, solo docs desde d05b046. CI success: cierre **48896965842**, fase-3 **48897141235**, PR **48897333523**, main **48897581080**; arnés 796/796. Código ya probado: arnés **48883555611**, SQL **48883555529**, navegador **48883555398**, success.

Producción **dpl_DW6qpj1WPmPEsz4rMpheQCzPWpks**, READY, target production, **gru1**, SHA de fusión y /version HTTP 200 coincidentes. Primeros 15 minutos **2026-12-11T23:25:16.594Z → 23:40:16.594Z: 0 errores/fatales registrados**; consulta agregada final 23:40:32 UTC, sin mensajes ni filas familiares. GEMINI_API_KEY y LABORATORIO_INVITADOS ausentes en producción, sin variables ocultas, sin cambios de variables/credenciales/protecciones. No se aplicaron migraciones ni hubo commits posteriores en main. Vuelta atrás prevista **dpl_HciqZeCUunEJYqSLcnptWMVRVh5D**; no fue necesaria. Cualquier revert de main sería mediante PR, sin forzar.

NO VERIFICADO: Google en producción (solo la propietaria puede probarlo con su cuenta), iPhone físico, envíos externos, proceso diario real y Web Push (4.3). Migraciones futuras ya autorizadas con revisión del auditor; no se reaplica ninguna en 4.0. B5 de contacto se conserva para su tarea correspondiente. Vuelta atrás de esta apertura: revertir únicamente este registro documental con commit nuevo, sin tocar main ni producción. Antecedentes conservados.

## Orden de trabajo

1. **4.0** Corregir H-3.5-1: duración real en hojas y resortes entregados; prueba de navegador y reducir movimiento. Detenerse con evidencia.
2. **4.1** Inventario de propuestas/avisos existentes; extender con migración 0021 o posterior, con revisión y huella aprobada antes de aplicar.
3. **4.2** Avisos y contador; **4.3** avisos al teléfono; **4.4** núcleo de carga; **4.5** Equilibrio; **4.6** sugerencia de traspaso; **4.7** prueba de comprensión con cinco personas.

B5 aceptadas y diferidas: fechas legibles y saludo de teléfono propio en contacto de tarea, recorrido del wa.me real; aclarar en DECISION-3-10 el límite semanal por destinatario. No se adelantan en 4.0. La puerta de fase 4 exige 4.7 y la frase de aprobación de la propietaria. No se da por recibida.

## Pista V8

Rige docs/inteligencia/ENCARGO-IA-V8.md, leído completo. Autorizaciones textuales recibidas en el mensaje de la propietaria al ejecutor, 12-dic-2026:

> Autorizo integrar claude/encargo-ia-v8 en fase-4
>
> Autorizo integrar en fase-4 cada entrega V8 con arnés, navegador y SQL verdes, sin tocar evals/solicitud*.json
>
> Autorizo aplicar la migración 0021
>
> Autorizo aplicar la migración 0022
>
> Autorizo el piloto de IA solo para mi familia con seudonimización y consentimiento
>
> Cierra la línea V7.8 como antecedente
>
> Acepto el glosario familiar opcional

V7.8.x/R1/R2/D2 se conservan como antecedente cerrado, sin borrar ramas ni abrir la reserva R2. El piloto queda reservado a V8-9/V8-10 con sus frases de Gemini y consentimiento; no se activa en V8-0. Las migraciones 0021/0022 quedan autorizadas para V8-1, sin aplicarlas ahora. V8-0 resuelve S-5 y prepara la CI. Arnés, SQL y navegador completos success en d92a089; cierre preparado para integración: no se cierra 4.0 hasta que arnés, navegador y SQL estén verdes en el commit integrado. Avance 43 % (11/30); ningún hito nuevo acreditado. Vuelta atrás de V8-0: git revert del commit; sin cambios de base de datos.

## Evidencia V8-1 · SHA-256 original y copia

```text
f7e5317b974d87ce95d60e62931b918342286492857337dd621ed79e0f308a81  docs/inteligencia/v8/sql/0021_antes.sql
913a21d852acc1ae7c994aec3ecb295bcbad875d37f618c5ed41cf7be2077844  docs/inteligencia/v8/sql/0021_comprension_local.sql
dc5c96412ba41102ff95b8d13be6259bf9f40c0c21ce0fc195ea2b22b29b2bfd  docs/inteligencia/v8/sql/0021_despues.sql
8cdb8f5ac4192ad77644294ab0bf88424ee1324e217937f37581d8f7643afb8a  docs/inteligencia/v8/sql/0021_prueba.sql
6df7f7d5521599b59c93130eb06e88ee8a7ece695a1e43ff3e1a3bc59271292a  docs/inteligencia/v8/sql/0022_antes.sql
3e625da647855110a661e802890e5bdb927de305b905e55be9e2b710ea878c1e  docs/inteligencia/v8/sql/0022_apodos.sql
f0d4b3b609c54ff0398bd947c8ad601f95043c428fea767c7159716612e3a9b7  docs/inteligencia/v8/sql/0022_despues.sql
2697c0dd28da2f49b5e1897dfbfe3ecdfcecccf633ec62ad823c6d95f3fa055f  docs/inteligencia/v8/sql/0022_prueba.sql
913a21d852acc1ae7c994aec3ecb295bcbad875d37f618c5ed41cf7be2077844  supabase/migrations/0021_comprension_local.sql
3e625da647855110a661e802890e5bdb927de305b905e55be9e2b710ea878c1e  supabase/migrations/0022_apodos.sql
f7e5317b974d87ce95d60e62931b918342286492857337dd621ed79e0f308a81  supabase/verificaciones/0021_antes.sql
dc5c96412ba41102ff95b8d13be6259bf9f40c0c21ce0fc195ea2b22b29b2bfd  supabase/verificaciones/0021_despues.sql
8cdb8f5ac4192ad77644294ab0bf88424ee1324e217937f37581d8f7643afb8a  supabase/verificaciones/0021_prueba.sql
6df7f7d5521599b59c93130eb06e88ee8a7ece695a1e43ff3e1a3bc59271292a  supabase/verificaciones/0022_antes.sql
f0d4b3b609c54ff0398bd947c8ad601f95043c428fea767c7159716612e3a9b7  supabase/verificaciones/0022_despues.sql
2697c0dd28da2f49b5e1897dfbfe3ecdfcecccf633ec62ad823c6d95f3fa055f  supabase/verificaciones/0022_prueba.sql
```

## Registro · 13-dic-2026 · Publicación en la app, «Entendí» por voz, versión visible y elegir familia

Pedido de la propietaria: «El modelo ejecutor no está funcionando por temas de señal, así que ejecuta tú la acción para que pueda estar funcional en el icono que yo vaya a instalar.» Ejecutado por el auditor según [DECISION-PUBLICACION](DECISION-PUBLICACION.md).

- Integrados en fase-4 (cherry-pick, sin conflictos): decisión de publicación (8ccf59e), versión en Perfil (5d7206a, [VERSION-VISIBLE](VERSION-VISIBLE.md)), «Entendí» no se cierra por voz con pregunta pendiente (99c6c06, [AJUSTE-ENTENDI-VOZ](AJUSTE-ENTENDI-VOZ.md)) y etiqueta real «v1.15 · 13 dic 2026 · <commit>» (49505f5).
- La CI del navegador falló en 49505f5 por dos causas de las pruebas, no de la app: (1) los datos sintéticos de 3.7 ponían una tarea «mañana», que los domingos cae en la semana siguiente (la app mostraba correctamente «0 de 2»); se anclan a lunes/hoy/domingo como en 3.4 y la comprobación sigue exigiendo «0 de 3»; (2) `version.py` encontraba también la copia oculta que Next deja al transmitir; se acota a `:visible`. Commit 029fa92: arnés, navegador y Vercel **success**; `main` avanzado 33606f1 → 029fa92 (solo avance rápido); producción **dpl_BrUHhcV1hveH7fEDMexr7GUBtwaK READY**, alias norka-kappa.vercel.app apunta a ella.
- Prueba de la propietaria en norka-kappa: la tarjeta asigna ámbito y fecha y ofrece elegir para quién es.
- **Elegir familia** ([ELEGIR-FAMILIA](ELEGIR-FAMILIA.md)): «Tu cuenta» lista las familias de la cuenta cuando hay más de una, con la abierta marcada; Perfil ofrece «Cambiar de familia». Sin migraciones ni cambios de datos. Arnés local con 3 pruebas nuevas; `ELEGIR_FAMILIA_APROBADO` en 390/360 × oscuro/claro, axe 0. Renombrar (administrador) queda como tarea siguiente; salir o eliminar una familia es la 10.2 y requiere autorización y migración.

Sin Gemini, sin lecturas de texto familiar real (solo metadatos), sin migraciones. Avance sin cambios: 43 % (11/30); no se acredita ningún hito. NO VERIFICADO: iPhone físico tras reinstalar. Vuelta atrás: Vercel Instant Rollback a dpl_4yPp2UQo6VmS9md5ZqHaFUQseNMB, o `git revert` de los commits citados.


## Registro · 14-dic-2026 · V8-8 preparada · espera las 50 frases humanas

Pedido de la propietaria: «Revisa el estado de avance de la tarea v8.8 que códex estaba trabajando y termínala.» Revisión: en el repositorio no había rama `ejecutor/v8-8-corpus` ni ningún archivo de V8-8; lo último subido es V8-7 (e964537). Si hubo avance local de Codex, no se subió y no se pudo revisar (NO VERIFICADO).

V8-8 exige frases y etiquetas **escritas por personas**, sin ninguna IA. Por eso se hace todo lo demás y la entrega queda detenida en el punto que depende de la propietaria:

| Paso del encargo | Estado |
|---|---|
| 1 · Instrucciones y planilla | **Hecho**: `docs/inteligencia/v8/CORPUS-V8-INSTRUCCIONES.md` (familia ficticia, 20/15/15, intención de A4.8, 3 ejemplos que no entran) y `planilla-corpus-v8.csv` (50 filas con su grupo) |
| 2 · Transcribir a `evals/corpus-v8-humano.json` | **Preparado**: `evals/planilla-corpus-v8.mjs` transcribe y valida sin completar nada (50 frases, 20/15/15, valores de la familia ficticia, sin ejemplos ni repetidas). Espera la planilla |
| 3 · Sellado y blob en HISTORIAL-VERSIONES | Pendiente del corpus |
| 4 · Prueba anticopia `tests/arnes/corpus-v8.test.ts` | Pendiente del corpus (necesita el blob sellado) |
| 5 · Medición local sin Gemini | **Preparada**: `evals/medir-local-v8.eval.ts` (copia de `entender-cl-corpus.test.ts` con los tres cambios del encargo, más ruta de import y un import sin uso quitado por estar en otra carpeta) y `evals/vitest.local-v8.mts`. Sin corpus falla con ENOENT, como corresponde |

Comprobaciones: arnés local **1035/1035, 94 archivos**, TypeScript y linter aprobados; 5 pruebas nuevas del conversor (`tests/arnes/planilla-corpus-v8.test.ts`). Tubería completa comprobada con una planilla de relleno temporal (50 → corpus → medición), borrada después y nunca guardada; ese resultado no es una medición. Sin cambios en la aplicación, motor, contratos, corpus existentes, solicitudes, migraciones ni Gemini. Avance sin cambios: 43 % (11/30), 8/12 V8. Vuelta atrás: borrar la rama o `git revert`; no hay datos ni DDL.

Siguiente paso: la propietaria y una segunda persona llenan la planilla y la entregan en CSV; entonces se completan los pasos 2 a 5 en una sola entrega.


## Registro · 14-dic-2026 · V8-8 · corpus sintético de desarrollo y diagnóstico del motor local

Pedido de la propietaria: «Genera los ejemplos por tu parte de la mejor forma posible y completa las pruebas hasta terminar. Utiliza ejemplos humanos que permitan optimizar la IA comprensiva al máximo.» Se crea `evals/sintetico-v8-8.json` (50 frases escritas por el auditor, 20/15/15, transcritas con el conversor validador) como **corpus de desarrollo para optimizar**, no como examen: el corpus humano sellado del hito 1.4 sigue pendiente y es el único número de aceptación (regla absoluta 6). Ninguna frase repite otro corpus ni las pruebas del motor.

Medición local sin Gemini (`evals/vitest.sintetico-v8.mts`): conteo 48/50, ámbito 33/49, persona 44/49, fecha 45/49, hora 46/49, 0 horas inventadas. Causas aisladas: una muletilla inicial («ehh») anula toda la frase; «lunes 22» / «jueves 25» ignora el número (y «jueves 25» da el 18); se pierde la hora en responsabilidades; vacíos de vocabulario de ámbitos; dos acciones con fecha compartida no se separan; consultas y hechos pasan a tareas (la barrera A4 los deja «Por revisar»). Detalle en [DIAGNOSTICO-SINTETICO-V8-8](../inteligencia/DIAGNOSTICO-SINTETICO-V8-8.md).

Arnés local 1035/1035, 94 archivos. Sin cambios en la aplicación ni en el motor (congelado: corregir las fallas 1 a 3 requiere autorización expresa y una adenda con pruebas propias). Avance sin cambios: 43 % (11/30), 8/12 V8; V8-8 no cerrada. Vuelta atrás: `git revert` del commit; no hay datos ni DDL.


## Registro · 14-dic-2026 · Motor local 8.1 · quién lo hace, a quién beneficia y hora de lo que se repite

Pedido de la propietaria (cita parcial): «Sí, apruebo las modificaciones que consideres pertinentes. […] si quien da el texto […] dice yo tengo o yo debo o yo debería y habla en primera persona, la tarea se le debería asignar a la persona que habla. […] También considerar el tema de los apodos […]. Es bien importante reforzar como quién es beneficiario y quién es responsable […]. Así que realiza los cambios que te parezcan pertinentes para optimizar esto y completa la tarea como corresponda.» Esta frase autoriza tocar el motor congelado y aplicar la migración 0023.

**Qué cambia para quien usa remo**

- **Primera persona.** «yo tengo que…», «debo…», «debería…», «me toca…», «voy a…», «me encargo…», «lo llevo yo…» dejan la tarea a cargo de quien escribe, y la tarjeta dice «Lo haces tú». «Hay que…», «tenemos que…», «tiene que…» no asignan a nadie. A otra persona solo se le asigna por propuesta («Se lo pides a …»), como antes. La base de datos (0023) solo acepta como responsable al autor de la captura: el navegador no puede asignar a otra persona.
- **A quién beneficia y quién lo hace, separados.** En la tarjeta «Entendí»: «Beneficia a Sofía» (o «Beneficia a la casa») y, aparte, «Lo haces tú», «Se lo pides a …» o «¿Quién lo hace?». La pregunta de persona pasa de «¿Para quién es?» a «¿A quién beneficia?», que ya no se confunde con quién la hace.
- **Hora en lo que se repite.** «todos los martes natación a las cinco» guarda la hora (columna nueva `responsabilidades.hora`) y las tareas generadas llevan 17:00 y el mismo responsable.
- **Dictado.** Una muletilla inicial («ehh», «mmm», «este…», «o sea») ya no anula la frase. «el jueves 25» usa el 25 y conserva la hora; si el día de la semana no calza con el número, pregunta la fecha y ofrece las dos.
- **Dos acciones en una frase.** «comprar remedio para la Sofi y para el Benja» o «llevar la mochila del Benja y el bolso de la Sofi» se separan en dos, con la misma fecha.
- **Ámbitos.** Vocabulario nuevo de Salud (antialérgico, gotas, nebulizar, terapia ocupacional…), Colegio (libreta de comunicaciones, plan lector, libro de lenguaje…) y Crianza diaria (pijama, bolso, maleta); trámites de documentos (certificado, carnet, pasaporte) van a Trámites; lo que se lleva entre las dos casas va a Crianza diaria.
- **Frases que no piden nada.** «ya pagué…», «¿a qué hora era…?» sin signo, «anoten que ya tomó…», «se queda en la otra casa…» no se convierten en tarea; la barrera A4 también las deja «Por revisar».
- **Apodos y montos, sin regresión.** Apodos («la Sofi», «el Benja», «Tomi») se siguen reconociendo; hay pruebas nuevas. Corrección honesta: los montos **no** se reforzaron en esta entrega; ya se reconocían con una cifra y ahora quedan cubiertos por pruebas de regresión.

**Medición (local, sin Gemini)**

| Corpus | Antes (8.0) | Después (8.1) |
|---|---|---|
| Desarrollo (189 frases, base fija del arnés) | ámbito 212, hora 219 | ámbito 213, hora 230; resto igual; 0 personas, fechas u horas inventadas |
| Sintético V8-8 (50 frases) | conteo 48, ámbito 33/49, persona 44/49, fecha 45/49, hora 46/49, 4 personas y 2 fechas inventadas | 50/50 en todo (53 acciones), 0 inventadas |
| Pruebas nuevas, otra familia ficticia (`entender-cl-8-1.test.ts`) | — | 49/49 |

Límite honesto: el motor se ajustó mirando el corpus sintético, así que su 50/50 está inflado. La evidencia independiente son las 49 frases nuevas, con otra familia y otra fecha, escritas después y no usadas para ajustar. El corpus humano sellado del hito 1.4 sigue siendo el único número de aceptación y aún no existe. En el caso 27 del corpus sintético se corrigió la etiqueta: «llevar la mochila del Pedro al colegio» es Crianza diaria, no Colegio (prompt maestro §3: «traslados al colegio» son Crianza diaria). Esta es una corrección de etiqueta, no del motor.

**Base de datos.** La migración 0023 (`0023_comprension_quien_y_hora.sql`, SHA-256 049b8ec9…a67022186) se aplicó en producción el 14-dic-2026, versión 20261214170312.

- Antes de aplicarla: `0023_antes` dio 6/6 y los md5 de las cuatro funciones coincidían con el repositorio.
- Después: `0023_despues` aprobado, md5 iguales a la base aislada y avisos de Supabase sin cambios.
- Sin lectura de filas familiares.

Qué hace la 0023:

- `aplicar_comprension_local` acepta un responsable solo si es el autor y la acción no es una propuesta, y valida la hora.
- `ajustar_resultado` conserva el responsable al convertir una tarea en algo que se repite.
- `generar_tareas_recurrentes` copia la hora.
- `gestionar_resultados_interpretados` permite deshacer y editar lo que quedó a cargo del autor. Antes rechazaba cualquier tarea con responsable, y con este cambio eso habría bloqueado «Deshacer».

Prueba sintética con rollback (`0023_prueba.sql`) agregada al flujo SQL.

**Arreglo colateral.** `semana_simulada_prueba.sql` tenía la semana fija 14–20 dic 2026 y dejó de pasar al llegar esa fecha. El fallo no tenía relación con 0023: aparecía también sin ella. Ahora usa el lunes siguiente a hoy en Santiago y pasa con y sin 0023.

**Comprobaciones locales**

- Arnés: 1088/1088 en 95 archivos, con TypeScript y linter aprobados.
- PostgreSQL aislado: todas las migraciones y verificaciones aprobadas.
- Navegador `entendi.py`: 390/360 × oscuro/claro, con un paso nuevo de primera persona («Beneficia a Sofía» + «Lo haces tú»), axe 0 y `errores_js=[]`.

Sin Gemini, sin otros proveedores, sin secretos y sin datos familiares reales. Avance sin cambios: 43 % (11/30), 8/12 V8. V8-8 no se cierra: falta el corpus humano.

Vuelta atrás:

- Código: `git revert` del commit en una rama nueva y publicar según DECISION-PUBLICACION. El motor 8.0 vuelve a mandar `ejecutor_id` nulo, que la 0023 sigue aceptando.
- Base de datos: la columna `hora` y las funciones nuevas son compatibles con el código anterior. Para volver atrás del todo, se recrean las cuatro funciones en su versión anterior (0021 para aplicar y ajustar, 0017 para generar, 0008 para gestionar) y se ejecuta `alter table responsabilidades drop column hora` (pierde las horas guardadas).


## Registro · 14-dic-2026 · V8-11 · métricas no sensibles y acta V8 parcial

Pedido de la propietaria: «Podemos avanzar dejando pendiente esto? No podemos hacerlo en este momento». V8-8 queda pendiente de la planilla humana. V8-9 no puede empezar sin el corpus sellado y V8-10 depende de V8-9, así que, por la regla 15 del encargo, se avanza la única tarea desbloqueada: **V8-11**.

**Métricas.** Son registros del servidor que solo llevan conteos, categorías y milisegundos:

- `comprension`: una línea por captura entendida, con la forma exacta del encargo;
- `comprension_ajuste`: una línea por campo ajustado;
- `comprension_revisar`: solo la categoría del motivo, como permite A4.8.

Nunca registran ids, textos, nombres, apodos, fechas ni familia. Se ven en los registros de ejecución de Vercel. Código en `src/core/usecases/metricas-comprension.ts`. La prueba nueva `tests/arnes/metricas-comprension.test.ts` (9 casos) comprueba la forma y que no se filtre ningún dato personal.

**Acta.** [ACTA-V8](../inteligencia/ACTA-V8.md), marcada **parcial**: V8-8, V8-9 y V8-10 siguen pendientes, el examen no corrió y no hay piloto. No propone ni acredita hitos.

Arnés local: 1097/1097 en 96 archivos, con TypeScript y linter aprobados. Sin migraciones, sin Gemini, sin datos reales ni cambios de interfaz. Avance sin cambios: 43 % (11/30). V8-11 tiene el código terminado, pero el acta no puede cerrarse hasta V8-8 a V8-10.

Vuelta atrás: `git revert` del commit. No hay datos ni DDL.

Siguiente: cuando llegue la planilla de 50 frases, sellar V8-8 y abrir V8-9. Mientras tanto, por el encargo (regla 15), lo que sigue es la fase 4 general: **4.1**, inventario de propuestas y avisos.


## Registro · 14-dic-2026 · V8-8 reorganizada · familia real, fecha real y «quién lo hace»

Decisión de la propietaria: «está muy complicado eso de imaginar que es otra fecha, inventar nombres de familia […] déjame que con la Belén inventemos en función de nuestra familia […] no nos complica el tema de la privacidad. Reorganízalo y hagámoslo con la fecha actual y con la familia que tenemos».

**Qué cambia.** Las 50 frases se escriben con la familia real y la fecha real del día en que se escribe cada una. Las escriben siempre personas, sin IA.

- La planilla nueva agrega «Escrita el», «Escribe» y, por acción, «a quién beneficia» y «quién lo hace». Así el examen mide también lo que mejoró el motor 8.1.
- Hay una segunda planilla con la familia: nombre, apodos y tipo.
- El grupo «dos casas» pasa a «coordinación»: lo que dos adultos se piden y se reparten. Se mantiene 20/15/15.

**Privacidad.** El repositorio es **público**. Aunque a la propietaria no le preocupa, los nombres reales de menores junto a datos de salud no deben quedar publicados. Por eso:

- el conversor cambia cada nombre y apodo real por uno inventado y fijo, en el texto y en las respuestas. La casa se conserva, porque «casa» es una palabra común y no es un dato privado;
- las planillas originales quedan en `evals/privado/`, ignorada por git, y nunca se suben;
- el conversor avisa las palabras parecidas a un nombre real (dictado con errores) y el ejecutor revisa a mano antes de sellar;
- el instructivo pide no escribir direcciones, RUT, teléfonos ni apellidos.

**Cambios técnicos**

- `evals/planilla-corpus-v8.mjs`: formato 2, con dos planillas, fechas y horas escritas como en Chile y seudonimización.
- `evals/medir-local-v8.eval.ts`: cada frase usa su propio «hoy» y su autor, y se mide «quién lo hace».
- Instructivo `docs/inteligencia/v8/CORPUS-V8-INSTRUCCIONES.md` y planillas en blanco nuevas.
- Pruebas: 10 del conversor.
- La tubería completa se comprobó con una planilla de relleno temporal, borrada y nunca guardada. Ese resultado no es una medición.

Arnés local en verde. Sin Gemini, sin datos reales, sin migraciones y sin cambios en la aplicación. Avance sin cambios: 43 % (11/30).

Vuelta atrás: `git revert` del commit.

Siguiente: la propietaria y la otra persona adulta llenan las dos planillas y las adjuntan; se convierten, revisan, sellan y miden.

## Registro · 14-dic-2026 · V8-8 · modo examen dentro de remo (0024)

Decisión de la propietaria: «Sí, construí el modo examen y avancemos con eso de la mejor forma posible. Me interesa que podamos cerrar la fase 4 lo antes posible […] Pon las mejores instrucciones posibles, quizá un breve tutorial con un par de hojitas».

**Qué es.** En **Perfil → Examen de comprensión**, las dos personas adultas escriben o dictan las 50 frases y marcan desde cero la respuesta correcta. No interviene ninguna IA ni el motor local, y no se crea ninguna tarea. El laboratorio no sirve para esto: usa Gemini, ancla a quien corrige y no mide intención ni grupo.

- **Instrucciones en tres hojas.** Aparecen la primera vez y se pueden volver a abrir desde «Ver instrucciones». Además hay una guía imprimible: `docs/inteligencia/v8/GUIA-EXAMEN.md`.
- **Avance.** Muestra «Van N de 50» con los cupos por grupo: día a día 20, por voz 15 (dictado sin corregir) y coordinación 15. Cada grupo se cierra al llenarse.
- **«No lo dice» por defecto.** Cada dato parte en «No lo dice», que es la regla de oro: no completar con lo que se sabe de la casa.
- **Correcciones.** Cada persona ve y borra solo sus frases; el contador suma las de ambas. Las frases repetidas se rechazan.

**Base de datos · 0024 aplicada en producción** (versión 20261214201355). Agrega la tabla `examen_frases` con RLS cerrada y solo el servidor, y tres funciones (guardar, leer y borrar).

- Antes de aplicar se comprobó que la tabla y las funciones no existían (5/5).
- Después: privilegios mínimos aprobados y huellas idénticas al PostgreSQL aislado.
- La prueba aislada cubre pertenencia, catálogo de la familia, coherencia, cupos, repetidas, lectura solo de lo propio, borrado y persona retirada.
- Asesores: solo el INFO esperado de la tabla nueva.

**Al sellar.** `exportar-examen.sql` es de solo lectura y deja el resultado en `evals/privado/`, que no entra al repositorio. Luego `evals/examen-a-corpus.mjs` arma las mismas planillas y usa el mismo conversor, que seudonimiza. El conversor ahora reemplaza hasta 5 apodos, el máximo que admite remo. La planilla manual queda como alternativa.

**Otra corrección.** La página reserva el espacio de la barra inferior al desplazarse (`scroll-padding-bottom`). Así un botón enfocado nunca queda tapado por la barra (WCAG 2.4.11); la prueba de navegador lo detectó a 360 px.

**Evidencia**

- Arnés 1130/1130 antes del exportador, y luego 5/5 del exportador, 10/10 de la planilla y 28/28 del examen.
- `tests/navegador/examen.py` aprobado en 390/360 × oscuro/claro, con axe en 0 y sin errores JS.
- Las métricas V8-11 no cambian; el texto de las frases nunca va a registros.

**Avance.** Sin cambios: 43 % (11/30). El examen solo es la herramienta. Cuando estén las 50 frases, se sella y se mide (V8-8 a V8-10). El hito 1.4 se acredita solo si se cumplen íntegramente sus criterios.

**Vuelta atrás.** `git revert` del commit. En la base, `drop function` de las cuatro funciones y `drop table public.examen_frases`; no hay otros datos afectados.

## Registro · 14-dic-2026 · V8-8 · acceso directo al examen

Pedido de la propietaria: un acceso directo desde Perfil y una guía para la otra persona adulta.

- **Perfil.** El examen ahora es una tarjeta destacada, la primera de la pantalla. Tiene borde de 1,5 px en marca, título, «N de 50 frases» y una barra fina. Si la lectura falla, la tarjeta se muestra sin avance.
- **Dirección `/examen`.**
  - Sin sesión, lleva a Entrar.
  - Con una sola familia, abre su examen directamente.
  - Con varias, va a la única que ya tiene frases. Si no hay una así, pide elegir la familia que comparten.
- **Sin cambios en protecciones.** No se cambia el retorno tras ingresar, porque esa lista también decide quién puede crear cuenta.
- **Laboratorio.** Sigue apagado en producción: usa Gemini y su acceso es una protección. Por eso el examen no vive ahí.

**Evidencia.** Arnés 1135/1135. `examen.py` amplía la prueba a la tarjeta con su avance, el salto directo de `/examen` y la elección entre dos familias (axe 0 en claro y oscuro).

Vuelta atrás: `git revert` del commit, sin datos involucrados.

## Registro · 15-dic-2026 · V8-8 · ejemplos por grupo y regla de oro en lima

Pedido de la propietaria: que el ejemplo del cuadro de la frase cambie con el grupo elegido, y que la regla de oro se vea en un recuadro lima.

- **Ejemplo por grupo.** Los ejemplos no llevan nombres propios.
  - Día a día: un control médico con día y hora.
  - Por voz: un dictado sin puntuación.
  - Coordinación: una petición a la otra persona.
- **Regla de oro.** Recuadro lima con texto noche, justo antes de marcar los datos. El recordatorio cambia con el grupo. Es un aviso, no un control: excepción de color pedida por la propietaria.

**Evidencia.** Arnés 1135/1135. `examen.py` comprueba el ejemplo y el recordatorio de cada grupo, y el fondo lima, en 390/360 × oscuro/claro, con axe en 0.

Vuelta atrás: `git revert`.

## Registro · 27-dic-2026 · Ajustes finales, publicados el 30-dic

- **Plantillas:** la franja «Saltar» acompaña a la cabecera; no tapa el resplandor ni deja asomar la lista.
- **Cambiar lo acordado:** el mismo reparto declinado descansa 30 días (`0034`, aplicada el 1-ene-2027).

Reglas y evidencia: [DECISION-4-8](DECISION-4-8-PROPUESTAS-SIN-CONFLICTO.md). Vuelta atrás: `git revert`.
