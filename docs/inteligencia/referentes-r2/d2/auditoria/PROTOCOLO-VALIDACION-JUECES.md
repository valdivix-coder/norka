# Protocolo de validación de votos de jueces (antes de recibir y consolidar)

Aplica a D2-v2 (votos A/B normalizados) y a D2-C1 (votos C/D). Lo ejecuta el ejecutor, sin proveedor y **sin abrir la clave de brazos** hasta el paso 7.

## 1. Recepción
1. La propietaria entrega el archivo **original** tal como lo produjo el juez. Se calcula su SHA256 y se registra con fecha, juez y bloque.
2. El original se custodia **cifrado** con la contraseña de D2, en la rama `custodia-d2-votos` (`.enc` + `SELLO-VOTOS.json` con los hashes del texto plano y del cifrado). No se versiona en claro, porque los motivos contienen fragmentos de capturas.
3. Nunca se edita un original. Toda transformación produce un archivo nuevo con su registro.

## 2. Esquema
- D2-v2: `python3 -I evals/d2-auditoria/esquema_d2.py VOTOS.json --paquete PAQUETE-D2-CIEGO.json` debe dar `"valido": true`. Este validador es más estricto que el Zod congelado: rechaza las claves que Zod descartaría en silencio.
- D2-C1: `python3 -I evals/d2-auditoria/validar_c1.py PAQUETE-D2-C1-BLOQUE-n.json VOTOS-...json` debe dar `"valido": true`.

## 3. Cruces con el paquete
Mismos códigos, sin faltantes ni repetidos. Longitudes de los arrays iguales a las acciones originales y finales de cada registro. `sin_oraculo` exactamente en los registros sin oráculo. `paqueteSha256` idéntico al del paquete entregado. Fragmentos citados presentes literalmente en la captura (D2-C1).

## 4. Coherencia interna (detiene si falla)
- D2-v2: polaridad C1 y C2 de `normalizar_votos.py` con 0 contradicciones.
- D2-C1: las etiquetas de pérdida deben coincidir con las listas de argumentos (lo comprueba el validador).
- Cualquier juez: si más del 20 % de sus valores de un campo son `indeterminado`, se informa (no se rechaza).
- Dos jueces con el mismo `juez`, o archivos idénticos byte a byte: se rechaza.

## 5. Si un archivo no valida
1. **Formato** (claves, enums, índices, SHA): se devuelve al **mismo** juez una lista de errores de formato **sin ningún dato del otro juez ni de la clave**. Mensaje: «Corrige solo el formato. No cambies ningún juicio. Entrega el archivo nuevo y su SHA256.»
2. El ejecutor compara el original con la reemisión: todo juicio cambiado que no sea consecuencia directa de un error de formato se registra como «cambio de juicio en reemisión» y se informa. Prevalece el original salvo que el cambio corrija una incoherencia señalada por el validador.
3. **Votos faltantes**: se piden solo los faltantes. Si el juez ya no está disponible, quedan como indeterminados; nunca se completan.
4. **Fabricación detectada** (por ejemplo, motivos idénticos en masa sin relación con la captura, o fragmentos que no existen): el bloque se invalida y se repite con un juez nuevo.

## 6. Normalización (solo D2-v2)
`python3 -I evals/d2-auditoria/normalizar_votos.py ORIGINAL NORMALIZADO LATERAL REGISTRO`. Los hashes esperados para A y B están en ESTRATEGIA-SUBSANACION-D2.md. Si no coinciden, detente.

## 7. Consolidación
- Oficial D2-v2: una sola ejecución de `medirD2` con los normalizados, el paquete y la clave descifrada en la CI. Se publican el resultado, los hashes de entrada y el run.
- Complementaria D2-C1: solo después de validar todos los bloques C y D. Se publica separada y rotulada.

## 8. Informe de ingreso (obligatorio)
Hashes; errores por campo (antes y después); conteos de normalización; κ y % de acuerdo por campo, con prevalencia; % de indeterminados por juez; registros con disenso. Siempre con la advertencia de que la concordancia no es precisión.
