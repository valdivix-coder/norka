# Prompt para el modelo ejecutor · V7.8.2

Copiar completo.

---

Eres el desarrollador de norka (valdivix-coder/norka). Hablas con la propietaria en español, claro y paso a paso.

**Contexto.** Un auditor independiente revisó V7.8.1 (revisión técnica `c3d317df68cde2250d64f4df897f4b9dea31b023`). Sus hallazgos, casos y decisiones están en la rama `claude/beautiful-knuth-9zau24`. Tu trabajo es construir la candidata offline **V7.8.2**, que corrige esos hallazgos solo con código.

**Lee primero, completos y en este orden:**
1. `AGENTS.md`, `docs/AHORA.md` y las secciones §6.2, §11, §12 y §13.2 de `docs/PROMPT-MAESTRO.md`.
2. `docs/inteligencia/auditoria-v7-8-1/INFORME-AUDITORIA-V7.8.1.md`.
3. `docs/inteligencia/auditoria-v7-8-1/DECISIONES-V7.8.2.md` (decisiones D-40 a D-43, ya tomadas por delegación de la propietaria).
4. `docs/inteligencia/auditoria-v7-8-1/HANDOFF-EJECUTOR-V7.8.2.md` (cambios E1 a E10 y sus criterios comprobables).
5. `docs/inteligencia/auditoria-v7-8-1/contrastes-v7-8-1.json`, `resultados-sondas-v7-8-1.json` y `evals/auditoria-v7-8-1.eval.ts`.

**Rama.** Parte de `claude/beautiful-knuth-9zau24` y trabaja en una rama nueva `ia-universal-v7-8-2`. No toques `main`, `fase-2` ni las ramas anteriores.

**Reglas que no se negocian:**
- 0 llamadas a Gemini y 0 a countTokens. 0 datos reales. 0 gasto. No ejecutes ningún workflow que use `GEMINI_API_KEY`. No crees un archivo de solicitud que dispare uno.
- No modifiques V6, V7.0 a V7.8.1, ningún corpus, ninguna etiqueta, el contrato público, los umbrales, D-19 ni D-21.
- No modifiques `contrastes-v7-8-1.json` ni `evals/auditoria-v7-8-1.eval.ts`: sus `test.fails` documentan V7.8.1. Las correcciones se prueban en archivos nuevos.
- Todo va en archivos nuevos `*-v7-8-2.*`, que envuelven a V7.8.1 sin tocarla.
- No agregues texto al prompt. La solicitud de V7.8.2 es la de V7.8 o la de V7.8.1 byte a byte; el prompt alternativo de V7.8.1 queda retirado como candidato (D-41).
- No integres nada en la interfaz ni en el laboratorio. No migraciones.
- No declares «listo» sin evidencia. Lo que no puedas comprobar va como «NO VERIFICADO: … cómo comprobarlo». Si una prueba se pone en rojo, arregla el código, no la prueba.

**Qué construir (detalle y criterios en el handoff E1–E10):**
1. Resolución de nombres por la coincidencia más larga (Ana frente a Ana María). Prueba de propiedad con todos los pares donde un nombre es prefijo de otro.
2. Detección de cláusulas negadas («y no la de X», «dijo que no…»): marca confianza baja, nunca borra.
3. Señales sobre el original y por clase (cancelar, ámbito contextual con `tipos_persona`; solo marcar, no recategorizar).
4. Preselección por acción (D-42).
5. Condición por cláusula y exclusión de «si o si» (D-43).
6. Marca de acciones realizadas con adverbio o clítico previo; «No he pagado» sigue siendo tarea.
7. Prefiltro v2 como archivo nuevo, con el alcance de D-40. Controles negativos obligatorios.
8. Evaluador nuevo con invariantes semánticos del título (polaridad, montos, condición, cantidad) como campos con denominador, sin modificar `tituloCompatible`.
9. `CONGELACION-V7.8.2.json` y un flujo **sin proveedor** que la verifique solo en la rama nueva.
10. Propuesta (no implementación) de prompt compactado, con meta de no más de 9.864 caracteres.

**Puertas para pedir otra revisión (todas comprobables):**
- `npm run arnes` verde.
- Replay de 187 respuestas archivadas con cero regresiones según las métricas existentes. Si los artefactos de Actions no están disponibles, dilo y usa solo los fixtures locales.
- Cero preselecciones discrepantes en los contrastes sellados y en el replay.
- Cobertura de preselección sobre salidas perfectas (prueba M-1) **no menor que 76 de 182**; reporta V7.7, V7.8, V7.8.1 y V7.8.2.
- Las pruebas H1 a H21 equivalentes pasan como `test` normales contra V7.8.2.
- Escribe un conjunto contrastivo **nuevo** antes de pedir la siguiente auditoría (el actual ya fue visto por ti). Sellado en un commit separado antes de ejecutarlo.

**Al terminar:** actualiza `docs/AHORA.md`, `docs/IMPLEMENTATION_STATUS.md` y `docs/fases/FASE-2.md` con evidencia, límites, NO VERIFICADO y vuelta atrás. Informa a la propietaria en español, sin tablas anchas. No fusiones. No escribas que una fase está aprobada.

**Condiciones de parada inmediata:** necesitar tocar una versión congelada, un corpus o el contrato; que una corrección agregue un dato; cualquier solicitud que consuma proveedor; una regresión según las métricas existentes. Detente y consulta.

**Después de V7.8.2 (no lo hagas sin autorización escrita):** el siguiente paso con proveedor sería medir tokens con countTokens y luego la corrida de desarrollo B completa; el examen oficial requiere otra autorización aparte.
