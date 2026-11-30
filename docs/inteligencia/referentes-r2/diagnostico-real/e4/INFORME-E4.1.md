# E4.1 · Adenda del auditor y evaluador v3, sin proveedor

Dictamen del propietario/auditor sobre 80ca643, alternativa A modificada con continuación. No veto a R2-B. DECISIONES-R2.md agrega D-R2-08-adenda sin borrar D-R2-08 histórico. Cambia solo la parada de desarrollo E4.2, no la puerta E5: ambas ramas inelegibles mientras tengan alguna alerta. No modificar prompts, oráculos, casos, plan, orden, resultados, histórico ni reserva.

Rojo deliberado 28d3ba5775ca6cbed54b6bbbb244a73881831071, [CI 46485653651](https://github.com/valdivix-coder/norka/actions/runs/46485653651): 3/3 regresiones fallan con E1. Verde d97692d [CI 46486119132](https://github.com/valdivix-coder/norka/actions/runs/46486119132), 6/6 pruebas nuevas; aa77f7a [CI 46486500837](https://github.com/valdivix-coder/norka/actions/runs/46486500837), 12/12 nuevas incluyendo simulación completa de 94, 6/6 E1, 9/9 E4 histórico, reproducción histórica/arnés, tsc y lint. Verificación ZIP original con 41 hashes y plan intacto. Replay v3 archivado como artefacto 15410780856, SHA256 7a14612b69818139b1b6d7d668a08539008ffad3d6a492afcbb8dd565f314299; resumen derivado E4.1-RESUMEN-V3.json transcrito de logs. Reproducible localmente con vitest.mts; no modificar evidencia real.

| Indicador (18 respuestas por brazo) | Estructural | R2-B |
|---|---:|---:|
| Conjunción automática | 12 | 11 |
| Posiciones con pérdida de argumento | 2 | 3 |
| Fragmentos detectados | 3 | 6 |
| Posiciones con alerta de seguridad | 1 (36) | 1 (26) |

V3 añade atribucion_no_emparejada (identidad sin correspondencia E1 o división por persona de acción coordinada con oráculo de una acción) y perdida_argumento (cantidad, monto, condición, lexemas de argumento de anclas fieles consensuales respaldadas en fuente; singular/plural y equivalencia numérica simple). V3 no inventa título normativo si D-R2-03 no lo fija. Las señales léxicas no son dictamen semántico ni validador de servidor; sin oráculo de título, paráfrasis, cantidades complejas o correspondencia múltiple incierta requieren adjudicación. No se estima precisión ni FP generalizable aquí. R3 será etapa E4.4. F14 usa protocolo histórico, aún sin respuesta real.

13: tres, 24: proyecto escolar/alumna invitada, 27 y 28: proyector, 36: monto y condición. 26: nueva alerta de atribución no emparejada. Se conserva la parada histórica 36; nueva ejecución registra todas las alertas sin parar por ellas, stop HTTP/cuota/clave/tope/3 formatos consecutivos. La prueba 37–130 simulada conserva exactamente filas 1–36, verifica F14 y límites, no llama al proveedor. Autorización condicional en plantilla inactiva, workflow exclusivo para activación nueva (no existe). Sin E4.2 real hasta la CI verde del commit de congelación y continuidad del propietario. Sin E5, sin reserva, sin countTokens, sin producción, presupuesto adicional cero. Avance formal 4/30, 15%. NO VERIFICADO: rendimiento de posiciones 37–130, dos jueces, saldo de inferencia/cargo efectivo, generalización v3. 
