# Dictamen del auditor · S-4 · tarea 3.1 · borrador 0010

**Fecha:** 10-dic-2026. **Responde a:** consulta S-4 del ejecutor (rama `ejecutor/fase3-3-1a-2026-12-10`, implementación `79f5d08e2e2a8e5270c5b014caf6787de5542cf0`, punta revisada `30606402ed5aea80b15961d44595662881171607`). **Rige:** [DECISION-3-1-CATALOGO.md](DECISION-3-1-CATALOGO.md).

## 1. Conclusión

**APROBADO PARA ETAPA B.**

- **Archivo aprobado:** `supabase/migrations/0010_activar_plantillas.sql`.
- **SHA-256 aprobado:** `e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80`.
- La aprobación vale **solo** para ese archivo con esa huella. Si cambia un solo byte, hace falta una nueva revisión S-4. Con esta aprobación se cumple la condición de la autorización de la propietaria ya registrada para aplicar la migración de 3.1, que **no se vuelve a pedir**.
- **Esto no cierra 3.1.** El avance sigue en 23 %. El hito 3.1 (+4 → 27 %) exige los criterios de la §6 de la decisión, que incluyen la etapa C.

## 2. Qué comprobé y cómo

| Comprobación | Resultado | Tipo de evidencia |
|---|---|---|
| Huellas: catálogo en docs, copia en `src/core/contracts/` y 0010 | `5c1207dc…0bd`, `5c1207dc…0bd`, `e4b48209…2e80` | **Reproducido** (`sha256sum`) |
| Diferencia `f2ef206..30606402`: solo los 14 archivos autorizados; el workflow SQL solo con los dos cambios ordenados | Conforme | **Reproducido** (`git diff`) |
| `npm run arnes` (incluye ESLint, tsc y Vitest) | 489/489 en 60 archivos | **Reproducido** en local |
| PostgreSQL aislado (16.15, local), **con 0008**: migraciones `00*.sql` y las verificaciones de la CI, 0010 incluida | Todo aprobado | **Reproducido** |
| PostgreSQL aislado, **sin 0008** (como producción): 0001–0007 y 0009, `0010_antes` (dio `0` y `t\|t`), 0010, `0010_despues` y `0010_prueba` | Todo aprobado. 0010 no depende de 0008 | **Reproducido** |
| Concurrencia, dos sesiones con UUID distintos para la misma persona y plantilla | Una `activada` y una `duplicada` que apunta a la misma responsabilidad | **Reproducido** |
| Concurrencia, dos sesiones con el **mismo** UUID | Las dos responden `activada` con el mismo id; 1 responsabilidad por plantilla y 1 actividad por alta | **Reproducido** |
| Atomicidad: un disparador temporal hace fallar el `insert` de `actividad` | Error propagado y **0** responsabilidades creadas, sin efecto parcial | **Reproducido** (disparador solo en la base local) |
| Permisos: `authenticated` ejecuta la función | `permission denied` | **Reproducido** |
| Vuelta atrás: `drop function` y `drop index` dentro de una transacción | Ambos objetos desaparecen | **Reproducido** (con `rollback`) |
| CI remota: arnés 48558471304 y 48559324771; SQL aislado 48558471851; navegador 48558471264; Vercel del commit | Todas en `success`. El registro del SQL muestra que se aplicó 0010 y que se corrieron `0010_despues` y `0010_prueba` | **Leído** por la API de GitHub, no reproducido |
| Historial real (`list_migrations`) | No lo consulté en esta revisión. Me baso en la lectura del ejecutor y en la mía del 10-dic, que coinciden | **No reproducido**: se repite en la etapa B |

## 3. Revisión por área

**A. Catálogo y contrato.**
- **Copia y contenido:** la copia es idéntica byte a byte. Están las 60 plantillas, con el reparto aprobado, las 41 obligatorias y los cinco seguimientos exactos. Los minutos están dentro de las opciones, el colegio solo se exige a `hija_hijo` y no hay palabras prohibidas.
- **Contrato:** el esquema Zod es estricto, así que una plantilla con un campo `titular` no se acepta, y vuelve a comprobar seguimientos y colegio.
- **Fronteras:** Zod solo se usa en `contracts` y la regla de fronteras sigue igual (importar el JSON es relativo y la regla lo permite).

**B. Lógica pura.** Conforme con la decisión:
- **Oferta:** se filtra por tipo y colegio; una persona archivada no recibe ofertas.
- **Integrante único:** queda como titular y el modo se ignora.
- **Varios integrantes:** el modo es obligatorio. «otro» deja el titular en null y propone a un integrante activo distinto del autor.
- **Extras:** valida el autor (`FUERA_DE_FAMILIA`) y copia la recurrencia sin mutar el catálogo (hay prueba).

**C. SQL y seguridad.**
- **Orden de validación:**
  1. autor activo;
  2. persona de la familia y no archivada;
  3. ámbito de la familia por nombre;
  4. datos;
  5. idempotencia por id;
  6. duplicado;
  7. titular;
  8. inserción.
- **Atomicidad:** las inserciones de propuesta y actividad van en la misma llamada. Un error deshace todo; solo el `insert` de la responsabilidad tiene su propio subbloque para capturar `unique_violation`.
- **Colisiones:** se resuelven por UUID (mismo id y mismos datos dan el mismo resultado; otros datos dan `ID_EN_USO`) o por duplicado (`duplicada`). Si no es ninguno de los dos casos, el error se vuelve a lanzar.
- **Seguridad de la función:** `security invoker`, `search_path = ''`, `execute` solo para `service_role` y nada para `public`. No crea políticas y no toca datos existentes. La comprobación «después» verifica RLS en las tres tablas.

**Límites aceptados (no bloquean):**
1. **Responsabilidad archivada:** un reintento con el id de una responsabilidad ya archivada devuelve `activada` con esa responsabilidad. Es coherente con «mismo id, mismo resultado».
2. **`ID_EN_USO`:** revela que un UUID existe en otra familia. El riesgo es despreciable, porque el id es aleatorio y no expone contenido.
3. **Valores no comprobados por la base:** la base no comprueba que el título, los minutos o la recurrencia coincidan con el catálogo. Por diseño, eso lo garantiza la acción del servidor (ver D).
4. **Integrante retirado a mitad de camino:** el recuento de integrantes activos no bloquea las altas concurrentes de integrantes. La carrera teórica (un integrante retirado justo entre el recuento y la inserción) solo afecta a si se pregunta el titular, no a la pertenencia.
5. **Alcance de la vuelta atrás:** solo quita la función y el índice. Las responsabilidades, propuestas y actividades creadas siguen existiendo y no se borran nunca de forma automática. Sin el índice, ya no se impiden duplicados nuevos.

**Mejoras para la etapa C (no bloquean B):**
- **M1. Catálogo inmutable:** `ofrecerPlantillas` devuelve referencias a objetos del catálogo. Hay que congelarlo en profundidad (`Object.freeze` recursivo) en `plantilla.ts` y agregar una prueba de que no se puede mutar.
- **M2. Mensaje para persona archivada:** a una persona archivada, la lógica pura le responde `TIPO_NO_ADMITIDO`, mientras la base responde `PERSONA_INVALIDA`. La acción debe mostrar el mismo mensaje en los dos casos (ver D). No hace falta un código nuevo.
- **M3. Prueba de atomicidad versionada:** agregar a `0010_prueba.sql` la prueba de atomicidad (un disparador temporal dentro de la transacción de prueba, que se deshace con `rollback`). Ese archivo es de verificación: cambiarlo no altera la huella de 0010.

**D. Frontera con la etapa C** (requisitos obligatorios de la acción):
1. **Cuenta:** sale siempre de `cuentaActual()`, es decir, de la cookie. Nunca del cliente. Si falta, `SESION_INVALIDA` y se redirige a `/entrar`.
2. **Pertenencia:** se verifica con `almacenFamiliaActual(familiaId)` o con `verFamilia` antes de nada, y la vuelve a verificar la función SQL.
3. **Qué manda el cliente:** solo `familiaId`, `personaId`, `plantillaId`, `responsabilidadId` (UUID generado una vez por intento y reutilizado en los reintentos), `modo` y `paraId`, validados con Zod en el borde.
   - **Lo que no se acepta del cliente:** título, ámbito, recurrencia, minutos ni seguimiento. Salen de `prepararActivacion(plantillaId, …)`, es decir, del catálogo aprobado.
   - **Datos que lee el servidor:** el tipo de la persona, `va_al_colegio`, `archivada_en` y la lista de integrantes activos se leen en el servidor, nunca se toman del cliente.
4. **Recurrencias incompletas:** se guardan tal cual (por ejemplo `dias: []` o `dia_mes: null`). No se inventan días ni fechas. La pantalla no muestra un día que no existe.
5. **Respuestas:** `activada` y `duplicada` son resultados normales, no errores.
   - **Duplicada:** se muestra «Ya está activa» y se ofrece ir a ella o seguir.
   - **Errores:** se muestran en lenguaje claro, sin códigos, anunciados con `role="status"` o `aria-live="polite"`, y el foco no se pierde.
   - **Lo que no se hace:** no se reintenta en silencio con otro UUID.

## 4. Vuelta atrás de este dictamen

Es documental. Si aparece evidencia que lo invalide antes de aplicar, se revoca la aprobación por escrito. Si aparece después de aplicar, la reversión de la función y el índice la ordena el auditor, con los límites del punto 5 de la §3.
