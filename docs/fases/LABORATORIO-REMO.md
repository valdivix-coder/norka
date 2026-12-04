# Laboratorio de Remo · prueba real en familia con órdenes inventadas

3-dic-2026 · Para decisión de la propietaria. Solo documento. Amplía [RUTA-PRUEBA-REAL](RUTA-PRUEBA-REAL.md), §2 ter.

## 1. Lo que pidió la propietaria

- Que prueben dos personas: la propietaria y **Belén**, que ya tiene acceso a la app y no conoce la construcción interna.
- Probar **dentro de la familia real** que creó Belén y que la propietaria integra, con órdenes **inventadas** parecidas a las de todos los días.
- Elegir la familia al entrar al laboratorio.
- Un **mini tutorial** al entrar.
- Que todo lo que se haga se envíe a un **centro de sistematización de errores**, que la IA **mejore** con esos datos y que haya un **indicador visible** de avance, fidelidad y confiabilidad.
- Que se sienta como una experiencia de vanguardia.

## 2. Evaluación del ejecutor

| Idea | Valor | Riesgo o matiz | Cómo se resuelve |
|---|---|---|---|
| Probar con Belén | Muy alto: evaluadora sin sesgo de constructora | Necesita consentimiento propio y entender la tarea | Consentimiento en la app (ya existe) y tutorial |
| Familia real, órdenes inventadas | Alto: catálogo real (nombres, roles, casas), uso natural | **(a)** Al confirmar se crearían tareas reales y se ensuciaría la familia. **(b)** Los nombres reales de la familia, incluidos los de niños, irían a Gemini en el plan gratuito, que puede usar lo que recibe | **(a)** En modo laboratorio, confirmar **no crea tareas reales**: solo se registra la evaluación. **(b) Seudonimización en el servidor:** antes de llamar a Gemini, cada nombre del catálogo y del texto se cambia por una clave (P1, P2…) y se restaura en la respuesta. **Ningún nombre real sale del servidor** |
| Elegir familia | Necesario para quien está en varias | — | Selector con las familias en que la persona participa |
| Mini tutorial | Alto: sin él, Belén no sabe qué evaluar | Si es largo, nadie lo lee | 3 pantallas, con opción de saltar, que se pueden volver a abrir |
| Centro de errores | Alto: convierte el uso en aprendizaje | — | Clasificación automática de cada diferencia por habilidad y por origen |
| «Que la IA mejore sola» | — | **Honestidad:** Gemini no aprende de nuestros datos (no hay entrenamiento propio con presupuesto cero), y cambiar el comportamiento sin control podría empeorarlo | **Mejora asistida y medida:** el centro agrupa los errores repetidos; el ejecutor propone **un** cambio por ciclo (instrucciones o ejemplos); la versión nueva solo entra si mejora los tres números sin errores graves; el panel muestra el antes y el después |
| Indicador visible | Alto: motiva y orienta | Que se lea como verdad absoluta | Se muestra con tamaño de muestra («últimas 30 capturas») y por evaluador |

## 3. Objetivos

- **O1 · Uso real seguro:** familia real, voz y teléfono reales, sin ensuciar datos y sin que ningún nombre real llegue al proveedor.
- **O2 · Medición humana:** dos evaluadores, uno ajeno a la construcción; indicadores y nivel de comprensión real 0–5 (RUTA §2 ter).
- **O3 · Aprendizaje sistemático:** centro de errores → un cambio por ciclo → comparación → adopción solo si mejora.
- **O4 · Experiencia de vanguardia:** entrar, entender y evaluar en segundos; un toque para evaluar; el progreso de Remo a la vista.
- **O5 · Confianza:** consentimiento, acceso solo para invitados, sin secretos en el navegador, original siempre conservado.

## 4. Ruta (una tarea por entrega, cada una con evidencia)

| Paso | Qué | Evidencia de cierre |
|---|---|---|
| L-1 | **Remo en el servidor:** intérprete conectado, con **seudonimización** y acceso solo para cuentas invitadas | Pruebas: la solicitud a Gemini no contiene ningún nombre del catálogo; la respuesta restaura los nombres; una cuenta no invitada no tiene acceso |
| L-2 | **Entrada al laboratorio:** botón «Laboratorio de Remo» solo para invitados, selector de familia y tutorial de 3 pantallas | Recorrido en la vista previa con capturas de pantalla, accesibilidad (lector, texto 200 %, 360 px) y textos sin palabras prohibidas |
| L-3 | **Captura y hoja de revisión:** texto y voz con transcripción visible; varias tareas por frase con «Para…», quién la hace, fecha, monto y ámbito; editar y descartar; confirmación **simulada** (no crea tareas) | Prueba E2E con frases inventadas; 0 tareas reales creadas |
| L-4 | **Evaluación y registro:** diferencias automáticas, «¿Entendió bien?», «Faltó algo». Requiere una tabla nueva | Migración probada en base aislada; **se aplica solo con autorización expresa** |
| L-5 | **Centro de errores y panel:** clasificación por habilidad y origen; fidelidad, errores graves, esfuerzo, velocidad y nivel 0–5, por versión y por evaluador | Panel visible en el laboratorio, con cifras verificables contra el registro |
| L-6 | **Piloto de una semana:** 30 o más capturas por evaluador; informe; primer ciclo de mejora con el método corto | Nivel real publicado y primera comparación de versiones |

Ya está hecho: «Para…» en el resultado de la captura (L2-R1).

## 5. Decisiones que se piden a la propietaria

1. **Aprobar esta ruta** (reemplaza los pasos de RUTA-PRUEBA-REAL §2).
2. **Privacidad:** seudonimización (recomendada), una familia de prueba con nombres inventados, o enviar los nombres reales.
3. **Confirmación en el laboratorio:** simulada (recomendada) o crear tareas reales.
4. **Correo exacto de Belén**, para darle acceso como invitada. El ejecutor no lo adivina.

## 6. Decisiones de la propietaria (3-dic-2026, 10:52)

Texto literal: «Sí, apruebo las recomendaciones en las 3 preguntas». Queda aprobado:
1. **La ruta L-1 a L-6.**
2. **Seudonimización:** los nombres se cambian por claves en el servidor.
3. **Confirmación simulada** en el laboratorio.
4. **Segunda evaluadora:** Belén. Su correo se usa solo en la variable de entorno del servidor `LABORATORIO_INVITADOS`; no se guarda en el repositorio.

También pidió que al entrar se pueda elegir la familia desde la que se trabaja y que los nombres de esa familia se cambien por claves según lo decidido.

## 7. Avance

- **L-1 (3-dic):** `src/core/usecases/seudonimizar.ts`, `src/core/usecases/laboratorio-remo.ts` y `src/data/laboratorio-gemini.ts` (prompt 7.5, solo en el servidor). Seis pruebas en `tests/arnes/laboratorio-remo.test.ts`, entre ellas que la solicitud HTTP a Gemini no contiene ningún nombre del catálogo, que los nombres se restauran en la respuesta y que una cuenta no invitada no llega al intérprete. Arnés 311/311. Hallazgo: las instrucciones fijas del prompt traen ejemplos con nombres inventados (por ejemplo, «Iván»). Por eso las claves se eligen de una reserva que no aparece en el prompt. **Límite:** solo se protegen los nombres del catálogo; otro nombre real escrito en la frase no se detecta, y el tutorial pedirá no usarlos. **Vuelta atrás:** revertir el commit de L-1.
- **L-2 (3-dic):** ruta `/laboratorio`, solo para cuentas invitadas: las demás reciben «no encontrado» y no ven el botón. Tutorial de 3 pasos que se puede saltar y volver a abrir, y selector con las familias de la cuenta. Ruta `/laboratorio/[familiaId]` que comprueba la invitación y la pertenencia a la familia; la captura llega en L-3. Acceso desde la página de cuenta (botón «Entrar al laboratorio», solo para invitados). La lista de invitados vive en la variable de entorno `LABORATORIO_INVITADOS` (propietaria y Belén). El arnés detectó la expresión prohibida «como siempre» (§6.19) en el primer texto del tutorial, que se cambió por «con tus palabras». Arnés 314/314. **Pendiente de la marca:** la app pasa a llamarse «Remo»; el cambio de nombre, isotipo y logotipo espera la guía gráfica nueva (colores y diseño se mantienen). **Vuelta atrás:** revertir el commit de L-2.
- **L-3 (3-dic):** pantalla de captura en `/laboratorio/[familiaId]`: se escribe una frase inventada (hasta 600 caracteres), la acción de servidor `interpretarLaboratorioAccion` comprueba sesión, invitación y pertenencia, arma el catálogo de la familia (personas, integrantes, ámbitos), seudonimiza y consulta a Gemini (prompt 7.5). La respuesta se valida con el contrato de interpretación y se muestra una tarjeta por cosa entendida: tipo, para quién, quién la hace, ámbito, cuándo y recurrencia; «Por revisar» si la confianza es baja. Confirmar es **simulado** (no crea tareas) y se puede descartar. No se guarda la frase ni la respuesta; el registro llega en L-4. Rediseño de la entrada y del tutorial con las piezas y tokens de la app (logotipo del tema, tarjetas, barra de pasos, selector de familia). Pruebas nuevas: `tests/arnes/laboratorio-captura.test.ts` (7). Arnés 321/321. **Límites:** sin dictado por voz ni edición del título (llegan con L-4); sin `GEMINI_API_KEY` en Vercel la pantalla responde «aún no tiene la clave»; el monto no es un campo propio (va en el título). NO VERIFICADO: respuesta real de Gemini en la vista previa, a falta de la clave. **Vuelta atrás:** revertir el commit de L-3.
- **L-3b (3-dic):** `GEMINI_API_KEY` guardada por la propietaria en Vercel (vista previa, sensible). Ajustes de interfaz pedidos por la propietaria: tarjeta del tutorial con alto fijo y acciones abajo (los botones ya no saltan entre pasos; «Saltar» reserva su lugar en el último paso) y botones de avanzar en lima (`--acento` con `--sobre-acento`), provisional hasta la guía gráfica nueva. **Hallazgo:** hay dos copias de `GEMINI_API_KEY`, una con rama `fase-2` y otra sin rama (todas las ramas de vista previa); se pidió quitar la segunda. **Vuelta atrás:** revertir el commit de L-3b.
- **L-3c (3-dic, 15:41):** primer uso real desde la vista previa. La clave funcionó, pero Gemini respondió **HTTP 503** (servicio no disponible) tres veces seguidas con el modelo `gemini-3.8-flash` (registros de Vercel, 18:41 UTC); el usuario vio «No se pudo consultar a Remo». **Causa:** saturación del servicio de Google, no un error de la clave ni del código; la responsabilidad de la falta de respuesta es del proveedor y la de no tolerarla era nuestra, porque el cliente 7.5 no reintenta ni cambia de modelo. **Corrección:** en el laboratorio, un 503, 429, 5xx o tiempo agotado se reintenta una vez tras 1,5 s y luego se prueba el siguiente modelo permitido (Gemma queda fuera), con tope de 4 intentos y 60 s por acción; un error de clave o de petición (400/401/403/404) corta de inmediato. Cada intento lleva el corpus ya seudonimizado (la prueba de privacidad sigue en verde). El prompt 7.5 no cambió. La respuesta muestra qué modelo respondió, dato que L-4 guardará para comparar. Mensaje nuevo «Google está con mucha demanda…» cuando todos fallan. Pruebas nuevas: `laboratorio-respaldo.test.ts` (7). **Límite:** otro modelo puede responder distinto; por eso se muestra y se registrará. NO VERIFICADO: respuesta real de Gemini con la clave (aún no hubo una exitosa). **Vuelta atrás:** revertir el commit de L-3c.
- **L-3d (3-dic, 15:55):** el 503 siguió. Diagnóstico en CI con la clave de GitHub (run 47179220635, una frase ficticia por modelo): `gemini-4-hydrogen` 503, `gemini-3.8-flash` 503, `gemma-4-26b-a4b-it` 503 y **`gemini-3.5-flash-lite` válida** (6,5 s). **Error nuestro en L-3c:** el respaldo hacía dos intentos por modelo con tope de 4, así que agotaba los intentos en los dos primeros modelos saturados y nunca llegaba al único disponible. **Corrección:** una vuelta probando cada modelo una vez y, si todos fallan por saturación, espera de 1,5 s y segunda vuelta (tope 6). Gemma sigue fuera: el prompt 7.5 no la admite y además hoy respondió 503. Propuesta de la propietaria de usar la API de Anthropic: queda **pendiente de su decisión**, porque contradice la regla «solo Gemini, presupuesto adicional cero» y la suscripción a Claude no incluye cuota de API. **Vuelta atrás:** revertir el commit de L-3d.
- **L-3e (3-dic, 16:25):** primera interpretación exitosa en la vista previa (gemini-3.5-flash-lite). Observaciones de la propietaria sobre el resultado: (1) «La hace» queda vacío aunque quien habla dice «tengo que pagar» (debería ser el autor); (2) no hay campo de monto; (3) solo se puede confirmar o descartar, sin editar, completar ni preguntas por lo que falta. **Cambios:** botón **Editar** por tarea (título, para quién, quién la hace, ámbito, fecha y monto, con listas del catálogo de la familia); bloque **«Falta saber»** con preguntas de un toque (¿Quién la hace? con «La hago yo», ¿Para cuándo?, ¿Cuánto es? con «Dejar pendiente»); campo **Monto** detectado sin la IA (en el título, o el único monto de la frase si hay un solo pago; si es ambiguo no adivina y pregunta); insignia «Corregida» y conteo de correcciones. Pruebas nuevas: 4 en `laboratorio-captura.test.ts`. **Lo que NO se cambió a propósito:** el prompt 7.5. El error «la hace el autor cuando habla en primera persona» queda registrado como **primer candidato del ciclo de mejora (L-6)**: se cambiará una sola cosa y se medirá con frases nuevas, según el método corto. Las correcciones aún no se guardan (L-4, requiere migración autorizada). **Vuelta atrás:** revertir el commit de L-3e.
- **L-4 (3-dic, 17:06):** autorización de la propietaria para los cambios en Supabase. Tabla `laboratorio_evaluaciones` (migración 0009, versión 20261203200738): una fila por orden evaluada con la frase, lo que entendió Remo (`propuesta`), lo que quedó tras corregir (`final`, con la lista de campos cambiados por tarea), la calificación («Sí / En parte / No»), «¿Faltó algo?», versión del prompt, modelo y conteos (tareas, corregidas, campos, descartadas). RLS activa sin políticas y sin permisos para anon/authenticated: solo el servidor la lee. Probada antes en transacción con rollback. En la pantalla: al revisar todas las tareas aparece la calificación y **Enviar evaluación**; tras enviar se muestra el indicador «Tus últimas N órdenes: X entendidas a la primera (P %)» (fiel = «Sí» sin correcciones ni descartes, ventana de 30). Pedidos de la propietaria incluidos: opción **«Por definir»** en quién la hace; en los pagos se dice **«Quién paga»**; el monto solo aparece y se pregunta en pagos, y la casilla **«Es un pago»** en Editar permite marcar o desmarcar. Pruebas nuevas: `laboratorio-evaluacion.test.ts` (5). **Aclaración honesta:** guardar no hace que Gemini aprenda solo; Remo mejora cuando en el ciclo L-6 se analizan estas filas, se cambia una cosa del prompt y se mide con frases nuevas. **Hallazgo aparte:** la migración 0008 (resultados interpretados, tarea 2.7) figura en el repositorio pero no en el historial remoto; no se tocó. **Vuelta atrás:** `drop table public.laboratorio_evaluaciones;` y revertir el commit de L-4.



**4-dic-2026 · L-5 parcial y entrada §9.7.** Motor de agrupación por versión/modelo y panel privado por cuenta y familia (últimas 30 órdenes), diferencias por habilidad, fidelidad y esfuerzo; añade registro de tipo, recurrencia y clasificación de pago. Sin inferir origen, gravedad o nivel si faltan datos. Entrada con secuencia casco/horizonte/vela y letras/acentos, reducción de movimiento y oleaje posterior; compactación de escritorio sin recortar contenido. Sin cambios de prompt, Gemini, BD o main. Pendiente CI, navegador físico, métricas de gravedad/tiempo/origen y experimento L-6. Reversión: revertir este commit.

**4-dic-2026 · L-5 instrumentación adicional.** Registro opcional de versión capturada al interpretar, latencia de interpretación y revisión, gravedad y origen declarados por evaluador; datos antiguos quedan sin medición. Metadatos dentro del JSON final existente, sin migración. Panel actualizado al guardar; indicador personal acotado a familia. No se altera Gemini, prompt ni main. Pendiente CI y prueba de navegador; tiempos de guardado, autenticidad criptográfica de metadatos, nivel 0–5 y validación independiente L-6 no verificados. Reversión: revertir commit (datos previos permanecen).
