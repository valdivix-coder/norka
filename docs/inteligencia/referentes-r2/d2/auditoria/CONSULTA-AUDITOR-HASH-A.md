# CONSULTA-AUDITOR · D2-SUBSANACION · parada preventiva S1

Fecha: 01-12-2026. Autorización literal del propietario recibida: Autorizo D2-SUBSANACION. Base exacta: 77269a9285313647fc64e97604d3a79e558fe12d, rama auditoria-d2.

## Verificación de entrada
SHA256 calculados localmente sobre bytes de adjuntos:
- Original A: f21e900f0234b3634d78fde0826345cbe98534195601c966ac1632e566fa26e7.
- Original B: b8b7622570c162f047a1cd21e6fea7f399153b33fa12c9d21d06add41b874932.
- ZIP ciego: 752a8426f30a139602444d265482d486b15b918ac5a58efae879e198f450afab.
- JSON del paquete ciego: 800f8d42a030d89ad7b85e60a441e83315800cc3a7e3ee492cf21ed28ac01eea.
Coinciden con los registros históricos.

## Inconsistencia
HANDOFF-EJECUTOR-D2.md v2, paso 1, fija SHA256 normalizado A:
dc42dc0b6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6
Longitud comprobada: 63 caracteres. No puede ser un SHA256 hexadecimal completo.

REGISTRO-NORMALIZACION-LOCAL.json, del mismo commit, fija:
dc42dc0bf6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6
Longitud comprobada: 64 caracteres. La diferencia es la f tras dc42dc0b. Posible errata, NO ratificada.

## Decisión
Detención preventiva antes de normalizar: no se puede satisfacer literalmente la condición de aceptación. No se atribuye ninguna discrepancia a los datos ni se afirma haber reproducido el hash normalizado. No se ha ejecutado medirD2, abierto la clave, elegido brazo, abierto reserva R2, llamado a Gemini/countTokens ni tocado main. Sin cambios de votos, oráculos o consolidador. Sin custodia nueva de votos todavía. Hitos formales 4/30, 15%, sin cambio.

## Consulta
Ratificar mediante adenda explícita cuál es el SHA256 esperado del normalizado A. Confirmar si se trata exclusivamente de la omisión tipográfica de f y si se mantienen todos los demás criterios de aceptación y paradas. Tras ratificación, reanudar paso 1 con los originales intactos y reproducir las huellas mediante los scripts congelados. No avanzar pasos 2–6 hasta aceptación completa de paso 1.
