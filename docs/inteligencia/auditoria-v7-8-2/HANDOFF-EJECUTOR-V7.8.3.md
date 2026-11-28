# Handoff para el ejecutor de V7.8.3

## Punto de partida

- **Rama auditora:** `auditoria-v7-8-2`, punta indicada en `RESULTADOS-AUDITORIA-V7.8.2.json`.
- **Candidata auditada:** V7.8.2, revisión congelada `f23ea59`, punta `9d484b1`.
- **Base para crear la nueva rama `ia-universal-v7-8-3`:** la punta de `auditoria-v7-8-2`. Así heredas las pruebas de auditoría sin copiarlas.

## Leer primero, en orden

1. `INFORME-AUDITORIA-V7.8.2.md`: §0, §5, §6 y §9.
2. `DECISIONES-RECOMENDADAS-V7.8.3.md`: D-44 a D-51. **Verifica que la propietaria las aprobó por escrito antes de empezar.** Si no las aprobó, detente y pregunta.
3. `PLAN-V7.8.3.md`: etapas E1 a E12 y criterios de salida.
4. `evals/auditoria-independiente-v7-8-2.eval.ts`: las pruebas `S`, `O`, `P` y `E`, y los diagnósticos `D-1` a `D-7`.
5. Decisiones vigentes: `../auditoria-v7-8-1/DECISIONES-V7.8.2.md` (D-40 a D-43) y D-34.

## Estado demostrado

**Lo que está en verde:**

- Arnés 398/398.
- Suites V7.8.2: 121 aprobadas y 29 «expected fail».
- Replay de 187 respuestas reproducido en CI 46170682335.
- Auditoría independiente: 63 aprobadas y 40 «expected fail» (hallazgos).

**Conjunto sellado** (`c5a5107`, SHA-256 `74f1c964…7d47`):

- Sondas: V7.8.2 cumple 31/54 (31/50 ajustado).
- Prefiltro V2: retiene 4/9 y envía bien 5/8.
- Evaluador: 7/14.
- Preselecciones discrepantes inequívocas: 3 (NM02, NM09, EL02).

**Excesos de confianza:** 19, todos con los campos correctos. 18 son nominales (beneficiario null) y 1 es operativo («X va a…»).

**F11:** la condición se conserva; la discrepancia viene del evaluador.

## Qué no hacer

- **No llamar** a Gemini ni a countTokens. No crear flujos que puedan hacerlo.
- **No tocar:** el prompt, el contrato, el corpus, las etiquetas, las puertas, las congelaciones, V7.8.2 ni versiones anteriores, main, fase-2, Supabase ni Vercel.
- **No editar** `contrastes-independientes-v7-8-2.json` ni las expectativas de las pruebas. Solo puedes quitar identificadores de `FALLAS_*` cuando el código nuevo los haga pasar.
- **No agregar listas** de palabras tomadas de los casos fallidos. Si una corrección solo funciona con la palabra del caso, no es válida. Agrega siempre una prueba de propiedad con otra palabra de la misma clase.
- **No escribir** el conjunto sellado de la auditoría siguiente: debe hacerlo otro autor.

## Cómo medir

1. Cambia las importaciones de `evals/auditoria-independiente-v7-8-2.eval.ts` a las funciones V7.8.3 en una **copia nueva**, `evals/auditoria-independiente-v7-8-3.eval.ts`. El archivo original queda como evidencia de V7.8.2.
2. Replay: copia `evals/replay-v7-8-2.eval.ts` a la versión V7.8.3, con la comparación V7.8.2 → V7.8.3.
3. Excesos: agrega a `exceso-confianza` la columna V7.8.3 y la separación entre operativo y nominal.
4. CI: un flujo nuevo, sin proveedor, solo para la rama `ia-universal-v7-8-3`.

## Entrega

- `INFORME-IMPLEMENTACION-V7.8.3.md`, con tabla de criterios cumplidos y no cumplidos.
- `RESULTADOS-REPLAY-V7.8.3.json`.
- `CONGELACION-V7.8.3.json`.
- Entradas en `docs/AHORA.md`, `docs/IMPLEMENTATION_STATUS.md` y `docs/fases/FASE-2.md`.
- Una línea de vuelta atrás.
- Detenerte y pedir la auditoría independiente siguiente.
