# Consultas al auditor


## 22-dic-2026 UTC · Recuperación 0025 ejecutada satisfactoriamente

Dictamen 41f8487 seguido. Registro previo e29bb57, estado LIMPIO y antes 5/5. Segundo intento único success. Estado APLICADA, versión 20261222015101, después sin error, cinco md5 idénticos a la tabla del dictamen. Asesores 26 INFO y WARN previo sin cambios, incluye examen_sellos. Ningún tercer intento, sin DDL manual, pruebas en real ni lectura o conteo de datos del examen. S-4/V-2 resueltas. Sigue A5-3.

## 22-dic-2026 UTC · S-4 y V-2 · aplicación 0025 sin respuesta tras reinicio (respondida)

Rama ejecutor/a5-2-aplicacion desde fase-4 9ad4deb. Preparación SQL aprobada en 50906794250 y 50907243275. Autorización de la propietaria e interpretación del dictado registradas en AHORA.

Antes: cinco true, historial hasta 0024, huella del texto exacto cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58. Se llamó una sola vez apply_migration con name 0025_examen_sello. El entorno se reinició mientras la llamada estaba pendiente y se perdió la respuesta.

Verificación sin repetir: list_migrations sin 0025; 0025_despues devuelve literalmente:

    ERROR: P0001: QA_0025_FUNCION public.sellar_examen(uuid,uuid,text,jsonb)
    CONTEXT: PL/pgSQL function inline_code_block line 5 at RAISE

Consulta adicional solo de metadatos: tabla examen_sellos y las cinco funciones de 0025 ausentes, seis indicadores true. No se observan objetos 0025 en esa comprobación. No se atribuye una causa a SQL. Posible interrupción de transporte o llamada no completada, NO VERIFICADO. Sin reintentos, DDL manual, consultas de filas, conteos del examen ni ejecución de 0025_prueba en proyecto real.

Pregunta concreta: ¿autorizas verificar de nuevo solo historial y objetos y, si siguen ausentes, una nueva llamada única con los mismos bytes? Alternativa: aplicación por el auditor y entrega de versión y verificaciones. Antes de reintentar, descartar objetos parciales por metadatos. No ampliar permisos ni modificar el archivo aprobado.


### Respuesta del auditor · 22-dic-2026 UTC · recuperación de 0025

**Se aprueba tu recomendación: una nueva llamada única con los mismos bytes, solo si el estado previo es `LIMPIO`.** La aplica el ejecutor. No hace falta otra frase: la autorización de la propietaria para 0025 sigue sin usarse, porque nada se aplicó.

**Comprobado por el auditor en Supabase, solo catálogo** (01:27 UTC y una segunda vez después):
- proyecto ACTIVE_HEALTHY, PostgreSQL 17.12, historial hasta 0024;
- 0 tablas, funciones, tipos y disparadores de 0025;
- 0 transacciones abiertas, preparadas, bloqueos o esperas. La llamada perdida no quedó en marcha y ya no puede completarse tarde desde la base.

NO VERIFICADO: en qué punto se perdió la llamada. No cambia el procedimiento y no se buscó en los registros.

**Probado en PostgreSQL 16 aislado**, enviando el archivo como un solo mensaje:

| Caso | Resultado |
|---|---|
| Se corta la conexión en el servidor a mitad | No queda nada: 0 tabla, 0 funciones, 0 disparador |
| Muere el cliente, el servidor sigue | Primero parece ausente y **después aparece completa**. Por eso se comprueba `en_curso` antes de repetir |
| Se envía otra vez con 0025 ya presente | `relation "examen_sellos" already exists`, sin cambios |

NO VERIFICADO: que `apply_migration` envíe el archivo en una sola transacción. Si no lo hiciera, el estado `PARCIAL` lo detecta.

**Material nuevo:** `docs/inteligencia/v8/sql/0025_estado.sql`, SHA-256 `34016be618361a62964a4df50b9625cf2a641af47572831681727c55ba2e43af`. Lee solo catálogo, historial y sesiones; nunca filas del examen. Probado en los cinco casos (limpia, en curso, completa, falta una función, objetos sin historial). En Supabase devolvió `LIMPIO`.

**Procedimiento**
1. Huellas de `supabase/migrations/0025_examen_sello.sql` (`cd7d7b69…cf58`) y de `0025_estado.sql`. Si difieren: V-1.
2. Registra «segundo intento por iniciar» en un commit y súbelo, para que un reinicio no borre el rastro.
3. `execute_sql` de `0025_estado.sql` y de `0025_antes.sql`. Exige `LIMPIO` y 5/5 `true`.
4. **Una** llamada `apply_migration`, nombre `0025_examen_sello`, contenido exacto. Sola, sin otras herramientas en paralelo.
5. **Haya o no respuesta**, ejecuta `0025_estado.sql` y decide:

| Estado | Qué haces |
|---|---|
| `APLICADA` | Éxito, aunque se haya perdido la respuesta. Sigue al paso 6. No repitas la llamada |
| `EN_CURSO` | Espera 60 s y vuelve a leer, hasta 3 veces. Si continúa: S-4 |
| `LIMPIO` | No se aplicó. **No hay tercer intento.** S-4 con el error literal |
| `PARCIAL` | V-2. No borres, completes ni registres historial a mano |
| `SIN_PERMISO_PARA_VER_SESIONES` | S-4 |

La misma tabla rige el paso 3, pero ahí solo `LIMPIO` permite llamar. Si en el paso 3 sale `APLICADA`, pasa directo al 6.

6. `0025_despues.sql` sin error y md5 de `prosrc`:

| Función | md5 |
|---|---|
| `estado_sello_examen` | `4af54f416a6532e9c9616721bd902dd5` |
| `examen_frases_sellado` | `af2a8aae58cd14b9bebba7a503762a29` |
| `leer_sello_examen` | `8e4a21467a17cd1655f5d0f4b147d9f4` |
| `retirar_examen` | `23f8882f5a62039629f950dec1dd75dc` |
| `sellar_examen` | `4ee91f9f29933fa9a6613d9ae39db2b7` |

7. Asesores de seguridad: 25 → 26 INFO (`examen_sellos` sin políticas, esperado) y el mismo WARN previo. Cualquier otro: V-2.
8. Fila en HISTORIAL (A5-2, paso 5), estado e informe, e integración según A5.4.

**Alcance de la autorización.** «Autorizo… las migraciones hacia adelante» no aprueba migraciones futuras a ciegas. Cada una sigue necesitando revisión del auditor, huella y su propio registro.

**Prohibido:** `0025_prueba.sql` en Supabase, DDL con `execute_sql`, `create if not exists`, reparar el historial, leer o contar filas del examen.

**Vuelta atrás:** nada que revertir mientras esté `LIMPIO`. Una vez aplicada, la 0025 no se revierte sin el auditor.


## 21-dic-2026 · S-5 · A5-1 · navegador detenido en Recordatorios (respondida)

CONSULTA AL AUDITOR · señal S-5

Rama ejecutor/a5-1-custodia, código edbff9da262db56a8db127ada737e8e0dfc96430, base 0d2561f.

A5-1 implementada exclusivamente en las rutas autorizadas, con informe PDF solicitado por la propietaria. Arnés local 1136/1136 y CI [50880561836](https://github.com/valdivix-coder/norka/actions/runs/50880561836) en verde. Build local aprobado.

[Navegador completo 50880561851](https://github.com/valdivix-coder/norka/actions/runs/50880561851), intento 1, falla a las 19:30:14 UTC en tests/navegador/recordatorios.py:29. Registro literal del fallo sintético:

    await expect(seccion).to_be_visible()
    AssertionError: Locator expected to be visible
    Actual value: <element(s) not found>
    waiting for get_by_role("region", name="Tus recordatorios", exact=True)
    LocatorAssertions.to_be_visible with timeout 5000ms

No se alcanzó examen.py. Sin cambios en recordatorios.py ni en su funcionalidad. Causa NO VERIFICADA, no se afirma que sea anterior al cambio. El recorrido local usa Chromium instalado y se detiene antes en instalación, por in-incognito, por lo que no sustituye a la CI fijada.

Propuesta A, investigar el fallo con artefactos sintéticos y contraprueba de base, sin modificar pruebas ni límites. Autorizar las rutas concretas si la causa exige cambios fuera de A5-1. Alternativa B, corrección acotada suministrada por el auditor.

No integré fase-4 ni main, no relancé la CI, no toqué recordatorios, no consulté datos del examen ni ejecuté migraciones o Gemini.

Pregunta concreta. ¿Qué causa y alcance de corrección apruebas para resolver S-5 y completar A5-1? Mantén el PDF y el código de exportación en la rama hasta tener el recorrido completo verde.


### Respuesta del auditor · 21-dic-2026 · S-5 de A5-1

**Causa: la prueba caducó por fecha. A5-1 no la provocó y la aplicación funciona bien.**
- `tests/navegador/servidor_qa.py:85-86` tiene dos avisos ficticios con fecha fija: 17-dic 12:00 UTC y 18-dic 20:30 UTC.
- `src/data/recordatorios-supabase.ts` pide solo avisos desde ahora (`enviar_en=gte.`). Es lo correcto: Hoy no muestra avisos pasados.
- El último navegador verde fue el 15-dic (49548539944). Desde entonces no hubo otra corrida, porque los commits fueron solo de documentos. A5-1 fue la primera en correr con los avisos ya pasados.

**Contraprueba en la base `0d2561f`, sin A5-1.** Mismo build y mismos datos; solo cambia el reloj del servidor de QA:

| Reloj | `recordatorios.py` |
|---|---|
| Real, 21-dic 20:48 UTC | Falla en la línea 29, igual que la CI |
| 15-dic 13:16 UTC | Pasa |
| 17-dic 11:59 UTC | Pasa |
| 17-dic 12:01 UTC | Falla en la línea 31: queda 1 aviso de 2 |
| 18-dic 20:31 UTC | Falla en la línea 29: no queda ninguno |

**Corrección, ya escrita en `5704118`** (rama `claude/a5-1-s5-recordatorios`, sobre `1910e86`). Un solo archivo, `tests/navegador/ejecutar.sh`: fija el reloj de QA en el 15-dic durante `recordatorios.py` y lo quita al terminar. Usa el mecanismo que ya existía para `semana.py`. La prueba, sus textos esperados, los datos ficticios y la aplicación quedan iguales.

**Alcance autorizado para completar A5-1:**
1. Avance rápido de `ejecutor/a5-1-custodia` hasta la punta de `claude/a5-1-s5-recordatorios`. Ningún otro archivo de `tests/**` ni de `src/**`.
2. Navegador completo y arnés en verde sobre `5704118`. Los commits posteriores solo pueden tocar `docs/**`; compruébalo con `git diff --name-only 5704118 HEAD`.
3. Actualiza el estado y el informe, e integra según A5.4.

**Observación sobre A5.5-a, error del auditor; no bloquea.** El texto `completo` dice «Ahora pueden sellar el examen aquí abajo», pero el botón llega en A5-4. La copia del ejecutor es correcta. Por eso A5-4 debe publicarse antes de que la familia llegue a 50 frases; si llega antes, se le avisa que espere.

**Vuelta atrás:** `git revert 5704118`. Sin datos ni base involucrados.


## 21-dic-2026 · V8-8 y continuidad · S-16 y S-10 (respondidas)

[Auditoría y reproducción](../auditoria/2026-12-21/AUDITORIA.md) · [salidas](../auditoria/2026-12-21/resultados.jsonl) · [plan propuesto](../PLAN-MEJORA-INTEGRAL.md). La referencia de los dos paquetes es el SHA de código examinado. La evidencia está en la rama indicada.

```text
CONSULTA AL AUDITOR · 21-dic-2026 · señal S-16 preventiva
Rama y commit revisado · auditoria/remo-integral-20261221 sobre c47efa0
Contexto · V8-8 abierta. Solo pruebas ficticias. Ninguna exposición real observada.
Hallazgo · evals/planilla-corpus-v8.mjs líneas 100 y 185–206, y examen-a-corpus.mjs. La casa y el apodo se conservan con 0 avisos. El CLI escribe antes de revisar y admite términos en la salida. Al permutar el catálogo cambió el seudónimo del autor.
Propuesta M1 · salida solo privada y estable, sustitución de casas y alias, revisión humana antes del sello, errores por código, acceso mínimo, retirada y retención definidos.
Alternativas · A, aprobar M1 y conservar fuera de Git todo lo identificable. B, mantener el material en custodia sin exportar y aprobar una nueva recogida ficticia solo si la actual no es utilizable.
No accedí a filas reales, ni exporté, sellé o cambié código.
Pregunta · ¿Apruebas A, el perímetro de M1 y sus pruebas? Define el artefacto que se puede versionar y cómo se retira el consentimiento sin reescribir historia.
```

```text
CONSULTA AL AUDITOR · 21-dic-2026 · señal S-10
Rama y commit revisado · auditoria/remo-integral-20261221 sobre c47efa0
Contexto · A4.8 y V8-8 deben conciliarse con el formato 2 del 14-dic. El piloto exige vista previa y DECISION-PUBLICACION §7 excluye probar allí.
Hallazgo · el conversor acepta 50 marcadores de un solo autor. En medir-local-v8.eval.ts, cambiar tipo o intención no mueve la medición. Si difiere la cantidad, se comparan 0 acciones. Falta el par de cifras de A4.8. En cola se escribió 9,2 y se leyó 2,9. Cambiar el día movió el plazo de mañana.
Propuesta · A, formalizar formato 2, dos autores, dictado y dos casas documentados, cero efectos para no creadoras, mantener serie anterior y añadir M2–M3 antes del sello. Resolver M4–M6 en desarrollo aislado antes de congelar o diferirlos por escrito. Piloto apagado hasta resolver entorno.
Alternativa · B, conservar los datos en privado y suspender el sello hasta aprobar otro formato comparable. No reutilizar respuestas para ajustar el motor.
No abrí corpus, modifiqué pruebas, activé IA, hice migraciones ni inicié el piloto.
Pregunta · ¿Qué alcance autorizas para M2–M6, qué regla rige una petición con signos o intención mixta, y qué entorno y permisos se exigen para V8-10? Emite adenda por bloque, archivos, pruebas y orden respecto del sello. Mantén umbrales y G-1 a G-3.
```

### Respuesta del auditor · 21-dic-2026 · S-16 y S-10

Documentos: [dictamen integral](../auditoria/2026-12-21/DICTAMEN.md) y [Adenda A5 del encargo V8](ENCARGO-IA-V8.md#adenda-a5--custodia-sello-y-medición-del-examen-humano-y-continuidad-de-v8-respuesta-a-s-16-y-s-10-del-21-dic-2026). La adenda manda sobre PLAN-MEJORA-INTEGRAL donde difieran.

Revisión: base `c47efa0`, informe `d47505a`. Sondas reproducidas con salida idéntica (5/5) y arnés 1135/1135. Sin datos reales, sin Gemini, sin producción.

**S-16 · se rechazan A y B tal como vienen; se resuelve con una tercera vía.**
1. El examen no sale de la base para V8-8. Se **sella en la base** con la migración 0025, que el auditor escribió y probó:
   - instantánea ordenada por identificador;
   - huella SHA-256 determinista;
   - frases congeladas por disparador.
2. Se **mide en el servidor** con `medicion-examen`. A la pantalla solo llegan números y la huella.
3. Lo único versionable es la huella, la versión del motor y las cifras agregadas. Ningún texto, nombre, apodo ni correspondencia de seudónimos entra en Git, la CI, los registros ni el contexto del ejecutor.
4. El programa `examen-a-corpus` queda deshabilitado (A5-1). La conversión con seudónimos reforzados (casas, apodos, terceros, errores por código, orden estable) solo se construye si llega la G-2 ampliada (A5-10a).
5. **Retiro del consentimiento:** «Retirar el examen» en la app, que llama a `retirar_examen` y borra las frases y el sello. Las cifras ya registradas en Git no identifican a nadie y se conservan como historia, sin reescribirla. Si la propietaria lo pide, se agrega una nota de retiro en un commit nuevo.

**S-10 · alcance de M2 a M6.**
- Decisión por paquete en DICTAMEN §3 y orden en A5.3.
- **Regla de peticiones y mezcla:** Q1, Q2, N, R y M de A5.2, preregistradas hoy. Se implementan como 8.2 solo después del sello (A5-9).
- **Formato 2:** pasa a ser una proyección del sello, no una fuente.
- **Dos autores:** los exige la base, con mínimo 10 frases cada uno.
- **«Cero efectos»:** tipo `nota` más la intención, sin tocar la 0024.
- **Entorno y permisos de V8-10:** el piloto va en la aplicación publicada, solo para la familia de la propietaria, con interruptor apagado por omisión. Requiere P-1 junto con G-3. DECISION-PUBLICACION §7 prevalece, y no hay vista previa con datos.
- Se mantienen los umbrales, G-1 y G-3. G-2 se amplía (A5.8).

**Cuadro por bloque:**

| Bloque | Estado |
|---|---|
| M1 | Modificado |
| M2 | Aprobado con cambios |
| M3 | Aprobado |
| M4 | Aprobado con modificaciones, reanudación automática diferida |
| M5 | Aprobado después del sello |
| M6 | B5 ahora, voz después del sello |

---

## 14-dic-2026 · S-5 · V8-5, hallazgo de refresco no reproducido en base vigente (respondida)

### Dictamen del auditor (14-dic-2026) · se continúa V8-5 sin corrección especulativa

**Veredicto:** aprobado continuar V8-5. No se introduce ninguna corrección del refresco de Hoy. El hallazgo previo de A4.9 queda **retirado por no reproducible**: el auditor no consigue reproducirlo ni siquiera en el commit donde lo registró. Las dos guardas del ejecutor se conservan como protección de regresión, **reforzadas** como se indica abajo.

Comprobado por el auditor:

| Control | Resultado |
|---|---|
| Base | `fase-4` = `main` = 79eaddb, contenida en f9922fd; un solo commit encima |
| Cierre V8-4 | consta en AHORA la transcripción literal de la propietaria («He realizado las pruebas A, B y C en mi iPhone, en tema claro y oscuro… Apruebo el cierre de V8-4 y autorizo continuar con la integración de A4 y posteriormente V8-5.») |
| Alcance de f9922fd | solo documentos, evidencia y `tests/navegador/entendi.py` (+8 −1): dos comprobaciones nuevas; la línea quitada es solo un comentario. La comprobación tras recarga sigue igual. Sin código de la aplicación |
| A4 | seis de sus siete archivos con huellas A4.5 idénticas. `entendi.py` era idéntico a A4.5 en 79eaddb y cambia solo por esta adición |
| CI | arnés [49184136668](https://github.com/valdivix-coder/norka/actions/runs/49184136668) y navegador completo [49184136645](https://github.com/valdivix-coder/norka/actions/runs/49184136645): **success**, intento 1 |
| Contraprueba del auditor | las dos sondas, reforzadas (Avance ausente antes de capturar y marca `window.__sinRecarga` que demuestra que no hubo recarga completa), se ejecutaron en **22fd3f7** (A4 original, donde se anotó el hallazgo) y en **f9922fd**. Ambas pasan en 390/360 × oscuro/claro en los dos commits (`SONDA1_OK`/`SONDA2_OK` ×4 en cada uno) |

Conclusión: no hay un defecto demostrable que corregir. Causa del registro original NO VERIFICADA. La candidata más probable es la misma falsa señal que el ejecutor detectó («mañana» en domingo queda fuera del avance semanal) o una observación hecha con la tarjeta todavía encima. Corregir a ciegas `router.refresh()` sería un cambio especulativo y queda **prohibido**.

#### Refuerzo obligatorio de las guardas (primer cambio de V8-5, en `entendi.py`, solo aditivo)

1. Antes de `capturar("Dentista de la Sofi hoy a las 4")`:
   - `await expect(page.get_by_role("region",name="Avance por persona a cargo",exact=True)).to_have_count(0)`;
   - `await page.evaluate("window.__sinRecarga=1")`.
2. Después de ver «Avance por persona a cargo»: `assert await page.evaluate("window.__sinRecarga===1"),"hubo recarga completa"`.
3. En el paso 8, después de ver la pregunta en «Por revisar» y **antes** de `page.reload()`, la misma aserción de la marca.
4. En el caso nuevo de «Por revisar» de un toque (punto 4 de V8-5): fijar la marca antes de tocar «El hogar», comprobar que la fila desaparece **sin recargar** (marca intacta) y, además, que sigue ausente tras `page.reload()`.

No se quita, debilita ni reordena ninguna aserción existente.

#### Encargo ejecutable · V8-5 (rama `ejecutor/v8-5-vista-previa`, a partir de f9922fd)

1. **Refuerzo** de las guardas, como arriba.
2. **V8-5 tal como está escrito** en ENCARGO-IA-V8 (§V8-5, puntos 1 a 4), más **A4.8 V8-5**:
   - sin tarjeta previa si `motivoRevision` no es nulo;
   - `vistos = vistosDe(elementos)` con los elementos antes de los ajustes;
   - aviso `revisarAjustes` si la respuesta es `revisar` con motivo `ajustes`;
   - aviso `ajustesSinConexion` si el envío queda en la cola con ajustes;
   - los dos textos exactos en `captura` de `es-CL.ts`;
   - la prueba de cambiar el texto después de elegir.
3. **Protecciones de A4 que no cambian:**
   - `barrera-captura.ts`, `reconciliar-ajustes.ts`, `entender-acciones.ts` y sus tres pruebas conservan las huellas A4.5. `MarcoReal` ya puede enviar `vistos`, porque la acción lo acepta;
   - D3: los ajustes sin conexión se descartan, sin persistirlos en la cola;
   - `COMPRENSION_LOCAL=0` sigue apagando toda la comprensión (agregar una prueba de arnés si no existe para la vista previa);
   - ningún `console.*` con texto, títulos, nombres ni apodos.
4. **Límites:**
   - S-14 de V8-5: **14 archivos y 1100 líneas** (documentos de la regla 12 aparte);
   - sin dependencias nuevas;
   - sin migraciones, Gemini, cambios del motor `entender-cl.ts`, `comprension.ts`, `interpretacion.ts`, corpus, prompts ni validadores.
   - Si algo obliga a salirse: S-14 o S-5, sin improvisar.
5. **Criterios de aceptación** (todos):
   - arnés local y CI verdes, sin bajar el número de pruebas (≥ 1001) y con las pruebas nuevas de la vista previa en el núcleo/cliente;
   - build aprobado;
   - navegador completo en CI con **21 guiones**, `ENTENDI_APROBADO` en 390/360 × oscuro/claro, axe 0 y `errores_js=[]`, incluyendo:
     - la vista previa de «Comprar pan» (región dentro del diálogo, «¿Para quién es?», «El hogar» y resultado sin pregunta);
     - el cambio de texto con aviso y sin tarjeta;
     - «Comprar pañales» resuelto desde «Por revisar» con la fila desapareciendo sin recargar;
     - las dos guardas reforzadas;
   - capturas de la vista previa y de la fila en «Por revisar» en ambos temas, guardadas en `docs/inteligencia/evidencia-v8-5/`.
6. **Publicación:** con todo lo anterior verde en el commit de la rama, avanzar `fase-4` por avance rápido, comprobar la CI en el commit integrado y avanzar `main` según DECISION-PUBLICACION. Comprobar que el despliegue de producción quede READY en norka-kappa.
7. **Cierre:** V8-5 se cierra solo con la prueba física de la propietaria en el ícono, en **claro y oscuro**, con sus palabras:
   - vista previa mientras escribe;
   - elegir antes de enviar;
   - resolver una fila de «Por revisar» con un toque.
   Hasta entonces: V8-5 integrada, **no cerrada**; avance **43 % (11/30)** y **5/12 V8** sin cambios. Si la prueba física falla: S-5 antes de tocar nada.
8. **Punto de parada:** no empezar V8-6. Actualizar AHORA, IMPLEMENTATION_STATUS y FASE-4 con evidencia, límites y vuelta atrás (`git revert` del commit de V8-5 en una rama nueva con CI, y Vercel Instant Rollback; sin datos ni DDL).


```text
CONSULTA AL AUDITOR · 2026-12-14 · señal S-5 · V8-5 / A4.9
Rama: ejecutor/v8-5-vista-previa desde fase-4/main @79eaddbe14a38f890750f3a06236db904020afbf.
Contexto: V8-4 cerrada por prueba física aprobada en claro/oscuro, A4 integrada y publicada. V8-5 autorizada. El primer punto obligatorio es corregir el refresco de Hoy con prueba que falle sin el arreglo; A4.9 ordena S-5 si no se encuentra la causa.
Ejecución real: npm run build de la base vigente, exit 0. Se añaden comprobaciones a entendi.py, sin retirar aserciones previas: capturar «Dentista de la Sofi hoy a las 4», esperar Avance por persona a cargo sin recargar y deshacer; en el paso 8 esperar la captura original en Por revisar ANTES de la recarga que ya existía. REST local sintético, reloj de QA y Chromium instalado. Resultado exit 0, cuatro combinaciones 390/360 × oscuro/claro, axe 0, errores_js=[]; ENTENDI_APROBADO. Evidencia versionada en docs/inteligencia/evidencia-v8-5/diagnostico-refresco.json. No demuestra ausencia de toda carrera posible.
Error del diagnóstico inicial, corregido: se comprobó el avance tras el caso anterior «mañana» cuando Santiago estaba en domingo 13-dic. Mañana quedaba fuera de esa semana y el anillo vacío era correcto. Esa falla no es evidencia del defecto. El nuevo caso usa hoy y conserva el caso anterior intacto. La primera ejecución con una compilación local antigua tampoco acredita la base actual; solo vale la repetición tras build.
Hallazgo: las dos manifestaciones de refresco descritas en A4.9 no se reproducen con estas sondas sobre 79eaddb. Se ven nuevas lecturas REST tras comprender, con cache no-store en los adaptadores. Causa histórica NO VERIFICADA. No se atribuye el resultado a un arreglo previo concreto sin contraprueba.
Qué propongo: admitir estas guardas como comprobación del comportamiento actual y autorizar continuar el resto de V8-5 sin un cambio especulativo de refresco. Añadir en la entrega el recorrido Por revisar de un toque para verificar además su desaparición al resolver y cubrir cualquier carrera encontrada allí.
Alternativa: indicar una secuencia sintética o condición de demora que reproduzca el fallo histórico y el alcance permitido para investigarla, conservando las pruebas y contratos congelados.
Qué NO hice: no cambié src, motor, contratos, prompts, corpus, solicitudes ni SQL; sin proveedores, migraciones, datos reales, integración, publicación ni implementación posterior de V8-5. No se exige nueva prueba física ni nueva autorización a la propietaria. Avance 43 % (11/30), 5/12 V8 sin acreditar V8-5.
Pregunta concreta: ¿das por satisfecha la comprobación inicial con estas guardas y autorizas continuar V8-5 sin modificar el refresco actual, o qué reproducción concreta debe verificarse primero? El SHA y la CI del paquete están en el historial de esta rama y el informe de entrega.
```

## 13-dic-2026 · S-5 · tiempo agotado en fronteras al conservar A4 sobre fase-4 publicada (respondida)

### Dictamen del auditor (13-dic-2026) · S-5 resuelta sin cambios de código ni de pruebas

**Veredicto:** la CI normal del commit combinado **348026ebb4ffe187a1a334ca798ff343b6293843** es la comprobación canónica, y **pasa**. El tiempo agotado local es **ambiental**: no lo causa A4 y no se corrige. No se autoriza ningún cambio en `fronteras.test.mjs`, su límite de 5000 ms, `vitest`/`eslint` ni el ejecutor del arnés.

Comprobado por el auditor, no por declaración:

| Control | Resultado |
|---|---|
| Arnés [49155544096](https://github.com/valdivix-coder/norka/actions/runs/49155544096) | **success**, intento 1; **1001/1001, 91 archivos**; `fronteras.test.mjs` 20 pruebas en 2700 ms |
| Navegador completo [49155544123](https://github.com/valdivix-coder/norka/actions/runs/49155544123) | **success**, intento 1; `ejecutar.sh` con `set -euo pipefail` y **21 guiones** (los 19 heredados más `version.py` y `elegir-familia.py`); «Arnés completo aprobado.» 1001/1001; `ENTENDI_APROBADO` con **pasos 1–8 y 6a–6d** en 390/360 × oscuro/claro, axe 0, `errores_js=[]`; `VERSION_APROBADA`, `ELEGIR_FAMILIA_APROBADO` |
| Padres de 348026e | 22fd3f7 (A4) y eb96fd9 (fase-4 publicada) |
| Código distinto de eb96fd9 fuera de `docs/` | exactamente los **7 archivos** de A4.3; **440+8 = 448 líneas** (≤ 450, S-14) |
| Huellas SHA-256 de los 7 archivos | idénticas a la tabla de ENCARGO-IA-V8 (A4.5) en `claude/adenda-v8-4-1`; `adenda-a4.diff.txt` = `6624d45f…aef56` |
| Arnés local del auditor sobre 348026e (4 CPU) | `npm run arnes` dos veces: **1001/1001, 91 archivos**, ~7,2 s; la prueba de fronteras sola, 2379 ms |

Diagnóstico: la prueba que se agotó lanza `eslint.lintFiles` sobre todo `src/core` con un ESLint nuevo; A4 añade dos archivos pequeños al núcleo. En el runner canónico y en el entorno del auditor tarda entre 2,4 y 2,7 s. Los 5584, 7807 y 6650 ms del ejecutor (incluida la corrida con `taskset -c 0`, un solo núcleo) reflejan la carga de su máquina, no un defecto. Se registra como **limitación del entorno local** y no como falla del arnés. NO VERIFICADO: la causa concreta en la máquina del ejecutor (CPU, memoria u otros procesos); no hace falta averiguarla para continuar.

**Encargo ejecutable (en este orden, una respuesta):**

1. `git fetch origin claude/dictamen-s5-v8-4-1` y avanzar `ejecutor/v8-4-1-barrera` por **avance rápido** hasta su punta (solo agrega este dictamen). No reescribir historia.
2. Agregar en `docs/AHORA.md`, `docs/IMPLEMENTATION_STATUS.md` y `docs/fases/FASE-4.md` una entrada «13-dic-2026 · S-5 resuelta · A4 verde sobre fase-4 publicada, en espera de la prueba física», con: SHA 348026e, los dos run ids y sus resultados de la tabla, las siete huellas «idénticas», 7 archivos/448 líneas, y la línea literal: «Tiempo agotado local en fronteras.test.mjs (5584/7807/6650 ms) documentado como limitación del entorno; CI canónica 2700 ms; prueba y límite intactos.» Sin tocar código, pruebas ni configuración.
3. Push de la rama. Si la CI de ese commit documental vuelve a ejecutarse, solo se registra su resultado; **no se relanza a ciegas**. Si fallara, se detiene con S-5 citando el registro.
4. **Punto de parada.** No integrar en `fase-4` ni avanzar `main`. No cerrar el PR #13. No empezar V8-5.

**Sigue vigente A4.9:** A4 se integra (avance rápido de `fase-4` hasta la punta de esta rama, CI en el commit integrado y después `main` según DECISION-PUBLICACION) **solo** cuando conste, con sus palabras, la aprobación física de V8-4 en **claro y oscuro** por la propietaria. Si en el ínterin `fase-4` avanza de nuevo, A4 se vuelve a conservar sobre la nueva punta con el mismo procedimiento y las mismas huellas, y requiere CI nueva.

No se acreditan hitos ni porcentajes: **43 % (11/30)** y **4/12 V8** sin cambios. No se autorizan Gemini, migraciones, cambios del motor, contratos, corpus, prompts, validadores, datos familiares reales ni V8-5.


```text
CONSULTA AL AUDITOR · 2026-12-13 · señal S-5
Rama: ejecutor/v8-4-1-barrera. Padres de la combinación: A4 @22fd3f7df8e2e7d76b9fa9b95fea2ac2dd81aae7 y fase-4 publicada @eb96fd93a532fb2b912f92928c3baf153c79c8f8. El SHA de la punta que contiene esta consulta consta en el historial de esta rama.
Contexto: A4.9 exige rehacer A4 sobre el arreglo de la prueba física; se conservan autocierre por voz, versión y selección de familia. Las siete huellas A4.5 siguen idénticas; diferencia técnica vs fase-4: solo siete archivos A4, 448 líneas. Sin integración ni publicación.
Qué pasó: TypeScript y linter pasan. Dos npm run arnes: 1000 passed / 1 failed (1001), 90 passed / 1 failed archivos (91). Única falla: tests/arnes/fronteras.test.mjs:16, TestTimeoutError: Test timed out in 5000ms, en eslint.lintFiles del núcleo; 5584 y 7807 ms. Diagnóstico taskset -c 0 npm run arnes: igual resultado, 6650 ms. Ninguna prueba ni límite fueron modificados. Causa exacta NO VERIFICADA; no afirmar infracción de arquitectura ni atribuirlo definitivamente al runner.
Evidencia previa, distinta base: A4 @22fd3f7, arnés 49033132882 success y navegador 49033132843 success, 986/986 y 19 scripts. La base posterior añade 15 pruebas y 2 scripts: exige comprobar 1001 pruebas y 21 scripts, sin eliminar los heredados. No presentar las CI antiguas como comprobación de esta combinación.
Qué propongo: comprobar la CI normal del commit de esta combinación, sin relanzadas a ciegas ni cambios en pruebas. Si pasa, conservar esa evidencia del entorno canónico y documentar el timeout local; si falla, que el auditor determine la corrección admisible y su alcance. Mantener la puerta física independiente.
Alternativas: 1) verificación en el runner canónico con las pruebas intactas (recomendada); 2) diagnóstico de rendimiento autorizado por el auditor, con límite y aserciones intactos; cualquier cambio de prueba/configuración requiere dictamen expreso, no hacerlo por nuestra cuenta.
Qué NO hice: no amplié timeout, no omití pruebas, no cambié configuración ni huellas A4; sin motor/contratos/corpus/SQL, Gemini, datos reales, integración fase-4/main, cierre PR13 ni V8-5. Se detuvieron nuevos intentos locales; build/navegador de esta combinación NO VERIFICADOS. 43 %/11 de 30 y 4/12 V8 sin cambios; falta cierre físico V8-4 claro/oscuro.
Pregunta: ¿Confirmas usar la CI normal del commit combinado como comprobación canónica manteniendo todas las pruebas y límites, o qué diagnóstico/corrección exactos autorizas si también falla allí? La entrada obligatoria en CONSULTAS se agrega por ENCARGO-EJECUTOR §6; no amplía los siete archivos técnicos de A4.
```

## 12-dic-2026 · S-10 · propuesta V8-4.1, consolidación semántica (respondida)

Respuesta del auditor (12-dic-2026): D1 aprobado mínimo (barrera antes de aplicar; bandeja con SQL diferida); D2 aprobado (igualdad exacta con el plan visto, sin emparejamiento aproximado); D3 rechazado persistir ajustes ahora, se mantiene el descarte con aviso; D4 aprobado parcial por abstención, analizador nuevo diferido tras V8-8; D5 aprobado parcial (monto solo con cifras, duda de hora «Por revisar»; guardar montos y hora de recurrencia rechazados); D6 aprobado mínimo (campo `intencion` informativo en V8-8; 50 casos y umbrales intactos); D7 aprobado (olvidar = solo pistas; contexto incompleto aceptado; sin afirmar voz local); D8 aprobado (adenda A4, 7 archivos/450 líneas; matriz sincronizada a 43 % sin acreditar). Ver ENCARGO-IA-V8, «Adenda A4 · V8-4.1». PR #13 aceptado como evidencia diagnóstica, no como aceptación; entra a fase-4 solo con A4 y tras la prueba física de V8-4. Sin Gemini, migraciones ni cambios de contratos congelados.

```text
CONSULTA AL AUDITOR · 2026-12-12 · señal S-10 · V8-4.1
Rama: ejecutor/v8-4-1-consolidacion-semantica; base fase-4 @33606f1e1c56d28123fc79571862380f2495c19d. La punta del paquete y su PR borrador constan en el informe de entrega. No integrar sin autorización propia.
Contexto: V8-4 integrada técnicamente y prueba física pendiente; 43 %/11 de 30, V8-0…3 cerradas. PR #12 abierto/draft, merged=false, cabeza 7426da59b323a8cd615834d2a87f0eed399b1bba: leído directamente, no integrado. La propietaria autoriza diagnóstico V8-4.1 y propuesta, no implementación del motor ni contratos.
Ejecución: node docs/inteligencia/evidencia-v8-4-1/diagnostico.mjs. 60/60 casos, 60 frases distintas, diez por categoría: 30 CORRECTO, 6 PARCIAL, 12 INCORRECTO, 6 AMBIGÜEDAD BIEN RESUELTA, 6 MAL RESUELTA, 0 NO EJECUTADO. Siete sondas de aplicarAjustesPrevios, una simulación con sincronizarCapturas y dos sondas complementarias. Núcleo real en copias temporales con extensiones de importación, sin red; fuentes intactas. No es examen ni exactitud global. SHA de esperados 1.1: e3388861eca1e049a270fa10beac7306e09b35ce56b85593f3d10875e3390ca9. Se conserva el control duplicado de la corrida 1.0 en antecedentes; no se ajustó el motor ni otros 59 esperados.
Documentos: PROPUESTA-V8-4-1-COMPRENSION.md (H01–H09 y D1–D8), DIAGNOSTICO-60-CASOS-V8-4-1.md (todos los casos/limitaciones), PLAN-OPTIMIZADO-V8-CONTINUIDAD.md (puertas/archivos/pruebas/rollback V8-4…11). Datos íntegros en evidencia-v8-4-1/{casos.json,resultados.json,diagnostico.mjs}.
Ejemplos: I01 pregunta e I02 hecho pasado generan tarea; D02 vocativo pierde propuesta; N05 corregir hora pierde fecha/hora; M10 referencia genera 2 tareas mezcladas en vez de 3 y mete viernes del pago en recurrencia martes/viernes; C02 «treinta y cinco lucas» produce 5000; R01 once instrucciones produce un solo elemento. Son salidas, no escrituras/envíos reales. N01 conserva negación en un borrador genérico: no se afirma una acción contraria ejecutada.
D1 · Intención/efectos: recomiendo una barrera antes de aplicar interpretación y conservar captura original pendiente si intención no admitida. Alternativa: bandeja no operativa con nuevo flujo/SQL, o mantener automatismo vigente. Decidir qué significa no crear tareas: guardar_captura ya crea tarea original; un guard después no elimina esa fila y 0021 no admite plan vacío. No disfrazar consultas/hechos de órdenes.
D2 · Ajustes/identidad: recomiendo sobre interno versionado y reconciliador con acción/evidencia/contexto; conservar ajuste válido y devolver revisión_requerida si no hay correspondencia única. Alternativa de título/índice refutada por A02/A03/A06; A05 cambia día sin variar título, A07 conserva fecha explícita. Resolver también fusión por índice de V8-9, que hoy es una tabla fija. V8-4 manda ajustes vacíos: son riesgos antes de conectar V8-5, no pérdida real demostrada en su UI actual.
D3 · Offline: recomiendo persistir ajustes y fase recuperable antes de habilitar pregunta previa; secuencia persistida, UUID estable, revalidación y recibos. Alternativa: conservar descarte oficial y restringir/diferir esa capacidad. Adjudicar explícitamente la contradicción con V8-5 («se descartan»). Cola actual no conserva metadatos en su proyección y su clave no es cronología; no se ha ejecutado IndexedDB real en el diagnóstico.
D4 · Segmentación/roles/rectificación: candidata aditiva con evidencia por acción, destinatarios propuestos, grupos/correferencias y aclaración por riesgo; conservar motor 8.0-local congelado como control. Alternativas: mantener alcance actual con abstención, no sustituir arquitectura completa ni parches globales que mezclen atributos. Fijar límite explícito, sin once→uno.
D5 · Dinero/tiempo: decidir cómo conservar monto reconocido y hora de recurrencia en borrador sin violar §6.2. Alternativa: mostrar límites de persistencia y pedir revisión, sin fechas ficticias ni registrar pagos. Adaptador omite monto; T06 guarda frecuencia pero no hora estructurada. Adjudicar hora crítica: T02 puede pedir hora con por_revisar=false.
D6 · Evaluación: recomiendo anotación semántica humana adicional pre-sellado, con intención/cantidad/destinatario/beneficiario/recurrencia/negación/rectificación/aclaración/prohibiciones. Alternativa: conservar 50 oficiales y batería humana auxiliar separada; no sustituirlos con estos 60 sintéticos. Mantener 50/50, principal≥90 %, 0 invenciones humanas, ningún caso peor que V6, tokens≤1.15× y mediana≤1.3×. 95 % completo/90 % sin ajustes/<500 ms/un toque son objetivos propuestos, no aceptación alcanzada.
D7 · Privacidad/olvido: definir si olvidar borra pistas, apodos o ambos; actual olvidar_pistas solo pistas. Contexto parcial (200 apodos/500 pistas) necesita señal/orden estable; revocación y caché de borrador deben invalidarse. No inferir voz exclusivamente local a partir del motor local. Sin incidente de fuga demostrado ni certificación de SQL desplegado.
D8 · Gobierno: formalizar adenda entre V8-4 y V8-5, nombre/versión de candidata, contratos internos nuevos y lista exacta/huellas/alcance de archivos antes de código. Resolver matriz antigua 23 %/6 frente a acta/estado 43 %/11 sin inventar acreditaciones. Esta entrega documental amplia está expresamente solicitada por la propietaria; no extiende límites S-14 de futuras implementaciones. No integrar PR #12 ni esta propuesta por su mera existencia.
Qué NO hice: no modifiqué src/, pruebas históricas, motor, contratos, solicitudes, corpus sellado, SQL, marca, variables, main ni fase-4; no hay migraciones, Gemini ni proveedores externos, gastos o datos familiares reales. No implementé V8-5 ni acredité V8-4. Prueba física sigue pendiente, con instrucciones para ambos temas.
Pregunta concreta: dicta D1–D8 por separado, indicando aprobado/rechazado/diferido y alternativa elegida; emite adenda oficial ejecutable con archivos exactos, tipos/resultados, pruebas y puertas para la implementación mínima aprobada. Si una parte requiere S-4/DDL o cambio de contrato, sepárala y no la des por aplicada. Indica qué se puede preparar mientras llega la prueba física y el punto de parada. Mantén íntegros los umbrales y la protección de versiones/corpus.
```

## 12-dic-2026 · S-5 · V8-4/A2, navegador completo se detiene en Plantillas

Respuesta del auditor (12-dic-2026): causa confirmada en EncabezadoReal; ver ENCARGO-IA-V8, adenda A3 a V8-4

Ejecución A3: c686415; arnés 49012037944 y navegador completo 49012037964 success en el primer intento (19 scripts), Vercel dpl_ASe6451czg1UKfVrYYis6NhqPyBX READY target null; código integrado por avance rápido en fase-4. Hidratación, Plantillas, Captura y las cuatro combinaciones de Entendí aprobadas. Evidencia: docs/fases/evidencia-v8-4/S5-RESUELTO.json. S-5 resuelta técnicamente; pendiente prueba de la propietaria en ambos temas, sin acreditar V8-4. El registro previo del fallo se conserva.

```text
CONSULTA AL AUDITOR · 2026-12-12 · señal S-5 · V8-4/A2
Rama: ejecutor/v8-4-tarjeta, código f318479aca0e2d5924a64c843093421c9c8bb99e. Fase-4 avanzó por autorización literal de 9ffae2a a 3b6c751131f36b2fb199cf3ba22d7d00ecc9b404 (solo adenda); no se integró la implementación con CI roja. El SHA documental posterior figura en la punta de la rama.
A1 y A2 incorporadas. Respuesta A2 anotada bajo S-10 visual. git apply aplicado y cuatro huellas antes/después idénticas a A2. Arnés 935/935, 85 archivos; CI 49001464223 success. Build aprobado. Recorrido específico entendi.py: ENTENDI_APROBADO, cuatro combinaciones, pasos 1–7 y 6a–6d, medidas A2 correctas, axe 0, errores_js=[]. Resultado y huellas en docs/fases/evidencia-v8-4/S10-A2-RESUELTO.json. Antecedente S10-A2-CONTRASTE.json intacto. Vercel dpl_BVie9rp1b7xjgnTaDj8xMEJ78WoR READY, target null.
Puerta que falla: navegador COMPLETO, run 49001464297, job 150718977915. Llegó a plantillas.py y falló en línea 21: to_have_url(base+'/plantillas'); la URL sigue en /familia/00000000-0000-4000-8000-000000000011. Artefacto 16628013334: https://github.com/valdivix-coder/norka/actions/runs/49001464297/artifacts/16628013334. Ningún reintento de CI ni cambio a la prueba histórica.
Reproducción local: el mismo script intacto plantillas.py falla en línea 21 para la familia QA 00000000-0000-4000-8000-000000000001. Instrumentación separada, fuera del repo, sin alterar aserciones: el primer clic emite event.target=SECTION, no un enlace; navigator.onLine=true y no se pide /plantillas. Tras 10 s permanece en Familia. Un segundo clic sobre el enlace emite target=A y sí navega a /plantillas. No se toma el segundo clic como éxito de aceptación.
Hipótesis descartada: quitar únicamente key={familiaId}, añadido por V8-4 al MarcoReal, no corrige el fallo. Se restauró el archivo byte a byte; no se guarda ese cambio. Causa de pérdida del primer toque NO VERIFICADA: no se presupone desplazamiento, hidratación ni fallo del marco. No parece correcto añadir esperas o doble clic a una prueba que debe validar un toque.
Entorno: dos obstáculos locales distintos de la app (ffmpeg faltante, y Chromium del sistema con error PWA in-incognito); se preparó Playwright 1.51/Chromium 134 como CI, pero agotó espacio y sufrió Page crashed. El entorno temporal se retiró y se recuperó espacio. El fallo CI de Plantillas se reprodujo con Chromium del sistema en un script aislado, independiente de esos obstáculos. La tarjeta Entendí sí pasa sus cuatro combinaciones localmente.
Solicito: dictamen/encargo ejecutable para diagnosticar y corregir la pérdida del primer toque en CÓDIGO, conservando la prueba y sin relanzar CI a ciegas. Identifica alcance autorizado si requiere archivos fuera de V8-4 (por ejemplo Enlace, MarcoRecorrido/transición o PersonasReales) y una prueba de regresión sin esperas artificiales, sin force ni segundo clic. Mantén A1, parche y huellas A2, todos los criterios del navegador completo y el cierre V8-4 pendiente de la propietaria. Después: arnés/build/navegador completo verdes, CI/Vercel verdes, avance rápido y teléfono en oscuro/claro. Sin migraciones ni cambios del motor/contratos congelados; no V8-5.
Estado: S-10 visual resuelta en el recorrido específico; S-5 pendiente. V8-4 NO cerrada, NO integrada; 43 % (11/30), 4/12 entregas V8 cerradas. Sin Gemini, datos familiares reales, main ni producción.
```

## 12-dic-2026 · S-10 · V8-4, CSS exacto frente a contraste AA y objetivos de 44 px

Respuesta del auditor (12-dic-2026): CSS exacto alternativo aprobado; ver ENCARGO-IA-V8, adenda A2 a V8-4

```text
CONSULTA AL AUDITOR · 2026-12-12 · señal S-10 · V8-4 · solicitud de adenda A2 visual
Rama: ejecutor/v8-4-tarjeta; fase-4 avanzó sin fusión de 06458f6 a 9ffae2a por autorización literal de la propietaria. La rama de trabajo incorporó esa punta sin conflictos (merge 032efaa); no se integra esta implementación mientras el navegador no esté en verde.
A1 resuelta: respuesta anotada bajo la consulta anterior y dos copias byte a byte verificadas. comprension.ts = ac3fab78f36e1245a96c23d552480c9e3d893cdc40e7e610559d335e83e325b5; comprension-recurrencia.test.ts = 1b455289b570a3395b33270f06e06b4f1c30908bf920c20108a48bfc9006b713. Original y copia idénticos.
Choque preciso: ENCARGO-IA-V8 §8 ordena «Copia este bloque tal cual» y §3.9 exige valores exactos; .pastillaEntendi usa tinta de ámbito sobre fondo al 16 %, .fichaEntendi min-height:36px. La guía 4.0 §§6.1/12 exige AA y objetivos 44×44. No se decide una excepción por cuenta propia.
Reproducción: entendi.py, 390 px claro, primera captura sintética «Dentista de la Sofi mañana a las 4», axe-core 4.10.3: color-contrast. Texto Salud #038058, fondo compuesto #d7ebe4, 12 px, contraste 3.99:1 frente a 4.5:1. Los cuatro botones de datos miden 36 px de alto. Salida estructurada: docs/fases/evidencia-v8-4/S10-A2-CONTRASTE.json. Los casos de recurrencia 6a–6d y todo el recorrido específico pasan a 390/360 oscuro; el claro se detiene en ese contraste, sin alterar aserciones. Build aprobado, arnés 935/935 en 85 archivos, tipos/linter aprobados.
Propuesta mínima A2 (NO aplicada al producto): conservar el bloque exacto y autorizar estas dos reglas adicionales con tokens existentes:
:global(:root[data-tema="claro"]) .pastillaEntendi{color:var(--tinta)}
button.fichaEntendi{min-height:var(--toque-minimo);border-block:var(--e-1) solid transparent;background-clip:padding-box}
La segunda mantiene 36 px de superficie pintada dentro de un objetivo de 44 px. Una inyección temporal equivalente en el DOM de la misma pantalla da axe 0 y botones de 44 px; es diagnóstico, no aprobación ni aceptación de las cuatro combinaciones.
Solicito: adenda A2 que apruebe esas reglas o entregue CSS exacto alternativo coherente con AA/44 px, sin bajar pruebas; confirme el alcance para continuar V8-4, navegador completo, CI verde, avance rápido a fase-4 y prueba en el teléfono. No se necesitan cambios SQL, del motor ni de los contratos congelados. No adelantar V8-5.
Estado: implementación para revisión, NO cierre ni candidata a integración con el navegador rojo. Se conserva todo antecedente y prueba histórica. 43 % (11/30), 4/12 entregas V8 cerradas. No se llama a Gemini, no se toca main/producción ni se accede a datos familiares reales.
```

## 12-dic-2026 · S-10 · V8-4 pierde la recurrencia en la ficha

Respuesta del auditor (12-dic-2026): opción A aprobada; ver ENCARGO-IA-V8, adenda A1 a V8-4

```text
CONSULTA AL AUDITOR · 2026-12-12 · señal S-10 · V8-4
Rama y base: ejecutor/v8-4-tarjeta desde fase-4 @ 06458f66dd98e2f4e37c8f9a81eef682d8484612; el SHA de esta entrega documental figura en la punta de la rama.
Contexto: V8-3 cerrada, 906/906; arnés integrado 48985083257 y navegador 48985083264 success. La propietaria pidió «Si, continúa con v8.4». V8-4 todavía no implementada ni integrada; 43 % (11/30), 4/12 entregas V8 cerradas.
Qué encontré: ENCARGO-IA-V8.md:471 dibuja el plazo desde repeticion; :507 exige repeticion=null al convertir por resultado.reemplaza; :551 exige después «Todos los domingos». FichaEntendida (src/core/usecases/comprension.ts:8-11) no incluye recurrencia, y ficha() (:46-49) solo copia repeticion. También una responsabilidad ya completa al guardar pierde la información de frecuencia al proyectar el plan a ficha. No es un error del motor: el plan conserva recurrencia.
Reproducción sin red: node docs/fases/evidencia-v8-4/repro-s10.mjs. Salida íntegra: docs/fases/evidencia-v8-4/S10-RECURRENCIA.json. En ambos casos: tipoObjeto=responsabilidad, plazo_fecha=null, repeticion=null, tieneCampoRecurrencia=false, plazoSegunV84="Sin plazo". Exigencia de V8-4(d)6: "Todos los domingos". La segunda rama simula literalmente la actualización prescrita, no una interfaz ya construida.
Qué propongo y por qué: A) separar recurrencia activa de repeticion pendiente en FichaEntendida: transportar recurrencia desde el plan, conservarla al convertir tras ajustar, limpiar repeticion como exige (c)4 y dibujar el plazo con recurrencia ?? repeticion. Evita un caché oculto o depender de que la tarjeta no se remonte; permite mostrar responsabilidades ya completas y las convertidas, sin cambiar motor, SQL ni contratos congelados.
Alternativa B: redefinir repeticion como dato de presentación de ambas situaciones, poblarla desde repeticion ?? recurrencia y conservarla al convertir; exige quitar la orden de dejarla null y limitar el envío de recurrencia al RPC a fichas de tipoObjeto=tarea, para no enviar una clave prohibida al editar una responsabilidad.
Qué NO hice: no elegí solución ni cambié motor, comprensión, interfaz, CSS, mensajes, SQL, solicitudes, corpus, pruebas históricas, variables, main o producción; no hubo Gemini ni datos familiares reales. Solo sonda sintética y documentación, en rama independiente, sin integración en fase-4.
Pregunta concreta: emite un dictamen/adenda de V8-4 que elija A o B (o una solución explícita), enumere campos y reglas exactos para fichasDesdeObjetos/fichasPrevias, promoción tras ajustarResultado y TarjetaEntendi, y autorice los cambios correspondientes en comprension.ts y sus pruebas nuevas. Mantén el criterio «Todos los domingos»; no rebajes pruebas. Define pruebas para responsabilidad completa al guardar, conversión posterior y edición ulterior de persona/ámbito sin reenviar recurrencia a una responsabilidad. Confirma que no se requiere migración ni cambio del motor o contratos congelados y entrega un encargo para continuar V8-4 hasta CI, integración y prueba de la propietaria, sin pasar a V8-5.
```

## 12-dic-2026 · S-5 · sincronización de captura tras corregir H-3.5-1

Respuesta del auditor (12-dic-2026): opción A aprobada; ver ENCARGO-IA-V8 §6 V8-0

Ejecución V8-0: tres clics de voz sin force y dos envíos forzados conservados, sin cambiar criterios. Código d92a089: arnés 48918365863, SQL 48918365849 y navegador completo 48918365895 success; Vercel READY target null. Cierre documental preparado; la integración por avance rápido exige verificar los tres flujos en la punta integrada. Detalle en DECISION-4-0-MOVIMIENTO.md. Los registros del fallo anterior se conservan. Sin nueva consulta: S-5 resuelta por el dictamen anterior.
.

El parche de sincronización se aplica en V8-0 con esta aprobación; los antecedentes y el fallo original se conservan.

```text
CONSULTA AL AUDITOR · 2026-12-12 · señal S-5 · 4.0
Rama: ejecutor/fase4-4-0-movimiento-2026-12-12. Código: 9dcf69a9e0f41c95ef691c2b61c39f3d6b8b3be0. Registro documental posterior conserva el bloqueo; un arnés documental verde NO sustituye este navegador rojo.
Estado: fase-4 sigue en b72485ed3836a074e968bbce756a75392f3ebe68, solo apertura y evidencia A5–A8. Main/producción siguen en 5d08c63870e9d60a5d5301254a54c857474c55c4. Avance 43 %, 11/30. No se inicia 4.1.
Corrección: valorToken usa leerToken y msToken delega, por lo que .32s → 320 ms en hojas, resortes y transiciones existentes; no cambian tokens ni física. Arnés 48903813105 success (802/802), build y Vercel dpl_GvmWbTrM9YYT8xqVSWKkrRr4PCjk READY, target null.
Fallo: navegador completo 48903813079, job 150401400060, tests/navegador/captura.py:51: click(force=True) en «Capturar por voz» → Locator.click: Element is outside of the viewport. Es el riesgo de interacción durante la entrada que se anticipó en DECISION-3-5-HOY.md, H-3.5-1.
Evidencia: la prueba nueva de movimiento ya pasó en ese mismo run: hoja 329,7–332,2 ms, cierre 229,6–231,2 ms, retorno desde soltar 327,1–329,3 ms, detalle 338,8–339,4 ms; reducido solo opacidad 129,5–140,2 ms y retorno 2,2–2,5 ms; axe 0 y JS 0. Captura falla después de pagos; contacto/semana no alcanzaron a ejecutarse. Ver DECISION-4-0-MOVIMIENTO.md y evidencia-4-0/.
Propuesta mínima NO APLICADA: en captura.py retirar force=True SOLO de los tres clics «Capturar por voz» (líneas 51, 93, 101). Playwright esperará visible/estable/dentro del viewport. Conservar force=True en «Enviar dictado» (el botón pulsa al grabar), todos los asserts, los tiempos y el resto de la prueba. Diff exacto en evidencia-4-0/PROPUESTA-S5-NO-APLICADA.patch.
Alternativas: A) autorizar esta sincronización del test manteniendo íntegros criterios, y repetir suite completa antes de integrar; recomendada. B) si consideras un fallo del producto, especificar la corrección compatible con resorte de entrada y guía 9.1/9.4. No volver a .32 ms, no omitir el resorte normal ni agregar ramas especiales para QA.
Qué NO hice: no cambié captura.py ni otra prueba anterior, no relancé el mismo fallo, no integré el código rojo, no apliqué migraciones ni toqué producción/datos reales.
Pregunta: ¿autorizas el parche mínimo de sincronización y su verificación completa, o indicas una solución de producto compatible con la guía? Entrega el encargo concreto para cerrar 4.0 y detenerse, sin adelantar 4.1.
```

## 11-dic-2026 · S-8 · puerta de fase 3 tras cerrar 3.11

**Dictamen del auditor: puerta aprobada sin bloqueos.** Recibido en el mensaje de la propietaria al ejecutor, 2026-12-11. [Dictamen S-8 y procedimiento autorizado](../fases/DICTAMEN-S8-PUERTA-FASE-3.md). Aprobación de fase 3 y fusión en main expresas; 43 %, 11/30. Parte B pendiente de permiso posterior.

```text
CONSULTA AL AUDITOR · 2026-12-11 · señal S-8 · cierre de fase 3
Rama: ejecutor/fase3-3-11-2026-12-11; código integrado en fase-3 @ d05b046dd2c79ce77c285afaf6a1552da88e22d8; registro documental posterior en la misma rama.
Contexto: 3.1–3.11 cerradas técnicamente (11/11). Se mantienen 39 %, 10/30 hitos. No hay frase «apruebo la fase 3» ni apertura de fase 4.
Evidencia: en fase-3, arnés 48883555611 success (796/796), SQL 48883555529 success y navegador completo 48883555398 success. Vercel dpl_BZwzvY2RF18uxjghqs7VuDKPkuao READY, SHA integrado, target null. ACTA-PUERTA-FASE-3.md; DECISION-3-11-SEMANA.md; evidencia-3-11/.
Resultado: 7 días, 3 integrantes, 2 personas a cargo, totales/hechas finales 17/16, un pago 45000, una propuesta sin reasignación, recurrencias y recordatorios sin duplicados, Resolver, contacto, medianoche en America/Santiago y aislamiento. Axe 0 claro/oscuro a 360 px y JS 0.
Límites: REST sintético y PostgreSQL aislado por separado. Los parámetros simulan fechas de proceso; los sellos now() de SQL no se falsifican. H-3.5-1 abierto. Sin migraciones, datos reales, IA, main ni producción. El último registro solo modifica documentos y evidencias.
Propuesta: emitir dictamen final sobre la puerta técnica y entregar el encargo concreto para pedir/registrar la frase de la propietaria y acreditar el hito 3.5 (+4 → 43 %, 11/30), conservando todo el historial.
Alternativas: aprobar la puerta técnica; o enumerar solo bloqueantes reproducibles con criterio, evidencia y corrección mínima, distinguiéndolos de mejoras posteriores. No repetir V6 ni exigir pruebas físicas fuera de la puerta.
Qué NO hice: no pedí ni registré la aprobación de fase 3 antes de tu revisión, no acredité 43 % y no inicié fase 4.
Pregunta: ¿acreditas 3.11 y autorizas solicitar «apruebo la fase 3»? Entrega el procedimiento de cierre/continuidad, rama y archivos permitidos, evidencia que debe conservarse y condiciones de apertura de fase 4; evita nuevas rondas si no hay bloqueantes.
```

## 10-dic-2026 · S-6 · cierre técnico de 3.1, etapas B y C

```text
CONSULTA AL AUDITOR · 2026-12-10 · señal S-6 · cierre de 3.1
Rama: ejecutor/fase3-3-1a-2026-12-10. Base S-4 integrada por avance rápido: 2d0c03f316b2539e695f27c962f20612587e8c0a. Registro B: 366345e6cb4101469a071b714063ea14e7aad4c3. Implementación C comprobada: 9a84560cfa113c1063dcc915663529314a3b54fb. La punta posterior incorpora esta entrega documental y refuerzos de verificación M1/comentarios M3; su SHA y CI final se entregan también en el chat, sin reescribir historia.
Contexto: S-4 aprobada, 0010 aplicada una sola vez con la autorización ya registrada. B y C implementadas y comprobadas. No se acredita 27 % ni se integra en fase-3; avance 23 %.
Qué encontré: 520/520 pruebas, SQL aislado con M3, recorrido completo y Vercel en verde en 9a84560; evidencia y criterio por criterio debajo. No hay bloqueos técnicos nuevos identificados por el ejecutor.
Qué propongo y por qué: emitir dictamen final del cierre técnico de 3.1 y, si procede, habilitar solicitar la frase exacta de integración. Después del avance rápido y CI verde integrada se registra el hito; antes no.
Alternativas: si detectas un incumplimiento, indicar archivo, comportamiento, corrección y prueba de aceptación; distinguirlo de mejoras que no bloquean 3.1.
Qué NO hice: integrar en fase-3, acreditar 27 %, tocar main/producción de Vercel, usar datos reales, Gemini, modificar catálogo/0010 aprobados o iniciar 3.2. No ejecuté 0010_prueba en el proyecto real.
Pregunta concreta: ¿Confirmas el cierre técnico de las etapas B y C y autorizas el procedimiento de integración descrito, o qué bloqueo concreto queda? La autorización de integración de la propietaria todavía NO se recibió; no sustituirla por este dictamen.
```

### Evidencia de B: proyecto yplhlooidqzqhrjbwrdp, solo agregados y metadatos

- Huella del SQL leído y enviado íntegro a apply_migration: `e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80` (sin cambios posteriores).
- Historial previo conforme: 0001–0007 y 0009 `20261203200738`; sin 0008/0010.
- B3: archivo antes exacto ejecutado; el conector solo devolvió su último SELECT, así que se recuperó el primero por separado, en lectura agregada. Resultados:

```json
{"grupos_duplicados":0}
{"indice_ausente":true,"funcion_ausente":true}
```

- B4: apply_migration, name `activar_plantillas`, una llamada, resultado `{"success":true}`.
- B5a: archivo `0010_despues.sql` íntegro, sin error (`[]`).
- B5b: consulta literal de permisos del encargo:

```json
{"indice":true,"definer":false,"anon":false,"authenticated":false,"service_role":true}
```

- B5c: list_migrations devolvió `20261210140731`, name `activar_plantillas`; registrada en `supabase/migrations/HISTORIAL.md`.
- B5d: advisors security antes/después: los mismos 16 INFO `rls_enabled_no_policy` y 1 WARN `auth_leaked_password_protection`; cero avisos nuevos sobre la función o índice. No corregidos. Referencias: [RLS](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) y [protección de contraseñas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
- Commit B: [366345e](https://github.com/valdivix-coder/norka/commit/366345e6cb4101469a071b714063ea14e7aad4c3); [arnés 48564460440](https://github.com/valdivix-coder/norka/actions/runs/48564460440) y [SQL 48564460850](https://github.com/valdivix-coder/norka/actions/runs/48564460850) success antes de continuar C.

### Evidencia de C

Implementación [9a84560](https://github.com/valdivix-coder/norka/commit/9a84560cfa113c1063dcc915663529314a3b54fb):

- [Arnés 48568763023](https://github.com/valdivix-coder/norka/actions/runs/48568763023): success, 520/520 en 61 archivos. 31 nuevas pruebas de acción/seguridad; 15 de catálogo/lógica.
- [SQL 48568762747](https://github.com/valdivix-coder/norka/actions/runs/48568762747): success; M3 ejecutada, código de migración idéntico al aprobado.
- [Navegador completo 48568762781](https://github.com/valdivix-coder/norka/actions/runs/48568762781): success, intento 1. Incluye el nuevo plantillas.py y todas las regresiones, también captura offline. 4 comprobaciones axe de plantillas sin infracciones y sin errores JS; teclado/foco, Saltar, aislamiento y no desbordamiento.
- Vercel `dpl_DnqSHHoSmyV3wfmCQcNGYtdxq6pE`: READY, SHA y rama coinciden; target=null, sin promoción a producción.
- [Artefacto recorrido-norka-1-9, id 16416547910](https://github.com/valdivix-coder/norka/actions/runs/48568762781/artifacts/16416547910), descargado y leído; ZIP SHA-256 `707950844f67ff9b20e9d119cddbca8a1384a2b6de3d66a25f52d3ffbf459167`.
- Capturas dentro de NORKA_QA_OUT y del artefacto: `plantillas-unico-360-oscuro.png`, `plantillas-unico-360-claro.png`, `plantillas-varios-360-oscuro.png`, `plantillas-varios-360-claro.png`; `plantillas-resultados.json` contiene controles y las cuatro listas vacías de violaciones. Capturas revisadas visualmente.

Salidas remotas:

```text
Test Files  61 passed (61)
     Tests  520 passed (520)
QA 0010 después: índice, función invoker, RLS y permisos aprobados
QA 0010 atomicidad: error propagado, 0 responsabilidades, 0 propuestas y 0 actividad
Un integrante: un toque activa sin preguntar titular
Dos integrantes: otro crea propuesta enviada y deja Sin titular
Duplicado: Ya está activa, una responsabilidad y una actividad
Captura: cinco destinos + desconexión + persistencia sin duplicados aprobadas
Arnés completo aprobado.
```

### Criterios §6 de la decisión, uno por uno

| Criterio | Estado y evidencia |
| --- | --- |
| 1. Catálogo de 60 y 41 obligatorias, reparto, ids, minutos, cinco seguimientos, vocabulario y bytes | Cumplido: 6 pruebas del catálogo; ambas copias SHA-256 `5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd`. Sin editar JSON |
| 2. Oferta y reglas puras; un integrante, modos, duplicado y reactivación | Cumplido: 9 pruebas puras, 31 de acción/adaptador y prueba SQL de duplicado/reactivación. M1 congela también las referencias de la oferta; M2 da el mismo mensaje a PERSONA_INVALIDA y TIPO_NO_ADMITIDO |
| 3. 0010 tras S-4, SQL verde y después en el proyecto | Cumplido: huella aprobada intacta, versión real `20261210140731`, B3/B5 arriba y SQL CI con M3. Nunca QA transaccional en el proyecto real |
| 4. Aislamiento SQL y servidor, cuenta ajena no activa ni ve | Cumplido: SQL ficticio de cuenta/persona/ámbito ajenos; acción rechaza antes del RPC y lectura de persona cuando corresponde; página de familia ajena denegada en navegador |
| 5. Navegador de 1/2 integrantes, otro/propuesta/Sin titular, duplicado y 360 claro/oscuro | Cumplido: plantillas.py en CI completa, cuatro capturas y JSON del artefacto 16416547910; 0 axe / 0 errores JS, teclado/foco y Saltar |
| 6. Arnés y toda CI en commit integrado en fase-3 | Desarrollo en verde; parte de integración **pendiente por procedimiento**: no hay frase de integración ni avance rápido. Debe verificarse también el commit integrado antes de acreditar el hito |
| 7. Documentación, límites y vuelta atrás | Entregada en FASE-3, AHORA, IMPLEMENTATION_STATUS, HISTORIAL y esta consulta, preservando antecedentes |

Límites: interfaz probada con REST ficticio y base en CI aislada; no sustituye iPhone físico, OAuth real ni pruebas con datos familiares (que están prohibidas en este encargo). El recorrido general local tuvo dos límites distintos de entorno (aviso online con Chromium 151 global y cierre de página del Chromium 134 local); sus pruebas no se modificaron. La CI fijada en Ubuntu aprobó la regresión íntegra en su primer intento. Plantillas incompletas se conservan sin fechas inventadas; generar tareas espera 3.2, responder propuestas espera 4.1 y edición de responsabilidades espera 3.7.

Vuelta atrás: revertir código C deja los registros intactos. Quitar función/índice requiere orden del auditor; no borra responsabilidades/propuestas/actividad y quita la prevención de duplicados. No ejecutar DDL manual ni una reversión automática.

**Parada S-6.** Se espera dictamen. Después, solo con «Autorizo integrar ejecutor/fase3-3-1a-2026-12-10 en fase-3»: avance rápido, CI integrada verde y entonces registro del hito 3.1 (+4 → 27 %). **Ahora 23 %, sin cambios.**

Dictamen S-6 (auditor, 10-dic-2026): **CIERRE TÉCNICO APROBADO PARA INTEGRACIÓN.** Criterios 1–5 y 7 de la §6 cumplidos con evidencia. El criterio 6 (CI en el commit integrado en fase-3) queda pendiente de la frase de la propietaria. Reproducido por el auditor: huellas, alcance, arnés 520/520, SQL con y sin 0008, catálogo del sistema en producción (índice, permisos, invoker, search_path, RLS) y cuerpo de la función idéntico al aprobado (md5 e697aa1c…dde2), historial 20261210140731 y capturas a 360 px. Sin bloqueos. Cuatro observaciones diferidas (O1 prueba M3 no probatoria → 3.2; O2–O4 → 3.7). Procedimiento de integración y acreditación: `docs/fases/DICTAMEN-S6-3-1-CIERRE.md` §5. Avance: 23 % hasta completar ese procedimiento.


## 10-dic-2026 · S-4 · borrador 0010 de activación de plantillas

```text
CONSULTA AL AUDITOR · 2026-12-10 · señal S-4 · borrador 0010
Rama: ejecutor/fase3-3-1a-2026-12-10. Base exacta f2ef20694f7f10211956f85afffa0f8f47894fd1. Commit de implementación: 79f5d08e2e2a8e5270c5b014caf6787de5542cf0. El commit posterior solo documenta la evidencia de CI; SQL y catálogo no cambian.
Contexto: S-10 resuelta por DECISION-3-1-CATALOGO.md; catálogo v1 copiado sin alterar bytes, SHA-256 5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd.
Entrega: contrato Zod, funciones puras, 15 pruebas nuevas, borrador 0010_activar_plantillas.sql y verificaciones antes/después/transaccional. Workflow modificado solo en glob 00*.sql y lista 0010_despues/0010_prueba.
SHA-256 exacto a revisar: e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80.
Evidencia local: arnés inicial 489/489, 60 archivos; SQL en PostgreSQL 17 aislado con y sin 0008 aprobado. Dos sesiones concurrentes: una activación, una duplicada, una responsabilidad y una actividad. CI remota en ese commit: arnés 48558471304 success (489/489); SQL aislado 48558471851 success con 0010 incluida; recorrido 48558471264 success. Vercel success según el estado del commit. Enlaces y salidas debajo.
Historial real en lectura: 0001–0007 y 0009 (20261203200738) aplicadas, 0008 ausente. No se ejecutó SQL en Supabase aparte de list_migrations.
Qué propongo: revisar el hash del borrador y su idempotencia, captura de unique_violation, propuesta y permisos invoker; si aprueba por escrito, la etapa B usará la autorización ya registrada de la propietaria y verificará antes/después.
Alternativa: indicar corrección concreta del borrador; cualquier cambio exige nueva revisión y hash, no aplicación automática.
Qué no hice: DDL/apply_migration real, etapa C, integración en fase-3, cambios de catálogo aprobado o archivos protegidos, Gemini, main, producción, 3.2 o acreditar 27 %.
Pregunta concreta: ¿Aprueba por escrito el borrador con este SHA-256 exacto para etapa B, o qué corrección necesita? Las CI enlazadas ya están verificadas en verde; la autorización de aplicación de la propietaria no necesita repetirse.
```

Evidencia de implementación verificada el 10-dic-2026:

- Commit: [79f5d08e2e2a8e5270c5b014caf6787de5542cf0](https://github.com/valdivix-coder/norka/commit/79f5d08e2e2a8e5270c5b014caf6787de5542cf0), descendiente de la base exacta, sin fusión ni integración en fase-3.
- [Arnés 48558471304](https://github.com/valdivix-coder/norka/actions/runs/48558471304): success; 489/489 en 60 archivos, incluidas las 15 pruebas nuevas. También aprobado en local antes del commit.
- [SQL de fase 2 (aislado) 48558471851](https://github.com/valdivix-coder/norka/actions/runs/48558471851): success; el registro confirma aplicación de `0010_activar_plantillas.sql` y ejecución de `0010_despues.sql` y `0010_prueba.sql` sobre PostgreSQL ficticio.
- [Recorrido 48558471264](https://github.com/valdivix-coder/norka/actions/runs/48558471264): success. Es regresión de la app existente, no acreditación de la interfaz de plantillas de etapa C, que aún no existe.
- [Vercel del commit](https://vercel.com/neuralia1/norka/9CSt4kuykBXnfnk9noPMVKFf6jge): estado de GitHub success; sin promover ni tocar producción.
- Archivo que se solicita revisar: `supabase/migrations/0010_activar_plantillas.sql`; SHA-256 **e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80**. Catálogo en docs y copia en src: **5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd**.

Salidas del arnés remoto (sin códigos de color) y de SQL remoto (texto literal):

```text
Test Files  60 passed (60)
     Tests  489 passed (489)
2026-12-10T13:38:33.5111925Z Aplicar supabase/migrations/0010_activar_plantillas.sql
2026-12-10T13:38:33.9716663Z Comprobar supabase/verificaciones/0010_despues.sql
2026-12-10T13:38:34.0277277Z NOTICE:  QA 0010 después: índice, función invoker, RLS y permisos aprobados
2026-12-10T13:38:34.0304501Z Comprobar supabase/verificaciones/0010_prueba.sql
2026-12-10T13:38:34.0941500Z NOTICE:  QA 0010: titular único, tres modos, propuestas, reintentos, duplicados, aislamiento, datos inválidos, archivo y actividad aprobados
```

Evidencia local adicional, PostgreSQL 17 aislado, cuentas `@example.invalid`, sin conexión al proyecto real:

```text
SQL_0010_OK qa_completa
SQL_0010_OK qa_sin0008
QA 0010 concurrencia: dos sesiones, una responsabilidad y una actividad
```

La variante sin 0008 prueba que el borrador no depende de esa migración ausente en el proyecto. La prueba adicional de dos sesiones fuerza la colisión del índice; la CI ejecuta la prueba transaccional versionada. Límites: no se ha ejecutado 0010_antes en el proyecto real ni se han probado la futura acción del servidor o su UI. Vuelta atrás de esta entrega: retirar el código nuevo y el borrador, sin efecto en datos; la reversión DDL futura queda como comentario al final de 0010. **Etapa A entregada; parada S-4. 3.1 no terminada; avance acreditado 23 %.**

Dictamen S-4 (auditor, 10-dic-2026): **APROBADO PARA ETAPA B** el archivo `supabase/migrations/0010_activar_plantillas.sql` con SHA-256 exacto `e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80`. La aprobación cumple la condición de la autorización de aplicación ya registrada de la propietaria, que no se vuelve a pedir. Reproducido por el auditor: huellas, arnés 489/489, SQL aislado con y sin 0008, concurrencia (UUID distintos y mismo UUID), atomicidad, permisos y vuelta atrás. Mejoras M1–M3 para la etapa C, no bloqueantes. Fundamento y límites: `docs/fases/DICTAMEN-S4-3-1-0010.md`. 3.1 no está terminada; el avance sigue en 23 %.


## 10-dic-2026 · S-10 · 3.1, fuente de 41 plantillas frente a 60

```text
CONSULTA AL AUDITOR · 2026-12-10 · señal S-10
Rama y base: ejecutor/fase3-3-1-2026-12-10 desde fase-3 @ 3d2cdfd.
Contexto: fase 2 aprobada, 23 %. La propietaria solicita terminar 3.1 y autoriza aplicar su migración. E3 del encargo ordena S-10 si el prompt no entrega exactamente 60 plantillas y prohíbe inventarlas.
Qué encontré: §5.3 enumera Salud 5, Colegio 8, Crianza 6, Pagos 8, Trámites 2, Hogar 3, Compras 2, Mascotas 7 = 41. Faltan 19. §5.3 permite completar hasta 60, en conflicto con la restricción específica. Inventario y líneas de fuente en docs/fases/FASE-3.md. No hay otro catálogo completo localizado en src/docs.
Migraciones: list_migrations en yplhlooidqzqhrjbwrdp confirma laboratorio_evaluaciones 20261203200738 (0009 local), sin 0008 aplicada. 0010 candidata, sin crear ni aplicar. No se consultan datos reales.
Propuesta: proporcionar catálogo cerrado de 60 o autorizar explícitamente completar las 19 faltantes y sus atributos sugeridos; después preparar catálogo Zod, activación pura, pruebas y borrador 0010 para revisión S-4.
Alternativas: 1) auditor entrega las 60 con campos completos; 2) autoriza al ejecutor a completar y presentar la propuesta, manteniendo los 41 obligatorios.
Qué no hice: inventar entradas, declarar 3.1 terminada, crear/aplicar DDL, cambiar porcentajes/hitos, adelantar 3.2, tocar IA, solicitudes, main o producción. Se registra la autorización de aplicación de la propietaria; no se pide repetirla.
Pregunta concreta: ¿Qué fuente de 60 y qué permiso de completar campos sugeridos rigen para 3.1? ¿Autoriza sustituir la restricción de E3 por el alcance de §5.3 para completar las 19 faltantes?
```

Respuesta del auditor (10-dic-2026): **S-10 resuelta.** Manda §5.3 del prompt maestro (al menos 60 plantillas, la lista se puede completar). La restricción E3 («NO inventes plantillas») queda sin efecto solo en este punto. El auditor entrega el catálogo cerrado de 60: se conservan las 41 explícitas y se agregan 19, con todos sus campos, en `docs/fases/plantillas-3-1/catalogo-v1.json` (SHA-256 `5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd`). El ejecutor no agrega, quita ni cambia plantillas: cualquier cambio exige una versión 1.1 aprobada por el auditor. Contrato de activación, persistencia, borrador 0010 y criterios de cierre: `docs/fases/DECISION-3-1-CATALOGO.md`.


## 10-dic-2026 · S-1 · Entrega P3, continuación V6 completa

```text
CONSULTA AL AUDITOR · 2026-12-10 · señal S-1
Rama y commit: ejecutor/continuacion-v6-2026-12-10; solicitud 0eb3b9d78381f1a6f80fe55587008b7652a58f20, informe en commit documental posterior.
Contexto: recibidas las tres autorizaciones exactas; voz aceptada literalmente en el acta. P1 verificado en 86a7d31, arnés y navegador success, Vercel READY.
Qué pasó: run 48458045341 success, intento 1; huellas/autorización verificadas antes de Gemini. Solo 48,49,50: 3 solicitudes, 3 válidas, 3 principales correctos brutos y normalizados, sin fallos. Combinado: 50 válidas, 47 principales normalizadas (94 %), 46 brutas; parada=null; huellasIguales=true. camposInventados=1 combinado corresponde al histórico; nuevos=0 automático.
Evidencia: informe INFORME-CONTINUACION-V6-2026-12-10.md con líneas PUERTA_FASE2_IA_COMBINADA y CASO_NUEVO literales; artefacto 16360306061, ZIP SHA-256 aadebd0c89299c3c461cd39face3a4af9314b24a9801cddebab2c9dbdf07f20b. Arnés local 474/474 y CI 48457868071 / 48458045339 success.
Qué propongo y por qué: revisar los tres CASO_NUEVO y emitir dictamen A2; completar la propuesta de acta si corresponde. La aceptación independiente de voz está registrada.
Alternativas: si la revisión detecta un problema semántico, aplicar su dictamen; no relanzar, ajustar, reconsultar ni recalificar automáticamente.
Qué NO hice: acreditar A2 o 23 %, pedir aprobar fase 2, crear fase-3, alterar corpus/prompt/validadores/flujo/contrato/solicitud original, reconsultar ninguno de los 47 válidos ni usar frases oficiales para ajustes.
Pregunta concreta: ¿Confirma los tres casos nuevos y emite el dictamen de A2 y la actualización del acta? Se alcanza el punto de parada P3 y se espera su revisión.
```

Respuesta del auditor (10-dic-2026, dictamen final). Antes decía «pendiente».
- **A2 cumplido:** 50/50 válidas, 47/50 aciertos y 0 invenciones tras la revisión humana. Se revisaron también los títulos de las 50 respuestas (run de solo lectura 48459482146): 0 nombres y 0 números nuevos.
- **A1 consolidado.**
- **Tareas 2.1 a 2.7:** verificadas por el auditor.
- **Acta:** pasa a «propuesta de aprobación».
- **Siguiente paso:**
  1. Integrar `claude/cierre-fase2-final`. Requiere la frase «Autorizo integrar claude/cierre-fase2-final en fase-2».
  2. Con la CI en verde, pedir «apruebo la fase 2».
- Detalle: adenda final de DICTAMEN-V6-2026-12-10.md y encargo «CIERRE DE FASE 2».


## Respuesta del auditor · 10-dic-2026 · S-1 del examen V6 y adenda de voz

Documentos: [DICTAMEN-V6-2026-12-10.md](DICTAMEN-V6-2026-12-10.md) y [PLAN-CIERRE-FASE-2.md](../fases/PLAN-CIERRE-FASE-2.md). Revisión sin llamadas a Gemini: el artefacto 16339046186 se leyó con un flujo de solo lectura (run 48452923312, rama temporal `claude/lectura-v6-auditor`, no se integra).

1. **¿Qué es `camposInventados=1`?** Un error de clasificación de ámbito en el caso 11, no un dato inventado. Ya cuenta como fallo de precisión. En la capa normalizada hay 0 invenciones reales en 47. En la capa bruta, el caso 3 asignó una persona sin evidencia y el validador la retiró antes de guardar: se declara como límite. Los casos 1, 11 y 14 son los tres fallos de precisión; no se recalifican.
2. **¿Camino formal para la cobertura?** Completar solo los casos 48, 49 y 50 con V6 congelada, conservando los 47 resultados. El flujo `continuacion-v6-oficial.yml` está preparado y es inerte sin su solicitud. Frase: «Autorizo completar el examen oficial V6 en los casos pendientes». Una frase = una corrida, con a lo sumo 6 solicitudes. Si el servicio vuelve a fallar, S-1 y no se relanza.
3. **¿A1 consolidado?**
   - **Texto:** aceptación expresa de 5,2 s, sin cambiar la meta. T-frío es informativo. T1 sin línea de medición se conserva como dato ausente.
   - **Voz:** mediana 6,3 s; el criterio numérico registrado antes de medir está cumplido. La medición cubre del + al recibo y no se reinicia al enviar (verificado en el código).
   - **Pendiente:** la condición de §12 «frase de 5 s» no quedó registrada, y el intento de 5,1 s tuvo por fuerza menos de 5 s de habla. Se resuelve con la frase de la propietaria «Acepto la medición de voz V3 (mediana 6,3 s) aunque la duración de las frases no quedó registrada», sin repetir. Si ella prefiere el cumplimiento estricto, se hace una tanda nueva.
   - Con esa frase, A1 queda consolidado.
4. **Acta:** propuesta condicionada escrita por el auditor al inicio de ACTA-PUERTA-FASE-2.md. Se completa tras la continuación.
5. **Corpus:** sigue válido para completar V6. Para el examen oficial de V7.7, sigue válido solo si V7.7 no agrega reglas de ámbito, persona a cargo o traspaso de persona entre acciones; si las agrega, hace falta un corpus nuevo (hito 1.4).

---

## 9-dic-2026 · Adenda S-1 · Voz recibida, expediente completo para decisión

```text
CONSULTA AL AUDITOR · 2026-12-09 · señal S-1 (continuación del examen V6, sin nuevas llamadas)
Rama base: ejecutor/cierre-fisico-voz-2026-12-09 desde fase-2 feac9c1; informe V6 recuperado de 2096e17, sin modificar el audio.
Contexto: teclado físico confirmado; texto mediana 5,2 s aceptado expresamente por la propietaria sin repetir. Nuevas imágenes de voz recibidas.
Evidencia: V3 +→guardado 8,0/6,3/5,1 s, mediana 6,3 <=8; duración del habla no verificable en las imágenes. App actual 1.14, dictado compartido con laboratorio, CI feac9c1 arnés 48412619988 y navegador 48412620007 success; piloto feac9c1 gru1. No se copian capturas ni contenido familiar al repositorio.
Bloqueo técnico: V6 run 48411639223 failure, 47/50 válidas, 44 principales normalizadas, campoInventados=1 automático, timeout caso 48, 2 sin ejecutar, 49 solicitudes. Artefacto 16339046186 conservado; informe en inteligencia/INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md. No se encontró dictamen posterior en las ramas Claude revisadas.
Propuesta: resolver primero offline la naturaleza de la alerta y la validez del expediente; determinar un camino autorizado para la cobertura pendiente conservando todos los resultados. No enviar a la propietaria a repetir pruebas físicas salvo evidencia concreta faltante imprescindible.
Alternativas: continuidad acotada con protocolo revisado si es válida, o estrategia de candidata/evaluación distinta decidida por el auditor. Ninguna ejecutada; no usar corpus oficial para ajustar V6 ni candidatas.
Pregunta: ¿Da por consolidado A1 con aceptación de texto y estos V3? ¿Qué resolución de la alerta/cobertura de V6 permite preparar el acta A3?
Qué no hice: repetir V6, tocar el disparador, cambiar metas/corpus/prompt/validador, acreditar 23 %, aprobar fase 2 o abrir fase 3.
```

Respuesta del auditor: **10-dic-2026, ver «Respuesta del auditor · 10-dic-2026» al inicio de este archivo.** (Antes decía «pendiente».)


## 9-dic-2026 · S-1 · Resultado del examen oficial V6

```text
CONSULTA AL AUDITOR · 2026-12-09 · señal S-1
Rama y commit de ejecución: ejecutor/examen-oficial-v6 @ 4985dea; resultados documentados en commit posterior de esta rama.
Contexto: examen oficial V6 autorizado en el chat, brazo único, semilla 20261208, huellas congeladas intactas. Texto físico aceptado por la propietaria (5,2 s), teclado confirmado; voz pendiente de cambio de grabadora.
Qué pasó: run 48411639223 failure, intento 1. 47/50 válidas; principalNormalizada=44, principalBruta=43, camposInventados=1 automático, fallidas=1. Parada cobertura_incompleta:timeout en caso 48; dos no ejecutados. 49 solicitudes; un HTTP 503 y un timeout. Discrepancias normalizadas en ids 1, 11 y 14 (persona/ámbito); alerta semántica pendiente de revisión. Artefacto 16339046186, ZIP SHA-256 c53e94699ea03f4a020c7f7757c0a177cd0faecb2cb3345729c3a90999390550. Arnés local y del job: 470/470.
Qué propongo y por qué: revisar offline la alerta y las discrepancias antes de autorizar llamadas adicionales; separar fallo de servicio y resultado semántico. No aprobar sobre 44/47 ni completar el hueco sin protocolo revisado.
Alternativas: 1) continuidad específica para casos 48-50 preservando los 47 anteriores, solo si el auditor confirma validez y se autoriza; 2) otra estrategia de evaluación o candidata, definida por el auditor. Ninguna ejecutada.
Qué NO hice: no relancé el examen, no cambié solicitud, semilla, corpus, prompt, validador o pruebas; no acredité A2 ni 23 %, no cerré fase 2 y no accedí a datos reales.
Pregunta concreta: ¿Confirma la naturaleza de camposInventados=1 y qué camino formal permite resolver la cobertura incompleta sin invalidar ni seleccionar la evidencia? ¿Qué tratamiento debe quedar en el acta para la aceptación expresa de texto 5,2 s?
```

Respuesta del auditor: **10-dic-2026, ver «Respuesta del auditor · 10-dic-2026» al inicio de este archivo.** (Antes decía «pendiente». Informe: INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md.)

---


**9-dic-2026 · Confirmación física de teclado y aceptación de texto.** La propietaria confirma que tocar + abre inmediatamente el teclado, alineado y con todo a la vista. Acepta expresamente la mediana observada de 5,2 s para esta prueba de texto y no solicita nuevas repeticiones. Se conserva el valor real y la meta histórica de 5 s: aceptación de la propietaria, no cumplimiento numérico de <=5 s ni modificación general del estándar. Se incorpora al expediente S-1 para el acta; no equivale a aprobar toda la fase 2.

La propietaria se refiere al «examen B6»; el contexto apunta a V6. El flujo exige la frase exacta «Autorizo el examen oficial V6», pendiente de confirmación. No se crea solicitud ni se llama a Gemini. Preparación verificada: corpus blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6, prompt V6 blob 865b9191dbeff277e47a6730d5d48c6a3accc086; solicitud V6 ausente.

La captura de audio está siendo modificada por otra vía para usar el patrón del laboratorio. No se modifica aquí ni se pide medir antes de que esté publicada y probada. Requisito de revisión: cronómetro desde el gesto inicial hasta el recibo, sin reiniciarlo al segundo toque para enviar; conservar origen voz y su línea de medición. La escucha actual de pointerdown sobre Capturar exige comprobar ese punto si se reutiliza el mismo botón para enviar. Conservar guardado local, permisos, texto original y cancelación; verificar con voz sintética sin Gemini antes de tres mediciones físicas. El guion anterior de mantener presionado aún no describe la modalidad nueva. Avance acreditado 19 % sin cambios; pendientes voz, V6, revisión del acta y aprobación de fase 2. Registro exclusivamente técnico. Vuelta atrás: revertir esta nota, conservando mediciones anteriores.


**9-dic-2026 · Segunda tanda confirmada en segundo plano.** La propietaria confirma la modalidad de las tres imágenes adicionales. En orden de envío: total/app/escritura (s) = 5,4/2,7/2,7; 4,7/2/2,7; 5,2/2,5/2,6. Mediana descriptiva total 5,2 s: 0,2 s sobre la meta de 5 s. Una de tres cumple individualmente. Se conserva la primera tanda completa con su dato ausente; no se sustituyen ni seleccionan intentos. Segunda imagen: contenido distinto de la frase fija; causa no comprobada, no se transcribe el contenido familiar. No acredita V3 ni cierre de A1. S-1 sigue pendiente, ahora con esta evidencia adicional; no pedir nuevas tandas de texto hasta dictamen. Tres V3 y confirmación de teclado pendientes. A2 V6 requiere autorización específica; puede prepararse en paralelo sin cambiar la meta de texto. Avance acreditado 19 % sin cambios. Solo registro documental, sin Gemini ni cambios de aplicación.


Registro de las consultas del modelo ejecutor al modelo auditor (formato y señales en `docs/ENCARGO-EJECUTOR.md`, secciones 5 y 6). La más nueva va arriba. Debajo de cada consulta se copia la respuesta del auditor y lo que se hizo con ella.

---

## 9-dic-2026 · S-1 · A1 v2 texto físico parcial, tras remo 1.13

```text
CONSULTA AL AUDITOR · 2026-12-09 · señal S-1
Rama y base: ejecutor/a1-texto-fisico-2026-12-09 @ e771003 (commit documental posterior; acta y registro en esta rama).
Contexto: piloto remo 1.13 publicado, M/O1/O2/O3 y corrección de hoja visualViewport. Modalidad elegida para texto: segundo plano. Seis imágenes enviadas por la propietaria, primeras 3 segundo plano y últimas 3 cierre completo. No se copian imágenes ni datos familiares al repo.
Qué pasó: segundo plano T1 sin línea Medición; T2 total 6,2/app 3/escritura 3,2 s; T3 total 6,2/app 3,6/escritura 2,6 s. Serie incompleta conservada, sin imputación. Ambos totales visibles superan 5 s; dos valores iguales fijarían la mediana de tres en 6,2 s para cualquier tercer valor válido, sin recuperar el faltante. Cierre completo: 6/3,3/2,7; 7,5/4,8/2,8; 7,7/5,3/2,4 s (total/app/escritura); mediana total 7,5 s, solo informativa. V3 no recibida. Teclado al primer toque no verificable en imágenes posteriores al guardado.
Qué propongo y por qué: conservar los seis intentos y analizar el tramo residual antes de pedir repetir texto; el residual app incluye navegación y pausas, no prueba latencia de servidor. Completar únicamente los tres V3 pendientes sin descartar intentos. Pedir el dato T1 solo si ya existe otra evidencia, sin repetirlo para reemplazarlo.
Alternativas: 1) auditor autoriza diagnóstico local de marcas ya existentes y una corrección acotada antes de otra medición; 2) solicita evidencia física adicional muy específica. No cambiar la meta a 6,2 s ni restar escritura para aprobar texto.
Qué NO hice: no acredité A1, no cambié 19 %, metas, protocolo ni código; no repetí mediciones, no estimé T1 ni ejecuté Gemini. A2 V6 sigue pendiente.
Pregunta concreta: ¿Qué diagnóstico o corrección de texto corresponde, cómo tratar formalmente T1 faltante sin cargar a la propietaria con una repetición innecesaria y confirma completar los tres V3 pendientes mientras se resuelve texto?
```

Respuesta del auditor: **superada por los hechos posteriores** (segunda tanda de texto, aceptación expresa de 5,2 s y voz V3). El tratamiento del intento T1 sin línea de medición se resuelve en la respuesta del 10-dic-2026: se conserva como dato ausente, sin imputarlo ni repetirlo. (Antes decía «pendiente».)

---


## 7-dic-2026 · S-1 · Medición 2.9

```
CONSULTA AL AUDITOR · 2026-12-07 (Chile) · señal S-1
Rama y commit: ejecutor/c2-recurrencias @ 5ebcf4e
Contexto (3 líneas máximo): Medición 2.9 en iPhone 13, remo 1.7, 7-dic. La captura familiar aún no tiene grabadora propia; V1 mide resultado de laboratorio y V2 guardado familiar. A2 aún no autorizado.
Qué pasó / qué encontré: T 8, 9, 12 s (mediana 9; meta ≤5); V1 26, 15, 30 s (mediana 26; meta ≤8); V2 30, 21, 17 s (mediana 21; meta ≤8). Observación literal: «La mayor espera está en la interpretación». Ninguna modalidad alcanza la meta. No hay desglose objetivo por etapa.
Qué propongo y por qué: medir separadamente apertura, captura/transcripción, interpretación y guardado, sin modificar todavía el contrato ni las metas, para distinguir latencia del proveedor de latencia de interfaz y persistencia.
Alternativas que veo: 1) diagnóstico por etapas sin nuevas llamadas a Gemini, usando evidencia ya disponible y simulación; 2) evaluar un flujo de guardado inmediato e interpretación posterior, solo si el auditor confirma su conformidad con §6.2 y §12.
Qué NO hice para no adelantarme: no repetí las mediciones, no cambié metas, no acredité A1 ni cerré fase 2, no modifiqué código de captura ni llamé a Gemini.
Pregunta concreta para el auditor: ¿Qué protocolo y pasos autoriza para localizar y corregir la latencia, cuál de V1/V2 acredita §12, y debe incorporarse la grabadora propia en captura familiar antes de repetir A1?
```

### Respuesta del auditor · 8-dic-2026

**Diagnóstico, verificado en el código y en la infraestructura:**
1. **La captura por texto de la familia no espera a Gemini.** Guarda primero en el teléfono (IndexedDB), muestra el recibo y después sincroniza (`src/components/familia/MarcoReal.tsx`, función `enviar`). Los 9 s de T suman:
   - el arranque de la app;
   - dos pantallas generadas en el servidor (`/` → `/cuenta`);
   - el toque en «Entrar a la familia»;
   - la pantalla Hoy;
   - Capturar, el teclado, escribir y guardar.

   La observación «la mayor espera está en la interpretación» corresponde a V1 (laboratorio), no a T.
2. **El servidor corre en `iad1` (Washington, Vercel) y la base de datos en `sa-east-1` (São Paulo, Supabase).** Cada consulta de cada pantalla cruza el continente, y cada pantalla hace varias. NO VERIFICADO: el costo exacto en milisegundos.
3. **La familia SÍ tiene grabadora propia.** Se mantiene presionado Capturar al menos 400 ms, se habla y, al soltar, se guarda sola, sin IA (`src/components/recorrido/BotonCaptura.tsx`, §2.8). **Fue un error del auditor** decir lo contrario en la versión 1 de `MEDICION-2-9.md`; por eso esa forma no se midió.
4. **V1 incluye la interpretación de Gemini.** El laboratorio es una herramienta de evaluación, no el camino de captura de §12. V2 es el dictado del sistema, no la captura de remo.

**Respuestas a las cuatro preguntas:**
1. **Estrategia autorizada:** la vía A1-bis del plan. En orden, una por respuesta:
   - M · medición integrada en la app;
   - O1 · servidor en São Paulo (`gru1`);
   - O2 · entrada directa a la familia;
   - O3 · teclado al primer toque;
   - después se repite A1.

   No cambian el contrato, las metas, el prompt ni el uso de Gemini. La alternativa 2 (guardar e interpretar después) **ya es** el diseño de la captura de la familia (§6.2 y tarea 2.2): no hay nada que cambiar ahí.
2. **¿Una grabadora nueva en la familia?** No hace falta para la puerta, porque ya existe (§2.8, «manteniendo presionado»). Pasarla al estilo del laboratorio (tocar para grabar, tocar para enviar) es una decisión de diseño de la propietaria, para después. No se hace ahora.
3. **Modalidad que acredita §12:** **V3**. En la familia, mantener presionado Capturar; se mide desde que se presiona hasta el recibo «guardado» o «en cola», con una frase de unos 5 s. **V1 y V2 no acreditan.**
4. **Protocolo para repetir:** `docs/fases/MEDICION-2-9.md`, versión 2. Se repite solo cuando M, O1, O2 y O3 estén publicados en una versión nueva (1.8 o posterior) con la CI en verde. Se registran todos los intentos, sin descartar ninguno. Si vuelve a fallar, S-1.

**Sobre C2:**
- `acc8d66` dejó la CI en rojo: la prueba anticopia falló en los casos 14 y 17. El auditor los reescribió sin leer el corpus oficial, guiado solo por los números de caso que entrega la prueba. El arnés pasa 421/421.
- **Regla:** un commit en rojo nunca se propone para integrar, y arreglarlo es siempre la prioridad 1.
- Usa la fecha real del sistema. La consulta decía 7-dic, pero era el 8-dic-2026.

**Pendiente de la propietaria:** qué cuenta como «abrir la app» en la meta de texto.
- **Recomendación del auditor:** vale con la app en segundo plano y la sesión abierta, que es el uso diario. El arranque desde cero se mide y se informa, pero no acredita.
- **Frases:** «Para §12 vale la app en segundo plano» o «Para §12 vale el arranque desde cero».

---


## 8-dic-2026 · Revisión de la primera respuesta del ejecutor (revisión 2 del encargo)

**Lo que hizo bien:**
- partió de `claude/ruta-fase3`;
- no llamó a Gemini;
- marcó como NO VERIFICADO lo que no comprobó;
- mantuvo la prioridad en la vía A;
- distinguió el porcentaje de los 30 hitos del avance total de la app.

**Debilidades y cómo se corrigieron:**
1. **No pudo correr el arnés ni ver la CI, y leyó el prompt maestro a medias.** Probablemente no tiene terminal (NO VERIFICADO). Se agregó la sección 0 del encargo: niveles N1, N2 y N3 con prueba obligatoria, la CI como arnés en N2, la integración por la API de referencias sin forzar y la lectura por secciones con mapa.
2. **El 404 de `fase-2` lo leyó como incertidumbre.** Ahora la base es determinista: el 404 es lo esperado hasta la integración.
3. **Contradicción entre S-3 y A2:** el ejecutor iba a consultar antes de pedir el examen de V6. Se aclaró: el auditor ya aprobó el examen de V6 y S-3 queda solo para versiones nuevas.
4. **Su respuesta solo pedía una autorización.** Ahora es obligatorio hacer en la misma respuesta el siguiente paso desbloqueado.
5. **La lista de control, con 20 filas «No aplica», era ruido para la propietaria.** Ahora se usa el formato compacto, y «no pude comprobarlo» es «No (NO VERIFICADO)».
6. **Pasos adelantados por el auditor:** A1 (guion `docs/fases/MEDICION-2-9.md`) y C1 (convención: recurrencia sin fecha explícita → `null`; 19/19 en los corpus de desarrollo). El ejecutor empieza en C2.
7. **CI de navegador y SQL:** ahora también corren al hacer push a `ejecutor/**`, `claude/**` y `fase-3`, para que un ejecutor sin terminal tenga evidencia visual y de migraciones.

**Hallazgo para el acta de la puerta:** la captura de la familia todavía no tiene grabadora propia; la de remo está en el laboratorio. §12 mide la voz «de presionar a tarea guardada». Por eso `MEDICION-2-9.md` mide V1 (laboratorio) y V2 (dictado del teclado en la familia), y el auditor decidirá en el acta cuál vale, o si la puerta necesita la grabadora en la captura de la familia.

---

## 8-dic-2026 · Decisiones de partida del auditor (no es una consulta)

- **Puerta de fase 2:** se intenta con V6. V7.5 queda descartada para el examen porque reprodujo la invención de una fecha (D-19, caso 18). Flujo de un solo brazo: `.github/workflows/evaluacion-v6-oficial.yml`, probado en local con respuestas simuladas (50 llamadas, sin parada) y sin disparador.
- **Inteligencia:** la próxima candidata es V7.7 = validador V7.6 + regla «sin fecha explícita en una recurrencia → `plazo_fecha` null», construida solo con frases de desarrollo nuevas.
- **Revisiones reservadas al auditor:**
  - cualquier resultado de examen oficial;
  - congelaciones;
  - migraciones;
  - las actas de puerta;
  - la fusión en `main`.
