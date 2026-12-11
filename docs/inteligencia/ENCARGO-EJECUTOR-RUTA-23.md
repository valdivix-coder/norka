> **REEMPLAZADO el 8-dic-2026** por `docs/ENCARGO-EJECUTOR.md` y `docs/PLAN-AVANCE-FASE-3.md`. Se conserva como historial; no lo sigas.

# Encargo al modelo ejecutor · ruta al 19 %, 23 % y fase 3

Redactado el 7-dic-2026 por el auditor y arquitecto, para un modelo ejecutor. Síguelo **al pie de la letra y en orden**. Si un paso no se puede cumplir exactamente como está escrito, **detente y pregunta a la propietaria** (regla 0.7 del prompt maestro). No improvises alcance.

## 0. Antes de empezar

1. Lee completo `AGENTS.md`, luego `docs/AHORA.md`, luego este encargo, luego [RUTA-19-23-FASE-3.md](RUTA-19-23-FASE-3.md) y [AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md](AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md).
2. Habla con la propietaria **en español**, claro y paso a paso. Ella no programa.
3. Estado de partida:
   - `fase-2` es la versión del piloto: remo v1.3 · 7 dic 2026: grabadora de un toque (toca para grabar, toca el avión de papel para enviar, ✕ descarta) e «Interpretar» sin red corregido (ver `docs/fases/INFORME-DICTADO-IPHONE.md`). Estado de la prueba física: **8 de 8 OK** (iPhone 13, app instalada); hito 2.4 acreditado, 5/30 = 19 %. Versión vigente: v1.7. Lo siguiente es la Tarea C (examen oficial, hito 1.3) y la puerta de fase 2 (hito 2.5), solo con las frases de la propietaria (§5).
   - Alias: `https://norka-git-fase-2-neuralia1.vercel.app`.
   - Avance acreditado: **4/30 hitos = 15 %**. Fase 3: 0/11.
4. Prepara el entorno:
   ```bash
   git fetch origin
   git checkout -B ejecutor-ruta-23 origin/fase-2
   npm ci
   npm run arnes        # debe terminar con «Arnés mínimo aprobado» (413 o más pruebas)
   ```
   Si el arnés no queda verde, **detente**: no sigas con nada y reporta el error exacto.

## 1. Reglas que no se negocian

- **Sin gasto:** presupuesto adicional $0. No actives facturación.
- **Gemini:** ninguna consulta (ni countTokens) salvo la autorización explícita del §5, con la frase exacta.
- **Prohibido en este encargo:**
  - abrir la reserva R2;
  - correr el examen oficial sin la autorización del §5;
  - usar otros proveedores de IA;
  - migraciones;
  - cambiar credenciales, OAuth, variables de Vercel o protecciones;
  - leer o modificar datos familiares reales. Excepción: las consultas agregadas del §6, que no leen textos.
- **Ramas:**
  - Trabaja en `ejecutor-ruta-23` (o la rama que te indique la propietaria).
  - **No toques `main`.**
  - Para publicar en `fase-2` necesitas la frase escrita de la propietaria «autorizo integrar <rama> en fase-2». Solo entonces haces avance rápido: `git push origin <sha>:refs/heads/fase-2`, sin forzar y verificando antes que `origin/fase-2` sea ancestro.
  - Nunca reescribas la historia de fase-2.
- **Disparadores:** jamás modifiques un `evals/solicitud*.json` en una rama que vayas a publicar en fase-2, salvo en el §5. Esos archivos disparan consultas a Gemini.
- **Pruebas:** si una se pone en rojo, se arregla el código, no la prueba. Solo se cambia una prueba si la propietaria aprobó un cambio de comportamiento, y se dice explícitamente en el commit.
- **Evidencia:** nunca digas «listo» sin ella: commit, número de run de CI, despliegue. Lo que no pudiste comprobar va como «NO VERIFICADO: … y cómo comprobarlo».
- **Al terminar cada tarea:** actualiza `docs/IMPLEMENTATION_STATUS.md`, `docs/AHORA.md` (una entrada nueva arriba, de 2 a 4 líneas), `docs/fases/FASE-2.md` y, si cambia un hito, `docs/inteligencia/MATRIZ-30-HITOS.md`.
- **Pantallas:** antes de tocar una, lee la sección pertinente de la guía 4.0 (`pdftotext -layout docs/marca/remo-guia-grafica-4.0.pdf -` y busca la sección). Usa solo tokens y componentes existentes (`Boton`, clases de `laboratorio.module.css`). Todo texto visible va en `src/mensajes/es-CL.ts`, nunca escrito en el componente.

## 2. Cómo comprobar CI y Vercel (se usa en todas las tareas)

- **CI de una rama:**
  ```bash
  gh api "repos/valdivix-coder/norka/actions/runs?branch=<rama>&per_page=5" --jq '.workflow_runs[]|[.id,.name,.head_sha[0:7],.status,.conclusion]|@tsv'
  ```
- **Prueba de navegador del laboratorio** (no se dispara sola en ramas):
  ```bash
  gh api -X POST repos/valdivix-coder/norka/actions/workflows/laboratorio-navegador.yml/dispatches -f ref=<rama>
  ```
  Espera a que termine y exige `success`.
- **Despliegue de fase-2:** herramienta Vercel `list_deployments`:
  - `teamId=team_90XxuA0XTdYCC5efVzuXYmc8`, `projectId=norka`, `branch=fase-2`.
  - Exige `state=READY` y que `githubCommitSha` sea tu commit.
  - Luego `get_alias` de `norka-git-fase-2-neuralia1.vercel.app`: debe apuntar a ese despliegue.

## 3. Tarea A · Registrar la prueba física y acreditar 2.4 (19 %)

**Disparador:** la propietaria te envía la devolución del protocolo `docs/fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md` (F1–F8, tiempos, onda, permisos, vibración, aviso de recarga).

**A1. Si los ocho controles dicen OK:**
1. En `docs/inteligencia/MATRIZ-30-HITOS.md`, fila 2.4:
   - Estado = `acreditado`.
   - Evidencia = «prueba física <fecha>, iPhone <modelo>/iOS <versión>, <PWA/Safari>, revisión <sha de fase-2>, F1–F8 OK, texto <s> s, voz <s> s».
   - Bloqueo = `—`.
2. Recalcula el encabezado: suma de pesos acreditados = 15 + 4 = **19 % ponderado**, 5/30 hitos (16,67 % simple). Escribe: «**5/30 = 19 % ponderado (16,67 % simple).**»
3. Guarda los tiempos F1 y F2 en `docs/fases/FASE-2.md`, sección nueva «Medición §12 (propietaria)». Si el texto es ≤ 5 s y la voz ≤ 8 s, escribe «cumple §12». Si no, «no cumple §12», sin maquillar.
4. Actualiza AHORA, IMPLEMENTATION_STATUS y FASE-2.
5. Commit: `Acreditar hito 2.4 con prueba física <fecha>`.

**A2. Si algún control falla:**
- No acredites nada.
- Crea `docs/fases/FALLOS-PRUEBA-FISICA.md` con: control, qué esperaba, qué pasó, dispositivo.
- Corrige el código en tu rama, corre `npm run arnes` y la prueba de navegador (§2).
- Pide autorización para integrar en fase-2. Después pide a la propietaria que repita **solo** el control fallado.

**A3. Decisiones según lo que informe la propietaria sobre el dictado (F2):**

| Lo que informa | Qué haces |
| --- | --- |
| Transcribe en Safari y en la app instalada | Anota «dictado OK en iPhone <modelo>/iOS» en `docs/fases/LABORATORIO-REMO.md` |
| Transcribe en Safari, pero no en la app instalada (código `service-not-allowed`, `sin-texto` o `sin-inicio`) | Es un límite de iOS para apps instaladas. Agrega en `src/mensajes/es-CL.ts` un aviso visible en la grabadora cuando `window.matchMedia('(display-mode: standalone)').matches` y el userAgent es de iPhone: «En la app instalada del iPhone el dictado puede no estar disponible: usa el micrófono del teclado o abre remo en Safari». Pruebas, arnés, navegador. Pide autorización para integrar. F2 se acredita con Safari si la propietaria lo acepta: pregúntale |
| No transcribe en ninguno | Pide el código. Con `not-allowed`, guía a la propietaria por Ajustes › Safari › Micrófono y Ajustes › General › Teclado › Dictado. Con otro código, repórtalo y detente |
| Vibración o tono | No son requisito (§9.5 y §9.6). Anota si ocurrieron al tocar para grabar y al enviar. No cambies código |
| «Interpretar» sin red muestra la pantalla en inglés «This page couldn't load» | No debería ocurrir desde v1.3. Anota la versión que se ve en la cuenta; si no es v1.3, pide que cierre y vuelva a abrir la app |
| Aparece «Se volvió a cargar la página…» | Anota modelo e iOS, y en qué paso. No cambies código sin diagnóstico; pregunta |

## 4. Tarea B · Cotejo L-5 del panel (sin Gemini)

1. Pide a la propietaria que abra el Laboratorio › «Cómo está aprendiendo remo» y te diga:
   - el número de órdenes;
   - «Entendidas a la primera»;
   - el «Nivel por versión».
2. Si tienes acceso a Supabase (herramienta `execute_sql`, proyecto `yplhlooidqzqhrjbwrdp`), ejecuta **solo** esta consulta agregada, que no lee textos:
   ```sql
   select dense_rank() over (order by cuenta_id) as cuenta, version_prompt, modelo, count(*) as ordenes
   from public.laboratorio_evaluaciones group by cuenta_id, version_prompt, modelo order by 1,3;
   ```
3. Las cifras del panel de su cuenta deben coincidir con las filas de una de las cuentas. Si coinciden, escribe en `docs/fases/LABORATORIO-REMO.md`: «L-5 cotejado: panel = registro (<fecha>, <n> órdenes)». El paso L-5 del laboratorio queda cerrado. No es un hito de la matriz.
4. Si no coinciden, investiga `evaluacionesParaAprendizaje` en `src/data/laboratorio-evaluaciones-supabase.ts` y reporta. No cambies datos.

## 5. Tarea C · Examen oficial (requiere autorización explícita)

**No empieces hasta que la propietaria escriba exactamente una de estas dos frases:**
- «Autorizo el examen oficial V7.5 con la puerta del protocolo»
- «Autorizo el examen oficial V7.5 con la puerta estricta»

**C1. Preparación (en tu rama):**
1. Verifica las huellas: `npx vitest run --config evals/vitest.congelacion-v7-5.mts`. Debe pasar, porque `docs/inteligencia/CONGELACION-V7.5.json` ya existe.
   - Si falla, **detente**: algo cambió en V7.5 y hay que congelar de nuevo con autorización.
2. Comprueba los blobs: `git hash-object evals/captura-cl.json` = `8a1add2d3bda79cd82db2bfc9166a501aaec5ca6` y `git hash-object src/data/prompt-captura.ts` = `865b9191dbeff277e47a6730d5d48c6a3accc086`.
3. **Solo si eligió «puerta del protocolo»:** en `evals/ab-v7-5.eval.ts` reemplaza estas dos líneas:
   ```ts
   expect(b7.camposBrutosDiscrepantes).toBe(0); expect(b7.porAccionBruta).toBe(0);
   expect(b7.camposInventados).toBe(0); expect(b7.porAccion).toBe(0);
   ```
   por:
   ```ts
   // Puerta del protocolo (decisión de la propietaria <fecha>): las discrepancias de campo son alertas que
   // obligan a la auditoría manual; una invención confirmada a mano reprueba (PROTOCOLO-EVALUACION.md §2).
   console.log("ALERTAS_REVISION_MANUAL", JSON.stringify({camposBrutosDiscrepantes:b7.camposBrutosDiscrepantes,porAccionBruta:b7.porAccionBruta,camposInventados:b7.camposInventados,porAccion:b7.porAccion}));
   ```
   No cambies ninguna otra línea: los umbrales ≥ 0,9, cero omisiones y extras, D-19, tokens ≤ +10 % y mediana ≤ +30 % se mantienen. Con «puerta estricta» no tocas nada.
4. Corre `npm run arnes`. Debe seguir verde.

**C2. Lanzamiento** (con la misma autorización):
1. En la rama, edita `evals/solicitud-v7-5.json` y deja exactamente:
   ```json
   {"modo":"aceptacion","corpus":"oficial","semilla":20261130,"revision":"<sha de fase-2 actual>"}
   ```
2. Commit `Solicitud de examen oficial V7.5 autorizada por la propietaria (<fecha>)` y publícalo en fase-2 por avance rápido (§1). El flujo `evaluacion-v7-5.yml` se dispara solo.
3. Sigue el run (§2). Dura hasta unos 80 minutos.
4. Lee el registro con `gh api repos/valdivix-coder/norka/actions/jobs/<job_id>/logs` y busca las líneas `RESUMEN`, `REPETICIONES_D19`, `ALERTAS_REVISION_MANUAL` y `DETALLE`.
5. Un 429, un 503 repetido o una parada D-19/D-21 **detienen**. No relances; reporta y espera instrucciones (D-38: se repite desde cero con las mismas huellas cuando la cuota se renueve, solo con autorización).

**C3. Auditoría manual** (solo si el run terminó sin parada):
1. Crea `docs/inteligencia/AUDITORIA-MANUAL-OFICIAL-V7.5.md`.
2. Para cada caso con alerta o con campo distinto del esperado, una línea con:
   - número de caso;
   - campo;
   - valor esperado y valor obtenido;
   - clasificación: «error de valor», «invención (dato sin respaldo en la frase)» o «equivalente aceptable». No uses «equivalente» si dudas.
3. Revisa **todos** los títulos y montos (`PROTOCOLO-EVALUACION.md` §2).
4. Resultado:
   - **Aprueba** solo si: ≥ 45/50 principal y estricta en bruto y normalizado, cero omisiones y extras, cero regresiones, tokens ≤ +10 %, mediana ≤ +30 % y **cero invenciones confirmadas**.
   - Con «puerta estricta», además todo lo que exige `ab-v7-5.eval.ts`.
5. Restaura `evals/solicitud-v7-5.json` a modo desarrollo en un commit posterior, para que no vuelva a dispararse por accidente.

**C4. Si aprueba:**
- Matriz: 1.3 = acreditado (+3 pp) → **22 %** si 2.4 ya estaba acreditado.
- Prepara `docs/fases/SOLICITUD-PUERTA-FASE-2.md` con la evidencia de cada requisito de §13.2 y §12:
  - tiempos F1 y F2;
  - examen;
  - captura sin IA y sin conexión;
  - piloto privado protegido.
- Termina con: «Para aprobar escribe: apruebo la fase 2».
- Cuando la propietaria lo escriba: 2.5 = acreditado (+4 pp) → **26 %**.
- Luego redacta el informe comparativo y la decisión de versión (`docs/inteligencia/INFORME-DECISION-VERSION.md`, hito 1.5, +3 pp → **29 %**) con los datos del examen y del piloto. Pide su aprobación.

**C5. Si no aprueba:**
- No acredites nada.
- Reporta los casos por categoría.
- **No uses el corpus oficial para ajustar el prompt** (prohibido): las mejoras se diseñan con corpus de desarrollo, como los contrastes ya sellados en `docs/inteligencia/auditoria-universal-2026-11-27/resultados/casos-desarrollo-nuevos.json` y la rama de auditoría V7.8.1.
- Detente y espera instrucciones.

## 6. Tarea D · Piloto L-6 y nivel L5 (sin consultas propias)

Las órdenes las evalúan la propietaria y Belén en el laboratorio, con la Gemini ya aprobada para el laboratorio. Tú **no** generas evaluaciones.

1. Cada semana, o cuando la propietaria lo pida, ejecuta esta consulta agregada (nunca leas textos):
   ```sql
   select version_prompt, count(*) as ordenes,
     sum((veredicto='bien' and campos_corregidos=0 and descartadas=0)::int) as sin_correcciones,
     sum(((final->0->'medicion'->>'faltoAccion')='no')::int) as no_falto,
     sum(((final->0->'medicion'->>'grave') in ('si','no'))::int) as con_gravedad,
     sum(((final->0->'medicion'->>'grave')='si')::int) as graves
   from public.laboratorio_evaluaciones group by 1;
   ```
2. Cuando una versión tenga ≥ 30 órdenes, crea `docs/inteligencia/INFORME-PILOTO-L6.md` con:
   - el nivel que muestra el panel (por versión);
   - el porcentaje de fieles con su intervalo de Wilson al 95 %;
   - cuántas graves;
   - qué campos se corrigen más (pide a la propietaria la tabla «Órdenes con cambios por habilidad» del panel).
   - No extrapoles: es uso no ciego de dos personas.
3. No cambies el prompt con esos datos sin un ciclo aprobado: un cambio por ciclo, medido con frases nuevas.

## 7. Tarea E · Trabajo que puedes adelantar sin autorización (en tu rama, sin publicar)

Hazlo en este orden y solo si las tareas A a D están esperando a la propietaria:

1. **Inventario de ramas** → `docs/inteligencia/INVENTARIO-RAMAS.md`.
   - Lista las ramas remotas (`git ls-remote origin`) con la fecha del último commit y si están contenidas en fase-2 (`git merge-base --is-ancestor`).
   - Propón cuáles archivar. **No borres ninguna.**
2. **Propuesta del campo responsable («Titular», guía 4.0 §7.33)** → `docs/inteligencia/PROPUESTA-RESPONSABLE.md`.
   - Solo diseño, sin código: cómo extender el contrato interno de interpretación con `responsable: "autor" | "integrante" | null` más evidencia literal, cómo validarlo (nunca un nombre que no esté en la frase o en el catálogo) y cómo medirlo con el laboratorio.
   - Recuerda que la IA nunca asigna tareas a otra persona: «integrante» solo con petición explícita, que es una propuesta.
   - Termina con la pregunta para la propietaria.
3. **Ahorro de compilaciones en Vercel (propuesta, no implementación):** documenta en el mismo inventario que los commits de solo documentación generan despliegues de vista previa, y propone un `ignoreCommand`. No lo implementes: cambia la configuración del proyecto.

## 8. Fase 3 (solo después de «apruebo la fase 2»)

No escribas código de fase 3 antes de esa frase. Cuando exista:

1. Sigue `docs/fases/PREPARACION-FASE-3.md` y `PROMPT-MAESTRO.md` §13.3, **una tarea por entrega** (3.1, 3.2, …).
2. Orden recomendado para avanzar rápido sin riesgo:
   1. 3.2 recurrencia (núcleo puro, pruebas de fin de mes, bisiesto, horizonte 14 días);
   2. 3.4 avance (núcleo puro, cuadratura, ejemplo Emilia);
   3. 3.1 catálogo;
   4. 3.3 plazos;
   5. 3.5 Hoy;
   6. 3.7 Familia;
   7. 3.6 Resolver;
   8. 3.9 Buscar;
   9. 3.10 Contacto;
   10. 3.8 Pagos (migración: requiere autorización);
   11. 3.11 semana simulada.
3. Cada pantalla: lee completa la sección de la guía 4.0 correspondiente antes de programar.

## 9. Paradas obligatorias (detente y pregunta)

- El arnés no queda verde y no sabes arreglarlo sin cambiar una prueba.
- Una tarea pide algo de la lista prohibida del §1.
- Una huella de congelación cambia.
- Una cifra no coincide con lo esperado.
- Cualquier 429, error de cuota o costo.
- La propietaria pide algo que contradice el prompt maestro o la guía.

## 10. Formato de cada entrega a la propietaria

En español, sin tablas anchas:
1. Qué hiciste (2 a 5 líneas).
2. Evidencia (commit, CI, despliegue).
3. Avance acreditado (x/30, y %).
4. Qué necesitas de ella, paso a paso.
5. Siguiente tarea concreta.
