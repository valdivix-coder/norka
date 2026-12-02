# Hoja de ruta posterior a D2 (versión 2)

Meta: un sistema (prompt + normalizador + compuertas) que interprete capturas familiares **inéditas** de forma fiel y segura, y llegar a E5 solo con evidencia fuera de muestra. Los hitos formales no se suman por avance experimental.

**Hecho clave:** R3.3 pasó E4 (0/43 preselecciones correctas perdidas) y falló en D2 (19/47, 40 %; además, 1 insegura de consenso sigue preseleccionada). Las compuertas quedaron ajustadas a E4. La próxima versión debe validarse en datos que nadie haya visto.

## Etapas

| # | Etapa | Responsable | Criterio de aceptación | Parada |
|---|---|---|---|---|
| S1 | Normalizar y validar votos; custodia cifrada | Ejecutor | Hashes esperados; 0 errores contra el paquete | Hash distinto |
| S2 | Agregado ciego y reproducción de R3.3 | Ejecutor | Igual a `AGREGADO-CIEGO-AUDITOR.json`; 56/56 | Diferencia |
| S3 | Consolidación oficial única | Ejecutor | Una ejecución, publicada con limitaciones | Error de esquema |
| S4 | Complementarias con la clave y causa raíz | Ejecutor | Rotuladas; causa raíz por capa y categoría | — |
| S5 | Decisión S7 | Auditor | R3.4 + D3, o alternativa justificada | — |
| S6 | R3.4: diseño, pruebas sintéticas y regresión en E4 y D2 (ambos conocidos) | Ejecutor | Ver criterios de R3.4 | Una regla motivada por un solo caso → no se acepta |
| S7 | D3: corpus nuevo de 80 capturas por un custodio independiente (chat temporal); especificación sin E4 ni D2 | Propietaria y ejecutor | Sello antes de congelar R3.4 | Custodio con memoria del proyecto |
| S8 | Generación D3: 160 respuestas, Free Tier, autorización literal | Propietaria autoriza | 160 válidas | Reglas de transporte vigentes |
| S9 | Adjudicación D3: jueces con el encargo maestro v3 (fases selladas, bloques, validador), solo en acciones sin coincidencia exacta con el oráculo | Propietaria (2 sesiones) | Protocolo de validación | — |
| S10 | Lectura D3: G2–G4 y G6 | Ejecutor y auditor | G2 = 0, G3 ≤ 10 %, G4 según umbrales | Falla → no hay E5 con R3.4 |
| S11 | Prerregistro E5 | Ejecutor y auditor | G1–G7, protocolo v3, adaptador de la reserva, casi duplicados | — |
| S12 | E5 | Propietaria autoriza | — | — |

## Criterios de R3.4 (para que no vuelva a sobreajustarse)
1. Cada regla nueva cubre una **categoría lingüística**, no un caso: coordinación con elipsis verbal, coordinación con «y además», «aparte» o punto, clíticos coordinados, autocorrección en una sola acción, paréntesis de contraste, ancla doméstica representada por El hogar, beneficiario externo con poseedor de catálogo.
2. Al menos 6 pruebas sintéticas propias por regla (3 positivas y 3 contraejemplos), escritas **antes** de la regresión, con frases nuevas.
3. Preferir **no exigir** a exigir mal. Si la segmentación no tiene confianza, los argumentos pasan a «compartidos» con cobertura global, no a una acción equivocada. Números, montos y condiciones siguen exigiéndose en el conjunto.
4. Errores de implementación (raíz de los sustantivos) se corrigen como errores, con su prueba.
5. Regresión: E4 y D2 deben quedar con G2 = 0 y G3 ≤ 10 %. Como ambos son conocidos, **no cuentan como evidencia de generalización**: eso lo da solo D3.

## Causa raíz: capa de origen
| Capa | Señal | Se corrige con |
|---|---|---|
| Modelo/prompt | La salida interna pierde o sustituye argumentos (6 acciones de P1) | Experimento R4 aparte; no en R3.x |
| Normalizador | La capa aplicable reemplaza por la captura literal; acción convertida en nota (5) | Revisión del normalizador con prerregistro propio |
| Compuertas | 19 correctas retiradas; 1 riesgo no detectado | R3.4 |
| Evaluador | Capa no definida; «insegura» sin definición; accionabilidad | Protocolo v3 (ya redactado) |

## Eficiencia, seguridad y autonomía
- Las compuertas no agregan tokens. El prompt sigue en su techo de costo; R4 debe ser neutra o reducir tokens.
- Medir la latencia offline de las compuertas antes de E5 (meta p95 < 20 ms, NO VERIFICADO).
- Las compuertas solo degradan; la persona siempre decide.

## Avance
Formal: 4/30 (15 %), sin cambio. Experimental: D2 completo y diagnóstico; R3.3 descartada para E5 con evidencia fuera de muestra. E5 podría acreditar L1.4 si cumple el plan (NO VERIFICADO contra el plan transversal).

> **2-dic-2026 · DICTAMEN-R34b:** la línea R3.x se cierra para el riesgo residual 7.4(a), declarado no tratable en compuertas ([RIESGO-DECLARADO-ROL-D2](RIESGO-DECLARADO-ROL-D2.md)). Ninguna compuerta está ratificada; D3 sigue sellado y su preparación continúa.
