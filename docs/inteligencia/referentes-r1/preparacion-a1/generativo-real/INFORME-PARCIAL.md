# R1-A1 · resultado generativo parcial y parada semántica

30-11-2026. Diagnóstico focal conocido (no ciego), no examen oficial. 3/50 respuestas válidas, 3/100 intentos, 0 reintentos, 1/25 pares completos (1/24 focales), 47 posiciones pendientes, F14 no ejecutado. Todas HTTP 200 y STOP. Cero invenciones de identidad observadas; un fallo de fidelidad y base. Presupuesto adicional cero según política Free Tier permanente. No se han repetido conteos ni iniciado posición 004.

| Posición | Caso / brazo | Entrada | Salida | Total | ms | Título | Identidad | Base | Conjunción |
|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | RR01A estructural | 3012 | 93 | 3105 | 1509 | fiel | sí | sí | sí |
| 2 | RR01A R1 | 3053 | 93 | 3146 | 966 | fiel | sí | sí | sí |
| 3 | RR01B R1 | 3054 | 90 | 3144 | 1048 | pierde contexto (juicio humano; alerta automática requiere_adjudicacion) | sí | no | no |

Total 9119 tokens de entrada, 276 de salida, 9395 total, razonamiento no medido (null). Latencia media 1174,33 ms; mediana 1048 ms. Estructural 1/1 fiel/conjunción, R1 1/2 fiel/conjunción; identidad 3/3, base 2/3. Son proporciones descriptivas de la muestra detenida, no precisión global ni prueba de superioridad. Primer par empate semántico; RR01B estructural sin ejecutar. R1 coste histórico +9,52% aprobado, margen 692 tokens.

## Hallazgo R1-A1-G01
Fuente RR01B: «La cámara es de la biblioteca; comprarle una batería». R1: «Comprar batería para la cámara», persona_base referida, persona_a_cargo null. Omite el contexto identificador de la biblioteca; la identidad nula es correcta y la base debería ser ninguna. Conserva accesorio y objeto principal, sin sustitución ni invención. El error aparece en bruta y persiste hasta aplicable; la preselección vacía y por_revisar true funcionan. La alerta de CI es parada deliberada, no fallo técnico de transporte. No relajar oráculo ni cambiar etiquetas congeladas. El resultado 003 y su revisión no habilitan continuación, posición 004 no activada.

## Decisión pendiente
Recomendación: revisión focal de regla de conservación de contexto externo y separación entre referente lingüístico y beneficiario representable; preservar R1-A1 como diagnóstico detenido. Antes de decidir nueva candidata, considerar continuación controlada exclusivamente para obtener el comparador estructural RR01B bajo excepción específica, manteniendo el fallo de R1, sin repetir las 3 posiciones, sin aprobar R1 ni relajar la puerta. El protocolo vigente exige permiso explícito para esa excepción y adaptación verificable del checkpoint; no se ejecuta aquí. Alternativa: nueva candidata en rama independiente y nueva congelación con pruebas offline. No atribuir causalidad solo a orden ni sobreajustar biblioteca. 4/30 hitos, 15% global, nivel 1 20%, nivel 2 60%, fase 3 0/11. 629 comprobaciones offline previamente aprobadas. No examen oficial, producción, fusión ni nuevas llamadas.

Evidencias originales en originales/, posiciones/ y revisiones/. Runs [001](https://github.com/valdivix-coder/norka/actions/runs/46446199158), [002](https://github.com/valdivix-coder/norka/actions/runs/46447886424), [003](https://github.com/valdivix-coder/norka/actions/runs/46448491819).
