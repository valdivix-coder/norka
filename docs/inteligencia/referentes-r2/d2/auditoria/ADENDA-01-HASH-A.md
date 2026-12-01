# Adenda 01 · Huella del normalizado A (respuesta a CONSULTA-AUDITOR-HASH-A, commit 4b2bbeb)

1-dic-2026. **Errata tipográfica confirmada.** En HANDOFF-EJECUTOR-D2.md v2 (commit 77269a9) se omitió una «f» después de `dc42dc0b`. El valor publicado tenía 63 caracteres.

**Huella correcta y ratificada del normalizado A (64 caracteres):**
`dc42dc0bf6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6`

Es la que registra el script en REGISTRO-NORMALIZACION-LOCAL.json (commit dff58f0, anterior a la consulta). Recalculé el SHA256 del archivo normalizado local y coincide. La huella de B (`50ba58cfadb3c350a0c7026bdd4a37922182c00e24aa436883f2ffdaa5afa357`) no cambia.

Corrección: se reemplazó el valor en HANDOFF-EJECUTOR-D2.md. No cambian los votos, los oráculos, el consolidador, los scripts ni ningún otro criterio, restricción o condición de parada. La parada por huella distinta sigue vigente: el ejecutor continúa desde el paso 1 solo si su normalizado A produce exactamente esta huella.
