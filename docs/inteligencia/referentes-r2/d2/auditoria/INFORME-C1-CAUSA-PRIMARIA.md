# R3.4 · Paso 1 · C1 causa primaria ciega y C3 errata

1-dic-2026 · Rama `r3-4-offline` (desde `auditoria-d2` 8a9d478) · Sin proveedor, sin countTokens, sin clave de brazos, sin consolidación nueva. Costo cero.

## Evidencia
| Elemento | Valor |
|---|---|
| Run CI | [46706458422](https://github.com/valdivix-coder/norka/actions/runs/46706458422), job 142853829973, commit 1660a4c, `success` |
| Custodia | `CUSTODIA_VOTOS_OK`; paquete `800f8d42…ea` verificado |
| Replay R3.3 congelada | 56/56 decisiones |
| Contraste con el auditor | 19 acciones; marginales 11/15/2/8/4 iguales a `AGREGADO-CIEGO-AUDITOR.json` (la prueba falla si difieren) |
| Resultado | [`resultados/CAUSA-PRIMARIA-CIEGA.json`](resultados/CAUSA-PRIMARIA-CIEGA.json), SHA256 `6e8138fb09cf9a759099bf86656fbd0c1a4481465ddca0a7fdaaea78595d3155`, idéntico byte a byte al archivo del runner |
| Código | `evals/d2-auditoria/causa_primaria.ts`, `causa-primaria-r34.eval.ts` (6 sintéticas + 1 real), `.github/workflows/r34-causa-primaria-ciega.yml`; tsc y eslint limpios; arnés verde |

## Resultado (19 correctas retiradas)
| Causa primaria (jerarquía del dictamen) | Acciones | Capturas |
|---|---:|---:|
| Emparejamiento (segmento sin acción o acción sin segmento) | **11** (58 %) | 11 |
| Alcance: argumento o poseedor de otra acción | 4 (21 %) | 4 |
| Singularización (implementación) | 0 | — |
| Identidad | 0 como primaria (4 como secundaria, siempre junto a alcance) | — |
| Argumento propio (residuo) | 4 (21 %) | 4 |

Banderas por acción (multietiqueta): emparejamiento 11, alcance 8, argumento propio 8, identidad 4. Solo 10 de 19 acciones tienen una única causa.

Subtipos del argumento propio (8 acciones con esa bandera, sin texto): **ancla doméstica 5** (El hogar asignado y «casa/hogar» exigido en el título), **entre paréntesis 2** (objeto contrastado), **raíz compartida 1** (mismo sustantivo con otra terminación). Ningún «otro».

## Lectura
1. La hipótesis del dictamen se confirma: el emparejamiento es la causa primaria dominante. Las marcas de sustantivo y número son, en su mayoría, consecuencia de exigir a una acción los argumentos de otra.
2. Los 4 vetos de identidad aparecen en 2 capturas y siempre junto a un número o sustantivo de otra acción: el poseedor pertenece a la acción vecina.
3. El «error de raíz al singularizar» explica 1 sola acción (D2-0692…[0], que además tiene emparejamiento). La singularización congelada no iguala `llave`/`llaves` (probado), pero en D2 no causó ningún retiro por sí sola.
4. El detector es diagnóstico y no regla: usa la segmentación sobre el texto sin el filtro `activa` de R3.3 (aproximación declarada) y no ve el texto, solo códigos.

## Familias candidatas para C2 (no implementadas)
| Familia | Tipo | Acciones D2 | Capturas | Cumple «≥ 2 capturas» |
|---|---|---:|---:|---|
| Coordinación y elipsis: sin emparejamiento seguro, los argumentos pasan a compartidos con multiplicidad (C5) | Relaja | 11 | 11 | Sí |
| Argumento cubierto por el título de otra acción no se exige localmente | Relaja | 8 | 6 | Sí |
| Poseedor de otra acción no veta | Relaja | 4 | 2 | Sí (justo) |
| Ancla doméstica representada por El hogar | Relaja | 5 | 4 | Sí |
| Contraste entre paréntesis: no se exige y degrada si aparece (C4) | Relaja + degrada | 2 | 2 | Sí (justo) |
| Raíz y singularización | Error (C6) | 1 | 1 | Corrección de error, no regla |
| Beneficiario externo con poseedor de catálogo | Degrada | 1 (+ contraste E4) | 1 | Permitida solo porque degrada |

## C3
Errata añadida en `CAUSA-RAIZ-R33-D2.md` y `CONSULTA-AUDITOR-S7.md`. G4 también falla. Los 22 retiros son 19 correctas, 1 insegura compuesta y 2 neutras. El 15 % sale del plan transversal: L1 1/5 da 3 % y L2 3/5 da 12 %. Los runs de D2 están verificados por API.

## Límites
- Un solo corpus (D2) y 19 acciones: las proporciones no son estimaciones generalizables.
- Las familias se derivan de los mismos datos que validarán la regresión; solo D3 aporta evidencia fuera de muestra.

## Siguiente
R3.4 paso 2 (C2): `R34-REGLAS.md` con estas familias, sus contraejemplos y su criterio de aceptación. Después, el commit de pruebas de mecanismo antes del código.

Vuelta atrás: borrar la rama `r3-4-offline`. Nada de `auditoria-d2`, `main` ni los resultados oficiales cambia.
