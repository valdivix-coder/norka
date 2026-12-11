# Auditoría estratégica L5/L6 · remo

7-dic-2026.

| Qué | Valor |
| --- | --- |
| Revisión auditada | `4f97e3caaeaa1c020d1a97ceb7730cfb900ffeaf`, cabeza de PR #10. No hubo commits posteriores |
| Rama de trabajo | `claude/auditoria-estrategica-l5-l6` (desde 4f97e3c) |
| Integración preparada | `claude/integracion-pr10-fase2` |
| Rol | Arquitecto y desarrollador. Esta revisión **no** es una auditoría independiente de los cambios propios (sección 4) |

Condiciones respetadas:

- 0 consultas a Gemini, 0 gasto y 0 facturación.
- Sin migraciones, sin cambios de credenciales, OAuth ni protecciones.
- Sin fusión en `fase-2` ni `main`. Reserva R2 y examen oficial sin abrir.
- Sin lectura de textos familiares: de Supabase solo se consultaron conteos y booleanos agregados.

## 1. Resumen ejecutivo

1. **Los cinco ciclos midieron un sistema casi sin uso.** La tabla real `laboratorio_evaluaciones` tiene **7 evaluaciones en total**, del 3 al 7 de diciembre: 2 cuentas, 1 familia, versión 7.5, repartidas en dos modelos (4 + 3). Entendidas a la primera: **0 de 7**.
   - Los ciclos construyeron 64 commits de instrumentación (panel, latencia, intentos, cobertura, custodia, consolidación) para una muestra que no permite calcular ningún nivel: el nivel 1 exige 30 evaluaciones.
   - El cuello de botella nunca fue la instrumentación. Es el **uso** (el piloto L-6) y las **autorizaciones y pruebas humanas**.
2. **La medición de fidelidad tenía un sesgo de diseño.** La hoja pregunta «¿Quién la hace?» cuando remo deja ese dato vacío. Responder «Por definir» se registraba como corrección y la orden dejaba de contar como fiel.
   - En uso real, de 8 acciones, las 8 tuvieron «quién» cambiado; **5 de esos 8 cambios fueron vacío → «Por definir»**, sin cambio de significado.
   - Lo corregí sin tocar la medida estricta: se agrega una medida paralela «sin pendientes» (sección 4).
3. **El nivel se calculaba por versión y modelo; la especificación lo define por versión** (RUTA-PRUEBA-REAL §2 ter).
   - El respaldo automático entre modelos (hydrogen y flash-lite) reparte la muestra: con el código anterior, el umbral de 30 era prácticamente inalcanzable.
   - Corregido con un nivel por versión, sin perder el detalle por modelo.
4. **Hay una discrepancia GitHub ↔ Vercel.** El alias del piloto `norka-git-fase-2-neuralia1.vercel.app` sirve el despliegue de `d54445d` (6-dic). Ese commit **ya no está en la rama `fase-2`**: fase-2 fue rebobinada a `fd563aa`, y `d54445d` sobrevive solo en la rama del PR.
   - El piloto corre una revisión intermedia del PR, distinta de fase-2 y de la cabeza auditada.
5. **La integración más segura y barata ya está validada.** Fusionar PR #10 en fase-2 produce un árbol **idéntico byte a byte** a la cabeza 4f97e3c, ya aprobada en CI (arnés, navegador y persistencia).
   - Lo dejé preparado en `claude/integracion-pr10-fase2` (`b32a85d`, árbol `c2c619d7`). Arnés en CI: verde.
   - Al publicarlo en fase-2, el alias adopta la revisión exacta **con** Gemini, invitados y origen OAuth, que ya están configurados para fase-2.
   - **Requiere tu autorización.**
6. **El trabajo de inteligencia no llega al laboratorio.** El laboratorio y fase-2 usan el prompt 7.5. Las candidatas V7.7–V7.8.4 (27 a 29 de noviembre, unas 30 ramas) nunca se integraron. Son dos líneas paralelas sin camino de integración.
7. **C01 tiene poco impacto en el uso real.** Su patrón cubre 1 de las 8 correcciones reales de «quién». Su 13/18 viene de casos escritos por quien desarrolló la regla. La brecha real es de **contrato**: el contrato de interpretación 7.5 no tiene campo de responsable («quién la hace») ni de monto, así que la IA no puede acertarlos. Es una decisión de producto, no un ajuste de expresiones regulares.

Estado acreditado sin cambios: **4/30 hitos, 15 % ponderado.**
- 2.4 sigue parcial: falta la prueba física.
- Fase 3: 0/11.
- L5 parcial; L6 en preparación.
- Precisión real observada: **0/7** entendidas a la primera según la medida estricta. Con n = 7, el intervalo de confianza del 95 % va de 0 % a 35 %; no permite conclusiones.

## 2. Auditoría crítica de los cinco ciclos

### Fortalezas (se conservan)

- **Rigor documental:** casi todos los límites quedaron declarados honestamente (no verificado, denominadores, «no adopción»).
- **Recibos idempotentes** con UUID, verificación por cuenta y familia, y primera latencia sin sobrescribir. Probados con PostgreSQL/PostgREST reales en contenedores (run 47864768521).
- **Captura offline:** recarga sin red y sincronización sin duplicados en CI (navegador 47864768501).
- **Evaluador semántico L6** (`laboratorio-fidelidad-semantica.ts`):
  - excluye los campos ausentes en ambos brazos;
  - separa omisiones, extras e inventos;
  - detecta regresiones parciales.
  - Es correcto y suficiente como herramienta.
- **Privacidad:** seudonimización hacia Gemini, sin texto en los registros y métricas dentro del JSON existente, sin migración.

### Errores y riesgos

| ID | Severidad | Hallazgo | Evidencia |
| --- | --- | --- | --- |
| E1 | Alta (estrategia) | Cinco ciclos sobre instrumentación sin datos que medir: 7 evaluaciones reales. Ningún ciclo atacó el bloqueo real (uso, acceso a la revisión, autorizaciones) | Consulta agregada en Supabase |
| E2 | Alta (validez) | «Por definir» o «Dejar pendiente» ante un dato vacío se contaba como corrección. Una prueba previa lo fijaba así a propósito («cuenta como respuesta») | 5 de 8 cambios de «quién»; `laboratorio-evaluacion.test.ts` |
| E3 | Alta (validez) | El nivel se calculaba por versión+modelo, contra la especificación (por versión); el respaldo multimodelo lo hace inalcanzable | `nivelObservado`, RUTA §2 ter |
| E4 | Media (validez) | «¿Faltó algo?» es texto libre. Las 7 evaluaciones tienen comentarios largos (88 a 480 caracteres), incluso las calificadas «Sí». Cualquier texto anula la fidelidad, aunque sea una observación general | Consulta agregada (largos, sin leer contenido) |
| E5 | Media (infraestructura) | El alias de fase-2 apunta a `d54445d`, un commit fuera de la historia de fase-2: fase-2 se rebobinó con push forzado | Vercel `get_alias` + `git branch --contains` |
| E6 | Media (organización) | La línea V7.7–V7.8.4 (unas 30 ramas) quedó aislada del laboratorio. Las mejoras de inteligencia no llegan al usuario ni se miden con uso real | `VERSION_LABORATORIO = "7.5"` |
| E7 | Media (método) | C01 se evalúa con casos escritos por quien la desarrolló (19/19, 13/18). En uso real cubre 1 de 8 correcciones | `l6-c01-contraste-offline`, consulta agregada |
| E8 | Baja (costo) | Cada commit de solo documentación dispara un despliegue de vista previa en Vercel: 10 en minutos el 7-dic | `list_deployments` |
| E9 | Baja (seguridad) | Las vistas previas de **cualquier** rama comparten `SUPABASE_SECRET_KEY` con producción. Solo las protege la protección de despliegue de Vercel | `filter_project_envs` (solo nombres y alcance) |
| E10 | Baja (convención) | Seis rótulos del panel estaban escritos en el componente, fuera de `es-CL.ts`, y por eso fuera del control de palabras prohibidas §6.19 | Corregido |
| E11 | Baja (métrica) | «Confirmación en un toque» solo puede ocurrir con capturas de una acción: la hoja no tiene «confirmar todas» | `CapturaLaboratorio.tsx` |
| E12 | Baja (métrica) | Con la inserción idempotente, el contador de intentos guarda el del **primer** guardado. Si se pierde una respuesta y hay reintento, el reintento se ignora y «primer intento» queda sobreestimado. Ya estaba declarado | Código de recibo |

### Redundancias y complejidad

- **Panel:** 20 métricas sobre 7 filas. La mayoría muestra «sin medición» o n = 1–3.
  - No conviene agregar más métricas hasta tener datos.
  - Recomendación: congelar la instrumentación L5 tal como está y priorizar la recolección de datos.
- **Instrumentos L6:** evaluador, consolidador y preflight de custodia son correctos, pero sin custodio ni adjudicadores no hay qué ejecutar. No agregar más herramientas L6.
- **Informes por ciclo:** la mitad del contenido repite límites. La matriz y este informe bastan como fuente; AHORA debería resumir en dos líneas.

### Adecuación al prompt maestro y a la guía

- No hubo cambios visuales en los ciclos 1 a 5, salvo el panel (reutiliza `dl` y las clases existentes).
- Mi cambio agrega una sección del mismo tipo, sin colores ni componentes nuevos.
- No releí el PDF completo de la guía (77 páginas): no cambié diseño.

## 3. Discrepancia GitHub ↔ Vercel y estrategia de aceptación física

### Hechos verificados

- GitHub `fase-2` = `fd563aa` (ícono definitivo).
- Vercel registra despliegues etiquetados `fase-2` de `437a966`, `fd563aa`, `adb6cb4` y `d54445d`, en ese orden. El alias quedó en `d54445d`.
- `d54445d` y `adb6cb4` solo existen en la rama del PR. fase-2 fue reescrita después.
- Variables con alcance solo `fase-2`: `GEMINI_API_KEY`, `LABORATORIO_INVITADOS` y `NORKA_ORIGEN_ENTRADA` (origen OAuth).
- El despliegue de la cabeza del PR (`norka-j8m2sg8he`) está READY, pero no tiene esas variables. En Vercel se fijan al compilar, así que Google, el laboratorio y los invitados no funcionarían ahí, aunque se le asignara el alias.

### Opciones

| Opción | Costo y riesgo | Recomendación |
| --- | --- | --- |
| **A. Publicar en fase-2 la integración preparada** (avance rápido a `b32a85d`, o botón «Merge» del PR) | Sin cambios de configuración. Árbol idéntico al ya validado. Vuelta atrás instantánea: «Promote» del despliegue anterior en Vercel o revert | **Recomendada.** Requiere tu autorización |
| B. Duplicar las variables para la rama del PR y registrar su URL en Supabase Auth | Toca credenciales y OAuth. Más superficie de error | No |
| C. Reasignar el alias al despliegue del PR | Compilado sin las variables: el laboratorio y Google fallarían | No |

Después de A:

- El alias servirá exactamente la revisión auditada.
- El protocolo físico `docs/fases/ACEPTACION-FISICA-L24.md` (8 controles) se ejecuta tal cual.
- No se toca `main` (producción).

## 4. Cambios implementados por mí

Commit `a5209c3` en `claude/auditoria-estrategica-l5-l6`:

1. **`sinDatoRespondido` y `fielesSinPendientes`.**
   - «Por definir» y «Dejar pendiente» sobre un campo vacío quedan como interacción en `cambios`, pero se marcan en `sinDato`.
   - La fidelidad estricta **no cambia**. Se agrega una medida paralela que excluye solo esas respuestas.
   - En los registros anteriores usa la propuesta guardada (se añadió `propuesta` a la lectura del panel). Sin propuesta, no imputa nada.
2. **`agruparPorVersion`.** El panel muestra el nivel por versión, sumando los modelos de respaldo, como dice la especificación. La tabla por modelo se mantiene.
3. **Rótulos del panel movidos a `es-CL.ts`.**
4. **7 pruebas nuevas** (`tests/arnes/laboratorio-validez-medicion.test.ts`). Las pruebas existentes no se modificaron, incluida la que fija que «Por definir» queda en `cambios`.

Rama `claude/integracion-pr10-fase2` (`b32a85d`): integración de PR #10 sobre fase-2 con árbol idéntico a 4f97e3c. No contiene mis cambios, para que la puerta física se haga sobre lo ya validado.

**No implementé**, porque requieren tu decisión o cambian la interfaz:
- dividir «¿Faltó algo?» en sí/no más comentario;
- «Confirmar todas»;
- campo de responsable en el contrato;
- `ignoreCommand` de Vercel.

## 5. Pruebas y evidencia

| Comprobación | Resultado |
| --- | --- |
| `npm ci && npm run arnes` en 4f97e3c (local) | 50 archivos, 397/397 |
| `npm run arnes` con mis cambios (local) | 51 archivos, 404/404 |
| CI arnés `claude/auditoria-estrategica-l5-l6` (`a5209c3`) | Run 47872776368: success |
| CI arnés `claude/integracion-pr10-fase2` (`b32a85d`) | Run 47872782835: success |
| CI navegador de ambas ramas (workflow_dispatch) | Runs 47872801175 y 47872806319: success |
| CI de ChatGPT citados (4f97e3c) | 47864768497, 47864768501 y 47864768521: success, verificados por API |
| PR #10 | Abierto, `mergeable_state: clean`, 78 commits, base fase-2 |
| Árbol de la fusión = árbol del PR | `c2c619d7adf6cd9e8f175299cc40aa4370c58a42` en ambos |

**NO VERIFICADO:**
- La persistencia aislada sobre mi rama: su flujo solo se dispara con un PR. El cambio solo agrega una columna existente a la lectura.
- La interfaz en un teléfono.
- El acceso autenticado al despliegue protegido.

## 6. Resultados cuantitativos (uso real, solo agregados)

- **Evaluaciones:** 7.
  - Cuenta 1: 1 (hydrogen).
  - Cuenta 2: 6 (4 lite y 2 hydrogen).
  - Versión 7.5, una familia. Gravedad registrada en 2 de 7.
- **Veredictos:** «Sí» 3, «En parte» 4, «No» 0. Las 7 tienen al menos un campo corregido y un comentario en «¿Faltó algo?».
- **Acciones propuestas:** 8. Descartadas: 0. Faltantes declaradas: no medible (texto libre).
- **Campos cambiados:**
  - quién: 8 (todos vacíos en la propuesta; 5 → «Por definir»);
  - persona: 5 (todas vacías);
  - monto: 5 (3 vacíos);
  - ámbito, título y fecha: 1 cada uno.
- **Patrón C01** (primera persona al inicio): 1 de 8 correcciones de «quién». Hay un marcador de obligación en cualquier lugar en 5 de 8.
- **Lectura:** las brechas reales observadas son persona y beneficiario omitidos, responsable no representable y monto. Muestra mínima: orientación, no estimación.

## 7. Estado real de L5 y L6

**L5 (laboratorio).** El criterio aprobado de L-5 es «panel visible en el laboratorio, con cifras verificables contra el registro».

- Técnicamente cumplido en código.
- Falta la verificación en el ambiente: la revisión exacta en el alias y un cotejo de cifras.
- Cifras esperadas para el cotejo: cuenta 2, familia 1, versión 7.5 → 6 órdenes (4 lite y 2 hydrogen); cuenta 1 → 1 orden. Fieles estrictas 0.
- Los niveles 4 y 5 exigen:
  - ≥ 90 % fieles;
  - ≥ 80 % confirmadas con un toque;
  - tiempos §12;
  - auditoría independiente (nivel 5).
- Con 7 evaluaciones, ninguno es evaluable. El nivel 1 exige 30 por versión.

**Un toque.**
- Hoy se mide «cierre con una activación» solo en capturas de una acción.
- Para cumplir RUTA §2 ter con varias acciones se necesita un control «Confirmar todas». Es una decisión de interfaz.
- El toque físico solo se acredita en un teléfono.

**Velocidad.** `guardadoMs` mide del servidor al recibo; `interpretacionMs` mide la llamada del servidor. La meta de §12 (texto ≤ 5 s, voz ≤ 8 s) es de experiencia total y solo se mide con cronómetro en el teléfono (F1/F2).

**L6 (contraste).** Los instrumentos son metodológicamente suficientes como herramienta. Faltan:

- personas independientes: custodio y dos adjudicadores, distintos del desarrollador;
- un conjunto preetiquetado;
- salidas generativas nuevas, que requieren autorización de Gemini.

Medición de acuerdo entre adjudicadores: no está implementada. Basta con un porcentaje de acuerdo por campo antes de adjudicar; recomiendo calcularlo en una planilla, sin más código.

## 8. Matriz de 30 hitos

Sin cambios: **4/30 = 15 % ponderado.** Acreditados: 1.1, 2.1, 2.2 y 2.3.

- **2.4:** técnicamente listo. Bloqueado por H y A: publicar la integración (A) y hacer la prueba física (H). Con eso, **19 %**.
- **2.5:** exige un piloto privado **y** la puerta de fase 2, que incluye el examen oficial ≥ 45/50 (hito 1.3). Con eso, **23 %**. Bloqueado por A.

¿Sirve la matriz? Sí, como libro de hitos. Pero oculta el tipo de bloqueo:

- de los 26 hitos pendientes, **ninguno** depende solo de trabajo de desarrollo;
- todos requieren autorización (A), prueba humana o física (H) o una fase posterior (F).

Por eso cinco ciclos de desarrollo no movieron el porcentaje. Recomendación: agregar a cada hito la columna «bloqueo: A/H/F/D» y planificar los ciclos por bloqueo, no por hito.

## 9. Estrategia óptima para el próximo hito (2.4 → 19 %)

1. Autorizas la publicación de la integración en fase-2 (opción A).
2. Compruebo el despliegue y el alias (`d54445d` → nueva revisión).
3. Haces los 8 controles F1–F8 en el iPhone (unos 20 minutos). Registro breve en la sección 11.
4. Si todo da OK, se acredita 2.4 con la revisión, el despliegue, la fecha y el registro.
5. Paralelo y sin costo: el piloto L-6 con 30 órdenes por persona (propietaria y Belén) usa el mismo alias. Es la única forma de que L5 tenga datos.

## 10. Lo que puedo hacer de forma autónoma

- Verificar el alias y el despliegue después de tu autorización, y el cotejo agregado de cifras del panel.
- Agregar la columna de bloqueo a la matriz (documental).
- Preparar, sin integrar: «¿Faltó alguna acción? Sí/No» más comentario, y «Confirmar todas», con pruebas, para que decidas.
- Preparar el puente entre las candidatas V7.8.x y el laboratorio (selector de versión solo para invitados, V7.5 por defecto). No adoptarlo sin evidencia.
- Consolidar ramas: hacer un inventario de las 60 ramas remotas y proponer cuáles archivar (sin borrar nada).

## 11. Decisiones y pruebas que requieren tu intervención

1. **Autorizar** la publicación de `claude/integracion-pr10-fase2` en fase-2 (o el botón «Merge» del PR #10). Con un «sí, autorizo» basta.
2. **Prueba física**, después del paso 1. En el iPhone, sobre `norka-git-fase-2-neuralia1.vercel.app`, con frases inventadas y sin pulsar «Interpretar»:
   - F1: escribir y guardar una captura; mide los segundos.
   - F2: dictar 5 s; mide los segundos.
   - F3: deslizar para cancelar.
   - F4: modo avión y guardar.
   - F5: recargar dos veces sin red.
   - F6: volver a conectar; debe quedar una sola fila.
   - F7: VoiceOver.
   - F8: texto al 200 %, claro y oscuro.

   Devuelve una línea: `F1 OK/FALLO … F8 · texto __ s · voz __ s · iPhone/iOS · Safari o PWA`.

   No hace falta repetir las pruebas históricas que ya cubre CI (recarga y duplicados en navegador).
3. **Cotejo L-5** (1 minuto): abre «Cómo está aprendiendo remo» y dime cuántas órdenes muestra tu cuenta. Debe coincidir con 6 o con 1, según la cuenta.
4. **Decisiones de producto** (recomendación entre paréntesis):
   - ¿Remo debe proponer «quién la hace» cuando hablas en primera persona? (Sí, con un campo de responsable en el contrato de interpretación, como candidata nueva medida, no como regla de expresiones regulares.)
   - ¿El nivel L5 se calcula con la fidelidad estricta o «sin pendientes»? (Sin pendientes: no cambia el significado.)
   - «¿Faltó algo?» como sí/no más comentario. (Sí.)
   - «Confirmar todas» en la hoja. (Sí: es la única forma de medir el toque único en capturas con varias acciones.)
5. **Piloto L-6:** 30 órdenes inventadas por persona en una o dos semanas. Usar el mismo modelo cuando sea posible.

## 12. Ruta crítica recomendada

1. **Integración (A):** publicar la integración en fase-2.
2. **Física (H):** prueba F1–F8 → hito 2.4 (19 %).
3. **Datos (H):** piloto L-6 con 30 + 30 órdenes → L5 con nivel calculable.
4. **Calidad de medición (D, con tu sí):** «¿Faltó…?» sí/no y «Confirmar todas».
5. **Inteligencia (A):** decidir el responsable en el contrato. Candidata medida con los contrastes ya sellados (54 + 48) y luego el examen oficial 1.3, con autorización de Gemini en cuota gratuita.
6. **Puerta (A):** con el examen oficial ≥ 45/50 y §12 medido, «apruebo la fase 2» → 2.5 (23 %).

**Preparación de fase 3 en paralelo**, sin iniciarla:
- servicios puros de recurrencia (3.2: fin de mes, bisiesto, hora en recurrencias, D-34);
- contrato tipado `preparar` y `aplicar` (catálogo 0.2 de la auditoría del 27-nov);
- pruebas del núcleo.

Nada de pantallas, migraciones ni aprobación de fase.

## Vuelta atrás

- Mis cambios: revertir `a5209c3` o no fusionar `claude/auditoria-estrategica-l5-l6`.
- La integración: no publicarla. Si se publica, «Promote» del despliegue anterior en Vercel o revertir la fusión en fase-2.
- No se modificaron datos, migraciones ni configuración.


## Anexo · 7-dic (tarde)

- La propietaria autorizó la integración. fase-2 = `b32a85d` (avance rápido), despliegue READY y alias del piloto actualizado. PR #10 fusionado.
- Continuación en `claude/ruta-fase3` (`84a9b14`): un toque real para lotes, «¿Faltó alguna acción?» explícito, gravedad de un toque y congelación V7.5. CI arnés 47878379955 y navegador 47878384723: verdes. Ruta completa en [RUTA-19-23-FASE-3.md](RUTA-19-23-FASE-3.md).
