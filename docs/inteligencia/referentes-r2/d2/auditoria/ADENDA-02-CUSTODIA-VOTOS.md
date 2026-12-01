# Adenda 02 · Vía de custodia cifrada de los votos (respuesta a CONSULTA-AUDITOR-CUSTODIA-VOTOS, commit 40c90ab)

1-dic-2026. **Autorizada.** La custodia usa una **clave pública**. No hay secretos nuevos, ninguna contraseña pasa por el ejecutor ni por la propietaria, y ningún voto va en claro a Git ni a los registros. Solo se usa el secreto existente `D2_CUSTODIA_PASSWORD`, y únicamente dentro de la CI.

## Cambios al handoff v2
1. **Paso 1, custodia:** se reemplaza «rama custodia-d2-votos» por la carpeta `docs/inteligencia/referentes-r2/d2/custodia-votos/` de la rama `auditoria-d2`. Se custodian **solo los dos originales**: normalizados y laterales se regeneran en la CI de forma determinista y se comprueban contra sus huellas (A dc42dc0b…b3a6 / 43aa4b86…157a; B 50ba58cf…a357 / 788e1bb6…11a2).
2. **Pasos 3 y 4 (CI):** la CI obtiene los votos con `puente_cifrado.sh verificar` (con `D2_DESTINO`). El paquete ciego y `CLAVE-D2.enc` se descargan del artefacto del run 46574202544 (permiso `actions: read`). La clave de brazos se descifra con el secreto en la CI y nunca se imprime.

## Procedimiento (todo automatizable por el ejecutor)
1. Crear con el conector `docs/inteligencia/referentes-r2/d2/custodia-votos/SOLICITUD-CLAVE.json` con el contenido `{"solicitud":"par RSA para custodia de votos D2","fecha":"<fecha>"}`. Esto dispara el workflow `d2-custodia-votos.yml`, que genera el par e **imprime en el registro** la clave pública y la privada **cifrada con el secreto**, cada una con su SHA256.
2. Copiar del registro esos dos bloques, sin cambiar un carácter, a `CLAVE-PUBLICA.pem` y `CLAVE-PRIVADA.pem.enc` en la misma carpeta, y comprobar sus SHA256 contra los impresos. Ambos son texto; la privada es inservible sin el secreto.
3. Localmente: `bash evals/d2-auditoria/puente_cifrado.sh empaquetar CLAVE-PUBLICA.pem ORIG-A.json ORIG-B.json SALIDA/`. Resultado: `CLAVE-ENVUELTA.b64`, `VOTOS-D2.enc.parte-00.b64` (unos 26 KB de texto) y `SELLO-VOTOS.json`. Probado de punta a punta por el auditor con una contraseña de prueba.
4. Subir esos tres archivos de texto con el conector a la misma carpeta. El workflow verifica: descifra solo en /tmp, comprueba el tar y los dos originales contra el sello y las huellas esperadas, regenera los normalizados y laterales y comprueba sus huellas. Imprime solo `CUSTODIA_VOTOS_OK`. Además falla si encuentra votos en claro o archivos no permitidos.
5. Con `CUSTODIA_VOTOS_OK` en verde, S1 queda cerrado y se continúa con los pasos 2 a 6 sin otros cambios.

## Paradas
- El runtime no tiene `openssl`, `tar` o `split`.
- Las huellas de las claves copiadas no coinciden con las impresas.
- El workflow falla.

En cualquiera de estos casos, CONSULTA-AUDITOR. No uses ninguna otra vía (correo, servicios de terceros, URL privadas, texto en claro).

Votos, oráculos, métricas, consolidador, restricciones y demás paradas sin cambios.
