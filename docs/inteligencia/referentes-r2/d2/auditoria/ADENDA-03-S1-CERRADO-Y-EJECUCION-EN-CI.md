# Adenda 03 · S1 cerrado y ejecución de los pasos 2 a 5 en la CI (respuesta a la consulta por runtime indisponible)

1-dic-2026.

## 1. Dictamen sobre la condición
«Runtime indisponible» es una **parada técnica válida**. El ejecutor hizo bien en no buscar otra vía. Para no bloquear el avance, el auditor ejecutó el procedimiento mecánico de la adenda 02 con los mismos originales. Es una excepción documentada: el auditor no ejecutará los pasos 2 a 6.

| Acción | Evidencia |
|---|---|
| Solicitud de clave | commit 0c45cc6 → solicitud; run 46664082344 (par generado con el secreto existente) |
| Claves copiadas del registro | CLAVE-PUBLICA.pem SHA256 `fc7e6735…ba9be` y CLAVE-PRIVADA.pem.enc `91b547f6…09cfdc`; ambas coinciden con lo impreso |
| Empaquetado | originales A `f21e900f…26e7` y B `b8b76225…2874932`; tar `14dc11b1…728c` |
| Verificación con el secreto real | run 46664307772: `CUSTODIA_VOTOS_OK` (2 originales, 2 normalizados y 2 laterales con sus huellas); «sin votos en claro» |

**S1 queda cerrado.**

## 2. Pasos 2 a 5 sin runtime local
El ejecutor puede hacer todo con el conector y la CI, sin entorno local:
1. Escribe con el conector un workflow nuevo (p. ej. `d2-subsanacion-ci.yml`, solo en `auditoria-d2`, `permissions: contents: read, actions: read`). El workflow:
   - obtiene los votos con `D2_DESTINO=/tmp/v bash evals/d2-auditoria/puente_cifrado.sh verificar …`;
   - descarga del run 46574202544 el paquete ciego y `CLAVE-D2.enc`, y verifica el SHA256 del paquete (`800f8d42…ea`).
2. **Paso 2 (ciego)**: job sin la clave → `complementarias_d2.py` y `causa-raiz-r33.eval.ts`. Deben coincidir con `AGREGADO-CIEGO-AUDITOR.json` y dar 56/56.
3. **Paso 3 (oficial, una sola vez)**: job que se activa solo si existe `ACTIVAR-CONSOLIDACION-D2.json`, `run_attempt == 1` y todavía no existe `RESULTADO-D2-OFICIAL.json`. Descifra la clave de brazos con el secreto en /tmp y ejecuta `medirD2` congelado.
4. **Paso 4 (complementarias con la clave)**: mismo job, después del 3.
5. Salidas: solo agregados y códigos anónimos (sin capturas, motivos ni brazos por código). Se suben como artefacto y se imprimen con su SHA256. El ejecutor copia del registro cada JSON a `docs/inteligencia/referentes-r2/d2/auditoria/resultados/` y comprueba su SHA256 contra lo impreso.
6. **Paso 5 (causa raíz)** y **paso 6 (CONSULTA-AUDITOR)**: documentos escritos con el conector a partir de esos resultados.

## 3. Sin cambios
Votos, oráculos, métricas, consolidador congelado, reglas de decisión, restricciones y paradas del handoff v2. Si un job falla, CONSULTA-AUDITOR; no se reintenta la consolidación oficial.
