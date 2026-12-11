# Laboratorio de Remo · prueba real en familia con órdenes inventadas

**7-dic · Quinto ciclo L5/L6.** CI de cierre del ciclo 4 aprobada 3/3 (47861742539, 47861742526, 47861742475). Auditoría de cobertura L5 sin telemetría nueva y consolidador L6 de casos adjudicados, siete controles nuevos aprobados en arnés. Protocolo físico L2.4 de ocho controles preparado; requiere revisión exacta disponible y prueba humana. 4/30, 15% ponderado, fase 3 0/11; no fusión, migración, Gemini ni reserva oficial. Evidencia: `docs/inteligencia/INFORME-L5-L6-CICLO-5-2026-12-07.md`.

**7-dic · Cuarto ciclo L5/L6.** Recorrido familiar completo incorporado a CI, recarga offline y sincronización sin duplicados aprobadas (47861050907). Retorno explícito desde shell ante evento online, caché pública renovada sin tocar IndexedDB. Panel mide cierre de revisión en una activación sin cambios (arnés 47861271997 aprobado); abandonos y toque físico no acreditados. Preflight de custodia L6, sin reserva ni Gemini. Matriz actualizada, 4/30 y 15% ponderado; 2.4 parcial por validación física/accesibilidad. Fase 3 0/11. Sin fusión ni migración. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-4-2026-12-07.md`.

**7-dic · Tercer ciclo L5/L6.** Persistencia real aislada PostgreSQL/PostgREST aprobada (47859976097), no Supabase remoto. Panel con latencia, intentos registrados y confirmaciones; arnés 47859861888 aprobado. Navegador ampliado: red cortada con pantalla montada, recarga online y texto 200%, CI pendiente al registrar. L6 protocolo independiente preparado, sin reserva abierta ni nueva generación. 4/30, 15% ponderado; 2.4 parcial, fase 3 0/11. No fusión, migración ni proveedor. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-3-2026-12-07.md`.

**7-dic · Segundo ciclo L5/L6.** Latencia histórica auxiliar por recibo y agregación con denominador, sin migración; persistencia real/panel/toque/abandono pendientes. Evaluador detecta regresiones parciales por campo, incluso si ambos brazos son no fieles. C01 congelada: 18 proyecciones sintéticas nuevas, 9/18 base, 13/18 candidata, 4 mejoras, 0 regresiones observadas, 5 fallos persistentes; no generativo ni ciego. CI de base aprobada, CI del ciclo pendiente al registrar. 4/30, 15% ponderado; hito 2.4 parcial, fase 3 0/11. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-CICLO-2-2026-12-07.md`.

**7-dic · Corte L5/L6.** Evaluador offline de etiquetas semánticas y nueve controles; arnés 47852408859 y navegador 47852408873 aprobados. Latencia del intento hasta recibo en servidor, no histórica ni E2E; nuevas pruebas sintéticas de doble envío y latencia pendientes de CI al registrar. C01 recontada 4/10 vs 9/10, sin adopción. Matriz 4/30, 15% ponderado; no nuevos hitos transversales. L5 parcial, L6 piloto humano y contraste independiente pendientes; fase 3 0/11. Sin Gemini, migración ni fusión. Evidencia y reversión: `docs/inteligencia/INFORME-L5-L6-2026-12-07.md`.

**5-dic · L5 y guía original.** La guía Remo 4.0 ya está en `docs/marca/remo-guia-grafica-4.0.pdf` (77 páginas, huella cotejada). El panel conserva los grupos presentes en las últimas 30 evaluaciones de la cuenta y familia y recupera hasta 30 por cada versión y modelo, con desempate por ID. Control sintético: 29 A y 1 B recientes más una A anterior producen 30 A y 1 B. Pendientes para L5: medir un toque y tiempo hasta guardado, y comprobar unicidad ante reintentos. L6 requiere piloto humano y contraste independiente. Fase 3 sigue en preparación. Para revertir esta entrega, revertir el commit en la rama de trabajo.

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

**L5/L6 C01 (4-dic):** nivel provisional 0–3 con muestra de 30 por grupo, gravedad completa para subir de 1; omisiones declaradas excluyen fidelidad. Niveles 4–5 bloqueados por evidencia de un toque, velocidad hasta guardado y auditorías. Base congelada 2fabbe608b517a578c17050d948cfc0952deeab9, V7.5. C01 separado del intérprete activo: hipótesis de agencia propia en proyección, sin usar dirigida_a (delegación). Microensayo sintético construido, no ciego ni evidencia generativa; no adopción automática. Pendiente CI y prueba con salidas reales nuevas. Sin Gemini, migración, main ni datos familiares. Revertir commit para retirar cambios.

## 5 de diciembre · Laboratorio de voz y estado de L5/L6

El tutorial tiene cuatro hojas. La tercera permite probar el permiso de reconocimiento del navegador y cerrar el micrófono inmediatamente. En la captura, mantener presionado el botón compartido con la app dicta en es-CL; soltar añade texto revisable y deslizar cancela. Interpretar sigue siendo una acción explícita. Botón, tarjeta, tokens y SVG de Remo 4.0 reutilizados. El navegador puede procesar voz en línea y volver a pedir permiso. Usar órdenes inventadas.

Arnés 356/356, compilación ordinaria de Next.js y Chromium móvil emulado con reconocimiento y servicios simulados. Se comprobó denegación, reintento, activación, captura, conservación del texto previo, cancelación y evaluación simulada. Falta la prueba física de Safari y el PDF original 4.0. La rama experimental 6bc4afd conserva 10 respuestas nuevas del diagnóstico C01, con 4/10 frente a 9/10 en responsable y parada por 503. L5 parcial, L6 exploratorio y fase 3 pendiente de aprobación. Vuelta atrás mediante reversión del commit de laboratorio, sin migración.


## Grabadora por voz · 7-dic-2026

Botón a la derecha; la onda de amplitud real avanza hacia la izquierda (también en Safari, con medidor paralelo protegido); cancelar = deslizar ≥ 96 px a la izquierda; latido del botón; háptica de 10 ms al iniciar, terminar y cruzar el umbral (iPhone con Safari 18+ mediante interruptor nativo, NO VERIFICADO en cada modelo); una sola sesión de reconocimiento a la vez. Verificado en iPhone 13 emulado. Rama claude/ruta-fase3 (22b1106; CI arnés 47882233656 y navegador 47882241014 verdes); no integrada. La caída de Safari reportada («se volvió a cargar la página…») no se reprodujo aquí: NO VERIFICADO; se agregaron protecciones. Vuelta atrás: revertir los commits 7fff0c1 y siguientes en la rama; fase-2 no cambió.


## remo v1.2 · dictado iPhone · 7-dic-2026

Causa: el medidor paralelo de v1.1 abría un segundo acceso al micrófono que en iPhone deja sin audio al reconocimiento (onda plana, sin texto). Ahora el micrófono tiene un solo consumidor; la onda se mueve con la voz reconocida; los errores muestran su código. La vibración al iniciar no es posible en web iPhone. Informe: `docs/fases/INFORME-DICTADO-IPHONE.md`. Prueba: F2 en Safari y en la app instalada. Vuelta atrás: «Promote» del despliegue anterior en Vercel.


## remo v1.3 · grabadora de un toque y «Interpretar» sin red · 7-dic-2026

**Prueba física (segunda ronda de la propietaria):** F1, F2 y F3 OK (F2 y F3 en v1.2, con el gesto de mantener presionado y deslizar). F4: en modo avión se probó «Interpretar» del laboratorio y apareció la pantalla genérica de Next.js en inglés («This page couldn't load»).

**Causa:** sin red, la acción de servidor `interpretar` lanza una excepción en el navegador. Nadie la atrapaba y la aplicación no tenía `error.tsx`, así que Next.js mostraba su propia pantalla.

**Corrección:**
- Franja «Sin conexión» (guía §7.36).
- `interpretar` comprueba la red antes de llamar y atrapa la excepción, con el mensaje «Sin conexión. Tu orden quedó escrita aquí…». El texto no se pierde.
- `src/app/error.tsx` y `src/app/global-error.tsx` con `PantallaError`: una tarjeta con ícono de aviso en color de error, mensaje y salida, «Reintentar» e «Ir al inicio» (§7.36), con variante «Sin conexión».

**Grabadora de un toque (pedido de la propietaria):**
- Un toque empieza a grabar: vibración de 10 ms (§9.5), tono «voz-inicio» (§9.6), botón violeta con latido, ícono avión de papel, onda y transcripción en vivo.
- Otro toque envía, con vibración y tono «voz-fin», y vuelve al micrófono.
- La ✕ descarta (§9.3: todo gesto tiene botón).
- Se elimina mantener presionado y deslizar.
- Al ser un toque («click»), en iPhone con iOS 18+ la vibración ahora sí puede ocurrir **al iniciar y al terminar**: el toque cuenta como activación del usuario, a diferencia de presionar. Sigue NO VERIFICADO en cada modelo.
- Íconos: trazo de 2 px sobre círculo relleno (verde lima en reposo, violeta grabando). Se descartó el relleno completo del glifo porque la guía §8.1 fija íconos de trazo sin relleno.

**Evidencia:**
- Arnés 413/413 y lint limpio.
- `tests/navegador/cierre-remo.py` aprobado localmente: toque/enviar/✕, denegación, e «Interpretar» sin red con mensaje y texto intacto.
- iPhone 13 emulado: 29 barras de onda grabando y texto «pagar el furgón el jueves» tras enviar.

**Pendiente:**
- Repaso de 1 minuto de F2 y F3 en v1.3.
- F4 de nuevo (captura de familia en modo avión) y F5–F8.

**Vuelta atrás:** «Promote» en Vercel del despliegue de dbf78b6 (v1.2), o revert en fase-2.


## remo v1.4 · transición suave del botón de voz · 7-dic-2026

**Observación de la propietaria (capturas en iPhone):** al tocar el micrófono, el botón bajaba una línea y el cambio de lima a violeta era brusco.

**Causas:**
- La indicación pasaba de una a dos líneas.
- La línea de estado («Escuchando…»), vacía en reposo, ocupaba un espacio de la grilla que desaparecía al grabar.
- El color cambiaba en 120 ms.

**Corrección:**
- Las dos indicaciones van superpuestas en la misma celda, con fundido.
- Los estados pasajeros se anuncian solo al lector de pantalla; los errores siguen visibles.
- El violeta (marca) crece desde el centro en 380 ms (`--mov-marca-vela`, curva ease-in-out).
- Hay un fundido cruzado con giro entre el micrófono y el avión de papel.
- El halo pasa del lima al violeta.
- El latido es del 5 % y empieza después de la transición.
- Con movimiento reducido, solo un fundido.

**Evidencia:**
- Arnés 413/413, lint limpio y `cierre-remo.py` aprobado.
- Medición en iPhone 13 emulado a 390 y 320 px: el centro del botón, (620, 313) y (672, 245), y la parte superior de «Interpretar», 728 y 780, son idénticos en reposo, grabando y tras enviar.
- La captura a 140 ms muestra el violeta creciendo y los íconos cruzándose.

**Vuelta atrás:** «Promote» del despliegue de 15be2f5 (v1.3).


## remo v1.5 · basurero, tirar para actualizar y háptica · 7-dic-2026

**Prueba física (propietaria, iPhone 13, app instalada, v1.4):**
- OK: F1, F2, F3, F4, F5, F6 y F8. Pendiente: F7 (VoiceOver).
- Hay sonido y la transición del botón es fluida. No se siente la vibración.

**Cambios:**
- **Basurero.** El ícono de descartar pasa a ser un basurero de trazo de 2 px (§8.1, como en WhatsApp sin relleno).
- **Tirar para actualizar** (`ActualizarTirando`, guía §9.2 y §9.7):
  - Arrastre con bloqueo de eje a los 10 px; el contenido se mueve al 50 % del dedo y se activa a los 80 px visibles.
  - El horizonte del isotipo se dibuja de izquierda a derecha en proporción al arrastre, y el ícono escala a 1,2 al cruzar el umbral.
  - Al soltar, la vela sube (380 ms, curva-marca) y el casco avanza 3 unidades y vuelve (1200 ms). Luego se busca una versión nueva del service worker y se recarga.
  - Sin giro: la guía prohíbe que la marca gire. Por eso no se usó la idea de la «o» cargando en círculo; la versión de la guía hace lo mismo con el bote.
  - Pantallas: portada, entrada, cuenta, familia y sus subpantallas, y laboratorio. Nunca con una hoja abierta, un campo con texto, una grabación o una evaluación en curso (`data-sin-actualizar`).
  - Se anula el «actualizar» del navegador (`overscroll-behavior-y: contain`).
  - Con movimiento reducido, solo un fundido.
- **Háptica iOS.** Se crea un interruptor nuevo en cada toque, oculto con `display:none` en `<head>`, y se quita enseguida, como lo hacen las bibliotecas de háptica para iOS. NO VERIFICADO en el iPhone de la propietaria.

**Evidencia:**
- Arnés 416/416, con 3 pruebas nuevas del gesto. Lint limpio y `cierre-remo.py` aprobado.
- iPhone 13 emulado con toques reales (CDP):
  - en familia y laboratorio, tirar recarga;
  - con texto en el campo no recarga y el texto se conserva;
  - capturas a mitad del arrastre, en el umbral y cargando.

**Vuelta atrás:** «Promote» del despliegue de 6faaae1 (v1.4).


## remo v1.6 · tirar para actualizar en todas las pantallas y transiciones · 7-dic-2026

**Observación de la propietaria:** en el laboratorio, al tirar hacia abajo, no aparecía el isotipo, ni con red ni sin red. Además, los cortes entre pantallas, entre los pasos del tutorial y al recargar eran bruscos.

**Causa:** `ActualizarTirando` (v1.5) no iniciaba el gesto si había texto en un campo, como en su captura («Ya Belén tiene que comprar pan para mañana»), o si `navigator.onLine` era falso. Lo hacía para no perder borradores. Con el gesto bloqueado, el navegador hacía su rebote nativo sin indicador.

**Corrección:**
- **El gesto ya no se bloquea** por texto ni por falta de red. Solo se bloquea con una hoja abierta o durante una grabación. Funciona en todas las pantallas, salvo `/muestra`.
- **Qué pasa al soltar:**
  - Sin red: no recarga, porque el service worker mostraría la pantalla de emergencia. Avisa «Sin conexión · ves lo último que se cargó».
  - Hay versión nueva (`/version` distinto de `REMO_COMPILACION`, fijado al compilar) y nada que perder: la pantalla se funde en 220 ms y recarga.
  - En los demás casos: `router.refresh()` dentro de una transición. Trae datos nuevos del servidor y conserva lo escrito y el estado.
- **Resultado visible:** «Actualizado» o «Sin conexión…» se lee 1,1 s bajo el isotipo, dentro de los 80 px, y luego el contenido vuelve con curva-salida en 320 ms.
- **Transiciones, guía §9.4:**
  - `template.tsx` en la raíz y en `/laboratorio` usa `<ViewTransition>` de React. La pantalla saliente se funde en 120 ms y la entrante sube 8 px en 220 ms tras la salida. Así no anima refrescos ni cambios internos.
  - Dentro de la familia se mantienen sus transiciones propias, por pestaña y detalle.
  - Pasos del tutorial: el saliente sale 24 px a la izquierda y el entrante llega desde la derecha, sin encimarse. Los puntos de avance cambian de color en 320 ms.
  - Carga de la página: fundido y subida de 8 px.
  - Navegación entre documentos: `@view-transition`.
  - Con movimiento reducido: fundidos de 120 ms.

**Evidencia:**
- Arnés 416/416, lint, tipos y `cierre-remo.py` aprobados.
- iPhone 13 emulado con toques reales (CDP):
  1. Laboratorio con el texto de la captura: aparece el isotipo, no recarga, conserva el texto y muestra «Actualizado».
  2. Sin red: aparece el isotipo, no recarga y avisa.
  3. Versión nueva sin borrador: recarga.
  4. Versión nueva con borrador: no recarga y conserva el texto.
  5. Tutorial: capturas a 60 y 200 ms sin textos encimados.

**NO VERIFICADO:** las transiciones en el iPhone real. Safari 18 soporta View Transitions; las clases de transición requieren Safari 18.2 o posterior. Sin soporte, la app funciona igual y no anima.

**Vuelta atrás:** «Promote» del despliegue de a56a05e (v1.5).


## remo v1.7 · pantalla sin conexión del laboratorio y hito 2.4 acreditado · 7-dic-2026

**Prueba física:** F1–F8 OK (informe de la propietaria, iPhone 13, app instalada). Hito 2.4 acreditado; avance 5/30 = 19 %. Matriz actualizada.

**Observación (captura):** actualizando sin red, Safari mostró su pantalla nativa.

**Causa y corrección:**
- `esPagina` del service worker no incluía `/laboratorio`. Se agregan `/laboratorio` y `/laboratorio/<uuid>`, y el cache pasa a `-remo4-r4`.
- La pantalla de emergencia ahora lleva el isotipo Horizonte (paths originales, animación de §9.7), la franja de §7.36 (36 px, punto de 8 px) y fundido de entrada de §9.4 (con movimiento reducido, solo fundido).

**Límite:** una vista de Safari abierta desde otra app (WhatsApp, correo) no ejecuta service workers; ahí la pantalla es la de Safari. NO VERIFICADO en el iPhone real.

**Evidencia:**
- Nueva prueba del arnés sobre `esPagina` (rutas cubiertas y no cubiertas).
- Chromium emulando iPhone 13: sin red y recargando, `/laboratorio` y `/laboratorio/<id>` se sirven desde el service worker (estado 200, «Sin conexión · remo»).
- `recorrido` y `arnes` de la CI se registran al integrar.

**Vuelta atrás:** «Promote» del despliegue de be184a9 (v1.6).
