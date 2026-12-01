# CONSULTA-AUDITOR · D2-SUBSANACION · custodia S1

Adenda 01 verificada en dd4d547628f2de8aead5e78b823198f52d5b288f. Autorización de continuación recibida. Normalización reproducida localmente mediante scripts byte a byte con blobs Git cbe07fdbb44556114f7471b7ddae02ab2b8ccef3 (normalizar_votos.py) y 1a3d9af7f716791c4254cc7c50b27c2c4f3540be (esquema_d2.py).

| Archivo | SHA256 calculado |
|---|---|
| ORIG-A | f21e900f0234b3634d78fde0826345cbe98534195601c966ac1632e566fa26e7 |
| ORIG-B | b8b7622570c162f047a1cd21e6fea7f399153b33fa12c9d21d06add41b874932 |
| Paquete ciego | 800f8d42a030d89ad7b85e60a441e83315800cc3a7e3ee492cf21ed28ac01eea |
| N-A | dc42dc0bf6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6 |
| N-B | 50ba58cfadb3c350a0c7026bdd4a37922182c00e24aa436883f2ffdaa5afa357 |
| L-A | 43aa4b86b1b26bf3752331da4692b688d5b2c0c97d88866d835e1064677e157a |
| L-B | 788e1bb6741d0d671782496ba0157638b1eeae826600d0ecd1baadb0814811a2 |

Ambos validadores --paquete: valido true, 0 errores, 0 avisos. C1=C2=0 por juez; 160 votos y 179 acciones por juez. Laterales conservan 20 y 7 observaciones sin inferir categorías. Coincide con REGISTRO-NORMALIZACION-LOCAL.json. CI del commit exacto dd4d547: 46656499345 success, 14 pruebas Python sintéticas OK, tsc, eslint y control de alcance verdes; las dos pruebas Vitest dependientes de votos locales quedaron omitidas, no cuentan como aprobadas. Arnés 46656499433 success.

## Impedimento técnico
El runtime local con los adjuntos no resuelve api.github.com y el conector GitHub no acepta un archivo local por referencia para escritura; create_file admite texto UTF-8 y create_blob admite contenido textual/base64, pero no recibe una ruta del runtime ni un archivo como referencia. No hay mecanismo de escritura de secretos expuesto. El handoff exige originales, normalizados y laterales cifrados en custodia-d2-votos, rama aún inexistente, y descifrado en CI. No se ha accedido al secreto existente de D2 ni se ha introducido un secreto nuevo. No se puede dar S1 por cerrado con la sola normalización local.

Consulta: definir y ratificar una vía de transferencia cifrada y gestión de clave compatible con las capacidades disponibles (p.ej., paquete cifrado local, entrega al propietario para carga en rama de custodia y secreto dedicado en Actions, o un puente de clave pública con la clave privada protegida en CI). No transferir URLs privadas, contraseñas o votos en claro mediante Git, logs ni servicios terceros. La aceptación debe comprobar descifrado y SHA256 de cada archivo antes de S2. Sin cambio de métrica, oráculo o voto. No abrir clave experimental ni reserva R2.

Estado: S1 normalización/validación local aprobadas; custodia remota pendiente; S2–S6 no ejecutados. Avance formal 4/30, 15%. Cero Gemini, countTokens, selección de brazo, E5 o main.
