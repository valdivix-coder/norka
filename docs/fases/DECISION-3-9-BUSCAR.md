# Decisión del auditor · 3.9 Buscar (§6.17) y estado de la 0008

**Fecha:** 10-dic-2026 · **Base:** `fase-3` @ `55a4e9e` (3.4 cerrada) · **Rama:** `claude/fase3-3-9`
**Instrucción de la propietaria:** «Avanza con la 3.9, autorizo… aplicar migraciones necesarias (revisa y ajusta el estado de la 0008…) y tomar decisiones siguiendo recomendaciones del prompt maestro, guía gráfica o auditor».

## 1. 0008: revisada y aplicada

| Paso | Resultado |
|---|---|
| Qué es | `gestionar_resultados_interpretados`: editar títulos o deshacer en bloque lo que la IA creó desde una captura (tarea 2.7). Solo servidor. |
| Por qué faltaba | Se preparó en fase 2 y no se aplicó; solo se necesita cuando la IA familiar esté activa. Producción tenía un hueco entre 0007 y 0009. |
| Compatibilidad con 0010–0014 | Revisada a mano. Deshacer deja la tarea en `descartada`, y el disparador de plazo obligatorio (0013) no actúa sobre ese estado. Las tareas que la 0008 puede editar no tienen ejecutor, así que no tienen recordatorios. La CI aislada ya la probaba sobre 0010–0014 (`0008_prueba.sql`). |
| Antes (producción) | `nueva=true`; columnas que usa presentes (actividad 6/6, propuestas 6/6) |
| Aplicación | Archivo **sin cambios** (SHA-256 `05126cf4d7db1bc17c798b639202fbb56731c1c13e328961feff80caac37bc0d`), versión `20261210190426` |
| Después | Función invoker; anon y authenticated sin permiso; service_role con permiso. md5 del cuerpo `9cd7159e83b479f4f9741e792e5da247`, igual al del archivo. Asesores: los mismos 17 INFO y 1 WARN de antes. |
| Qué falta | Ninguna pantalla la llama todavía. Se conectará cuando la IA familiar se active en la app (no en el laboratorio). |
| Vuelta atrás | No llamarla. `drop function public.gestionar_resultados_interpretados(uuid,uuid,uuid,jsonb,boolean)` solo con orden del auditor; no toca datos. |

## 2. Buscar: reglas

| # | Regla | Fuente |
|---|---|---|
| B1 | Busca en tareas (no descartadas), responsabilidades (no archivadas), personas a cargo (no archivadas), integrantes activos y fechas clave. | §6.17 |
| B2 | Sin mayúsculas ni tildes (ñ = n), desde 2 letras; todas las palabras deben aparecer, en cualquier orden. | §6.17 |
| B3 | Grupos con su etiqueta y cantidad, en orden fijo; máximo 5 por grupo y «Ver N más». | §6.17 |
| B4 | Tocar un resultado abre su detalle. Persona a cargo y su cumpleaños abren la ficha; tarea, responsabilidad e integrante despliegan su detalle en el lugar, porque esas pantallas propias llegan en 3.5 y 3.7. | §6.17 |
| B5 | Sin texto: las últimas 5 búsquedas, con «Borrar búsquedas recientes». | §6.17 |
| B6 | Sin IA. El índice lo arma el servidor solo con la familia de la sesión: cada consulta va filtrada por `familia_id`, y una sola fila ajena invalida toda la respuesta. | §6.17, cerrojo de ámbito |

**Decisiones:**

| # | Decisión | Motivo |
|---|---|---|
| D1 | **Fechas clave = cumpleaños** de personas a cargo e integrantes (fechas inválidas, como 31-abr, se omiten). | La tabla de fechas clave llega con Anticipación (fase 5). Cuando exista, se suma al índice. |
| D2 | **Fichas de pago:** el grupo existe en el núcleo y queda vacío hasta 3.8. | La tabla aún no existe. |
| D3 | **Las últimas búsquedas se guardan solo en el teléfono** (`localStorage`, por familia) y nunca se envían. Se guardan al tocar un resultado o al pulsar «Buscar» en el teclado, no con cada letra. | No recolectar información personal adicional. |
| D4 | **Filtrado en el teléfono** mientras se escribe, sin pedir nada a la red por cada letra. Índice limitado a las 500 tareas y 500 responsabilidades más recientes; si hay más, la pantalla lo dice. | Velocidad y cero costo. |
| D5 | **Si fallan las tareas o responsabilidades,** se busca igual entre personas, integrantes y cumpleaños, y la pantalla lo avisa. | No fingir resultados completos. |
| D6 | **Las capturas «por revisar» aparecen**, marcadas así. | Buscar algo que se dictó es útil. |

## 3. Evidencia

- **Núcleo y datos:** `tests/arnes/buscar.test.ts` (26 pruebas). Cubren normalización, mínimo de letras, todas las palabras, orden de prioridad, grupos, «nunca inventa», recientes, cerrojo (rechaza tareas, responsabilidades y ámbitos ajenos, descartadas o archivadas), límite e índice (29-feb sí, 31-abr no).
- **Arnés local:** 660/660.
- **Navegador** (`tests/navegador/buscar.py`): «QA buscar: 6 controles, 0 infracciones axe, 0 errores JS», en claro y oscuro, sin desborde. Comprueba:
  - campo con foco al abrir;
  - con 1 letra no busca;
  - «PÉDIATRA» encuentra «Control con la pediatra»;
  - el detalle está oculto hasta tocar;
  - 5 + «Ver 2 más»;
  - 4 grupos;
  - la persona abre su ficha;
  - recientes y borrar;
  - **aislamiento:** otra familia no encuentra nada y no puede abrir el Buscar ajeno.
- **Suite completa de navegador en verde.** Un intento anterior falló en `captura.py:59`, prueba previa que mira la primera acción POST de la página; pasó al repetir, sin cambios en el código.

## 4. Límites y vuelta atrás

- Sin pantallas propias de tarea y responsabilidad hasta 3.5 y 3.7.
- Las fechas clave propias y las fichas de pago se sumarán cuando existan sus tablas.
- **Vuelta atrás:** revertir los commits de la rama. Buscar vuelve a encontrar solo personas a cargo. No hay datos que deshacer (las búsquedas recientes viven en el teléfono).

## 5. Error real corregido: contexto inestable en MarcoReal

**Síntoma.** El recorrido de navegador falló en la CI de `1a81b4b`, en `marca-remo.py:83`. Es el mismo fallo intermitente que se vio en 3.3 y 3.4: aparecen dos ilustraciones «calma» y una está oculta.

**Causa encontrada.** Se registró, con un observador del documento, cuándo aparece y desaparece cada copia:
- `MarcoReal` entregaba a toda la app un objeto de contexto nuevo en cada render (`gestionCaptura.Provider value={{…}}`) y funciones nuevas (`abrirCaptura`).
- Al abrir la app, la captura sin conexión termina de prepararse y `MarcoReal` se vuelve a dibujar. El contexto «cambia» y obliga a React a redibujar Hoy en el teléfono antes de revelar la versión del servidor, que React retrasa unos 300 ms.
- La copia del servidor queda oculta en el documento hasta que React la retira.

Es un trabajo extra real: toda la pantalla se dibujaba dos veces al abrir.

**Corrección (código, no prueba).**
- Valores de contexto estables (`useMemo` y `useCallback`).
- Las funciones leen su última versión desde una referencia.

**Medición local** (96 muestras por corrida):

| Corrida | Muestras con copia oculta |
|---|---|
| Antes de la corrección | 2 a 15 por corrida |
| Después, 8 corridas | 0, 1, 0, 1, 2, 2, 0, 1 |

En 40 cargas trazadas, la superposición restante dura unos 20 ms y aparece solo en la primera carga en frío. Ocurre dentro de la propia revelación animada de React (`$RV`, por las transiciones de pantalla), no por un nuevo dibujo de la app.

Nunca hubo dos ilustraciones visibles. La prueba no se modificó.
