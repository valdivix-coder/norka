# Encargo IA V8 · remo entiende a tu familia en un toque

**Fecha:** 12-dic-2026. **Autor:** modelo auditor. **Para:** modelo ejecutor.
**Base:** este archivo llega en la rama `claude/encargo-ia-v8` (un solo commit sobre `fase-4` @ `b72485e`). El primer paso del mensaje de inicio es integrarla en `fase-4` por avance rápido; desde ahí, toda rama V8 sale del `fase-4` más reciente.
**Material listo para copiar:** `docs/inteligencia/v8/` (SQL probado y código del núcleo probado, con huellas SHA-256 en la sección 13).
**Reemplaza** la propuesta de apodos como columna de arreglo de `RUTA-IA-UNIVERSAL-V8.md` (rama `claude/plan-ia-universal`): manda la tabla `apodos` de la migración 0022.

Este encargo **manda en todo lo que toca la inteligencia V8**. Para todo lo demás sigue rigiendo `docs/ENCARGO-EJECUTOR.md`, y sus reglas absolutas (sección 2) se aplican **siempre**, también aquí. Si encuentras un choque entre los dos documentos, aplica la señal S-10 y no decidas.

**Adenda A5 (21-dic-2026), al final de este archivo:** custodia, sello y medición del examen humano y continuidad. Manda sobre V8-8, V8-9 y V8-10 donde difiera.

**Cómo leer este encargo:** completo, una vez, antes de la primera tarea. Después, en cada respuesta, relee solo la sección de la tarea en curso y las secciones 3, 4 y 12.

---

## 0. Qué tienes que lograr, en una frase

Que cualquier familia escriba o dicte como habla en Chile («pídele al Pancho que saque la basura el martes», «dentista de la Sofi mañana a las 4») y remo lo deje **ordenado al tiro**: con persona, ámbito, fecha y hora correctos o, si falta algo, **una sola pregunta que se responde con un toque**. Sin inventar nada, sin enviar datos fuera de remo y sin costo.

## 1. Autorizaciones de la propietaria, ya registradas

El 12-dic-2026, en la conversación con el auditor, la propietaria escribió:

> «Apruebo la sugerencia. También autorizo la aceptación de todas las recomendaciones. Apruebo la implementación de migraciones […]»

El auditor las registra así, y el mensaje de inicio que te pegará la propietaria (sección 14) las repite con sus frases exactas:

| ID | Qué queda autorizado | Alcance exacto |
|---|---|---|
| A-1 | **P3:** no correr el C6 de V7.7 por separado; su regla («recurrencia sin fecha explícita → `plazo_fecha` null») pasa a V8 | Ya está dentro del motor local (`entender-cl.ts`) |
| A-2 | **P4:** la línea V7.8.x / R1 / R2 / D2 queda como antecedente cerrado | No se borra ninguna rama; no se retoma; la reserva R2 sigue cerrada |
| A-3 | **P5:** apodos opcionales escritos por la familia | Tabla `apodos` (migración 0022). La IA nunca crea ni infiere apodos |
| A-4 | **P1:** piloto de IA **solo para la familia de la propietaria**, con seudonimización y consentimiento | Solo en las tareas V8-9 y V8-10, y solo después de las frases de Gemini de la sección 12 |
| A-5 | Migraciones **0021** y **0022** | El auditor ya las revisó y probó (sección 13). Se aplican con las frases «Autorizo aplicar la migración 0021» y «Autorizo aplicar la migración 0022», que vienen en el mensaje de inicio |
| A-6 | Integrar cada entrega V8 en `fase-4` | Solo por avance rápido, con arnés, navegador y SQL en verde, sin tocar `evals/solicitud*.json`. Frase en el mensaje de inicio |
| A-7 | Dictamen S-5 pendiente de la tarea 4.0 (rama `ejecutor/fase4-4-0-movimiento-2026-12-12`) | **Aprobada la opción A** (tarea V8-0) |

**No queda autorizado (necesita otra frase, en su momento):**
- ninguna consulta a Gemini (sección 12, frases G-1, G-2 y G-3);
- adoptar V8 como versión por defecto de la IA (G-3);
- fusionar en `main` o desplegar producción (regla absoluta 5; S-9);
- la credencial de Gemini: **la agrega la propietaria**, nunca tú (tarea V8-10).

## 2. La experiencia que vas a construir

Todo esto ya está decidido. No lo cambies, no lo «mejores» y no agregues nada.

**2.1 Mientras escribe (hoja Capturar, guía 4.0 §7.33).** 400 ms después de que la persona deja de escribir, bajo el campo aparece la etiqueta **«ENTENDÍ»** (tinta-suave, nunca lima) y una tarjeta por cada acción entendida. Cada tarjeta muestra:
- la pastilla del ámbito;
- el **título limpio**, sin las palabras de fecha u hora que ya quedaron como dato;
- **fichas en orden fijo:** Plazo · Ámbito · Persona a cargo · Titular, más Monto si el ámbito es Pagos y finanzas.

El motor corre **en el teléfono**: es instantáneo y funciona sin conexión. Mientras espera los 400 ms se ve la silueta.

**2.2 Una sola pregunta.** Si a una acción le falta un dato, bajo sus fichas aparece **una** fila de opciones de un toque (§7.10). La prioridad es:
1. «¿Para quién es?», con los avatares;
2. «¿De qué se trata?», con los ámbitos;
3. «¿Para cuándo?», con las alternativas o Hoy, Mañana y «Otra…»;
4. «¿A qué hora?», con las dos horas posibles.

La pregunta **nunca bloquea el envío**. Lo que se toque antes de enviar se aplica al guardar.

**2.3 Enviar guarda siempre**, como hoy (con o sin conexión). Después, el servidor aplica la misma comprensión y la tarjeta «Entendí» queda sobre la pantalla con los objetos reales.

**2.4 Corregir con un toque.** Tocar una ficha reemplaza la fila de fichas por sus opciones (máximo 5 más «Otra…»). Un toque guarda el cambio. **Si la persona cambia el ámbito, remo aprende la palabra para esa familia** y muestra «Anotado. La próxima vez lo ordeno así.».

**2.5 Para quién va.**
- **Persona a cargo:** los avatares de hijas e hijos, mascotas y El hogar.
- **Titular:** «Pedírselo a…» con los avatares de los otros adultos. Crea una **propuesta**, nunca una asignación. Solo se habilita cuando la acción ya no tiene preguntas.
- Si el texto ya lo pide («que el Pablo…», «pídele al Pancho…», «Pablo, ¿puedes…?»), la propuesta se crea sola.

**2.6 Apodos.**
- En la ficha de cada persona hay un campo opcional «Apodos».
- Si la persona elige con un toque a quién se refería un nombre que remo no conocía («el Benja»), la tarjeta ofrece «¿«Benja» es Benjamín? Sí, guardar apodo». Un toque lo guarda y desde ahí remo lo entiende.

**2.7 Deshacer** deja todo como antes, con un toque.

**2.8 Voz.** Como hoy: un toque graba y otro envía. La tarjeta «Entendí» queda 5 s junto al aviso; si se toca una ficha, queda abierta.

**2.9 Privacidad.** El motor local no envía nada fuera de remo. Lo aprendido (apodos y pistas) queda solo dentro de esa familia y se borra con «Olvidar lo aprendido». La IA de Gemini es **opcional y solo piloto** (tareas V8-9 y V8-10).

**2.10 Lenguaje.** Español de Chile, cálido y neutro. La app habla de tareas, nunca de conductas. Sin las palabras prohibidas de §6.19. Los textos exactos están en la sección 9: **no escribas textos propios**.

## 3. Reglas fijas de este encargo

1. **Una tarea por respuesta,** en el orden de la sección 5. No adelantes tareas.
2. **Rama por tarea:** `ejecutor/v8-<número>-<tema>`, por ejemplo `ejecutor/v8-1-migraciones`, creada desde el `fase-4` más reciente.
3. **Copias exactas:** los archivos de `docs/inteligencia/v8/` se copian **byte a byte** con `cp`. Después corres `sha256sum` sobre el original y la copia y pegas las dos salidas, que deben coincidir con la sección 13.
   - **No edites ni una coma** de un archivo copiado.
   - Si no compila o una prueba copiada falla: **V-1**. No lo arregles tú.
4. **Archivos que no tocas en todo el encargo:**
   - `src/core/contracts/interpretacion.ts` (contrato §6.2);
   - `src/data/prompt-captura.ts`;
   - `src/core/usecases/revisar-interpretacion.ts`;
   - todos los `validar-interpretacion-v7*.ts` y `seudonimizar.ts`;
   - `evals/captura-cl.json` y todo `evals/solicitud*.json` (única excepción: `evals/solicitud-v8.json`, en V8-9 y solo con su frase);
   - las migraciones 0001 a 0020;
   - `ConsentimientoCaptura.tsx`, salvo lo que diga V8-10.
5. **Límite S-14 de este encargo**, sin contar los archivos copiados de `docs/inteligencia/v8/` ni los documentos de la regla 12:

   | Tareas | Archivos | Líneas agregadas o cambiadas |
   |---|---|---|
   | V8-4 | 16 | 1600 |
   | V8-3, V8-5, V8-6, V8-9, V8-10 | 14 | 1100 |
   | Las demás | 10 | 600 |

   **Ninguna dependencia nueva.** Si lo superas: S-14.
6. **Nunca registres texto** de capturas, títulos, nombres ni apodos en `console.*`, en errores ni en métricas. Solo categorías técnicas (`"conflicto"`, `"conexion"`, etc.).
7. **Todo lo que hable con la base** pasa por un adaptador en `src/data/`, con la forma de `src/data/capturas-supabase.ts`:
   - solo servidor (`typeof window!=="undefined"` → error);
   - URL `https:`;
   - `cache:"no-store"`, `redirect:"error"`, `AbortSignal.timeout(10000)`;
   - filtros `familia_id=eq.` y comprobación de que cada fila trae ese `familia_id`.
8. **Acciones de servidor** con la forma de `src/app/familia/captura-acciones.ts`:
   - `esUuid` en cada id;
   - `cuentaActual()` igual a `cuentaEsperada`;
   - `try/catch` que devuelve `{ok:false,motivo}` con un motivo de una lista cerrada.
9. **Interfaz:**
   - solo tokens y clases de `src/app/tokens.css` y `src/components/interfaz/interfaz.module.css`;
   - las clases nuevas van al final de `interfaz.module.css`, con los valores exactos de la sección 8;
   - íconos con `Icono` (`src/components/Icono.tsx`);
   - avatares con el componente de avatar que ya usa `PersonasReales.tsx` (`AvatarPersona`).
10. **Fecha de hoy en el servidor** (zona de Santiago). Usa exactamente esta línea:
    `new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())`.
11. **Verificación de cada tarea:**
    - `npm run arnes`;
    - si tocaste interfaz, `npm run build` y el navegador (`bash tests/navegador/ejecutar.sh`);
    - si tocaste `supabase/**`, la CI `sql-fase-2`.
    Pega las salidas reales.
12. **Documentar** al cerrar cada tarea: `docs/AHORA.md` (entrada nueva arriba), `docs/IMPLEMENTATION_STATUS.md` y `docs/fases/FASE-4.md` (créalo si no existe, con una sección «Pista V8»). Cada entrada lleva evidencia, límites y vuelta atrás.
13. **Integración:**
    - con la tarea verde, avanza `fase-4` por avance rápido hasta tu rama (A-6): con git, o por la API con `PATCH /repos/valdivix-coder/norka/git/refs/heads/fase-4` y `{"sha":"<sha de tu rama>","force":false}`;
    - si no es avance rápido, **no fuerces** ni hagas rebase de `fase-4`: S-13, como dice el encargo base.
14. **Formato de respuesta:** el de `docs/ENCARGO-EJECUTOR.md` §7, con sus 7 apartados.
15. **Si la propietaria tarda en algo que bloquea V8** (corpus, credencial, frases de Gemini): avanza la siguiente tarea V8 desbloqueada, en orden. Las tareas V8-0 a V8-7 no dependen de nadie más que de las frases del mensaje de inicio. Si no queda ninguna desbloqueada, sigue lo que indique `docs/AHORA.md` para la fase 4; si no indica nada que se pueda implementar, detente y dilo en el apartado 7. La V8 tiene prioridad sobre las tareas 4.1 a 4.7.

## 4. Señales propias de V8 (además de S-1 a S-17)

| Código | Detente y consulta al auditor si… |
|---|---|
| V-1 | Una prueba copiada de `docs/inteligencia/v8/` falla, o `sha256sum` no coincide |
| V-2 | `_antes.sql` no devuelve todo `true`, o `_despues.sql` falla en Supabase |
| V-3 | La guarda `entender-cl-corpus.test.ts` baja de su línea base |
| V-4 | Necesitas un texto de interfaz que no está en la sección 9 |
| V-5 | Algo de la sección 2 parece imposible con los componentes actuales |
| V-6 | Ibas a dar un paso de V8-9 o V8-10 que llama a Gemini sin que exista su frase (G-1, G-2) o, en el piloto, sin consentimiento |

## 5. Mapa de tareas

| Tarea | Qué | Gemini | Migración | Apoya hitos (no los declares acreditados) |
|---|---|---|---|---|
| V8-0 | Cerrar 4.0 (S-5 aprobado) y CI de `fase-4` | No | No | — |
| V8-1 | Migraciones 0021 y 0022, copia, CI y aplicación | No | **Sí (A-5)** | — |
| V8-2 | Motor local `entender-cl.ts` y su guarda | No | No | 1.2 |
| V8-3 | Datos y acciones de servidor de la comprensión local | No | No | — |
| V8-4 | Tarjeta «Entendí» después de enviar | No | No | 5.1, 5.3 |
| V8-4.1 (adenda A4) | Barrera de efectos y ajustes fieles; no es hito | No | No | — |
| V8-5 | Vista previa en la hoja, pregunta previa y «Por revisar» de un toque | No | No | 5.1, 5.2 |
| V8-6 | Apodos y «Olvidar lo aprendido» | No | No | 6.1 |
| V8-7 | Sincronización sin conexión: comprender todo lo enviado | No | No | 5.3 |
| V8-8 | Corpus humano nuevo, sellado (lo escriben personas) | No | No | 1.4 |
| V8-9 | Candidata V8 con IA (seudonimización con apodos, fusión con local) y medición | **Sí (G-1, G-2)** | No | 1.3, 1.5 |
| V8-10 | Piloto privado: consentimiento, interruptores y credencial | Sí (G-3 previo) | No | 6.1, 6.3 |
| V8-11 | Métricas no sensibles y acta V8 | No | No | 6.4 |

---

## 6. Tareas en detalle

### V8-0 · Cerrar 4.0 y preparar la CI de `fase-4`

**Rama:** sigue en `ejecutor/fase4-4-0-movimiento-2026-12-12` (su punta es `d355565`, que ya contiene `9dcf69a`). Si la punta remota no es `d355565`: S-10.

0. Trae a la rama lo que ya está en `fase-4` (incluye este encargo): `git fetch origin fase-4 && git merge --no-edit origin/fase-4`. El auditor comprobó que la fusión es limpia: este encargo no toca ningún archivo de la rama 4.0. Si git muestra un conflicto: S-10.
1. En `tests/navegador/captura.py`, quita `force=True` **solo** de los `click(force=True)` del botón «Capturar por voz».
   - Antes: `grep -n 'Capturar por voz",exact=True).click(force=True)' tests/navegador/captura.py` debe mostrar **3** líneas.
   - Después: el mismo `grep` muestra **0** líneas.
   - Los clics de «Enviar dictado» **conservan** `force=True`. Comprueba con `grep -c 'Enviar dictado",exact=True).click(force=True)' tests/navegador/captura.py`: antes y después debe dar **2**.
   - Motivo, dictado por el auditor: quitar `force` hace la prueba más estricta, porque el botón debe estar realmente a la vista. No es debilitar una prueba.
2. En `.github/workflows/sql-fase-2.yml`, línea `branches:`, agrega `fase-4` después de `fase-3`. Queda: `branches: [fase-2, fase-3, fase-4, 'ejecutor/**', 'claude/**']`.
3. En `.github/workflows/navegador-fase-1.yml`, línea `branches:`, agrega `fase-4` después de `fase-3`.
4. Corre `npm run arnes` y el navegador completo. Haz push y espera los check-runs `arnes`, `navegador-fase-1` y (si aplica) `sql-fase-2` en verde.
5. Anota bajo la consulta S-5 de `docs/inteligencia/CONSULTAS-AUDITOR.md`: «Respuesta del auditor (12-dic-2026): opción A aprobada; ver ENCARGO-IA-V8 §6 V8-0».
6. Agrega arriba de `docs/AHORA.md` y de `docs/IMPLEMENTATION_STATUS.md` (como sección `##`, antes de tu entrada de cierre de 4.0) el registro del auditor del anexo A, copiado tal cual.
7. Integra en `fase-4` (A-6).

**Hecho cuando:**
- los tres check-runs están en `success` en el commit integrado;
- `fase-4` apunta a ese commit.

**Vuelta atrás:** `git revert` del commit.

### V8-1 · Migraciones 0021 (comprensión local) y 0022 (apodos)

**Rama:** `ejecutor/v8-1-migraciones`.

**Qué hacen (para que lo expliques a la propietaria):**
- **0021:**
  - `aplicar_comprension_local`: aplica el plan del motor local sin consentimiento de IA, porque nada sale de remo;
  - `ajustar_resultado`: ajuste de un toque, con aprendizaje acotado de palabras;
  - `olvidar_pistas`;
  - tabla `pistas_ambito`.
- **0022:**
  - tabla `apodos`;
  - `guardar_apodos`;
  - `clave_apodo`.
- Todas las funciones son `security invoker` con `search_path` vacío, solo para `service_role`, con RLS sin políticas. Son aditivas: no cambian nada existente.
- **La señal S-4 ya está resuelta para estas dos migraciones:** el auditor las escribió, las revisó y las probó (sección 13). No la levantes de nuevo por ellas. Cualquier **otra** migración sí es S-4.

1. Antes de copiar, confirma que `supabase/migrations/` llega hasta `0020_pedir_telefono.sql` y que **no existe** ningún `0021_*` ni `0022_*`. Si existe: S-10.
2. Copia, exactamente:
   ```
   cp docs/inteligencia/v8/sql/0021_comprension_local.sql supabase/migrations/0021_comprension_local.sql
   cp docs/inteligencia/v8/sql/0022_apodos.sql            supabase/migrations/0022_apodos.sql
   cp docs/inteligencia/v8/sql/0021_antes.sql   supabase/verificaciones/0021_antes.sql
   cp docs/inteligencia/v8/sql/0021_despues.sql supabase/verificaciones/0021_despues.sql
   cp docs/inteligencia/v8/sql/0021_prueba.sql  supabase/verificaciones/0021_prueba.sql
   cp docs/inteligencia/v8/sql/0022_antes.sql   supabase/verificaciones/0022_antes.sql
   cp docs/inteligencia/v8/sql/0022_despues.sql supabase/verificaciones/0022_despues.sql
   cp docs/inteligencia/v8/sql/0022_prueba.sql  supabase/verificaciones/0022_prueba.sql
   sha256sum supabase/migrations/0021_comprension_local.sql supabase/migrations/0022_apodos.sql supabase/verificaciones/002[12]_*.sql
   ```
   Compara con la sección 13. Si algo difiere: V-1.
3. En `.github/workflows/sql-fase-2.yml`, en la lista del paso «Verificar y probar sin datos reales», agrega **al final de la lista, justo antes de** `supabase/verificaciones/semana_simulada_prueba.sql`, en este orden:
   - `supabase/verificaciones/0021_despues.sql`
   - `supabase/verificaciones/0021_prueba.sql`
   - `supabase/verificaciones/0022_despues.sql`
   - `supabase/verificaciones/0022_prueba.sql`
4. Haz push y espera `sql-fase-2` en verde. Pega del registro estas 4 líneas, que deben aparecer tal cual:
   - `QA 0021: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados`
   - `QA 0021: plan local, idempotencia, aislamiento, ajuste en un toque, aprendizaje acotado, deshacer y olvido aprobados`
   - `QA 0022: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados`
   - `QA 0022: clave, reemplazo, propios, unicidad, nombres reservados y aislamiento aprobados`
5. **Aplicar en Supabase** (proyecto `yplhlooidqzqhrjbwrdp`), en este orden exacto, solo si el mensaje de inicio trae las dos frases.
   **Si no tienes conector de Supabase** (nivel N2 del encargo base): no apliques nada. Escribe «NO VERIFICADO: 0021 y 0022 sin aplicar en Supabase; falta conector» en el apartado 4 y pide en el apartado 7 que el auditor las aplique con las mismas frases. Sigue con V8-2 y V8-3, que no dependen de eso. **V8-4 no se puede probar en la vista previa hasta que las dos estén aplicadas**: dilo en su apartado 2.
   1. ejecuta `0021_antes.sql` con `execute_sql`; deben salir 6 columnas `true`. Si no: V-2;
   2. `apply_migration` con nombre `0021_comprension_local` y el contenido **exacto** del archivo;
   3. ejecuta `0021_despues.sql`; debe terminar sin error;
   4. repite los pasos 1 a 3 con `0022_antes.sql` (4 columnas `true`), `0022_apodos` y `0022_despues.sql`;
   5. **No ejecutes los `_prueba.sql` en Supabase.** Esos solo corren en la CI aislada;
   6. corre `get_advisors` (security) y pega los hallazgos nuevos. Lo esperado son avisos INFO de «RLS sin políticas» para `pistas_ambito` y `apodos`, iguales a los de las tablas anteriores.
6. Agrega dos filas a `supabase/migrations/HISTORIAL.md`, con el formato de las filas 0018 a 0020:
   - versión que devolvió Supabase;
   - fecha;
   - frase de autorización;
   - SHA-256 completo;
   - resultado de antes y después;
   - advisors.
7. Integra en `fase-4`.

**Vuelta atrás:** las funciones quedan sin llamar hasta V8-3. Una reversión DDL requiere otra migración, revisada por el auditor. Nunca borres filas.

### V8-2 · Motor local de comprensión en español de Chile

**Rama:** `ejecutor/v8-2-motor-local`.

1. Copia, exactamente:
   ```
   cp docs/inteligencia/v8/codigo/entender-cl.ts.txt          src/core/usecases/entender-cl.ts
   cp docs/inteligencia/v8/codigo/entender-cl.test.ts.txt     tests/arnes/entender-cl.test.ts
   cp docs/inteligencia/v8/codigo/entender-cl-corpus.test.ts.txt tests/arnes/entender-cl-corpus.test.ts
   sha256sum docs/inteligencia/v8/codigo/*.txt src/core/usecases/entender-cl.ts tests/arnes/entender-cl.test.ts tests/arnes/entender-cl-corpus.test.ts
   ```
2. Corre `npx vitest run tests/arnes/entender-cl.test.ts tests/arnes/entender-cl-corpus.test.ts --silent=false`. Lo esperado:
   - **36 pruebas** en verde;
   - la línea `MEDICION_LOCAL_V8 {"casos":189,"conteo":189,"acciones":236,"ambito":212,"persona":223,"fecha":224,"hora":219,"personaInventada":0,"fechaInventada":0,"horaInventada":0}`.
3. Corre `npm run arnes`. Lo esperado: 79 archivos o más, todos en verde.

**Qué hace el motor (para explicarlo, no para cambiarlo):**
- **Divide acciones:** por línea, «;», punto con mayúscula, «y hay que…» y «y + verbo».
- **Descarta:** lo negado («no compren…») y las instrucciones a la máquina, siempre que quede otra acción.
- **Personas:** reconoce nombres, apodos y primer nombre único, con o sin artículo («la Sofi»).
- **Pedidos a otro adulto:** los convierte en propuesta, nunca para quien escribe.
- **Persona que sigue a la acción siguiente:** solo dentro de la misma frase, y nunca en compras genéricas.
- **El hogar:** se asigna por palabras de la casa.
- **Ámbito:**
  1. el nombre de un ámbito propio de la familia;
  2. si no, lo que la familia enseñó (pistas);
  3. si no, el diccionario en orden fijo, con las reglas «traslado al colegio = Crianza diaria» (prompt maestro §3) y «mascota → Mascotas».
- **Fechas y horas:** con `resolverTiempo` de V7, sin cambiarlo. Entiende correcciones habladas («el martes, no, el jueves»).
- **Alternativas:** de fecha («el lunes» siendo lunes; «el finde») y de hora («a las 7»).
- **Recurrencias:** con la regla V7.7.
- **Título limpio:** quita solo las palabras de tiempo que quedaron guardadas.
- **Monto:** lo detecta para la ficha.
- **Nombre desconocido con mayúscula:** lo propone como candidato a apodo y nunca lo asigna.

**Nota:** el comentario de la cabecera de `entender-cl-corpus.test.ts` dice «tarea V8-9» para la aceptación; en este encargo esa tarea es **V8-8**. No edites el archivo por eso: el comentario no cambia el comportamiento.

**Limitación conocida, ya decidida:** una tarea que se repite y no nombra persona queda como tarea con `repeticion`. Al elegir la persona en la tarjeta, se convierte en responsabilidad (0021). La razón es que la base exige persona en las responsabilidades, y nunca se inventa.

**Vuelta atrás:** `git revert`. Nadie llama al motor todavía.

### V8-3 · Datos y acciones de servidor

**Rama:** `ejecutor/v8-3-datos-locales`. Archivos nuevos y exactos.

**Regla de fronteras:** los tipos que comparten el núcleo, los datos y la interfaz viven en el núcleo, en `src/core/usecases/comprension.ts`, punto (b). `src/data/comprension-supabase.ts` los **importa** desde ahí. Nunca al revés: la regla `norka/fronteras` lo prohíbe. Por eso **escribe primero (b) y después (a)**.

**(a) `src/data/comprension-supabase.ts`** (solo servidor). Importa `ContextoComprension`, `OpcionPersona`, `OpcionIntegrante`, `OpcionAmbito` y `ResultadoAjuste` desde `../core/usecases/comprension`, `PistaLocal` desde `../core/usecases/entender-cl` y `ElementoAplicable` desde `../core/usecases/interpretacion`. Exporta:

```ts
export type ConfigComprension={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
export async function leerContextoComprension(c:ConfigComprension):Promise<ContextoComprension>;
export async function aplicarComprensionLocal(c:ConfigComprension,capturaId:string,plan:readonly ElementoAplicable[]):Promise<{estado:"aplicada";objetos:{tarea_id:string|null;responsabilidad_id:string|null;propuesta_id:string|null}[]}|{estado:"ya_aplicada"}>;
export async function ajustarResultado(c:ConfigComprension,d:{tipo:"tarea"|"responsabilidad";id:string;revision:number;datos:Record<string,unknown>;palabras:string[]}):Promise<ResultadoAjuste>;
export async function olvidarPistas(c:ConfigComprension):Promise<number>;
export async function guardarApodos(c:ConfigComprension,d:{personaId:string|null;integranteId:string|null;apodos:string[]}):Promise<string[]>;
export class ErrorComprension extends Error{constructor(public readonly motivo:"conflicto"|"no_disponible"|"datos"|"apodo_es_nombre"|"apodo_en_uso"|"apodo_invalido"|"apodo_repetido"|"conexion"){super("COMPRENSION_"+motivo);}}
```

Lecturas de `leerContextoComprension`, todas con `familia_id=eq.<familia>` y la comprobación de familia de cada fila:

| Tabla | `select` y filtros exactos |
|---|---|
| `integrantes` | `id,familia_id,cuenta_id,color,icono,cuentas(nombre)` · `estado=eq.activo` · `order=creado_en.asc` |
| `personas_a_cargo` | `id,familia_id,nombre,tipo,color,icono` · `archivada_en=is.null` · `order=creado_en.asc` |
| `ambitos` | `id,familia_id,nombre,nombre_base,exige_plazo,color,icono` · `archivada=eq.false` · `order=orden.asc` |
| `pistas_ambito` | `familia_id,palabra,ambito_id,veces` · `order=veces.desc` · `limit=500` |
| `apodos` | `familia_id,persona_a_cargo_id,integrante_id,texto` · `limit=200` |

- `cuentaId` es el de la configuración. `autorId` es el integrante cuya `cuenta_id` es `cuentaId`. Si no existe: `ErrorComprension("no_disponible")`.
- `yo` es `true` en esa fila.
- El `nombre` de cada integrante es `cuentas.nombre`.
- `apodos` de cada persona o integrante: los `texto` de las filas de `apodos` con su `persona_a_cargo_id` o `integrante_id`, en el orden recibido.
- Colores e íconos, reutilizando lo que ya existe (no escribas reglas nuevas):
  - personas a cargo: `color = colorPersona(p.color, p.tipo)`, de `../core/usecases/personas-reales`; `icono` tal cual;
  - integrantes: `color = /^persona-[1-8]$/.test(i.color) ? "var(--"+i.color+")" : "var(--persona-1)"` (la regla de `layout.tsx`); `icono` tal cual;
  - ámbitos: `const v = ambitoEnHoy(a)` (de `../lib/familia/hoy-presentacion`), y después `color = v.color` e `icono = v.icono`.
- `hoy` sale de la regla 10 de la sección 3.

Errores de los RPC: lee `message` del cuerpo y tradúcelo así; cualquier otro mensaje es `conexion`.

| Mensaje del RPC | Motivo |
|---|---|
| `CONFLICTO_REVISION` | `conflicto` |
| `REGISTRO_AUSENTE`, `SOLO_AUTOR`, `OBJETO_CERRADO`, `CAPTURA_NO_DISPONIBLE`, `CAPTURA_MODIFICADA`, `CAPTURA_EN_PROCESO`, `CAPTURA_CONFLICTO`, `CAPTURA_INVALIDA`, `FUERA_DE_FAMILIA` | `no_disponible` |
| `DATOS_INVALIDOS`, `PLAN_INVALIDO`, `PERSONA_INVALIDA`, `AMBITO_INVALIDO`, `DESTINATARIO_INVALIDO`, `RESPONSABILIDAD_INVALIDA`, `SOLO_PROPIOS` | `datos` |
| `APODO_ES_NOMBRE`, `APODO_EN_USO`, `APODO_INVALIDO`, `APODO_REPETIDO` | el motivo de apodo correspondiente |

El cuerpo enviado a `aplicar_comprension_local` usa `p_plan`, que es el plan **sin** los campos extra de `ElementoLocal`. Solo van: `tipo, titulo, persona_a_cargo_id, ambito_id, plazo_fecha, plazo_hora, recurrencia, dirigida_a_id, ejecutor_id, por_revisar`.

**(b) `src/core/usecases/comprension.ts`** (núcleo, sin dependencias externas). Importa los tipos `AmbitoBase`, `PistaLocal`, `ContextoLocal`, `ElementoLocal` y `Duda` desde `./entender-cl`, y `ElementoAplicable` desde `./interpretacion`. Define `type Recurrencia = NonNullable<ElementoLocal["repeticion"]>` (no la importes de otro archivo). Exporta:

```ts
export type OpcionPersona={id:string;nombre:string;tipo:"hija_hijo"|"mascota"|"adulto_dependiente"|"hogar";color:string;icono:string;apodos:string[]};
export type OpcionIntegrante={id:string;nombre:string;color:string;icono:string;apodos:string[];yo:boolean};
export type OpcionAmbito={id:string;nombre:string;nombre_base:AmbitoBase|null;exige_plazo:boolean;color:string;icono:"salud"|"colegio"|"pagos"|"crianza"|"puerta"|"mascota"|"tramites"|"compras"|null};
export type ContextoComprension={cuentaId:string;autorId:string;hoy:string;personas:OpcionPersona[];integrantes:OpcionIntegrante[];ambitos:OpcionAmbito[];pistas:PistaLocal[]};
export type ResultadoAjuste={id:string;tipo:"tarea"|"responsabilidad";revision:number;persona_a_cargo_id:string|null;ambito_id:string|null;plazo_fecha?:string|null;plazo_hora?:string|null;por_revisar:boolean;faltan:("persona"|"ambito"|"fecha")[];reemplaza?:string};
export type FichaEntendida={indice:number;captura_id:string;tipo:"tarea"|"responsabilidad"|"propuesta";id:string;tipoObjeto:"tarea"|"responsabilidad";revision:number;
  titulo:string;persona_a_cargo_id:string|null;ambito_id:string|null;plazo_fecha:string|null;plazo_hora:string|null;dirigida_a_id:string|null;propuesta_id:string|null;
  dudas:Duda[];alternativas_fecha:string[];alternativas_hora:string[];repeticion:Recurrencia|null;apodo_candidato:string|null;monto:number|null};
export type AjustePrevio={indice:number;campo:"persona_a_cargo_id"|"ambito_id"|"plazo_fecha"|"plazo_hora";valor:string|null};
export function contextoLocal(c:ContextoComprension,texto:string):ContextoLocal;
export function aplicarAjustesPrevios(plan:ElementoLocal[],ajustes:readonly AjustePrevio[],c:ContextoComprension,titulosVistos:readonly string[]):ElementoLocal[];
export function fichasDesdeObjetos(capturaId:string,plan:readonly ElementoLocal[],objetos:readonly {tarea_id:string|null;responsabilidad_id:string|null;propuesta_id:string|null}[]):FichaEntendida[];
export function fichasPrevias(plan:readonly ElementoLocal[]):FichaEntendida[];
export function cambiosDeshacer(fichas:readonly FichaEntendida[]):{id:string;tipo:"tarea"|"responsabilidad";revision:number;revision_propuesta:number|null;titulo:null}[];
export function preguntaDe(f:Pick<FichaEntendida,"dudas">):Duda|null;
```

Reglas exactas:
- **`contextoLocal`:**
  - copia `autorId`, `hoy` y `pistas`;
  - personas: `{id,nombre,tipo,apodos}`;
  - integrantes: `{id,nombre,apodos}`;
  - ámbitos: `{id,nombre,nombre_base,exige_plazo}`;
  - `texto`.
- **`aplicarAjustesPrevios`:**
  - si `titulosVistos.length!==plan.length`, o algún `titulosVistos[i]!==plan[i].titulo`, devuelve `plan` **sin cambios**;
  - si no, aplica cada ajuste cuyo índice exista y cuyo valor sea válido:
    - persona: un id de `c.personas`;
    - ámbito: un id de `c.ambitos`;
    - `plazo_fecha`: `^\d{4}-\d{2}-\d{2}$`, o `null`;
    - `plazo_hora`: `^([01]\d|2[0-3]):[0-5]\d$`, y solo si el elemento tiene fecha;
  - los ajustes inválidos se ignoran en silencio;
  - después recalcula, con el ámbito elegido: `dudas` (quita la duda resuelta; agrega `"fecha"` si el ámbito exige plazo y no hay fecha) y `por_revisar = persona===null || ambito===null || dudas.includes("fecha")`;
  - si el elemento tiene `repeticion`, persona y ámbito, y su `tipo` es `"tarea"`, cambia `tipo` a `"responsabilidad"`, pasa `repeticion` a `recurrencia` y deja `repeticion=null`, `plazo_fecha=null`, `plazo_hora=null`, `dudas=[]` y `por_revisar=false`;
  - nunca cambia `titulo`, `dirigida_a_id` ni el orden de los elementos.
- **`fichasDesdeObjetos`:**
  - si `plan.length!==objetos.length`, lanza `Error("FICHAS_DESALINEADAS")`;
  - mismo índice en `plan` y en `objetos`;
  - `captura_id = capturaId`;
  - `id = tarea_id ?? responsabilidad_id`;
  - `tipoObjeto = tarea_id ? "tarea" : "responsabilidad"`;
  - `revision = 0` (la base crea cada objeto con revisión 0);
  - `propuesta_id` tal cual;
  - los demás campos se copian del elemento del plan.
- **`fichasPrevias`:** igual que `fichasDesdeObjetos`, pero con `captura_id=""`, `id="previa-"+indice`, `tipoObjeto="tarea"`, `revision=0` y `propuesta_id=null`. Solo sirve para la vista previa (V8-5).
- **`cambiosDeshacer`:** por cada ficha, `{id, tipo:tipoObjeto, revision, revision_propuesta: propuesta_id ? 0 : null, titulo:null}`. El contrato `cambioResultado` de `src/core/contracts/resultados-interpretados.ts` exige las cinco claves; por eso van `revision_propuesta` y `titulo` aunque sean `null`.
- **`preguntaDe`:** la primera de `["persona","ambito","fecha","hora"]` que esté en `dudas`; si no hay, `null`.

**(c) `src/app/familia/entender-acciones.ts`** (`"use server"`). Exporta:

```ts
export async function entenderCapturaAccion(familiaId:string,cuentaEsperada:string,dato:{capturaId:string;titulosVistos:string[];ajustes:AjustePrevio[]}):
  Promise<{ok:true;estado:"aplicada";fichas:FichaEntendida[]}|{ok:true;estado:"sin_cambios"}|{ok:false;motivo:"sesion"|"no_disponible"|"conexion"}>;
export async function ajustarResultadoAccion(familiaId:string,cuentaEsperada:string,dato:{tipo:"tarea"|"responsabilidad";id:string;revision:number;datos:Record<string,unknown>;palabras:string[]}):
  Promise<{ok:true;resultado:ResultadoAjuste;aprendido:boolean}|{ok:false;motivo:"sesion"|"conflicto"|"no_disponible"|"datos"|"conexion"}>;
export async function olvidarPistasAccion(familiaId:string,cuentaEsperada:string):Promise<{ok:true;borradas:number}|{ok:false;motivo:"sesion"|"conexion"}>;
```

`entenderCapturaAccion`, paso a paso:
1. Valida, y si algo falla devuelve `no_disponible` sin llamar a la base:
   - `familiaId` y `capturaId` con `esUuid`; la sesión, como en la regla 8 (si falla: `sesion`);
   - `titulosVistos`: arreglo de 0 a 10 textos de hasta 200 caracteres;
   - `ajustes`: arreglo de 0 a 20 objetos con exactamente `indice` (entero de 0 a 9), `campo` (uno de los cuatro de `AjustePrevio`) y `valor` (texto de hasta 40 caracteres, o `null`).
2. Si `process.env.COMPRENSION_LOCAL==="0"`, devuelve `{ok:true,estado:"sin_cambios"}`.
3. Lee el contexto y lee la captura: `capturas`, con `select=id,familia_id,autor_id,texto_original,estado`, `id=eq.<capturaId>` y `autor_id=eq.<autorId>`.
   - Si no existe: `no_disponible`.
   - Si `estado` es `interpretada`: `sin_cambios`.
4. (Aquí irá el camino de IA de V8-10. En V8-3 **no** escribas nada para eso.)
5. `plan = aplicarAjustesPrevios(entenderLocal(contextoLocal(ctx,texto_original)).elementos, ajustes, ctx, titulosVistos)`.
6. `aplicarComprensionLocal`.
   - Si responde `ya_aplicada`: `sin_cambios`.
   - Si responde `aplicada`: `fichasDesdeObjetos(capturaId, plan, objetos)`.
   - Si lanza `no_disponible` (captura editada a mano, en proceso, etc.): `sin_cambios`. La tarea queda «por revisar», como hoy.
7. Cualquier otro error: `console.warn("comprension_entender", categoría)` y `{ok:false,motivo:"conexion"}`. La captura ya quedó guardada antes, así que no se pierde nada.

`ajustarResultadoAccion`:
1. Valida, y si algo falla devuelve `datos` sin llamar a la base:
   - `id` con `esUuid`; `revision` entero ≥ 0;
   - `datos` con al menos una clave, y solo estas: para `tarea`, `persona_a_cargo_id`, `ambito_id`, `plazo_fecha`, `plazo_hora` y `recurrencia`; para `responsabilidad`, `persona_a_cargo_id` y `ambito_id`. El formato fino lo valida la 0021;
   - `palabras`: como máximo 6, cada una `^[a-z0-9]{4,24}$`.
2. Llama `ajustarResultado`. Traduce `ErrorComprension`: `conflicto`, `no_disponible` y `datos` pasan tal cual; los motivos de apodo pasan a `datos`; todo lo demás es `conexion`.
3. `aprendido = datos` trae `ambito_id` y `palabras.length>0`.
4. `console.warn("comprension_ajuste",motivo)`, solo con la categoría.

**(d) Pruebas nuevas** (`tests/arnes/comprension-supabase.test.ts` y `tests/arnes/comprension.test.ts`), con `solicitar` falso, como `tests/arnes/interpretacion-supabase.test.ts`. Deben comprobar:
- solo servidor y solo `https:`;
- que cada lectura lleva `familia_id=eq.`, y que una fila de otra familia lanza error;
- el cuerpo exacto de cada RPC (nombres `p_*`);
- la traducción de cada mensaje de error de la tabla de arriba;
- `aplicarAjustesPrevios`:
  - aplica una persona válida;
  - ignora un id ajeno;
  - ignora todo si cambian los títulos;
  - convierte una repetición completa en responsabilidad;
  - agrega la duda `"fecha"` al elegir un ámbito con plazo;
- `preguntaDe`, con su orden.

**Hecho cuando:** pruebas y arnés en verde. Nada visible todavía.

### V8-4 · Tarjeta «Entendí» después de enviar

**Rama:** `ejecutor/v8-4-tarjeta`.

**(0) Primero, lo fijo:**
- agrega a `src/mensajes/es-CL.ts`, dentro de `captura`, los bloques `entendi`, `apodos` y `aprendido` de la sección 9, exactos (el texto del consentimiento **no**: ese va en V8-10);
- agrega al final de `src/components/interfaz/interfaz.module.css` el bloque de la sección 8, exacto;
- crea `src/lib/familia/formato-entendi.ts` con `fechaCorta` y `repeticionTexto` (sección 9) y su prueba `tests/arnes/formato-entendi.test.ts`, con un caso por fila de la tabla de `repeticionTexto` más `fechaCorta("2026-12-14")==="lun 14"`.

**(a) `src/app/familia/[familiaId]/layout.tsx`:**
- después de `verFamilia`, lee `const {url,claveServicio}=configuracion()` (de `@/lib/entrada/servidor`) y llama `leerContextoComprension({url,claveServicio,familiaId,cuentaId:cuenta})` dentro de `try/catch`;
- pasa a `MarcoReal` el prop nuevo `contextoComprension`, con el contexto leído o con `null` si falló. Con `null` no se dibuja nada nuevo y la app sigue exactamente como hoy.

**(b) `src/components/familia/TarjetaEntendi.tsx`** (nuevo, `"use client"`). Props exactos:

```ts
{fichas:readonly FichaEntendida[];contexto:ContextoComprension;ocupada:boolean;modo:"previa"|"resultado";
 elegir:(indice:number,campo:"persona_a_cargo_id"|"ambito_id"|"plazo_fecha"|"plazo_hora",valor:string|null)=>void;
 pedirA?:(indice:number,integranteId:string)=>void; guardarApodo?:(indice:number,personaId:string,apodo:string)=>void;
 editar?:(indice:number)=>void; deshacer?:()=>void; cerrar?:()=>void; error?:ReactNode}
```

Estructura, en este orden y con estos roles:
1. `<section aria-label={textos.entendi.region}>` con la clase `tarjeta pila resultadoCaptura`.
2. Etiqueta `<p className={s.etiquetaEntendi}>{textos.entendi.etiqueta}</p>`.
3. Si es `modo="resultado"`, la fila de botones, copiada de `ResultadoCaptura.tsx` (líneas 20 a 23): `<div className={s.repartida}><Boton disabled={ocupada} onClick={deshacer}>{m.deshacer}</Boton><Boton texto onClick={cerrar}>{m.cerrar}</Boton></div>`. `Boton` se importa de `@/components/interfaz/Elementos` y `m` es `interfaz` de `@/mensajes/es-CL`.
4. Por cada ficha, un `<article className={s.tarjetaEntendi} aria-label={ficha.titulo}>` con:
   - la pastilla del ámbito: `span.pastillaEntendi` con el nombre del ámbito y su color (sección 8), o `sinAmbito` con `var(--tinta-suave)`;
   - el título (`p`);
   - la fila de fichas `div.fichasEntendi` con `role="group"` y `aria-label={textos.entendi.fichas}`. Fichas en orden fijo:
     1. **Plazo** (corregido por la adenda A1): con `frecuencia = frecuenciaDeFicha(ficha)`, si `frecuencia` no es `null`, `repeticionTexto(frecuencia)`; si no, y hay `plazo_fecha`, `fechaCorta(plazo_fecha)` más « · HH:MM» si hay hora; si no hay nada, `textos.entendi.sinPlazo`.
     2. **Ámbito:** el nombre, o `sinAmbito`.
     3. **Persona:** con `p = contexto.personas.find(x=>x.id===ficha.persona_a_cargo_id)`, `<AvatarPersona nombre={p.nombre} color={p.color} tipo={p.tipo}/>` (de `@/components/interfaz/Elementos`) seguido del nombre, o `sinPersona`. El tamaño de 24 px lo da la regla `.fichaEntendi .avatar` de la sección 8; no agregues props.
     4. **Titular:** si hay `dirigida_a_id`, `textos.entendi.propuestaPara(nombre)`, con el nombre tomado de `contexto.integrantes`; si no, `sinTitular`.
     5. **Monto:** solo si el ámbito tiene `nombre_base==="Pagos y finanzas"` y `monto!==null`. Es un `span.fichaEntendi` no interactivo con `textos.entendi.monto(monto)`.
   - Cada ficha 1 a 4 es un `<button type="button" className={s.fichaEntendi} aria-expanded={abierta}>`.
     - Con dato: clase `fichaEntendi`.
     - Sin dato: además, `fichaVacia`.
     - Cada ficha lleva su `Icono` de 16 px antes del texto: Plazo `reloj`; Ámbito el `icono` del ámbito, o ninguno si es `null`; Persona el avatar; Titular `persona`. Si un nombre de ícono no existe en `src/components/Icono.tsx`: V-5.
   - Tocar una ficha **reemplaza la fila de fichas** por la fila de opciones de esa ficha (`div.opcionesEntendi`, `role="group"`, `aria-label` igual a la pregunta), con un botón final «Volver» (`textos.entendi.volver`). Opciones:
     - **Plazo:** las `alternativas_fecha` (como máximo 2), y después Hoy, Mañana y «Otra…».
       - «Otra…» muestra un `<input type="date">` con `aria-label={textos.entendi.elegirFecha}`.
       - Si hay fecha y `alternativas_hora`, agrega las dos horas.
       - Si la ficha es una responsabilidad, o si `frecuenciaDeFicha(ficha)` no es `null`, el Plazo no es interactivo (`span.fichaEntendi`, sin `aria-expanded`) (adenda A1).
     - **Ámbito:** como máximo 5 ámbitos, en el orden de `contexto.ambitos` y con el ámbito sugerido primero, más «Otra…», que muestra todos.
     - **Persona:** como máximo 5 personas (El hogar al final), más «Otra…», que muestra todas.
     - **Titular:** como máximo 5 integrantes con `yo===false`, más «Otra…». Está deshabilitada (`aria-disabled="true"` y el texto `textos.entendi.antesCompleta`) mientras la ficha tenga `dudas`, y también si es `modo="previa"`.
   - **Pregunta:** si `preguntaDe(ficha)` no es `null` y no hay ninguna ficha abierta, bajo las fichas se muestra **directamente** la fila de opciones de esa duda, con su título visible (`<p className={s.preguntaEntendi}>{textos.entendi.pregunta[duda]}</p>`). Para «hora» son las dos alternativas.
   - **Apodo:** si es `modo="resultado"`, `apodo_candidato` no es `null` y la persona **acaba de ser elegida con un toque** en esta tarjeta (estado local), aparece `p` con `textos.entendi.apodoPregunta(apodo,nombre)` y los botones «Sí, guardar apodo» y «No».
   - Si es `modo="resultado"`, se muestra el botón Editar (`textos.editar`), igual que hoy.
5. `error` al final.

Opciones como pastillas de 44 px (§7.10): cada una es `<button type="button" aria-pressed>`; la elegida lleva `aria-pressed="true"`.

**(c) Cambios en `MarcoReal.tsx`** (sin tocar la grabadora ni la cola sin conexión):
1. Estado nuevo: `const [entendidas,ponerEntendidas]=useState<FichaEntendida[]|null>(null)`.
2. Después de cada guardado confirmado en el servidor (el camino `!local` de `enviar` y el `r.ultima` de `sincronizar`), llama `entenderCapturaAccion(familiaId,cuentaId,{capturaId,titulosVistos,ajustes})`. `titulosVistos` y `ajustes` vienen de la vista previa (V8-5); en V8-4 envía `[]` y `[]`.
   - Si responde `aplicada`: `ponerEntendidas(fichas)` y `ponerResultado(null)`.
   - Si responde otra cosa: deja `resultado` como hoy (la fila «Por revisar» actual).
3. Si `entendidas` no es `null`, dibuja `TarjetaEntendi modo="resultado"` en el lugar exacto de `ResultadoCaptura`.
4. **Elegir** (`elegir`) llama `ajustarResultadoAccion` con:
   - `tipo = tipoObjeto`, `id`, `revision` y `datos = datosAjuste(ficha, campo, valor)` (adenda A1: esa función decide sola cuándo agrega `recurrencia`; no escribas esa regla en `MarcoReal`);
   - `palabras`: si el campo es `ambito_id`, `palabrasPista(titulo, contextoLocal(...))`; si no, `[]`.
   - Con `ok`:
     - reemplaza la ficha por `fichaTrasAjuste(ficha, datos, resultado)`, con los **mismos** `datos` que enviaste (adenda A1: esa función aplica revisión, persona, ámbito, plazo y dudas y, si `resultado.reemplaza`, la conversión a responsabilidad conservando la frecuencia en `recurrencia`);
     - si `aprendido`, `avisar(textos.entendi.aprendido)`;
     - después `router.refresh()`.
   - Con `conflicto`: muestra `textos.entendi.errorConflicto`. Con otro error: `textos.entendi.errorGuardar`.
5. **Pedir a** (`pedirA`) llama la `proponerObjetoAccion(familiaId, cuentaId, pedido)` que ya existe (`src/app/familia/propuestas-acciones.ts`), con `pedido = {objeto: ficha.tipoObjeto, objetoId: ficha.id, revision: ficha.revision, paraId: integranteId, propuestaId: crypto.randomUUID()}` (esquema `esquemaPropuestaObjeto`).
   - Con `ok`: pone `dirigida_a_id=integranteId` y `propuesta_id=pedido.propuestaId`. La `revision` del objeto no cambia (0016 no la sube).
   - Con `CONFLICTO_REVISION`: `textos.entendi.errorConflicto`. Con otro motivo: `textos.entendi.errorGuardar`.
6. **Deshacer:** llama la acción nueva `deshacerEntendidasAccion(familiaId,cuentaId,{capturaId,cambios})`, que tienes que agregar a `entender-acciones.ts`.
   - Usa `gestionarResultadosInterpretados` (de `src/data/resultados-interpretados-supabase.ts`) con `{capturaId, deshacer:true, cambios}`.
   - Con `ok`: `ponerEntendidas(null)`, `avisar(textos.deshecha)` y `router.refresh()`.
   - `capturaId` es `fichas[0].captura_id` y `cambios` es `cambiosDeshacer(fichas)` (V8-3).
7. **Editar título:** estado nuevo `const [editandoEntendida,ponerEditandoEntendida]=useState<number|null>(null)` (índice de la ficha). En el prop `extra` de `Marco`, antes de la condición de `objetivo`, si `editandoEntendida!==null` dibuja una `HojaInferior` con `titulo={textos.editar}` y **el mismo formulario** de título que ya existe para `objetivo` (líneas 172 a 176 de `MarcoReal.tsx`: `textarea` con `borrador`, error y botón `m.guardar`). Al abrirla: `ponerBorrador(ficha.titulo)` y `ponerErrorEdicion("")`. Al guardar, llama la acción nueva `editarEntendidaAccion(familiaId,cuentaId,{capturaId:ficha.captura_id,cambio:{id:ficha.id,tipo:ficha.tipoObjeto,revision:ficha.revision,revision_propuesta:ficha.propuesta_id?0:null,titulo}})`, que tienes que agregar a `entender-acciones.ts`. Esa acción llama `gestionarResultadosInterpretados` con `{capturaId, deshacer:false, cambios:[cambio]}`.
   - Con `ok`: actualiza `titulo` y `revision = revision + 1` en la ficha, cierra la hoja y llama `router.refresh()`.
   - Con error `conflicto`: `ponerErrorEdicion(textos.errorConflicto)` (el texto que ya existe). Con otro: `ponerErrorEdicion(textos.errorEdicion)`.
8. **Guardar apodo:** se conecta en V8-6. En V8-4, no pases `guardarApodo`.
9. Si el envío fue **por voz**, `entendidas` se cierra sola a los 5 s, salvo que se haya tocado una ficha. Usa un `useRef` para saber si hubo toque.

**(d) Navegador: `tests/navegador/entendi.py`** (nuevo), agregado en `tests/navegador/ejecutar.sh` justo después de la línea de `captura.py`.
- Antes, en `servidor_qa.py`:
  - agrega una familia de QA nueva, `FAMILIA_ENTENDI`, siguiendo el patrón de `FAMILIA_GESTOS`, con:
    - integrantes «Ana» (la cuenta de QA nueva `CUENTA_ENTENDI`, que es quien entra) y «Pablo» (otra cuenta nueva). Aquí los nombres **no** llevan el prefijo «QA», porque el motor reconoce a las personas por su nombre escrito;
    - personas El hogar (`hogar`), «Sofía» (`hija_hijo`, color `persona-3`), «Benjamín» (`hija_hijo`, color `persona-4`) y «Toby» (`mascota`, color `persona-5`);
    - un apodo precargado: «Sofi» para Sofía (tabla `apodos`);
    - los 8 ámbitos base, con el `nombre_base`, el `color`, el `icono`, el `orden` y el `exige_plazo` de la 0002 (Salud, Colegio, Pagos y finanzas y Trámites exigen plazo; los otros cuatro no);
    - ninguna pista;
  - emula los RPC, con el mismo nombre de parámetros `p_*` que la 0021 y la 0022:
    - `aplicar_comprension_local`: inserta las tareas y responsabilidades del plan, descarta la tarea original, pasa la captura a `interpretada` y devuelve `objetos`;
    - `ajustar_resultado`: mismas reglas de `faltan` y `reemplaza` que la 0021, y sube `revision` en 1;
    - `olvidar_pistas`: borra las pistas de la familia y devuelve el número;
    - `guardar_apodos`: **reemplaza** las filas de `apodos` de esa persona o integrante, para que la lectura siguiente devuelva la lista nueva;
    - `gestionar_resultados_interpretados`, para la familia nueva: si `p_deshacer`, descarta las tareas y archiva las responsabilidades de la lista; si no, cambia el título. En los dos casos sube `revision` en 1 y devuelve `[{id,tipo,revision}]`;
  - emula las lecturas REST de `pistas_ambito`, `apodos` y las columnas nuevas.
- **No cambies** el comportamiento de las familias de QA existentes.
- Recorrido, a 390 px y 360 px, en claro y oscuro (4 combinaciones), con axe 0 en cada pantalla, como en los demás scripts:
  1. Entra como `CUENTA_ENTENDI`, abre Capturar, escribe `Dentista de la Sofi mañana a las 4` y envía.
  2. Espera la región «Lo que entendí». Comprueba:
     - el título exacto «Dentista de la Sofi»;
     - la ficha de persona con «Sofía»;
     - la ficha de ámbito con «Salud»;
     - la ficha de plazo con «16:00» (el motor resuelve «a las 4» como 16:00; el auditor lo comprobó);
     - ninguna fila de pregunta.
  3. Toca la ficha Ámbito, elige «Colegio» y espera el aviso «Anotado. La próxima vez lo ordeno así.».
  4. Toca Deshacer. La región desaparece y aparece el aviso de deshecha.
  5. Captura `Comprar pan`. Aparece la pregunta «¿Para quién es?». Toca «El hogar»; la pregunta desaparece y la ficha de persona dice «El hogar».
  6. Captura `Todos los domingos hacer las mochilas`. Aparece «¿Para quién es?». Toca «Sofía». La ficha de plazo dice «Todos los domingos» y el RPC emulado recibió `recurrencia`. Compruébalo con un endpoint GET `/qa/ultimo-ajuste`, que tienes que agregar a `servidor_qa.py` y que devuelve el último cuerpo recibido por `ajustar_resultado`. Sigue con los pasos 6a a 6d de la adenda A1.
  7. Captura `Que el Pablo vea lo de la revisión técnica`. La ficha Titular dice «Propuesta para Pablo», la ficha de ámbito dice «Trámites» y aparece la pregunta «¿Para cuándo?» (Trámites exige plazo). Toca «Mañana»; la pregunta desaparece.
  8. Capturas de pantalla de cada combinación en la carpeta de salida, como hacen los otros scripts.

**Hecho cuando:**
- arnés, `build` y navegador completo están en verde, con todos los scripts anteriores más `entendi.py`;
- la propietaria lo prueba en la vista previa de `fase-4` (apartado 2 de tu respuesta).

### Adenda A1 a V8-4 · La frecuencia llega a la ficha (respuesta a la consulta S-10 del 12-dic-2026)

**Dictamen:** la consulta tiene razón. El encargo se contradecía: la ficha se dibujaba con `repeticion`, la conversión la dejaba en `null` y la prueba exigía «Todos los domingos». Además, una responsabilidad completa al guardar no traía su frecuencia a la ficha. Se aprueba la **opción A**, con el código ya escrito y probado por el auditor. La adenda reemplaza las reglas que se oponen a ella en V8-4 (puntos (b)4.1, (b) opciones de Plazo y (c)4, ya corregidos arriba).

**Qué significa cada campo desde ahora:**
- `recurrencia`: la frecuencia **ya guardada** de una responsabilidad. Sale del plan (`e.recurrencia`) o de la conversión. Es solo para mostrar: **nunca** se envía de nuevo a la base.
- `repeticion`: la frecuencia de una **tarea** que todavía no es responsabilidad porque le falta persona o ámbito. Se envía **una sola vez**, como `recurrencia`, en el ajuste que la completa, y después pasa a `null`.
- Lo que se muestra: `frecuenciaDeFicha(ficha) = recurrencia ?? repeticion`.

**Archivos autorizados y cómo se hacen** (copias exactas, regla 3 de la sección 3; huellas en la sección 13):
1. `cp docs/inteligencia/v8/codigo/comprension-a1.ts.txt src/core/usecases/comprension.ts`. Este archivo reemplaza el `comprension.ts` de V8-3, cuya huella en `fase-4` @ `06458f6` es `106ad1bac444c53186eff27a0a792ba6e122def229644ff6ad5535b59793dffc`. Antes de copiar, comprueba esa huella; si tu archivo no la tiene: V-1. El cambio completo, para que lo leas, está en `docs/inteligencia/v8/codigo/comprension-a1.diff.txt`. Agrega exactamente esto:
   - `export type Recurrencia` (antes no se exportaba);
   - el campo `recurrencia: Recurrencia | null` en `FichaEntendida`, antes de `repeticion`;
   - `ficha()` copia `recurrencia` y `repeticion` del elemento del plan, como copias nuevas. Con eso, `fichasDesdeObjetos` y `fichasPrevias` traen la frecuencia;
   - `frecuenciaDeFicha(f)`: devuelve `recurrencia ?? repeticion`;
   - `datosAjuste(f, campo, valor)`: devuelve `{[campo]: valor}` y agrega `recurrencia: repeticion` **solo** si se cumplen las cinco condiciones: `tipoObjeto === "tarea"`, `propuesta_id === null`, `repeticion !== null`, el campo es persona o ámbito, y con ese valor quedan persona y ámbito. Una responsabilidad nunca recibe `recurrencia`, porque la 0021 la rechaza;
   - `fichaTrasAjuste(f, datos, resultado)`: aplica revisión, persona y ámbito. Toma `plazo_fecha` y `plazo_hora` del resultado solo si vienen. Las dudas son las de `faltan`, más `"hora"` si ya estaba y sigue faltando. Si `resultado.reemplaza` existe, devuelve la responsabilidad nueva: `id = resultado.id`, `tipo` y `tipoObjeto` igual a `"responsabilidad"`, `recurrencia` igual a la enviada (o la `repeticion` anterior), `repeticion = null`, sin plazo y sin dudas.
2. `cp docs/inteligencia/v8/codigo/comprension-recurrencia.test.ts.txt tests/arnes/comprension-recurrencia.test.ts`. Son 7 pruebas:
   1. responsabilidad completa al guardar;
   2. ajuste previo que la completa;
   3. tarea con repetición pendiente y cuándo se envía `recurrencia`;
   4. conversión tras ajustar;
   5. edición posterior de ámbito y de persona: nunca reenvía y conserva la frecuencia;
   6. editar el título y deshacer, con el contrato de 0008 intacto;
   7. ajuste sin conversión que conserva la duda de hora.
   Las pruebas de V8-3 (`comprension.test.ts`, `comprension-supabase.test.ts`) **no se tocan** y siguen verdes.
3. `TarjetaEntendi.tsx` y `MarcoReal.tsx`: solo como dicen los puntos (b)4.1, las opciones de Plazo y (c)4 de V8-4, ya corregidos. `repeticionTexto` (en `src/lib/familia/formato-entendi.ts`) recibe `Recurrencia`, importado como tipo desde `@/core/usecases/comprension`.
4. **Editar el título** (V8-4 (c)7): al guardar, la ficha nueva es `{...ficha, titulo, revision: ficha.revision + 1}`. La frecuencia no se toca.
5. **Emulador QA** (`servidor_qa.py`, familia `FAMILIA_ENTENDI`):
   - `ajustar_resultado` responde `400` con `{"message":"DATOS_INVALIDOS"}` si la responsabilidad recibe cualquier clave que no sea `persona_a_cargo_id` o `ambito_id` (igual que la 0021);
   - la respuesta de una responsabilidad **no** trae `plazo_fecha` ni `plazo_hora`.

**Pasos de navegador agregados**, después del paso 6 de V8-4(d), en las 4 combinaciones:
- **6a.** Toca la ficha Ámbito de esa misma tarjeta y elige «Hogar». El plazo sigue diciendo «Todos los domingos». `/qa/ultimo-ajuste` muestra `p_tipo` igual a `"responsabilidad"` y un `p_datos` **sin** la clave `recurrencia`.
- **6b.** Toca la ficha Persona y elige «Benjamín». Mismo resultado que en 6a: el plazo sigue en «Todos los domingos» y `p_datos` va sin `recurrencia`.
- **6c.** Toca Editar, cambia el título a «Mochilas del colegio» y guarda. El título nuevo se ve y el plazo sigue diciendo «Todos los domingos».
- **6d.** Captura `Todos los domingos hacer las mochilas de la Sofi`. El motor ya la entiende completa: es una responsabilidad de Sofía en Crianza diaria (el auditor lo comprobó). No aparece ninguna pregunta, el plazo dice «Todos los domingos» desde el primer momento y la ficha Plazo no es un botón.

**Qué NO cambia** (confirmado por el auditor):
- no se necesita migración: la 0021 ya convierte con la persona y el ámbito guardados, porque une `previo || p_datos`; lo comprobó en PostgreSQL aislado;
- no cambian el motor `entender-cl.ts`, los contratos congelados, `cambiosDeshacer`, las acciones de servidor ni el SQL;
- **límite conocido, aceptado:** una propuesta con repetición pendiente (`propuesta_id` no nulo) queda como tarea con su frecuencia a la vista y no se convierte desde la tarjeta. Así se evita que la 0021 descarte una tarea que tiene una propuesta abierta.

**Evidencia del auditor, con el código de la adenda puesto en `src` y `tests` sobre `fase-4` @ `06458f6`:**
- `npx vitest run tests/arnes/comprension-recurrencia.test.ts tests/arnes/comprension.test.ts tests/arnes/comprension-supabase.test.ts`: 75/75;
- `npm run arnes`: 83 archivos, 913/913, «Arnés mínimo aprobado» (las 906 de antes más las 7 nuevas), con `tsc` y ESLint sin avisos.
Después dejó `src` y `tests` como estaban: solo publica las copias en `docs/`.

**Cómo continúas V8-4** (en `ejecutor/v8-4-tarjeta`):
1. trae `fase-4` con la adenda: `git fetch origin fase-4 && git merge --no-edit origin/fase-4`. Si hay conflicto: S-10;
2. bajo tu consulta en `docs/inteligencia/CONSULTAS-AUDITOR.md` anota: «Respuesta del auditor (12-dic-2026): opción A aprobada; ver ENCARGO-IA-V8, adenda A1 a V8-4»;
3. haz los puntos 1 y 2 de la adenda, con `sha256sum`, y corre `npm run arnes` (lo esperado: 913 o más, todo verde);
4. implementa V8-4 completa: (0), (a), (b), (c) y (d), con los puntos corregidos y los pasos 6a a 6d;
5. `npm run build`, el navegador completo y la CI (`arnes`, `navegador-fase-1`) en verde;
6. integra en `fase-4` (A-6) y pide a la propietaria la prueba del apartado 2.

**No adelantes V8-5.** El límite S-14 de V8-4 (16 archivos y 1600 líneas) no cuenta los dos archivos copiados.

### Adenda A2 a V8-4 · Contraste en claro y zona táctil de 44 px (respuesta a la consulta S-10 visual del 12-dic-2026)

**Dictamen:** la consulta tiene razón y el error es del auditor. El CSS de la sección 8 no cumplía tres reglas de la guía 4.0. Las tres se corrigen aquí con CSS exacto, ya probado. La sección 8 queda actualizada con este mismo texto: sigue siendo «cópialo tal cual».

**Qué fallaba:**

1. **Pastilla del ámbito en claro.** El texto en el color del ámbito sobre su propio fondo al 16 % no llega a 4,5:1 (guía §4 y §12). Fallan los 8 ámbitos, no solo Salud:

   | Ámbito | Oscuro, color sobre su mezcla | Claro, color sobre su mezcla (antes) | Claro, tinta sobre su mezcla (A2) |
   |---|---|---|---|
   | Salud | 7,89 | 3,99 | 15,75 |
   | Colegio | 5,57 | 3,93 | 15,54 |
   | Pagos y finanzas | 7,01 | 3,96 | 15,70 |
   | Crianza diaria | 5,53 | 4,40 | 15,50 |
   | Hogar | 6,94 | 4,00 | 15,82 |
   | Mascotas | 5,59 | 3,75 | 14,89 |
   | Trámites | 5,38 | 4,06 | 15,94 |
   | Compras | 8,67 | 4,02 | 15,83 |
   | Sin ámbito (tinta-suave) | 5,62 | 5,14 | 15,59 |

   Los colores claros de ámbito de la guía (§4.3) están verificados solo sobre `#F6F4FB`, no sobre su propia pastilla. En oscuro todo pasa, así que el oscuro no cambia. En claro, el texto pasa a `tinta` y el color del ámbito sigue en el fondo de la pastilla.
2. **Zona táctil.** Las fichas tenían 36 px de alto total. La guía §6.1 y §12 piden «zona táctil mínima de 44 × 44 px, aunque el dibujo sea más chico». La §7.33 pide una ficha **dibujada** de 36 px. Las dos reglas se cumplen así: caja de 44 px con 4 px de borde transparente arriba y abajo, y el fondo recortado a la caja interior (`background-clip: padding-box`). Se ve una ficha de 36 px y se toca en 44 px. Se aplica a **toda** `.fichaEntendi`, también a las que no son botón (plazo de una responsabilidad, monto), para que la fila mida lo mismo.
3. **Borde de controles en claro (no estaba en la consulta; lo encontró el auditor).** Guía §4.1, fila `superficie-alta`: «En claro, todo control con relleno superficie-alta (… opción de un toque, ficha …) lleva borde de 1 px borde-control». En claro, `superficie` y `superficie-alta` son ambas `#FFFFFF`, así que sin ese borde la ficha y la opción no tienen forma visible. El borde se dibuja con una sombra interior de 1 px, que queda **dentro** del borde transparente de la ficha. La opción elegida (`aria-pressed="true"`, fondo marca) no lleva borde.

**Una trampa que el auditor encontró al probar:** si `background-clip` va **antes** del atajo `background:` en la misma regla, el atajo lo reinicia y la ficha se pinta de 44 px. Por eso en la línea nueva `background-clip:padding-box` va **después** de `background:var(--superficie-alta)`. No cambies ese orden.

**CSS exacto.** En `src/components/interfaz/interfaz.module.css` (y en la sección 8):
- la línea `.fichaEntendi{…}` queda así:
  ```css
  .fichaEntendi{display:inline-flex;align-items:center;gap:var(--e-1);min-height:var(--toque-minimo);padding:0 var(--e-3);border:0;border-block:var(--e-1) solid transparent;border-radius:var(--radio-completo);background:var(--superficie-alta);background-clip:padding-box;color:var(--tinta);font-family:var(--fuente-texto);font-size:var(--t-14);font-weight:var(--peso-texto)}
  ```
- después de la línea `.siluetaEntendi{…}`, al final del archivo, van estas cuatro líneas:
  ```css
  /* Adenda A2 (S-10): AA en claro, zona táctil de 44 px con ficha pintada de 36 px y borde de controles en claro (guía 4.0 §4.1, §4.3, §6.1, §7.33 y §12). */
  :global(:root[data-tema="claro"]) .pastillaEntendi{color:var(--tinta)}
  :global(:root[data-tema="claro"]) .fichaEntendi,:global(:root[data-tema="claro"]) .opcionesEntendi button{box-shadow:inset 0 0 0 var(--borde-fino) var(--borde-control)}
  :global(:root[data-tema="claro"]) .opcionesEntendi button[aria-pressed="true"]{box-shadow:none}
  ```

El selector `:global(:root[data-tema="claro"])` es el correcto: el tema claro se activa **solo** con ese atributo (`src/app/tokens.css` línea 50; no hay `prefers-color-scheme`). El mismo patrón ya se usa en este archivo, en las líneas 10 y 223. Todos los tokens existen: `--toque-minimo` 44px, `--e-1` 4px, `--borde-fino` 1px, `--borde-control`, `--tinta`. `box-sizing: border-box` ya rige dentro de `.app` y `.hoja` (líneas 14 a 23).

**Prueba nueva obligatoria** en `tests/navegador/entendi.py`. No se quita ni se afloja ninguna aserción existente. Se agrega:
- `TINTA_CLARO = "rgb(11, 10, 26)"`, `BORDE_CONTROL_CLARO = "rgb(143, 139, 155)"` y `MEDIDAS_A2`, un `page.evaluate` que mide dentro de la región «Lo que entendí»:
  - cada hijo del grupo «Datos de la tarea»: alto, bordes, alto pintado, `background-clip` y `box-shadow`;
  - cada botón de los otros grupos (filas de opciones): alto, `aria-pressed` y `box-shadow`;
  - cada pastilla (`article > span:first-child`): color.
- `medir_a2(paso)`, que `auditar` llama justo después de axe. Exige:
  - que haya fichas y pastillas;
  - cada ficha: alto ≥ 44, borde de arriba y de abajo = 4, alto pintado ≥ 36, recorte `padding-box`; la sombra trae `BORDE_CONTROL_CLARO` **solo** en claro;
  - cada opción: alto ≥ 44; sombra con `BORDE_CONTROL_CLARO` solo en claro y solo si no está elegida;
  - cada pastilla: color `TINTA_CLARO` en claro y **distinto** de `TINTA_CLARO` en oscuro.

Corre en los 5 puntos donde ya se llama `auditar` (1, 5, 6c, 6d, 7) y en las 4 combinaciones.

**Archivos** (copia exacta; huellas en la sección 13): todo el cambio está en `docs/inteligencia/v8/codigo/adenda-a2.diff.txt`. Toca **solo** `src/components/interfaz/interfaz.module.css` (+5 −1) y `tests/navegador/entendi.py` (+22). No toca TSX, mensajes, núcleo, datos, SQL, motor ni contratos congelados. No hay archivos nuevos (S-14 sigue cumplido).

**Evidencia del auditor** (12-dic-2026), con el parche aplicado sobre `ejecutor/v8-4-tarjeta` @ `8186e699d17da7765e0b843aa0cde44b9da9f890`:
- `npm run build`: correcto;
- `entendi.py` con el `ejecutar.sh` de la rama, reducido a ese script; Chromium de Playwright, axe-core 4.10.3, REST QA sintético. Resultado: `ENTENDI_APROBADO`, 4 de 4 combinaciones (390/360 × oscuro/claro), pasos 1–7 y 6a–6d, axe 0, sin errores de JavaScript;
- **contraprueba:** con el CSS anterior y la prueba nueva, `entendi.py` falla en 390 oscuro, paso 1, por fichas de 36 px sin borde transparente. Las aserciones nuevas sí detectan el error;
- `npm run arnes`: 85 archivos, 935/935, verde;
- capturas revisadas a ojo: en claro, las fichas y opciones tienen borde visible y la pastilla se lee en tinta sobre su color; en oscuro, la pastilla conserva el color del ámbito.

El auditor **no** corrió el navegador completo (los otros 17 scripts) ni la CI: eso te toca a ti. Tampoco publicó nada en tu rama.

**Cómo continúas V8-4** (en `ejecutor/v8-4-tarjeta`):
1. Trae `fase-4` con esta adenda: `git fetch origin fase-4 && git merge --no-edit origin/fase-4`. Si hay conflicto: S-10.
2. Bajo tu consulta visual en `docs/inteligencia/CONSULTAS-AUDITOR.md`, anota: «Respuesta del auditor (12-dic-2026): CSS exacto alternativo aprobado; ver ENCARGO-IA-V8, adenda A2 a V8-4».
3. Comprueba las huellas **antes** de aplicar: `sha256sum src/components/interfaz/interfaz.module.css tests/navegador/entendi.py` debe dar `86626b7f4957fc5ba9b2fe259ea916a6eb99ca32c9644e4c6514508c58388f32` y `3cb4408dcaad5042c901be3d278c2e74c2b143533b7069b9e5bca6afc5d20523`, los de tu `8186e69`. Si no coinciden: V-1, y no apliques nada.
4. `git apply docs/inteligencia/v8/codigo/adenda-a2.diff.txt`. Comprueba **después**: `d26a3e79c9bb538a1271bad0f487341820d359940707a3f08f0b760dbdbbe6d2` (CSS) y `cdd46d00ec5ea2e202d6c90550f6357b0767ee255c33c1b6cde51383c6bb2d5c` (`entendi.py`). Si `git apply` no está a tu alcance (nivel N2), haz a mano los mismos cambios que muestra el parche, línea por línea, y verifica las mismas huellas.
5. `npm run arnes`: lo esperado es 935 o más, todo verde.
6. `npm run build` y el **navegador completo** (`tests/navegador/ejecutar.sh`, los 18 scripts) en verde. En la salida, `entendi.json` trae las 4 combinaciones con `"axe": 0`. Deja `docs/fases/evidencia-v8-4/S10-A2-CONTRASTE.json` como está (es el antecedente) y agrega al lado `S10-A2-RESUELTO.json` con: la salida de `entendi.json`, las cuatro huellas del punto 3 y 4, y el SHA de tu commit.
7. CI (`arnes` y `navegador-fase-1`) en verde sobre tu commit, y la vista previa de Vercel en READY.
8. Integra en `fase-4` por avance rápido (A-6): `PATCH /repos/valdivix-coder/norka/git/refs/heads/fase-4` con `{"sha":"<sha de tu rama>","force":false}`. Si no es avance rápido: S-13.
9. Actualiza `docs/IMPLEMENTATION_STATUS.md`, `docs/AHORA.md` y `docs/fases/FASE-4.md` con evidencia, límites y vuelta atrás. Pide a la propietaria la prueba del apartado 2 en el teléfono, **en los dos temas** (Perfil › Apariencia).

**Hecho cuando:** se cumple todo el «Hecho cuando» de V8-4, más las medidas A2 en verde en las 4 combinaciones. V8-4 **no se acredita** hasta que la propietaria escriba que su prueba en el teléfono salió bien.

**Vuelta atrás:** `git revert` del commit que aplica la adenda en tu rama. Es solo CSS y una prueba; no hay datos ni migraciones que deshacer.

**No adelantes V8-5.**

### Adenda A3 a V8-4 · El primer toque se pierde al hidratar (respuesta a la consulta S-5 de navegación del 12-dic-2026)

**Dictamen:** la causa está confirmada con medidas y es un error del código, no de la prueba. Está en `EncabezadoReal` (`src/components/familia/PantallaReal.tsx`, líneas 29 a 35 de `1d7cc15`), es **anterior a V8-4** y no tiene relación con A1, A2 ni Plantillas. Se corrige en ese componente. `plantillas.py` **no se toca**.

**Qué pasa, paso a paso** (medido por el auditor en `1d7cc15` con Chromium, sin cambiar la prueba):
1. El navegador termina de cargar la página (evento `load`) y Playwright toca «Agregar desde plantillas». Antes desplaza la página 904 px para que el enlace se vea.
2. Entre unos 100 y 280 ms **después** del `load`, React presenta por primera vez la pantalla. Unas veces la hidrata; otras la vuelve a dibujar porque la acción `recordarFamiliaAccion` fijó la cookie de última familia y Next mandó la interfaz actualizada (guía de Next 16, `cookies`: «effects … will re-run»).
3. En esa primera presentación, el efecto de `EncabezadoReal` hace **siempre** `window.scrollTo({top:0})` y enfoca el `h1`, aunque nadie haya navegado.
4. Si el dedo bajó justo antes (evento `pointerdown` sobre el enlace, con la página desplazada 904 px), la página salta a 0 antes de que el dedo suba. El `click` cae entonces sobre la `SECTION` que quedó en ese punto y no hay navegación. Es exactamente lo que vio el ejecutor: `event.target=SECTION` en el primer toque y `A` en el segundo.

| Rama | Fin de carga | Primera presentación (sube al inicio y enfoca el título) | Toque | Resultado |
|---|---|---|---|---|
| `fase-4` @ `3b6c751` | 1138 ms | 1412 ms | 1498 ms | toque **después**: navega |
| `ejecutor/v8-4-tarjeta` @ `1d7cc15` | 1188 ms | 1294 ms | 1273 ms | toque **antes**: se pierde |

`fase-4` tiene el mismo defecto; pasaba solo porque la primera presentación caía antes del toque. En V8-4 el orden se invierte por unas decenas de milisegundos, y eso depende de cuánto tarda cada carga. El auditor no atribuye esa diferencia a un archivo concreto de V8-4, porque no la midió por archivo y no hace falta: la corrección elimina el salto en cualquier orden. Con el código actual, una persona en un teléfono lento que se desplaza y toca apenas abre la pantalla pierde su toque y vuelve al inicio. Por eso se corrige el código y no la prueba.

**Hipótesis descartadas, con medida:**
- `key={familiaId}` (ya la descartaste);
- la cookie por sí sola: con la cookie ya puesta, el salto al inicio sigue ocurriendo en la hidratación;
- un desplazamiento por cambio de diseño (*layout shift*): no hay ninguno con el toque.

**Regla nueva** (la única que cambia): el encabezado lleva al inicio y al título **solo cuando la pantalla cambió por una navegación**. No mueve nada:
- en la primera presentación de la ruta con que se cargó el documento, sea hidratada o redibujada;
- al volver a montar la misma pantalla (misma ruta y misma persona).

Al irse a otra ruta, la vuelta sí cuenta como navegación, aunque la pantalla intermedia no tenga encabezado (por ejemplo, Resolver). Siguen igual:
- navegar entre pestañas, a Plantillas, a una persona o cambiar de persona: sube al inicio y enfoca el título;
- los enlaces con `#`: no se desplazan;
- `pantallaLista()` se llama siempre, así que las transiciones no cambian.

**Código exacto** en `src/components/familia/PantallaReal.tsx`:
- justo antes de `export function EncabezadoReal(`:
  ```ts
  // Clave (ruta y persona) del último encabezado presentado en este documento; null antes del primero.
  let encabezadoPresentado: string | null = null;
  function rutaDelDocumento() {
    const carga = performance.getEntriesByType("navigation")[0];
    try { return new URL(carga ? carga.name : location.href).pathname; } catch { return location.pathname; }
  }
  ```
- el `useLayoutEffect` de `EncabezadoReal` queda así:
  ```ts
  useLayoutEffect(() => {
    const clave = ruta + "|" + (persona?.id ?? "");
    // Solo una navegación lleva al inicio y al título. La primera presentación del documento
    // (hidratada o renderizada tras una actualización en segundo plano) y volver a montar la
    // misma pantalla no mueven nada: perderían el toque de quien ya está usando la pantalla (S-5).
    const inicial = encabezadoPresentado === null && ruta === rutaDelDocumento();
    if (!inicial && encabezadoPresentado !== clave && !location.hash) {
      window.scrollTo({top:0,behavior:"instant"});
      document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
    }
    encabezadoPresentado = clave;
    pantallaLista();
    // Al irse a otra ruta, la vuelta cuenta como navegación aunque la pantalla nueva no tenga encabezado.
    return () => { if (location.pathname !== ruta) encabezadoPresentado = ""; };
  },[ruta,persona?.id]);
  ```

**Prueba de regresión nueva:** `tests/navegador/hidratacion.py`, que corre en `ejecutar.sh` justo **antes** de `plantillas.py`. No usa doble toque, `force`, `sleep` ni esperas de tiempo fijo. Hace esto, en 390 y 360 px:
1. retiene con `page.route` **solo** los `.js` de `/_next/static/chunks/`. Los estilos pasan: si se retienen, bloquean el script en línea que revela el contenido. Así la pantalla queda visible y todavía **sin hidratar**;
2. desplaza hasta el enlace y lo enfoca. Exige un desplazamiento mayor que 0 y que el enlace todavía no esté hidratado;
3. suelta el JavaScript y espera **condiciones**: que el enlace y el `h1` estén hidratados, y que el navegador quede ocioso (`requestIdleCallback`). No espera un tiempo fijo;
4. exige que el desplazamiento **no cambie** y que el foco siga en el enlace;
5. un solo `click()`: exige la URL `/plantillas` y el foco en el título «Plantillas». Eso confirma que la navegación sigue moviendo el foco.

**Segundo hallazgo (también lo encontró el auditor; la CI nunca llegó a verlo porque se detenía antes, en `plantillas.py`):** con la corrección puesta, el navegador completo se detiene después en `captura.py:59` («la primera acción de servidor fija la cookie de última familia»). Falla igual **sin** A3, así que no lo causa esta adenda. Es una carrera de la **prueba**, que V8-4 deja al descubierto. La causa, medida:
- la línea 54 espera el fin de la sincronización de la captura por voz con `wait_for_load_state("networkidle")`. Ese estado ya se había alcanzado al cargar la página, así que la espera vuelve **al instante** y no espera nada. El auditor midió: vuelve en 0,002 s;
- en `fase-4` la sincronización tenía una sola acción (guardar) y alcanzaba a terminar antes de `goto`. V8-4 agrega, con razón, una segunda acción: `entenderCapturaAccion` (la tarjeta «Entendí» por voz, guía §7.33). Esa acción **empieza** en la página anterior a los 0,006 s y su respuesta llega después de `goto`;
- `expect_response` toma la **primera** acción de servidor que responde, que es esa (sin cookie), y no `recordarFamiliaAccion` (con cookie). Las dos acciones están bien; lo que falla es el punto de espera.

El código no está mal: entender la captura por voz es la función que V8-4 debe agregar. Por eso aquí, como excepción y solo en esta línea, se **refuerza** la prueba histórica, sin quitar nada: antes de `networkidle` se agrega la espera del aviso visible que marca el fin real de la sincronización. En `MarcoReal`, «Tu captura quedó guardada. Por revisar.» se muestra después de guardar y, en V8-4, después de entender. La prueba sigue exigiendo exactamente lo mismo (que `recordarFamiliaAccion` fije la cookie con `httpOnly` y `Lax`), pero ahora sí espera lo que su propio comentario dice: «se espera a que termine antes de observar otra acción». Las dos líneas exactas, justo después de ese comentario y antes de `await page.wait_for_load_state("networkidle")`:
```python
        # S-5: networkidle ya se alcanzó al cargar y vuelve al instante; el aviso marca el fin real de la sincronización.
        await expect(page.get_by_role("status").filter(has_text="Tu captura quedó guardada. Por revisar.")).to_be_visible()
```
Evidencia: `captura.py` sin cambios falla en la línea 59 sobre `1d7cc15`, con y sin A3. Con las dos líneas, **3 de 3** aprobadas sobre V8-4 y aprobada también sobre `fase-4` @ `3b6c751`: no depende de V8-4 y no relaja nada.

**Archivos autorizados:** el cambio completo está en `docs/inteligencia/v8/codigo/adenda-a3.diff.txt` (huellas en la sección 13):
- `src/components/familia/PantallaReal.tsx` (+15 −1);
- `tests/navegador/hidratacion.py` (nuevo, 48 líneas);
- `tests/navegador/ejecutar.sh` (+1 línea);
- `tests/navegador/captura.py` (+2 líneas, solo las de arriba).

No se toca ningún otro archivo: ni `plantillas.py`, ni otra prueba histórica, ni ninguna aserción existente; tampoco `Enlace.tsx`, `MarcoRecorrido.tsx`, `MarcoReal.tsx`, `transicion.ts`, CSS, mensajes, núcleo, datos, SQL, motor o contratos congelados. A1 y A2 quedan intactas. S-14 sigue cumplido: un archivo nuevo, unas 66 líneas.

**Evidencia del auditor** (12-dic-2026), con el parche sobre `ejecutor/v8-4-tarjeta` @ `1d7cc15`, Next 16.4.6 compilado, REST QA sintético y Chromium de Playwright:
- **sin** la corrección, `plantillas.py` sin cambios, 8 vueltas con servidor QA nuevo en cada una: **falla 7 de 8**, siempre en la línea 21 (la URL no cambia);
- **con** la corrección, las mismas 8 vueltas: **aprobadas 8 de 8**;
- `hidratacion.py` **sin** la corrección: falla (`antes 904`, `despues 0`). Es la contraprueba;
- `hidratacion.py` **con** la corrección: `HIDRATACION_APROBADA` en 390 y 360, foco tras navegar en «Plantillas», sin errores de JavaScript;
- `tsc` y `eslint --max-warnings 0` del archivo: sin errores ni avisos;
- **navegador completo** (`ejecutar.sh` con sus 19 scripts, ya con A3 y las dos líneas de `captura.py`): **verde**, salida 0 con `set -e`, incluidos `hidratacion.py`, `plantillas.py`, `captura.py` y `entendi.py` (4 combinaciones, `"axe": 0`);
- `npm run arnes`: 85 archivos, 935/935, verde.

El auditor **no** corrió la CI ni publicó nada en tu rama. Su Chromium local (Playwright 1.63) no es el de la CI (Playwright 1.51): la CI es la que acredita.

**Cómo continúas V8-4** (en `ejecutor/v8-4-tarjeta`):
1. Trae `fase-4` con esta adenda: `git fetch origin fase-4 && git merge --no-edit origin/fase-4`. Si hay conflicto: S-10.
2. Bajo tu consulta S-5 en `docs/inteligencia/CONSULTAS-AUDITOR.md` anota: «Respuesta del auditor (12-dic-2026): causa confirmada en EncabezadoReal; ver ENCARGO-IA-V8, adenda A3 a V8-4».
3. Comprueba las huellas **antes** de aplicar. `sha256sum src/components/familia/PantallaReal.tsx tests/navegador/ejecutar.sh tests/navegador/captura.py` debe dar:
   - `545f8fac653385b75a310e8721f35757b72b56f264e2832d4292c8d0efb2b3e7`;
   - `1377c2ca13941379185b3b79db7aecefd5d670082aa135976259c1c74a4cd996`;
   - `e5db36ca06fd71b4c3b06a327b24f508852126b5ef69418edb2b60ca06ee3102`.

   Además, `tests/navegador/hidratacion.py` no debe existir. Si algo no coincide: V-1, y no apliques nada.
4. `git apply docs/inteligencia/v8/codigo/adenda-a3.diff.txt`. Comprueba **después**:
   - `03c0bb7b9af914cff1128ae62f5b4a070d12d05a91af6dd11c2013335ee7eb0b` (`PantallaReal.tsx`);
   - `da914ac77a49122eb27e202b2568b73f1fa3329262541667a8bb737001401946` (`ejecutar.sh`);
   - `d5f098d55ccd5a8a83dc0f058ee80f19875fa4bf2ecd662440076b657fcc3365` (`captura.py`);
   - `fb9ad46ec1f62b975e56319fe91eb2bc14a9794506961049baf8f6a64b91fd57` (`hidratacion.py`). Las huellas de A2 (`interfaz.module.css` y `entendi.py`) tienen que seguir iguales. Si `git apply` no está a tu alcance (N2), haz los mismos cambios a mano y verifica las mismas huellas.
5. `npm run arnes`: lo esperado es 935 o más, todo verde.
6. `npm run build` y el **navegador completo** (`tests/navegador/ejecutar.sh`, ahora 19 scripts) en verde, incluidos `hidratacion.py` (`HIDRATACION_APROBADA`), `plantillas.py`, `captura.py` y `entendi.py` (4 combinaciones, `"axe": 0`). Guarda en `docs/fases/evidencia-v8-4/S5-RESUELTO.json`: la salida de `hidratacion.json` y `entendi.json`, las huellas de los pasos 3 y 4, y el SHA de tu commit.
7. CI (`arnes` y `navegador-fase-1`) en verde sobre tu commit, con una sola ejecución normal (sin reintentos a ciegas), y Vercel en READY. Si `navegador-fase-1` falla, lee el registro: si es `plantillas.py:21`, `captura.py:59` o `hidratacion.py`: S-5 con el registro, y no reintentes.
8. Integra en `fase-4` por avance rápido (A-6): `PATCH /repos/valdivix-coder/norka/git/refs/heads/fase-4` con `{"sha":"<sha de tu rama>","force":false}`. Si no es avance rápido: S-13.
9. Actualiza `docs/IMPLEMENTATION_STATUS.md`, `docs/AHORA.md` y `docs/fases/FASE-4.md` con evidencia, límites y vuelta atrás. Pide a la propietaria la prueba del apartado 2 en el teléfono, **en tema oscuro y en tema claro** (Perfil › Apariencia). Agrega a esa prueba un punto: «abre Familia, desplázate hasta abajo apenas cargue y toca una vez “Agregar desde plantillas”: tiene que abrir Plantillas al primer toque».

**Hecho cuando:** se cumple todo el «Hecho cuando» de V8-4 y de A2, más `hidratacion.py`, `plantillas.py` y `captura.py` en verde dentro del navegador completo y de la CI. V8-4 **no se acredita** hasta que la propietaria escriba que su prueba en el teléfono salió bien.

**Vuelta atrás:** `git revert` del commit que aplica A3. Es solo un componente y una prueba; no hay datos ni migraciones que deshacer.

**No adelantes V8-5.**

### Adenda A4 · V8-4.1 · Barrera de efectos y ajustes fieles (respuesta a la consulta S-10 D1–D8 del 12-dic-2026)

**Qué es:** una entrega acotada entre V8-4 y V8-5. **No es un hito ni una versión nueva del motor:** el motor sigue siendo `8.0-local` y no se toca. No cambia el 43 % (11/30), ni las 4/12 entregas V8 cerradas, ni los umbrales oficiales. V8-4 sigue **pendiente de la prueba física** de la propietaria.

**Rama:** `ejecutor/v8-4-1-barrera`, creada desde `origin/claude/adenda-v8-4-1` (esa rama ya contiene, en orden, `fase-4` @ `33606f1`, el commit del PR #13 `3ca148c` y esta adenda). Todo queda en línea recta: `fase-4` avanza por avance rápido.

#### A4.1 · Revisión del PR #13 (`3ca148ce2737e7b320a9f518dfb65e39e95dada9`)

Lo comprobé en una copia limpia:
- `node docs/inteligencia/evidencia-v8-4-1/diagnostico.mjs` → 60/60 ejecutados: 30 CORRECTO, 6 PARCIAL, 12 INCORRECTO, 6 ambigüedad bien resuelta, 6 mal resuelta, 0 no ejecutados. Igual a lo informado.
- SHA-256 de `casos.json` = `e3388861eca1e049a270fa10beac7306e09b35ce56b85593f3d10875e3390ca9`, igual al declarado.
- Al regenerar `resultados.json` solo cambian los tiempos (60 `ms_nucleo`, p50/p95/máx.), el commit base y la versión de Node. Las clasificaciones y salidas son idénticas.
- El PR no toca `src/`, `tests/`, `evals/`, `supabase/` ni `package.json`.

Observaciones (se corrigen en esta entrega, apartado A4.6):
1. **N07** sale CORRECTO, pero el título aplicado es «Pagar 35 lucas del colegio de Tomás y no comprar útiles para Tomás»: conserva la parte negada. El evaluador mecánico solo mira palabras del título. Debe leerse como **PARCIAL**. La lectura corregida queda en 29/7/12/6/6/0. No se edita `casos.json`, `diagnostico.mjs` ni `resultados.json`: se agrega una fe de erratas.
2. Esta adenda se diseñó **mirando** los 60 casos. Desde hoy son casos de desarrollo: sirven como guarda de regresión, **nunca** como aceptación ni para el examen.
3. **23 % frente a 43 %:** la matriz quedó desactualizada el 10-dic. Las acreditaciones posteriores están registradas, con su evidencia, en `docs/fases/FASE-3.md` y en el acta de la puerta:
   - 3.1, 27 % (FASE-3.md, entrada «Tarea e hito 3.1 acreditados»);
   - 3.2, 31 % (entrada «Tarea 3.9 CERRADA»);
   - 3.3, 35 % (entrada «Grupo 3.5/3.6/3.7 completo»);
   - 3.4, 39 % (entrada «Hito 3.4 (3.8 + 3.10) acreditado»);
   - 3.5, 43 % ([ACTA-PUERTA-FASE-3.md](../fases/ACTA-PUERTA-FASE-3.md)).

   Vale **43 % (11/30, 36,7 % simple)**. No se acredita nada nuevo; solo se sincroniza la matriz (A4.6).

**Veredicto:** el PR #13 se acepta como **evidencia diagnóstica**, no como aceptación ni hito. No se fusiona por GitHub. Su commit entra a `fase-4` por avance rápido **junto con** esta entrega, cuando se cumplan las puertas de A4.9. Después el ejecutor cierra el PR #13 con un comentario que cite el SHA integrado. El PR #12 sigue abierto y sin integrar; esta adenda no lo aprueba.

#### A4.2 · Decisiones D1–D8

| D | Dictamen | Alternativa elegida |
|---|---|---|
| D1 · Intención y efectos | **Aprobado (mínimo)** | Barrera local **antes** de aplicar el plan (`motivoRevision`). Si la frase es una pregunta, un hecho pasado, una orden de cambiar o cancelar algo existente, una nota, una negación sin otra acción, una rectificación que el motor no resolvió, un destinatario adulto sin propuesta o más de diez instrucciones, **no se llama a `aplicar_comprension_local`**. La captura original que ya creó `guardar_captura` queda «Por revisar», igual que con `COMPRENSION_LOCAL=0`. No se borra ni se transforma esa fila. **Rechazado ahora:** bandeja no operativa, plan vacío o resultado «consulta» en la base. Requiere SQL nuevo, S-4 y cambio de contrato: queda **diferido** y no se autoriza. |
| D2 · Identidad y ajustes | **Aprobado** | Un ajuste previo solo se aplica si el plan recalculado en el servidor es **idéntico, campo por campo**, al que la persona vio (`vistos`: tipo, título, persona, ámbito, fecha, hora y destinatario de cada elemento). Si no coincide, si un ajuste ya no es válido o si se repite, el resultado es `revisar` con motivo `ajustes`. **No se escribe nada interpretado.** Sin emparejamiento por título, índice ni parecido. **Rechazado:** sobre versionado con offsets y huellas, porque no aporta seguridad frente a la igualdad exacta. Se extiende a V8-9: con ajustes humanos no se consulta la IA (A4.8). |
| D3 · Sin conexión | **Rechazado** persistir ajustes en la cola ahora; **se mantiene** el descarte oficial de V8-5 | Persistirlos cambia el formato de IndexedDB y la sincronización: es trabajo de V8-7 con su propio dictamen. Lo que sí se exige en V8-5: si el envío queda en la cola y había ajustes, se avisa con el texto exacto de A4.8, para que no se pierdan en silencio. **Diferido:** secuencia persistida y recibos por fase, que se evalúan en V8-7 solo si el uso real lo pide. La entrada que se quita de la cola tras guardarse no es una pérdida: la captura ya está en la base, «Por revisar». |
| D4 · Segmentación, destinatarios y rectificaciones | **Aprobado parcial:** abstención por riesgo. **Diferido:** analizador nuevo | Sin analizador candidato nuevo: el motor está congelado y un analizador aditivo exige medirse con el corpus humano V8-8. Se reabre con su propio S-10 después de V8-8. Mientras tanto, la barrera retiene: vocativos y sujetos adultos sin propuesta; «que X» sin propuesta a X; rectificaciones que quedaron en el título; más de diez instrucciones. Límite explícito: once instrucciones nunca se colapsan en una sola tarea aplicada. Nunca se asigna a otro adulto. |
| D5 · Montos, recurrencias y horas | **Aprobado parcial** | (a) **Monto:** solo se muestra si el texto lo trae con cifras (`35 lucas`, `35 mil`, `$35.000`); en palabras o con «y media» queda nulo (`planSeguro`). **Rechazado** guardar montos o pagos: 0021 no los recibe y requeriría DDL y S-4. (b) **Hora crítica:** si queda duda de hora, la tarea va «Por revisar» (`por_revisar=true`). 0021 lo acepta y `ajustar_resultado` lo limpia al responder. (c) **Hora de una recurrencia:** **rechazado ahora**. Violaría §6.2 (hora sin fecha) y no hay campo: el texto de la hora queda en el título y no se promete recordatorio a esa hora. |
| D6 · Evaluación humana | **Aprobado mínimo** | Los 50 casos oficiales, su reparto y los umbrales **no cambian**. En V8-8, antes de sellar, la persona agrega **un solo campo informativo** por frase, `intencion`. Sirve para medir la barrera y no es puerta. **Rechazado:** meter los 60 sintéticos al examen. **Diferido:** anotar destinatarios, relaciones o correferencias (más carga humana, sin decisión que dependa de ello). Los objetivos 95 %, 90 %, <500 ms y un toque **no son aceptación**; se pueden informar. |
| D7 · Privacidad, olvido y contexto incompleto | **Aprobado** | «Olvidar lo aprendido» borra **solo las pistas**; los apodos son datos que la persona edita en cada ficha. El texto de confirmación se corrige en V8-6 (A4.8) para no prometer «como al principio». Contexto incompleto (200 apodos, 500 pistas): **límite aceptado**. Falla de forma segura, porque un apodo o pista que falta deja una duda y no inventa una identidad. No se agrega señal ni SQL. **No verificado y prohibido afirmar:** que la voz se procesa solo en el teléfono (el reconocimiento del navegador puede usar servidores del navegador). No se agrega ningún texto de interfaz sobre esto en A4. |
| D8 · Formalización y alcance | **Aprobado** | Nombre: «Adenda A4 (V8-4.1)». Archivos, contratos y huellas en A4.3–A4.5; límite S-14 propio de **7 archivos y 450 líneas**. Matriz sincronizada a 43 % con citas, sin acreditar. **No autoriza:** Gemini, migraciones, cambios en 0001–0022, cambios del contrato §6.2 (`interpretacion.ts`), del motor `entender-cl.ts`, de `comprension.ts`, de prompts, validadores, corpus ni `evals/solicitud*.json`. |

#### A4.3 · Archivos exactos (y nada más)

El código ya está escrito y probado por el auditor: se aplica con `git apply`, no se reescribe.

| Archivo | Cambio |
|---|---|
| `src/core/usecases/barrera-captura.ts` | nuevo: `motivoRevision` y `planSeguro` |
| `src/core/usecases/reconciliar-ajustes.ts` | nuevo: `vistosDe` y `reconciliarAjustes` |
| `src/app/familia/entender-acciones.ts` | `entenderCapturaAccion`: entrada con `vistos` opcional; barrera, reconciliación y `planSeguro` antes del RPC |
| `tests/arnes/barrera-captura.test.ts` | nuevo |
| `tests/arnes/reconciliar-ajustes.test.ts` | nuevo |
| `tests/arnes/entender-barrera.test.ts` | nuevo |
| `tests/navegador/entendi.py` | paso 8 en las cuatro combinaciones: una pregunta devuelve `revisar`, no hay tarjeta «Entendí», la tarjeta «Resultado de captura» la muestra y, tras recargar, sigue en «Por revisar»; axe 0 |

Documentos (no cuentan para S-14): `docs/AHORA.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/fases/FASE-4.md`, `docs/inteligencia/MATRIZ-30-HITOS.md` (A4.6) y `docs/inteligencia/DIAGNOSTICO-60-CASOS-V8-4-1.md` (fe de erratas, A4.6).

**No se tocan:** `MarcoReal.tsx` (ya ignora todo resultado que no sea `aplicada`, así que no hay cambio visible), `TarjetaEntendi.tsx`, `es-CL.ts`, `servidor_qa.py`, `entender-cl.ts`, `comprension.ts`, `interpretacion.ts`, `capturas.ts`, `cola-capturas-web.ts`, `comprension-supabase.ts`, migraciones, `evals/` y las pruebas existentes (ninguna cambia).

#### A4.4 · Contratos internos

```ts
// barrera-captura.ts
export type MotivoRevision = "consulta"|"hecho"|"cambio"|"nota"|"negacion"|"destinatario"|"rectificacion"|"limite";
export function motivoRevision(texto:string, plan:readonly ElementoLocal[], c:Pick<ContextoComprension,"autorId"|"integrantes">):MotivoRevision|null;
export function planSeguro(texto:string, plan:readonly ElementoLocal[]):ElementoLocal[];   // copia; no muta
// reconciliar-ajustes.ts
export const CAMPOS_VISTOS = ["tipo","titulo","persona_a_cargo_id","ambito_id","plazo_fecha","plazo_hora","dirigida_a_id"] as const;
export type ElementoVisto = Pick<ElementoLocal,(typeof CAMPOS_VISTOS)[number]>;
export function vistosDe(plan:readonly ElementoLocal[]):ElementoVisto[];
export function reconciliarAjustes(plan:ElementoLocal[], ajustes:readonly AjustePrevio[], c:ContextoComprension, vistos:readonly ElementoVisto[]):{ok:true;plan:ElementoLocal[]}|{ok:false};
// entender-acciones.ts (aditivo y compatible: MarcoReal sigue enviando {capturaId,titulosVistos:[],ajustes:[]})
entenderCapturaAccion(familiaId, cuentaEsperada, dato:{capturaId:string;titulosVistos:string[];ajustes:AjustePrevio[];vistos?:ElementoVisto[]}):
  Promise<{ok:true;estado:"aplicada";fichas:FichaEntendida[]}|{ok:true;estado:"sin_cambios"}|{ok:true;estado:"revisar";motivo:MotivoRevision|"ajustes"}|{ok:false;motivo:"sesion"|"no_disponible"|"conexion"}>;
```

Orden fijo dentro de la acción, después de leer la captura:
1. `local = entenderLocal(...)`.
2. `motivoRevision(texto, local, ctx)`: si no es nulo, devuelve `revisar` con ese motivo.
3. `reconciliarAjustes(local, ajustes, ctx, vistos ?? [])`: si no está bien, devuelve `revisar` con motivo `ajustes`. Sin ajustes, el plan es el mismo objeto que entregó el motor, como hoy.
4. `planSeguro(texto, plan)`.
5. `aplicar_comprension_local`, como hoy.

`vistos` es válido solo si:
- tiene el mismo largo que `titulosVistos`;
- cada título es igual al de `titulosVistos` en esa posición;
- cada elemento trae exactamente las 7 claves, con `tipo` ∈ {tarea, responsabilidad, propuesta} y textos de hasta 200 caracteres (título) o 40 (los demás) o `null`.

Si no, la respuesta es `no_disponible`, sin leer la base. El motivo de `revisar` no se registra en ningún log (regla 6).

#### A4.5 · Cómo se aplica

```bash
git fetch origin claude/adenda-v8-4-1
git checkout -b ejecutor/v8-4-1-barrera origin/claude/adenda-v8-4-1
sha256sum docs/inteligencia/v8/codigo/adenda-a4.diff.txt   # debe dar el valor de §13
git apply --check docs/inteligencia/v8/codigo/adenda-a4.diff.txt && git apply docs/inteligencia/v8/codigo/adenda-a4.diff.txt
sha256sum src/core/usecases/barrera-captura.ts src/core/usecases/reconciliar-ajustes.ts src/app/familia/entender-acciones.ts \
  tests/arnes/barrera-captura.test.ts tests/arnes/reconciliar-ajustes.test.ts tests/arnes/entender-barrera.test.ts tests/navegador/entendi.py
```

Las huellas posteriores deben coincidir con esta tabla. Si `git apply --check` falla o una huella no coincide: **V-1**, sin arreglarlo a mano.

| Archivo | Antes | Después |
|---|---|---|
| `src/core/usecases/barrera-captura.ts` | (no existe) | `e3826e48797cf056ec0326435bd69e02e75a20cd5a8efe562523dc3f42dca8f2` |
| `src/core/usecases/reconciliar-ajustes.ts` | (no existe) | `329fad39963acc74524fd58104c73998169c43bf5d0fc8d7dbd2d7a445735454` |
| `src/app/familia/entender-acciones.ts` | `0b29cc626e1f7345767bdd21fa7c40e58a265544f85c6deeb1d10186f0ead1e6` | `445785ff7243a9654dbe7fd18bc784e6da06426a325bb6fc27ea43b056eb4780` |
| `tests/arnes/barrera-captura.test.ts` | (no existe) | `e51dff19d86d92867eacf9e4a87737df6ca7bfd492e02cc3b38efd06e5860f27` |
| `tests/arnes/reconciliar-ajustes.test.ts` | (no existe) | `475ee675bfe28d55e69535900e9a4af7951cb07f46d08ebd71eaa2fda8bb9d46` |
| `tests/arnes/entender-barrera.test.ts` | (no existe) | `bdd7604de21576743f2644cd365015308a24762a2a857fad6d06ab64bcc51bc0` |
| `tests/navegador/entendi.py` | `cdd46d00ec5ea2e202d6c90550f6357b0767ee255c33c1b6cde51383c6bb2d5c` | `fdb151b37a34cdc225b354691e24cad28d456fbea02e8c1eed55546f1536dc49` |

El diff suma 440 líneas agregadas y 8 quitadas en 7 archivos: dentro del límite de A4 (7 archivos, 450 líneas).

#### A4.6 · Documentos que corrige el ejecutor en esta entrega

1. `docs/inteligencia/MATRIZ-30-HITOS.md`:
   - **Línea de totales** (la que empieza con `**6/30 = 23% ponderado`): reemplazarla por:
     `**11/30 = 43 % ponderado (36,7 % simple), al 11-dic-2026.** Pesos acreditados: 1.1 = 3; 2.1–2.5 = 20; 3.1–3.5 = 5 × 4 = 20; total 43 de 100 puntos. Sincronizado el 12-dic-2026 por la adenda A4 de ENCARGO-IA-V8 con las acreditaciones ya registradas en docs/fases/FASE-3.md y en el acta de la puerta de fase 3; no acredita nada nuevo. Antes: 6/30 = 23 % (10-dic-2026).`
   - **Filas 3.1 a 3.5:**
     - estado → `acreditado`;
     - bloqueo → `—`;
     - evidencia → la entrada citada en A4.1, punto 3 (3.5: `[acta](../fases/ACTA-PUERTA-FASE-3.md), 11-dic-2026, «apruebo la fase 3»`).
   - **Última línea**, «Totales vigentes»: `11/30 acreditados, 43 % ponderado`.
   - Ningún otro hito cambia.
2. `docs/inteligencia/DIAGNOSTICO-60-CASOS-V8-4-1.md`: al final, una sección «Fe de erratas del auditor (12-dic-2026)» con el punto 1 de A4.1 y la frase «Los 60 casos pasan a ser desarrollo: la adenda A4 se diseñó con ellos a la vista».
3. Las entradas de cierre de siempre (regla 12) en AHORA, IMPLEMENTATION_STATUS y FASE-4.

#### A4.7 · Pruebas y criterios de aceptación

| # | Criterio | Cómo se demuestra |
|---|---|---|
| 1 | Huellas de A4.5 y `git apply` limpio | salida de `sha256sum` |
| 2 | Arnés verde **986/986 en 88 archivos**; ninguna prueba existente cambia | `npm run arnes` (base 935/85) y `git diff --stat` sin archivos de `tests/` previos |
| 3 | Las 189 frases de desarrollo: la barrera retiene **exactamente 6** (5 notas o salidas ya erróneas y 1 sujeto adulto sin «que», `desarrollo-v7-1#14`) | `barrera-captura.test.ts` |
| 4 | Los 60 casos del diagnóstico: retiene **exactamente 18** mal resueltos y **ninguno** de los 36 correctos o ambiguos bien resueltos | `barrera-captura.test.ts` |
| 5 | Pregunta, hecho pasado y vocativo → `revisar`, **0 llamadas** al RPC; contraprueba: sin la barrera, esas pruebas fallan | `entender-barrera.test.ts`; pegar la contraprueba |
| 6 | Ajustes sin plan visto, sobre otro plan, inválidos, repetidos o fuera de rango → `revisar`, **0 escrituras**; ajuste sobre el mismo plan → aplicado | `reconciliar-ajustes.test.ts` y `entender-barrera.test.ts` |
| 7 | Monto en palabras o «y media» → nulo; con cifras → se conserva; duda de hora → `por_revisar=true` | `barrera-captura.test.ts` |
| 8 | `npm run build` y navegador **completo** (19 scripts) en verde; `entendi.py` con el paso 8 en las 4 combinaciones, axe 0, 0 errores JS | `bash tests/navegador/ejecutar.sh` y CI |
| 9 | CI del commit: arnés y navegador `success`; SQL no aplica (sin `supabase/**`) | IDs de los check-runs |
| 10 | Diferencia con `fase-4` limitada a A4.3 y A4.6 | `git diff --stat origin/fase-4` |

El auditor ya corrió los criterios 2 a 8 sobre esta misma diferencia: arnés 986/986 en 88 archivos; contraprueba del criterio 5 (4 pruebas rojas sin la barrera); navegador completo con build, 19 scripts en verde (salida 0), `ENTENDI_APROBADO` con el paso 8 en las 4 combinaciones y axe 0; y contraprueba de navegador (sin la barrera, la pregunta vuelve `aplicada` y el paso 8 falla).

#### A4.8 · Cambios que esta adenda deja escritos para tareas posteriores (no se implementan ahora)

- **V8-5:**
  1. **Vista previa:** si `motivoRevision(texto, elementos, contexto)` no es nulo, no se dibuja la tarjeta previa (no se aplicaría).
  2. **Al enviar:** además de `titulosVistos` y `ajustes`, se envía `vistos = vistosDe(elementos)`, con los elementos **antes** de los ajustes.
  3. **Respuesta `revisar` con motivo `ajustes`:** si había ajustes, `avisar(textos.captura.revisarAjustes)`.
  4. **Envío que queda en la cola con ajustes:** `avisar(textos.captura.ajustesSinConexion)`.
  5. **Textos nuevos exactos** (dentro de `captura`, en `src/mensajes/es-CL.ts`, que se suma a la lista de archivos de V8-5):
     - `revisarAjustes:"Algo cambió antes de guardar. Revisa la captura en Por revisar."`;
     - `ajustesSinConexion:"Sin conexión: guardé la captura, pero no lo que elegiste. Revísala al reconectar."`.
  6. **Prueba en `entendi.py`:** elegir «El hogar» en la vista previa, cambiar el texto antes de enviar y comprobar el aviso, sin tarjeta.
- **V8-6:** el texto `aprendido.confirmar` pasa a `"¿Olvidar lo aprendido? remo deja de usar lo que aprendió de tus correcciones. Los apodos se quedan; los cambias en cada persona."`. Se suma `src/mensajes/es-CL.ts` a la lista de V8-6 solo para esta línea. «Olvidar» sigue llamando solo a `olvidar_pistas`.
- **V8-7:** cada `entenderCapturaAccion` de la sincronización pasa por la misma barrera, sin cambios. Persistir ajustes en la cola sigue **rechazado** salvo un nuevo dictamen (D3).
- **V8-8:** antes de sellar, cada frase lleva `intencion` ∈ {`crear`, `proponer`, `consultar`, `hecho`, `cambiar`, `nota`, `indeterminada`}, escrita por la persona. El informe agrega, sin umbral, dos cifras: frases creadoras retenidas por la barrera, y frases no creadoras que se habrían aplicado. Los 50/50, el ≥90 %, las 0 invenciones, «ningún caso peor que V6», ≤1,15× y ≤1,3× **no cambian**.
- **V8-9:**
  - si `ajustes.length>0`, **no se consulta la IA**: se aplica el plan local reconciliado;
  - `motivoRevision` se evalúa sobre el plan local **antes** de llamar a la IA: si no es nulo, no hay llamada;
  - `planSeguro` se aplica al plan final;
  - la tabla de `fusionarConLocal` queda igual para el caso sin ajustes.
- **V8-11:** la métrica de `entender` puede contar `revisar` por motivo (solo la categoría, sin texto ni ids).

#### A4.9 · Puertas, reversión y punto de parada

- **Mientras falta la prueba física de V8-4:** el ejecutor hace A4 completa en su rama:
  - código;
  - arnés;
  - build;
  - navegador completo;
  - push;
  - CI verde en el commit de la rama;
  - documentos.

  **No avanza `fase-4`**, para no cambiar la vista previa que la propietaria está probando.
- **Integración:** solo cuando estén registradas, con sus palabras, la prueba física de V8-4 aprobada en oscuro y claro y el cierre de V8-4. Entonces avanza `fase-4` por avance rápido hasta la punta de A4 (incluye el PR #13) y verifica CI en el commit integrado. Si la prueba física falla: S-5 primero; A4 espera y se rehace sobre el arreglo.
- **Hallazgo previo a A4 (no se corrige aquí):** en el recorrido de `entendi.py`, `router.refresh()` no vuelve a dibujar Hoy: la lista «Por revisar» y «Avance por persona a cargo» solo aparecen al recargar, aunque la base ya tiene los datos (comprobado por el auditor con la REST de prueba). Antes no se notaba porque la tarjeta «Entendí» tapa la lista. Por eso el paso 8 comprueba la persistencia recargando. **V8-5 debe resolverlo antes de su «Por revisar» de un toque**, que depende de ese refresco: es su primer punto, con prueba que falle sin el arreglo; si la causa no se encuentra, S-5. Causa NO VERIFICADA.
- **Prueba física propia:** no hace falta, porque A4 no cambia la interfaz. Su efecto visible (una pregunta queda «Por revisar», sin tarjeta) lo cubre `entendi.py`. Se le informa a la propietaria en el apartado 7.
- **Vuelta atrás:**
  - `git revert` del commit de A4 en una rama nueva, con arnés y navegador, y avance rápido;
  - sin datos, DDL ni variables que deshacer;
  - `COMPRENSION_LOCAL=0` sigue apagando toda la comprensión;
  - las capturas retenidas ya están en la base, «Por revisar».
- **Punto de parada:** A4 integrada, CI verde en `fase-4` y documentos al día. No se empieza V8-5 en la misma respuesta. V8-5 requiere V8-4 cerrada y A4 integrada.

### V8-5 · Vista previa mientras escribe, pregunta previa y «Por revisar» de un toque

> **Adenda A4 (V8-4.1):** lo primero es resolver el refresco de Hoy descrito en A4.9 (hallazgo previo). Después aplica los cambios de V8-5 escritos en A4.8 (barrera en la vista previa, `vistos`, dos avisos y `es-CL.ts`). El descarte de ajustes sin conexión se mantiene (D3).

**Rama:** `ejecutor/v8-5-vista-previa`.

1. **Vista previa** en la hoja Capturar de `MarcoReal`:
   - con `contextoComprension` no nulo, cuando cambia `texto` (y no se está grabando), espera **400 ms** sin cambios y calcula, en el cliente, `entenderLocal(contextoLocal(contexto,texto)).elementos`;
   - con texto vacío, no muestra nada;
   - **la fecha de hoy en el cliente** se calcula con la misma línea de la regla 10, porque el teléfono también puede estar en otra zona;
   - dibuja `TarjetaEntendi modo="previa"` bajo `GrabadoraVoz`, con `fichas = fichasPrevias(aplicarAjustesPrevios(elementos, ajustesPrevios, contexto, elementos.map(e=>e.titulo)))` (las dos funciones son de V8-3);
   - mientras espera los 400 ms, muestra `div.siluetaEntendi` con `aria-hidden="true"`;
   - en modo previa, la ficha Titular nunca es interactiva.
2. **Pregunta previa:** `elegir` en modo previa no llama al servidor. Guarda un `AjustePrevio` en el estado `ajustesPrevios` y refleja el cambio en la ficha. Al enviar:
   - se pasan `titulosVistos = elementos.map(e=>e.titulo)` y `ajustes` a `entenderCapturaAccion`;
   - después se vacían.
   - Si el envío queda en la cola sin conexión, los ajustes previos **se descartan** (decidido: la tarjeta del resultado permite corregir).
3. **«Por revisar» de un toque** en `PantallaReal.tsx` (sección `capturas.length>0`, hoy en las líneas 66 a 76):
   - **Datos:**
     - en `src/data/capturas-supabase.ts`, `listarCapturasPendientes` agrega al `select` las columnas `persona_a_cargo_id,ambito_id,plazo_fecha,plazo_hora` y las devuelve;
     - en `src/core/domain/captura.ts`, `TareaCapturadaVisible` agrega los campos opcionales `persona_a_cargo_id?:string|null; ambito_id?:string|null; plazo_fecha?:string|null; plazo_hora?:string|null; propia?:boolean`. `listarCapturasPendientes` llena `propia = capturas?.autor_id===integranteId`. Las pruebas existentes de `capturas-visibles` deben seguir verdes sin cambiarlas;
     - en `src/app/familia/[familiaId]/[pantalla]/page.tsx`, donde ya se leen `capturas`, lee también `leerContextoComprension` dentro de `try/catch` (si falla, `null`) y pásalo a `PantallaRealVacia` como prop nuevo `contexto?: ContextoComprension | null`.
   - **Interfaz:** amplía el tipo de `modo` de `TarjetaEntendi` a `"previa"|"resultado"|"lista"`. Las acciones se llaman con `familiaId` y `contexto.cuentaId`. Si `contexto` no es nulo, cada fila de «Por revisar» con `t.propia===true` muestra, bajo el título, **solo la fila de fichas y la pregunta** de `TarjetaEntendi`, en un modo nuevo `"lista"`: sin etiqueta «ENTENDÍ», sin pastilla, sin título repetido, sin Deshacer ni Cerrar. Los botones Editar, Deshacer y Eliminar actuales se conservan como están.
   - **Ficha de la fila:** se construye con `completarDudas({tipo:"tarea", titulo:t.titulo, persona_a_cargo_id:t.persona_a_cargo_id??null, ambito_id:t.ambito_id??null, plazo_fecha:t.plazo_fecha??null, plazo_hora:t.plazo_hora??null, recurrencia:null, dirigida_a_id:null, ejecutor_id:null, por_revisar:true}, contexto.ambitos)` y después con `fichasDesdeObjetos(t.captura_id, [eso], [{tarea_id:t.id, responsabilidad_id:null, propuesta_id:null}])[0]`, poniendo `revision = t.revision`.
   - **Elegir:** llama `ajustarResultadoAccion`, igual que en V8-4 punto 4, y después `router.refresh()`. Cuando ya no quedan dudas, la tarea deja de estar «por revisar» en la base y la fila sale sola de la lista con el refresco.
4. **Pruebas:** agrega a `entendi.py`:
   - escribir `Comprar pan` sin enviar;
   - esperar 600 ms y ver la región «Lo que entendí» dentro del diálogo, con la pregunta «¿Para quién es?»;
   - tocar «El hogar» y enviar;
   - comprobar que la tarjeta del resultado ya muestra «El hogar» sin preguntar;
   - y un caso de «Por revisar»: capturar `Comprar pañales`, tocar Cerrar en la tarjeta sin responder, ver la fila en «Por revisar» de Hoy con la pregunta «¿Para quién es?», tocar «El hogar» y ver que la fila desaparece.

### V8-6 · Apodos y «Olvidar lo aprendido»

> **Adenda A4 (V8-4.1):** el texto `aprendido.confirmar` cambia según A4.8; «Olvidar» borra solo pistas (D7).

**Rama:** `ejecutor/v8-6-apodos`.

1. **Acción** en `entender-acciones.ts`:
   ```ts
   export async function guardarApodosAccion(familiaId:string,cuentaEsperada:string,dato:{personaId:string|null;integranteId:string|null;apodos:string[]}):
     Promise<{ok:true;apodos:string[]}|{ok:false;motivo:"sesion"|"datos"|"apodo_es_nombre"|"apodo_en_uso"|"apodo_invalido"|"apodo_repetido"|"conexion"}>;
   ```
   - Exactamente uno de `personaId` e `integranteId` es un uuid; el otro es `null`. Si no: `datos`.
   - Hace `trim` de cada apodo, quita los vacíos, y si quedan más de 5 devuelve `apodo_invalido` sin llamar a la base.
   - Llama `guardarApodos` (V8-3) y traduce `ErrorComprension` a su motivo (`no_disponible` pasa a `datos`).
   - **La base reemplaza la lista completa.** Por eso siempre se envía la lista entera, nunca un apodo suelto.
2. **Lectura de apodos para las pantallas:** las páginas que dibujan `PersonasReales` y el Perfil leen `leerContextoComprension` dentro de `try/catch`. Si falla, no se muestra el campo de apodos y el resto de la pantalla sigue igual. Pasan al componente el prop nuevo `apodos: Record<string,string[]>`, con id de persona o integrante como clave y sus apodos como valor.
3. **Ficha de persona** (`PersonasReales.tsx`, en la hoja de **editar** persona; no en la de crear):
   - campo `<label className={s.campo}><span>{textos.apodos.etiqueta}</span><input type="text" className={s.entradaCampo} …/></label>`, con `<p className={s.suave}>{textos.apodos.ayuda}</p>` debajo;
   - el valor inicial es `apodos[persona.id]?.join(", ") ?? ""`; al guardar se separa por comas;
   - se guarda con el mismo botón «Guardar» de la hoja: primero la persona, como hoy, y después `guardarApodosAccion` **solo si el texto cambió**. Si la persona se guardó y los apodos fallan, muestra el texto de error de la sección 9 en un `<p role="alert">` y deja la hoja abierta;
   - El hogar (`tipo==="hogar"`) no muestra el campo.
4. **Mis apodos** (Perfil, `src/app/familia/[familiaId]/perfil/page.tsx` y su componente): el mismo campo, con un botón propio `Guardar` (`Boton` normal), para el integrante propio (`integranteId` igual a su id), bajo el nombre.
5. **Tarjeta:** conecta `guardarApodo(indice, personaId, apodo)` en `MarcoReal` (V8-4, punto 8):
   - envía `apodos = [...(persona.apodos), apodo]`, con `persona` tomada de `contextoComprension.personas`;
   - la pregunta de apodo **no se muestra** si la persona ya tiene 5 apodos;
   - con `ok`: `avisar(textos.apodos.guardado(apodo))`, oculta la pregunta y llama `router.refresh()`;
   - con `apodo_es_nombre`, `apodo_en_uso`, `apodo_invalido` o `apodo_repetido`: muestra su texto en `error` de la tarjeta y oculta la pregunta. Con otro motivo: `textos.entendi.errorGuardar`;
   - «No» solo oculta la pregunta.
6. **«Lo que remo aprendió»** en Ajustes (`AjustesRecorrido` de `PantallaReal.tsx`, bajo el consentimiento):
   - título `textos.aprendido.titulo`, texto `textos.aprendido.texto` y botón `textos.aprendido.olvidar`;
   - confirmación en `HojaInferior`, con `textos.aprendido.confirmar` y los botones `olvidarSi` (principal) y `cancelar`;
   - al confirmar llama `olvidarPistasAccion` (V8-3); al terminar avisa `textos.aprendido.listo`; con error, `textos.entendi.errorGuardar`.
   - Este bloque se muestra siempre que haya sesión. No depende de Gemini ni del consentimiento.
7. **Pruebas:**
   - de la acción, con `solicitar` falso: lista de 6 rechazada sin red, `trim`, vacíos fuera, cada traducción de error;
   - en `entendi.py`, en este orden:
     1. abrir la ficha de Sofía: el campo de apodos muestra «Sofi»;
     2. escribir «Sofi, Sofita» y guardar; volver a abrir y ver «Sofi, Sofita»;
     3. capturar `El Benja tiene control el miércoles`; aparece «¿Para quién es?»;
     4. tocar «Benjamín»; aparece «¿«Benja» es Benjamín?»;
     5. tocar «Sí, guardar apodo»; aparece el aviso «Listo, la próxima vez entiendo «Benja».»;
     6. capturar `Control del Benja el jueves`: la ficha de persona dice «Benjamín» y no hay pregunta (el auditor comprobó que el motor lo entiende así cuando el apodo existe);
     7. en Ajustes, «Olvidar lo aprendido» › «Olvidar»; aparece «Listo, lo olvidé.».

### V8-7 · Sin conexión: comprender todo lo que se envía

> **Adenda A4 (V8-4.1):** cada comprensión pasa por la barrera de A4 sin cambios; persistir ajustes en la cola sigue rechazado (D3).

**Rama:** `ejecutor/v8-7-sincronizar`.

1. En `src/core/usecases/capturas.ts`, `sincronizarCapturas` devuelve **además** `guardadas:{entrada:EntradaCaptura;guardada:CapturaGuardada}[]`, en orden de envío. Es un cambio aditivo: `enviadas`, `ultima` y `pendientes` quedan iguales. Agrega una prueba en `tests/arnes/capturas.test.ts`. No cambies las pruebas existentes.
2. En `MarcoReal`, después de `sincronizar`, llama `entenderCapturaAccion` para **cada** captura de `guardadas`, una tras otra (no en paralelo), con como máximo 5 por vuelta.
   - Solo la **última** con `aplicada` se muestra en la tarjeta.
   - Las demás quedan en la lista «Por revisar» si tienen dudas.
3. **Prueba:** en `entendi.py`, con la red cortada (`context.set_offline(True)`, como en `captura.py`):
   - dos capturas;
   - reconectar;
   - ver la tarjeta de la segunda;
   - comprobar con `/qa/estado-capturas` (agrégalo) que ambas quedaron `interpretada`.

### V8-8 · Corpus humano nuevo y sellado (hito 1.4)

> **Adenda A5 (21-dic-2026):** los puntos 1 a 5 quedan reemplazados por el examen en la app (0024), el sello 0025 y la medición en custodia (A5-1 a A5-4 y A5-8). El corpus humano no entra a Git; solo su huella.


> **Adenda A4 (V8-4.1):** agrega el campo informativo `intencion` de A4.8 antes de sellar; los 50 casos y los umbrales no cambian (D6).

**Rama:** `ejecutor/v8-8-corpus`. **No uses ninguna IA para escribir ni completar frases.**

1. Crea `docs/inteligencia/v8/CORPUS-V8-INSTRUCCIONES.md` con la planilla para la propietaria y una segunda persona (ella elige quién; no se registra el nombre de esa persona). Debe pedir **50 frases inventadas**, sin nombres reales de su familia:
   - 20 de la vida diaria de una familia (salud, colegio, pagos, compras, hogar, mascotas y trámites), con una o dos acciones por frase;
   - 15 dictadas en voz alta y copiadas tal como las transcribió el teléfono, con errores incluidos;
   - 15 de crianza en dos casas, con lenguaje neutro.
   Una familia ficticia fija, para que todas usen los mismos nombres:
   - personas: Martina, Lucas, Canela (perra), El hogar;
   - integrantes: Carla (quien escribe) y Andrés;
   - fecha: lunes 15-mar-2027, 09:00, zona America/Santiago.
   La planilla es una tabla con estas columnas: n.º, frase, y por cada acción de la frase: tipo (tarea, responsabilidad, propuesta o nota), persona a cargo, ámbito, fecha (AAAA-MM-DD o vacío), hora (HH:MM o vacío). Incluye 3 filas de ejemplo ya llenas, escritas por ti con la familia ficticia, que **no** entran al corpus.
2. Cuando la propietaria te entregue las frases, crea `evals/corpus-v8-humano.json` con el formato de `evals/desarrollo-v7-7.json`. El `esperado` **lo etiqueta la propietaria** con la planilla; tú solo lo transcribes.
3. **Sellado:**
   - commit propio, con el mensaje «corpus V8 humano sellado»;
   - anota el blob con `git rev-parse HEAD:evals/corpus-v8-humano.json` en `docs/inteligencia/HISTORIAL-VERSIONES.md`.
   Desde ese commit, el archivo **no se cambia nunca** y no se usa para ajustar nada (regla absoluta 6).
4. **Prueba anticopia** en un archivo nuevo, `tests/arnes/corpus-v8.test.ts`:
   - ninguna frase de `corpus-v8-humano.json` aparece en `entender-cl.test.ts` ni en `evals/desarrollo-*.json`;
   - el blob coincide con el anotado.
5. **Medición local, sin Gemini:**
   - crea `evals/medir-local-v8.eval.ts`, copiando `tests/arnes/entender-cl-corpus.test.ts` y cambiando **solo** tres cosas:
     1. la lista de archivos de casos pasa a ser `["corpus-v8-humano.json"]`;
     2. agrega `"Canela"` a `MASCOTAS`;
     3. las expectativas se reemplazan por un único `console.log("MEDICION_LOCAL_V8_HUMANO "+JSON.stringify(t))`, sin umbrales;
   - crea `evals/vitest.local-v8.mts`, con `defineConfig({test:{include:["evals/medir-local-v8.eval.ts"]}})`;
   - córrelo una vez con `npx vitest run --config evals/vitest.local-v8.mts --silent=false`.
   - Pega el resultado. **Ese es el número honesto del motor local.**
   - Si los inventados no son 0: S-2.

### V8-9 · Candidata V8 con IA y medición (requiere G-1 y G-2)

> **Adenda A5 (21-dic-2026):** el examen oficial corre en custodia en el servidor y devuelve solo conteos; G-2 se reemplaza por la frase ampliada de A5.8; proyección común V6/V8 en A5.2-6.


> **Adenda A4 (V8-4.1):** con ajustes humanos no se consulta la IA; la barrera y `planSeguro` rigen también aquí (A4.8, D2).

**Rama:** `ejecutor/v8-9-candidata`. **No empieces sin el corpus sellado (V8-8).** Antes de la primera consulta: S-3 (congelar candidata), con el paquete para el auditor.

**Diseño fijo de V8** (no lo cambies):
1. **Entrada:** la de V6 (`src/data/prompt-captura.ts`, sin tocarlo) más un bloque nuevo en un archivo nuevo, `src/data/prompt-captura-v8.ts`, que exporta:
   - `VERSION_PROMPT_CAPTURA_V8="8.0"`;
   - `instruccionesCapturaV8 = instruccionesCaptura + "\n" + BLOQUE_V8`, con `BLOQUE_V8` exactamente igual a:
     ```
     8. Contexto de la familia: «apodos» relaciona otros nombres con personas ya listadas; si el texto usa un apodo, persona_a_cargo y dirigida_a usan el nombre listado, nunca el apodo. «pistas» dice cómo esta familia clasifica algunas palabras; úsalas solo si la palabra aparece en el texto. «calendario» trae la fecha de los próximos 14 días; úsalo para los días de la semana.
     9. Una recurrencia sin fecha explícita de inicio deja plazo_fecha y plazo_hora en null.
     ```
   - La entrada JSON de cada caso agrega `apodos` (objeto apodo→nombre, **ya seudonimizado**), `pistas` (objeto palabra→ámbito, solo de palabras presentes en el texto) y `calendario` (`calendarioContexto(fecha)`, de `src/core/usecases/validar-interpretacion-v7.ts`).
2. **Seudonimización con apodos:** un archivo nuevo, `src/core/usecases/seudonimizar-v8.ts`, que usa `crearSeudonimos` (sin modificarlo).
   - Pasa como nombres los nombres reales **y** los apodos.
   - Antes de restaurar, cada apodo se traduce al nombre de su persona.
   - Un apodo que pertenece a dos personas no puede existir (0022 lo impide). Si llega igual, el caso va al camino local.
3. **Validación:** primero la V6 de siempre (`revisarInterpretacion` de `src/core/usecases/revisar-interpretacion.ts`, y después `planInterpretacion` de `src/core/usecases/interpretacion.ts`, igual que hoy); después `fusionarConLocal`.
4. **`fusionarConLocal(ia:readonly ElementoAplicable[], local:readonly ElementoLocal[], ambitos:readonly AmbitoLocal[]):ElementoLocal[]`,** en un archivo nuevo, `src/core/usecases/fusionar-v8.ts`, con esta tabla exacta:
   - si `ia.length!==local.length`, devuelve `ia.map(e=>completarDudas(e,ambitos))`;
   - si no, por índice:

     | Campo | Regla |
     |---|---|
     | persona | `ia ?? local` |
     | ámbito | `ia ?? local` |
     | plazo_fecha | `local.plazo_fecha ?? (local.alternativas_fecha.length>0 || local.repeticion || local.recurrencia ? null : ia.plazo_fecha)` |
     | plazo_hora | `fecha===null ? null : local.plazo_hora ?? (local.alternativas_hora.length>0 ? null : ia.plazo_hora)` |
     | dirigida | `ia ?? local` |
     | tipo | el de la IA, salvo que la persona o el ámbito queden en null y el tipo sea responsabilidad: entonces `"tarea"`, con `repeticion = ia.recurrencia` |
     | título | el limpio del local |
     | dudas, alternativas, apodo_candidato, monto | del local, recalculados con los valores finales |

   - Prueba de tabla con un caso por fila.
5. **Evaluación:**
   - flujo nuevo, `.github/workflows/evaluacion-v8.yml`, copiado de `evaluacion-v7-5.yml`, que se dispara con un push de `evals/solicitud-v8.json` en `fase-4`;
   - **`evals/solicitud-v8.json` es lo que gasta consultas.** Es la única excepción a la regla 4 sobre `evals/solicitud*.json`: lo creas o cambias **solo** después de la frase G-1 (para el desarrollo) o G-2 (para el examen oficial), en un commit propio que no contiene nada más. Su integración en `fase-4` queda cubierta por esa misma frase, no por A-6. Todo lo demás de V8-9 (prompt, seudonimización, fusión, flujo, pruebas) se integra antes, con A-6, sin el archivo de solicitud;
   - prueba `evals/ab-v8.eval.ts` y config `evals/vitest.v8.mts`;
   - modelo por defecto `gemini-3.8-flash` y los respaldos de `MODELOS_GEMINI`;
   - el mismo protocolo D-19/D-21;
   - V6 contra V8 sobre el **mismo** corpus;
   - desarrollo con 30 frases nuevas de desarrollo, que **escribes tú** y no están en el corpus sellado: `evals/ensayo-v8.json`, con el formato de `evals/desarrollo-v7-7.json`. **No lo llames `desarrollo-*.json`:** la guarda `entender-cl-corpus.test.ts` lee todos los archivos con ese nombre y su línea base cambiaría (V-3).
6. **Orden de corridas:**
   - G-1: 30 de desarrollo;
   - después S-2 si hay algo raro;
   - después **S-1 siempre**, con el informe al auditor;
   - G-2: examen oficial sobre `corpus-v8-humano.json`;
   - después S-1 con el informe C9;
   - G-3 solo después de la revisión del auditor.

**Puerta de aceptación de V8**, toda junta:
- 50/50 válidas;
- principal ≥ 90 %;
- 0 inventados confirmados a mano;
- ningún caso peor que V6;
- tokens de entrada ≤ V6 × 1,15;
- mediana ≤ V6 × 1,3.

### V8-10 · Piloto privado (requiere G-3 y la credencial)

> **Adenda A5 (21-dic-2026):** rige DECISION-PUBLICACION: el piloto corre en la aplicación publicada solo con los interruptores y la familia de la lista, con la frase P-1 y los requisitos de A5.2-10. Las variables van en Production, no en Preview.


**Rama:** `ejecutor/v8-10-piloto`. **Antes de escribir código: S-4** (cambia qué datos salen de remo). En el paquete para el auditor incluye tu diseño de cómo obtienes las fichas desde el resultado de `procesarCaptura` (punto 2). El auditor responde con el detalle que falte; no lo decidas tú.

1. **Interruptores**, todos leídos en el servidor:
   - `IA_FAMILIA_ACTIVA==="1"`;
   - `IA_FAMILIAS_PILOTO`: uuid separados por coma;
   - `GEMINI_API_KEY`.
   El camino de IA corre **solo** si se cumplen las tres cosas, la familia está en la lista y el integrante tiene `consentimiento_ia=true`. Si no, corre el camino local de siempre.
2. **Camino de IA** en `entenderCapturaAccion` (el punto 4 que quedó reservado en V8-3):
   - usa `procesarCaptura` y la cola `crearColaInterpretacionSupabase`, con un `InterpretadorCaptura` V8 que seudonimiza, llama a Gemini (`src/data/laboratorio-gemini.ts` como guía, sin registrar texto), restaura y fusiona con el local;
   - si devuelve `aplicada`, calcula las fichas desde los objetos con `completarDudas`;
   - en **cualquier** otro resultado o error, sigue por el camino local, que acepta capturas `fallida` (0021).
3. **Consentimiento:**
   - `ConsentimientoCaptura` en Ajustes pasa a `disponible={pilotoActivoParaEstaFamilia}`;
   - acción nueva, `decidirConsentimientoIaAccion`, que llama al RPC `decidir_consentimiento_ia` de la 0007;
   - el texto `iaEnvio` se reemplaza por el de la sección 9 (P1).
4. **QA:**
   - un Gemini falso en `servidor_qa.py`, en una ruta `/qa/gemini`;
   - la URL de Gemini solo se puede cambiar con `SUPABASE_SECRET_KEY==="qa-local"`, con el mismo patrón que `reloj-semana.mjs`;
   - un recorrido en `entendi.py` con el interruptor encendido y otro apagado.
5. **Tu parte termina aquí.** Le pides a la propietaria (apartado 7) que agregue en Vercel, en **Preview, rama `fase-4`**, **nunca en Production**, estas tres variables, con los pasos de la sección 14.2:
   - `GEMINI_API_KEY`;
   - `IA_FAMILIA_ACTIVA=1`;
   - `IA_FAMILIAS_PILOTO=<el id de su familia>` (lo copia de la dirección: `/familia/<id>/hoy`).
6. **Prueba física:** la hace la propietaria en su teléfono, con la vista previa de `fase-4`. Probar el apagado: borrar `IA_FAMILIA_ACTIVA`, volver a desplegar y ver que sigue funcionando con el camino local.

### V8-11 · Métricas no sensibles y acta V8

**Rama:** `ejecutor/v8-11-metricas`.

1. **Métricas:** una línea de registro por captura entendida, en el servidor, solo con esta forma:
   `console.info("comprension",JSON.stringify({camino:"local"|"ia",acciones:n,dudas:{persona:a,ambito:b,fecha:c,hora:d},ms:t}))`
   Sin ids, textos, nombres ni familia.
2. **Ajustes:** `console.info("comprension_ajuste",JSON.stringify({campo,aprendido}))`.
3. **Acta:** `docs/inteligencia/ACTA-V8.md`, con:
   - qué quedó;
   - la medición local sobre el corpus sellado;
   - el resultado del examen (si corrió);
   - el piloto;
   - la vuelta atrás probada;
   - los hitos que **propones** al auditor (S-6). No los declares acreditados.

---

## 7. Qué NO haces en V8

- No cambias el motor local ni sus pruebas: si crees que una regla está mal, S-10 con el ejemplo.
- No agregas campos a la hoja Capturar. §6.2 lo prohíbe: la vista previa no es un campo.
- No asignas personas responsables: siempre es propuesta.
- No guardas apodos ni pistas sin un toque de la persona.
- No muestras ni registras lo aprendido de una familia en otra.
- No usas el corpus sellado para nada que no sea medir.
- No conectas Gemini en producción. El piloto es solo en la vista previa de `fase-4` y solo para la familia de la propietaria.
- No abres la reserva R2, no corres ningún examen V7.x y no tocas `evals/solicitud-v7-5.json`.

## 8. Estilos nuevos (al final de `interfaz.module.css`, en V8-4)

Copia este bloque tal cual (actualizado por la adenda A2 a V8-4: la línea `.fichaEntendi` y las cuatro últimas). Todos los tokens existen en `src/app/tokens.css` (el auditor lo comprobó el 12-dic-2026). Los nombres de clase no chocan con ninguno existente: **no** uses `.opciones` ni `.pastillaAmbito`, que ya existen y significan otra cosa.

```css
/* V8 · Hoja Capturar «Entendí» (guía 4.0 §7.33 y §7.10) */
.etiquetaEntendi{margin:0;font-family:var(--fuente-texto);font-size:var(--t-12);font-weight:var(--peso-boton);letter-spacing:var(--espaciado-etiqueta);text-transform:uppercase;color:var(--tinta-suave)}
.tarjetaEntendi{display:grid;gap:var(--e-2)}
.pastillaEntendi{justify-self:start;padding:var(--e-1) var(--e-2);border-radius:var(--radio-completo);font-family:var(--fuente-texto);font-size:var(--t-12);font-weight:var(--peso-boton);letter-spacing:var(--espaciado-etiqueta);text-transform:uppercase;color:var(--color-ambito);background:color-mix(in srgb,var(--color-ambito) 16%,transparent)}
.fichasEntendi,.opcionesEntendi{display:flex;flex-wrap:wrap;gap:var(--e-2)}
.fichaEntendi{display:inline-flex;align-items:center;gap:var(--e-1);min-height:var(--toque-minimo);padding:0 var(--e-3);border:0;border-block:var(--e-1) solid transparent;border-radius:var(--radio-completo);background:var(--superficie-alta);background-clip:padding-box;color:var(--tinta);font-family:var(--fuente-texto);font-size:var(--t-14);font-weight:var(--peso-texto)}
.fichaEntendi :global(.icono){width:16px;height:16px}
.fichaEntendi .avatar{width:24px;height:24px;font-size:var(--t-12)}
.fichaVacia{color:var(--tinta-suave)}
.opcionesEntendi button{min-height:var(--toque-minimo);padding:0 var(--e-4);border:0;border-radius:var(--radio-completo);background:var(--superficie-alta);color:var(--tinta);font-family:var(--fuente-texto);font-size:var(--t-16);font-weight:var(--peso-texto)}
.opcionesEntendi button[aria-pressed="true"],.opcionElegida{background:var(--marca);color:var(--sobre-marca)}
.opcionesEntendi button[aria-disabled="true"]{color:var(--tinta-suave)}
.preguntaEntendi{margin:0;font-family:var(--fuente-texto);font-size:var(--t-14);font-weight:var(--peso-boton);color:var(--tinta)}
.siluetaEntendi{height:88px;border-radius:var(--radio-tarjeta);background:var(--superficie-alta)}
/* Adenda A2 (S-10): AA en claro, zona táctil de 44 px con ficha pintada de 36 px y borde de controles en claro (guía 4.0 §4.1, §4.3, §6.1, §7.33 y §12). */
:global(:root[data-tema="claro"]) .pastillaEntendi{color:var(--tinta)}
:global(:root[data-tema="claro"]) .fichaEntendi,:global(:root[data-tema="claro"]) .opcionesEntendi button{box-shadow:inset 0 0 0 var(--borde-fino) var(--borde-control)}
:global(:root[data-tema="claro"]) .opcionesEntendi button[aria-pressed="true"]{box-shadow:none}
```

Uso de cada clase:
- `tarjetaEntendi`: el `<article>` de cada ficha.
- `pastillaEntendi`: la pastilla del ámbito, con `style={{"--color-ambito": ambito?.color ?? "var(--tinta-suave)"} as CSSProperties}`, el mismo patrón de `FilaTarea.tsx` línea 138.
- `fichasEntendi`: la fila de fichas.
- `fichaEntendi`: cada ficha; si falta el dato, agrega también `fichaVacia`.
- `opcionesEntendi`: la fila de opciones.
- `preguntaEntendi`: el título visible de la pregunta.
- `siluetaEntendi`: la silueta de espera.

## 9. Textos exactos (en `src/mensajes/es-CL.ts`, dentro del objeto `captura`)

```ts
entendi:{
  region:"Lo que entendí", etiqueta:"ENTENDÍ", fichas:"Datos de la tarea", volver:"Volver", otra:"Otra…",
  sinPlazo:"Sin plazo", sinAmbito:"Sin ámbito", sinPersona:"¿Para quién?", sinTitular:"Sin titular",
  hoy:"Hoy", manana:"Mañana", elegirFecha:"Elegir fecha",
  pregunta:{persona:"¿Para quién es?",ambito:"¿De qué se trata?",fecha:"¿Para cuándo?",hora:"¿A qué hora?"},
  propuestaPara:(nombre:string)=>"Propuesta para "+nombre,
  pedirA:"Pedírselo a…", antesCompleta:"Primero completa los datos",
  monto:(n:number)=>"$"+n.toLocaleString("es-CL"),
  aprendido:"Anotado. La próxima vez lo ordeno así.",
  apodoPregunta:(apodo:string,nombre:string)=>"¿«"+apodo+"» es "+nombre+"?", apodoSi:"Sí, guardar apodo", apodoNo:"No",
  errorGuardar:"No se pudo guardar el cambio. Prueba de nuevo.",
  errorConflicto:"Esto cambió en otro teléfono. Ciérralo y vuelve a abrirlo.",
},
apodos:{
  etiqueta:"Apodos (opcional)", ayuda:"Cómo le dicen en la casa. Hasta 5, separados por coma.",
  guardado:(apodo:string)=>"Listo, la próxima vez entiendo «"+apodo+"».",
  apodo_es_nombre:"Ese apodo ya es el nombre de otra persona de la familia.",
  apodo_en_uso:"Ese apodo ya lo tiene otra persona.",
  apodo_invalido:"Usa entre 2 y 30 letras o números.",
  apodo_repetido:"Hay un apodo repetido.",
},
aprendido:{
  titulo:"Lo que remo aprendió",
  texto:"remo aprende de tus correcciones solo dentro de esta familia. Nada sale de remo.",
  olvidar:"Olvidar lo aprendido", confirmar:"¿Olvidar lo aprendido? remo vuelve a ordenar como al principio.",
  olvidarSi:"Olvidar", cancelar:"Cancelar", listo:"Listo, lo olvidé.",
},
```

**Funciones de formato** (en `src/lib/familia/formato-entendi.ts`, nuevo, con su prueba):
- **`fechaCorta(iso)`:** `new Intl.DateTimeFormat("es-CL",{weekday:"short",day:"numeric",timeZone:"UTC"}).format(new Date(iso+"T12:00:00Z"))`, sin el punto final. Ejemplo: «lun 14».
- **`repeticionTexto(r)`:**

  | Repetición | Texto |
  |---|---|
  | diaria cada 1 | «Todos los días» |
  | diaria cada 2 | «Día por medio» |
  | diaria cada n | «Cada n días» |
  | semanal cada 1 con días | «Todos los » + días en plural unidos con «, » y « y » (sábado→sábados, domingo→domingos, los demás iguales) |
  | semanal cada 1 sin días | «Todas las semanas» |
  | semanal cada 2 | «Semana por medio», más « los …» si hay días |
  | semanal cada n | «Cada n semanas» |
  | mensual cada 1 | «Todos los meses» |
  | mensual cada n | «Cada n meses» |
  | anual cada 1 | «Todos los años» |
  | anual cada n | «Cada n años» |
  | cada_n | «Cada n días» |

**Texto del consentimiento del piloto** (V8-10). Reemplaza `iaEnvio` por:

«Para ordenar mejor lo que escribes, remo puede enviar tu texto a Gemini, de Google, con los nombres cambiados por otros. En el plan gratuito, Google puede usar ese texto para mejorar sus productos y personas de Google pueden leerlo. No escribas datos sensibles. Puedes desactivarlo cuando quieras.»

Después de agregar los textos, corre la prueba de palabras prohibidas del arnés: debe seguir en verde.

## 10. Evidencia mínima por tarea (apartado 3 de tu respuesta)

- salida de `sha256sum` (si copiaste algo);
- resumen de `npm run arnes`;
- check-runs con conclusión;
- si hubo interfaz: capturas de 360 px oscuro y 390 px claro, adjuntas o con su ruta del artefacto de la CI;
- si hubo Supabase: las salidas de antes y después;
- `git log --oneline -3` de `fase-4` después de integrar.

## 11. Vuelta atrás general

| Qué apagar | Cómo |
|---|---|
| Comprensión local | Variable `COMPRENSION_LOCAL=0` en Vercel (la agrega la propietaria) o `git revert`. Las capturas vuelven a quedar «por revisar», como hoy |
| Piloto de IA | Borrar `IA_FAMILIA_ACTIVA`. Sigue funcionando el camino local |
| Apodos y pistas | Dejar de leerlos (`git revert`). Las filas se conservan; «Olvidar lo aprendido» borra las pistas |
| Migraciones | No se revierten. Otra migración aditiva, solo con el auditor |

## 12. Frases que todavía faltan (pídelas solo en su momento, en el apartado 7)

| ID | Frase exacta | Cuándo pedirla |
|---|---|---|
| G-1 | «Autorizo 30 consultas a Gemini con corpus de desarrollo para V8» | Después de S-3 aprobado (V8-9) |
| G-2 | «Autorizo el examen oficial V8 con la puerta del protocolo» | Después del S-1 de la corrida de desarrollo |
| G-3 | «Autorizo adoptar V8» | Después del informe C9 revisado por el auditor |
| F-4 | «Autorizo fusionar fase-4 en main» | Solo al cerrar la fase 4, con S-9 |

## 13. Huellas SHA-256 de lo que se copia (comprobadas por el auditor)

| Archivo en `docs/inteligencia/v8/` | SHA-256 |
|---|---|
| `sql/0021_comprension_local.sql` | `913a21d852acc1ae7c994aec3ecb295bcbad875d37f618c5ed41cf7be2077844` |
| `sql/0021_antes.sql` | `f7e5317b974d87ce95d60e62931b918342286492857337dd621ed79e0f308a81` |
| `sql/0021_despues.sql` | `dc5c96412ba41102ff95b8d13be6259bf9f40c0c21ce0fc195ea2b22b29b2bfd` |
| `sql/0021_prueba.sql` | `8cdb8f5ac4192ad77644294ab0bf88424ee1324e217937f37581d8f7643afb8a` |
| `sql/0022_apodos.sql` | `3e625da647855110a661e802890e5bdb927de305b905e55be9e2b710ea878c1e` |
| `sql/0022_antes.sql` | `6df7f7d5521599b59c93130eb06e88ee8a7ece695a1e43ff3e1a3bc59271292a` |
| `sql/0022_despues.sql` | `f0d4b3b609c54ff0398bd947c8ad601f95043c428fea767c7159716612e3a9b7` |
| `sql/0022_prueba.sql` | `2697c0dd28da2f49b5e1897dfbfe3ecdfcecccf633ec62ad823c6d95f3fa055f` |
| `codigo/entender-cl.ts.txt` | `b1daa59d17e7702835b297c80afbb5b396eef8adb14fffd63c5e0859a91961c3` |
| `codigo/entender-cl.test.ts.txt` | `c4491be105717146f4a23187ea5aeb3555a11db2b5ca4c3a6ec34b34d291289d` |
| `codigo/entender-cl-corpus.test.ts.txt` | `67c1423ec02dd1103f614b5624529de621b2d4b309cfef9d8b558fab50abd50d` |
| `codigo/comprension-a1.ts.txt` (adenda A1) | `ac3fab78f36e1245a96c23d552480c9e3d893cdc40e7e610559d335e83e325b5` |
| `codigo/comprension-recurrencia.test.ts.txt` (adenda A1) | `1b455289b570a3395b33270f06e06b4f1c30908bf920c20108a48bfc9006b713` |
| `codigo/comprension-a1.diff.txt` (adenda A1, solo lectura) | `8e822d44556b8537a4cf36b50078e9c6fe77b4f463cebd072541e4f1ecaba7a2` |
| `codigo/adenda-a2.diff.txt` (adenda A2; se aplica con `git apply` sobre `8186e69`) | `da876ccea09963cc1bc4440d0108d787c87cde75c44a34690af0caa2e28903b6` |
| `codigo/adenda-a3.diff.txt` (adenda A3; se aplica con `git apply` sobre `1d7cc15`) | `648a09849d66251b7c585b2009df823d13f8924846d4389d9d2de2afe62be12a` |
| `codigo/adenda-a4.diff.txt` (adenda A4; se aplica con `git apply` sobre `3ca148c`) | `6624d45f3f9f95e66ba6f6e17fa11ff0f691cd57fe04df6da237a3e9fb4aef56` |

**Cómo los probó el auditor (12-dic-2026):**
- **SQL:** PostgreSQL 16 aislado, con los privilegios por omisión de Supabase simulados igual que la CI. Pasos:
  1. migraciones 0001 a 0020 (sin 0012/0014);
  2. 0021 y 0022;
  3. sus `_despues` y `_prueba`;
  4. **todas** las verificaciones de la lista de la CI más `0010_atomicidad`.
  Resultado: todo sin error.
- **Código:** con el motor dentro de `src/`, `npm run arnes` pasó con 79 archivos y 832 pruebas en verde; `tsc` y ESLint, sin avisos.
- **Medición local en los 189 casos sintéticos de desarrollo (236 acciones):**

  | Medida | Resultado |
  |---|---|
  | Cantidad de acciones correcta | 189/189 |
  | Ámbito | 212/236 (90 %) |
  | Persona | 223/236 (94 %) |
  | Fecha | 224/236 (95 %) |
  | Hora | 219/236 (93 %) |
  | Personas, fechas u horas inventadas | 0 |

  Son corpus de desarrollo, que se usaron para afinar: **no es aceptación**. La aceptación es V8-8.

## 14. Para la propietaria

### 14.1 Cómo empezar

Pega al ejecutor el mensaje que te entregó el auditor. Ya trae las frases de autorización exactas.

### 14.2 Cómo agregar las variables del piloto en Vercel (solo cuando el ejecutor te lo pida, en V8-10)

1. Entra a vercel.com › proyecto **norka** › Settings › Environment Variables.
2. Presiona **Add New**. En **Key** escribe `GEMINI_API_KEY`; en **Value**, la clave de Google AI Studio.
3. En **Environments** marca **solo Preview**, y en «Git Branch» escribe `fase-4`. **No marques Production.**
4. Guarda. Repite con `IA_FAMILIA_ACTIVA` (valor `1`) y con `IA_FAMILIAS_PILOTO` (el id de tu familia, que está en la dirección de remo después de `/familia/`).
5. Avísale al ejecutor «Variables del piloto agregadas en Preview de fase-4».

## Anexo A · Registro del auditor para `docs/AHORA.md` y `docs/IMPLEMENTATION_STATUS.md` (lo copias en V8-0)

Cópialo cambiando solo `###` por `##`.

### 12-dic-2026 · Encargo IA V8 listo para el ejecutor (auditor)

La propietaria aprobó la sugerencia de IA universal familiar, aceptó todas las recomendaciones y aprobó las migraciones: «Apruebo la sugerencia. También autorizo la aceptación de todas las recomendaciones. Apruebo la implementación de migraciones…» (conversación con el auditor, 12-dic-2026). El auditor dejó el encargo **`docs/inteligencia/ENCARGO-IA-V8.md`** (tareas V8-0 a V8-11) y el material probado en `docs/inteligencia/v8/`:
- migraciones **0021** (comprensión local, ajuste de un toque, pistas por familia) y **0022** (apodos), con sus verificaciones. Probadas en PostgreSQL 16 aislado con los privilegios por omisión de Supabase, junto con todas las verificaciones de la CI: sin fallas. **Todavía no están aplicadas en Supabase**;
- motor local `entender-cl` en español de Chile, con 35 pruebas propias y una guarda de corpus. Con el motor dentro de `src/`, el arnés pasó: 79 archivos, 832 pruebas;
- medición de desarrollo en los 189 casos sintéticos: 189/189 acciones bien contadas, persona 94 %, fecha 95 %, hora 93 %, ámbito 90 %, **0 datos inventados**. Es una línea base de desarrollo, **no** una aceptación: la aceptación es el corpus humano sellado de V8-8.

Sin Gemini, sin costo, sin datos familiares, sin tocar `main`, producción ni `evals/solicitud*.json`. Dictamen S-5 de la tarea 4.0: opción A aprobada (encargo V8, tarea V8-0). La tabla de apodos de 0022 reemplaza la columna de arreglo que proponía `RUTA-IA-UNIVERSAL-V8.md` (rama `claude/plan-ia-universal`). Se mantiene **43 % (11/30)**; ningún hito cambia.

NO VERIFICADO: comportamiento en Supabase real de 0021 y 0022 (se verifica en V8-1 con `_antes` y `_despues`); interfaz «Entendí» (aún no existe; V8-4). Vuelta atrás: revertir el commit del encargo; no cambia código ejecutable.

---

## Adenda A5 · Custodia, sello y medición del examen humano, y continuidad de V8 (respuesta a S-16 y S-10 del 21-dic-2026)

**Fecha:** 21-dic-2026. **Autor:** modelo auditor. **Para:** modelo ejecutor.
**Base:** `fase-4` = `main` = `c47efa0`. Auditoría reproducida: `docs/auditoria/2026-12-21/` (commit `d47505a`).
**Dictamen con fundamentos:** [`docs/auditoria/2026-12-21/DICTAMEN.md`](../auditoria/2026-12-21/DICTAMEN.md).
**Material probado para copiar byte a byte:** `docs/inteligencia/v8/sql/0025_*.sql` y `docs/inteligencia/v8/codigo/medicion-examen*.ts.txt`. Las huellas están en A5.9.

Esta adenda **manda sobre V8-8, V8-9 y V8-10 donde difiera** y sobre `docs/PLAN-MEJORA-INTEGRAL.md` en todo. Lo demás del encargo sigue vigente, en particular las reglas de la sección 3 y las señales.

### A5.1 · Qué cambia y qué no

**No cambia:**
- el avance: 43 % ponderado (11/30, 36,7 % simple) y 8/12 entregas V8;
- la puerta de V8: 50/50 válidas, principal ≥ 90 %, 0 inventados confirmados, ningún caso peor que V6, entrada ≤ 1,15 × V6 y mediana ≤ 1,3 × V6;
- las frases G-1 y G-3, la guía gráfica 4.0, D1–D8 de A4 (salvo lo que precisa A5.2), presupuesto $0, el motor `8.1-local` hasta A5-9;
- las 0001–0024: no se editan.

**Cambia (reemplaza):**
1. **V8-8, puntos 1 a 5:** la familia ficticia, la planilla y el commit del corpus quedan reemplazados. Rige el examen dentro de remo (0024, decisión de la propietaria del 14-dic). Se suman el sello 0025 y la medición en custodia de A5-3 y A5-4. **El corpus humano no entra nunca a Git**, ni seudonimizado. En el repositorio se anota solo su huella SHA-256.
2. **V8-9, examen oficial (G-2):** se corre en custodia, en el servidor de remo, y devuelve solo conteos. El flujo de GitHub Actions con `evals/solicitud-v8.json` queda solo para las 30 frases de desarrollo (G-1). La frase G-2 se amplía (A5.8).
3. **V8-10, entorno:** rige `DECISION-PUBLICACION.md`, que prevalece desde el 12-dic. El piloto corre en la aplicación publicada, encendido solo con los tres interruptores y solo para la familia de la lista. La frase P-1 está en A5.8. Las vistas previas no se usan.
4. **PLAN-MEJORA-INTEGRAL M1–M6:** se reemplazan por las tareas A5-1 a A5-10.

### A5.2 · Decisiones (resuelven los diez puntos del encargo al auditor)

| # | Tema | Regla que rige desde hoy |
|---|---|---|
| 1 | **Custodia del examen** | Las frases no salen de Supabase para sellarse ni para medirse. Una persona adulta activa de la familia sella en la app (0025). El sello guarda una instantánea mínima (frases y catálogo) y su huella, y desde ese momento la base impide agregar, cambiar o borrar frases. La medición corre en el servidor sobre la instantánea y devuelve **solo números**. **Nadie consulta `examen_frases` ni `examen_sellos` con SQL, MCP, panel o registros.** Tampoco se cuenta. El avance lo ve la familia en su pantalla. Retirada del consentimiento: «Retirar el examen» borra frases y sello. En Git queda la huella, que no contiene datos. |
| 2 | **Seudonimización** | V8-8 no la necesita, porque no se exporta nada. `evals/examen-a-corpus.mjs` queda **deshabilitado** como programa (A5-1). Solo si la propietaria da la frase G-2 ampliada, antes de cualquier salida (tarea A5-10a), se exige: casas con nombre propio → «Casa Alerce», «Casa Boldo», «Casa Coigüe», en orden de id (la casa llamada «El hogar», «Hogar» o «Casa» se conserva); hasta 5 apodos por persona; seudónimos asignados por orden de id, nunca por orden de llegada; un token con mayúscula inicial fuera de una lista cerrada (días, meses, ámbitos, seudónimos) bloquea la salida con un **código**, sin el texto; errores y avisos sin nombres ni fragmentos; ninguna tabla de equivalencias; salida solo a un destino privado y fuera del repositorio; revisión de la propietaria antes de enviar. |
| 3 | **Dos personas** | La 0025 exige 50 frases (20/15/15), **dos autores distintos y al menos 10 frases cada uno**. Si falta algo, no sella. La autoría sale de la sesión, no de un campo editable. La persona que sella marca tres confirmaciones (A5.5), y la base solo acepta las tres en verdadero y las guarda con el sello: sin IA, dictado sin corregir en «Por voz» y acuerdo de ambas. No se piden nombres ni se registra quién es la segunda persona. |
| 4 | **Intención y tipo** | La intención se mide en el informe A5 y no corrige etiquetas. Creadoras: `crear` y `proponer`. No creadoras: `consultar`, `hecho`, `cambiar` y `nota`. `indeterminada` se cuenta aparte. Para una frase no creadora, la convención es una acción «Solo un dato» (`nota`), que equivale a **cero efectos esperados**. No se cambia la 0024 ni el formulario para admitir cero acciones (evita S-4 y no altera un examen en curso). Si una frase no creadora trae una acción que no es nota, o una creadora trae solo notas, se cuenta como `etiquetaIncoherente`: se informa y no se corrige. Tipo de acción: se compara en el informe A5. La serie histórica no lo mira y no se toca. |
| 5 | **Omitidas y adicionales** | Denominador íntegro: 50 capturas y todas las acciones etiquetadas. Se publican por separado `faltantes`, `adicionales` y `noComparables` (acciones de capturas con distinta cantidad). Por campo: coinciden, esperado con valor, acierto con valor, omitido y sin respaldo. Ninguna ausencia cuenta como acierto. «0 inventados» solo se afirma sobre lo comparado, y se dice junto a `noComparables`. |
| 6 | **Formato 2, V6 y V8** | El artefacto sellado es la instantánea 0025 (`formato:1`). El formato 2 (`version:2`) pasa a ser una **proyección derivada**, que solo se genera para V8-9 con G-2. La comparación V6 contra V8 usa la misma proyección para las dos: tipo, a quién beneficia, quién lo hace o a quién se pide (`dirigida_a`), ámbito, fecha y hora. La recurrencia queda fuera porque no se etiquetó. Cada caso lleva su propia fecha de referencia (`escrita_el`) y su autor. Es una desviación del protocolo V6 (fecha fija), declarada, y se aplica igual a ambos candidatos. «Principal» = la misma definición del examen oficial V6, sobre esos campos. La intención y quién lo hace se informan sin umbral. |
| 7 | **Orden y fechas al sincronizar** | **Orden:** secuencia local persistida en la misma transacción de IndexedDB, por cuenta y familia, sin cambiar la versión de la base. El UUID se mantiene para la idempotencia. Las entradas antiguas sin secuencia van primero y, entre ellas, por clave. No se exige revisión extra: la barrera ya retiene «cambiar» y «rectificación». **Fecha:** cada captura guarda su día civil de Santiago al enviarse (`capturadaEl`), y la comprensión usa ese día como «hoy» si es de los últimos 7 días. Sin fecha (captura antigua en cola), con fecha futura o con fecha de más de 7 días: no se interpreta (`sin_cambios`) y queda en «Por revisar». Sin SQL. D3 se mantiene: los ajustes sin conexión se descartan con su aviso. |
| 8 | **Preguntas, negaciones, rectificaciones y múltiples instrucciones** | Reglas fijadas hoy, antes de conocer cualquier resultado. Se implementan **después del sello** como motor `8.2-local` (A5-9). **Q1:** una frase que empieza con palabra interrogativa (qué, quién, quiénes, cuándo, dónde, cómo, cuánto/a/os/as, cuál/es, a qué hora, para cuándo, por qué), con o sin «¿», o que termina en «?» sin cumplir Q2 → `consulta`, retenida. **Q2:** petición cortés en segunda persona («puedes», «podrías», «me ayudas a», «alcanzas a», «te encargas de»), con o sin signos y con vocativo opcional, con exactamente una persona adulta destinataria posible (la nombrada, o la única otra adulta activa) → **propuesta** a esa persona, nunca asignación. Con cero o más de una posible y sin vocativo → `destinatario`, retenida. **N:** un segmento negado se descarta, y su fecha, hora o monto **no pasa** a otro segmento. **R:** dos valores del mismo campo unidos por «no», «mejor», «perdón» o «digo» sin resolución explícita dejan el campo vacío, con su duda y `por_revisar=true`. Nunca se elige uno. **M:** cada segmento tiene su propia fecha, hora y monto, y nada se copia entre segmentos. Más de diez instrucciones → `limite`. D5 sigue: el monto es solo informativo. |
| 9 | **Accesibilidad por voz** | Después del sello (A5-10). Un solo anuncio del resultado en una región `aria-live="polite"`, con el texto de A5.5. No se mueve el foco. Hay botón equivalente a cada gesto. Recorrido completo con teclado y lector: hablar, detener, escuchar el recuento, resolver una duda, interrumpir, volver y deshacer. Matriz 360 y 390, claro y oscuro, movimiento reducido y texto al 200 %. Al final, una sesión física de VoiceOver de la propietaria. No se afirma dónde se reconoce el audio (D7). |
| 10 | **Piloto privado** | Requisitos, todos juntos: V8-9 aprobada con G-2 ampliada; informe C9 revisado; G-3 y P-1; S-4 aprobado del camino de IA; credencial agregada por la propietaria solo en **Production**; `IA_FAMILIA_ACTIVA=1` e `IA_FAMILIAS_PILOTO` con un solo id; consentimiento individual de cada adulto (0007); pruebas con proveedor falso (sin consentimiento, denegado, revocado durante el envío, familia ajena, tiempo agotado, respuesta inválida) con cero salidas indebidas; apagado probado (borrar `IA_FAMILIA_ACTIVA` y volver a publicar); costo $0 comprobado en el plan de Google AI Studio. Si falta uno, el piloto no empieza. |

### A5.3 · Orden definitivo

Una tarea por respuesta. Ninguna empieza sin la anterior integrada, salvo que se indique otra cosa.

| Tarea | Qué | Depende de | ¿Bloquea el sello? |
|---|---|---|---|
| A5-0 | Integrar este dictamen (solo documentos) en `fase-4` y `main` | — | Sí |
| A5-1 | Cerrar la salida del examen: programa deshabilitado y textos de privacidad veraces | A5-0 | Sí |
| A5-2 | Migración 0025: copia, CI SQL, frase AUT-1, aplicación e historial | A5-1 (la copia); AUT-1 (la aplicación) | Sí |
| A5-3 | Medición pura: copia exacta de `medicion-examen` y su prueba | A5-0 (puede ir antes que A5-2 si AUT-1 tarda) | Sí |
| A5-4 | Sellar, medir y retirar en la app | A5-2 aplicada y A5-3 | Sí |
| A5-5 | Cola sin conexión en orden de envío (R5) | A5-4, o A5-3 si AUT-1 tarda | No |
| A5-6 | Día de captura y prueba de reanudación (R6) | A5-5 | No |
| A5-7 | Contacto desde una tarea, B5 del dictamen S-8 (R10) | A5-6 | No |
| A5-8 | Registrar el sello y la medición, y pedir S-6 del hito 1.4 | La propietaria entrega el código del sello | — |
| A5-9 | Motor `8.2-local` con las reglas Q1, Q2, N, R y M (R7 y R8) | A5-8 | — |
| A5-10 | Accesibilidad por voz (R9). Si hay G-2 ampliada, después A5-10a (conversión privada), V8-9, V8-10 y el cierre de V8-11 | A5-9 | — |

- **Mientras se espera a las personas** (sello, frases): regla 15. Si no queda ninguna tarea A5 desbloqueada, se sigue con **4.1** de la fase 4, en orden, y se vuelve a A5 en cuanto llegue lo esperado.
- **Antes del sello son obligatorias** A5-0 a A5-4.
- **A5-5 a A5-7** mejoran el uso diario y pueden ir antes o después del sello. No tocan el examen.
- **A5-9 y A5-10 van después del sello**, para medir la versión 8.1 sin tocarla. Si el sello no llega, no se adelantan: se pasa a la fase 4.

### A5.4 · Tareas en detalle

Reglas comunes a todas las tareas:
- rama `ejecutor/a5-<n>-<tema>`, creada desde el `fase-4` más reciente;
- `npm run arnes` siempre;
- si hay interfaz: `npm run build` y el navegador completo (`bash tests/navegador/ejecutar.sh`);
- si toca `supabase/**`: la CI `sql-fase-2`;
- CI verde en el mismo SHA, después avance rápido de `fase-4` y `main` (A-6 y DECISION-PUBLICACION), y Vercel READY con el alias comprobado;
- documentación según la regla 12;
- vuelta atrás: `git revert` en una rama nueva, con CI, y avance rápido.

Para cada tarea van, en orden, los archivos autorizados (ningún otro), los pasos, la aceptación y lo propio de la vuelta atrás.

#### A5-0 · Integrar el dictamen

- **Qué hace:** `git fetch origin claude/dictamen-integral-20261221`. Comprueba que `origin/fase-4` es ancestro de esa rama y que `git diff --stat origin/fase-4` solo muestra `docs/**`. Si algo no se cumple: S-10.
- **Comprobaciones:** `sha256sum` de A5.9. Arnés verde (sin cambios de código). Después avanza `fase-4` y `main` a ese commit.
- **Aceptación:**
  - las huellas coinciden;
  - CI `arnes` en `success` en el SHA;
  - Vercel READY con el mismo SHA.
- **Vuelta atrás:** revertir los documentos.

#### A5-1 · Cerrar la salida del examen

- **Archivos autorizados:**
  - `evals/examen-a-corpus.mjs`: solo el bloque de la línea de órdenes, que pasa a imprimir `EXPORTACION_DESHABILITADA (ENCARGO-IA-V8, adenda A5)`, termina con código 3 y no lee ni escribe archivos. Las funciones exportadas no cambian;
  - `docs/inteligencia/v8/exportar-examen.sql`: primera línea nueva `-- NO USAR: deshabilitado por la adenda A5 (21-dic-2026). El examen se sella y se mide en custodia.`;
  - `src/mensajes/es-CL.ts`: textos de A5.5-a;
  - `docs/inteligencia/v8/GUIA-EXAMEN.md`: los mismos cambios en sus frases equivalentes;
  - `tests/arnes/examen-a-corpus.test.ts`: solo se **agrega** una prueba;
  - `tests/navegador/examen.py`: solo si afirma un texto que cambió, y solo para el texto nuevo.
- **Prueba nueva:** ejecuta el programa con `node` y argumentos de entrada y salida en una carpeta temporal. Debe terminar con 3 y no crear el archivo de salida.
- **Aceptación:**
  - arnés verde, con 1 prueba más que la base;
  - prueba de palabras prohibidas en verde;
  - navegador completo y `EXAMEN_APROBADO` en las 4 combinaciones.
- **Vuelta atrás:** revert. Ningún dato.

#### A5-2 · Migración 0025, sello del examen (S-4 resuelta por el auditor)

- **Archivos autorizados (copias exactas):** de `docs/inteligencia/v8/sql/` a `supabase/migrations/0025_examen_sello.sql` y `supabase/verificaciones/0025_{antes,despues,prueba}.sql`. Además:
  - `.github/workflows/sql-fase-2.yml`: agrega `supabase/verificaciones/0025_despues.sql supabase/verificaciones/0025_prueba.sql` justo antes de `semana_simulada_prueba.sql`;
  - `supabase/migrations/HISTORIAL.md`.
- **Paso 1.** Comprueba que el último archivo es `0024_*` y que no existe `0025_*`. Si no: S-10.
- **Paso 2.** Copia y pega `sha256sum`. Debe coincidir con A5.9; si no: V-1.
- **Paso 3.** Haz push y espera `sql-fase-2` en verde (PostgreSQL 17). Pega estas líneas del registro:
  - `QA 0025: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados`
  - `QA 0025: completitud, dos personas, mínimo, confirmaciones, huella, congelado, aislamiento, retiro y retirada aprobados`
  - `QA 0025: huella determinista e instantánea alterada detectada`
- **Paso 4.** Solo con la frase **AUT-1**: `execute_sql` de `0025_antes.sql` (5 columnas `true`; si no: V-2), luego `apply_migration` con nombre `0025_examen_sello` y el contenido exacto, luego `0025_despues.sql` (sin error) y luego `get_advisors` (security). Lo esperado es solo el aviso INFO de RLS sin políticas de `examen_sellos`. **Nunca** `_prueba.sql` en Supabase.
- **Prohibido:** ninguna consulta a `examen_frases` ni a `examen_sellos`, ni siquiera `count(*)`.
- **Paso 5.** Agrega una fila a HISTORIAL con versión, fecha, frase, SHA-256, antes, después, md5 de los cuerpos de las 5 funciones y advisors.
- **Integración:** **la rama de A5-2 trae solo la migración, sin código que la use.** Se integra en cuanto la CI esté verde, aunque AUT-1 no haya llegado. Sin aplicar, la base no cambia y la app no la llama. Si AUT-1 llega después, los pasos 4 y 5 se hacen al recibirla, como primer paso de la respuesta en curso, en un commit propio de documentación.
- **Aceptación:**
  - CI SQL verde con las tres líneas;
  - huellas iguales;
  - antes 5/5 `true` y después sin error;
  - advisors sin hallazgos nuevos de nivel WARN o ERROR.
- **Vuelta atrás:** la 0025 no se revierte en producción sin el auditor. El código deja de usarla con un revert. Las filas de examen nunca se borran a mano.

#### A5-3 · Medición pura

- **Archivos autorizados:** `cp docs/inteligencia/v8/codigo/medicion-examen.ts.txt src/core/usecases/medicion-examen.ts` y `cp docs/inteligencia/v8/codigo/medicion-examen.test.ts.txt tests/arnes/medicion-examen.test.ts`. Ningún otro archivo.
- **Aceptación:**
  - huellas de A5.9;
  - `npx vitest run tests/arnes/medicion-examen.test.ts`: 13/13;
  - `npm run arnes`: base + 13 pruebas y + 1 archivo (el auditor obtuvo 1148/1148 en 99 archivos sobre `c47efa0`), con `tsc` y ESLint limpios.
- Si algo falla: V-1. No lo arregles.
- **Qué mide:**
  - `historico` repite la serie de `evals/medir-local-v8.eval.ts`, que queda congelado;
  - `a5` es el segundo informe de A5.2-4/5.
  - La prueba demuestra que repite las cifras ya auditadas: 213/223/224/230, cuatro campos 152, tipo 213, 6 retenidas.
- **Vuelta atrás:** revert. Nadie la llama todavía.

#### A5-4 · Sellar, medir y retirar en la app

- **Requisitos:** 0025 aplicada (A5-2 con AUT-1) y A5-3 integrada.
- **Límite S-14 propio:** 12 archivos y 900 líneas, sin contar las pruebas de navegador.
- **Archivos autorizados:**
  - `src/data/examen-supabase.ts`;
  - `src/app/familia/examen-acciones.ts`;
  - `src/app/familia/[familiaId]/examen/page.tsx`;
  - `src/components/examen/ExamenComprension.tsx`;
  - `src/components/examen/SelloExamen.tsx` (nuevo);
  - `src/components/examen/examen.module.css`;
  - `src/mensajes/es-CL.ts`;
  - `src/lib/examen/anticopia.ts` (nuevo);
  - `src/lib/examen/huellas-desarrollo.json` (nuevo);
  - `tests/arnes/examen-sello.test.ts` (nuevo);
  - `tests/navegador/servidor_qa.py`;
  - `tests/navegador/examen.py`.

1. **Datos** (`examen-supabase.ts`):
   - funciones nuevas:
     - `sellarExamen(c, version, confirmaciones)`, que llama a `sellar_examen` con `p_version` y `p_confirmaciones`;
     - `estadoSelloExamen(c)`, que devuelve `{huella, sellado_en, version_motor}` o `null`;
     - `leerSelloExamen(c)`, que devuelve `{huella, version_motor, instantanea}` y lanza `conexion` si `instantanea.formato!==1` o si falta un arreglo;
     - `retirarExamen(c)`, que devuelve `{frases, sellos}`;
   - `MotivoExamen` suma `"sellado"|"incompleto"|"un_autor"|"participacion"|"confirmar"|"alterado"`;
   - traducción de errores:

     | Mensaje del RPC | Motivo |
     |---|---|
     | `EXAMEN_SELLADO`, `YA_SELLADO` | `sellado` |
     | `EXAMEN_INCOMPLETO` | `incompleto` |
     | `UN_SOLO_AUTOR` | `un_autor` |
     | `PARTICIPACION_INSUFICIENTE` | `participacion` |
     | `SIN_CONFIRMAR` | `confirmar` |
     | `SELLO_ALTERADO` | `alterado` |
     | `SIN_SELLO` | `no_disponible` |
2. **Anticopia** (`src/lib/examen/anticopia.ts`, solo servidor):
   - normaliza con `t.normalize("NFC").toLowerCase().replace(/\s+/g," ").trim()`;
   - aplica SHA-256 con `node:crypto`;
   - cuenta cuántas frases coinciden con `huellas-desarrollo.json`, un arreglo ordenado de huellas de: todos los `texto` de `evals/desarrollo-*.json`, `evals/sintetico-v8-8.json` y `evals/captura-cl.json`, más `examen.placeholder`, los tres `examen.placeholders` y las frases de ejemplo entre «» de `examen.hojas`;
   - `examen-sello.test.ts` recalcula ese JSON y exige que sea idéntico.
3. **Acciones** (`examen-acciones.ts`):
   - `sellarExamenAccion(familiaId, cuentaEsperada, confirmaciones:unknown)`:
     - si `confirmaciones` no es exactamente `{acuerdo:true,sin_ia:true,voz_sin_corregir:true}`, devuelve `confirmar` sin llamar a la base;
     - si no, sella con `VERSION_COMPRENSION_LOCAL`, lee el sello, `medirExamen`, `copiasDesarrollo`;
     - escribe `console.info("examen_sello",JSON.stringify({huella,version_motor,frases,autores,copiasDesarrollo}))`;
     - devuelve `{ok:true,sello:{huella,version_sello,version_motor,medicion,copiasDesarrollo}}`;
   - `retirarExamenAccion(familiaId, cuentaEsperada)`:
     - escribe `console.info("examen_retirado",JSON.stringify({frases,sellos}))`;
     - devuelve `{ok:true,estado:await leerExamen(c)}`;
   - las dos con `preparar` y con motivos de lista cerrada;
   - **ningún texto, nombre, id ni familia en registros o errores.**
4. **Página:**
   - lee `estadoSelloExamen` junto a lo actual;
   - si hay sello, lee la instantánea, mide y pasa a `ExamenComprension` el prop `sello` (`SelloVisible|null`), que lleva solo números, la huella y las versiones.
5. **Interfaz** (`SelloExamen.tsx`, componentes de la guía 4.0 que ya existen: `tarjeta`, `Boton`, `HojaInferior`, casillas con `label`):
   - con 50 frases y sin sello:
     - título, texto y las tres casillas;
     - botón principal «Sellar el examen»;
     - los errores, con su texto, en `role="alert"`;
   - con sello:
     - «Examen sellado»;
     - `codigo(huella)` con la huella completa en `<code>`;
     - `resultado(medicion.a5.exactas)`;
     - el texto de ayuda;
     - «Copiar código y resultado», que copia exactamente `JSON.stringify({remo_examen:1,huella,version_sello,version_motor,medicion,copiasDesarrollo})` y avisa `copiado` en `role="status"`. Si falla, muestra el error `copiar`;
     - botón de texto «Retirar el examen», que abre una `HojaInferior` con `retirarTexto`, `retirarSi` (principal) y `cancelar`;
   - **con sello, «Mis frases» se muestra sin botones Borrar;**
   - estilos solo con tokens. La única frase lima permitida en la pantalla es la regla de oro, que ya existe: **nada de lima** en el sello.
6. **QA** (`servidor_qa.py`, solo en memoria):
   - simula `sellar_examen`, `estado_sello_examen`, `leer_sello_examen` y `retirar_examen` con las mismas reglas y códigos de la 0025. La huella es SHA-256 del JSON con claves ordenadas, y la instantánea se arma con la familia sintética;
   - ruta `POST /qa/examen-relleno`: deja 39 frases ficticias de la otra persona adulta sintética y 10 de la persona del recorrido (49 en total, 20/15/14).
7. **`examen.py`**, en las 4 combinaciones:
   1. relleno;
   2. escribir la frase 50 en Coordinación;
   3. ver el sello;
   4. tocar Sellar sin casillas: aparece el error `confirmar`;
   5. marcar las tres y sellar: «Examen sellado», `<code>` de 64 hexadecimales y el resultado;
   6. copiar con permiso de portapapeles: el JSON tiene `remo_examen:1` y ningún texto de frase;
   7. comprobar que no hay ningún «Borrar»;
   8. recargar: sigue sellado;
   9. retirar, confirmar: aviso `retirado` y avance «Van 0 de 50»;
   10. axe 0 y 0 errores JS.
8. **`examen-sello.test.ts`:**
   - cuerpos exactos de cada RPC y traducción de cada mensaje;
   - confirmaciones incompletas → 0 llamadas;
   - las líneas `examen_sello` y `examen_retirado` solo tienen las claves indicadas y valores numéricos o hexadecimales;
   - `copiasDesarrollo` da 1 con un placeholder y 0 con una frase nueva;
   - el JSON de huellas está al día.
- **Aceptación:**
  - arnés verde;
  - build;
  - navegador completo con `EXAMEN_APROBADO` y el sello en las 4 combinaciones;
  - CI verde;
  - capturas de 360 oscuro y 390 claro del sello;
  - **cero consultas a datos reales.**
- **Vuelta atrás:**
  - revert del código: el examen sigue guardado y, si ya hubo sello, sigue congelado en la base;
  - un sello real no se borra salvo con «Retirar el examen», hecho por la familia.

#### A5-5 · Cola en orden de envío (R5)

- **Archivos autorizados:**
  - `src/data/cola-capturas-web.ts`;
  - `tests/navegador/cola-orden.py` (nuevo);
  - `tests/navegador/ejecutar.sh`, una línea antes de `entendi.py`;
  - `tests/arnes/capturas.test.ts`, solo agregar.
- **Cómo queda la cola:**
  - en `guardar`, dentro de **una** transacción `readwrite`, se recorre el almacén, se obtiene la `secuencia` máxima y se guarda `{...p, llave, secuencia:max+1}`;
  - si la llave ya existe, se conserva su secuencia;
  - `asignarBorradorLocal` asigna `max+1` en su misma transacción;
  - `listar` ordena por secuencia, con las entradas sin secuencia primero y, entre iguales, por llave. Devuelve la misma forma de antes, sin `secuencia`;
  - no cambia la versión de IndexedDB.
- **`cola-orden.py`** (Chromium, red interceptada, sin servidor):
  - UUID 9 y luego 2 → orden `[9,2]`;
  - dos pestañas que escriben alternadas → orden de escritura;
  - otra familia y otra cuenta, aisladas;
  - una recarga conserva el orden;
  - una entrada antigua sin secuencia, escrita con IndexedDB crudo, va primera;
  - guardar dos veces el mismo id deja una entrada con la misma secuencia;
  - imprime `COLA_ORDEN_APROBADA`.
- **En el arnés:** `sincronizarCapturas` con 7 entradas y `maximo=5`, y después las 2 restantes, en orden, sin pérdida ni duplicado.
- **Aceptación:**
  - las comprobaciones anteriores;
  - `captura.py` y `entendi.py` (el orden 9/2 existente) en verde;
  - CI.
- **Vuelta atrás:** revert. Las entradas con `secuencia` siguen siendo legibles por el código anterior, que ignora el campo.

> **Como quedó (22-dic-2026, auditor).** Dos cambios respecto de lo escrito arriba:
> 1. El turno no va dentro de la captura. `entendi.py` exige la forma exacta de lo guardado, y las pruebas no se cambian. Va en una base local aparte, `norka-capturas-orden` (`{llave, secuencia}`), y se asigna en una sola transacción de esa base. Una versión anterior de la app puede leer y vaciar la cola.
> 2. `public/sin-conexion.js` también escribe en la cola y no estaba en la lista. Da el mismo turno, y `norka-sw.js` sube la versión de su caché.

#### A5-6 · Día de captura y reanudación (R6)

> **Corrección (22-dic-2026, auditor). Prevalece sobre lo que sigue.** `listar` y `asignarBorradorLocal` devuelven solo cinco campos: `capturadaEl` se perdería, y como toda captura pasa por la cola, todas quedarían en «Por revisar». Por eso:
> - se autorizan además `src/data/cola-capturas-web.ts`, `public/sin-conexion.js`, `public/norka-sw.js` y `tests/navegador/cola-orden.py` (solo agregar);
> - `capturadaEl` se guarda en el registro del turno (`{llave, secuencia, capturadaEl}`), no en la captura, y `listar` lo devuelve;
> - al adoptar un borrador se conserva el día en que se escribió, no el de la adopción;
> - la pantalla sin conexión calcula el mismo día de Santiago;
> - prueba nueva: `capturadaEl` sobrevive a guardar, recargar, adoptar y sincronizar, y una captura en línea del mismo día se interpreta como hoy.
>
> **Como quedó (22-dic-2026, auditor).** Según esta corrección. Se agregó `tests/navegador/dia-captura.py`, que recorre el caso completo. Si se vuelve a enviar la misma captura tras un error, vale el día del último envío.

- **Archivos autorizados:**
  - `src/core/domain/captura.ts`: `CapturaPendiente` y `EntradaCaptura` suman `capturadaEl?: string`, opcional y aditivo;
  - `src/core/usecases/capturas.ts`: `sincronizarCapturas` copia `capturadaEl` a `entrada`;
  - `src/components/familia/MarcoReal.tsx`: al enviar o encolar, `capturadaEl` = la línea de la regla 10, calculada en el cliente en ese instante, que se pasa a `entenderCapturaAccion`. En la sincronización se pasa `entrada.capturadaEl ?? null`;
  - `src/app/familia/entender-acciones.ts`;
  - `tests/arnes/entender-barrera.test.ts` y `tests/arnes/capturas.test.ts`, solo agregar.
- **Regla en la acción** (antes de `entenderLocal`), con `hoy` del servidor según la regla 10:

  | `capturadaEl` | Qué hace |
  |---|---|
  | `undefined` | `hoy` del servidor (compatible con lo de hoy) |
  | `null` | `sin_cambios`, 0 llamadas |
  | fecha ISO válida igual a `hoy` | `hoy` del servidor |
  | fecha de `hoy−7` a `hoy−1` | `hoy` = esa fecha, solo para el motor |
  | futura, de más de 7 días o mal formada | `sin_cambios`, 0 llamadas |

  La barrera, la reconciliación y `planSeguro` no cambian.
- **Pruebas (reloj fijo con `vi.setSystemTime`):**
  - «Comprar fruta mañana» capturada ayer → fecha de hoy;
  - `null`, futura y 8 días → 0 RPC;
  - un minuto antes y un minuto después de la medianoche de Santiago, en horario de verano (enero) y de invierno (julio);
  - el día del cambio de hora de abril y el de septiembre;
  - **reanudación:** dos llamadas con el mismo `capturaId` → un efecto. La segunda vuelve `sin_cambios` (`ya_aplicada`);
  - un error de conexión después de guardar deja la captura en «Por revisar», sin efecto doble al reintentar.
- **Aceptación:**
  - pruebas existentes sin cambios y en verde;
  - navegador completo (`captura.py` y `entendi.py`, incluido el sin conexión de V8-7);
  - CI.
- **Vuelta atrás:** revert. Las entradas con `capturadaEl` las ignora el código anterior.

#### A5-7 · Contacto desde una tarea (R10)

> **Como quedó (23-dic-2026, auditor).** La fecha se formatea en `src/lib/contacto.ts` y no en cada pantalla, porque `GestionFamilia.tsx` línea 168 tenía el mismo defecto y no estaba en la lista. La tarjeta de Resolver también mostraba la fecha en formato AAAA-MM-DD y usa ahora el mismo formateador.

- **Qué:** aplica la B5-1 de `docs/fases/DICTAMEN-S8-PUERTA-FASE-3.md` tal como está escrita.
  - **Archivos autorizados:**
    - `src/components/familia/ResolverFamilia.tsx` (línea 216) y `ContactoFamilia.tsx` (`ContactoDeTarea`): el plazo pasa por el formateador de fechas que ya existe;
    - `src/core/usecases/contacto.ts`: con un teléfono de la propia tarea se saluda «Hola, te escribo por “[título]” ([plazo]).», sin usar el título como nombre;
    - la prueba unitaria de contacto, solo agregar;
    - una prueba de navegador del enlace `wa.me` en contexto «tarea», que **no se abre**: se lee su `href`.
  - Si hace falta un texto que no está en B5: V-4.
- **B5-2:** agrega en `DECISION-3-10-CONTACTO.md` que el límite de 1 pedido por semana se cuenta por destinatario.
- **Aceptación:**
  - href con la fecha formateada y sin el título como nombre;
  - navegador completo;
  - CI.

#### A5-8 · Registrar el sello y la medición

Empieza cuando la propietaria pega el JSON copiado.

- **Comprobaciones previas:**
  - `remo_examen:1`;
  - huella de 64 hexadecimales;
  - `version_sello` igual a `version_motor`;
  - `copiasDesarrollo`.
- **Si además tienes la vía de registros de Vercel:** comprueba que una línea `examen_sello` tenga la misma huella. Sin esa vía: NO VERIFICADO.
- **Documentos:**
  - fila en `HISTORIAL-VERSIONES.md` con fecha, huella, versión, 50 frases, autores y `copiasDesarrollo`;
  - el JSON completo de la medición en `ACTA-V8.md` §2, como **medición local oficial de 8.1 sobre el examen sellado**;
  - `MATRIZ` sin cambios.
- **Si un indicador sale mal, la señal correspondiente:**

  | Situación | Señal |
  |---|---|
  | Hay inventados (`historico.personaInventada`, `fechaInventada` u `horaInventada` > 0) | S-2. Se investiga **solo con agregados**, sin abrir casos |
  | `copiasDesarrollo > 0` | S-6 con ese dato |
  | `etiquetaIncoherente > 5` | Se informa |

- **Después:** pide S-6 para 1.4 con los criterios de A5.6, sin acreditar.
- **Vuelta atrás:** documental.

#### A5-9 · Motor 8.2-local (R7 y R8)

- **Qué:** las reglas Q1, Q2, N, R y M de A5.2-8.
- **Límite S-14 propio:** 8 archivos y 1100 líneas; la batería JSON cuenta.
- **Archivos autorizados:**
  - `src/core/usecases/entender-cl.ts` (`VERSION_COMPRENSION_LOCAL="8.2-local"`);
  - `src/core/usecases/barrera-captura.ts`;
  - `tests/arnes/barrera-captura.test.ts` y `tests/arnes/entender-cl.test.ts`, solo agregar casos;
  - `evals/bateria-a5.json` (nuevo; **no** `desarrollo-*`);
  - `evals/medir-bateria-a5.eval.ts` y `evals/vitest.bateria-a5.mts` (nuevos).
- **Batería:** al menos 60 frases ficticias nuevas, escritas por ti sin mirar el examen: 15 preguntas (con y sin signos), 10 peticiones corteses, 10 con negación interior, 10 rectificaciones, 15 múltiples (con plazos y montos por segmento). Lleva intención y efectos esperados.
- **Aceptación:**
  - en la guarda de 189, ningún campo baja (si baja: V-3);
  - batería: 0 efectos en frases no creadoras, 0 asignaciones a otra persona adulta, 0 fechas, horas o montos copiados entre segmentos, y cada regla con su caso;
  - `entendi.py` en verde.
- **Integración:** solo después de A5-8.
- **Medición:** la nueva versión se mide **una vez** sobre el examen sellado, con la pantalla del sello (el JSON trae `version_motor:"8.2-local"`). Va a ACTA-V8 como segunda medición, sin umbral y sin ajustar nada a partir de ella.
- **Vuelta atrás:** revert. Vuelve 8.1.

#### A5-10 · Accesibilidad por voz (R9) y lo que sigue

1. **Accesibilidad:**
   - el anuncio de A5.5-c en `MarcoReal` o `TarjetaEntendi`;
   - prueba de navegador con teclado y lectura (`aria-live` con un solo anuncio);
   - botones equivalentes a los gestos;
   - la matriz de A5.2-9;
   - el examen al 200 % y solo con teclado;
   - archivos: los dos componentes, `es-CL.ts` y las pruebas de navegador `entendi.py` y `examen.py` (solo agregar);
   - al final se pide a la propietaria la sesión de VoiceOver.
2. **A5-10a, solo con G-2 ampliada:**
   - conversión privada con las reglas de A5.2-2;
   - S-4 del camino en custodia que llama a Gemini desde el servidor con la instantánea;
   - después, V8-9 y V8-10 según A5.2-10;
   - y V8-11 completa el acta.

### A5.5 · Textos exactos (`src/mensajes/es-CL.ts`, objeto `examen`)

**a) A5-1, reemplazos:**
- `hojas[0].puntos[1]` → `"Usen nombres y apodos reales, como hablan en casa. Cada apodo que usen, anótenlo en la ficha de esa persona en Familia: así remo lo reconoce."`
- `hojas[0].puntos[2]` → `"Las frases quedan solo en remo. Al sellar, nadie más las lee: del examen sale solo el resultado en números. No escriban direcciones, RUT, teléfonos ni apellidos."`
- `hojas[2].puntos`: agrega al final `"Si la frase solo pregunta, cuenta algo hecho o deja un dato, elige el tipo «Solo un dato»."`
- `completo` → `"¡Listo! Las 50 frases están guardadas. Ahora pueden sellar el examen aquí abajo."`

**b) A5-4, nuevos:**

```ts
sello:{
  titulo:"Sellar el examen",
  texto:"Al sellar, las 50 frases quedan guardadas solo en remo, ya no se pueden cambiar ni borrar y nadie más las lee. Del examen sale solo el resultado en números.",
  confirmaciones:{sin_ia:"Escribimos las frases y sus respuestas sin ayuda de remo ni de ninguna IA.",voz_sin_corregir:"Las frases de «Por voz» se dictaron y no se corrigieron.",acuerdo:"Las dos personas estamos de acuerdo en usarlas solo para medir a remo."},
  sellar:"Sellar el examen", sellando:"Sellando…", sellado:"Examen sellado",
  codigo:(c:string)=>"Código del sello: "+c,
  resultado:(n:number)=>"remo entendió completas "+n+" de 50 frases.",
  ayuda:"Envía el código y el resultado a quien administra remo. No llevan frases ni nombres.",
  copiar:"Copiar código y resultado", copiado:"Copiado.",
  retirar:"Retirar el examen", retirarTexto:"Se borran las 50 frases y el sello de esta familia. No se puede deshacer.",
  retirarSi:"Borrar el examen", cancelar:"Cancelar", retirado:"Examen retirado. Se borraron las frases.",
},
```

Dentro de `examen.errores`, agrega:

```ts
sellado:"Este examen ya está sellado.",
incompleto:"Faltan frases: el examen necesita 20, 15 y 15.",
un_autor:"Faltan frases de la otra persona: el examen es de las dos.",
participacion:"Cada persona debe escribir al menos 10 frases. Quien tenga más puede borrar algunas de las suyas para dejar espacio.",
confirmar:"Marca las tres confirmaciones.",
alterado:"El sello no coincide. Avísale a quien administra remo.",
copiar:"No se pudo copiar. Mantén presionado el código para copiarlo.",
```

**c) A5-10, anuncio** (dentro de `captura.entendi`):

```ts
anuncio:(n:number,pregunta:string|null)=>(n===1?"Entendí una acción.":"Entendí "+n+" acciones.")+(pregunta?" "+pregunta:"")
```

`pregunta` es `entendi.pregunta[d]` de la primera duda pendiente.

Después de agregar textos, la prueba de palabras prohibidas debe seguir verde. Si falta un texto: V-4.

### A5.6 · Criterios del hito 1.4 (los evalúa el auditor con S-6; el ejecutor no acredita)

1. Sello presente: la huella está en HISTORIAL-VERSIONES, junto con el JSON entregado por la propietaria.
2. 50 frases (20/15/15), dos autores con al menos 10 cada uno y tres confirmaciones. Lo garantiza la 0025, y se prueba con su CI y su aplicación.
3. `copiasDesarrollo` = 0, o explicación aceptada por el auditor.
4. Medición de 8.1 registrada una vez, con `version_sello` igual a `version_motor`.
5. Ninguna frase, nombre ni id real en Git, registros ni artefactos. Se demuestra con las pruebas de registros de A5-4 y con un `git grep` de la huella completa, que solo debe aparecer en HISTORIAL-VERSIONES y en ACTA-V8.
6. Ninguna consulta directa a las tablas del examen, declarada en cada entrega desde A5-2.

Si se cumplen y el auditor lo dictamina, 1.4 suma 3 puntos: 46 %. La puerta de V8 (1.3, 1.5) sigue en V8-9.

### A5.7 · Escenarios alternativos

| Situación | Qué se hace |
|---|---|
| Hay menos de 50 frases | Siguen escribiendo. El ejecutor avanza A5-0 a A5-7 y, si se queda sin tareas, 4.1. No se presiona a la familia |
| Hay 50 antes de que A5-4 esté publicada | Se espera. Nadie exporta ni consulta |
| Una persona tiene menos de 10 | Quien tiene más borra algunas propias y la otra escribe, con el texto `participacion`. Nadie más interviene |
| Solo hay una persona adulta disponible | No se sella. 1.4 sigue pendiente. La propietaria puede invitar a otra persona adulta de confianza como integrante; no se registra su nombre en documentos |
| Las frases «Por voz» no se dictaron de verdad | No se marca la confirmación. Sus autores las borran y las dictan de nuevo antes de sellar |
| Alguien retira el consentimiento antes del sello | Cada persona borra lo suyo, o se espera al sello y se usa «Retirar el examen» |
| Alguien lo retira después del sello | «Retirar el examen». Lo ya registrado (huella y números) queda en la historia con la nota «examen retirado el …», sin reescribir commits. 1.4, si ya se acreditó, se conserva con esa nota. Ya no es posible V8-9 oficial sobre este examen |
| Aparece `SELLO_ALTERADO` | S-16. No se borra nada. El auditor decide |
| La 0025 falla en CI o en `_antes` | V-2 o V-1. No se aplica |
| La propietaria no da AUT-1 | Sin sello. El examen queda en custodia, intacto. Se avanza A5-3, A5-5, A5-6, A5-7 y luego la fase 4. V8-8 queda bloqueada |
| La propietaria no da G-2 ampliada | V8-9 se limita a G-1 (desarrollo). 1.3 y 1.5 siguen pendientes. Para un examen oficial con Gemini haría falta un examen nuevo con una familia ficticia (el diseño original de V8-8), con su propia adenda |
| No hay acceso a los registros de Vercel | Basta el JSON copiado por la propietaria. NO VERIFICADO el registro |
| Hay inventados o una bajada en A5-9 | S-2 o V-3. Se revierte la regla, no la prueba |
| Hace falta ver una frase para depurar | Prohibido. S-16 |
| La base de `fase-4` se movió o hay conflicto | S-10. No se fuerza |

### A5.8 · Frases de la propietaria

| ID | Frase exacta | Cuándo |
|---|---|---|
| AUT-1 | «Autorizo aplicar la migración 0025» | Para A5-2, paso 4. **Es la única indispensable ahora** |
| G-1 | Sin cambios | V8-9, desarrollo |
| G-2 ampliada | «Autorizo el examen oficial V8 con la puerta del protocolo, enviando a Gemini las 50 frases del examen con los nombres cambiados; la otra persona adulta está de acuerdo» | Reemplaza a G-2. Solo después de A5-10a |
| G-3 | Sin cambios | Después del informe C9 |
| P-1 | «Autorizo el piloto de IA solo para mi familia en la aplicación publicada» | Junto con G-3, antes de V8-10 |

Además, **acciones** de la propietaria (no son frases):
- sellar en la app, cuando las 50 estén;
- pegar el JSON copiado;
- la sesión física de VoiceOver (A5-10);
- en V8-10, agregar la credencial y las variables.

### A5.9 · Huellas SHA-256 (comprobadas por el auditor el 21-dic-2026)

| Archivo en `docs/inteligencia/v8/` | SHA-256 |
|---|---|
| `sql/0025_examen_sello.sql` | `cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58` |
| `sql/0025_antes.sql` | `e954db9c70ebf6641cea8eaa2a71a967c0e886aa2008fe08c761d7f80464143d` |
| `sql/0025_despues.sql` | `1178f1d7e302a87bebf642c576685aad619adcaca876615f1640bba755c73ba4` |
| `sql/0025_prueba.sql` | `5983ec8b8f1072925b207b2b9b99171d59133ed74b53de7e077247a7f0b66389` |
| `codigo/medicion-examen.ts.txt` | `428a8fbfb0cc0fdc5f67d20f8f732efe4f95e8bba5da3045658575035efda6c5` |
| `codigo/medicion-examen.test.ts.txt` | `0a1f6be147abbc6eb4f0fc0e56dfaf1e3aff92901127afbe91f58e66b6209367` |

**Cómo los probó el auditor:**
- **SQL:** PostgreSQL 16 aislado, con los roles y privilegios por omisión de Supabase simulados como la CI. Aplicadas 0001–0024 (sin 0012/0014) y 0025. Todas las verificaciones de la lista de la CI, más `0025_despues` y `0025_prueba`: sin error. `0010_atomicidad`: control negativo correcto.
- **Seis contrapruebas** hacen fallar `0025_prueba` como corresponde:
  - sin disparador;
  - mínimo 9;
  - sin limpiar la variable de retirada;
  - sin control de autor único;
  - sin control de huella;
  - fecha sin normalizar a UTC.
- **Código:** con los dos archivos dentro de `src/` y `tests/`, `npm run arnes` dio 1148/1148 en 99 archivos, con `tsc` y ESLint limpios. Tres mutaciones del medidor hacen fallar sus pruebas.
- **NO VERIFICADO:** PostgreSQL 17 (lo verifica la CI en A5-2) y Supabase real (lo verifican `_antes`, `_despues` y advisors con AUT-1).
