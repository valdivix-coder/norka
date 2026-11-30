# Verificación offline · auditoría R2

Commit verificado: `388bfdb766485cc7703de8bc5d43fe67870cd889` (rama `auditoria-referentes-r2`, padre `4c13f6f522b73d64df219674baeca78b96636e78`). Ejecución local 30-nov-2026 ~13:30 Chile. Node v22.23.5 y npm 10.9.9 (el paquete declara Node ≥24; el workflow usa 24). Dependencias por `npm ci` desde el lockfile, sin dependencias nuevas. Historia obtenida con `git fetch --depth=300` (con 30 commits, la prueba de manifiesto R1-A1 no encuentra `d24c102` y da un falso rojo: H16).

**Proveedor: 0 generateContent, 0 countTokens, 0 workflows de proveedor activados, 0 secretos usados.** Nada de esto mide desempeño generativo.

## Resultados reales

| Comando | Resultado |
|---|---|
| `python3 evals/auditoria-v784-generativa/reproducir.py` (incluye `npm run arnes`) | exit 0 · arnés 404/404 · auditoría 7.8.3 68/68 · auditoría V7.8.4 38/38 · congelación 7.8.3 1/1 · continuación offline 15/15 · preflight B 10/10 · V7.8.4 focal 17/17; 9 ZIP verificados por SHA256 |
| vitest `v784-estructural-preparacion` | 5/5 |
| vitest `v784-diagnostico` | 11/11 |
| vitest `v784-transporte-diagnostico` | 3/3 |
| vitest `adjudicacion-ag01a` | 1/1 |
| vitest `continuacion-ag01a` | 11/11 |
| vitest `resultado-continuacion-ag01a` | 1/1 |
| vitest `referentes-r1` | 12/12 |
| vitest `referentes-r1-a1` | 14/14 |
| vitest `conteo-r1-a1` | 10/10 |
| vitest `generativo-r1-a1` | 8/8 |
| vitest `excepcion-g01` | 3/3 |
| `python3 evals/referentes-r1/verificar-conteo-real.py` | OK: 100 conteos, ZIP/JSON/manifiesto íntegros |
| `python3 evals/referentes-r2/verificar-p0.py` | OK: 4 expedientes originales, parada 003 preservada, P0 con 2 reglas |
| **nuevo** `python3 evals/referentes-r2/alternativas.py` | OK: A 9827, B 9858, C 9712 caracteres JS; solo reglas 3 y 4; recomendada = B |
| **nuevo** vitest `evals/referentes-r2/vitest.auditoria.mts` | 8/8 |
| **nuevo** `python3 evals/referentes-r2/verificar-auditoria.py` | OK: 13 archivos de entrega y 44 fuentes; 19 cambios dentro de alcance |
| `npx tsc --noEmit -p tsconfig.json` | exit 0 |
| `npx eslint evals/referentes-r2` | exit 0 |

Denominadores: 632 pruebas vitest previas aprobadas (553 dentro de `reproducir.py` + 79 de las suites R1/AG/V7.8.4) + 8 nuevas = **640/640**; 2 verificadores Python previos + 2 nuevos = **4/4**; TypeScript y linter aprobados. Errores: ninguno en el commit verificado. Un falso rojo previo por historia superficial, resuelto sin cambiar código ni pruebas.

## Qué comprueban las 8 pruebas nuevas

1. Huellas de base y P0; recomendada = B; longitudes JS 9681 / 9849 / 9827 / 9858 / 9712; todas ≤ 9864.
2. Solo cambian las líneas de reglas 3 y 4; ejemplos desde «EJEMPLOS» idénticos byte a byte.
3. Controles: 20 familias, 40 textos distintos; ningún texto ni nombre de control dentro de los prompts; ningún sustantivo de R1/AG01 (cámara, biblioteca, catalejo, centro cultural, violín, termo, bisagra, arnés, batería, funda, estuche, pasaporte).
4. Cuerpos de las 40 capturas: base y B difieren solo en `systemInstruction` (+177 caracteres serializados); 0 omitidas por el filtro local.
5. Cuerpos de las 24 focales R1 con base, P0 y B: `contents` y `generationConfig` idénticos.
6. Caracterización (sin modificar métricas): de 36 títulos negativos con ancla, `tituloCompatible` (V7.7) acepta 35 y `compararTitulo783` acepta 28; AG01A «Comprar una funda a Dariel» es compatible en ambas.
7. Corpus oficial: 28 elementos con persona de catálogo titulan sin el nombre; añadirlo conserva compatibilidad V7.7 en 28/28 y cambia el invariante «beneficiario» 7.8.3 en 28/28. Casos 46, 47, 49, 50 esperan títulos sin el nombre desconocido.
8. Oráculo R1-A1 intacto: RR01B fiel/pierde_referente como antes; «Comprar batería para la cámara» y «Comprar una batería para la cámara» (RR01A) quedan `requiere_adjudicacion`.

## Integridad de fuentes y expedientes

`verificar-auditoria.py` compara 44 fuentes (base, P0 y sus archivos, R1, oráculo R1-A1, preparación generativa, conteo real, política Free Tier, cierre e informe parcial, posiciones y revisiones 001–004, 4 ZIP originales, etiquetas AG, evidencia AG01A, resultado AG01B, corpus oficial, constructor, métricas, evaluador, contrato interno y validador V7.8) contra el commit de partida: todas idénticas. No existe 005. Ningún archivo nuevo contiene transporte, endpoint ni lectura de variables de entorno.

## CI

El workflow `referentes-r2-offline.yml` (solo lectura, sin secretos) ahora también corre en `auditoria-referentes-r2` y agrega los 3 pasos nuevos. Resultado del run tras el push: **NO VERIFICADO desde esta sesión** (`gh` sin credencial). Cómo comprobarlo: GitHub › Actions › «R2 preparación offline sin proveedor» › rama `auditoria-referentes-r2`.

## Reproducir

```
git checkout auditoria-referentes-r2 && npm ci
python3 evals/auditoria-v784-generativa/reproducir.py
python3 evals/referentes-r2/alternativas.py
npx vitest run --config evals/referentes-r2/vitest.auditoria.mts
python3 evals/referentes-r2/verificar-auditoria.py
```

Archivos de entrega (huellas en MANIFIESTO-R2.json, SHA256 del manifiesto `2a5cbfdcde1f241f6023280daf6f9ffe36c1744222d5f99c0d8d0bc113629c21`): DICTAMEN-R2.md, CANDIDATA-R2-RECOMENDADA.txt, DIFF-R2.patch, MATRIZ-RIESGOS.json, PLAN-PRUEBAS-R2.md, MANIFIESTO-R2.json, este archivo, y en `auditoria/`: ALTERNATIVA-R2-A/B/C.txt, DIFFS-ALTERNATIVAS.patch, CONTROLES-METAMORFICOS-R2.json.

## Actualización · paquete para el ejecutor

Nuevos archivos: `evals/referentes-r2/preparar-r2.ts`, `evaluador-r2.ts`, `preparacion-r2.eval.ts` (7 pruebas) y `preparacion-ejecutor/` (decisiones, encargo, especificación de reserva, overlay propuesto, plan de 130 posiciones y 52 cuerpos de coste, dos plantillas inactivas). La suite `vitest.auditoria.mts` pasa de 8 a 15 pruebas. Qué comprueban las 7 nuevas: plan de 65 pares y 130 posiciones (33 con base primero, cuerpos que solo difieren en la instrucción, focales estructurales iguales a los medidos en R1-A1, 52 cuerpos de coste iguales a los de R1 salvo la instrucción y V6 = 145334); el evaluador no detiene salidas fieles; registra sin detener la pérdida de referente y la base errada; detiene 7 clases de asignación o dato no respaldado y el formato inválido; el replay de las 4 respuestas reales (001, 002 y 004 sin parada con conjunción; 003 registrada sin parada); el overlay no se usa sin adjudicación; una salida igual al oráculo no dispara ninguna parada en 62 casos (38 lados de control con ancla + 24 focales).

Durante el desarrollo, el arnés detectó un error de tipos en la prueba nueva (TS2322); se corrigió el código de la prueba nueva, no una prueba existente. Los resultados del commit final quedan en la sección siguiente.

## Resultado sobre el commit `7439782f6f65848800a03fb654dcf058e5506495`

Mismo entorno (Node 22.23.5, `fetch --depth=300`). Todos los comandos de la tabla anterior con exit 0, más `npm run arnes` 404/404 (incluye TypeScript de todo el repositorio). **647/647 pruebas vitest** (632 previas + 15 de R2), **4/4 verificadores Python**, `tsc` y `eslint` aprobados, árbol limpio después de ejecutar. `verificar-auditoria.py`: 23 archivos de entrega y 44 fuentes verificados, plantillas inactivas ligadas al plan (`cf67bbbb…0578281`) y a la candidata, overlay sin adjudicar, ninguna autorización activa. Proveedor: 0 llamadas. CI del push: NO VERIFICADO desde esta sesión.
