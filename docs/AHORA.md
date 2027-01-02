# Ahora

## 1-ene-2027 UTC · Fase 4 aprobada · fase 5, bloque A construido

- **Fase 4 aprobada** por la propietaria: «Sí, apruebo y continuemos avanzando con la fase 5». [Acta](fases/ACTA-PUERTA-FASE-4.md). Hito 4.1 acreditado: **47 % ponderado, 12 de 30**.
- **Fase 5, bloque A (5.1, 5.2 y 5.3).** Datos, cálculo de fechas y motor de anticipación, con un año simulado día por día. Detalle, decisiones y límites: [FASE-5](fases/FASE-5.md).
- **Evidencia.** Arnés 1405/1405, tipos y estilo; 56 verificaciones SQL en PostgreSQL local.
- **`0035` aplicada en la base real** y comprobada.
- **5.4, parte 1: «Se viene» en Hoy.** Publicada en `e1ab7ad` (`fase-5` y `main`), con `0036` aplicada.
- **5.4, parte 2: Avisos y aviso al teléfono.** Publicada en `ef92c97`, con `0037` y `0038` aplicadas. Falta ver el primer aviso real.
- **5.5: pantalla «Fechas clave».** Publicada en `6117b0c`, con `0039` aplicada. Falta que la propietaria la pruebe en su teléfono.
- **Bloque D (5.6 y 5.7): «¿Cuándo toca la próxima?» y siete ayudas del día a día.** Publicado en `220de19` (`fase-5` y `main`), con `0040` y `0041` aplicadas. Falta que la propietaria lo pruebe en su teléfono.
- **5.9: más de una casa, parte 1.** Publicada en `bbf2ce1` (`fase-5` y `main`), con `0042` aplicada. Falta que la propietaria la pruebe en su teléfono. [FASE-5](fases/FASE-5.md).
- **`remo-se-viene`:** primera corrida el 2-ene a las 06:00 de Chile, sin error. El primer aviso real en un teléfono sigue NO VERIFICADO.

**Sigue:** 5.10 (lo que viaja) y 5.8. Falta ver en los dos teléfonos el aviso directo (`603c406`). Vuelta atrás: `git revert`, sin datos.

## 1-ene-2027 UTC · El aviso lleva directo a la propuesta · publicado

La propietaria midió entre 5 y 10 segundos por aviso («así que bien»). Informó tres cosas: «from remo», dos toques para aceptar y que el aviso del reparto lleva al inicio.

- **Aviso del reparto.** Al tocarlo con remo abierto, la app misma cambia de pantalla y lo confirma; si no confirma, el teléfono navega o abre una ventana. Antes dependía solo de lo segundo. NO VERIFICADA la causa exacta en su Android.
- **La propuesta, al frente.** Se abre en una hoja con el reparto propuesto, el actual y los dos botones. Ya no hay que bajar.
- **Un toque en Android.** El aviso de una tarea o responsabilidad trae «Aceptar» y «Declinar». Abre remo con la respuesta puesta y 5 segundos de «Deshacer». El de un acuerdo no los trae: se responde viendo el reparto. iPhone web no muestra esos botones; ahí son dos toques.
- **«from remo».** La captura lo confirma: es una línea que agrega iOS, no un texto de remo. No hay ajuste conocido para quitarla. Se acortaron los títulos que quedaban cortados: «Te respondieron» y «Cambiar el reparto».
- **Evidencia.** Arnés 1377/1377, tipos y estilo; `avisos-telefono.py` toca avisos en el service worker real (otra pantalla, la misma, con botón y con remo cerrado), `equilibrio.py`, `avisos.py`, `hidratacion.py`, `resolver.py`, `contacto.py` y `familia-gestion.py`; axe 0 en la hoja.
- **Pruebas adaptadas.** Títulos nuevos, y «Ver en Equilibrio» ahora comprueba la hoja además de la sección.
- **Límites.** Sin migración. El toque del aviso se simula; falta verlo en los dos teléfonos. El 43 % no cambia.

**Publicado** en `603c406` (`fase-4` y `main`) con «Si, publica»; `Arnés` y `Navegador fase 1` en verde sobre ese SHA.

**Sigue:** probarlo en los dos teléfonos y «apruebo la fase 4». Vuelta atrás: `git revert`, sin datos.

## 1-ene-2027 UTC · Avisos al instante · publicado; 4.7 cumplida

- **Publicado.** La propietaria respondió «Sí». `fase-4` y `main` en `acccee0`, con `Arnés` y `Navegador fase 1` en verde sobre ese SHA. Sin migración.
- **4.7 cumplida.** En palabras de la propietaria: «todas las personas notaron que era una pantalla que reflejaba el reparto de tareas y nadie lo mencionó como castigo, como evaluación». Nota para mejorar: quien se puso en el lugar de Pablo sintió que «no hizo bien las cosas».
- **Dos teléfonos, cumplida.** iPhone y Android; avisos recibidos y lo acordado sin cambios al declinar.
- **Fase 4: 8 de 8 tareas.** Sigue abierta: la propietaria dijo que corresponde cerrarla y seguir; falta la frase «apruebo la fase 4». El 43 % no cambia hasta entonces.

**Sigue:** la propietaria revisa los avisos en sus teléfonos y escribe la frase. Después, acta e inicio del bloque A de [PREPARACION-FASE-5](fases/PREPARACION-FASE-5.md). Vuelta atrás: `git revert`, sin datos.

## 1-ene-2027 UTC · Avisos al instante · cómo se hizo

La propietaria hizo la prueba entre dos teléfonos (iPhone y Android): todo llegó y «funcionó». Pidió agilizar los avisos, revisar el idioma y revisar si el reparto también avisa al teléfono.

- **Qué pasó en la prueba** (solo metadatos). Tres avisos salieron al primer intento, a los 24, 25 y 34 segundos. El cuarto no salió porque ya se había leído dentro de la app a los 13 segundos. La espera era el proceso de cada minuto.
- **Al instante.** Al proponer, responder o pedir el número, el servidor envía el aviso apenas guarda, después de contestar a quien tocó. El proceso de cada minuto queda de respaldo; la reserva de `0027` evita repetir. Silencio, máximo y canales no cambian.
- **Reparto.** Sí llegaba al teléfono, pero abría Avisos y desde ahí había que ir a Equilibrio. Ahora la propuesta abre Equilibrio con «Aceptar el cambio» y «Declinar» a la vista.
- **App abierta.** Al llegar un aviso, la campana y Equilibrio se ponen al día sin recargar.
- **«from …» en iPhone.** No está en los textos de remo: lo agrega iOS a los avisos de apps instaladas desde Safari. Según la ayuda de Progressier, sale en inglés y no se puede quitar. NO VERIFICADO con documentación de Apple. El nombre que sigue es el que se dio al ícono al instalar; remo propone «remo».
- **Evidencia.** Arnés, tipos y estilo en verde; `avisos-telefono.py` (service worker real), `equilibrio.py`, `avisos.py` e `hidratacion.py`. Una prueba cambió a propósito: la ruta que abre la propuesta de acuerdo.
- **Límites.** Sin migración, Gemini ni GitHub Actions. Al responder se conservan los 5 segundos de «Deshacer». NO VERIFICADO: demora real en los teléfonos una vez publicado. El 43 % no cambia.

**4.7, lo informado por la propietaria:** las personas lo vieron como un indicador objetivo que permite ajustar. Poniéndose en el lugar de Pablo, sintieron que «no hicieron bien las cosas»; en el de Ana, sobrecarga. Falta confirmar si 5 de 5 explicaron qué muestra y si alguien dijo «nota», «castigo» o algo parecido. Confirmado después: ver arriba.

**Sigue:** autorización para publicar; confirmar 4.7; «apruebo la fase 4». Vuelta atrás: `git revert`, sin datos.

## 1-ene-2027 UTC · Descanso del reparto y Plantillas · publicado

La propietaria escribió «Si» a publicar el descanso de 30 días para el reparto y el arreglo de Plantillas, y a aplicar el cambio en la base real.

- **App.** `fase-4` y `main` en `ed55da1` el 30-dic, con `Arnés`, `Navegador fase 1` y `SQL de fase 2 (aislado)` en verde sobre ese mismo SHA. Vercel `dpl_994EwXMSJoiVqacgZtjhRbEwft15`; `/version` responde `ed55da1`.
- **Base.** `0034` quedó registrada el 1-ene (`20270101180754`). Antes, la función era exactamente la de `0029`; después, el cuerpo es el del archivo, con los mismos permisos. Solo se leyeron metadatos; ninguna fila cambió.
- **Salud.** Sin errores de ejecución en Vercel en 3 días.
- **Límites.** NO VERIFICADO con una propuesta real entre dos teléfonos. El 43 % no cambia.

**Sigue:** los dos teléfonos, las 5 personas y «apruebo la fase 4». Vuelta atrás: `git revert` y otra migración con el cuerpo de `0029`.

## 30-dic-2026 UTC · Cierre de la fase 4, más fácil · sin publicar en remo

La propietaria autorizó seguir con «la tarea pertinente más estratégica» y pidió que se le explicara el descanso de 30 días. Se le explicó; `0034` esperó su confirmación (ver arriba).

- **Hallazgo.** El PDF para las 5 personas mostraba la pantalla del 23-dic, anterior al cambio de colores y de barra. Se rehízo con la pantalla actual: [DECISION-4-7](fases/DECISION-4-7-PRUEBA-EQUILIBRIO.md).
- **Página «Cerrar la fase 4».** Privada y aparte de remo: guía la prueba entre dos teléfonos paso a paso y registra las 5 personas con toques. Se guarda sola y se retoma otro día. No aprueba nada por sí misma.
- **Evidencia.** `herramientas/cierre-fase-4/prueba.py` en 320, 360, 390 y 1280 px: completa, con fallas, sin poder guardar, volver, borrar y retomar; axe 0. PDF revisado página por página. Arnés, tipos y estilo en verde.
- **Límites.** `src/`, la base, Gemini y los datos familiares no se tocaron. El 43 % no cambia. NO VERIFICADO en un iPhone real.

**Sigue:** ver arriba. Para cerrar la fase: los dos teléfonos, las 5 personas y «apruebo la fase 4». Vuelta atrás: `git revert`.

## 27-dic-2026 UTC · Avance sin depender de la propietaria · publicado el 30-dic

La propietaria pidió seguir avanzando «mientras tanto» con «lo que consideres más estratégico según el plan».

- **Plantillas.** La franja «Saltar» ya no tapa el resplandor de la cabecera. Además, al bajar quedaban 12 px por donde se asomaba la lista; ya no.
- **Cambiar lo acordado.** El mismo reparto declinado descansa 30 días; otro se puede proponer enseguida. Migración `0034`, aplicada el 1-ene. Reglas: [DECISION-4-8](fases/DECISION-4-8-PROPUESTAS-SIN-CONFLICTO.md).
- **Fase 5 preparada en papel.** Orden en seis bloques, ocho hallazgos y la lista de un año escrita a mano: [PREPARACION-FASE-5](fases/PREPARACION-FASE-5.md). La fase no ha empezado.
- **Evidencia.** Arnés 1368/1368, tipos y estilo en verde; 52 verificaciones SQL en PostgreSQL local; `plantillas.py`, `equilibrio.py`, `familia-gestion.py`, `avisos.py` e `hidratacion.py`. `0031_prueba.sql` cambió de porcentajes y comprueba lo mismo.
- **Prueba inestable, resuelta.** `avance.py` falló en GitHub: tocaba el anillo antes de que Hoy terminara de cargar. La persona llega igual a su lista; solo se perdía la marca en la dirección. Ahora espera la carga y comprueba lo mismo: con el procesador normal y cuatro veces más lento, de 3 y 10 fallas en 10 intentos a 0 y 0.
- **Límites.** Sin tocar producción, la base real, Gemini ni datos familiares. El 43 % no cambia.

**Sigue:** de la propietaria: la página de prueba, 4.7, los dos teléfonos y «apruebo la fase 4». Vuelta atrás: `git revert`.

## 25-dic-2026 UTC · Página para probar lo construido en la fase 4

La propietaria pidió «un artefacto que me permita probar directamente las funciones que se construyeron para poder evaluar y responder».

- **Página.** Privada y aparte de remo: ocho pruebas cortas con las pantallas reales de `src/` y una familia inventada (Ana, Pablo y Emilia). Se manejan los dos teléfonos; al recibir un aviso aparece el mismo texto que llega al teléfono real. Cada prueba tiene una pregunta de un toque y un comentario opcional.
- **Cómo se arma.** `node herramientas/probar-remo/construir.mjs <carpeta>`. No modifica `src/`: reemplaza Next, las acciones de servidor y el disco, y repite en memoria las reglas de `0026`, `0029`, `0032` y `0033`. Sin red, sin Gemini y sin datos familiares.
- **Evidencia.** Las ocho pruebas completas en 320, 360, 390 y 1280 px dentro de un marco restringido; «Deshacer», cambio de teléfono a medio envío y cambio de prueba a medio envío; respuestas guardadas y aviso si no se pueden guardar; axe 0 en 320, 390 y 1280 px; una mirada en el visor de claude.ai. Arnés, tipos y estilo en verde.
- **Corregido al revisar.** Un comentario podía guardarse en la prueba siguiente; ya no.
- **Límites.** No reemplaza la prueba 4.7 con 5 personas, el aviso real entre dos teléfonos ni «apruebo la fase 4». El 43 % no cambia. NO VERIFICADO en un iPhone real.
- **Hallazgo menor en remo, corregido el 27-dic.** En Plantillas, la franja fija de «Saltar» deja un rectángulo oscuro sobre el resplandor del encabezado (`PlantillasFamilia.module.css`, `.saltar`).

**Sigue:** la propietaria evalúa y escribe «ya evalué»; se leen sus respuestas y se proponen los ajustes. Vuelta atrás: borrar `herramientas/probar-remo`.

## 25-dic-2026 UTC · Cierre del mes · muestra para tocar

La propietaria pidió preguntas claras, de un toque y con gestos, y autorizó «que prepares la muestra para tocar en el teléfono».

- **Muestra.** Página privada aparte de remo, con las cuatro preguntas simplificadas y el mar de la guía 4.0. Datos inventados; no guarda ni envía nada. Copia: `docs/propuestas/cierre-del-mes-muestra.html`. Preguntas y reglas: [CIERRE-DEL-MES](propuestas/CIERRE-DEL-MES.md) §3.
- **Evidencia.** Recorrido en 320, 360, 390 y 1200 px con toques, dedo, doble toque, gesto cancelado, volver, «Ahora no», teclado y movimiento reducido; axe 0.
- **Límites.** Nada cambió en remo, la base ni el 43 %. NO VERIFICADO: vibración y sensación del gesto en un iPhone real. Deslizar sobre el mar necesita una excepción a la guía 9.2 antes de construirse.

**Sigue:** la propietaria la prueba. Después de 4.7, la usan las mismas 5 personas (C0).

## 25-dic-2026 UTC · 4.8 · Propuestas sin conflicto · publicada

La propietaria pidió «continúa con las tareas que consideres más estratégicas», un mapa nuevo del trabajo y qué falta para cerrar la fase 4.

- **4.8.** Al «Ajustar» ya no hay texto libre; lo declinado descansa 30 días; el «no» habla de la tarea y no de la persona; la sugerencia no propone lo que sobrecargaría a la otra persona. Reglas, pruebas adaptadas y evidencia: [DECISION-4-8](fases/DECISION-4-8-PROPUESTAS-SIN-CONFLICTO.md).
- **Mapa.** Una sola lista de fases: 4.8 entra en la fase 4 y el cierre del mes en dos bloques, C0–C2 y C3–C6. Nada se renumera. 36 de 91 tareas. Ver [PLAN-ESTRATEGICO](PLAN-ESTRATEGICO.md) §3.
- **Evidencia.** Arnés local 1367/1367; 50 verificaciones SQL en PostgreSQL local; `avisos.py`, `equilibrio.py`, `resolver.py` y `familia-gestion.py`.
- **Publicada** en `4238930` (`fase-4` y `main`, Vercel `dpl_3bYgiCGa6cEbb554Uv56MoC25eGj`), con arnés, recorrido y SQL en verde sobre esa versión. Después se aplicó `0033` en la base real; `0033_despues.sql` pasa y las dos funciones son idénticas a las del archivo. Autorización: «Sí, autorizo publicar la 4.8 y aplicar el cambio en la base».
- **Límites.** El 43 % no cambia. NO VERIFICADO en dos teléfonos reales.
- **De paso.** La limpieza diaria de avisos antiguos corrió bien el 25-dic a las 08:20 UTC.

**Falta para la fase 4:** prueba 4.7 con 5 personas; aviso de una respuesta entre dos teléfonos; «apruebo la fase 4». Vuelta atrás: `git revert`.

## 25-dic-2026 UTC · Plan estratégico y «Cierre del mes» versión 2 · propuesta

La propietaria pidió «un plan estratégico actualizado». Decidió: **se elimina «Cuento»** («pueden escribir cualquier cosa y queremos evitar conflictos»), se mantiene «evaluar el arreglo y no a la persona», remo sugiere lo que considere más estratégico, con su propio plan de evaluación, y **aprobó** «el funcionamiento del mar y su animación del barco y tipo de interacción».

- **Orden del trabajo:** [PLAN-ESTRATEGICO](PLAN-ESTRATEGICO.md). **Diseño:** [CIERRE-DEL-MES](propuestas/CIERRE-DEL-MES.md). **Sugerencias:** [EVALUACION-DE-SUGERENCIAS](propuestas/EVALUACION-DE-SUGERENCIAS.md), con escala propia en 0 de 100. PDF para la propietaria: `propuestas/remo-plan-estrategico.pdf`.
- **Hallado en lo publicado, sin corregir:** nota libre de 500 letras al «Ajustar»; reenvío sin límite tras «Declinar»; «Sigue sin titular» aunque tenga titular; una sugerencia de traspaso puede sobrecargar a la otra persona (comprobado con el código: 65/35 pasa a 19/81 si además la hace). Es la tarea 1.1 propuesta, hoy 4.8.
- **Límites:** solo documentos. Sin código, base, publicación ni cambios al prompt maestro, la guía o el 43 %. Las cuatro miradas de especialistas fueron hechas por IA, no por profesionales. Simulaciones con familias inventadas.

**Sigue:** autorización de la tarea 1.1. Vuelta atrás: `git revert`, sin datos.

## 23-dic-2026 UTC · 4.5 y 4.6 · Equilibrio y sugerencia de traspaso

4.4 quedó publicada en `d63f536` (`fase-4` y `main`, Vercel `dpl_QyHwjtywi683XkQVs4pWo3M5RKHZ`). La propietaria autorizó 4.5 y seguir con la siguiente: «Si, avanza y haz el mejor trabajo posible. Cuando termines, y si lo consideras pertinente, puedes seguir avanzando con la siguiente tarea contemplada en la planificación estratégica».

- **4.5.** Equilibrio muestra el reparto, lo acordado, el aporte de apoyos, el desglose por ámbito y por persona a cargo y las responsabilidades sin titular, con «Elegir titular».
- **4.6.** Fuera del margen, una sola sugerencia de traspaso con «Proponer» y «Ahora no». Nunca cambia el titular.
- **Reglas y decisiones:** [DECISION-4-5-4-6-EQUILIBRIO](fases/DECISION-4-5-4-6-EQUILIBRIO.md). Sin migraciones ni cambios en la base real.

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

**Revisión de cierre de la fase 4.** Publicada en `eccd4e6` (`fase-4` y `main`), Vercel `dpl_GqMVD3PoCg3gtDC9NMFTPUVBp8ha`, con las tres revisiones en verde en esa misma versión: [REVISION-CIERRE-FASE-4](fases/REVISION-CIERRE-FASE-4.md). Lo construido calza con lo pedido, salvo una falla ya corregida: el aviso de un pago de la semana siguiente no abría su tarea. Arnés local 1355/1355 y `avisos-telefono.py` con un viernes simulado. Quedaban pendientes los recordatorios dentro de Avisos (abajo). No aprueba la fase ni acredita hitos. Vuelta atrás: `git revert`, sin datos.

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
- **Dónde.** Pantalla previa una sola vez y ajustes en Perfil. Reglas y decisiones: [DECISION-4-3-AVISOS-TELEFONO](fases/DECISION-4-3-AVISOS-TELEFONO.md).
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

El auditor comprobó en Supabase, solo con metadatos, que no quedó nada aplicado ni en curso (`LIMPIO`). [Procedimiento y evidencia](inteligencia/CONSULTAS-AUDITOR.md). **Siguiente paso del ejecutor:** `0025_estado.sql`, una sola llamada nueva con los mismos bytes y `0025_estado.sql` otra vez. Sin tercer intento. 0025 sigue sin aplicar y el avance oficial no cambia.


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

Causa: los avisos ficticios de `recordatorios.py` eran del 17 y el 18-dic y ya pasaron. La base `0d2561f` falla igual sin A5-1. Corrección en `5704118`, solo `tests/navegador/ejecutar.sh`. [Evidencia y alcance autorizado](inteligencia/CONSULTAS-AUDITOR.md). **Siguiente paso del ejecutor:** avance rápido de su rama hasta `claude/a5-1-s5-recordatorios` e integrar A5-1. Avance oficial intacto. Vuelta atrás: `git revert 5704118`.


## 21-dic-2026 · A5-1 pendiente de S-5 · no integrada

Código edbff9d en ejecutor/a5-1-custodia. Arnés local y CI 50880561836 aprobados, 1136/1136. Build aprobado. CI navegador 50880561851 falla en tests/navegador/recordatorios.py:29, región Tus recordatorios ausente, antes de alcanzar examen.py. No se modificó esa prueba ni la funcionalidad de recordatorios. Causa NO VERIFICADA. Consulta S-5 en CONSULTAS-AUDITOR.md. Sin relanzadas. fase-4 y main conservan 0d2561f. El PDF refleja este bloqueo. Recorrido local limitado por instalación en incógnito en Chromium del entorno. Sin datos familiares ni consultas al examen. Esperar dictamen para continuar la integración. Avance oficial intacto.


## 21-dic-2026 · A5-1 · salida del examen cerrada

Programa de exportación deshabilitado con mensaje exacto de A5 y código 3, sin lectura ni escritura. Funciones exportadas intactas. Aviso en el SQL de exportación y textos exactos de privacidad en pantalla y guía. Se añadió una prueba, sin alterar las existentes. Arnés local 1136/1136 en 98 archivos, TypeScript y linter aprobados. Build local aprobado. Recorrido completo local y CI exigidos antes de integrar, con evidencia final en la respuesta de esta entrega. Informe PDF en docs/informes/AVANCE-A5-1-2026-12-21.pdf, guía 4.0, fuentes oficiales y paletas de tokens, tres páginas etiquetadas y ocho combinaciones del HTML sin infracciones axe ni desbordamiento.

Siguiente A5-2, copia y CI de 0025. Su aplicación requiere AUT-1. El sello todavía no está disponible, corresponde a A5-4. Sin lectura ni conteo de tablas del examen, Gemini, migraciones o cambios del motor. Avance 43 % ponderado, 11/30 y 8/12 V8. Reversión mediante git revert en rama nueva con CI y avance rápido.

## 21-dic-2026 · A5-0 integrada · dictamen publicado

Dictamen del auditor `9c590ef898a0235d446cb1f76a319b3a86bf9b11` incorporado por avance rápido desde `c47efa0` en fase-4 y main. Diferencia de 22 archivos, todos en docs/. Las seis huellas A5.9 coinciden. Arnés local 1135/1135 en 98 archivos, tipos y linter aprobados. [CI del dictamen](https://github.com/valdivix-coder/norka/actions/runs/50811828511) y [CI de fase-4](https://github.com/valdivix-coder/norka/actions/runs/50816122945) en success. Vercel producción `dpl_HethwRTGfMp4vh3rTYpZmbEyzuRf` READY, mismo SHA, región gru1 y alias norka-kappa.vercel.app comprobados.

Siguiente tarea A5-1, cerrar el programa de exportación y actualizar los textos exactos. No se implementó en A5-0. Sin consultas a tablas del examen, sin migraciones, Gemini ni cambios funcionales. El material SQL y de medición sigue solo en docs/, para copiar en sus tareas. Avance 43 % ponderado, 11/30 y 8/12 V8. Reversión documental mediante git revert en rama nueva con CI y avance rápido, según DECISION-PUBLICACION. Este registro acompaña el cierre de A5-0.

## 21-dic-2026 UTC · Dictamen del auditor · S-16 y S-10 resueltas, Adenda A5

[Dictamen integral](auditoria/2026-12-21/DICTAMEN.md) · [Adenda A5 del encargo V8](inteligencia/ENCARGO-IA-V8.md#adenda-a5--custodia-sello-y-medición-del-examen-humano-y-continuidad-de-v8-respuesta-a-s-16-y-s-10-del-21-dic-2026) · [Encargo para el ejecutor](auditoria/2026-12-21/ENCARGO-EJECUTOR-A5.md).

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

## 21-dic-2026 UTC · Siguiente paso del ejecutor · auditoría integral

[Plan y reglas de decisión](PLAN-MEJORA-INTEGRAL.md) · [Auditoría reproducible](auditoria/2026-12-21/AUDITORIA.md) · [Informe gráfico y narrado](auditoria/2026-12-21/INFORME.pdf) · [Consultas pendientes](inteligencia/CONSULTAS-AUDITOR.md).

`fase-4` y `main` en `c47efa0` al corte. 43 % ponderado, 11/30 hitos y 8/12 entregas V8. Fase 4 abierta, 4.0 cerrada, 4.1–4.7 pendientes. V8-8 tiene examen en la aplicación y formato 2, sin cierre humano acreditado. V8-11 parcial. V8-9 y piloto bloqueados. Conservar lo escrito. Resolver primero S-16 preventiva y S-10 sobre custodia, puntuación y alcance. No exportar ni sellar mientras estén pendientes.

Evidencia sobre la base — arnés local 1.135/1.135, [CI de fase](https://github.com/valdivix-coder/norka/actions/runs/49548539756), [navegador](https://github.com/valdivix-coder/norka/actions/runs/49548539944) y [SQL de 0024](https://github.com/valdivix-coder/norka/actions/runs/49387678066) en verde. Diagnóstico adicional de desarrollo 142/189 frases con cinco campos coincidentes. Sin nota humana V8. Sin datos reales, Gemini, migraciones ni cambios de aplicación. Reversión por commit inverso documental en rama, sin tocar registros ni evidencia anterior.

## 15-dic-2026 · V8-8 · ejemplos por grupo y regla de oro en lima

Pedido de la propietaria: que el ejemplo del cuadro de la frase cambie con el grupo elegido, y que la regla de oro se vea en un recuadro lima.

- **Ejemplo por grupo.** Los ejemplos no llevan nombres propios.
  - Día a día: un control médico con día y hora.
  - Por voz: un dictado sin puntuación.
  - Coordinación: una petición a la otra persona.
- **Regla de oro.** Recuadro lima con texto noche, justo antes de marcar los datos. El recordatorio cambia con el grupo. Es un aviso, no un control: excepción de color pedida por la propietaria.

**Evidencia.** Arnés 1135/1135. `examen.py` comprueba el ejemplo y el recordatorio de cada grupo, y el fondo lima, en 390/360 × oscuro/claro, con axe en 0.

Vuelta atrás: `git revert`.


## 14-dic-2026 · V8-8 · acceso directo al examen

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


## 14-dic-2026 · V8-8 · modo examen dentro de remo (0024)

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


## 14-dic-2026 · V8-8 reorganizada · familia real, fecha real y «quién lo hace»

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


## 14-dic-2026 · V8-11 · métricas no sensibles y acta V8 parcial

Pedido de la propietaria: «Podemos avanzar dejando pendiente esto? No podemos hacerlo en este momento». V8-8 queda pendiente de la planilla humana. V8-9 no puede empezar sin el corpus sellado y V8-10 depende de V8-9, así que, por la regla 15 del encargo, se avanza la única tarea desbloqueada: **V8-11**.

**Métricas.** Son registros del servidor que solo llevan conteos, categorías y milisegundos:

- `comprension`: una línea por captura entendida, con la forma exacta del encargo;
- `comprension_ajuste`: una línea por campo ajustado;
- `comprension_revisar`: solo la categoría del motivo, como permite A4.8.

Nunca registran ids, textos, nombres, apodos, fechas ni familia. Se ven en los registros de ejecución de Vercel. Código en `src/core/usecases/metricas-comprension.ts`. La prueba nueva `tests/arnes/metricas-comprension.test.ts` (9 casos) comprueba la forma y que no se filtre ningún dato personal.

**Acta.** [ACTA-V8](inteligencia/ACTA-V8.md), marcada **parcial**: V8-8, V8-9 y V8-10 siguen pendientes, el examen no corrió y no hay piloto. No propone ni acredita hitos.

Arnés local: 1097/1097 en 96 archivos, con TypeScript y linter aprobados. Sin migraciones, sin Gemini, sin datos reales ni cambios de interfaz. Avance sin cambios: 43 % (11/30). V8-11 tiene el código terminado, pero el acta no puede cerrarse hasta V8-8 a V8-10.

Vuelta atrás: `git revert` del commit. No hay datos ni DDL.

Siguiente: cuando llegue la planilla de 50 frases, sellar V8-8 y abrir V8-9. Mientras tanto, por el encargo (regla 15), lo que sigue es la fase 4 general: **4.1**, inventario de propuestas y avisos.


## 14-dic-2026 · Motor local 8.1 · quién lo hace, a quién beneficia y hora de lo que se repite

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


## 14-dic-2026 · V8-8 · corpus sintético de desarrollo y diagnóstico del motor local

Pedido de la propietaria: «Genera los ejemplos por tu parte de la mejor forma posible y completa las pruebas hasta terminar. Utiliza ejemplos humanos que permitan optimizar la IA comprensiva al máximo.» Se crea `evals/sintetico-v8-8.json` (50 frases escritas por el auditor, 20/15/15, transcritas con el conversor validador) como **corpus de desarrollo para optimizar**, no como examen: el corpus humano sellado del hito 1.4 sigue pendiente y es el único número de aceptación (regla absoluta 6). Ninguna frase repite otro corpus ni las pruebas del motor.

Medición local sin Gemini (`evals/vitest.sintetico-v8.mts`): conteo 48/50, ámbito 33/49, persona 44/49, fecha 45/49, hora 46/49, 0 horas inventadas. Causas aisladas: una muletilla inicial («ehh») anula toda la frase; «lunes 22» / «jueves 25» ignora el número (y «jueves 25» da el 18); se pierde la hora en responsabilidades; vacíos de vocabulario de ámbitos; dos acciones con fecha compartida no se separan; consultas y hechos pasan a tareas (la barrera A4 los deja «Por revisar»). Detalle en [DIAGNOSTICO-SINTETICO-V8-8](inteligencia/DIAGNOSTICO-SINTETICO-V8-8.md).

Arnés local 1035/1035, 94 archivos. Sin cambios en la aplicación ni en el motor (congelado: corregir las fallas 1 a 3 requiere autorización expresa y una adenda con pruebas propias). Avance sin cambios: 43 % (11/30), 8/12 V8; V8-8 no cerrada. Vuelta atrás: `git revert` del commit; no hay datos ni DDL.


## 14-dic-2026 · V8-8 preparada · espera las 50 frases humanas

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

Dictamen del auditor recibido el 13-dic-2026 e incorporado por avance rápido desde `claude/dictamen-s5-v8-4-1` **@5ba2de19de3a41b1677affc9c23d21e6c1603c79**; resolución íntegra en [CONSULTAS-AUDITOR](inteligencia/CONSULTAS-AUDITOR.md). No requiere cambios de código, pruebas, límites ni configuración. Esta entrada documental conserva los antecedentes de la parada sin sustituirlos.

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


## 13-dic-2026 · Publicación en la app, «Entendí» por voz, versión visible y elegir familia

Pedido de la propietaria: «El modelo ejecutor no está funcionando por temas de señal, así que ejecuta tú la acción para que pueda estar funcional en el icono que yo vaya a instalar.» Ejecutado por el auditor según [DECISION-PUBLICACION](fases/DECISION-PUBLICACION.md).

- Integrados en fase-4 (cherry-pick, sin conflictos): decisión de publicación (8ccf59e), versión en Perfil (5d7206a, [VERSION-VISIBLE](fases/VERSION-VISIBLE.md)), «Entendí» no se cierra por voz con pregunta pendiente (99c6c06, [AJUSTE-ENTENDI-VOZ](fases/AJUSTE-ENTENDI-VOZ.md)) y etiqueta real «v1.15 · 13 dic 2026 · <commit>» (49505f5).
- La CI del navegador falló en 49505f5 por dos causas de las pruebas, no de la app: (1) los datos sintéticos de 3.7 ponían una tarea «mañana», que los domingos cae en la semana siguiente (la app mostraba correctamente «0 de 2»); se anclan a lunes/hoy/domingo como en 3.4 y la comprobación sigue exigiendo «0 de 3»; (2) `version.py` encontraba también la copia oculta que Next deja al transmitir; se acota a `:visible`. Commit 029fa92: arnés, navegador y Vercel **success**; `main` avanzado 33606f1 → 029fa92 (solo avance rápido); producción **dpl_BrUHhcV1hveH7fEDMexr7GUBtwaK READY**, alias norka-kappa.vercel.app apunta a ella.
- Prueba de la propietaria en norka-kappa: la tarjeta asigna ámbito y fecha y ofrece elegir para quién es.
- **Elegir familia** ([ELEGIR-FAMILIA](fases/ELEGIR-FAMILIA.md)): «Tu cuenta» lista las familias de la cuenta cuando hay más de una, con la abierta marcada; Perfil ofrece «Cambiar de familia». Sin migraciones ni cambios de datos. Arnés local con 3 pruebas nuevas; `ELEGIR_FAMILIA_APROBADO` en 390/360 × oscuro/claro, axe 0. Renombrar (administrador) queda como tarea siguiente; salir o eliminar una familia es la 10.2 y requiere autorización y migración.

Sin Gemini, sin lecturas de texto familiar real (solo metadatos), sin migraciones. Avance sin cambios: 43 % (11/30); no se acredita ningún hito. NO VERIFICADO: iPhone físico tras reinstalar. Vuelta atrás: Vercel Instant Rollback a dpl_4yPp2UQo6VmS9md5ZqHaFUQseNMB, o `git revert` de los commits citados.

## 12-dic-2026 · Adenda A4 / V8-4.1 preparada en rama · integración pendiente de teléfono

Dictamen oficial **S-10 D1–D8 resuelto por Adenda A4** de ENCARGO-IA-V8, rama claude/adenda-v8-4-1 @443cb16. Rama ejecutora **ejecutor/v8-4-1-barrera** desde esa punta, que contiene fase-4 @33606f1 y el PR #13 @3ca148c. Las propuestas anteriores se conservan como antecedentes: rigen las decisiones A4, incluido el descarte offline actual (sin persistencia nueva) y el rechazo de sobre con offsets. No se implementa V8-5.

Aplicado `adenda-a4.diff.txt` con `git apply`; SHA-256 **6624d45f3f9f95e66ba6f6e17fa11ff0f691cd57fe04df6da237a3e9fb4aef56**, siete huellas posteriores idénticas a A4.5. Barrera antes del RPC para intención/riesgo, reconciliación exacta de lo visto y saneado de monto/hora. La captura original queda «Por revisar»; no es una bandeja nueva ni ejecución de consultas. Sin ajustes se conserva compatibilidad con V8-4.

**986/986 en 88 archivos**, TypeScript/linter y build aprobados. Guardas exactas: 6 de las 189 frases de desarrollo retenidas, 18 mal resueltas de los 60 y ninguna de las 36 favorables de la partición mecánica original. Contraprueba en copia temporal de src y de entender-barrera.test.ts sin alterar la prueba: desactivar solo motivoRevision y planSeguro en el controlador temporal → **4 failed / 3 passed (7), exit 1**; fallan pregunta, hecho pasado, vocativo y saneado de monto. Controlador real intacto: **445785ff7243a9654dbe7fd18bc784e6da06426a325bb6fc27ea43b056eb4780**. Contraprueba negativa deliberada, no CI roja de la rama. La CI, el navegador completo (19 scripts, paso 8 Entendí en cuatro combinaciones, axe 0) y los SHA/runs finales se comprueban en el informe; no se afirman verdes por anticipado.

A4.6: matriz sincronizada con actas de fase 3 (**43 %, 11/30; 36,7 % simple**, pesos 3+20+20), sin acreditar ningún hito nuevo ni cambiar otros renglones. Fe de erratas del auditor agregada al diagnóstico: N07 debe leerse PARCIAL; lectura corregida **29/7/12/6/6/0**, sin editar casos.json, diagnostico.mjs ni resultados.json. Los 60 son desarrollo porque A4 se diseñó con ellos: no aceptación ni examen humano.

**No se avanza fase-4**: V8-4 sigue pendiente de aprobación física literal en **oscuro y claro** y de su cierre. La vista previa de fase-4 @33606f1 se conserva para esa prueba: Familia al cargar/desplazarse/Agregar desde plantillas al primer toque, captura voz/texto, Entendí, ajuste, edición, Deshacer y «Todos los domingos». **A4 no requiere prueba física propia**. Tras esa confirmación y con esta rama verde: avance rápido a la punta A4, CI del commit integrado, documentación y cierre del PR #13 con comentario del SHA integrado, **sin fusionarlo por GitHub**. Hasta entonces PR #13 permanece abierto; PR #12 no se integra.

**43 % (11/30), 4/12 V8 cerradas, sin nuevos porcentajes.** Sin Gemini, migraciones, SQL 0001–0022, motor entender-cl.ts, comprension.ts, interpretacion.ts, prompts, validadores, corpus, solicitudes, variables, main ni producción. A4 solo siete archivos técnicos aprobados y estos cinco documentos. SQL no aplica por ausencia de supabase/**. NO VERIFICADO: teléfono, integración A4 y actualización inmediata de Hoy. Este último hallazgo es previo y diferido por A4.9: V8-5 debe corregirlo primero con prueba que falle sin el arreglo; no se corrige ahora.

Vuelta atrás prevista: nuevo git revert del commit A4 en rama, arnés/navegador y avance rápido autorizado; no hay datos/DDL/variables que deshacer y COMPRENSION_LOCAL=0 conserva el apagado. Antes de integración basta mantener esta rama sin publicar en fase-4. Capturas retenidas permanecen en Por revisar. Punto actual: terminar comprobaciones y esperar confirmación física; no cerrar/integrar por anticipado ni comenzar V8-5.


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

Reproducido con el núcleo real y datos sintéticos, en dos casos: responsabilidad completa al guardar y conversión tras ajuste (esta última simula la actualización literal del encargo, no una UI construida). [Salida de la sonda](fases/evidencia-v8-4/S10-RECURRENCIA.json); ejecutar `node docs/fases/evidencia-v8-4/repro-s10.mjs`. Consulta S-10 con referencias, alternativa recomendada de separar recurrencia activa de repeticion pendiente y alternativa B registrada arriba en CONSULTAS-AUDITOR.md. El ejecutor no elige ni cambia el contrato de ficha sin el dictamen. No se construyó la interfaz ni se tocaron pruebas, motor, estilos, mensajes o SQL para eludir la contradicción.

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

## 12-dic-2026 · Encargo IA V8 listo para el ejecutor (auditor)

La propietaria aprobó la sugerencia de IA universal familiar, aceptó todas las recomendaciones y aprobó las migraciones: «Apruebo la sugerencia. También autorizo la aceptación de todas las recomendaciones. Apruebo la implementación de migraciones…» (conversación con el auditor, 12-dic-2026). El auditor dejó el encargo **`docs/inteligencia/ENCARGO-IA-V8.md`** (tareas V8-0 a V8-11) y el material probado en `docs/inteligencia/v8/`:
- migraciones **0021** (comprensión local, ajuste de un toque, pistas por familia) y **0022** (apodos), con sus verificaciones. Probadas en PostgreSQL 16 aislado con los privilegios por omisión de Supabase, junto con todas las verificaciones de la CI: sin fallas. **Todavía no están aplicadas en Supabase**;
- motor local `entender-cl` en español de Chile, con 35 pruebas propias y una guarda de corpus. Con el motor dentro de `src/`, el arnés pasó: 79 archivos, 832 pruebas;
- medición de desarrollo en los 189 casos sintéticos: 189/189 acciones bien contadas, persona 94 %, fecha 95 %, hora 93 %, ámbito 90 %, **0 datos inventados**. Es una línea base de desarrollo, **no** una aceptación: la aceptación es el corpus humano sellado de V8-8.

Sin Gemini, sin costo, sin datos familiares, sin tocar `main`, producción ni `evals/solicitud*.json`. Dictamen S-5 de la tarea 4.0: opción A aprobada (encargo V8, tarea V8-0). La tabla de apodos de 0022 reemplaza la columna de arreglo que proponía `RUTA-IA-UNIVERSAL-V8.md` (rama `claude/plan-ia-universal`). Se mantiene **43 % (11/30)**; ningún hito cambia.

NO VERIFICADO: comportamiento en Supabase real de 0021 y 0022 (se verifica en V8-1 con `_antes` y `_despues`); interfaz «Entendí» (aún no existe; V8-4). Vuelta atrás: revertir el commit del encargo; no cambia código ejecutable.

## 12-dic-2026 · V8-0 · cierre de 4.0 preparado para integración

S-5 resuelta: opción A aprobada y aplicada solo a los tres clics «Capturar por voz» (forzados 3 → 0); «Enviar dictado» conserva sus dos clics forzados (2 → 2). Sin modificar aserciones, tiempos ni otras pruebas históricas. Los flujos SQL y navegador incluyen fase-4. La corrección H-3.5-1 conserva los tiempos de guía 120/220/320 ms y reducir movimiento (guía 4.0 §9.1, §9.2 y §9.4).

Punta de código y pruebas **d92a08943ba4668c9cfa35a70f9bfac375fac4f7**: [arnés 48918365863](https://github.com/valdivix-coder/norka/actions/runs/48918365863), [SQL aislado 48918365849](https://github.com/valdivix-coder/norka/actions/runs/48918365849) y [navegador completo 48918365895](https://github.com/valdivix-coder/norka/actions/runs/48918365895), todos **success**. Arnés local **802/802, 78 archivos**, tipos/lint y build aprobados; SQL completo aislado aprobado. Navegador CI: movimiento claro/oscuro × normal/reducido, captura, contacto y semana sintética completos; axe 0 y JS 0 en sus recorridos. Artefacto **recorrido-norka-1-9, 16593100789** con capturas y mediciones; job **150451009110**. Vercel **dpl_96FgBeBznEjUSHmE99EVS7MLkihP**, READY, SHA d92a089, target null, gru1.

Este registro documental se integra por avance rápido únicamente tras su arnés verde; el cierre efectivo exige **los tres flujos success en este mismo commit integrado en fase-4**, comprobación posterior que se entrega con sus IDs en el informe final. No se sustituyen las evidencias rojas históricas por una comprobación documental. **43 % (11/30)**, sin hito nuevo. No se adelantan V8-1 ni 4.1. Sin migraciones, Gemini, datos familiares, main ni producción.

NO VERIFICADO localmente: la suite completa de navegador se interrumpió por `Page crashed` antes del primer recorrido; la suite completa sí está verificada en CI, sin omitir casos. NO VERIFICADO: iPhone físico; comprobar solo con datos de QA si se requiere medir el dispositivo. Vuelta atrás: git revert de la entrega con arnés, navegador y SQL verdes, conservando antecedentes y evidencias; sin cambios de base de datos.

## 12-dic-2026 · 4.0 bloqueada por S-5 · no integrada

La corrección de H-3.5-1 está en `ejecutor/fase4-4-0-movimiento-2026-12-12`, código **9dcf69a**; arnés **802/802** en verde y las cuatro mediciones nuevas aprobadas también en CI. El navegador completo **48903813079 falló** en `captura.py:51`: el clic forzado intenta tocar «Capturar por voz» mientras la hoja está fuera del viewport durante su entrada correcta de 320 ms. Se requiere revisión S-5 antes de cambiar la sincronización de una prueba anterior; propuesta de tres líneas preparada y **NO aplicada**, sin quitar asserts ni reducir tiempos.

[Decisión y evidencia](fases/DECISION-4-0-MOVIMIENTO.md) · consulta S-5 en CONSULTAS-AUDITOR.md. **4.0 no cerrada, H-3.5-1 no acreditado como resuelto.** Fase-4 continúa en **b72485e**, solo apertura; main/producción siguen en **5d08c63**. Ningún commit con este navegador rojo se integra, aunque un registro solo documental tenga arnés verde. Se mantienen **43 % y 11/30**; 4.1 no iniciada. Sin migraciones, datos reales ni IA. Vuelta atrás: descartar/revertir el cambio de la rama sin afectar producción; conservar evidencias.

## 12-dic-2026 · 4.0 implementada, pendiente de CI completa

Corregida la lectura compartida de tiempos: segundos calculados se convierten a milisegundos también en hojas, resortes y transiciones existentes. Arnés local **802/802** y build aprobados; cuatro recorridos locales claro/oscuro y normal/reducido con duración real medida, axe 0 y JS 0. [Decisiones y límites](fases/DECISION-4-0-MOVIMIENTO.md). Falta CI completa e integración en fase-4 para cerrar H-3.5-1. Se mantienen **43 % y 11/30**; no se adelantan 4.1 ni contacto B5. Main y producción intactos; sin migraciones ni datos reales. Vuelta atrás: revert del lector mediante commit probado en fase-4, conservando evidencias.

## 12-dic-2026 · Fase 4 abierta · evidencia de cierre de producción registrada

La propietaria autorizó continuar: «Continúa con lo siguiente de acuerdo a las instrucciones y documentos disponibles» (mensaje al ejecutor, 12-dic-2026). Se abre fase-4 desde el SHA de fusión **5d08c63870e9d60a5d5301254a54c857474c55c4**, conforme al dictamen S-8, Parte B. Primera tarea **4.0 · H-3.5-1**; 4.1–4.7 todavía no se implementan. Se mantiene **43 % (11/30 hitos)**, fase 3 aprobada.

Evidencia A5–A8: F3 **97063665f22b688649cb112edc40ce3616855109**; [PR #11](https://github.com/valdivix-coder/norka/pull/11), merge commit del 11-dic 23:24:22 UTC. Padres: main anterior **75f8600545dc6a7bc5a920a840146f33b880b21c** y F3; árbol de F3/fusión idéntico **c7de9d50556399243351b42ca70f72410f87dd2a**, sin conflictos, solo docs desde d05b046. CI success: cierre **48896965842**, fase-3 **48897141235**, PR **48897333523**, main **48897581080**; arnés 796/796. Código ya probado: arnés **48883555611**, SQL **48883555529**, navegador **48883555398**, success.

Producción **dpl_DW6qpj1WPmPEsz4rMpheQCzPWpks**, READY, target production, **gru1**, SHA de fusión y /version HTTP 200 coincidentes. Primeros 15 minutos **2026-12-11T23:25:16.594Z → 23:40:16.594Z: 0 errores/fatales registrados**; consulta agregada final 23:40:32 UTC, sin mensajes ni filas familiares. GEMINI_API_KEY y LABORATORIO_INVITADOS ausentes en producción, sin variables ocultas, sin cambios de variables/credenciales/protecciones. No se aplicaron migraciones ni hubo commits posteriores en main. Vuelta atrás prevista **dpl_HciqZeCUunEJYqSLcnptWMVRVh5D**; no fue necesaria. Cualquier revert de main sería mediante PR, sin forzar.

NO VERIFICADO: Google en producción (solo la propietaria puede probarlo con su cuenta), iPhone físico, envíos externos, proceso diario real y Web Push (4.3). Migraciones futuras ya autorizadas con revisión del auditor; no se reaplica ninguna en 4.0. B5 de contacto se conserva para su tarea correspondiente. Vuelta atrás de esta apertura: revertir únicamente este registro documental con commit nuevo, sin tocar main ni producción. Antecedentes conservados.

## 11-dic-2026 · Fase 3 APROBADA · 43 % · fusión autorizada como último paso

Origen: **mensaje de la propietaria al ejecutor, 2026-12-11**.

> apruebo la fase 3
>
> Autorizo fusionar fase-3 en main al terminar el cierre.
>
> Acepto las recomendaciones del auditor y autorizo aplicar las migraciones de la fase 4 con revisión del auditor.

Dictamen S-8: puerta técnica **aprobada sin bloqueos** sobre **063bae513d1e5f3391d3d70044fce9bf536c3040** (código d05b046). CI arnés **48883555611** (796/796), SQL **48883555529** y navegador **48883555398** success; Vercel **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao** READY, vista previa. [Acta aprobada](fases/ACTA-PUERTA-FASE-3.md) · [Dictamen y procedimiento](fases/DICTAMEN-S8-PUERTA-FASE-3.md).

**Hito 3.5 acreditado (+4): 43 %, 11/30 hitos**, pesos **3 + 10×4 = 43/100**, suma normativa 100; 36,7 % simple. No es porcentaje total de la aplicación. Fase 3 aprobada, 11/11 tareas. Fusión en main autorizada y programada como **último paso** mediante PR y merge commit, tras validar árbol/CI/producción previa. Incluye fases 2 y 3; sin código nuevo en este cierre. La Parte B de fase 4 requiere permiso posterior; no se inicia aún.

H-3.5-1 trasladado a **4.0**; B5 de contacto diferido según dictamen. NO VERIFICADOS: iPhone físico, envíos externos, proceso diario real, Web Push y entrada Google en producción. Sin migraciones ni lecturas familiares. Vuelta atrás si falla la verificación posterior: Instant Rollback al despliegue previo **dpl_HciqZeCUunEJYqSLcnptWMVRVh5D**, y revert del merge mediante PR si fuera necesario; nunca forzar main. Evidencia posterior A5–A8 en el informe y primer commit autorizado de fase-4. Antecedentes conservados.

## 11-dic-2026 · 3.11 CERRADA técnicamente e integrada · puerta de fase 3 pendiente

Semana automática de siete días con tres integrantes y dos personas a cargo sintéticas, aprobada en núcleo, PostgreSQL 17 aislado y pantallas sobre REST de prueba. Resultado coincidente: **16/17 tareas hechas**, un pago manual de 45.000, una propuesta pendiente sin reasignación, reejecución sin duplicados y aislamiento. Cambio de día chileno comprobado en cliente/servidor local, no a medianoche UTC. Capturas 360 px claro/oscuro, axe 0 y JS 0.

Código integrado por avance rápido **45a91fa → d05b046dd2c79ce77c285afaf6a1552da88e22d8**. En fase-3, todos success: [arnés 48883555611](https://github.com/valdivix-coder/norka/actions/runs/48883555611) (**796/796**, 77 archivos), [SQL 48883555529](https://github.com/valdivix-coder/norka/actions/runs/48883555529), [navegador completo 48883555398](https://github.com/valdivix-coder/norka/actions/runs/48883555398). Vercel **dpl_BZwzvY2RF18uxjghqs7VuDKPkuao** READY, SHA correcto, fase-3, target null. Sin nuevas dependencias ni migraciones; Supabase real no se consultó en esta tarea.

**Fase 3: 11/11 tareas técnicas cerradas (100 % de tareas; fase aún no aprobada).** Avance transversal **39 %, 10/30 hitos**, pesos **3 + 9×4 = 39/100**. El hito 3.5 (+4 → 43 %) requiere revisión S-8 y la frase posterior de la propietaria «apruebo la fase 3», que no se da por recibida. No se abre fase 4. IA conserva V6 aprobado (47/50, cero invenciones tras revisión humana), sin evaluación nueva.

[Decisión y evidencia](fases/DECISION-3-11-SEMANA.md) · [Acta propuesta para revisión S-8](fases/ACTA-PUERTA-FASE-3.md). NO VERIFICADO: iPhone físico, llamadas/envíos externos y cron/Web Push reales; no los acredita esta simulación. Los sellos now() de SQL siguen siendo los de la transacción real, mientras el calendario se pasa por parámetros. H-3.5-1 sigue abierto. Vuelta atrás: revertir solo pruebas y runners con un commit probado; no hay esquema ni datos reales que revertir. Antecedentes conservados, main/producción/prompts/corpus intactos.

## 11-dic-2026 · 3.11 autorizada y en validación

Autorización textual: «Sí, avanza 3.11, autorizo aplicar migraciones y si hay recomendaciones o sugerencias ante alguna decisión, yo también acepto como seguir esa sugerencia.»

Semana sintética de siete días, tres integrantes y dos personas a cargo; SQL aislado aprobado, navegador y arnés en preparación. No requiere migración ni acceso al Supabase real. [Decisiones y límites](fases/DECISION-3-11-SEMANA.md). Se mantienen **39 %, 10/30 hitos, 10/11 tareas cerradas** hasta la evidencia completa; 43 % requiere aprobación expresa de fase 3. Vuelta atrás: revertir solo pruebas/runners, sin datos reales ni cambios de esquema.

## 11-dic-2026 · 3.10 CERRADA e integrada · 39 % ponderado

Contacto contextual desde perfiles, avatares, tareas, propuestas y Resolver; Llamar/WhatsApp juntos, sin envío automático. Sin teléfono, pedido idempotente con aviso y límite semanal impuesto en la base. [Decisiones, evidencia, límites y vuelta atrás](fases/DECISION-3-10-CONTACTO.md).

Código integrado por avance rápido: **44314990bed5c750d27dc74c3c4004fc0f345b82**, desde fase-3 @ 5deb66f. En **fase-3**, todos success: [arnés 48838385318](https://github.com/valdivix-coder/norka/actions/runs/48838385318) (**794/794**, 76 archivos, tipos/lint aprobados), [SQL aislado 48838385375](https://github.com/valdivix-coder/norka/actions/runs/48838385375), [navegador completo 48838385235](https://github.com/valdivix-coder/norka/actions/runs/48838385235). Vercel **dpl_A5hL9JMLdge6McmAzNkZctrR1njh**, READY, SHA correcto, rama fase-3, target null. Capturas sintéticas a 360 px, claro/oscuro, axe 0 y JS 0 en evidencia-3-10.

**0020 aplicada y verificada**, versión **20261211173706**; SHA-256 3dc115bf48c2bc863fae89bf14f7cc304a4e4b85f82a19908a291095cd814d5a. Antes true/true/true; después sin error, cuerpo md5 idéntico, invoker/search_path vacío, RLS cerrada y permisos mínimos explícitos. QA solo aislada; sin leer filas familiares. Asesores: solo dos INFO esperados nuevos, WARN previo sin cambios.

**Hito 3.4 (3.8 + 3.10) acreditado: +4, 35 → 39 %.** Total **10/30 hitos**, 33,3 % simple; ponderación **3 + 9×4 = 39/100**, suma normativa de pesos 100. Es avance del plan transversal, no porcentaje total de la aplicación. Fase 3: **10/11 tareas cerradas (90,9 %)**. Queda **3.11 semana simulada**, que requiere permiso posterior a este informe. No se acredita 43 % ni se declara aprobada la fase 3. IA conserva V6 aprobado, 47/50 y cero invenciones tras revisión humana, sin nuevas llamadas.

NO VERIFICADO: apertura de Teléfono/WhatsApp en iPhone físico; comprobar opcionalmente con un teléfono de QA, revisando el borrador sin enviarlo. H-3.5-1 permanece abierto. Vuelta atrás: retirar accesos con commit probado, conservar avisos/pedidos e historial; DDL de reversión solo por migración específica. Sin cambios en main ni producción Vercel. Los antecedentes inferiores se conservan; esta entrada rige el estado actual.

## 11-dic-2026 · 3.10 implementada, en comprobación

Hoja de integrante, contacto por contexto y pedido de número con aviso semanal implementados en rama independiente desde 5deb66f. Arnés 794/794 y SQL aislado en verde; recorrido nuevo local aprobado con axe 0 y JS 0. Falta CI completa, aplicar/verificar 0020 e integrar. Se mantienen **35 %, 9/30 hitos y 9/11 tareas cerradas**. Autorización y decisiones en DECISION-3-10-CONTACTO.md; 3.11 espera permiso posterior al cierre. Sin main, producción ni IA. Vuelta atrás: retirar accesos con commit probado; conservar avisos/pedidos.


## 11-dic-2026 · 3.10 iniciada, sin acreditación

Autorización textual: «Autorizo implementar 3.10 y luego 3.11, autorizo las migraciones necesarias y acepto las recomendaciones del modelo.»

Nueva rama `ejecutor/fase3-3-10-2026-12-11` desde `5deb66f`. Preparado el núcleo de enlaces y pruebas por contexto; todavía faltan interfaz, solicitud de teléfono en base y validación completa. Se mantienen **35 %, 9/30 hitos, 9/11 tareas**. 3.11 espera permiso posterior al informe de cierre de 3.10. Detalle en `docs/fases/DECISION-3-10-CONTACTO.md`. Vuelta atrás: retirar esta preparación sin tocar datos.


## 11-dic-2026 · 3.8 CERRADA: fichas de pago y pagos manuales · 35 % ponderado

La propietaria pidió retomar 3.8 «desde donde la dejó Códex». No había trabajo publicado de 3.8, así que eligió empezar desde cero. Rama `claude/fase3-3-8` desde `4df6dfc`, bajo la autorización vigente de avance y migraciones.

**Qué cambia para la familia**
- En Hoy y en Resolver, una tarea con ficha de pago muestra «Pagar» en lugar de «Hecho».
- La ficha muestra el monto habitual («$ 45.000»), «Copiar datos de transferencia», «Abrir portal» y los pagos anteriores.
- Al volver del banco aparece «¿Quedó pagado?». Con «Sí» se abre «¿Quién lo pagó?», con quien marca primero y el monto ya escrito. El pago y el cierre de la tarea se guardan juntos.
- En Familia, cada responsabilidad puede tener su ficha: crearla, cambiarla, usar una existente o quitarla.
- Buscar encuentra fichas por nombre y destinatario, nunca por cuenta ni RUT.
- remo no paga ni prellena transferencias.

**Evidencia**
- Arnés local 784/784; navegador completo en verde (prueba nueva `pagos.py`: 6 controles, axe 0 en claro/oscuro, 0 errores JS).
- CI @ `ccc2ae5`: arnés 48728351555, SQL 48728351401 y recorrido 48728351364, todas success.

**Supabase**
- 0018 aplicada (`20261211062842`): cuatro cuerpos con md5 idéntico al archivo.
- Hallazgo H-3.8-1: Supabase daba a service_role permisos de editar y borrar pagos por privilegios por omisión. Se corrigió con 0019 (`20261211063314`); verificaciones posteriores sin error y control negativo reproducido.
- La CI SQL ahora simula esos privilegios.
- Asesores: solo los 2 INFO esperados de las tablas nuevas.

[Decisiones, límites y vuelta atrás](fases/DECISION-3-8-PAGOS.md).

**Avance**
- Se mantiene **35 % (9/30 hitos)**: el hito 3.4 exige 3.8 y 3.10 juntas (+4 → 39 %).
- Fase 3: **9/11 tareas** (3.1–3.9). Restan 3.10 contacto contextual y 3.11 semana simulada.

Sin Gemini, sin datos familiares reales, sin tocar main ni producción de Vercel. Vuelta atrás: retirar la interfaz con un commit probado (las tareas vuelven a «Hecho»); el DDL solo con una migración ordenada por el auditor.

## 11-dic-2026 · 3.7 CERRADA e integrada: 35 % ponderado

Autorización de la propietaria: «Sí, autorizo el avance de la fase, apruebo las sugerencias o recomendaciones y continúo avanzando hasta terminar. Si necesitas hacer alguna migración, también autorizo y apruebo sugerencias». Se cerró únicamente 3.7, sin adelantar 3.8.

Familia y fichas con anillos, edición contextual de tareas/responsabilidades, ámbitos, plantillas propias y archivo/recuperación. Código final **33d5c3635abd96038e365cb08c2c12ebd98b22ba**, avance rápido desde `22a3f09`. En **fase-3**, todos success: [arnés 48716953451](https://github.com/valdivix-coder/norka/actions/runs/48716953451) (**764/764**), [SQL aislado 48716953479](https://github.com/valdivix-coder/norka/actions/runs/48716953479), [navegador completo 48716953537](https://github.com/valdivix-coder/norka/actions/runs/48716953537). Vercel **dpl_5pjbYyXFhx6F93yvWUppAXFBNZYq**, READY, SHA correcto, rama fase-3, target null. [Decisiones, evidencia, límites y vuelta atrás](fases/DECISION-3-7-FAMILIA.md).

0017 aplicada una vez, versión **20261211045537**, SHA-256 `048769f4be9d521e48ff560ebdd736315eb1229fcf45f68a72ec353fa3312d32`: antes `0/true/true/0`; después verificación sin error, ocho cuerpos md5 idénticos, invoker/search_path vacío/execute solo service_role. Asesores: solo el INFO esperado de RLS cerrada de la nueva tabla; WARN preexistente sin cambio. Sin seleccionar filas familiares, sin QA real, sin Gemini, sin tocar corpus/prompts/catálogos congelados, main o producción Vercel.

**Grupo 3.5/3.6/3.7 completo → hito transversal 3.3, +4: 31 → 35 %.** Total **9/30 hitos** (30 % simple); pesos **1.1=3 + 2.1–2.5=20 + 3.1–3.3=12 = 35/100**, suma normativa de 30 pesos=100. Este es el avance transversal, no el porcentaje total de la aplicación. Fase 3: **8/11 tareas cerradas (72,7 %)**: 3.1–3.7 y 3.9. Restan **3.8 pagos manuales**, **3.10 contacto** y **3.11 semana simulada**; después, aprobación expresa de fase 3. IA conserva V6 aprobado (47/50, 0 invenciones tras revisión humana); esto no acredita nuevas evaluaciones universales.

Registro final solo documental e historial; no cambia código ni SQL. Vuelta atrás: retirar interfaz mediante commit probado sin borrar datos; cualquier reversión DDL requiere una migración específica. Antecedentes inferiores se conservan; esta entrada rige el estado operativo.


## 11-dic-2026 · 3.7 en validación autorizada

La propietaria autorizó terminar 3.7 y aplicar sus migraciones necesarias. Familia/ficha, edición contextual, ámbitos, plantillas propias y recuperación implementados en rama independiente desde `22a3f09`; [decisiones y límites](fases/DECISION-3-7-FAMILIA.md). Falta evidencia remota, aplicar/verificar 0017 e integrar en verde. Se mantienen **31 % (8/30), 7/11 tareas de fase 3** hasta cerrar esos requisitos. No se inicia 3.8; main, producción Vercel e inteligencia congelada intactos. Antecedentes inferiores conservados.


**10-dic-2026 · 3.6 Resolver CERRADA, integrada en fase-3 (código `b73d9c0`); 0016 aplicada. Avance: 31 % ponderado (8/30 hitos), fase 3 con 7/11 tareas cerradas.**

- Desde Hoy → Resolver: cola personal, Hecho, Posponer, Proponer sin reasignar, Deshacer, teléfono/enlace seguros y cierre con el resultado de esta revisión.
- Arnés local y CI: 746/746. Fase-3: arnés **48668772468**, SQL **48666701178**, navegador completo **48668772427**, todos success. Vercel **dpl_DXrYDR3oRMH1VQHFtmhxFdUovgNF** READY, target null. [Decisiones, capturas, límites y vuelta atrás](fases/DECISION-3-6-RESOLVER.md).
- 0016: versión **20261210225052**, invoker y ejecución solo service_role; metadatos y asesores comprobados, sin filas familiares. No se llamó a Gemini ni se tocaron main o Vercel de producción.
- **La propietaria pidió cerrar/informar 3.6 antes de continuar 3.7.** Solicitar permiso para retomar 3.7 (Familia y fichas). Su preparación quedó en la rama **local** `ejecutor/fase3-3-7-reserva-2026-12-10` @ `99740c6`, sin publicar ni integrar; 0017 no se aplicó. Retomar desde la fase-3 actual; no integrar todo el prototipo de reserva.
- No acreditar 35 % hasta completar también 3.7: el grupo 3.5/3.6/3.7 suma un único hito (+4).

**10-dic-2026 · Tarea 3.5 CERRADA (Hoy con gestos, respuesta inmediata y «Deshacer») y 0015 aplicada. Avance sin cambios: 31 % (8/30); fase 3 con 6/11 tareas.**

Con «Avanza con la 3.5, autorizo y apruebo recomendaciones»:

- **Hoy** muestra «Te toca hoy» (mis tareas de hoy y vencidas) y «Esta semana» (toda la familia, por día), con filtros por persona a cargo y ámbito. El anillo se recalcula en cada toque.
- **Gestos (guía §7.3):** deslizar a la derecha = Hecho; a la izquierda = Posponer a mañana; mantener = menú; tocar = detalle con Editar, Cambiar plazo y Descartar. El círculo de cada fila es Hecho en un toque.
- **«Deshacer» 5 s:** Hecho, Posponer y Descartar se envían al cerrarse el aviso. Si falla la red, el cambio sigue en pantalla con «Reintentar». Sin conexión, se guarda y se envía al volver.
- **0015** (`cambiar_tarea`) aplicada sin cambios (`20261210203536`): antes `false|true|true|true`; después permisos correctos, md5 idéntico y asesores sin hallazgos nuevos.
- **Evidencia:** arnés 725/725; navegador local en verde (QA hoy-gestos: 11 controles, 0 axe); CI arnes, sql y recorrido en verde.
- **Hallazgo H-3.5-1:** los tiempos de la guía se leían 1000 veces más cortos; las hojas y los resortes ya entregados duran un cuadro. Se corrigió solo en los gestos nuevos y se propone como tarea aparte.

Producción intacta (main @ 75f8600). **Siguiente: 3.6** (Resolver). Vuelta atrás: revertir commits; `drop function` solo con orden del auditor. Detalle: [DECISION-3-5-HOY.md](fases/DECISION-3-5-HOY.md).

**10-dic-2026 · Tarea 3.9 CERRADA (Buscar) y 0008 aplicada. Grupo 3.2+3.3+3.4+3.9 completo: hito 3.2 acreditado, avance 27 % → 31 % (8/30); fase 3 con 5/11 tareas.**

Con la instrucción «Avanza con la 3.9, autorizo… aplicar migraciones necesarias (revisa y ajusta el estado de la 0008)»:

- **0008** se revisó contra 0010–0014 y se aplicó sin cambios (`20261210190426`, SHA-256 `05126cf4…bc0d`). Después: permisos correctos y md5 idéntico; asesores sin hallazgos nuevos. Ninguna pantalla la llama aún.
- **Buscar** encuentra tareas, responsabilidades, personas a cargo, integrantes y cumpleaños: sin tildes, desde 2 letras, 5 por grupo y «Ver más», detalle al tocar y últimas 5 búsquedas solo en el teléfono. Sin IA y con cerrojo de familia probado (arnés y navegador).
- **Evidencia:** arnés 660/660; navegador local en verde (QA buscar: 6 controles, 0 axe).

Producción intacta (main @ 75f8600). **Siguiente: 3.5** (Hoy con gestos y «Deshacer»). Vuelta atrás: revertir commits. Detalle: [DECISION-3-9-BUSCAR.md](fases/DECISION-3-9-BUSCAR.md).

**10-dic-2026 · Tarea 3.4 CERRADA (cálculo de avance §6.8) e integrada en fase-3. Avance sin cambios: 27 % (7/30); fase 3 con 4/11 tareas.** Con «Autorizo avanzar con la fase 3.4 y apruebo recomendaciones» se implementó el núcleo puro de avance, con los 5 niveles, el ejemplo de Emilia (58 %, «7 de 12», 7/3/2) y la prueba de cuadratura en 300 familias generadas. **Visible en Hoy:**
- el anillo de la familia con las cifras reales de la semana;
- anillos por persona a cargo;
- «Lo que cuenta esta semana», donde tocar un anillo lleva a su lista exacta.

Decisiones D1–D7 (las capturas por revisar no cuentan; «Más adelante» en el mes; grupo «Sin persona a cargo»; error visible en vez de «Sin plazos»).

Sin migraciones. Arnés 634/634; navegador local en verde (QA avance: 4 controles, 0 axe). Producción intacta (main @ 75f8600).

**Siguiente: 3.9 (Buscar)**, que cierra el grupo → 31 %. Vuelta atrás: revertir commits, sin datos. Detalle: [DECISION-3-4-AVANCE.md](fases/DECISION-3-4-AVANCE.md).

**10-dic-2026 · Tarea 3.3 CERRADA (plazos obligatorios y recordatorios por defecto) e integrada en fase-3. Avance sin cambios: 27 % (7/30); fase 3 con 3/11 tareas.** Con la instrucción de la propietaria (acepta plazos obligatorios en Pagos y finanzas, Salud, Trámites y Colegio y «crear y agregar la tabla… implementala») se aplicaron 0013 (`20261210172644`, SHA-256 `4a377d6c…c4c8`; antes `false/false/0/true`, después aprobado, md5 idénticos) y 0014 (`20261210172712`, SHA-256 `01da4f9b…b524`; pg_cron 09:05/10:05 UTC, ejecución real 17:29 UTC `succeeded`). Tabla `recordatorios`, disparador de plazo obligatorio (manual sin fecha se rechaza; captura sin fecha queda por revisar) y programador idempotente a 14 días. **Primer cambio visible de fase 3:** Hoy muestra «Tus recordatorios». Arnés 595/595; CI arnés, SQL y navegador en verde. Se creó en Vercel `NORKA_ORIGEN_ENTRADA` para la vista previa de fase-3; falta que la propietaria agregue en Supabase Auth la URL de retorno `https://norka-git-fase-3-neuralia1.vercel.app/api/entrar/retorno`. Sin envío al teléfono (4.3). Producción intacta (main @ 75f8600). **Siguiente: 3.4** (anillo de avance semanal) y luego 3.9 (Buscar) para cerrar el grupo → 31 %. Vuelta atrás: `cron.unschedule` de los dos trabajos, sin borrar datos. Detalle: [DECISION-3-3-RECORDATORIOS.md](fases/DECISION-3-3-RECORDATORIOS.md).

**10-dic-2026 · Tarea 3.2 CERRADA e integrada en fase-3. Avance sin cambios: 27 % (7/30); fase 3 con 2/11 tareas.** La propietaria escribió «Autorizo integrar claude/fase3-3-2 en fase-3». Avance rápido de fase-3 `7fb60ca → 0d486ffc1a9d3a2d7438332f74efe7d4bbabdc6a`, sin fusión ni reescritura. CI en fase-3 @ 0d486ff: [arnés 48595014323](https://github.com/valdivix-coder/norka/actions/runs/48595014323) (563/563), [SQL 48595014318](https://github.com/valdivix-coder/norka/actions/runs/48595014318) y [navegador 48595014380](https://github.com/valdivix-coder/norka/actions/runs/48595014380), todos success; Vercel **dpl_8afhN2MY7hCkUZyqFtUZ2M2qVs8T READY**, rama fase-3, `target=null`. Producción intacta (main @ 75f8600, dpl_HciqZeCUunEJYqSLcnptWMVRVh5D). Los 6 criterios de DECISION-3-2-RECURRENCIA §4 quedan cumplidos. El hito acreditable es el grupo 3.2+3.3+3.4+3.9 (→ 31 %), así que el porcentaje no cambia. Este es el único commit documental posterior a la integración. **Siguiente: 3.3**, que antes necesita S-10 («plazos obligatorios por ámbito» no está definido) y una migración `recordatorios` con S-4 y autorización. Vuelta atrás: documental; el proceso diario se detiene con `cron.unschedule` sin borrar tareas.

**10-dic-2026 · 3.2 etapas B y C terminadas en Supabase; falta integrar en fase-3. Avance sin cambios: 27 % (7/30).** Con la frase «Autorizo aplicar la migración 0011 de recurrencia en Supabase» se aplicó 0011 (`20261210160144`, SHA-256 `16d4e70b…42ce`): antes `false/false/false/0`, después aprobado, cuerpos en producción idénticos al archivo. La propietaria pidió cerrar también la etapa C: 0012 (`20261210160519`, SHA-256 `f1876e28…bdad`) instala pg_cron 1.6.4 con dos trabajos diarios a las 09:00 y 10:00 UTC (06:00 de Chile en verano e invierno); una ejecución real del programador se observó a las 16:08 UTC (`succeeded`) con un trabajo temporal ya eliminado. Seguridad sin hallazgos nuevos. Al activar una plantilla con recurrencia completa, la app genera sus 14 días al instante (si falla, el proceso diario repone). Arnés local **563/563**. 3.3 no se inicia: requiere otra migración (`recordatorios`) y una definición de «plazos obligatorios por ámbito» (S-10). Siguiente: frase «Autorizo integrar claude/fase3-3-2 en fase-3». Vuelta atrás: `cron.unschedule` de los dos trabajos detiene la generación sin borrar tareas. Detalle: [DECISION-3-2-RECURRENCIA.md](fases/DECISION-3-2-RECURRENCIA.md).

**10-dic-2026 · 3.2 etapa A entregada por el auditor; avance sin cambios: 27 % (7/30).** Rama `claude/fase3-3-2` desde fase-3 @ `7fb60ca`. S-10 y S-7 resueltas en [DECISION-3-2-RECURRENCIA.md](fases/DECISION-3-2-RECURRENCIA.md): una recurrencia incompleta (29 de 60 plantillas) no genera tareas hasta completarla; ventana de 14 días en America/Santiago; fin de mes al último día; clave única de ocurrencia para no duplicar nunca. Vercel Cron solo corre en producción, así que se recomienda pg_cron de Supabase a las 09:00 y 10:00 UTC (costo NO VERIFICADO). Núcleo puro con 26 fechas calculadas a mano y 33 pruebas; arnés local **553/553**. Borrador **0011 sin aplicar** (SHA-256 `16d4e70b…42ce`): en PostgreSQL 16 local con y sin 0008, conformidad SQL = núcleo 26/26, prueba transaccional aprobada y 4 sesiones simultáneas → 280 tareas sin duplicados. O1 corregida con `0010_atomicidad.sql` y control negativo; 0010 intacta. Siguiente: frase «Autorizo aplicar la migración 0011 de recurrencia en Supabase» (etapa B); después, pg_cron con su propia frase (etapa C). Grupo 3.2+3.3+3.4+3.9 → 31 %. Sin datos reales, DDL en Supabase, Gemini, main ni producción. Vuelta atrás: retirar archivos nuevos; sin efecto en datos.

**10-dic-2026 · 3.1 acreditada: 7/30 hitos, 27 % ponderado.** Recibida la frase literal «Autorizo integrar ejecutor/fase3-3-1a-2026-12-10 en fase-3». Avance rápido de fase-3 `3d2cdfd → 694c9a4a583e5a7928e56cde00d9763cf708b293`; dictamen S-6 §5 aplicado. El criterio 6 se verificó después de integrar.

CI de **fase-3 @ 694c9a4**, intento 1: [arnés 48578052360](https://github.com/valdivix-coder/norka/actions/runs/48578052360) (**520/520**, 61 archivos), [SQL 48578052612](https://github.com/valdivix-coder/norka/actions/runs/48578052612) y [navegador 48578052353](https://github.com/valdivix-coder/norka/actions/runs/48578052353), todos success. Vercel **dpl_DRcxrEoy742DfL5Trp9gmpafV3ke READY**, SHA y rama coincidentes, `target=null`. Cálculo: **3 + 6×4 = 27/100**, 7/30 = **23,3 % simple**; es el plan transversal, **no el avance total de la aplicación**. Fase 3 en curso, 1/11 tareas cerradas.

Este único commit documental de acreditación se integra solo después de arnés y Vercel verdes y se comprueban de nuevo en fase-3. Evidencia, límites y vuelta atrás: [FASE-3.md](fases/FASE-3.md). 0010 sigue registrada como `20261210140731`; sin reaplicarla ni cambiar código, main o producción. La matriz histórica se conserva: este registro específico del dictamen es el vigente.

**Próximo: 3.2, NO iniciada**, cuando la propietaria lo pida. Rama nueva desde fase-3 acreditada; S-10 para recurrencias incompletas; S-7 antes de cron (límites gratuitos NO VERIFICADOS); S-4 ante migración; pruebas por tipo, fin de mes, bisiesto y reejecución; rehacer O1 sin exception que envuelva la llamada, sin cambiar 0010. O2–O4 esperan 3.7. Ante regresión, conservar evidencia y consultar al auditor; no se autoriza mover ramas hacia atrás ni revertir DDL. Entradas inferiores: antecedentes.

**10-dic-2026 · S-6 aprobada por el auditor: cierre técnico de 3.1 listo para integrar.** Criterios 1–5 y 7 cumplidos; falta el criterio 6, la CI en el commit integrado en fase-3. Dictamen: [DICTAMEN-S6-3-1-CIERRE.md](fases/DICTAMEN-S6-3-1-CIERRE.md). Falta la frase de la propietaria «Autorizo integrar ejecutor/fase3-3-1a-2026-12-10 en fase-3», que cubre la punta aprobada y un único commit documental de acreditación. Después: avance rápido de fase-3, CI verde en el commit integrado y registro del hito 3.1 (7/30, 27 % ponderado). Hasta entonces el avance sigue en 23 %. Observaciones diferidas O1–O4, sin bloqueo. Vuelta atrás: documental.

**10-dic-2026 · 3.1 etapas B y C entregadas a revisión final S-6; avance 23 %.** Acción con sesión, cerrojo familiar y entrada estricta; todos los valores salen del catálogo congelado. Pantalla de plantillas por persona con titular automático para un integrante, elección explícita para varios, propuesta a otro y respuesta de duplicado. Mantiene UUID al reintentar y conserva el foco. M1/M2/M3 incorporadas.

Arnés local **520/520 (61 archivos)**; SQL aislado con y sin 0008 y atomicidad aprobados; recorrido específico en Chromium 156: 1/2 integrantes, duplicados, teclado/foco, Saltar, aislamiento, 360 px claro/oscuro, **0 infracciones axe / 0 errores JS**. El recorrido general local tuvo límites de entorno documentados; el recorrido remoto completo **48568762781** pasó en verde, incluida recuperación offline. Implementación **9a84560cfa113c1063dcc915663529314a3b54fb**: arnés **48568763023** y SQL **48568762747** success; Vercel **dpl_DnqSHHoSmyV3wfmCQcNGYtdxq6pE READY** para ese SHA. Evidencia, guía aplicada, límites y vuelta atrás: [FASE-3.md](fases/FASE-3.md). 0010 aplicada como **20261210140731**, sin alterar su hash aprobado. Sin datos familiares reales ni Gemini.

Avance acreditado **23 %**. S-6 registrada en CONSULTAS-AUDITOR.md con evidencia completa; se detiene: dictamen del auditor, frase exacta de integración en fase-3, avance rápido y CI integrada preceden al 27 %. No se vuelve a pedir autorización para la migración ya aplicada.

**10-dic-2026 · 3.1 etapa B aplicada y verificada.** Avance rápido de ejecutor/fase3-3-1a-2026-12-10 desde 3060640 a 2d0c03f316b2539e695f27c962f20612587e8c0a, sin fusión. S-4 aprobada por DICTAMEN-S4-3-1-0010.md. Archivo enviado íntegro a apply_migration, sin modificar bytes: SHA-256 e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80. Nombre activar_plantillas, versión real **20261210140731** en yplhlooidqzqhrjbwrdp. Historial previo coincidió: 0001–0007 y 0009 (20261203200738), sin 0008 ni 0010.

Salidas B3: grupos_duplicados=0, indice_ausente=true, funcion_ausente=true. Se ejecutó el archivo antes exacto; el conector solo devolvió el último resultado y se recuperó el primer SELECT agregado por separado, sin seleccionar filas familiares. B4: {"success":true}. B5a: 0010_despues.sql íntegro, sin error. B5b: indice=true, definer=false, anon=false, authenticated=false, service_role=true. B5c: list_migrations confirma 20261210140731/activar_plantillas. B5d: seguridad antes/después idéntica en hallazgos: 16 INFO rls_enabled_no_policy y 1 WARN auth_leaked_password_protection; ninguno nuevo sobre activar_plantilla o el índice. Avisos previos informados, no corregidos: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy y https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection .

No se ejecutó 0010_prueba.sql en el proyecto real ni se leyeron datos familiares. No se usó DDL manual ni Gemini. HISTORIAL.md actualizado. Etapa C siguiente, sin otra autorización de aplicación. 3.1 no terminada y avance acreditado 23 %. No se integra en fase-3. Vuelta atrás: solo por orden del auditor, quitando función e índice según el comentario del archivo aprobado; no borra responsabilidades, propuestas ni actividad y elimina la prevención de duplicados.


**10-dic-2026 · S-4 aprobada por el auditor: 0010 lista para la etapa B.** Archivo `0010_activar_plantillas.sql`, SHA-256 `e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80`. El auditor reprodujo huellas, arnés, SQL con y sin 0008, concurrencia, atomicidad, permisos y vuelta atrás ([DICTAMEN-S4-3-1-0010.md](fases/DICTAMEN-S4-3-1-0010.md)). Siguiente: el ejecutor aplica 0010 (etapa B) con la autorización ya registrada y luego hace la etapa C (acción del servidor y pantalla de plantillas). 3.1 sigue sin terminar; avance 23 % (6/30). Integrar en fase-3 sigue requiriendo la frase de la propietaria. Vuelta atrás: documental.

**10-dic-2026 · 3.1 etapa A preparada para revisión S-4; S-10 resuelta.** Base exacta f2ef20694f7f10211956f85afffa0f8f47894fd1 de claude/fase3-3-1-decision. Catálogo copiado byte a byte a contracts, SHA-256 5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd; 60 entradas y 41 obligatorias intactas. Contrato Zod y lógica pura de oferta/titular/activación, 15 pruebas nuevas. Arnés local inicial: 489/489 en 60 archivos; frontera JSON permitida sin cambiar reglas. Borrador 0010 e informes SQL preparados; el workflow SQL solo incorpora 0010 mediante los dos cambios autorizados. Pruebas locales en PostgreSQL 17 aislado con y sin 0008: aprobadas; dos sesiones concurrentes: una activación y una duplicada, una responsabilidad y una actividad. CI remota de implementación `79f5d08e2e2a8e5270c5b014caf6787de5542cf0` confirmada en verde: [arnés 48558471304](https://github.com/valdivix-coder/norka/actions/runs/48558471304) (489/489, 60 archivos), [SQL aislado 48558471851](https://github.com/valdivix-coder/norka/actions/runs/48558471851) (0010 aplicada y verificaciones aprobadas solo en PostgreSQL ficticio) y [recorrido 48558471264](https://github.com/valdivix-coder/norka/actions/runs/48558471264). Estado GitHub Vercel success para ese commit; no se modifica producción. Entrega S-4 completada en [CONSULTAS-AUDITOR.md](inteligencia/CONSULTAS-AUDITOR.md); parada a la espera del dictamen del auditor sobre el hash exacto. Este registro posterior solo añade evidencia documental; SQL y catálogo conservan sus huellas.

Migraciones reales comprobadas solo con list_migrations: 0001–0007 y 0009 (20261203200738), sin 0008. No se ejecutó DDL ni se aplicó 0010 en Supabase. La autorización de la propietaria ya está registrada; etapa B espera aprobación escrita del auditor sobre el SHA-256 exacto e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80. No se integra en fase-3 ni se inicia etapa C, 3.2 o Gemini. 3.1 no terminada: avance acreditado 23 % sin cambios. Vuelta atrás de etapa A: retirar archivos nuevos de código y borrador sin efecto en datos; conservar evidencia. Reversión SQL, si alguna vez se aplica tras revisión, está comentada al final del borrador.


**10-dic-2026 · S-10 resuelta por el auditor; 3.1 desbloqueada.** Manda §5.3: catálogo cerrado de 60 plantillas (41 del prompt y 19 agregadas por el auditor), con id estable, título, ámbito, tipos de persona, recurrencia sugerida, minutos y seguimiento. Archivo `docs/fases/plantillas-3-1/catalogo-v1.json`, SHA-256 `5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd`. Decisión completa (contrato de activación, persistencia, borrador 0010, etapas A/B/C y criterios): [DECISION-3-1-CATALOGO.md](fases/DECISION-3-1-CATALOGO.md). Siguiente: el ejecutor hace la etapa A de 3.1 y se detiene con la entrega S-4 del borrador 0010. No se aplica ninguna migración, no cambia ningún porcentaje: sigue 23 % (6/30); 3.1 no está terminada. Vuelta atrás: retirar los dos archivos de la decisión y esta nota; no hay código ni datos afectados.

**10-dic-2026 · Fase 3, 3.1: revisión de fuentes y señal S-10.** El prompt §5.3 enumera 41 plantillas (5+8+6+8+2+3+2+7); faltan 19 para el catálogo de 60. Aunque el prompt autoriza completar, el encargo específico del auditor prohíbe inventarlas y ordena S-10 si no están las 60. No se implementa un catálogo incompleto ni se aplica una migración sin definirlo. Informe, inventario por ámbito y gráficos: fases/FASE-3.md. Supabase solo list_migrations: 0009 aplicada (20261203200738), 0008 no aplicada; 0010 candidata, sin borrador ni aplicación. Autorización de la propietaria para aplicar la migración de 3.1 recibida; se conserva para un borrador revisado por el auditor. Avance 23 % (6/30) sin cambios; fase 3 0/11 tareas cerradas. V6 94 % de precisión, 100 % cobertura y 0 invenciones tras revisión humana; no confundir precisión con avance general. Próximo: auditor define las 19 faltantes o autoriza completarlas y después se prepara 3.1 y el borrador S-4. Vuelta atrás: retirar esta documentación sin efecto en código o datos.


**10-dic-2026 · FASE 2 APROBADA; apertura de fase 3.** La propietaria escribió «Autorizo integrar claude/cierre-fase2-final en fase-2» y «apruebo la fase 2». E1 terminado antes de registrar la aprobación: avance rápido 0eb3b9d → 66435b1, arnés de fase-2 48547693041 success y Vercel dpl_6TTKn9vw1bcEmte7sPGku4uDWUJt READY con 66435b1, gru1; ninguna solicitud de evaluación cambió. Acta aprobada y propuesta del auditor preservada. A1 consolidado; A2 cumplido según revisión humana (50/50 válidas, 47/50, cero invenciones); tareas 2.1–2.9 verificadas por el auditor. Hito 2.5 acreditado: 6/30, pesos 3 + 5×4 = 23/100; 23 % ponderado (20 % simple), no avance total de la app.

Este único commit documental registra E2. Tras arnés local y CI verdes se integra en fase-2 y se crea fase-3 desde el mismo commit, sin cambios ni fusión. Fase 3 queda abierta; siguiente tarea 3.1 parte A (catálogo y activación puros, borrador de migración solo para revisión S-4). No se aplican migraciones ni se adelanta 3.2. No se llama a Gemini, no se modifica inteligencia activa, solicitudes, main ni producción. La aprobación cubre únicamente el registro y apertura; una integración posterior de desarrollo en fase-3 necesita su autorización específica. Vuelta atrás: adenda documental y revisión del cierre si aparece evidencia invalidante; no borrar o restaurar solicitudes de evaluación ni destruir datos.


**10-dic-2026 · Dictamen final del auditor: fase 2 lista para pedir aprobación.**
- **A2 cumplido:** continuación 48458045341 sobre los casos 48 a 50. Combinado: 50/50 válidas, 47/50 aciertos (94 %) y 0 invenciones tras la revisión humana, títulos incluidos (run de solo lectura 48459482146).
- **A1 consolidado:** texto 5,2 s aceptado; voz 6,3 s con la condición de la frase aceptada; teclado confirmado.
- **Tareas 2.1 a 2.7:** verificadas por el auditor. La migración 0008 (resultados de la IA) está preparada y no aplicada; solo se necesita si se activa la IA familiar.
- **Acta:** pasa a «propuesta de aprobación».
- **Falta, en este orden:**
  1. «Autorizo integrar claude/cierre-fase2-final en fase-2»;
  2. con la CI en verde, «apruebo la fase 2».
- **Avance:** 19 % hasta esa frase; el hito 2.5 (23 %) llega después de ella.
- **Sin Gemini, migraciones, producción ni main.**

**10-dic-2026 · P3 terminado: continuación V6 success, entrega S-1 y parada.** Solicitud en commit propio 0eb3b9d (CI previa 48457868071 success), integrada por avance rápido. Run 48458045341, intento 1: success; guardia de autorización y huellas success ANTES de Gemini (02:38:44 UTC, llamadas desde 02:38:45). Solo casos 48,49,50: 3 solicitudes, 3 válidas y 3 aciertos normalizados/brutos, sin fallos. Combinado con las 47 anteriores intactas: 50/50 válidas, 47 principales normalizadas (94 %), 46 brutas, parada=null, huellasIguales=true. La señal automática combinada camposInventados=1 es la histórica del caso 11 ya explicada por el auditor; no se recalifica. Los nuevos dan 0 señales automáticas, pendientes de revisión humana.

Informe y líneas literales PUERTA_FASE2_IA_COMBINADA / CASO_NUEVO: inteligencia/INFORME-CONTINUACION-V6-2026-12-10.md. Artefacto 16360306061 descargado, ZIP SHA-256 aadebd0c89299c3c461cd39face3a4af9314b24a9801cddebab2c9dbdf07f20b. Arnés posterior de fase-2 48458045339 success; Vercel dpl_2yxJAr2EVsL4ij9gknouDFQ6wG9W READY en gru1. Aceptación literal de voz registrada en el acta. Se entrega consulta S-1 y se DETIENE conforme al encargo; A2 y el cierre los decide el auditor. No se modifica 19 %, no se pide aprobar fase 2 y no se crea fase-3. No se vuelve a consultar ni a cambiar solicitudes. Vuelta atrás solo documental; preservar corrida y solicitudes intactas.


**10-dic-2026 · Autorizaciones de cierre recibidas; P1 verificado.** La propietaria escribió en el chat las tres frases requeridas: «Autorizo integrar claude/cierre-fase2 en fase-2», «Autorizo completar el examen oficial V6 en los casos pendientes» y «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada». La aceptación de voz es independiente y queda agregada al acta, sin modificar la propuesta del auditor ni exigir otra tanda.

Antes de cualquier cambio, fase-2 y claude/cierre-fase2 ya coincidían exactamente en 86a7d31, descendiente de 9fa6ccf; no se realizó fusión ni se repitió la integración ya lograda. CI del objetivo: arnés 48456229049 success y navegador 48456229100 success, además del arnés del auditor 48454555887 success; Vercel success. El objetivo P1 queda comprobado. P2 autorizado: crear una sola solicitud de continuación para ids 48,49,50, original 48411639223, continuacionPrevia=null, en commit propio tras arnés. No se toca la solicitud oficial anterior ni se reconsultan respuestas válidas. No se acredita A2, no se modifica 19 % ni se cierra fase 2. Vuelta atrás: adenda documental; nunca borrar/restaurar disparadores para repetir una evaluación.


**10-dic-2026 · Dictamen del auditor sobre V6 y plan de cierre de fase 2.** Fase 2 **no cerrada todavía**. A2 V6 quedó incompleto por una falla del servicio (47/50; casos 48, 49 y 50 sin respuesta). La señal `camposInventados=1` es un error de clasificación del caso 11, no una invención: 0 invenciones reales en 47; los fallos de precisión son los casos 1, 11 y 14, con 44 aciertos contados. Camino: completar **solo** los 3 casos pendientes con V6 congelada (flujo `continuacion-v6-oficial.yml`, inerte sin solicitud; a lo sumo 6 solicitudes, $0).
- **Frases que necesita la propietaria:** «Autorizo integrar claude/cierre-fase2 en fase-2» y «Autorizo completar el examen oficial V6 en los casos pendientes».
- **A1:** texto aceptado (5,2 s). Voz numéricamente cumplida (6,3 s); falta la aceptación de la condición «frase de 5 s»: «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada».
- **No hubo llamadas a Gemini.** El artefacto se leyó por la run de solo lectura 48452923312. Arnés local 474/474 (4 pruebas nuevas, sin proveedor).
- **Avance:** 19 %, sin cambios. El hito 2.5 (23 %) llega con «apruebo la fase 2».
- **Documentos:** [dictamen](inteligencia/DICTAMEN-V6-2026-12-10.md), [plan de cierre](fases/PLAN-CIERRE-FASE-2.md), [acta](fases/ACTA-PUERTA-FASE-2.md).
- **Vuelta atrás:** revertir el commit de esta rama. Nunca tocar `evals/solicitud-v6-oficial.json`.

**9-dic-2026 · A1, voz física recibida y expediente de cierre consolidado.** Tres imágenes aportadas por la propietaria muestran «Medición: + → guardado»: 8,0 / 6,3 / 5,1 s, en orden de envío; mediana 6,3 s, dentro de la meta <=8 s. Se conservan todos los intentos sin copiar imágenes, nombres, textos dictados ni avatares. La duración individual del habla (aproximadamente 5 s en el protocolo) y la versión exacta no son verificables solo por las imágenes del recibo; no se inventan. Compatible con MEDICION-2-9 v2.1; piloto comprobado feac9c1 (remo 1.14), gru1. No pedir otra tanda física por defecto: las modalidades de texto y voz ya tienen evidencia y el teclado fue confirmado. Texto de segundo plano, segunda tanda: mediana 5,2 s, aceptación expresa de la propietaria conservada como excepción individual, sin cambiar la meta histórica <=5 s. T-frío: mediana informativa 7,5 s. El primer intento sin línea de medición sigue registrado como dato ausente, sin sustitución.

Revisión de cambios de Claude: feac9c1 y 6dea961 en fase-2; dictado compartido useDictado, + abre hoja, micrófono inicia, avión envía, basurero cancela, sin mantener presionado. No se reinicia el cronómetro al enviar: los controles de la grabadora tienen etiquetas distintas de Capturar; el origen voz llega al recibo. CI feac9c1: arnés 48412619988 success y recorrido 48412620007 success. MEDICION-2-9 actualizado por Claude a v2.1. La documentación de auditoría V7.8.2 encontrada en otra rama es del 28-nov y no constituye dictamen del examen V6 del 9-dic. No se encontró una respuesta nueva a S-1 sobre el run 48411639223 en las ramas Claude revisadas.

A2 NO acreditado: el examen V6 ya fue autorizado y ejecutado; 47/50 válidas, 44 principales normalizadas, camposInventados=1 automático pendiente de revisión, parada timeout en caso 48; no repetirlo. Se incorpora sin pérdida el informe de ejecutor/examen-oficial-v6 a esta rama basada en fase-2 vigente, conservando los cambios de audio. Bloqueo restante: dictamen del auditor sobre la alerta y la cobertura incompleta de V6, consolidación de A1 (incluida aceptación expresa de texto y condiciones de voz), acta A3 revisada y luego aprobación de fase 2. No corresponde pedir nuevas autorizaciones de V6 ni nuevas pruebas físicas sin un motivo concreto del auditor. Avance acreditado 19 %; hito 2.5 llevaría a 23 % cuando se cierre íntegramente. Solo documentación: no Gemini, cambios de código, migraciones ni producción. Vuelta atrás: revertir esta adenda, preservando originales y solicitud oficial intacta.


**9-dic · remo v1.14: la captura de la familia graba la voz igual que el laboratorio (decisión de la propietaria).**
- **Cómo se graba:** el + de la barra inferior conserva su color y solo abre la hoja. En la hoja aparece la misma grabadora del laboratorio:
  - un toque en el micrófono lo tiñe de violeta, muestra la onda y el tiempo, con vibración y sonido;
  - el basurero descarta;
  - el avión de papel envía y guarda en un toque, como un audio de WhatsApp.
- **Si el dictado falla,** el texto queda en el campo.
- **Se eliminó** mantener presionado el +. Cambia §2.8 por decisión de la propietaria.
- **Código:** el dictado está en un solo lugar (`src/components/voz/useDictado.ts`), compartido con el laboratorio.
- **Medición:** el cronómetro de voz (paso M) mide desde tocar + hasta el recibo; `MEDICION-2-9.md` v2.1.
- **Pruebas:** arnés y navegador (laboratorio y captura, con una prueba nueva de voz en la familia).
- **NO VERIFICADO:** el iPhone real.
**9-dic-2026 · A2 V6 ejecutado una vez, NO acreditado.** Autorización recibida en el chat; solicitud 4985dea integrada por avance rápido tras arnés verde 48411426334. Run oficial 48411639223 failure: 47/50 válidas, 44 principales normalizadas, 43 brutas, comparador camposInventados=1 pendiente de revisión humana. Parada cobertura_incompleta:timeout en caso 48; 49 solicitudes, un 503 y un timeout, 2 casos no ejecutados. Artefacto 16339046186 recuperado y ZIP verificado por SHA-256. No se relanza, no se cambia V6 ni el corpus, no se modifican las pruebas ni el estándar. Informe inteligencia/INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md; consulta S-1 en CONSULTAS-AUDITOR.md. Arnés local e interno CI 470/470; el job oficial en rojo se conserva como evidencia y no se intenta reparar alterando el evaluador. Texto 5,2 s aceptado por la propietaria; teclado físico confirmado; voz espera modificación de grabadora por otra vía. Avance acreditado 19 %; fase 2 sigue abierta. Informe posterior en rama independiente, sin nueva integración de resultados pendientes de revisión. Reversión solo documental; nunca borrar/restaurar la solicitud para repetir.


**9-dic-2026 · Confirmación física de teclado y aceptación de texto.** La propietaria confirma que tocar + abre inmediatamente el teclado, alineado y con todo a la vista. Acepta expresamente la mediana observada de 5,2 s para esta prueba de texto y no solicita nuevas repeticiones. Se conserva el valor real y la meta histórica de 5 s: aceptación de la propietaria, no cumplimiento numérico de <=5 s ni modificación general del estándar. Se incorpora al expediente S-1 para el acta; no equivale a aprobar toda la fase 2.

La propietaria se refiere al «examen B6»; el contexto apunta a V6. El flujo exige la frase exacta «Autorizo el examen oficial V6», pendiente de confirmación. No se crea solicitud ni se llama a Gemini. Preparación verificada: corpus blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6, prompt V6 blob 865b9191dbeff277e47a6730d5d48c6a3accc086; solicitud V6 ausente.

La captura de audio está siendo modificada por otra vía para usar el patrón del laboratorio. No se modifica aquí ni se pide medir antes de que esté publicada y probada. Requisito de revisión: cronómetro desde el gesto inicial hasta el recibo, sin reiniciarlo al segundo toque para enviar; conservar origen voz y su línea de medición. La escucha actual de pointerdown sobre Capturar exige comprobar ese punto si se reutiliza el mismo botón para enviar. Conservar guardado local, permisos, texto original y cancelación; verificar con voz sintética sin Gemini antes de tres mediciones físicas. El guion anterior de mantener presionado aún no describe la modalidad nueva. Avance acreditado 19 % sin cambios; pendientes voz, V6, revisión del acta y aprobación de fase 2. Registro exclusivamente técnico. Vuelta atrás: revertir esta nota, conservando mediciones anteriores.


**9-dic-2026 · Segunda tanda confirmada en segundo plano.** La propietaria confirma la modalidad de las tres imágenes adicionales. En orden de envío: total/app/escritura (s) = 5,4/2,7/2,7; 4,7/2/2,7; 5,2/2,5/2,6. Mediana descriptiva total 5,2 s: 0,2 s sobre la meta de 5 s. Una de tres cumple individualmente. Se conserva la primera tanda completa con su dato ausente; no se sustituyen ni seleccionan intentos. Segunda imagen: contenido distinto de la frase fija; causa no comprobada, no se transcribe el contenido familiar. No acredita V3 ni cierre de A1. S-1 sigue pendiente, ahora con esta evidencia adicional; no pedir nuevas tandas de texto hasta dictamen. Tres V3 y confirmación de teclado pendientes. A2 V6 requiere autorización específica; puede prepararse en paralelo sin cambiar la meta de texto. Avance acreditado 19 % sin cambios. Solo registro documental, sin Gemini ni cambios de aplicación.


**9-dic-2026 · A1 físico, texto recibido parcialmente.** Se conservan seis intentos declarados (3 segundo plano, 3 cierre completo) en fases/ACTA-PUERTA-FASE-2.md. Imagen 1 sin línea Medición; segundo plano imágenes 2/3: total 6,2/6,2 s, app 3/3,6 s, escritura 3,2/2,6 s. Cierre completo: 6/7,5/7,7 s (mediana informativa 7,5 s). 6/9 intentos realizados, 5/9 con valores legibles; no es aprobación. S-1 registrada: texto sobre meta en ambos registros visibles; no se atribuye el exceso al servidor o a la escritura ni se repite/cambia sin dictamen. Pendientes: 3 V3, primer dato ausente si existe evidencia adicional, confirmación de teclado, A2 V6 y revisión del acta. Avance acreditado 19 % sin cambios. Solo documentación; ninguna llamada a Gemini ni cambio de app. Vuelta atrás: revertir registro, preservar evidencia original.


**9-dic-2026 · Vía D · Accesos y captura de pruebas, remo 1.13.** Solicitud de la propietaria: entrada al laboratorio desde la app, captura visible con teclado y cronómetro activable sin enlaces. Perfil (avatar superior derecho) muestra arriba «Laboratorio de remo» solo para cuentas invitadas, con el cerrojo existente del servidor; debajo, «Cronómetro de pruebas» con activar/desactivar, estado accesible y preferencia local. El control elimina `medir` de la URL al cambiarlo para evitar reactivación por un enlace anterior. Para ocultar los controles y deshabilitar la medición en la entrega final: `MOSTRAR_PRUEBAS_CAPTURA=false` en `src/lib/version.ts`; no se modifica el protocolo ni se guardan tiempos. La hoja inferior escucha resize/scroll de visualViewport, ajusta altura y borde inferior al espacio sobre el teclado y compacta el campo a 52 px cuando este reduce el área visible. Conserva el foco sincrónico del primer toque, el resorte, Escape y retorno del foco (guía 4.0 §§6, 7.1, 7.11, 7.13, 7.33, 9.4 y 12).

Evidencia: arnés 470/470, 57 archivos; build aprobado; captura completa local aprobada, incluidos cuatro tamaños/temas y cronómetro. El recorrido autenticado, catálogo y marca pasan tras atender el rechazo esperado de ViewTransition.ready al cancelar una animación (sin alterar pruebas). La comprobación local de instalación se detiene en Chromium 151 por in-incognito; no se debilita la aserción: la CI usa Chromium fijado por Playwright 1.51.0. Se añaden comprobaciones de acceso desde Perfil, persistencia del interruptor, apagado frente a ?medir=1 y geometría de teclado simulada con offset, a 360/390 px en claro/oscuro, sin debilitar las aserciones anteriores. NO VERIFICADO: teclado Safari/PWA en iPhone físico (repetir F1 y apertura/cierre de captura en el teléfono). Código a8b9ad7 integrado en fase-2 por avance rápido autorizado. CI de la rama: arnés 48278362891 success y recorrido completo 48278362897 success (también ambos verdes para d60f27a: 48277997903 y 48277998077). Vercel del piloto dpl_CuvVCnEd5vNgHWovF91ne5VMPwDd READY, región gru1 y alias habitual. La CI posterior del piloto se conserva en runs 48278782536 (arnés) y 48278782601 (recorrido); comprobar sus conclusiones en GitHub. Invitación y captura local final, incluido cronómetro y geometría de teclado, aprobadas. Las aserciones históricas de cookie y de instalación se conservan. No se consulta Gemini ni se modifica información familiar real. Se parte del piloto verde 88ca9a2 en rama independiente; el ensayo emulado anterior y su consulta S-5 siguen conservados en ejecutor/ensayo-a1-emulado, sin integrar ni modificar sus pruebas. Avance acreditado 19 %; A1 físico y A2 V6 pendientes. Vuelta atrás: revertir esta entrega, conservando capturas y protocolo.


**8-dic-2026 · Vía C, C3–C5 experimental.** Validador V7.7 acotado a retirar fecha en recurrencia sin evidencia explícita, con pruebas C2 de 20 casos sin fecha y 10 controles. Horas preservadas y entrada inmutable. Replay offline sobre 173 respuestas: V7.6 156/173, V7.7 156/173, cero regresiones y cero ajustes nuevos; no mide mejora generativa. App activa V6, remo 1.12. Avance acreditado 19 % (5/30). Informe inteligencia/INFORME-C3-C5-V7.7.md y ubicación actual en PLAN-AVANCE-FASE-3.md. Próximo hito 2.5: A1 v2 físico + A2 V6 autorizado + revisión y aprobación fase 2 → 23 %. La propietaria hará las mediciones durante el día. C6 generativo requiere autorización específica; no se ejecutó Gemini. Reversión: revertir la entrega experimental; corpus y versiones congeladas preservados.


**8-dic-2026 · M/O1/O2/O3 publicados · remo 1.12.** fase-2 integrado por avances rápidos, código 5ce2e17. Cierre verificado: arnés local 430/430 (56 archivos), compilación aprobada, CI del piloto arnés [48048861136](https://github.com/valdivix-coder/norka/actions/runs/48048861136) y recorrido [48048861106](https://github.com/valdivix-coder/norka/actions/runs/48048861106) success. También verdes en la rama: 48048537225 y 48048537220. Vercel dpl_BBm4EWnSmkNj8HBZAgSjKu4ArgxA READY; /version público respondió compilacion=5ce2e177b08f02ebc832e2da4b44ff51286cc67a y region=gru1. O1 validado por la propietaria; O2 entrada directa con cookie autorizada; O3 foco dentro del clic probado a 390/360 px. Corrección de la corrida roja 48047798355 preservada abajo; ambas CI posteriores a la corrección pasaron sin alterar su aserción de la ilustración.

**Siguiente dependencia humana:** A1 con MEDICION-2-9.md v2: confirmar teclado sin tocar el campo en iPhone (NO VERIFICADO), tres intentos T-caliente (meta elegida), tres T-frío informativos y tres V3 con la grabadora familiar. Registrar todos los intentos y fallos. Después, calcular medianas y aplicar S-1 con el auditor. Avance acreditado 19 %; no se cierra fase 2 por estas optimizaciones. A2 continúa pendiente de «Autorizo el examen oficial V6»; no se ejecutaron consultas a Gemini. Autorización vigente de la propietaria para publicar e integrar entregas recomendadas con arnés y navegador verdes. Reversión de los cambios por sus commits; conservar el registro de resultados y la medición original.


**8-dic-2026 · Corrección de CI tras O3 · remo 1.12.** La rama 1797f0b pasó arnés 48047481048 y navegador 48047481105; el recorrido posterior en fase-2 (48047798355) falló al encontrar dos ilustraciones de Hoy durante entrada repetida. Se evita reescribir la cookie de última familia cuando ya coincide, después de autenticar y comprobar pertenencia, para no invalidar innecesariamente la entrada. Nuevo control de idempotencia de la cookie. Arnés local 430/430, compilación y recorrido de marca repetido con backend ficticio aprobados; nueva CI por comprobar. No se cambia la aserción de la ilustración que detectó el fallo. Vuelta atrás: revertir este commit. Si vuelve el mismo fallo se aplica S-13. Avance 19 %.


**8-dic-2026 · A1-bis O3 · remo 1.11.** Capturar monta la hoja durante el mismo toque y enfoca inmediatamente su campo. La hoja abre el diálogo en el efecto de layout, conservando restauración del foco y animación existente (guía 4.0 §§7.33 y 9). Playwright exige que el foco ocurra antes de terminar el evento de clic; la apertura real del teclado en iPhone queda NO VERIFICADA hasta la prueba física. La entrada directa conserva ?medir=1/0 hasta Hoy para activar el cronómetro desde el ícono o la portada. Sin cambios de interpretación o persistencia de capturas. Reversión: revertir el commit O3. Avance acreditado 19 %; con M/O1/O2/O3 publicados corresponde A1 v2, sin acreditar aún la puerta.

La autorización de la propietaria del 8-dic permite continuar las recomendaciones y publicar entregas con arnés y recorrido verdes. Se continúa hasta el punto de medición física que requiere su dispositivo. Pruebas y runs quedan en la entrega y su informe; la prueba de teclado iPhone no se atribuye a la emulación.


**8-dic-2026 · A1-bis O2 · remo 1.10.** Entrada directa desde / y /entrar con sesión válida. Una familia abre Hoy; varias usan la última visitada solo si figura entre las pertenencias activas consultadas en servidor; sin coincidencia se abre /cuenta. Las invitaciones explícitas conservan prioridad. Una acción autenticada verifica cuenta y pertenencia antes de guardar remo-ultima-familia (UUID, HttpOnly, SameSite=Lax, 180 días). Perfil conserva /cuenta. Pruebas del núcleo: 0/1/3 familias, cookie ajena/inválida, sesión ausente o cambiada; navegador verifica entrada y cookie protegida. Reversión: revertir el commit O2; una cookie residual se ignora en la versión anterior. Avance acreditado 19 %; O3 y medición física A1 v2 pendientes.

**Validación O1, propietaria, 8-dic-2026.** «Ya probé interpretación y es muchísimo más rápido». Confirma interpretación desde gru1; no son tiempos formales de §12. Autoriza continuar O2 y seguir las recomendaciones del auditor para las decisiones. La autorización de integración de las entregas recomendadas con arnés y navegador verdes sigue vigente. Examen oficial Gemini conserva su autorización específica.


**8-dic-2026 · A1-bis O1 · remo 1.9.** Configuración de una región Vercel, gru1 (São Paulo), y /version informa VERCEL_REGION con respaldo local, conservando compilacion y Cache-Control no-store. Documentación Vercel consultada: Hobby admite una región y la variable se entrega en ejecución. Evidencia CI y despliegue se registra al verificar. Interpretar desde gru1 requiere prueba normal de la propietaria en el laboratorio; sin llamadas del ejecutor a Gemini. Avance acreditado 19 %. Reversión: revertir este commit para retirar vercel.json y volver a la región de proyecto; ante rechazo por ubicación, aplicar S-2.

**Decisiones de la propietaria, 8-dic-2026.** «Sí, continúa con lo uno y también para las decisiones yo consideraré las recomendaciones del auditor para que puedas continuar en base a las recomendaciones siempre». Se adopta para §12 la app en segundo plano (el arranque desde cero se informa aparte), y se autoriza integrar M y O1 por avance rápido en fase-2 con arnés y navegador verdes. La autorización general de publicación e implementación permanece vigente para las entregas recomendadas. Los exámenes Gemini conservan su autorización específica pendiente. No se solicita nuevamente permiso de publicación para estos pasos.


**8-dic-2026 · A1-bis M · remo 1.8.** Rama ejecutor/c2-recurrencias avanzada sin fusión de acc8d66 a ad3a2e8 (CI base arnés 47970188892 y recorrido 47970188891, success). Cronómetro opcional local: ?medir=1 activa remo-medir en localStorage; ?medir=0 lo apaga. Conserva en memoria inicio frío o regreso visible, Capturar/pointerdown, primera y última edición, Guardar y recibo visible. Texto desglosa total/app/escritura; voz mide pointerdown→recibo. Solo el interruptor persiste; las marcas no se incorporan a capturas, servidor ni IndexedDB. Se reutiliza el texto secundario de la guía 4.0 §§7.13, 7.33 y 12. Núcleo con controles de tramos y marcas inválidas; recorrido de captura con screenshots 390 oscuro y 360 claro, permiso de dictado simulado. Avance acreditado 19 %. Falta decidir modalidad §12 de texto, autorización del examen V6 y autorización de integración de M; no se encontró autorización permanente registrada. Reversión: revertir el commit M; apagar con ?medir=0. O1 es el paso siguiente.

**8-dic · Dictamen del auditor sobre la medición 2.9 (S-1): no aprobada, con causa encontrada y plan para bajar los tiempos.**
- **La captura por texto no espera a la IA:** guarda primero en el teléfono. Los 9 s se van en abrir la app, pasar por `/cuenta`, tocar «Entrar a la familia», abrir el teclado y escribir.
- **El servidor está en Washington y la base en São Paulo.**
- **La voz que vale para §12 es V3:** mantener presionado Capturar en la familia. Esa grabadora ya existe; la guía v1 del auditor decía lo contrario por error. El laboratorio (V1) incluye Gemini y no cuenta.
- **Pasos A1-bis, uno por respuesta:** M cronómetro integrado local, O1 servidor en São Paulo (`gru1`), O2 entrada directa a la familia y O3 teclado al primer toque. Después se repite la medición con `docs/fases/MEDICION-2-9.md` v2.
- **C2:** el auditor corrigió los casos 14 y 17 por anticopia; el arnés pasa 421/421.
- **Tu decisión pendiente:** «Para §12 vale la app en segundo plano» (recomendada) o «… el arranque desde cero».
- **Avance:** sigue en 19 %.

**7-dic-2026 (Chile) · A1 medición 2.9 no aprobada.** iPhone 13, remo 1.7. T 8/9/12 s, mediana 9 (meta ≤5); V1 26/15/30 s, mediana 26 (meta ≤8); V2 30/21/17 s, mediana 21 (meta ≤8). Observación literal: «La mayor espera está en la interpretación». S-1 registrada; no repetir ni modificar captura hasta dictamen. Avance 19 % sin cambios. C2 CI roja por anticopia caso 14 (420/421; runs 47961450938 y 47961450895); corregir por vía independiente sin leer frases oficiales ni alterar prueba. Sin Gemini. Vuelta atrás: revertir registro documental; conservar evidencia original.


**8-dic · C2 V7.7: corpus sintético de 30 casos (20 sin fecha y 10 con fecha explícita), controles de hora y prueba anticopia de cinco palabras normalizadas. Sin Gemini, sin cambio de validador ni corpus oficial; CI pendiente de verificar. Reversión: revertir el commit C2. Avance acreditado sin cambios: 19 %. Próximo C3 tras CI verde; A1 espera 9 tiempos y A2 autorización de integración.**


**8-dic · Encargo del ejecutor, revisión 2 (tras su primera respuesta).**
- **Niveles de capacidad:** el ejecutor declara N1, N2 o N3 con una prueba. Sin terminal, la CI es su arnés.
- **Base determinista:** el 404 en `fase-2` es lo esperado.
- **Señal S-3:** no aplica al examen de V6, que el auditor ya aprobó.
- **Lectura y formato:** lectura del prompt maestro por secciones y lista de control compacta.
- **Pasos ya hechos:** A1, guion `docs/fases/MEDICION-2-9.md` (falta que envíes 9 tiempos), y C1, convención de fechas resuelta. El ejecutor empieza en C2.
- **CI:** navegador y SQL ahora también corren en `ejecutor/**`, `claude/**` y `fase-3`.
- **Detalle:** `docs/inteligencia/CONSULTAS-AUDITOR.md`.

**8-dic · Plan de avance a la fase 3 y encargo del modelo ejecutor.**
- Desde ahora avanza el **modelo ejecutor**, con `docs/ENCARGO-EJECUTOR.md`, que reemplaza a `ENCARGO-EJECUTOR-RUTA-23`, y `docs/PLAN-AVANCE-FASE-3.md`.
- **Cuatro vías:** A puerta de fase 2, B fase 3, C inteligencia en paralelo y D laboratorio y arreglos. Hay 17 señales que obligan a consultar al auditor; las consultas quedan en `docs/inteligencia/CONSULTAS-AUDITOR.md`.
- **Puerta de fase 2 con V6:** el flujo de un solo brazo `evaluacion-v6-oficial.yml` está listo, probado en simulación (50 llamadas, sin parada) y sin disparador. Requiere «Autorizo integrar claude/ruta-fase3 en fase-2» y después «Autorizo el examen oficial V6».
- **Además faltan tus tiempos de F1 y F2** (≤ 5 s y ≤ 8 s).
- **Inteligencia:** candidata V7.7 con la regla «recurrencia sin fecha explícita → sin fecha», solo con frases de desarrollo.
- **Avance:** 19 % → 23 % con «apruebo la fase 2» → 43 % al cerrar la fase 3 (hasta 52 % con la vía C).
- Gemini no se usó y `solicitud-v7-5.json` no se tocó.

**7-dic · Examen oficial V7.5: detenido por D-19 en el caso 18 (hito 1.3 NO acreditado; sigue 19 %).**
- Con tu autorización (puerta del protocolo) se lanzó el run 47947204660. Evaluó 18 de 50 casos y se detuvo: V7.5 inventó `plazo_fecha` 2026-11-28 en «Cada dos semanas el sábado limpiar el patio» y lo repitió. V6 dio null (correcto).
- No se relanzó. `evals/solicitud-v7-5.json` sigue en aceptación/oficial: restaurarlo dispara Gemini, y espera tu decisión. Informe: `docs/inteligencia/INFORME-EXAMEN-OFICIAL-V7.5-PARADA-D19.md`.

**7-dic · remo v1.7: pantalla sin conexión, F7 OK y hito 2.4 acreditado (19 %).**
- **Prueba física:** 8 de 8 OK (iPhone 13, app instalada; F7 VoiceOver OK). Hito 2.4 acreditado: 5/30 = 19 %.
- **Pantalla de Safari sin red:** el service worker no atendía `/laboratorio`; ahora sí y se ve la pantalla de remo (isotipo, franja §7.36, entrada con fundido).
- **Límite:** en una vista de Safari abierta desde otra app no hay service worker y Safari muestra su pantalla.
- **Siguiente:** examen oficial V7.5 (hito 1.3, 22 %) y puerta de fase 2 (hito 2.5, 26 %): requieren tu autorización.

**7-dic · remo v1.6: tirar para actualizar en todas las pantallas y transiciones fluidas.**
- **Causa de que no apareciera el isotipo en el laboratorio:** v1.5 bloqueaba el gesto entero si había texto en un campo (el de la captura de la propietaria) o si no había red.
- **Ahora el isotipo aparece siempre:**
  - Con texto escrito, actualiza suave (router.refresh): trae datos nuevos y conserva lo escrito.
  - Sin red, avisa «Sin conexión · ves lo último que se cargó» y no recarga.
  - Con una versión nueva y nada que perder, funde la pantalla y recarga.
  - El resultado se lee bajo el isotipo antes de que el contenido vuelva a su lugar.
- **Transiciones (§9.4):**
  - Entre secciones: la pantalla saliente se funde y la entrante sube 8 px, sin encimarse.
  - En los pasos del tutorial: entran desde la derecha.
  - Al cargar: fundido de entrada.
  - Antes de recargar: fundido de salida.

**7-dic · remo v1.5: basurero, tirar para actualizar y prueba física casi completa.**
- **Prueba física (iPhone 13, app instalada):** 7 de 8 controles OK; falta F7 (VoiceOver). Se oye el sonido, pero no se siente la vibración.
- **Cambios:**
  - La ✕ para descartar pasa a ser un basurero.
  - Tirar para actualizar con el isotipo (guía §9.7): el horizonte se dibuja al tirar, a los 80 px visibles el ícono crece, y al soltar la vela sube y el casco va y vuelve mientras recarga. Funciona en la familia, la portada, la cuenta y el laboratorio, nunca con un borrador abierto.
  - Háptica de iPhone con la técnica de interruptor nuevo en cada toque. Sigue NO VERIFICADA.
- **Avance:** 15 %. Con F7 OK pasa a 19 % (hito 2.4).

**7-dic · remo v1.4: transición suave del botón de voz.**
- **Antes:** al tocar el micrófono, el botón bajaba una línea, porque la indicación pasaba de una a dos líneas, y el color cambiaba de golpe.
- **Ahora:**
  - Las dos indicaciones comparten espacio fijo, así que el botón y lo que está debajo ya no se mueven. Medido a 390 y 320 px: el centro del botón y «Interpretar» quedan en el mismo lugar en reposo, grabando y después de enviar.
  - El violeta tiñe el botón desde el centro en 380 ms; el micrófono gira y se desvanece mientras entra el avión de papel, y el halo pasa de lima a violeta. Al enviar ocurre lo mismo a la inversa.
  - El latido es más suave (5 %) y empieza al terminar el cambio de color.
  - «Escuchando…» ya no aparece bajo el botón; solo lo anuncia el lector de pantalla.
- **Con movimiento reducido:** solo un fundido de color.

**7-dic · remo v1.3: grabadora de un toque y «Interpretar» sin red.** F1–F3 OK (F2 y F3 en v1.2). F4 reveló que «Interpretar» en modo avión mostraba la pantalla genérica de Next.js; corregido con franja «Sin conexión», mensaje que conserva el texto y pantallas de error propias (§7.36). Grabadora como audio de mensajería: un toque graba (vibración, tono, botón violeta con avión de papel), otro toque envía, ✕ descarta. Pendiente: repaso de F2/F3 en v1.3, F4 de nuevo como captura de familia, F5–F8 → 19 %. Guía: `docs/fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md`.

**7-dic · remo v1.2: dictado en iPhone corregido.** Causa: el medidor paralelo de v1.1 abría un segundo acceso al micrófono que en iPhone deja sin audio al reconocimiento (onda plana, sin texto). Ahora el micrófono tiene un solo consumidor; la onda se mueve con la voz reconocida; los errores muestran su código. La vibración al iniciar no es posible en web iPhone. Informe: `docs/fases/INFORME-DICTADO-IPHONE.md`. Prueba: F2 en Safari y en la app instalada.

**7-dic · remo v1.1 en el piloto.** Integrado en fase-2 por autorización (avance rápido): grabadora estilo mensajería (onda real, cancelar a la izquierda, háptica), «Confirmar las N», «¿Faltó alguna acción?», gravedad de un toque, fidelidad sin «Por definir», nivel por versión y congelación V7.5. PWA: https://norka-git-fase-2-neuralia1.vercel.app/entrar. Avance 4/30 = 15 %. Siguiente: prueba física (`docs/fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md`) → 19 %. Ejecutor: `docs/inteligencia/ENCARGO-EJECUTOR-RUTA-23.md`.

**7-dic · Grabadora por voz estilo mensajería (guía 4.0 §7.13, §9.2 y §9.5).** Botón a la derecha; la onda de amplitud real avanza hacia la izquierda (también en Safari, con medidor paralelo protegido); cancelar = deslizar ≥ 96 px a la izquierda; latido del botón; háptica de 10 ms al iniciar, terminar y cruzar el umbral (iPhone con Safari 18+ mediante interruptor nativo, NO VERIFICADO en cada modelo); una sola sesión de reconocimiento a la vez. Verificado en iPhone 13 emulado. Rama claude/ruta-fase3 (22b1106; CI arnés 47882233656 y navegador 47882241014 verdes); no integrada. La caída de Safari reportada («se volvió a cargar la página…») no se reprodujo aquí: NO VERIFICADO; se agregaron protecciones.

**7-dic · Integración de PR #10 en fase-2 (autorizada).** fase-2 = b32a85d por avance rápido; Vercel dpl_96wKQqFB7B4pp9gJ8se515AvVhwF READY y alias del piloto en b32a85d; PR #10 marcado fusionado. Rama claude/ruta-fase3 (84a9b14, arnés 47878379955 y navegador 47878384723 verdes, 408/408): fidelidad sin sesgo «Por definir», nivel por versión, «Confirmar las N», «¿Faltó alguna acción?» y gravedad de un toque, y CONGELACION-V7.5.json, que faltaba para el examen oficial. Se integra después de la prueba física, con autorización. Ruta: 19 % = prueba física; 23 % (26 % con 1.3) = examen oficial autorizado + decisión sobre su puerta automática + «apruebo la fase 2»; fase 3 = mismo evento. Detalle: `docs/inteligencia/RUTA-19-23-FASE-3.md`.

**7-dic · Auditoría estratégica (Claude).** Uso real: 7 evaluaciones en total, 0 fieles; el bloqueo es uso y autorizaciones, no instrumentación. Corregido sesgo «Por definir» y nivel por versión (a5209c3, arnés 404/404, CI 47872776368/47872801175). Alias de fase-2 sirve d54445d, fuera de la historia de fase-2. Integración PR #10 → fase-2 preparada con árbol idéntico al validado (b32a85d, CI 47872782835/47872806319); publicarla requiere autorización. 4/30, 15 %. Informe: `docs/inteligencia/AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md`.

**7-dic · Quinto ciclo L5/L6.** CI de cierre del ciclo 4 aprobada 3/3 (47861742539, 47861742526, 47861742475). Auditoría de cobertura L5 sin telemetría nueva y consolidador L6 de casos adjudicados, siete controles nuevos aprobados en arnés. Protocolo físico L2.4 de ocho controles preparado; requiere revisión exacta disponible y prueba humana. 4/30, 15% ponderado, fase 3 0/11; no fusión, migración, Gemini ni reserva oficial. Evidencia: `docs/inteligencia/INFORME-L5-L6-CICLO-5-2026-12-07.md`.

**7-dic · Cuarto ciclo L5/L6.** Recorrido familiar completo incorporado a CI, recarga offline y sincronización sin duplicados aprobadas (47861050907). Retorno explícito desde shell ante evento online, caché pública renovada sin tocar IndexedDB. Panel mide cierre de revisión en una activación sin cambios (arnés 47861271997 aprobado); abandonos y toque físico no acreditados. Preflight de custodia L6, sin reserva ni Gemini. Matriz actualizada, 4/30 y 15% ponderado; 2.4 parcial por validación física/accesibilidad. Fase 3 0/11. Sin fusión ni migración. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-4-2026-12-07.md`.

**7-dic · Tercer ciclo L5/L6.** Persistencia real aislada PostgreSQL/PostgREST aprobada (47859976097), no Supabase remoto. Panel con latencia, intentos registrados y confirmaciones; arnés 47859861888 aprobado. Navegador ampliado: red cortada con pantalla montada, recarga online y texto 200%, CI pendiente al registrar. L6 protocolo independiente preparado, sin reserva abierta ni nueva generación. 4/30, 15% ponderado; 2.4 parcial, fase 3 0/11. No fusión, migración ni proveedor. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-3-2026-12-07.md`.

**7-dic · Segundo ciclo L5/L6.** Latencia histórica auxiliar por recibo y agregación con denominador, sin migración; persistencia real/panel/toque/abandono pendientes. Evaluador detecta regresiones parciales por campo, incluso si ambos brazos son no fieles. C01 congelada: 18 proyecciones sintéticas nuevas, 9/18 base, 13/18 candidata, 4 mejoras, 0 regresiones observadas, 5 fallos persistentes; no generativo ni ciego. CI de base aprobada, CI del ciclo pendiente al registrar. 4/30, 15% ponderado; hito 2.4 parcial, fase 3 0/11. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-2-2026-12-07.md`.

**7-dic · Corte L5/L6.** Evaluador offline de etiquetas semánticas y nueve controles; arnés 47852408859 y navegador 47852408873 aprobados. Latencia del intento hasta recibo en servidor, no histórica ni E2E; nuevas pruebas sintéticas de doble envío y latencia pendientes de CI al registrar. C01 recontada 4/10 vs 9/10, sin adopción. Matriz 4/30, 15% ponderado; no nuevos hitos transversales. L5 parcial, L6 piloto humano y contraste independiente pendientes; fase 3 0/11. Sin Gemini, migración ni fusión. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-2026-12-07.md`.

**7-dic · L5 esfuerzo observado.** Se añade recuento opcional de clics sobre controles de revisión antes de enviar (no equivale a un toque ni incluye teclado, abandonos o latencia hasta recibo). Panel por versión/modelo muestra promedio y n medido; históricos sin dato permanecen desconocidos. Sin migración. Se corrige prefer-const del dictado y limpieza del temporizador al cancelar. Navegador sintético anterior aprobado, arnés anterior falló por lint; nueva CI pendiente. L6 C01 congelada, no adopción ni Gemini.

**6-dic · Dictado: corrección CI y experiencia de composición.** Callbacks estables y limpieza de reconocimiento; parcial visible dentro del campo sin incorporarlo hasta finalizar, controles junto al campo, cancelación vertical, protección contra punteros secundarios y límite de inicio 12 s (no meta de latencia). Pruebas sintéticas de parcial y cancelación; CI de navegador aislado añadido. No se toca Gemini/Supabase ni corpus. Fusión y comprobación física pendientes.

**6-dic · Auditoría de dictado.** Se elimina la segunda apertura concurrente del micrófono; reconocimiento del navegador desde pointerdown directo, evento onstart para estado efectivo, espera acotada del resultado al soltar, gesto hacia arriba 96 px, texto revisable y cronómetro. Medidor temporal solo si reconocimiento admite pista compartida; en Safari/otros sin soporte se mantiene animación de estado sin amplitud ficticia. No se almacena audio en remo; servicio del navegador puede procesar fuera del dispositivo. Pruebas físicas iOS/Android y CI pendientes; no certificar fidelidad ni onda universal. No fusionar sin aceptación.

**6-dic · Laboratorio y acceso canónico.** Botón específico de micrófono, onda local de amplitud (Web Audio, sin grabar ni enviar audio adicional), cierre de recursos al soltar/cancelar/ocultar, degradación a indicador de estado si no se puede medir. La entrada pública del piloto sigue siendo el alias de fase-2; no borrar ramas de auditoría ni datos. CI y prueba física pendientes.

**5-dic · Consolidación de entrada y versión.** La configuración Vercel de Gemini, invitados y origen OAuth pertenece a fase-2; las ramas de PR no equivalen a un piloto operativo. Consolidar PR #10 en fase-2 tras CI, usar exclusivamente su alias estable para instalación y retorno. Etiqueta visible «remo v1.0 · 05/12/2026». No modificar producción main, cookies ni claves. Verificación de Google real y PWA física pendiente.

**6-dic · Ícono definitivo y versión visible.** Ícono nuevo (guía 4.0, 3.4) en PWA (`remo-*-v2.png`), iPhone (`apple-icon.png`), tienda y exportaciones para iOS, Android y redes en `docs/marca/icono-app/` (se regeneran con `scripts/icono-app.py`). La línea final de la portada y de la cuenta pasa de «remo v1.0 · 05/12/2026» a «remo v1.0 · 5 dic 2026» (`EtiquetaVersion`, datos en `src/lib/version.ts`, con prueba). Comprobado: tipos, linter, arnés, compilación, manifiesto, íconos y captura a 360 y 320 px sin desbordamiento. NO VERIFICADO: instalación en teléfono real; en Android e iPhone ya instalados hay que quitar y volver a agregar el ícono para verlo. Vuelta atrás: revertir el commit.

**5-dic · PR 1.0 y actualización.** Número de entrega visible en portada y Cuenta (PR #10 → PR 1.0). Gesto descendente de 80 px, predominio vertical, solo al comienzo de portada/entrada/Cuenta sin campos activos ni parámetros ni conexión perdida; no recargar laboratorio o edición para evitar perder borradores. Reutiliza tokens §13 y composición existente. Se ajusta simulador QA al recibo idempotente. CI y prueba física de gesto pendientes. No cambia Gemini, datos ni puerta de fase 3.

**5-dic · L5: recibos idempotentes.** Ensayo con UUID emitido al interpretar, reutilizado en reintentos de guardado mediante la PK existente, inserción sin sobrescritura y comprobación de cuenta/familia. Una lectura fallida del indicador no invalida el recibo. Prueba sintética de respuesta perdida y aislamiento; CI pendiente. No es autenticación criptográfica del ensayo; clientes antiguos sin ID no tienen esta garantía. Sin migración ni Gemini. Pendientes: medición hasta guardado, abandonos, un toque y contraste humano; L6 permanece congelado. Revertir el commit para retirar esta entrega.

**5-dic · Dictado del laboratorio, corrección en PR.** Se conserva el botón oficial Capturar y la tercera hoja de permiso. Se retira la segunda instancia accidental del botón en la evaluación para impedir que cambie la orden original después de interpretar. Se recupera el estado ante error inmediato de reconocimiento y se añaden regresiones de denegación/reintento y ausencia de Capturar en evaluación. Pruebas nuevas aún no verificadas; Safari/PWA físico pendiente. L5 sigue abierto por tiempo hasta guardado, un toque, abandonos y unicidad; L6 C01 sigue congelado y requiere contraste independiente. Fase 3: preparación 11 tareas, 0/11 implementadas; no abrir sin aprobación. Sin Gemini, migraciones, fusión ni facturación. Reversión: revertir los commits de esta rama.

**5-dic · L5 y guía original.** La guía Remo 4.0 ya está en `docs/marca/remo-guia-grafica-4.0.pdf` (77 páginas, huella cotejada). El panel conserva los grupos presentes en las últimas 30 evaluaciones de la cuenta y familia y recupera hasta 30 por cada versión y modelo, con desempate por ID. Control sintético: 29 A y 1 B recientes más una A anterior producen 30 A y 1 B. Pendientes para L5: medir un toque y tiempo hasta guardado, y comprobar unicidad ante reintentos. L6 requiere piloto humano y contraste independiente. Fase 3 sigue en preparación. Para revertir esta entrega, revertir el commit en la rama de trabajo.

## 5 de diciembre · Laboratorio de voz y estado de L5/L6

El tutorial tiene cuatro hojas. La tercera permite probar el permiso de reconocimiento del navegador y cerrar el micrófono inmediatamente. En la captura, mantener presionado el botón compartido con la app dicta en es-CL; soltar añade texto revisable y deslizar cancela. Interpretar sigue siendo una acción explícita. Botón, tarjeta, tokens y SVG de Remo 4.0 reutilizados. El navegador puede procesar voz en línea y volver a pedir permiso. Usar órdenes inventadas.

Arnés 356/356, compilación ordinaria de Next.js y Chromium móvil emulado con reconocimiento y servicios simulados. Se comprobó denegación, reintento, activación, captura, conservación del texto previo, cancelación y evaluación simulada. Falta la prueba física de Safari y el PDF original 4.0. La rama experimental 6bc4afd conserva 10 respuestas nuevas del diagnóstico C01, con 4/10 frente a 9/10 en responsable y parada por 503. L5 parcial, L6 exploratorio y fase 3 pendiente de aprobación. Vuelta atrás mediante reversión del commit de laboratorio, sin migración.


**L5/L6 C01 (4-dic):** nivel provisional 0–3 con muestra de 30 por grupo, gravedad completa para subir de 1; omisiones declaradas excluyen fidelidad. Niveles 4–5 bloqueados por evidencia de un toque, velocidad hasta guardado y auditorías. Base congelada 2fabbe608b517a578c17050d948cfc0952deeab9, V7.5. C01 separado del intérprete activo: hipótesis de agencia propia en proyección, sin usar dirigida_a (delegación). Microensayo sintético construido, no ciego ni evidencia generativa; no adopción automática. Pendiente CI y prueba con salidas reales nuevas. Sin Gemini, migración, main ni datos familiares. Revertir commit para retirar cambios.

**4-dic-2026 · L-5 instrumentación adicional.** Registro opcional de versión capturada al interpretar, latencia de interpretación y revisión, gravedad y origen declarados por evaluador; datos antiguos quedan sin medición. Metadatos dentro del JSON final existente, sin migración. Panel actualizado al guardar; indicador personal acotado a familia. No se altera Gemini, prompt ni main. Pendiente CI y prueba de navegador; tiempos de guardado, autenticidad criptográfica de metadatos, nivel 0–5 y validación independiente L-6 no verificados. Reversión: revertir commit (datos previos permanecen).

**4-dic-2026 · L-5 parcial y entrada §9.7.** Motor de agrupación por versión/modelo y panel privado por cuenta y familia (últimas 30 órdenes), diferencias por habilidad, fidelidad y esfuerzo; añade registro de tipo, recurrencia y clasificación de pago. Sin inferir origen, gravedad o nivel si faltan datos. Entrada con secuencia casco/horizonte/vela y letras/acentos, reducción de movimiento y oleaje posterior; compactación de escritorio sin recortar contenido. Sin cambios de prompt, Gemini, BD o main. Pendiente CI, navegador físico, métricas de gravedad/tiempo/origen y experimento L-6. Reversión: revertir este commit.

**Fase 2 · cierre técnico de captura manual.** Se evita esperar el reloj si llega otra captura mientras se sincroniza. La vista sin conexión vuelve a comprobar el destino antes de cada guardado y conserva como borrador si hay dos cuentas en conflicto. El recorrido simulado no usa Gemini. [Prueba física pendiente](fases/GUIA-PRUEBA-FASE-2-IPHONE.md).

**Entrada única y laboratorio:** portada animada compartida por `/` y `/entrar`; Google directo, sesión válida a Cuenta, invitaciones y errores preservados. Texto «Ayúdanos a entrenar la IA de remo», marca en minúsculas y aviso de nombres externos retirado del tutorial y captura; se mantiene la instrucción de órdenes inventadas. Sin cambios de OAuth, datos, IA ni producción. Pruebas de navegador actualizadas; ejecución y verificación física pendientes. Reversión: revertir el commit de esta revisión.

**Actualizado:** 4 de diciembre de 2026.
**Mar de bienvenida:** oleaje del Anexo C con capas diferenciadas y aro lima al fondo. [Detalle](marca/APLICACION-REMO-4.md).

**Remo 4.0 · enlace del piloto.** Firma en la vista previa de enlaces y oleaje suave continuo en el isotipo de bienvenida. [Alcance y pruebas](marca/APLICACION-REMO-4.md).

**Remo 4.0 · bienvenida y piloto.** Portada más breve, cabecera con Horizonte y acceso prioritario al laboratorio para las cuentas autorizadas. [Diseño y pruebas](marca/APLICACION-REMO-4.md).
**Remo 4.0 · instalación y envío.** En fase 2: icono Horizonte, nombre «Remo» en pantalla de inicio y comprobante de evaluación más visible. [Alcance y pruebas](marca/APLICACION-REMO-4.md).

**Remo 4.0 · revisión visual en rama `remo-guia-4`.** Presentación, entrada, cabecera, laboratorio y catálogo adaptados al alcance visual actual. [Guía aplicada y límites](marca/APLICACION-REMO-4.md). No cambia la puerta de fase 2. Enlace para validar Google y Hoy: [entrada estable de fase 2](https://norka-git-fase-2-neuralia1.vercel.app/entrar). El enlace temporal anterior no es el de acceso.

**3-dic-2026 17:30 · Laboratorio L-4.** La IA ya responde (gemini-3.5-flash-lite; los demás modelos con 503). Edición por tarea, preguntas por lo que falta, monto en pagos, «Por definir» y «Quién paga». Tabla `laboratorio_evaluaciones` aplicada con autorización; cada orden se califica y se guarda, y se muestra el porcentaje entendido a la primera. Siguiente: L-5 (centro de errores y panel) y acceso de Belén a la vista previa.

**3-dic-2026 · Laboratorio L-3 y dos incidentes.** (1) El proyecto de Supabase «norka» estaba pausado por inactividad (plan gratuito, ~7 días): la dirección dejó de resolver (ERR_NAME_NOT_RESOLVED) y el ingreso con Google fallaba; se reactivó con `restore_project` y quedó ACTIVE_HEALTHY. Si se repite, botón «Restore project» en el panel de Supabase. (2) La entrada al laboratorio ya funciona. L-3: captura con la IA y hoja de revisión con confirmación simulada, y rediseño de la entrada con los tokens de la app. Arnés 321/321. **Falta:** `GEMINI_API_KEY` en Vercel (vista previa `fase-2`) para que la IA responda; el siguiente paso es L-4 (registro y evaluación, con migración que requiere su autorización).

**3-dic-2026 · Laboratorio de Remo L-1 y L-2.** [LABORATORIO-REMO](fases/LABORATORIO-REMO.md) aprobado (seudonimización, confirmación simulada, Belén como segunda evaluadora). L-1: intérprete en el servidor con nombres protegidos por claves y acceso solo para invitados (0988072). L-2: `/laboratorio` con tutorial de 3 pasos y selector de familia, botón en la cuenta solo para invitados (7db5b6c). Arnés 314/314. Variable `LABORATORIO_INVITADOS` creada en Vercel (vista previa `fase-2`, cifrada). **Falta para L-3:** que la propietaria guarde `GEMINI_API_KEY` en Vercel (vista previa `fase-2`). Pendiente de la marca: el cambio de nombre a «Remo» espera la guía nueva.

**3-dic-2026 · L2-R1 hecho y ruta corta a prueba real propuesta.** La línea de compuertas (rama `r3-4-offline`, DICTAMEN-R34b) se cerró: el riesgo 7.4(a) pasa a la revisión humana. L2-R1 opción A (aprobada): el resultado de la captura muestra «Para …» o «Sin persona asignada» en cada tarea (prueba en rojo efdcf71 → código 56799f3; arnés 305/305 en local y en CI). Por ahora no cambia nada visible, porque la captura manual no asigna persona; se verá al conectar el intérprete. [RUTA-PRUEBA-REAL](fases/RUTA-PRUEBA-REAL.md): conectar el intérprete a la vista previa solo para la propietaria y con frases inventadas. **Espera «Apruebo la ruta de prueba real».** Vuelta atrás: revertir 56799f3 y efdcf71. Nota: el estado de la inteligencia está en `r3-4-offline` (docs/AHORA.md de esa rama); esta rama no lo tenía.

**27-nov-2026 · V7.3: PUNTO DE PARADA.** 7.3 congelada en `266549c`. Desarrollo real (22 frases nuevas): normalizada V6 13/22, 7.2 14/22, 7.3 21/22; hogar FP 7→0; entrada +6,0 %. Replay sin proveedor sobre 61 salidas reales: validador 7.3 55/61 frente a 53/61 de 7.2. A/B oficial (run 45995259777) detenido en el caso 3 por una alerta de invención del **control V6** (3/50 pares). Arnés 260/260. Esperar al propietario: D-21 (alerta del control), autorización del laboratorio independiente y decisión sobre 7.4. Traspaso: [TRASPASO-V7.3-LABORATORIO.md](inteligencia/TRASPASO-V7.3-LABORATORIO.md).

**27-nov-2026 · candidato 7.1: PUNTO DE PARADA.** 7.1 congelado en `6deaaac`; A/B individual oficial (run 45924281334) detenido en el caso 1 por regresión de beneficiario contextual frente a V6, en las capas bruta y normalizada (1/50 pares). En desarrollo (49 frases nuevas, no ciegas) 7.1 superó a V6 (bruta 43/41 frente a 35/33 en principal/estricta). Tokens de entrada +9,2 %. Arnés 233/233 y arnés completo en CI aprobados. V6 predeterminada. Esperar al propietario: D-19 (no determinismo en la puerta de regresión), autorizar 7.2 (restaurar la cláusula V6 de beneficiario escolar) y D-03/D-04. Traspaso: [TRASPASO-V7.1.md](inteligencia/TRASPASO-V7.1.md).

Fase 1 aprobada y fusionada por PR #1, main 75f8600, producción READY. Fase 2 en rama independiente. No avanzar a implementación formal de fase 3 sin la aprobación y metas de fase 2.

**Evidencia de referencia:** 141/141 pruebas, arnés completo aprobado en d1886f4 (45747776610). 0005 y 0006 aplicadas previamente, sin cambios en producción en esta intervención. Captura texto, cola offline, edición y deshacer manual validados en navegador.

**Trabajo nuevo:** migración 0007 aplicada y verificada (20261126145358); incluye propuestas, actividad, consentimiento, reserva, aplicación atómica e idempotencia. Caso de uso de procesamiento sin IA real; evaluación de Gemini aislada con activación explícita futura. CI SQL y núcleo de revisión 3cd070d aprobados; 145/145 pruebas. No se envían datos familiares.

**Pendientes en orden:**
1. Pruebas SQL 0007, arnés mínimo y recorrido completo aprobados. 0007 aplicada con autorización expresa y verificada en Supabase. No requiere intervención del propietario.
2. Cuando el propietario tenga computador: revocar clave compartida y guardar otra exclusivamente como secreto GitHub Actions GEMINI_API_KEY. Confirmar proyecto sin facturación y cuota. Ejecutar evaluación sintética (50 casos), revisar títulos/montos y campos inventados. No activar proveedor para datos familiares.
3. Completar adaptador acotado de cola, consentimiento visible, resultado múltiple/editar/deshacer, y definir modalidad compatible con privacidad. Probar voz en iPhone y cronometrar texto y voz según 12. Aprobar fase 2 solo con criterios cumplidos.
4. Iniciar fase 3 siguiendo 13.3; mapa preparado en PREPARACION-FASE-3.md. No implementar todavía sus pantallas o migraciones.

Enlace estable de pruebas: https://norka-git-fase-2-neuralia1.vercel.app/ . El callback de esta rama debe estar autorizado en Supabase. No quitar protección Vercel ni cambiar datos personales.

**Evidencia confirmada:** revisión 3cd070d: 145/145 pruebas del arnés mínimo aprobadas (https://github.com/valdivix-coder/norka/actions/runs/45830995992); PostgreSQL 17 aislado aplicó migraciones 0001–0007 y pasó las pruebas transaccionales 0005/0006/0007 (https://github.com/valdivix-coder/norka/actions/runs/45830996056). Incluye dos intentos, reserva previa, conservación del original, no asignación automática, revocación de consentimiento, conflicto de revisión, RLS e idempotencia. 0007 aplicada a Supabase de producción con autorización expresa. Las pruebas no llamaron a Gemini. Arnés completo del código aprobado; los 50 casos de Gemini y las metas físicas aún no comprobados.

## 26-nov · Aplicación autorizada de 0007 en Supabase

El propietario autorizó expresamente aplicar 0007 con el conector, como excepción puntual a la regla de aplicación manual. Se comprobó que las tablas y la migración no existían, que la cola existía y que el SQL coincidía exactamente con la revisión 3cd070d aprobada en PostgreSQL aislado. Aplicada correctamente: `20261126145358` (0007_interpretacion), 11:53 Chile. Consultas posteriores: actividad y propuestas con RLS=true, 0 políticas, anon/authenticated sin acceso, service_role con permisos; cuatro funciones SECURITY INVOKER con EXECUTE solo del servidor; trigger captura_registro_interno habilitado. Prueba 0007_prueba.sql ejecutada sin errores dentro de BEGIN/ROLLBACK; sin registros sintéticos persistidos. Asesor de seguridad: INFO RLS sin políticas deliberado por arquitectura §9.2; WARN de protección de contraseñas filtradas, revisar antes de habilitar entrada con contraseña, fuera de alcance actual. No se habilitó Gemini ni se reinterpretaron capturas previas. No se cambió la configuración de autenticación. No fusionar fase 2 aún.

Arnés mínimo 145/145 y SQL aislado aprobados en 3cd070d; recorrido completo del código ab3be8c también aprobado (https://github.com/valdivix-coder/norka/actions/runs/45830947208); el cambio posterior 3cd070d solo corrige SQL. Pendientes: rotación de clave compartida y secreto GitHub Actions, evaluación sintética, política de privacidad para uso real, adaptador acotado de cola, consentimiento visible, resultado múltiple y deshacer, pruebas de voz/tiempos reales y aprobación fase 2. No requiere que el propietario repita ninguna migración hasta 0007. La fase 3 permanece en preparación documental.

## 26-nov · Evaluación y modelos preferidos

El propietario confirma revocación de clave anterior y secreto GEMINI_API_KEY guardado. Primera corrida 45845412670 (3.8 Flash): 7/50 intentados, 0 respuestas válidas, errores 503/429 y sin salida válida; 43 no ejecutados. No es medición de precisión. Se configura por instrucción del propietario 4 Hydrogen → 3.8 Flash → 3.5 Flash-Lite (identificadores oficiales, https://ai.google.dev/gemini-api/docs/pricing, 26-nov). Respaldo solo en evaluación sintética, límites por modelo: un intento por caso/modelo, suspende 429/404 en la corrida, 401/403 no rota, máximo 20 s por solicitud, sin facturación activada, no se puede verificar plan de cuenta desde GitHub. Se registra modelo usado por caso. Adaptador REST de cola familiar acotada implementado pero desconectado de Gemini; pruebas nuevas. No enviar datos reales al nivel gratuito. Pendiente evaluación de cadena y UI de consentimiento/multiresultado; no fusionar ni aprobar fase 2. Vuelta atrás: revertir commits de adaptadores y flujo; no cambiar esquema.

**Evidencia de esta revisión:** 152/152 pruebas del arnés mínimo en 9a7204b: https://github.com/valdivix-coder/norka/actions/runs/45845811205. Segunda evaluación sintética activada en 0ed13e2: https://github.com/valdivix-coder/norka/actions/runs/45845833051; en ejecución al registrar. No se conocen aún resultados de Hydrogen ni cuotas de este proyecto. La primera corrida falló por disponibilidad, no por evaluación de aciertos. Se amplía timeout global del test para corridas futuras (50 casos × hasta 3 solicitudes × 20 s); no se relanza automáticamente la ejecución vigente. No se usa Gemini para capturas familiares, no se cambia Supabase, no se configura clave en Vercel ni se fusiona main. No afirmar cierre de 2.6/2.9. 

## 26-nov · Gemma 4 como respaldo adicional

Por confirmación del propietario, orden de evaluación sintética: gemini-4-hydrogen → gemini-3.8-flash → gemini-3.5-flash-lite → gemma-4-26b-a4b-it. Se elige Gemma 4 26B A4B por su arquitectura con 4B parámetros activos; disponibilidad oficial en https://gemma.ai/deployment/gemini-api/ y acceso gratuito en https://ai.google.dev/gemini-api/docs/pricing. Cuotas efectivas del proyecto NO VERIFICADAS (https://aistudio.google.com/rate-limit). Gemma utiliza instrucción de JSON en texto y thinkingLevel minimal; acepta JSON completo o bloque único, omite partes thought, conserva validación Zod. Cuatro intentos máximos por caso en evaluación, uno por modelo; no cambia la regla de dos intentos del trabajo familiar. El límite de tiempo de la evaluación aumenta a 80 min (50 × 4 × 20 s máximo teórico 4000 s más preparación). No se relanza evaluación anterior ni se activa uso familiar real. Pruebas unitarias adicionales; sin nueva clave, migración, facturación ni fusión. Reversión: revertir commit.

## Diagnóstico individual del 26-nov

Run 45849037460: una frase sintética por modelo con contrato explícito. Hydrogen HTTP 503 (15.609 ms), Flash 3.8 HTTP 503 (2.790 ms), Flash-Lite 3.5 respuesta válida (3.589 ms), Gemma 4 timeout (20.001 ms). Se confirma acceso al menos a Lite; no es medición de precisión. 155/155 pruebas en e96c359. Fuentes: https://ai.google.dev/gemini-api/docs/generate-content/structured-output y https://github.com/valdivix-coder/norka/actions/runs/45849037460. Se optimiza prompt a partir de reglas §6.2, sin incluir respuestas esperadas, y se incorpora suspensión por dos fallos consecutivos durante un lote sintético, pausa de 2 s entre frases y diagnóstico por intento. Se activa tercera evaluación autorizada con 4 modelos; sin activar facturación, sin datos reales, no asumir cuotas o plan. No se ha completado el cierre. Reversión: revertir commits de adaptador/evaluación; sin cambios de producción.

## 2.6/2.7 · Interfaz preparada, sin activar IA familiar

Se extrae tarjeta ResultadoCaptura reutilizable para una o varias filas (tarea, responsabilidad o propuesta, detalle y Por revisar); se conecta la captura manual existente sin cambiar persistencia. La edición de cada fila conserva identidad por id. Se añade hoja ConsentimientoCaptura con opciones explícitas para cuando exista una modalidad autorizada; en ajustes de perfil se muestra actualmente desactivada y explica que no se envían capturas a Gemini. No se registra una aceptación ficticia ni se pide consentimiento para un proveedor incompatible con los términos. Guía gráfica 6.1–6.4, 7.1/7.2/7.11, 11.1–11.2; reutiliza tokens y componentes existentes, sin nuevas APIs de Next ni dependencias. NO VERIFICADO: flujo multiresultado de extremo a extremo (la edición/deshacer de la interpretación aún requiere persistencia). Reversión: revertir este commit, sin cambios en Supabase. 

## 26-nov · Incidencia al entrar a Capturar

El propietario informa texto de fase anterior. Verificado: producción norka-kappa.vercel.app sigue en fase 1 (75f8600), mientras preview fase-2 tiene captura real en /familia/{id}/hoy y la portada llevaba prioritariamente a /muestra/pantallas/hoy. El origen OAuth de fase-2 está configurado al alias estable de esa rama. NO VERIFICADO: URL exacta que abrió el propietario ni callback real de su sesión. Corrección: portada prioriza /cuenta (sesión existente o Google), muestra secundaria; hoja de muestra explica diferencia y ofrece entrar con cuenta sin campo ficticio. Mensajes centralizados y componentes/tokens existentes, sin modificar captura real ni datos. Se agrega prueba de entrada principal y retorno desde muestra a familia real antes de las pruebas de captura. Enlace para propietario: https://norka-git-fase-2-neuralia1.vercel.app/cuenta . Si Google vuelve al dominio de producción, revisar Redirect URLs en Supabase; no cambiar Site URL ni cookies ni desactivar protección. No fusionar main hasta puerta fase 2. Vuelta atrás: revertir este commit. CI pendiente.

## 26-nov · Retorno de Google y estado confirmado

La captura de pantalla del propietario confirma host final norka-kappa.vercel.app (producción fase 1). La corrección fc2993f está READY en alias https://norka-git-fase-2-neuralia1.vercel.app/; arnés completo y 156/156 pruebas aprobadas (https://github.com/valdivix-coder/norka/actions/runs/45849784386). Verificación HTTP autenticada de Vercel a /api/entrar/google: 307 hacia Supabase Auth con redirect_to exactamente https://norka-git-fase-2-neuralia1.vercel.app/api/entrar/retorno, sin cambio a producción desde código de preview. El retorno real de Google al host equivocado apunta a la lista Redirect URLs de Supabase; NO VERIFICADO su contenido, conector no ofrece edición de Auth config y consultas de logs no concluyentes. El propietario debe añadir URL exacta anterior en https://supabase.com/dashboard/project/yplhlooidqzqhrjbwrdp/auth/url-configuration, sin cambiar Site URL ni eliminar entradas, y abrir https://norka-git-fase-2-neuralia1.vercel.app/cuenta en Safari. No se modifica producción ni se desactiva protección Vercel ni se crea familia. Verificar el callback de sesión real con propietario.

Diagnóstico IA run 45849037460: Lite respuesta válida; Hydrogen/Flash HTTP 503; Gemma timeout. Tercera evaluación run 45849355850: 41/50 intentadas, 38 válidas (37 Lite, 1 Flash), 5 coincidencias exactas de campos (10% del corpus), 33 discordancias, 3 fallos, 9 sin ejecutar, 23 campos no coincidentes con valores esperados. El último conteo no prueba por sí solo invención; revisar títulos, montos y contexto. Meta §12 no cumplida. No repetir corrida sin diagnóstico de discrepancias y cuota. No activar IA familiar ni fusionar fase 2. Interfaz de consentimiento informativa y tarjeta multiresultado preparada, persistencia edición/deshacer múltiple y consentimiento efectivo aún pendientes. La prueba física del propietario sigue pendiente. No hay migración nueva ni secreto pendiente.

## 26-nov · Retroalimentación iPhone y corrección 2.7

Propietario confirmó acceso OAuth tras agregar Redirect URL, guardado escrito, dictado con pulsación y cancelación lateral. NO VERIFICADO aún: tiempos, transcripción en vivo, vibración y sincronización offline física. Incidencias: aviso fijo y sin acciones visibles en tareas previas. Causa de código: aviso sin temporizador y lista Por revisar de solo lectura; acciones solo en último resultado efímero. Se agrega temporizador 5 s (guía §7.12) no intercepta toques, controles Editar/Eliminar en filas propias pendientes incluso tras recarga, confirmación de eliminar y persistencia por RPC existente 0006 con autor/revisión y descarte lógico, sin borrar original. No mostrar controles en capturas ajenas ni interpretadas; la comprobación de servidor sigue intacta. Prueba adicional de edición/eliminación tras recarga y desaparición del aviso, más aislamiento del autor. No hay cambios de migración ni datos existentes. Pendiente CI y validación iPhone. Reversión: revertir commit, conservar datos.

## 26-nov · Segunda revisión física 2.7

Confirmado por propietario: eliminar tarea, aviso se desvanece, transcripción en vivo. Edición real falla al guardar (captura de pantalla), deshacer no visible. 0006_prueba.sql repetida contra Supabase y aprobada con rollback; no se identificó causa exacta de la sesión. Se normaliza revisión bigint, distingue conflicto/no editable/sesión/red, no sobreescribe cambios concurrentes, registra solo categoría técnica; se mueve Deshacer al comienzo de tarjeta y añade acceso en la última captura propia de Por revisar incluso después de recargar (confirmación de descarte). No se altera esquema ni se accede a capturas reales. Pruebas unitarias y de navegador adicionales. Pendientes físicos: editar, deshacer, cancelación sin guardado, offline, tiempos y vibración si disponible. No fusionar fase 2; IA aún no cumple meta. Revertir commit para volver atrás.

## 26-nov · 2.3: recarga sin conexión en iPhone

Propietario aprueba 11/12 pruebas físicas: acceso, texto, voz, transcripción, eliminar, edición, deshacer, cancelación sin crear tarea, aviso, metas de tiempo de texto y voz (autoinforme, sin segundos exactos). Único fallo físico pendiente: Safari muestra error al cortar red. Causa de código: IndexedDB ya conserva la cola pero no existía service worker para navegación/recarga sin red. Se incorpora SW que cachea únicamente recursos públicos de una vista mínima, nunca HTML autenticado, RSC, APIs ni respuestas privadas; navegación familiar usa red y, solo si falla, presenta formulario de texto local. Contexto por pestaña de familia/cuenta previamente autenticada (sin token), plazo conservador 24 h; si no existe, se pide conectar. Cola existente conserva la captura y sincroniza al volver a la vista autenticada, nunca envía con cuenta distinta. Guía 4, 5, 6.1, 7.2, 7.12 y 10.8; fuentes locales y tokens reutilizados; sin dependencias/migraciones/facturación. Voz offline NO VERIFICADA (depende del navegador). No se garantiza arranque en nueva pestaña o tras purga de datos iOS; requiere una visita online previa y misma pestaña. Pruebas automáticas de recarga, aislamiento, sincronización y no duplicados pendientes. Vuelta atrás: retirar SW y limpiar exclusivamente caché pública versionada; conservar IndexedDB. No fusionar fase 2: metas IA y multiresultado pendientes.

## 26-nov · Segunda corrección de recarga offline

Propietario confirma que reaparece el error nativo en el navegador integrado. CI 45869427153 también falla al buscar encabezado Sin conexión tras recarga pese a controlador presente; no se aprueba corrección anterior. Se amplía cobertura a /, /cuenta, /entrar y familia, se fuerza consulta de red no-store con timeout 4,5 s y salida local en error/5xx; respuesta HTML nueva conserva URL, recursos absolutos, fuentes opcionales. Se verifica explícitamente controlador y recursos públicos v2 mediante MessageChannel antes de mostrar estado preparado. No cachear autenticación ni datos privados. La entrada offline usa contexto de misma pestaña y retorna a familia online. Se incorpora public/** al disparador CI. No afirmar compatibilidad iPhone hasta prueba física; navegador integrado puede tener almacenamiento aislado. No garantía si iOS borra datos o usuario nunca visitó online. Pruebas pendientes, no fusionar. Reversión: nueva versión SW que elimina exclusivamente su caché pública, mantener IndexedDB.

## 26-nov · Tercera revisión física offline

CI v2 45871085439 y mínimo 45871085437 aprobados, pero iPhone muestra vista Sin conexión sin campo de captura. Confirmado en código: si sessionStorage pierde contexto o ruta no coincide, oculta el formulario. No comprobado qué evento de iOS reconstruye Hoy. V3 conserva destino mínimo en localStorage además de sesión de pestaña, elimina contexto al salir (incluidas otras pestañas), no guarda credenciales ni HTML privado, valida familia de ruta. Si falta contexto o está vencido, permite escribir borrador local sin destino; no se transmite hasta que una persona autenticada lo revise y elija Guardar en esta familia. Movimiento atómico IndexedDB, mantiene UUID, servidor valida sesión y membresía, ninguna asignación automática sin contexto. Navegación interna con red cortada se bloquea para evitar solicitar rutas al servidor, captura sigue disponible. Prueba reproduce pérdida de sessionStorage y después de ambos almacenamientos, exige captura local y ausencia de envío antes de confirmación. No garantiza iOS cuando borra todo el almacenamiento. Sin dependencias ni migraciones; no tocar producción. Reversión: conservar IndexedDB y retirar worker mediante versión posterior. Pendiente CI y prueba física. No fusionar fase 2.

## 26-nov · Validación física v3

Propietario aprueba acceso a Capturar al desconectarse, escritura/guardado local y persistencia tras recarga (3/4 verificaciones offline). Sincronización sin duplicados pendiente de prueba física, no informada como fallo. Arnés mínimo y recorrido completo de d9b1e13 aprobados (https://github.com/valdivix-coder/norka/actions/runs/45873225694 y https://github.com/valdivix-coder/norka/actions/runs/45873225615), incluidas pérdida de contexto, recuperación, adopción explícita de borrador sin destino y sincronización sin duplicados en navegador aislado. Para confirmar en iPhone: reconectar en la misma cuenta/familia; verificar Por revisar y, si hay borrador sin destino, Revisar borradores → Guardar en esta familia; recargar y comprobar una sola tarea por captura. No es necesario repetir las otras pruebas físicas. Mantener fase 2 abierta hasta sincronización física, privacidad, multiresultado y metas de IA. Cambio documental, sin código ni datos.

## 26-nov · Aprobación física final de captura offline

El propietario confirma expresamente: «APROBADA. Sincronización sin duplicados». Queda cerrada la tarea 2.3: 4/4 comprobaciones físicas offline aprobadas y 12/12 comprobaciones del listado de captura aprobadas. Evidencia técnica: revisión d9b1e13, 160/160 pruebas, arnés completo y recorrido offline sin duplicados (https://github.com/valdivix-coder/norka/actions/runs/45873225615). Metas de tiempo aprobadas por autoinforme, sin tiempos exactos registrados; vibración y reconocimiento de voz sin red no verificados. No requiere más pruebas del listado actual ni cambios de configuración del propietario. No equivale a aprobación de toda la fase 2: quedan 2.4 (reglas completas), 2.6 (evaluación y privacidad), 2.7 (multiresultado persistente), 2.8 (vibración no verificada) y 2.9 (evidencia completa y metas IA). No fusionar ni iniciar formalmente fase 3 hasta cumplir puerta y aprobación expresa. Cambio documental; no altera código, base de datos ni producción.

## Revisión de precisión y autorización de avance · 26-nov

El propietario autoriza continuar y fusionar lo que corresponda, sin consultas redundantes. Se mantiene la puerta objetiva §12/13.2: no fusionar una fase incompleta. Artefacto 15133141782 de la evaluación anterior analizado: 38 salidas válidas, 5 coincidencias exactas de 50; confusión repetida entre ejecutor y persona a cargo, ámbito de pagos, tareas de crianza cotidiana y recurrencia. Se corrige prompt con reglas generales y ejemplos ajenos al corpus; lista cerrada de nombres, ámbito y destinatario. No se cambian las 50 frases ni expectativas. Se añade métrica específica de persona/ámbito/plazo exigida por §12, sin retirar el criterio estricto previo ni el contador conservador de discrepancias. No se certifica cero invenciones sin revisión de títulos y montos. Se solicita cuarta evaluación sintética con cuatro modelos; no se transmiten datos familiares ni se activa facturación. Pendientes privacidad y multiresultado. No se inicia formalmente fase 3 todavía.

## 2.7 · Persistencia de resultados múltiples (preparación)

0008 preparada sin aplicar: RPC atómico restringido al servidor, autor de captura y familia, revisiones de cada objeto y propuesta. Edición de títulos y deshacer conjunto solo mientras no haya ejecución/titular/respuesta de otra persona; descarta tareas, archiva responsabilidades, retira exclusivamente propuestas todavía sin respuesta, conserva el original y registro interno. Prueba sintética de conflicto con rollback, aislamiento, revisión, retirada y conservación. Pendiente CI, integración con tarjeta y autorización de aplicación según §9.2.10; no modifica producción. Reversión: no llamar al RPC, no borrar datos.

## 26-nov · Verificaciones y límite de cierre

Cuarta evaluación 45884544064: 17/50 procesadas, 14 válidas (Lite), 6 aciertos exactos y de meta (12% del corpus), 8 discordancias, 3 fallos, 33 sin ejecutar, 5 campos no coincidentes con expectativas. NO cumple meta 90%/0; no interpretar como precisión representativa de todos los casos. Arnés mínimo 161/161 (45884545307) y completo (45884544071) de d20203f aprobados. SQL 0008 aislado 45884688374 aprobado, migración NO aplicada. Se añade contrato Zod y adaptador REST para gestionar resultados interpretados, sin conectarlo a pantalla ni a proveedor. Pendientes: completar integración, revisar casos con persona a cargo nula/recurrencia, definir política de uso real, evaluar. Términos oficiales de Gemini vigentes 23-mar-2026 (https://ai.google.dev/gemini-api/terms): nivel gratuito no admite información personal/confidencial/sensible; consentimiento no levanta restricción. No se habilita facturación ni se transmite información familiar. Alternativa sin costo: procesamiento local no generativo, sujeto a autorización de cambio del criterio §6.2/12, o modalidad de proveedor compatible expresamente aprobada. No fusionar ni iniciar formalmente fase 3 con puerta incumplida. Sin nuevos permisos ni datos de producción.

## 26-nov · Prompt 5.0 y diagnóstico de precisión

Propietario pide mantener las metas y evaluar antes de autorizar fase 3; considera pago, NO lo autoriza aún. Artefacto 15147944378 inspeccionado: 14 salidas válidas, errores concretos en casos 1,3,5,7,8,9,12,14 (beneficiario heredado o supuesto, notas clasificadas, propagación de fecha/hora, compras vs Hogar/Crianza). Se extrae prompt versionado 5.0 con nueve ejemplos completos de otra familia ficticia y reglas de prioridad, sin usar expectativas del corpus oficial. Gemini recibe systemInstruction separado de datos; Gemma conserva instrucción de texto. Diagnóstico agrupado de hasta 5 frases por solicitud (10 solicitudes exitosas para 50), exclusivamente sintético, valida IDs y preserva salida bruta junto a normalizada. No equivale a evaluación individual de producción: npm run eval por defecto mantiene tamaño 1; workflow manual permite 1 o 5, push dispara diagnóstico agrupado. No se cambian casos, expectativas ni umbrales, se añade contador conservador bruto. No certificar cero invenciones sin revisar títulos y montos. Sin datos reales, sin activar facturación, sin fusionar fase 2. Reversión: revertir commit. La evaluación de aceptación individual deberá completarse tras disponibilidad suficiente.

## 26-nov · Medición fiable y preparación de presupuesto

Arnés mínimo del prompt 5.0: 166/166 (45891159913); Vercel ec7c30a READY. Se añade distinción explícita entre una respuesta HTTP 429 y el hecho de que todos los modelos ya estén suspendidos, para no contabilizar como intentadas frases que nunca se enviaron. Se registra número real de solicitudes y tokens declarados por Google en respuestas válidas, sin textos ni secretos en la telemetría; las llamadas fallidas pueden consumir tokens y no se estiman como costo cero. Métricas de salida bruta separadas de normalizadas, sin alterar umbrales. La corrida 45891159871 se inició con la revisión ec7c30a, antes de estos cambios, por lo que su artefacto no contiene medición nueva de tokens. No se relanza automáticamente, no se activa facturación. Mantener evaluación individual como aceptación y diagnóstico agrupado como herramienta exploratoria.

## 26-nov · Informe de evaluación 5 y próximos refuerzos

Diagnóstico agrupado v5.0 (ec7c30a): 50/50 respuestas válidas, 41/50 (82%) en persona/ámbito/plazo, 39/50 (78%) en coincidencia estructural completa; 11 casos discrepantes, 8 campos brutos y normalizados discrepantes del oráculo. Run https://github.com/valdivix-coder/norka/actions/runs/45891159871, artefacto 15152500001. Las 50 respuestas provienen de Flash-Lite 3.5: 10 solicitudes válidas de cinco frases, 2 HTTP 503 de Hydrogen, 2 timeouts de Flash 3.8 (14 solicitudes en total), Gemma no utilizado. No equivale a evaluación individual ni certificación de cero invenciones. Arnés mínimo y completo a1ccf16: 168/168, https://github.com/valdivix-coder/norka/actions/runs/45891397156 y https://github.com/valdivix-coder/norka/actions/runs/45891397251.

Análisis de las 11 diferencias: caso 1 beneficiario implícito de cuota escolar; 5/44 clasificación de notas ambiguas (nota sin acción debe quedar sin campos); 7/8 propagación de plazo a otra acción; 18/22 intervalos explícitos de semanas/días codificados como cada_n; 19 mantenimiento de botiquín doméstico, 28/50 útiles escolares clasificados en Compras o Salud en vez de ámbito esperado; 46 mascota Bruno desconocida sustituida por Toby. Los 8 campos discrepantes no son ocho invenciones confirmadas: incluye errores de clasificación y omite asignaciones a acción equivocada cuando el valor está presente en otra acción. Auditoría semántica por elemento y monto/título pendiente. Caso de uso actual además convierte responsabilidad sin persona/ámbito a tarea y elimina hora sin fecha; resolver compatibilidad con §6.2 y esquema sin perder la recurrencia ni la hora original. 

Propuesta siguiente (NO implementada en esta revisión): prompt 6.0 compacto con reglas de precedencia y contraejemplos de desarrollo independientes; evidencia textual por acción en contrato interno experimental, calendario y normalización deterministas, validación semántica y correspondencia uno a uno de acciones en evaluación, revisión de títulos/montos, corpus adicional ciego y evaluación individual oficial intacta. No modificar expectativas ni umbrales. No enviar datos reales al nivel gratuito; eventual facturación requiere aprobación explícita y revisión de condiciones, acceso de menores, consentimiento, minimización y límite de gasto. Mantener la jerarquía de modelos solicitada; para comparación controlada, ensayar cada modelo por separado. Fase 3 no iniciada. Cambio exclusivamente documental.

## 26-nov · Candidato v6 autorizado

Se implementa prompt 6.0 y revisión determinista conservadora (nombres y unidades de recurrencia), auditoría uno a uno de acciones, métricas raw/normalizadas. Documentos en docs/inteligencia/ (maestro, contrato, protocolo, handoff, historial, informe). Se conserva corpus oficial, pruebas y umbrales. No se conecta IA real ni se aplica 0008. Calendario completo, evidencia por acción, auditoría semántica de montos, corpus adicional y evaluación individual pendientes. Evaluación agrupada disparada; verificar CI y actualizar informe. Reversión: revertir commit. Fase 3 no iniciada.

## Preparación de v7 sin modificar la evaluación v6 en curso

Se añade un calendario civil puro, sin reloj ni zona horaria implícitos, para expresiones temporales AISLADAS, con pruebas de bisiestos, fin de mes, cambio de año y rechazo de entradas ambiguas. No está conectado todavía al adaptador v6: resolver alcance por acción y convención de día de semana antes de usar en producción; no recalcular la evaluación v6 con una revisión posterior. Se añade corpus de desarrollo de 50 frases ficticias adicionales (evals/desarrollo-cl-v6.json), con etiquetas de referencia para revisión; las 50 oficiales permanecen intactas. El corpus nuevo no es ciego, no se ejecuta contra Gemini en esta intervención ni sustituye evaluación oficial. Validación de contrato y unicidad en arnés. Evaluación independiente de generalización pendiente, congelar candidato y encargarla por separado.

## Resultado medido · evaluación v6.0 (26-nov-2026)

Revisión evaluada 3030411, ejecución https://github.com/valdivix-coder/norka/actions/runs/45903011378, artefacto 15157160206. Diagnóstico agrupado de 5 frases por solicitud: 50/50 válidas, 48/50 (96%) precisión principal y estructural, tanto bruta como normalizada; 2 casos discordantes, 0 fallos por caso, 0 sin ejecutar. Mejora frente a v5 agrupada: +14 puntos porcentuales principal (82→96), +18 estructural (78→96). Todas las salidas válidas de ambas corridas provienen de Flash-Lite 3.5; el ensayo no es repetición controlada ni evaluación individual. No hubo ajustes de posprocesamiento en esta corrida: la mejora observada está en la salida del modelo. Se conserva el corpus oficial, blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6.

Errores restantes (verificados en salida bruta y normalizada): caso 8, “El sábado a las nueve llevar al Toby al veterinario y limpiar el patio de la casa”: plazo 2026-11-28 copiado a la limpieza pese a que la segunda acción independiente no lo tiene según el oráculo. Caso 24, “Que Pablo compre la comida del Toby mañana”: Compras en lugar de Mascotas; propuesta, beneficiario, destinatario y fecha correctos. El contador anterior marca 1 campo discrepante porque no distingue fechas compartidas entre acciones; el auditor nuevo detecta los dos. La primera discrepancia es una atribución temporal no respaldada según la convención de evaluación; la segunda es clasificación, no invención de un hecho. El test de aceptación falla y no se certifica cero invenciones. Revisión de los 50 títulos: se conserva el monto explícito de 15000 pesos (caso 36) y no se observan otros montos añadidos en los títulos; no equivale a certificación integral ni a una auditoría independiente. No se han evaluado negación, autocorrección ni homónimos en una corrida nueva.

13 solicitudes a proveedor: 10 válidas Lite y tres fallidas (Hydrogen 429; Flash 503 y timeout 45s). Lite: 29.010 tokens entrada, 5.506 salida, razonamiento reportado 0 (solo respuestas válidas), latencias de las diez respuestas agrupadas 1,314–2,629 s, mediana 1,557 s. No extrapolar a latencia individual ni costo total; llamadas fallidas sin medición. No se activó facturación. Gemma no fue utilizado. Arnés mínimo de la revisión 3030411 aprobado, 175/175, run 45903011433. Calendario civil y 50 casos de desarrollo en 6bda445 son posteriores a la revisión evaluada y no influyen en el 96%; validar CI por separado. 

Prioridad v7: diseñar alcance temporal por segmento, no por frase global; evidencia literal delimitada por acción (contrato interno opcional, traducción a §6.2); resolver calendario solo cuando se conoce la expresión exacta y el alcance; priorizar finalidad especializada de compra para mascotas sobre Compras, salvo pago/vencimiento; usar contraejemplos nuevos sin copiar el examen. Compactar instrucciones (v6 consume ~2900 tokens de entrada por lote de cinco); comparar v6-v7 con mismo modelo y configuración. No sumar nuevas llamadas sin hipótesis; examen individual obligatorio con cuotas suficientes. Privacidad, consentimiento, esquema para recurrencia sin beneficiario y multiresultado siguen pendientes de integración. Fase 3 no iniciada; no fusionar.


## Retoma · verificación de V6 y preparación de V7 (26-nov-2026)

Se contrastaron los registros originales de GitHub Actions: revisión 3030411, diagnóstico agrupado 45903011378, 50/50 válidas, 48/50 principal y estructural, 2 discrepancias por acción tanto brutas como normalizadas, aserción de cero discrepancias inventadas fallida (1 según contador previo). No certificar aceptación. Revisión posterior 6bda445: arnés 180/180 (45903154726) y recorrido completo aprobado (45903154594); revisión documental 9d9b63c: arnés 180/180, 21 archivos de prueba (45903297968). El calendario y corpus nuevo no se probaron contra Gemini; no confundir arnés con generalización.

Se congela V6 operativa en 3030411 como referencia de comparación y 9d9b63c como paquete documental de partida. Próxima tarea: entregar el encargo V7 al especialista en prompts, revisar su propuesta y solo entonces integrar un candidato versionado que preserve V6. No se ejecutaron solicitudes nuevas, no se cambiaron expectativas ni producción. Sin facturación, datos familiares, migraciones ni fusión. El propietario ya autorizó iterar dentro de fase 2; no requiere intervención técnica ahora. Reversión de este registro: revertir el commit documental.


## V7.0 · Auditoría independiente — punto de parada

Paquete de cinco documentos recibido en 78a37c6, V6 y corpus oficial intactos. Pruebas reproducidas en CI aislado: https://github.com/valdivix-coder/norka/actions/runs/45913820767 (69/69, 72/72, 20/22 mutaciones detectadas, oficial/desarrollo 50/50, contrato 50/50). Contraejemplo adicional confirmado en rojo: «mañana a las 09:30» produce 09:00, clase inequívoca. PUNTO DE PARADA: no integrar ni llamar a Gemini. Ver docs/inteligencia/AUDITORIA-RECEPCION-V7.md para hallazgos, decisiones y reversión. Esperar respuesta del propietario para corregir prototipo sin editar originales. V6 sigue operativa, fase 2 abierta.


## V7.0 corregida y V7.1 del encargo · integración experimental

El propietario aprobó corregir la copia sin alterar cinco originales ni V6. Auditoría aislada https://github.com/valdivix-coder/norka/actions/runs/45916109626 aprobada: 69/69, 72/72, 20/22, 50/50 oficial y desarrollo, 50/50 contrato, 12 grupos independientes y horario 09:30 correcto. Se incorpora candidato exclusivamente sintético con selector V6 por defecto, contrato interno y tres capas; no se activa proveedor familiar ni se llama a Gemini en esta revisión. Arnés mínimo/completo pendientes de confirmar. No congelar candidato hasta ambos verdes. Los límites de inferencia semántica y privacidad real siguen pendientes. Reversión: revertir commit de integración, o usar selector 6.0; no hay migración.


## V7.1 y V7.2 · candidato congelado y evaluación individual solicitada

Candidato 7.0 corregido, revisión c5c8378a: arnés mínimo https://github.com/valdivix-coder/norka/actions/runs/45916370142 y completo https://github.com/valdivix-coder/norka/actions/runs/45916370070 aprobados. Horarios HH:MM, meridiano, horas alternativas y JSON bruto preservado. V6 predeterminada y corpus oficial intactos. Congelación SHA-256 en docs/inteligencia/CONGELACION-V7.json; no cambiar candidato durante A/B. Arnés A/B f3061539: 195/195 (23 archivos), cinco pruebas simuladas aprobadas: alternancia, ritmo, 429, 503, regresión y fallo de esquema: https://github.com/valdivix-coder/norka/actions/runs/45916508438. Evaluación individual solicitada con modelo fijo Lite, semilla 20261126, separación mínima 4.5 s, sin respaldos. NO VERIFICADO: cuota vigente, exactitud V7, generalización, auditoría manual, costo real y cobertura. No declarar cero invenciones. Se conservan decisiones D-xx de manera versionada y pendientes de aprobación específica para uso real; no todas tienen controles de configuración independientes. D-03 sin tipo en examen; clasificación dudosa se abstiene, posible regresión que deberá probarse. Sin datos reales, facturación, migraciones ni fusión; reversión mediante selector 6.0. No iniciar lote si la evaluación individual se detiene.


A/B individual V7 detenido en caso 6 (run 45916614102): 6/50 válidas por brazo, 44 no ejecutadas por brazo; V6 4/6 bruta y 5/6 normalizada, V7 3/6 bruta y 5/6 normalizada. Regresión bruta de fecha corregida por validador; invención de beneficiario en caso 3 en ambas brutas, corregida en ambas normalizadas. Mantener V6 por defecto y esperar autorización para candidato V7.1. Evidencia y auditoría parcial en docs/inteligencia/INFORME-EVALUACION-V7.md. Sin nuevas llamadas ni modificaciones del candidato, sin cierre de fase 2.


## Traspaso autorizado · nueva iteración 7.1

El propietario aprueba optimizar el candidato a partir del A/B parcial y encarga la ejecución a un modelo de razonamiento avanzado. Fuente de verdad para la tarea siguiente: docs/inteligencia/ENCARGO-OPTIMIZACION-V7.1.md (A–F). Handoff actualizado; ZIP sintético 15162493127 verificado y resultados contrastados. V6 y V7.0 congeladas, V6 por defecto. No se ha escrito código nuevo de 7.1 ni realizado llamadas adicionales en este traspaso. Estado previo V7.0: 3 etapas completas, 6/50 pares de evaluación y auditoría parcial; no aprobado. El nuevo encargo A–F está definido, ejecución pendiente (0/6). El modelo receptor debe documentar resultado y próximo paso en TRASPASO-V7.1.md. Reversión del traspaso: revertir commit documental; no afecta producción, datos, contrato ni main.


## V7.2 · ejecución autorizada

D-19: repetir una vez ambos brazos ante regresión ordinaria; detener y conservar primera muestra y diagnóstico, incluso si no se reproduce. No se repite ante alerta de invención o empeoramiento del validador. D-03: tipos explícitos opcionales únicamente en contexto de desarrollo sintético separado; examen oficial y payload V6 intactos. D-04: mismo día sin «próximo» o fecha explícita → fecha null y baja, conservar hora inequívoca. Próximo explícito +7. V7.2 en archivos nuevos, V6 predeterminada, V7.0 y V7.1 congeladas. Beneficiario contextual: recuperar vínculo escolar o financiero de persona nombrada sin inferir por catálogo. Ocho pruebas nuevas; primera revisión 6368e211 detectó fallo D04, corregido en 979e8ef3 sin modificar intención. Arnés 241/241, 26 archivos, run 45928130490 aprobado; arnés completo run 45928130458 pendiente al registrar. Se solicita diagnóstico dirigido de 12 casos (10 nuevos + 2 de resistencia previos), no aceptación. NO VERIFICADO: precisión real 7.2, cuota, generalización, tipos D03 con proveedor. No congelar ni solicitar examen oficial hasta comprobar desarrollo, ambos arneses y huellas; parar ante alerta o fallo según criterios. Reversión: seleccionar 6.0; no hay cambios de producción, migración, facturación, secretos ni main.


## V7.2 · Resultado de desarrollo y propuesta de laboratorio sintético

Run 45928250323 completó 12/12 pares: V6 8/12 bruta y normalizada; V7.2 9/12 bruta y 10/12 normalizada. Regresión El hogar sin ancla en compra genérica (38); error compartido en 29. D04 recupera fecha null/hora 09:30, pero planInterpretacion descarta la hora sin fecha. Entrada +10,11%, mediana +18,6%, salida +66,0%, Por revisar 33,3% vs 21,1%. No congelar para aceptación ni lanzar más solicitudes hasta resolver/autorizar siguiente paso. Arnés completo 45928130458 aprobado; ZIP original verificado. Ver docs/inteligencia/INFORME-EVALUACION-V7.2.md para detalle y propuesta de laboratorio. V6 referencia; IA de datos reales sigue deshabilitada. Sin main ni cambios técnicos.


## Traspaso V7.3 + laboratorio sintético

El propietario solicita que un modelo avanzado optimice la siguiente candidata primero y construya después el laboratorio. Encargo detallado: docs/inteligencia/ENCARGO-V7.3-LABORATORIO.md; handoff actualizado. Base 594c98a. Primera entrega A–E y segunda L1–L5, ejecución 0/5 cada una. Sin código nuevo ni llamadas a Gemini en este traspaso. V7.2 desarrollo 12/12 pares, 83,3% vs 66,7% V6 normalizada; no aceptación por regresión de atribución hogar. Laboratorio solo replay sintético, aislado, sin BD ni proveedor, privado o local, deshabilitado por defecto. No utilizar para eludir puntos de parada ni habilitar IA familiar. Reversión: revertir commit documental. Retomar desde A con evidencia y gates originales.


## Auditoría independiente V7.3

Contraste de artefactos originales y reejecución sin proveedor en 4d7efe9, run 45998802842: 260/260 arnés, 2/2 controles independientes, 61 salidas replay reproducen 55/61 aciertos estrictos con V7.3; 8/8 anclas diagnósticas coinciden. Desarrollo 21/22 vs 13/22 V6 y 14/22 V7.2. Aceptación detenida 3/50 por alerta control, además error candidato de hogar en pago no doméstico. Se recomienda V7.4 dirigido antes de repetir, decisión D21 y autorización laboratorio de replay separado; no reanudar Gemini ni construir interfaz hasta respuesta. Informe docs/inteligencia/AUDITORIA-INDEPENDIENTE-V7.3.md. 212 archivos técnicos anteriores intactos; sin cambios de candidata, producción, datos, main o umbrales.


## V7.4 y laboratorio independiente autorizados
D21 implementada y probada; V7.4 desarrollo run 46034647175: 11/12 (91,7%), frente a V6 10/12 y 7.3 9/12. 36 STOP; caso 6 omite pago, clase de resistencia pendiente y no iniciar examen oficial. Replay independiente 46035205237: 95/105 ambos validadores, cero empeorados. Arnés 266/266, completo aprobado. Informe docs/inteligencia/INFORME-EVALUACION-V7.4.md. Laboratorio local HTML, 83 capturas y 188 respuestas verificadas en 46034931052; actualización 7.4 a 95/224 en verificación. Guía LABORATORIO-IA.md y validación LABORATORIO-IA-VALIDACION.md. No main, datos reales, proveedor nuevo, BD ni facturación. V6 referencia sintética; IA familiar deshabilitada. No certificar 7.4; siguiente corrección de segmentación y criterios de omisión. Reversión archivos nuevos y selector 6.0.


## Laboratorio ampliado V7.4 · verificación final
Run 46035429311 aprobado en a153566: 95 capturas, 224 respuestas reales, cinco fuentes de desarrollo, exportación 1/1 y navegador aprobado (capas, selección V7.4, revisión local, 360/390/1280, claro/oscuro, 0 solicitudes externas). Artefacto 15216317095, SHA-256 HTML ec1eef23c8c5c48188402e6d54f99e84975526d4eb02546f2ffee6562f73cfef, descargado y verificado. No se publica ruta ni se habilita IA real. L1–L3 100%, L4/L5 75% estimados: 90% de entrega local; iPhone Safari, lector de pantalla, texto 200%, preview privada y fidelidad visual completa NO VERIFICADO. V7.4 4/5 etapas ejecutadas (80%), aceptación no iniciada por omisión de una acción de pago. Total orientativo 85% de ambas entregas con igual peso. Repositorio preservado, 234 archivos técnicos anteriores intactos, main sin cambio.


## V7.5 · cobertura de acciones y recuperación manual
Candidata 0724bfe, ajuste de lista de corpus ca1f72b, solicitud 2a630c6. Arnés 273/273 en 29 archivos, 7 nuevas pruebas, run 46037121770 aprobado; 46037388824 aprobado posterior a laboratorio. Evaluación real de desarrollo run 46037265864 iniciada, NO VERIFICADO: resultado, cobertura, cuota restante. No aceptación ni nuevas llamadas hasta evidencia y puertas de resistencia. V7.5 cambia prompt, reutiliza exactamente validador 7.4, añade métricas por cantidad de acciones y gate explícito de omisión/exceso; no modifica versiones previas. Laboratorio run 46037389083 aprobado: 95 capturas, 224 respuestas, cinco fuentes, cobertura por capa, referencia sintética, recuperación manual reversible sin cambiar respuesta ni puntuación, sin red. Artefacto 15219660612, ZIP SHA256 2f1506961c442b61523f17ceb2b1b1121793309c5c62f0a6c0c602cfe6e6ba5c, HTML 57b7d62f6533c3651548f225fab79445d60cb02bce696888c09694cb575f35ae. Sin datos reales, ruta pública, cambio de contrato o main. Se compararon 257 archivos técnicos previos: solo cinco archivos del laboratorio autorizados cambiaron; candidatos anteriores y corpus intactos. Reversión de laboratorio a 51169d6, selección de IA 6.0 por defecto. Pendiente prueba iPhone Safari, lector de pantalla, preview privada y futura integración segura real.


## Resultado V7.5
Run 46037265864 completo: V6 6/10, V7.4 7/10, V7.5 10/10 en desarrollo; 20/20 acciones V7.5, sin déficit/exceso; V6 24 y V7.4 21. 31 solicitudes, 30 válidas STOP y un 503 recuperado, una medición faltante; no certificar aceptación ni consumo total. Arnés 273/273, completo aprobado. Informe docs/inteligencia/INFORME-EVALUACION-V7.5.md. Próximo: resistencia dirigida y examen individual solo con criterios y cuota; no se inicia aquí. Laboratorio 95/224 con recuperación local aprobada, actualización 105/254 en prueba. V6 predeterminada, producción/main/corpus intactos.


## Plan transversal de inteligencia familiar por voz
Nuevo plan docs/inteligencia/PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md: 6 niveles, 30 hitos verificables, pesos 15/20/20/20/15/10. Base 1/30 hitos, 3% ponderado del nuevo objetivo (no avance total app); V7.5 80% y laboratorio previo 90% estimado. Primera parte: resistencia iniciada 20de483, run 46039721333, pendiente de resultado. Laboratorio ampliado 105/254 validado en 46037861623; artefacto 15217737998. Auditoría sobre 367 acciones: 13 con cambios de campos/tipo/título al aplicar, 5 horas y 2 recurrencias no preservadas; 93 por revisar. Propuesta de arquitectura tipada, revisión antes de ejecución y expansión por fase funcional. §6.2 hoy guarda y crea antes de editar; requiere decisión explícita para cambiar a guardar original/revisar/confirmar acciones. Fase 3 0/11, preparación permitida, ejecución solo con puerta y aprobación escrita. Sin cambios a contrato, BD, proveedor, presupuesto ni main. No se inicia aceptación oficial en esta etapa.


Auditoría reproducible sin proveedor: `node --test scripts/auditar-aplicabilidad.test.mjs` (5/5 controles locales) y `node scripts/auditar-aplicabilidad.mjs /ruta/laboratorio-norka.html` sobre artefacto 15217737998. Resultado: 105 capturas, 254 respuestas, 367/367 acciones pareadas, 13 cambios, 93 por revisar. Script solo reporta cantidades, campos e identificadores de casos sintéticos; no imprime títulos/texto ni usa red. No se suma a los 273 tests del arnés, son 5 controles adicionales. No certifica equivalencia semántica o ejecución real.


## Resistencia V7.5 y preparación revisión
Run 46039721333 completo: V6 10/12, V7.4 12/12, V7.5 11/12; 20/20 acciones candidata, cero déficit/exceso, 36 STOP. Caso 10 regresión de ámbito (pago veterinario Mascotas vs Pagos y finanzas). Punto de parada: no oficial ni nuevas llamadas. Informe docs/inteligencia/INFORME-CONSOLIDACION-V7.5.md. Reparación runner del auditor (vitest, mismas pruebas) y prototipo puro de revisión en laboratorio, conserva reconocido y propuesta sin escrituras; pruebas CI pendientes. Avance formal L1 1/5, 3% ponderado; L2 trabajo parcial. V6 predeterminada, fase 3 0/11. No datos reales ni cambios contrato, main o BD.


## Autorización de clasificación financiera y revisión universal
Propietario aprueba ambas líneas. V7.6 experimental: solicitud V7.5 idéntica, validador adicional de pago literal con catálogo estándar y abstención conservadora. Motor de revisión local puro, edición y confirmación por lote sin escrituras. L2 hito 1 completado por aprobación del flujo de diseño; L2 restantes pendientes de prueba. Arnés anterior 285/285 confirmado. Replay V7.6 sobre 173 internas y arnés nuevo en verificación. No aceptación, no IA real, no fase 3. Ver docs/inteligencia/PLAN-V7.6-REVISION-UNIVERSAL.md.


## Cierre parcial V7.6 y revisión universal
Replay financiero 46042512690 aprobado: 156/173 vs 155/173, corrige caso 10 de resistencia, cero empeorados, misma solicitud V7.5 (no mejora bruta demostrada). Arnés 301/301 run 46042511640. Replay revisión 46042608442 aprobado: 367/367 reconocidas preservadas, 274 listas/93 pendientes, 202 lotes locales, 274 confirmadas y deshechas, sin efectos. Arnés 46042608295 falló por any en test nuevo, corregido tipo explícito; reejecución pendiente. L1 1/5 L2 2/5: 3/30 hitos, 11% ponderado (+8 pp); motor sin interfaz todavía. Informe docs/inteligencia/INFORME-V7.6-REVISION-UNIVERSAL.md. No aceptación ni fase 3, no llamadas nuevas ni cambios de versiones previas, BD, main o contrato. Próximo: editor del laboratorio y contraste financiero bruto/temporal antes de oficial.


## Revisión universal navegable y piloto de dos usuarios · 27-nov-2026
Cierre: c3657dc integra motor TypeScript real en HTML autónomo; d317e54 bloquea confirmación y cambio de captura durante edición y comprueba selección parcial de dos de tres acciones, deshacer y datos pendientes. Arnés 301/301 run 46070603308 aprobado; exportación y navegador 46070603304 aprobados (6 fuentes de desarrollo, 105 capturas, 254 respuestas, 360/390/1280 claro/oscuro, sin solicitudes HTTP/HTTPS ni errores JS). Artefacto 15232343591 ZIP SHA256 9b5e93ea24e190074bee3428555af895aebdeaf2d853659ee98faaea305d3050; HTML SHA256 36e32e907138a09cfd8a92fd473810a56d12845e57e2093761a41dcaaf509a36. Descarga y huellas comprobadas. Navegador completo anterior 46070468217 aprobado; posterior 46070603317 pendiente. Conserva todas las versiones y corpus; 286 archivos técnicos de referencia comparados, modificados exclusivamente .github/workflows/laboratorio-sintetico.yml, evals/laboratorio.eval.ts, src/laboratorio/laboratorio.css, src/laboratorio/laboratorio.js, src/laboratorio/plantilla.html, tests/navegador/laboratorio.py. Main 75f8600545dc6a7bc5a920a840146f33b880b21c intacta. Sin Gemini adicional, rutas públicas, datos reales, cambios BD ni contrato. Nivel 2 hito 3 aprobado (editor de todos campos, selección, confirmación local, undo, recorrido Chromium; recuperación manual permanece en panel comparativo separado): L1 1/5, L2 3/5, L3-L6 0/5, 4/30 hitos y 15% ponderado (+4 pp respecto de 11%). Hito L2.4 pendiente de voz, teléfono y accesibilidad completa; piloto privado por verificar. Guía docs/inteligencia/PILOTO-SINTETICO-DOS-USUARIOS.md; próximo contraste independiente de finanzas/tiempo y diseño de comandos de fase 3 (no implementación). Modelo avanzado aconsejado para auditoría previa a congelación, no para cambiar corpus ni reglas. NO VERIFICADO: Safari iOS, zoom 200%, lector de pantalla, uso humano, voz integrada, privacidad/ejecución real, examen oficial, cuota. Detalle en docs/inteligencia/INFORME-REVISION-UNIVERSAL-PILOTO.md. Reversión: revertir los seis archivos del laboratorio a be093a6; no alterar datos ni fase.


## Preparación de auditoría avanzada y catálogo de operaciones
Paquete docs/inteligencia/auditoria-universal-2026-11-27/ con encargo, manifiesto, catálogo de diseño 26 operaciones (ninguna habilitada para IA), puertas/entregables y pilotaje separado. Modelo avanzado trabaja rama independiente desde bdccc7c, no cambia corpus ni ejecuta Gemini. Auditoría pendiente. App familiar sin ruta Laboratorio; usar HTML autónomo verificado y entorno familiar ficticio solo si acceso comprobado. No fase 3, no cambio de contrato, BD, main, versión o presupuesto. L1 1/5, L2 3/5, 4/30 hitos, 15% ponderado; preparación no cuenta como nuevo hito. Navegador 46070603317 y arnés 46070783265 aprobados. Dos pruebas de integridad de catálogo añadidas; resultado pendiente. Próximo: piloto humano, auditoría y puerta de fase 2.


## Cierre preparación de auditoría universal · 27-nov-2026
Paquete docs/inteligencia/auditoria-universal-2026-11-27/ (6 archivos) creado en 1dda9d2, precisión de revisión/privacidad en 95d2687. Base de código a auditar bdccc7c, modelo avanzado trabaja en rama independiente desde 1dda9d2, leer actualización de paquete en fase-2. Catálogo diseño 26 operaciones: 5 manuales existentes en código, 4 borradores sintéticos, 15 futuras y 2 reservadas al tratamiento local; ninguna habilitada para IA. Dos controles de integridad aprobados: arnés 303/303, 34 archivos, run 46074550110. Navegador completo pendiente 46074550120; anterior 46070603317 aprobado. 286 archivos técnicos previos comparados, 0 modificados. Main 75f8600545dc6a7bc5a920a840146f33b880b21c intacta. Laboratorio descargado de nuevo y ZIP/HTML verificados (15232343591); ninguna ruta integrada, acceso de Belén y revisión desplegada NO VERIFICADO. Web Speech puede procesar voz fuera del dispositivo: solo frases ficticias. No nueva generación Gemini, no datos reales, no cambios de código de producto, contrato ni BD. L1 1/5, L2 3/5, 4/30 hitos, 15% ponderado; preparación de catálogo/encargo no cumple nuevo hito, fase 3 0/11. Próximo: recibir auditoría independiente y resultados humanos; definir corrección financiera bruta/temporal y acceso protegido solo con autorización. Informe: docs/inteligencia/INFORME-PREPARACION-AUDITORIA-UNIVERSAL.md. Reversión: retirar paquete y test nuevo, sin efecto en app.


## 22-dic-2026 UTC · Recuperación 0025 · segundo intento por iniciar

Dictamen incorporado por avance rápido hasta 41f8487. Huellas de migración y consulta de estado idénticas a las aprobadas. Segundo intento autorizado por el auditor, condicionado a LIMPIO y cinco true. Se registra antes de la llamada para conservar trazabilidad ante reinicio.
