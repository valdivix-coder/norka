# Decisión del auditor · tarea 3.1 · catálogo de plantillas y activación con titular

**Fecha:** 10-dic-2026. **Responde a:** S-10 del ejecutor (rama `ejecutor/fase3-3-1-2026-12-10` @ `9a36f93`). **Base:** `fase-3` @ `3d2cdfd`. **Fuentes:** PROMPT-MAESTRO §5.2, §5.3, §6.1 (pasos 5 y 6), §6.7, §6.11, §6.19 y §13.3; [PREPARACION-FASE-3.md](PREPARACION-FASE-3.md).

## 1. Resolución de S-10

**Manda §5.3:** «DEBES entregar al menos 60 plantillas… Incluye obligatoriamente estas (y completa hasta 60 con otras igual de reales para Chile)».
- El encargo E3 («NO inventes plantillas») era más estricto que la fuente y queda **sin efecto en ese punto**.
- El ejecutor hizo bien en detenerse.

**Vía elegida:** el auditor entrega el catálogo cerrado, en vez de autorizar al ejecutor a completarlo. Así el contenido queda decidido una sola vez, es revisable y no admite reinterpretación.

**Fuente aprobada:** [`plantillas-3-1/catalogo-v1.json`](plantillas-3-1/catalogo-v1.json), versión 1.0, con SHA-256 `5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd`.
- **Las 41 obligatorias de §5.3,** con sus títulos tal cual. Se marcan con `obligatoria_5_3: true`.
- **19 completadas por el auditor,** de uso común en Chile. No vienen del corpus de inteligencia ni de datos familiares:
  - **Salud:** Exámenes de laboratorio · Control de la vista · Retirar remedios del consultorio.
  - **Colegio:** Revisar tareas escolares · Lista de útiles.
  - **Crianza diaria:** Corte de pelo · Compañía y paseo.
  - **Pagos y finanzas:** Furgón escolar · Plan de celular · TAG de autopista · Tarjeta de crédito.
  - **Trámites:** SOAP del auto · Renovar cédula de identidad · Renovar licencia de conducir.
  - **Hogar:** Cocinar · Lavar la loza · Regar plantas.
  - **Compras:** Útiles de aseo · Ropa y calzado.
- **Reparto final:** Salud 8, Colegio 10, Crianza diaria 8, Pagos y finanzas 12, Trámites 5, Hogar 6, Compras 4, Mascotas 7. **Total: 60.**
- **Cobertura:** la persona a cargo de tipo `adulto_dependiente`, que no tenía plantillas propias en la lista de §5.3, queda cubierta.

**El catálogo no se edita sin el auditor.** Para cambiarlo se crea una versión 1.1 con su propia decisión.

## 2. Especificación de cada plantilla

| Campo | Regla |
|---|---|
| `id` | Estable, `ambito.slug`, único. Se guarda en `responsabilidades.plantilla`. No cambia aunque cambie el título |
| `titulo` | El texto que ve la familia. Sin palabras prohibidas de §6.19 (comprobado: 0 coincidencias con `src/mensajes/palabras-prohibidas.ts`) |
| `ambito` | Uno de los 8 nombres creados por `0002` («Salud», «Colegio», «Pagos y finanzas», «Crianza diaria», «Hogar», «Mascotas», «Trámites», «Compras»), exactos |
| `tipos_persona` | Uno o más de `hija_hijo`, `mascota`, `adulto_dependiente`, `hogar` |
| `requiere_colegio` | `true` solo con `tipos_persona = ["hija_hijo"]`. Se ofrece solo si la persona tiene `va_al_colegio = true` |
| `recurrencia_sugerida` | `null` (sin repetición sugerida) o `{tipo, cada, dias, dia_mes}`, con `tipo` ∈ diaria/semanal/mensual/anual/cada_n (§6.7), `cada` ≥ 1, `dias` = días de la semana (puede ir vacío) y `dia_mes` 1–31 o `null` |
| `minutos_estimados` | Uno de 5, 15, 30, 60 o 120: las opciones de §6.11. Editable |
| `seguimiento_meses` | Solo los cinco de §5.3: Dentista 6, Veterinario 12, Antiparasitario 3, Revisión técnica 12 y Permiso de circulación 12. Todos los demás, `null`. Si hay seguimiento, `recurrencia_sugerida = null`, para no duplicar la repetición |
| `obligatoria_5_3` | Marca de trazabilidad: `true` en las 41 de la fuente |

**Datos que la familia completa:** una recurrencia semanal con `dias: []` o mensual con `dia_mes: null` está incompleta **a propósito**. remo no inventa qué día saca cada familia la basura ni cuándo vence su luz. 3.1 la guarda tal cual. Qué hace 3.2 con una recurrencia incompleta (por ejemplo, no generar tareas hasta completarla) se decide en 3.2, no aquí.

**Prohibido en el catálogo:**
- titular sugerido;
- género, parentesco o rol familiar;
- valores de salud distintos de los cinco de §5.3;
- frases del corpus oficial de inteligencia.

## 3. Contrato de activación (§6.1, pasos 5 y 6, y §6.11)

**Qué plantillas se ofrecen a una persona a cargo:** las de su `tipo`. Las que tienen `requiere_colegio` se ofrecen solo si `va_al_colegio`. No se ofrecen plantillas a personas archivadas.

**Activación (un toque):**
- crea una responsabilidad con `persona_a_cargo_id`, el ámbito de la familia que tiene el nombre de la plantilla, y `titulo`, `recurrencia`, `minutos_estimados`, `seguimiento_meses` y `plantilla = id` copiados de la plantilla;
- todo queda editable después, en 3.7.

**Titular:**
- **Un solo integrante activo:** queda como titular sin preguntar. El servidor lo decide e ignora lo que mande el cliente.
- **Varios integrantes activos:** la persona elige de forma explícita una de tres opciones:
  - `yo`: titular = quien activa.
  - `otro`: §6.11, cambiar el titular a OTRA persona siempre genera una propuesta. La responsabilidad queda **sin titular** (`titular_id = null`) y se crea una propuesta `nueva_responsabilidad` de quien activa para la persona elegida, en estado `enviada`. Aceptarla o declinarla es la tarea 4.1. En 3.1 solo se crea.
  - `sin_titular`: explícito. Queda «Sin titular». El aviso de responsabilidades sin titular es de 3.5 y 3.7.
- **La persona elegida en `otro`:** debe ser integrante activa de la misma familia y distinta de quien activa.

**Duplicado:** la misma plantilla para la misma persona a cargo, con otra responsabilidad no archivada de esa plantilla.
- **No crea nada** y devuelve la existente con estado `duplicada`.
- **Sí se permite:**
  - la misma plantilla para otra persona (Dentista para dos hijos);
  - volver a activarla si la anterior está archivada;
  - una responsabilidad libre con el mismo título, porque no lleva `plantilla`.

**Reintento (idempotencia):** el cliente manda un `uuid` propio para la responsabilidad.
- Repetir la llamada con el mismo id devuelve el mismo resultado, sin crear nada.
- Si el id ya existe con otra persona o plantilla, se rechaza con `ID_EN_USO`.

**Validaciones del servidor:**
- la cuenta es integrante activa de la familia;
- la persona a cargo pertenece a la familia, no está archivada y su tipo admite la plantilla;
- el ámbito pertenece a la familia;
- el `id` de la plantilla existe en el catálogo v1.

El catálogo vive en el código, así que el `id` y el tipo los valida la acción del servidor. La pertenencia la valida la función de base de datos.

**Actividad:** cada activación escribe en `actividad` una fila `tipo = 'responsabilidad_agregada'`, `objeto_tipo = 'responsabilidad'`, con persona a cargo y ámbito, y `en_actividad = true` (§5.2).

**Prohibido:**
- asignar un titular por defecto que no sea el integrante único;
- texto que nombre conductas de personas (§6.19).

## 4. Persistencia: qué requiere 3.1 y qué espera

**Ya existe y no se modifica:**
- `responsabilidades` (`0005`), con la columna `plantilla text`;
- `propuestas` y `actividad` (`0007`);
- `personas_a_cargo` y `ambitos` (`0002`).

**El catálogo base NO va a la base de datos:** es un archivo versionado del código, validado con Zod y con pruebas. Una tabla global duplicaría la fuente.

**`plantillas_familia` (plantillas propias de la familia) espera a la tarea 3.7,** que es la que incluye «plantillas propias» (§13.3 y §6.11). No se crea en 3.1.

**La migración 0010 de 3.1 es mínima y solo agrega cosas.** Contiene únicamente:
1. **Índice único parcial** `responsabilidades_plantilla_unica` sobre `(familia_id, persona_a_cargo_id, plantilla)`, `where plantilla is not null and estado <> 'archivada'`.
2. **Función `public.activar_plantilla(...)`:**
   - `security invoker`, `set search_path = ''`, `grant execute` **solo** a `service_role`;
   - mismo patrón que `guardar_captura` de `0005`;
   - hace en una transacción las validaciones de pertenencia, la regla del titular, la inserción de la responsabilidad, la propuesta (si es `otro`) y la actividad;
   - la idempotencia es por id, y el duplicado se detecta con el índice;
   - devuelve `jsonb` con `estado` (`activada` o `duplicada`), `responsabilidad_id`, `titular_id` y `propuesta_id`.

**Requisitos del borrador:**
- **Aislamiento:** toda referencia lleva `familia_id` y claves foráneas compuestas.
- **Permisos y RLS:**
  - RLS sigue activa;
  - **no** se crean políticas abiertas;
  - **no** se dan permisos a `anon` ni a `authenticated`;
  - no se cambian ni se borran datos existentes.
- **Consultas «antes»,** en `supabase/verificaciones/0010_antes.sql`: contar los duplicados que harían fallar el índice (debe dar 0), y comprobar que la función y el índice no existen.
- **Consultas «después»:**
  - el índice y la función existen, con sus permisos;
  - prueba transaccional con `rollback`, que cubra: un integrante; varios con `yo`, `otro` y `sin_titular`; duplicado; reintento; otra familia rechazada; persona archivada rechazada.
- **Vuelta atrás:** `drop function public.activar_plantilla(...)` y `drop index public.responsabilidades_plantilla_unica`.
- **Archivos de verificación:** `supabase/verificaciones/0010_antes.sql`, `0010_despues.sql` y `0010_prueba.sql` (la prueba transaccional), con la misma convención de las migraciones 0005–0008.
- **CI:** se agrega a `sql-fase-2.yml`, que corre sobre un PostgreSQL aislado, **antes** de cualquier aplicación. Dos ajustes obligatorios, comprobados por el auditor en el archivo:
  - el bucle de aplicación usa `supabase/migrations/000*.sql`, que **no recoge `0010`**: se cambia a `supabase/migrations/00*.sql` (sigue en orden alfabético y no recoge `HISTORIAL.md`);
  - la lista de verificaciones es explícita: se agregan `0010_despues.sql` y `0010_prueba.sql`. `0010_antes.sql` se corre a mano en el proyecto real, en lectura, antes de aplicar.
- **Independencia de 0008:** la CI aplica `0008`, pero producción no lo tiene. Por eso `0010` no puede usar nada creado por `0008` (`gestionar_resultados_interpretados`).
- **Número:** `0010`. `0008` existe sin aplicar y no se toca ni se renumera. El ejecutor vuelve a confirmar `list_migrations` en lectura.

**Aplicación:** la propietaria ya autorizó aplicar la migración de 3.1, y no se le vuelve a pedir. **Esa autorización vale solo para el archivo `0010` que el auditor apruebe por escrito en su revisión S-4.** Si el archivo cambia después de esa aprobación, se vuelve a revisar.

## 5. Las tres etapas de 3.1

| Etapa | Contenido | Termina cuando | ¿Cierra 3.1? |
|---|---|---|---|
| **A · Preparación** | Catálogo en el código (copia idéntica del JSON aprobado), contrato Zod, lógica pura de oferta y activación, borrador 0010 con sus pruebas SQL, y pruebas del arnés | Arnés y CI SQL en verde; entrega S-4 | No |
| **B · Migración** | Revisión del auditor; aplicación de 0010 en Supabase con la autorización ya registrada; consultas «después» en el proyecto real, sin leer filas familiares | Historial actualizado (`HISTORIAL.md`) con su versión | No |
| **C · Cierre** | Acción del servidor `activarPlantillaAccion` y pantalla de los pasos 5 y 6 (ver abajo), recorrido de navegador, guía 4.0 | Criterios de la sección 6 | **Sí** |

**Pantalla de la etapa C:**
- **Ruta:** `/familia/[familiaId]/plantillas`.
- **Se llega:** después de crear la familia y desde Familia, con «Agregar desde plantillas».
- **Paso 5:** plantillas agrupadas por persona a cargo; un toque activa cada una.
- **Paso 6:** titular con un toque, solo si hay más de un integrante.
- **«Saltar»** siempre disponible.
- **Diseño:** la guía 4.0 manda. Si falta un componente en la guía: S-11.

## 6. Criterios para dar 3.1 por terminada (y acreditar el hito 3.1, +4 → 27 %)

1. 60 plantillas validadas por prueba:
   - el recuento total y por ámbito;
   - las 41 obligatorias presentes con su título;
   - los ids únicos;
   - los minutos dentro de las opciones;
   - los 5 seguimientos exactos y los demás nulos;
   - sin palabras prohibidas;
   - copia idéntica al JSON aprobado (SHA-256).
2. Pruebas de la lógica pura:
   - oferta por tipo y por colegio;
   - un integrante sin pregunta;
   - varios integrantes con `yo`, `otro` y `sin_titular`;
   - duplicado y reactivación tras archivar.
3. 0010 aplicada tras la revisión S-4, con su prueba SQL verde en la CI y las consultas «después» en el proyecto.
4. Aislamiento: una cuenta de otra familia no puede activar ni ver; probado en SQL y en el servidor.
5. Recorrido de navegador:
   - activar con 1 integrante, sin que se pregunte el titular;
   - activar con 2 integrantes, eligiendo `otro`, lo que crea la propuesta y deja la responsabilidad «Sin titular»;
   - el duplicado no crea una segunda responsabilidad;
   - 360 px, claro y oscuro.
6. `npm run arnes` y toda la CI en verde en el commit integrado en `fase-3`.
7. Documentación con evidencia, límites y vuelta atrás.

**No basta** con preparar el catálogo ni con aplicar el DDL.

## 7. Vuelta atrás de esta decisión

Documental. Si el catálogo cambia, se emite una versión nueva con su propia decisión. Las responsabilidades ya creadas conservan su `plantilla` y sus valores editados.
